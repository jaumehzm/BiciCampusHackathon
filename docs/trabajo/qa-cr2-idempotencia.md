VEREDICTO: APROBADO

Revisión completa repetida sobre los ficheros actuales en main (git diff main...HEAD vacío). Se comprobó que el change sigue cumpliendo su spec sellada tras entrar los demás changes de CR2, incluido cr2-panel.

## CRITERIOS
- [US-104] CA1 [CR2-W5] dos ejecuciones seguidas dejan 1 REPONER abierta en ST-07: ok
- [US-104] CA2 [CR2-W5] dos ejecuciones seguidas con la semilla dejan 3 RECARGAR abiertas: ok (toEqual P-018, P-019, P-020)
- [US-104] CA3 [CR2-W5] una REPONER ASIGNADA a u4 no se duplica ni se toca: ok
- [US-104] CA4 [CR2-W5] una REPONER anterior HECHA permite crear una nueva de 5: ok
- [US-104] CA5 [CR2-W5] una RECOGER PENDIENTE de P-003 no se duplica: ok
- [US-104] CA6 [CR2-W5] ST-07 y ST-08 generan una REPONER cada una: ok
- [US-105] CA1 [CR2-W5] una REPONER anterior CANCELADA permite crear una nueva de 4: ok
- [US-105] CA2 [CR2-W5] la REPONER PENDIENTE conserva cantidad 4 aunque ST-07 baje a 0 reservables: ok
- [US-105] CA3 [CR2-W5] ST-07 con 12 AVERIADO y REPONER pendiente solo añade RETIRAR: ok

9/9 escenarios con test de título idéntico, sin PENDIENTE ni tests sobrantes. Los tests comprueban status 200 y valores concretos (toBe y toEqual) y pueden fallar. El test unitario filtrar-nuevas.test.ts (4 tests) cubre la task 1.2.

Contrato: la forma de la respuesta no cambia y `creadas` y `tareas` solo incluyen lo insertado (apps/api/src/routes/rebalanceo.ts:44-52). El orden de validación coincide con design.md. La clave de duplicado es tipo+estación para REPONER y RETIRAR y tipo+vehículo para RECOGER y RECARGAR (domain/rebalanceo.ts:134-142). No hay UPDATE de tareas abiertas ni números de negocio nuevos en rebalanceo.ts. Los KPI de cr2-panel no afectan a esta ruta.

## SEGURIDAD
1. zod: el endpoint no tiene cuerpo ni parámetros. Usuario y reloj se validan con zod en middleware.ts:15-16. Hay 19 safeParse o parse en routes. ok
2. SQL: el grep da 6 interpolaciones en consultas.ts, incidencias-repo.ts y tareas-repo.ts, que este change no toca. Solo interpolan constantes internas y los valores van con `?`. ok (nota en hallazgo 1)
3. Rol y titular: el endpoint no exige rol según design.md. Sin X-Usuario devuelve 422. ok
4. eval, new Function y child_process: grep vacío. ok
5. IA (anthropic, openai, @ai-sdk): grep vacío. ok
6. Secretos: git status vacío, sin .env. El grep de secretos solo dio la línea de express.json. ok
7. Errores 500: app.ts:50 devuelve {code: "ERROR_INTERNO", message: "Error interno"}, sin stack. ok
8. X-Reloj: middleware.ts:20 lo ignora con NODE_ENV production. ok
9. Dependencias: ninguna nueva en este change. npm audit ejecutado por el lanzador: "found 0 vulnerabilities".
10. Límites: express.json() con el límite por defecto de 100 kb (app.ts:21). El endpoint no recibe texto.

Sistema de agentes: sin cambios en .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. [BAJA] apps/api/src/db/consultas.ts:29,48 y tareas-repo.ts:59,71,82: `prepare` con plantillas interpoladas. Hoy solo interpolan constantes internas, pero el patrón queda marcado por el grep. No es de este change.
2. [BAJA] apps/api/test/aceptacion/cr2-idempotencia.test.ts:77-86 (US-104 CA1 y CA2): no comprueban `creadas` de la segunda respuesta. Solo hay cobertura indirecta, con el recuento en base de datos.
3. [BAJA] docs/trabajo/impl-cr2-idempotencia.md:9 informa de 2 fallos previos en test/sistema, ajenos a este change.

Sin hallazgos ALTA ni MEDIA.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/cr2-idempotencia.test.ts apps/api/test/unit/filtrar-nuevas.test.ts`: Test Files 2 passed (2); Tests 13 passed (13)
- `npm run build`: sin errores; "✓ built in 1.10s"
- `node scripts/estado.mjs cr2-idempotencia` (antes de este informe): "change cr2-idempotencia: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3"
- `npm test` (ejecutado por el lanzador en main): api 799 passed, web 70 passed
- `npm audit --omit=dev` (ejecutado por el lanzador): "found 0 vulnerabilities"

## SIN VERIFICAR
- `npm test` y `npm audit` no los ejecuté yo; los resultados son los que comunicó el lanzador.
- Concurrencia entre ejecuciones simultáneas: fuera de alcance según design.md.
- Los títulos de test los comparé a ojo, no con la herramienta del CI.
