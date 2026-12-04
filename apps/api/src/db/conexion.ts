import Database from "better-sqlite3";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const rutaDb = resolve(dirname(fileURLToPath(import.meta.url)), "../../data/bicicampus.db");

export type Db = Database.Database;

const esquema = `
CREATE TABLE usuarios (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, rol TEXT NOT NULL);
CREATE TABLE bonos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  tipo TEXT NOT NULL, inicio TEXT NOT NULL, fin TEXT NOT NULL
);
CREATE TABLE estaciones (
  id TEXT PRIMARY KEY, nombre TEXT NOT NULL,
  capacidad INTEGER NOT NULL, activa INTEGER NOT NULL
);
CREATE TABLE zonas (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, tipo TEXT NOT NULL);
CREATE TABLE vehiculos (
  id TEXT PRIMARY KEY, tipo TEXT NOT NULL,
  estacion_id TEXT REFERENCES estaciones(id),
  estado TEXT NOT NULL, bateria INTEGER,
  zona_id TEXT REFERENCES zonas(id)
);
CREATE TABLE incidencias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehiculo_id TEXT NOT NULL REFERENCES vehiculos(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  tipo TEXT NOT NULL, gravedad TEXT NOT NULL, estado TEXT NOT NULL,
  descripcion TEXT NOT NULL, creada TEXT NOT NULL
);
CREATE TABLE prestamos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT NOT NULL UNIQUE,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  vehiculo_id TEXT NOT NULL REFERENCES vehiculos(id),
  origen_id TEXT NOT NULL REFERENCES estaciones(id),
  destino_id TEXT REFERENCES estaciones(id),
  inicio TEXT NOT NULL, fin TEXT,
  estado TEXT NOT NULL, excedido INTEGER NOT NULL DEFAULT 0,
  importe_cent INTEGER NOT NULL DEFAULT 0, recargo_cent INTEGER NOT NULL DEFAULT 0,
  zona_id TEXT REFERENCES zonas(id)
);
CREATE TABLE reservas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  vehiculo_id TEXT NOT NULL REFERENCES vehiculos(id),
  creada TEXT NOT NULL, expira TEXT NOT NULL, estado TEXT NOT NULL,
  avisada INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE tareas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tipo TEXT NOT NULL,
  estacion_id TEXT REFERENCES estaciones(id),
  vehiculo_id TEXT REFERENCES vehiculos(id),
  cantidad INTEGER,
  prioridad TEXT NOT NULL, estado TEXT NOT NULL, creada_en TEXT NOT NULL,
  asignada_a TEXT, hecha_en TEXT
);
`;

/** Abre la base (ruta o ":memory:") y crea el esquema si no existe. */
export function abrirDb(ruta: string): Db {
  const db = new Database(ruta);
  const hay = db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'usuarios'").get();
  if (!hay) db.exec(esquema);
  return db;
}
