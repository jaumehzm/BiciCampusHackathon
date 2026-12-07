// Único cliente HTTP de la web. El usuario demo sale de localStorage["usuario"] (u1 por defecto).
export type Semaforo = "VACIA" | "NORMAL" | "LLENA";

export type Estacion = {
  id: string;
  nombre: string;
  capacidad: number;
  bicisDisponibles: number;
  patinetesDisponibles: number;
  docksLibres: number;
  semaforo: Semaforo;
};

export type Estado = "DISPONIBLE" | "RESERVADO" | "AVERIADO" | "EN_USO";

export type Vehiculo = {
  id: string;
  tipo: "BICI" | "PATINETE";
  estacionId: string;
  estado: Estado;
  bateria: number | null;
  reservable: boolean;
  bateriaBaja: boolean;
};

export type VehiculoFicha = Omit<Vehiculo, "estacionId"> & {
  estacionId: string | null;
  reservadoPor: string | null;
  reservaMin: number;
};

export type Reserva = { id: number; vehiculoId: string; creadaEn: string; expiraEn: string };
export type Prestamo = { id: number; codigo: string; vehiculoId: string; estacionOrigenId: string; inicio: string };
export type Actual = { tipo: "RESERVA"; reserva: Reserva } | { tipo: "PRESTAMO"; prestamo: Prestamo } | null;

export type EstacionDetalle = Estacion & { vehiculos: Vehiculo[] };

export class ErrorApi extends Error {
  constructor(
    public code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

async function pedir<T>(ruta: string, metodo = "GET", cuerpo?: unknown): Promise<T> {
  const headers: Record<string, string> = { "X-Usuario": localStorage.getItem("usuario") ?? "u1" };
  const init: RequestInit = { method: metodo, headers };
  if (cuerpo !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(cuerpo);
  }
  let res: Response;
  try {
    res = await fetch(ruta, init);
  } catch {
    throw new ErrorApi("ERROR_INTERNO");
  }
  const datos = await res.json().catch(() => null);
  if (!res.ok) throw new ErrorApi(datos?.code ?? "ERROR_INTERNO", datos?.message);
  return datos as T;
}

export async function descargarViajes(): Promise<Blob> {
  const usuario = localStorage.getItem("usuario") ?? "u1";
  let res: Response;
  try {
    res = await fetch(`/api/usuarios/${encodeURIComponent(usuario)}/viajes.csv`, { headers: { "X-Usuario": usuario } });
  } catch {
    throw new ErrorApi("ERROR_INTERNO");
  }
  if (res.ok) return res.blob();
  const datos = await res.json().catch(() => null);
  throw new ErrorApi(datos?.code ?? "ERROR_INTERNO", datos?.message);
}

export type Panel = {
  disponibilidad: number;
  vehiculosDisponibles: number;
  vehiculosOperativos: number;
  viajesHoy: number;
  ingresosHoy: number;
  incidenciasAbiertas: { total: number; grave: number; leve: number };
  top3: { estacionId: string; nombre: string; salidas: number }[];
};

export type Incidencia = {
  id: number;
  vehiculoId: string;
  usuarioId: string;
  tipo: string;
  gravedad: "GRAVE" | "LEVE";
  descripcion: string;
  estado: string;
  creadaEn: string;
};

export const pedirPanel = () => pedir<Panel>("/api/panel");

export const pedirIncidencias = () => pedir<{ incidencias: Incidencia[] }>("/api/incidencias");

export const tomarIncidencia = (id: number) => pedir<unknown>(`/api/incidencias/${id}`, "PATCH", { estado: "EN_REPARACION" });

export const pedirEstaciones =() => pedir<{ total: number; estaciones: Estacion[] }>("/api/estaciones");

export const pedirEstacion = (id: string) => pedir<EstacionDetalle>(`/api/estaciones/${encodeURIComponent(id)}`);

export const pedirVehiculos = (consulta: string) =>
  pedir<{ total: number; vehiculos: Vehiculo[] }>(`/api/vehiculos${consulta ? `?${consulta}` : ""}`);

export const pedirVehiculo = (id: string) => pedir<VehiculoFicha>(`/api/vehiculos/${encodeURIComponent(id)}`);

export const pedirActual = () => pedir<Actual>("/api/prestamos/actual");

export const pedirAhora = () => pedir<{ ahora: string }>("/api/salud").then((r) => r.ahora);

export const reservar = (id: string) => pedir<{ reserva: Reserva }>(`/api/vehiculos/${encodeURIComponent(id)}/reservar`, "POST");

export const desbloquear = (id: string) => pedir<unknown>(`/api/vehiculos/${encodeURIComponent(id)}/desbloquear`, "POST");

export const devolver = (prestamoId: number, estacionId: string) =>
  pedir<{ minutos?: number; prestamo: { minutos?: number } }>(`/api/prestamos/${prestamoId}/devolver`, "POST", { estacionId });
