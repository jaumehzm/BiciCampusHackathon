# Propuesta: e3-cuenta

## Por qué
Cierra E3 (ola 2). E3-R8 (solo el titular consulta su cuenta y contrata su bono) y E3-R9 ("Mi cuenta" muestra el bloqueo y el total pagado hoy) no tienen spec: e3-tarifas y e3-bonos ya están archivados y dejaron a propósito los escenarios de acceso a este change, que depende de los dos.

## Qué cambia
- Nuevo `GET /api/usuarios/:id/cuenta` con `bloqueo` y `totalPagadoHoyCent` (D-106, D-107).
- Escenarios de acceso del `POST /api/usuarios/:id/bonos` ya construido: solo el titular, cualquier rol, y la precedencia `NO_ES_TITULAR` sobre las validaciones del cuerpo (D-108). El comportamiento ya existe; aquí se declara y se prueba.
- Un escenario de E3-R5 (US-58 CA5): un exceso marcado por mantenimiento y sin devolver no bloquea en la cuenta.

## Historias y reglas
- US-53 a US-58: 33 escenarios en 6 requisitos de la capacidad `tarifas` (E3-R8 x3, E3-R9 x2, E3-R5 x1).
- Decisiones: D-050, D-072, D-097, D-104, D-106, D-107, D-108.

## Impacto
- `tarifas`: solo ADDED; no se modifica ningún requisito archivado.
- Reutiliza `politicaBloqueo` (E3-R5) y `excesosDe`, sin cambiarlos; el bloqueo de la cuenta y el 409 `USUARIO_BLOQUEADO` de E2-R3 salen de la misma política.
- E5-R6 (botón "Descargar mis viajes") y la pantalla "Mi cuenta" quedan fuera: no hay change web de E3.
- Sin parámetros nuevos en `negocio.ts` ni codes nuevos.
