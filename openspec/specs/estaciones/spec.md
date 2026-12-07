# estaciones Specification

## Purpose

TBD - created by archiving change e1-estaciones. Update Purpose after archive.

## Requirements

### Requirement: [E1-R1] Solo se listan las estaciones activas
El sistema MUST listar con `GET /api/estaciones` solo las estaciones con `activa = true`, con `bicisDisponibles`, `patinetesDisponibles`, `docksLibres` y `semaforo` (D-030). `GET /api/estaciones/:id` MUST devolver la ficha con sus vehículos, y 404 `NO_ENCONTRADO` si la estación no existe o está inactiva (D-003, D-033). `GET /api/vehiculos` MUST excluir los vehículos de estaciones inactivas y responder 404 `NO_ENCONTRADO` con el `estacionId` de una inactiva.

#### Scenario: [US-1] CA1 [E1-R1] u1 lista 8 estaciones y ST-09 no aparece
- **WHEN** u1 hace GET /api/estaciones con la semilla E1 sin cambios
- **THEN** responde 200 con total=8; ST-09 ausente; ST-01 bicisDisponibles=10; ST-01 patinetesDisponibles=4; ST-01 docksLibres=2; ST-01 semaforo=NORMAL

#### Scenario: [US-1] CA2 [E1-R1] u1 consulta ST-09 inactiva y da NO_ENCONTRADO
- **WHEN** u1 hace GET /api/estaciones/ST-09 con ST-09 con activa=false
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-1] CA3 [E1-R1] u1 consulta ST-99 inexistente y da NO_ENCONTRADO
- **WHEN** u1 hace GET /api/estaciones/ST-99 y no existe ST-99
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-1] CA4 [E1-R1] u1 ve la ficha de ST-01 con 14 vehículos
- **WHEN** u1 hace GET /api/estaciones/ST-01 con ST-01 activa=true y 14 vehículos
- **THEN** responde 200 con vehiculos=14 (B-001 a B-010; P-001 a P-004)

#### Scenario: [US-1] CA5 [E1-R1] u1 no ve B-001 en la lista si su estación ST-09 está inactiva
- **WHEN** u1 hace GET /api/vehiculos con B-001 DISPONIBLE asignado a ST-09 (activa=false) y el resto de la semilla igual
- **THEN** responde 200 con B-001 ausente; total=79

#### Scenario: [US-1] CA6 [E1-R1] u1 busca vehículos de ST-09 inactiva y da NO_ENCONTRADO
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-09 con ST-09 con activa=false
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-1] CA7 [E1-R1] u1 lista 7 estaciones cuando ST-01 pasa a inactiva
- **WHEN** u1 hace GET /api/estaciones con ST-01 pasada a activa=false y el resto de la semilla igual
- **THEN** responde 200 con total=7; ST-01 ausente; ST-09 ausente

### Requirement: [E1-R2] Docks libres de una estación
El sistema MUST calcular `docksLibres = max(0, capacidad - vehículos presentes)` (D-007), con presentes los vehículos de la estación `DISPONIBLE`, `RESERVADO` o `AVERIADO`. Un `EN_USO` y un `FUERA_DE_ESTACION` MUST NOT contar, porque su `estacionId` es null (D-051); al recogerlo hacia una estación sí ocupa dock. El `max(0, ...)` es solo defensivo (D-032) y no lleva escenario.

#### Scenario: [US-2] CA1 [E1-R2] u1 ve 2 docks libres en ST-01 en la semilla
- **WHEN** u1 hace GET /api/estaciones/ST-01 con la semilla E1 sin cambios
- **THEN** responde 200 con docksLibres=2 (16 - 14)

#### Scenario: [US-2] CA2 [E1-R2] u1 ve 9 docks libres en ST-08 con B-060 AVERIADO
- **WHEN** u1 hace GET /api/estaciones/ST-08 con B-060 AVERIADO en ST-08 (capacidad 16; 5 bicis y 2 patinetes presentes)
- **THEN** responde 200 con docksLibres=9 (16 - 7); bicisDisponibles=4; patinetesDisponibles=2

#### Scenario: [US-2] CA3 [E1-R2] u1 ve 6 docks libres en ST-07 en la semilla
- **WHEN** u1 hace GET /api/estaciones/ST-07 con la semilla E1 sin cambios
- **THEN** responde 200 con docksLibres=6 (12 - 6)

#### Scenario: [US-2] CA4 [E1-R2] u1 ve B-001 RESERVADO ocupando dock en ST-01
- **WHEN** u1 hace GET /api/estaciones/ST-01 con B-001 RESERVADO por u1 en ST-01
- **THEN** responde 200 con docksLibres=2; bicisDisponibles=9

#### Scenario: [US-2] CA5 [E1-R2] u1 ve un dock liberado en ST-01 con B-001 EN_USO
- **WHEN** u1 hace GET /api/estaciones/ST-01 con B-001 EN_USO con estacionId=null y ST-01 con 13 vehículos presentes
- **THEN** responde 200 con docksLibres=3 (16 - 13); bicisDisponibles=9

#### Scenario: [US-2] CA6 [E1-R2] u1 ve 0 docks libres en ST-01 con 16 vehículos
- **WHEN** u1 hace GET /api/estaciones/ST-01 con ST-01 (capacidad 16) con 16 vehículos presentes (2 añadidos con la db del arnés dentro del test)
- **THEN** responde 200 con docksLibres=0 (16 - 16)

#### Scenario: [US-2] CA7 [E1-R2] u1 ve 6 docks libres en ST-01 con los 4 patinetes EN_USO
- **WHEN** u1 hace GET /api/estaciones/ST-01 con los 4 patinetes de ST-01 EN_USO
- **THEN** responde 200 con docksLibres=6; patinetesDisponibles=0; bicisDisponibles=10

#### Scenario: [US-2] CA8 [E1-R2] u1 devuelve P-017 en Z-01 y ST-06 queda con 4 docks libres
- **WHEN** P-017 está EN_USO desde 09:40 (origen ST-06), ST-06 tiene capacidad 16 con 12 vehículos presentes y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
- **THEN** responde 200 y ST-06 docksLibres=4 (P-017 FUERA_DE_ESTACION no ocupa dock)

#### Scenario: [US-2] CA9 [E1-R2] u1 devuelve P-017 en ST-06 y queda con 3 docks libres
- **WHEN** P-017 está EN_USO desde 09:40 (origen ST-06), ST-06 tiene capacidad 16 con 12 vehículos presentes y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-06}
- **THEN** responde 200 y ST-06 docksLibres=3

#### Scenario: [US-2] CA10 [E1-R2] u4 recoge P-017 en ST-02 y queda con 2 docks libres
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01, ST-02 tiene capacidad 14 con 11 vehículos presentes y u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
- **THEN** responde 200 y ST-02 docksLibres=2

### Requirement: [E1-R3] Bicis y patinetes disponibles por estación
El sistema MUST calcular `bicisDisponibles` y `patinetesDisponibles` contando solo los vehículos de la estación en estado `DISPONIBLE`. Un patinete `DISPONIBLE` con batería menor que `bateriaMinimaPct` MUST contarse en `patinetesDisponibles` (D-008). Los vehículos `RESERVADO`, `AVERIADO`, `EN_USO` y `FUERA_DE_ESTACION` MUST NOT contarse; un patinete recogido hacia la estación vuelve a ser `DISPONIBLE` y MUST contarse aunque su batería sea baja.

#### Scenario: [US-3] CA1 [E1-R3] u1 ve ST-08 con B-060 AVERIADO sin contarla
- **WHEN** u1 hace GET /api/estaciones/ST-08 con B-060 AVERIADO en ST-08
- **THEN** responde 200 con bicisDisponibles=4; patinetesDisponibles=2

#### Scenario: [US-3] CA2 [E1-R3] u1 ve P-018 con batería 19 contado en ST-07
- **WHEN** u1 hace GET /api/estaciones/ST-07 con P-018 DISPONIBLE, batería 19 en ST-07 y bateria_min=20
- **THEN** responde 200 con patinetesDisponibles=1; bicisDisponibles=5

#### Scenario: [US-3] CA3 [E1-R3] u1 ve P-001 RESERVADO sin contarlo en ST-01
- **WHEN** u1 hace GET /api/estaciones/ST-01 con P-001 RESERVADO en ST-01
- **THEN** responde 200 con patinetesDisponibles=3; docksLibres=2

#### Scenario: [US-3] CA4 [E1-R3] u1 ve P-001 AVERIADO sin contarlo en ST-01
- **WHEN** u1 hace GET /api/estaciones/ST-01 con P-001 AVERIADO en ST-01
- **THEN** responde 200 con patinetesDisponibles=3; docksLibres=2

#### Scenario: [US-3] CA5 [E1-R3] u1 ve P-001 EN_USO sin contarlo y con un dock más libre
- **WHEN** u1 hace GET /api/estaciones/ST-01 con P-001 EN_USO con estacionId=null
- **THEN** responde 200 con patinetesDisponibles=3; docksLibres=3

#### Scenario: [US-3] CA6 [E1-R3] u1 ve ST-06 con 2 patinetes disponibles tras la devolución libre de P-017
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 tras venir de ST-06 (P-015 y P-016 DISPONIBLE) y u1 hace GET /api/estaciones/ST-06
- **THEN** responde 200 y patinetesDisponibles=2

#### Scenario: [US-3] CA7 [E1-R3] u4 recoge P-017 y ST-02 cuenta 4 patinetes disponibles
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01, ST-02 tiene P-005, P-006 y P-007 DISPONIBLE (bateria_min=20) y u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
- **THEN** responde 200 y ST-02 patinetesDisponibles=4 (P-017 DISPONIBLE con batería 17 cuenta)

### Requirement: [E1-R5] Buscar vehículos por tipo y estación
El sistema MUST listar con `GET /api/vehiculos` los vehículos de una estación activa y los `FUERA_DE_ESTACION`, con `{ total, vehiculos }`, y combinar con AND los filtros `tipo`, `estacionId`, `bateriaMin` y `estado` (D-009, D-051). Un EN_USO MUST NOT aparecer y un FUERA_DE_ESTACION MUST NOT aparecer al filtrar por `estacionId`. Si `estacionId` no existe, MUST responder 404 `NO_ENCONTRADO`.

#### Scenario: [US-5] CA1 [E1-R5] u1 lista 80 vehículos incluido B-060 AVERIADO
- **WHEN** u1 hace GET /api/vehiculos con la semilla E1 sin cambios
- **THEN** responde 200 con total=80; incluye B-060 AVERIADO

#### Scenario: [US-5] CA2 [E1-R5] u1 filtra 60 bicis por tipo BICI
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI con la semilla E1 sin cambios
- **THEN** responde 200 con total=60; ids=B-001 a B-060

#### Scenario: [US-5] CA3 [E1-R5] u1 filtra 20 patinetes por tipo PATINETE
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE con la semilla E1 sin cambios
- **THEN** responde 200 con total=20; ids=P-001 a P-020

#### Scenario: [US-5] CA4 [E1-R5] u1 filtra 6 vehículos de ST-07
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-07 con la semilla E1 sin cambios
- **THEN** responde 200 con total=6; ids=B-051 a B-055 y P-018

#### Scenario: [US-5] CA5 [E1-R5] u1 busca en ST-99 inexistente y da NO_ENCONTRADO
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-99 y no existe ST-99
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-5] CA6 [E1-R5] u1 combina tipo, estación y batería 90 en ST-01
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-01&bateriaMin=90 con la semilla E1 sin cambios
- **THEN** responde 200 con total=3; ids=P-001, P-002, P-003; P-004 (batería 88) ausente

#### Scenario: [US-5] CA7 [E1-R5] u1 no encuentra patinetes con batería 20 en ST-07
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07&bateriaMin=20 con la semilla E1 sin cambios (P-018 en ST-07 con batería 19)
- **THEN** responde 200 con total=0; lista vacía

#### Scenario: [US-5] CA8 [E1-R5] u1 filtra PATINETE y FUERA_DE_ESTACION y ve P-017
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?tipo=PATINETE&estado=FUERA_DE_ESTACION
- **THEN** responde 200 y lista con P-017

#### Scenario: [US-5] CA9 [E1-R5] u1 filtra por estacionId=ST-06 y no ve P-017
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estacionId=ST-06
- **THEN** responde 200 y la lista no incluye P-017

### Requirement: [E1-R5] Buscar solo vehículos disponibles
El sistema MUST aceptar el filtro `soloDisponibles` en `GET /api/vehiculos`: con `true` MUST devolver solo vehículos DISPONIBLES; con `false` u omitido MUST devolver también los RESERVADO, AVERIADO y FUERA_DE_ESTACION (D-009, D-051). Un vehículo FUERA_DE_ESTACION MUST NOT contar como disponible: no aparece con `soloDisponibles=true` ni con `estado=DISPONIBLE`. El filtro MUST combinarse con `tipo`, `estacionId` y `bateriaMin`. Un vehículo EN_USO MUST NOT aparecer en ningún caso (D-009, D-034).

#### Scenario: [US-6] CA1 [E1-R5] u1 excluye B-060 AVERIADO con soloDisponibles=true
- **WHEN** u1 hace GET /api/vehiculos?soloDisponibles=true con B-060 AVERIADO
- **THEN** responde 200 con total=79; B-060 ausente

#### Scenario: [US-6] CA2 [E1-R5] u1 incluye B-060 AVERIADO con soloDisponibles=false
- **WHEN** u1 hace GET /api/vehiculos?soloDisponibles=false con B-060 AVERIADO
- **THEN** responde 200 con total=80; B-060 presente

#### Scenario: [US-6] CA3 [E1-R5] u1 excluye P-002 RESERVADO con soloDisponibles=true
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&soloDisponibles=true con P-002 RESERVADO
- **THEN** responde 200 con total=19; P-002 ausente

#### Scenario: [US-6] CA4 [E1-R5] u1 incluye P-002 RESERVADO sin soloDisponibles
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE con P-002 RESERVADO
- **THEN** responde 200 con total=20; P-002 presente

#### Scenario: [US-6] CA5 [E1-R5] u1 no ve P-001 EN_USO sin estación
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE con P-001 EN_USO con estacionId=null
- **THEN** responde 200 con total=19; P-001 ausente

#### Scenario: [US-6] CA6 [E1-R5] u1 busca disponibles en ST-08 sin B-060 AVERIADO
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-08&soloDisponibles=true con B-060 AVERIADO en ST-08
- **THEN** responde 200 con total=6; ids=B-056 a B-059, P-019, P-020; B-060 ausente

#### Scenario: [US-6] CA7 [E1-R5] u1 busca bicis disponibles en ST-08 sin B-060 AVERIADO
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI&estacionId=ST-08&soloDisponibles=true con B-060 AVERIADO en ST-08
- **THEN** responde 200 con total=4; ids=B-056 a B-059

#### Scenario: [US-6] CA8 [E1-R5] u1 excluye P-017 RESERVADO con batería 20 y soloDisponibles=true
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20&soloDisponibles=true con P-017 RESERVADO, batería 20
- **THEN** responde 200 con total=16; ids=P-001 a P-016; P-017 ausente

#### Scenario: [US-6] CA9 [E1-R5] u1 filtra estado=DISPONIBLE y no ve P-017 FUERA_DE_ESTACION
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01, el resto de la semilla E1 sin cambios y u1 hace GET /api/vehiculos?estado=DISPONIBLE
- **THEN** responde 200 y la lista no incluye P-017

#### Scenario: [US-6] CA10 [E1-R5] u1 usa soloDisponibles=true y no ve P-017 FUERA_DE_ESTACION
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?soloDisponibles=true
- **THEN** responde 200 y la lista no incluye P-017

### Requirement: [E1-R5] Filtrar vehículos por batería mínima
El sistema MUST aceptar el filtro entero `bateriaMin` (0 a 100) en `GET /api/vehiculos` y MUST devolver solo los vehículos con batería mayor o igual que `bateriaMin` (límite inclusivo). Las bicis no tienen batería y MUST quedar excluidas siempre que se indique `bateriaMin`, también con 0 (D-009). `bateriaMin` es un filtro del usuario y MUST NOT leerse de `bateriaMinimaPct`.

#### Scenario: [US-7] CA1 [E1-R5] u1 filtra patinetes con batería 20 y obtiene 17
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20 con la semilla E1 sin cambios
- **THEN** responde 200 con total=17; ids=P-001 a P-017; excluye P-018, P-019, P-020

#### Scenario: [US-7] CA2 [E1-R5] u1 filtra bicis con batería 50 y obtiene lista vacía
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI&bateriaMin=50 con la semilla E1 sin cambios
- **THEN** responde 200 con total=0; lista vacía

#### Scenario: [US-7] CA3 [E1-R5] u1 filtra con bateriaMin=19 y entra P-018
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=19 con la semilla E1 sin cambios (límite bateriaMin igual a la batería de P-018)
- **THEN** responde 200 con total=18; ids=P-001 a P-018

#### Scenario: [US-7] CA4 [E1-R5] u1 filtra con bateriaMin=20 y entra P-017
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20 con la semilla E1 sin cambios (límite bateriaMin igual a la batería de P-017)
- **THEN** responde 200 con total=17; incluye P-017 (batería 20)

#### Scenario: [US-7] CA5 [E1-R5] u1 filtra con bateriaMin=21 y sale P-017
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=21 con la semilla E1 sin cambios
- **THEN** responde 200 con total=16; ids=P-001 a P-016; P-017 ausente

#### Scenario: [US-7] CA6 [E1-R5] u1 filtra con bateriaMin=0 y solo salen patinetes
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=0 con la semilla E1 sin cambios (extremo inferior)
- **THEN** responde 200 con total=20; solo patinetes P-001 a P-020; sin bicis

#### Scenario: [US-7] CA7 [E1-R5] u1 filtra con bateriaMin=100 y solo sale P-001
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=100 con la semilla E1 sin cambios (extremo superior)
- **THEN** responde 200 con total=1; ids=P-001

#### Scenario: [US-7] CA8 [E1-R5] u1 filtra con bateriaMin=50 y salen 13 patinetes
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=50 con la semilla E1 sin cambios
- **THEN** responde 200 con total=13; ids=P-001 a P-013; sin bicis

### Requirement: [E1-R4] Semáforo de ocupación de una estación
El sistema MUST devolver en la ficha (`GET /api/estaciones/:id`) y en el listado (`GET /api/estaciones`) el campo `semaforo` con valor `VACIA`, `NORMAL` o `LLENA` (D-030). `semaforo` MUST ser `LLENA` si `docksLibres` es 0, aunque no haya vehículos `DISPONIBLE` (LLENA gana a VACIA). Si no, MUST ser `VACIA` si no hay ningún vehículo `DISPONIBLE` en la estación. En cualquier otro caso MUST ser `NORMAL`.

#### Scenario: [US-4] CA1 [E1-R4] u1 ve ST-01 NORMAL en la semilla
- **WHEN** u1 hace GET /api/estaciones/ST-01 con la semilla E1 sin cambios (ST-01: 14 DISPONIBLES, docksLibres=2)
- **THEN** responde 200 con semaforo=NORMAL

#### Scenario: [US-4] CA2 [E1-R4] u1 ve ST-05 VACIA con sus 8 vehículos EN_USO
- **WHEN** u1 hace GET /api/estaciones/ST-05 con los 8 vehículos de ST-05 EN_USO
- **THEN** responde 200 con semaforo=VACIA; docksLibres=12; bicisDisponibles=0; patinetesDisponibles=0

#### Scenario: [US-4] CA3 [E1-R4] u1 ve ST-07 VACIA sin vehículos DISPONIBLES
- **WHEN** u1 hace GET /api/estaciones/ST-07 con P-018 RESERVADO y B-051 a B-055 AVERIADOS en ST-07 (ningún DISPONIBLE)
- **THEN** responde 200 con semaforo=VACIA; docksLibres=6

#### Scenario: [US-4] CA4 [E1-R4] u1 ve ST-07 NORMAL con una sola bici DISPONIBLE
- **WHEN** u1 hace GET /api/estaciones/ST-07 con B-052 a B-055 y P-018 EN_USO y B-051 DISPONIBLE
- **THEN** responde 200 con semaforo=NORMAL; bicisDisponibles=1; patinetesDisponibles=0; docksLibres=11

#### Scenario: [US-4] CA5 [E1-R4] u1 ve ST-01 LLENA con 16 vehículos presentes
- **WHEN** u1 hace GET /api/estaciones/ST-01 con ST-01 (capacidad 16) con 16 vehículos presentes, 14 DISPONIBLES (2 añadidos con la db del arnés dentro del test)
- **THEN** responde 200 con semaforo=LLENA; docksLibres=0

#### Scenario: [US-4] CA6 [E1-R4] u1 ve ST-01 NORMAL con 15 vehículos y 1 dock libre
- **WHEN** u1 hace GET /api/estaciones/ST-01 con ST-01 (capacidad 16) con 15 vehículos presentes, DISPONIBLES (docksLibres=1)
- **THEN** responde 200 con semaforo=NORMAL; docksLibres=1

#### Scenario: [US-4] CA7 [E1-R4] u1 ve ST-08 LLENA sin vehículos DISPONIBLES
- **WHEN** u1 hace GET /api/estaciones/ST-08 con ST-08 (capacidad 16) con 16 vehículos presentes, todos RESERVADO o AVERIADO (ninguno DISPONIBLE)
- **THEN** responde 200 con semaforo=LLENA; docksLibres=0; bicisDisponibles=0; patinetesDisponibles=0

### Requirement: [E1-R6] Batería baja de los patinetes
El sistema MUST incluir en cada vehículo de `GET /api/vehiculos` y en `vehiculos` de `GET /api/estaciones/:id` el campo booleano `bateriaBaja` (D-010). `bateriaBaja` MUST ser true en un patinete con batería menor que `bateriaMinimaPct`, en cualquier estado (D-013), y false en un patinete con batería igual o mayor y en una bici (D-005). Un patinete con `bateriaBaja` en estado `DISPONIBLE` MUST seguir listándose con `reservable=false`.

#### Scenario: [US-10] CA1 [E1-R6] u1 ve P-018 con batería 19 no reservable y con bateriaBaja
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con P-018 DISPONIBLE, batería 19 en ST-07 y bateria_min=20
- **THEN** responde 200 con P-018 presente; P-018 reservable=false; P-018 bateriaBaja=true

#### Scenario: [US-10] CA2 [E1-R6] u1 ve P-017 con batería 20 reservable en el límite
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 con P-017 DISPONIBLE, batería 20 en ST-06 (límite) y bateria_min=20
- **THEN** responde 200 con P-017 reservable=true; P-017 bateriaBaja=false

#### Scenario: [US-10] CA3 [E1-R6] u1 ve P-016 con batería 40 reservable
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 con P-016 DISPONIBLE, batería 40 en ST-06 y bateria_min=20
- **THEN** responde 200 con P-016 reservable=true; P-016 bateriaBaja=false

#### Scenario: [US-10] CA4 [E1-R6] u1 ve P-019 y P-020 con batería baja en la ficha de ST-08
- **WHEN** u1 hace GET /api/estaciones/ST-08 con P-019 batería 10 y P-020 batería 5 en ST-08 y bateria_min=20
- **THEN** responde 200 con P-019 reservable=false; P-019 bateriaBaja=true; P-020 reservable=false; P-020 bateriaBaja=true

#### Scenario: [US-10] CA5 [E1-R6] u1 ve P-018, P-019 y P-020 con batería baja al filtrar bateriaMin=0
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=0 con la semilla E1 sin cambios y bateria_min=20
- **THEN** responde 200 con P-018, P-019 y P-020 presentes con reservable=false y bateriaBaja=true

### Requirement: [E1-R6] Vehículo reservable según su estado y su batería
El sistema MUST incluir en cada vehículo de `GET /api/vehiculos` y en `vehiculos` de `GET /api/estaciones/:id` el campo booleano `reservable` (D-010). `reservable` MUST ser true solo si el vehículo está `DISPONIBLE` y es una bici o un patinete con batería igual o mayor que `bateriaMinimaPct` (D-005). Un vehículo `RESERVADO` o `AVERIADO` MUST tener `reservable=false` con cualquier batería.

#### Scenario: [US-11] CA1 [E1-R6] u1 ve B-001 DISPONIBLE reservable sin batería baja
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI con B-001 DISPONIBLE (bici)
- **THEN** responde 200 con B-001 reservable=true; B-001 bateriaBaja=false

#### Scenario: [US-11] CA2 [E1-R6] u1 ve B-060 AVERIADO no reservable
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI con B-060 AVERIADO (bici)
- **THEN** responde 200 con B-060 reservable=false; B-060 bateriaBaja=false

#### Scenario: [US-11] CA3 [E1-R6] u1 ve P-001 RESERVADO con batería 100 no reservable
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE con P-001 RESERVADO, batería 100 y bateria_min=20
- **THEN** responde 200 con P-001 reservable=false; P-001 bateriaBaja=false

#### Scenario: [US-11] CA4 [E1-R6] u1 ve P-018 AVERIADO con batería 19 no reservable y con bateriaBaja
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con P-018 AVERIADO, batería 19 y bateria_min=20
- **THEN** responde 200 con P-018 reservable=false; P-018 bateriaBaja=true

#### Scenario: [US-11] CA5 [E1-R6] u1 ve P-018 RESERVADO con batería 19 no reservable y con bateriaBaja
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con P-018 RESERVADO, batería 19 y bateria_min=20
- **THEN** responde 200 con P-018 reservable=false; P-018 bateriaBaja=true

#### Scenario: [US-11] CA6 [E1-R6] u1 ve P-018 reservable tras resolver incidencia BATERIA
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con P-018 DISPONIBLE con batería 100 tras resolver una incidencia BATERIA (E4-R11) y bateria_min=20
- **THEN** responde 200 con P-018 reservable=true; P-018 bateriaBaja=false

#### Scenario: [US-11] CA7 [E1-R6] u1 ve P-017 no reservable tras devolverse con batería 19
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 con P-017 DISPONIBLE con batería 19 tras devolverse un viaje de 3 minutos desde batería 20 (E2-R11) y bateria_min=20
- **THEN** responde 200 con P-017 reservable=false; P-017 bateriaBaja=true

### Requirement: [E1-R5] Rechazar parámetros de búsqueda inválidos
El sistema MUST responder 422 con code `PARAMETRO_INVALIDO` en `GET /api/vehiculos` cuando `bateriaMin` no es un entero de 0 a 100, cuando `tipo` no es BICI ni PATINETE, cuando `soloDisponibles` no es `true` ni `false` o cuando `estado` no es DISPONIBLE, RESERVADO, AVERIADO ni FUERA_DE_ESTACION (D-009, D-001, D-051). Si además `estacionId` no existe, el 422 MUST ganar al 404 `NO_ENCONTRADO` (D-013).

#### Scenario: [US-8] CA1 [E1-R5] u1 usa bateriaMin=101 y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=101 con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA2 [E1-R5] u1 usa bateriaMin=-1 y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=-1 con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA3 [E1-R5] u1 usa bateriaMin=abc y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=abc con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA4 [E1-R5] u1 usa bateriaMin=50.5 y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=50.5 con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA5 [E1-R5] u1 usa tipo=DRON y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?tipo=DRON con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA6 [E1-R5] u1 usa soloDisponibles=si y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?soloDisponibles=si con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA7 [E1-R5] u1 usa tipo=DRON con ST-99 y gana PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?tipo=DRON&estacionId=ST-99 y no existe ST-99
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA8 [E1-R5] u1 usa estado=XYZ con ST-99 y gana PARAMETRO_INVALIDO
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01, ST-99 no existe y u1 hace GET /api/vehiculos?estado=XYZ&estacionId=ST-99
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

### Requirement: [E1-R5] Rechazar tipo en minúsculas y parámetros vacíos
El sistema MUST responder 422 con code `PARAMETRO_INVALIDO` en `GET /api/vehiculos` cuando `tipo` viene en minúsculas, igual que un tipo desconocido, y cuando `bateriaMin` o `estacionId` están presentes pero vacíos (D-031, D-009).

#### Scenario: [US-9] CA1 [E1-R5] u1 usa tipo=bici en minúsculas y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?tipo=bici con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-9] CA2 [E1-R5] u1 usa bateriaMin vacío y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin= con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-9] CA3 [E1-R5] u1 usa estacionId vacío y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?estacionId= con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

### Requirement: [E1-R7] Orden estable de estaciones y vehículos
El sistema MUST devolver siempre en el mismo orden `GET /api/estaciones`, `GET /api/vehiculos` y los `vehiculos` de `GET /api/estaciones/:id`. Las estaciones MUST ordenarse por nombre con `localeCompare(nombre, 'es', { sensitivity: 'base' })` (D-011) y, si empatan, por id. Los vehículos MUST ordenarse por id en orden natural: primero el prefijo (B antes que P) y después la parte numérica (D-012). Los filtros no alteran el criterio de orden.

#### Scenario: [US-12] CA1 [E1-R7] u1 ve las estaciones ordenadas por nombre con Acceso Camino de Vera primero
- **WHEN** u1 hace GET /api/estaciones con la semilla E1 sin cambios
- **THEN** responde 200 con orden=ST-08, ST-01, ST-06, ST-02, ST-07, ST-05, ST-04, ST-03 (Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF)

#### Scenario: [US-12] CA2 [E1-R7] u1 ve los vehículos de B-001 a B-060 y después P-001 a P-020
- **WHEN** u1 hace GET /api/vehiculos con la semilla E1 sin cambios
- **THEN** responde 200 con orden=B-001 a B-060 y después P-001 a P-020

#### Scenario: [US-12] CA3 [E1-R7] u1 ve los vehículos de la ficha de ST-01 en orden
- **WHEN** u1 hace GET /api/estaciones/ST-01 con la semilla E1 sin cambios
- **THEN** responde 200 con vehiculos en orden=B-001 a B-010 y después P-001 a P-004

#### Scenario: [US-12] CA4 [E1-R7] u1 ve los vehículos de ST-07 en orden
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-07 con la semilla E1 sin cambios
- **THEN** responde 200 con orden=B-051, B-052, B-053, B-054, B-055, P-018

#### Scenario: [US-12] CA5 [E1-R7] u1 ve ST-01 antes que ST-10 con el mismo nombre Ágora
- **WHEN** u1 hace GET /api/estaciones y se añade ST-10 activa de nombre Ágora
- **THEN** responde 200 con ST-01 antes que ST-10 (mismo nombre, desempate por id)

#### Scenario: [US-12] CA6 [E1-R7] u1 ve los patinetes filtrados de P-001 a P-017 en orden
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20 con la semilla E1 sin cambios
- **THEN** responde 200 con orden=P-001 a P-017

### Requirement: [CR1-C1] Consultar las zonas de devolución
El sistema MUST exponer `GET /api/zonas` a cualquier rol (u1 a u5), que responde 200 con `{ total, zonas }` ordenadas por id y cada zona con `id`, `nombre` y `tipo` (`LIBRE` o `PROHIBIDA`) (D-052). La semilla CR1 MUST incluir Z-01 "Explanada del Ágora" `LIBRE`, Z-02 "Paseo peatonal del Rectorado" `PROHIBIDA` y Z-03 "Aparcamiento ETSID" `LIBRE`.

#### Scenario: [US-119] CA1 [CR1-C1] u5 ve Z-01 Explanada del Ágora de tipo LIBRE
- **WHEN** la semilla CR1 está cargada y u5 hace GET /api/zonas
- **THEN** responde 200 y Z-01 nombre=Explanada del Ágora; Z-01 tipo=LIBRE

#### Scenario: [US-119] CA2 [CR1-C1] u5 ve Z-02 Paseo peatonal del Rectorado de tipo PROHIBIDA
- **WHEN** la semilla CR1 está cargada y u5 hace GET /api/zonas
- **THEN** responde 200 y Z-02 nombre=Paseo peatonal del Rectorado; Z-02 tipo=PROHIBIDA

#### Scenario: [US-119] CA3 [CR1-C1] u5 ve Z-03 Aparcamiento ETSID de tipo LIBRE
- **WHEN** la semilla CR1 está cargada y u5 hace GET /api/zonas
- **THEN** responde 200 y Z-03 nombre=Aparcamiento ETSID; Z-03 tipo=LIBRE

#### Scenario: [US-119] CA4 [CR1-C1] u1 con rol USUARIO ve la lista Z-01, Z-02 y Z-03
- **WHEN** u1 tiene rol USUARIO, la semilla CR1 está cargada y u1 hace GET /api/zonas
- **THEN** responde 200 con lista con Z-01, Z-02 y Z-03

#### Scenario: [US-119] CA5 [CR1-C1] u4 con rol OPERARIO ve la lista Z-01, Z-02 y Z-03
- **WHEN** u4 tiene rol OPERARIO, la semilla CR1 está cargada y u4 hace GET /api/zonas
- **THEN** responde 200 con lista con Z-01, Z-02 y Z-03

### Requirement: [CR1-C1] Crear zonas solo siendo GESTOR
El sistema MUST permitir `POST /api/zonas` con `{ nombre, tipo }` solo al GESTOR (u5) y responder 201 con `{ zona: { id, nombre, tipo } }`. El id lo genera el servidor, con formato `Z-nn` y el siguiente libre (la primera zona nueva es `Z-04`) (D-052, D-055). Un usuario con otro rol MUST recibir 409 `ROL_NO_AUTORIZADO` y no se crea ninguna zona.

#### Scenario: [US-120] CA1 [CR1-C1] u5 crea Plaza Norte PROHIBIDA y se genera Z-04
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: Plaza Norte, tipo: PROHIBIDA}
- **THEN** responde 201 y zona nueva Z-04 con tipo=PROHIBIDA

#### Scenario: [US-120] CA2 [CR1-C1] u5 crea Plaza Sur LIBRE y se genera Z-04
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: Plaza Sur, tipo: LIBRE}
- **THEN** responde 201 y zona nueva Z-04 con tipo=LIBRE

#### Scenario: [US-120] CA3 [CR1-C1] u1 con rol USUARIO no puede crear Plaza Norte
- **WHEN** u1 tiene rol USUARIO y hace POST /api/zonas {nombre: Plaza Norte, tipo: LIBRE}
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y no se crea ninguna zona

#### Scenario: [US-120] CA4 [CR1-C1] u4 con rol OPERARIO no puede crear Plaza Norte
- **WHEN** u4 tiene rol OPERARIO y hace POST /api/zonas {nombre: Plaza Norte, tipo: LIBRE}
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y no se crea ninguna zona

### Requirement: [CR1-C1] Validar el alta de zonas
El sistema MUST comprobar en `POST /api/zonas` primero el rol (409 `ROL_NO_AUTORIZADO`) y después la entrada (D-055). Un `tipo` distinto de `LIBRE` o `PROHIBIDA` (sensible a mayúsculas), un `nombre` vacío (también solo espacios) y un `nombre` o `tipo` ausentes MUST dar 422 `PARAMETRO_INVALIDO` sin crear ninguna zona. Un `nombre` repetido MUST admitirse (201) y recibir el siguiente id libre (D-052, D-055).

#### Scenario: [US-121] CA1 [CR1-C1] u5 usa tipo CERRADA y da PARAMETRO_INVALIDO
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: Plaza Norte, tipo: CERRADA}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se crea ninguna zona

#### Scenario: [US-121] CA2 [CR1-C1] u5 usa nombre vacío y da PARAMETRO_INVALIDO
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: , tipo: LIBRE}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se crea ninguna zona

#### Scenario: [US-121] CA3 [CR1-C1] u5 repite el nombre Plaza Norte y se crea Z-05
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02, Z-03 y Z-04 (Plaza Norte, LIBRE) y u5 hace POST /api/zonas {nombre: Plaza Norte, tipo: LIBRE}
- **THEN** responde 201 y zona nueva Z-05 con nombre=Plaza Norte (nombre repetido admitido)

#### Scenario: [US-121] CA4 [CR1-C1] u5 omite el nombre y da PARAMETRO_INVALIDO
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {tipo: LIBRE}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se crea ninguna zona

#### Scenario: [US-121] CA5 [CR1-C1] u5 omite el tipo y da PARAMETRO_INVALIDO
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: Plaza Norte}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se crea ninguna zona

#### Scenario: [US-121] CA6 [CR1-C1] u1 con tipo CERRADA recibe ROL_NO_AUTORIZADO antes que la validación
- **WHEN** u1 tiene rol USUARIO, existen Z-01, Z-02 y Z-03 y u1 hace POST /api/zonas {nombre: Plaza Norte, tipo: CERRADA}
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y no se crea ninguna zona (el rol se comprueba antes que la validación)

#### Scenario: [US-121] CA7 [CR1-C1] u4 con cuerpo vacío recibe ROL_NO_AUTORIZADO antes que la validación
- **WHEN** u4 tiene rol OPERARIO, existen Z-01, Z-02 y Z-03 y u4 hace POST /api/zonas {}
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y no se crea ninguna zona (el rol se comprueba antes que la validación)

### Requirement: [CR1-C4] Un vehículo FUERA_DE_ESTACION no es reservable y conserva bateriaBaja
El sistema MUST tratar el estado `FUERA_DE_ESTACION` como un vehículo sin estación (`estacionId = null`) con `zonaId` informado (D-051). Un vehículo FUERA_DE_ESTACION MUST tener `reservable=false` con cualquier batería y `bateriaBaja` MUST seguir la regla de E1-R6 (true en un patinete con batería menor que `bateriaMinimaPct`, D-013). No existe recarga automática: sigue FUERA_DE_ESTACION hasta que el OPERARIO lo recoge (D-064).

#### Scenario: [US-133] CA5 [CR1-C4] u1 ve P-017 FUERA_DE_ESTACION no reservable y con batería baja
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 con batería 17 (bateria_min=20) y u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION
- **THEN** responde 200 y lista con P-017; P-017 reservable=false; P-017 bateriaBaja=true (no hay recarga: sigue FUERA_DE_ESTACION hasta que el OPERARIO lo recoja)

### Requirement: [CR1-C8] El catálogo lista los FUERA_DE_ESTACION con su zonaId
El sistema MUST listar en `GET /api/vehiculos` también los vehículos FUERA_DE_ESTACION, con `estado`, `zonaId` y `estacionId=null`, tanto sin filtros como con `estado=FUERA_DE_ESTACION` (D-051). Los vehículos EN_USO MUST NOT aparecer. Un AVERIADO sin estación (`estacionId` null, con `zonaId`) MUST aparecer solo con `estado=AVERIADO` explícito y no sin filtro (D-067; sin escenario). Los filtros `tipo` y `estado` MUST combinarse con AND.

#### Scenario: [US-133] CA1 [CR1-C8] u1 ve P-017 con zonaId=Z-01 al filtrar FUERA_DE_ESTACION
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION
- **THEN** responde 200 y lista con P-017; P-017 zonaId=Z-01

#### Scenario: [US-133] CA2 [CR1-C8] u1 ve P-017 FUERA_DE_ESTACION en el catálogo sin filtro
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos
- **THEN** responde 200 y la lista incluye P-017 con estado=FUERA_DE_ESTACION; zonaId=Z-01; estacionId=null

#### Scenario: [US-133] CA3 [CR1-C8] u1 filtra FUERA_DE_ESTACION y BICI y la lista sale vacía
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION&tipo=BICI
- **THEN** responde 200 y lista vacía

#### Scenario: [US-133] CA4 [CR1-C8] u1 no ve B-001 EN_USO pero sí P-017 FUERA_DE_ESTACION
- **WHEN** B-001 está EN_USO desde 09:10, P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos
- **THEN** responde 200 y la lista no incluye B-001; la lista incluye P-017

### Requirement: [CR1-C8] Filtrar el catálogo por estado
El sistema MUST aceptar el filtro `estado` en `GET /api/vehiculos` con los valores `DISPONIBLE`, `RESERVADO`, `AVERIADO` y `FUERA_DE_ESTACION`, exactos y en mayúsculas (D-051, D-059). Cualquier otro valor (`XYZ`, `EN_USO`, un valor en minúsculas) MUST dar 422 `PARAMETRO_INVALIDO`. `estado=FUERA_DE_ESTACION` combinado con `soloDisponibles=true` MUST dar 200 con lista vacía, porque FUERA_DE_ESTACION no cuenta como disponible (D-059).

#### Scenario: [US-134] CA1 [CR1-C8] u1 usa estado=XYZ y da PARAMETRO_INVALIDO
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=XYZ
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-134] CA2 [CR1-C8] u1 usa estado=EN_USO y da PARAMETRO_INVALIDO
- **WHEN** B-001 está EN_USO desde 09:10 y u1 hace GET /api/vehiculos?estado=EN_USO
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-134] CA3 [CR1-C8] u1 filtra RESERVADO y ve P-016 sin P-017
- **WHEN** P-016 está RESERVADO por u1 a las 09:45, P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=RESERVADO
- **THEN** responde 200 y lista con P-016; la lista no incluye P-017

#### Scenario: [US-134] CA4 [CR1-C8] u1 filtra AVERIADO y ve B-060 sin P-017
- **WHEN** B-060 está AVERIADO, P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=AVERIADO
- **THEN** responde 200 y lista con B-060; la lista no incluye P-017

#### Scenario: [US-134] CA5 [CR1-C8] u1 usa estado=fuera_de_estacion en minúsculas y da PARAMETRO_INVALIDO
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=fuera_de_estacion
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-134] CA6 [CR1-C8] u1 combina FUERA_DE_ESTACION con soloDisponibles=true y la lista sale vacía
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION&soloDisponibles=true
- **THEN** responde 200 y lista vacía (FUERA_DE_ESTACION no cuenta como disponible)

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

### Requirement: [CR2-W5] El proceso no duplica tareas abiertas
El sistema MUST NOT crear, en el proceso de rebalanceo ([CR2-W1]), una tarea si ya hay una abierta (`PENDIENTE` o `ASIGNADA`) del mismo tipo para la misma estación (`REPONER`, `RETIRAR`) o el mismo vehículo (`RECOGER`, `RECARGAR`) (D-092). La tarea abierta MUST quedar sin cambios y varias ejecuciones seguidas MUST dejar una sola abierta por clave. Cada estación activa MUST generar su propia tarea. Acota la creación de [CR2-W2], [CR2-W3] y [CR2-W4]; `creadas` MUST contar solo las tareas nuevas.

#### Scenario: [US-104] CA1 [CR2-W5] dos ejecuciones seguidas dejan 1 REPONER abierta en ST-07
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar dos veces seguidas con ST-07 con 2 reservables y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 las dos veces y las tareas REPONER ST-07 abiertas=1

#### Scenario: [US-104] CA2 [CR2-W5] dos ejecuciones seguidas con la semilla dejan 3 RECARGAR abiertas
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar dos veces seguidas con el estado semilla y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 las dos veces y las tareas RECARGAR abiertas=3 (P-018, P-019, P-020)

#### Scenario: [US-104] CA3 [CR2-W5] una REPONER ASIGNADA a u4 no se duplica ni se toca
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 2 reservables, una tarea REPONER ST-07 ASIGNADA a u4 y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y las tareas REPONER ST-07 abiertas=1; la tarea REPONER ST-07 sigue ASIGNADA

#### Scenario: [US-104] CA4 [CR2-W5] una REPONER anterior HECHA permite crear una nueva de 5
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 1 reservable, una tarea REPONER ST-07 anterior HECHA (completada con 1 vehículo, cantidad era 6) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 nueva pasa a PENDIENTE; cantidad=5; prioridad=MEDIA

#### Scenario: [US-104] CA5 [CR2-W5] una RECOGER PENDIENTE de P-003 no se duplica
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con P-003 FUERA_DE_ESTACION en Z-01, una tarea RECOGER P-003 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y las tareas RECOGER P-003 abiertas=1

#### Scenario: [US-104] CA6 [CR2-W5] ST-07 y ST-08 generan una REPONER cada una
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 2 reservables, ST-08 con 3 reservables y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y las tareas REPONER creadas=2 (ST-07 cantidad=4, ST-08 cantidad=5)

### Requirement: [CR2-W5] Una tarea cerrada no bloquea y una abierta conserva sus datos
El sistema MUST permitir crear una tarea nueva del mismo tipo y la misma estación (o vehículo) cuando la anterior está `HECHA` o `CANCELADA`, con la `cantidad` y la `prioridad` que correspondan al estado actual (D-092). Una tarea abierta MUST NOT actualizarse: conserva su `cantidad` y su `prioridad` aunque cambie el estado de la estación. Una `REPONER` y una `RETIRAR` abiertas MAY coexistir en la misma estación, y el sistema MUST crear la que falte si su condición se cumple (D-092, D-090).

#### Scenario: [US-105] CA1 [CR2-W5] una REPONER anterior CANCELADA permite crear una nueva de 4
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 2 reservables, una tarea REPONER ST-07 anterior CANCELADA y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea REPONER ST-07 nueva pasa a PENDIENTE; cantidad=4; prioridad=MEDIA

#### Scenario: [US-105] CA2 [CR2-W5] la REPONER PENDIENTE conserva cantidad 4 aunque ST-07 baje a 0 reservables
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 con 0 reservables, una tarea REPONER ST-07 PENDIENTE creada con cantidad=4 y prioridad=MEDIA (cuando tenía 2 reservables) y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y las tareas REPONER ST-07 abiertas=1; la tarea REPONER ST-07 sigue PENDIENTE con cantidad=4; prioridad=MEDIA

#### Scenario: [US-105] CA3 [CR2-W5] ST-07 con 12 AVERIADO y REPONER pendiente solo añade RETIRAR
- **WHEN** u4 hace POST /api/rebalanceo/ejecutar con ST-07 capacidad 12 con 12 presentes, todos AVERIADO, una tarea REPONER ST-07 PENDIENTE y X-Reloj 2026-12-01T09:00
- **THEN** responde 200 y la tarea RETIRAR ST-07 pasa a PENDIENTE; las tareas REPONER ST-07 abiertas=1; las tareas RETIRAR ST-07 abiertas=1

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
