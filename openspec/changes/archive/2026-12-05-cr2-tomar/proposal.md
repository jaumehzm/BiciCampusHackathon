# Propuesta cr2-tomar

## Por qué
El CR2 pide que el operario organice su ronda tomando tareas de la cola, con un máximo de tareas asignadas a la vez. La cola ya existe (cr2-prioridad) pero no hay forma de pasar una tarea de PENDIENTE a ASIGNADA.

## Qué cambia
- Endpoint nuevo `POST /api/tareas/:id/tomar`: el OPERARIO pasa una tarea PENDIENTE a ASIGNADA (`asignadaA` = su id) y responde 200 con la tarea.
- Cupo: máximo `tareasAsignadasMax` tareas ASIGNADA por operario; si ya las tiene, 409 `CUPO_OPERARIO`. Una tarea HECHA libera cupo (D-093).
- Solo el OPERARIO puede tomar: USUARIO y GESTOR reciben 409 `ROL_NO_AUTORIZADO`.
- Una tarea que no está PENDIENTE (ASIGNADA, HECHA o CANCELADA) da 409 `TRANSICION_INVALIDA` (D-093).
- Parámetro nuevo `tareasAsignadasMax` en `negocio.ts` y code nuevo `CUPO_OPERARIO` (409) en `errors.ts`.
- Cuatro requisitos `[CR2-W7]` en `ADDED`: las historias son NUEVA y no existe ningún `[CR2-W7]` que modificar.

## Historias y reglas
- US-110 (CR2-W7, D-093): 2 requisitos y 4 escenarios (tomar, límite, cupo agotado, cupo recuperado con HECHA).
- US-111 (CR2-W7, D-093): 2 requisitos y 5 escenarios (roles y estados no tomables).

## Impacto
- Capacidad `estaciones`: añade requisitos sin tocar los existentes. Sin cambio de esquema.
- Código: `domain/rebalanceo.ts`, `db/tareas-repo.ts`, `routes/rebalanceo.ts`, `domain/negocio.ts` y `errors.ts`.
- cr2-completar-* (depende de este change) parte de tareas ASIGNADA creadas por este endpoint.

## Puntos abiertos
- El orden entre `TRANSICION_INVALIDA` y `CUPO_OPERARIO` cuando ocurren a la vez no tiene escenario ni decisión; el diseño pone primero la transición (supuesto).
- `:id` no numérico (422) o inexistente (404) no tiene escenario; sigue D-013.
