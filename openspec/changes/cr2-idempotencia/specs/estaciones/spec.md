## ADDED Requirements

### Requirement: [CR2-W5] El proceso no duplica tareas abiertas
El sistema MUST NOT crear, en el proceso de rebalanceo ([CR2-W1]), una tarea si ya hay una abierta (`PENDIENTE` o `ASIGNADA`) del mismo tipo para la misma estación (`REPONER`, `RETIRAR`) o el mismo vehículo (`RECOGER`, `RECARGAR`) (D-092). La tarea abierta MUST quedar sin cambios y varias ejecuciones seguidas MUST dejar una sola abierta por clave. Cada estación activa MUST generar su propia tarea. Acota la creación de [CR2-W2], [CR2-W3] y [CR2-W4]; `creadas` MUST contar solo las tareas nuevas.

#### Scenario: [US-104] CA1 [CR2-W5] dos ejecuciones seguidas dejan 1 REPONER abierta en ST-07
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar dos veces seguidas con ST-07 con 2 reservables y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 las dos veces y las tareas REPONER ST-07 abiertas=1

#### Scenario: [US-104] CA2 [CR2-W5] dos ejecuciones seguidas con la semilla dejan 3 RECARGAR abiertas
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar dos veces seguidas con el estado semilla y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 las dos veces y las tareas RECARGAR abiertas=3 (P-018, P-019, P-020)

#### Scenario: [US-104] CA3 [CR2-W5] una REPONER ASIGNADA a u4 no se duplica ni se toca
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 2 reservables, una tarea REPONER ST-07 ASIGNADA a u4 y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y las tareas REPONER ST-07 abiertas=1; la tarea REPONER ST-07 sigue ASIGNADA

#### Scenario: [US-104] CA4 [CR2-W5] una REPONER anterior HECHA permite crear una nueva de 5
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 1 reservable, una tarea REPONER ST-07 anterior HECHA (completada con 1 vehículo, cantidad era 6) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 nueva pasa a PENDIENTE; cantidad=5; prioridad=MEDIA

#### Scenario: [US-104] CA5 [CR2-W5] una RECOGER PENDIENTE de P-003 no se duplica
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-003 FUERA_DE_ESTACION en Z-01, una tarea RECOGER P-003 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y las tareas RECOGER P-003 abiertas=1

#### Scenario: [US-104] CA6 [CR2-W5] ST-07 y ST-08 generan una REPONER cada una
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 2 reservables, ST-08 con 3 reservables y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y las tareas REPONER creadas=2 (ST-07 cantidad=4, ST-08 cantidad=5)

### Requirement: [CR2-W5] Una tarea cerrada no bloquea y una abierta conserva sus datos
El sistema MUST permitir crear una tarea nueva del mismo tipo y la misma estación (o vehículo) cuando la anterior está `HECHA` o `CANCELADA`, con la `cantidad` y la `prioridad` que correspondan al estado actual (D-092). Una tarea abierta MUST NOT actualizarse: conserva su `cantidad` y su `prioridad` aunque cambie el estado de la estación. Una `REPONER` y una `RETIRAR` abiertas MAY coexistir en la misma estación, y el sistema MUST crear la que falte si su condición se cumple (D-092, D-090).

#### Scenario: [US-105] CA1 [CR2-W5] una REPONER anterior CANCELADA permite crear una nueva de 4
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 2 reservables, una tarea REPONER ST-07 anterior CANCELADA y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 nueva pasa a PENDIENTE; cantidad=4; prioridad=MEDIA

#### Scenario: [US-105] CA2 [CR2-W5] la REPONER PENDIENTE conserva cantidad 4 aunque ST-07 baje a 0 reservables
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 0 reservables, una tarea REPONER ST-07 PENDIENTE creada con cantidad=4 y prioridad=MEDIA (cuando tenía 2 reservables) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y las tareas REPONER ST-07 abiertas=1; la tarea REPONER ST-07 sigue PENDIENTE con cantidad=4; prioridad=MEDIA

#### Scenario: [US-105] CA3 [CR2-W5] ST-07 con 12 AVERIADO y REPONER pendiente solo añade RETIRAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 12 presentes, todos AVERIADO, una tarea REPONER ST-07 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-07 pasa a PENDIENTE; las tareas REPONER ST-07 abiertas=1; las tareas RETIRAR ST-07 abiertas=1
