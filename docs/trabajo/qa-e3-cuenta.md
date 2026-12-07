VEREDICTO: APROBADO

## CRITERIOS
Los 33 escenarios de la spec tienen un it con el título idéntico (el fichero tiene 33 tests y el test de sistema "cada Scenario ... tiene un it()" está en verde). No hay PENDIENTE y no sobra ningún test. Cada test comprueba status, code y los valores del escenario.

- [US-53] CA1 a CA7: ok. 409 o 422 con code, 200 con usuarioId.
- [US-54] CA1 a CA8: ok. Comprueban code, que no se crea bono (SELECT sobre bonos) y tipo, desde y hasta en los 201.
- [US-55] CA1 a CA5: ok. Usan noTitularSobreU2, con 409 NO_ES_TITULAR y bono PLUS intacto del 2026-11-15 al 2026-12-14.
- [US-56] CA1 a CA4: ok.
- [US-57] CA1 a CA4: ok. Comprueban totalPagadoHoyCent con valores literales (300, 0, 1100, 100) y bloqueo null en CA2.
- [US-58] CA1 a CA4: ok. Comparan el instante de bloqueo.hasta y null en el instante de fin.
- [US-58] CA5 [E3-R5]: ok. El EN_CURSO excedido no bloquea.

Total: 33/33 ok. Además hay 2 tests unitarios de totalPagadoHoy (tasks 1.2), que pasan.

## SEGURIDAD
1. zod en cada endpoint nuevo: ok. `routes/usuarios.ts:32` usa paramsSchema.safeParse en el GET cuenta. El resto de rutas del grep ya usan safeParse.
2. SQL parametrizado: ok para el diff. `finalizadosDe` usa `?`. El grep devuelve 7 coincidencias previas al change, en consultas.ts, incidencias-repo.ts y tareas-repo.ts. Solo interpolan constantes de columnas, no entrada de usuario, y ninguna está en el diff.
3. Titular y rol: ok. Los 7 tests de US-53 y los de US-54 a US-56 están en verde. La épica no usa ROL_NO_AUTORIZADO en este change.
4. eval, new Function, child_process: el grep sale vacío.
5. IA en el producto: el grep sale vacío.
6. Secretos: el grep sale vacío y git status no muestra ningún .env.
7. Errores 500: `app.ts:51` devuelve el mensaje genérico "Error interno", sin stack ni message interno (D-006).
8. X-Reloj: `middleware.ts:20` lo ignora si `process.env.NODE_ENV === "production"`.
9. npm audit: 0 vulnerabilidades. El diff no añade dependencias.
10. Límites de entrada: `app.ts:21` usa express.json() sin límite explícito (el defecto es 100kb). Es un hallazgo BAJA anterior a este change. Este change no añade campos de texto.

## HALLAZGOS
1. apps/api/src/domain/tarifas.ts:36-37 [BAJA]. El comentario `/** [E3-R3] */` de `aplicarTope` quedó separado de su función por la inserción de `totalPagadoHoy`. Ahora `aplicarTope` no tiene etiqueta y hay dos bloques JSDoc seguidos.
2. apps/api/src/app.ts:21 [BAJA]. `express.json()` no declara límite de tamaño. No es un cambio de este change.
3. apps/api/src/routes/usuarios.ts:32-34 [BAJA]. El GET cuenta valida `X-Usuario` ausente con zod (`usuario: z.string()`), pero un X-Usuario vacío pasaría el esquema si el middleware lo dejara pasar. Los tests no lo ejercitan. No hay incumplimiento observado.
4. apps/api/src/routes/usuarios.ts:42-44 [BAJA]. El POST de bonos comprueba NO_ES_TITULAR con `req.usuario` sin zod. Lo pide la tarea 3.4 (sin cambios) y su comportamiento es correcto.

No hay hallazgos ALTA ni MEDIA. El diff solo toca ficheros de producto y un test unitario, sin .claude/, scripts/ ni test/sistema/. No se detecta sobreconstrucción. Los números de negocio no están escritos en la lógica nueva (usa politicaBloqueo y negocio.ts). El orden de validación coincide con design.md.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e3-cuenta.test.ts apps/api/test/unit/total-pagado-hoy.test.ts`: Tests  35 passed (35)
- `npm run build`: ✓ built in 583ms (tsc sin errores)
- `npm test`: api Tests 834 passed (834); web Tests 70 passed (70); sistema ℹ pass 182, ℹ fail 0
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e3-cuenta`: change e3-cuenta: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- grep de zod, SQL, eval, IA, secretos, X-Reloj y manejador de errores: resultados en SEGURIDAD

## SIN VERIFICAR
- `git diff` solo se pudo ejecutar como `main...HEAD`. El código del change ya está commiteado (2b45b80) y el árbol solo tiene ficheros sin seguir (la spec, los tests y los sellos de docs/aprobaciones). No he comprobado si hay cambios locales sin commitear distintos de eso.
- No comprobé el catálogo de contrato.json en profundidad. Los codes PARAMETRO_INVALIDO y NO_ES_TITULAR ya existen en errors.ts y los tests los validan como literales.
- No he revisado decisiones.md ni negocio.ts línea a línea. Me he basado en la ausencia de literales de negocio en el diff y en el test de sistema que verifica las etiquetas de negocio.ts.
- Review por -web: no aplica.
