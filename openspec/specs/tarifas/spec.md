# tarifas Specification

## Purpose

TBD - created by archiving change e3-tarifas. Update Purpose after archive.

## Requirements

### Requirement: [E3-R1] Importe base del viaje al devolver
El sistema MUST calcular al devolver el importe base con `minutos`. Una bici MUST ser gratis `biciGratisMin` minutos y luego cobrar `bloqueCent` por bloque de `bloqueMin` empezado; un patinete, `patineteDesbloqueoCent` más `patineteMinCent` por minuto (D-103). La devolución MUST responder en `prestamo` `importeCent`, `recargoCent`, `bonoAplicado` y `totalCent`, y guardarlos; el desbloqueo MUST responder `importeCent` null.

#### Scenario: [US-40] CA1 [E3-R1] u1 devuelve B-001 a los 30 min y paga 0
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:30, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (30 min; bici_gratis_min=30)
- **THEN** responde 200 con minutos=30, importeCent=0, recargoCent=0, bonoAplicado=null y totalCent=0

#### Scenario: [US-40] CA2 [E3-R1] u1 devuelve B-001 a los 31 min y paga 50
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:29, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (31 min; bloque_min=15; bloque_cent=50)
- **THEN** responde 200 con minutos=31, importeCent=50, recargoCent=0, bonoAplicado=null y totalCent=50

#### Scenario: [US-40] CA3 [E3-R1] u1 devuelve B-001 a los 45 min y paga 50
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:15, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (45 min; bloque_min=15; bloque_cent=50)
- **THEN** responde 200 con minutos=45, importeCent=50, recargoCent=0, bonoAplicado=null y totalCent=50

#### Scenario: [US-40] CA4 [E3-R1] u1 devuelve B-001 a los 46 min y paga 100
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:14, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (46 min; bloque_min=15; bloque_cent=50)
- **THEN** responde 200 con minutos=46, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

#### Scenario: [US-40] CA5 [E3-R1] u1 devuelve B-001 a los 30 min 01 s y paga 50
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:30:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:01 (30 min 01 s)
- **THEN** responde 200 con minutos=31, importeCent=50, recargoCent=0, bonoAplicado=null y totalCent=50

#### Scenario: [US-40] CA6 [E3-R1] u1 devuelve B-001 a los 0 min y paga 0
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:00:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:00 (0 min)
- **THEN** responde 200 con minutos=0, importeCent=0, recargoCent=0, bonoAplicado=null y totalCent=0

#### Scenario: [US-41] CA1 [E3-R1] u1 devuelve P-003 a los 10 min y paga 200
- **WHEN** u1 no tiene bono, P-003 está EN_USO (batería 92) con préstamo EN_CURSO iniciado 2026-12-01 10:50, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; patinete_desbloqueo_cent=50; patinete_min_cent=15)
- **THEN** responde 200 con minutos=10, importeCent=200, recargoCent=0, bonoAplicado=null y totalCent=200

#### Scenario: [US-41] CA2 [E3-R1] u1 desbloquea B-002 y el importe queda sin calcular
- **WHEN** u1 no tiene bono, B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-01 10:00 (préstamo en curso, aún sin devolver)
- **THEN** responde 201, B-002 pasa a EN_USO y prestamo.importeCent=null

#### Scenario: [US-41] CA3 [E3-R1] u1 devuelve P-003 a los 0 min y paga 50
- **WHEN** u1 no tiene bono, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:00:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:00 (0 min; patinete_desbloqueo_cent=50)
- **THEN** responde 200 con minutos=0, importeCent=50, recargoCent=0, bonoAplicado=null y totalCent=50

#### Scenario: [US-41] CA4 [E3-R1] u1 devuelve P-003 a 1 s y paga 65
- **WHEN** u1 no tiene bono, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:00:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:01 (1 s; minutos=1)
- **THEN** responde 200 con minutos=1, importeCent=65, recargoCent=0, bonoAplicado=null y totalCent=65

### Requirement: [E3-R2] Bono vigente en el importe del viaje
El sistema MUST aplicar el bono cuya vigencia (`desde` a `hasta`, ambos incluidos, Europe/Madrid) contiene el día de inicio del préstamo; uno caducado o futuro MUST ignorarse. Con bono, una bici MUST ser gratis `biciBonoGratisMin` minutos. Con PLUS, un patinete MUST rebajarse `plusDescuentoPct` por ciento, con las mitades hacia arriba; BASICO no cambia el patinete. `bonoAplicado` MUST ser `BASICO`, `PLUS` o null sin bono vigente.

#### Scenario: [US-42] CA1 [E3-R2] u2 con BONO_PLUS paga 100 por 90 min en bici
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00, sin otros cargos hoy, y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:30 (90 min; bici_bono_gratis_min=60; bloque_min=15; bloque_cent=50)
- **THEN** responde 200 con minutos=90, importeCent=100, recargoCent=0, bonoAplicado=PLUS y totalCent=100

#### Scenario: [US-42] CA2 [E3-R2] u2 con BONO_PLUS paga 100 por 10 min en patinete
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50, sin otros cargos hoy, y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; plus_descuento_pct=50)
- **THEN** responde 200 con minutos=10, importeCent=100, recargoCent=0, bonoAplicado=PLUS y totalCent=100

#### Scenario: [US-42] CA3 [E3-R2] u2 con BONO_PLUS paga 108 por 11 min en patinete
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:49, sin otros cargos hoy, y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (11 min; 215 cent x 50 % = 107,5)
- **THEN** responde 200 con minutos=11, importeCent=108, recargoCent=0, bonoAplicado=PLUS y totalCent=108

#### Scenario: [US-42] CA4 [E3-R2] u3 con BONO_BASICO caducado paga 100 por 60 min
- **WHEN** u3 tiene BONO_BASICO del 2026-11-01 al 2026-11-30 (caducado), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00, sin otros cargos hoy, y u3 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

#### Scenario: [US-42] CA5 [E3-R2] u1 con BONO_BASICO paga 0 por 60 min
- **WHEN** u1 tiene BONO_BASICO del 2026-12-01 al 2026-12-30, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (60 min; bici_bono_gratis_min=60)
- **THEN** responde 200 con minutos=60, importeCent=0, recargoCent=0, bonoAplicado=BASICO y totalCent=0

#### Scenario: [US-42] CA6 [E3-R2] u1 con BONO_BASICO paga 50 por 61 min
- **WHEN** u1 tiene BONO_BASICO del 2026-12-01 al 2026-12-30, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 08:59, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (61 min)
- **THEN** responde 200 con minutos=61, importeCent=50, recargoCent=0, bonoAplicado=BASICO y totalCent=50

#### Scenario: [US-42] CA7 [E3-R2] u1 con BONO_BASICO paga 200 en patinete sin descuento
- **WHEN** u1 tiene BONO_BASICO del 2026-12-01 al 2026-12-30, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; el patinete no cambia)
- **THEN** responde 200 con minutos=10, importeCent=200, recargoCent=0, bonoAplicado=BASICO y totalCent=200

#### Scenario: [US-43] CA1 [E3-R2] u2 usa el bono el primer día de vigencia
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-11-15 09:00 (primer día del bono, desde incluido) y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-11-15 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=0, recargoCent=0, bonoAplicado=PLUS y totalCent=0

#### Scenario: [US-43] CA2 [E3-R2] u2 sin bono el día antes de desde
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-11-14 09:00 (un día antes de desde) y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-11-14 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

#### Scenario: [US-43] CA3 [E3-R2] u2 usa el bono el último día aunque devuelva el 15-dic
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-14 21:50 (último día del bono, hasta incluido; la devolución es ya el 15-dic) y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-15 00:10 (140 min)
- **THEN** responde 200 con minutos=140, importeCent=300, recargoCent=0, bonoAplicado=PLUS y totalCent=300

#### Scenario: [US-43] CA4 [E3-R2] u2 sin bono un día después de hasta
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-15 09:00 (un día después de hasta) y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-15 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

#### Scenario: [US-43] CA5 [E3-R2] u3 usa el bono el último día aunque devuelva el 1-dic
- **WHEN** u3 tiene BONO_BASICO del 2026-11-01 al 2026-11-30, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-11-30 21:50 (último día del bono; la devolución es el 1-dic) y u3 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 00:10 (140 min)
- **THEN** responde 200 con minutos=140, importeCent=300, recargoCent=0, bonoAplicado=BASICO y totalCent=300

#### Scenario: [US-43] CA6 [E3-R2] u1 sin bono si su BONO_PLUS aún no es vigente
- **WHEN** u1 tiene BONO_PLUS contratado del 2026-12-05 al 2027-01-03 (aún no vigente), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

### Requirement: [E3-R3] Tope diario del importe por usuario
El sistema MUST limitar el importe a `min(importe con bono, max(0, topeDiarioCent - ya pagado hoy))`, donde "ya pagado hoy" es la suma de `importeCent` de los préstamos FINALIZADO del mismo usuario devueltos el día de la devolución (Europe/Madrid). El tope MUST aplicarse después del bono (D-053) y ser por usuario, también en las devoluciones en zona (D-065). El recargo de [E3-R4] y el recargo de devolución libre `recargoLibreCent` ([CR1-C5]) MUST NOT limitarse ni contar para el tope.

#### Scenario: [US-44] CA1 [E3-R3] u1 con 500 pagados hoy paga solo 100 de una tarifa de 200
- **WHEN** u1 no tiene bono, hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=500, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200; tope_diario_cent=600)
- **THEN** responde 200 con importeCent=100, recargoCent=0 y totalCent=100

#### Scenario: [US-44] CA2 [E3-R3] u1 con 400 pagados hoy paga 200 y alcanza el tope justo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=400, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200; tope justo alcanzado)
- **THEN** responde 200 con importeCent=200, recargoCent=0 y totalCent=200

#### Scenario: [US-44] CA3 [E3-R3] u1 con el tope superado paga 0
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=600 (tope superado), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:14 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (46 min; tarifa 100)
- **THEN** responde 200 con importeCent=0, recargoCent=0 y totalCent=0

#### Scenario: [US-44] CA4 [E3-R3] el tope de u1 no afecta a u2
- **WHEN** u2 tiene BONO_PLUS vigente, u1 ya pagó 600 hoy, u2 no tiene otros cargos hoy, P-003 está EN_USO con préstamo EN_CURSO de u2 iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; el tope es por usuario)
- **THEN** responde 200 con importeCent=100, recargoCent=0 y totalCent=100

#### Scenario: [US-44] CA5 [E3-R3] el día del tope es el de la devolución
- **WHEN** u1 no tiene bono, u1 pagó importeCent=600 el 2026-11-30 y nada el 2026-12-01, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-11-30 21:50 (el día que cuenta es el de la devolución) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 00:10 (140 min; tarifa 400)
- **THEN** responde 200 con minutos=140, importeCent=400, recargoCent=0 y totalCent=400

#### Scenario: [US-44] CA6 [E3-R3] u1 con 5,00 € pagados hoy alcanza el tope y paga 100 más 100 de recargo
- **WHEN** u1 no tiene bono, hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=500, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tarifa 200; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=100 (tope alcanzado) y recargoCent=100 (fuera del tope)

#### Scenario: [US-44] CA7 [E3-R3] u1 con 6,00 € y recargo previo paga 0 de tarifa y 100 de recargo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=600 y recargoCent=100 (recargo libre previo), P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=0 y recargoCent=100

#### Scenario: [US-45] CA1 [E3-R3] u2 con BONO_PLUS y 550 pagados paga 50 (no 25)
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=550, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200, con bono 100, el tope deja 50; no 25)
- **THEN** responde 200 con minutos=10, importeCent=50, recargoCent=0, bonoAplicado=PLUS y totalCent=50

#### Scenario: [US-45] CA2 [E3-R3] u2 con BONO_PLUS y 500 pagados paga 100 hasta el tope justo
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=500, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; con bono 100, cabe justo hasta el tope)
- **THEN** responde 200 con minutos=10, importeCent=100, recargoCent=0, bonoAplicado=PLUS y totalCent=100

#### Scenario: [US-45] CA3 [E3-R3] u2 con BONO_PLUS y el tope alcanzado paga 0
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=600, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; con bono 100, tope ya alcanzado)
- **THEN** responde 200 con minutos=10, importeCent=0, recargoCent=0, bonoAplicado=PLUS y totalCent=0

#### Scenario: [US-45] CA4 [E3-R3] u2 con BONO_PLUS redondea 108 y el tope deja 50
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=550, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:49 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (11 min; 215 con tarifa, 108 con bono tras redondeo, el tope deja 50)
- **THEN** responde 200 con minutos=11, importeCent=50, recargoCent=0, bonoAplicado=PLUS y totalCent=50

#### Scenario: [US-45] CA5 [E3-R3] u1 con BONO_BASICO y 580 pagados paga 20
- **WHEN** u1 tiene BONO_BASICO del 2026-12-01 al 2026-12-30, hoy ya tiene un préstamo FINALIZADO con importeCent=580, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 08:30 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (90 min; con bono 30 extra = 2 bloques = 100, el tope deja 20)
- **THEN** responde 200 con minutos=90, importeCent=20, recargoCent=0, bonoAplicado=BASICO y totalCent=20

#### Scenario: [US-45] CA6 [E3-R3] u2 con BONO_PLUS a 300 min limita a 600 y suma recargo 500
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 08:00 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:00 (300 min; con bono 240 extra = 16 bloques = 800; tope 600; recargo aparte)
- **THEN** responde 200 con minutos=300, excedido=true, importeCent=600, recargoCent=500, bonoAplicado=PLUS y totalCent=1100

#### Scenario: [US-45] CA7 [E3-R3] el recargo de 500 ya pagado no cuenta para el tope
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=400 y recargoCent=500 (el recargo no cuenta para el tope), P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; con bono 100, quedan 200 hasta el tope)
- **THEN** responde 200 con minutos=10, importeCent=100, recargoCent=0, bonoAplicado=PLUS y totalCent=100

#### Scenario: [US-45] CA8 [E3-R3] u2 con BONO_PLUS y 5,50 € pagados paga 50 de tarifa y 100 de recargo
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=550, P-004 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03} con X-Reloj 2026-12-01 09:50 (10 min; plus_descuento_pct=50; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=50 (primero el bono: 200 pasa a 100; después el tope: faltan 50) y recargoCent=100

### Requirement: [E3-R4] Recargo por superar las 4 horas
El sistema MUST sumar `recargoCent` al cobro de una devolución con `excedido = true` (E2-R12: `minutos` mayor que `excesoMin`, o préstamo ya marcado por el mantenimiento). Con exactamente `excesoMin` minutos MUST NOT cobrar recargo. El recargo MUST sumarse después del tope diario, aunque esté alcanzado, y no cuenta para el tope de los viajes siguientes. Con `zonaId` MUST sumarse además `recargoLibreCent` ([CR1-C5]). `totalCent = importeCent + recargoCent`.

#### Scenario: [US-46] CA1 [E3-R4] u1 a 260 min paga 600 más recargo 500
- **WHEN** u1 no tiene bono, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30 (4 h 20 min = 260 min; tarifa 800 limitada a 600)
- **THEN** responde 200 con minutos=260, excedido=true, importeCent=600, recargoCent=500 y totalCent=1100

#### Scenario: [US-46] CA2 [E3-R4] u1 a 240 min 01 s paga recargo
- **WHEN** u1 no tiene bono, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:00:01 (240 min 01 s; minutos=241)
- **THEN** responde 200 con minutos=241, excedido=true, importeCent=600, recargoCent=500 y totalCent=1100

#### Scenario: [US-46] CA3 [E3-R4] u1 a exactamente 240 min no paga recargo
- **WHEN** u1 no tiene bono, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:00 (exactamente 240 min; no supera las 4 h; exceso_min=240)
- **THEN** responde 200 con minutos=240, excedido=false, importeCent=600, recargoCent=0 y totalCent=600

#### Scenario: [US-46] CA4 [E3-R4] u1 con tope alcanzado paga solo el recargo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=600, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:01 (241 min; el recargo va después del tope)
- **THEN** responde 200 con minutos=241, excedido=true, importeCent=0, recargoCent=500 y totalCent=500

#### Scenario: [US-46] CA5 [E3-R4] un recargo ya pagado no reduce el siguiente importe
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=100 y recargoCent=500 (el recargo no cuenta para el tope), P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200)
- **THEN** responde 200 con importeCent=200, recargoCent=0 y totalCent=200

#### Scenario: [US-46] CA6 [E3-R4] u1 excedido devuelve P-017 en Z-01 y paga recargo 600
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 13:30 (4 h 20 min; exceso_min=240; tope_diario_cent=600; recargo_cent=500; recargo_libre_cent=100)
- **THEN** responde 200 con excedido=true, importeCent=600, recargoCent=600 y totalCent=1200

#### Scenario: [US-46] CA7 [E3-R4] u1 excedido devuelve B-001 en ST-05 y paga recargo 500
- **WHEN** u1 no tiene bono, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30 (4 h 20 min; exceso_min=240; tope_diario_cent=600; recargo_cent=500)
- **THEN** responde 200 con excedido=true, importeCent=600, recargoCent=500 y totalCent=1100

#### Scenario: [US-46] CA8 [E3-R4] u1 excedido devuelve P-017 en ST-06 sin recargo libre
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-06} con X-Reloj 2026-12-01 13:30 (4 h 20 min; exceso_min=240; recargo_cent=500)
- **THEN** responde 200 con excedido=true y recargoCent=500 (devolución en estación: sin recargo libre)

### Requirement: [E3-R5] Bloqueo de 7 días tras dos excesos en 30 días
El sistema MUST bloquear `bloqueoDias` días desde su devolución cada exceso con otro anterior a menos de `ventanaExcesosDias` días (720 h: con exactamente 720 h no cuenta), también si ya hubo bloqueo (D-104). El bloqueo MUST durar mientras `now < hasta` (D-072) y dar 409 `USUARIO_BLOQUEADO` al reservar o desbloquear (E2-R3). MUST nacer al devolver, no al marcarlo el mantenimiento. La devolución MUST responder `bloqueo`: null o `{ hasta }` en ISO UTC.

#### Scenario: [US-47] CA1 [E3-R5] u3 bloqueada no puede desbloquear B-002
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00 (bloqueada hasta 2026-11-27 12:00), B-002 está DISPONIBLE en ST-01 y u3 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-11-25 10:00
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-47] CA2 [E3-R5] u3 bloqueada no puede reservar B-002
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00, B-002 está DISPONIBLE en ST-01 y u3 hace POST /api/vehiculos/B-002/reservar con X-Reloj 2026-11-25 10:00
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-47] CA3 [E3-R5] u3 sigue bloqueada un segundo antes del fin
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00, B-002 está DISPONIBLE en ST-01 y u3 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-11-27 11:59:59
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-47] CA4 [E3-R5] u3 desbloquea B-002 al terminar el bloqueo
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00, B-002 está DISPONIBLE en ST-01 y u3 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-11-27 12:00:00
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-47] CA5 [E3-R5] u1 sigue bloqueada un segundo antes de 2026-12-08 13:30
- **WHEN** u1 tiene excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30, B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-08 13:29:59
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-47] CA6 [E3-R5] u1 desbloquea B-002 en el fin exacto del bloqueo
- **WHEN** u1 tiene excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30, B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-08 13:30:00 (fin del bloqueo exclusivo)
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-48] CA1 [E3-R5] u1 devuelve su segundo exceso en 11 días y queda bloqueada
- **WHEN** u1 tiene un exceso devuelto el 2026-11-20 12:00, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30 (260 min, segundo exceso en 11 días)
- **THEN** responde 200 con excedido=true y bloqueo.hasta igual a 2026-12-08 13:30 (Europe/Madrid)

#### Scenario: [US-48] CA2 [E3-R5] u1 con un único exceso puede desbloquear
- **WHEN** u1 tiene un único exceso devuelto el 2026-12-01 13:30, B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-01 14:00
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-48] CA3 [E3-R5] u1 con excesos separados 61 días puede desbloquear
- **WHEN** u1 tiene excesos devueltos el 2026-10-01 12:00 y el 2026-12-01 13:30 (61 días entre ambos, fuera de la ventana), B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-01 14:00
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-48] CA4 [E3-R5] el mantenimiento marca el exceso sin bloquear
- **WHEN** u1 tiene un exceso devuelto el 2026-11-20 12:00, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y se hace POST /api/mantenimiento/ejecutar con X-Reloj 2026-12-01 13:30 (260 min, el viaje sigue en curso)
- **THEN** responde 200 con prestamosExcedidos=1 y el préstamo sigue EN_CURSO con excedido=true

#### Scenario: [US-48] CA5 [E3-R5] u1 devuelve un préstamo ya marcado y queda bloqueada
- **WHEN** u1 tiene un exceso devuelto el 2026-11-20 12:00, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 marcado excedido por el mantenimiento a las 13:30, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 14:00 (290 min)
- **THEN** responde 200 con minutos=290, excedido=true, importeCent=600, recargoCent=500, totalCent=1100 y bloqueo.hasta igual a 2026-12-08 14:00 (Europe/Madrid)

#### Scenario: [US-48] CA6 [E3-R5] u1 sin bloqueo con exceso previo a exactamente 720 h
- **WHEN** u1 tiene un exceso devuelto el 2026-11-01 13:30:00 (exactamente 720 h antes), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30:00 (260 min)
- **THEN** responde 200 con excedido=true y bloqueo=null

#### Scenario: [US-48] CA7 [E3-R5] u1 bloqueada con exceso previo a 719 h 59 min 59 s
- **WHEN** u1 tiene un exceso devuelto el 2026-11-01 13:30:01 (719 h 59 min 59 s antes), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30:00 (260 min)
- **THEN** responde 200 con excedido=true y bloqueo.hasta igual a 2026-12-08 13:30 (Europe/Madrid)

#### Scenario: [US-48] CA8 [E3-R5] u3 con bloqueo ya terminado se bloquea de nuevo en el tercer exceso
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00 (bloqueo ya terminado el 2026-11-27 12:00), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-05 09:10 y u3 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-05 13:30 (260 min, tercer exceso a 15 días del segundo)
- **THEN** responde 200 con excedido=true y bloqueo.hasta igual a 2026-12-12 13:30 (Europe/Madrid)

### Requirement: [CR1-C5] Recargo de 1,00 € en la devolución libre
El sistema MUST sumar `recargoLibreCent` a `recargoCent` en toda devolución con `zonaId` (D-053). El recargo libre MUST NOT descontarse con bono ni limitarse por el tope diario, y MUST sumarse al recargo por exceso de [E3-R4] si el viaje está `excedido`. Una incidencia LEVE del titular MUST NOT impedir el cobro. `totalCent = importeCent + recargoCent`.

#### Scenario: [US-135] CA1 [CR1-C5] u1 devuelve P-017 en Z-01 tras 10 min y paga 300
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con batería 20 y préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; patinete_desbloqueo_cent=50; patinete_min_cent=15; recargo_libre_cent=100; descarga_min_por_punto=3)
- **THEN** responde 200 con minutos=10, importeCent=200, recargoCent=100, totalCent=300 y bateria=17

#### Scenario: [US-135] CA2 [CR1-C5] u2 con BONO_PLUS devuelve P-004 en Z-03 y paga 200
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, sin otros cargos hoy, P-004 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03} con X-Reloj 2026-12-01 09:50 (10 min; plus_descuento_pct=50; recargo_libre_cent=100)
- **THEN** responde 200 con minutos=10, bonoAplicado=PLUS, importeCent=100, recargoCent=100, totalCent=200 y bateria=85, y P-004 pasa a FUERA_DE_ESTACION

#### Scenario: [US-135] CA3 [CR1-C5] u1 con incidencia LEVE propia paga el recargo libre
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40, u1 reportó a las 09:45 una incidencia LEVE (POST /api/vehiculos/P-017/incidencias {tipo: LUCES, descripcion: Luz trasera no enciende}) y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=200, recargoCent=100 y totalCent=300, y P-017 pasa a FUERA_DE_ESTACION

#### Scenario: [US-135] CA6 [CR1-C5] u1 excedido en devolución libre paga recargo 600 y total 1200
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 13:30 (4 h 20 min; exceso_min=240; recargo_cent=500; recargo_libre_cent=100; tope_diario_cent=600)
- **THEN** responde 200 con excedido=true, recargoCent=600 (500 + 100), importeCent=600 y totalCent=1200

### Requirement: [CR1-C5] Una GRAVE del titular anula también el recargo libre
El sistema MUST dejar `importeCent`, `recargoCent` y `totalCent` a 0 en una devolución con `zonaId` cuando el titular tiene una incidencia GRAVE propia sobre el vehículo de su préstamo EN_CURSO: [E4-R7] gana y el recargo libre no se cobra (D-053). El vehículo MUST quedar AVERIADO conservando `zonaId` y con `estacionId` null (D-061).

#### Scenario: [US-135] CA5 [CR1-C5] u1 con GRAVE propia no paga ni recargo libre
- **WHEN** P-017 está EN_USO con préstamo EN_CURSO de u1 iniciado 2026-12-01 09:40, u1 reportó a las 09:45 una incidencia GRAVE (POST /api/vehiculos/P-017/incidencias {tipo: FRENOS, descripcion: Frenos sin respuesta}) y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=0, recargoCent=0 y totalCent=0 (E4-R7 gana: el recargo libre no se cobra), y P-017 pasa a AVERIADO con zonaId=Z-01 y estacionId=null

### Requirement: [CR1-C4] Una GRAVE ajena no anula el cobro de la devolución libre
El sistema MUST cobrar importe y recargo libre de una devolución con `zonaId` aunque otro usuario haya reportado una incidencia GRAVE sobre el vehículo: [E4-R7] solo aplica a la incidencia del titular. El vehículo MUST quedar AVERIADO con `zonaId` y `estacionId` null (D-061).

#### Scenario: [US-135] CA4 [CR1-C4] u1 con GRAVE de u2 sobre P-017 paga 300 y P-017 queda AVERIADO
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO de u1 iniciado 2026-12-01 09:40, u2 reportó a las 09:45 una incidencia GRAVE sobre P-017 (POST /api/vehiculos/P-017/incidencias {tipo: FRENOS, descripcion: Frenos sin respuesta}) y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=200, recargoCent=100 y totalCent=300 (E4-R7 solo aplica a la incidencia del titular), y P-017 pasa a AVERIADO con zonaId=Z-01 y estacionId=null

### Requirement: [CR1-C5] El tope diario no incluye el recargo de devolución libre
El sistema MUST aplicar el tope diario a `importeCent` en una devolución con `zonaId` igual que en estación (D-065) y MUST NOT contar `recargoCent` previo en "ya pagado hoy". El recargo libre MUST sumarse después del bono y del tope (D-053), aunque el tope esté alcanzado.

#### Scenario: [US-136] CA1 [CR1-C5] u1 con 5,00 € pagados hoy paga 100 de tarifa y 100 de recargo
- **WHEN** u1 no tiene bono, hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=500, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tarifa 200; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=100, recargoCent=100 y totalCent=200

#### Scenario: [US-136] CA2 [CR1-C5] u1 con 5,00 € de tarifa y 1,00 € de recargo previo paga 100 y 100
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=500 y recargoCent=100 (recargo libre previo), P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=100 y recargoCent=100 (el recargo previo no cuenta para el tope)

#### Scenario: [US-136] CA3 [CR1-C5] u1 con 4,00 € pagados hoy alcanza el tope justo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=400 (el tope quedará justo alcanzado), P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tarifa 200; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=200 y recargoCent=100

#### Scenario: [US-136] CA4 [CR1-C5] u1 con 6,00 € pagados hoy paga 0 de tarifa y 100 de recargo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=600, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=0 y recargoCent=100

#### Scenario: [US-136] CA5 [CR1-C5] u2 con BONO_PLUS y 5,50 € pagados paga 50 de tarifa y 100 de recargo
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=550, P-004 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03} con X-Reloj 2026-12-01 09:50 (10 min; plus_descuento_pct=50; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con minutos=10, bonoAplicado=PLUS, importeCent=50 (200 con bono 100, el tope deja 50), recargoCent=100 y totalCent=150

### Requirement: [E3-R6] Contratar un bono de 30 días
El sistema MUST contratar un bono con `POST /api/usuarios/:id/bonos` `{ tipo, desde }` (D-105). `tipo` MUST ser `BASICO` o `PLUS` y `desde` una fecha `YYYY-MM-DD` real; si no, 422 `PARAMETRO_INVALIDO`. `desde` anterior a hoy (Europe/Madrid; hoy vale a cualquier hora) MUST dar 422 `FECHA_NO_PERMITIDA`, y gana `PARAMETRO_INVALIDO`. `hasta` MUST ser `desde` más `bonoDias` menos 1 días. El éxito MUST dar 201 con `bono`; un error no MUST crear bono.

#### Scenario: [US-50] CA1 [E3-R6] u1 contrata PLUS desde 2026-12-01
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-50] CA2 [E3-R6] u1 contrata PLUS desde 2026-12-02
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-02} con X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-02 y hasta=2026-12-31

#### Scenario: [US-50] CA3 [E3-R6] u1 contrata PLUS desde 2026-12-15 y acaba en 2027
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-15} con X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-15 y hasta=2027-01-13

#### Scenario: [US-50] CA4 [E3-R6] u1 no puede contratar con desde anterior a hoy
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-11-30} con X-Reloj 2026-12-01 10:00
- **THEN** responde 422 con code `FECHA_NO_PERMITIDA` y u1 sigue sin bono

#### Scenario: [US-50] CA5 [E3-R6] u1 contrata con desde igual a hoy a las 23:59
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 23:59 (desde = hoy a cualquier hora)
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-50] CA6 [E3-R6] u1 contrata con desde igual a hoy a las 00:00
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 00:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-50] CA7 [E3-R6] u1 no puede contratar con desde de ayer tras el cambio de día
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-02 00:00 (cambio de día natural en Europe/Madrid)
- **THEN** responde 422 con code `FECHA_NO_PERMITIDA` y u1 sigue sin bono

#### Scenario: [US-51] CA1 [E3-R6] u1 no contrata con tipo BONO_PLUS
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: BONO_PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00 (el valor de tipo es BASICO o PLUS)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA2 [E3-R6] u1 no contrata con tipo ANUAL
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: ANUAL, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00 (tipo desconocido)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA3 [E3-R6] u1 no contrata sin tipo
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {desde: 2026-12-01} con X-Reloj 2026-12-01 10:00 (tipo ausente)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA4 [E3-R6] u1 no contrata sin desde
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS} con X-Reloj 2026-12-01 10:00 (desde ausente)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA5 [E3-R6] u1 no contrata con fecha 01/12/2026
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: "01/12/2026"} con X-Reloj 2026-12-01 10:00 (formato distinto de YYYY-MM-DD)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA6 [E3-R6] u1 no contrata con fecha inexistente 2026-02-30
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-02-30} con X-Reloj 2026-12-01 10:00 (fecha inexistente)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA7 [E3-R6] gana PARAMETRO_INVALIDO sobre FECHA_NO_PERMITIDA
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {desde: 2026-11-30} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (titular; tipo ausente y desde anterior a hoy)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA8 [E3-R6] gana PARAMETRO_INVALIDO sobre solape y fecha pasada
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-11-30} con X-Usuario u2 y X-Reloj 2026-12-01 10:00 (titular; tipo desconocido, desde anterior a hoy y solapado a la vez)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

### Requirement: [E3-R7] Un bono nuevo no puede solapar con otro
El sistema MUST rechazar con 409 `BONO_YA_ACTIVO` contratar un bono cuyo periodo `desde` a `hasta` (ambos incluidos) coincida en algún día con el de otro bono del mismo usuario, vigente, futuro o con un día en común. Un bono ya caducado MUST NOT impedir contratar. Con error no MUST crearse ningún bono. La precedencia al contratar (D-105) MUST ser `PARAMETRO_INVALIDO`, `FECHA_NO_PERMITIDA` y después `BONO_YA_ACTIVO`.

#### Scenario: [US-52] CA1 [E3-R7] u2 no contrata BASICO desde 2026-12-10 con PLUS vigente
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-10} con X-Reloj 2026-12-01 10:00
- **THEN** responde 409 con code `BONO_YA_ACTIVO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-52] CA2 [E3-R7] u2 no contrata BASICO desde el último día del bono vigente
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-14} con X-Reloj 2026-12-01 10:00 (último día del bono vigente, hasta incluido)
- **THEN** responde 409 con code `BONO_YA_ACTIVO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-52] CA3 [E3-R7] u2 contrata BASICO desde el día siguiente al fin del bono
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Reloj 2026-12-01 10:00 (día siguiente, sin solape)
- **THEN** responde 201 con bono tipo=BASICO, desde=2026-12-15 y hasta=2027-01-13

#### Scenario: [US-52] CA4 [E3-R7] u3 contrata PLUS con el BONO_BASICO caducado
- **WHEN** u3 tiene BONO_BASICO del 2026-11-01 al 2026-11-30 (caducado) y hace POST /api/usuarios/u3/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-52] CA5 [E3-R7] u1 no contrata si su periodo solapa con un bono futuro
- **WHEN** u1 tiene BONO_PLUS contratado del 2026-12-20 al 2027-01-18 (aún no vigente) y hace POST /api/usuarios/u1/bonos {tipo: BASICO, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00 (hasta 2026-12-30 solapa con el existente)
- **THEN** responde 409 con code `BONO_YA_ACTIVO` y u1 sigue con un único bono PLUS del 2026-12-20 al 2027-01-18

#### Scenario: [US-52] CA6 [E3-R7] gana FECHA_NO_PERMITIDA sobre BONO_YA_ACTIVO
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-11-30} con X-Usuario u2 y X-Reloj 2026-12-01 10:00 (titular; desde anterior a hoy y solapado)
- **THEN** responde 422 con code `FECHA_NO_PERMITIDA` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-52] CA7 [E3-R7] gana PARAMETRO_INVALIDO sobre BONO_YA_ACTIVO
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-12-10} con X-Usuario u2 y X-Reloj 2026-12-01 10:00 (titular; tipo desconocido y solapado)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

### Requirement: [E3-R8] Solo el titular consulta su cuenta
El sistema MUST ofrecer "Mi cuenta" en `GET /api/usuarios/:id/cuenta` (D-106). Sin `X-Usuario` o con uno fuera de u1 a u5 MUST responder 422 `PARAMETRO_INVALIDO` (D-097). Con un `X-Usuario` válido distinto de `:id` MUST responder 409 `NO_ES_TITULAR`, también si `:id` no existe y para cualquier rol (OPERARIO y GESTOR incluidos). El titular de cualquier rol MUST obtener 200; no se usa `ROL_NO_AUTORIZADO`.

#### Scenario: [US-53] CA1 [E3-R8] u1 no ve la cuenta de u2
- **WHEN** u2 existe y u1 hace GET /api/usuarios/u2/cuenta con X-Usuario u1
- **THEN** responde 409 con code `NO_ES_TITULAR`

#### Scenario: [US-53] CA2 [E3-R8] el operario u4 no ve la cuenta de u1
- **WHEN** u1 existe, u4 es OPERARIO y u4 hace GET /api/usuarios/u1/cuenta con X-Usuario u4
- **THEN** responde 409 con code `NO_ES_TITULAR`

#### Scenario: [US-53] CA3 [E3-R8] u1 ve su propia cuenta
- **WHEN** u1 no tiene bono y hace GET /api/usuarios/u1/cuenta con X-Usuario u1
- **THEN** responde 200

#### Scenario: [US-53] CA4 [E3-R8] la cuenta sin X-Usuario es inválida
- **WHEN** u1 existe y se hace GET /api/usuarios/u1/cuenta sin X-Usuario
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-53] CA5 [E3-R8] la cuenta con X-Usuario u9 es inválida
- **WHEN** u1 existe y se hace GET /api/usuarios/u1/cuenta con X-Usuario u9 (fuera de u1 a u5)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-53] CA6 [E3-R8] u1 consulta la cuenta de u9 que no existe
- **WHEN** u9 no existe y u1 hace GET /api/usuarios/u9/cuenta con X-Usuario u1
- **THEN** responde 409 con code `NO_ES_TITULAR`

#### Scenario: [US-53] CA7 [E3-R8] el gestor u5 ve su propia cuenta
- **WHEN** u5 es GESTOR y hace GET /api/usuarios/u5/cuenta con X-Usuario u5
- **THEN** responde 200

### Requirement: [E3-R8] Solo el titular contrata su bono
El sistema MUST permitir `POST /api/usuarios/:id/bonos` solo al titular, con cualquier rol (D-106, D-108). Sin `X-Usuario` o con uno fuera de u1 a u5 MUST responder 422 `PARAMETRO_INVALIDO`, aunque el cuerpo sea inválido. Con un `X-Usuario` válido distinto de `:id` MUST responder 409 `NO_ES_TITULAR`, también si `:id` no existe, y MUST NOT crear ningún bono. El titular con cuerpo válido MUST obtener 201.

#### Scenario: [US-54] CA1 [E3-R8] u1 no contrata un bono a u2
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS

#### Scenario: [US-54] CA2 [E3-R8] contratar sin X-Usuario es inválido
- **WHEN** u1 no tiene bono y se hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} sin X-Usuario y con X-Reloj 2026-12-01 10:00
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-54] CA3 [E3-R8] el operario u4 contrata su propio bono
- **WHEN** u4 es OPERARIO y no tiene bono, y u4 hace POST /api/usuarios/u4/bonos {tipo: PLUS, desde: 2026-12-01} con X-Usuario u4 y X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-54] CA4 [E3-R8] el gestor u5 no contrata un bono a u1
- **WHEN** u1 no tiene bono, u5 es GESTOR y u5 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Usuario u5 y X-Reloj 2026-12-01 10:00
- **THEN** responde 409 con code `NO_ES_TITULAR` y u1 sigue sin bono

#### Scenario: [US-54] CA5 [E3-R8] u1 contrata un bono a u9 que no existe
- **WHEN** u9 no existe y u1 hace POST /api/usuarios/u9/bonos {tipo: PLUS, desde: 2026-12-01} con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 409 con code `NO_ES_TITULAR`

#### Scenario: [US-54] CA6 [E3-R8] la cabecera se valida antes que NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y se hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-12-15} sin X-Usuario y con X-Reloj 2026-12-01 10:00 (la cabecera se valida antes que NO_ES_TITULAR)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-54] CA7 [E3-R8] contratar con X-Usuario u9 es inválido
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y se hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Usuario u9 (fuera de u1 a u5) y X-Reloj 2026-12-01 10:00
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-54] CA8 [E3-R8] u2 titular contrata BASICO con cuerpo válido
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u2 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Usuario u2 y X-Reloj 2026-12-01 10:00 (titular, cuerpo válido)
- **THEN** responde 201 con bono tipo=BASICO, desde=2026-12-15 y hasta=2027-01-13

### Requirement: [E3-R8] NO_ES_TITULAR gana sobre las validaciones del cuerpo del bono
El sistema MUST comprobar `NO_ES_TITULAR` antes que cualquier validación del cuerpo en `POST /api/usuarios/:id/bonos` (D-108). El orden MUST ser: cabecera `X-Usuario` (422), `NO_ES_TITULAR` (409), `PARAMETRO_INVALIDO`, `FECHA_NO_PERMITIDA` y `BONO_YA_ACTIVO`. Un no titular MUST recibir 409 `NO_ES_TITULAR` y MUST NOT crearse ningún bono, sea cual sea el error del cuerpo.

#### Scenario: [US-55] CA1 [E3-R8] u1 con tipo ANUAL sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u1 no tiene bono, u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-12-15} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (tipo desconocido: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-55] CA2 [E3-R8] u1 sin tipo sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {desde: 2026-12-15} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (tipo ausente: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-55] CA3 [E3-R8] u1 sin desde sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (desde ausente: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-55] CA4 [E3-R8] u1 con fecha 15/12/2026 sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: "15/12/2026"} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (formato de fecha inválido: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-55] CA5 [E3-R8] u1 con fecha 2026-02-30 sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-02-30} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (fecha inexistente: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-56] CA1 [E3-R8] u1 con desde anterior a hoy sobre u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-11-30} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (desde anterior a hoy: gana NO_ES_TITULAR frente a FECHA_NO_PERMITIDA)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-56] CA2 [E3-R8] u1 con periodo solapado sobre u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-10} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (solapado: gana NO_ES_TITULAR frente a BONO_YA_ACTIVO)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-56] CA3 [E3-R8] el gestor u5 con todo inválido recibe NO_ES_TITULAR
- **WHEN** u1 no tiene bono, u5 es GESTOR y u5 hace POST /api/usuarios/u1/bonos {tipo: ANUAL, desde: 2026-11-30} con X-Usuario u5 y X-Reloj 2026-12-01 10:00 (todo inválido: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u1 sigue sin bono

#### Scenario: [US-56] CA4 [E3-R8] el operario u4 con desde anterior a hoy recibe NO_ES_TITULAR
- **WHEN** u1 no tiene bono, u4 es OPERARIO y u4 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-11-30} con X-Usuario u4 y X-Reloj 2026-12-01 10:00 (desde anterior a hoy: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u1 sigue sin bono

### Requirement: [E3-R9] Mi cuenta muestra el total pagado hoy
El sistema MUST devolver en `GET /api/usuarios/:id/cuenta` el campo `totalPagadoHoyCent` (D-107): la suma de `totalCent` (`importeCent` más `recargoCent`) de los préstamos FINALIZADO del titular cuya devolución cae en el día natural de `X-Reloj` en Europe/Madrid. Lo pagado otro día MUST NOT sumarse. Sin préstamos devueltos hoy MUST valer 0. Para el tope de [E3-R3] sigue contando solo `importeCent` ([E3-R4]).

#### Scenario: [US-57] CA1 [E3-R9] u1 ve 300 pagados con dos préstamos de 100 y 200
- **WHEN** u1 no tiene bloqueo, hoy (2026-12-01) tiene dos préstamos FINALIZADO con importeCent=100 y importeCent=200, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 200 con totalPagadoHoyCent=300

#### Scenario: [US-57] CA2 [E3-R9] u1 sin préstamos hoy ve 0 pagados y sin bloqueo
- **WHEN** u1 no tiene bloqueo ni préstamos hoy y hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 200 con totalPagadoHoyCent=0 y bloqueo=null

#### Scenario: [US-57] CA3 [E3-R9] u1 ve 1100 pagados con importe 600 y recargo 500
- **WHEN** u1 no tiene bloqueo, hoy (2026-12-01) tiene un préstamo FINALIZADO con importeCent=600 y recargoCent=500, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 200 con totalPagadoHoyCent=1100

#### Scenario: [US-57] CA4 [E3-R9] u1 no suma lo pagado ayer
- **WHEN** u1 no tiene bloqueo, u1 pagó totalCent=400 el 2026-11-30 (devuelto 23:50), tiene un préstamo FINALIZADO hoy con importeCent=100, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 200 con totalPagadoHoyCent=100

### Requirement: [E3-R9] Mi cuenta muestra el bloqueo vigente y su fin
El sistema MUST devolver en `GET /api/usuarios/:id/cuenta` el campo `bloqueo`: `{ hasta }` en ISO UTC (mismo formato que la devolución de [E3-R5]) mientras `now < hasta` según la política de bloqueo de [E3-R5] (D-104, D-050), y `null` en caso contrario. En el instante exacto del fin el bloqueo MUST NOT mostrarse (D-072).

#### Scenario: [US-58] CA1 [E3-R9] u3 ve su bloqueo con fin 2026-11-27 12:00
- **WHEN** u3 tiene excesos el 2026-11-02 12:00 y el 2026-11-20 12:00, y u3 hace GET /api/usuarios/u3/cuenta con X-Usuario u3 y X-Reloj 2026-11-25 10:00 (bloqueo_dias=7)
- **THEN** responde 200 y bloqueo.hasta es el instante 2026-11-27 12:00 (Europe/Madrid)

#### Scenario: [US-58] CA2 [E3-R9] u3 no ve bloqueo en el instante de fin
- **WHEN** u3 tiene excesos el 2026-11-02 12:00 y el 2026-11-20 12:00, y u3 hace GET /api/usuarios/u3/cuenta con X-Usuario u3 y X-Reloj 2026-11-27 12:00:00
- **THEN** responde 200 y bloqueo=null

#### Scenario: [US-58] CA3 [E3-R9] u1 ve su bloqueo con fin 2026-12-08 13:30
- **WHEN** u1 tiene excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-02 10:00
- **THEN** responde 200 y bloqueo.hasta es el instante 2026-12-08 13:30 (Europe/Madrid)

#### Scenario: [US-58] CA4 [E3-R9] u1 no ve bloqueo en 2026-12-08 13:30:00
- **WHEN** u1 tiene excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-08 13:30:00
- **THEN** responde 200 y bloqueo=null

### Requirement: [E3-R5] Un exceso marcado por mantenimiento no bloquea en Mi cuenta
El sistema MUST NOT mostrar bloqueo en "Mi cuenta" por un préstamo EN_CURSO marcado `excedido` por el mantenimiento (D-077): solo cuentan los excesos devueltos (D-104).

#### Scenario: [US-58] CA5 [E3-R5] u1 con un exceso marcado por mantenimiento no ve bloqueo
- **WHEN** u1 tiene un exceso devuelto el 2026-11-20 12:00, un préstamo EN_CURSO marcado excedido por el mantenimiento a las 2026-12-01 13:30 aún sin devolver, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 13:35
- **THEN** responde 200 y bloqueo=null
