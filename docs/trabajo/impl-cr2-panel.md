# impl cr2-panel
Tasks hechas: 1.1, 1.2, 1.3, 1.4 (ya ampliado por el autor de tests), 2.1, 2.2, 3.1, 3.2
Ficheros: apps/api/src/domain/negocio.ts, apps/api/src/domain/panel.ts, apps/api/src/db/panel-repo.ts, apps/api/src/routes/panel.ts, apps/api/test/unit/panel.test.ts
Parámetros añadidos a negocio.ts: ventanaTiempoMedioTareasDias: 7 // [CR2-W11]
Decisiones aplicadas: D-096, D-054, D-057, D-013, D-097
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna
vitest (change): Tests  6 passed (6)
npm test: ℹ fail 0 (api 797 passed, web 70 passed, sistema 182 pass)
Incidencia: `npm run build` falla en `tsc` por un error de tipos en el test sellado apps/api/test/aceptacion/cr2-panel.test.ts (líneas 87 y 92: `.set("X-Reloj", string | undefined)`, TS2769). No es código de este change y no puedo editar el test; hay que corregirlo en el test.
