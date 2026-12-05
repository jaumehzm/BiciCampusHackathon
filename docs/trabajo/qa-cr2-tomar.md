VEREDICTO: APROBADO

Change: cr2-tomar (revisión repetida). `git diff main...HEAD` sale vacío porque la rama ya está fusionada en main (PR #12, 2ae5a8c) y la spec se archivó. Se revisó el código con `git diff fb329da..b5a3980` (fb329da es main antes del change). No existe docs/trabajo/impl-cr2-tomar.md.

## CRITERIOS
- [US-110] CA1 [CR2-W7] u4 sin tareas toma la REPONER de ST-07: ok (200, estado, asignadaA y consulta a BD; cr2-tomar.test.ts:33)
- [US-110] CA2 [CR2-W7] u4 con 2 tareas toma la tercera (límite): ok (cr2-tomar.test.ts:44, recuento=3)
- [US-110] CA4 [CR2-W7] u4 con una tarea HECHA recupera cupo y toma otra: ok (cr2-tomar.test.ts:58, HECHA no cuenta)
- [US-110] CA3 [CR2-W7] u4 con 3 tareas no puede tomar una cuarta: ok (409, CUPO_OPERARIO, sigue PENDIENTE; cr2-tomar.test.ts:73)
- [US-111] CA1 [CR2-W7] u1 USUARIO no puede tomar una tarea: ok (409, ROL_NO_AUTORIZADO, sigue PENDIENTE; :87)
- [US-111] CA2 [CR2-W7] u5 GESTOR no puede tomar una tarea: ok (:97)
- [US-111] CA3 [CR2-W7] u4 no puede tomar una tarea ya ASIGNADA: ok (409, TRANSICION_INVALIDA, conserva ASIGNADA y u4; :107)
- [US-111] CA4 [CR2-W7] u4 no puede tomar una tarea HECHA: ok (:117)
- [US-111] CA5 [CR2-W7] u4 no puede tomar una tarea CANCELADA: ok (:127)

9/9 escenarios con test de título idéntico, sin PENDIENTE ni tests sobrantes. Los tests comprueban status, code, campos y estado posterior en BD; ninguno es vacuo. Orden de validación del código (apps/api/src/routes/rebalanceo.ts:58-70) coincide con design.md y D-113. Status 409 para CUPO_OPERARIO (errors.ts:19) conforme a D-001; el code está en el catálogo del contrato.

## SEGURIDAD
1. zod: `z.coerce.number().int().positive().safeParse(req.params.id)` en apps/api/src/routes/rebalanceo.ts:62. La ruta no tiene cuerpo. ok.
2. SQL: `grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src` devuelve 5 líneas (consultas.ts:29,48; incidencias-repo.ts:63; tareas-repo.ts:59,70). Solo interpolan constantes internas (columnas, COLUMNAS_TAREA, sql); los valores van con `?`. ok.
3. Rol: `exigirOperario(rolDeUsuario(db, usuario))` (rebalanceo.ts:60) antes del id; tests ROL_NO_AUTORIZADO de u1 y u5 en verde. No hay titular que comprobar (tarea PENDIENTE sin dueño). ok.
4. eval/new Function/child_process: grep vacío. ok.
5. IA (anthropic|openai|@ai-sdk): grep vacío. ok.
6. Secretos: grep `api[_-]?key|secret|password` en apps/api/src y apps/web/src vacío; git status limpio, sin .env. ok.
7. Errores 500: app.ts:50 devuelve `{ code: "ERROR_INTERNO", message: "Error interno" }` sin stack ni message interno. ok.
8. X-Reloj: middleware.ts:20 ignora la cabecera si NODE_ENV === "production". ok.
9. npm audit --omit=dev: found 0 vulnerabilities. El diff no añade dependencias. ok.
10. Límites: `express.json()` sin límite explícito (app.ts:21), preexistente, el change no añade cuerpo ni texto libre. Ver hallazgo 3.

## HALLAZGOS
1. apps/web (suites e1/e2/e4-web) y `npm run test:sistema`: `npm test` sale en rojo por las suites web (p. ej. e1-web "Unable to find role=list and name Estaciones"). Es la deuda previa D-112, no la causa este change. [BAJA]
2. apps/api/src/routes/rebalanceo.ts:62-67: el 422 PARAMETRO_INVALIDO de `:id` y el 404 NO_ENCONTRADO están en design.md y D-113, pero ningún escenario ni test los cubre. Coherente con la spec. [BAJA]
3. apps/api/src/app.ts:21: `express.json()` sin límite de tamaño (preexistente). [BAJA]
4. apps/api/src/db/tareas-repo.ts:59: `tareaPorId` se tipa solo como `{ estado: string }` aunque selecciona todas las columnas; `asignarTarea` (:70) devuelve sin tipar. [BAJA]
5. Trazabilidad del sello: el sello anterior (docs/aprobaciones/qa-cr2-tomar.json) guarda un hash de diff distinto, y `estado.mjs` marca la spec como ROTO porque openspec/changes/cr2-tomar ya no existe (se archivó en 59afc23). No es un defecto de código; el diff cambió por el archivado y la fusión, y la persona debe resellar. [BAJA]
Alcance: el diff no toca .claude/, scripts/, test/sistema/ ni apps/web; solo negocio.ts, errors.ts, domain/rebalanceo.ts, tareas-repo.ts, la ruta, los tests y D-113. `tareasAsignadasMax = 3` coincide con CR2-W7 y se usa vía `negocio` (rebalanceo.ts de dominio). Sin sobreconstrucción.

Ningún hallazgo ALTA ni MEDIA.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/cr2-tomar.test.ts apps/api/test/unit/puede-tomar.test.ts`: Test Files 2 passed (2); Tests 14 passed (14)
- `npm run build`: tsc sin errores; "built in 696ms"
- `npm test`: apps/api "Test Files 37 passed (37); Tests 734 passed (734)". Las suites web fallan (e1-web "Unable to find role="list" and name "Estaciones""), deuda D-112. Exit code 1.
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs cr2-tomar`: change cr2-tomar: spec ROTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- `git diff fb329da..b5a3980 -- .claude scripts test/sistema apps/web package.json`: vacío

## SIN VERIFICAR
- `git diff main...HEAD` está vacío (rama fusionada), así que se revisó el rango fb329da..b5a3980 en su lugar.
- La salida de `npm test` se truncó en las suites web; no cotejé el recuento exacto de 63 fallos de D-112 ni se ejecutó `npm run test:sistema` (la cadena se corta antes).
- El estado "spec ROTO" de estado.mjs no se pudo contrastar con la spec archivada en el sello (el sello apunta a la ruta anterior al archivado). Comprobé a mano que las specs en openspec/changes/archive/2026-12-05-cr2-tomar/ coinciden con los 9 tests.
- La guardia bloqueó `git diff main...HEAD --stat` en la primera llamada y se repitió sin la opción que la molestaba; no se esquivó nada.
