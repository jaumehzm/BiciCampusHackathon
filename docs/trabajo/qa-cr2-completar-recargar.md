VEREDICTO: APROBADO

Revisión repetida sobre el código actual de main (rama cr2-completar-recargar, mismo commit que main). Ficheros del change revisados: apps/api/src/routes/rebalanceo.ts, apps/api/src/domain/negocio.ts y apps/api/src/db/incidencias-repo.ts.

## CRITERIOS
- [US-116] CA1 [CR2-W8] u4 completa RECARGAR de P-018 y la batería queda en 100: ok
- [US-116] CA2 [CR2-W8] u1 USUARIO no puede completar una tarea: ok
- [US-116] CA3 [CR2-W8] u5 GESTOR no puede completar una tarea: ok
- [US-116] CA8 [CR2-W8] u1 con lista vacía recibe ROL_NO_AUTORIZADO antes que VEHICULOS_INSUFICIENTES: ok
- [US-116] CA4 [CR2-W8] otro OPERARIO no puede completar la tarea de u4: ok
- [US-116] CA5 [CR2-W8] u4 no puede completar una tarea PENDIENTE sin tomar: ok
- [US-116] CA6 [CR2-W8] u4 no puede completar una tarea HECHA: ok
- [US-116] CA7 [CR2-W8] u4 no puede completar una tarea CANCELADA: ok
- [US-117] CA1 [E1-R6] P-018 con batería 19 no es reservable: ok
- [US-117] CA2 [E1-R6] P-017 con batería 20 (límite) es reservable: ok
- [US-117] CA3 [E1-R6] P-018 recargado con batería 100 vuelve a ser reservable: ok

Hay 11 escenarios y 11 tests con el título idéntico. No hay PENDIENTE ni tests sobrantes. Cada test comprueba status, code y valores con toBe o toEqual. Ninguno puede pasar en vacío. El test pasa 11/11 contra el código actual, que incluye cr2-panel. panel.ts no toca RECARGAR ni batería.

## SEGURIDAD
1. zod: el id se valida con z.coerce.number().int().positive().safeParse (rebalanceo.ts:82). La rama RECARGAR no lee cuerpo, como pide design.md.
2. SQL parametrizado: el grep solo encuentra interpolaciones de listas de columnas constantes. Los valores van con `?` (incidencias-repo.ts:86).
3. Rol y titular: exigirOperario (rebalanceo.ts:81) y puedeCompletar (rebalanceo.ts:87). Los tests CA2 a CA8 están en verde.
4. Sin eval, new Function ni child_process: el grep sale vacío.
5. Sin IA en el producto: el grep sale vacío.
6. Sin secretos ni .env: git status --short salió vacío.
7. Errores 500: app.ts:50 devuelve {code:"ERROR_INTERNO", message:"Error interno"}, sin stack.
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV es production.
9. Dependencias: npm audit --omit=dev da "found 0 vulnerabilities" (ejecutado por el coordinador). No hay dependencias nuevas.
10. Límites de entrada: no comprobados (ver SIN VERIFICAR). El change no añade campos de texto.

## HALLAZGOS
1. [BAJA] apps/api/src/routes/rebalanceo.ts:99-104. La rama RECARGAR no comprueba que el vehículo sea un patinete DISPONIBLE con batería baja. design.md lo declara supuesto sin escenario.
2. [BAJA] apps/api/src/routes/rebalanceo.ts:105. El comentario "Los demás tipos llegan en changes posteriores" quedó obsoleto.

No hay hallazgos ALTA ni MEDIA. El diff está vacío, así que no hay cambios del sistema de agentes mezclados. Los parámetros salen de negocio.ts y la etiqueta [CR2-W8] está en negocio.ts:25.

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/cr2-completar-recargar.test.ts: Tests  11 passed (11)
- npm run build: ✓ built in 1.41s
- node scripts/estado.mjs cr2-completar-recargar (antes de este informe): spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez)
- npm test (ejecutado por el coordinador en main): api 799 passed, web 70 passed
- npm audit --omit=dev (ejecutado por el coordinador): found 0 vulnerabilities
- grep eval/new Function/child_process: sin salida
- grep anthropic/openai/@ai-sdk: sin salida

## SIN VERIFICAR
- npm test y npm audit no los ejecuté yo: son las cifras que me pasó el coordinador.
- El grep de api_key, secret y password y el límite de tamaño de express.json: no se ejecutaron.
- La concurrencia y el horario al completar quedan fuera de alcance según design.md.
