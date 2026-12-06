import { Router } from "express";
import { z } from "zod";
import { estacionesActivas, leerEstacion, vehiculosPresentes } from "../db/consultas.js";
import { leerVehiculo, recogerVehiculo } from "../db/prestamos-repo.js";
import { docksLibres } from "../domain/estaciones.js";
import type { Db } from "../db/conexion.js";
import {
  asignarTarea,
  cancelarTarea,
  completarTarea,
  moverVehiculos,
  contarAsignadas,
  fueraDeEstacion,
  tareaPorId,
  insertarTarea,
  pendientes,
  presentesEnActivas,
  tareasAbiertas,
  vehiculosPorId,
} from "../db/tareas-repo.js";
import { recargarBateria, rolDeUsuario } from "../db/incidencias-repo.js";
import { exigirOperario } from "../domain/incidencias.js";
import { dentroDeHorario, puedeRecoger } from "../domain/prestamos.js";
import { filtrarNuevas, ordenarCola, planificarTareas, puedeCompletar, puedeTomar, tareasACancelar, validarCompletarReponer } from "../domain/rebalanceo.js";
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
      const nuevas = filtrarNuevas(planificarTareas(estaciones, presentes, fueraDeEstacion(db)), tareasAbiertas(db));
      const tareas = nuevas.map((t) => insertarTarea(db, t, creadaEn));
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

  router.post("/tareas/:id/tomar", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Usuario no válido");
    const usuario = req.usuario;
    exigirOperario(rolDeUsuario(db, usuario));
    const id = z.coerce.number().int().positive().safeParse(req.params.id);
    if (!id.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Id de tarea no válido");
    const tarea = db.transaction(() => {
      const actual = tareaPorId(db, id.data);
      if (!actual) throw new ErrorNegocio("NO_ENCONTRADO", "Tarea no encontrada");
      puedeTomar(actual.estado, contarAsignadas(db, usuario));
      return asignarTarea(db, id.data, usuario);
    })();
    res.json(tarea);
  });

  router.post("/tareas/:id/completar", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Usuario no válido");
    const usuario = req.usuario;
    exigirOperario(rolDeUsuario(db, usuario));
    const id = z.coerce.number().int().positive().safeParse(req.params.id);
    if (!id.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Id de tarea no válido");
    const tarea = db.transaction(() => {
      const actual = tareaPorId(db, id.data);
      if (!actual) throw new ErrorNegocio("NO_ENCONTRADO", "Tarea no encontrada");
      puedeCompletar(actual, usuario);
      if (actual.tipo === "RECOGER") {
        const c = z.object({ estacionId: z.string().min(1) }).strict().safeParse(req.body);
        if (!c.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Cuerpo no válido");
        const estacion = leerEstacion(db, c.data.estacionId);
        if (!estacion) throw new ErrorNegocio("NO_ENCONTRADO", "Estación no encontrada");
        const v = actual.vehiculoId ? leerVehiculo(db, actual.vehiculoId) : undefined;
        if (!v) throw new ErrorNegocio("VEHICULO_NO_DISPONIBLE", "El vehículo no está fuera de estación");
        puedeRecoger(v, { estacion, presentes: vehiculosPresentes(db, c.data.estacionId).length });
        recogerVehiculo(db, v.id, c.data.estacionId);
        return completarTarea(db, id.data, req.now.toISOString());
      }
      if (actual.tipo === "RECARGAR") { // [CR2-W8]
        const v = actual.vehiculoId ? leerVehiculo(db, actual.vehiculoId) : undefined;
        if (!v) throw new ErrorNegocio("VEHICULO_NO_DISPONIBLE", "El vehículo no está disponible");
        recargarBateria(db, v.id);
        return completarTarea(db, id.data, req.now.toISOString());
      }
      // Los demás tipos llegan en changes posteriores.
      if ((actual.tipo !== "REPONER" && actual.tipo !== "RETIRAR") || !actual.estacionId)
        throw new ErrorNegocio("TRANSICION_INVALIDA", `No se puede completar una tarea ${actual.tipo}`);
      if (actual.tipo === "RETIRAR") {
        const c = z.object({ destinoId: z.string().min(1), vehiculoIds: z.array(z.string()) }).strict().safeParse(req.body);
        if (!c.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Cuerpo no válido");
        const capacidadDestino = leerEstacion(db, c.data.destinoId)?.capacidad ?? 0;
        const presentesDestino = presentesEnActivas(db).filter((v) => v.estacionId === c.data.destinoId).length;
        // Los vehículos deben estar en la estación de la tarea (origen de la retirada).
        validarCompletarReponer(
          actual,
          usuario,
          { origenId: actual.estacionId, vehiculoIds: c.data.vehiculoIds },
          vehiculosPorId(db, c.data.vehiculoIds),
          docksLibres(capacidadDestino, presentesDestino),
        );
        moverVehiculos(db, c.data.vehiculoIds, c.data.destinoId);
        return completarTarea(db, id.data, req.now.toISOString());
      }
      const cuerpo = z
        .object({ origenId: z.string().min(1), vehiculoIds: z.array(z.string()) })
        .safeParse(req.body);
      if (!cuerpo.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Cuerpo no válido");
      const destino = actual.estacionId;
      const capacidad = leerEstacion(db, destino)?.capacidad ?? 0;
      const presentes = presentesEnActivas(db).filter((v) => v.estacionId === destino).length;
      validarCompletarReponer(
        actual,
        usuario,
        cuerpo.data,
        vehiculosPorId(db, cuerpo.data.vehiculoIds),
        docksLibres(capacidad, presentes),
      );
      moverVehiculos(db, cuerpo.data.vehiculoIds, destino);
      return completarTarea(db, id.data, req.now.toISOString());
    })();
    res.json(tarea);
  });

  return router;
}
