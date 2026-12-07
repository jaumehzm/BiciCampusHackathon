## 1. Cliente
- [x] 1.1 `src/api.ts`: `descargarViajes()` con `GET /api/usuarios/<usuario>/viajes.csv` y `X-Usuario` (usuario de `localStorage["usuario"]`, u1 por defecto); devuelve el `Blob` con 200 y lanza `ErrorApi(code, message)` con un error JSON

## 2. Pantalla
- [x] 2.1 `paginas/PaginaCuenta.tsx`: `section.vidrio.panel` con h2 "Mi cuenta" y botón "Descargar mis viajes" siempre visible, deshabilitado y `aria-busy` mientras vuela
- [x] 2.2 Entrega del fichero: `URL.createObjectURL`, enlace `download="viajes.csv"` con `click()` y `revokeObjectURL`, sin modificar el cuerpo
- [x] 2.3 Error de la API: aviso `Aviso409` `role="status"` "<message> (<code>)" sin descargar; error de red con el texto genérico
- [x] 2.4 `App.tsx`: ruta `/cuenta` en `Pantalla` y pestaña "Mi cuenta" (con `aria-current`; Estaciones deja de ser la actual en `/cuenta`)
- [x] 2.5 Estilo con tokens: panel `.vidrio`, botón `boton`, foco §9 y `prefers-reduced-motion`; `grep` de colores sueltos fuera de `tokens.css` vacío

## 3. Revisión visual
- [x] 3.1 `node scripts/capturas.mjs e5-web /cuenta` y comparar con la maqueta (docs/diseno.md §12)
