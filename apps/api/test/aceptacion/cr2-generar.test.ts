import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Db = ReturnType<typeof nuevaApp>['db'];

const RELOJ = '2026-12-01T09:00:00+01:00';
let contador = 900;

function ejecutar(app: ReturnType<typeof nuevaApp>['app'], reloj: string = RELOJ) {
  return request(app).post('/api/rebalanceo/ejecutar').set('X-Reloj', reloj).set('X-Usuario', 'u4');
}

/** Quita los vehículos de la estación (salvo los conservados) y lo que depende de ellos. */
function vaciar(db: Db, est: string, conservar: string[] = []) {
  const ids = (db.prepare('SELECT id FROM vehiculos WHERE estacion_id = ?').all(est) as { id: string }[])
    .map((v) => v.id)
    .filter((id) => !conservar.includes(id));
  for (const id of ids) {
    db.prepare('DELETE FROM incidencias WHERE vehiculo_id = ?').run(id);
    db.prepare('DELETE FROM reservas WHERE vehiculo_id = ?').run(id);
    db.prepare('DELETE FROM prestamos WHERE vehiculo_id = ?').run(id);
    db.prepare('DELETE FROM vehiculos WHERE id = ?').run(id);
  }
}

/** Añade n bicis en la estación con el estado dado. */
function anadirBicis(db: Db, est: string, n: number, estado = 'DISPONIBLE') {
  for (let i = 0; i < n; i++) {
    contador++;
    db.prepare('INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, NULL)').run(
      `B-${contador}`, 'BICI', est, estado,
    );
  }
}

function capacidad(db: Db, est: string, cap: number) {
  db.prepare('UPDATE estaciones SET capacidad = ? WHERE id = ?').run(cap, est);
}

type Tarea = { id: number; tipo: string; estacion_id: string | null; vehiculo_id: string | null; cantidad: number | null; prioridad: string; estado: string };
function tareas(db: Db, tipo: string, est?: string): Tarea[] {
  if (est) return db.prepare('SELECT * FROM tareas WHERE tipo = ? AND estacion_id = ? ORDER BY id').all(tipo, est) as Tarea[];
  return db.prepare('SELECT * FROM tareas WHERE tipo = ? ORDER BY id').all(tipo) as Tarea[];
}
function total(db: Db): number {
  return (db.prepare('SELECT COUNT(*) AS n FROM tareas').get() as { n: number }).n;
}

async function dentroDeHorario(reloj: string) {
  const { app, db } = nuevaApp();
  const res = await ejecutar(app, reloj);
  expect(res.status).toBe(200);
  expect(res.body.creadas).toBe(3);
  expect(tareas(db, 'RECARGAR').map((t) => t.vehiculo_id)).toEqual(['P-018', 'P-019', 'P-020']);
  return { res, db };
}

async function fueraDeHorario(reloj: string) {
  const { app, db } = nuevaApp();
  const res = await ejecutar(app, reloj);
  expect(res.status).toBe(409);
  expect(res.body.code).toBe('FUERA_DE_SERVICIO');
  expect(total(db)).toBe(0);
  expect(db.prepare("SELECT COUNT(*) AS n FROM tareas WHERE estado = 'CANCELADA'").get()).toEqual({ n: 0 });
}

function esperarTarea(db: Db, tipo: string, est: string, cantidad: number, prioridad: string) {
  const t = tareas(db, tipo, est);
  expect(t.length).toBe(1);
  expect(t[0]?.estado).toBe('PENDIENTE');
  expect(t[0]?.cantidad).toBe(cantidad);
  expect(t[0]?.prioridad).toBe(prioridad);
}

describe('cr2-generar', () => {
  it('[US-100] CA1 [CR2-W1] u4 ejecuta el proceso a las 09:00 y se crean 3 tareas RECARGAR', async () => {
    const { res, db } = await dentroDeHorario('2026-12-01T09:00:00+01:00');
    expect(tareas(db, 'REPONER').length).toBe(0);
    expect(tareas(db, 'RETIRAR').length).toBe(0);
    expect(tareas(db, 'RECOGER').length).toBe(0);
    expect(res.body.tareas.length).toBe(3);
  });
  it('[US-100] CA2 [CR2-W1] u4 ejecuta el proceso a las 21:59 y se crean 3 tareas RECARGAR', async () => {
    await dentroDeHorario('2026-12-01T21:59:00+01:00');
  });
  it('[US-100] CA3 [CR2-W1] u4 no ejecuta el proceso a las 06:59', async () => {
    await fueraDeHorario('2026-12-01T06:59:00+01:00');
  });
  it('[US-100] CA4 [CR2-W1] u4 no ejecuta el proceso a las 22:05', async () => {
    await fueraDeHorario('2026-12-01T22:05:00+01:00');
  });
  it('[US-100] CA5 [CR2-W1] u4 ejecuta el proceso justo a las 07:00:00 (límite)', async () => {
    await dentroDeHorario('2026-12-01T07:00:00+01:00');
  });
  it('[US-100] CA6 [CR2-W1] u4 ejecuta el proceso justo a las 22:00:00 (límite)', async () => {
    await dentroDeHorario('2026-12-01T22:00:00+01:00');
  });
  it('[US-100] CA7 [CR2-W1] u4 no ejecuta el proceso a las 22:00:01', async () => {
    await fueraDeHorario('2026-12-01T22:00:01+01:00');
  });
  it('[US-100] CA8 [CR2-W1] u4 fuera de horario no cancela la tarea REPONER ST-07 pendiente', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 4);
    db.prepare(
      "INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en) VALUES ('REPONER', 'ST-07', NULL, 4, 'MEDIA', 'PENDIENTE', '2026-12-01T08:00:00+01:00')",
    ).run();
    const res = await ejecutar(app, '2026-12-01T22:05:00+01:00');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('FUERA_DE_SERVICIO');
    const t = tareas(db, 'REPONER', 'ST-07');
    expect(t.length).toBe(1);
    expect(t[0]?.estado).toBe('PENDIENTE');
    expect(total(db)).toBe(1);
  });
  it('[US-101] CA1 [CR2-W2] ST-07 con 2 reservables genera REPONER de 4 con prioridad MEDIA', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 2);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'REPONER', 'ST-07', 4, 'MEDIA');
  });
  it('[US-101] CA2 [CR2-W2] ST-07 con 0 reservables genera REPONER de 6 con prioridad ALTA', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'REPONER', 'ST-07', 6, 'ALTA');
  });
  it('[US-101] CA3 [CR2-W2] ST-07 con 3 reservables (25 % exacto) no genera REPONER', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 3);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(tareas(db, 'REPONER', 'ST-07').length).toBe(0);
  });
  it('[US-101] CA4 [CR2-W2] ST-07 con 2 reservables y P-018 con batería 19 genera REPONER de 4', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07', ['P-018']);
    anadirBicis(db, 'ST-07', 2);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'REPONER', 'ST-07', 4, 'MEDIA');
  });
  it('[US-101] CA5 [CR2-W2] ST-08 con 4 reservables de semilla (25 % exacto) no genera REPONER', async () => {
    const { app, db } = nuevaApp();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(tareas(db, 'REPONER', 'ST-08').length).toBe(0);
  });
  it('[US-101] CA6 [CR2-W2] ST-08 con B-056 RESERVADO por u1 genera REPONER de 5', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-056'").run();
    db.prepare(
      "INSERT INTO reservas (usuario_id, vehiculo_id, creada, expira, estado) VALUES ('u1', 'B-056', '2026-12-01T08:58:00+01:00', '2026-12-01T09:13:00+01:00', 'ACTIVA')",
    ).run();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'REPONER', 'ST-08', 5, 'MEDIA');
  });
  it('[US-101] CA7 [CR2-W2] ST-03 con 3 reservables (25 % = 3,5) genera REPONER de 4', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-03');
    anadirBicis(db, 'ST-03', 3);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'REPONER', 'ST-03', 4, 'MEDIA');
  });
  it('[US-101] CA8 [CR2-W2] ST-03 con 4 reservables (25 % = 3,5) no genera REPONER', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-03');
    anadirBicis(db, 'ST-03', 4);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(tareas(db, 'REPONER', 'ST-03').length).toBe(0);
  });
  it('[US-102] CA7 [CR2-W2] ST-07 con 12 AVERIADO genera REPONER de 6 y RETIRAR de 3', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 12, 'AVERIADO');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'REPONER', 'ST-07', 6, 'ALTA');
    esperarTarea(db, 'RETIRAR', 'ST-07', 3, 'ALTA');
  });
  it('[US-102] CA1 [CR2-W3] ST-02 con 13 presentes genera RETIRAR de 3', async () => {
    const { app, db } = nuevaApp();
    anadirBicis(db, 'ST-02', 2);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'RETIRAR', 'ST-02', 3, 'MEDIA');
  });
  it('[US-102] CA2 [CR2-W3] ST-01 de semilla con 2 docks libres (12,5 %) no genera RETIRAR', async () => {
    const { app, db } = nuevaApp();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(tareas(db, 'RETIRAR', 'ST-01').length).toBe(0);
  });
  it('[US-102] CA3 [CR2-W3] ST-01 con 15 presentes genera RETIRAR de 3', async () => {
    const { app, db } = nuevaApp();
    anadirBicis(db, 'ST-01', 1);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'RETIRAR', 'ST-01', 3, 'MEDIA');
  });
  it('[US-102] CA4 [CR2-W3] ST-06 con 16 presentes genera RETIRAR de 4 con prioridad ALTA', async () => {
    const { app, db } = nuevaApp();
    anadirBicis(db, 'ST-06', 3);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'RETIRAR', 'ST-06', 4, 'ALTA');
  });
  it('[US-102] CA5 [CR2-W3] ST-07 con 11 presentes (10 % = 1,2) genera RETIRAR de 2', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 11);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'RETIRAR', 'ST-07', 2, 'MEDIA');
  });
  it('[US-102] CA6 [CR2-W3] ST-03 de semilla con 2 docks libres (10 % = 1,4) no genera RETIRAR', async () => {
    const { app, db } = nuevaApp();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(tareas(db, 'RETIRAR', 'ST-03').length).toBe(0);
  });
  it('[US-102] CA8 [CR2-W3] ST-07 con 12 AVERIADO genera RETIRAR de 3 y REPONER de 6', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 12, 'AVERIADO');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    esperarTarea(db, 'RETIRAR', 'ST-07', 3, 'ALTA');
    esperarTarea(db, 'REPONER', 'ST-07', 6, 'ALTA');
  });
});
