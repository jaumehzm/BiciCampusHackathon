# Propuesta: e5-contenido-csv

## Por qué
e5-exportar-viajes dejó el endpoint con el acceso y el formato, pero solo informaba `codigo`, `vehiculo` y `fin` en cada fila. El usuario necesita reconocer cada trayecto y saber cuánto le costó, así que este change completa el contenido de las 11 columnas.

## Qué cambia
- Cada fila de GET /api/usuarios/:id/viajes.csv lleva los 11 campos: `codigo`, `vehiculo`, `tipo`, `origen`, `destino` (con la zona en una devolución libre), `inicio`, `fin`, `minutos`, `importe_eur`, `recargo_eur` y `total_eur`.
- Fechas en ISO local `Europe/Madrid` y importes en euros con coma decimal, leídos de los valores guardados en el préstamo.
- No cambia la ruta, el acceso, el orden, el BOM, los separadores ni las cabeceras HTTP.

## Historias y reglas
- US-82 (E5-R3): 5 escenarios.
- US-83 (E5-R4): 6 escenarios.
- Decisiones: D-050, D-060, D-075, D-099, D-100, D-102.

## Impacto en otras capacidades
- Amplía la capacidad `exportacion` con dos requisitos nuevos; no modifica los de e5-exportar-viajes (E5-R1, R2 y R5).
- Lee `prestamos` y `vehiculos` sin modificarlos. Los importes los guardan E2 y E3 al devolver (CR1 para la devolución libre); no se añade E3 como dependencia, por indicación de la persona.
- e5-web (US-84) solo añade el botón y no depende de este change.
