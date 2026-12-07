# Propuesta e5-web

## Por qué
E5-R6 pide un botón "Descargar mis viajes" en "Mi cuenta". La API del CSV ya está construida (e5-exportar-viajes) pero el usuario solo la alcanza escribiendo la URL, y la cabecera `X-Usuario` hace que un simple enlace no sirva. D-015 manda un change `-web` por épica con pantallas.

## Qué cambia
- Nueva pantalla `/cuenta` ("Mi cuenta") con el botón "Descargar mis viajes", visible para u1 a u5 y también sin viajes (D-101), y pestaña "Mi cuenta" en la barra.
- La web pide `GET /api/usuarios/<id>/viajes.csv` con `X-Usuario` y entrega el cuerpo tal cual como `viajes.csv`; ante un error muestra el aviso "<message> (<code>)".
- Solo web: sin cambios de API, de `negocio.ts` ni del contenido del CSV.

## Historias y reglas
- US-84 (CA1 a CA4), regla E5-R6. Decisiones D-097, D-098, D-101, D-080, D-015.

## Impacto
- Capacidad `web`: un requisito nuevo (E5-R6) y una ruta y pestaña nuevas en `App.tsx`. Depende de e5-exportar-viajes (ya archivado); el contenido de columnas (e5-contenido-csv) no cambia la web, que no interpreta el CSV.
- E3: "Mi cuenta" no existía en la web (no hay e3-web). Este change crea solo la pantalla mínima con el botón; el resto de "Mi cuenta" (bloqueo, bono, total de hoy, historial) lo añadirá un futuro change web de E3 sobre la misma ruta.
