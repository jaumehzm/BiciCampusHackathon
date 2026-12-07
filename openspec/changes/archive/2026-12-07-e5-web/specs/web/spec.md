## ADDED Requirements

### Requirement: [E5-R6] Botón Descargar mis viajes en Mi cuenta
La web MUST ofrecer en `/cuenta` la pantalla `Mi cuenta` con el botón 'Descargar mis viajes', visible para u1 a u5 sin comprobar el rol y también sin viajes (D-101). Al pulsarlo MUST pedir `GET /api/usuarios/<id>/viajes.csv` con `X-Usuario` del mismo usuario y entregar el cuerpo 200 sin modificarlo como `viajes.csv`. Con un error de la API MUST mostrar un aviso `role="status"` con `message` y ' (<code>)' (D-080), sin descargar.

#### Scenario: [US-84] CA1 [E5-R6] u1 ve el botón Descargar mis viajes en Mi cuenta
- **WHEN** u1 (X-Usuario u1, con préstamos FINALIZADO) abre `/cuenta`, pulsa el botón 'Descargar mis viajes' y `GET /api/usuarios/u1/viajes.csv` responde 200 con `Content-Type: text/csv; charset=utf-8` y un CSV con cabecera y 2 filas
- **THEN** la pantalla muestra el h2 'Mi cuenta' y el botón 'Descargar mis viajes' visible, la petición lleva `X-Usuario: u1`, se entrega el fichero `viajes.csv` con los mismos bytes que el cuerpo recibido (cabecera y 2 filas) y no aparece ningún aviso

#### Scenario: [US-84] CA2 [E5-R6] u4 OPERARIO ve el botón y descarga su CSV
- **WHEN** u4 OPERARIO (X-Usuario u4) abre `/cuenta`, pulsa el botón 'Descargar mis viajes' y `GET /api/usuarios/u4/viajes.csv` responde 200 con su CSV
- **THEN** la pantalla muestra el botón 'Descargar mis viajes' visible, la petición lleva `X-Usuario: u4`, se entrega el fichero `viajes.csv` con el cuerpo recibido y no aparece ningún aviso de rol

#### Scenario: [US-84] CA3 [E5-R6] u5 GESTOR ve el botón y descarga su CSV
- **WHEN** u5 GESTOR (X-Usuario u5) abre `/cuenta`, pulsa el botón 'Descargar mis viajes' y `GET /api/usuarios/u5/viajes.csv` responde 200 con su CSV
- **THEN** la pantalla muestra el botón 'Descargar mis viajes' visible, la petición lleva `X-Usuario: u5`, se entrega el fichero `viajes.csv` con el cuerpo recibido y no aparece ningún aviso de rol

#### Scenario: [US-84] CA4 [E5-R6] u1 sin viajes descarga solo la cabecera
- **WHEN** u1 (X-Usuario u1, sin ningún préstamo FINALIZADO) abre `/cuenta`, pulsa el botón 'Descargar mis viajes' y `GET /api/usuarios/u1/viajes.csv` responde 200 con solo la cabecera `codigo;vehiculo;tipo;origen;destino;inicio;fin;minutos;importe_eur;recargo_eur;total_eur`
- **THEN** el botón 'Descargar mis viajes' está visible antes de pulsar, se entrega el fichero `viajes.csv` que contiene solo esa cabecera, sin filas, y no aparece ningún aviso
