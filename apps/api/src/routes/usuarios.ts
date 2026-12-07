import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/conexion.js";
import type { PoliticaBloqueo } from "../app.js";
import { bonosDe, crearBono, excesosDe, finalizadosDe, prestamosFinalizadosDe } from "../db/prestamos-repo.js";
import { diaLocalMadrid, totalPagadoHoy, validarContratoBono } from "../domain/tarifas.js";
import { construirCsv, formatearFechaLocal, ordenarViajes, COLUMNAS_VIAJES } from "../domain/exportacion.js";
import { ErrorNegocio } from "../errors.js";

const paramsSchema = z.object({ id: z.string().min(1), usuario: z.string() });

export function usuarios(db: Db, politicaBloqueo: PoliticaBloqueo) {
  const r = Router();
  r.get("/usuarios/:id/viajes.csv", (req, res) => {
    const p = paramsSchema.safeParse({ id: req.params.id, usuario: req.usuario });
    if (!p.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Falta la cabecera X-Usuario");
    if (p.data.usuario !== p.data.id) throw new ErrorNegocio("NO_ES_TITULAR", "Solo el titular puede exportar sus viajes");
    const filas = ordenarViajes(prestamosFinalizadosDe(db, p.data.id)).map((f) => {
      const fila: string[] = COLUMNAS_VIAJES.map(() => "");
      fila[0] = f.codigo;
      fila[1] = f.vehiculo_id;
      fila[6] = formatearFechaLocal(f.fin);
      return fila;
    });
    res
      .status(200)
      .set("Content-Type", "text/csv; charset=utf-8")
      .set("Content-Disposition", 'attachment; filename="viajes.csv"')
      .send(Buffer.from(construirCsv(filas), "utf8"));
  });
  r.get("/usuarios/:id/cuenta", (req, res) => {
    const p = paramsSchema.safeParse({ id: req.params.id, usuario: req.usuario });
    if (!p.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Falta la cabecera X-Usuario");
    if (p.data.usuario !== p.data.id) throw new ErrorNegocio("NO_ES_TITULAR", "Solo el titular puede ver su cuenta");
    const { bloqueado, hasta } = politicaBloqueo(excesosDe(db, p.data.id), req.now);
    res.status(200).json({
      usuarioId: p.data.id,
      bloqueo: bloqueado && hasta ? { hasta: hasta.toISOString() } : null,
      totalPagadoHoyCent: totalPagadoHoy(finalizadosDe(db, p.data.id), req.now),
    });
  });
  r.post("/usuarios/:id/bonos", (req, res) => {
    if (!req.usuario) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Falta la cabecera X-Usuario");
    if (req.usuario !== req.params.id) throw new ErrorNegocio("NO_ES_TITULAR", "Solo el titular puede contratar su bono");
    const cuerpo = z.object({ tipo: z.unknown(), desde: z.unknown() }).safeParse(req.body);
    if (!cuerpo.success) throw new ErrorNegocio("PARAMETRO_INVALIDO", "Cuerpo no válido");
    const bono = validarContratoBono(cuerpo.data, bonosDe(db, req.usuario), diaLocalMadrid(req.now));
    crearBono(db, req.usuario, bono.tipo, bono.desde, bono.hasta);
    res.status(201).json({ bono });
  });
  return r;
}
