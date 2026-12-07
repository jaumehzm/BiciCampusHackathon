# Propuesta cr2-panel

## Por qué
El CR2 crea tareas de rebalanceo (REPONER, RETIRAR, RECOGER, RECARGAR) que el operario toma y completa. El gestor no ve cuántas hay abiertas ni cuánto se tarda en resolverlas. La regla CR2-W11 amplía el panel de E4 con dos KPI para valorar el servicio.

## Qué cambia
- `GET /api/panel` añade `tareasAbiertas` (tareas `PENDIENTE` más `ASIGNADA`) y `tiempoMedioResolucionMin` (media de `creadaEn` a `hechaEn` de las `HECHA` en las últimas 168 h, en minutos hacia arriba; 0 sin tareas).
- Tres requisitos `[CR2-W11]` en `ADDED` de la capacidad `incidencias` (la historia es NUEVA): tareas abiertas, tiempo medio y ventana móvil.
- Un requisito en `MODIFIED`: `[E4-PANEL] El panel muestra los indicadores de la flota`, copiado entero, con los dos campos nuevos en el texto y `tareasAbiertas=0; tiempoMedioResolucionMin=0` en el THEN de [US-60] CA1 (título sin cambios).
- Parámetro nuevo `ventanaTiempoMedioTareasDias` (7) en `negocio.ts`. Sin esquema nuevo ni codes nuevos.

## Historias y reglas
- US-118 (CR2-W11; D-096): 6 escenarios (3 abiertas tras el proceso, HECHA y CANCELADA no cuentan, medias de 60 y 45, ventana de 7 días, 0 sin HECHA).

## Impacto
- Capacidad `incidencias`: el panel de E4 gana dos campos; solo se modifica el requisito `[E4-PANEL] El panel muestra los indicadores de la flota` (los demás `[E4-PANEL]` no cambian). Código: `routes/panel.ts`, `domain/panel.ts`, `db/panel-repo.ts`, `domain/negocio.ts`.
- Test existente afectado: [US-60] CA1 de `e4-panel.test.ts` compara el cuerpo entero con `toEqual` y hay que ampliarlo con los dos campos a 0.
- Depende de `cr2-completar-reponer` y de los demás completar, que dejan tareas `HECHA` con `hechaEn`.

## Puntos abiertos
- Resuelto: el requisito `[E4-PANEL]` del panel va ahora como MODIFIED y el test ampliado de [US-60] CA1 queda cubierto por la spec. Las historias siguen trayendo solo US-118 como NUEVA (la marca MODIFICADA de la historia del panel de E4 la decide la persona).
- Sin escenario: límite exacto de 168 h (no cuenta, como D-057) y redondeo de la media (no de cada tarea).
- La pantalla web del panel no muestra los KPI nuevos (sin historia web).
