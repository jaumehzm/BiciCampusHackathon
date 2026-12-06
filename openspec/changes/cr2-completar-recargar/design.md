# Diseño del change cr2-completar-recargar

## Endpoints
- POST /api/tareas/:id/completar (ya existe: REPONER, RETIRAR y RECOGER). Este change añade la rama `RECARGAR`, elegida por `tipo`. `:id` entero positivo con zod.
- Cuerpo RECARGAR: ninguno; se ignora el que llegue (no hay escenario de cuerpo inválido). 200 con la tarea (`COLUMNAS_TAREA` más `hechaEn`), `estado: "HECHA"`. Errores `{ code, message }`: 409 `ROL_NO_AUTORIZADO`, `TRANSICION_INVALIDA`; 422; 404 `NO_ENCONTRADO`. Sin codes nuevos.
- La tarea RECARGAR tiene `estacion_id` y `vehiculo_id`: la rama va antes de la guarda `TRANSICION_INVALIDA` de "los demás tipos" de `routes/rebalanceo.ts`. En `db.transaction`: `recargarBateria(db, vehiculoId)` (`incidencias-repo.ts`, pone `bateriaCompletaPct`; estado y estación intactos) y `completarTarea`. Sin cambio de esquema ni horario.
- US-116 CA2 a CA8 (rol, titular, estado) ya los cubre el código común antes de ramificar por `tipo`; este change los fija como spec, sin cambio de comportamiento. US-117 no cambia `GET /api/vehiculos`.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013, D-097).
2. 409 `ROL_NO_AUTORIZADO` si el rol no es OPERARIO, antes de mirar el id y el cuerpo (D-094, D-113).
3. 422 `PARAMETRO_INVALIDO` si `:id` no es entero positivo; 404 `NO_ENCONTRADO` si no existe la tarea.
4. 409 `TRANSICION_INVALIDA` si no está ASIGNADA; 409 `ROL_NO_AUTORIZADO` si `asignada_a` no es el operario (D-094). Sin escenario que cruce ambos.
5. Rama por `tipo`: errores del cuerpo y del vehículo propios de REPONER, RETIRAR y RECOGER. RECARGAR no tiene.

## Parámetros
- `bateriaCompletaPct` (ya existe, `[E4-R11]`): batería tras recargar. Se añade la etiqueta `[CR2-W8]` a su comentario. `bateriaMinimaPct` en US-117 (`reservable` y `bateriaBaja`, D-005). Ninguno nuevo.
- Supuesto sin escenario: `vehiculo_id` nulo o inexistente da 409 `VEHICULO_NO_DISPONIBLE` (como RECOGER). No se comprueba que el patinete siga con batería baja.

## Decisiones
- D-094 (quién completa, `TRANSICION_INVALIDA`, orden de errores), D-064 (RECARGAR solo para patinetes DISPONIBLE en estación), D-005 (umbral único), D-013, D-097, D-113, D-001.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj `2026-12-01T09:00:00+01:00` y X-Usuario u4 (u1 y u5 en CA2, CA3, CA8). Sin ampliar el arnés; mismo patrón que `cr2-completar-recoger.test.ts`.
- Tarea previa por SQL: `DELETE FROM tareas` e `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a)`; id por `lastInsertRowid`. RECARGAR: `'RECARGAR'`, `'ST-07'`, `'P-018'`, `NULL`, `'BAJA'`, `'ASIGNADA'`, `'u4'`. REPONER (CA2 a CA8): `'REPONER'`, `'ST-07'`, `NULL`, `4`, estado según el escenario.
- CA4: `UPDATE usuarios SET rol = 'OPERARIO' WHERE id = 'u2'` y tarea ASIGNADA a `'u2'`; el actor es u4 (la semilla solo trae un OPERARIO).
- CA3 de US-117: se crea la RECARGAR ASIGNADA a u4 y se completa con el endpoint; después GET /api/vehiculos. CA1 y CA2 de US-117 usan la semilla.
- Se comprueba con `SELECT estado, asignada_a FROM tareas` y `SELECT estado, bateria, estacion_id FROM vehiculos`.
- Tests existentes afectados: ninguno (los de `cr2-completar-*` y `e1-*` siguen en verde).

## Fuera de alcance
- Horario al completar, vehículo de la tarea inexistente o ya recargado, cuerpo inválido en RECARGAR y concurrencia: sin regla ni escenario. Panel de tareas (cr2-panel) y pantallas web.
