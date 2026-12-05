import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Db = ReturnType<typeof nuevaApp>['db'];
type App = ReturnType<typeof nuevaApp>['app'];

const RELOJ = '2026-12-01T09:00:00+01:00';
let contador = 700;

function ejecutar(app: App) {
  return request(app).post('/api/rebalanceo/ejecutar').set('X-Reloj', RELOJ).set('X-Usuario', 'u4');
}
function cola(app: App, usuario: string) {
  return request(app).get('/api/tareas').set('X-Reloj', RELOJ).set('X-Usuario', usuario);
}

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
function anadirBicis(db: Db, est: string, n: number) {
  for (let i = 0; i < n; i++) {
    contador++;
    db.prepare('INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, NULL)').run(
      `B-${contador}`, 'BICI', est, 'DISPONIBLE',
    );
  }
}
function prioridad(db: Db, tipo: string, est: string): { prioridad: string; estado: string }[] {
  return db
    .prepare('SELECT prioridad, estado FROM tareas WHERE tipo = ? AND estacion_id = ? ORDER BY id')
    .all(tipo, est) as { prioridad: string; estado: string }[];
}
function prioridadVeh(db: Db, tipo: string, veh: string): { prioridad: string; estado: string }[] {
  return db
    .prepare('SELECT prioridad, estado FROM tareas WHERE tipo = ? AND vehiculo_id = ? ORDER BY id')
    .all(tipo, veh) as { prioridad: string; estado: string }[];
}
function borrarTareas(db: Db) {
  db.prepare('DELETE FROM tareas').run();
}
function insertar(
  db: Db, tipo: string, est: string | null, veh: string | null, cantidad: number | null,
  prio: string, estado: string, creada: string,
) {
  db.prepare(
    'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(tipo, est, veh, cantidad, prio, estado, creada);
}
type TareaApi = { id: number; tipo: string; estacionId: string | null; vehiculoId: string | null; estado: string; prioridad: string };
const etiqueta = (t: TareaApi) => t.tipo + ' ' + (t.estacionId ?? t.vehiculoId);

describe('cr2-prioridad', () => {
  it('[US-106] CA1 [CR2-W6] ST-07 con 0 reservables genera REPONER con prioridad ALTA', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(prioridad(db, 'REPONER', 'ST-07')).toEqual([{ prioridad: 'ALTA', estado: 'PENDIENTE' }]);
  });
  it('[US-106] CA2 [CR2-W6] ST-07 con 1 reservable genera REPONER con prioridad MEDIA', async () => {
    const { app, db } = nuevaApp();
    vaciar(db, 'ST-07');
    anadirBicis(db, 'ST-07', 1);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(prioridad(db, 'REPONER', 'ST-07')).toEqual([{ prioridad: 'MEDIA', estado: 'PENDIENTE' }]);
  });
  it('[US-106] CA3 [CR2-W6] ST-06 con 0 docks libres genera RETIRAR con prioridad ALTA', async () => {
    const { app, db } = nuevaApp();
    anadirBicis(db, 'ST-06', 3);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(prioridad(db, 'RETIRAR', 'ST-06')).toEqual([{ prioridad: 'ALTA', estado: 'PENDIENTE' }]);
  });
  it('[US-106] CA4 [CR2-W6] ST-02 con 1 dock libre genera RETIRAR con prioridad MEDIA', async () => {
    const { app, db } = nuevaApp();
    anadirBicis(db, 'ST-02', 2);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(prioridad(db, 'RETIRAR', 'ST-02')).toEqual([{ prioridad: 'MEDIA', estado: 'PENDIENTE' }]);
  });
  it('[US-106] CA5 [CR2-W6] RECOGER y RECARGAR llevan prioridad BAJA', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estacion_id = NULL, estado = 'FUERA_DE_ESTACION', zona_id = 'Z-01' WHERE id = 'P-003'").run();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(prioridadVeh(db, 'RECOGER', 'P-003')).toEqual([{ prioridad: 'BAJA', estado: 'PENDIENTE' }]);
    expect(prioridadVeh(db, 'RECARGAR', 'P-018')).toEqual([{ prioridad: 'BAJA', estado: 'PENDIENTE' }]);
  });
  it('[US-107] CA1 [CR2-W6] la cola ordena ALTA, MEDIA y BAJA', async () => {
    const { app, db } = nuevaApp();
    borrarTareas(db);
    insertar(db, 'RECARGAR', null, 'P-018', null, 'BAJA', 'PENDIENTE', '2026-12-01T09:00:00+01:00');
    insertar(db, 'RETIRAR', 'ST-02', null, 3, 'MEDIA', 'PENDIENTE', '2026-12-01T09:05:00+01:00');
    insertar(db, 'REPONER', 'ST-07', null, 6, 'ALTA', 'PENDIENTE', '2026-12-01T09:10:00+01:00');
    const res = await cola(app, 'u4');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect((res.body.tareas as TareaApi[]).map(etiqueta)).toEqual(['REPONER ST-07', 'RETIRAR ST-02', 'RECARGAR P-018']);
  });
  it('[US-107] CA2 [CR2-W6] con la misma prioridad MEDIA va primero la más antigua', async () => {
    const { app, db } = nuevaApp();
    borrarTareas(db);
    // Insertada primero la más reciente, para que no ordene por id.
    insertar(db, 'REPONER', 'ST-07', null, 4, 'MEDIA', 'PENDIENTE', '2026-12-01T09:05:00+01:00');
    insertar(db, 'RETIRAR', 'ST-02', null, 3, 'MEDIA', 'PENDIENTE', '2026-12-01T09:00:00+01:00');
    const res = await cola(app, 'u4');
    expect(res.status).toBe(200);
    expect((res.body.tareas as TareaApi[]).map(etiqueta)).toEqual(['RETIRAR ST-02', 'REPONER ST-07']);
  });
  it('[US-107] CA5 [CR2-W6] con el mismo creadaEn va primero la tarea de menor id', async () => {
    const { app, db } = nuevaApp();
    const ej = await ejecutar(app);
    expect(ej.status).toBe(200);
    const ids = (db.prepare("SELECT id FROM tareas WHERE tipo = 'RECARGAR' ORDER BY id").all() as { id: number }[]).map((r) => r.id);
    expect(ids.length).toBe(3);
    const res = await cola(app, 'u4');
    expect(res.status).toBe(200);
    const lista = (res.body.tareas as TareaApi[]).filter((t) => t.tipo === 'RECARGAR');
    expect(lista.map((t) => t.id)).toEqual(ids);
    expect(lista.map((t) => t.vehiculoId)).toEqual(['P-018', 'P-019', 'P-020']);
  });
  it('[US-107] CA6 [CR2-W6] la cola no incluye las tareas HECHA ni CANCELADA', async () => {
    const { app, db } = nuevaApp();
    borrarTareas(db);
    insertar(db, 'REPONER', 'ST-07', null, 6, 'ALTA', 'PENDIENTE', '2026-12-01T09:00:00+01:00');
    insertar(db, 'RETIRAR', 'ST-02', null, 3, 'MEDIA', 'ASIGNADA', '2026-12-01T09:01:00+01:00');
    insertar(db, 'RECARGAR', null, 'P-018', null, 'BAJA', 'HECHA', '2026-12-01T09:02:00+01:00');
    insertar(db, 'RECOGER', null, 'P-003', null, 'BAJA', 'CANCELADA', '2026-12-01T09:03:00+01:00');
    const res = await cola(app, 'u4');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    const tareas = res.body.tareas as TareaApi[];
    expect(tareas.map((t) => etiqueta(t) + ' ' + t.estado)).toEqual(['REPONER ST-07 PENDIENTE', 'RETIRAR ST-02 ASIGNADA']);
  });
  it('[US-107] CA3 [CR2-W6] u1 no puede ver la cola de tareas', async () => {
    const { app, db } = nuevaApp();
    borrarTareas(db);
    insertar(db, 'REPONER', 'ST-07', null, 6, 'ALTA', 'PENDIENTE', '2026-12-01T09:00:00+01:00');
    const res = await cola(app, 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(res.body.tareas).toBeUndefined();
  });
  it('[US-107] CA4 [CR2-W6] u5 GESTOR no puede ver la cola de tareas', async () => {
    const { app, db } = nuevaApp();
    borrarTareas(db);
    insertar(db, 'REPONER', 'ST-07', null, 6, 'ALTA', 'PENDIENTE', '2026-12-01T09:00:00+01:00');
    const res = await cola(app, 'u5');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(res.body.tareas).toBeUndefined();
  });
});
