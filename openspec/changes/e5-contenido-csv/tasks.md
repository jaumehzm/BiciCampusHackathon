## 1. Dominio
- [x] 1.1 Función pura `formatearImporteEur(cent)` en apps/api/src/domain/exportacion.ts: euros con coma y 2 decimales (`200` a `2,00`, `50` a `0,50`, `0` a `0,00`, `1100` a `11,00`)
- [x] 1.2 Función pura `minutosViaje(inicio, fin)`: redondeo hacia arriba de la duración entre instantes (D-075); acepta `Z` y `+01:00`
- [x] 1.3 Función pura `filaViaje(prestamo)` que devuelve los 11 campos en el orden de `COLUMNAS_VIAJES`: `destino` = estación o, si es null, zona (D-060); `total` = importe más recargo; fechas con `formatearFechaLocal`
- [x] 1.4 Tests unitarios de 1.1 a 1.3 (importes de 0 a 1100 céntimos, minutos con 0 s y con 1 s, destino con zona, inicio y fin en UTC y con `+01:00`)

## 2. Datos
- [x] 2.1 Ampliar `prestamosFinalizadosDe` en apps/api/src/db/prestamos-repo.ts: añadir `inicio`, `origen_id`, `destino_id`, `zona_id`, `importe_cent`, `recargo_cent` y `tipo` (JOIN con `vehiculos`); los usuarios de `finalizadosDe` no cambian

## 3. API
- [x] 3.1 En routes/usuarios.ts, GET /api/usuarios/:id/viajes.csv: sustituir el relleno de campos vacíos por `filaViaje`; el orden (`ordenarViajes`), las comprobaciones 422 y 409 y las cabeceras no cambian
- [x] 3.2 Comprobar que `codigo` sale tal como está guardado en `prestamos.codigo`, sin formatearlo desde el id
