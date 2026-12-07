# impl e5-web
Tasks hechas: 1.1, 2.1, 2.2, 2.3, 2.4, 2.5 (3.1 no ejecutable, ver Desviaciones)
Ficheros: apps/web/src/api.ts, apps/web/src/paginas/PaginaCuenta.tsx, apps/web/src/App.tsx, apps/web/src/paginas/paginas.css
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-001, D-013, D-080, D-097, D-101
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna en spec (la desviación anterior quedó resuelta: el test se corrigió y está sellado). Task 3.1: scripts/capturas.mjs falla porque Playwright no tiene Chromium instalado (falta `npx playwright install`); no lo he instalado por no ser una dependencia que pida una task. Capturas no regeneradas, la revisión visual la hace una persona. Task 2.5: grep de colores sueltos fuera de tokens.css vacío.
Corrección PUERTA VISUAL: en móvil (390px) la barra se desbordaba con 4 pestañas. En paginas.css, `.pestana` pasa a white-space: nowrap y, por debajo de 1000px, la barra admite dos filas (marca arriba, nav a todo el ancho con las 4 pestañas en una línea, padding y fuente reducidos). Escritorio (>1000px) sin cambios. Solo tokens y medidas ya existentes.
vitest (change): Tests  4 passed (4); apps/web/test/aceptacion: Tests  67 passed (67)
npm run build: verde
ESTADO: VERDE
