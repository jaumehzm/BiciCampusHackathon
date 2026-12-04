import { docksLibres, type VehiculoPresente } from "./estaciones.js";
import { negocio } from "./negocio.js";
import { reservable } from "./vehiculos.js";

export type TareaNueva = {
  tipo: "REPONER" | "RETIRAR" | "RECARGAR" | "RECOGER";
  estacionId: string | null;
  vehiculoId: string | null;
  cantidad: number | null;
  prioridad: "ALTA" | "MEDIA" | "BAJA";
};

type Parcial = Pick<TareaNueva, "cantidad" | "prioridad">;

/** REPONER [CR2-W2]: comparación entera exacta; null si no aplica. */
export function tareaReponer(capacidad: number, reservables: number): Parcial | null {
  if (reservables * 100 >= negocio.umbralReponerPct * capacidad) return null;
  const cantidad = Math.ceil((negocio.objetivoReponerPct * capacidad) / 100) - reservables;
  if (cantidad <= 0) return null;
  return { cantidad, prioridad: reservables === 0 ? "ALTA" : "MEDIA" };
}

/** RETIRAR [CR2-W3]: comparación entera exacta; null si no aplica. */
export function tareaRetirar(capacidad: number, libres: number): Parcial | null {
  if (libres * 100 >= negocio.umbralRetirarPct * capacidad) return null;
  const cantidad = Math.ceil((negocio.objetivoRetirarPct * capacidad) / 100) - libres;
  if (cantidad <= 0) return null;
  return { cantidad, prioridad: libres === 0 ? "ALTA" : "MEDIA" };
}

/** RECARGAR [CR2-W1]: patinetes DISPONIBLE en estación con batería baja. */
export function tareasRecargar(vehiculos: VehiculoPresente[]): TareaNueva[] {
  return vehiculos
    .filter((v) => v.tipo === "PATINETE" && v.estado === "DISPONIBLE" && v.estacionId !== null && !reservable(v))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((v) => ({
      tipo: "RECARGAR",
      estacionId: v.estacionId as string,
      vehiculoId: v.id,
      cantidad: null,
      prioridad: "BAJA",
    }));
}

/** RECOGER [CR2-W4]: un vehículo FUERA_DE_ESTACION, una tarea sin estación. */
export function tareasRecoger(vehiculos: VehiculoPresente[]): TareaNueva[] {
  return vehiculos
    .filter((v) => v.estado === "FUERA_DE_ESTACION")
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((v) => ({ tipo: "RECOGER", estacionId: null, vehiculoId: v.id, cantidad: null, prioridad: "BAJA" }));
}

/** Estaciones activas (ordenadas por id) y vehículos presentes en ellas. */
export function planificarTareas(
  estaciones: { id: string; capacidad: number }[],
  vehiculos: VehiculoPresente[],
  fuera: VehiculoPresente[] = [],
): TareaNueva[] {
  const tareas: TareaNueva[] = [];
  for (const e of estaciones) {
    const presentes = vehiculos.filter((v) => v.estacionId === e.id);
    const rep = tareaReponer(e.capacidad, presentes.filter(reservable).length);
    if (rep) tareas.push({ tipo: "REPONER", estacionId: e.id, vehiculoId: null, ...rep });
    const ret = tareaRetirar(e.capacidad, docksLibres(e.capacidad, presentes.length));
    if (ret) tareas.push({ tipo: "RETIRAR", estacionId: e.id, vehiculoId: null, ...ret });
  }
  const activas = new Set(estaciones.map((e) => e.id));
  return [
    ...tareas,
    ...tareasRecargar(vehiculos.filter((v) => v.estacionId && activas.has(v.estacionId))),
    ...tareasRecoger(fuera),
  ];
}
