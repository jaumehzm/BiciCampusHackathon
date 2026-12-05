import { Router } from "express";
import { estacionesActivas } from "../db/consultas.js";
import type { Db } from "../db/conexion.js";
import {
  cancelarTarea,
  fueraDeEstacion,
  insertarTarea,
  pendientes,
  presentesEnActivas,
  tareasAbiertas,
  vehiculosPorId,
} from "../db/tareas-repo.js";
import { rolDeUsuario } from "../db/incidencias-repo.js";
import { exigirOperario } from "../domain/incidencias.js";
import { dentroDeHorario } from "../domain/prestamos.js";
import { ordenarCola, planificarTareas, tareasACancelar } from "../domain/rebalanceo.js";
import { ErrorNegocio } from "../errors.js";

export function rebalanceo(db: Db) {
  const router = Router();

  router.post("/rebalanceo/ejecutar", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Usuario no válido");
    if (!dentroDeHorario(req.now)) throw new ErrorNegocio("FUERA_DE_SERVICIO", "Fuera del horario de servicio");
    const creadaEn = req.now.toISOString();
    const resultado = db.transaction(() => {
      const estaciones = estacionesActivas(db);
      const presentes = presentesEnActivas(db);
      const pend = pendientes(db);
      const vehiculos = vehiculosPorId(
        db,
        pend.flatMap((t) => (t.vehiculoId ? [t.vehiculoId] : [])),
      );
      const ids = new Set(tareasACancelar(pend, estaciones, presentes, vehiculos));
      const tareasCanceladas = pend.filter((t) => ids.has(t.id) && cancelarTarea(db, t.id)).map((t) => ({ id: t.id, tipo: t.tipo }));
      const tareas = planificarTareas(estaciones, presentes, fueraDeEstacion(db)).map((t) => insertarTarea(db, t, creadaEn));
      return { tareas, tareasCanceladas };
    })();
    res.json({
      creadas: resultado.tareas.length,
      tareas: resultado.tareas,
      canceladas: resultado.tareasCanceladas.length,
      tareasCanceladas: resultado.tareasCanceladas,
    });
  });

  router.get("/tareas", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Usuario no válido");
    exigirOperario(rolDeUsuario(db, req.usuario));
    const tareas = ordenarCola(tareasAbiertas(db));
    res.json({ total: tareas.length, tareas });
  });

  return router;
}
