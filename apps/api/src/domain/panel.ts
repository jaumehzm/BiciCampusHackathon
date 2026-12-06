import { ErrorNegocio } from "../errors.js";
import { negocio } from "./negocio.js";

const VENTANA_TOP3_MS = 168 * 60 * 60 * 1000; // [E4-PANEL]

// [E4-PANEL] half-up a 1 decimal con enteros
export function disponibilidadPct(disponibles: number, operativos: number): number {
  if (operativos === 0) return 0;
  return Math.floor((disponibles * 1000 * 2 + operativos) / (operativos * 2)) / 10;
}

// [E4-PANEL]
export function calcularTop3(
  salidas: { origenId: string; inicio: string }[],
  now: Date,
): { estacionId: string; salidas: number }[] {
  const limite = now.getTime() - VENTANA_TOP3_MS;
  const cuenta = new Map<string, number>();
  for (const s of salidas) {
    if (new Date(s.inicio).getTime() > limite) cuenta.set(s.origenId, (cuenta.get(s.origenId) ?? 0) + 1);
  }
  return [...cuenta]
    .map(([estacionId, n]) => ({ estacionId, salidas: n }))
    .sort((a, b) => b.salidas - a.salidas || a.estacionId.localeCompare(b.estacionId))
    .slice(0, 3);
}

// [CR2-W11] media de creadaEn a hechaEn en minutos hacia arriba, solo HECHA dentro de la ventana; sin filas, 0
export function tiempoMedioResolucionMin(tareas: { creadaEn: string; hechaEn: string }[], now: Date): number {
  const limite = now.getTime() - negocio.ventanaTiempoMedioTareasDias * 24 * 60 * 60 * 1000;
  const dentro = tareas.filter((t) => new Date(t.hechaEn).getTime() > limite);
  if (dentro.length === 0) return 0;
  const sumaMs = dentro.reduce((s, t) => s + (new Date(t.hechaEn).getTime() - new Date(t.creadaEn).getTime()), 0);
  return Math.ceil(sumaMs / dentro.length / 60_000);
}

// [E4-PANEL]
export function exigirGestor(rol: string | undefined): void {
  if (rol !== "GESTOR") throw new ErrorNegocio("ROL_NO_AUTORIZADO", "Solo un gestor puede ver el panel");
}
