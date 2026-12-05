## ADDED Requirements

### Requirement: [CR2-W6] La prioridad de cada tarea sale de su urgencia
El sistema MUST asignar a cada tarea creada por el proceso de rebalanceo ([CR2-W1]) una `prioridad` en `ALTA`, `MEDIA` o `BAJA`. Una `REPONER` MUST ser `ALTA` si la estación no tiene ningún reservable (D-010) y `MEDIA` si tiene alguno; una `RETIRAR` MUST ser `ALTA` si la estación no tiene ningún dock libre (D-007) y `MEDIA` si tiene alguno. Una `RECOGER` y una `RECARGAR` MUST ser siempre `BAJA`. La prioridad MUST NOT cambiar después de crearse la tarea.

#### Scenario: [US-106] CA1 [CR2-W6] ST-07 con 0 reservables genera REPONER con prioridad ALTA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 0 reservables y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a PENDIENTE; prioridad=ALTA

#### Scenario: [US-106] CA2 [CR2-W6] ST-07 con 1 reservable genera REPONER con prioridad MEDIA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 1 reservable y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a PENDIENTE; prioridad=MEDIA

#### Scenario: [US-106] CA3 [CR2-W6] ST-06 con 0 docks libres genera RETIRAR con prioridad ALTA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-06 capacidad 16 con 16 presentes, 0 docks libres, y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-06 pasa a PENDIENTE; prioridad=ALTA

#### Scenario: [US-106] CA4 [CR2-W6] ST-02 con 1 dock libre genera RETIRAR con prioridad MEDIA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-02 capacidad 14 con 13 presentes, 1 dock libre, y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-02 pasa a PENDIENTE; prioridad=MEDIA

#### Scenario: [US-106] CA5 [CR2-W6] RECOGER y RECARGAR llevan prioridad BAJA
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-003 FUERA_DE_ESTACION en Z-01, P-018 con batería 19 y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RECOGER P-003 tiene prioridad=BAJA; la tarea RECARGAR P-018 tiene prioridad=BAJA

### Requirement: [CR2-W6] La cola de tareas se ordena por prioridad y antigüedad
El sistema MUST ofrecer `GET /api/tareas` al `OPERARIO`, que responde 200 con `{ total, tareas }` solo con las tareas abiertas (`PENDIENTE` y `ASIGNADA`); las `HECHA` y `CANCELADA` MUST NOT aparecer en la lista. Las tareas se ordenan por `prioridad` (`ALTA`, `MEDIA`, `BAJA`), después por `creadaEn` ascendente (la más antigua primero) y, si empatan, por `id` ascendente (D-093). La comparación de `creadaEn` MUST hacerse por instante y no como texto.

#### Scenario: [US-107] CA1 [CR2-W6] la cola ordena ALTA, MEDIA y BAJA
- **WHEN** u4 hace GET /api/tareas con tareas PENDIENTE: RECARGAR P-018 creada 09:00, RETIRAR ST-02 creada 09:05 y REPONER ST-07 (0 reservables) creada 09:10
- **THEN** responde 200 y orden=REPONER ST-07 (ALTA), RETIRAR ST-02 (MEDIA), RECARGAR P-018 (BAJA)

#### Scenario: [US-107] CA2 [CR2-W6] con la misma prioridad MEDIA va primero la más antigua
- **WHEN** u4 hace GET /api/tareas con tareas PENDIENTE MEDIA: RETIRAR ST-02 creada 09:00 y REPONER ST-07 (1 reservable) creada 09:05
- **THEN** responde 200 y orden=RETIRAR ST-02, REPONER ST-07

#### Scenario: [US-107] CA5 [CR2-W6] con el mismo creadaEn va primero la tarea de menor id
- **WHEN** u4 hace GET /api/tareas con el estado semilla tras ejecutar el proceso una vez: RECARGAR P-018, P-019 y P-020 PENDIENTE BAJA con el mismo creadaEn 09:00
- **THEN** responde 200 y orden=tarea de menor id primero entre las de igual creadaEn

#### Scenario: [US-107] CA6 [CR2-W6] la cola no incluye las tareas HECHA ni CANCELADA
- **WHEN** u4 hace GET /api/tareas con una tarea REPONER ST-07 PENDIENTE, una RETIRAR ST-02 ASIGNADA, una RECARGAR P-018 HECHA y una RECOGER P-003 CANCELADA
- **THEN** responde 200 con total=2 y tareas=REPONER ST-07 (PENDIENTE) y RETIRAR ST-02 (ASIGNADA); no aparecen RECARGAR P-018 (HECHA) ni RECOGER P-003 (CANCELADA)

### Requirement: [CR2-W6] Solo el OPERARIO ve la cola de tareas
El sistema MUST responder 409 con code `ROL_NO_AUTORIZADO` en `GET /api/tareas` a cualquier usuario cuyo rol no sea `OPERARIO`, incluidos `USUARIO` y `GESTOR`, aunque haya tareas (D-093). La respuesta MUST NOT incluir ninguna tarea.

#### Scenario: [US-107] CA3 [CR2-W6] u1 no puede ver la cola de tareas
- **WHEN** u1 con rol USUARIO hace GET /api/tareas con la tarea REPONER ST-07 PENDIENTE
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

#### Scenario: [US-107] CA4 [CR2-W6] u5 GESTOR no puede ver la cola de tareas
- **WHEN** u5 con rol GESTOR hace GET /api/tareas con la tarea REPONER ST-07 PENDIENTE
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`
