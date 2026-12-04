# impl cr2-generar
Tasks hechas: 1.1, 1.2, 2.1, 2.2, 2.3, 3.1, 4.1, 4.2
Ficheros: apps/api/src/domain/rebalanceo.ts, apps/api/src/db/tareas-repo.ts, apps/api/src/routes/rebalanceo.ts, apps/api/src/db/conexion.ts, apps/api/src/app.ts, apps/api/src/domain/negocio.ts
Parámetros añadidos a negocio.ts: umbralReponerPct: 25 // [CR2-W2]; objetivoReponerPct: 50 // [CR2-W2]; umbralRetirarPct: 10 // [CR2-W3]; objetivoRetirarPct: 25 // [CR2-W3]
Decisiones aplicadas: D-069, D-070, D-090, D-091, D-005, D-007, D-010, D-013, D-016, D-097
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna
vitest (change): Tests  24 passed (24)
npm run build: falla en tsc de apps/api por el fichero de test sellado cr2-generar.test.ts (líneas 71-73 y 114, TS2532 "Object is possibly 'undefined'"); no es código de src y no puedo editarlo.
npm test: api 684 passed (684); falla apps/web e4-web y e1-web (localStorage no disponible en jsdom, error de entorno ajeno al change), por lo que npm test termina en rojo.
