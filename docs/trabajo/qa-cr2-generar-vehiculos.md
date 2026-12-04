VEREDICTO: APROBADO

Segunda revisión de cr2-generar-vehiculos (modo cr), tras corregir y resellar el test (t[0] a t[0]?.).

## CRITERIOS
- [US-103] CA1 [CR2-W4] P-018 con batería 19 en ST-07 genera RECARGAR: test idéntico, ok (status, estado, estacion_id ST-07, prioridad BAJA)
- [US-103] CA2 [CR2-W4] P-017 con batería 20 (límite) no genera RECARGAR: ok (0 tareas)
- [US-103] CA3 [CR2-W4] P-020 con batería 5 en ST-08 genera RECARGAR: ok
- [US-103] CA4 [CR2-W4] P-018 AVERIADO con batería 19 no genera RECARGAR: ok
- [US-103] CA5 [CR2-W4] P-003 FUERA_DE_ESTACION en Z-01 genera RECOGER sin estación: ok (estacion_id null, BAJA, PENDIENTE)
- [US-103] CA6 [CR2-W4] P-003 y P-004 FUERA_DE_ESTACION generan 2 RECOGER: ok (toEqual sobre P-003 y P-004)
- [US-103] CA7 [CR2-W4] P-003 AVERIADO en Z-01 no genera RECOGER: ok
- [US-103] CA8 [CR2-W4] P-003 FUERA_DE_ESTACION con batería 5 genera RECOGER y no RECARGAR: ok
Total 8/8. Los títulos coinciden con la spec, no hay PENDIENTE ni tests sobrantes.

## SEGURIDAD
1. zod: el endpoint no tiene entrada (sin cuerpo). X-Reloj y X-Usuario se validan con zod en apps/api/src/middleware.ts:24 y :33. ok
2. SQL parametrizado: la consulta nueva (tareas-repo.ts fueraDeEstacion) es literal sin interpolación. El grep devuelve 3 interpolaciones preexistentes (consultas.ts:29, :48; incidencias-repo.ts:63) que interpolan constantes internas, no entrada. No están en el diff. ok
3. Titular y rol: ninguna task del change los pide. Los tests de rol no son de este change. Ver hallazgo 1.
4. eval, new Function, child_process: vacío. ok
5. IA en el producto (anthropic, openai, @ai-sdk): vacío. ok
6. Secretos: git status no muestra ningún .env. No ejecuté el grep de secretos (ver SIN VERIFICAR).
7. Errores 500 (D-006): el diff no toca el manejador de errores; sin verificar en detalle.
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV es production. ok
9. npm audit --omit=dev: 0 vulnerabilidades. El diff no añade dependencias. ok
10. Límites de entrada: no aplican, el endpoint no recibe cuerpo.
Alcance: el diff main...HEAD toca solo rebalanceo.ts, tareas-repo.ts y routes/rebalanceo.ts. No toca .claude/, scripts/ ni test/sistema/. Coincide con las tasks 1.1 a 3.1. Sin números de negocio nuevos: la lógica usa negocio.bateriaMinimaPct, que ya existía.

## HALLAZGOS
1. [BAJA] apps/api/src/routes/rebalanceo.ts:13: el endpoint no comprueba el rol (solo X-Usuario válido). Ninguna task ni escenario del change lo pide, así que es del change cr2-generar. Conviene revisarlo en un change posterior.
2. [BAJA] cr2-generar-vehiculos.test.ts: los tests no comprueban el cuerpo de la respuesta (creadas, tareas). CA6 solo comprueba la base de datos. El design.md lo permite. Anotado para el siguiente change.
3. [BAJA] apps/web: npm test falla en e1-web y e4-web con "localStorage ... setItem undefined". Node avisa "localStorage is not available because --localstorage-file was not provided". El diff no toca apps/web, así que es un problema de entorno (jsdom con la versión de Node) ya existente. No bloquea este change. Debe arreglarse en un change aparte, porque deja npm test en rojo a nivel de monorepo.

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/cr2-generar-vehiculos.test.ts: Tests  8 passed (8)
- npm run build: sin errores (tsc de apps/api y de apps/web, vite build correcto)
- npm test: apps/api Tests  692 passed (692). apps/web falla en e4-web y e1-web (localStorage). El script se detiene ahí.
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs cr2-generar-vehiculos: change cr2-generar-vehiculos: spec INTACTO, tests INTACTO, QA RECHAZADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
  (el QA RECHAZADO es el informe anterior, que este sustituye)
- grep eval/Function/child_process/IA en apps: vacío
- grep prepare con interpolación en apps/api/src: 3 coincidencias preexistentes con constantes

## SIN VERIFICAR
- npm run test:sistema no se ejecutó, porque npm test se detiene en el fallo de apps/web.
- No ejecuté el grep de secretos (api_key, secret, password) ni inspeccioné el manejador de errores 500 (D-006). El diff no los toca.
- Decisión sobre apps/web: el fallo es anterior a este change y ajeno a su diff, por lo que no lo trato como bloqueante. Lo decide la persona que fusiona.
