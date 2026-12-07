# exportacion Specification

## Purpose

TBD - created by archiving change e5-exportar-viajes. Update Purpose after archive.

## Requirements

### Requirement: [E5-R1] Solo el titular descarga sus viajes terminados, el más reciente primero
El sistema MUST ofrecer GET /api/usuarios/:id/viajes.csv con solo los préstamos `FINALIZADO` de `:id`, por `fin` descendente y, a igual `fin`, por `id` descendente (D-097). Solo el titular MUST poder pedirlo: un `X-Usuario` válido distinto de `:id` (también OPERARIO o GESTOR, o un `:id` inexistente) da 409 `NO_ES_TITULAR`. Sin `X-Usuario` o fuera de u1 a u5, da 422 `PARAMETRO_INVALIDO`, que se comprueba antes (D-013). Un rechazo no devuelve filas.

#### Scenario: [US-80] CA1 [E5-R1] u3 descarga sus 2 viajes, el más reciente primero
- **WHEN** u3 tiene dos préstamos FINALIZADO de B-001 devueltos el 2-nov y el 20-nov a las 12:00 (ST-01 a ST-01), u2 también tiene préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con filas de datos=2; primera fila fin=2026-11-20T12:00; segunda fila fin=2026-11-02T12:00; ninguna fila de u2

#### Scenario: [US-80] CA2 [E5-R1] u1 no puede descargar los viajes de u3
- **WHEN** u3 tiene dos préstamos FINALIZADO y u1 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 409 con code `NO_ES_TITULAR` y no se devuelve ninguna fila

#### Scenario: [US-80] CA3 [E5-R1] u4 OPERARIO no puede descargar los viajes de u3
- **WHEN** u4 es OPERARIO, u3 tiene dos préstamos FINALIZADO y u4 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 409 con code `NO_ES_TITULAR` y no se devuelve ninguna fila

#### Scenario: [US-80] CA4 [E5-R1] el préstamo EN_CURSO de P-002 no aparece
- **WHEN** u1 tiene un préstamo FINALIZADO de B-001 y otro EN_CURSO de P-002 y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con filas de datos=1; fila de B-001 presente; fila de P-002 ausente

#### Scenario: [US-80] CA5 [E5-R1] sin cabecera X-Usuario da PARAMETRO_INVALIDO
- **WHEN** u1 existe y se hace GET /api/usuarios/u1/viajes.csv sin cabecera X-Usuario
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se devuelve ninguna fila

#### Scenario: [US-80] CA6 [E5-R1] X-Usuario u9 da PARAMETRO_INVALIDO
- **WHEN** se hace GET /api/usuarios/u1/viajes.csv con X-Usuario: u9 (fuera de u1 a u5)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se devuelve ninguna fila

#### Scenario: [US-80] CA7 [E5-R1] u1 pide los viajes de u9 que no existe
- **WHEN** u9 no existe y u1 hace GET /api/usuarios/u9/viajes.csv
- **THEN** responde 409 con code `NO_ES_TITULAR` y no se devuelve ninguna fila

#### Scenario: [US-80] CA8 [E5-R1] mismo fin 2026-11-10T12:00 desempata por id descendente
- **WHEN** u1 tiene dos préstamos FINALIZADO con el mismo fin 2026-11-10T12:00, A con id menor y B con id mayor, y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con primera fila=B (id mayor); segunda fila=A (id menor)

### Requirement: [E5-R2] Formato del fichero CSV y descarga
El sistema MUST devolver el CSV en UTF-8 con BOM (bytes `EF BB BF`), campos separados por `;` y toda línea terminada en `\r\n`, incluida la última (D-098). La primera línea es la cabecera y después va una línea por viaje. La respuesta lleva `Content-Type: text/csv; charset=utf-8` y `Content-Disposition: attachment; filename="viajes.csv"`. Un campo con `;`, `"` o salto de línea va entre comillas dobles, con la `"` duplicada (RFC 4180).

#### Scenario: [US-81] CA1 [E5-R2] el cuerpo empieza con BOM UTF-8
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con primeros bytes del cuerpo=EF BB BF; texto en UTF-8

#### Scenario: [US-81] CA2 [E5-R2] líneas con \r\n y campos con ;
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con líneas separadas por \r\n; campos separados por ;

#### Scenario: [US-81] CA3 [E5-R2] cabecera más 2 filas son 3 líneas
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con primera línea=cabecera; líneas totales=3 (cabecera y 2 filas)

#### Scenario: [US-81] CA4 [E5-R2] el cuerpo termina con \r\n tras la última fila
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con el cuerpo termina con \r\n tras la última fila

#### Scenario: [US-81] CA5 [E5-R2] cabeceras Content-Type y Content-Disposition
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con Content-Type=text/csv; charset=utf-8; Content-Disposition=attachment; filename="viajes.csv"

### Requirement: [E5-R5] Sin viajes terminados se devuelve solo la cabecera
El sistema MUST responder 200, y no un error, cuando el titular no tiene préstamos `FINALIZADO`: el cuerpo es el BOM y la cabecera terminada en `\r\n`, con cero filas de datos (D-097, D-098). Un préstamo `EN_CURSO` no cuenta como viaje.

#### Scenario: [US-81] CA6 [E5-R5] u1 sin préstamos FINALIZADO recibe solo la cabecera
- **WHEN** u1 no tiene ningún préstamo FINALIZADO y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con cuerpo=BOM y cabecera; filas de datos=0; la cabecera termina con \r\n

#### Scenario: [US-81] CA7 [E5-R5] u1 solo con un préstamo EN_CURSO de B-001 recibe solo la cabecera
- **WHEN** u1 solo tiene un préstamo EN_CURSO de B-001 y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con cuerpo=BOM y cabecera; filas de datos=0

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
