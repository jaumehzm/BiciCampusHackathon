# web Specification

## Purpose

TBD - created by archiving change e1-web. Update Purpose after archive.

## Requirements

### Requirement: [E1-R1] Listado de estaciones activas con bicis y patinetes
La web MUST mostrar en `/estaciones` una fila por cada estación que devuelve `GET /api/estaciones` (solo activas, D-033), con el nombre de la estación como encabezado, y MUST NOT mostrar nunca una estación que la API no devuelve. Cada fila MUST mostrar `bicisDisponibles` y `patinetesDisponibles` con `aria-label` "N bicis" y "N patinetes" ("1 bici" y "1 patinete" con 1).

#### Scenario: [US-13] CA1 [E1-R1] u1 ve 8 estaciones en el listado y ST-09 no aparece
- **WHEN** u1 abre `/estaciones` y la API responde `{ total: 8, estaciones }` con las 8 estaciones activas de la semilla E1, sin ST-09
- **THEN** la lista "Estaciones" tiene 8 filas y ninguna es "Cubos (en obras)" (ST-09)

#### Scenario: [US-13] CA2 [E1-R1] u1 ve la fila de ST-01 con 10 bicis y 4 patinetes
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-01 "Ágora" con bicisDisponibles=10 y patinetesDisponibles=4
- **THEN** la fila "Ágora" contiene un elemento con `aria-label` "10 bicis" y otro con `aria-label` "4 patinetes"

### Requirement: [E1-R1] Detalle de estación y aviso de estación no encontrada
La web MUST mostrar en `/estaciones/:id` el detalle de la estación que devuelve `GET /api/estaciones/:id`, con la lista "Vehículos aquí" de sus vehículos en el orden de la API. Si la API responde 404 `NO_ENCONTRADO` (estación inexistente o inactiva, D-003, D-033), la web MUST mostrar un aviso `role="status"` con el texto "Esa estación no existe o está cerrada. Elige otra del listado." y un enlace "Ver estaciones", y MUST NOT mostrar vehículos.

#### Scenario: [US-14] CA1 [E1-R1] u1 ve el detalle de ST-01 con 14 vehículos
- **WHEN** u1 abre `/estaciones` con ST-01 activa=true y 14 vehículos en la respuesta de la API y pulsa el botón "Ver Ágora" de la fila de ST-01
- **THEN** la ruta pasa a `/estaciones/ST-01` y la lista "Vehículos aquí" tiene 14 elementos: B-001 a B-010 y P-001 a P-004

#### Scenario: [US-14] CA2 [E1-R1] u1 ve el aviso de no encontrada al abrir ST-09 inactiva
- **WHEN** u1 abre `/estaciones/ST-09` con ST-09 con activa=false y la API responde 404 con code `NO_ENCONTRADO`
- **THEN** la pantalla muestra un aviso `role="status"` con el texto "Esa estación no existe o está cerrada. Elige otra del listado." y no muestra la lista "Vehículos aquí"

#### Scenario: [US-14] CA3 [E1-R1] u1 ve el aviso de no encontrada al abrir ST-99 inexistente
- **WHEN** u1 abre `/estaciones/ST-99`, no existe ST-99 y la API responde 404 con code `NO_ENCONTRADO`
- **THEN** la pantalla muestra un aviso `role="status"` con el texto "Esa estación no existe o está cerrada. Elige otra del listado." y no muestra la lista "Vehículos aquí"

### Requirement: [E1-R2] Docks libres en el listado y en el detalle
La web MUST mostrar `docksLibres` tal como lo devuelve la API (D-007), con el texto `Docks libres N`, en cada fila del listado y en el detalle de la estación. La web MUST NOT recalcularlo.

#### Scenario: [US-13] CA3 [E1-R2] u1 ve la fila de ST-01 con 2 docks libres
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-01 "Ágora" con docksLibres=2
- **THEN** la fila "Ágora" muestra el texto `Docks libres 2`

#### Scenario: [US-14] CA4 [E1-R2] u1 ve el detalle de ST-08 con 9 docks libres
- **WHEN** u1 abre `/estaciones` con B-060 AVERIADO en ST-08 (capacidad 16; 5 bicis y 2 patinetes presentes; la API devuelve docksLibres=9) y pulsa el botón "Ver Acceso Camino de Vera" de la fila de ST-08
- **THEN** el detalle muestra el texto `Docks libres 9` (16 - 7)

### Requirement: [E1-R3] Detalle sin contar los vehículos averiados como disponibles
La web MUST mostrar en el detalle `bicisDisponibles` y `patinetesDisponibles` tal como los devuelve la API (D-008), que solo cuentan vehículos `DISPONIBLE`, con `aria-label` "N bicis" y "N patinetes".

#### Scenario: [US-14] CA5 [E1-R3] u1 ve el detalle de ST-08 sin contar B-060 AVERIADO
- **WHEN** u1 abre `/estaciones` con B-060 AVERIADO en ST-08 (la API devuelve bicisDisponibles=4 y patinetesDisponibles=2) y pulsa el botón "Ver Acceso Camino de Vera" de la fila de ST-08
- **THEN** el detalle contiene un elemento con `aria-label` "4 bicis" y otro con `aria-label` "2 patinetes"

### Requirement: [E1-R4] Semáforo de ocupación en el listado
La web MUST mostrar en cada fila del listado una píldora de semáforo con el texto "Vacía", "Normal" o "Llena" según el campo `semaforo` de la API (`VACIA`, `NORMAL` o `LLENA`, D-030). La web MUST NOT recalcular el semáforo.

#### Scenario: [US-13] CA4 [E1-R4] u1 ve la fila de ST-01 con semáforo NORMAL
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-01 "Ágora" con semaforo=NORMAL (14 DISPONIBLES, docksLibres=2)
- **THEN** la fila "Ágora" muestra una píldora con el texto "Normal"

#### Scenario: [US-13] CA5 [E1-R4] u1 ve la fila de ST-05 con semáforo VACIA y 12 docks libres
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-05 "ETSA" con semaforo=VACIA, docksLibres=12, bicisDisponibles=0 y patinetesDisponibles=0 (sus 8 vehículos están EN_USO)
- **THEN** la fila "ETSA" muestra una píldora con el texto "Vacía", el texto `Docks libres 12`, un elemento con `aria-label` "0 bicis" y otro con `aria-label` "0 patinetes"

#### Scenario: [US-13] CA6 [E1-R4] u1 ve la fila de ST-01 con semáforo LLENA y 0 docks libres
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-01 "Ágora" (capacidad 16) con semaforo=LLENA y docksLibres=0 (16 vehículos presentes, 14 DISPONIBLES)
- **THEN** la fila "Ágora" muestra una píldora con el texto "Llena" y el texto `Docks libres 0`

### Requirement: [E1-R5] Buscar vehículos con filtros en pantalla
La web MUST ofrecer en `/vehiculos` los controles Tipo, Estación, Batería ≥ y Solo disponibles, y MUST pedir `GET /api/vehiculos` con los filtros combinados (D-009) cada vez que cambie uno; un control vacío MUST NOT enviar su parámetro (D-031). El resultado MUST mostrar el total ("N vehículos", a partir del `total` de `{ total, vehiculos }`, D-035) y la lista "Resultados" con un elemento por vehículo, o el aviso de vacío si no hay ninguno.

#### Scenario: [US-15] CA1 [E1-R5] u1 ve 80 vehículos sin aplicar filtros
- **WHEN** u1 abre `/vehiculos` sin filtros y la API responde `{ total: 80, vehiculos }` con los 80 vehículos de la semilla E1, B-060 AVERIADO incluido
- **THEN** el total muestra "80 vehículos", la lista "Resultados" tiene 80 elementos e incluye B-060 con el estado "Averiado"

#### Scenario: [US-15] CA2 [E1-R5] u1 ve 17 patinetes con Tipo Patinete y Batería 20
- **WHEN** u1 elige Tipo "Patinete" y escribe 20 en "Batería ≥" y la API responde 17 patinetes (P-001 a P-017) a `GET /api/vehiculos?tipo=PATINETE&bateriaMin=20`
- **THEN** la web pide `GET /api/vehiculos?tipo=PATINETE&bateriaMin=20`, el total muestra "17 vehículos", la lista tiene P-001 a P-017 y no tiene P-018, P-019 ni P-020

#### Scenario: [US-15] CA3 [E1-R5] u1 ve 6 vehículos al elegir la estación ST-07
- **WHEN** u1 elige en el control Estación la opción con valor `ST-07` y la API responde 6 vehículos a `GET /api/vehiculos?estacionId=ST-07`
- **THEN** el total muestra "6 vehículos" y la lista tiene B-051 a B-055 y P-018

#### Scenario: [US-15] CA4 [E1-R5] u1 ve 79 vehículos con Solo disponibles marcado
- **WHEN** u1 marca "Solo disponibles" con B-060 AVERIADO y la API responde 79 vehículos a `GET /api/vehiculos?soloDisponibles=true`
- **THEN** el total muestra "79 vehículos" y la lista no tiene B-060

#### Scenario: [US-15] CA5 [E1-R5] u1 no ve resultados con Tipo Bici y Batería 50
- **WHEN** u1 elige Tipo "Bici" y escribe 50 en "Batería ≥" y la API responde `{ total: 0, vehiculos: [] }`
- **THEN** la lista "Resultados" no tiene ningún elemento y se muestra el texto "Ningún vehículo cumple estos filtros. Prueba a bajar la batería mínima."

### Requirement: [E1-R5] Error de parámetro inválido en la búsqueda
La web MUST NOT validar los valores de los filtros en el cliente. Ante un 422 `PARAMETRO_INVALIDO` de la API (D-009, D-013) MUST mostrar un aviso `role="status"` con el texto "Algún filtro no es válido. La batería va de 0 a 100." y MUST NOT mostrar la lista de resultados anterior.

#### Scenario: [US-15] CA6 [E1-R5] u1 ve el error de parámetro con Batería 101
- **WHEN** u1 escribe 101 en "Batería ≥" y la API responde 422 con code `PARAMETRO_INVALIDO`
- **THEN** la pantalla muestra un aviso `role="status"` con el texto "Algún filtro no es válido. La batería va de 0 a 100." y no muestra ningún elemento de la lista "Resultados"

### Requirement: [E1-R6] Batería baja y vehículo no reservable en pantalla
La web MUST pintar `reservable` y `bateriaBaja` tal como los devuelve la API (D-010, D-013) y MUST NOT repetir el umbral `bateriaMinimaPct`. Cada vehículo, en el detalle y en la búsqueda, con `bateriaBaja` verdadero MUST mostrar el texto "Batería baja" y con `reservable` falso MUST mostrar el texto "No reservable"; con `bateriaBaja` y `reservable` en el valor contrario MUST NOT mostrar esos textos.

#### Scenario: [US-14] CA6 [E1-R6] u1 ve P-019 y P-020 con batería baja en el detalle de ST-08
- **WHEN** u1 abre `/estaciones` con P-019 batería 10 y P-020 batería 5 en ST-08 y bateria_min=20 (la API devuelve bateriaBaja=true y reservable=false para los dos) y pulsa el botón "Ver Acceso Camino de Vera" de la fila de ST-08
- **THEN** los elementos de P-019 y de P-020 de la lista "Vehículos aquí" muestran los textos "Batería baja" y "No reservable"

#### Scenario: [US-15] CA7 [E1-R6] u1 ve P-018 con batería baja y no reservable
- **WHEN** u1 elige Tipo "Patinete" y la Estación con valor `ST-07` con P-018 DISPONIBLE, batería 19 en ST-07 y bateria_min=20 (la API devuelve bateriaBaja=true y reservable=false)
- **THEN** el elemento de P-018 de la lista "Resultados" muestra los textos "Batería baja" y "No reservable"

#### Scenario: [US-15] CA8 [E1-R6] u1 ve P-017 con batería 20 reservable
- **WHEN** u1 elige Tipo "Patinete" y la Estación con valor `ST-06` con P-017 DISPONIBLE, batería 20 en ST-06 (límite) y bateria_min=20 (la API devuelve reservable=true y bateriaBaja=false)
- **THEN** el elemento de P-017 de la lista "Resultados" muestra el estado "Libre" y no muestra los textos "Batería baja" ni "No reservable"

### Requirement: [E1-R7] Orden de estaciones y vehículos en pantalla
La web MUST pintar las estaciones y los vehículos en el mismo orden en que los devuelve la API (D-011, D-012) y MUST NOT reordenarlos.

#### Scenario: [US-13] CA7 [E1-R7] u1 ve el listado con Acceso Camino de Vera primero
- **WHEN** u1 abre `/estaciones` y la API devuelve las 8 estaciones activas en el orden ST-08, ST-01, ST-06, ST-02, ST-07, ST-05, ST-04, ST-03
- **THEN** los nombres de las filas van en el orden Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF

#### Scenario: [US-14] CA7 [E1-R7] u1 ve los vehículos de ST-01 en orden
- **WHEN** u1 abre `/estaciones` y pulsa el botón "Ver Ágora" de la fila de ST-01, y la API devuelve sus vehículos en el orden B-001 a B-010 y después P-001 a P-004
- **THEN** los elementos de la lista "Vehículos aquí" van en el orden B-001 a B-010 y después P-001 a P-004

### Requirement: [E2-R2] Botones de la ficha según el vehículo y el usuario
La web MUST mostrar en `/vehiculos/:id` la cabecera `<id> · <Bici|Patinete> · <estación> · batería N %`, el estado `● <ESTADO>` y los botones `Reservar <reservaMin> min` y `Desbloquear`. Con el vehículo DISPONIBLE y el usuario sin reserva ni préstamo MUST habilitar los dos (D-023); con su reserva vigente, solo `Desbloquear`; en cualquier otro caso MUST deshabilitar los dos y MUST NOT enviar nada al pulsarlos.

#### Scenario: [US-137] CA1 [E2-R2] u1 ve la ficha de P-004 DISPONIBLE con los dos botones habilitados
- **WHEN** u1 abre `/vehiculos/P-004`, la API devuelve P-004 DISPONIBLE, batería 88, en ST-01 Ágora con reservable=true y reservaMin=10, `GET /api/prestamos/actual` devuelve null y `GET /api/salud` da ahora 09:10
- **THEN** la ficha muestra 'P-004 · Patinete · Ágora · batería 88 %', el estado '● DISPONIBLE', el botón 'Reservar 10 min' habilitado y el botón 'Desbloquear' habilitado

#### Scenario: [US-137] CA2 [E2-R2] u2 ve la ficha de B-060 AVERIADO con los dos botones deshabilitados
- **WHEN** u2 (X-Usuario u2) abre `/vehiculos/B-060`, la API devuelve B-060 AVERIADO, `GET /api/prestamos/actual` devuelve null y `GET /api/salud` da ahora 09:10
- **THEN** la ficha muestra el estado '● AVERIADO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y no aparece el panel 'Tu préstamo'

#### Scenario: [US-137] CA3 [E2-R2] u2 ve la ficha de P-003 RESERVADO por u1 con los dos botones deshabilitados
- **WHEN** u2 abre `/vehiculos/P-003`, la API devuelve P-003 RESERVADO con reservadoPor=u1, `GET /api/prestamos/actual` devuelve null y `GET /api/salud` da ahora 09:10
- **THEN** la ficha muestra el estado '● RESERVADO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y no aparece el panel 'Tu préstamo'

#### Scenario: [US-137] CA4 [E2-R2] u1 ve la ficha de P-003 reservado por él con solo Desbloquear habilitado
- **WHEN** u1 abre `/vehiculos/P-003`, la API devuelve P-003 RESERVADO con reservadoPor=u1, `GET /api/prestamos/actual` devuelve su reserva de P-003 con expiraEn 09:20 y `GET /api/salud` da ahora 09:15 (reservaMin=10)
- **THEN** la ficha muestra el estado '● RESERVADO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' habilitado

#### Scenario: [US-137] CA5 [E2-R2] u2 ve la ficha de B-001 EN_USO con los dos botones deshabilitados
- **WHEN** u2 abre `/vehiculos/B-001`, la API devuelve B-001 EN_USO sin estación, `GET /api/prestamos/actual` devuelve null y `GET /api/salud` da ahora 09:50
- **THEN** la ficha muestra el estado '● EN_USO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado

#### Scenario: [US-137] CA6 [E2-R2] u1 con préstamo en curso ve la ficha de B-002 con los dos botones deshabilitados
- **WHEN** u1 abre `/vehiculos/B-002`, la API devuelve B-002 DISPONIBLE, `GET /api/prestamos/actual` devuelve el préstamo EN_CURSO de B-001 y `GET /api/salud` da ahora 09:50
- **THEN** la ficha muestra el estado '● DISPONIBLE', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado

#### Scenario: [US-137] CA7 [E2-R2] u1 con reserva activa ve la ficha de P-003 con los dos botones deshabilitados
- **WHEN** u1 abre `/vehiculos/P-003`, la API devuelve P-003 DISPONIBLE, `GET /api/prestamos/actual` devuelve su reserva ACTIVA de P-002 con expiraEn 09:20 y `GET /api/salud` da ahora 09:15 (reservaMin=10)
- **THEN** la ficha muestra el estado '● DISPONIBLE', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado

### Requirement: [E2-R2] Desbloquear y reservar desde la ficha con el aviso de la API
Al pulsar `Desbloquear` la web MUST enviar `POST /api/vehiculos/:id/desbloquear` y, con 201, mostrar el panel `Tu préstamo <codigo>` con `<vehiculo> · desde <estación>`, el selector `Devolver en` y el botón `Devolver`. Al pulsar `Reservar <reservaMin> min` MUST enviar `POST /api/vehiculos/:id/reservar`. Con un 409 MUST mostrar un aviso `role="status"` con el `message` de la API y el `code` entre paréntesis (D-024, D-080) y reconsultar el vehículo.

#### Scenario: [US-138] CA1 [E2-R2] u1 desbloquea B-001 desde la ficha y aparece Tu préstamo
- **WHEN** u1 abre `/vehiculos/B-001` con B-001 DISPONIBLE en ST-01 Ágora, sin reserva ni préstamo y ahora 09:10, pulsa 'Desbloquear' y la API responde 201 con prestamo.estado=EN_CURSO y prestamo.codigo=BC-0001
- **THEN** aparece el panel 'Tu préstamo BC-0001' con 'B-001 · desde Ágora', la ficha muestra el estado '● EN_USO' y se ven el selector 'Devolver en' y el botón 'Devolver'

#### Scenario: [US-138] CA2 [E2-R2] u2 ve el aviso VEHICULO_NO_DISPONIBLE al reservar P-003 que u1 acaba de reservar
- **WHEN** u2 tiene abierta `/vehiculos/P-003` con P-003 DISPONIBLE, pulsa 'Reservar 10 min' y la API responde 409 con code `VEHICULO_NO_DISPONIBLE` porque u1 acaba de reservarlo (reservaMin=10)
- **THEN** se ve un aviso `role="status"` con el message de la API seguido de ' (VEHICULO_NO_DISPONIBLE)' y la ficha muestra el estado '● RESERVADO'

### Requirement: [E2-R5] Aviso de batería insuficiente y botones deshabilitados en la ficha
La web MUST mostrar en la ficha de un patinete DISPONIBLE con `bateriaBaja` true el aviso 'Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)' y MUST deshabilitar `Reservar` y `Desbloquear` mientras se vea (D-022). La web MUST NOT mostrar el aviso con `bateriaBaja` false: un patinete con batería igual a `bateriaMinimaPct` (20) MUST poder reservarse y desbloquearse. El aviso lo da la marca `bateriaBaja` de la API, sin recalcular el umbral.

#### Scenario: [US-139] CA1 [E2-R5] u1 ve el aviso BATERIA_INSUFICIENTE al abrir la ficha de P-018 con batería 19
- **WHEN** u1 abre `/vehiculos/P-018`, la API devuelve P-018 DISPONIBLE, batería 19, en ST-07 CPI con bateriaBaja=true y reservable=false, y `GET /api/prestamos/actual` devuelve null
- **THEN** se ve el aviso 'Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)', el estado '● DISPONIBLE', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado

#### Scenario: [US-139] CA2 [E2-R5] u1 pulsa Reservar 10 min deshabilitado en P-018 y no se envía nada
- **WHEN** u1 abre `/vehiculos/P-018` con P-018 DISPONIBLE, batería 19, y pulsa el botón 'Reservar 10 min' deshabilitado
- **THEN** no se envía ninguna petición POST, la ficha sigue mostrando '● DISPONIBLE', no aparece cuenta atrás de reserva y el aviso BATERIA_INSUFICIENTE sigue visible

#### Scenario: [US-139] CA3 [E2-R5] u1 pulsa Desbloquear deshabilitado en P-018 y no se envía nada
- **WHEN** u1 abre `/vehiculos/P-018` con P-018 DISPONIBLE, batería 19, y pulsa el botón 'Desbloquear' deshabilitado
- **THEN** no se envía ninguna petición POST, la ficha sigue mostrando '● DISPONIBLE', no aparece el panel 'Tu préstamo' y el aviso BATERIA_INSUFICIENTE sigue visible

#### Scenario: [US-139] CA4 [E2-R5] u1 ve el aviso BATERIA_INSUFICIENTE al abrir la ficha de P-019 con batería 10
- **WHEN** u1 abre `/vehiculos/P-019`, la API devuelve P-019 DISPONIBLE, batería 10, con bateriaBaja=true, y `GET /api/prestamos/actual` devuelve null
- **THEN** se ve el aviso 'Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y la ficha sigue mostrando '● DISPONIBLE'

#### Scenario: [US-139] CA5 [E2-R5] u1 no ve aviso de batería al abrir la ficha de P-004 con batería 88
- **WHEN** u1 abre `/vehiculos/P-004`, la API devuelve P-004 DISPONIBLE, batería 88, con bateriaBaja=false, y `GET /api/prestamos/actual` devuelve null
- **THEN** no se muestra el aviso BATERIA_INSUFICIENTE, el botón 'Reservar 10 min' está habilitado y el botón 'Desbloquear' está habilitado

#### Scenario: [US-138] CA3 [E2-R5] u1 desbloquea P-017 con batería 20 desde la ficha
- **WHEN** u1 abre `/vehiculos/P-017` con P-017 DISPONIBLE, batería 20 (límite), en ST-06 Área Deportiva, bateriaBaja=false, pulsa 'Desbloquear' y la API responde 201 con prestamo.codigo=BC-0001
- **THEN** los botones 'Reservar 10 min' y 'Desbloquear' estaban habilitados antes de pulsar, aparece el panel 'Tu préstamo BC-0001', la ficha muestra '● EN_USO' y no se muestra el aviso BATERIA_INSUFICIENTE

#### Scenario: [US-138] CA4 [E2-R5] u1 reserva P-017 con batería 20 desde la ficha
- **WHEN** u1 abre `/vehiculos/P-017` con P-017 DISPONIBLE, batería 20 (límite), en ST-06 Área Deportiva, ahora 09:10, pulsa 'Reservar 10 min' y la API responde 201 con reserva.expiraEn 09:20 (reservaMin=10)
- **THEN** la ficha muestra '● RESERVADO', el panel de la reserva muestra la cuenta atrás 10:00 y no se muestra el aviso BATERIA_INSUFICIENTE

### Requirement: [E2-R6] Cuenta atrás de la reserva activa en pantalla
La web MUST mostrar, mientras haya una reserva con `ahora < expiraEn`, el panel `Tu reserva` con la cuenta atrás `mm:ss` calculada desde `expiraEn` con la hora de la API (`GET /api/salud`, D-020) y el botón `Desbloquear` habilitado; tras reservar, desde `reservaMin` minutos (`10:00`). Pulsar `Desbloquear` en el panel MUST enviar `POST /api/vehiculos/:id/desbloquear` y, con 201, sustituir el panel por `Tu préstamo <codigo>`.

#### Scenario: [US-140] CA1 [E2-R6] u1 reserva P-002 desde la ficha y ve la cuenta atrás 10:00
- **WHEN** u1 abre `/vehiculos/P-002` con P-002 DISPONIBLE, batería 96, en ST-01 Ágora, sin reserva ni préstamo y `GET /api/salud` con ahora 09:10, pulsa 'Reservar 10 min' y la API responde 201 con reserva.estado=ACTIVA y reserva.expiraEn=09:20 (reservaMin=10)
- **THEN** la ficha muestra '● RESERVADO' y el panel de la reserva activa muestra la cuenta atrás 10:00

#### Scenario: [US-140] CA2 [E2-R6] u1 ve la cuenta atrás 05:00 a las 09:15
- **WHEN** u1 abre `/estaciones` con `GET /api/prestamos/actual` devolviendo su reserva ACTIVA de P-002 con expiraEn 09:20 y `GET /api/salud` con ahora 09:15 (reservaMin=10)
- **THEN** el panel de la reserva muestra la cuenta atrás 05:00 y el botón 'Desbloquear' del panel está habilitado

#### Scenario: [US-140] CA3 [E2-R6] u1 ve la cuenta atrás 00:01 a las 09:19:59
- **WHEN** u1 abre `/estaciones` con `GET /api/prestamos/actual` devolviendo su reserva ACTIVA de P-002 con expiraEn 09:20 y `GET /api/salud` con ahora 09:19:59 (reservaMin=10)
- **THEN** el panel de la reserva muestra la cuenta atrás 00:01 y el botón 'Desbloquear' del panel está habilitado

#### Scenario: [US-140] CA4 [E2-R6] u1 desbloquea P-002 desde el panel de la reserva a las 09:15
- **WHEN** u1 abre `/estaciones` con su reserva ACTIVA de P-002 con expiraEn 09:20 y ahora 09:15, pulsa 'Desbloquear' en el panel de la reserva y la API responde 201 con prestamo.estado=EN_CURSO y prestamo.codigo=BC-0001 (reservaMin=10)
- **THEN** aparece el panel 'Tu préstamo BC-0001' y desaparece el panel de la reserva

### Requirement: [E2-R6] Caducidad de la reserva en pantalla
Cuando la cuenta atrás llega a 00:00 (`ahora >= expiraEn`, D-073) la web MUST quitar el panel de la reserva, habilitar `Reservar <reservaMin> min` en la ficha (D-029) y mostrar 'Tu reserva ha caducado (RESERVA_CADUCADA)' sin llamar a la API (D-021, D-080). Tras el mantenimiento la web MUST seguir sin panel ni cuenta atrás, con el aviso visible, y mostrar el vehículo DISPONIBLE al reconsultar. El aviso MUST ocultarse al reservar o desbloquear con éxito.

#### Scenario: [US-140] CA5 [E2-R6] u1 ve caducar la reserva de P-002 al llegar la cuenta atrás a 00:00
- **WHEN** u1 tiene abierta `/vehiculos/P-002` con P-002 RESERVADO por u1 y el panel de la reserva visible (expiraEn 09:20), el reloj de la API pasa de 09:19:59 a 09:20:00 y el mantenimiento no se ha ejecutado (reservaMin=10)
- **THEN** desaparece el panel de la reserva, vuelve el botón 'Reservar 10 min' habilitado, aparece el aviso 'Tu reserva ha caducado (RESERVA_CADUCADA)', la ficha sigue mostrando '● RESERVADO' y la web no envía ninguna petición para saberlo

#### Scenario: [US-140] CA6 [E2-R6] u1 ve caducar la reserva de P-002 tras el mantenimiento de las 09:21
- **WHEN** u1 tiene abierta `/vehiculos/P-002` con el panel de la reserva visible, se ejecuta POST /api/mantenimiento/ejecutar a las 09:21 (responde 200; P-002 pasa a DISPONIBLE y la reserva a CADUCADA) y el reloj de la API llega a 09:21 (reservaMin=10)
- **THEN** la ficha muestra '● DISPONIBLE', desaparece el panel de la reserva, vuelve el botón 'Reservar 10 min' y aparece el aviso 'Tu reserva ha caducado (RESERVA_CADUCADA)'

#### Scenario: [US-140] CA7 [E2-R6] u1 ve la pantalla sin reserva tras el mantenimiento de las 09:21
- **WHEN** la pantalla de `/vehiculos/P-002` ya reconsultó tras el mantenimiento de las 09:21 (reserva CADUCADA, P-002 DISPONIBLE, `GET /api/prestamos/actual` devuelve null) con ahora 09:21 (reservaMin=10)
- **THEN** no se muestra el panel de la reserva ni cuenta atrás, el botón 'Reservar 10 min' es visible, el aviso 'Tu reserva ha caducado (RESERVA_CADUCADA)' es visible, no aparece el panel 'Tu préstamo' y la ficha muestra '● DISPONIBLE'

### Requirement: [E2-R7] Panel Tu préstamo con cronómetro
La web MUST mostrar, mientras `GET /api/prestamos/actual` devuelva un préstamo EN_CURSO del usuario de `X-Usuario`, el panel `Tu préstamo <codigo>` con `<vehiculo> · desde <estación de origen>`, el cronómetro `hh:mm:ss` que cuenta hacia arriba desde `inicio` con la hora de la API (D-025), el selector `Devolver en` y el botón `Devolver`. El cronómetro MUST NOT cambiar de aspecto al superar `excesoMin` (4 h). La web MUST NOT mostrar el préstamo de otro usuario.

#### Scenario: [US-141] CA1 [E2-R7] u1 ve el panel Tu préstamo con cronómetro 00:40:00 y Devolver deshabilitado
- **WHEN** u1 abre `/estaciones` con `GET /api/prestamos/actual` devolviendo el préstamo BC-0001 de B-001 EN_CURSO desde 09:10 en ST-01 Ágora, `GET /api/salud` con ahora 09:50 y ninguna estación elegida en el selector
- **THEN** se ve 'Tu préstamo BC-0001', 'B-001 · desde Ágora', el cronómetro 00:40:00, el selector 'Devolver en' visible y el botón 'Devolver' deshabilitado

#### Scenario: [US-141] CA2 [E2-R7] u2 no ve el panel Tu préstamo de u1
- **WHEN** u2 (X-Usuario u2) abre `/estaciones` mientras u1 tiene el préstamo de B-001 EN_CURSO, con `GET /api/prestamos/actual` devolviendo null para u2 y ahora 09:50
- **THEN** no se muestra el panel 'Tu préstamo' de u1

#### Scenario: [US-141] CA3 [E2-R7] u1 ve el cronómetro 00:00:00 al empezar el préstamo
- **WHEN** u1 abre `/estaciones` con el préstamo BC-0001 de B-001 EN_CURSO desde 09:10 y `GET /api/salud` con ahora 09:10
- **THEN** se ve el cronómetro 00:00:00

#### Scenario: [US-141] CA4 [E2-R7] u1 ve el cronómetro 04:00:01 a las 13:10:01 sin cambio de aspecto
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 y `GET /api/salud` con ahora 13:10:01 (exceso_min=240)
- **THEN** se ve el cronómetro 04:00:01, el panel 'Tu préstamo' sigue visible y no aparece ningún aviso ni texto añadido por el exceso

#### Scenario: [US-141] CA5 [E2-R7] u1 ve el cronómetro 04:20:00 a las 13:30 sin cambio de aspecto
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 y `GET /api/salud` con ahora 13:30 (exceso_min=240)
- **THEN** se ve el cronómetro 04:20:00 y el panel 'Tu préstamo' no muestra ningún aviso ni texto añadido por el exceso

### Requirement: [E2-R7] Devolver exige elegir estación
El botón `Devolver` MUST estar deshabilitado mientras el selector `Devolver en` no tenga una estación elegida (D-028), y la web MUST NOT enviar `POST /api/prestamos/:id/devolver` sin `estacionId` ni mostrar `PARAMETRO_INVALIDO`. Al elegir una estación MUST habilitarse.

#### Scenario: [US-142] CA1 [E2-R7] u1 no puede pulsar Devolver sin estación elegida y no se envía nada
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10, ahora 09:50 y ninguna estación elegida, y pulsa el botón 'Devolver' deshabilitado
- **THEN** no se envía ninguna petición POST (nunca se envía {}), el panel 'Tu préstamo' sigue visible y no se muestra aviso PARAMETRO_INVALIDO

#### Scenario: [US-142] CA2 [E2-R7] u1 elige ETSA en el selector y Devolver se habilita
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 y ahora 09:50, y elige ETSA (ST-05) en 'Devolver en'
- **THEN** el botón 'Devolver' queda habilitado y el panel 'Tu préstamo' sigue visible

### Requirement: [E2-R8] Selector Devolver en con las estaciones activas
El selector `Devolver en` MUST listar las estaciones que devuelve `GET /api/estaciones` (solo activas, D-033), también las llenas (D-026), con el id de la estación como valor y sin ninguna preseleccionada. La web MUST NOT ofrecer una estación inactiva ni enviar su id.

#### Scenario: [US-142] CA3 [E2-R8] u1 ve en el selector las 8 estaciones activas incluida la llena ST-07
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 en ST-01, la API devuelve las 8 estaciones activas ST-01 a ST-08 (ST-07 CPI con docksLibres=0) y no devuelve ST-09, y abre 'Devolver en'
- **THEN** la lista incluye las 8 estaciones activas, entre ellas 'ETSA' (ST-05) y la llena 'CPI' (ST-07), y ninguna estación está preseleccionada

#### Scenario: [US-142] CA4 [E2-R8] u1 no ve ST-09 Cubos inactiva en el selector
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10, la API no devuelve ST-09 Cubos (activa=false) y abre 'Devolver en'
- **THEN** la lista no incluye ST-09 Cubos, no hay forma de enviar {estacionId: ST-09} desde la pantalla y el panel 'Tu préstamo' sigue visible

### Requirement: [E2-R9] Aviso de estación llena al devolver
Al pulsar `Devolver` la web MUST enviar `POST /api/prestamos/:id/devolver` con `{ estacionId }` de la estación elegida. Con un 409 `ESTACION_LLENA` MUST mostrar un aviso `role="status"` con el `message` de la API seguido de ' (ESTACION_LLENA)' (D-024, D-080) y mantener el panel `Tu préstamo`. Con 200 MUST NOT mostrar `ESTACION_LLENA`. La web MUST NOT comprobar los docks libres por su cuenta: la estación llena MUST poder elegirse (D-026).

#### Scenario: [US-142] CA5 [E2-R9] u1 ve el aviso ESTACION_LLENA al devolver en ST-07 con 12 de 12
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO, elige ST-07 CPI (docksLibres=0), pulsa 'Devolver' y la API responde 409 con code `ESTACION_LLENA`
- **THEN** el botón 'Devolver' estaba habilitado antes de pulsar, la petición lleva {estacionId: ST-07}, se ve el aviso con el message de la API y ' (ESTACION_LLENA)', y el panel 'Tu préstamo' sigue visible

#### Scenario: [US-142] CA6 [E2-R9] u1 devuelve en ST-07 con 11 de 12 desde la pantalla
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO, elige ST-07 CPI (docksLibres=1, límite), pulsa 'Devolver' y la API responde 200 con prestamo.estado=FINALIZADO
- **THEN** la petición lleva {estacionId: ST-07}, desaparece el panel 'Tu préstamo' y no se muestra aviso ESTACION_LLENA

### Requirement: [E2-R10] Resumen de minutos tras devolver
Tras un 200 de `POST /api/prestamos/:id/devolver` la web MUST quitar el panel `Tu préstamo` y mostrar un resumen `role="status"` con los `minutos` que devuelve la API y el nombre de la estación elegida (D-027), sin recalcular los minutos (D-075).

#### Scenario: [US-142] CA7 [E2-R10] u1 devuelve B-001 en ETSA a las 09:50 y ve el resumen de 40 minutos
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 en ST-01 Ágora, elige ETSA (ST-05), pulsa 'Devolver' y la API responde 200 con minutos=40, prestamo.estado=FINALIZADO y prestamo.estacionDestinoId=ST-05
- **THEN** la petición lleva {estacionId: ST-05}, desaparece el panel 'Tu préstamo' y se muestra un resumen con 40 minutos y la estación ETSA

#### Scenario: [US-142] CA8 [E2-R10] u1 devuelve B-001 en ETSA a las 09:50:01 y ve el resumen de 41 minutos
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10, elige ETSA (ST-05), pulsa 'Devolver' y la API responde 200 con minutos=41 y prestamo.estado=FINALIZADO
- **THEN** desaparece el panel 'Tu préstamo' y se muestra un resumen con 41 minutos y la estación ETSA

### Requirement: [E4-PANEL] Indicadores del panel de flota en pantalla
La web MUST mostrar en `/panel`, cuando `GET /api/panel` responde 200, la sección `Panel de flota` con `Disponibilidad` (un decimal y coma, `98,7 %`), `Viajes hoy`, `Ingresos` (euros con dos decimales desde `ingresosHoy` en céntimos, `0,00 €`), `Incidencias` (`<total> (<grave> grave)`, `graves` salvo con 1) y `Top salidas (7 d)`, sin recalcular los valores de la API. Con `top3` vacío MUST mostrar 'Todavía no hay salidas en los últimos 7 días'.

#### Scenario: [US-79] CA1 [E4-PANEL] u5 ve los indicadores del panel con los datos semilla
- **WHEN** u5 (X-Usuario u5) abre `/panel`, `GET /api/salud` da ahora 2026-12-01 09:10, `GET /api/panel` devuelve disponibilidad 100, vehiculosDisponibles 79, vehiculosOperativos 79, viajesHoy 0, ingresosHoy 0, incidenciasAbiertas { total: 1, grave: 1, leve: 0 } y top3 vacío, y la pantalla termina de cargar
- **THEN** se ve Disponibilidad '100,0 %', Viajes hoy '0', Ingresos '0,00 €', Incidencias '1 (1 grave)' y el Top salidas sin ninguna estación, con el texto 'Todavía no hay salidas en los últimos 7 días'

#### Scenario: [US-79] CA2 [E4-PANEL] u5 ve 98,7 % y 1 viaje tras desbloquear B-001
- **WHEN** u1 desbloquea B-001 a las 09:10 (POST /api/vehiculos/B-001/desbloquear responde 201), u5 abre `/panel` y `GET /api/panel` devuelve disponibilidad 98.7, vehiculosDisponibles 78, vehiculosOperativos 79, viajesHoy 1 e ingresosHoy 0
- **THEN** se ve Disponibilidad '98,7 %' y Viajes hoy '1'

### Requirement: [E4-R8] La pantalla solo muestra lo que el rol autoriza
La web MUST NOT decidir el rol por su cuenta: `Panel de flota` solo se muestra si `GET /api/panel` responde 200 y `Cola del operario` solo si `GET /api/incidencias` responde 200. Si los dos responden 409 `ROL_NO_AUTORIZADO`, MUST mostrar un aviso `role="status"` con el `message` y ' (ROL_NO_AUTORIZADO)' (D-080), sin indicadores, cola ni `Tomar`. Si solo uno responde 409, MUST omitir esa sección sin aviso.

#### Scenario: [US-79] CA3 [E4-R8] u1 no ve el panel ni la cola
- **WHEN** u1 abre `/panel` y la API responde 409 con code `ROL_NO_AUTORIZADO` tanto a `GET /api/panel` como a `GET /api/incidencias`, y la pantalla termina de cargar
- **THEN** se ve un aviso `role="status"` con el message de la API seguido de ' (ROL_NO_AUTORIZADO)' y no aparece la sección 'Panel de flota', ni la sección 'Cola del operario', ni ningún botón 'Tomar'

### Requirement: [E4-R10] Cola del operario en el orden de la API
La web MUST mostrar en `/panel`, cuando `GET /api/incidencias` responde 200, la sección `Cola del operario` con una fila por incidencia no `RESUELTA`, en el mismo orden en que las devuelve la API (GRAVE primero y luego por antigüedad, D-043) y sin reordenarlas. Cada fila MUST mostrar la gravedad (`GRAVE` o `LEVE`), el id del vehículo, el tipo en palabra (`Frenos`, `Luces`), la descripción entre comillas, el estado tal cual lo da la API y, si el estado es `ABIERTA`, el botón `Tomar`.

#### Scenario: [US-79] CA4 [E4-R10] u4 ve B-060 GRAVE antes que B-004 LEVE en la cola
- **WHEN** u4 (X-Usuario u4) abre `/panel` con `GET /api/incidencias` devolviendo, en este orden, INC-001 (B-060, FRENOS, GRAVE, ABIERTA, 'Freno trasero sin respuesta') e INC-002 (B-004, LUCES, LEVE, ABIERTA, 'Luz trasera no enciende' de u1), `GET /api/panel` respondiendo 409 `ROL_NO_AUTORIZADO`, y la pantalla termina de cargar
- **THEN** la lista muestra primero la fila de B-060 con 'Frenos', 'GRAVE' y 'ABIERTA' y después la de B-004 con 'Luces', 'LEVE' y 'ABIERTA', cada una con el botón 'Tomar', y no se ve la sección 'Panel de flota' ni aviso de rol

### Requirement: [E4-R9] Tomar una incidencia desde la cola
Al pulsar `Tomar` en una fila `ABIERTA` la web MUST enviar `PATCH /api/incidencias/:id` con `{ estado: "EN_REPARACION" }` y el `id` público de la incidencia (D-066) y, con 200, reconsultar la cola y mostrar la fila con `EN_REPARACION` y sin `Tomar`. Con un error de la API MUST mostrar un aviso `role="status"` con `message` y `(code)` (D-080) y reconsultar la cola. La web MUST NOT ofrecer saltar de `ABIERTA` a `RESUELTA`.

#### Scenario: [US-79] CA5 [E4-R9] u4 pulsa Tomar en B-060 y pasa a EN_REPARACION
- **WHEN** u4 ve la cola con INC-001 (B-060, Frenos, GRAVE, ABIERTA) e INC-002 (B-004, Luces, LEVE, ABIERTA), pulsa 'Tomar' en la fila de B-060 y la API responde 200 a `PATCH /api/incidencias/INC-001` con incidencia.estado=EN_REPARACION
- **THEN** la petición lleva el cuerpo { estado: "EN_REPARACION" }, la fila de B-060 muestra 'EN_REPARACION' sin botón 'Tomar' y la fila de B-004 sigue mostrando 'ABIERTA' con su botón 'Tomar'

### Requirement: [E5-R6] Botón Descargar mis viajes en Mi cuenta
La web MUST ofrecer en `/cuenta` la pantalla `Mi cuenta` con el botón 'Descargar mis viajes', visible para u1 a u5 sin comprobar el rol y también sin viajes (D-101). Al pulsarlo MUST pedir `GET /api/usuarios/<id>/viajes.csv` con `X-Usuario` del mismo usuario y entregar el cuerpo 200 sin modificarlo como `viajes.csv`. Con un error de la API MUST mostrar un aviso `role="status"` con `message` y ' (<code>)' (D-080), sin descargar.

#### Scenario: [US-84] CA1 [E5-R6] u1 ve el botón Descargar mis viajes en Mi cuenta
- **WHEN** u1 (X-Usuario u1, con préstamos FINALIZADO) abre `/cuenta`, pulsa el botón 'Descargar mis viajes' y `GET /api/usuarios/u1/viajes.csv` responde 200 con `Content-Type: text/csv; charset=utf-8` y un CSV con cabecera y 2 filas
- **THEN** la pantalla muestra el h2 'Mi cuenta' y el botón 'Descargar mis viajes' visible, la petición lleva `X-Usuario: u1`, se entrega el fichero `viajes.csv` con los mismos bytes que el cuerpo recibido (cabecera y 2 filas) y no aparece ningún aviso

#### Scenario: [US-84] CA2 [E5-R6] u4 OPERARIO ve el botón y descarga su CSV
- **WHEN** u4 OPERARIO (X-Usuario u4) abre `/cuenta`, pulsa el botón 'Descargar mis viajes' y `GET /api/usuarios/u4/viajes.csv` responde 200 con su CSV
- **THEN** la pantalla muestra el botón 'Descargar mis viajes' visible, la petición lleva `X-Usuario: u4`, se entrega el fichero `viajes.csv` con el cuerpo recibido y no aparece ningún aviso de rol

#### Scenario: [US-84] CA3 [E5-R6] u5 GESTOR ve el botón y descarga su CSV
- **WHEN** u5 GESTOR (X-Usuario u5) abre `/cuenta`, pulsa el botón 'Descargar mis viajes' y `GET /api/usuarios/u5/viajes.csv` responde 200 con su CSV
- **THEN** la pantalla muestra el botón 'Descargar mis viajes' visible, la petición lleva `X-Usuario: u5`, se entrega el fichero `viajes.csv` con el cuerpo recibido y no aparece ningún aviso de rol

#### Scenario: [US-84] CA4 [E5-R6] u1 sin viajes descarga solo la cabecera
- **WHEN** u1 (X-Usuario u1, sin ningún préstamo FINALIZADO) abre `/cuenta`, pulsa el botón 'Descargar mis viajes' y `GET /api/usuarios/u1/viajes.csv` responde 200 con solo la cabecera `codigo;vehiculo;tipo;origen;destino;inicio;fin;minutos;importe_eur;recargo_eur;total_eur`
- **THEN** el botón 'Descargar mis viajes' está visible antes de pulsar, se entrega el fichero `viajes.csv` que contiene solo esa cabecera, sin filas, y no aparece ningún aviso
