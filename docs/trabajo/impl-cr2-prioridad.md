# impl cr2-prioridad
Tasks hechas: 1.1, 1.2, 2.1, 3.1, 3.2
Ficheros: apps/api/src/domain/rebalanceo.ts, apps/api/src/db/tareas-repo.ts, apps/api/src/routes/rebalanceo.ts, apps/api/test/unit/ordenar-cola.test.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-093, D-013, D-097
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna
vitest (change): Tests  13 passed (13) (aceptación 11 + unit 2)
npm run build api: tsc OK.
npm test: no verde por fallos ajenos al change: apps/api/test/unit/lectura-web.test.ts (GET /api/prestamos/actual) y la suite apps/web (e1-web, "Cargando estaciones", aviso ExperimentalWarning localStorage de Node). Este change solo añade GET /api/tareas y no toca ese código ni la web; no he podido comprobar si ya fallaban antes (no se permite stash).
