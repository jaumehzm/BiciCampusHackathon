## ADDED Requirements

### Requirement: [CR2-W10] Cancelar REPONER y RETIRAR pendientes cuando la estación ya está bien
El sistema MUST cancelar, en el proceso de rebalanceo ([CR2-W1]), la `REPONER` `PENDIENTE` de una estación activa cuyos reservables (D-010) ya no bajan del `umbralReponerPct` de su capacidad (25 % exacto incluido), y la `RETIRAR` `PENDIENTE` cuyos `docksLibres` (D-007) ya no bajan del `umbralRetirarPct`. Pasa a `CANCELADA`; si la condición sigue, MUST seguir `PENDIENTE`. Una `ASIGNADA`, `HECHA` o `CANCELADA` MUST NOT modificarse. La respuesta 200 MUST incluir `canceladas`.

#### Scenario: [US-108] CA1 [CR2-W10] REPONER pendiente de ST-07 con 4 reservables pasa a CANCELADA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 4 reservables (supera el 25 %), una tarea REPONER ST-07 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a CANCELADA

#### Scenario: [US-108] CA2 [CR2-W10] REPONER pendiente de ST-07 con 3 reservables (25 % exacto) pasa a CANCELADA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 3 reservables (25 % exacto), una tarea REPONER ST-07 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a CANCELADA

#### Scenario: [US-108] CA3 [CR2-W10] REPONER pendiente de ST-07 con 2 reservables sigue PENDIENTE
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 2 reservables, una tarea REPONER ST-07 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 sigue PENDIENTE

#### Scenario: [US-108] CA4 [CR2-W10] REPONER ASIGNADA de ST-07 con 6 reservables no se toca
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 6 reservables, una tarea REPONER ST-07 ASIGNADA a u4 y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 sigue ASIGNADA

#### Scenario: [US-108] CA5 [CR2-W10] RETIRAR pendiente de ST-02 con 2 docks libres pasa a CANCELADA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-02 con 12 presentes (2 docks libres), una tarea RETIRAR ST-02 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-02 pasa a CANCELADA

#### Scenario: [US-108] CA6 [CR2-W10] RETIRAR pendiente de ST-02 con 1 dock libre sigue PENDIENTE
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-02 con 13 presentes (1 dock libre), una tarea RETIRAR ST-02 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-02 sigue PENDIENTE

### Requirement: [CR2-W10] Cancelar RECARGAR y RECOGER pendientes cuando el vehículo ya está resuelto
El sistema MUST cancelar, dentro del proceso de rebalanceo ([CR2-W1]), la tarea `RECARGAR` `PENDIENTE` cuyo patinete ya tiene batería igual o mayor que `bateriaMinimaPct` (D-005) o está `AVERIADO` (D-096), y la `RECOGER` `PENDIENTE` cuyo vehículo ya no está `FUERA_DE_ESTACION`, por recogido o `AVERIADO` (D-096). La tarea MUST pasar a `CANCELADA`. Una `ASIGNADA`, `HECHA` o `CANCELADA` MUST NOT modificarse, aunque su condición ya no se cumpla.

#### Scenario: [US-109] CA1 [CR2-W10] RECARGAR pendiente de P-018 con batería 20 pasa a CANCELADA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-018 con batería 20, una tarea RECARGAR P-018 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECARGAR P-018 pasa a CANCELADA

#### Scenario: [US-109] CA2 [CR2-W10] RECARGAR ASIGNADA de P-018 con batería 100 no se toca
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-018 con batería 100, una tarea RECARGAR P-018 ASIGNADA a u4 y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECARGAR P-018 sigue ASIGNADA

#### Scenario: [US-109] CA3 [CR2-W10] RECOGER pendiente de P-003 ya recogido pasa a CANCELADA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-003 DISPONIBLE en ST-01 (recogido con POST /api/vehiculos/P-003/recoger), una tarea RECOGER P-003 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECOGER P-003 pasa a CANCELADA

#### Scenario: [US-109] CA4 [CR2-W10] RECOGER pendiente de P-003 AVERIADO pasa a CANCELADA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-003 AVERIADO con zonaId Z-01 y estacionId null (incidencia GRAVE de FRENOS), una tarea RECOGER P-003 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECOGER P-003 pasa a CANCELADA

#### Scenario: [US-109] CA5 [CR2-W10] RECARGAR pendiente de P-018 AVERIADO pasa a CANCELADA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-018 AVERIADO con batería por debajo de bateriaMinimaPct (incidencia GRAVE de FRENOS), una tarea RECARGAR P-018 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECARGAR P-018 pasa a CANCELADA
