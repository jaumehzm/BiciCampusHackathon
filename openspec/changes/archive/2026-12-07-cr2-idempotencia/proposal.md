# Propuesta cr2-idempotencia

## Por qué
Hoy cada ejecución de `POST /api/rebalanceo/ejecutar` inserta de nuevo las tareas que se cumplen, así que ejecutar el proceso varias veces llena la cola de duplicados (cr2-generar lo dejó fuera de alcance a propósito). Esta es la última pieza de generación de tareas del CR2.

## Qué cambia
- El proceso no crea una tarea si ya hay una abierta (PENDIENTE o ASIGNADA) del mismo tipo para la misma estación (REPONER y RETIRAR) o el mismo vehículo (RECOGER y RECARGAR).
- Una tarea HECHA o CANCELADA no bloquea: se crea otra con la cantidad y prioridad actuales.
- Una tarea abierta no se actualiza aunque cambien la cantidad o la prioridad que saldrían hoy.
- REPONER y RETIRAR abiertas pueden coexistir en una estación.
- Sin endpoint ni esquema nuevos, y sin parámetros nuevos en negocio.ts.

## Historias y reglas
- US-104 (6 escenarios) y US-105 (3 escenarios), regla CR2-W5, decisión D-092.
- Depende de cr2-generar, cr2-generar-vehiculos y cr2-cancelar, ya archivados.

## Impacto en otras capacidades
- Capacidad estaciones: requisitos ADDED [CR2-W5] que acotan la creación de [CR2-W2], [CR2-W3] y [CR2-W4] sin reescribirlos, para no duplicar sus escenarios.
- Tests existentes: ninguno cambia (cr2-generar, cr2-generar-vehiculos, cr2-cancelar y cr2-prioridad no esperan duplicados).
- Los cambios posteriores (completar, panel) parten de que una tarea abierta es única por clave.
