import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Tarea = {
  id: number; tipo: string; estacion_id: string | null; vehiculo_id: string | null;
  cantidad: number | null; prioridad: string; estado: string;
};

type Db = ReturnType<typeof nuevaApp>['db'];

function ejecutar(app: ReturnType<typeof nuevaApp>['app']) {
  return request(app)
    .post('/api/rebalanceo/ejecutar')
    .set('X-Reloj', '2026-12-01T09:00:00+01:00')
    .set('X-Usuario', 'u4');
}

function tareas(db: Db, tipo: string, vehiculo: string): Tarea[] {
  return db.prepare('SELECT * FROM tareas WHERE tipo = ? AND vehiculo_id = ? ORDER BY id').all(tipo, vehiculo) as Tarea[];
}

function fuera(db: Db, id: string, zona: string, bateria?: number) {
  db.prepare("UPDATE vehiculos SET estado='FUERA_DE_ESTACION', estacion_id=NULL, zona_id=? WHERE id=?").run(zona, id);
  if (bateria !== undefined) db.prepare('UPDATE vehiculos SET bateria=? WHERE id=?').run(bateria, id);
}

describe('cr2-generar-vehiculos', () => {
  it('[US-103] CA1 [CR2-W4] P-018 con batería 19 en ST-07 genera RECARGAR', async () => {
    const { app, db } = nuevaApp();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    const t = tareas(db, 'RECARGAR', 'P-018');
    expect(t.length).toBe(1);
    expect(t[0]?.estado).toBe('PENDIENTE');
    expect(t[0]?.estacion_id).toBe('ST-07');
    expect(t[0]?.prioridad).toBe('BAJA');
  });

  it('[US-103] CA2 [CR2-W4] P-017 con batería 20 (límite) no genera RECARGAR', async () => {
    const { app, db } = nuevaApp();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(tareas(db, 'RECARGAR', 'P-017').length).toBe(0);
  });

  it('[US-103] CA3 [CR2-W4] P-020 con batería 5 en ST-08 genera RECARGAR', async () => {
    const { app, db } = nuevaApp();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    const t = tareas(db, 'RECARGAR', 'P-020');
    expect(t.length).toBe(1);
    expect(t[0]?.estado).toBe('PENDIENTE');
    expect(t[0]?.estacion_id).toBe('ST-08');
    expect(t[0]?.prioridad).toBe('BAJA');
  });

  it('[US-103] CA4 [CR2-W4] P-018 AVERIADO con batería 19 no genera RECARGAR', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='AVERIADO', bateria=19 WHERE id='P-018'").run();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(tareas(db, 'RECARGAR', 'P-018').length).toBe(0);
  });

  it('[US-103] CA5 [CR2-W4] P-003 FUERA_DE_ESTACION en Z-01 genera RECOGER sin estación', async () => {
    const { app, db } = nuevaApp();
    fuera(db, 'P-003', 'Z-01');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    const t = tareas(db, 'RECOGER', 'P-003');
    expect(t.length).toBe(1);
    expect(t[0]?.estado).toBe('PENDIENTE');
    expect(t[0]?.estacion_id).toBe(null);
    expect(t[0]?.prioridad).toBe('BAJA');
  });

  it('[US-103] CA6 [CR2-W4] P-003 y P-004 FUERA_DE_ESTACION generan 2 RECOGER', async () => {
    const { app, db } = nuevaApp();
    fuera(db, 'P-003', 'Z-01');
    fuera(db, 'P-004', 'Z-03');
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    const todas = db.prepare("SELECT vehiculo_id FROM tareas WHERE tipo = 'RECOGER' ORDER BY vehiculo_id").all();
    expect(todas).toEqual([{ vehiculo_id: 'P-003' }, { vehiculo_id: 'P-004' }]);
  });

  it('[US-103] CA7 [CR2-W4] P-003 AVERIADO en Z-01 no genera RECOGER', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='AVERIADO', estacion_id=NULL, zona_id='Z-01' WHERE id='P-003'").run();
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    expect(tareas(db, 'RECOGER', 'P-003').length).toBe(0);
  });

  it('[US-103] CA8 [CR2-W4] P-003 FUERA_DE_ESTACION con batería 5 genera RECOGER y no RECARGAR', async () => {
    const { app, db } = nuevaApp();
    fuera(db, 'P-003', 'Z-01', 5);
    const res = await ejecutar(app);
    expect(res.status).toBe(200);
    const t = tareas(db, 'RECOGER', 'P-003');
    expect(t.length).toBe(1);
    expect(t[0]?.estado).toBe('PENDIENTE');
    expect(tareas(db, 'RECARGAR', 'P-003').length).toBe(0);
  });
});
