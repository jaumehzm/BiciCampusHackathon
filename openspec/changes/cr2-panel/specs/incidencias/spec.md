## ADDED Requirements

### Requirement: [CR2-W11] El panel muestra las tareas abiertas
El sistema MUST incluir en la respuesta 200 de `GET /api/panel` del GESTOR el campo `tareasAbiertas` (KPI "Tareas abiertas"): el número de tareas en estado `PENDIENTE` más las `ASIGNADA`. Las tareas `HECHA` y `CANCELADA` MUST NOT contarse. Sin tareas abiertas, `tareasAbiertas` MUST ser 0 (D-096). El rol (solo GESTOR, 409 `ROL_NO_AUTORIZADO`) y el resto de indicadores no cambian.

#### Scenario: [US-118] CA1 [CR2-W11] el panel muestra 3 tareas abiertas tras ejecutar el proceso con la semilla
- **WHEN** u4 ejecuta POST /api/rebalanceo/ejecutar una vez con el estado semilla y X-Reloj 2026-12-01T09:00 (3 tareas PENDIENTE: RECARGAR P-018, P-019, P-020) y u5 hace GET /api/panel
- **THEN** responde 200 con tareasAbiertas=3 (KPI Tareas abiertas=3)

#### Scenario: [US-118] CA2 [CR2-W11] las tareas HECHA y CANCELADA no cuentan como abiertas
- **WHEN** hay 1 tarea PENDIENTE, 2 ASIGNADA, 1 HECHA y 1 CANCELADA y u5 hace GET /api/panel
- **THEN** responde 200 con tareasAbiertas=3 (KPI Tareas abiertas=3)

### Requirement: [CR2-W11] Tiempo medio de resolución de las tareas HECHA
El sistema MUST incluir en la respuesta 200 de `GET /api/panel` del GESTOR el campo `tiempoMedioResolucionMin` (KPI "Tiempo medio de resolución"): la media, en minutos, del tiempo entre `creadaEn` y `hechaEn` de las tareas `HECHA` de la ventana de 7 días, redondeada hacia arriba (D-096, D-075). Las tareas `PENDIENTE`, `ASIGNADA` y `CANCELADA` MUST NOT contarse. Sin tareas `HECHA` en la ventana, `tiempoMedioResolucionMin` MUST ser 0 (D-096).

#### Scenario: [US-118] CA3 [CR2-W11] tiempo medio de 30, 60 y 90 minutos es 60
- **WHEN** hay 3 tareas HECHA en los últimos 7 días con 30, 60 y 90 minutos entre creadaEn y hechaEn y u5 hace GET /api/panel
- **THEN** responde 200 con tiempoMedioResolucionMin=60 (KPI Tiempo medio de resolución=60 minutos)

#### Scenario: [US-118] CA5 [CR2-W11] tiempo medio de tareas completadas a las 09:30 y 10:00 es 45
- **WHEN** el proceso se ejecutó el 2026-12-01 09:00 (tareas creadas a las 09:00), dos de sus tareas se completaron a las 09:30 y a las 10:00 (HECHA) y u5 hace GET /api/panel con X-Reloj 2026-12-01T10:00
- **THEN** responde 200 con tiempoMedioResolucionMin=45 (KPI Tiempo medio de resolución=45 minutos)

#### Scenario: [US-118] CA6 [CR2-W11] sin tareas HECHA el tiempo medio es 0
- **WHEN** no hay ninguna tarea HECHA en los últimos 7 días y u5 hace GET /api/panel
- **THEN** responde 200 con tiempoMedioResolucionMin=0 (KPI Tiempo medio de resolución=0 minutos)

### Requirement: [CR2-W11] La ventana del tiempo medio es móvil, de 7 días
El sistema MUST contar en `tiempoMedioResolucionMin` solo las tareas `HECHA` cuyo `hechaEn` es posterior al reloj menos 168 horas (ventana móvil de 7 días, D-096, D-054). Una tarea `HECHA` hace más de 7 días MUST NOT contarse, aunque se creara antes. La comparación MUST hacerse por instante y no como texto.

#### Scenario: [US-118] CA4 [CR2-W11] una tarea HECHA hace 8 días queda fuera de la ventana
- **WHEN** hay una tarea HECHA hace 6 días con 30 minutos entre creadaEn y hechaEn, una tarea HECHA hace 8 días con 90 minutos y u5 hace GET /api/panel
- **THEN** responde 200 con tiempoMedioResolucionMin=30 (KPI Tiempo medio de resolución=30 minutos)

## MODIFIED Requirements

### Requirement: [E4-PANEL] El panel muestra los indicadores de la flota
El sistema MUST responder 200 a `GET /api/panel` del GESTOR con `disponibilidad`, `vehiculosDisponibles`, `vehiculosOperativos`, `viajesHoy`, `ingresosHoy` (en céntimos, D-000), `incidenciasAbiertas` (`{ total, grave, leve }`, con las ABIERTA y EN_REPARACION), `top3` (D-045, D-036), `tareasAbiertas` y `tiempoMedioResolucionMin` ([CR2-W11], D-096). Con el estado semilla y el reloj a 2026-12-01 09:10 la respuesta MUST ser la de un día sin actividad, sin tareas abiertas y con tiempo medio de resolución 0.

#### Scenario: [US-60] CA1 [E4-PANEL] u5 ve el panel con el estado semilla
- **WHEN** el estado es el semilla, el reloj marca 2026-12-01 09:10 y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=100,0 % (79 de 79); viajesHoy=0; ingresosHoy=0; incidenciasAbiertas=1 (GRAVE=1; LEVE=0); top3=[]; tareasAbiertas=0; tiempoMedioResolucionMin=0
