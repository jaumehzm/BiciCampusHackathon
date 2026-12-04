import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Db = ReturnType<typeof nuevaApp>['db'];

const RELOJ = '2026-12-01T09:00:00+01:00';
let contador = 900;

function ejecutar(app: ReturnType<typeof nuevaApp>['app']) {
  return request(app).post('/api/rebalanceo/ejecutar').set('X-Reloj', RELOJ).set('X-Usuario', 'u4');
}

/** Quita los vehículos de la estación y lo que depende de ellos. */
function vaciar(db: Db, est: string) {
  const ids = (db.prepare('SELECT id FROM vehiculos WHERE estacion_id = ?').all(est) as { id: string }[]).map((v) => v.id);
  for (const id of ids) {
    db.prepare('DELETE FROM incidencias WHERE vehiculo_id = ?').run(id);
    db.prepare('DELETE FROM reservas WHERE vehiculo_id = ?').run(id);
    db.prepare('DELETE FROM prestamos WHERE vehiculo_id = ?').run(id);
    db.prepare('DELETE FROM vehiculos WHERE id = ?').run(id);
  }
}

function anadirBicis(db: Db, est: string, n: number) {
  for (let i = 0; i < n; i++) {
    contador++;
    db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', ?, 'DISPONIBLE', NULL)").run(
      `B-${contador}`, est,
    );
  }
}

/** Crea la tarea previa y devuelve su id. */
function tareaPrevia(db: Db, tipo: string, est: string | null, veh: string | null, cantidad: number | null, estado: string): number {
  const r = db
    .prepare(
      'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run(tipo, est, veh, cantidad, 'MEDIA', estado, '2026-12-01T08:00:00+01:00', estado === 'ASIGNADA' ? 'u4' : null);
  return Number(r.lastInsertRowid);
}

function estadoTarea(db: Db, id: number): string | undefined {
  return (db.prepare('SELECT estado FROM tareas WHERE id = ?').get(id) as { estado: string } | undefined)?.estado;
}

describe('cr2-cancelar', () => {
  it('[US-108] CA1 [CR2-W10] REPONER pendiente de ST-07 con 4 reservables pasa a CANCELADA', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 4);
    const id = tareaPrevia(db, 'REPONER', 'ST-07', null, 4, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('CANCELADA');
    expect(res.body.canceladas).toBe(1);
    expect(res.body.tareasCanceladas).toEqual([{ id, tipo: 'REPONER' }]);
  });
  it('[US-108] CA2 [CR2-W10] REPONER pendiente de ST-07 con 3 reservables (25 % exacto) pasa a CANCELADA', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 3);
    const id = tareaPrevia(db, 'REPONER', 'ST-07', null, 5, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('CANCELADA');
    expect(res.body.canceladas).toBe(1);
  });
  it('[US-108] CA3 [CR2-W10] REPONER pendiente de ST-07 con 2 reservables sigue PENDIENTE', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 2);
    const id = tareaPrevia(db, 'REPONER', 'ST-07', null, 4, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('PENDIENTE');
    expect(res.body.canceladas).toBe(0);
    expect(res.body.tareasCanceladas).toEqual([]);
  });
  it('[US-108] CA4 [CR2-W10] REPONER ASIGNADA de ST-07 con 6 reservables no se toca', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 6);
    const id = tareaPrevia(db, 'REPONER', 'ST-07', null, 4, 'ASIGNADA');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(res.body.canceladas).toBe(0);
  });
  it('[US-108] CA5 [CR2-W10] RETIRAR pendiente de ST-02 con 2 docks libres pasa a CANCELADA', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-02');
    anadirBicis(db, 'ST-02', 12);
    const id = tareaPrevia(db, 'RETIRAR', 'ST-02', null, 4, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('CANCELADA');
    expect(res.body.canceladas).toBe(1);
    expect(res.body.tareasCanceladas).toEqual([{ id, tipo: 'RETIRAR' }]);
  });
  it('[US-108] CA6 [CR2-W10] RETIRAR pendiente de ST-02 con 1 dock libre sigue PENDIENTE', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-02');
    anadirBicis(db, 'ST-02', 13);
    const id = tareaPrevia(db, 'RETIRAR', 'ST-02', null, 4, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('PENDIENTE');
    expect(res.body.canceladas).toBe(0);
  });
  it('[US-109] CA1 [CR2-W10] RECARGAR pendiente de P-018 con batería 20 pasa a CANCELADA', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET bateria = 20 WHERE id = 'P-018'").run();
    const id = tareaPrevia(db, 'RECARGAR', null, 'P-018', null, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('CANCELADA');
    expect(res.body.canceladas).toBe(1);
    expect(res.body.tareasCanceladas).toEqual([{ id, tipo: 'RECARGAR' }]);
  });
  it('[US-109] CA2 [CR2-W10] RECARGAR ASIGNADA de P-018 con batería 100 no se toca', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET bateria = 100 WHERE id = 'P-018'").run();
    const id = tareaPrevia(db, 'RECARGAR', null, 'P-018', null, 'ASIGNADA');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(res.body.canceladas).toBe(0);
  });
  it('[US-109] CA3 [CR2-W10] RECOGER pendiente de P-003 ya recogido pasa a CANCELADA', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'FUERA_DE_ESTACION', estacion_id = NULL, zona_id = 'Z-01' WHERE id = 'P-003'").run();
    const id = tareaPrevia(db, 'RECOGER', null, 'P-003', null, 'PENDIENTE');
    const rec = await request(app)
      .post('/api/vehiculos/P-003/recoger')
      .set('X-Reloj', '2026-12-01T08:50:00+01:00')
      .set('X-Usuario', 'u4')
      .send({ estacionId: 'ST-01' });
    expect(rec.status).toBe(200);
    expect(db.prepare("SELECT estado, estacion_id FROM vehiculos WHERE id = 'P-003'").get()).toEqual({
      estado: 'DISPONIBLE',
      estacion_id: 'ST-01',
    });
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('CANCELADA');
    expect(res.body.canceladas).toBe(1);
    expect(res.body.tareasCanceladas).toEqual([{ id, tipo: 'RECOGER' }]);
  });
  it('[US-109] CA4 [CR2-W10] RECOGER pendiente de P-003 AVERIADO pasa a CANCELADA', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO', estacion_id = NULL, zona_id = 'Z-01' WHERE id = 'P-003'").run();
    db.prepare(
      "INSERT INTO incidencias (vehiculo_id, usuario_id, tipo, gravedad, estado, descripcion, creada) VALUES ('P-003', 'u2', 'FRENOS', 'GRAVE', 'ABIERTA', 'Freno sin respuesta', '2026-12-01T08:00:00+01:00')",
    ).run();
    const id = tareaPrevia(db, 'RECOGER', null, 'P-003', null, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('CANCELADA');
    expect(res.body.canceladas).toBe(1);
    expect(res.body.tareasCanceladas).toEqual([{ id, tipo: 'RECOGER' }]);
  });
  it('[US-109] CA5 [CR2-W10] RECARGAR pendiente de P-018 AVERIADO pasa a CANCELADA', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO', bateria = 10 WHERE id = 'P-018'").run();
    db.prepare(
      "INSERT INTO incidencias (vehiculo_id, usuario_id, tipo, gravedad, estado, descripcion, creada) VALUES ('P-018', 'u2', 'FRENOS', 'GRAVE', 'ABIERTA', 'Freno sin respuesta', '2026-12-01T08:00:00+01:00')",
    ).run();
    const id = tareaPrevia(db, 'RECARGAR', null, 'P-018', null, 'PENDIENTE');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('CANCELADA');
    expect(res.body.canceladas).toBe(1);
    expect(res.body.tareasCanceladas).toEqual([{ id, tipo: 'RECARGAR' }]);
  });
});
