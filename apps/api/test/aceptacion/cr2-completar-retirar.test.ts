import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const RELOJ = '2026-12-01T09:00:00+01:00';

type Db = ReturnType<typeof nuevaApp>['db'];

function tarea(db: Db, estacion = 'ST-02', cantidad = 3): number {
  db.prepare('DELETE FROM tareas').run();
  const r = db
    .prepare(
      'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run('RETIRAR', estacion, null, cantidad, 'ALTA', 'ASIGNADA', RELOJ, 'u4');
  return Number(r.lastInsertRowid);
}
// Deja en la estación exactamente n bicis DISPONIBLE (B-031.. como relleno); el resto queda sin estación.
function dejarPresentes(db: Db, est: string, n: number) {
  db.prepare('UPDATE vehiculos SET estacion_id = NULL WHERE estacion_id = ?').run(est);
  for (let i = 0; i < n; i++) {
    const id = 'B-' + String(31 + i).padStart(3, '0');
    db.prepare("UPDATE vehiculos SET estacion_id = ?, estado = 'DISPONIBLE', zona_id = NULL WHERE id = ?").run(est, id);
  }
}
// ST-02 con 13 presentes DISPONIBLE: B-011..B-023.
function origenSt02(db: Db) {
  db.prepare('UPDATE vehiculos SET estacion_id = NULL WHERE estacion_id = ?').run('ST-02');
  for (let i = 11; i <= 23; i++) {
    const id = 'B-' + String(i).padStart(3, '0');
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-02', estado = 'DISPONIBLE', zona_id = NULL WHERE id = ?").run(id);
  }
}
function completar(app: ReturnType<typeof nuevaApp>['app'], id: number, destinoId: string, vehiculoIds: string[]) {
  return request(app)
    .post('/api/tareas/' + id + '/completar')
    .set('X-Reloj', RELOJ)
    .set('X-Usuario', 'u4')
    .send({ destinoId, vehiculoIds });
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

const TRES = ['B-011', 'B-012', 'B-013'];

describe('cr2-completar-retirar', () => {
  it('[US-114] CA1 [CR2-W8] u4 completa RETIRAR de ST-02 con 3 bicis hacia ST-05', async () => {
    const { app, db } = nuevaApp();
    origenSt02(db);
    dejarPresentes(db, 'ST-05', 8);
    const id = tarea(db);
    const res = await completar(app, id, 'ST-05', TRES);
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('HECHA');
    expect(estadoTarea(db, id)).toBe('HECHA');
    expect(presentes(db, 'ST-02')).toBe(10);
    expect(presentes(db, 'ST-05')).toBe(11);
    expect(veh(db, 'B-011')).toEqual({ estado: 'DISPONIBLE', estacion_id: 'ST-05' });
  });

  it('[US-114] CA2 [CR2-W8] ST-04 con 2 docks libres no admite 3 bicis', async () => {
    const { app, db } = nuevaApp();
    origenSt02(db);
    dejarPresentes(db, 'ST-04', 10);
    const id = tarea(db);
    const res = await completar(app, id, 'ST-04', TRES);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ESTACION_LLENA');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(presentes(db, 'ST-02')).toBe(13);
    expect(presentes(db, 'ST-04')).toBe(10);
  });

  it('[US-114] CA4 [CR2-W9] ST-04 con 3 docks libres admite 3 bicis (límite)', async () => {
    const { app, db } = nuevaApp();
    origenSt02(db);
    dejarPresentes(db, 'ST-04', 9);
    const id = tarea(db);
    const res = await completar(app, id, 'ST-04', TRES);
    expect(res.status).toBe(200);
    expect(estadoTarea(db, id)).toBe('HECHA');
    expect(presentes(db, 'ST-04')).toBe(12);
  });

  it('[US-114] CA5 [CR2-W9] ST-04 con 10 presentes no admite 3 bicis', async () => {
    const { app, db } = nuevaApp();
    origenSt02(db);
    dejarPresentes(db, 'ST-04', 10);
    const id = tarea(db);
    const res = await completar(app, id, 'ST-04', TRES);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ESTACION_LLENA');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(presentes(db, 'ST-04')).toBe(10);
  });

  it('[US-114] CA3 [CR2-W9] completar RETIRAR sin vehículos da VEHICULOS_INSUFICIENTES', async () => {
    const { app, db } = nuevaApp();
    origenSt02(db);
    dejarPresentes(db, 'ST-05', 8);
    const id = tarea(db);
    const res = await completar(app, id, 'ST-05', []);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULOS_INSUFICIENTES');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
  });

  it('[US-114] CA6 [CR2-W8] B-060 AVERIADO no se puede retirar de ST-08', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-08', estado = 'AVERIADO' WHERE id = 'B-060'").run();
    dejarPresentes(db, 'ST-05', 8);
    const id = tarea(db, 'ST-08', 1);
    const res = await completar(app, id, 'ST-05', ['B-060']);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(veh(db, 'B-060')).toEqual({ estado: 'AVERIADO', estacion_id: 'ST-08' });
  });

  it('[US-114] CA7 [CR2-W8] B-011 RESERVADO por u1 no se puede retirar de ST-02', async () => {
    const { app, db } = nuevaApp();
    origenSt02(db);
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-011'").run();
    dejarPresentes(db, 'ST-05', 8);
    const id = tarea(db);
    const res = await completar(app, id, 'ST-05', ['B-011']);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(veh(db, 'B-011')).toEqual({ estado: 'RESERVADO', estacion_id: 'ST-02' });
  });

  it('[US-114] CA8 [CR2-W8] B-001 de ST-01 no está en ST-02', async () => {
    const { app, db } = nuevaApp();
    origenSt02(db);
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-01', estado = 'DISPONIBLE', zona_id = NULL WHERE id = 'B-001'").run();
    dejarPresentes(db, 'ST-05', 8);
    const id = tarea(db);
    const res = await completar(app, id, 'ST-05', ['B-001']);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoTarea(db, id)).toBe('ASIGNADA');
    expect(veh(db, 'B-001')).toEqual({ estado: 'DISPONIBLE', estacion_id: 'ST-01' });
  });
});
