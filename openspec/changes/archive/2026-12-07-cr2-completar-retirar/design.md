# Diseño del change cr2-completar-retirar

## Endpoints
- POST /api/tareas/:id/completar (ya existe, rama REPONER). Este change añade la rama `RETIRAR`; la rama se elige por `tipo` de la tarea. `:id` entero positivo con zod.
- Cuerpo RETIRAR (zod): `{ destinoId: string no vacío, vehiculoIds: string[] }`, validado tras cargar la tarea porque depende del tipo. Cuerpo ausente o mal formado (incluido uno con `origenId`): 422 `PARAMETRO_INVALIDO`.
- 200 con la tarea (`COLUMNAS_TAREA` más `hechaEn`), `estado: "HECHA"`. Errores `{ code, message }`: 409 `ROL_NO_AUTORIZADO`, `TRANSICION_INVALIDA`, `VEHICULOS_INSUFICIENTES`, `VEHICULO_NO_DISPONIBLE`, `ESTACION_LLENA`; 422; 404 `NO_ENCONTRADO`. Sin codes nuevos.
- Todo en `db.transaction`: `moverVehiculos(db, ids, destinoId)` (`estacion_id` = destino, `zona_id = NULL`) y `completarTarea`. El estado de los vehículos no cambia. Sin cambio de esquema ni horario.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013, D-097).
2. 409 `ROL_NO_AUTORIZADO` si el rol no es OPERARIO, antes de mirar el id (D-113).
3. 422 `PARAMETRO_INVALIDO` si `:id` no es entero positivo; 404 `NO_ENCONTRADO` si no existe la tarea.
4. 409 `TRANSICION_INVALIDA` si no está ASIGNADA; 409 `ROL_NO_AUTORIZADO` si `asignada_a` no es el operario (D-094).
5. 422 del cuerpo; 409 `VEHICULOS_INSUFICIENTES` (lista vacía); 409 `VEHICULO_NO_DISPONIBLE` (alguno no está DISPONIBLE o no está en la estación de la tarea; un id inexistente cae aquí); 409 `ESTACION_LLENA` (`docksLibres` de `destinoId` menor que el número de vehículos) (D-094).

## Parámetros
- Ninguno nuevo de `negocio.ts`. Docks libres con `docksLibres` (D-007) y presentes con `presentesEnActivas`.
- Dominio: generalizar `validarCompletarReponer` a una función común con la estación donde deben estar los vehículos (origen en REPONER, estación de la tarea en RETIRAR) o añadir `validarCompletarRetirar` en `domain/rebalanceo.ts`; el orden de errores es idéntico.

## Decisiones
- D-094 (quién completa, orden de errores, estación de los vehículos), D-095 (basta 1 vehículo), D-090 (la `cantidad` no limita), D-007, D-013, D-097, D-113.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj `2026-12-01T09:00:00+01:00` y X-Usuario u4. Sin ampliar el arnés; mismo patrón que `cr2-completar-reponer.test.ts`.
- Tarea previa por SQL: `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a)` con `'RETIRAR'`, `'ST-02'` (ST-08 en CA6), estado `'ASIGNADA'`, `asignada_a = 'u4'`; id por `lastInsertRowid`.
- Presentes fijados por SQL (`UPDATE vehiculos SET estacion_id = ...`) hasta los que pide cada escenario (ST-02 con 13 y B-011 a B-013 en ST-02; ST-05 con 8; ST-04 con 9 o 10). B-060 AVERIADO viene de la semilla; "RESERVADO por u1" con `UPDATE vehiculos SET estado = 'RESERVADO'`.
- Se comprueba con `SELECT estado, asignada_a, hecha_en FROM tareas`, `SELECT estado, estacion_id FROM vehiculos` y `COUNT(*) ... WHERE estacion_id = ?`.
- Tests existentes afectados: `cr2-completar-reponer.test.ts` solo si se refactoriza el dominio (deben seguir en verde); ninguno cambia de escenario.

## Fuera de alcance
- RECOGER y RECARGAR al completar. Destino inexistente o igual a la estación de la tarea, destino inactivo, ids repetidos, horario al completar y concurrencia: sin regla ni escenario.
