## 1. Dominio
- [x] 1.1 En `apps/api/src/domain/rebalanceo.ts`, ampliar `TareaNueva`: `tipo` admite "RECOGER" y `estacionId` admite null
- [x] 1.2 Función pura `tareasRecoger(vehiculos)` en `rebalanceo.ts`: una tarea por vehículo con `estado === "FUERA_DE_ESTACION"`, `estacionId` null, `cantidad` null, prioridad BAJA, ordenadas por id
- [x] 1.3 Comprobar que `tareasRecargar` excluye AVERIADO y FUERA_DE_ESTACION y que con batería igual a `bateriaMinimaPct` no crea tarea; corregir si no
- [x] 1.4 `planificarTareas` recibe también los vehículos FUERA_DE_ESTACION y añade RECOGER tras RECARGAR

## 2. Persistencia
- [x] 2.1 En `db/tareas-repo.ts`, función que lea los vehículos con `estado = 'FUERA_DE_ESTACION'` (sin filtrar por estación) con su `zonaId`
- [x] 2.2 `insertarTarea` admite `estacionId` null y la respuesta lo devuelve tal cual

## 3. API
- [x] 3.1 En `routes/rebalanceo.ts`, pasar los vehículos FUERA_DE_ESTACION a `planificarTareas` dentro de la misma transacción; la respuesta `{ creadas, tareas }` cuenta también las RECOGER
