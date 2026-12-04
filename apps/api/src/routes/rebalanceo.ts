import { Router } from "express";
import { estacionesActivas } from "../db/consultas.js";
import type { Db } from "../db/conexion.js";
import { fueraDeEstacion, insertarTarea, presentesEnActivas } from "../db/tareas-repo.js";
import { dentroDeHorario } from "../domain/prestamos.js";
import { planificarTareas } from "../domain/rebalanceo.js";
import { ErrorNegocio } from "../errors.js";

export function rebalanceo(db: Db) {
  const router = Router();

  router.post("/rebalanceo/ejecutar", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Usuario no válido");
    if (!dentroDeHorario(req.now)) throw new ErrorNegocio("FUERA_DE_SERVICIO", "Fuera del horario de servicio");
    const creadaEn = req.now.toISOString();
    const tareas = db.transaction(() =>
      planificarTareas(estacionesActivas(db), presentesEnActivas(db), fueraDeEstacion(db)).map((t) => insertarTarea(db, t, creadaEn)),
    )();
    res.json({ creadas: tareas.length, tareas });
  });

  return router;
}
