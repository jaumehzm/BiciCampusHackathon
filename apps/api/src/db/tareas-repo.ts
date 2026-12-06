import type { Db } from "./conexion.js";
import type { VehiculoPresente } from "../domain/estaciones.js";
import type { TareaNueva, TareaPendiente } from "../domain/rebalanceo.js";

/** Vehículos presentes (DISPONIBLE, RESERVADO, AVERIADO) en estaciones activas. */
export function presentesEnActivas(db: Db): VehiculoPresente[] {
  return db
    .prepare(
      `SELECT id, tipo, estacion_id AS estacionId, zona_id AS zonaId, estado, bateria FROM vehiculos
       WHERE estado IN ('DISPONIBLE','RESERVADO','AVERIADO')
       AND estacion_id IN (SELECT id FROM estaciones WHERE activa = 1) ORDER BY id`,
    )
    .all() as VehiculoPresente[];
}

/** Vehículos FUERA_DE_ESTACION, sin filtrar por estación. */
export function fueraDeEstacion(db: Db): VehiculoPresente[] {
  return db
    .prepare(
      `SELECT id, tipo, estacion_id AS estacionId, zona_id AS zonaId, estado, bateria FROM vehiculos
       WHERE estado = 'FUERA_DE_ESTACION' ORDER BY id`,
    )
    .all() as VehiculoPresente[];
}

export function pendientes(db: Db): TareaPendiente[] {
  return db
    .prepare(
      `SELECT id, tipo, estacion_id AS estacionId, vehiculo_id AS vehiculoId FROM tareas
       WHERE estado = 'PENDIENTE' ORDER BY id`,
    )
    .all() as TareaPendiente[];
}

/** Tareas abiertas (PENDIENTE y ASIGNADA; nunca HECHA ni CANCELADA) [CR2-W6]. */
export function tareasAbiertas(db: Db) {
  return db
    .prepare(
      `SELECT id, tipo, estacion_id AS estacionId, vehiculo_id AS vehiculoId, cantidad, prioridad, estado,
       asignada_a AS asignadaA, creada_en AS creadaEn FROM tareas WHERE estado IN ('PENDIENTE','ASIGNADA')`,
    )
    .all() as {
    id: number;
    tipo: string;
    estacionId: string | null;
    vehiculoId: string | null;
    cantidad: number | null;
    prioridad: string;
    estado: string;
    asignadaA: string | null;
    creadaEn: string;
  }[];
}

const COLUMNAS_TAREA = `id, tipo, estacion_id AS estacionId, vehiculo_id AS vehiculoId, cantidad, prioridad, estado,
       asignada_a AS asignadaA, creada_en AS creadaEn`;

export function tareaPorId(db: Db, id: number) {
  return db.prepare(`SELECT ${COLUMNAS_TAREA} FROM tareas WHERE id = ?`).get(id) as
    | { estado: string; tipo: string; estacionId: string | null; vehiculoId: string | null; asignadaA: string | null }
    | undefined;
}

export function moverVehiculos(db: Db, ids: string[], estacionId: string): void {
  const upd = db.prepare(`UPDATE vehiculos SET estacion_id = ?, zona_id = NULL WHERE id = ?`);
  for (const id of ids) upd.run(estacionId, id);
}

export function completarTarea(db: Db, id: number, ahoraISO: string) {
  db.prepare(`UPDATE tareas SET estado = 'HECHA', hecha_en = ? WHERE id = ? AND estado = 'ASIGNADA'`).run(ahoraISO, id);
  return db.prepare(`SELECT ${COLUMNAS_TAREA}, hecha_en AS hechaEn FROM tareas WHERE id = ?`).get(id);
}

/** Solo estado ASIGNADA (una HECHA libera cupo) [CR2-W7]. */
export function contarAsignadas(db: Db, usuario: string): number {
  const fila = db.prepare(`SELECT COUNT(*) AS n FROM tareas WHERE estado = 'ASIGNADA' AND asignada_a = ?`).get(usuario) as { n: number };
  return fila.n;
}

export function asignarTarea(db: Db, id: number, usuario: string) {
  db.prepare(`UPDATE tareas SET estado = 'ASIGNADA', asignada_a = ? WHERE id = ? AND estado = 'PENDIENTE'`).run(usuario, id);
  return db.prepare(`SELECT ${COLUMNAS_TAREA} FROM tareas WHERE id = ?`).get(id);
}

/** Vehículos por id, sin filtrar por estación. */
export function vehiculosPorId(db: Db, ids: string[]): VehiculoPresente[] {
  if (ids.length === 0) return [];
  return db
    .prepare(
      `SELECT id, tipo, estacion_id AS estacionId, zona_id AS zonaId, estado, bateria FROM vehiculos
       WHERE id IN (${ids.map(() => "?").join(",")})`,
    )
    .all(...ids) as VehiculoPresente[];
}

export function cancelarTarea(db: Db, id: number): boolean {
  return db.prepare(`UPDATE tareas SET estado = 'CANCELADA' WHERE id = ? AND estado = 'PENDIENTE'`).run(id).changes > 0;
}

export function insertarTarea(db: Db, t: TareaNueva, creadaEn: string) {
  const info = db
    .prepare(
      `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en)
       VALUES (?, ?, ?, ?, ?, 'PENDIENTE', ?)`,
    )
    .run(t.tipo, t.estacionId, t.vehiculoId, t.cantidad, t.prioridad, creadaEn);
  return {
    id: Number(info.lastInsertRowid),
    tipo: t.tipo,
    estacionId: t.estacionId,
    vehiculoId: t.vehiculoId,
    cantidad: t.cantidad,
    prioridad: t.prioridad,
    estado: "PENDIENTE" as const,
    creadaEn,
  };
}
