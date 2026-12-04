# Propuesta cr2-generar

## Por qué
El CR2 pide un proceso de rebalanceo que genere tareas para el OPERARIO. Es la base de todo el CR: sin tareas no hay cola, ni tomar, ni completar, ni panel.

## Qué cambia
- Nuevo endpoint `POST /api/rebalanceo/ejecutar` (ruta y status 200 fijados aquí, D-069), solo entre las 07:00 y las 22:00, con los límites incluidos. Fuera de horario, 409 `FUERA_DE_SERVICIO` y no escribe nada.
- Nueva tabla `tareas` con tipo, estación, vehículo, cantidad, prioridad, estado y fechas.
- REPONER cuando los reservables bajan del 25 % de la capacidad y RETIRAR cuando los docks libres bajan del 10 %, con comparación exacta, `cantidad` con techo y prioridad ALTA o MEDIA (D-090).
- RECARGAR de los patinetes con batería baja, solo lo necesario para que la semilla dé 3 tareas (US-100).
- Cuatro parámetros nuevos en `negocio.ts` (umbrales y objetivos de REPONER y RETIRAR).

## Historias y reglas
- US-100 (CR2-W1), US-101 (CR2-W2) y US-102 (CR2-W2 y CR2-W3): 3 requisitos y 24 escenarios. Todo es NUEVA, por eso va en `ADDED`.

## Impacto
- Capacidad `estaciones`: solo añade requisitos; no toca los de E1 ni CR1. Reutiliza `docksLibres` (E1-R2), `reservable` y `bateriaBaja` (E1-R6) sin cambiarlos.
- Los changes siguientes del CR2 (generar-vehiculos, idempotencia, prioridad, cancelar, tomar, completar y panel) usan la tabla `tareas` y la ruta de este change.
- Sin tests existentes afectados.

## Puntos abiertos
- Roles del proceso: sin restricción (supuesto, sin escenario).
- US-100 exige 3 RECARGAR, que son de W4 (cr2-generar-vehiculos): aquí se implementa el mínimo.
