VEREDICTO: APROBADO

Revisión completa repetida sobre el código actual de main (rama cr2-completar-recoger, mismo commit que main, git diff main...HEAD vacío). Se ha revisado routes/rebalanceo.ts, db/tareas-repo.ts y domain/prestamos.ts tras la entrada de los demás changes de CR2 (incluido cr2-panel).

## CRITERIOS
- [US-115] CA1 [CR2-W8] u4 completa RECOGER de P-003 en ST-01: ok (200, HECHA, P-003 DISPONIBLE en ST-01 sin zona, consultado en BD)
- [US-115] CA4 [CR2-W8] u4 completa RECOGER a las 22:30 fuera de horario: ok
- [US-115] CA2 [CR2-W8] ST-06 llena no admite a P-003: ok (409 ESTACION_LLENA, tarea ASIGNADA, P-003 sigue fuera)
- [US-115] CA7 [CR2-W8] ST-09 inactiva no admite a P-003: ok (409 ESTACION_NO_OPERATIVA)
- [US-115] CA3 [CR2-W8] P-003 ya recogido no se puede completar de nuevo: ok (409 VEHICULO_NO_DISPONIBLE)
- [US-115] CA8 [CR2-W8] P-003 ya DISPONIBLE gana VEHICULO_NO_DISPONIBLE sobre ST-06 llena: ok
- [US-115] CA5 [CR2-W8] estacionId ST-99 inexistente da NO_ENCONTRADO: ok (404)
- [US-115] CA6 [CR2-W8] completar RECOGER sin estacionId da PARAMETRO_INVALIDO: ok (422)

8/8 escenarios con test de título idéntico, sin PENDIENTE y sin tests sobrantes. Cada test comprueba status, code y estado final de tarea y vehículo con toBe/toEqual sobre campos concretos. El arnés es independiente (valores literales, sin importar negocio.ts).

## SEGURIDAD
1. zod: rebalanceo.ts:82 valida :id (z.coerce.number().int().positive()) y rebalanceo.ts:89 valida el cuerpo RECOGER con .strict(). Ok.
2. SQL parametrizado: el grep de template literals con ${ en prepare devuelve solo interpolación de constantes internas de columnas (consultas.ts, incidencias-repo.ts, tareas-repo.ts), nunca de entrada de usuario; los valores van con ?. Ok.
3. Titular y rol: exigirOperario antes del id (rebalanceo.ts:81); puedeCompletar comprueba ASIGNADA y asignada_a (domain/rebalanceo.ts:14-17). Los tests de este change no cubren ROL_NO_AUTORIZADO de la rama RECOGER, pero el camino es compartido con REPONER/RETIRAR (ver SIN VERIFICAR).
4. eval, new Function, child_process: grep vacío.
5. IA en el producto: grep vacío.
6. Secretos: git status limpio, sin .env; grep de api key, secret y password en apps/api/src y apps/web/src vacío.
7. Errores 500: app.ts:50 devuelve { code: "ERROR_INTERNO", message: "Error interno" } sin stack. Ok.
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV === "production". Ok.
9. npm audit: found 0 vulnerabilities (ejecutado por el coordinador en main).
10. Límites: app.ts:21 usa express.json() sin límite explícito (por defecto 100 kb). BAJA, hallazgo 1.

## HALLAZGOS
1. apps/api/src/app.ts:21 [BAJA] express.json() sin límite explícito de tamaño. Preexistente, no es de este change.
2. Sin hallazgos ALTA ni MEDIA en la lógica de RECOGER: la rama va antes de la guarda !actual.estacionId (rebalanceo.ts:88), reutiliza puedeRecoger, recogerVehiculo, docksLibres/vehiculosPresentes, sin números de negocio y sin comprobar horario. Orden de validación conforme a design.md.
3. Alcance: diff vacío (código ya en main); sin mezcla de sistema de agentes ni dependencias nuevas. La rama RECARGAR en el mismo handler (rebalanceo.ts:99) pertenece a otro change de CR2 y no afecta a RECOGER.
4. Compatibilidad con cr2-panel: los KPI nuevos de GET /api/panel no tocan el endpoint de completar; los 8 tests siguen en verde.

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/cr2-completar-recoger.test.ts: Tests  8 passed (8)
- npm run build: built in 957ms (tsc api y web sin errores)
- node scripts/estado.mjs cr2-completar-recoger (antes de este informe): spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- npm test (coordinador, en main): api 799 passed, web 70 passed
- npm audit --omit=dev (coordinador, en main): found 0 vulnerabilities
- grep -rnE 'eval\(|new Function|child_process|anthropic|openai|@ai-sdk' apps --exclude-dir=node_modules: sin salida
- grep -rn 'X-Reloj' apps/api/src: middleware.ts:19 y :25; condicionado a NODE_ENV en :20
- git status --short: sin salida (limpio)

## SIN VERIFICAR
- npm test y npm audit no los ejecuté yo; son los resultados del coordinador.
- Tests de ROL_NO_AUTORIZADO de REPONER/RETIRAR no lanzados; solo confirmado en el código que el camino es compartido.
- Capturas y diseño: no aplica (change de API).
