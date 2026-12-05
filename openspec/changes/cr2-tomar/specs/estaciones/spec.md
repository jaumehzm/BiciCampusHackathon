## ADDED Requirements

### Requirement: [CR2-W7] El OPERARIO toma una tarea PENDIENTE
El sistema MUST ofrecer `POST /api/tareas/:id/tomar` al `OPERARIO` (sin cuerpo). Si la tarea está `PENDIENTE` y el operario tiene menos de `tareasAsignadasMax` tareas `ASIGNADA`, MUST responder 200 con la tarea en estado `ASIGNADA` y `asignadaA` igual al id del operario. El cupo cuenta solo las tareas `ASIGNADA` actuales del operario: una tarea `HECHA` MUST NOT contar y libera cupo (D-093).

#### Scenario: [US-110] CA1 [CR2-W7] u4 sin tareas toma la REPONER de ST-07
- **WHEN** u4 hace POST /api/tareas/{id}/tomar con la tarea REPONER ST-07 PENDIENTE y u4 con 0 tareas ASIGNADA
- **THEN** responde 200 y la tarea REPONER ST-07 pasa a ASIGNADA; asignadaA=u4

#### Scenario: [US-110] CA2 [CR2-W7] u4 con 2 tareas toma la tercera (límite)
- **WHEN** u4 hace POST /api/tareas/{id}/tomar con una tarea PENDIENTE y u4 con 2 tareas ASIGNADA (límite)
- **THEN** responde 200 y la tarea pasa a ASIGNADA; asignadaA=u4; tareas ASIGNADA de u4=3

#### Scenario: [US-110] CA4 [CR2-W7] u4 con una tarea HECHA recupera cupo y toma otra
- **WHEN** u4 hace POST /api/tareas/{id}/tomar con u4 con 3 tareas ASIGNADA, una de ellas completada a HECHA, y otra tarea PENDIENTE
- **THEN** responde 200 y la tarea pasa a ASIGNADA; asignadaA=u4; tareas ASIGNADA de u4=3

### Requirement: [CR2-W7] Cupo máximo de tareas asignadas por operario
El sistema MUST rechazar tomar una tarea `PENDIENTE` a un operario que ya tiene `tareasAsignadasMax` tareas `ASIGNADA`, con 409 y code `CUPO_OPERARIO`. La tarea MUST seguir `PENDIENTE` y el número de tareas `ASIGNADA` del operario MUST NOT cambiar.

#### Scenario: [US-110] CA3 [CR2-W7] u4 con 3 tareas no puede tomar una cuarta
- **WHEN** u4 hace POST /api/tareas/{id}/tomar con la tarea REPONER ST-07 PENDIENTE y u4 con 3 tareas ASIGNADA
- **THEN** responde 409 con code `CUPO_OPERARIO` y la tarea REPONER ST-07 sigue PENDIENTE; tareas ASIGNADA de u4=3

### Requirement: [CR2-W7] Solo el OPERARIO toma tareas
El sistema MUST responder 409 con code `ROL_NO_AUTORIZADO` en `POST /api/tareas/:id/tomar` a cualquier usuario cuyo rol no sea `OPERARIO`, incluidos `USUARIO` y `GESTOR`. La tarea MUST seguir `PENDIENTE`.

#### Scenario: [US-111] CA1 [CR2-W7] u1 USUARIO no puede tomar una tarea
- **WHEN** u1 con rol USUARIO hace POST /api/tareas/{id}/tomar con la tarea REPONER ST-07 PENDIENTE
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la tarea REPONER ST-07 sigue PENDIENTE

#### Scenario: [US-111] CA2 [CR2-W7] u5 GESTOR no puede tomar una tarea
- **WHEN** u5 con rol GESTOR hace POST /api/tareas/{id}/tomar con la tarea REPONER ST-07 PENDIENTE
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la tarea REPONER ST-07 sigue PENDIENTE

### Requirement: [CR2-W7] Solo se puede tomar una tarea PENDIENTE
El sistema MUST responder 409 con code `TRANSICION_INVALIDA` si el operario intenta tomar una tarea que no está `PENDIENTE` (`ASIGNADA`, `HECHA` o `CANCELADA`), también si ya está `ASIGNADA` al propio operario (D-093). La tarea MUST conservar su estado y su `asignadaA`.

#### Scenario: [US-111] CA3 [CR2-W7] u4 no puede tomar una tarea ya ASIGNADA
- **WHEN** u4 hace POST /api/tareas/{id}/tomar con la tarea REPONER ST-07 ASIGNADA a u4 y u4 con 1 tarea ASIGNADA
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la tarea REPONER ST-07 sigue ASIGNADA

#### Scenario: [US-111] CA4 [CR2-W7] u4 no puede tomar una tarea HECHA
- **WHEN** u4 hace POST /api/tareas/{id}/tomar con la tarea REPONER ST-07 HECHA y u4 con 0 tareas ASIGNADA
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la tarea REPONER ST-07 sigue HECHA

#### Scenario: [US-111] CA5 [CR2-W7] u4 no puede tomar una tarea CANCELADA
- **WHEN** u4 hace POST /api/tareas/{id}/tomar con la tarea REPONER ST-07 CANCELADA y u4 con 0 tareas ASIGNADA
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la tarea REPONER ST-07 sigue CANCELADA
