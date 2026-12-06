VEREDICTO: RECHAZADO

Motivo: `npm test` termina en rojo (2 tests de test:sistema). Los fallos no los causa este change (afectan a ficheros de otros changes y a etiquetas de negocio.ts que este diff no toca), pero la regla de veredicto exige npm test en verde. Los 8 escenarios y el código del change están correctos.

## CRITERIOS
- [US-114] CA1 [CR2-W8] u4 completa RETIRAR de ST-02 con 3 bicis hacia ST-05: test idéntico, ok (200, HECHA, presentes 10/11, B-011 DISPONIBLE en ST-05)
- [US-114] CA2 [CR2-W8] ST-04 con 2 docks libres no admite 3 bicis: ok (409 ESTACION_LLENA, tarea ASIGNADA, presentes 13/10)
- [US-114] CA4 [CR2-W9] ST-04 con 3 docks libres admite 3 bicis (límite): ok (200, HECHA, ST-04=12)
- [US-114] CA5 [CR2-W9] ST-04 con 10 presentes no admite 3 bicis: ok (409 ESTACION_LLENA, ASIGNADA, ST-04=10)
- [US-114] CA3 [CR2-W9] completar RETIRAR sin vehículos da VEHICULOS_INSUFICIENTES: ok (409, ASIGNADA)
- [US-114] CA6 [CR2-W8] B-060 AVERIADO no se puede retirar de ST-08: ok (409 VEHICULO_NO_DISPONIBLE, B-060 AVERIADO en ST-08)
- [US-114] CA7 [CR2-W8] B-011 RESERVADO por u1 no se puede retirar de ST-02: ok (409, B-011 RESERVADO en ST-02)
- [US-114] CA8 [CR2-W8] B-001 de ST-01 no está en ST-02: ok (409 VEHICULO_NO_DISPONIBLE, B-001 DISPONIBLE en ST-01)
Resumen: 8/8 escenarios con test de título idéntico, sin PENDIENTE y sin tests sobrantes. Todos comprueban status, code y estado posterior con consulta a la base de datos. Ninguno es tautológico.

## SEGURIDAD
1. zod en endpoints: rebalanceo.ts:81 (id) y :91 (cuerpo RETIRAR, strict). El grep devuelve las líneas 66, 81, 91 y 108. ok
2. SQL parametrizado: el grep devuelve 6 coincidencias preexistentes en consultas.ts, incidencias-repo.ts y tareas-repo.ts. Todas interpolan constantes internas (columnas, COLUMNAS_TAREA) y usan ? para los valores. El diff no añade SQL. ok
3. Titular y rol: exigirOperario y puedeCompletar (titular) siguen delante de la rama RETIRAR. Este change no tiene escenarios de ROL_NO_AUTORIZADO ni de titular, porque ya los cubre cr2-completar-reponer. ok
4. eval, new Function, child_process: grep vacío. ok
5. IA en el producto: grep vacío. ok
6. Secretos: grep vacío. git status no muestra ningún .env. ok
7. Errores 500 sin detalles: el diff no toca el manejador de errores. No lo revisé (ver SIN VERIFICAR).
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV === "production". ok
9. Dependencias: `npm audit --omit=dev` da "found 0 vulnerabilities". El diff no añade dependencias. ok
10. Límites de entrada: el change no añade textos libres. No revisé el límite de express.json.
Alcance: el diff solo toca apps/api/src/routes/rebalanceo.ts y el impl. No hay cambios en .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. [ALTA a efectos de veredicto, ajena al código del change] test:sistema falla en 2 tests, y por tanto `npm test` sale en rojo. Los dos tests son "no queda ningún PENDIENTE en los tests" y "cada valor de negocio.ts lleva su etiqueta [Ex-Rn] o [CRn-Cm]". El primero lista PENDIENTE en cr2-cancelar, cr2-generar-vehiculos, cr2-generar, cr2-idempotencia, cr2-prioridad, cr2-tomar, unit/completar-reponer y unit/puede-tomar. El segundo señala negocio.ts:29-33, valores con etiqueta [CR2-Wn] que no valida. Ambos son anteriores a este change (el impl también los declara), pero bloquean el sello.
2. [BAJA] apps/api/src/routes/rebalanceo.ts:96 reutiliza validarCompletarReponer con origenId = estación de la tarea. Funciona y design.md lo permite, pero el nombre del validador ya no refleja que sirve a RETIRAR.
3. [BAJA] rebalanceo.ts:93: un destinoId inexistente da capacidad 0 y responde ESTACION_LLENA; un destino igual al origen no se rechaza. design.md lo deja fuera de alcance, así que no hay regla ni escenario. Se anota para el siguiente change.
4. [BAJA] La task 1.2 (test unitario) no se hizo, como declara el impl. La aceptación cubre los límites.

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/cr2-completar-retirar.test.ts -> Tests  8 passed (8)
- npm run build -> `vite build`: "✓ built in 557ms" (tsc --noEmit sin errores)
- npm test -> api: Tests  771 passed (771); web: Tests  70 passed (70); test:sistema: ✖ no queda ningún PENDIENTE en los tests, ✖ cada valor de negocio.ts lleva su etiqueta [Ex-Rn] o [CRn-Cm] (ROJO)
- npm audit --omit=dev -> found 0 vulnerabilities
- node scripts/estado.mjs cr2-completar-retirar -> change cr2-completar-retirar: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- grep eval/Function/child_process, IA, secretos -> vacíos
- grep -rn 'X-Reloj' apps/api/src -> middleware.ts:19 y :25; condicionado a NODE_ENV en :20
- git status --short -> 4 rutas sin seguimiento, todas del change; ningún .env

## SIN VERIFICAR
- Manejador de errores 500 (D-006): el diff no lo toca y no lo abrí.
- Límite de tamaño de express.json: no lo comprobé.
- No pude confirmar con checkout de main que los 2 fallos de test:sistema ya existían, porque git es solo lectura. Lo deduzco de los ficheros que señalan y de lo que dice el impl.
- docs/memoria/decisiones.md y el _catalogo del contrato: los usé a través de spec y design, sin releerlos íntegros.
