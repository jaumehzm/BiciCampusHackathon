VEREDICTO: APROBADO

## CRITERIOS
Spec sellada: 6 escenarios ADDED/MODIFIED (5 [CR2-W11] ADDED de cr2-panel + 1 MODIFIED de E4). Todos con test de título idéntico, sin PENDIENTE y sin it sobrantes.

- [US-118] CA1 [CR2-W11] 3 tareas abiertas tras ejecutar el proceso con la semilla: cr2-panel.test.ts:36, ok (status 200 y tareasAbiertas=3).
- [US-118] CA2 [CR2-W11] HECHA y CANCELADA no cuentan como abiertas: cr2-panel.test.ts:47, ok (1 PENDIENTE + 2 ASIGNADA + HECHA + CANCELADA, espera 3).
- [US-118] CA3 [CR2-W11] tiempo medio 30, 60 y 90 es 60: cr2-panel.test.ts:60, ok.
- [US-118] CA5 [CR2-W11] tareas completadas a las 09:30 y 10:00 da 45: cr2-panel.test.ts:70, ok (usa tomar y completar reales con X-Reloj propio; comprueba status 200 de cada paso).
- [US-118] CA6 [CR2-W11] sin tareas HECHA el tiempo medio es 0: cr2-panel.test.ts:100, ok.
- [US-118] CA4 [CR2-W11] HECHA hace 8 días fuera de la ventana: cr2-panel.test.ts:108, ok (30 min a 6 días y 90 min a 8 días: sin ventana saldría 60, con ella 30, así que el test discrimina).
- [US-60] CA1 [E4-PANEL] u5 ve el panel con el estado semilla (MODIFIED): e4-panel.test.ts:112, ok. El toEqual contiene los 9 campos, con tareasAbiertas=0 y tiempoMedioResolucionMin=0, y coincide con el THEN de la spec sellada (disponibilidad 100, 79/79, viajesHoy 0, ingresosHoy 0, incidenciasAbiertas 1/GRAVE 1/LEVE 0, top3 [], los dos KPI a 0). El título es idéntico al de la spec.

Los 6 tests comprueban status y el valor exacto con toBe/toEqual. Ninguno comprueba solo que algo exista. No hay escenarios con code de error en este change (el 409 ROL_NO_AUTORIZADO está cubierto por e4-panel CA2 y CA3, sin cambios).

Criterios: 7/7.

## SEGURIDAD
1. zod en endpoints: GET /api/panel no tiene cuerpo ni parámetros nuevos. Las cabeceras X-Reloj y X-Usuario las valida el middleware (middleware.ts:25, PARAMETRO_INVALIDO). `grep safeParse|.parse( apps/api/src/routes` da 19 coincidencias en 7 ficheros de rutas con entrada. Ok.
2. SQL parametrizado: el grep `prepare(`[^`]*${` da 6 coincidencias, todas preexistentes (consultas.ts:29,48; incidencias-repo.ts:63; tareas-repo.ts:59,71,82). Interpolan listas constantes de columnas y no datos del usuario, y el id va con `?`. Las consultas nuevas de panel-repo.ts:35 y :41 son literales sin interpolación. Ok. Sin cambios de este change.
3. Titular y rol: GET /api/panel llama a exigirGestor antes de calcular nada (routes/panel.ts:14). Los tests de ROL_NO_AUTORIZADO (e4-panel.test.ts:106 y :109) están en verde. No hay titular en este endpoint.
4. eval, new Function, child_process: grep sin resultados en apps (sin node_modules). Ok.
5. IA en el producto (anthropic, openai, @ai-sdk): grep sin resultados. Ok.
6. Secretos: `grep -i api[_-]?key|secret|password` en apps da 0 resultados. `git status --short` no muestra ningún .env.
7. Errores 500: app.ts:50 devuelve `ERROR_INTERNO` / "Error interno" sin stack ni message interno (D-006). Ok.
8. X-Reloj: la única lectura está en middleware.ts:19-20 y se ignora si `process.env.NODE_ENV === "production"`. Ok.
9. Dependencias: `npm audit --omit=dev` da "found 0 vulnerabilities". Ninguna dependencia nueva.
10. Límites de entrada: app.ts:21 usa `express.json()` con el límite por defecto de 100 kb, sin límite explícito (preexistente, no es de este change). El endpoint del change no recibe entrada de texto.

## HALLAZGOS
1. [BAJA] app.ts:21: express.json() sin límite de tamaño explícito. Es preexistente y está fuera del alcance de este change. Se anota para un change posterior.
2. [BAJA] Alcance: `git diff main...HEAD` sale vacío, porque el código de cr2-panel ya está fusionado en main (PR #20, commit fed8a05). Lo que hay sin commitear son documentos de proceso (docs/aprobaciones/*.json, docs/trabajo/qa-e4-panel.md, y spec, design y proposal de cr2-panel). No hay cambios en .claude/, scripts/ ni test/sistema/. Los documentos de proceso no son código de producto, pero la revisión del código se ha hecho sobre el árbol de trabajo actual y no sobre un diff contra main.
3. [BAJA] Observación sin consecuencia: design.md fija el supuesto "hecha_en futura respecto al reloj cuenta si es posterior al límite", y la implementación (panel.ts:31) lo cumple. Ningún escenario lo cubre, y solo el test unitario cubre el límite exacto de 168 h. Se deja anotado, no se pide acción.

No hay hallazgos ALTA ni MEDIA.

Comprobaciones de contrato, parámetros y alcance:
- Parámetros: `ventanaTiempoMedioTareasDias: 7, // [CR2-W11]` está en negocio.ts:34 y panel.ts:30 lo usa. El único otro literal 168 es `VENTANA_TOP3_MS` de [E4-PANEL] (preexistente). Los 60_000 son conversiones de unidad, no negocio.
- Contrato: no hay codes nuevos. El orden de validación (cabeceras, rol GESTOR, 200 con 0 si no hay datos) coincide con design.md. La comparación de la ventana se hace por instante con `new Date`, no como texto. La media se redondea con Math.ceil sobre la media, como fija el diseño. Decisiones D-096, D-054, D-057, D-013 y D-097 respetadas.
- Alcance: el código toca solo negocio.ts, panel.ts, panel-repo.ts, routes/panel.ts y el test unitario. Todo corresponde a las tasks 1.1 a 3.1. La task 1.4 (ampliar e4-panel CA1) ya está hecha en el test. No hay sobreconstrucción.
- Coherencia entre el it ampliado de e4-panel y la spec sellada (MODIFIED): coinciden valor a valor.
- Nota de proceso: el campo "por" del sello coincide con quien lanza el flujo. No se anota como hallazgo, según la indicación de quien lanza el flujo.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/cr2-panel.test.ts apps/api/test/aceptacion/e4-panel.test.ts apps/api/test/unit/panel.test.ts`: Test Files 3 passed (3); Tests 42 passed (42)
- `npm run build`: terminó sin errores (tsc --noEmit en api y web, `✓ built in 1.96s`)
- `npm test`: api Tests 799 passed (799); web Tests 70 passed (70); test:sistema tests 182, pass 182, fail 0
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs cr2-panel`: change cr2-panel: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- `git status --short`: M docs/aprobaciones/openspec__changes__cr2-panel.json, M docs/aprobaciones/qa-e4-panel.json, M docs/trabajo/qa-e4-panel.md, M openspec/changes/cr2-panel/design.md, M openspec/changes/cr2-panel/proposal.md, M openspec/changes/cr2-panel/specs/incidencias/spec.md
- `git diff main...HEAD --stat`: salida vacía
- Los greps de seguridad están en el apartado SEGURIDAD, con su resultado.

## SIN VERIFICAR
- El texto "QA APROBADO (DIFF CAMBIADO...)" de estado.mjs corresponde al informe anterior. Este informe lo sustituye y el sello lo calcula la guardia, así que no he podido comprobar el estado vigente tras escribirlo.
- No he podido revisar `git diff main...HEAD` con contenido, porque sale vacío (el código ya está en main). Por eso la revisión del código se hizo leyendo los ficheros actuales. No pude confirmar con diff qué ficheros tocó exactamente el commit de la implementación, y me apoyé en docs/trabajo/impl-cr2-panel.md y en lo que leí en los ficheros.
- El revisor tiene bloqueado `git -C <ruta>`, así que usé git sin -C desde el directorio de trabajo.
- Las comprobaciones de web (capturas, tokens de diseño) no aplican: el change no es -web.
