## 1. Dominio y datos
- [x] 1.1 En `apps/api/src/db/tareas-repo.ts`, añadir `vehiculoId: string | null` al tipo de retorno de `tareaPorId` (la consulta ya lo devuelve).
- [x] 1.2 Comprobar que `puedeRecoger` (`domain/prestamos.ts`) cubre el orden `VEHICULO_NO_DISPONIBLE`, `ESTACION_NO_OPERATIVA`, `ESTACION_LLENA` con las etiquetas `[CR2-W8]`; reutilizarlo sin duplicar reglas.

## 2. API
- [x] 2.1 En `POST /api/tareas/:id/completar` de `apps/api/src/routes/rebalanceo.ts`, tratar `RECOGER` antes de la guarda `!actual.estacionId`: tras `puedeCompletar`, validar el cuerpo `{ estacionId }` con zod `.strict()` (422 `PARAMETRO_INVALIDO`).
- [x] 2.2 En la rama `RECOGER`: 404 `NO_ENCONTRADO` si la estación no existe (`leerEstacion`); leer el vehículo de `vehiculoId` (ausente: `VEHICULO_NO_DISPONIBLE`); llamar a `puedeRecoger` con `presentes` de `vehiculosPresentes`.
- [x] 2.3 Dentro de `db.transaction`: `recogerVehiculo(db, vehiculoId, estacionId)` y `completarTarea`. Responde 200 con la tarea. Sin comprobar horario.
- [x] 2.4 Mantener `TRANSICION_INVALIDA` para `RECARGAR` hasta su change y comprobar que `cr2-completar-reponer` y `cr2-completar-retirar` siguen en verde.
