# Diseño del change cr2-generar-vehiculos

## Endpoints
- Sin endpoint nuevo: amplía `POST /api/rebalanceo/ejecutar` (cr2-generar, D-069). Misma entrada (sin cuerpo) y misma respuesta 200 `{ creadas, tareas }`; ahora un elemento de `tareas` puede ser `tipo: "RECOGER"` con `estacionId: null`, `vehiculoId` y `cantidad: null`.
- RECOGER: una por cada vehículo (BICI o PATINETE) con `estado = 'FUERA_DE_ESTACION'`, `estacion_id` null, `zona_id` de su zona (no se guarda en la tarea), prioridad BAJA. AVERIADO sin estación no cuenta (D-061, D-054).
- RECARGAR: ya la crea cr2-generar (patinete DISPONIBLE en estación activa con `bateriaBaja`, prioridad BAJA, `estacionId` del patinete). Aquí solo se fijan sus bordes (CA1 a CA4); un FUERA_DE_ESTACION no es RECARGAR (D-064).
- Orden de creación: REPONER y RETIRAR por estación, luego RECARGAR por id de vehículo, luego RECOGER por id de vehículo. Los tests filtran por tipo y vehículo y no dependen del orden.
- Esquema: la tabla `tareas` ya admite `estacion_id` NULL; no cambia.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013).
2. 409 `FUERA_DE_SERVICIO` fuera de horario, antes de leer o escribir tareas (cr2-generar).
3. Evaluación y creación en una transacción. Sin 404 ni errores nuevos.

## Parámetros
- Solo `bateriaMinimaPct` de negocio.ts (ya existe, con su etiqueta). No se añade ninguno. RECOGER no tiene parámetros.

## Decisiones
- D-091, D-054, D-061, D-064, D-005, D-010, D-069 y D-013.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj `2026-12-01T09:00:00+01:00` y X-Usuario u4, como `cr2-generar.test.ts`. Sin ampliar el arnés.
- Preparar por SQL sobre la semilla (P-003 está en ST-01 y P-004 también): FUERA_DE_ESTACION con `UPDATE vehiculos SET estado='FUERA_DE_ESTACION', estacion_id=NULL, zona_id='Z-01' WHERE id='P-003'` (P-004 con `zona_id='Z-03'`); AVERIADO sin estación con `estado='AVERIADO'`, `estacion_id=NULL`, `zona_id='Z-01'`; batería con `UPDATE ... SET bateria`. La incidencia GRAVE de CA4 es opcional: basta `UPDATE` del estado.
- Comprobar con `SELECT ... FROM tareas WHERE tipo = ? AND vehiculo_id = ?`. En la semilla salen siempre 3 RECARGAR (P-018, P-019, P-020): los tests filtran por vehículo y tipo.
- Sacar P-003 y P-004 de ST-01 (14 presentes en la semilla) no cruza ningún umbral de REPONER ni RETIRAR.
- Tests existentes afectados: ninguno; CA1 a CA4 ya pasan con el código de cr2-generar y solo fijan los bordes.

## Fuera de alcance
- Idempotencia (dos ejecuciones duplican hasta cr2-idempotencia), cancelación W10, orden y GET /api/tareas, tomar, completar, panel y pantallas.
- El texto de [CR2-W1] sigue sin nombrar RECOGER; el comportamiento lo fija [CR2-W4].
