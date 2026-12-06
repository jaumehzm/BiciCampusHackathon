## ADDED Requirements

### Requirement: [CR2-W8] Completar una RECARGAR deja la batería en 100
El sistema MUST completar una `RECARGAR` en `POST /api/tareas/:id/completar` al `OPERARIO` con la tarea `ASIGNADA`, sin necesidad de cuerpo. MUST responder 200 con la tarea `HECHA` y dejar la batería del patinete de la tarea en `bateriaCompletaPct`. El patinete MUST conservar su estado (sigue `DISPONIBLE`) y su estación (D-094, D-064).

#### Scenario: [US-116] CA1 [CR2-W8] u4 completa RECARGAR de P-018 y la batería queda en 100
- **WHEN** u4 hace POST /api/tareas/{id}/completar sin cuerpo con la tarea RECARGAR P-018 ASIGNADA a u4 y P-018 DISPONIBLE en ST-07 con batería 19
- **THEN** responde 200 y la tarea RECARGAR P-018 pasa a HECHA; P-018 bateria=100; P-018 sigue DISPONIBLE

### Requirement: [CR2-W8] Solo el OPERARIO puede completar una tarea
El sistema MUST rechazar con 409 y code `ROL_NO_AUTORIZADO` que un usuario con rol distinto de `OPERARIO` (`USUARIO` o `GESTOR`) complete una tarea (D-094, D-001). Este error MUST ganar a cualquier otro, incluido `VEHICULOS_INSUFICIENTES` (D-094, D-113). La tarea MUST seguir `ASIGNADA` y los vehículos MUST quedar sin cambios.

#### Scenario: [US-116] CA2 [CR2-W8] u1 USUARIO no puede completar una tarea
- **WHEN** u1 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]} con la tarea REPONER ST-07 ASIGNADA a u4 y u1 USUARIO
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la tarea REPONER ST-07 sigue ASIGNADA; B-001 sigue DISPONIBLE en ST-01

#### Scenario: [US-116] CA3 [CR2-W8] u5 GESTOR no puede completar una tarea
- **WHEN** u5 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]} con la tarea REPONER ST-07 ASIGNADA a u4 y u5 GESTOR
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la tarea REPONER ST-07 sigue ASIGNADA

#### Scenario: [US-116] CA8 [CR2-W8] u1 con lista vacía recibe ROL_NO_AUTORIZADO antes que VEHICULOS_INSUFICIENTES
- **WHEN** u1 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: []} con la tarea REPONER ST-07 ASIGNADA a u4 y u1 USUARIO
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la tarea REPONER ST-07 sigue ASIGNADA

### Requirement: [CR2-W8] Solo el operario asignado completa su tarea
El sistema MUST rechazar con 409 y code `ROL_NO_AUTORIZADO` que un `OPERARIO` complete una tarea `ASIGNADA` a otro operario (D-094, D-001). La tarea MUST seguir `ASIGNADA` a su titular.

#### Scenario: [US-116] CA4 [CR2-W8] otro OPERARIO no puede completar la tarea de u4
- **WHEN** un OPERARIO hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]} con la tarea REPONER ST-07 ASIGNADA a un OPERARIO distinto del actor
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la tarea REPONER ST-07 sigue ASIGNADA

### Requirement: [CR2-W8] Solo se completa una tarea ASIGNADA
El sistema MUST rechazar con 409 y code `TRANSICION_INVALIDA` completar una tarea que no esté `ASIGNADA`: `PENDIENTE` (sin tomar), `HECHA` o `CANCELADA` (D-094). La tarea MUST conservar su estado.

#### Scenario: [US-116] CA5 [CR2-W8] u4 no puede completar una tarea PENDIENTE sin tomar
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]} con la tarea REPONER ST-07 PENDIENTE (sin tomar)
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la tarea REPONER ST-07 sigue PENDIENTE

#### Scenario: [US-116] CA6 [CR2-W8] u4 no puede completar una tarea HECHA
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]} con la tarea REPONER ST-07 HECHA
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la tarea REPONER ST-07 sigue HECHA

#### Scenario: [US-116] CA7 [CR2-W8] u4 no puede completar una tarea CANCELADA
- **WHEN** u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]} con la tarea REPONER ST-07 CANCELADA
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la tarea REPONER ST-07 sigue CANCELADA

### Requirement: [E1-R6] El listado marca la batería baja con el umbral compartido
El sistema MUST devolver en `GET /api/vehiculos` un patinete `DISPONIBLE` con batería menor que `bateriaMinimaPct` con `reservable=false` y `bateriaBaja=true`, y uno con batería igual a `bateriaMinimaPct` con `reservable=true` y `bateriaBaja=false` (D-005). El umbral MUST ser el mismo parámetro que usa E2-R5 al reservar.

#### Scenario: [US-117] CA1 [E1-R6] P-018 con batería 19 no es reservable
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con el estado semilla (P-018 DISPONIBLE en ST-07, batería 19)
- **THEN** responde 200 y P-018 reservable=false; P-018 bateriaBaja=true

#### Scenario: [US-117] CA2 [E1-R6] P-017 con batería 20 (límite) es reservable
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 con el estado semilla (P-017 DISPONIBLE en ST-06, batería 20)
- **THEN** responde 200 y P-017 reservable=true; P-017 bateriaBaja=false

### Requirement: [E1-R6] Un patinete recargado vuelve a ser reservable
El sistema MUST devolver en `GET /api/vehiculos` un patinete cuya tarea `RECARGAR` está `HECHA` (batería en `bateriaCompletaPct`) con `reservable=true` y `bateriaBaja=false` (D-005, D-094).

#### Scenario: [US-117] CA3 [E1-R6] P-018 recargado con batería 100 vuelve a ser reservable
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con la tarea RECARGAR P-018 completada (HECHA) y P-018 con batería 100 en ST-07
- **THEN** responde 200 y P-018 reservable=true; P-018 bateriaBaja=false
