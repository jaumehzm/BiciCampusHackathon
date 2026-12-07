VEREDICTO: APROBADO

## CRITERIOS
- [US-84] CA1 [E5-R6] u1 ve el botón Descargar mis viajes en Mi cuenta: test con título idéntico, ok
- [US-84] CA2 [E5-R6] u4 OPERARIO ve el botón y descarga su CSV: test con título idéntico, ok
- [US-84] CA3 [E5-R6] u5 GESTOR ve el botón y descarga su CSV: test con título idéntico, ok
- [US-84] CA4 [E5-R6] u1 sin viajes descarga solo la cabecera: test con título idéntico, ok

Trazabilidad: 4 escenarios, 4 it, sin PENDIENTE ni tests sobrantes (el test de sistema que lo comprueba pasa). Los tests no han cambiado desde la revisión anterior (estado.mjs: tests INTACTO). Calidad: comprueban el h2, el botón, el X-Usuario enviado, el nombre viajes.csv, los bytes exactos del Blob (con BOM) y la ausencia de avisos role=status; pueden fallar.

## SEGURIDAD
1. zod en endpoints: no aplica; el diff solo toca apps/web (sin rutas nuevas).
2. SQL parametrizado: no aplica, sin cambios en apps/api.
3. Titular y rol: la web no decide roles (D-101); los tests de la API (848) pasan.
4. y 5. `grep -rniE 'anthropic|openai|@ai-sdk|eval\(|new Function|child_process' apps --exclude-dir=node_modules --exclude-dir=dist`: vacío.
6. `grep -rniE 'api[_-]?key|secret|password' ...`: vacío. git status no muestra ningún .env.
7. Errores 500: sin cambios de API; la web usa un texto genérico (ERROR_INTERNO).
8. X-Reloj: sin cambios en apps/api; la web nueva no lo envía.
9. `npm audit --omit=dev`: found 0 vulnerabilities. El diff no añade dependencias.
10. Límites de entrada: no hay entrada de texto.

## HALLAZGOS
1. apps/web/src/paginas/paginas.css:26-31 [BAJA]: el media query pasó de max-width 400px a 1000px, así que el diseño compacto de dos filas también se aplica a tablets y ventanas de 401 a 1000px, no solo a móvil. Es coherente con la corrección pedida; no se ha capturado ningún ancho intermedio. Escritorio (>1000px) sin cambios: la captura a 1280px muestra una sola fila.
2. apps/web/src/paginas/PaginaCuenta.tsx:12-23 [BAJA]: setDescargando(false) tras un await aunque el componente se haya desmontado. Inocuo en React 18.
3. PaginaCuenta.tsx y apps/web/test/aceptacion/e5-web.test.tsx [BAJA]: la ruta de error (aviso role="status" sin descarga) no tiene escenario ni test. Es una carencia de la spec, no del código.

Diseño: la captura cuenta-movil.png (390px) muestra la barra en dos filas, con la marca arriba y las 4 pestañas en una sola línea sin desbordar; Mi cuenta aparece activa en blanco; tarjeta de cristal y botón primario con el estilo del sistema. La captura cuenta-escritorio.png (1280px) muestra la barra en una fila con las pestañas a la derecha. Ambas son coherentes con el diseño de docs/diseno.md: sin emojis, texto sin exclamaciones, sin elementos de la lista negra visibles. El hallazgo MEDIA anterior (capturas vacías) queda resuelto.
CSS del commit 9b41ca3: solo medidas (px) y propiedades de layout; no introduce colores ni variables nuevas. `grep -rnE '#[0-9a-fA-F]{3,6}' apps/web/src --exclude=tokens.css`: vacío.
Alcance: el diff main...HEAD toca App.tsx, api.ts, PaginaCuenta.tsx, paginas.css (todo apps/web) y docs/trabajo/impl-e5-web.md. No hay cambios en .claude/, scripts/ ni test/sistema/. Sin sobreconstrucción.

## EVIDENCIA
- `npx vitest run apps/web/test/aceptacion/e5-web.test.tsx`: Tests  4 passed (4)
- `npm run build`: ✓ built in 572ms
- `npm test`: Tests 848 passed (848); Tests 74 passed (74); ℹ pass 182; ℹ fail 0
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e5-web`: change e5-web: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- `grep -rnE '#[0-9a-fA-F]{3,6}' apps/web/src --exclude=tokens.css`: vacío
- grep de IA, eval y secretos: vacío
- `git show --stat HEAD` (ab337be, sellos del orquestador): 11 ficheros, 280 insertions: el test, los 3 sellos, las 2 capturas, qa-e5-web.md y los 4 ficheros de openspec/changes/e5-web. Ningún fichero de apps/ salvo el test.
- `git diff HEAD~1 -- openspec/changes/e5-web/tasks.md`: sale como fichero nuevo (HEAD~1 no lo tenía), con la task 3.1 en [x] y las demás tasks igual que antes (1.1 y 2.1 a 2.5 ya en [x]). No se puede aislar el cambio de una sola línea porque nunca estuvo commiteado antes; el contenido es coherente con lo descrito. git status: limpio.

## SIN VERIFICAR
- Ancho intermedio (401 a 1000px): no hay captura, solo 390px y 1280px.
- Descarga efectiva en un navegador real con createObjectURL: solo se comprobó en jsdom con mocks.
- Foco visible y prefers-reduced-motion: no se comprobaron visualmente; dependen de global.css, que no cambia.
- Que el cambio en tasks.md sea solo la línea 3.1: git no lo permite aislar (ver EVIDENCIA).
