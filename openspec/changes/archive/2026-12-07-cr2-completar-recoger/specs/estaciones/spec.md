## ADDED Requirements

### Requirement: [CR2-W8] Completar una RECOGER deja el vehículo DISPONIBLE en la estación indicada
El sistema MUST completar una `RECOGER` en `POST /api/tareas/:id/completar` al `OPERARIO` con la tarea `ASIGNADA`, con el cuerpo `{ estacionId }`. Si el vehículo de la tarea está `FUERA_DE_ESTACION` y `estacionId` es una estación activa con docks libres, MUST responder 200 con la tarea `HECHA` y dejar el vehículo `DISPONIBLE` en `estacionId`, sin zona y con la batería intacta (como `POST /api/vehiculos/:id/recoger`, D-054, D-058). Los errores siguen el orden de D-094: `TRANSICION_INVALIDA` si la tarea no está `ASIGNADA`, `ROL_NO_AUTORIZADO`, `VEHICULO_NO_DISPONIBLE`, `ESTACION_NO_OPERATIVA` y `ESTACION_LLENA`.

#### Scenario: [US-115] CA1 [CR2-W8] u4 completa RECOGER de P-003 en ST-01
- **WHEN** u4 hace POST /api/tareas/{id}/completar {estacionId: ST-01} con la tarea RECOGER P-003 ASIGNADA a u4, P-003 FUERA_DE_ESTACION en Z-01 y ST-01 con 14 presentes
- **THEN** responde 200 y la tarea RECOGER P-003 pasa a HECHA; P-003 pasa a DISPONIBLE en ST-01

### Requirement: [CR2-W8] Completar RECOGER no comprueba el horario de servicio
El sistema MUST completar una `RECOGER` también fuera del horario de servicio, por ejemplo a las 22:30 (D-094, D-058). El resultado MUST ser el mismo que dentro de horario.

#### Scenario: [US-115] CA4 [CR2-W8] u4 completa RECOGER a las 22:30 fuera de horario
- **WHEN** u4 hace POST /api/tareas/{id}/completar {estacionId: ST-01} (X-Reloj 2026-12-01T22:30) con la tarea RECOGER P-003 ASIGNADA a u4, P-003 FUERA_DE_ESTACION en Z-01 y ST-01 con 14 presentes
- **THEN** responde 200 y la tarea RECOGER P-003 pasa a HECHA; P-003 pasa a DISPONIBLE en ST-01

### Requirement: [CR2-W8] La estación de destino de RECOGER necesita un dock libre
El sistema MUST rechazar completar una `RECOGER` con 409 y code `ESTACION_LLENA` si `estacionId` no tiene docks libres (D-007). La tarea MUST seguir `ASIGNADA` y el vehículo MUST seguir `FUERA_DE_ESTACION`.

#### Scenario: [US-115] CA2 [CR2-W8] ST-06 llena no admite a P-003
- **WHEN** u4 hace POST /api/tareas/{id}/completar {estacionId: ST-06} con la tarea RECOGER P-003 ASIGNADA a u4, P-003 FUERA_DE_ESTACION y ST-06 con 16 presentes (0 docks libres)
- **THEN** responde 409 con code `ESTACION_LLENA` y la tarea RECOGER P-003 sigue ASIGNADA; P-003 sigue FUERA_DE_ESTACION

### Requirement: [CR2-W8] La estación de destino de RECOGER debe estar activa
El sistema MUST rechazar completar una `RECOGER` con 409 y code `ESTACION_NO_OPERATIVA` si `estacionId` es una estación inactiva (D-058). La tarea MUST seguir `ASIGNADA` y el vehículo MUST seguir `FUERA_DE_ESTACION`.

#### Scenario: [US-115] CA7 [CR2-W8] ST-09 inactiva no admite a P-003
- **WHEN** u4 hace POST /api/tareas/{id}/completar {estacionId: ST-09} con la tarea RECOGER P-003 ASIGNADA a u4, P-003 FUERA_DE_ESTACION en Z-01 y ST-09 activa=false
- **THEN** responde 409 con code `ESTACION_NO_OPERATIVA` y la tarea RECOGER P-003 sigue ASIGNADA; P-003 sigue FUERA_DE_ESTACION

### Requirement: [CR2-W8] Un vehículo ya recogido no permite completar la RECOGER
El sistema MUST responder 409 con code `VEHICULO_NO_DISPONIBLE` si el vehículo de la `RECOGER` ya no está `FUERA_DE_ESTACION` (por ejemplo, ya recogido con `POST /api/vehiculos/:id/recoger`) (D-054, D-094). Este error MUST ganar a `ESTACION_LLENA` y a `ESTACION_NO_OPERATIVA`. La tarea MUST seguir `ASIGNADA`.

#### Scenario: [US-115] CA3 [CR2-W8] P-003 ya recogido no se puede completar de nuevo
- **WHEN** u4 hace POST /api/tareas/{id}/completar {estacionId: ST-01} con la tarea RECOGER P-003 ASIGNADA a u4 y P-003 ya DISPONIBLE en ST-01 (recogido antes con POST /api/vehiculos/P-003/recoger)
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y la tarea RECOGER P-003 sigue ASIGNADA

#### Scenario: [US-115] CA8 [CR2-W8] P-003 ya DISPONIBLE gana VEHICULO_NO_DISPONIBLE sobre ST-06 llena
- **WHEN** u4 hace POST /api/tareas/{id}/completar {estacionId: ST-06} con la tarea RECOGER P-003 ASIGNADA a u4, P-003 ya DISPONIBLE en ST-01 y ST-06 con 16 presentes (0 docks libres)
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y la tarea RECOGER P-003 sigue ASIGNADA

### Requirement: [CR2-W8] La estación de destino de RECOGER debe existir
El sistema MUST responder 404 con code `NO_ENCONTRADO` si `estacionId` no corresponde a ninguna estación al completar una `RECOGER` (D-058). La tarea MUST seguir `ASIGNADA` y el vehículo MUST seguir `FUERA_DE_ESTACION`.

#### Scenario: [US-115] CA5 [CR2-W8] estacionId ST-99 inexistente da NO_ENCONTRADO
- **WHEN** u4 hace POST /api/tareas/{id}/completar {estacionId: ST-99} con la tarea RECOGER P-003 ASIGNADA a u4 y P-003 FUERA_DE_ESTACION en Z-01
- **THEN** responde 404 con code `NO_ENCONTRADO` y la tarea RECOGER P-003 sigue ASIGNADA; P-003 sigue FUERA_DE_ESTACION

### Requirement: [CR2-W8] Completar RECOGER exige estacionId
El sistema MUST responder 422 con code `PARAMETRO_INVALIDO` si el cuerpo de la `RECOGER` no trae `estacionId` (D-058, D-013). La tarea MUST seguir `ASIGNADA`.

#### Scenario: [US-115] CA6 [CR2-W8] completar RECOGER sin estacionId da PARAMETRO_INVALIDO
- **WHEN** u4 hace POST /api/tareas/{id}/completar {} con la tarea RECOGER P-003 ASIGNADA a u4 y P-003 FUERA_DE_ESTACION en Z-01
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y la tarea RECOGER P-003 sigue ASIGNADA
