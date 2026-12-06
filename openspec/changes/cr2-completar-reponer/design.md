# Diseño del change cr2-completar-reponer

## Endpoints
- POST /api/tareas/:id/completar (nuevo, en `routes/rebalanceo.ts`). `:id` entero positivo con zod (`z.coerce.number().int().positive()`). Este change solo implementa la rama `REPONER`; las de RETIRAR, RECOGER y RECARGAR llegan en los cr2-completar-* siguientes.
- Cuerpo REPONER (zod): `{ origenId: string no vacío, vehiculoIds: string[] }`. Se valida tras cargar la tarea, porque el cuerpo depende del tipo. Cuerpo ausente o mal formado: 422 `PARAMETRO_INVALIDO`.
- 200 con la tarea (`COLUMNAS_TAREA` más `hechaEn`), `estado: "HECHA"`. Errores `{ code, message }`: 409 `ROL_NO_AUTORIZADO`, `TRANSICION_INVALIDA`, `VEHICULOS_INSUFICIENTES` (nuevo en `errors.ts`, 409), `VEHICULO_NO_DISPONIBLE`, `ESTACION_LLENA`; 422; 404 `NO_ENCONTRADO`.
- Todo en `db.transaction`: `UPDATE vehiculos SET estacion_id = <estación de la tarea>, zona_id = NULL` para cada id y `UPDATE tareas SET estado='HECHA', hecha_en=? WHERE id=? AND estado='ASIGNADA'` (`hecha_en` = `req.now` ISO). Sin cambio de esquema. El estado de los vehículos no cambia (siguen DISPONIBLE). Sin comprobar horario.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013, D-097).
2. 409 `ROL_NO_AUTORIZADO` si el rol no es OPERARIO (`exigirOperario`), antes de mirar el id (D-113).
3. 422 `PARAMETRO_INVALIDO` si `:id` no es entero positivo; 404 `NO_ENCONTRADO` si la tarea no existe.
4. 409 `TRANSICION_INVALIDA` si no está ASIGNADA; después 409 `ROL_NO_AUTORIZADO` si `asignada_a` no es el operario (D-094). Sin escenario; el orden entre ambos y respecto al cuerpo es supuesto del arquitecto.
5. 422 `PARAMETRO_INVALIDO` del cuerpo; 409 `VEHICULOS_INSUFICIENTES` (lista vacía); 409 `VEHICULO_NO_DISPONIBLE` (alguno no está DISPONIBLE o no está en `origenId`; un id o un origen inexistentes caen aquí, no en 404); 409 `ESTACION_LLENA` (`docksLibres` de la estación de la tarea menor que el número de vehículos) (D-094).

## Parámetros
- Ninguno nuevo de `negocio.ts`. Los docks libres usan `docksLibres` de `domain/estaciones.ts` (D-007) y los presentes, `presentesEnActivas`.
- Función pura `validarCompletarReponer(tarea, usuario, cuerpo, vehiculos, docksLibres)` en `domain/rebalanceo.ts` con las comprobaciones 4 y 5.

## Decisiones
- D-094 (quién completa, orden de errores, origen), D-095 (basta 1 vehículo), D-090 (la `cantidad` no limita), D-007, D-013, D-097, D-113.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj `2026-12-01T09:00:00+01:00` y X-Usuario u4. Sin ampliar el arnés.
- Tarea previa por SQL, como en `cr2-tomar.test.ts`: `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a)` con `'REPONER'`, `'ST-07'`, estado `'ASIGNADA'` y `asignada_a = 'u4'`; el id sale de `lastInsertRowid`.
- Estaciones fijadas por SQL (`UPDATE vehiculos SET estacion_id = ...` / `DELETE`) hasta los presentes que pide cada escenario; ST-01 con B-001 a B-010 en CA1. B-060 AVERIADO y B-056 en ST-08 vienen de la semilla; "RESERVADO por u1" con `UPDATE vehiculos SET estado = 'RESERVADO'`.
- Se comprueba con `SELECT estado, asignada_a, hecha_en FROM tareas` y `SELECT estado, estacion_id FROM vehiculos` y `COUNT(*) ... WHERE estacion_id = ?` (presentes).
- Tests existentes afectados: ninguno (el endpoint es nuevo y no cambia el proceso de rebalanceo).

## Fuera de alcance
- RETIRAR, RECOGER y RECARGAR al completar (cr2-completar-retirar, -recoger y -recargar). Soltar tareas, ids de vehículo repetidos, `origenId` igual a la estación de la tarea, horario al completar y concurrencia: sin regla ni escenario.
