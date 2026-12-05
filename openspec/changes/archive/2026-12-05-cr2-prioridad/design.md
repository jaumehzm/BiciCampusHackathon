# Diseño del change cr2-prioridad

## Endpoints
- GET /api/tareas (nuevo, sin parámetros; los parámetros de consulta se ignoran): 200 `{ total, tareas: [{ id, tipo, estacionId, vehiculoId, cantidad, prioridad, estado, asignadaA, creadaEn }] }`. `id` numérico, como en `POST /api/rebalanceo/ejecutar`. Solo estado PENDIENTE y ASIGNADA; las HECHA y CANCELADA no se listan (decisión de la persona, escenario US-107 CA6).
- Orden: prioridad (ALTA, MEDIA, BAJA), luego `creadaEn` ascendente comparado por instante (`Date.parse`, no como texto: los tests insertan con `+01:00` y el proceso guarda UTC), luego `id` ascendente. Función pura en `domain/rebalanceo.ts`.
- Errores `{ code, message }` ya en `errors.ts`: 409 `ROL_NO_AUTORIZADO`, 422 `PARAMETRO_INVALIDO`.
- La prioridad de REPONER, RETIRAR, RECOGER y RECARGAR ya la fija cr2-generar (REPONER y RETIRAR ALTA con 0 reservables o 0 docks libres, MEDIA si no; RECARGAR y RECOGER BAJA): US-106 solo la fija con tests. Sin cambio de esquema.

## Orden de validación
1. 422 `PARAMETRO_INVALIDO` de X-Reloj o X-Usuario (middleware, D-013, D-097).
2. 409 `ROL_NO_AUTORIZADO` si el rol no es OPERARIO, antes de leer tareas (`exigirOperario(rolDeUsuario(db, req.usuario))`, como e4-cola y D-093).
3. Lectura y orden. Sin 404 ni más errores.

## Parámetros
- Ninguno de `negocio.ts`. La prioridad no tiene parámetro numérico.

## Decisiones
- D-093 (solo el OPERARIO ve la cola; antigüedad con desempate por `id`), D-013, D-097, D-010, D-007, D-069, D-090, D-091.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj `2026-12-01T09:00:00+01:00` y X-Usuario u4 (OPERARIO), u1 (USUARIO), u5 (GESTOR). Sin ampliar el arnés.
- US-106: como `cr2-generar.test.ts`. 0 reservables en ST-07 con `DELETE FROM vehiculos WHERE estacion_id='ST-07' AND id LIKE 'B-%'` (P-018 no es reservable); 1 reservable dejando una bici. ST-06 con 16 presentes y ST-02 con 13 insertando vehículos con la db. Se lee con `SELECT prioridad FROM tareas WHERE tipo=? AND estacion_id=?` o `vehiculo_id=?`; la semilla crea siempre RECARGAR de P-018, P-019 y P-020.
- US-107: tareas previas con `INSERT INTO tareas (tipo, estacion_id, vehiculo_id, cantidad, prioridad, estado, creada_en)` con `creada_en` `2026-12-01T09:00:00+01:00` etc.; CA1 y CA2 sin las 3 RECARGAR de semilla (no se ejecuta el proceso). CA5 ejecuta `POST /api/rebalanceo/ejecutar` una vez y lee `GET /api/tareas`; ids de menor a mayor. CA6 inserta 4 tareas con estados PENDIENTE, ASIGNADA, HECHA y CANCELADA (sin ejecutar el proceso, y borrando antes las RECARGAR de semilla) y comprueba total=2 y que no salen las otras dos.
- Se comprueba el orden con `tareas.map(t => t.tipo + ' ' + (t.estacionId ?? t.vehiculoId))`.
- Tests existentes afectados: ninguno (las prioridades ya se comprueban en cr2-generar; aquí solo se fijan con otro título).

## Fuera de alcance
- Tomar, completar, idempotencia, panel y pantallas. Filtros de `GET /api/tareas`, ver HECHA o CANCELADA (por ejemplo, un histórico) y ver solo las propias: sin regla.
