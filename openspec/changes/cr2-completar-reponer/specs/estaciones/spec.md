## ADDED Requirements

### Requirement: [CR2-W8] Completar una REPONER mueve los vehículos a la estación
El sistema MUST ofrecer `POST /api/tareas/:id/completar` al `OPERARIO` con la tarea `ASIGNADA`. Con una `REPONER` y el cuerpo `{ origenId, vehiculoIds[] }`, si todos los vehículos están `DISPONIBLE` en `origenId` y la estación de la tarea tiene docks libres para todos, MUST responder 200 con la tarea `HECHA` y mover los vehículos a esa estación, donde MUST seguir `DISPONIBLE`. Completar no comprueba el horario de servicio.

#### Scenario: [US-112] CA1 [CR2-W8] u4 completa REPONER de ST-07 con 4 bicis de ST-01
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001, B-002, B-003, B-004]} con la tarea REPONER ST-07 ASIGNADA a u4 (cantidad 4), ST-07 con 2 vehículos presentes y ST-01 con 10 bicis (B-001 a B-010)
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a HECHA; ST-07 presentes=6; ST-01 bicis=6; B-001 sigue DISPONIBLE

#### Scenario: [US-112] CA3 [CR2-W8] ST-07 con 11 presentes admite 1 vehículo (límite)
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]} con la tarea REPONER ST-07 ASIGNADA a u4 y ST-07 con 11 vehículos presentes (límite, 1 dock libre)
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a HECHA; ST-07 presentes=12

### Requirement: [CR2-W8] Completar REPONER exige docks libres para todos los vehículos
El sistema MUST rechazar completar una `REPONER` con 409 y code `ESTACION_LLENA` si los docks libres de la estación de la tarea son menos que el número de vehículos de `vehiculoIds` (D-007). La tarea MUST seguir `ASIGNADA` y ningún vehículo MUST cambiar de estación.

#### Scenario: [US-112] CA2 [CR2-W8] ST-07 con 11 presentes no admite 2 vehículos
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001, B-002]} con la tarea REPONER ST-07 ASIGNADA a u4 y ST-07 con 11 vehículos presentes
- **THEN** responde 409 con code `ESTACION_LLENA` y la tarea REPONER ST-07 sigue ASIGNADA; ST-07 presentes=11; B-001 sigue DISPONIBLE en ST-01

### Requirement: [CR2-W9] REPONER se completa con al menos un vehículo
El sistema MUST completar una `REPONER` con 200 cuando `vehiculoIds` tiene al menos 1 vehículo válido, aunque sean menos que la `cantidad` de la tarea (D-095). La tarea MUST pasar a `HECHA` y la estación de la tarea MUST recibir solo los vehículos indicados.

#### Scenario: [US-112] CA4 [CR2-W9] u4 completa REPONER con 1 vehículo aunque la cantidad sea 4
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]} con la tarea REPONER ST-07 ASIGNADA a u4 (cantidad 4) y ST-07 con 2 vehículos presentes
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a HECHA; ST-07 presentes=3

#### Scenario: [US-112] CA5 [CR2-W9] u4 completa REPONER de cantidad 6 con 3 vehículos
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001, B-002, B-003]} con la tarea REPONER ST-07 ASIGNADA a u4 (cantidad 6, ST-07 con 0 reservables) y ST-07 con 2 vehículos presentes
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a HECHA; ST-07 presentes=5

### Requirement: [CR2-W9] REPONER sin vehículos da VEHICULOS_INSUFICIENTES
El sistema MUST responder 409 con code `VEHICULOS_INSUFICIENTES` si `vehiculoIds` está vacío al completar una `REPONER` (D-094, D-095). La tarea MUST seguir `ASIGNADA`.

#### Scenario: [US-113] CA1 [CR2-W9] completar REPONER sin vehículos da VEHICULOS_INSUFICIENTES
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: []} con la tarea REPONER ST-07 ASIGNADA a u4
- **THEN** responde 409 con code `VEHICULOS_INSUFICIENTES` y la tarea REPONER ST-07 sigue ASIGNADA

### Requirement: [CR2-W8] Solo se llevan vehículos DISPONIBLE al completar REPONER
El sistema MUST responder 409 con code `VEHICULO_NO_DISPONIBLE` si algún vehículo de `vehiculoIds` no está `DISPONIBLE` (por ejemplo `AVERIADO` o `RESERVADO`). La lista MUST rechazarse entera: la tarea MUST seguir `ASIGNADA` y ningún vehículo MUST cambiar de estado ni de estación.

#### Scenario: [US-113] CA3 [CR2-W8] B-060 AVERIADO no se puede llevar a ST-07
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-08, vehiculoIds: [B-060]} con la tarea REPONER ST-07 ASIGNADA a u4 y B-060 AVERIADO en ST-08
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y la tarea REPONER ST-07 sigue ASIGNADA; B-060 sigue AVERIADO

#### Scenario: [US-113] CA5 [CR2-W8] B-056 RESERVADO por u1 no se puede llevar a ST-07
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-08, vehiculoIds: [B-056]} con la tarea REPONER ST-07 ASIGNADA a u4 y B-056 RESERVADO por u1 en ST-08
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y la tarea REPONER ST-07 sigue ASIGNADA; B-056 sigue RESERVADO

### Requirement: [CR2-W9] Los vehículos de REPONER deben estar en la estación de origen
El sistema MUST responder 409 con code `VEHICULO_NO_DISPONIBLE` si algún vehículo de `vehiculoIds` no está en la estación `origenId` (D-094). La tarea MUST seguir `ASIGNADA` y el vehículo MUST conservar su estación.

#### Scenario: [US-113] CA6 [CR2-W9] B-011 de ST-02 no está en el origen ST-01
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-011]} con la tarea REPONER ST-07 ASIGNADA a u4 y B-011 DISPONIBLE en ST-02 (no está en ST-01)
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y la tarea REPONER ST-07 sigue ASIGNADA; B-011 sigue DISPONIBLE en ST-02

### Requirement: [CR2-W8] Orden de errores al completar REPONER
El sistema MUST dar 409 `TRANSICION_INVALIDA` si la tarea no está `ASIGNADA`. Después MUST responder el primer error que falle en este orden: `ROL_NO_AUTORIZADO` (operario sin la tarea asignada), `VEHICULOS_INSUFICIENTES`, `VEHICULO_NO_DISPONIBLE`, `ESTACION_LLENA` (D-094). Así, lista vacía o vehículo no disponible MUST ganar a `ESTACION_LLENA`.

#### Scenario: [US-113] CA2 [CR2-W8] completar REPONER sin vehículos y con ST-07 llena da VEHICULOS_INSUFICIENTES
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: []} con la tarea REPONER ST-07 ASIGNADA a u4 y ST-07 con 12 presentes (0 docks libres)
- **THEN** responde 409 con code `VEHICULOS_INSUFICIENTES` y la tarea REPONER ST-07 sigue ASIGNADA

#### Scenario: [US-113] CA4 [CR2-W8] B-060 AVERIADO junto a B-056 DISPONIBLE rechaza toda la lista
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-08, vehiculoIds: [B-060, B-056]} con la tarea REPONER ST-07 ASIGNADA a u4, ST-07 con 11 presentes (1 dock libre), B-060 AVERIADO y B-056 DISPONIBLE en ST-08
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y la tarea REPONER ST-07 sigue ASIGNADA; ST-07 presentes=11
