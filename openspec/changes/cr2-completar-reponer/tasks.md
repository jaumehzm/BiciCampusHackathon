## 1. Errores
- [x] 1.1 Añadir `VEHICULOS_INSUFICIENTES: 409` al catálogo de `apps/api/src/errors.ts`.

## 2. Dominio
- [x] 2.1 Función pura `validarCompletarReponer(tarea, usuario, cuerpo, vehiculos, docksLibresDestino)` en `apps/api/src/domain/rebalanceo.ts`: `TRANSICION_INVALIDA` si no es ASIGNADA, `ROL_NO_AUTORIZADO` si `asignadaA` no es el operario, `VEHICULOS_INSUFICIENTES`, `VEHICULO_NO_DISPONIBLE` y `ESTACION_LLENA`, en ese orden. Etiquetas `[CR2-W8]` y `[CR2-W9]`.
- [x] 2.2 Test unitario del orden de errores y de los límites de docks (n y n+1 vehículos), en lo que la aceptación no cruza (ASIGNADA a otro operario, no ASIGNADA).

## 3. Datos
- [x] 3.1 En `apps/api/src/db/tareas-repo.ts`: `vehiculosPorId` ya existe; añadir `moverVehiculos(db, ids, estacionId)` (`estacion_id` nuevo, `zona_id = NULL`) y `completarTarea(db, id, ahoraISO)` (`UPDATE ... SET estado='HECHA', hecha_en=? WHERE id=? AND estado='ASIGNADA'`, devuelve la tarea con `hechaEn`).
- [x] 3.2 Contar los presentes de una estación para calcular `docksLibres` (reutilizar `presentesEnActivas` o un `COUNT` equivalente).

## 4. API
- [x] 4.1 `POST /api/tareas/:id/completar` en `apps/api/src/routes/rebalanceo.ts`: rol, `:id` con zod, 404, cuerpo REPONER con zod, `validarCompletarReponer`, mover vehículos y completar, todo en `db.transaction`. Responde 200 con la tarea.
- [x] 4.2 Comprobar que sin X-Usuario válido responde 422 `PARAMETRO_INVALIDO` (middleware existente) y que las tareas que no son REPONER no se completan por esta rama (sin regla hasta los changes siguientes).
