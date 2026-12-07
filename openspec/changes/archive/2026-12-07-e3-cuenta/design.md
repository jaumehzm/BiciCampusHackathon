# Diseño del change e3-cuenta

## Endpoints
- GET /api/usuarios/:id/cuenta, en `routes/usuarios.ts`. Sin cuerpo ni query. 200 `{ usuarioId, bloqueo: null | { hasta }, totalPagadoHoyCent }` (nombres fijados aquí, D-107). `hasta` en ISO UTC, como `bloqueo` de la devolución. Errores: 422 `PARAMETRO_INVALIDO`, 409 `NO_ES_TITULAR` (ya en `errors.ts`; sin codes nuevos).
- POST /api/usuarios/:id/bonos: no cambia. El handler de e3-bonos ya aplica R8 y el orden de D-108; este change solo añade sus escenarios (US-54 a US-56).
- Contador de excesos, bono, historial y viaje en curso del wireframe: orientativos y sin test (D-107); no se devuelven.

## Orden de validación
- GET y POST: cabecera `X-Usuario` mal formada o fuera de u1 a u5 (middleware, 422) y ausente (422, validada con zod en el handler), luego `NO_ES_TITULAR` (`req.usuario !== :id`, también si `:id` no existe), D-097, D-106.
- POST, después: `PARAMETRO_INVALIDO`, `FECHA_NO_PERMITIDA`, `BONO_YA_ACTIVO` (D-105, D-108).
- Cálculo de la cuenta: `totalPagadoHoyCent` = suma de `importe_cent + recargo_cent` de los FINALIZADO con `diaLocalMadrid(fin)` = `diaLocalMadrid(req.now)`. `bloqueo` = `politicaBloqueo(excesosDe(db, id), req.now)`; solo cuentan FINALIZADO con `excedido=1` (un EN_CURSO marcado no bloquea, D-104).

## Parámetros
- De `negocio.ts`: `bloqueoDias`, `ventanaExcesosDias` ([E3-R5], vía `politicaBloqueo`) y `bonoDias` ([E3-R6]). No falta ninguno; no hay parámetros nuevos.

## Decisiones
- D-001, D-050, D-071, D-072, D-077, D-097, D-104, D-105, D-106, D-107, D-108.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (base en memoria sembrada); no hay que ampliarlo. Los GET y POST envían `X-Usuario` salvo en los escenarios "sin X-Usuario". `X-Reloj` en +01:00: se asume `2026-12-01T10:00:00+01:00` donde la historia no lo da (US-53, US-54 a US-56, US-57 CA1-3 y las altas), y es obligatorio en el POST para que `desde: 2026-12-01` sea hoy.
- Datos: u2 (PLUS 15-nov a 14-dic) y u3 (excesos 2-nov y 20-nov a las 12:00, D-050) vienen de la semilla; u1 no tiene bono ni préstamos. u4 es OPERARIO y u5 GESTOR en la semilla.
- Préstamos FINALIZADO previos (US-57, US-58 CA3-4): INSERT en `prestamos` (`usuario_id`, `vehiculo_id='B-003'`, `origen_id`/`destino_id='ST-01'`, `inicio`, `fin`, `estado='FINALIZADO'`, `excedido`, `importe_cent`, `recargo_cent`) como el helper `finalizado` de e3-tarifas.test.ts. US-58 CA5: INSERT de un EN_CURSO con `excedido=1` (o `POST /api/mantenimiento/ejecutar` con X-Reloj 2026-12-01 13:30).
- "Sigue sin bono" o "único bono PLUS": `SELECT` sobre `bonos` del usuario. `bloqueo.hasta` se compara por instante (`Date.parse`).

## Fuera de alcance
- Pantalla "Mi cuenta" (no hay e3-web) y viaje en curso en la cuenta (D-078, `dependencias.md`). Botón de E5-R6.
- Pasarela de pago, cancelar o renovar bonos.
