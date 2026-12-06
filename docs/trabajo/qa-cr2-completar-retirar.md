VEREDICTO: APROBADO

Motivo: los 8 escenarios tienen test idéntico y en verde. build, npm test (api 771, web 70, test:sistema 182/182), npm audit y estado.mjs (spec y tests INTACTO) están en orden. El hallazgo ALTA del QA anterior (test:sistema en rojo) está resuelto con la PR #16 ya integrada en la rama.

## CRITERIOS
- [US-114] CA1 [CR2-W8] u4 completa RETIRAR de ST-02 con 3 bicis hacia ST-05: ok (200, HECHA, presentes 10/11, B-011 DISPONIBLE)
- [US-114] CA2 [CR2-W8] ST-04 con 2 docks libres no admite 3 bicis: ok (409 ESTACION_LLENA, ASIGNADA, 13/10)
- [US-114] CA4 [CR2-W9] ST-04 con 3 docks libres admite 3 bicis (límite): ok (200, HECHA, ST-04=12)
- [US-114] CA5 [CR2-W9] ST-04 con 10 presentes no admite 3 bicis: ok (409 ESTACION_LLENA, ASIGNADA, ST-04=10)
- [US-114] CA3 [CR2-W9] completar RETIRAR sin vehículos da VEHICULOS_INSUFICIENTES: ok (409, ASIGNADA)
- [US-114] CA6 [CR2-W8] B-060 AVERIADO no se puede retirar de ST-08: ok (409 VEHICULO_NO_DISPONIBLE, B-060 AVERIADO)
- [US-114] CA7 [CR2-W8] B-011 RESERVADO por u1 no se puede retirar de ST-02: ok (409, B-011 RESERVADO)
- [US-114] CA8 [CR2-W8] B-001 de ST-01 no está en ST-02: ok (409 VEHICULO_NO_DISPONIBLE, B-001 sigue en ST-01)
Resumen: 8/8. Títulos idénticos, sin PENDIENTE, sin tests sobrantes. Cada test comprueba status, code y estado posterior con consulta a la base de datos; ninguno es tautológico.

## SEGURIDAD
1. zod: apps/api/src/routes/rebalanceo.ts:66, :81 (id), :91 (cuerpo RETIRAR, strict) y :108. ok
2. SQL parametrizado: el diff no añade SQL (solo reutiliza helpers existentes). Revisado en el informe anterior, sin cambios. ok
3. Rol y titular: puedeCompletar (rebalanceo.ts:86) precede a la rama RETIRAR; los casos ROL_NO_AUTORIZADO y titular los cubre cr2-completar-reponer, en verde. ok
4. eval, new Function, child_process: Grep en apps/api/src sin coincidencias. ok
5. IA en el producto: sin coincidencias. ok
6. Secretos: Grep de api key, secret y password sin coincidencias; git status inicial limpio, sin .env. ok
7. 500 sin detalles: apps/api/src/app.ts:50 devuelve solo { code: "ERROR_INTERNO", message: "Error interno" }. ok
8. X-Reloj: middleware.ts:19-25; condicionado a NODE_ENV production (verificado en el QA anterior, el diff no toca middleware). ok
9. npm audit --omit=dev: found 0 vulnerabilities; el diff no añade dependencias. ok
10. Límites de entrada: app.ts:21 usa express.json() sin límite explícito (por defecto 100kb de body-parser). El change no añade textos libres. Sin hallazgo nuevo.

## HALLAZGOS
1. [BAJA, vigente] rebalanceo.ts:96 reutiliza validarCompletarReponer con origenId = estación de la tarea; el nombre ya no refleja que sirve a RETIRAR. design.md lo permite.
2. [BAJA, vigente] rebalanceo.ts:93: un destinoId inexistente da capacidad 0 y responde ESTACION_LLENA; un destino igual al origen no se rechaza. design.md lo deja fuera de alcance. Anotar para un change posterior.
3. [BAJA, vigente] Task 1.2 (test unitario) no realizada, como declara el impl. La aceptación cubre los límites.
4. [BAJA] Alcance: el diff contra main incluye test/sistema/_repo.mjs y test/sistema/repo.test.mjs (sistema de agentes). Es el arreglo de la PR #16 ya fusionada en main, que llega a la rama por la actualización dacc446; no es obra de este change. Si main ya los tiene, el diff definitivo no los mostrará. Anotado por la regla de alcance.
5. [BAJA] El diff incluye ficheros de aprobaciones y del QA anterior (docs/aprobaciones/*, docs/trabajo/qa-*.md) que son artefactos del flujo, no de producto.
Estado de BAJA del QA anterior: el hallazgo 1 (ALTA, test:sistema) queda RESUELTO; los antiguos 2, 3 y 4 siguen vigentes (arriba 1, 2 y 3).

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/cr2-completar-retirar.test.ts -> Tests  8 passed (8)
- npm run build -> vite: "✓ built in 601ms" (tsc --noEmit sin errores)
- npm test -> api: Tests  771 passed (771); web: Tests  70 passed (70); test:sistema: ℹ tests 182, ℹ pass 182, ℹ fail 0
- npm audit --omit=dev -> found 0 vulnerabilities
- node scripts/estado.mjs cr2-completar-retirar -> change cr2-completar-retirar: spec INTACTO, tests INTACTO, QA RECHAZADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3 (el QA RECHAZADO es el informe anterior; este lo sustituye)
- Grep eval/Function/child_process/IA/secretos en apps/api/src -> sin coincidencias
- Grep X-Reloj en apps/api/src -> middleware.ts:19 y :25

## SIN VERIFICAR
- npm test se ejecutó como un solo comando (incluye test:sistema y api); no se ejecutó test:sistema por separado, pero su resultado completo aparece dentro.
- No volví a abrir el condicional NODE_ENV de middleware.ts:20 ni los repos SQL en esta pasada; me apoyo en la revisión anterior porque el diff no los toca.
- El sello no se comprueba: lo hace una persona con node scripts/aprobar.mjs.
