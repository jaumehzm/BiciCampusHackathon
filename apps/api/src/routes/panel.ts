import { Router } from "express";
import type { Db } from "../db/conexion.js";
import { rolDeUsuario } from "../db/incidencias-repo.js";
import * as repo from "../db/panel-repo.js";
import { diaNatural } from "../domain/incidencias.js";
import { calcularTop3, disponibilidadPct, exigirGestor, tiempoMedioResolucionMin } from "../domain/panel.js";
import { ErrorNegocio } from "../errors.js";

export function panel(db: Db) {
  const router = Router();

  router.get("/panel", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Usuario no válido");
    exigirGestor(rolDeUsuario(db, req.usuario));
    const hoy = diaNatural(req.now);
    const v = repo.contarVehiculos(db);
    const operativos = v.total - v.averiados;
    const prestamos = repo.prestamosPanel(db);
    const nombres = repo.nombresEstaciones(db);
    res.json({
      disponibilidad: disponibilidadPct(v.disponibles, operativos),
      vehiculosDisponibles: v.disponibles,
      vehiculosOperativos: operativos,
      viajesHoy: prestamos.filter((p) => diaNatural(new Date(p.inicio)) === hoy).length,
      ingresosHoy: prestamos
        .filter((p) => p.estado === "FINALIZADO" && p.fin && diaNatural(new Date(p.fin)) === hoy)
        .reduce((s, p) => s + p.importeCent + p.recargoCent, 0),
      incidenciasAbiertas: repo.incidenciasAbiertas(db),
      tareasAbiertas: repo.contarTareasAbiertas(db),
      tiempoMedioResolucionMin: tiempoMedioResolucionMin(repo.tareasHechas(db), req.now),
      top3: calcularTop3(prestamos, req.now).map((t) => ({
        estacionId: t.estacionId,
        nombre: nombres.get(t.estacionId) ?? "",
        salidas: t.salidas,
      })),
    });
  });

  return router;
}
