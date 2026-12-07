import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const CABECERA = 'codigo;vehiculo;tipo;origen;destino;inicio;fin;minutos;importe_eur;recargo_eur;total_eur';
const COLS = CABECERA.split(';');

type Db = ReturnType<typeof nuevaApp>['db'];

interface Viaje {
  id?: number;
  codigo?: string;
  usuario?: string;
  vehiculo?: string;
  origen?: string;
  destino?: string | null;
  zona?: string | null;
  inicio?: string;
  fin?: string;
  excedido?: number;
  importe?: number;
  recargo?: number;
}

function insertar(db: Db, v: Viaje) {
  db.prepare(
    `INSERT INTO prestamos(id, codigo, usuario_id, vehiculo_id, origen_id, destino_id, zona_id, inicio, fin, estado, excedido, importe_cent, recargo_cent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'FINALIZADO', ?, ?, ?)`,
  ).run(
    v.id ?? 101,
    v.codigo ?? 'BC-0101',
    v.usuario ?? 'u1',
    v.vehiculo ?? 'B-001',
    v.origen ?? 'ST-01',
    v.destino === undefined ? 'ST-01' : v.destino,
    v.zona ?? null,
    v.inicio ?? '2026-11-05T11:00:00+01:00',
    v.fin ?? '2026-11-05T11:30:00+01:00',
    v.excedido ?? 0,
    v.importe ?? 0,
    v.recargo ?? 0,
  );
}

async function pedir(app: ReturnType<typeof nuevaApp>['app'], usuario: string) {
  const res = await request(app)
    .get(`/api/usuarios/${usuario}/viajes.csv`)
    .set('X-Usuario', usuario)
    .buffer(true)
    .parse((r, cb) => {
      const trozos: Buffer[] = [];
      r.on('data', (t: Buffer) => trozos.push(t));
      r.on('end', () => cb(null, Buffer.concat(trozos)));
    });
  const texto = (Buffer.isBuffer(res.body) ? res.body : Buffer.alloc(0)).toString('utf8').replace(/^﻿/, '');
  const lineas = texto.split('\r\n');
  if (lineas[lineas.length - 1] === '') lineas.pop();
  const cabecera = lineas[0] ?? '';
  const filas = lineas.slice(1).map((l) => l.split(';'));
  return { res, texto, cabecera, filas };
}

// Fila como objeto columna -> valor, buscando por codigo.
function fila(filas: string[][], codigo: string): Record<string, string> {
  const f = filas.find((x) => x[0] === codigo);
  expect(f, `no hay fila con codigo=${codigo}; filas: ${JSON.stringify(filas)}`).toBeDefined();
  const o: Record<string, string> = {};
  COLS.forEach((c, i) => { o[c] = (f as string[])[i]!; });
  return o;
}

// Inserta un viaje de u1 y devuelve su fila exportada.
async function exportar(v: Viaje) {
  const { app, db } = nuevaApp();
  insertar(db, v);
  const r = await pedir(app, v.usuario ?? 'u1');
  expect(r.res.status).toBe(200);
  return fila(r.filas, v.codigo ?? 'BC-0101');
}

function mas(inicio: string, minutos: number): string {
  return new Date(new Date(inicio).getTime() + minutos * 60000).toISOString();
}

describe('e5-contenido-csv', () => {
  it('[US-82] CA1 [E5-R3] la cabecera lleva las 11 columnas', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u3');
    expect(r.res.status).toBe(200);
    expect(r.cabecera).toBe(CABECERA);
    expect(r.filas.length).toBe(2);
    for (const f of r.filas) expect(f.length).toBe(11);
  });

  it('[US-82] CA2 [E5-R3] viaje excedido de B-001 del 20-nov', async () => {
    const { app, db } = nuevaApp();
    insertar(db, {
      id: 101, codigo: 'BC-0101', usuario: 'u3', vehiculo: 'B-001', origen: 'ST-01', destino: 'ST-01',
      inicio: '2026-11-20T07:00:00+01:00', fin: '2026-11-20T12:00:00+01:00',
      excedido: 1, importe: 600, recargo: 500,
    });
    const r = await pedir(app, 'u3');
    expect(r.res.status).toBe(200);
    const bruta = r.filas.find((x) => x[0] === 'BC-0101');
    expect(bruta?.length, 'la fila debe tener 11 campos').toBe(11);
    const f = fila(r.filas, 'BC-0101');
    expect(f.codigo).toBe('BC-0101');
    expect(f.vehiculo).toBe('B-001');
    expect(f.tipo).toBe('BICI');
    expect(f.origen).toBe('ST-01');
    expect(f.destino).toBe('ST-01');
    expect(f.fin).toBe('2026-11-20T12:00');
    expect(f.recargo_eur).toBe('5,00');
  });

  it('[US-82] CA3 [E5-R3] patinete P-002 devuelto en ST-01', async () => {
    const f = await exportar({ vehiculo: 'P-002', destino: 'ST-01' });
    expect(f.vehiculo).toBe('P-002');
    expect(f.tipo).toBe('PATINETE');
    expect(f.destino).toBe('ST-01');
  });

  it('[US-82] CA4 [E5-R3] devolución libre en Z-01 pone la zona en destino', async () => {
    const f = await exportar({ vehiculo: 'P-002', destino: null, zona: 'Z-01' });
    expect(f.destino).toBe('Z-01');
  });

  it('[US-82] CA5 [E5-R3] codigo con formato BC- y vehiculo con id de B-001', async () => {
    const f = await exportar({ id: 101, codigo: 'BC-0101', vehiculo: 'B-001' });
    expect(f.codigo).toMatch(/^BC-\d{4}$/);
    expect(f.codigo).not.toBe('101');
    expect(f.codigo).toBe('BC-0101');
    expect(f.vehiculo).toBe('B-001');
  });

  it('[US-83] CA1 [E5-R4] inicio 08:10Z de diciembre sale 09:10', async () => {
    const f = await exportar({ inicio: '2026-12-01T08:10:00Z', fin: '2026-12-01T08:40:00Z' });
    expect(f.inicio).toBe('2026-12-01T09:10');
  });

  it('[US-83] CA2 [E5-R4] fin 10:00Z de julio sale 12:00', async () => {
    const f = await exportar({ inicio: '2026-07-15T09:30:00Z', fin: '2026-07-15T10:00:00Z' });
    expect(f.fin).toBe('2026-07-15T12:00');
  });

  it('[US-83] CA3 [E5-R4] patinete de 10 min con importe 2,00', async () => {
    const inicio = '2026-11-05T10:00:00Z';
    const f = await exportar({ vehiculo: 'P-002', inicio, fin: mas(inicio, 10), importe: 200, recargo: 0 });
    expect(f.importe_eur).toBe('2,00');
    expect(f.recargo_eur).toBe('0,00');
    expect(f.total_eur).toBe('2,00');
  });

  it('[US-83] CA4 [E5-R4] bici excedida de 260 min con recargo 5,00', async () => {
    const inicio = '2026-11-05T08:00:00Z';
    const f = await exportar({ excedido: 1, inicio, fin: mas(inicio, 260), importe: 600, recargo: 500 });
    expect(f.minutos).toBe('260');
    expect(f.importe_eur).toBe('6,00');
    expect(f.recargo_eur).toBe('5,00');
    expect(f.total_eur).toBe('11,00');
  });

  it('[US-83] CA5 [E5-R4] bici de 31 min con importe 0,50', async () => {
    const inicio = '2026-11-05T08:00:00Z';
    const f = await exportar({ inicio, fin: mas(inicio, 31), importe: 50, recargo: 0 });
    expect(f.minutos).toBe('31');
    expect(f.importe_eur).toBe('0,50');
    expect(f.recargo_eur).toBe('0,00');
    expect(f.total_eur).toBe('0,50');
  });

  it('[US-83] CA6 [E5-R4] viaje sin cobro por incidencia GRAVE sale a 0,00', async () => {
    const f = await exportar({ importe: 0, recargo: 0 });
    expect(f.importe_eur).toBe('0,00');
    expect(f.recargo_eur).toBe('0,00');
    expect(f.total_eur).toBe('0,00');
  });
});
