## 1. Dominio
- [x] 1.1 Función pura `filtrarNuevas(candidatas, abiertas)` en `apps/api/src/domain/rebalanceo.ts`: descarta las candidatas con clave abierta (tipo + estacionId para REPONER y RETIRAR; tipo + vehiculoId para RECOGER y RECARGAR) [CR2-W5]
- [x] 1.2 Test unitario de `filtrarNuevas`: abierta bloquea, HECHA/CANCELADA no bloquea (solo se pasan las abiertas), REPONER y RETIRAR de la misma estación coexisten, estaciones distintas son independientes

## 2. Repositorio y API
- [x] 2.1 Consulta de tareas abiertas (`PENDIENTE` y `ASIGNADA`) en `apps/api/src/db/tareas-repo.ts`, reutilizando la existente si ya sirve
- [x] 2.2 En `POST /api/rebalanceo/ejecutar`, tras cancelar las PENDIENTE resueltas, leer las abiertas restantes y pasar `planificarTareas` por `filtrarNuevas` antes de insertar, todo en la misma transacción
- [x] 2.3 Comprobar que `creadas` y `tareas` de la respuesta solo incluyen las tareas insertadas en esa ejecución
