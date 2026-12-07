## 1. Dominio
- [x] 1.1 En `apps/api/src/domain/rebalanceo.ts`, validar la lista de vehículos de una `RETIRAR` (estado y titular con `puedeCompletar`, `VEHICULOS_INSUFICIENTES`, `VEHICULO_NO_DISPONIBLE` si no está DISPONIBLE en la estación de la tarea, `ESTACION_LLENA` con los docks libres de `destinoId`), en ese orden. Reutilizar `validarCompletarReponer` generalizándola o añadir `validarCompletarRetirar`. Etiquetas `[CR2-W8]` y `[CR2-W9]`.
- [ ] 1.2 Test unitario del orden de errores y de los límites de docks (n y n+1 vehículos) solo para lo que la aceptación no cruza.

## 2. API
- [x] 2.1 En `POST /api/tareas/:id/completar` de `apps/api/src/routes/rebalanceo.ts`, ramificar por `tipo`: `REPONER` sigue igual; `RETIRAR` valida el cuerpo `{ destinoId, vehiculoIds }` con zod (422 `PARAMETRO_INVALIDO`) y calcula los docks libres de `destinoId` con `leerEstacion`, `presentesEnActivas` y `docksLibres`.
- [x] 2.2 En la rama `RETIRAR`, dentro de `db.transaction`: llamar a la validación, `moverVehiculos(db, vehiculoIds, destinoId)` y `completarTarea`. Responde 200 con la tarea.
- [x] 2.3 Mantener `TRANSICION_INVALIDA` para los tipos RECOGER y RECARGAR hasta sus changes, y comprobar que `cr2-completar-reponer` sigue en verde.
