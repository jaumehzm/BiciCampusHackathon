VEREDICTO: APROBADO

Revisión repetida sobre los ficheros actuales en main (rama cr2-completar-reponer, mismo commit que main, git diff main...HEAD vacío). Se comprobó que la rama REPONER de POST /api/tareas/:id/completar sigue cumpliendo la spec sellada tras la entrada del resto de CR2 (incluido cr2-panel).

## CRITERIOS
- [US-112] CA1 [CR2-W8] u4 completa REPONER de ST-07 con 4 bicis de ST-01: ok
- [US-112] CA3 [CR2-W8] ST-07 con 11 presentes admite 1 vehículo (límite): ok
- [US-112] CA2 [CR2-W8] ST-07 con 11 presentes no admite 2 vehículos: ok
- [US-112] CA4 [CR2-W9] u4 completa REPONER con 1 vehículo aunque la cantidad sea 4: ok
- [US-112] CA5 [CR2-W9] u4 completa REPONER de cantidad 6 con 3 vehículos: ok
- [US-113] CA1 [CR2-W9] completar REPONER sin vehículos da VEHICULOS_INSUFICIENTES: ok
- [US-113] CA3 [CR2-W8] B-060 AVERIADO no se puede llevar a ST-07: ok
- [US-113] CA5 [CR2-W8] B-056 RESERVADO por u1 no se puede llevar a ST-07: ok
- [US-113] CA6 [CR2-W9] B-011 de ST-02 no está en el origen ST-01: ok
- [US-113] CA2 [CR2-W8] completar REPONER sin vehículos y con ST-07 llena da VEHICULOS_INSUFICIENTES: ok
- [US-113] CA4 [CR2-W8] B-060 AVERIADO junto a B-056 DISPONIBLE rechaza toda la lista: ok

11 escenarios en la spec, 11 tests con título idéntico, sin PENDIENTE y sin tests sobrantes. Cada test comprueba status, code (en los 409), estado de la tarea por consulta a la base, presentes por COUNT y estado y estación del vehículo con toEqual. Ninguno es incapaz de fallar.

Contrato:
- Los codes VEHICULOS_INSUFICIENTES, VEHICULO_NO_DISPONIBLE y ESTACION_LLENA están en errors.ts con status 409.
- El orden de validación coincide con design.md: rol, id (422) y 404, TRANSICION_INVALIDA y titular, cuerpo, lista vacía, VEHICULO_NO_DISPONIBLE, ESTACION_LLENA.
- Se usa docksLibres (D-007).
- El horario no se comprueba al completar.
- No hay números de negocio en la lógica de este change.

## SEGURIDAD
1. zod: la ruta valida :id con z.coerce.number().int().positive().safeParse (routes/rebalanceo.ts:82) y el cuerpo REPONER con z.object({origenId, vehiculoIds}).safeParse (:124-127). OK.
2. SQL parametrizado: el grep de prepare con interpolación solo devuelve interpolaciones de constantes internas (columnas, COLUMNAS_TAREA) y placeholders "?" generados. Ningún valor de usuario se interpola. OK.
3. Titular y rol: exigirOperario antes del id (:81) y puedeCompletar da ROL_NO_AUTORIZADO si asignadaA no es el operario. Los tests de aceptación no cruzan ese caso; lo cubre el unit test del programador, que forma parte de npm test (en verde según el coordinador). OK.
4. eval, new Function, child_process: grep vacío. OK.
5. IA en el producto: grep vacío. OK.
6. Secretos: grep de api key, secret y password vacío. git status sin cambios ni .env. OK.
7. Errores 500: app.ts:50 responde { code: "ERROR_INTERNO", message: "Error interno" } sin stack ni message interno. OK.
8. X-Reloj: middleware.ts:20 ignora la cabecera si NODE_ENV es production. OK.
9. Dependencias: npm audit --omit=dev (ejecutado por el coordinador) dio found 0 vulnerabilities. Este change no añade dependencias. OK.
10. Límites de entrada: express.json() sin límite explícito (app.ts:21), con el límite por defecto de 100 kb. Ver hallazgo 1.

## HALLAZGOS
1. [BAJA] apps/api/src/routes/rebalanceo.ts:124-126: vehiculoIds es z.array(z.string()) sin tope de longitud ni de formato. Una lista grande genera un IN (?, ...) enorme. Lo acota el límite de 100 kb del body, y la spec no pide tope. Se anota para un change posterior.
2. [BAJA] apps/api/src/routes/rebalanceo.ts:88-123: el mismo handler contiene ya las ramas RECOGER, RECARGAR y RETIRAR (y RETIRAR reutiliza validarCompletarReponer). Pertenecen a los changes cr2-completar-* posteriores, no a este. La rama REPONER (:124-139) coincide con las tasks. Solo observación de convivencia.
3. [BAJA] Un ID duplicado en vehiculoIds (por ejemplo [B-001, B-001]) pasa la validación y cuenta dos veces para docks. Design.md lo declara fuera de alcance, sin regla ni escenario. Anotado.

No hay hallazgos ALTA ni MEDIA. No hay cambios de .claude/, scripts/ ni test/sistema/ en el diff, que está vacío. El cambio de cr2-panel no afecta a este endpoint.

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/cr2-completar-reponer.test.ts -> Tests  11 passed (11)
- npm run build -> los workspaces terminan sin errores (tsc --noEmit en api y web, y "built in 1.28s" de vite)
- node scripts/estado.mjs cr2-completar-reponer (antes de escribir este informe) -> change cr2-completar-reponer: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- grep -rnE 'eval\(|new Function|child_process' apps --exclude-dir=node_modules -> sin salida
- grep -rniE 'anthropic|openai|@ai-sdk' apps --exclude-dir=node_modules -> sin salida
- grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src -> 6 coincidencias, todas con interpolación de constantes internas (consultas.ts:29, consultas.ts:48, incidencias-repo.ts:63, tareas-repo.ts:59, tareas-repo.ts:71, tareas-repo.ts:82)
- grep -rniE 'api[_-]?key|secret|password' apps --exclude-dir=node_modules --exclude-dir=dist -> sin salida
- grep -rn 'X-Reloj' apps/api/src -> solo middleware.ts:19 y :25
- git status -> nothing to commit, working tree clean
- npm test (ejecutado por el coordinador en main, no por mí) -> api 799 passed, web 70 passed
- npm audit --omit=dev (ejecutado por el coordinador, no por mí) -> found 0 vulnerabilities

## SIN VERIFICAR
- npm test y npm audit los ejecutó el coordinador una sola vez para todos los revisores. Copio su resultado sin haberlo reproducido.
- test:sistema: la nota del programador dice que falla en 2 tests ya existentes. No lo comprobé, porque es del sistema de agentes y no de este change.
- ROL_NO_AUTORIZADO y TRANSICION_INVALIDA no tienen test de aceptación en este change, porque la spec sellada no los incluye; los cubre el unit test.
