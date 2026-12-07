# Propuesta cr2-completar-reponer

## Por qué
El operario ya toma tareas (cr2-tomar) pero no puede cerrarlas. El CR2 pide completar una `REPONER` indicando de qué estación saca los vehículos, de modo que la estación quede abastecida.

## Qué cambia
- Endpoint nuevo `POST /api/tareas/:id/completar` con la rama `REPONER` y cuerpo `{ origenId, vehiculoIds[] }`: la tarea pasa de ASIGNADA a HECHA y los vehículos DISPONIBLE del origen pasan a la estación de la tarea (siguen DISPONIBLE).
- Basta con 1 vehículo; la `cantidad` no es un mínimo (D-095). Lista vacía: 409 `VEHICULOS_INSUFICIENTES`.
- Vehículo no DISPONIBLE o que no está en el origen: 409 `VEHICULO_NO_DISPONIBLE`, lista rechazada entera. Sin docks libres para todos: 409 `ESTACION_LLENA`. Orden de errores de D-094.
- Code nuevo `VEHICULOS_INSUFICIENTES` (409) en `errors.ts`. Sin parámetros nuevos en `negocio.ts` ni cambio de esquema.
- Siete requisitos `[CR2-W8]` y `[CR2-W9]` en `ADDED`: las historias son NUEVA y no hay requisito previo que modificar.

## Historias y reglas
- US-112 (CR2-W8, CR2-W9; D-090, D-094, D-095): 3 requisitos y 5 escenarios (completar, estación llena, menos vehículos que la cantidad).
- US-113 (CR2-W8, CR2-W9; D-094, D-095): 4 requisitos y 6 escenarios (lista vacía, no disponible, fuera del origen, precedencia de errores).

## Impacto
- Capacidad `estaciones`: añade requisitos sin tocar los existentes. Código: `routes/rebalanceo.ts`, `domain/rebalanceo.ts`, `db/tareas-repo.ts` y `errors.ts`.
- Las tareas HECHA salen de la cola y liberan cupo (ya especificado en cr2-tomar). cr2-completar-retirar, -recoger y -recargar reutilizan el endpoint.

## Puntos abiertos
- D-094 fija el orden de errores de vehículos, pero no el de `TRANSICION_INVALIDA` ni el de `ROL_NO_AUTORIZADO` por tarea ajena frente al cuerpo, y no hay escenario; el diseño los pone antes del cuerpo (supuesto).
- Sin escenario: tarea no ASIGNADA, tarea ajena, `:id` inválido o inexistente, ids repetidos y horario al completar.
