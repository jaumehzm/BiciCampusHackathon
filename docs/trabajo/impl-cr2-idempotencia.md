# impl cr2-idempotencia
Tasks hechas: 1.1, 1.2, 2.1, 2.2, 2.3
Ficheros: apps/api/src/domain/rebalanceo.ts, apps/api/src/routes/rebalanceo.ts, apps/api/test/unit/filtrar-nuevas.test.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-092, D-090, D-091, D-069, D-013, D-097
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna. 2.1 reutiliza tareasAbiertas de tareas-repo.ts.
vitest (change): Tests  9 passed (9)
npm test: api Tests  747 passed (747). test:sistema: 2 fallos previos y ajenos a este change (test/sistema/repo.test.mjs: "no queda ningún PENDIENTE en los tests" y etiquetas [CR2-Wn] de negocio.ts no reconocidas); no se tocan por regla (test/sistema/ es de solo lectura).
