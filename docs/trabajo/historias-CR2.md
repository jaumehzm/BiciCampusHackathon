# Historias CR2

Todas las historias son NUEVAS (no existían historias afectadas: el informe de impacto no lista changes ni specs previos). Numeración desde US-100.

## [US-100] Ejecutar el rebalanceo solo en horario de servicio
Épica: CR2 | Cubre: CR2-W1 | Estimación: M | Depende de: nucleo | Change: cr2-generar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-069
Como OPERARIO quiero que el proceso de rebalanceo solo se ejecute entre las 07:00 y las 22:00 para que no se creen tareas cuando el servicio está cerrado.

Escenario: [US-100] CA1 [CR2-W1] u4 ejecuta el proceso a las 09:00 y se crean 3 tareas RECARGAR
  Dado estado semilla y el reloj a 2026-12-01 09:00
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas creadas=3 (RECARGAR P-018, P-019, P-020); tareas REPONER creadas=0; tareas RETIRAR creadas=0; tareas RECOGER creadas=0
  Origen: B-01

Escenario: [US-100] CA2 [CR2-W1] u4 ejecuta el proceso a las 21:59 y se crean 3 tareas RECARGAR
  Dado estado semilla y el reloj a 2026-12-01 21:59
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T21:59)
  Entonces responde 200 y tareas creadas=3 (RECARGAR P-018, P-019, P-020)
  Origen: B-02

Escenario: [US-100] CA3 [CR2-W1] u4 no ejecuta el proceso a las 06:59
  Dado estado semilla y el reloj a 2026-12-01 06:59
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T06:59)
  Entonces responde 409 con code FUERA_DE_SERVICIO y tareas creadas=0; tareas canceladas=0
  Origen: B-03

Escenario: [US-100] CA4 [CR2-W1] u4 no ejecuta el proceso a las 22:05
  Dado estado semilla y el reloj a 2026-12-01 22:05
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T22:05)
  Entonces responde 409 con code FUERA_DE_SERVICIO y tareas creadas=0; tareas canceladas=0
  Origen: B-04

Escenario: [US-100] CA5 [CR2-W1] u4 ejecuta el proceso justo a las 07:00:00 (límite)
  Dado estado semilla y el reloj a 2026-12-01 07:00:00 (límite)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T07:00:00)
  Entonces responde 200 y tareas creadas=3 (RECARGAR P-018, P-019, P-020)
  Origen: B-80

Escenario: [US-100] CA6 [CR2-W1] u4 ejecuta el proceso justo a las 22:00:00 (límite)
  Dado estado semilla y el reloj a 2026-12-01 22:00:00 (límite)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T22:00:00)
  Entonces responde 200 y tareas creadas=3 (RECARGAR P-018, P-019, P-020)
  Origen: B-81

Escenario: [US-100] CA7 [CR2-W1] u4 no ejecuta el proceso a las 22:00:01
  Dado estado semilla y el reloj a 2026-12-01 22:00:01
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T22:00:01)
  Entonces responde 409 con code FUERA_DE_SERVICIO y tareas creadas=0; tareas canceladas=0
  Origen: B-82

Escenario: [US-100] CA8 [CR2-W1] u4 fuera de horario no cancela la tarea REPONER ST-07 pendiente
  Dado ST-07 con 4 reservables; tarea REPONER ST-07 PENDIENTE; reloj 22:05
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T22:05)
  Entonces responde 409 con code FUERA_DE_SERVICIO y tarea REPONER ST-07 sigue PENDIENTE
  Origen: B-83

## [US-101] Crear tareas REPONER donde faltan vehículos reservables
Épica: CR2 | Cubre: CR2-W2 | Estimación: M | Depende de: nucleo | Change: cr2-generar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-090
Como OPERARIO quiero una tarea REPONER cuando los reservables de una estación bajan del 25 % de su capacidad para saber cuántos vehículos llevar.

Escenario: [US-101] CA1 [CR2-W2] ST-07 con 2 reservables genera REPONER de 4 con prioridad MEDIA
  Dado ST-07 capacidad 12 con 2 reservables
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 pasa a PENDIENTE; cantidad=4; prioridad=MEDIA
  Origen: B-06

Escenario: [US-101] CA2 [CR2-W2] ST-07 con 0 reservables genera REPONER de 6 con prioridad ALTA
  Dado ST-07 capacidad 12 con 0 reservables
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 pasa a PENDIENTE; cantidad=6; prioridad=ALTA
  Origen: B-07

Escenario: [US-101] CA3 [CR2-W2] ST-07 con 3 reservables (25 % exacto) no genera REPONER
  Dado ST-07 capacidad 12 con 3 reservables (25 % exacto)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas REPONER de ST-07 creadas=0
  Origen: B-08

Escenario: [US-101] CA4 [CR2-W2] ST-07 con 2 reservables y P-018 con batería 19 genera REPONER de 4
  Dado ST-07 con 2 bicis DISPONIBLE y P-018 DISPONIBLE batería 19 (3 vehículos DISPONIBLE, 2 reservables)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 pasa a PENDIENTE; cantidad=4; prioridad=MEDIA
  Origen: B-09

Escenario: [US-101] CA5 [CR2-W2] ST-08 con 4 reservables de semilla (25 % exacto) no genera REPONER
  Dado estado semilla: ST-08 capacidad 16 con 4 reservables (B-056 a B-059; B-060 AVERIADO; P-019 y P-020 con batería baja), 25 % exacto
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas REPONER de ST-08 creadas=0
  Origen: B-10

Escenario: [US-101] CA6 [CR2-W2] ST-08 con B-056 RESERVADO por u1 genera REPONER de 5
  Dado ST-08 capacidad 16 con 3 reservables (B-056 RESERVADO por u1)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-08 pasa a PENDIENTE; cantidad=5; prioridad=MEDIA
  Origen: B-11

Escenario: [US-101] CA7 [CR2-W2] ST-03 con 3 reservables (25 % = 3,5) genera REPONER de 4
  Dado ST-03 capacidad 14 (25 % = 3,5) con 3 reservables
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-03 pasa a PENDIENTE; cantidad=4; prioridad=MEDIA
  Origen: B-12

Escenario: [US-101] CA8 [CR2-W2] ST-03 con 4 reservables (25 % = 3,5) no genera REPONER
  Dado ST-03 capacidad 14 (25 % = 3,5) con 4 reservables
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas REPONER de ST-03 creadas=0
  Origen: B-13

## [US-102] Crear tareas RETIRAR donde sobran vehículos
Épica: CR2 | Cubre: CR2-W2, CR2-W3 | Estimación: M | Depende de: nucleo | Change: cr2-generar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-090
Como OPERARIO quiero una tarea RETIRAR cuando los docks libres de una estación bajan del 10 % de su capacidad para saber cuántos vehículos sacar.

Escenario: [US-102] CA1 [CR2-W3] ST-02 con 13 presentes genera RETIRAR de 3
  Dado ST-02 capacidad 14 con 13 vehículos presentes, 1 dock libre
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-02 pasa a PENDIENTE; cantidad=3; prioridad=MEDIA
  Origen: B-14

Escenario: [US-102] CA2 [CR2-W3] ST-01 de semilla con 2 docks libres (12,5 %) no genera RETIRAR
  Dado estado semilla: ST-01 capacidad 16 con 14 presentes, 2 docks libres (12,5 %)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas RETIRAR de ST-01 creadas=0
  Origen: B-15

Escenario: [US-102] CA3 [CR2-W3] ST-01 con 15 presentes genera RETIRAR de 3
  Dado ST-01 capacidad 16 con 15 presentes, 1 dock libre
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-01 pasa a PENDIENTE; cantidad=3; prioridad=MEDIA
  Origen: B-16

Escenario: [US-102] CA4 [CR2-W3] ST-06 con 16 presentes genera RETIRAR de 4 con prioridad ALTA
  Dado ST-06 capacidad 16 con 16 presentes, 0 docks libres
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-06 pasa a PENDIENTE; cantidad=4; prioridad=ALTA
  Origen: B-17

Escenario: [US-102] CA5 [CR2-W3] ST-07 con 11 presentes (10 % = 1,2) genera RETIRAR de 2
  Dado ST-07 capacidad 12 con 11 presentes, 1 dock libre (10 % = 1,2)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-07 pasa a PENDIENTE; cantidad=2; prioridad=MEDIA
  Origen: B-18

Escenario: [US-102] CA6 [CR2-W3] ST-03 de semilla con 2 docks libres (10 % = 1,4) no genera RETIRAR
  Dado estado semilla: ST-03 capacidad 14 con 12 presentes, 2 docks libres (10 % = 1,4)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas RETIRAR de ST-03 creadas=0
  Origen: B-19

Escenario: [US-102] CA7 [CR2-W2] ST-07 con 12 AVERIADO genera REPONER de 6 y RETIRAR de 3
  Dado ST-07 capacidad 12 con 12 presentes, todos AVERIADO (0 reservables, 0 docks libres)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 pasa a PENDIENTE; cantidad=6; prioridad=ALTA; tarea RETIRAR ST-07 pasa a PENDIENTE; cantidad=3; prioridad=ALTA
  Origen: B-84

Escenario: [US-102] CA8 [CR2-W3] ST-07 con 12 AVERIADO genera RETIRAR de 3 y REPONER de 6
  Dado ST-07 capacidad 12 con 12 presentes, todos AVERIADO (0 reservables, 0 docks libres)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-07 pasa a PENDIENTE; cantidad=3; prioridad=ALTA; tarea REPONER ST-07 pasa a PENDIENTE; cantidad=6; prioridad=ALTA
  Origen: B-85

## [US-103] Crear tareas RECOGER y RECARGAR por vehículo
Épica: CR2 | Cubre: CR2-W4 | Estimación: M | Depende de: nucleo | Change: cr2-generar-vehiculos | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-091
Como OPERARIO quiero una tarea por cada vehículo tirado y por cada patinete con batería baja para saber qué recoger y qué recargar.

Escenario: [US-103] CA1 [CR2-W4] P-018 con batería 19 en ST-07 genera RECARGAR
  Dado estado semilla: P-018 DISPONIBLE en ST-07, batería 19
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECARGAR P-018 pasa a PENDIENTE; estacionId=ST-07; prioridad=BAJA
  Origen: B-20

Escenario: [US-103] CA2 [CR2-W4] P-017 con batería 20 (límite) no genera RECARGAR
  Dado estado semilla: P-017 DISPONIBLE en ST-06, batería 20 (límite)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas RECARGAR de P-017 creadas=0
  Origen: B-21

Escenario: [US-103] CA3 [CR2-W4] P-020 con batería 5 en ST-08 genera RECARGAR
  Dado estado semilla: P-020 DISPONIBLE en ST-08, batería 5
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECARGAR P-020 pasa a PENDIENTE; estacionId=ST-08; prioridad=BAJA
  Origen: B-22

Escenario: [US-103] CA4 [CR2-W4] P-018 AVERIADO con batería 19 no genera RECARGAR
  Dado P-018 AVERIADO en ST-07 (incidencia GRAVE de FRENOS), batería 19
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas RECARGAR de P-018 creadas=0
  Origen: B-23

Escenario: [US-103] CA5 [CR2-W4] P-003 FUERA_DE_ESTACION en Z-01 genera RECOGER sin estación
  Dado P-003 FUERA_DE_ESTACION en Z-01
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECOGER P-003 pasa a PENDIENTE; estacionId=null; prioridad=BAJA
  Origen: B-24

Escenario: [US-103] CA6 [CR2-W4] P-003 y P-004 FUERA_DE_ESTACION generan 2 RECOGER
  Dado P-003 y P-004 FUERA_DE_ESTACION en Z-01 y Z-03
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas RECOGER creadas=2 (P-003, P-004)
  Origen: B-25

Escenario: [US-103] CA7 [CR2-W4] P-003 AVERIADO en Z-01 no genera RECOGER
  Dado P-003 AVERIADO con zonaId Z-01 y estacionId null
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas RECOGER de P-003 creadas=0
  Origen: B-26

Escenario: [US-103] CA8 [CR2-W4] P-003 FUERA_DE_ESTACION con batería 5 genera RECOGER y no RECARGAR
  Dado P-003 FUERA_DE_ESTACION en Z-01, batería 5
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECOGER P-003 pasa a PENDIENTE; tareas RECARGAR de P-003 creadas=0
  Origen: B-27

## [US-104] No duplicar tareas abiertas al ejecutar el proceso otra vez
Épica: CR2 | Cubre: CR2-W5 | Estimación: M | Depende de: cr2-generar, cr2-generar-vehiculos | Change: cr2-idempotencia | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-092
Como OPERARIO quiero que ejecutar el proceso varias veces no repita tareas para no ver la cola llena de duplicados.

Escenario: [US-104] CA1 [CR2-W5] dos ejecuciones seguidas dejan 1 REPONER abierta en ST-07
  Dado ST-07 con 2 reservables
  Cuando u4 hace POST /api/rebalanceo/ejecutar dos veces seguidas (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas REPONER ST-07 abiertas=1
  Origen: B-28

Escenario: [US-104] CA2 [CR2-W5] dos ejecuciones seguidas con la semilla dejan 3 RECARGAR abiertas
  Dado estado semilla
  Cuando u4 hace POST /api/rebalanceo/ejecutar dos veces seguidas (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas RECARGAR abiertas=3 (P-018, P-019, P-020)
  Origen: B-29

Escenario: [US-104] CA3 [CR2-W5] una REPONER ASIGNADA a u4 no se duplica ni se toca
  Dado ST-07 con 2 reservables; tarea REPONER ST-07 ASIGNADA a u4
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas REPONER ST-07 abiertas=1; tarea REPONER ST-07 sigue ASIGNADA
  Origen: B-30

Escenario: [US-104] CA4 [CR2-W5] una REPONER anterior HECHA permite crear una nueva de 5
  Dado ST-07 con 1 reservable; tarea REPONER ST-07 anterior HECHA (completada con 1 vehículo, cantidad era 6)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 nueva pasa a PENDIENTE; cantidad=5; prioridad=MEDIA
  Origen: B-31

Escenario: [US-104] CA5 [CR2-W5] una RECOGER PENDIENTE de P-003 no se duplica
  Dado P-003 FUERA_DE_ESTACION en Z-01; tarea RECOGER P-003 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas RECOGER P-003 abiertas=1
  Origen: B-32

Escenario: [US-104] CA6 [CR2-W5] ST-07 y ST-08 generan una REPONER cada una
  Dado ST-07 con 2 reservables y ST-08 con 3 reservables
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas REPONER creadas=2 (ST-07 cantidad=4, ST-08 cantidad=5)
  Origen: B-33

## [US-105] Mantener una tarea abierta o reabrir tras CANCELADA según el tipo
Épica: CR2 | Cubre: CR2-W5 | Estimación: M | Depende de: cr2-generar | Change: cr2-idempotencia | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-092
Como OPERARIO quiero que una tarea cancelada no bloquee otra nueva y que una pendiente conserve sus datos para que la cola sea fiable.

Escenario: [US-105] CA1 [CR2-W5] una REPONER anterior CANCELADA permite crear una nueva de 4
  Dado ST-07 con 2 reservables; tarea REPONER ST-07 anterior CANCELADA
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 nueva pasa a PENDIENTE; cantidad=4; prioridad=MEDIA
  Origen: B-86

Escenario: [US-105] CA2 [CR2-W5] la REPONER PENDIENTE conserva cantidad 4 aunque ST-07 baje a 0 reservables
  Dado ST-07 con 0 reservables; tarea REPONER ST-07 PENDIENTE creada con cantidad=4 y prioridad=MEDIA (cuando tenía 2 reservables)
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tareas REPONER ST-07 abiertas=1; tarea REPONER ST-07 sigue PENDIENTE con cantidad=4; prioridad=MEDIA
  Origen: B-87

Escenario: [US-105] CA3 [CR2-W5] ST-07 con 12 AVERIADO y REPONER pendiente solo añade RETIRAR
  Dado ST-07 capacidad 12 con 12 presentes, todos AVERIADO; tarea REPONER ST-07 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-07 pasa a PENDIENTE; tareas REPONER ST-07 abiertas=1; tareas RETIRAR ST-07 abiertas=1
  Origen: B-88

## [US-106] Asignar prioridad a las tareas según la urgencia
Épica: CR2 | Cubre: CR2-W6 | Estimación: M | Depende de: cr2-generar, cr2-generar-vehiculos | Change: cr2-prioridad | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: -
Como OPERARIO quiero que cada tarea lleve una prioridad para atender antes lo más urgente.

Escenario: [US-106] CA1 [CR2-W6] ST-07 con 0 reservables genera REPONER con prioridad ALTA
  Dado ST-07 capacidad 12 con 0 reservables
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 pasa a PENDIENTE; prioridad=ALTA
  Origen: B-34

Escenario: [US-106] CA2 [CR2-W6] ST-07 con 1 reservable genera REPONER con prioridad MEDIA
  Dado ST-07 capacidad 12 con 1 reservable
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 pasa a PENDIENTE; prioridad=MEDIA
  Origen: B-35

Escenario: [US-106] CA3 [CR2-W6] ST-06 con 0 docks libres genera RETIRAR con prioridad ALTA
  Dado ST-06 capacidad 16 con 16 presentes, 0 docks libres
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-06 pasa a PENDIENTE; prioridad=ALTA
  Origen: B-36

Escenario: [US-106] CA4 [CR2-W6] ST-02 con 1 dock libre genera RETIRAR con prioridad MEDIA
  Dado ST-02 capacidad 14 con 13 presentes, 1 dock libre
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-02 pasa a PENDIENTE; prioridad=MEDIA
  Origen: B-37

Escenario: [US-106] CA5 [CR2-W6] RECOGER y RECARGAR llevan prioridad BAJA
  Dado P-003 FUERA_DE_ESTACION en Z-01 y P-018 batería 19
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECOGER P-003 prioridad=BAJA; tarea RECARGAR P-018 prioridad=BAJA
  Origen: B-38

## [US-107] Consultar la cola de tareas ordenada por urgencia
Épica: CR2 | Cubre: CR2-W6 | Estimación: M | Depende de: cr2-generar, cr2-generar-vehiculos | Change: cr2-prioridad | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-093
Como OPERARIO quiero ver la cola ordenada por prioridad y antigüedad para empezar por lo más urgente.

Escenario: [US-107] CA1 [CR2-W6] la cola ordena ALTA, MEDIA y BAJA
  Dado tareas PENDIENTE: RECARGAR P-018 creada 09:00, RETIRAR ST-02 creada 09:05, REPONER ST-07 (0 reservables) creada 09:10
  Cuando u4 hace GET /api/tareas
  Entonces responde 200 y orden=REPONER ST-07 (ALTA), RETIRAR ST-02 (MEDIA), RECARGAR P-018 (BAJA)
  Origen: B-39

Escenario: [US-107] CA2 [CR2-W6] con la misma prioridad MEDIA va primero la más antigua
  Dado tareas PENDIENTE MEDIA: RETIRAR ST-02 creada 09:00, REPONER ST-07 (1 reservable) creada 09:05
  Cuando u4 hace GET /api/tareas
  Entonces responde 200 y orden=RETIRAR ST-02, REPONER ST-07
  Origen: B-40

Escenario: [US-107] CA3 [CR2-W6] u1 no puede ver la cola de tareas
  Dado tarea REPONER ST-07 PENDIENTE; u1 USUARIO
  Cuando u1 hace GET /api/tareas
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-89

Escenario: [US-107] CA4 [CR2-W6] u5 GESTOR no puede ver la cola de tareas
  Dado tarea REPONER ST-07 PENDIENTE; u5 GESTOR
  Cuando u5 hace GET /api/tareas
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-90

Escenario: [US-107] CA5 [CR2-W6] con el mismo creadaEn va primero la tarea de menor id
  Dado estado semilla tras ejecutar el proceso una vez: RECARGAR P-018, P-019 y P-020 PENDIENTE BAJA con el mismo creadaEn 09:00
  Cuando u4 hace GET /api/tareas
  Entonces responde 200 y orden=tarea de menor id primero entre las de igual creadaEn
  Origen: B-91

Escenario: [US-107] CA6 [CR2-W6] la cola no incluye las tareas HECHA ni CANCELADA
  Dado tarea REPONER ST-07 PENDIENTE; tarea RETIRAR ST-02 ASIGNADA; tarea RECARGAR P-018 HECHA; tarea RECOGER P-003 CANCELADA
  Cuando u4 hace GET /api/tareas
  Entonces responde 200 con total=2 y tareas REPONER ST-07 (PENDIENTE) y RETIRAR ST-02 (ASIGNADA); no aparecen RECARGAR P-018 (HECHA) ni RECOGER P-003 (CANCELADA)
  Origen: D-111

## [US-108] Cancelar tareas pendientes cuando la condición ya no se cumple
Épica: CR2 | Cubre: CR2-W10 | Estimación: M | Depende de: cr2-generar | Change: cr2-cancelar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: -
Como OPERARIO quiero que las tareas REPONER y RETIRAR ya innecesarias se cancelen para no ir a una estación que ya está bien.

Escenario: [US-108] CA1 [CR2-W10] REPONER pendiente de ST-07 con 4 reservables pasa a CANCELADA
  Dado ST-07 con 4 reservables (supera el 25 %); tarea REPONER ST-07 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 pasa a CANCELADA
  Origen: B-63

Escenario: [US-108] CA2 [CR2-W10] REPONER pendiente de ST-07 con 3 reservables (25 % exacto) pasa a CANCELADA
  Dado ST-07 con 3 reservables (25 % exacto); tarea REPONER ST-07 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 pasa a CANCELADA
  Origen: B-64

Escenario: [US-108] CA3 [CR2-W10] REPONER pendiente de ST-07 con 2 reservables sigue PENDIENTE
  Dado ST-07 con 2 reservables; tarea REPONER ST-07 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 sigue PENDIENTE
  Origen: B-65

Escenario: [US-108] CA4 [CR2-W10] REPONER ASIGNADA de ST-07 con 6 reservables no se toca
  Dado ST-07 con 6 reservables; tarea REPONER ST-07 ASIGNADA a u4
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea REPONER ST-07 sigue ASIGNADA
  Origen: B-66

Escenario: [US-108] CA5 [CR2-W10] RETIRAR pendiente de ST-02 con 2 docks libres pasa a CANCELADA
  Dado ST-02 con 12 presentes (2 docks libres); tarea RETIRAR ST-02 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-02 pasa a CANCELADA
  Origen: B-67

Escenario: [US-108] CA6 [CR2-W10] RETIRAR pendiente de ST-02 con 1 dock libre sigue PENDIENTE
  Dado ST-02 con 13 presentes (1 dock libre); tarea RETIRAR ST-02 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RETIRAR ST-02 sigue PENDIENTE
  Origen: B-68

## [US-109] Cancelar tareas RECARGAR y RECOGER que ya no aplican
Épica: CR2 | Cubre: CR2-W10 | Estimación: M | Depende de: cr2-generar-vehiculos | Change: cr2-cancelar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-096
Como OPERARIO quiero que las tareas de vehículos ya resueltos se cancelen para no perder tiempo con ellos.

Escenario: [US-109] CA1 [CR2-W10] RECARGAR pendiente de P-018 con batería 20 pasa a CANCELADA
  Dado P-018 con batería 20; tarea RECARGAR P-018 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECARGAR P-018 pasa a CANCELADA
  Origen: B-69

Escenario: [US-109] CA2 [CR2-W10] RECARGAR ASIGNADA de P-018 con batería 100 no se toca
  Dado P-018 con batería 100; tarea RECARGAR P-018 ASIGNADA a u4
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECARGAR P-018 sigue ASIGNADA
  Origen: B-70

Escenario: [US-109] CA3 [CR2-W10] RECOGER pendiente de P-003 ya recogido pasa a CANCELADA
  Dado P-003 DISPONIBLE en ST-01 (recogido con POST /api/vehiculos/P-003/recoger); tarea RECOGER P-003 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECOGER P-003 pasa a CANCELADA
  Origen: B-71

Escenario: [US-109] CA4 [CR2-W10] RECOGER pendiente de P-003 AVERIADO pasa a CANCELADA
  Dado P-003 AVERIADO con zonaId Z-01 y estacionId null (incidencia GRAVE de FRENOS); tarea RECOGER P-003 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECOGER P-003 pasa a CANCELADA
  Origen: B-114

Escenario: [US-109] CA5 [CR2-W10] RECARGAR pendiente de P-018 AVERIADO pasa a CANCELADA
  Dado P-018 AVERIADO con batería por debajo del mínimo (incidencia GRAVE de FRENOS); tarea RECARGAR P-018 PENDIENTE
  Cuando u4 hace POST /api/rebalanceo/ejecutar (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y tarea RECARGAR P-018 pasa a CANCELADA
  Origen: D-096

## [US-110] Tomar una tarea respetando el cupo del operario
Épica: CR2 | Cubre: CR2-W7 | Estimación: M | Depende de: cr2-prioridad | Change: cr2-tomar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-093
Como OPERARIO quiero tomar tareas de la cola, hasta 3 a la vez, para organizar mi ronda.

Escenario: [US-110] CA1 [CR2-W7] u4 sin tareas toma la REPONER de ST-07
  Dado tarea REPONER ST-07 PENDIENTE; u4 con 0 tareas ASIGNADA
  Cuando u4 hace POST /api/tareas/{id}/tomar
  Entonces responde 200 y tarea REPONER ST-07 pasa a ASIGNADA; asignadaA=u4
  Origen: B-41

Escenario: [US-110] CA2 [CR2-W7] u4 con 2 tareas toma la tercera (límite)
  Dado tarea PENDIENTE; u4 con 2 tareas ASIGNADA (límite)
  Cuando u4 hace POST /api/tareas/{id}/tomar
  Entonces responde 200 y tarea pasa a ASIGNADA; asignadaA=u4; tareas ASIGNADA de u4=3
  Origen: B-42

Escenario: [US-110] CA3 [CR2-W7] u4 con 3 tareas no puede tomar una cuarta
  Dado tarea REPONER ST-07 PENDIENTE; u4 con 3 tareas ASIGNADA
  Cuando u4 hace POST /api/tareas/{id}/tomar
  Entonces responde 409 con code CUPO_OPERARIO y tarea REPONER ST-07 sigue PENDIENTE; tareas ASIGNADA de u4=3
  Origen: B-43

Escenario: [US-110] CA4 [CR2-W7] u4 con una tarea HECHA recupera cupo y toma otra
  Dado u4 con 3 tareas ASIGNADA, una de ellas completada a HECHA; otra tarea PENDIENTE
  Cuando u4 hace POST /api/tareas/{id}/tomar
  Entonces responde 200 y tarea pasa a ASIGNADA; asignadaA=u4; tareas ASIGNADA de u4=3
  Origen: B-46

## [US-111] Rechazar tomar tareas a otros roles o en estado no pendiente
Épica: CR2 | Cubre: CR2-W7 | Estimación: M | Depende de: cr2-prioridad | Change: cr2-tomar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-093
Como OPERARIO quiero que solo un operario pueda tomar tareas PENDIENTE para que nadie pise el trabajo ajeno.

Escenario: [US-111] CA1 [CR2-W7] u1 USUARIO no puede tomar una tarea
  Dado tarea REPONER ST-07 PENDIENTE; u1 USUARIO
  Cuando u1 hace POST /api/tareas/{id}/tomar
  Entonces responde 409 con code ROL_NO_AUTORIZADO y tarea REPONER ST-07 sigue PENDIENTE
  Origen: B-44

Escenario: [US-111] CA2 [CR2-W7] u5 GESTOR no puede tomar una tarea
  Dado tarea REPONER ST-07 PENDIENTE; u5 GESTOR
  Cuando u5 hace POST /api/tareas/{id}/tomar
  Entonces responde 409 con code ROL_NO_AUTORIZADO y tarea REPONER ST-07 sigue PENDIENTE
  Origen: B-45

Escenario: [US-111] CA3 [CR2-W7] u4 no puede tomar una tarea ya ASIGNADA
  Dado tarea REPONER ST-07 ASIGNADA a u4; u4 con 1 tarea ASIGNADA
  Cuando u4 hace POST /api/tareas/{id}/tomar
  Entonces responde 409 con code TRANSICION_INVALIDA y tarea REPONER ST-07 sigue ASIGNADA
  Origen: B-92

Escenario: [US-111] CA4 [CR2-W7] u4 no puede tomar una tarea HECHA
  Dado tarea REPONER ST-07 HECHA; u4 con 0 tareas ASIGNADA
  Cuando u4 hace POST /api/tareas/{id}/tomar
  Entonces responde 409 con code TRANSICION_INVALIDA y tarea REPONER ST-07 sigue HECHA
  Origen: B-93

Escenario: [US-111] CA5 [CR2-W7] u4 no puede tomar una tarea CANCELADA
  Dado tarea REPONER ST-07 CANCELADA; u4 con 0 tareas ASIGNADA
  Cuando u4 hace POST /api/tareas/{id}/tomar
  Entonces responde 409 con code TRANSICION_INVALIDA y tarea REPONER ST-07 sigue CANCELADA
  Origen: B-94

## [US-112] Completar REPONER moviendo vehículos a la estación
Épica: CR2 | Cubre: CR2-W8, CR2-W9 | Estimación: M | Depende de: cr2-tomar | Change: cr2-completar-reponer | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-090, D-094, D-095
Como OPERARIO quiero completar una tarea REPONER indicando de dónde saco los vehículos para dejar la estación abastecida.

Escenario: [US-112] CA1 [CR2-W8] u4 completa REPONER de ST-07 con 4 bicis de ST-01
  Dado tarea REPONER ST-07 ASIGNADA a u4 (cantidad 4); ST-07 con 2 vehículos presentes; ST-01 con 10 bicis (B-001 a B-010)
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001, B-002, B-003, B-004]}
  Entonces responde 200 y tarea REPONER ST-07 pasa a HECHA; ST-07 presentes=6; ST-01 bicis=6; B-001 sigue DISPONIBLE
  Origen: B-47

Escenario: [US-112] CA2 [CR2-W8] ST-07 con 11 presentes no admite 2 vehículos
  Dado tarea REPONER ST-07 ASIGNADA a u4; ST-07 con 11 vehículos presentes
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001, B-002]}
  Entonces responde 409 con code ESTACION_LLENA y tarea REPONER ST-07 sigue ASIGNADA; ST-07 presentes=11; B-001 sigue DISPONIBLE en ST-01
  Origen: B-48

Escenario: [US-112] CA3 [CR2-W8] ST-07 con 11 presentes admite 1 vehículo (límite)
  Dado tarea REPONER ST-07 ASIGNADA a u4; ST-07 con 11 vehículos presentes (límite, 1 dock libre)
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]}
  Entonces responde 200 y tarea REPONER ST-07 pasa a HECHA; ST-07 presentes=12
  Origen: B-49

Escenario: [US-112] CA4 [CR2-W9] u4 completa REPONER con 1 vehículo aunque la cantidad sea 4
  Dado tarea REPONER ST-07 ASIGNADA a u4 (cantidad 4); ST-07 con 2 vehículos presentes
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]}
  Entonces responde 200 y tarea REPONER ST-07 pasa a HECHA; ST-07 presentes=3
  Origen: B-59

Escenario: [US-112] CA5 [CR2-W9] u4 completa REPONER de cantidad 6 con 3 vehículos
  Dado tarea REPONER ST-07 ASIGNADA a u4 (cantidad 6, ST-07 con 0 reservables); ST-07 con 2 vehículos presentes
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001, B-002, B-003]}
  Entonces responde 200 y tarea REPONER ST-07 pasa a HECHA; ST-07 presentes=5
  Origen: B-113

## [US-113] Validar los vehículos al completar REPONER
Épica: CR2 | Cubre: CR2-W8, CR2-W9 | Estimación: M | Depende de: cr2-tomar | Change: cr2-completar-reponer | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-094, D-095
Como OPERARIO quiero que el sistema rechace listas de vehículos inválidas para no dejar la estación en un estado incoherente.

Escenario: [US-113] CA1 [CR2-W9] completar REPONER sin vehículos da VEHICULOS_INSUFICIENTES
  Dado tarea REPONER ST-07 ASIGNADA a u4
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: []}
  Entonces responde 409 con code VEHICULOS_INSUFICIENTES y tarea REPONER ST-07 sigue ASIGNADA
  Origen: B-57

Escenario: [US-113] CA2 [CR2-W8] completar REPONER sin vehículos y con ST-07 llena da VEHICULOS_INSUFICIENTES
  Dado tarea REPONER ST-07 ASIGNADA a u4; ST-07 con 12 presentes (0 docks libres)
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: []}
  Entonces responde 409 con code VEHICULOS_INSUFICIENTES y tarea REPONER ST-07 sigue ASIGNADA
  Origen: B-102

Escenario: [US-113] CA3 [CR2-W8] B-060 AVERIADO no se puede llevar a ST-07
  Dado tarea REPONER ST-07 ASIGNADA a u4; B-060 AVERIADO en ST-08
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-08, vehiculoIds: [B-060]}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y tarea REPONER ST-07 sigue ASIGNADA; B-060 sigue AVERIADO
  Origen: B-50

Escenario: [US-113] CA4 [CR2-W8] B-060 AVERIADO junto a B-056 DISPONIBLE rechaza toda la lista
  Dado tarea REPONER ST-07 ASIGNADA a u4; ST-07 con 11 presentes (1 dock libre); B-060 AVERIADO y B-056 DISPONIBLE en ST-08
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-08, vehiculoIds: [B-060, B-056]}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y tarea REPONER ST-07 sigue ASIGNADA; ST-07 presentes=11
  Origen: B-103

Escenario: [US-113] CA5 [CR2-W8] B-056 RESERVADO por u1 no se puede llevar a ST-07
  Dado tarea REPONER ST-07 ASIGNADA a u4; B-056 RESERVADO por u1 en ST-08
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-08, vehiculoIds: [B-056]}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y tarea REPONER ST-07 sigue ASIGNADA; B-056 sigue RESERVADO
  Origen: B-107

Escenario: [US-113] CA6 [CR2-W9] B-011 de ST-02 no está en el origen ST-01
  Dado tarea REPONER ST-07 ASIGNADA a u4; B-011 DISPONIBLE en ST-02 (no está en ST-01)
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-011]}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y tarea REPONER ST-07 sigue ASIGNADA; B-011 sigue DISPONIBLE en ST-02
  Origen: B-60

## [US-114] Completar RETIRAR moviendo vehículos fuera de la estación
Épica: CR2 | Cubre: CR2-W8, CR2-W9 | Estimación: M | Depende de: cr2-completar-reponer | Change: cr2-completar-retirar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-094, D-095
Como OPERARIO quiero completar una tarea RETIRAR indicando el destino para descongestionar la estación.

Escenario: [US-114] CA1 [CR2-W8] u4 completa RETIRAR de ST-02 con 3 bicis hacia ST-05
  Dado tarea RETIRAR ST-02 ASIGNADA a u4 (cantidad 3); ST-02 con 13 presentes; ST-05 con 8 presentes (4 docks libres)
  Cuando u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: [B-011, B-012, B-013]}
  Entonces responde 200 y tarea RETIRAR ST-02 pasa a HECHA; ST-02 presentes=10; ST-05 presentes=11; B-011 sigue DISPONIBLE
  Origen: B-51

Escenario: [US-114] CA2 [CR2-W8] ST-04 con 2 docks libres no admite 3 bicis
  Dado tarea RETIRAR ST-02 ASIGNADA a u4 (cantidad 3); ST-04 con 10 presentes (2 docks libres)
  Cuando u4 hace POST /api/tareas/{id}/completar {destinoId: ST-04, vehiculoIds: [B-011, B-012, B-013]}
  Entonces responde 409 con code ESTACION_LLENA y tarea RETIRAR ST-02 sigue ASIGNADA; ST-02 presentes=13; ST-04 presentes=10
  Origen: B-52

Escenario: [US-114] CA3 [CR2-W9] completar RETIRAR sin vehículos da VEHICULOS_INSUFICIENTES
  Dado tarea RETIRAR ST-02 ASIGNADA a u4
  Cuando u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: []}
  Entonces responde 409 con code VEHICULOS_INSUFICIENTES y tarea RETIRAR ST-02 sigue ASIGNADA
  Origen: B-58

Escenario: [US-114] CA4 [CR2-W9] ST-04 con 3 docks libres admite 3 bicis (límite)
  Dado tarea RETIRAR ST-02 ASIGNADA a u4; ST-04 con 9 presentes (3 docks libres, límite)
  Cuando u4 hace POST /api/tareas/{id}/completar {destinoId: ST-04, vehiculoIds: [B-011, B-012, B-013]}
  Entonces responde 200 y tarea RETIRAR ST-02 pasa a HECHA; ST-04 presentes=12
  Origen: B-61

Escenario: [US-114] CA5 [CR2-W9] ST-04 con 10 presentes no admite 3 bicis
  Dado tarea RETIRAR ST-02 ASIGNADA a u4; ST-04 con 10 presentes (2 docks libres)
  Cuando u4 hace POST /api/tareas/{id}/completar {destinoId: ST-04, vehiculoIds: [B-011, B-012, B-013]}
  Entonces responde 409 con code ESTACION_LLENA y tarea RETIRAR ST-02 sigue ASIGNADA; ST-04 presentes=10
  Origen: B-62

Escenario: [US-114] CA6 [CR2-W8] B-060 AVERIADO no se puede retirar de ST-08
  Dado tarea RETIRAR ST-08 ASIGNADA a u4; B-060 AVERIADO en ST-08; ST-05 con 8 presentes
  Cuando u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: [B-060]}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y tarea RETIRAR ST-08 sigue ASIGNADA; B-060 sigue AVERIADO
  Origen: B-104

Escenario: [US-114] CA7 [CR2-W8] B-011 RESERVADO por u1 no se puede retirar de ST-02
  Dado tarea RETIRAR ST-02 ASIGNADA a u4; B-011 RESERVADO por u1 en ST-02; ST-05 con 8 presentes
  Cuando u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: [B-011]}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y tarea RETIRAR ST-02 sigue ASIGNADA; B-011 sigue RESERVADO
  Origen: B-105

Escenario: [US-114] CA8 [CR2-W8] B-001 de ST-01 no está en ST-02
  Dado tarea RETIRAR ST-02 ASIGNADA a u4; B-001 DISPONIBLE en ST-01 (no está en ST-02); ST-05 con 8 presentes
  Cuando u4 hace POST /api/tareas/{id}/completar {destinoId: ST-05, vehiculoIds: [B-001]}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y tarea RETIRAR ST-02 sigue ASIGNADA; B-001 sigue DISPONIBLE en ST-01
  Origen: B-106

## [US-115] Completar RECOGER dejando el vehículo en una estación
Épica: CR2 | Cubre: CR2-W8 | Estimación: M | Depende de: cr2-completar-reponer | Change: cr2-completar-recoger | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-094
Como OPERARIO quiero completar una tarea RECOGER indicando la estación de destino para devolver el vehículo tirado al servicio.

Escenario: [US-115] CA1 [CR2-W8] u4 completa RECOGER de P-003 en ST-01
  Dado tarea RECOGER P-003 ASIGNADA a u4; P-003 FUERA_DE_ESTACION en Z-01; ST-01 con 14 presentes
  Cuando u4 hace POST /api/tareas/{id}/completar {estacionId: ST-01}
  Entonces responde 200 y tarea RECOGER P-003 pasa a HECHA; P-003 pasa a DISPONIBLE en ST-01
  Origen: B-53

Escenario: [US-115] CA2 [CR2-W8] ST-06 llena no admite a P-003
  Dado tarea RECOGER P-003 ASIGNADA a u4; P-003 FUERA_DE_ESTACION; ST-06 con 16 presentes (0 docks libres)
  Cuando u4 hace POST /api/tareas/{id}/completar {estacionId: ST-06}
  Entonces responde 409 con code ESTACION_LLENA y tarea RECOGER P-003 sigue ASIGNADA; P-003 sigue FUERA_DE_ESTACION
  Origen: B-54

Escenario: [US-115] CA3 [CR2-W8] P-003 ya recogido no se puede completar de nuevo
  Dado tarea RECOGER P-003 ASIGNADA a u4; P-003 ya DISPONIBLE en ST-01 (recogido antes con POST /api/vehiculos/P-003/recoger)
  Cuando u4 hace POST /api/tareas/{id}/completar {estacionId: ST-01}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y tarea RECOGER P-003 sigue ASIGNADA
  Origen: B-55

Escenario: [US-115] CA4 [CR2-W8] u4 completa RECOGER a las 22:30 fuera de horario
  Dado tarea RECOGER P-003 ASIGNADA a u4; P-003 FUERA_DE_ESTACION en Z-01; ST-01 con 14 presentes; reloj 22:30
  Cuando u4 hace POST /api/tareas/{id}/completar {estacionId: ST-01} (X-Reloj 2026-12-01T22:30)
  Entonces responde 200 y tarea RECOGER P-003 pasa a HECHA; P-003 pasa a DISPONIBLE en ST-01
  Origen: B-108

Escenario: [US-115] CA5 [CR2-W8] estacionId ST-99 inexistente da NO_ENCONTRADO
  Dado tarea RECOGER P-003 ASIGNADA a u4; P-003 FUERA_DE_ESTACION en Z-01
  Cuando u4 hace POST /api/tareas/{id}/completar {estacionId: ST-99}
  Entonces responde 404 con code NO_ENCONTRADO y tarea RECOGER P-003 sigue ASIGNADA; P-003 sigue FUERA_DE_ESTACION
  Origen: B-109

Escenario: [US-115] CA6 [CR2-W8] completar RECOGER sin estacionId da PARAMETRO_INVALIDO
  Dado tarea RECOGER P-003 ASIGNADA a u4; P-003 FUERA_DE_ESTACION en Z-01
  Cuando u4 hace POST /api/tareas/{id}/completar {}
  Entonces responde 422 con code PARAMETRO_INVALIDO y tarea RECOGER P-003 sigue ASIGNADA
  Origen: B-110

Escenario: [US-115] CA7 [CR2-W8] ST-09 inactiva no admite a P-003
  Dado tarea RECOGER P-003 ASIGNADA a u4; P-003 FUERA_DE_ESTACION en Z-01; ST-09 activa=false
  Cuando u4 hace POST /api/tareas/{id}/completar {estacionId: ST-09}
  Entonces responde 409 con code ESTACION_NO_OPERATIVA y tarea RECOGER P-003 sigue ASIGNADA; P-003 sigue FUERA_DE_ESTACION
  Origen: B-111

Escenario: [US-115] CA8 [CR2-W8] P-003 ya DISPONIBLE gana VEHICULO_NO_DISPONIBLE sobre ST-06 llena
  Dado tarea RECOGER P-003 ASIGNADA a u4; P-003 ya DISPONIBLE en ST-01; ST-06 con 16 presentes (0 docks libres)
  Cuando u4 hace POST /api/tareas/{id}/completar {estacionId: ST-06}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y tarea RECOGER P-003 sigue ASIGNADA
  Origen: B-112

## [US-116] Completar RECARGAR y rechazar actores o estados no válidos al completar
Épica: CR2 | Cubre: CR2-W8 | Estimación: M | Depende de: cr2-completar-reponer | Change: cr2-completar-recargar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-094
Como OPERARIO quiero completar una tarea RECARGAR y que solo el operario asignado pueda completar tareas ASIGNADAS.

Escenario: [US-116] CA1 [CR2-W8] u4 completa RECARGAR de P-018 y la batería queda en 100
  Dado tarea RECARGAR P-018 ASIGNADA a u4; P-018 DISPONIBLE en ST-07, batería 19
  Cuando u4 hace POST /api/tareas/{id}/completar
  Entonces responde 200 y tarea RECARGAR P-018 pasa a HECHA; P-018 bateria=100; P-018 sigue DISPONIBLE
  Origen: B-56

Escenario: [US-116] CA2 [CR2-W8] u1 USUARIO no puede completar una tarea
  Dado tarea REPONER ST-07 ASIGNADA a u4; u1 USUARIO
  Cuando u1 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y tarea REPONER ST-07 sigue ASIGNADA; B-001 sigue DISPONIBLE en ST-01
  Origen: B-95

Escenario: [US-116] CA3 [CR2-W8] u5 GESTOR no puede completar una tarea
  Dado tarea REPONER ST-07 ASIGNADA a u4; u5 GESTOR
  Cuando u5 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y tarea REPONER ST-07 sigue ASIGNADA
  Origen: B-96

Escenario: [US-116] CA4 [CR2-W8] otro OPERARIO no puede completar la tarea de u4
  Dado tarea REPONER ST-07 ASIGNADA a un OPERARIO distinto del actor
  Cuando un OPERARIO hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y tarea REPONER ST-07 sigue ASIGNADA
  Origen: B-97

Escenario: [US-116] CA5 [CR2-W8] u4 no puede completar una tarea PENDIENTE sin tomar
  Dado tarea REPONER ST-07 PENDIENTE (sin tomar)
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]}
  Entonces responde 409 con code TRANSICION_INVALIDA y tarea REPONER ST-07 sigue PENDIENTE
  Origen: B-98

Escenario: [US-116] CA6 [CR2-W8] u4 no puede completar una tarea HECHA
  Dado tarea REPONER ST-07 HECHA
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]}
  Entonces responde 409 con code TRANSICION_INVALIDA y tarea REPONER ST-07 sigue HECHA
  Origen: B-99

Escenario: [US-116] CA7 [CR2-W8] u4 no puede completar una tarea CANCELADA
  Dado tarea REPONER ST-07 CANCELADA
  Cuando u4 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-001]}
  Entonces responde 409 con code TRANSICION_INVALIDA y tarea REPONER ST-07 sigue CANCELADA
  Origen: B-100

Escenario: [US-116] CA8 [CR2-W8] u1 con lista vacía recibe ROL_NO_AUTORIZADO antes que VEHICULOS_INSUFICIENTES
  Dado tarea REPONER ST-07 ASIGNADA a u4; u1 USUARIO
  Cuando u1 hace POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: []}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y tarea REPONER ST-07 sigue ASIGNADA
  Origen: B-101

## [US-117] Ver como reservable un patinete recargado
Épica: E1 | Cubre: E1-R6 | Estimación: S | Depende de: cr2-completar-reponer | Change: cr2-completar-recargar | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-005
Como USUARIO quiero que el listado marque la batería baja con el umbral compartido y que un patinete recargado vuelva a ser reservable.

Escenario: [US-117] CA1 [E1-R6] P-018 con batería 19 no es reservable
  Dado estado semilla: P-018 DISPONIBLE en ST-07, batería 19
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07
  Entonces responde 200 y P-018 reservable=false; P-018 bateriaBaja=true
  Origen: B-77

Escenario: [US-117] CA2 [E1-R6] P-017 con batería 20 (límite) es reservable
  Dado estado semilla: P-017 DISPONIBLE en ST-06, batería 20 (límite)
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06
  Entonces responde 200 y P-017 reservable=true; P-017 bateriaBaja=false
  Origen: B-78

Escenario: [US-117] CA3 [E1-R6] P-018 recargado con batería 100 vuelve a ser reservable
  Dado tarea RECARGAR P-018 completada (HECHA): P-018 con batería 100 en ST-07
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07
  Entonces responde 200 y P-018 reservable=true; P-018 bateriaBaja=false
  Origen: B-79

## [US-118] Ver los KPI de tareas en el panel
Épica: CR2 | Cubre: CR2-W11 | Estimación: M | Depende de: cr2-completar-reponer | Change: cr2-panel | Capacidad: incidencias | Estado-CR: NUEVA
Decisiones: D-096
Como GESTOR quiero ver cuántas tareas hay abiertas y cuánto se tarda en resolverlas para valorar el servicio.

Escenario: [US-118] CA1 [CR2-W11] el panel muestra 3 tareas abiertas tras ejecutar el proceso con la semilla
  Dado estado semilla tras ejecutar el proceso una vez: 3 tareas PENDIENTE (RECARGAR P-018, P-019, P-020)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 y KPI Tareas abiertas=3
  Origen: B-72

Escenario: [US-118] CA2 [CR2-W11] las tareas HECHA y CANCELADA no cuentan como abiertas
  Dado 1 tarea PENDIENTE, 2 ASIGNADA, 1 HECHA, 1 CANCELADA
  Cuando u5 hace GET /api/panel
  Entonces responde 200 y KPI Tareas abiertas=3
  Origen: B-73

Escenario: [US-118] CA3 [CR2-W11] tiempo medio de 30, 60 y 90 minutos es 60
  Dado 3 tareas HECHA en los últimos 7 días con 30, 60 y 90 minutos entre creadaEn y hechaEn
  Cuando u5 hace GET /api/panel
  Entonces responde 200 y KPI Tiempo medio de resolución=60 minutos
  Origen: B-74

Escenario: [US-118] CA4 [CR2-W11] una tarea HECHA hace 8 días queda fuera de la ventana
  Dado tarea HECHA hace 6 días con 30 min y tarea HECHA hace 8 días con 90 min
  Cuando u5 hace GET /api/panel
  Entonces responde 200 y KPI Tiempo medio de resolución=30 minutos
  Origen: B-75

Escenario: [US-118] CA5 [CR2-W11] tiempo medio de tareas completadas a las 09:30 y 10:00 es 45
  Dado tareas HECHA creadas por el proceso ejecutado el 2026-12-01 09:00 y completadas a las 09:30 y 10:00
  Cuando u5 hace GET /api/panel (X-Reloj 2026-12-01T10:00)
  Entonces responde 200 y KPI Tiempo medio de resolución=45 minutos
  Origen: B-76

Escenario: [US-118] CA6 [CR2-W11] sin tareas HECHA el tiempo medio es 0
  Dado ninguna tarea HECHA en los últimos 7 días
  Cuando u5 hace GET /api/panel
  Entonces responde 200 y KPI Tiempo medio de resolución=0 minutos
  Origen: B-115

Escenario: [US-118] CA7 [CR2-W11] 30 min 01 s se redondea a 31 minutos
  Dado 1 tarea HECHA con 30 min 01 s entre creadaEn y hechaEn
  Cuando u5 hace GET /api/panel
  Entonces responde 200 y KPI Tiempo medio de resolución=31 minutos
  Origen: B-116

Escenario: [US-118] CA8 [CR2-W11] una tarea HECHA hace 169 h queda fuera de la ventana de 7 días
  Dado reloj 2026-12-01 09:00; tarea HECHA hace 167 h con 60 min y tarea HECHA hace 169 h con 120 min
  Cuando u5 hace GET /api/panel (X-Reloj 2026-12-01T09:00)
  Entonces responde 200 y KPI Tiempo medio de resolución=60 minutos
  Origen: B-117

## Pendiente
- No hay change cr2-web: la épica tiene el wireframe "Mis tareas", pero la tabla aprobada no trae filas de pantalla, y no se inventan escenarios. Si se quiere, hay que añadir casos de web (cola vacía, qué ve u1 o u5) y generar después cr2-web, que dependería de todos los changes de API.
- Los changes dependen solo de nucleo (el único existente). Las dependencias con los changes de E1, E4 y CR1 (vehículos, FUERA_DE_ESTACION, panel) no se pueden nombrar porque aún no hay historias de esas épicas; añadirlas cuando existan.
- Los escenarios con rol y orden de validación (B-101, B-112, B-56 con completar sin cuerpo) se copian tal cual de la tabla. Los huecos señalados por los analistas siguen abiertos.
- La capacidad "estaciones" se usa para todo el rebalanceo porque la lista de capacidades no incluye "tareas"; US-118 usa "incidencias" por ser el panel de E4.
- US-117 lleva Épica E1 porque cubre E1-R6 (SIN_CAMBIO) y se añade como NUEVA en el change cr2-completar-recargar; no hay historia E1 previa que marcar.

## Cobertura
| fila de requisitos | historia, escenario |
|---|---|
| CR2-W1 B-01 | US-100 CA1 |
| CR2-W1 B-02 | US-100 CA2 |
| CR2-W1 B-03 | US-100 CA3 |
| CR2-W1 B-04 | US-100 CA4 |
| CR2-W1 B-80 | US-100 CA5 |
| CR2-W1 B-81 | US-100 CA6 |
| CR2-W1 B-82 | US-100 CA7 |
| CR2-W1 B-83 | US-100 CA8 |
| CR2-W10 B-63 | US-108 CA1 |
| CR2-W10 B-64 | US-108 CA2 |
| CR2-W10 B-65 | US-108 CA3 |
| CR2-W10 B-66 | US-108 CA4 |
| CR2-W10 B-67 | US-108 CA5 |
| CR2-W10 B-68 | US-108 CA6 |
| CR2-W10 B-69 | US-109 CA1 |
| CR2-W10 B-70 | US-109 CA2 |
| CR2-W10 B-71 | US-109 CA3 |
| CR2-W10 B-114 | US-109 CA4 |
| CR2-W10 D-096 | US-109 CA5 (decisión, no caso de analista) |
| CR2-W11 B-72 | US-118 CA1 |
| CR2-W11 B-73 | US-118 CA2 |
| CR2-W11 B-74 | US-118 CA3 |
| CR2-W11 B-75 | US-118 CA4 |
| CR2-W11 B-76 | US-118 CA5 |
| CR2-W11 B-115 | US-118 CA6 |
| CR2-W11 B-116 | US-118 CA7 |
| CR2-W11 B-117 | US-118 CA8 |
| CR2-W2 B-06 | US-101 CA1 |
| CR2-W2 B-07 | US-101 CA2 |
| CR2-W2 B-08 | US-101 CA3 |
| CR2-W2 B-09 | US-101 CA4 |
| CR2-W2 B-10 | US-101 CA5 |
| CR2-W2 B-11 | US-101 CA6 |
| CR2-W2 B-12 | US-101 CA7 |
| CR2-W2 B-13 | US-101 CA8 |
| CR2-W2 B-84 | US-102 CA7 |
| CR2-W3 B-14 | US-102 CA1 |
| CR2-W3 B-15 | US-102 CA2 |
| CR2-W3 B-16 | US-102 CA3 |
| CR2-W3 B-17 | US-102 CA4 |
| CR2-W3 B-18 | US-102 CA5 |
| CR2-W3 B-19 | US-102 CA6 |
| CR2-W3 B-85 | US-102 CA8 |
| CR2-W4 B-20 | US-103 CA1 |
| CR2-W4 B-21 | US-103 CA2 |
| CR2-W4 B-22 | US-103 CA3 |
| CR2-W4 B-23 | US-103 CA4 |
| CR2-W4 B-24 | US-103 CA5 |
| CR2-W4 B-25 | US-103 CA6 |
| CR2-W4 B-26 | US-103 CA7 |
| CR2-W4 B-27 | US-103 CA8 |
| CR2-W5 B-28 | US-104 CA1 |
| CR2-W5 B-29 | US-104 CA2 |
| CR2-W5 B-30 | US-104 CA3 |
| CR2-W5 B-31 | US-104 CA4 |
| CR2-W5 B-32 | US-104 CA5 |
| CR2-W5 B-33 | US-104 CA6 |
| CR2-W5 B-86 | US-105 CA1 |
| CR2-W5 B-87 | US-105 CA2 |
| CR2-W5 B-88 | US-105 CA3 |
| CR2-W6 B-34 | US-106 CA1 |
| CR2-W6 B-35 | US-106 CA2 |
| CR2-W6 B-36 | US-106 CA3 |
| CR2-W6 B-37 | US-106 CA4 |
| CR2-W6 B-38 | US-106 CA5 |
| CR2-W6 B-39 | US-107 CA1 |
| CR2-W6 B-40 | US-107 CA2 |
| CR2-W6 B-89 | US-107 CA3 |
| CR2-W6 B-90 | US-107 CA4 |
| CR2-W6 B-91 | US-107 CA5 |
| CR2-W6 D-111 | US-107 CA6 (decisión, no caso de analista) |
| CR2-W7 B-41 | US-110 CA1 |
| CR2-W7 B-42 | US-110 CA2 |
| CR2-W7 B-43 | US-110 CA3 |
| CR2-W7 B-44 | US-111 CA1 |
| CR2-W7 B-45 | US-111 CA2 |
| CR2-W7 B-46 | US-110 CA4 |
| CR2-W7 B-92 | US-111 CA3 |
| CR2-W7 B-93 | US-111 CA4 |
| CR2-W7 B-94 | US-111 CA5 |
| CR2-W8 B-47 | US-112 CA1 |
| CR2-W8 B-48 | US-112 CA2 |
| CR2-W8 B-49 | US-112 CA3 |
| CR2-W8 B-50 | US-113 CA3 |
| CR2-W8 B-51 | US-114 CA1 |
| CR2-W8 B-52 | US-114 CA2 |
| CR2-W8 B-53 | US-115 CA1 |
| CR2-W8 B-54 | US-115 CA2 |
| CR2-W8 B-55 | US-115 CA3 |
| CR2-W8 B-56 | US-116 CA1 |
| CR2-W8 B-95 | US-116 CA2 |
| CR2-W8 B-96 | US-116 CA3 |
| CR2-W8 B-97 | US-116 CA4 |
| CR2-W8 B-98 | US-116 CA5 |
| CR2-W8 B-99 | US-116 CA6 |
| CR2-W8 B-100 | US-116 CA7 |
| CR2-W8 B-101 | US-116 CA8 |
| CR2-W8 B-102 | US-113 CA2 |
| CR2-W8 B-103 | US-113 CA4 |
| CR2-W8 B-104 | US-114 CA6 |
| CR2-W8 B-105 | US-114 CA7 |
| CR2-W8 B-106 | US-114 CA8 |
| CR2-W8 B-107 | US-113 CA5 |
| CR2-W8 B-108 | US-115 CA4 |
| CR2-W8 B-109 | US-115 CA5 |
| CR2-W8 B-110 | US-115 CA6 |
| CR2-W8 B-111 | US-115 CA7 |
| CR2-W8 B-112 | US-115 CA8 |
| CR2-W9 B-57 | US-113 CA1 |
| CR2-W9 B-58 | US-114 CA3 |
| CR2-W9 B-59 | US-112 CA4 |
| CR2-W9 B-60 | US-113 CA6 |
| CR2-W9 B-61 | US-114 CA4 |
| CR2-W9 B-62 | US-114 CA5 |
| CR2-W9 B-113 | US-112 CA5 |
| E1-R6 B-77 | US-117 CA1 |
| E1-R6 B-78 | US-117 CA2 |
| E1-R6 B-79 | US-117 CA3 |
