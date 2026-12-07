## 1. Dominio
- [x] 1.1 Función pura `totalPagadoHoy(prestamos: { fin: Date; importeCent: number; recargoCent: number }[], now: Date): number` en `apps/api/src/domain/tarifas.ts` (día natural Europe/Madrid con `diaLocalMadrid`; suma importe más recargo)
- [x] 1.2 Test unitario de `totalPagadoHoy`: cambio de día a las 23:50 y a las 00:00, y lista vacía da 0

## 2. Datos
- [x] 2.1 Función `finalizadosDe(db, usuarioId)` en `apps/api/src/db/prestamos-repo.ts` que devuelve `fin`, `importe_cent` y `recargo_cent` de los FINALIZADO con `fin` no nulo

## 3. API
- [x] 3.1 GET /api/usuarios/:id/cuenta en `apps/api/src/routes/usuarios.ts`: X-Usuario ausente da 422 `PARAMETRO_INVALIDO` y distinto de `:id` da 409 `NO_ES_TITULAR`, antes de consultar nada
- [x] 3.2 Responder 200 `{ usuarioId, bloqueo, totalPagadoHoyCent }` con `bloqueo` = `{ hasta: ISO UTC }` si `politicaBloqueo(excesosDe(...), req.now).bloqueado`, y null si no
- [x] 3.3 Pasar a `usuarios(db, politicaBloqueo)` la misma política que recibe `vehiculos` en `apps/api/src/app.ts` (por defecto, la de `domain/extensiones.ts`)
- [x] 3.4 Comprobar que el POST /api/usuarios/:id/bonos de e3-bonos cumple D-108 sin cambios (X-Usuario ausente 422, NO_ES_TITULAR antes que el cuerpo, u9 y OPERARIO/GESTOR); corregirlo solo si algún escenario de US-54 a US-56 falla
