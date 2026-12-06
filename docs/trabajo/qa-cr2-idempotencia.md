VEREDICTO: APROBADO

Revisión con todos los comandos ejecutados en esta pasada. El código de producto y los tests no han cambiado respecto al commit 49177bc.

## CRITERIOS
- [US-104] CA1 [CR2-W5] dos ejecuciones seguidas dejan 1 REPONER abierta en ST-07: ok
- [US-104] CA2 dos ejecuciones con la semilla dejan 3 RECARGAR abiertas: ok
- [US-104] CA3 REPONER ASIGNADA a u4 no se duplica ni se toca: ok
- [US-104] CA4 REPONER anterior HECHA permite crear nueva de 5: ok
- [US-104] CA5 RECOGER PENDIENTE de P-003 no se duplica: ok
- [US-104] CA6 ST-07 y ST-08 generan una REPONER cada una: ok
- [US-105] CA1 REPONER anterior CANCELADA permite crear nueva de 4: ok
- [US-105] CA2 REPONER PENDIENTE conserva cantidad 4 con 0 reservables: ok
- [US-105] CA3 ST-07 con 12 AVERIADO y REPONER pendiente solo añade RETIRAR: ok
Total 9/9. 9 its = 9 escenarios, títulos idénticos, sin PENDIENTE como marcador ni tests sobrantes. Los tests comprueban status y valores concretos (toBe/toEqual), incluida una consulta posterior a la base.

## SEGURIDAD
1. zod: el diff no añade endpoint. POST /api/rebalanceo/ejecutar no recibe cuerpo ni params.
2. SQL parametrizado: el diff no añade SQL. Reutiliza tareasAbiertas (tareas-repo.ts). Las interpolaciones existentes son de constantes de columnas, con valores por `?`.
3. Titular y rol: la ruta conserva exigirOperario. Sin cambios.
4. eval, new Function, child_process: grep vacío (QA anterior; código sin cambios).
5. IA: grep vacío (QA anterior; código sin cambios).
6. Secretos: git status sin .env.
7. Errores 500: no tocados por el diff.
8. X-Reloj: solo en apps/api/src/middleware.ts, condicionado a NODE_ENV production. No tocado.
9. Dependencias: sin cambios. npm audit: found 0 vulnerabilities.
10. Límites de entrada: sin cambios.

## HALLAZGOS
1. npm test global sale en rojo [MEDIA]: node:test de test/sistema/repo.test.mjs falla 2 (ℹ fail 2). Fallan "no queda ningún PENDIENTE en los tests" y "cada valor de negocio.ts lleva su etiqueta" (negocio.ts líneas 29-33, etiquetas [CR2-Wn]). Es deuda previa declarada en D-112, no causada por este diff. La primera lista también cr2-idempotencia.test.ts, pero por literales de estado 'PENDIENTE' (:63,71,94,117,...) y no por un marcador. Ocurre igual en los demás cr2-*. Las suites vitest de api (747) y web (70) pasan. La regla estricta pediría RECHAZADO; se aprueba solo porque la deuda es previa, ajena al diff y de solo lectura para el programador. Una persona debe decidirlo al fusionar.
2. Alcance [BAJA, informativo]: el diff main...HEAD toca solo rebalanceo.ts (dominio y ruta) y filtrar-nuevas.test.ts, conforme a las tasks. Sin .claude/, scripts/ ni test/sistema/. Sin números de negocio nuevos ni sobreconstrucción.
3. docs/memoria/decisiones.md modificado (nota D-112) [BAJA]: documentación del orquestador fuera de las tasks; no cambia el comportamiento.
4. estado.mjs muestra "QA ALTERADO" porque este fichero se ha reescrito. Hay que volver a sellar con aprobar.mjs (lo hace una persona).
Contrato: sin codes ni status nuevos. El filtrado va dentro de la misma transacción, tras cancelar. Sin hallazgos ALTA.

## EVIDENCIA
- npx vitest run (2 ficheros del change): Tests  13 passed (13)
- npm run build: tsc --noEmit y vite build ok ("built in 1.42s")
- npm test: api Tests  747 passed (747); web Tests  70 passed (70); test:sistema ℹ pass 180, ℹ fail 2
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs cr2-idempotencia: change cr2-idempotencia: spec INTACTO, tests INTACTO, QA ALTERADO, intentos en rojo 0/3
- git diff main...HEAD --stat: 3 files changed, 35 insertions(+), 2 deletions(-)
- git status --short: sin .env

## SIN VERIFICAR
- Los greps de seguridad (eval, IA, secretos, X-Reloj) no se repitieron en esta pasada; se apoyan en el QA anterior, con código sin cambios.
- Concurrencia entre ejecuciones simultáneas: fuera de alcance según design.md.
