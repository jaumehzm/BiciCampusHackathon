# Diseño del change e5-contenido-csv

## Endpoints
- GET /api/usuarios/:id/viajes.csv ya existe (e5-exportar-viajes): sin cuerpo ni parámetros nuevos, zod y respuestas iguales (200 CSV, 409 `NO_ES_TITULAR`, 422 `PARAMETRO_INVALIDO`). Este change solo completa los 11 campos de cada fila; la cabecera, el BOM, `;` y `\r\n` no cambian.
- Fila: `codigo` = `prestamos.codigo` tal como está guardado (D-102); `vehiculo` = `vehiculo_id`; `tipo` = `vehiculos.tipo` (`BICI` o `PATINETE`, JOIN); `origen` = `origen_id`; `destino` = `destino_id`, y si es null `zona_id` (D-060, D-099), y si ambos null, vacío.
- `inicio` y `fin` con `formatearFechaLocal` (ya existe, `Europe/Madrid`, D-100). `minutos` = `ceil((fin - inicio) / 60000)` en JS con instantes (D-075); `inicio` y `fin` pueden venir con `+01:00` o `Z`.
- Importes desde `importe_cent` y `recargo_cent` guardados, sin recalcular tarifa; `total` = suma. Formato con aritmética entera: `Math.floor(c / 100)`, coma, `c % 100` a 2 cifras.

## Orden de validación
- Sin cambios: 422 (`X-Usuario` ausente o inválido) antes que 409 `NO_ES_TITULAR` (D-013, D-097). Este change no añade errores.

## Parámetros
- Ninguno de `negocio.ts`: los importes salen de los valores guardados en el préstamo (E3 los calcula al devolver), no de `recargoCent` ni de las tarifas.

## Decisiones
- D-050, D-060, D-075, D-099, D-100, D-102. Sin D-xxx de E3 como dependencia (indicación de la persona en historias-E5.md).

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Usuario; X-Reloj no hace falta. No hay que ampliar el arnés.
- Como e5-exportar-viajes: filas creadas con INSERT sobre `db` en `prestamos`, ahora también con `importe_cent`, `recargo_cent`, `excedido` y `zona_id`. u1 no trae préstamos en la semilla; los vehículos B-001, P-002 y la zona Z-01 sí existen.
- Minutos: el test fija `inicio` y `fin` con la diferencia pedida (10, 31 y 260 min). Husos: inicio `2026-12-01T08:10:00Z` y fin `2026-07-15T10:00:00Z` literales en UTC.
- `codigo` (US-82 CA2 y CA5): la semilla guarda `BC-D050A/B` y e5-exportar-viajes lo comprueba, así que no se toca. Estos escenarios usan un préstamo propio insertado con `id` explícito y `codigo` con formato e2-reservar (id 101 con `BC-0101`), o creado por la API de e2-reservar. CA2 pone `recargo_cent=500`, `excedido=1` y `fin` 2026-11-20T12:00 Madrid.
- Los tests de `e5-exportar-viajes.test.ts` solo miran las columnas 0, 1 y 6, así que siguen válidos.

## Fuera de alcance
- Botón en "Mi cuenta" (US-84): e5-web. Escape de campos con texto libre y hora ambigua del 25-oct (D-098, D-100): sin escenario. Cálculo de importes (E3): se leen, no se calculan.
