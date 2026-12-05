# Lecciones

Qué cambiaríamos. Dos fuentes: las lecciones candidatas que propone node scripts/lecciones.mjs a partir de los informes
del programador y del revisor, y las lecciones del día 3 (2026-12-03) que salieron de incidentes reales de la sesión,
cada una con su evidencia en el repo. Donde el repo no tiene el dato, pone [PENDIENTE].

## Lecciones que propone scripts/lecciones.mjs

Fuente: docs/memoria/lecciones-candidatas.md, que genera node scripts/lecciones.mjs (se ejecutó el 2026-12-03; el fichero
no está en el commit de esta rama y se regenera con el mismo comando). 12 propuestas, todas en estado PROPUESTA;
ninguna decidida. El script
solo propone: una persona acepta o descarta cada fila, y el dueño de la skill la edita en un commit normal. Nunca se
edita una skill con un CR abierto.

| id | señal | veces | skill propuesta |
|---|---|---|---|
| L-001 | SUPUESTO-ARNÉS en un test de aceptación | 3 | tests-aceptacion, contrato-bicicampus |
| L-002 | SUPUESTO-ARNÉS implementado por el programador | 17 | tests-aceptacion, contrato-bicicampus |
| L-003 | desviación de diseño | 2 | diseno-bicicampus |
| L-004 | desviación de sobreconstrucción | 1 | lo-justo |
| L-005 | desviación declarada por el programador | 7 | sin asignar |
| L-006 | hallazgo BAJA de diseño | 6 | diseno-bicicampus |
| L-007 | hallazgo BAJA de otros | 34 | sin asignar |
| L-008 | hallazgo BAJA de seguridad | 15 | revision-seguridad |
| L-009 | hallazgo BAJA de sobreconstrucción | 4 | lo-justo |
| L-010 | hallazgo MEDIA de otros | 1 | sin asignar |
| L-011 | hallazgo MEDIA de seguridad | 2 | revision-seguridad |
| L-012 | regla en CONFLICTO entre analistas | 1 | sin asignar |

La evidencia de cada fila (los ficheros de docs/trabajo concretos) está en docs/memoria/lecciones-candidatas.md.

Aviso sobre L-002 (17 veces): la cifra está inflada por un fallo del script. scripts/lecciones.mjs descarta los valores
"ninguna" con la expresión /^ninguna?$/, que no reconoce "ninguno", y 15 de los 17 informes impl-*.md escriben
"Supuestos de arnés implementados: ninguno". Solo impl-nucleo.md e impl-e2-reservar.md declaran supuestos de verdad.
Mientras no se corrija el script, L-002 debe leerse como 2 y no como 17. No hemos tocado scripts/lecciones.mjs en esta
rama.

## Lecciones del día 3

### 1. Marcar las tasks después del QA invalidaba el sello

- Qué pasó: /construir marcaba las tasks de tasks.md (paso 5) después de que el revisor escribiera su informe. El informe
  del revisor queda sellado con el hash del diff, y tasks.md forma parte del diff, así que marcar las tasks rompía el
  sello del QA recién aprobado.
- Arreglo: commit 2db4c16, "fix(construir): marcar las tasks antes del revisor para no invalidar el QA" (PR 45, día 3
  a las 10:44). En .claude/commands/construir.md el paso de tareas pasa a ser el 4, antes del paso 5 de QA.
- Regla: nada que cambie el diff se hace después del QA. Si algo cambia el diff, el QA se repite.

### 2. consolidar --ligero borró las filas A de una épica en modo completo

- Qué pasó: E2 se había analizado en modo completo (embudo.csv: 12 reglas, 10 exactas, dos pasadas). Al consolidar
  después con --ligero, el resultado dejó fuera las filas A de la épica (A-13 a A-16, las de pantalla).
- Arreglo: commit 0d550f4, "docs(E2): filas de pantalla, A-13 a A-16 restauradas y decisiones D-020 a D-029". Toca
  docs/trabajo/analisis-E2.B.md, requisitos-E2.md y embudo-E2.json y añade dos filas a embudo.csv. En embudo.csv
  quedan las dos pasadas completo (día 2) y las dos ligero de E2 (11:28 y 11:33 UTC del día 3).
- Regla: --ligero solo en épicas que no pasaron por el modo completo. Si hay filas A, no se consolida en ligero.
  [PENDIENTE] si scripts/consolidar.mjs ya lo impide: su último commit es d17e9d3 (día 2) y no recoge este caso.

### 3. Un JSON de sello se subió con marcadores de conflicto

- Qué pasó: el merge ad074a2 ("Merge branch 'main' into docs-E4", 13:07) dejó `<<<<<<< HEAD`, `=======` y `>>>>>>> main`
  dentro de docs/aprobaciones/docs__memoria__decisiones.md.json. Un sello con marcadores no es JSON y rompe el estado.
- Arreglo: commits 893f5c1 y 154f537, los dos "docs(E4): decisiones reselladas tras la fusión (Izan)" (13:09 y
  13:13): se quitaron los marcadores y se selló de nuevo decisiones.md.
- Regla: ante un conflicto en un JSON de docs/aprobaciones se toma la versión de main y se vuelve a sellar el fichero;
  nunca se mezclan a mano dos sellos.

### 4. Los tests sellados rompieron el build y el autor-tests los corrigió

- Qué pasó: el programador no puede editar tests sellados. En tres changes los informes dicen que `npm run build` falla
  por un error de tipos dentro del test sellado (tsconfig con noUncheckedIndexedAccess):
  - e5-exportar-viajes, 8 errores TS2532 (docs/trabajo/impl-e5-exportar-viajes.md);
  - e4-reportar, TS2345 en la línea 356 (docs/trabajo/impl-e4-reportar.md);
  - e3-tarifas, TS18048 en la línea 8 (docs/trabajo/impl-e3-tarifas.md).
  En e5 y e3 el revisor lo recogió (qa-e5-exportar-viajes.md habla de un hallazgo ALTA anterior y qa-e3-tarifas.md de un
  rechazo anterior) y aprobó en la segunda revisión, con el test corregido. El sello de e3 es de tipo `auto` a las
  13:42 UTC, el que pone el hook del autor-tests. En e4-reportar el informe de implementación lo señala y el QA final no
  lo menciona. Se hablaba de dos casos; los informes de implementación muestran tres.
- Regla: el autor-tests compila los tests (npm run build) antes de entregarlos, no solo los ejecuta con vitest.
  Un test sellado que no compila bloquea al programador, que no puede tocarlo.

### 5. Un test de E4 pasaba solo por el stub de E3 y el sistema lo cazó al integrar

- Qué pasó: e4-efectos prueba que un viaje con GRAVE del titular se devuelve con importeCent=0 y recargoCent=0 (US-71).
  Mientras e3-tarifas no estaba integrado, el cálculo era el stub `calcularImporte` de extensiones.ts, que devolvía 0 y 0
  siempre. Con ese stub, los tests de cobro cero pasaban aunque la regla E4-R7 no estuviera aplicada.
- Cómo se cazó: al integrar. El commit d8e343f ("US-71 anulaCobro en devolver y merge de e3-tarifas") conecta
  `anulaCobro` en apps/api/src/routes/prestamos.ts y elimina el stub (docs/trabajo/impl-e4-efectos.md, desviación del
  merge; docs/trabajo/impl-e3-tarifas.md: "se eliminó el stub calcularImporte"). El revisor señaló además que el diff de
  e4-efectos arrastra todo e3-tarifas (qa-e4-efectos.md, hallazgo 2).
- Regla: un escenario cuyo valor esperado coincide con el que da un stub no prueba nada. Los changes que dependen de otro
  se integran con el real antes del QA, y los tests con valor esperado 0 o vacío llevan además un caso con valor distinto.

### 6. La numeración de decisiones chocó entre bloques

- Qué pasó: cada persona tiene un bloque de ids (docs/equipo.md y la sección Numeración de decisiones.md: P1 D-020 a
  D-029, P2 D-030 a D-049, P3 D-050 a D-069, P4 D-070 a D-089, P5 D-090 a D-109), y el orquestador debe registrar cada
  decisión en el bloque de quien la tomó (git user.name). Dos personas ejecutando el flujo a la vez sin sus compañeros
  de bloque llevó a usar ids ajenos. Se usaron ids fuera del bloque propio: D-020 a D-029 los escribió Sergasgr con "bloque
  libre de P1"; D-079 y D-080 los escribió Sergasgr dentro del bloque de P4; D-090 a D-096 y D-097 a D-108 los escribió
  Izan "por ausencia de Enric".
- Estado actual: `grep -o '^- D-[0-9]*' docs/memoria/decisiones.md | sort | uniq -d` no devuelve ningún id repetido. Qué colisión concreta ocurrió y cómo se resolvió: [PENDIENTE] (git log no la conserva, solo el estado final).
- Regla: el orquestador toma el siguiente id libre del bloque de quien decide; si el bloque se agota o la persona no
  está, lo anota en la propia línea ("bloque de X, usado por ausencia de X"), como ya hace decisiones.md.

### 7. npm run dev solo arrancaba la API

- Qué pasó: el script `dev` de package.json era `npm run dev --workspaces --if-present`, que ejecuta los workspaces uno
  tras otro, y el primero (la API) no termina nunca, así que la web no llegaba a arrancar.
- Arreglo: commit a7f989c (PR 148, día 3 a las 14:55): `npm run dev -w apps/api & npm run dev -w apps/web & wait`.
- Regla: lo que debe correr a la vez se lanza en paralelo. Comprobar el comando de arranque en frío antes de dar por
  buena una demo.

### 8. El embudo justificó el modo ligero

- Qué pasó: en los dos CR analizados en modo completo, los dos analistas coincidieron en 15 de 17 reglas (88 %, CR1) y
  en 10 de 12 (83 %, CR2, y también E2). Los codes inventados fueron 0 en todas las ejecuciones (embudo.csv, columna
  codes_inventados). El análisis A aporta poco por encima del B cuando casi todo coincide; con esos datos se decidió
  usar /requisitos --ligero (solo analista B) para E1, E2, E3, E4 y E5: 46 reglas (7, 12, 9, 12 y 6), también con 0
  codes inventados.
- Dato que falta: el tiempo y el coste del modo completo frente al ligero. medicion.csv tiene una sola fila de
  requisitos por épica ligera y no tiene filas de requisitos en completo para comparar: [PENDIENTE].
- Regla: modo ligero por defecto; modo completo cuando la épica define reglas nuevas (como los CR) o cuando se quiere
  una segunda lectura de una regla delicada.

### 9. Reagrupar historias en menos changes recortó puertas

- Qué pasó: cada change pasa por PUERTA 3 (spec) y PUERTA 4 (QA y merge), y los changes -web también por la PUERTA VISUAL.
  Agrupar historias en pocos changes reduce el número de sellos humanos. E4 tiene 20 historias en 5 changes
  (e4-reportar, e4-cola, e4-panel, e4-web y e4-efectos), es decir 10 sellos de PUERTA 3 y 4 (más uno visual) en lugar de
  los 40 que saldrían con un change por historia (cuenta aritmética, no medida). CR1 reúne 24 historias en
  cr1-devolucion-libre.
- Contra-ejemplo: el plan de CR2 deja 19 historias en 10 changes (docs/trabajo/plan-CR2.md), uno por ola, lo que
  son 20 sellos de PUERTA 3 y 4. [PENDIENTE] si se reagrupa antes de construirlo.
- Regla: el historiador agrupa historias por capacidad y por dependencia, no una por change. [PENDIENTE] si plan.mjs
  debe avisar de changes con una sola historia: hoy plan-CR2.md tiene varios y no avisa.

### 10. npm run dev fallaba con la base vacía y con una base antigua

- Qué pasó (copiado de la sesión de Sergas, 3 dic): en una carpeta limpia, `npm run dev` arrancaba con la base de datos vacía; con una base
  antigua, la API respondía 500.
- Arreglo: commit e0a9c33 ("fix: npm run dev siembra la base antes de arrancar", PR 153, 15:47): package.json añade
  `"predev": "npm run seed"`, así que `npm run dev` siembra siempre antes de arrancar. Sigue a la lección 7 (a7f989c,
  que arregló que solo arrancara la API).
- Salida observada (copiado de la sesión de Sergas, 3 dic): con la base antigua, `curl http://localhost:3001/api/estaciones`
  devolvió `{"code":"ERROR_INTERNO","message":"Error interno"}` a las 15:44; sin base de datos, la web mostraba "No hay
  estaciones abiertas ahora mismo".
- Regla: probar el arranque en una carpeta limpia y con una base vieja antes de dar por buena una demo.

### 11. El programador paró en SPEC-DESVIADA en lugar de tocar un test sellado

- Qué pasó (copiado de la sesión de Sergas, 3 dic): en CR1 el programador llegó a 160 de 161 tests en verde y se detuvo en SPEC-DESVIADA en
  vez de editar el test sellado que fallaba; el autor-tests corrigió el test.
- Parte del orquestador (copiado de la sesión de Sergas, 3 dic): "ESTADO: SPEC-DESVIADA. 160 de 161 tests en verde. Falla
  [US-132] CA2 [CR1-C7]: espera un préstamo EN_CURSO y recibe FINALIZADO". El autor-tests corrigió el test y se selló de
  nuevo a las 15:17.
- Lo que se ve en el repo y lo confirma: el sello del test es de tipo `auto` (el hook del autor-tests) a las 14:17 UTC
  (15:17), tras el commit 50281a6 de las 15:15 que añade el test, y el QA final da 161 de 161
  (qa-cr1-devolucion-libre.md). El parte en sí no está guardado en el repo; SPEC-DESVIADA solo aparece definido en
  docs/borradores/construccion.md.
- Regla: es el comportamiento que queremos. El programador no toca tests ni spec; si un test sellado y la spec no
  casan, para y lo decide una persona, y quien corrige el test es el autor-tests, que lo vuelve a sellar.

### 12. e3-tarifas y e4-efectos se integraron en una sola PR

- Qué pasó: por separado rompían un test de E4. La PR 146 se titula "e4-efectos (incluye e3-tarifas)" y su descripción
  dice: "El sistema detectó el fallo de integración E3 y E4 en e4-panel [US-61] CA8 y se resolvió en este change". Se
  fusionó el 2026-12-03 a las 13:51 UTC (14:51 Madrid), con el commit d8e343f ("US-71 anulaCobro en devolver y merge de
  e3-tarifas"). La PR 147 añadió después los sellos y el informe de QA de e4-efectos.
- Regla: dos changes que se tocan en el mismo cálculo (aquí, el cobro de devolver) se integran y se prueban juntos antes
  de fusionar; si cada uno pasa su QA por separado, no basta. Es la lección 5 aplicada a las PR.

## Qué más cambiaríamos

- Sellos: hay 62 sellos en docs/aprobaciones; cuántos están intactos y cuántos rotos es [PENDIENTE] (ver la carencia
  sobre el hash y los saltos de línea en la sección siguiente). Los ficheros de docs/trabajo editados después de sellar
  hay que volver a sellarlos o aceptarlos.
- Skill durante un CR: la medición de CR1 marca INCUMPLIDO (c2124be cambió diseno-bicicampus con el CR abierto). La
  regla existe pero nada la impide; hoy solo la detecta medir.mjs a posteriori.

## Carencias conocidas al cerrar

- CR2 está analizado y planificado (11 changes) pero sin construir.
- e3-cuenta (E3-R8 y E3-R9) está sin construir.
- El CSV de E5 sale con columnas vacías (solo se rellenan codigo, vehiculo y fin).
- E4-R11 devuelve a DISPONIBLE, sin estación, un vehículo resuelto que estaba en zona.
- La regla "sella alguien distinto de quien lanzó" no la comprueba ningún script.
- La guardia y al-terminar viven en settings.local.json, que no está versionado (hay que copiar settings.local.example.json).
- En Windows fallan 3 tests de al-terminar porque spawnSync('npx') no usa shell.
- Los sellos se calculaban sobre los bytes crudos y en Windows, con core.autocrlf, salían ROTOS aunque el contenido no hubiera cambiado. Arreglado después del hackathon: lib.mjs normaliza CRLF a LF antes de cada hash (sellos, diff y QA); los binarios se hashean tal cual.
