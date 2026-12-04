# Diseño del change cr2-cancelar

## Endpoints
- Sin endpoint nuevo: amplía `POST /api/rebalanceo/ejecutar` (D-069), sin cuerpo y con cualquier X-Usuario válido, como cr2-generar. La respuesta 200 pasa a `{ creadas, tareas, canceladas, tareasCanceladas }`: `canceladas` es un entero y `tareasCanceladas` una lista `[{ id, tipo }]` por id. `creadas` y `tareas` no cambian.
- Cancelar es `UPDATE tareas SET estado = 'CANCELADA'` solo sobre filas `PENDIENTE`; no hay columna nueva ni cambio de esquema (no se toca `hecha_en` ni `asignada_a`).
- Condición de cancelación, con `now` inyectado en funciones puras de `domain/rebalanceo.ts`:
  - REPONER (estación activa): `reservables*100 >= umbralReponerPct*capacidad`, con `reservable` de D-010.
  - RETIRAR (estación activa): `docksLibres*100 >= umbralRetirarPct*capacidad`, con `docksLibres` de D-007.
  - RECARGAR: el patinete de `vehiculo_id` tiene `bateria >= bateriaMinimaPct` o está `AVERIADO` (D-096). RECOGER: el vehículo de `vehiculo_id` ya no está `FUERA_DE_ESTACION`.
- Orden: primero se cancelan las PENDIENTE existentes y después se crean las nuevas, en la misma transacción. Así una tarea recién creada nunca se cancela en la misma ejecución.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013).
2. 409 `FUERA_DE_SERVICIO` fuera de horario, antes de leer o escribir tareas: no se cancela nada (cr2-generar, D-069, [CR2-W1] CA8).
3. Cancelación y creación en una transacción. Sin 404 ni errores nuevos.

## Parámetros
- Solo los ya existentes en negocio.ts: umbralReponerPct, umbralRetirarPct, bateriaMinimaPct. No se añade ninguno.

## Decisiones
- D-069, D-096, D-054, D-064, D-005, D-007, D-010, D-013.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj `2026-12-01T09:00:00+01:00` y X-Usuario u4, como `cr2-generar.test.ts`. Sin ampliar el arnés.
- Tarea previa por SQL, como en cr2-generar: `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en[, asignada_a])`; la ASIGNADA lleva `asignada_a = 'u4'`. Comprobar el estado por id con `SELECT estado FROM tareas WHERE id = ?`.
- Estaciones: `DELETE`/`UPDATE` en `vehiculos` para fijar reservables y presentes (ST-07 y ST-02 con el número de vehículos de cada escenario). P-003 FUERA_DE_ESTACION o AVERIADO con `UPDATE vehiculos SET estado=..., estacion_id=NULL, zona_id='Z-01'`. US-109 CA5: `UPDATE vehiculos SET estado='AVERIADO', bateria=10 WHERE id='P-018'`. US-109 CA3 usa el endpoint real `POST /api/vehiculos/P-003/recoger {estacionId: ST-01}` con u4 antes de ejecutar el proceso.
- Antes de idempotencia (cr2-idempotencia) el proceso puede crear una tarea nueva igual que la existente: los tests miran la tarea previa por id, nunca por tipo y estación.
- Tests existentes afectados: ninguno (el único con tarea previa, US-100 CA8, corre fuera de horario).

## Fuera de alcance
- Idempotencia, prioridad y cola, tomar, completar, panel y pantallas.
- Cancelar tareas de una estación inactiva o de un vehículo inexistente, y RECARGAR cuyo patinete pasa a RESERVADO o EN_USO con batería baja: no hay regla ni escenario (solo AVERIADO cancela, D-096).
