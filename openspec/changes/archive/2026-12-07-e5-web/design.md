# Diseño del change e5-web

## Pantallas
- Ruta `/cuenta` (sin librería) y pestaña "Mi cuenta" en `App` tras "Panel" (`aria-current` en ella; Estaciones deja de ser la actual). Para u1 a u5, sin mirar el rol (D-101). Componente nuevo `PaginaCuenta` en `paginas/PaginaCuenta.tsx`; los paneles globales de E2 siguen encima.
- Solo `section.vidrio.panel` con h2 "Mi cuenta" y el botón "Descargar mis viajes" (clase `boton`), siempre visible, también sin viajes. No consume `GET /api/usuarios/:id/cuenta` (E3 no tiene change web): bloqueo, bono, total de hoy e historial quedan fuera.
- Consume `GET /api/usuarios/<id>/viajes.csv` con `X-Usuario`; `<id>` es el usuario de `localStorage["usuario"]` (u1 por defecto), el mismo de la cabecera. Nueva `descargarViajes()` en `api.ts`: `fetch` con `headers` como objeto plano (`{ "X-Usuario": ... }`, como `pedir`), con 200 devuelve `res.blob()` sin tocar el cuerpo; si no, `ErrorApi(code, message)` del JSON.
- Descarga: `URL.createObjectURL(blob)`, `<a download="viajes.csv">` y `click()`, luego `revokeObjectURL`. Sin recarga ni navegación.
- Estados: carga = botón deshabilitado con `aria-busy` mientras vuela (texto "Descargando tus viajes"); vacío no aplica (siempre hay CSV, solo cabecera si no hay viajes); error = aviso `Aviso409` `role="status"` "<message> (<code>)" (D-080), sin descarga; error de red, texto genérico de `textoAviso`.
- Estilo: solo `tokens.css`, `.vidrio`, foco §9 y `prefers-reduced-motion`; sin `FilaDocks` (no hay andén). Texto sin emojis ni signos de exclamación.

## Orden de validación
- La web no valida: la API decide 422 (`X-Usuario` ausente o inválido) antes que 409 `NO_ES_TITULAR` (D-013, D-097). La web pide siempre con su propio usuario, así que no espera esos errores.

## Parámetros
- Ninguno de `negocio.ts`.

## Decisiones
- D-001, D-013, D-015, D-080, D-097, D-098, D-101. Elección del arquitecto: "Mi cuenta" aún no existe en la web (no hay e3-web), así que este change crea la pantalla mínima `/cuenta` solo con el botón; E3 la completará.

## Arnés de test
- `apps/web/test/aceptacion/e5-web.test.tsx` (Vitest, jsdom) con `vi.stubGlobal("fetch", ...)` con estado, como e4-web: responde `/api/salud`, `/api/estaciones`, `/api/prestamos/actual` (null) y `/api/usuarios/<id>/viajes.csv` (200 `text/csv` con BOM, cabecera y filas, o solo cabecera). Se comprueba ruta y `X-Usuario` (`init.headers["X-Usuario"]`).
- Usuario: `localStorage["usuario"]` antes de `render(<App />)` (u1, u4, u5), limpio en `afterEach`; ruta con `history.pushState({}, "", "/cuenta")`. Sin hora: no hay temporizadores.
- jsdom no trae `URL.createObjectURL` ni navega: el test define `URL.createObjectURL` (`vi.fn`, captura el Blob) y `URL.revokeObjectURL`, y espía `HTMLAnchorElement.prototype.click` para leer `download`. Compara los bytes del Blob (`arrayBuffer`) con el cuerpo servido. No hace falta ampliar el arnés de la API.

## Fuera de alcance
- Contenido de "Mi cuenta" de E3 (aviso de bloqueo, bono, total de hoy, historial) y el botón "Contratar bono"; cualquier cambio en la API o en el CSV (e5-exportar-viajes, e5-contenido-csv); vista previa o filtro de viajes.
