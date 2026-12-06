## ADDED Requirements

### Requirement: [CR2-W8] Completar una RETIRAR mueve los vehículos a la estación de destino
El sistema MUST completar una `RETIRAR` en `POST /api/tareas/:id/completar` al `OPERARIO` con la tarea `ASIGNADA`, con el cuerpo `{ destinoId, vehiculoIds[] }`. Si todos los vehículos están `DISPONIBLE` en la estación de la tarea y `destinoId` tiene docks libres para todos, MUST responder 200 con la tarea `HECHA` y mover los vehículos a `destinoId`, donde MUST seguir `DISPONIBLE`. Los errores siguen el orden de D-094: `TRANSICION_INVALIDA` si la tarea no está `ASIGNADA`, `ROL_NO_AUTORIZADO`, `VEHICULOS_INSUFICIENTES`, `VEHICULO_NO_DISPONIBLE` y `ESTACION_LLENA`. Completar no comprueba el horario de servicio.

#### Scenario: [US-114] CA1 [CR2-W8] u4 completa RETIRAR de ST-02 con 3 bicis hacia ST-05
- **WHEN** u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: [B-011, B-012, B-013]} con la tarea RETIRAR ST-02 ASIGNADA a u4 (cantidad 3), ST-02 con 13 presentes y ST-05 con 8 presentes (4 docks libres)
- **THEN** responde 200 y la tarea RETIRAR ST-02 pasa a HECHA; ST-02 presentes=10; ST-05 presentes=11; B-011 sigue DISPONIBLE

### Requirement: [CR2-W8] Completar RETIRAR exige docks libres en el destino para todos los vehículos
El sistema MUST rechazar completar una `RETIRAR` con 409 y code `ESTACION_LLENA` si los docks libres de `destinoId` son menos que el número de vehículos de `vehiculoIds` (D-007). La tarea MUST seguir `ASIGNADA` y ningún vehículo MUST cambiar de estación.

#### Scenario: [US-114] CA2 [CR2-W8] ST-04 con 2 docks libres no admite 3 bicis
- **WHEN** u4 hace POST /api/tareas/{id}/completar {destinoId: ST-04, vehiculoIds: [B-011, B-012, B-013]} con la tarea RETIRAR ST-02 ASIGNADA a u4 (cantidad 3) y ST-04 con 10 presentes (2 docks libres)
- **THEN** responde 409 con code `ESTACION_LLENA` y la tarea RETIRAR ST-02 sigue ASIGNADA; ST-02 presentes=13; ST-04 presentes=10

### Requirement: [CR2-W9] Límite de docks libres del destino al completar RETIRAR
El sistema MUST completar una `RETIRAR` con 200 cuando los docks libres de `destinoId` son iguales al número de vehículos de `vehiculoIds`, y MUST responder 409 `ESTACION_LLENA` cuando son uno menos (D-007). Con 200, `destinoId` MUST recibir solo los vehículos indicados; con 409, la tarea MUST seguir `ASIGNADA`.

#### Scenario: [US-114] CA4 [CR2-W9] ST-04 con 3 docks libres admite 3 bicis (límite)
- **WHEN** u4 hace POST /api/tareas/{id}/completar {destinoId: ST-04, vehiculoIds: [B-011, B-012, B-013]} con la tarea RETIRAR ST-02 ASIGNADA a u4 y ST-04 con 9 presentes (3 docks libres, límite)
- **THEN** responde 200 y la tarea RETIRAR ST-02 pasa a HECHA; ST-04 presentes=12

#### Scenario: [US-114] CA5 [CR2-W9] ST-04 con 10 presentes no admite 3 bicis
- **WHEN** u4 hace POST /api/tareas/{id}/completar {destinoId: ST-04, vehiculoIds: [B-011, B-012, B-013]} con la tarea RETIRAR ST-02 ASIGNADA a u4 y ST-04 con 10 presentes (2 docks libres)
- **THEN** responde 409 con code `ESTACION_LLENA` y la tarea RETIRAR ST-02 sigue ASIGNADA; ST-04 presentes=10

### Requirement: [CR2-W9] RETIRAR sin vehículos da VEHICULOS_INSUFICIENTES
El sistema MUST responder 409 con code `VEHICULOS_INSUFICIENTES` si `vehiculoIds` está vacío al completar una `RETIRAR` (D-094, D-095). La tarea MUST seguir `ASIGNADA`. Basta 1 vehículo válido para completarla aunque sea menos que la `cantidad` (D-095).

#### Scenario: [US-114] CA3 [CR2-W9] completar RETIRAR sin vehículos da VEHICULOS_INSUFICIENTES
- **WHEN** u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: []} con la tarea RETIRAR ST-02 ASIGNADA a u4
- **THEN** responde 409 con code `VEHICULOS_INSUFICIENTES` y la tarea RETIRAR ST-02 sigue ASIGNADA

### Requirement: [CR2-W8] Solo se retiran vehículos DISPONIBLE
El sistema MUST responder 409 con code `VEHICULO_NO_DISPONIBLE` si algún vehículo de `vehiculoIds` no está `DISPONIBLE` al completar una `RETIRAR` (por ejemplo `AVERIADO` o `RESERVADO`). La lista MUST rechazarse entera: la tarea MUST seguir `ASIGNADA` y ningún vehículo MUST cambiar de estado ni de estación.

#### Scenario: [US-114] CA6 [CR2-W8] B-060 AVERIADO no se puede retirar de ST-08
- **WHEN** u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: [B-060]} con la tarea RETIRAR ST-08 ASIGNADA a u4, B-060 AVERIADO en ST-08 y ST-05 con 8 presentes
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y la tarea RETIRAR ST-08 sigue ASIGNADA; B-060 sigue AVERIADO

#### Scenario: [US-114] CA7 [CR2-W8] B-011 RESERVADO por u1 no se puede retirar de ST-02
- **WHEN** u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: [B-011]} con la tarea RETIRAR ST-02 ASIGNADA a u4, B-011 RESERVADO por u1 en ST-02 y ST-05 con 8 presentes
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y la tarea RETIRAR ST-02 sigue ASIGNADA; B-011 sigue RESERVADO

### Requirement: [CR2-W8] Los vehículos de RETIRAR deben estar en la estación de la tarea
El sistema MUST responder 409 con code `VEHICULO_NO_DISPONIBLE` si algún vehículo de `vehiculoIds` no está en la estación de la `RETIRAR` (D-094). La tarea MUST seguir `ASIGNADA` y el vehículo MUST conservar su estación.

#### Scenario: [US-114] CA8 [CR2-W8] B-001 de ST-01 no está en ST-02
- **WHEN** u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: [B-001]} con la tarea RETIRAR ST-02 ASIGNADA a u4, B-001 DISPONIBLE en ST-01 (no está en ST-02) y ST-05 con 8 presentes
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y la tarea RETIRAR ST-02 sigue ASIGNADA; B-001 sigue DISPONIBLE en ST-01
