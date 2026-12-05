VEREDICTO: APROBADO

## CRITERIOS
- [US-106] CA1 [CR2-W6] ST-07 con 0 reservables genera REPONER con prioridad ALTA: test idéntico, ok (status 200 y fila REPONER ST-07 ALTA PENDIENTE con toEqual)
- [US-106] CA2 [CR2-W6] ST-07 con 1 reservable ... MEDIA: ok
- [US-106] CA3 [CR2-W6] ST-06 con 0 docks libres ... ALTA: ok
- [US-106] CA4 [CR2-W6] ST-02 con 1 dock libre ... MEDIA: ok
- [US-106] CA5 [CR2-W6] RECOGER y RECARGAR llevan prioridad BAJA: ok
- [US-107] CA1 [CR2-W6] la cola ordena ALTA, MEDIA y BAJA: ok (status, total y orden exacto)
- [US-107] CA2 [CR2-W6] con la misma prioridad MEDIA va primero la más antigua: ok (inserta primero la más reciente, no puede pasar por id)
- [US-107] CA5 [CR2-W6] con el mismo creadaEn va primero la tarea de menor id: ok (ver hallazgo 3)
- [US-107] CA6 [CR2-W6] la cola no incluye HECHA ni CANCELADA: ok (total=2 y lista exacta con estados)
- [US-107] CA3 [CR2-W6] u1 no puede ver la cola: ok (409, ROL_NO_AUTORIZADO, sin campo tareas)
- [US-107] CA4 [CR2-W6] u5 GESTOR no puede ver la cola: ok (409, ROL_NO_AUTORIZADO, sin campo tareas)

11 de 11 escenarios con test de título idéntico, ninguno PENDIENTE (la palabra aparece solo como estado de tarea) y ninguno sobra. Más 2 tests unitarios de ordenarCola (task 1.2).

## SEGURIDAD
1. zod: GET /api/tareas no tiene parámetros (design.md: los de consulta se ignoran); X-Reloj y X-Usuario los valida el middleware. grep safeParse en routes: sin ruta nueva que lo requiera. ok
2. SQL parametrizado: grep 'prepare(`[^`]*${' da 3 coincidencias preexistentes (consultas.ts:29, consultas.ts:48, incidencias-repo.ts:63) que interpolan constantes internas, ninguna en el diff. La consulta nueva (tareas-repo.ts) es literal sin entrada de usuario. ok
3. Rol: GET /api/tareas llama a exigirOperario(rolDeUsuario(...)) antes de leer tareas; tests CA3 y CA4 en verde (409 ROL_NO_AUTORIZADO). ok
4. eval, new Function, child_process: grep vacío. ok
5. IA en el producto: grep vacío. ok
6. Secretos: grep api_key/secret/password vacío; git status sin .env. ok
7. Errores 500: app.ts:50 devuelve ERROR_INTERNO "Error interno", sin stack ni message interno. ok
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV es production. ok
9. npm audit --omit=dev: found 0 vulnerabilities. El diff de código no añade dependencias. ok
10. Límites de entrada: app.ts:21 express.json() sin límite de tamaño (BAJA, hallazgo 2). El change no añade entradas de texto.

## HALLAZGOS
1. [BAJA] Alcance: el diff main...HEAD solo contiene cambios del sistema de agentes y documentación (aprobaciones, decisiones); el código del change está en los commits cbea0fb y 066ad73 ya integrados en la rama. Conocido.
2. [BAJA] apps/api/src/app.ts:21: express.json() sin límite de tamaño. Preexistente, conocido, no introducido por este change.
3. [BAJA] apps/api/test/aceptacion/cr2-prioridad.test.ts:120-131 (US-107 CA5): las 3 RECARGAR se leen en orden de id; el test también pasaría sin el desempate por id porque la tabla ya devuelve filas por rowid. El desempate solo lo ejerce de verdad el unitario ordenar-cola.test.ts. No es ALTA: el escenario sí tiene su test y el unitario cubre la lógica.
4. [BAJA] Los tests US-106 CA3 y CA4 preparan el estado añadiendo 3 y 2 bicis sin comprobar antes que el resultado sea 16 y 13 presentes; dependen de la semilla. Pasan y la prioridad se comprueba con valores literales.
5. [BAJA] Deuda previa D-112, no atribuida a este change y no motivo de rechazo: lectura-web.test.ts (GET /api/prestamos/actual), e1/e2/e4-web.test.tsx y los 2 fallos de test:sistema (PENDIENTE en tests cr2-*, que ahora incluye cr2-prioridad.test.ts por el estado de tarea PENDIENTE; y las 4 líneas de negocio.ts sin etiqueta con formato). Compruebo que no falla nada más (ver EVIDENCIA).

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/cr2-prioridad.test.ts apps/api/test/unit/ordenar-cola.test.ts -> Test Files 2 passed (2); Tests 13 passed (13)
- npm run build -> tsc --noEmit OK (api y web) y "built in 608ms"
- npm test (api) -> único fallo: test/unit/lectura-web.test.ts "GET /api/prestamos/actual > null, reserva y préstamo" (Cannot read properties of null (reading 'tipo')); resto de ficheros api en verde, incluidos cr2-prioridad (11) y ordenar-cola (2)
- npm test (web) -> fallos solo en e1-web.test.tsx, e2-web y e4-web (ficheros de D-112); humo.test.tsx y FilaDocks.test.tsx pasan (npm -w apps/web test -- humo FilaDocks: Tests 4 passed (4)). La fila de resumen por fichero de e2/e4 no se imprimió completa por truncado; ver SIN VERIFICAR
- npm run test:sistema -> tests 180, pass 178, fail 2 (no queda ningún PENDIENTE; valores de negocio.ts con etiqueta)
- npm audit --omit=dev -> found 0 vulnerabilities
- node scripts/estado.mjs cr2-prioridad -> change cr2-prioridad: spec INTACTO, tests INTACTO, QA RECHAZADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3 (el RECHAZADO es el sello del QA anterior; este informe lo renueva)
- Grep de seguridad: ver apartado SEGURIDAD

## SIN VERIFICAR
- Que los fallos web de e2-web y e4-web coincidan exactamente con la lista de D-112: la salida de vitest salió truncada y no pude listar los nombres de ficheros fallidos uno a uno. Los 63 fallos web vienen de ficheros e1/e2/e4, que son los declarados; humo y FilaDocks pasan.
- Que esos fallos ya existieran en 8bb4d70: lo da por comprobado la persona en D-112, no lo reproduje (no se permite checkout ni stash).
- Hash/sello del diff vigente: lo calcula la guardia al sellar.
