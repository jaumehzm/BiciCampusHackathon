## 1. Dominio
- [ ] 1.1 Añadir `ventanaTiempoMedioTareasDias: 7, // [CR2-W11]` a `apps/api/src/domain/negocio.ts`.
- [ ] 1.2 Función pura `tiempoMedioResolucionMin(tareas: { creadaEn: string; hechaEn: string }[], now: Date): number` en `apps/api/src/domain/panel.ts`: solo `hechaEn` posterior a `now` menos la ventana (por instante), media de `hechaEn - creadaEn`, a minutos con redondeo hacia arriba; lista vacía, 0. Etiqueta `[CR2-W11]`.
- [ ] 1.3 Test unitario de `tiempoMedioResolucionMin` en `apps/api/test/unit/panel.test.ts`: límite exacto de 168 h fuera, redondeo hacia arriba de una media no entera (por ejemplo 30 y 31 min da 31) y lista vacía da 0.

- [ ] 1.4 Ampliar el test existente [US-60] CA1 [E4-PANEL] de `apps/api/test/aceptacion/e4-panel.test.ts`: añadir `tareasAbiertas: 0` y `tiempoMedioResolucionMin: 0` al objeto del `toEqual`. Cambio intencionado de este change; no modificar ningún otro test ni el título de ese `it`.

## 2. Datos
- [ ] 2.1 En `apps/api/src/db/panel-repo.ts`, `contarTareasAbiertas(db)`: `COUNT(*)` de `tareas` con estado `PENDIENTE` o `ASIGNADA`.
- [ ] 2.2 En el mismo fichero, `tareasHechas(db)`: `creada_en AS creadaEn` y `hecha_en AS hechaEn` de las tareas `HECHA` con `hecha_en` no nulo.

## 3. API
- [ ] 3.1 En `GET /api/panel` de `apps/api/src/routes/panel.ts`, añadir a la respuesta `tareasAbiertas` y `tiempoMedioResolucionMin`, sin tocar el orden de validación (rol GESTOR primero).
- [ ] 3.2 Comprobar que `e4-panel` (con el esperado de [US-60] CA1 ya ampliado por el autor de tests) y `cr2-*` siguen en verde.
