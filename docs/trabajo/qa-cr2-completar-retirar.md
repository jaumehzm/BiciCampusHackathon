VEREDICTO: APROBADO

Change: cr2-completar-retirar (modo cr). Revisión completa repetida sobre los ficheros actuales de main (git diff main...HEAD vacío).

## CRITERIOS
- [US-114] CA1 [CR2-W8] u4 completa RETIRAR de ST-02 con 3 bicis hacia ST-05: ok (200, HECHA en respuesta y BD, ST-02=10, ST-05=11, B-011 DISPONIBLE en ST-05)
- [US-114] CA2 [CR2-W8] ST-04 con 2 docks libres no admite 3 bicis: ok (409 ESTACION_LLENA, ASIGNADA, presentes 13 y 10)
- [US-114] CA4 [CR2-W9] ST-04 con 3 docks libres admite 3 bicis (límite): ok (200, HECHA, ST-04=12)
- [US-114] CA5 [CR2-W9] ST-04 con 10 presentes no admite 3 bicis: ok (409 ESTACION_LLENA, ASIGNADA, ST-04=10)
- [US-114] CA3 [CR2-W9] completar RETIRAR sin vehículos da VEHICULOS_INSUFICIENTES: ok (409, ASIGNADA)
- [US-114] CA6 [CR2-W8] B-060 AVERIADO no se puede retirar de ST-08: ok (409 VEHICULO_NO_DISPONIBLE, B-060 sigue AVERIADO en ST-08)
- [US-114] CA7 [CR2-W8] B-011 RESERVADO por u1 no se puede retirar de ST-02: ok (409, B-011 sigue RESERVADO en ST-02)
- [US-114] CA8 [CR2-W8] B-001 de ST-01 no está en ST-02: ok (409, B-001 sigue DISPONIBLE en ST-01)

Trazabilidad: 8 escenarios, 8 it con título idéntico, sin PENDIENTE ni sobrantes. Cada test comprueba status, code, estado de la tarea en BD y valores con toBe/toEqual, así que puede fallar.

Contrato: codes literales del catálogo, sin codes nuevos. El orden de design.md se cumple (rol, id/404, puedeCompletar, cuerpo zod strict 422, lista vacía, VEHICULO_NO_DISPONIBLE, ESTACION_LLENA). Todo va en db.transaction. Decisiones D-094, D-095, D-090, D-007, D-013, D-097 y D-113 respetadas. No hay números de negocio en rebalanceo.ts: los docks salen de docksLibres. Con cr2-panel en main, la rama RETIRAR sigue en verde.

## SEGURIDAD
1. zod: id con z.coerce...safeParse y cuerpo con .strict().safeParse (rebalanceo.ts:82 y 109). ok.
2. SQL parametrizado: el grep da 6 coincidencias (consultas.ts:29,48; incidencias-repo.ts:63; tareas-repo.ts:59,71,82). Todas interpolan solo constantes internas y los valores van con `?`. ok.
3. Titular y rol: exigirOperario y puedeCompletar en el código, compartido con REPONER. No hay test propio de RETIRAR para ROL_NO_AUTORIZADO o TRANSICION_INVALIDA, porque la spec no los pide.
4. eval, new Function, child_process: grep vacío.
5. IA en el producto: grep vacío.
6. Secretos: git status vacío y grep de secretos vacío.
7. Errores 500: no inspeccionado (ver SIN VERIFICAR).
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV es production. ok.
9. npm audit --omit=dev (ejecutado por el coordinador en main): found 0 vulnerabilities. Sin dependencias nuevas.
10. Límites de entrada: sin cambios en express.json y sin textos con longitud en este endpoint.

## HALLAZGOS
1. apps/api/src/routes/rebalanceo.ts:108-123 [BAJA] La rama RETIRAR reutiliza validarCompletarReponer pasando la estación de la tarea como origenId. Es legal según design.md, pero el nombre es engañoso.
2. openspec/changes/cr2-completar-retirar/tasks.md:3 [BAJA] La task 1.2 (test unitario) sigue sin marcar. La aceptación cubre los límites de docks.
3. apps/api/src/routes/rebalanceo.ts:99-107 [BAJA] La cadena de ifs mezcla RECOGER, RECARGAR, REPONER y RETIRAR. Funciona, pero es poco clara.
Sin hallazgos ALTA ni MEDIA. El diff está vacío, sin cambios del sistema de agentes.

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/cr2-completar-retirar.test.ts: Tests  8 passed (8)
- npm run build: ✓ built in 1.37s
- node scripts/estado.mjs cr2-completar-retirar (antes de este informe): spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- npm test (ejecutado por el coordinador en main): api 799 passed, web 70 passed
- npm audit --omit=dev (ejecutado por el coordinador en main): found 0 vulnerabilities
- git status --short: vacío

## SIN VERIFICAR
- npm test y npm audit los ejecutó el coordinador, no yo. Los fallos de test:sistema que declara el implementador no los comprobé.
- ROL_NO_AUTORIZADO y TRANSICION_INVALIDA de RETIRAR: sin test propio.
- Manejador global de errores 500 (D-006) y límite de express.json: no inspeccionados, fuera del alcance del change.
- KPI de GET /api/panel: no ejercitados.
