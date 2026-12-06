# Propuesta cr2-completar-recargar

## Por qué
El operario ya completa REPONER, RETIRAR y RECOGER, pero no RECARGAR: el patinete sigue con batería baja y no reservable aunque la tarea esté asignada. El CR2 pide completar la `RECARGAR` dejando la batería completa, y fijar quién y en qué estado puede completar cualquier tarea.

## Qué cambia
- Rama `RECARGAR` en `POST /api/tareas/:id/completar`, sin cuerpo: la tarea pasa de ASIGNADA a HECHA y el patinete queda con batería `bateriaCompletaPct` (100), DISPONIBLE y en su estación. Sin horario (D-094).
- Se fijan como spec las guardas comunes: rol distinto de OPERARIO o tarea de otro operario, 409 `ROL_NO_AUTORIZADO` (gana a cualquier otro error); tarea PENDIENTE, HECHA o CANCELADA, 409 `TRANSICION_INVALIDA`. El código ya lo hace; no hay cambio de comportamiento.
- Se fija como spec que el listado marca `bateriaBaja` con el umbral compartido `bateriaMinimaPct` y que el patinete recargado vuelve a ser reservable.
- Cuatro requisitos `[CR2-W8]` y dos `[E1-R6]` en `ADDED` (las historias son NUEVA). Sin parámetros nuevos, sin codes nuevos y sin cambio de esquema.

## Historias y reglas
- US-116 (CR2-W8; D-094): 8 escenarios (completar RECARGAR, rol no OPERARIO, otro operario, estados no ASIGNADA, orden rol antes que lista vacía).
- US-117 (E1-R6, SIN_CAMBIO; D-005): 3 escenarios (batería 19, límite 20, recargado a 100).

## Impacto
- Capacidad `estaciones`: añade requisitos sin tocar los existentes (los `[E1-R6]` de E1 siguen igual; aquí solo se añade el caso recargado). Código: `routes/rebalanceo.ts`; reutiliza `recargarBateria` de E4 y `bateriaCompletaPct`.
- Tras este change, `POST /api/tareas/:id/completar` cubre los cuatro tipos. cr2-panel (US-118) cuenta estas tareas como HECHA.

## Puntos abiertos
- Sin escenario: RECARGAR con vehículo inexistente o que ya no tiene batería baja (se recarga igualmente o da `VEHICULO_NO_DISPONIBLE` si falta el vehículo; supuesto del arquitecto).
- US-116 CA2 a CA8 usan tareas REPONER aunque el change trate RECARGAR; se copian tal cual de las historias.
