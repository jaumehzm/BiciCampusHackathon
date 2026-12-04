# Propuesta cr2-cancelar

## Por qué
El CR2 pide que la cola de tareas no se llene de trabajo ya innecesario. Una tarea PENDIENTE que se creó porque una estación estaba mal, o porque un vehículo estaba tirado o con batería baja, debe cancelarse cuando eso ya no es verdad.

## Qué cambia
- `POST /api/rebalanceo/ejecutar` cancela las tareas PENDIENTE cuya condición ya no se cumple y lo cuenta en la respuesta (`canceladas`, `tareasCanceladas`).
- REPONER se cancela cuando los reservables llegan al 25 % exacto o más; RETIRAR, cuando los docks libres llegan al 10 % o más.
- RECARGAR se cancela cuando la batería llega a `bateriaMinimaPct` o el patinete está AVERIADO (D-096); RECOGER, cuando el vehículo ya no está FUERA_DE_ESTACION (recogido o AVERIADO, D-096).
- Una tarea ASIGNADA, HECHA o CANCELADA no se toca. Fuera de horario no se cancela nada (D-069, ya cubierto por [CR2-W1] CA8).
- Dos requisitos nuevos `[CR2-W10]` en `ADDED`, porque todas las historias son NUEVA.

## Historias y reglas
- US-108 (CR2-W10): 1 requisito y 6 escenarios (REPONER y RETIRAR).
- US-109 (CR2-W10, D-096): 1 requisito y 5 escenarios (RECARGAR y RECOGER; CA5 añadido: RECARGAR con patinete AVERIADO).

## Impacto
- Capacidad `estaciones`: añade requisitos sin tocar los existentes. [CR2-W1] ya decía que fuera de horario no se cancela nada.
- Código: `domain/rebalanceo.ts`, `db/tareas-repo.ts` y `routes/rebalanceo.ts`. Sin parámetros nuevos en `negocio.ts` ni cambios de esquema.
- Los changes siguientes (idempotencia, tomar, completar, panel) reutilizan el estado CANCELADA. Sin tests existentes afectados.

## Puntos abiertos
- RECARGAR se cancela por batería suficiente o AVERIADO, no porque el patinete pase a RESERVADO o EN_USO (sin regla ni escenario).
- US-109 CA5 aún no está en docs/trabajo/historias-CR2.md (fuera de este change): hay que añadirlo allí con el mismo título.
- Una tarea de una estación inactiva o de un vehículo inexistente no se cancela (sin regla).
