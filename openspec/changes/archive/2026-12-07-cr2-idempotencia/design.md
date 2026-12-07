# Diseño del change cr2-idempotencia

## Endpoints
- Sin endpoint nuevo: acota `POST /api/rebalanceo/ejecutar` (D-069), sin cuerpo y con cualquier X-Usuario válido, como cr2-generar y cr2-cancelar. La forma de la respuesta 200 no cambia; `creadas` y `tareas` solo incluyen las tareas insertadas en esa ejecución.
- Sin cambio de esquema. Tarea abierta = `estado IN ('PENDIENTE','ASIGNADA')`. Clave de duplicado: (`tipo`, `estacion_id`) en REPONER y RETIRAR; (`tipo`, `vehiculo_id`) en RECOGER y RECARGAR. HECHA y CANCELADA no cuentan.
- Se filtra en la fase de creación, con función pura en `domain/rebalanceo.ts` (por ejemplo `filtrarNuevas(candidatas, abiertas)`): descarta las candidatas cuya clave ya está abierta. Nunca se hace UPDATE de `cantidad` ni `prioridad` de una abierta.
- Orden dentro de la transacción, igual que cr2-cancelar: cancelar PENDIENTE resueltas, leer abiertas restantes y crear solo las candidatas sin clave abierta.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013, D-097).
2. 409 `FUERA_DE_SERVICIO` fuera de horario, antes de leer o escribir tareas (D-069).
3. Cancelación, filtrado de duplicados y creación en una transacción. Sin 404 ni errores nuevos.

## Parámetros
- Ninguno nuevo. Se siguen usando los de negocio.ts de las reglas W2, W3 y W4 (umbralReponerPct, objetivoReponerPct, umbralRetirarPct, objetivoRetirarPct, bateriaMinimaPct).

## Decisiones
- D-092 (HECHA y CANCELADA permiten otra del mismo tipo; la abierta no se actualiza; REPONER y RETIRAR coexisten), D-090, D-091, D-069, D-013, D-097.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj `2026-12-01T09:00:00+01:00` y X-Usuario u4. Sin ampliar el arnés.
- "Dos veces seguidas" son dos peticiones sucesivas al mismo `app` y el mismo reloj. Se comprueba con `SELECT COUNT(*) FROM tareas WHERE tipo = ? AND estacion_id = ? AND estado IN ('PENDIENTE','ASIGNADA')` (o por `vehiculo_id`).
- Tareas previas por SQL, como en cr2-cancelar: `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en[, asignada_a, hecha_en])`; ASIGNADA con `asignada_a = 'u4'`, HECHA con `hecha_en`. Estaciones fijadas con DELETE/UPDATE de `vehiculos`; US-104 CA2 usa la semilla.
- La tarea previa se lee por id, y la nueva por el id mayor del tipo y la estación (`ORDER BY id DESC`).
- Tests existentes afectados: ninguno. cr2-generar CA8 corre fuera de horario y los de cr2-cancelar miran la tarea previa por id; ninguno espera un duplicado.

## Fuera de alcance
- Concurrencia entre dos ejecuciones simultáneas del proceso, y deduplicar tareas ya duplicadas antes de este change: sin regla ni escenario.
- Actualizar `cantidad` o `prioridad` de una abierta: prohibido por D-092.
- Tomar, completar, panel y pantallas.
