import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const R_10 = '2026-12-01T10:00:00+01:00';

// 'YYYY-MM-DD HH:MM[:SS]' (hora de Madrid, CET en nov-dic) -> ISO con +01:00
const t = (s: string) => {
  const [d, h = ''] = s.split(' ');
  return `${d}T${h.length === 5 ? h + ':00' : h}+01:00`;
};
const ms = (s: string | undefined) => Date.parse(s as string);

let contador = 0;

function finalizado(db: any, usuario: string, fin: string, importe = 0, recargo = 0, excedido = 0) {
  db.prepare(
    `INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado, excedido, importe_cent, recargo_cent)
     VALUES (?, ?, 'B-003', 'ST-01', 'ST-01', ?, ?, 'FINALIZADO', ?, ?, ?)`,
  ).run(`BC-C${++contador}`, usuario, t(fin), t(fin), excedido, importe, recargo);
}

function enCursoExcedido(db: any, usuario: string, inicio: string) {
  db.prepare(
    `INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, inicio, estado, excedido)
     VALUES (?, ?, 'B-003', 'ST-01', ?, 'EN_CURSO', 1)`,
  ).run(`BC-C${++contador}`, usuario, t(inicio));
}

const cuenta = (app: any, id: string, usuario?: string, reloj = R_10) => {
  let r = request(app).get(`/api/usuarios/${id}/cuenta`).set('X-Reloj', reloj);
  if (usuario !== undefined) r = r.set('X-Usuario', usuario);
  return r;
};

const contratar = (app: any, id: string, cuerpo: any, usuario?: string, reloj = R_10) => {
  let r = request(app).post(`/api/usuarios/${id}/bonos`).set('X-Reloj', reloj);
  if (usuario !== undefined) r = r.set('X-Usuario', usuario);
  return r.send(cuerpo);
};

const bonosDe = (db: any, usuario: string) =>
  db.prepare('SELECT tipo, inicio, fin FROM bonos WHERE usuario_id = ? ORDER BY inicio').all(usuario) as {
    tipo: string;
    inicio: string;
    fin: string;
  }[];

const esperaError = (res: any, status: number, code: string) => {
  expect(res.status).toBe(status);
  expect(res.body.code).toBe(code);
};

const esperaSinBono = (db: any, usuario: string) => {
  expect(bonosDe(db, usuario)).toEqual([]);
};

const esperaPlusSemilla = (db: any) => {
  const b = bonosDe(db, 'u2');
  expect(b.length).toBe(1);
  expect(b[0]!.tipo).toContain('PLUS');
  expect(b[0]!.inicio).toBe('2026-11-15');
  expect(b[0]!.fin).toBe('2026-12-14');
};

const esperaCreado = (res: any, tipo: string, desde: string, hasta: string) => {
  expect(res.status).toBe(201);
  expect(res.body.bono.tipo).toBe(tipo);
  expect(res.body.bono.desde).toBe(desde);
  expect(res.body.bono.hasta).toBe(hasta);
};

// u1 contrata sobre la cuenta de u2 (no titular): 409 y u2 intacto
const noTitularSobreU2 = async (cuerpo: any) => {
  const { app, db } = nuevaApp();
  const res = await contratar(app, 'u2', cuerpo, 'u1');
  esperaError(res, 409, 'NO_ES_TITULAR');
  esperaPlusSemilla(db);
};

describe('e3-cuenta', () => {
  it('[US-53] CA1 [E3-R8] u1 no ve la cuenta de u2', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u2', 'u1');
    esperaError(res, 409, 'NO_ES_TITULAR');
  });
  it('[US-53] CA2 [E3-R8] el operario u4 no ve la cuenta de u1', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u1', 'u4');
    esperaError(res, 409, 'NO_ES_TITULAR');
  });
  it('[US-53] CA3 [E3-R8] u1 ve su propia cuenta', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u1', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.usuarioId).toBe('u1');
  });
  it('[US-53] CA4 [E3-R8] la cuenta sin X-Usuario es inválida', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u1');
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
  });
  it('[US-53] CA5 [E3-R8] la cuenta con X-Usuario u9 es inválida', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u1', 'u9');
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
  });
  it('[US-53] CA6 [E3-R8] u1 consulta la cuenta de u9 que no existe', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u9', 'u1');
    esperaError(res, 409, 'NO_ES_TITULAR');
  });
  it('[US-53] CA7 [E3-R8] el gestor u5 ve su propia cuenta', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u5', 'u5');
    expect(res.status).toBe(200);
    expect(res.body.usuarioId).toBe('u5');
  });
  it('[US-54] CA1 [E3-R8] u1 no contrata un bono a u2', async () => {
    await noTitularSobreU2({ tipo: 'BASICO', desde: '2026-12-15' });
  });
  it('[US-54] CA2 [E3-R8] contratar sin X-Usuario es inválido', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-12-01' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaSinBono(db, 'u1');
  });
  it('[US-54] CA3 [E3-R8] el operario u4 contrata su propio bono', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u4', { tipo: 'PLUS', desde: '2026-12-01' }, 'u4');
    esperaCreado(res, 'PLUS', '2026-12-01', '2026-12-30');
  });
  it('[US-54] CA4 [E3-R8] el gestor u5 no contrata un bono a u1', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-12-01' }, 'u5');
    esperaError(res, 409, 'NO_ES_TITULAR');
    esperaSinBono(db, 'u1');
  });
  it('[US-54] CA5 [E3-R8] u1 contrata un bono a u9 que no existe', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u9', { tipo: 'PLUS', desde: '2026-12-01' }, 'u1');
    esperaError(res, 409, 'NO_ES_TITULAR');
  });
  it('[US-54] CA6 [E3-R8] la cabecera se valida antes que NO_ES_TITULAR', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u2', { tipo: 'ANUAL', desde: '2026-12-15' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaPlusSemilla(db);
  });
  it('[US-54] CA7 [E3-R8] contratar con X-Usuario u9 es inválido', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u2', { tipo: 'BASICO', desde: '2026-12-15' }, 'u9');
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaPlusSemilla(db);
  });
  it('[US-54] CA8 [E3-R8] u2 titular contrata BASICO con cuerpo válido', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u2', { tipo: 'BASICO', desde: '2026-12-15' }, 'u2');
    esperaCreado(res, 'BASICO', '2026-12-15', '2027-01-13');
  });
  it('[US-55] CA1 [E3-R8] u1 con tipo ANUAL sobre la cuenta de u2 recibe NO_ES_TITULAR', async () => {
    await noTitularSobreU2({ tipo: 'ANUAL', desde: '2026-12-15' });
  });
  it('[US-55] CA2 [E3-R8] u1 sin tipo sobre la cuenta de u2 recibe NO_ES_TITULAR', async () => {
    await noTitularSobreU2({ desde: '2026-12-15' });
  });
  it('[US-55] CA3 [E3-R8] u1 sin desde sobre la cuenta de u2 recibe NO_ES_TITULAR', async () => {
    await noTitularSobreU2({ tipo: 'BASICO' });
  });
  it('[US-55] CA4 [E3-R8] u1 con fecha 15/12/2026 sobre la cuenta de u2 recibe NO_ES_TITULAR', async () => {
    await noTitularSobreU2({ tipo: 'BASICO', desde: '15/12/2026' });
  });
  it('[US-55] CA5 [E3-R8] u1 con fecha 2026-02-30 sobre la cuenta de u2 recibe NO_ES_TITULAR', async () => {
    await noTitularSobreU2({ tipo: 'BASICO', desde: '2026-02-30' });
  });
  it('[US-56] CA1 [E3-R8] u1 con desde anterior a hoy sobre u2 recibe NO_ES_TITULAR', async () => {
    await noTitularSobreU2({ tipo: 'BASICO', desde: '2026-11-30' });
  });
  it('[US-56] CA2 [E3-R8] u1 con periodo solapado sobre u2 recibe NO_ES_TITULAR', async () => {
    await noTitularSobreU2({ tipo: 'BASICO', desde: '2026-12-10' });
  });
  it('[US-56] CA3 [E3-R8] el gestor u5 con todo inválido recibe NO_ES_TITULAR', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'ANUAL', desde: '2026-11-30' }, 'u5');
    esperaError(res, 409, 'NO_ES_TITULAR');
    esperaSinBono(db, 'u1');
  });
  it('[US-56] CA4 [E3-R8] el operario u4 con desde anterior a hoy recibe NO_ES_TITULAR', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-11-30' }, 'u4');
    esperaError(res, 409, 'NO_ES_TITULAR');
    esperaSinBono(db, 'u1');
  });
  it('[US-57] CA1 [E3-R9] u1 ve 300 pagados con dos préstamos de 100 y 200', async () => {
    const { app, db } = nuevaApp();
    finalizado(db, 'u1', '2026-12-01 08:00', 100);
    finalizado(db, 'u1', '2026-12-01 09:00', 200);
    const res = await cuenta(app, 'u1', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.totalPagadoHoyCent).toBe(300);
  });
  it('[US-57] CA2 [E3-R9] u1 sin préstamos hoy ve 0 pagados y sin bloqueo', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u1', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.totalPagadoHoyCent).toBe(0);
    expect(res.body.bloqueo).toBe(null);
  });
  it('[US-57] CA3 [E3-R9] u1 ve 1100 pagados con importe 600 y recargo 500', async () => {
    const { app, db } = nuevaApp();
    finalizado(db, 'u1', '2026-12-01 09:00', 600, 500);
    const res = await cuenta(app, 'u1', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.totalPagadoHoyCent).toBe(1100);
  });
  it('[US-57] CA4 [E3-R9] u1 no suma lo pagado ayer', async () => {
    const { app, db } = nuevaApp();
    finalizado(db, 'u1', '2026-11-30 23:50', 400);
    finalizado(db, 'u1', '2026-12-01 09:00', 100);
    const res = await cuenta(app, 'u1', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.totalPagadoHoyCent).toBe(100);
  });
  it('[US-58] CA1 [E3-R9] u3 ve su bloqueo con fin 2026-11-27 12:00', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u3', 'u3', t('2026-11-25 10:00'));
    expect(res.status).toBe(200);
    expect(res.body.bloqueo).not.toBe(null);
    expect(ms(res.body.bloqueo?.hasta)).toBe(ms(t('2026-11-27 12:00')));
  });
  it('[US-58] CA2 [E3-R9] u3 no ve bloqueo en el instante de fin', async () => {
    const { app } = nuevaApp();
    const res = await cuenta(app, 'u3', 'u3', t('2026-11-27 12:00:00'));
    expect(res.status).toBe(200);
    expect(res.body.bloqueo).toBe(null);
  });
  it('[US-58] CA3 [E3-R9] u1 ve su bloqueo con fin 2026-12-08 13:30', async () => {
    const { app, db } = nuevaApp();
    finalizado(db, 'u1', '2026-11-20 12:00', 0, 0, 1);
    finalizado(db, 'u1', '2026-12-01 13:30', 0, 0, 1);
    const res = await cuenta(app, 'u1', 'u1', t('2026-12-02 10:00'));
    expect(res.status).toBe(200);
    expect(res.body.bloqueo).not.toBe(null);
    expect(ms(res.body.bloqueo?.hasta)).toBe(ms(t('2026-12-08 13:30')));
  });
  it('[US-58] CA4 [E3-R9] u1 no ve bloqueo en 2026-12-08 13:30:00', async () => {
    const { app, db } = nuevaApp();
    finalizado(db, 'u1', '2026-11-20 12:00', 0, 0, 1);
    finalizado(db, 'u1', '2026-12-01 13:30', 0, 0, 1);
    const res = await cuenta(app, 'u1', 'u1', t('2026-12-08 13:30:00'));
    expect(res.status).toBe(200);
    expect(res.body.bloqueo).toBe(null);
  });
  it('[US-58] CA5 [E3-R5] u1 con un exceso marcado por mantenimiento no ve bloqueo', async () => {
    const { app, db } = nuevaApp();
    finalizado(db, 'u1', '2026-11-20 12:00', 0, 0, 1);
    enCursoExcedido(db, 'u1', '2026-12-01 09:10');
    const res = await cuenta(app, 'u1', 'u1', t('2026-12-01 13:35'));
    expect(res.status).toBe(200);
    expect(res.body.bloqueo).toBe(null);
  });
});
