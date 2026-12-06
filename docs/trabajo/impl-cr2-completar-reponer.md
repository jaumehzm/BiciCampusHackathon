# impl cr2-completar-reponer
Tasks hechas: 1.1, 2.1, 2.2, 3.1, 3.2, 4.1, 4.2
Ficheros: apps/api/src/errors.ts, apps/api/src/domain/rebalanceo.ts, apps/api/src/db/tareas-repo.ts, apps/api/src/routes/rebalanceo.ts, apps/api/test/unit/completar-reponer.test.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-094, D-095, D-090, D-007, D-013, D-097, D-113
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna. Tareas no REPONER (o sin estación) dan 409 TRANSICION_INVALIDA hasta los changes siguientes.
vitest (change): Tests  11 passed (11)
npm test: workspaces en verde (Tests  763 passed (763)); test:sistema falla en 2 tests ya existentes (repo.test.mjs: PENDIENTE en tests cr2-* previos y etiquetas CR2-W en negocio.ts), no causados por este change salvo que mi unit test también aparece en la lista de PENDIENTE (uso la palabra en un caso de estado).
