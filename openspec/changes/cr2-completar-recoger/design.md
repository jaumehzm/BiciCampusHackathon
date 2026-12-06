# Diseño del change cr2-completar-recoger

## Endpoints
- POST /api/tareas/:id/completar (ya existe, ramas REPONER y RETIRAR). Este change añade la rama `RECOGER`, elegida por `tipo`. `:id` entero positivo con zod.
- Cuerpo RECOGER (zod, `.strict()`): `{ estacionId: string no vacío }`, validado tras cargar la tarea. Cuerpo ausente, sin `estacionId` o con claves de otra rama: 422 `PARAMETRO_INVALIDO`.
- 200 con la tarea (`COLUMNAS_TAREA` más `hechaEn`), `estado: "HECHA"`. Errores `{ code, message }`: 409 `ROL_NO_AUTORIZADO`, `TRANSICION_INVALIDA`, `VEHICULO_NO_DISPONIBLE`, `ESTACION_NO_OPERATIVA`, `ESTACION_LLENA`; 422; 404 `NO_ENCONTRADO`. Sin codes nuevos.
- La tarea RECOGER tiene `estacion_id = NULL` y `vehiculo_id`: la rama debe ir antes de la guarda `!actual.estacionId` de `routes/rebalanceo.ts`. En `db.transaction`: `recogerVehiculo(db, vehiculoId, estacionId)` (DISPONIBLE, `zona_id = NULL`, batería intacta) y `completarTarea`. Sin cambio de esquema ni horario.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013, D-097).
2. 409 `ROL_NO_AUTORIZADO` si el rol no es OPERARIO, antes de mirar el id (D-113).
3. 422 `PARAMETRO_INVALIDO` si `:id` no es entero positivo; 404 `NO_ENCONTRADO` si no existe la tarea.
4. 409 `TRANSICION_INVALIDA` si no está ASIGNADA; 409 `ROL_NO_AUTORIZADO` si `asignada_a` no es el operario (D-094).
5. 422 del cuerpo; 404 `NO_ENCONTRADO` si la estación no existe (D-058); luego `puedeRecoger`: 409 `VEHICULO_NO_DISPONIBLE` (vehículo no `FUERA_DE_ESTACION`), `ESTACION_NO_OPERATIVA`, `ESTACION_LLENA` (D-094, D-058).

## Parámetros
- Ninguno nuevo de `negocio.ts`. Docks libres con `docksLibres` (D-007) y presentes con `vehiculosPresentes`, como en `POST /api/vehiculos/:id/recoger`.
- Reutilizar `puedeRecoger` de `domain/prestamos.ts`. Ampliar el tipo de retorno de `tareaPorId` con `vehiculoId` (la SQL ya lo devuelve). Un `vehiculo_id` nulo o inexistente da `VEHICULO_NO_DISPONIBLE` (supuesto, sin escenario).

## Decisiones
- D-094 (quién completa, orden de errores, RECOGER sin horario), D-054 y D-058 (recoger: estado, estación, sin horario), D-007, D-013, D-097, D-113.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj `2026-12-01T09:00:00+01:00` (CA4: `2026-12-01T22:30:00+01:00`) y X-Usuario u4. Sin ampliar el arnés; mismo patrón que `cr2-completar-retirar.test.ts`.
- Tarea previa por SQL: `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a)` con `'RECOGER'`, `NULL`, `'P-003'`, `NULL`, `'BAJA'`, `'ASIGNADA'`, `'u4'`; id por `lastInsertRowid`.
- P-003 FUERA_DE_ESTACION: `UPDATE vehiculos SET estado='FUERA_DE_ESTACION', estacion_id=NULL, zona_id='Z-01' WHERE id='P-003'` (como `cr2-cancelar.test.ts`). CA3 y CA8: P-003 queda DISPONIBLE de la semilla en ST-01 (o se recoge con `POST /api/vehiculos/P-003/recoger`). Presentes de ST-01 (14) y ST-06 (16) fijados con `UPDATE vehiculos SET estacion_id`; ST-09 con `UPDATE estaciones SET activa = 0`.
- Se comprueba con `SELECT estado, asignada_a, hecha_en FROM tareas`, `SELECT estado, estacion_id, zona_id FROM vehiculos`.
- Tests existentes afectados: ninguno (los de `cr2-completar-reponer` y `-retirar` siguen en verde).

## Fuera de alcance
- RECARGAR al completar. Vehículo de la tarea inexistente, horario al completar y concurrencia: sin regla ni escenario.
