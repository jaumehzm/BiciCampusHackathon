import { ErrorNegocio } from "../errors.js";
import { negocio } from "./negocio.js";

export type TipoBono = "BASICO" | "PLUS";
export type TipoVehiculo = "BICI" | "PATINETE";

const formatoDia = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Madrid",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Día natural en Europe/Madrid, YYYY-MM-DD. */
export function diaLocalMadrid(fecha: Date): string {
  return formatoDia.format(fecha);
}

/** [E3-R1] Tarifa base en céntimos. */
export function tarifaBase(tipo: TipoVehiculo, minutos: number, conBono: boolean): number {
  if (tipo === "PATINETE") return negocio.patineteDesbloqueoCent + minutos * negocio.patineteMinCent;
  const gratis = conBono ? negocio.biciBonoGratisMin : negocio.biciGratisMin;
  return Math.ceil(Math.max(0, minutos - gratis) / negocio.bloqueMin) * negocio.bloqueCent;
}

/** [E3-R2] Bono con inicio <= día <= fin (cadenas YYYY-MM-DD). */
export function bonoVigente<T extends { inicio: string; fin: string }>(bonos: readonly T[], dia: string): T | null {
  return bonos.find((b) => b.inicio <= dia && dia <= b.fin) ?? null;
}

/** [E3-R2] Descuento PLUS con mitades hacia arriba. */
export function descuentoPlus(tarifa: number): number {
  return Math.floor((tarifa * (100 - negocio.plusDescuentoPct) + 50) / 100);
}

/** [E3-R3] */
/** [E3-R9] Total pagado (importe más recargo) en préstamos devueltos en el día natural de now. */
export function totalPagadoHoy(
  prestamos: readonly { fin: Date; importeCent: number; recargoCent: number }[],
  now: Date,
): number {
  const hoy = diaLocalMadrid(now);
  return prestamos
    .filter((p) => diaLocalMadrid(p.fin) === hoy)
    .reduce((s, p) => s + p.importeCent + p.recargoCent, 0);
}

export function aplicarTope(importe: number, yaPagadoHoy: number): number {
  return Math.min(importe, Math.max(0, negocio.topeDiarioCent - yaPagadoHoy));
}

export interface EntradaCobro {
  tipo: TipoVehiculo;
  minutos: number;
  bono: TipoBono | null;
  yaPagadoHoy: number;
  excedido: boolean;
}

/** [E3-R6] Fecha YYYY-MM-DD de calendario real, o null. */
export function parsearFechaBono(s: unknown): Date | null {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s ? null : d;
}

/** [E3-R6] Último día del bono: desde + (bonoDias - 1) días, en UTC. */
export function finDeBono(desde: string): string {
  const d = new Date(`${desde}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + negocio.bonoDias - 1);
  return d.toISOString().slice(0, 10);
}

/** [E3-R7] Solape con extremos incluidos. */
export function solapaBono(nuevo: { desde: string; hasta: string }, existentes: readonly { inicio: string; fin: string }[]): boolean {
  return existentes.some((b) => nuevo.desde <= b.fin && b.inicio <= nuevo.hasta);
}

/** [E3-R6] [E3-R7] Orden: PARAMETRO_INVALIDO, FECHA_NO_PERMITIDA, BONO_YA_ACTIVO. */
export function validarContratoBono(
  entrada: { tipo?: unknown; desde?: unknown },
  bonos: readonly { inicio: string; fin: string }[],
  hoy: string,
): { tipo: TipoBono; desde: string; hasta: string } {
  if (entrada.tipo !== "BASICO" && entrada.tipo !== "PLUS") throw new ErrorNegocio("PARAMETRO_INVALIDO", "Tipo de bono no válido");
  if (parsearFechaBono(entrada.desde) === null) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Fecha de inicio no válida");
  const desde = entrada.desde as string;
  if (desde < hoy) throw new ErrorNegocio("FECHA_NO_PERMITIDA", "El bono no puede empezar en el pasado");
  const hasta = finDeBono(desde);
  if (solapaBono({ desde, hasta }, bonos)) throw new ErrorNegocio("BONO_YA_ACTIVO", "Ya tienes un bono en ese periodo");
  return { tipo: entrada.tipo, desde, hasta };
}

/** [E3-R1] a [E3-R4]: minutos, tarifa, bono, tope, recargo aparte, total. */
export function calcularCobro(e: EntradaCobro) {
  let importe = tarifaBase(e.tipo, e.minutos, e.bono !== null);
  if (e.bono === "PLUS" && e.tipo === "PATINETE") importe = descuentoPlus(importe);
  const importeCent = aplicarTope(importe, e.yaPagadoHoy);
  const recargoCent = e.excedido ? negocio.recargoCent : 0;
  return { importeCent, recargoCent, bonoAplicado: e.bono, totalCent: importeCent + recargoCent };
}

/** [CR1-C5]: recargo libre aparte; no se suma si E4-R7 anula el cobro. */
export function cobroLibre<T extends { recargoCent: number; totalCent: number }>(cobro: T, anulado: boolean): T {
  if (anulado) return cobro;
  return { ...cobro, recargoCent: cobro.recargoCent + negocio.recargoLibreCent, totalCent: cobro.totalCent + negocio.recargoLibreCent };
}
