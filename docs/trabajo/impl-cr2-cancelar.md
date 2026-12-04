# impl cr2-cancelar
Tasks hechas: 1.1, 1.2, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.1
Ficheros: apps/api/src/domain/rebalanceo.ts, apps/api/src/db/tareas-repo.ts, apps/api/src/routes/rebalanceo.ts, apps/api/test/unit/cancelar-tareas.test.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-069, D-096, D-054, D-064, D-005, D-007, D-010, D-013
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna
vitest (change): Tests  15 passed (15) (11 de aceptación + 4 unitarios)
npm run build: verde
npm test: rojo por fallos ajenos al change que dependen del reloj real (ahora son las 00:45, fuera de horario): apps/api/test/unit/lectura-web.test.ts (GET /api/prestamos/actual, sin X-Reloj) y los tests de apps/web (e1-web, pantalla en "Cargando"). Todos los tests de aceptación de la API pasan, incluido cr2-cancelar.
Commits: no hechos (la política del guardia solo permite git add/commit y no se pidió; cambios sin commitear).
