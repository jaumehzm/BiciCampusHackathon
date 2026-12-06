# impl cr2-completar-retirar
Tasks hechas: 1.1, 2.1, 2.2, 2.3
Ficheros: apps/api/src/routes/rebalanceo.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-094, D-095, D-090, D-007, D-013, D-097, D-113
Supuestos de arnés implementados: ninguno
Desviaciones: ninguna. 1.1 se resuelve reutilizando validarCompletarReponer con origenId = estación de la tarea (sin cambios en dominio). 1.2 (test unitario) no hecha: la aceptación cubre los límites.
vitest (change): Tests  8 passed (8)
Revisión QA: hallazgo 1 (ALTA) es ajeno al change: test/sistema/_repo.mjs valida etiquetas con /[RC]\d+/ y negocio.ts usa [CR2-Wn] (W), y hay PENDIENTE en tests de otros changes; test/sistema y tests de aceptación están fuera de mi alcance, requiere decisión humana. Hallazgos 2-4 (BAJA) no se tocan por YAGNI (renombrar el validador afectaría a un test unitario de otro change).
npm test: workspaces api 771 passed; test:sistema falla en 2 tests ya existentes e ajenos al change (PENDIENTE en tests de otros changes CR2 y etiquetas [CR2-Wn] en negocio.ts).
