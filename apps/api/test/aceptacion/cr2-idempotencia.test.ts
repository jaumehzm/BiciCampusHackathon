import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Db = ReturnType<typeof nuevaApp>['db'];

const RELOJ = '2026-12-01T09:00:00+01:00';
let contador = 900;

function ejecutar(app: ReturnType<typeof nuevaApp>['app']) {
  return request(app).post('/api/rebalanceo/ejecutar').set('X-Reloj', RELOJ).set('X-Usuario', 'u4');
}

function vaciar(db: Db, est: string) {
  const ids = (db.prepare('SELECT id FROM vehiculos WHERE estacion_id = ?').all(est) as { id: string }[]).map((v) => v.id);
  for (const id of ids) {
    db.prepare('DELETE FROM incidencias WHERE vehiculo_id = ?').run(id);
    db.prepare('DELETE FROM reservas WHERE vehiculo_id = ?').run(id);
    db.prepare('DELETE FROM prestamos WHERE vehiculo_id = ?').run(id);
    db.prepare('DELETE FROM vehiculos WHERE id = ?').run(id);
  }
}

function anadirBicis(db: Db, est: string, n: number, estado = 'DISPONIBLE') {
  for (let i = 0; i < n; i++) {
    contador++;
    db.prepare('INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, NULL)').run(
      `B-${contador}`, 'BICI', est, estado,
    );
  }
}

function previa(
  db: Db, tipo: string, est: string | null, veh: string | null, cantidad: number | null, estado: string,
): number {
  const r = db
    .prepare(
      'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a, hecha_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run(
      tipo, est, veh, cantidad, 'MEDIA', estado, '2026-12-01T08:00:00+01:00',
      estado === 'ASIGNADA' ? 'u4' : null,
      estado === 'HECHA' ? '2026-12-01T08:30:00+01:00' : null,
    );
  return Number(r.lastInsertRowid);
}

type Tarea = { id: number; estado: string; cantidad: number | null; prioridad: string };

function porId(db: Db, id: number): Tarea {
  return db.prepare('SELECT id, estado, cantidad, prioridad FROM tareas WHERE id = ?').get(id) as Tarea;
}

function ultima(db: Db, tipo: string, est: string): Tarea {
  return db
    .prepare('SELECT id, estado, cantidad, prioridad FROM tareas WHERE tipo = ? AND estacion_id = ? ORDER BY id DESC LIMIT 1')
    .get(tipo, est) as Tarea;
}

function abiertasEst(db: Db, tipo: string, est: string): number {
  return (
    db
      .prepare("SELECT COUNT(*) AS n FROM tareas WHERE tipo = ? AND estacion_id = ? AND estado IN ('PENDIENTE','ASIGNADA')")
      .get(tipo, est) as { n: number }
  ).n;
}

function abiertasVeh(db: Db, tipo: string, veh: string): number {
  return (
    db
      .prepare("SELECT COUNT(*) AS n FROM tareas WHERE tipo = ? AND vehiculo_id = ? AND estado IN ('PENDIENTE','ASIGNADA')")
      .get(tipo, veh) as { n: number }
  ).n;
}

describe('cr2-idempotencia', () => {
  it('[US-104] CA1 [CR2-W5] dos ejecuciones seguidas dejan 1 REPONER abierta en ST-07', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 2);
    const r1 = await ejecutar(app);
    const r2 = await ejecutar(app);
    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(abiertasEst(db, 'REPONER', 'ST-07')).toBe(1);
  });
  it('[US-104] CA2 [CR2-W5] dos ejecuciones seguidas con la semilla dejan 3 RECARGAR abiertas', async () => {
    const { app, db } = nuevaApp();
    const r1 = await ejecutar(app);
    const r2 = await ejecutar(app);
    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    const abiertas = db
      .prepare("SELECT vehiculo_id FROM tareas WHERE tipo = 'RECARGAR' AND estado IN ('PENDIENTE','ASIGNADA') ORDER BY vehiculo_id")
      .all() as { vehiculo_id: string }[];
    expect(abiertas.map((t) => t.vehiculo_id)).toEqual(['P-018', 'P-019', 'P-020']);
  });
  it('[US-104] CA3 [CR2-W5] una REPONER ASIGNADA a u4 no se duplica ni se toca', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 2);
    const id = previa(db, 'REPONER', 'ST-07', null, 4, 'ASIGNADA');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(abiertasEst(db, 'REPONER', 'ST-07')).toBe(1);
    expect(porId(db, id)).toEqual({ id, estado: 'ASIGNADA', cantidad: 4, prioridad: 'MEDIA' });
  });
  it('[US-104] CA4 [CR2-W5] una REPONER anterior HECHA permite crear una nueva de 5', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 1);
    const id = previa(db, 'REPONER', 'ST-07', null, 6, 'HECHA');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    const nueva = ultima(db, 'REPONER', 'ST-07');
    expect(nueva.id).not.toBe(id);
    expect(nueva.estado).toBe('PENDIENTE');
    expect(nueva.cantidad).toBe(5);
    expect(nueva.prioridad).toBe('MEDIA');
    expect(porId(db, id).estado).toBe('HECHA');
  });
  it('[US-104] CA5 [CR2-W5] una RECOGER PENDIENTE de P-003 no se duplica', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'FUERA_DE_ESTACION', estacion_id = NULL, zona_id = 'Z-01' WHERE id = 'P-003'").run();
    const id = previa(db, 'RECOGER', null, 'P-003', null, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(abiertasVeh(db, 'RECOGER', 'P-003')).toBe(1);
    expect(porId(db, id).estado).toBe('PENDIENTE');
  });
  it('[US-104] CA6 [CR2-W5] ST-07 y ST-08 generan una REPONER cada una', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 2);
    vaciar(db, 'ST-08');
    anadirBicis(db, 'ST-08', 3);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    const reponer = db.prepare("SELECT estacion_id, cantidad FROM tareas WHERE tipo = 'REPONER' ORDER BY estacion_id").all();
    expect(reponer).toEqual([
      { estacion_id: 'ST-07', cantidad: 4 },
      { estacion_id: 'ST-08', cantidad: 5 },
    ]);
  });
  it('[US-105] CA1 [CR2-W5] una REPONER anterior CANCELADA permite crear una nueva de 4', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 2);
    const id = previa(db, 'REPONER', 'ST-07', null, 4, 'CANCELADA');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    const nueva = ultima(db, 'REPONER', 'ST-07');
    expect(nueva.id).not.toBe(id);
    expect(nueva.estado).toBe('PENDIENTE');
    expect(nueva.cantidad).toBe(4);
    expect(nueva.prioridad).toBe('MEDIA');
    expect(porId(db, id).estado).toBe('CANCELADA');
  });
  it('[US-105] CA2 [CR2-W5] la REPONER PENDIENTE conserva cantidad 4 aunque ST-07 baje a 0 reservables', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    const id = previa(db, 'REPONER', 'ST-07', null, 4, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(abiertasEst(db, 'REPONER', 'ST-07')).toBe(1);
    expect(porId(db, id)).toEqual({ id, estado: 'PENDIENTE', cantidad: 4, prioridad: 'MEDIA' });
  });
  it('[US-105] CA3 [CR2-W5] ST-07 con 12 AVERIADO y REPONER pendiente solo añade RETIRAR', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 12, 'AVERIADO');
    const id = previa(db, 'REPONER', 'ST-07', null, 4, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(ultima(db, 'RETIRAR', 'ST-07')?.estado).toBe('PENDIENTE');
    expect(abiertasEst(db, 'REPONER', 'ST-07')).toBe(1);
    expect(abiertasEst(db, 'RETIRAR', 'ST-07')).toBe(1);
    expect(porId(db, id).estado).toBe('PENDIENTE');
  });
});
