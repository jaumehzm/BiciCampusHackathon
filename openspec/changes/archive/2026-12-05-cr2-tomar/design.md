# Diseño del change cr2-tomar

## Endpoints
- POST /api/tareas/:id/tomar (nuevo, sin cuerpo; en `routes/rebalanceo.ts`). `:id` entero positivo, validado con zod (`z.coerce.number().int().positive()`).
- 200 `{ id, tipo, estacionId, vehiculoId, cantidad, prioridad, estado: "ASIGNADA", asignadaA, creadaEn }` (mismos campos que `GET /api/tareas`).
- Errores `{ code, message }`: 409 `ROL_NO_AUTORIZADO`, 409 `TRANSICION_INVALIDA`, 409 `CUPO_OPERARIO` (nuevo en `errors.ts`, 409 por D-001), 422 `PARAMETRO_INVALIDO`, 404 `NO_ENCONTRADO`.
- Tomar es `UPDATE tareas SET estado='ASIGNADA', asignada_a=? WHERE id=? AND estado='PENDIENTE'`, en transacción con el recuento del cupo. Sin cambio de esquema (`asignada_a` ya existe). Sin comprobar horario.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013, D-097).
2. 409 `ROL_NO_AUTORIZADO` si el rol no es OPERARIO (`exigirOperario(rolDeUsuario(db, req.usuario))`), antes de mirar el id (D-048, D-055).
3. 422 `PARAMETRO_INVALIDO` si `:id` no es un entero positivo; después 404 `NO_ENCONTRADO` si la tarea no existe (D-013).
4. 409 `TRANSICION_INVALIDA` si no está PENDIENTE.
5. 409 `CUPO_OPERARIO` si el operario ya tiene `tareasAsignadasMax` ASIGNADA. Los pasos 4 y 5 no tienen escenario cruzado (ASIGNADA no PENDIENTE con cupo lleno); el orden es supuesto del arquitecto: el cupo solo importa si la tarea se podía tomar.

## Parámetros
- Nuevo en `negocio.ts`: `tareasAsignadasMax` con etiqueta `[CR2-W7]` (el valor lo fija el programador desde la épica, no se cita aquí).
- Función pura `puedeTomar(tarea, asignadasDelOperario)` en `domain/rebalanceo.ts`, con la constante inyectada o importada de `negocio`.

## Decisiones
- D-093 (cupo solo con ASIGNADA actuales; tomar una no PENDIENTE da `TRANSICION_INVALIDA`), D-013, D-001, D-048, D-055, D-097.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj `2026-12-01T09:00:00+01:00` y X-Usuario u4 (OPERARIO), u1 (USUARIO), u5 (GESTOR). Sin ampliar el arnés.
- Tareas previas por SQL, como en `cr2-prioridad.test.ts`: `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en[, asignada_a, hecha_en])`; las ASIGNADA con `asignada_a = 'u4'`, la HECHA con `hecha_en`. No se ejecuta el proceso (se evita la semilla de RECARGAR en la cola: se cuenta por `asignada_a`).
- El id de la tarea sale de `lastInsertRowid` del INSERT. Se comprueba con `SELECT estado, asignada_a FROM tareas WHERE id = ?` y `SELECT COUNT(*) FROM tareas WHERE estado='ASIGNADA' AND asignada_a='u4'`.
- Tests existentes afectados: ninguno.

## Fuera de alcance
- Completar (cr2-completar-*), idempotencia, panel y pantallas. Soltar o reasignar una tarea, tomar una tarea ASIGNADA a otro operario (da `TRANSICION_INVALIDA`), horario de servicio al tomar y concurrencia entre operarios: sin regla ni escenario.
