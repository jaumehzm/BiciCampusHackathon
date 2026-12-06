import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const RELOJ = '2026-12-01T09:00:00+01:00';

type Db = ReturnType<typeof nuevaApp>['db'];
type App = ReturnType<typeof nuevaApp>['app'];
type V = { id: string; reservable: boolean; bateriaBaja: boolean };

function recargar(db: Db): number {
  db.prepare('DELETE FROM tareas').run();
  const r = db
    .prepare(
      'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run('RECARGAR', 'ST-07', 'P-018', null, 'BAJA', 'ASIGNADA', RELOJ, 'u4');
  return Number(r.lastInsertRowid);
}
function reponer(db: Db, estado: string, asignadaA: string | null): number {
  db.prepare('DELETE FROM tareas').run();
  const r = db
    .prepare(
      'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run('REPONER', 'ST-07', null, 4, 'BAJA', estado, RELOJ, asignadaA);
  return Number(r.lastInsertRowid);
}
function completar(app: App, id: number, usuario: string, cuerpo?: object) {
  const r = request(app)
    .post('/api/tareas/' + id + '/completar')
    .set('X-Reloj', RELOJ)
    .set('X-Usuario', usuario);
  return cuerpo ? r.send(cuerpo) : r;
}
function tarea(db: Db, id: number) {
  return db.prepare('SELECT estado, asignada_a FROM tareas WHERE id = ?').get(id) as {
    estado: string;
    asignada_a: string | null;
  };
}
function veh(db: Db, id: string) {
  return db.prepare('SELECT estado, bateria, estacion_id FROM vehiculos WHERE id = ?').get(id) as {
    estado: string;
    bateria: number;
    estacion_id: string | null;
  };
}
function listar(app: App, query: string) {
  return request(app).get('/api/vehiculos' + query).set('X-Reloj', RELOJ).set('X-Usuario', 'u1');
}
function porId(res: { body: { vehiculos: V[] } }, id: string): V | undefined {
  return res.body.vehiculos.find((v) => v.id === id);
}
const CUERPO = { origenId: 'ST-01', vehiculoIds: ['B-001'] };

describe('cr2-completar-recargar', () => {
  it('[US-116] CA1 [CR2-W8] u4 completa RECARGAR de P-018 y la batería queda en 100', async () => {
    const { app, db } = nuevaApp();
    const id = recargar(db);
    const res = await completar(app, id, 'u4');
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('HECHA');
    expect(tarea(db, id).estado).toBe('HECHA');
    expect(veh(db, 'P-018')).toEqual({ estado: 'DISPONIBLE', bateria: 100, estacion_id: 'ST-07' });
  });

  it('[US-116] CA2 [CR2-W8] u1 USUARIO no puede completar una tarea', async () => {
    const { app, db } = nuevaApp();
    const id = reponer(db, 'ASIGNADA', 'u4');
    const antes = veh(db, 'B-001');
    const res = await completar(app, id, 'u1', CUERPO);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(tarea(db, id).estado).toBe('ASIGNADA');
    expect(veh(db, 'B-001')).toEqual(antes);
    expect(veh(db, 'B-001').estado).toBe('DISPONIBLE');
    expect(veh(db, 'B-001').estacion_id).toBe('ST-01');
  });

  it('[US-116] CA3 [CR2-W8] u5 GESTOR no puede completar una tarea', async () => {
    const { app, db } = nuevaApp();
    const id = reponer(db, 'ASIGNADA', 'u4');
    const res = await completar(app, id, 'u5', CUERPO);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(tarea(db, id).estado).toBe('ASIGNADA');
  });

  it('[US-116] CA8 [CR2-W8] u1 con lista vacía recibe ROL_NO_AUTORIZADO antes que VEHICULOS_INSUFICIENTES', async () => {
    const { app, db } = nuevaApp();
    const id = reponer(db, 'ASIGNADA', 'u4');
    const res = await completar(app, id, 'u1', { origenId: 'ST-01', vehiculoIds: [] });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(tarea(db, id).estado).toBe('ASIGNADA');
  });

  it('[US-116] CA4 [CR2-W8] otro OPERARIO no puede completar la tarea de u4', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE usuarios SET rol = 'OPERARIO' WHERE id = 'u2'").run();
    const id = reponer(db, 'ASIGNADA', 'u4');
    const res = await completar(app, id, 'u2', CUERPO);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(tarea(db, id)).toEqual({ estado: 'ASIGNADA', asignada_a: 'u4' });
  });

  it('[US-116] CA5 [CR2-W8] u4 no puede completar una tarea PENDIENTE sin tomar', async () => {
    const { app, db } = nuevaApp();
    const id = reponer(db, 'PENDIENTE', null);
    const res = await completar(app, id, 'u4', CUERPO);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('TRANSICION_INVALIDA');
    expect(tarea(db, id).estado).toBe('PENDIENTE');
  });

  it('[US-116] CA6 [CR2-W8] u4 no puede completar una tarea HECHA', async () => {
    const { app, db } = nuevaApp();
    const id = reponer(db, 'HECHA', 'u4');
    const res = await completar(app, id, 'u4', CUERPO);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('TRANSICION_INVALIDA');
    expect(tarea(db, id).estado).toBe('HECHA');
  });

  it('[US-116] CA7 [CR2-W8] u4 no puede completar una tarea CANCELADA', async () => {
    const { app, db } = nuevaApp();
    const id = reponer(db, 'CANCELADA', 'u4');
    const res = await completar(app, id, 'u4', CUERPO);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('TRANSICION_INVALIDA');
    expect(tarea(db, id).estado).toBe('CANCELADA');
  });

  it('[US-117] CA1 [E1-R6] P-018 con batería 19 no es reservable', async () => {
    const { app } = nuevaApp();
    const res = await listar(app, '?tipo=PATINETE&estacionId=ST-07');
    expect(res.status).toBe(200);
    expect(porId(res, 'P-018')?.reservable).toBe(false);
    expect(porId(res, 'P-018')?.bateriaBaja).toBe(true);
  });

  it('[US-117] CA2 [E1-R6] P-017 con batería 20 (límite) es reservable', async () => {
    const { app } = nuevaApp();
    const res = await listar(app, '?tipo=PATINETE&estacionId=ST-06');
    expect(res.status).toBe(200);
    expect(porId(res, 'P-017')?.reservable).toBe(true);
    expect(porId(res, 'P-017')?.bateriaBaja).toBe(false);
  });

  it('[US-117] CA3 [E1-R6] P-018 recargado con batería 100 vuelve a ser reservable', async () => {
    const { app, db } = nuevaApp();
    const id = recargar(db);
    const comp = await completar(app, id, 'u4');
    expect(comp.status).toBe(200);
    expect(tarea(db, id).estado).toBe('HECHA');
    const res = await listar(app, '?tipo=PATINETE&estacionId=ST-07');
    expect(res.status).toBe(200);
    expect(porId(res, 'P-018')?.reservable).toBe(true);
    expect(porId(res, 'P-018')?.bateriaBaja).toBe(false);
  });
});
