# Cambios de requisitos

Dos cambios entraron por /cambio: CR1 (zonas y devolución libre) y CR2 (rebalanceo y tareas del operario). Las cifras de
cada sección salen de scripts/medir.mjs (medicion.csv y la ficha de cierre), de docs/evidencias/embudo.csv, de
docs/trabajo/impacto-CRn.json, de docs/memoria/decisiones.md y de git log. Donde el repo no tiene el dato, pone
[PENDIENTE]. Horas en Europe/Madrid; los sellos de docs/aprobaciones guardan UTC (una hora menos).

## Resumen

| | CR1 | CR2 |
|---|---|---|
| Título | Zonas y devolución libre | Rebalanceo y tareas del operario |
| Publicado (docs/epicas) | día 2, 17:45 | día 2, 18:15 |
| Entra por /cambio (medicion.csv) | 2026-12-02 19:05 | 2026-12-03 10:17 |
| Cierre de /cambio | 2026-12-03 12:42 | 2026-12-03 10:45 |
| Minutos medidos | 1056,8 (incluye la noche entre los dos días) | 28,7 |
| Modo | COMPLETO (define reglas propias) | COMPLETO (define reglas propias) |
| Reglas en el informe de impacto | 17 (8 propias, CR1-C1 a C8, y 9 de E1, E2 y E3) | 12 (11 propias, CR2-W1 a W11, y E1-R6) |
| Changes afectados | e1-contrato, e1-web | ninguno |
| Historias | 29 (18 NUEVA, 11 MODIFICADA), 113 escenarios | 19 (todas NUEVA), 116 escenarios |
| Decisiones | D-051 a D-067 (17) | D-069 y D-090 a D-096 (8) |
| Changes del plan | 2 (46 de coste estimado) | 10 (37 de coste estimado) |
| Coste (medir.mjs) | 11,78 $ | 2,59 $ |
| Construido | cr1-devolucion-libre, fusionado (PR 151) | ninguno todavía |
| Recortado | cr1-recargo-libre | nada |

## Cómo entró cada CR por /cambio

El comando /cambio CRn encadena: epicas.mjs (lee la épica del CR y su contrato), impacto-cr.mjs (qué reglas, changes,
tests y specs toca), pausa.mjs (pausa los changes afectados), /requisitos en modo cr (analistas, comparar, reconciliador,
consolidar, PUERTA 1), historiador en modo cr (PUERTA 2) y /construir de los changes cr. Los sellos los pone una persona
distinta de la que lanzó el flujo.

### CR1

1. Entrada: medir.mjs abre la medición a las 19:05 del día 2, 80 minutos después de publicarse el CR.
2. Impacto (docs/trabajo/impacto-CR1.json): 17 reglas. Las 8 propias son CR1-C1 a CR1-C8; las 9 heredadas son E1-R2,
   E1-R3, E1-R5, E2-R2, E2-R8, E2-R9, E2-R10, E3-R3 y E3-R4. Changes afectados: e1-contrato y e1-web. Tests afectados:
   e1-busqueda, e1-contrato, e1-estaciones, e2-devolver, e2-reservar y e1-web. Specs afectadas: estaciones y prestamos.
   Los changes afectados se pausaron y la pausa se levantó al cerrar (commit b1b70db, "fin de pausas de e1").
3. Requisitos: análisis A y B (docs/trabajo/analisis-CR1.A.md y analisis-CR1.B.md), embudo, reconciliación y decisiones
   D-051 a D-067 en el commit 166cee5 (día 2, 19:52), con decide: Izan.
4. PUERTA 1: Enric selló primero (commit ac43140). Ese sello no coincidía con el fichero y Sergasgr lo selló de nuevo el
   día 3 a las 10:36 (commit d2b9e91, seal de docs/trabajo/requisitos-CR1.md a las 09:36:00Z).
5. PUERTA 2: historias y plan sellados por Sergasgr el día 3 a las 12:40 (docs/trabajo/historias-CR1.md y plan-CR1.md,
   11:40:23Z; commit b747a10).
6. Cierre: issues, medición y fin de pausas en el commit b1b70db (12:43).

### CR2

1. Entrada: medir.mjs abre la medición a las 10:17 del día 3 y la cierra a las 10:45 (28,7 minutos).
2. Impacto (docs/trabajo/impacto-CR2.json): 12 reglas, 11 propias (CR2-W1 a CR2-W11) y E1-R6. Sin changes, tests ni
   specs afectados: es un CR de reglas nuevas. Por eso no se pausó nada (Changes pausados: ninguno).
3. Requisitos: decisiones D-069 y D-090 a D-096 en el commit 9971337 (10:32). D-069 es del bloque de Izan; D-090 a D-096
   usan el bloque de Enric por su ausencia, como anota cada línea de decisiones.md.
4. PUERTA 1: Sergasgr, el día 3 a las 10:36 (requisitos-CR2.md, 09:36:09Z; commit d79b313).
5. PUERTA 2: Sergasgr, a las 10:44 (historias-CR2.md y plan-CR2.md, 09:44:22Z; commits 5a9c895 y fc9f712).
6. Cierre: medición y borrador de esta ficha en el commit 98b371e (10:47).

## Cifras del embudo

Fuente: docs/evidencias/embudo.csv (lo escribe comparar.mjs). Una fila por ejecución; el modo completo hace tres
pasadas por CR (comparar, tras reconciliar, tras decidir).

| CR | pasada | reglas | exactas | exactas % | ya decididas | al reconciliador | codes inventados |
|---|---|---|---|---|---|---|---|
| CR1 | 1 | 17 | 15 | 88 % | 0 | 2 | 0 |
| CR1 | 2 | 17 | 15 | 88 % | 1 | 1 | 0 |
| CR1 | 3 | 17 | 15 | 88 % | 2 | 0 | 0 |
| CR2 | 1 | 12 | 10 | 83 % | 0 | 2 | 0 |
| CR2 | 2 | 12 | 11 | 92 % | 1 | 0 | 0 |
| CR2 | 3 | 12 | 11 | 92 % | 1 | 0 | 0 |

Lectura: de 17 reglas de CR1, 15 salieron idénticas entre los dos analistas; las 2 restantes (CR1-C3 y CR1-C4) pasaron
por el reconciliador y una persona las decidió. En CR2, 10 de 12 en la primera pasada, y la regla CR2-W9 (cuántos
vehículos hacen falta para completar una tarea) fue un CONFLICTO resuelto por D-095 (docs/trabajo/reconciliacion-CR2.md).
En los dos CR hubo 0 codes de error inventados.

## Decisiones

CR1, D-051 a D-067 (decide: Izan, 2026-12-02), por regla:

| decisión | regla | tema |
|---|---|---|
| D-051 | CR1 contra D-009 y D-007 | CR1 manda; el catálogo lista también FUERA_DE_ESTACION; filtro `estado`; campo `zonaId` |
| D-052 | API de zonas | POST /api/zonas solo GESTOR; GET para cualquier rol; errores |
| D-053 | CR1-C5 | recargo de 100 céntimos aparte del bono y del tope; E4-R7 gana a esta decisión |
| D-054 | CR1-C6 y C7 | ventana móvil de 168 h; el OPERARIO solo recoge FUERA_DE_ESTACION |
| D-055 | CR1-C1 | id de zona `Z-nn` generado por el servidor; rol antes que validación |
| D-056 | CR1-C2 | NO_ES_TITULAR gana a zona inexistente |
| D-057 | CR1-C6 | exactamente 168 h no cuenta |
| D-058 | CR1-C7 | orden de errores al recoger; sin horario |
| D-059 | CR1-C8 | `estado` en minúsculas da 422; FUERA_DE_ESTACION con soloDisponibles da lista vacía |
| D-060 | CR1-C4 | la devolución libre deja `zonaId` y `estacionDestinoId` null; el CSV de E5 muestra el `zonaId` |
| D-061 | CR1-C4 | GRAVE sobre un vehículo fuera de estación; vuelve a FUERA_DE_ESTACION al resolver |
| D-062 | CR1-C3 | devolución rechazada por zona prohibida no deja rastro |
| D-063 | pantalla de zonas | fuera de alcance, solo API |
| D-064 | CR1-C4 | batería baja tras devolución libre: lo resuelve el OPERARIO |
| D-065 | E3-R3 | el tope diario se aplica igual en viajes libres; el recargo queda fuera |
| D-066 | CR1-C4 | la ruta del cambio de estado de una incidencia la fija el arquitecto |
| D-067 | CR1-C8 | un AVERIADO sin estación solo sale con `estado=AVERIADO` |

CR2, D-069 y D-090 a D-096 (decide: Izan, 2026-12-03):

| decisión | regla | tema |
|---|---|---|
| D-069 | CR2-W1 | límites 07:00:00 y 22:00:00 dentro; fuera de horario devuelve 409 FUERA_DE_SERVICIO |
| D-090 | CR2-W2 y W3 | cantidad 0 o negativa no crea tarea; REPONER y RETIRAR pueden coexistir |
| D-091 | CR2-W4 | estación de RECARGAR y de RECOGER; un AVERIADO sin estación no genera RECOGER |
| D-092 | CR2-W5 | idempotencia: una tarea HECHA o CANCELADA permite otra del mismo tipo |
| D-093 | CR2-W6 y W7 | antigüedad y desempate por id; el cupo de 3 cuenta solo ASIGNADA |
| D-094 | CR2-W8 | quién completa y orden de errores |
| D-095 | CR2-W9 | basta con 1 vehículo; VEHICULOS_INSUFICIENTES solo con 0 |
| D-096 | CR2-W10 y W11 | cancelación de RECOGER y RECARGAR; KPI del panel; W11 modifica la historia del panel de E4 |

## Historias y plan sellados

CR1 (docs/trabajo/historias-CR1.md y plan-CR1.md, sellados el día 3 a las 12:40):

| change | ola | historias | coste | carril | estado |
|---|---|---|---|---|---|
| cr1-devolucion-libre | 0 | 24 (US-119 a US-134 NUEVA, y US-2, US-3, US-5, US-6, US-8, US-23, US-34, US-35 MODIFICADA) | 39 | Enric | fusionado |
| cr1-recargo-libre | 1 | 5 (US-135 y US-136 NUEVA, y US-44, US-45, US-46 MODIFICADA) | 7 | Izan | fusionado y archivado |

CR2 (docs/trabajo/historias-CR2.md y plan-CR2.md, sellados el día 3 a las 10:44): 19 historias NUEVA (US-100 a US-118) en
10 changes, uno por ola: cr2-generar, cr2-generar-vehiculos, cr2-cancelar, cr2-prioridad, cr2-tomar,
cr2-completar-reponer, cr2-completar-recargar y cr2-panel (misma ola), cr2-completar-recoger, cr2-completar-retirar y
cr2-idempotencia. Coste estimado 37. El plan avisa de que US-100 a US-103 dependen del change nucleo "que no existe";
nucleo está archivado en openspec/changes/archive (2026-12-02-nucleo).

## El analizador que se rompió con los ids de CR2

El analizador de épicas esperaba el formato de CR1 (ids Cn y una columna "Afecta a"). CR2 usa ids W1 a W11 y su tabla de
reglas no tiene la columna "Afecta a". Antes del arreglo, la entrada de CR2 en docs/epicas/contrato.json tenía
`"reglas": []`. El arreglo es el commit f1e7b75, "analizador tolerante a cualquier id y a Afecta a
opcional" (día 3, 10:09), publicado en la PR 21 (merge fa6044f, 10:16): toca scripts/analisis.mjs, esqueletos.mjs,
impacto-cr.mjs y lib.mjs, rellena las 11 reglas de CR2 en contrato.json y añade 28 líneas de test en
test/sistema/lib.test.mjs. /cambio CR2 se lanzó a las 10:17, justo después. Es el segundo ajuste del mismo tipo: el
primero fue el formato real de CR1 (commit 53db151, PR 8, día 2 a las 18:35).

## Qué se construyó y qué queda sin construir

- Construido y fusionado: cr1-devolucion-libre (24 historias, coste estimado 39). Estado final según git y los informes:
  - Spec: c9b6285 (spec) y 8c8ce1f y f8cca77 (spec sellada por Izan). 7 requisitos MODIFIED y 17 ADDED (cifra del
    equipo, no recontada aquí).
  - Código: 50281a6 feat(estaciones,prestamos): US-119 a US-134 devolución libre, zonas y recoger [CR1-C1..C8], y b35ea0e
    (fix de fixtures unitarios para que compile el build). Tests, QA, sellos e informes en 7e97a88 (15:21).
  - Medición (medicion.csv): 25,4 minutos, del 2026-12-03 14:56 al 15:21. Coste 4,21 $ (ficha de medir.mjs).
  - QA (docs/trabajo/qa-cr1-devolucion-libre.md): VEREDICTO APROBADO. 161 escenarios (71 en specs/estaciones y 90 en
    specs/prestamos) y 161 tests con título idéntico; vitest del change 161 de 161; npm test: 614 tests de api, 70 de
    web y 180 del sistema, sin fallos. Un hallazgo ALTA previo (el build fallaba por zonaId en dos fixtures unitarios)
    quedó resuelto; el informe lista 4 hallazgos BAJA.
  - Integración: PR 151, fusionada el 2026-12-03 a las 14:40 UTC (15:40 Madrid), merge 3224bc2. El change se archivó en
    la PR 152 (f07f9b0).
- Construido, fusionado y archivado: cr1-recargo-libre (5 historias, coste estimado 7, depende de
  cr1-devolucion-libre). Cubre CR1-C5 y el delta de E3-R3 y E3-R4 (el recargo de 100 céntimos que no se descuenta con
  bono ni cuenta para el tope; D-053 y D-065). Se pospuso a las 14:00 y se construyó después: spec 15:47 (1d5374a), PUERTA 3
  de Sergas (40244a4), código, tests y QA APROBADO (90c9c87, 15:55), PR 154 fusionada a las 16:01 y archivado a las 16:04
  (58ed0ab). medicion.csv: 19,8 minutos, de las 15:44 a las 16:04.
- Sin construir de CR2: los 10 changes cr2-* siguen solo en el plan sellado.

## Hallazgos de la medición automática

- Tests: el generador de medir.mjs lista 16 ficheros de test con 2366 inserciones y 0 borrados. Todos son ficheros que
  los changes de E1, E2 y E5 añadieron durante la ventana del CR1 (e1-estaciones, e1-busqueda, e1-derivados,
  e1-contrato, e1-web, e2-reservar, e2-devolver, e2-mantenimiento, e5-exportar-viajes y sus unitarios). No hay
  ningún borrado, y es el generador el que los llama "modificados".
- Agentes y skills: la medición de CR1 marca INCUMPLIDO. El commit c2124be (día 2, 20:26) cambió la skill
  diseno-bicicampus mientras CR1 estaba abierto, y la regla del sistema dice que durante un CR no se modifica ningún
  agente ni skill. La medición de CR2 no encontró cambios.
- Coste: medir.mjs lo calcula como la diferencia del total de budget.js entre la entrada y el cierre. budget.js solo
  suma las sesiones de la máquina que ejecuta el comando, así que la cifra es de una sola máquina y cuenta todo lo que
  se hizo en ella mientras el CR estaba abierto. En CR1 (abierto unas 17 horas) no es el coste aislado del CR; en CR2
  (28,7 minutos) se parece más.

## CR1-DEVOLUCION-LIBRE

- Llegada: 2026-12-03 14:56 (Europe/Madrid)
- Cierre: 2026-12-03 15:21 (Europe/Madrid)
- Minutos: 25.4
- Modo: SIN DATO
- Reglas tocadas: ninguno
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
.../test/aceptacion/cr1-devolucion-libre.test.ts   | 1250 ++++++++++++++++++++
 apps/api/test/unit/derivados.test.ts               |    1 +
 apps/api/test/unit/vehiculos.test.ts               |    1 +
 3 files changed, 1252 insertions(+)
```
- Agentes o skills modificados: ninguno
- Coste: 4.21 $

## CR1-RECARGO-LIBRE

- Llegada: 2026-12-03 15:44 (Europe/Madrid)
- Cierre: 2026-12-03 16:04 (Europe/Madrid)
- Minutos: 19.8
- Modo: SIN DATO
- Reglas tocadas: ninguno
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
apps/api/test/aceptacion/cr1-recargo-libre.test.ts | 317 +++++++++++++++++++++
 apps/api/test/aceptacion/e3-tarifas.test.ts        | 143 ----------
 apps/api/test/unit/recargo-libre.test.ts           |  25 ++
 3 files changed, 342 insertions(+), 143 deletions(-)
```
- Agentes o skills modificados: ninguno
- Coste: 1.77 $

## CR2-GENERAR

- Llegada: 2026-12-04 15:41 (Europe/Madrid)
- Cierre: 2026-12-04 16:15 (Europe/Madrid)
- Minutos: 33.7
- Modo: SIN DATO
- Reglas tocadas: ninguno
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
apps/api/test/aceptacion/cr2-generar.test.ts | 239 +++++++++++++++++++++++++++
 1 file changed, 239 insertions(+)
```
- Agentes o skills modificados: ninguno
- Coste: 2.63 $

## CR2-GENERAR-VEHICULOS

- Llegada: 2026-12-04 16:18 (Europe/Madrid)
- Cierre: 2026-12-05 00:20 (Europe/Madrid)
- Minutos: 481.7
- Modo: SIN DATO
- Reglas tocadas: ninguno
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
.../test/aceptacion/cr2-generar-vehiculos.test.ts  | 106 +++++++++++++++++++++
 1 file changed, 106 insertions(+)
```
- Agentes o skills modificados: ninguno
- Coste: 1.05 $

## CR2-CANCELAR

- Llegada: 2026-12-05 00:28 (Europe/Madrid)
- Cierre: 2026-12-05 00:52 (Europe/Madrid)
- Minutos: 23.7
- Modo: SIN DATO
- Reglas tocadas: ninguno
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
apps/api/test/aceptacion/cr2-cancelar.test.ts | 177 ++++++++++++++++++++++++++
 apps/api/test/unit/cancelar-tareas.test.ts    |  26 ++++
 2 files changed, 203 insertions(+)
```
- Agentes o skills modificados: ninguno
- Coste: 0.65 $

## CR2-PRIORIDAD

- Llegada: 2026-12-05 00:54 (Europe/Madrid)
- Cierre: 2026-12-05 01:46 (Europe/Madrid)
- Minutos: 52.6
- Modo: SIN DATO
- Reglas tocadas: ninguno
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
apps/api/test/aceptacion/cr2-prioridad.test.ts | 163 +++++++++++++++++++++++++
 apps/api/test/unit/ordenar-cola.test.ts        |  20 +++
 2 files changed, 183 insertions(+)
```
- Agentes o skills modificados: ninguno
- Coste: 1.69 $

## CR2-TOMAR

- Llegada: 2026-12-05 01:52 (Europe/Madrid)
- Cierre: 2026-12-05 02:02 (Europe/Madrid)
- Minutos: 10.4
- Modo: SIN DATO
- Reglas tocadas: ninguno
- Changes pausados: ninguno
- Changes creados: ninguno
- Tests modificados: 
```
apps/api/test/aceptacion/cr2-tomar.test.ts | 136 +++++++++++++++++++++++++++++
 apps/api/test/unit/puede-tomar.test.ts     |  17 ++++
 2 files changed, 153 insertions(+)
```
- Agentes o skills modificados: ninguno
- Coste: 1.19 $

