import { docksLibres, type VehiculoPresente } from "./estaciones.js";
import { negocio } from "./negocio.js";
import { reservable } from "./vehiculos.js";
import { ErrorNegocio } from "../errors.js";

/** Tomar una tarea [CR2-W7]: debe estar PENDIENTE y el operario tener cupo. */
export function puedeTomar(estado: string, asignadasDelOperario: number): void {
  if (estado !== "PENDIENTE") throw new ErrorNegocio("TRANSICION_INVALIDA", `No se puede tomar una tarea ${estado}`);
  if (asignadasDelOperario >= negocio.tareasAsignadasMax)
    throw new ErrorNegocio("CUPO_OPERARIO", "Has alcanzado el máximo de tareas asignadas");
}

/** Completar REPONER [CR2-W8] [CR2-W9]: estado, titular, lista no vacía, vehículos DISPONIBLES en el origen y docks libres. */
export function puedeCompletar(tarea: { estado: string; asignadaA: string | null }, usuario: string): void {
  if (tarea.estado !== "ASIGNADA") throw new ErrorNegocio("TRANSICION_INVALIDA", `No se puede completar una tarea ${tarea.estado}`);
  if (tarea.asignadaA !== usuario) throw new ErrorNegocio("ROL_NO_AUTORIZADO", "La tarea está asignada a otro operario");
}

export function validarCompletarReponer(
  tarea: { estado: string; asignadaA: string | null },
  usuario: string,
  cuerpo: { origenId: string; vehiculoIds: string[] },
  vehiculos: { id: string; estado: string; estacionId: string | null }[],
  docksLibresDestino: number,
): void {
  puedeCompletar(tarea, usuario);
  if (cuerpo.vehiculoIds.length === 0) throw new ErrorNegocio("VEHICULOS_INSUFICIENTES", "Indica al menos un vehículo");
  const validos = cuerpo.vehiculoIds.every((id) => {
    const v = vehiculos.find((x) => x.id === id);
    return v && v.estado === "DISPONIBLE" && v.estacionId === cuerpo.origenId;
  });
  if (!validos) throw new ErrorNegocio("VEHICULO_NO_DISPONIBLE", "Algún vehículo no está disponible en el origen");
  if (docksLibresDestino < cuerpo.vehiculoIds.length) throw new ErrorNegocio("ESTACION_LLENA", "La estación no tiene docks libres suficientes");
}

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

/** REPONER resuelta [CR2-W10]: reservables en el umbral o por encima. */
export function reponerResuelta(capacidad: number, reservables: number): boolean {
  return reservables * 100 >= negocio.umbralReponerPct * capacidad;
}

/** RETIRAR resuelta [CR2-W10]: docks libres en el umbral o por encima. */
export function retirarResuelta(capacidad: number, libres: number): boolean {
  return libres * 100 >= negocio.umbralRetirarPct * capacidad;
}

export type TareaPendiente = { id: number; tipo: string; estacionId: string | null; vehiculoId: string | null };

/** Ids de las PENDIENTE ya resueltas [CR2-W10]; estaciones son las activas. */
export function tareasACancelar(
  pendientes: TareaPendiente[],
  estaciones: { id: string; capacidad: number }[],
  presentes: VehiculoPresente[],
  vehiculosDeTareas: VehiculoPresente[],
): number[] {
  return pendientes
    .filter((t) => {
      if (t.tipo === "REPONER" || t.tipo === "RETIRAR") {
        const e = estaciones.find((x) => x.id === t.estacionId);
        if (!e) return false;
        const aqui = presentes.filter((v) => v.estacionId === e.id);
        return t.tipo === "REPONER"
          ? reponerResuelta(e.capacidad, aqui.filter(reservable).length)
          : retirarResuelta(e.capacidad, docksLibres(e.capacidad, aqui.length));
      }
      const v = vehiculosDeTareas.find((x) => x.id === t.vehiculoId);
      if (!v) return false;
      if (t.tipo === "RECARGAR") return v.estado === "AVERIADO" || (v.bateria ?? 0) >= negocio.bateriaMinimaPct;
      if (t.tipo === "RECOGER") return v.estado !== "FUERA_DE_ESTACION";
      return false;
    })
    .map((t) => t.id);
}

const ordenPrioridad = (p: string) => ["ALTA", "MEDIA", "BAJA"].indexOf(p);

/** Cola del operario [CR2-W6]: prioridad, antigüedad por instante y id. */
export function ordenarCola<T extends { id: number; prioridad: string; creadaEn: string }>(tareas: T[]): T[] {
  return [...tareas].sort(
    (a, b) =>
      ordenPrioridad(a.prioridad) - ordenPrioridad(b.prioridad) ||
      Date.parse(a.creadaEn) - Date.parse(b.creadaEn) ||
      a.id - b.id,
  );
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

type Clave = { tipo: string; estacionId: string | null; vehiculoId: string | null };

const claveDe = (t: Clave) => (t.tipo === "REPONER" || t.tipo === "RETIRAR" ? `${t.tipo}|${t.estacionId}` : `${t.tipo}|${t.vehiculoId}`);

/** Descarta las candidatas cuya clave ya está abierta [CR2-W5]. */
export function filtrarNuevas<T extends Clave>(candidatas: T[], abiertas: Clave[]): T[] {
  const claves = new Set(abiertas.map(claveDe));
  return candidatas.filter((c) => !claves.has(claveDe(c)));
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
