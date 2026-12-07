# Diseño del change cr2-panel

## Endpoints
- GET /api/panel (ya existe, `routes/panel.ts`). Sin entrada nueva. Añade a la respuesta 200 dos campos enteros: `tareasAbiertas` y `tiempoMedioResolucionMin` (nombres fijados aquí, D-096). El resto del cuerpo no cambia.
- `tareasAbiertas`: `COUNT(*)` de `tareas` con estado `PENDIENTE` o `ASIGNADA`.
- `tiempoMedioResolucionMin`: tareas `HECHA` con `hecha_en` posterior a reloj menos la ventana. Media de `hecha_en - creada_en` en ms, a minutos, redondeada hacia arriba (`Math.ceil` sobre la media); sin filas, 0. Comparación por instante (`new Date`), no texto.
- Funciones nuevas: puras en `domain/panel.ts` (`tiempoMedioResolucionMin(tareas, now)`) y consultas en `db/panel-repo.ts`. Sin cambio de esquema ni codes nuevos.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013, D-097).
2. 409 `ROL_NO_AUTORIZADO` si el rol no es GESTOR (`exigirGestor`, sin cambios).
3. Los KPI no tienen errores propios: 200 siempre, con 0 si no hay datos.

## Parámetros
- Nuevo `ventanaTiempoMedioTareasDias` (7) en `negocio.ts`, etiqueta `[CR2-W11]`; la ventana en ms se deriva de él (168 h, D-054). No se reutiliza `ventanaDevolucionesLibresDias` (es de [CR1-C6]).

## Decisiones
- D-096 (KPI de `creadaEn` a `hechaEn`, minutos hacia arriba, sin HECHA el tiempo medio es 0, ventana móvil de 168 h, campos los fija el arquitecto), D-075, D-054, D-057 (límite exacto de 168 h no cuenta; supuesto sin escenario), D-036 (panel como [E4-PANEL]), D-013, D-097.
- Supuesto sin escenario: se redondea la media, no cada tarea (con 30, 60, 90 y 30, 60 da lo mismo). Una `hecha_en` futura respecto al reloj cuenta si es posterior al límite.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Usuario u5 y X-Reloj `2026-12-01T09:00:00+01:00` (CA5: `2026-12-01T10:00:00+01:00`). Sin ampliar el arnés.
- CA1: `POST /api/rebalanceo/ejecutar` con u4 (semilla, 09:00) y luego GET /api/panel con u5.
- CA2 a CA4 y CA6: `DELETE FROM tareas` e `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en, asignada_a, hecha_en)` con ISO explícitos. Las HECHA llevan `hecha_en` relativo al reloj (hace 6 y 8 días en CA4; 30, 60 y 90 min entre `creada_en` y `hecha_en` en CA3).
- CA5: ejecutar el proceso con u4 a las 09:00; tomar (`POST /api/tareas/:id/tomar`) y completar (`/completar`) dos RECARGAR con u4, a las 09:30 y 10:00 (X-Reloj propio de cada llamada); GET /api/panel a las 10:00. Alternativa válida: INSERT directo con `hecha_en` a 09:30 y 10:00.
- Test existente que se amplía (intencionado, parte de este change): [US-60] CA1 [E4-PANEL] en `apps/api/test/aceptacion/e4-panel.test.ts` compara `res.body` con `toEqual` de siete campos y, con los dos campos nuevos, fallaría. Se amplía su esperado con `tareasAbiertas: 0` y `tiempoMedioResolucionMin: 0` (semilla sin tareas), antes de tocar el código. El escenario sigue en E4 con el mismo título: el requisito `[E4-PANEL] El panel muestra los indicadores de la flota` va como MODIFIED en este change (texto y THEN de [US-60] CA1 con los dos campos); los tres `[CR2-W11]` son ADDED. No se toca nada más de `e4-panel`: los demás tests de panel leen campos sueltos y no cambian.

## Fuera de alcance
- Pantalla web del panel (`PaginaPanel.tsx`, tipo `Panel` de `apps/web/src/api.ts`): ninguna historia la cubre. Otros KPI de tareas (por tipo, por operario), cambios en `GET /api/tareas` y el horario.
