## 1. API
- [x] 1.1 En `POST /api/tareas/:id/completar` de `apps/api/src/routes/rebalanceo.ts`, tratar `RECARGAR` antes de la guarda `TRANSICION_INVALIDA` de "los demás tipos", tras `puedeCompletar`. Sin validar cuerpo.
- [x] 1.2 En la rama `RECARGAR`: leer el vehículo de `vehiculoId` con `leerVehiculo` (ausente: 409 `VEHICULO_NO_DISPONIBLE`).
- [x] 1.3 Dentro de `db.transaction`: `recargarBateria(db, vehiculoId)` (`db/incidencias-repo.ts`) y `completarTarea`. Responde 200 con la tarea. Sin comprobar horario. Etiquetar con `[CR2-W8]`.
- [x] 1.4 Añadir `[CR2-W8]` al comentario de `bateriaCompletaPct` en `domain/negocio.ts`, sin cambiar el valor.
- [x] 1.5 Comprobar que `GET /api/vehiculos` ya da `reservable=true` y `bateriaBaja=false` tras recargar (US-117), y que `cr2-completar-reponer`, `-retirar` y `-recoger` y los de E1 siguen en verde.
