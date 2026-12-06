VEREDICTO: APROBADO

## CRITERIOS
- [US-115] CA1 [CR2-W8] u4 completa RECOGER de P-003 en ST-01: ok (200, estado HECHA en respuesta y en BD, P-003 DISPONIBLE en ST-01 sin zona)
- [US-115] CA4 [CR2-W8] u4 completa RECOGER a las 22:30 fuera de horario: ok (mismo resultado que CA1 con X-Reloj 22:30)
- [US-115] CA2 [CR2-W8] ST-06 llena no admite a P-003: ok (409 ESTACION_LLENA, tarea ASIGNADA, P-003 sigue FUERA)
- [US-115] CA7 [CR2-W8] ST-09 inactiva no admite a P-003: ok (409 ESTACION_NO_OPERATIVA, estado intacto)
- [US-115] CA3 [CR2-W8] P-003 ya recogido no se puede completar de nuevo: ok (409 VEHICULO_NO_DISPONIBLE, tarea ASIGNADA)
- [US-115] CA8 [CR2-W8] P-003 ya DISPONIBLE gana VEHICULO_NO_DISPONIBLE sobre ST-06 llena: ok (409 VEHICULO_NO_DISPONIBLE)
- [US-115] CA5 [CR2-W8] estacionId ST-99 inexistente da NO_ENCONTRADO: ok (404, estado intacto)
- [US-115] CA6 [CR2-W8] completar RECOGER sin estacionId da PARAMETRO_INVALIDO: ok (422, tarea ASIGNADA)

8 escenarios, 8 tests con título idéntico, sin PENDIENTE ni tests sobrantes. Todos comprueban status, code y estado posterior con valores literales; ninguno es inocuo.

## SEGURIDAD
1. zod: la rama nueva valida el cuerpo con z.object({estacionId: z.string().min(1)}).strict().safeParse (rebalanceo.ts:89) y el id con z.coerce...positive (ya existente). ok.
2. SQL parametrizado: el grep devuelve solo interpolaciones de constantes internas (columnas, presentes), preexistentes y fuera del diff; los valores van con `?`. El código nuevo no añade SQL. ok.
3. Titular y rol: exigirOperario antes del id y puedeCompletar (estado y asignada_a) antes del cuerpo; cubierto por tests de cr2-completar-reponer/retirar en verde. Este change no añade test propio de NO_ES_TITULAR/ROL_NO_AUTORIZADO, pero la guarda es común y precede a la rama nueva. ok.
4. eval, Function, child_process: grep vacío. ok.
5. IA en el producto: grep vacío. ok.
6. Secretos: grep de api key, secret y password vacío; git status sin .env. ok.
7. Errores 500: el diff no toca el manejador de errores. No revisado a fondo (ver SIN VERIFICAR).
8. X-Reloj: middleware.ts:20 ignora la cabecera si NODE_ENV === "production". ok.
9. npm audit: found 0 vulnerabilities. Sin dependencias nuevas. ok.
10. Límites de entrada: el diff no cambia express.json ni longitudes. Sin hallazgo.

## HALLAZGOS
1. apps/api/src/routes/rebalanceo.ts:94 [BAJA]: si la tarea no tiene vehiculoId, se devuelve VEHICULO_NO_DISPONIBLE; es un supuesto declarado en design.md, sin escenario ni test. Se anota, no bloquea.
2. apps/api/src/routes/rebalanceo.ts:89-98 [BAJA]: la rama RECOGER va en el mismo handler, como pide design.md. No hay sobreconstrucción. Sin otros hallazgos.

El diff solo toca tareas-repo.ts y rebalanceo.ts. No hay cambios en .claude/, scripts/ ni test/sistema/. Orden de validación conforme a design.md. Codes literales del catálogo. Sin números de negocio en la lógica.

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/cr2-completar-recoger.test.ts: Tests 8 passed (8)
- npm run build: vite build terminado con "built in 562ms" y tsc --noEmit sin errores
- npm test: api 779 passed (779), web 70 passed (70), sistema "ℹ pass 182 / ℹ fail 0"
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs cr2-completar-recoger: change cr2-completar-recoger: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- grep SQL con interpolación: solo constantes preexistentes
- grep eval/Function/child_process/IA: sin salida
- grep api key/secret/password: sin salida
- grep X-Reloj: middleware.ts condicionado a NODE_ENV

## SIN VERIFICAR
- git diff main...HEAD --stat bloqueado una vez por la guardia, repetido sin problema con la forma sin "-C". El diff completo sí se revisó.
- El manejador de errores 500 (D-006) no se leyó; el diff no lo modifica.
- La atomicidad de la transacción entre recogerVehiculo y completarTarea no se probó con un test de fallo intermedio.
- Los ficheros .json de docs/aprobaciones son sellos del sistema, sin revisar.
