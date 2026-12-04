# impl cr2-generar-vehiculos
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 3.1
Ficheros: apps/api/src/domain/rebalanceo.ts, apps/api/src/db/tareas-repo.ts, apps/api/src/routes/rebalanceo.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-091, D-054, D-061, D-064, D-069
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna
vitest (change): Tests  8 passed (8) (apps/api: 692 passed)
npm test: falla en apps/web (e4-web, e1-web: "localStorage ... setItem undefined", fallo de entorno ajeno al change; la API pasa entera).
npm run build: apps/api falla en tsc por errores TS2532 dentro del test sellado cr2-generar-vehiculos.test.ts (t[0] possibly undefined, líneas 35-103); no es código de src y no puedo tocar el test. apps/web compila.
Revisión QA (RECHAZADO), sin cambios de código:
- Hallazgo 1 (ALTA, build TS2532 en el test sellado): exige tocar el test sellado (`t[0]?.`); no es código de src. Reportado como SPEC-DESVIADA, hay que regenerar o resellar el test.
- Hallazgo 2 (ALTA, npm test en apps/web): reproducido en e1-web; Node avisa "localStorage is not available because --localstorage-file was not provided". Es del entorno y de apps/web, ajeno al change (el diff no toca web).
- Hallazgos 3-5 (BAJA): fuera de alcance del change (rol del endpoint no lo pide ninguna task; los tests no comprueban el cuerpo de respuesta); sin cambios.
Los 8 tests del change siguen en verde.
Capturas: no aplica (change de API).
