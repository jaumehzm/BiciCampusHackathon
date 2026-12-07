export const COLUMNAS_VIAJES = [
  "codigo",
  "vehiculo",
  "tipo",
  "origen",
  "destino",
  "inicio",
  "fin",
  "minutos",
  "importe_eur",
  "recargo_eur",
  "total_eur",
] as const;

const BOM = "﻿";

function escapar(campo: string): string {
  return /[;"\r\n]/.test(campo) ? `"${campo.replace(/"/g, '""')}"` : campo;
}

export function construirCsv(filas: string[][]): string {
  const lineas = [[...COLUMNAS_VIAJES] as string[], ...filas];
  return BOM + lineas.map((l) => l.map(escapar).join(";") + "\r\n").join("");
}

export function ordenarViajes<T extends { id: number; fin: string }>(prestamos: T[]): T[] {
  return [...prestamos].sort(
    (a, b) => new Date(b.fin).getTime() - new Date(a.fin).getTime() || b.id - a.id,
  );
}

const formato = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Madrid",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatearImporteEur(cent: number): string {
  return `${Math.floor(cent / 100)},${String(cent % 100).padStart(2, "0")}`;
}

export function minutosViaje(inicio: string, fin: string): number {
  return Math.ceil((new Date(fin).getTime() - new Date(inicio).getTime()) / 60000);
}

export interface PrestamoViaje {
  codigo: string;
  vehiculo_id: string;
  tipo: string;
  origen_id: string | null;
  destino_id: string | null;
  zona_id: string | null;
  inicio: string;
  fin: string;
  importe_cent: number | null;
  recargo_cent: number | null;
}

export function filaViaje(p: PrestamoViaje): string[] {
  const importe = p.importe_cent ?? 0;
  const recargo = p.recargo_cent ?? 0;
  return [
    p.codigo,
    p.vehiculo_id,
    p.tipo,
    p.origen_id ?? "",
    p.destino_id ?? p.zona_id ?? "",
    formatearFechaLocal(p.inicio),
    formatearFechaLocal(p.fin),
    String(minutosViaje(p.inicio, p.fin)),
    formatearImporteEur(importe),
    formatearImporteEur(recargo),
    formatearImporteEur(importe + recargo),
  ];
}

export function formatearFechaLocal(iso: string): string {
  const p = Object.fromEntries(formato.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
