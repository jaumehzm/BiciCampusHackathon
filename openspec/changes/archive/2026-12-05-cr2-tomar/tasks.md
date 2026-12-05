## 1. Parámetros y errores
- [x] 1.1 Añadir `tareasAsignadasMax` a `apps/api/src/domain/negocio.ts` con etiqueta `[CR2-W7]`.
- [x] 1.2 Añadir `CUPO_OPERARIO: 409` al catálogo de `apps/api/src/errors.ts`.

## 2. Dominio
- [x] 2.1 Función pura `puedeTomar(estado, asignadasDelOperario)` en `apps/api/src/domain/rebalanceo.ts`: `TRANSICION_INVALIDA` si no es PENDIENTE y después `CUPO_OPERARIO` si `asignadasDelOperario >= negocio.tareasAsignadasMax`. Etiqueta `[CR2-W7]`.
- [x] 2.2 Test unitario de `puedeTomar` en el límite (cupo-1 y cupo) y con estados no PENDIENTE con cupo lleno (lógica pura que la aceptación no cruza).

## 3. Datos
- [x] 3.1 En `apps/api/src/db/tareas-repo.ts`: `tareaPorId(db, id)` y `contarAsignadas(db, usuario)` (solo estado ASIGNADA).
- [x] 3.2 `asignarTarea(db, id, usuario)`: `UPDATE ... SET estado='ASIGNADA', asignada_a=? WHERE id=? AND estado='PENDIENTE'` que devuelve la tarea actualizada.

## 4. API
- [x] 4.1 `POST /api/tareas/:id/tomar` en `apps/api/src/routes/rebalanceo.ts`: rol, `:id` con zod, 404, `puedeTomar` y asignación, todo en `db.transaction`. Responde 200 con la tarea.
- [x] 4.2 Comprobar que sin X-Usuario válido responde 422 `PARAMETRO_INVALIDO` (middleware existente).
