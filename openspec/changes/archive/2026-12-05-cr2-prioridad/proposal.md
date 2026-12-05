# Propuesta cr2-prioridad

## Por qué
El CR2 pide una cola de tareas ordenada por urgencia: el operario debe empezar por lo más urgente. Las tareas ya nacen con prioridad (cr2-generar y cr2-generar-vehiculos), pero ningún requisito la fija ni existe forma de consultar la cola.

## Qué cambia
- Requisito `[CR2-W6]` de prioridad: ALTA si la estación no tiene reservables (REPONER) o docks libres (RETIRAR), MEDIA en el resto de esos dos tipos, BAJA en RECOGER y RECARGAR. El código ya lo hace; aquí se fija con escenarios.
- Endpoint nuevo `GET /api/tareas`, solo para el OPERARIO: tareas abiertas (PENDIENTE y ASIGNADA) ordenadas por prioridad, antigüedad (`creadaEn`) y `id` (D-093).
- Los otros roles (USUARIO y GESTOR) reciben 409 `ROL_NO_AUTORIZADO`.
- Tres requisitos `[CR2-W6]` en `ADDED`, porque las historias son NUEVA y no existe ningún `[CR2-W6]` que modificar.

## Historias y reglas
- US-106 (CR2-W6): 1 requisito y 5 escenarios.
- US-107 (CR2-W6, D-093): 2 requisitos y 6 escenarios (orden, rol y exclusión de HECHA y CANCELADA). El CA6 lo añade la persona; falta en `historias-CR2.md`.

## Impacto
- Capacidad `estaciones`: añade requisitos sin tocar los existentes.
- Código: `domain/rebalanceo.ts`, `db/tareas-repo.ts` y `routes/rebalanceo.ts`. Sin parámetros nuevos en `negocio.ts` ni cambios de esquema.
- cr2-tomar (depende de este change) reutiliza `GET /api/tareas` para ver el resultado de tomar.

## Puntos abiertos
- La cola incluye las ASIGNADA (el wireframe de la épica las muestra con el botón Completar); lo prueba el escenario CA6.
- Las HECHA y CANCELADA no aparecen (decisión de la persona, probada en CA6), y no hay filtros ni paginación.
