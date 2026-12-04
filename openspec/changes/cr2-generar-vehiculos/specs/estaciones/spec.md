## ADDED Requirements

### Requirement: [CR2-W4] Tareas RECOGER y RECARGAR por vehículo
El sistema MUST crear, en el proceso de rebalanceo ([CR2-W1]), una tarea `RECOGER` `PENDIENTE` por cada vehículo `FUERA_DE_ESTACION`, con `estacionId` null y prioridad `BAJA` (D-091), y una `RECARGAR` `PENDIENTE` por cada patinete `DISPONIBLE` en estación con batería menor que `bateriaMinimaPct` (D-005), con su `estacionId` y prioridad `BAJA`. Un `AVERIADO` sin estación MUST NOT generar `RECOGER` (D-054, D-061) y uno `AVERIADO` o `FUERA_DE_ESTACION` MUST NOT generar `RECARGAR` (D-064).

#### Scenario: [US-103] CA1 [CR2-W4] P-018 con batería 19 en ST-07 genera RECARGAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla (P-018 DISPONIBLE en ST-07, batería 19) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECARGAR P-018 pasa a PENDIENTE; estacionId=ST-07; prioridad=BAJA

#### Scenario: [US-103] CA2 [CR2-W4] P-017 con batería 20 (límite) no genera RECARGAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla (P-017 DISPONIBLE en ST-06, batería 20, límite) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas RECARGAR de P-017 creadas=0

#### Scenario: [US-103] CA3 [CR2-W4] P-020 con batería 5 en ST-08 genera RECARGAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con el estado semilla (P-020 DISPONIBLE en ST-08, batería 5) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECARGAR P-020 pasa a PENDIENTE; estacionId=ST-08; prioridad=BAJA

#### Scenario: [US-103] CA4 [CR2-W4] P-018 AVERIADO con batería 19 no genera RECARGAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-018 AVERIADO en ST-07 (incidencia GRAVE de FRENOS), batería 19, y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas RECARGAR de P-018 creadas=0

#### Scenario: [US-103] CA5 [CR2-W4] P-003 FUERA_DE_ESTACION en Z-01 genera RECOGER sin estación
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-003 FUERA_DE_ESTACION en Z-01 y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECOGER P-003 pasa a PENDIENTE; estacionId=null; prioridad=BAJA

#### Scenario: [US-103] CA6 [CR2-W4] P-003 y P-004 FUERA_DE_ESTACION generan 2 RECOGER
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-003 y P-004 FUERA_DE_ESTACION en Z-01 y Z-03 y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas RECOGER creadas=2 (P-003, P-004)

#### Scenario: [US-103] CA7 [CR2-W4] P-003 AVERIADO en Z-01 no genera RECOGER
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-003 AVERIADO con zonaId Z-01 y estacionId null y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y tareas RECOGER de P-003 creadas=0

#### Scenario: [US-103] CA8 [CR2-W4] P-003 FUERA_DE_ESTACION con batería 5 genera RECOGER y no RECARGAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-003 FUERA_DE_ESTACION en Z-01, batería 5, y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECOGER P-003 pasa a PENDIENTE; tareas RECARGAR de P-003 creadas=0
