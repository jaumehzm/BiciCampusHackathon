# Diseño del change cr2-generar

## Endpoints
- POST /api/rebalanceo/ejecutar (D-069): sin cuerpo (se ignora). Vale cualquier X-Usuario válido, sin restricción de rol (supuesto, como mantenimiento; sin escenario). 200 `{ creadas: n, tareas: [{ id, tipo, estacionId, vehiculoId, cantidad, prioridad, estado: "PENDIENTE", creadaEn }] }` por id. Fuera de horario: 409 `FUERA_DE_SERVICIO` `{ code, message }` sin escribir nada.
- Tabla nueva `tareas (id INTEGER PK AUTOINCREMENT, tipo, estacion_id NULL, vehiculo_id NULL, cantidad NULL, prioridad, estado, creada_en, asignada_a NULL, hecha_en NULL)`. tipo: REPONER, RETIRAR, RECOGER, RECARGAR. prioridad: ALTA, MEDIA, BAJA. estado: PENDIENTE, ASIGNADA, HECHA, CANCELADA. `creada_en` = ISO de `req.now`. La semilla no inserta tareas.
- REPONER y RETIRAR: `estacion_id` + `cantidad`, sin vehículo. RECARGAR: `vehiculo_id` + `estacion_id` del patinete, sin cantidad.
- Cálculo en `domain/rebalanceo.ts`, funciones puras con `now` inyectado. Por estación activa: presentes = vehículos con `estacion_id` (DISPONIBLE, RESERVADO, AVERIADO; E1-R2), reservables = `reservable` de vehiculos.ts (D-010), docks = `docksLibres` (D-007).
- REPONER si `reservables*100 < umbralReponerPct*capacidad`; cantidad = `ceil(objetivoReponerPct*capacidad/100) - reservables`. RETIRAR si `docksLibres*100 < umbralRetirarPct*capacidad`; cantidad = `ceil(objetivoRetirarPct*capacidad/100) - docksLibres`. Sin decimales: solo enteros. Prioridad ALTA con 0 reservables o 0 docks libres, MEDIA si no, BAJA en RECARGAR; se fija aquí porque los escenarios la comprueban (el requisito W6 y la cola son de cr2-prioridad).
- RECARGAR: patinete DISPONIBLE con `estacion_id` de estación activa y `bateriaBaja` (bateria < bateriaMinimaPct). Solo lo necesario para US-100; los bordes de W4 y RECOGER son de cr2-generar-vehiculos.
- Orden de creación: REPONER y RETIRAR por id de estación (REPONER antes que RETIRAR), luego RECARGAR por id de vehículo. Los tests no dependen del orden entre REPONER y RETIRAR de la misma estación.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj mal formado o X-Usuario ausente o fuera de u1 a u5 (middleware, D-013, D-097).
2. 409 `FUERA_DE_SERVICIO` con `dentroDeHorario(now)` (07:00:00 a 22:00:00 incluidos, D-070), antes de leer o escribir tareas.
3. Evaluación y creación en una transacción. No hay 404.

## Parámetros
- Existentes de negocio.ts: horaApertura, horaCierre, bateriaMinimaPct.
- Faltan y los añade el programador: umbralReponerPct y objetivoReponerPct [CR2-W2]; umbralRetirarPct y objetivoRetirarPct [CR2-W3].

## Decisiones
- D-069, D-070, D-090, D-091 (solo `estacion_id` de RECARGAR), D-005, D-007, D-010, D-013, D-016, D-097.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`). X-Reloj con zona: `2026-12-01T09:00:00+01:00` (las historias lo abrevian; el middleware exige zona, D-016). X-Usuario u4. Hay que añadir la tabla `tareas` al esquema (tarea 1.2): sin ella los tests no pueden insertar la tarea previa de CA8 ni leer lo creado.
- Preparar estados por SQL: `UPDATE estaciones SET capacidad`, `UPDATE`/`DELETE`/`INSERT` en `vehiculos` (quitar vehículos con DELETE para fijar reservables y presentes; los AVERIADO y RESERVADO cuentan como presentes). Tarea previa: `INSERT INTO tareas`.
- Comprobar con la respuesta y con `SELECT ... FROM tareas WHERE tipo = ? AND estacion_id = ?`. En la semilla siempre salen 3 RECARGAR (P-018, P-019, P-020): los tests de REPONER y RETIRAR filtran por tipo y estación.
- Tests existentes afectados: ninguno (todo es NUEVA).

## Fuera de alcance
- RECOGER y bordes de RECARGAR (cr2-generar-vehiculos), prioridad como requisito, orden y GET /api/tareas (cr2-prioridad), idempotencia (cr2-idempotencia: hasta entonces dos ejecuciones duplican), cancelación W10 (cr2-cancelar), tomar y completar, panel y pantallas.
