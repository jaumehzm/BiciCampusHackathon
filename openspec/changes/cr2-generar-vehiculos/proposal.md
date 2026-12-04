# Propuesta cr2-generar-vehiculos

## Por qué
El CR2 pide que el proceso de rebalanceo genere una tarea por cada vehículo tirado y por cada patinete con batería baja. cr2-generar ya crea RECARGAR de forma mínima (para que la semilla dé 3 tareas); falta RECOGER y fijar los bordes de RECARGAR.

## Qué cambia
- `POST /api/rebalanceo/ejecutar` crea una tarea `RECOGER` `PENDIENTE` por cada vehículo `FUERA_DE_ESTACION`, con `estacionId` null y prioridad BAJA (D-091). Un AVERIADO sin estación no genera RECOGER (D-061, D-054).
- RECARGAR queda especificada con sus bordes: batería 19 sí, 20 no, AVERIADO no, FUERA_DE_ESTACION no (solo RECOGER), con el `estacionId` del patinete (D-091, D-064, D-005).
- Un único requisito nuevo, `[CR2-W4]`, en `ADDED`: todas las historias son NUEVA.

## Historias y reglas
- US-103 (CR2-W4): 1 requisito y 8 escenarios. CA1 a CA4 (RECARGAR) probablemente ya pasan con el código de cr2-generar; CA5 a CA8 (RECOGER) son lo nuevo.

## Impacto
- Capacidad `estaciones`: añade el requisito sin tocar los existentes. [CR2-W1] sigue enumerando solo REPONER, RETIRAR y RECARGAR, pero su escenario CA1 ya espera 0 RECOGER con la semilla, que se mantiene.
- Código: `TareaNueva` admite `RECOGER` y `estacionId` null (afecta a `tareas-repo.ts` y a la ruta). Sin parámetros nuevos en `negocio.ts` ni cambios de esquema.
- Los changes siguientes (idempotencia, cancelar, completar RECOGER) reutilizan estas tareas. Sin tests existentes afectados.

## Puntos abiertos
- RECOGER para BICI y PATINETE por igual (el texto de W4 dice "vehículo"; supuesto, sin escenario con bici).
- RECOGER se crea aunque el vehículo esté en una zona PROHIBIDA: no hay regla que lo distinga.
