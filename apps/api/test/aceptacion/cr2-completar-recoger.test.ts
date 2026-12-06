import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const RELOJ = '2026-12-01T09:00:00+01:00';
const RELOJ_NOCHE = '2026-12-01T22:30:00+01:00';

type Db = ReturnType<typeof nuevaApp>['db'];
type App = ReturnType<typeof nuevaApp>['app'];

function tarea(db: Db): number {
  db.prepare('DELETE FROM tareas').run();
  const r = db
    .prepare(
      'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run('RECOGER', null, 'P-003', null, 'BAJA', 'ASIGNADA', RELOJ, 'u4');
  return Number(r.lastInsertRowid);
}
// Deja en la estación exactamente n bicis DISPONIBLE (B-031.. de relleno); el resto queda sin estación.
function dejarPresentes(db: Db, est: string, n: number) {
  db.prepare('UPDATE vehiculos SET estacion_id = NULL WHERE estacion_id = ?').run(est);
  for (let i = 0; i < n; i++) {
    const id = 'B-' + String(31 + i).padStart(3, '0');
    db.prepare("UPDATE vehiculos SET estacion_id = ?, estado = 'DISPONIBLE', zona_id = NULL WHERE id = ?").run(est, id);
  }
}
function p003Fuera(db: Db) {
  db.prepare("UPDATE vehiculos SET estado='FUERA_DE_ESTACION', estacion_id=NULL, zona_id='Z-01' WHERE id='P-003'").run();
}
function p003EnSt01(db: Db) {
  db.prepare("UPDATE vehiculos SET estado='DISPONIBLE', estacion_id='ST-01', zona_id=NULL WHERE id='P-003'").run();
}
function completar(app: App, id: number, cuerpo: object, reloj = RELOJ) {
  return request(app)
    .post('/api/tareas/' + id + '/completar')
    .set('X-Reloj', reloj)
    .set('X-Usuario', 'u4')
    .send(cuerpo);
}
function estadoTarea(db: Db, id: number) {
  return (db.prepare('SELECT estado, asignada_a FROM tareas WHERE id = ?').get(id) as { estado: string; asignada_a: string | null });
}
function p003(db: Db) {
  return db.prepare("SELECT estado, estacion_id, zona_id FROM vehiculos WHERE id = 'P-003'").get() as {
    estado: string;
    estacion_id: string | null;
    zona_id: string | null;
  };
}
const FUERA = { estado: 'FUERA_DE_ESTACION', estacion_id: null, zona_id: 'Z-01' };

describe('cr2-completar-recoger', () => {
  it('[US-115] CA1 [CR2-W8] u4 completa RECOGER de P-003 en ST-01', async () => {
    const { app, db } = nuevaApp();
    dejarPresentes(db, 'ST-01', 14);
    p003Fuera(db);
    const id = tarea(db);
    const res = await completar(app, id, { estacionId: 'ST-01' });
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('HECHA');
    expect(estadoTarea(db, id).estado).toBe('HECHA');
    expect(p003(db)).toEqual({ estado: 'DISPONIBLE', estacion_id: 'ST-01', zona_id: null });
  });

  it('[US-115] CA4 [CR2-W8] u4 completa RECOGER a las 22:30 fuera de horario', async () => {
    const { app, db } = nuevaApp();
    dejarPresentes(db, 'ST-01', 14);
    p003Fuera(db);
    const id = tarea(db);
    const res = await completar(app, id, { estacionId: 'ST-01' }, RELOJ_NOCHE);
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('HECHA');
    expect(estadoTarea(db, id).estado).toBe('HECHA');
    expect(p003(db)).toEqual({ estado: 'DISPONIBLE', estacion_id: 'ST-01', zona_id: null });
  });

  it('[US-115] CA2 [CR2-W8] ST-06 llena no admite a P-003', async () => {
    const { app, db } = nuevaApp();
    dejarPresentes(db, 'ST-06', 16);
    p003Fuera(db);
    const id = tarea(db);
    const res = await completar(app, id, { estacionId: 'ST-06' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ESTACION_LLENA');
    expect(estadoTarea(db, id).estado).toBe('ASIGNADA');
    expect(p003(db)).toEqual(FUERA);
  });

  it('[US-115] CA7 [CR2-W8] ST-09 inactiva no admite a P-003', async () => {
    const { app, db } = nuevaApp();
    db.prepare('UPDATE estaciones SET activa = 0 WHERE id = ?').run('ST-09');
    p003Fuera(db);
    const id = tarea(db);
    const res = await completar(app, id, { estacionId: 'ST-09' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ESTACION_NO_OPERATIVA');
    expect(estadoTarea(db, id).estado).toBe('ASIGNADA');
    expect(p003(db)).toEqual(FUERA);
  });

  it('[US-115] CA3 [CR2-W8] P-003 ya recogido no se puede completar de nuevo', async () => {
    const { app, db } = nuevaApp();
    dejarPresentes(db, 'ST-01', 13);
    p003EnSt01(db);
    const id = tarea(db);
    const res = await completar(app, id, { estacionId: 'ST-01' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoTarea(db, id).estado).toBe('ASIGNADA');
  });

  it('[US-115] CA8 [CR2-W8] P-003 ya DISPONIBLE gana VEHICULO_NO_DISPONIBLE sobre ST-06 llena', async () => {
    const { app, db } = nuevaApp();
    dejarPresentes(db, 'ST-06', 16);
    p003EnSt01(db);
    const id = tarea(db);
    const res = await completar(app, id, { estacionId: 'ST-06' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoTarea(db, id).estado).toBe('ASIGNADA');
  });

  it('[US-115] CA5 [CR2-W8] estacionId ST-99 inexistente da NO_ENCONTRADO', async () => {
    const { app, db } = nuevaApp();
    p003Fuera(db);
    const id = tarea(db);
    const res = await completar(app, id, { estacionId: 'ST-99' });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
    expect(estadoTarea(db, id).estado).toBe('ASIGNADA');
    expect(p003(db)).toEqual(FUERA);
  });

  it('[US-115] CA6 [CR2-W8] completar RECOGER sin estacionId da PARAMETRO_INVALIDO', async () => {
    const { app, db } = nuevaApp();
    p003Fuera(db);
    const id = tarea(db);
    const res = await completar(app, id, {});
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
    expect(estadoTarea(db, id).estado).toBe('ASIGNADA');
  });
});
