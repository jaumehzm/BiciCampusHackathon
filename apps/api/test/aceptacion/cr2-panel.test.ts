import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const RELOJ = '2026-12-01T09:00:00+01:00';
const MIN = 60_000;
const DIA = 24 * 60 * MIN;
const T0 = new Date(RELOJ).getTime();

type Db = ReturnType<typeof nuevaApp>['db'];
type App = ReturnType<typeof nuevaApp>['app'];

function iso(ms: number): string {
  return new Date(ms).toISOString();
}
function panel(app: App, reloj = RELOJ) {
  return request(app).get('/api/panel').set('X-Reloj', reloj).set('X-Usuario', 'u5');
}
function insertar(
  db: Db,
  estado: string,
  creada: string,
  hecha: string | null,
  asignada: string | null = null,
): void {
  db.prepare(
    'INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a, hecha_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run('RECARGAR', 'ST-07', 'P-018', null, 'BAJA', estado, creada, asignada, hecha);
}
function hechaConDuracion(db: Db, haceMs: number, duracionMin: number): void {
  const hecha = T0 - haceMs;
  insertar(db, 'HECHA', iso(hecha - duracionMin * MIN), iso(hecha), 'u4');
}

describe('cr2-panel', () => {
  it('[US-118] CA1 [CR2-W11] el panel muestra 3 tareas abiertas tras ejecutar el proceso con la semilla', async () => {
    const { app } = nuevaApp();
    const ej = await request(app)
      .post('/api/rebalanceo/ejecutar')
      .set('X-Reloj', RELOJ)
      .set('X-Usuario', 'u4');
    expect(ej.status).toBe(200);
    const res = await panel(app);
    expect(res.status).toBe(200);
    expect(res.body.tareasAbiertas).toBe(3);
  });
  it('[US-118] CA2 [CR2-W11] las tareas HECHA y CANCELADA no cuentan como abiertas', async () => {
    const { app, db } = nuevaApp();
    db.prepare('DELETE FROM tareas').run();
    const c = iso(T0 - 60 * MIN);
    insertar(db, 'PENDIENTE', c, null);
    insertar(db, 'ASIGNADA', c, null, 'u4');
    insertar(db, 'ASIGNADA', c, null, 'u4');
    insertar(db, 'HECHA', c, iso(T0 - 30 * MIN), 'u4');
    insertar(db, 'CANCELADA', c, null);
    const res = await panel(app);
    expect(res.status).toBe(200);
    expect(res.body.tareasAbiertas).toBe(3);
  });
  it('[US-118] CA3 [CR2-W11] tiempo medio de 30, 60 y 90 minutos es 60', async () => {
    const { app, db } = nuevaApp();
    db.prepare('DELETE FROM tareas').run();
    hechaConDuracion(db, 1 * DIA, 30);
    hechaConDuracion(db, 2 * DIA, 60);
    hechaConDuracion(db, 3 * DIA, 90);
    const res = await panel(app);
    expect(res.status).toBe(200);
    expect(res.body.tiempoMedioResolucionMin).toBe(60);
  });
  it('[US-118] CA5 [CR2-W11] tiempo medio de tareas completadas a las 09:30 y 10:00 es 45', async () => {
    const { app, db } = nuevaApp();
    const ej = await request(app)
      .post('/api/rebalanceo/ejecutar')
      .set('X-Reloj', RELOJ)
      .set('X-Usuario', 'u4');
    expect(ej.status).toBe(200);
    const ids = (
      db.prepare("SELECT id FROM tareas WHERE tipo = 'RECARGAR' ORDER BY id").all() as { id: number }[]
    )
      .slice(0, 2)
      .map((r) => r.id);
    expect(ids.length).toBe(2);
    const horas = ['2026-12-01T09:30:00+01:00', '2026-12-01T10:00:00+01:00'];
    for (let i = 0; i < 2; i++) {
      const t = await request(app)
        .post('/api/tareas/' + ids[i] + '/tomar')
        .set('X-Reloj', horas[i] as string)
        .set('X-Usuario', 'u4');
      expect(t.status).toBe(200);
      const c = await request(app)
        .post('/api/tareas/' + ids[i] + '/completar')
        .set('X-Reloj', horas[i] as string)
        .set('X-Usuario', 'u4');
      expect(c.status).toBe(200);
    }
    const res = await panel(app, '2026-12-01T10:00:00+01:00');
    expect(res.status).toBe(200);
    expect(res.body.tiempoMedioResolucionMin).toBe(45);
  });
  it('[US-118] CA6 [CR2-W11] sin tareas HECHA el tiempo medio es 0', async () => {
    const { app, db } = nuevaApp();
    db.prepare('DELETE FROM tareas').run();
    insertar(db, 'PENDIENTE', iso(T0 - 60 * MIN), null);
    const res = await panel(app);
    expect(res.status).toBe(200);
    expect(res.body.tiempoMedioResolucionMin).toBe(0);
  });
  it('[US-118] CA4 [CR2-W11] una tarea HECHA hace 8 días queda fuera de la ventana', async () => {
    const { app, db } = nuevaApp();
    db.prepare('DELETE FROM tareas').run();
    hechaConDuracion(db, 6 * DIA, 30);
    hechaConDuracion(db, 8 * DIA, 90);
    const res = await panel(app);
    expect(res.status).toBe(200);
    expect(res.body.tiempoMedioResolucionMin).toBe(30);
  });
});
