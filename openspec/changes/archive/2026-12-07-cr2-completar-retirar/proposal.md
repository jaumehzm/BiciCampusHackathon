# Propuesta cr2-completar-retirar

## Por qué
El operario ya puede completar una REPONER (cr2-completar-reponer) pero no una RETIRAR, así que las estaciones congestionadas no se descongestionan. El CR2 pide completar una `RETIRAR` indicando el destino de los vehículos.

## Qué cambia
- Rama `RETIRAR` en `POST /api/tareas/:id/completar` con cuerpo `{ destinoId, vehiculoIds[] }`: la tarea pasa de ASIGNADA a HECHA y los vehículos DISPONIBLE de la estación de la tarea pasan a `destinoId` (siguen DISPONIBLE).
- Basta 1 vehículo (D-095); lista vacía: 409 `VEHICULOS_INSUFICIENTES`. Vehículo no DISPONIBLE o fuera de la estación de la tarea: 409 `VEHICULO_NO_DISPONIBLE`, lista rechazada entera. Destino sin docks libres para todos: 409 `ESTACION_LLENA`. Orden de D-094.
- Seis requisitos `[CR2-W8]` y `[CR2-W9]` en `ADDED` (la historia es NUEVA). Sin parámetros nuevos en `negocio.ts`, sin codes nuevos y sin cambio de esquema.

## Historias y reglas
- US-114 (CR2-W8, CR2-W9; D-094, D-095): 6 requisitos y 8 escenarios (completar, destino lleno, límite, lista vacía, no disponible, fuera de la estación).

## Impacto
- Capacidad `estaciones`: añade requisitos sin tocar los existentes. Código: `routes/rebalanceo.ts` y `domain/rebalanceo.ts`; reutiliza `tareas-repo.ts` y `errors.ts`.
- Las tareas HECHA salen de la cola y liberan cupo (ya especificado en cr2-tomar). cr2-completar-recoger y -recargar reutilizan el endpoint.

## Puntos abiertos
- Sin escenario: destino inexistente, destino igual a la estación de la tarea, destino inactivo, ids repetidos, horario al completar. Un destino inexistente se trataría como sin docks libres (`ESTACION_LLENA`) si el diseño lo reutiliza de REPONER; es supuesto del arquitecto.
- Los requisitos de REPONER viven aún en el change cr2-completar-reponer (no archivado): por eso aquí todo va en ADDED con nombres propios de RETIRAR.
