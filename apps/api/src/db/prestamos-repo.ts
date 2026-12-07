import { diaLocalMadrid } from "../domain/tarifas.js";
import type { Db } from "./conexion.js";

export interface VehiculoFila {
  id: string;
  estado: string;
  bateria: number | null;
  estacion_id: string | null;
  tipo: string;
}

export function leerVehiculo(db: Db, id: string): VehiculoFila | undefined {
  return db.prepare("SELECT id, estado, bateria, estacion_id, tipo FROM vehiculos WHERE id = ?").get(id) as
    | VehiculoFila
    | undefined;
}

export interface PrestamoFila {
  id: number;
  codigo: string;
  estado: string;
  usuario_id: string;
  vehiculo_id: string;
  origen_id: string;
  inicio: string;
  excedido: number;
}

export function leerPrestamo(db: Db, id: number): PrestamoFila | undefined {
  return db
    .prepare("SELECT id, codigo, estado, usuario_id, vehiculo_id, origen_id, inicio, excedido FROM prestamos WHERE id = ?")
    .get(id) as PrestamoFila | undefined;
}

export function bonosDe(db: Db, usuarioId: string) {
  return db.prepare("SELECT tipo, inicio, fin FROM bonos WHERE usuario_id = ?").all(usuarioId) as {
    tipo: "BASICO" | "PLUS";
    inicio: string;
    fin: string;
  }[];
}

export function crearBono(db: Db, usuarioId: string, tipo: "BASICO" | "PLUS", inicio: string, fin: string) {
  db.prepare("INSERT INTO bonos (usuario_id, tipo, inicio, fin) VALUES (?, ?, ?, ?)").run(usuarioId, tipo, inicio, fin);
}

export function tipoDeVehiculo(db: Db, id: string): "BICI" | "PATINETE" {
  const f = db.prepare("SELECT tipo FROM vehiculos WHERE id = ?").get(id) as { tipo: "BICI" | "PATINETE" };
  return f.tipo;
}

/** Suma de importe_cent de los FINALIZADO con fin en ese día local de Madrid [E3-R3]. */
export function importePagadoEnDia(db: Db, usuarioId: string, dia: string): number {
  const filas = db
    .prepare("SELECT fin, importe_cent FROM prestamos WHERE usuario_id = ? AND estado = 'FINALIZADO' AND fin IS NOT NULL")
    .all(usuarioId) as { fin: string; importe_cent: number }[];
  return filas.filter((f) => diaLocalMadrid(new Date(f.fin)) === dia).reduce((s, f) => s + f.importe_cent, 0);
}

export function finalizarPrestamo(
  db: Db,
  p: {
    id: number;
    vehiculoId: string;
    destinoId: string | null;
    zonaId: string | null;
    fin: Date;
    excedido: boolean;
    bateria: number | null;
    estadoVehiculo: "DISPONIBLE" | "AVERIADO" | "FUERA_DE_ESTACION";
    importeCent: number;
    recargoCent: number;
  },
) {
  db.prepare(
    "UPDATE prestamos SET estado = 'FINALIZADO', fin = ?, destino_id = ?, zona_id = ?, excedido = ?, importe_cent = ?, recargo_cent = ? WHERE id = ?",
  ).run(p.fin.toISOString(), p.destinoId, p.zonaId, p.excedido ? 1 : 0, p.importeCent, p.recargoCent, p.id);
  db.prepare("UPDATE vehiculos SET estado = ?, estacion_id = ?, zona_id = ?, bateria = ? WHERE id = ?").run(
    p.estadoVehiculo,
    p.destinoId,
    p.zonaId,
    p.bateria,
    p.vehiculoId,
  );
}

/** Fin de las devoluciones libres hechas (FINALIZADO con zona) del usuario [CR1-C6]. */
export function finalesLibresDe(db: Db, usuarioId: string): Date[] {
  const filas = db
    .prepare("SELECT fin FROM prestamos WHERE usuario_id = ? AND estado = 'FINALIZADO' AND zona_id IS NOT NULL AND fin IS NOT NULL")
    .all(usuarioId) as { fin: string }[];
  return filas.map((f) => new Date(f.fin));
}

/** Recoger: DISPONIBLE en la estación, sin zona, batería intacta [CR1-C7]. */
export function recogerVehiculo(db: Db, id: string, estacionId: string) {
  db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE', estacion_id = ?, zona_id = NULL WHERE id = ?").run(estacionId, id);
}

export function reservasActivas(db: Db, usuarioId: string) {
  const filas = db
    .prepare("SELECT id, vehiculo_id, expira FROM reservas WHERE usuario_id = ? AND estado = 'ACTIVA'")
    .all(usuarioId) as { id: number; vehiculo_id: string; expira: string }[];
  return filas.map((f) => ({ id: f.id, vehiculoId: f.vehiculo_id, expira: new Date(f.expira) }));
}

export function tienePrestamoEnCurso(db: Db, usuarioId: string): boolean {
  return !!db.prepare("SELECT 1 FROM prestamos WHERE usuario_id = ? AND estado = 'EN_CURSO'").get(usuarioId);
}

export function excesosDe(db: Db, usuarioId: string): Date[] {
  const filas = db
    .prepare("SELECT fin FROM prestamos WHERE usuario_id = ? AND estado = 'FINALIZADO' AND excedido = 1 AND fin IS NOT NULL")
    .all(usuarioId) as { fin: string }[];
  return filas.map((f) => new Date(f.fin));
}

export function prestamosFinalizadosDe(db: Db, usuarioId: string) {
  return db
    .prepare(
      `SELECT p.id, p.codigo, p.vehiculo_id, v.tipo, p.origen_id, p.destino_id, p.zona_id, p.inicio, p.fin,
        p.importe_cent, p.recargo_cent
       FROM prestamos p JOIN vehiculos v ON v.id = p.vehiculo_id
       WHERE p.usuario_id = ? AND p.estado = 'FINALIZADO' AND p.fin IS NOT NULL`,
    )
    .all(usuarioId) as {
    id: number;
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
  }[];
}

export function finalizadosDe(db: Db, usuarioId: string) {
  const filas = db
    .prepare(
      "SELECT fin, importe_cent, recargo_cent FROM prestamos WHERE usuario_id = ? AND estado = 'FINALIZADO' AND fin IS NOT NULL",
    )
    .all(usuarioId) as { fin: string; importe_cent: number | null; recargo_cent: number | null }[];
  return filas.map((f) => ({ fin: new Date(f.fin), importeCent: f.importe_cent ?? 0, recargoCent: f.recargo_cent ?? 0 }));
}

export function crearReserva(db: Db, usuarioId: string, vehiculoId: string, creada: Date, expira: Date) {
  const r = db
    .prepare("INSERT INTO reservas (usuario_id, vehiculo_id, creada, expira, estado) VALUES (?, ?, ?, ?, 'ACTIVA')")
    .run(usuarioId, vehiculoId, creada.toISOString(), expira.toISOString());
  db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(vehiculoId);
  return Number(r.lastInsertRowid);
}

export function crearPrestamo(
  db: Db,
  usuarioId: string,
  vehiculoId: string,
  origenId: string,
  inicio: Date,
  reservaId: number | undefined,
) {
  const { sig } = db.prepare("SELECT COALESCE(MAX(id), 0) + 1 AS sig FROM prestamos").get() as { sig: number };
  const codigo = `BC-${String(sig).padStart(4, "0")}`;
  const r = db
    .prepare(
      "INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, inicio, estado) VALUES (?, ?, ?, ?, ?, 'EN_CURSO')",
    )
    .run(codigo, usuarioId, vehiculoId, origenId, inicio.toISOString());
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(vehiculoId);
  if (reservaId !== undefined) db.prepare("UPDATE reservas SET estado = 'CONSUMIDA' WHERE id = ?").run(reservaId);
  return { id: Number(r.lastInsertRowid), codigo };
}

export function reservasActivasTodas(db: Db) {
  const filas = db.prepare("SELECT id, vehiculo_id, expira FROM reservas WHERE estado = 'ACTIVA'").all() as {
    id: number;
    vehiculo_id: string;
    expira: string;
  }[];
  return filas.map((f) => ({ id: f.id, vehiculoId: f.vehiculo_id, expira: new Date(f.expira) }));
}

export function caducarReserva(db: Db, id: number, vehiculoId: string) {
  db.prepare("UPDATE reservas SET estado = 'CADUCADA' WHERE id = ?").run(id);
  db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE' WHERE id = ? AND estado = 'RESERVADO'").run(vehiculoId);
}

export function prestamosEnCurso(db: Db) {
  const filas = db.prepare("SELECT id, inicio, excedido FROM prestamos WHERE estado = 'EN_CURSO'").all() as {
    id: number;
    inicio: string;
    excedido: number;
  }[];
  return filas.map((f) => ({ id: f.id, inicio: new Date(f.inicio), excedido: f.excedido === 1 }));
}

export function marcarExcedido(db: Db, id: number) {
  db.prepare("UPDATE prestamos SET excedido = 1 WHERE id = ?").run(id);
}

/** Id de la reserva más reciente del usuario sobre el vehículo si está CADUCADA y sin avisar. */
export function reservaCaducadaSinAvisar(db: Db, usuarioId: string, vehiculoId: string): number | undefined {
  const f = db
    .prepare("SELECT id, estado, avisada FROM reservas WHERE usuario_id = ? AND vehiculo_id = ? ORDER BY id DESC LIMIT 1")
    .get(usuarioId, vehiculoId) as { id: number; estado: string; avisada: number } | undefined;
  return f && f.estado === "CADUCADA" && f.avisada === 0 ? f.id : undefined;
}

export function marcarAvisada(db: Db, id: number) {
  db.prepare("UPDATE reservas SET avisada = 1 WHERE id = ?").run(id);
}

export function leerVehiculoVista(db: Db, id: string) {
  return db
    .prepare("SELECT id, tipo, estacion_id AS estacionId, zona_id AS zonaId, estado, bateria FROM vehiculos WHERE id = ?")
    .get(id) as
    | { id: string; tipo: string; estacionId: string | null; zonaId: string | null; estado: string; bateria: number | null }
    | undefined;
}

export function reservadoPor(db: Db, vehiculoId: string): string | null {
  const f = db.prepare("SELECT usuario_id FROM reservas WHERE vehiculo_id = ? AND estado = 'ACTIVA'").get(vehiculoId) as
    | { usuario_id: string }
    | undefined;
  return f?.usuario_id ?? null;
}

export function reservaActivaDe(db: Db, usuarioId: string) {
  return db
    .prepare("SELECT id, vehiculo_id AS vehiculoId, creada AS creadaEn, expira AS expiraEn FROM reservas WHERE usuario_id = ? AND estado = 'ACTIVA' ORDER BY id DESC LIMIT 1")
    .get(usuarioId) as { id: number; vehiculoId: string; creadaEn: string; expiraEn: string } | undefined;
}

export function prestamoEnCursoDe(db: Db, usuarioId: string) {
  return db
    .prepare("SELECT id, codigo, vehiculo_id AS vehiculoId, origen_id AS estacionOrigenId, inicio FROM prestamos WHERE usuario_id = ? AND estado = 'EN_CURSO' ORDER BY id DESC LIMIT 1")
    .get(usuarioId) as
    | { id: number; codigo: string; vehiculoId: string; estacionOrigenId: string; inicio: string }
    | undefined;
}
