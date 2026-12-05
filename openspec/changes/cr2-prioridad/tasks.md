## 1. Dominio
- [x] 1.1 Función pura `ordenarCola(tareas)` en `apps/api/src/domain/rebalanceo.ts`: prioridad ALTA, MEDIA, BAJA; `creadaEn` por instante (`Date.parse`); desempate por `id` ascendente. Etiqueta `[CR2-W6]`.
- [x] 1.2 Test unitario de `ordenarCola` con `creadaEn` en `+01:00` y en `Z` para el mismo instante (lógica pura que la aceptación no ejercita).

## 2. Datos
- [x] 2.1 `tareasAbiertas(db)` (solo PENDIENTE y ASIGNADA; nunca HECHA ni CANCELADA, [CR2-W6]) en `apps/api/src/db/tareas-repo.ts`: `SELECT id, tipo, estacion_id AS estacionId, vehiculo_id AS vehiculoId, cantidad, prioridad, estado, asignada_a AS asignadaA, creada_en AS creadaEn FROM tareas WHERE estado IN ('PENDIENTE','ASIGNADA')`.

## 3. API
- [x] 3.1 `GET /api/tareas` en `apps/api/src/routes/rebalanceo.ts`: `exigirOperario(rolDeUsuario(db, req.usuario))` y respuesta `{ total, tareas }` ordenada con `ordenarCola`.
- [x] 3.2 Comprobar que el router queda montado bajo `/api` y que sin X-Usuario válido responde 422 `PARAMETRO_INVALIDO` (middleware existente).
