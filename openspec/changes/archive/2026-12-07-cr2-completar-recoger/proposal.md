# Propuesta cr2-completar-recoger

## Por qué
El operario ya puede completar REPONER y RETIRAR, pero no una RECOGER: el vehículo tirado en una zona sigue FUERA_DE_ESTACION aunque la tarea esté asignada. El CR2 pide completar una `RECOGER` indicando la estación donde se deja el vehículo.

## Qué cambia
- Rama `RECOGER` en `POST /api/tareas/:id/completar` con cuerpo `{ estacionId }`: la tarea pasa de ASIGNADA a HECHA y el vehículo FUERA_DE_ESTACION pasa a DISPONIBLE en `estacionId`, sin zona y con la batería intacta.
- Errores: vehículo ya no FUERA_DE_ESTACION, 409 `VEHICULO_NO_DISPONIBLE` (gana a los de estación); estación inactiva, 409 `ESTACION_NO_OPERATIVA`; sin docks libres, 409 `ESTACION_LLENA`; estación inexistente, 404 `NO_ENCONTRADO`; sin `estacionId`, 422 `PARAMETRO_INVALIDO`. Sin horario (D-094, D-058).
- Siete requisitos `[CR2-W8]` en `ADDED` (la historia es NUEVA). Sin parámetros nuevos en `negocio.ts`, sin codes nuevos y sin cambio de esquema.

## Historias y reglas
- US-115 (CR2-W8; D-094): 7 requisitos y 8 escenarios (completar, fuera de horario, estación llena, inactiva, ya recogido, orden entre errores, estación inexistente, sin `estacionId`).

## Impacto
- Capacidad `estaciones`: añade requisitos sin tocar los existentes. Código: `routes/rebalanceo.ts`, `db/tareas-repo.ts` (tipo de `tareaPorId`); reutiliza `puedeRecoger` y `recogerVehiculo` del recoger de CR1.
- cr2-completar-recargar reutiliza el endpoint. Las RECOGER PENDIENTE que ya no aplican siguen cancelándose por cr2-cancelar; una ASIGNADA ya recogida a mano se queda ASIGNADA (CA3).

## Puntos abiertos
- Sin escenario: orden entre 404 de estación y `VEHICULO_NO_DISPONIBLE` (supuesto del arquitecto: 404 primero, como D-058) y vehículo de la tarea inexistente (se trata como `VEHICULO_NO_DISPONIBLE`).
- Los requisitos de la rama REPONER/RETIRAR viven aún en changes no archivados: por eso aquí todo va en ADDED con nombres propios de RECOGER.
