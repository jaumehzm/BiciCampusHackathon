import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Nueva = ReturnType<typeof nuevaApp>;
type Db = Nueva['db'];
type App = Nueva['app'];

const RELOJ = '2026-12-01T09:10:00+01:00';
const reloj = (hora: string) => `2026-12-01T${hora.length === 5 ? hora + ':00' : hora}+01:00`;

const panel = (app: App, usuario: string, r: string = RELOJ) =>
  request(app).get('/api/panel').set('X-Reloj', r).set('X-Usuario', usuario);

const accion = (app: App, ruta: string, usuario: string, r: string = RELOJ) =>
  request(app).post(ruta).set('X-Reloj', r).set('X-Usuario', usuario);

const desbloquear = (app: App, veh: string, usuario: string, r: string = RELOJ) =>
  accion(app, `/api/vehiculos/${veh}/desbloquear`, usuario, r);
const reservar = (app: App, veh: string, usuario: string, r: string = RELOJ) =>
  accion(app, `/api/vehiculos/${veh}/reservar`, usuario, r);
const reportar = (app: App, veh: string, usuario: string, tipo: string, descripcion: string, r: string = RELOJ) =>
  accion(app, `/api/vehiculos/${veh}/incidencias`, usuario, r).send({ tipo, descripcion });

const estadoVeh = (db: Db, id: string): string =>
  (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as { estado: string }).estado;
const estadoReserva = (db: Db, veh: string, usuario: string): string =>
  (db.prepare('SELECT estado FROM reservas WHERE vehiculo_id = ? AND usuario_id = ?').get(veh, usuario) as { estado: string }).estado;

let contador = 0;
function prestamo(
  db: Db,
  o: { usuario?: string; veh?: string; origen?: string; inicio: string; fin?: string | null; estado?: string; importe?: number; recargo?: number; excedido?: number },
) {
  const estado = o.estado ?? 'FINALIZADO';
  db.prepare(
    'INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado, excedido, importe_cent, recargo_cent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    `BC-P${++contador}`,
    o.usuario ?? 'u1',
    o.veh ?? 'P-001',
    o.origen ?? 'ST-01',
    estado === 'FINALIZADO' ? 'ST-01' : null,
    o.inicio,
    estado === 'FINALIZADO' ? (o.fin ?? null) : null,
    estado,
    o.excedido ?? 0,
    o.importe ?? 0,
    o.recargo ?? 0,
  );
}

function salidas(db: Db, estacion: string, n: number, inicio: string) {
  for (let i = 0; i < n; i++) prestamo(db, { origen: estacion, inicio, fin: inicio, importe: 0 });
}

async function viajeEIngreso(o: {
  prepara: (db: Db) => void;
  viajes: number;
  ingresos: number;
  r?: string;
}) {
  const { app, db } = nuevaApp();
  o.prepara(db);
  const res = await panel(app, 'u5', o.r);
  expect(res.status).toBe(200);
  expect({ viajesHoy: res.body.viajesHoy, ingresosHoy: res.body.ingresosHoy }).toEqual({
    viajesHoy: o.viajes,
    ingresosHoy: o.ingresos,
  });
}

async function top3De(prepara: (db: Db) => void) {
  const { app, db } = nuevaApp();
  prepara(db);
  const res = await panel(app, 'u5');
  expect(res.status).toBe(200);
  return res.body.top3;
}

async function rechazoRol(usuario: string) {
  const { app } = nuevaApp();
  const res = await panel(app, usuario);
  expect(res.status).toBe(409);
  expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
}

async function graveOk(veh: string, tipo: string, descripcion: string, usuario = 'u1') {
  const { app, db } = nuevaApp();
  const res = await reportar(app, veh, usuario, tipo, descripcion);
  expect(res.status).toBe(201);
  expect(res.body.incidencia.gravedad).toBe('GRAVE');
  expect(res.body.vehiculo.estado).toBe('AVERIADO');
  expect(estadoVeh(db, veh)).toBe('AVERIADO');
}

async function averiadoPorGrave(veh: string, reportero: string) {
  const { app, db } = nuevaApp();
  const res = await reportar(app, veh, reportero, 'PINCHAZO', 'Rueda delantera pinchada');
  expect(res.status).toBe(201);
  expect(estadoVeh(db, veh)).toBe('AVERIADO');
  return { app, db };
}

describe('e4-panel', () => {
  it('[US-60] CA2 [E4-PANEL] u1 recibe ROL_NO_AUTORIZADO en el panel', async () => {
    await rechazoRol('u1');
  });
  it('[US-60] CA3 [E4-PANEL] u4 recibe ROL_NO_AUTORIZADO en el panel', async () => {
    await rechazoRol('u4');
  });
  it('[US-60] CA1 [E4-PANEL] u5 ve el panel con el estado semilla', async () => {
    const { app } = nuevaApp();
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      disponibilidad: 100,
      vehiculosDisponibles: 79,
      vehiculosOperativos: 79,
      viajesHoy: 0,
      ingresosHoy: 0,
      incidenciasAbiertas: { total: 1, grave: 1, leve: 0 },
      top3: [],
      tareasAbiertas: 0,
      tiempoMedioResolucionMin: 0,
    });
  });
  it('[US-60] CA4 [E4-PANEL] disponibilidad 98,7 % tras desbloquear B-001', async () => {
    const { app, db } = nuevaApp();
    const d = await desbloquear(app, 'B-001', 'u1');
    expect(d.status).toBe(201);
    expect(estadoVeh(db, 'B-001')).toBe('EN_USO');
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.disponibilidad).toBe(98.7);
    expect(res.body.vehiculosDisponibles).toBe(78);
    expect(res.body.vehiculosOperativos).toBe(79);
    expect(res.body.viajesHoy).toBe(1);
  });
  it('[US-60] CA5 [E4-PANEL] disponibilidad 97,5 % con B-001 y B-002 EN_USO', async () => {
    const { app } = nuevaApp();
    expect((await desbloquear(app, 'B-001', 'u1')).status).toBe(201);
    expect((await desbloquear(app, 'B-002', 'u2')).status).toBe(201);
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.disponibilidad).toBe(97.5);
    expect(res.body.vehiculosDisponibles).toBe(77);
    expect(res.body.viajesHoy).toBe(2);
  });
  it('[US-60] CA6 [E4-PANEL] una reserva sin desbloquear no cuenta como viaje', async () => {
    const { app, db } = nuevaApp();
    expect((await reservar(app, 'B-001', 'u1')).status).toBe(201);
    expect(estadoVeh(db, 'B-001')).toBe('RESERVADO');
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.disponibilidad).toBe(98.7);
    expect(res.body.viajesHoy).toBe(0);
  });
  it('[US-60] CA7 [E4-PANEL] disponibilidad 0,0 % con los 80 vehículos AVERIADO', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO'").run();
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.disponibilidad).toBe(0);
    expect(res.body.vehiculosDisponibles).toBe(0);
    expect(res.body.vehiculosOperativos).toBe(0);
  });
  it('[US-60] CA8 [E4-PANEL] disponibilidad 98,8 % redondeada half-up con 79 de 80', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE incidencias SET estado = 'RESUELTA' WHERE vehiculo_id = 'B-060'").run();
    db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE', estacion_id = 'ST-08' WHERE id = 'B-060'").run();
    expect((await desbloquear(app, 'B-001', 'u1')).status).toBe(201);
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.disponibilidad).toBe(98.8);
    expect(res.body.vehiculosDisponibles).toBe(79);
    expect(res.body.vehiculosOperativos).toBe(80);
    expect(res.body.viajesHoy).toBe(1);
  });
  it('[US-61] CA1 [E4-PANEL] ingresosHoy=200 con un viaje de 10 min finalizado', async () => {
    await viajeEIngreso({
      prepara: (db) => prestamo(db, { inicio: reloj('09:00'), fin: reloj('09:10'), importe: 200 }),
      viajes: 1,
      ingresos: 200,
    });
  });
  it('[US-61] CA2 [E4-PANEL] ingresosHoy=1100 con un viaje excedido de 250 min', async () => {
    await viajeEIngreso({
      prepara: (db) =>
        prestamo(db, { inicio: reloj('07:10'), fin: reloj('11:20'), importe: 600, recargo: 500, excedido: 1 }),
      viajes: 1,
      ingresos: 1100,
      r: reloj('11:25'),
    });
  });
  it('[US-61] CA3 [E4-PANEL] un préstamo EN_CURSO cuenta como viaje y no como ingreso', async () => {
    await viajeEIngreso({
      prepara: (db) => {
        db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'P-001'").run();
        prestamo(db, { inicio: reloj('09:00'), estado: 'EN_CURSO' });
      },
      viajes: 1,
      ingresos: 0,
    });
  });
  it('[US-61] CA4 [E4-PANEL] un préstamo del 30-nov no cuenta hoy', async () => {
    await viajeEIngreso({
      prepara: (db) =>
        prestamo(db, {
          veh: 'B-001',
          inicio: '2026-11-30T21:50:00+01:00',
          fin: '2026-11-30T21:59:00+01:00',
          importe: 200,
        }),
      viajes: 0,
      ingresos: 0,
    });
  });
  it('[US-61] CA5 [E4-PANEL] el ingreso cuenta el día del fin y el viaje el día del inicio', async () => {
    await viajeEIngreso({
      prepara: (db) =>
        prestamo(db, {
          veh: 'B-001',
          inicio: '2026-11-30T21:30:00+01:00',
          fin: '2026-12-01T09:00:00+01:00',
          importe: 600,
          recargo: 500,
          excedido: 1,
        }),
      viajes: 0,
      ingresos: 1100,
    });
  });
  it('[US-61] CA6 [E4-PANEL] un préstamo iniciado a las 00:00:00 cuenta como viaje de hoy', async () => {
    await viajeEIngreso({
      prepara: (db) =>
        prestamo(db, { inicio: '2026-12-01T00:00:00+01:00', fin: '2026-12-01T00:10:00+01:00', importe: 200 }),
      viajes: 1,
      ingresos: 200,
    });
  });
  it('[US-61] CA7 [E4-PANEL] un préstamo iniciado a las 23:59:59 del día anterior no cuenta como viaje', async () => {
    await viajeEIngreso({
      prepara: (db) =>
        prestamo(db, { inicio: '2026-11-30T23:59:59+01:00', fin: '2026-12-01T00:09:59+01:00', importe: 200 }),
      viajes: 0,
      ingresos: 200,
    });
  });
  it('[US-61] CA8 [E4-PANEL] un viaje con GRAVE del titular suma viaje y 0 de ingresos', async () => {
    const { app, db } = nuevaApp();
    expect((await desbloquear(app, 'P-002', 'u1', reloj('09:00'))).status).toBe(201);
    const inc = await reportar(app, 'P-002', 'u1', 'PINCHAZO', 'Rueda pinchada en ruta', reloj('09:05'));
    expect(inc.status).toBe(201);
    const id = (db.prepare("SELECT id FROM prestamos WHERE vehiculo_id = 'P-002'").get() as { id: number }).id;
    const dev = await accion(app, `/api/prestamos/${id}/devolver`, 'u1', reloj('09:10')).send({ estacionId: 'ST-01' });
    expect(dev.status).toBe(200);
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect({ viajesHoy: res.body.viajesHoy, ingresosHoy: res.body.ingresosHoy }).toEqual({ viajesHoy: 1, ingresosHoy: 0 });
  });
  it('[US-62] CA1 [E4-PANEL] top3=ST-01,ST-06,ST-03 con 3, 2 y 1 salidas', async () => {
    const top3 = await top3De((db) => {
      salidas(db, 'ST-01', 3, '2026-11-30T10:00:00+01:00');
      salidas(db, 'ST-06', 2, '2026-11-30T10:00:00+01:00');
      salidas(db, 'ST-03', 1, '2026-11-30T10:00:00+01:00');
    });
    expect(top3).toEqual([
      { estacionId: 'ST-01', nombre: 'Ágora', salidas: 3 },
      { estacionId: 'ST-06', nombre: 'Área Deportiva', salidas: 2 },
      { estacionId: 'ST-03', nombre: 'ETSINF', salidas: 1 },
    ]);
  });
  it('[US-62] CA2 [E4-PANEL] ST-05 con 1 salida queda fuera del top3', async () => {
    const top3 = await top3De((db) => {
      salidas(db, 'ST-01', 4, '2026-11-30T10:00:00+01:00');
      salidas(db, 'ST-06', 3, '2026-11-30T10:00:00+01:00');
      salidas(db, 'ST-03', 2, '2026-11-30T10:00:00+01:00');
      salidas(db, 'ST-05', 1, '2026-11-30T10:00:00+01:00');
    });
    expect(top3.map((t: any) => t.estacionId)).toEqual(['ST-01', 'ST-06', 'ST-03']);
    expect(top3.map((t: any) => t.salidas)).toEqual([4, 3, 2]);
  });
  it('[US-62] CA3 [E4-PANEL] las salidas de hace 8 días no cuentan', async () => {
    const top3 = await top3De((db) => {
      salidas(db, 'ST-02', 5, '2026-11-23T09:10:00+01:00');
      salidas(db, 'ST-01', 1, '2026-12-01T08:00:00+01:00');
    });
    expect(top3).toEqual([{ estacionId: 'ST-01', nombre: 'Ágora', salidas: 1 }]);
  });
  it('[US-62] CA4 [E4-PANEL] un préstamo EN_CURSO cuenta para el top3', async () => {
    const { app } = nuevaApp();
    expect((await desbloquear(app, 'B-001', 'u1')).status).toBe(201);
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.top3).toEqual([{ estacionId: 'ST-01', nombre: 'Ágora', salidas: 1 }]);
  });
  it('[US-62] CA5 [E4-PANEL] el empate se desempata por id de estación', async () => {
    const top3 = await top3De((db) => {
      for (const st of ['ST-05', 'ST-03', 'ST-08', 'ST-01']) salidas(db, st, 2, '2026-11-30T10:00:00+01:00');
    });
    expect(top3.map((t: any) => t.estacionId)).toEqual(['ST-01', 'ST-03', 'ST-05']);
    expect(top3.map((t: any) => t.salidas)).toEqual([2, 2, 2]);
  });
  it('[US-62] CA6 [E4-PANEL] una salida hace exactamente 168 h no cuenta', async () => {
    const top3 = await top3De((db) => salidas(db, 'ST-02', 1, '2026-11-24T09:10:00+01:00'));
    expect(top3).toEqual([]);
  });
  it('[US-62] CA7 [E4-PANEL] una salida hace 167 h 59 min 59 s sí cuenta', async () => {
    const top3 = await top3De((db) => salidas(db, 'ST-04', 1, '2026-11-24T09:10:01+01:00'));
    expect(top3).toEqual([{ estacionId: 'ST-04', nombre: 'ETSID', salidas: 1 }]);
  });
  it('[US-69] CA1 [E4-R5] PINCHAZO en B-003 lo deja AVERIADO', async () => {
    await graveOk('B-003', 'PINCHAZO', 'Rueda delantera pinchada');
  });
  it('[US-69] CA2 [E4-R5] FRENOS en B-001 lo deja AVERIADO', async () => {
    await graveOk('B-001', 'FRENOS', 'Freno delantero flojo');
  });
  it('[US-69] CA3 [E4-R5] FRENOS en el patinete P-002 lo deja AVERIADO', async () => {
    await graveOk('P-002', 'FRENOS', 'Freno trasero sin respuesta');
  });
  it('[US-69] CA4 [E4-R5] GRAVE de u2 sobre B-007 RESERVADO anula la reserva de u1', async () => {
    const { app, db } = nuevaApp();
    expect((await reservar(app, 'B-007', 'u1')).status).toBe(201);
    expect(estadoVeh(db, 'B-007')).toBe('RESERVADO');
    const res = await reportar(app, 'B-007', 'u2', 'FRENOS', 'Frenos rotos');
    expect(res.status).toBe(201);
    expect(res.body.vehiculo.estado).toBe('AVERIADO');
    expect(estadoVeh(db, 'B-007')).toBe('AVERIADO');
    expect(estadoReserva(db, 'B-007', 'u1')).toBe('ANULADA');
  });
  it('[US-69] CA5 [E4-R5] u1 reserva B-008 tras anularse su reserva de B-007', async () => {
    const { app, db } = nuevaApp();
    expect((await reservar(app, 'B-007', 'u1')).status).toBe(201);
    expect((await reportar(app, 'B-007', 'u2', 'FRENOS', 'Frenos rotos')).status).toBe(201);
    expect(estadoReserva(db, 'B-007', 'u1')).toBe('ANULADA');
    const res = await reservar(app, 'B-008', 'u1');
    expect(res.status).toBe(201);
    expect(estadoVeh(db, 'B-008')).toBe('RESERVADO');
  });
  it('[US-69] CA6 [E4-R5] u1 no puede desbloquear B-007 anulada', async () => {
    const { app, db } = nuevaApp();
    expect((await reservar(app, 'B-007', 'u1')).status).toBe(201);
    expect((await reportar(app, 'B-007', 'u2', 'FRENOS', 'Frenos rotos')).status).toBe(201);
    const res = await desbloquear(app, 'B-007', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-007')).toBe('AVERIADO');
  });
  it('[US-69] CA7 [E4-R7] u2 no puede reservar B-003 AVERIADO', async () => {
    const { app, db } = await averiadoPorGrave('B-003', 'u1');
    const res = await reservar(app, 'B-003', 'u2');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-003')).toBe('AVERIADO');
  });
  it('[US-69] CA8 [E4-R7] u1 no puede desbloquear B-003 AVERIADO', async () => {
    const { app, db } = await averiadoPorGrave('B-003', 'u2');
    const res = await desbloquear(app, 'B-003', 'u1');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-003')).toBe('AVERIADO');
  });
});
