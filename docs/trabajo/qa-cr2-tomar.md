VEREDICTO: APROBADO

Change: cr2-tomar. No existe docs/trabajo/impl-cr2-tomar.md; se revisó el diff de la rama con git (el diff vs main está en el árbol de trabajo, sin commits).

## CRITERIOS
- [US-110] CA1 [CR2-W7] u4 sin tareas toma la REPONER de ST-07: test idéntico, ok (status 200, estado, asignadaA y consulta a BD)
- [US-110] CA2 [CR2-W7] u4 con 2 tareas toma la tercera (límite): ok (200, estado, asignadaA, BD, recuento=3)
- [US-110] CA4 [CR2-W7] u4 con una tarea HECHA recupera cupo y toma otra: ok (HECHA no cuenta, recuento=3)
- [US-110] CA3 [CR2-W7] u4 con 3 tareas no puede tomar una cuarta: ok (409, CUPO_OPERARIO, sigue PENDIENTE con asignada_a null, recuento=3)
- [US-111] CA1 [CR2-W7] u1 USUARIO no puede tomar una tarea: ok (409, ROL_NO_AUTORIZADO, sigue PENDIENTE)
- [US-111] CA2 [CR2-W7] u5 GESTOR no puede tomar una tarea: ok (409, ROL_NO_AUTORIZADO, sigue PENDIENTE)
- [US-111] CA3 [CR2-W7] u4 no puede tomar una tarea ya ASIGNADA: ok (409, TRANSICION_INVALIDA, conserva ASIGNADA y u4)
- [US-111] CA4 [CR2-W7] u4 no puede tomar una tarea HECHA: ok (409, TRANSICION_INVALIDA, sigue HECHA)
- [US-111] CA5 [CR2-W7] u4 no puede tomar una tarea CANCELADA: ok (409, TRANSICION_INVALIDA, sigue CANCELADA)

9/9 escenarios con test de título idéntico. No hay PENDIENTE ni tests sobrantes. Los tests comprueban valores concretos y estado posterior en BD; ninguno es vacuo.

## SEGURIDAD
1. zod: la ruta nueva usa `z.coerce.number().int().positive().safeParse(req.params.id)` (routes/rebalanceo.ts:62). La ruta no tiene cuerpo. ok.
2. SQL parametrizado: el grep devuelve solo `${columnas}`, `${presentes}`, `${sql}` y `${COLUMNAS_TAREA}`. Son constantes internas, no entrada de usuario. Los valores van con `?`. ok.
3. Rol: `exigirOperario(rolDeUsuario(...))` va antes del id. Tests ROL_NO_AUTORIZADO en verde (u1 y u5). No hay titularidad que comprobar: tomar es sobre una tarea PENDIENTE sin dueño. ok.
4. eval, new Function y child_process: grep vacío. ok.
5. IA en el producto: grep vacío. ok.
6. Secretos: `grep -rniE 'api[_-]?key|secret|password' apps/api/src apps/web/src` vacío. git status no muestra ningún .env. ok.
7. Errores 500: el diff no toca el manejador de errores. Los ErrorNegocio llevan mensajes de negocio sin detalles internos. No lo revisé a fondo (ver SIN VERIFICAR).
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV === "production". ok.
9. npm audit --omit=dev: 0 vulnerabilidades. El diff no añade dependencias. ok.
10. Límites de entrada: no hay cuerpo ni texto libre nuevo; el id está acotado por zod. No revisé el límite de express.json (preexistente).

## HALLAZGOS
1. apps/api/test/unit/lectura-web.test.ts y las suites web e1/e2/e4-web: `npm test` sale en rojo. Es la deuda previa de D-112, que no causa este change. [BAJA] Anotada para el siguiente change.
2. apps/api/src/routes/rebalanceo.ts:58-70: el 404 NO_ENCONTRADO y el 422 PARAMETRO_INVALIDO de `:id` están implementados según design.md pero ningún escenario los cubre. Es coherente con la spec, no es un defecto. [BAJA] Anotado.
3. Alcance: el diff solo toca lo que piden las tasks (negocio.ts, errors.ts, rebalanceo.ts de dominio, tareas-repo.ts, la ruta, el test unitario) más D-113 en decisiones.md. No hay cambios de .claude/, scripts/ ni test/sistema/. Parámetro tareasAsignadasMax=3 coincide con la épica CR2 W7. Sin hallazgo.
4. apps/api/src/db/tareas-repo.ts:59: `tareaPorId` tipa el retorno solo como `{ estado: string }`. `asignarTarea` devuelve sin tipar. Menor. [BAJA]

Ningún hallazgo ALTA ni MEDIA.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/cr2-tomar.test.ts apps/api/test/unit/puede-tomar.test.ts`: Test Files 2 passed (2); Tests 14 passed (14)
- `npm run build`: tsc y vite build sin errores ("built in 559ms")
- `npm test`: ROJO por deuda previa. En apps/api falla 1 test (lectura-web.test.ts "null, reserva y préstamo": Cannot read properties of null (reading 'tipo')). cr2-tomar.test.ts 9/9 y puede-tomar.test.ts 5/5 pasan. Las suites web fallan (e1-web "Unable to find role=list and name Estaciones", localStorage). Todo esto es D-112.
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs cr2-tomar`: change cr2-tomar: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- Greps de seguridad: ver apartado SEGURIDAD

## SIN VERIFICAR
- `npm test` no terminó la cadena: falla en los workspaces, por lo que `npm run test:sistema` no se ejecutó. La deuda previa de D-112 sobre repo.test.mjs ya figura allí.
- El número exacto de fallos web (63 según D-112) no se pudo cotejar: la salida salió truncada. Asumo que son los mismos de D-112; solo lo vi en lectura-web y en e1-web.
- Manejador de errores 500 (D-006) y límite de express.json: no leídos, el diff no los toca.
- Un grep amplio de secretos sobre apps/ devolvió ruido del bundle apps/web/dist (minificado). Solo comprobé src.
