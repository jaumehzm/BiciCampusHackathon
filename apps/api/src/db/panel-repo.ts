import type { Db } from "./conexion.js";

export function contarVehiculos(db: Db) {
  return db
    .prepare(
      "SELECT COUNT(*) AS total, COALESCE(SUM(estado = 'DISPONIBLE'), 0) AS disponibles, COALESCE(SUM(estado = 'AVERIADO'), 0) AS averiados FROM vehiculos",
    )
    .get() as { total: number; disponibles: number; averiados: number };
}

export function prestamosPanel(db: Db) {
  return db
    .prepare(
      "SELECT inicio, fin, importe_cent AS importeCent, recargo_cent AS recargoCent, estado, origen_id AS origenId FROM prestamos",
    )
    .all() as {
    inicio: string;
    fin: string | null;
    importeCent: number;
    recargoCent: number;
    estado: string;
    origenId: string;
  }[];
}

export function incidenciasAbiertas(db: Db) {
  return db
    .prepare(
      "SELECT COUNT(*) AS total, COALESCE(SUM(gravedad = 'GRAVE'), 0) AS grave, COALESCE(SUM(gravedad = 'LEVE'), 0) AS leve FROM incidencias WHERE estado IN ('ABIERTA','EN_REPARACION')",
    )
    .get() as { total: number; grave: number; leve: number };
}

export function contarTareasAbiertas(db: Db): number {
  const r = db.prepare("SELECT COUNT(*) AS n FROM tareas WHERE estado IN ('PENDIENTE','ASIGNADA')").get() as { n: number };
  return r.n;
}

export function tareasHechas(db: Db) {
  return db
    .prepare(
      "SELECT creada_en AS creadaEn, hecha_en AS hechaEn FROM tareas WHERE estado = 'HECHA' AND hecha_en IS NOT NULL",
    )
    .all() as { creadaEn: string; hechaEn: string }[];
}

export function nombresEstaciones(db: Db): Map<string, string> {
  const filas = db.prepare("SELECT id, nombre FROM estaciones").all() as { id: string; nombre: string }[];
  return new Map(filas.map((f) => [f.id, f.nombre]));
}
