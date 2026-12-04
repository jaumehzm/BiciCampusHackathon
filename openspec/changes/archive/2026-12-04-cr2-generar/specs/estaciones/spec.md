## ADDED Requirements

### Requirement: [CR2-W1] El proceso de rebalanceo solo se ejecuta en horario de servicio
El sistema MUST ofrecer `POST /api/rebalanceo/ejecutar` (D-069), que solo se ejecuta con la hora local de Europe/Madrid entre `horaApertura` y `horaCierre`, ambos incluidos (D-070). Dentro de horario MUST responder 200 y crear tareas `PENDIENTE`: REPONER ([CR2-W2]), RETIRAR ([CR2-W3]) y una RECARGAR por cada patinete `DISPONIBLE` en estación con batería menor que `bateriaMinimaPct`. Fuera de horario MUST responder 409 con code `FUERA_DE_SERVICIO` sin crear, cancelar ni modificar ninguna tarea.

#### Scenario: [US-100] CA1 [CR2-W1] u4 ejecuta el proceso a las 09:00 y se crean 3 tareas RECARGAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas creadas=3 (RECARGAR P-018, P-019, P-020); tareas REPONER creadas=0; tareas RETIRAR creadas=0; tareas RECOGER creadas=0

#### Scenario: [US-100] CA2 [CR2-W1] u4 ejecuta el proceso a las 21:59 y se crean 3 tareas RECARGAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla y X-Reloj 2026-12-01T21:59
- **THEN** responde 200 y tareas creadas=3 (RECARGAR P-018, P-019, P-020)

#### Scenario: [US-100] CA3 [CR2-W1] u4 no ejecuta el proceso a las 06:59
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla y X-Reloj 2026-12-01T06:59
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y tareas creadas=0; tareas canceladas=0

#### Scenario: [US-100] CA4 [CR2-W1] u4 no ejecuta el proceso a las 22:05
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla y X-Reloj 2026-12-01T22:05
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y tareas creadas=0; tareas canceladas=0

#### Scenario: [US-100] CA5 [CR2-W1] u4 ejecuta el proceso justo a las 07:00:00 (límite)
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla y X-Reloj 2026-12-01T07:00:00
- **THEN** responde 200 y tareas creadas=3 (RECARGAR P-018, P-019, P-020)

#### Scenario: [US-100] CA6 [CR2-W1] u4 ejecuta el proceso justo a las 22:00:00 (límite)
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla y X-Reloj 2026-12-01T22:00:00
- **THEN** responde 200 y tareas creadas=3 (RECARGAR P-018, P-019, P-020)

#### Scenario: [US-100] CA7 [CR2-W1] u4 no ejecuta el proceso a las 22:00:01
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla y X-Reloj 2026-12-01T22:00:01
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y tareas creadas=0; tareas canceladas=0

#### Scenario: [US-100] CA8 [CR2-W1] u4 fuera de horario no cancela la tarea REPONER ST-07 pendiente
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 4 reservables, una tarea REPONER ST-07 PENDIENTE y X-Reloj 2026-12-01T22:05
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y la tarea REPONER ST-07 sigue PENDIENTE

### Requirement: [CR2-W2] Tarea REPONER cuando los reservables bajan del 25 % de la capacidad
El sistema MUST crear una tarea `REPONER` `PENDIENTE` por cada estación activa cuyos vehículos reservables (D-010) sean menos del 25 % de su capacidad, con el valor exacto. `cantidad` MUST ser `⌈50 % × capacidad⌉ − reservables` y con `cantidad` 0 o negativa MUST NOT crearse tarea (D-090). La prioridad MUST ser `ALTA` sin reservables y `MEDIA` en otro caso. Si la estación cumple a la vez REPONER y RETIRAR MUST crearse las dos (D-090).

#### Scenario: [US-101] CA1 [CR2-W2] ST-07 con 2 reservables genera REPONER de 4 con prioridad MEDIA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 2 reservables y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a PENDIENTE; cantidad=4; prioridad=MEDIA

#### Scenario: [US-101] CA2 [CR2-W2] ST-07 con 0 reservables genera REPONER de 6 con prioridad ALTA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 0 reservables y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a PENDIENTE; cantidad=6; prioridad=ALTA

#### Scenario: [US-101] CA3 [CR2-W2] ST-07 con 3 reservables (25 % exacto) no genera REPONER
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 3 reservables (25 % exacto) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas REPONER de ST-07 creadas=0

#### Scenario: [US-101] CA4 [CR2-W2] ST-07 con 2 reservables y P-018 con batería 19 genera REPONER de 4
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 2 bicis DISPONIBLE y P-018 DISPONIBLE con batería 19 (3 vehículos DISPONIBLE, 2 reservables) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a PENDIENTE; cantidad=4; prioridad=MEDIA

#### Scenario: [US-101] CA5 [CR2-W2] ST-08 con 4 reservables de semilla (25 % exacto) no genera REPONER
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla (ST-08 capacidad 16 con 4 reservables B-056 a B-059; B-060 AVERIADO; P-019 y P-020 con batería baja; 25 % exacto) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas REPONER de ST-08 creadas=0

#### Scenario: [US-101] CA6 [CR2-W2] ST-08 con B-056 RESERVADO por u1 genera REPONER de 5
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-08 capacidad 16 con 3 reservables (B-056 RESERVADO por u1) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-08 pasa a PENDIENTE; cantidad=5; prioridad=MEDIA

#### Scenario: [US-101] CA7 [CR2-W2] ST-03 con 3 reservables (25 % = 3,5) genera REPONER de 4
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-03 capacidad 14 (25 % = 3,5) con 3 reservables y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-03 pasa a PENDIENTE; cantidad=4; prioridad=MEDIA

#### Scenario: [US-101] CA8 [CR2-W2] ST-03 con 4 reservables (25 % = 3,5) no genera REPONER
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-03 capacidad 14 (25 % = 3,5) con 4 reservables y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas REPONER de ST-03 creadas=0

#### Scenario: [US-102] CA7 [CR2-W2] ST-07 con 12 AVERIADO genera REPONER de 6 y RETIRAR de 3
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 12 presentes, todos AVERIADO (0 reservables, 0 docks libres) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a PENDIENTE; cantidad=6; prioridad=ALTA; la tarea RETIRAR ST-07 pasa a PENDIENTE; cantidad=3; prioridad=ALTA

### Requirement: [CR2-W3] Tarea RETIRAR cuando los docks libres bajan del 10 % de la capacidad
El sistema MUST crear una tarea `RETIRAR` `PENDIENTE` por cada estación activa cuyos `docksLibres` (D-007) sean menos del 10 % de su capacidad, con el valor exacto. `cantidad` MUST ser `⌈25 % × capacidad⌉ − docksLibres` y con `cantidad` 0 o negativa MUST NOT crearse tarea (D-090). La prioridad MUST ser `ALTA` sin docks libres y `MEDIA` en otro caso. Si la estación cumple a la vez REPONER y RETIRAR MUST crearse las dos (D-090).

#### Scenario: [US-102] CA1 [CR2-W3] ST-02 con 13 presentes genera RETIRAR de 3
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-02 capacidad 14 con 13 vehículos presentes, 1 dock libre, y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-02 pasa a PENDIENTE; cantidad=3; prioridad=MEDIA

#### Scenario: [US-102] CA2 [CR2-W3] ST-01 de semilla con 2 docks libres (12,5 %) no genera RETIRAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla (ST-01 capacidad 16 con 14 presentes, 2 docks libres, 12,5 %) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas RETIRAR de ST-01 creadas=0

#### Scenario: [US-102] CA3 [CR2-W3] ST-01 con 15 presentes genera RETIRAR de 3
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-01 capacidad 16 con 15 presentes, 1 dock libre, y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-01 pasa a PENDIENTE; cantidad=3; prioridad=MEDIA

#### Scenario: [US-102] CA4 [CR2-W3] ST-06 con 16 presentes genera RETIRAR de 4 con prioridad ALTA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-06 capacidad 16 con 16 presentes, 0 docks libres, y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-06 pasa a PENDIENTE; cantidad=4; prioridad=ALTA

#### Scenario: [US-102] CA5 [CR2-W3] ST-07 con 11 presentes (10 % = 1,2) genera RETIRAR de 2
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 11 presentes, 1 dock libre (10 % = 1,2), y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-07 pasa a PENDIENTE; cantidad=2; prioridad=MEDIA

#### Scenario: [US-102] CA6 [CR2-W3] ST-03 de semilla con 2 docks libres (10 % = 1,4) no genera RETIRAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla (ST-03 capacidad 14 con 12 presentes, 2 docks libres, 10 % = 1,4) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas RETIRAR de ST-03 creadas=0

#### Scenario: [US-102] CA8 [CR2-W3] ST-07 con 12 AVERIADO genera RETIRAR de 3 y REPONER de 6
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 12 presentes, todos AVERIADO (0 reservables, 0 docks libres) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-07 pasa a PENDIENTE; cantidad=3; prioridad=ALTA; la tarea REPONER ST-07 pasa a PENDIENTE; cantidad=6; prioridad=ALTA
