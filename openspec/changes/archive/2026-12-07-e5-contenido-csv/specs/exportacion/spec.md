## ADDED Requirements

### Requirement: [E5-R3] Columnas de cada viaje exportado
El sistema MUST devolver en GET /api/usuarios/:id/viajes.csv la cabecera `codigo;vehiculo;tipo;origen;destino;inicio;fin;minutos;importe_eur;recargo_eur;total_eur`, y cada fila MUST llevar esos 11 campos. `codigo` es el del préstamo (`BC-` más el id con 4 cifras, D-102) y `vehiculo` el id del vehículo. `tipo` es `BICI` o `PATINETE`. `origen` y `destino` son ids de estación; en una devolución libre `destino` es el `zonaId` (D-060, D-099).

#### Scenario: [US-82] CA1 [E5-R3] la cabecera lleva las 11 columnas
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con cabecera=codigo;vehiculo;tipo;origen;destino;inicio;fin;minutos;importe_eur;recargo_eur;total_eur

#### Scenario: [US-82] CA2 [E5-R3] viaje excedido de B-001 del 20-nov
- **WHEN** u3 tiene un préstamo FINALIZADO del 20-nov de B-001, ST-01 a ST-01, fin 12:00, excedido, y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con primera fila con 11 campos; codigo=BC- seguido del id del préstamo con 4 cifras (BC-0001 si el id es 1); vehiculo=B-001; tipo=BICI; origen=ST-01; destino=ST-01; fin=2026-11-20T12:00; recargo_eur=5,00

#### Scenario: [US-82] CA3 [E5-R3] patinete P-002 devuelto en ST-01
- **WHEN** u1 tiene un préstamo FINALIZADO de P-002 (patinete) devuelto en estación ST-01 y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con fila con vehiculo=P-002; tipo=PATINETE; destino=ST-01

#### Scenario: [US-82] CA4 [E5-R3] devolución libre en Z-01 pone la zona en destino
- **WHEN** u1 tiene un préstamo FINALIZADO de P-002 con estacionDestinoId null y zonaId Z-01 (devolución libre) y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con fila con destino=Z-01

#### Scenario: [US-82] CA5 [E5-R3] codigo con formato BC- y vehiculo con id de B-001
- **WHEN** u1 tiene un préstamo FINALIZADO de B-001 cuyo código es el del formato de e2-reservar y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con codigo cumple BC- más 4 cifras (por ejemplo BC-0001); codigo no es el id numérico solo; vehiculo=B-001 (id, no nombre)

### Requirement: [E5-R4] Fechas, minutos e importes del viaje exportado
El sistema MUST dar `inicio` y `fin` en ISO local (`AAAA-MM-DDTHH:mm`) en `Europe/Madrid` (D-100) y `minutos` como el redondeo hacia arriba de la duración (D-075). `importe_eur`, `recargo_eur` y `total_eur` MUST salir en euros con coma y dos decimales (`2,00`), tomados de `importeCent` y `recargoCent` guardados, sin recalcular la tarifa; `total_eur` es su suma. Un viaje sin cobro (E4-R7) sale con `0,00`.

#### Scenario: [US-83] CA1 [E5-R4] inicio 08:10Z de diciembre sale 09:10
- **WHEN** u1 tiene un préstamo FINALIZADO cuyo inicio guardado es 2026-12-01T08:10:00Z (invierno, UTC+1) y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con inicio=2026-12-01T09:10

#### Scenario: [US-83] CA2 [E5-R4] fin 10:00Z de julio sale 12:00
- **WHEN** u1 tiene un préstamo FINALIZADO cuyo fin guardado es 2026-07-15T10:00:00Z (verano, UTC+2) y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con fin=2026-07-15T12:00

#### Scenario: [US-83] CA3 [E5-R4] patinete de 10 min con importe 2,00
- **WHEN** u1 tiene un préstamo FINALIZADO de patinete, 10 min, importeCent=200, recargoCent=0 y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con importe_eur=2,00; recargo_eur=0,00; total_eur=2,00

#### Scenario: [US-83] CA4 [E5-R4] bici excedida de 260 min con recargo 5,00
- **WHEN** u1 tiene un préstamo FINALIZADO excedido de bici, 4 h 20 min, importeCent=600, recargoCent=500 y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con minutos=260; importe_eur=6,00; recargo_eur=5,00; total_eur=11,00

#### Scenario: [US-83] CA5 [E5-R4] bici de 31 min con importe 0,50
- **WHEN** u1 tiene un préstamo FINALIZADO de bici, 31 min, importeCent=50, recargoCent=0 y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con minutos=31; importe_eur=0,50; recargo_eur=0,00; total_eur=0,50

#### Scenario: [US-83] CA6 [E5-R4] viaje sin cobro por incidencia GRAVE sale a 0,00
- **WHEN** u1 tiene un préstamo FINALIZADO sin cobro por incidencia GRAVE del titular (importeCent=0, recargoCent=0) y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con importe_eur=0,00; recargo_eur=0,00; total_eur=0,00
