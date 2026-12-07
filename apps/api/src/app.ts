import express, { type NextFunction, type Request, type Response } from "express";
import type { Db } from "./db/conexion.js";
import { ErrorNegocio } from "./errors.js";
import { reloj, usuario } from "./middleware.js";
import { politicaBloqueo as politicaPorDefecto } from "./domain/extensiones.js";
import { estaciones } from "./routes/estaciones.js";
import { incidencias } from "./routes/incidencias.js";
import { mantenimiento } from "./routes/mantenimiento.js";
import { panel } from "./routes/panel.js";
import { prestamos } from "./routes/prestamos.js";
import { rebalanceo } from "./routes/rebalanceo.js";
import { salud } from "./routes/salud.js";
import { usuarios } from "./routes/usuarios.js";
import { vehiculos } from "./routes/vehiculos.js";
import { zonas } from "./routes/zonas.js";

export type PoliticaBloqueo = typeof politicaPorDefecto;

export function crearApp(db: Db, deps: { politicaBloqueo?: PoliticaBloqueo } = {}) {
  const app = express();
  app.use(express.json());
  const politica = deps.politicaBloqueo ?? politicaPorDefecto;
  app.use(
    "/api",
    reloj,
    usuario,
    salud,
    estaciones(db),
    vehiculos(db, politica),
    prestamos(db),
    incidencias(db),
    usuarios(db, politica),
    mantenimiento(db),
    panel(db),
    zonas(db),
    rebalanceo(db),
  );

  app.use((_req, _res, next) => next(new ErrorNegocio("NO_ENCONTRADO", "Recurso no encontrado")));

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ErrorNegocio) {
      res.status(err.status).json({ code: err.code, message: err.message });
      return;
    }
    const e = err as { status?: number; type?: string };
    if (e.type === "entity.parse.failed") {
      res.status(422).json({ code: "PARAMETRO_INVALIDO", message: "Cuerpo no válido" });
      return;
    }
    res.status(500).json({ code: "ERROR_INTERNO", message: "Error interno" });
  });

  return app;
}
