import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const RELOJ = '2026-12-01T09:00:00+01:00';

type Db = ReturnType<typeof nuevaApp>['db'];

function tarea(db: Db, estado: string, asignadaA: string | null = null, est: string | null = 'ST-07', tipo = 'REPONER'): number {
  const hecha = estado === 'HECHA' ? RELOJ : null;
  const r = db
    .prepare(
      'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a, hecha_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run(tipo, est, null, 2, 'ALTA', estado, RELOJ, asignadaA, hecha);
  return Number(r.lastInsertRowid);
}
function limpiar(db: Db) {
  db.prepare('DELETE FROM tareas').run();
}
function estadoDe(db: Db, id: number) {
  return db.prepare('SELECT estado, asignada_a FROM tareas WHERE id = ?').get(id) as { estado: string; asignada_a: string | null };
}
function asignadasU4(db: Db): number {
  const r = db.prepare("SELECT COUNT(*) AS n FROM tareas WHERE estado='ASIGNADA' AND asignada_a='u4'").get() as { n: number };
  return Number(r.n);
}
function tomar(app: ReturnType<typeof nuevaApp>['app'], id: number, usuario: string) {
  return request(app).post('/api/tareas/' + id + '/tomar').set('X-Reloj', RELOJ).set('X-Usuario', usuario);
}

describe('cr2-tomar', () => {
  it('[US-110] CA1 [CR2-W7] u4 sin tareas toma la REPONER de ST-07', async () => {
    const { app, db } = nuevaApp();
    limpiar(db);
    const id = tarea(db, 'PENDIENTE');
    const res = await tomar(app, id, 'u4');
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('ASIGNADA');
    expect(res.body.asignadaA).toBe('u4');
    expect(estadoDe(db, id)).toEqual({ estado: 'ASIGNADA', asignada_a: 'u4' });
  });

  it('[US-110] CA2 [CR2-W7] u4 con 2 tareas toma la tercera (límite)', async () => {
    const { app, db } = nuevaApp();
    limpiar(db);
    tarea(db, 'ASIGNADA', 'u4', 'ST-01');
    tarea(db, 'ASIGNADA', 'u4', 'ST-02');
    const id = tarea(db, 'PENDIENTE');
    const res = await tomar(app, id, 'u4');
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('ASIGNADA');
    expect(res.body.asignadaA).toBe('u4');
    expect(estadoDe(db, id)).toEqual({ estado: 'ASIGNADA', asignada_a: 'u4' });
    expect(asignadasU4(db)).toBe(3);
  });

  it('[US-110] CA4 [CR2-W7] u4 con una tarea HECHA recupera cupo y toma otra', async () => {
    const { app, db } = nuevaApp();
    limpiar(db);
    tarea(db, 'ASIGNADA', 'u4', 'ST-01');
    tarea(db, 'ASIGNADA', 'u4', 'ST-02');
    tarea(db, 'HECHA', 'u4', 'ST-03');
    const id = tarea(db, 'PENDIENTE');
    const res = await tomar(app, id, 'u4');
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('ASIGNADA');
    expect(res.body.asignadaA).toBe('u4');
    expect(estadoDe(db, id)).toEqual({ estado: 'ASIGNADA', asignada_a: 'u4' });
    expect(asignadasU4(db)).toBe(3);
  });

  it('[US-110] CA3 [CR2-W7] u4 con 3 tareas no puede tomar una cuarta', async () => {
    const { app, db } = nuevaApp();
    limpiar(db);
    tarea(db, 'ASIGNADA', 'u4', 'ST-01');
    tarea(db, 'ASIGNADA', 'u4', 'ST-02');
    tarea(db, 'ASIGNADA', 'u4', 'ST-03');
    const id = tarea(db, 'PENDIENTE');
    const res = await tomar(app, id, 'u4');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('CUPO_OPERARIO');
    expect(estadoDe(db, id)).toEqual({ estado: 'PENDIENTE', asignada_a: null });
    expect(asignadasU4(db)).toBe(3);
  });

  it('[US-111] CA1 [CR2-W7] u1 USUARIO no puede tomar una tarea', async () => {
    const { app, db } = nuevaApp();
    limpiar(db);
    const id = tarea(db, 'PENDIENTE');
    const res = await tomar(app, id, 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(estadoDe(db, id)).toEqual({ estado: 'PENDIENTE', asignada_a: null });
  });

  it('[US-111] CA2 [CR2-W7] u5 GESTOR no puede tomar una tarea', async () => {
    const { app, db } = nuevaApp();
    limpiar(db);
    const id = tarea(db, 'PENDIENTE');
    const res = await tomar(app, id, 'u5');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(estadoDe(db, id)).toEqual({ estado: 'PENDIENTE', asignada_a: null });
  });

  it('[US-111] CA3 [CR2-W7] u4 no puede tomar una tarea ya ASIGNADA', async () => {
    const { app, db } = nuevaApp();
    limpiar(db);
    const id = tarea(db, 'ASIGNADA', 'u4');
    const res = await tomar(app, id, 'u4');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('TRANSICION_INVALIDA');
    expect(estadoDe(db, id)).toEqual({ estado: 'ASIGNADA', asignada_a: 'u4' });
  });

  it('[US-111] CA4 [CR2-W7] u4 no puede tomar una tarea HECHA', async () => {
    const { app, db } = nuevaApp();
    limpiar(db);
    const id = tarea(db, 'HECHA');
    const res = await tomar(app, id, 'u4');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('TRANSICION_INVALIDA');
    expect(estadoDe(db, id).estado).toBe('HECHA');
  });

  it('[US-111] CA5 [CR2-W7] u4 no puede tomar una tarea CANCELADA', async () => {
    const { app, db } = nuevaApp();
    limpiar(db);
    const id = tarea(db, 'CANCELADA');
    const res = await tomar(app, id, 'u4');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('TRANSICION_INVALIDA');
    expect(estadoDe(db, id).estado).toBe('CANCELADA');
  });
});
