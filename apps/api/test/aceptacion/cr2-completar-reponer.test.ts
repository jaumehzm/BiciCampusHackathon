import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const RELOJ = '2026-12-01T09:00:00+01:00';

type Db = ReturnType<typeof nuevaApp>['db'];

function tarea(db: Db, cantidad = 4): number {
  db.prepare('DELETE FROM tareas').run();
  const r = db
    .prepare(
      'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run('REPONER', 'ST-07', null, cantidad, 'ALTA', 'ASIGNADA', RELOJ, 'u4');
  return Number(r.lastInsertRowid);
}
// Deja en la estación exactamente n bicis DISPONIBLE (B-031..B-042 como relleno); el resto queda sin estación.
function dejarPresentes(db: Db, est: string, n: number) {
  db.prepare('UPDATE vehiculos SET estacion_id = NULL WHERE estacion_id = ?').run(est);
  for (let i = 0; i < n; i++) {
    const id = 'B-' + String(31 + i).padStart(3, '0');
    db.prepare("UPDATE vehiculos SET estacion_id = ?, estado = 'DISPONIBLE' WHERE id = ?").run(est, id);
  }
}
// ST-01 con B-001..B-010 DISPONIBLE y nada más.
function origenSt01(db: Db) {
  db.prepare('UPDATE vehiculos SET estacion_id = NULL WHERE estacion_id = ?').run('ST-01');
  for (let i = 1; i <= 10; i++) {
    const id = 'B-' + String(i).padStart(3, '0');
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-01', estado = 'DISPONIBLE', zona_id = NULL WHERE id = ?").run(id);
  }
}
function completar(app: ReturnType<typeof nuevaApp>['app'], id: number, origenId: string, vehiculoIds: string[]) {
  return request(app)
    .post('/api/tareas/' + id + '/completar')
    .set('X-Reloj', RELOJ)
    .set('X-Usuario', 'u4')
    .send({ origenId, vehiculoIds });
}
function estadoTarea(db: Db, id: number): string {
  return (db.prepare('SELECT estado FROM tareas WHERE id = ?').get(id) as { estado: string }).estado;
}
function veh(db: Db, id: string) {
  return db.prepare('SELECT estado, estacion_id FROM vehiculos WHERE id = ?').get(id) as { estado: string; estacion_id: string | null };
}
function presentes(db: Db, est: string): number {
  return Number((db.prepare('SELECT COUNT(*) AS n FROM vehiculos WHERE estacion_id = ?').get(est) as { n: number }).n);
}

describe('cr2-completar-reponer', () => {
  it('[US-112] CA1 [CR2-W8] u4 completa REPONER de ST-07 con 4 bicis de ST-01', async () => {
    const { app, db } = nuevaApp();
    origenSt01(db);
    dejarPresentes(db, 'ST-07', 2);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-01', ['B-001', 'B-002', 'B-003', 'B-004']);
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('HECHA');
    expect(estadoTarea(db, id)).toBe('HECHA');
    expect(presentes(db, 'ST-07')).toBe(6);
    expect(presentes(db, 'ST-01')).toBe(6);
    expect(veh(db, 'B-001')).toEqual({ estado: 'DISPONIBLE', estacion_id: 'ST-07' });
  });

  it('[US-112] CA3 [CR2-W8] ST-07 con 11 presentes admite 1 vehículo (límite)', async () => {
    const { app, db } = nuevaApp();
    origenSt01(db);
    dejarPresentes(db, 'ST-07', 11);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-01', ['B-001']);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('HECHA');
    expect(presentes(db, 'ST-07')).toBe(12);
  });

  it('[US-112] CA2 [CR2-W8] ST-07 con 11 presentes no admite 2 vehículos', async () => {
    const { app, db } = nuevaApp();
    origenSt01(db);
    dejarPresentes(db, 'ST-07', 11);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-01', ['B-001', 'B-002']);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ESTACION_LLENA');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(presentes(db, 'ST-07')).toBe(11);
    expect(veh(db, 'B-001')).toEqual({ estado: 'DISPONIBLE', estacion_id: 'ST-01' });
  });

  it('[US-112] CA4 [CR2-W9] u4 completa REPONER con 1 vehículo aunque la cantidad sea 4', async () => {
    const { app, db } = nuevaApp();
    origenSt01(db);
    dejarPresentes(db, 'ST-07', 2);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-01', ['B-001']);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('HECHA');
    expect(presentes(db, 'ST-07')).toBe(3);
  });

  it('[US-112] CA5 [CR2-W9] u4 completa REPONER de cantidad 6 con 3 vehículos', async () => {
    const { app, db } = nuevaApp();
    origenSt01(db);
    dejarPresentes(db, 'ST-07', 2);
    const id = tarea(db, 6);
    const res = await completar(app, id, 'ST-01', ['B-001', 'B-002', 'B-003']);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('HECHA');
    expect(presentes(db, 'ST-07')).toBe(5);
  });

  it('[US-113] CA1 [CR2-W9] completar REPONER sin vehículos da VEHICULOS_INSUFICIENTES', async () => {
    const { app, db } = nuevaApp();
    origenSt01(db);
    dejarPresentes(db, 'ST-07', 2);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-01', []);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULOS_INSUFICIENTES');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
  });

  it('[US-113] CA3 [CR2-W8] B-060 AVERIADO no se puede llevar a ST-07', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-08', estado = 'AVERIADO' WHERE id = 'B-060'").run();
    dejarPresentes(db, 'ST-07', 2);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-08', ['B-060']);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(veh(db, 'B-060')).toEqual({ estado: 'AVERIADO', estacion_id: 'ST-08' });
  });

  it('[US-113] CA5 [CR2-W8] B-056 RESERVADO por u1 no se puede llevar a ST-07', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-08', estado = 'RESERVADO' WHERE id = 'B-056'").run();
    dejarPresentes(db, 'ST-07', 2);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-08', ['B-056']);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(veh(db, 'B-056')).toEqual({ estado: 'RESERVADO', estacion_id: 'ST-08' });
  });

  it('[US-113] CA6 [CR2-W9] B-011 de ST-02 no está en el origen ST-01', async () => {
    const { app, db } = nuevaApp();
    origenSt01(db);
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-02', estado = 'DISPONIBLE' WHERE id = 'B-011'").run();
    dejarPresentes(db, 'ST-07', 2);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-01', ['B-011']);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(veh(db, 'B-011')).toEqual({ estado: 'DISPONIBLE', estacion_id: 'ST-02' });
  });

  it('[US-113] CA2 [CR2-W8] completar REPONER sin vehículos y con ST-07 llena da VEHICULOS_INSUFICIENTES', async () => {
    const { app, db } = nuevaApp();
    origenSt01(db);
    dejarPresentes(db, 'ST-07', 12);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-01', []);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULOS_INSUFICIENTES');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
  });

  it('[US-113] CA4 [CR2-W8] B-060 AVERIADO junto a B-056 DISPONIBLE rechaza toda la lista', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-08', estado = 'AVERIADO' WHERE id = 'B-060'").run();
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-08', estado = 'DISPONIBLE' WHERE id = 'B-056'").run();
    dejarPresentes(db, 'ST-07', 11);
    const id = tarea(db, 4);
    const res = await completar(app, id, 'ST-08', ['B-060', 'B-056']);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(presentes(db, 'ST-07')).toBe(11);
    expect(veh(db, 'B-056')).toEqual({ estado: 'DISPONIBLE', estacion_id: 'ST-08' });
  });
});
