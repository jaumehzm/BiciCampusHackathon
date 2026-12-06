# impl cr2-panel
Tasks hechas: 1.1, 1.2, 1.3, 1.4 (ya ampliado en e4-panel.test.ts por el autor de tests; no tocado), 2.1, 2.2, 3.1, 3.2
Ficheros: apps/api/src/domain/negocio.ts, apps/api/src/domain/panel.ts, apps/api/src/db/panel-repo.ts, apps/api/src/routes/panel.ts, apps/api/test/unit/panel.test.ts
Parámetros añadidos a negocio.ts: ventanaTiempoMedioTareasDias: 7 // [CR2-W11]
Decisiones aplicadas: D-096, D-054, D-057, D-013, D-097
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna
Orden: los 6 tests de cr2-panel fallaron antes de escribir código (por falta de comportamiento), luego pasaron.
vitest (change): Tests  6 passed (6)
npm -w @bicicampus/api test: Tests  799 passed (799)
tsc --noEmit -p apps/api: sin errores
Sin commit ni push (por indicación).
