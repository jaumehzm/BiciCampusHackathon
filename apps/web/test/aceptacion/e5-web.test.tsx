import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from '../../src/App';

// Arnés: fetch con estado (design.md, "Arnés de test"). jsdom no trae
// URL.createObjectURL ni navega: se define y se espía el click del <a>.

type Peticion = { ruta: string; usuario: string | null };
type Descarga = { nombre: string; bytes: string };

const BOM = '﻿';
const CABECERA = 'codigo;vehiculo;tipo;origen;destino;inicio;fin;minutos;importe_eur;recargo_eur;total_eur';
const FILA_1 = 'BC-0002;B-002;BICI;ST-01;ST-02;2026-12-01T08:00:00+01:00;2026-12-01T08:10:00+01:00;10;0,50;0,00;0,50';
const FILA_2 = 'BC-0001;B-001;BICI;ST-01;ST-03;2026-11-30T08:00:00+01:00;2026-11-30T08:20:00+01:00;20;1,00;0,00;1,00';

const CSV_DOS_FILAS = `${BOM}${CABECERA}\r\n${FILA_1}\r\n${FILA_2}\r\n`;
const CSV_VACIO = `${BOM}${CABECERA}\r\n`;

// Lee los bytes del Blob conservando el BOM (FileReader.readAsText de jsdom lo quita).
// jsdom no implementa Blob.arrayBuffer y Response(blob) no reconoce su Blob (lo convierte en "[object Blob]"),
// así que se usa FileReader.readAsArrayBuffer, que entrega los bytes sin tocar.
async function leerBlob(blob: Blob): Promise<string> {
  const buf: ArrayBuffer =
    typeof blob.arrayBuffer === 'function'
      ? await blob.arrayBuffer()
      : await new Promise<ArrayBuffer>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result as ArrayBuffer);
          r.onerror = () => reject(r.error);
          r.readAsArrayBuffer(blob);
        });
  return new TextDecoder('utf-8', { ignoreBOM: true }).decode(buf);
}

function montar(o: { usuario: string; csv: string }) {
  localStorage.setItem('usuario', o.usuario);
  history.pushState({}, '', '/cuenta');
  const peticiones: Peticion[] = [];
  const blobs: Blob[] = [];
  const descargas: Descarga[] = [];
  const pendientes: Promise<void>[] = [];

  (URL as any).createObjectURL = vi.fn((b: Blob) => {
    blobs.push(b);
    return 'blob:viajes';
  });
  (URL as any).revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    const idx = blobs.length - 1;
    const blob = blobs[idx];
    const nombre = this.download;
    pendientes.push(
      blob ? leerBlob(blob).then((bytes) => void descargas.push({ nombre, bytes })) : Promise.resolve(void descargas.push({ nombre, bytes: '(sin blob)' })),
    );
  });

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: any, init: any = {}) => {
      const ruta = String(input);
      const usuario = (init.headers ?? {})['X-Usuario'] ?? null;
      peticiones.push({ ruta, usuario });
      const j = (s: number, c: unknown) =>
        new Response(JSON.stringify(c), { status: s, headers: { 'Content-Type': 'application/json' } });
      if (ruta === '/api/salud') return j(200, { ahora: '2026-12-01T09:10:00+01:00' });
      if (ruta === '/api/estaciones') return j(200, { total: 0, estaciones: [] });
      if (ruta === '/api/prestamos/actual') return j(200, null);
      if (ruta === `/api/usuarios/${o.usuario}/viajes.csv`) {
        return new Response(o.csv, { status: 200, headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
      }
      return j(404, { code: 'NO_ENCONTRADO', message: 'No encontrado' });
    }),
  );
  render(<App />);
  return { peticiones, descargas, pendientes };
}

async function pulsarYEsperar(ctx: ReturnType<typeof montar>) {
  fireEvent.click(await screen.findByRole('button', { name: 'Descargar mis viajes' }));
  await waitFor(() => expect(ctx.pendientes.length).toBe(1));
  await Promise.all(ctx.pendientes);
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('e5-web', () => {
  it('[US-84] CA1 [E5-R6] u1 ve el botón Descargar mis viajes en Mi cuenta', async () => {
    const ctx = montar({ usuario: 'u1', csv: CSV_DOS_FILAS });
    expect((await screen.findByRole('heading', { level: 2, name: 'Mi cuenta' })).textContent).toBe('Mi cuenta');
    expect(screen.getByRole('button', { name: 'Descargar mis viajes' })).toBeVisible();
    await pulsarYEsperar(ctx);
    const peticion = ctx.peticiones.find((p) => p.ruta === '/api/usuarios/u1/viajes.csv');
    expect(peticion?.usuario).toBe('u1');
    expect(ctx.descargas.length).toBe(1);
    expect(ctx.descargas[0].nombre).toBe('viajes.csv');
    expect(ctx.descargas[0].bytes).toBe(CSV_DOS_FILAS);
    expect(screen.queryAllByRole('status').length).toBe(0);
  });

  it('[US-84] CA2 [E5-R6] u4 OPERARIO ve el botón y descarga su CSV', async () => {
    const ctx = montar({ usuario: 'u4', csv: CSV_DOS_FILAS });
    expect(await screen.findByRole('button', { name: 'Descargar mis viajes' })).toBeVisible();
    await pulsarYEsperar(ctx);
    const peticion = ctx.peticiones.find((p) => p.ruta === '/api/usuarios/u4/viajes.csv');
    expect(peticion?.usuario).toBe('u4');
    expect(ctx.descargas.length).toBe(1);
    expect(ctx.descargas[0].nombre).toBe('viajes.csv');
    expect(ctx.descargas[0].bytes).toBe(CSV_DOS_FILAS);
    expect(screen.queryAllByRole('status').length).toBe(0);
  });

  it('[US-84] CA3 [E5-R6] u5 GESTOR ve el botón y descarga su CSV', async () => {
    const ctx = montar({ usuario: 'u5', csv: CSV_DOS_FILAS });
    expect(await screen.findByRole('button', { name: 'Descargar mis viajes' })).toBeVisible();
    await pulsarYEsperar(ctx);
    const peticion = ctx.peticiones.find((p) => p.ruta === '/api/usuarios/u5/viajes.csv');
    expect(peticion?.usuario).toBe('u5');
    expect(ctx.descargas.length).toBe(1);
    expect(ctx.descargas[0].nombre).toBe('viajes.csv');
    expect(ctx.descargas[0].bytes).toBe(CSV_DOS_FILAS);
    expect(screen.queryAllByRole('status').length).toBe(0);
  });

  it('[US-84] CA4 [E5-R6] u1 sin viajes descarga solo la cabecera', async () => {
    const ctx = montar({ usuario: 'u1', csv: CSV_VACIO });
    expect(await screen.findByRole('button', { name: 'Descargar mis viajes' })).toBeVisible();
    await pulsarYEsperar(ctx);
    expect(ctx.descargas.length).toBe(1);
    expect(ctx.descargas[0].nombre).toBe('viajes.csv');
    expect(ctx.descargas[0].bytes).toBe(CSV_VACIO);
    expect(ctx.descargas[0].bytes.replace(BOM, '').trim().split(/\r?\n/)).toEqual([CABECERA]);
    expect(screen.queryAllByRole('status').length).toBe(0);
  });
});
