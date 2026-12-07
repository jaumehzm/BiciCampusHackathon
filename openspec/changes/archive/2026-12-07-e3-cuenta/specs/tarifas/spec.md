## ADDED Requirements

### Requirement: [E3-R8] Solo el titular consulta su cuenta
El sistema MUST ofrecer "Mi cuenta" en `GET /api/usuarios/:id/cuenta` (D-106). Sin `X-Usuario` o con uno fuera de u1 a u5 MUST responder 422 `PARAMETRO_INVALIDO` (D-097). Con un `X-Usuario` válido distinto de `:id` MUST responder 409 `NO_ES_TITULAR`, también si `:id` no existe y para cualquier rol (OPERARIO y GESTOR incluidos). El titular de cualquier rol MUST obtener 200; no se usa `ROL_NO_AUTORIZADO`.

#### Scenario: [US-53] CA1 [E3-R8] u1 no ve la cuenta de u2
- **WHEN** u2 existe y u1 hace GET /api/usuarios/u2/cuenta con X-Usuario u1
- **THEN** responde 409 con code `NO_ES_TITULAR`

#### Scenario: [US-53] CA2 [E3-R8] el operario u4 no ve la cuenta de u1
- **WHEN** u1 existe, u4 es OPERARIO y u4 hace GET /api/usuarios/u1/cuenta con X-Usuario u4
- **THEN** responde 409 con code `NO_ES_TITULAR`

#### Scenario: [US-53] CA3 [E3-R8] u1 ve su propia cuenta
- **WHEN** u1 no tiene bono y hace GET /api/usuarios/u1/cuenta con X-Usuario u1
- **THEN** responde 200

#### Scenario: [US-53] CA4 [E3-R8] la cuenta sin X-Usuario es inválida
- **WHEN** u1 existe y se hace GET /api/usuarios/u1/cuenta sin X-Usuario
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-53] CA5 [E3-R8] la cuenta con X-Usuario u9 es inválida
- **WHEN** u1 existe y se hace GET /api/usuarios/u1/cuenta con X-Usuario u9 (fuera de u1 a u5)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-53] CA6 [E3-R8] u1 consulta la cuenta de u9 que no existe
- **WHEN** u9 no existe y u1 hace GET /api/usuarios/u9/cuenta con X-Usuario u1
- **THEN** responde 409 con code `NO_ES_TITULAR`

#### Scenario: [US-53] CA7 [E3-R8] el gestor u5 ve su propia cuenta
- **WHEN** u5 es GESTOR y hace GET /api/usuarios/u5/cuenta con X-Usuario u5
- **THEN** responde 200

### Requirement: [E3-R8] Solo el titular contrata su bono
El sistema MUST permitir `POST /api/usuarios/:id/bonos` solo al titular, con cualquier rol (D-106, D-108). Sin `X-Usuario` o con uno fuera de u1 a u5 MUST responder 422 `PARAMETRO_INVALIDO`, aunque el cuerpo sea inválido. Con un `X-Usuario` válido distinto de `:id` MUST responder 409 `NO_ES_TITULAR`, también si `:id` no existe, y MUST NOT crear ningún bono. El titular con cuerpo válido MUST obtener 201.

#### Scenario: [US-54] CA1 [E3-R8] u1 no contrata un bono a u2
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS

#### Scenario: [US-54] CA2 [E3-R8] contratar sin X-Usuario es inválido
- **WHEN** u1 no tiene bono y se hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} sin X-Usuario y con X-Reloj 2026-12-01 10:00
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-54] CA3 [E3-R8] el operario u4 contrata su propio bono
- **WHEN** u4 es OPERARIO y no tiene bono, y u4 hace POST /api/usuarios/u4/bonos {tipo: PLUS, desde: 2026-12-01} con X-Usuario u4 y X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-54] CA4 [E3-R8] el gestor u5 no contrata un bono a u1
- **WHEN** u1 no tiene bono, u5 es GESTOR y u5 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Usuario u5 y X-Reloj 2026-12-01 10:00
- **THEN** responde 409 con code `NO_ES_TITULAR` y u1 sigue sin bono

#### Scenario: [US-54] CA5 [E3-R8] u1 contrata un bono a u9 que no existe
- **WHEN** u9 no existe y u1 hace POST /api/usuarios/u9/bonos {tipo: PLUS, desde: 2026-12-01} con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 409 con code `NO_ES_TITULAR`

#### Scenario: [US-54] CA6 [E3-R8] la cabecera se valida antes que NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y se hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-12-15} sin X-Usuario y con X-Reloj 2026-12-01 10:00 (la cabecera se valida antes que NO_ES_TITULAR)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-54] CA7 [E3-R8] contratar con X-Usuario u9 es inválido
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y se hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Usuario u9 (fuera de u1 a u5) y X-Reloj 2026-12-01 10:00
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-54] CA8 [E3-R8] u2 titular contrata BASICO con cuerpo válido
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u2 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Usuario u2 y X-Reloj 2026-12-01 10:00 (titular, cuerpo válido)
- **THEN** responde 201 con bono tipo=BASICO, desde=2026-12-15 y hasta=2027-01-13

### Requirement: [E3-R8] NO_ES_TITULAR gana sobre las validaciones del cuerpo del bono
El sistema MUST comprobar `NO_ES_TITULAR` antes que cualquier validación del cuerpo en `POST /api/usuarios/:id/bonos` (D-108). El orden MUST ser: cabecera `X-Usuario` (422), `NO_ES_TITULAR` (409), `PARAMETRO_INVALIDO`, `FECHA_NO_PERMITIDA` y `BONO_YA_ACTIVO`. Un no titular MUST recibir 409 `NO_ES_TITULAR` y MUST NOT crearse ningún bono, sea cual sea el error del cuerpo.

#### Scenario: [US-55] CA1 [E3-R8] u1 con tipo ANUAL sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u1 no tiene bono, u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-12-15} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (tipo desconocido: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-55] CA2 [E3-R8] u1 sin tipo sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {desde: 2026-12-15} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (tipo ausente: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-55] CA3 [E3-R8] u1 sin desde sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (desde ausente: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-55] CA4 [E3-R8] u1 con fecha 15/12/2026 sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: "15/12/2026"} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (formato de fecha inválido: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-55] CA5 [E3-R8] u1 con fecha 2026-02-30 sobre la cuenta de u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-02-30} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (fecha inexistente: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-56] CA1 [E3-R8] u1 con desde anterior a hoy sobre u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-11-30} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (desde anterior a hoy: gana NO_ES_TITULAR frente a FECHA_NO_PERMITIDA)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-56] CA2 [E3-R8] u1 con periodo solapado sobre u2 recibe NO_ES_TITULAR
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-10} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (solapado: gana NO_ES_TITULAR frente a BONO_YA_ACTIVO)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-56] CA3 [E3-R8] el gestor u5 con todo inválido recibe NO_ES_TITULAR
- **WHEN** u1 no tiene bono, u5 es GESTOR y u5 hace POST /api/usuarios/u1/bonos {tipo: ANUAL, desde: 2026-11-30} con X-Usuario u5 y X-Reloj 2026-12-01 10:00 (todo inválido: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u1 sigue sin bono

#### Scenario: [US-56] CA4 [E3-R8] el operario u4 con desde anterior a hoy recibe NO_ES_TITULAR
- **WHEN** u1 no tiene bono, u4 es OPERARIO y u4 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-11-30} con X-Usuario u4 y X-Reloj 2026-12-01 10:00 (desde anterior a hoy: gana NO_ES_TITULAR)
- **THEN** responde 409 con code `NO_ES_TITULAR` y u1 sigue sin bono

### Requirement: [E3-R9] Mi cuenta muestra el total pagado hoy
El sistema MUST devolver en `GET /api/usuarios/:id/cuenta` el campo `totalPagadoHoyCent` (D-107): la suma de `totalCent` (`importeCent` más `recargoCent`) de los préstamos FINALIZADO del titular cuya devolución cae en el día natural de `X-Reloj` en Europe/Madrid. Lo pagado otro día MUST NOT sumarse. Sin préstamos devueltos hoy MUST valer 0. Para el tope de [E3-R3] sigue contando solo `importeCent` ([E3-R4]).

#### Scenario: [US-57] CA1 [E3-R9] u1 ve 300 pagados con dos préstamos de 100 y 200
- **WHEN** u1 no tiene bloqueo, hoy (2026-12-01) tiene dos préstamos FINALIZADO con importeCent=100 y importeCent=200, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 200 con totalPagadoHoyCent=300

#### Scenario: [US-57] CA2 [E3-R9] u1 sin préstamos hoy ve 0 pagados y sin bloqueo
- **WHEN** u1 no tiene bloqueo ni préstamos hoy y hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 200 con totalPagadoHoyCent=0 y bloqueo=null

#### Scenario: [US-57] CA3 [E3-R9] u1 ve 1100 pagados con importe 600 y recargo 500
- **WHEN** u1 no tiene bloqueo, hoy (2026-12-01) tiene un préstamo FINALIZADO con importeCent=600 y recargoCent=500, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 200 con totalPagadoHoyCent=1100

#### Scenario: [US-57] CA4 [E3-R9] u1 no suma lo pagado ayer
- **WHEN** u1 no tiene bloqueo, u1 pagó totalCent=400 el 2026-11-30 (devuelto 23:50), tiene un préstamo FINALIZADO hoy con importeCent=100, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 10:00
- **THEN** responde 200 con totalPagadoHoyCent=100

### Requirement: [E3-R9] Mi cuenta muestra el bloqueo vigente y su fin
El sistema MUST devolver en `GET /api/usuarios/:id/cuenta` el campo `bloqueo`: `{ hasta }` en ISO UTC (mismo formato que la devolución de [E3-R5]) mientras `now < hasta` según la política de bloqueo de [E3-R5] (D-104, D-050), y `null` en caso contrario. En el instante exacto del fin el bloqueo MUST NOT mostrarse (D-072).

#### Scenario: [US-58] CA1 [E3-R9] u3 ve su bloqueo con fin 2026-11-27 12:00
- **WHEN** u3 tiene excesos el 2026-11-02 12:00 y el 2026-11-20 12:00, y u3 hace GET /api/usuarios/u3/cuenta con X-Usuario u3 y X-Reloj 2026-11-25 10:00 (bloqueo_dias=7)
- **THEN** responde 200 y bloqueo.hasta es el instante 2026-11-27 12:00 (Europe/Madrid)

#### Scenario: [US-58] CA2 [E3-R9] u3 no ve bloqueo en el instante de fin
- **WHEN** u3 tiene excesos el 2026-11-02 12:00 y el 2026-11-20 12:00, y u3 hace GET /api/usuarios/u3/cuenta con X-Usuario u3 y X-Reloj 2026-11-27 12:00:00
- **THEN** responde 200 y bloqueo=null

#### Scenario: [US-58] CA3 [E3-R9] u1 ve su bloqueo con fin 2026-12-08 13:30
- **WHEN** u1 tiene excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-02 10:00
- **THEN** responde 200 y bloqueo.hasta es el instante 2026-12-08 13:30 (Europe/Madrid)

#### Scenario: [US-58] CA4 [E3-R9] u1 no ve bloqueo en 2026-12-08 13:30:00
- **WHEN** u1 tiene excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-08 13:30:00
- **THEN** responde 200 y bloqueo=null

### Requirement: [E3-R5] Un exceso marcado por mantenimiento no bloquea en Mi cuenta
El sistema MUST NOT mostrar bloqueo en "Mi cuenta" por un préstamo EN_CURSO marcado `excedido` por el mantenimiento (D-077): solo cuentan los excesos devueltos (D-104).

#### Scenario: [US-58] CA5 [E3-R5] u1 con un exceso marcado por mantenimiento no ve bloqueo
- **WHEN** u1 tiene un exceso devuelto el 2026-11-20 12:00, un préstamo EN_CURSO marcado excedido por el mantenimiento a las 2026-12-01 13:30 aún sin devolver, y u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 13:35
- **THEN** responde 200 y bloqueo=null
