## 1. Dominio
- [x] 1.1 En `apps/api/src/domain/rebalanceo.ts`, funciones puras `reponerResuelta(capacidad, reservables)` y `retirarResuelta(capacidad, libres)` con comparación entera exacta y los umbrales de negocio.ts
- [x] 1.2 Función pura `tareasACancelar(pendientes, estaciones, presentes, vehiculosDeTareas)` que devuelve los ids de las tareas PENDIENTE que cumplen la condición de cancelación de REPONER, RETIRAR, RECARGAR (batería suficiente o patinete AVERIADO) y RECOGER, y no devuelve nunca una ASIGNADA, HECHA o CANCELADA

## 2. Persistencia
- [x] 2.1 En `db/tareas-repo.ts`, función que lea las tareas `PENDIENTE` (id, tipo, estacionId, vehiculoId) por id
- [x] 2.2 En `db/tareas-repo.ts`, función que lea los vehículos (id, tipo, estado, bateria) por una lista de ids, sin filtrar por estación
- [x] 2.3 En `db/tareas-repo.ts`, función `cancelarTarea(db, id)` con `UPDATE ... SET estado = 'CANCELADA' WHERE id = ? AND estado = 'PENDIENTE'`

## 3. API
- [x] 3.1 En `routes/rebalanceo.ts`, dentro de la misma transacción y tras el control de horario, cancelar antes de crear las tareas nuevas
- [x] 3.2 Ampliar la respuesta 200 con `canceladas` y `tareasCanceladas` sin cambiar `creadas` ni `tareas`
- [x] 3.3 Comprobar que fuera de horario no se lee ni se cancela ninguna tarea (el 409 sigue siendo anterior)

## 4. Pruebas unitarias
- [x] 4.1 Tests unitarios de `reponerResuelta` y `retirarResuelta` en los bordes exactos (3 de 12 y 2 de 14 de reservables o docks libres) y de que `tareasACancelar` ignora las tareas no PENDIENTE y cancela un RECARGAR con patinete AVERIADO y batería baja
