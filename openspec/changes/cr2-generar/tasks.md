## 1. Datos y parámetros
- [x] 1.1 Añadir a `negocio.ts` umbralReponerPct y objetivoReponerPct con etiqueta [CR2-W2], y umbralRetirarPct y objetivoRetirarPct con etiqueta [CR2-W3] (valores en la spec)
- [x] 1.2 Crear la tabla `tareas` en el esquema de `db/conexion.ts` (columnas del design); la semilla no inserta tareas

## 2. Dominio
- [x] 2.1 Funciones puras en `apps/api/src/domain/rebalanceo.ts`: `tareaReponer(capacidad, reservables)` y `tareaRetirar(capacidad, docksLibres)` con comparación entera exacta, `cantidad` con techo y prioridad ALTA o MEDIA; devuelven null si no se cumple el umbral o `cantidad` <= 0
- [x] 2.2 `tareasRecargar(vehiculos)` en `rebalanceo.ts`: patinetes DISPONIBLE en estación con `bateriaBaja`, prioridad BAJA, con su `estacionId`
- [x] 2.3 `planificarTareas(estaciones, vehiculos)` en `rebalanceo.ts`: reutiliza `docksLibres` y `reservable`; solo estaciones activas; orden de creación del design

## 3. Persistencia
- [x] 3.1 `db/tareas-repo.ts`: leer estaciones activas con sus vehículos presentes, insertar una tarea PENDIENTE con `creada_en` y devolverla con id

## 4. API
- [x] 4.1 `routes/rebalanceo.ts`: POST /api/rebalanceo/ejecutar; exige X-Usuario válido (422 si falta), lanza `FUERA_DE_SERVICIO` con `dentroDeHorario(req.now)` antes de tocar la base, crea las tareas en una transacción y responde 200 `{ creadas, tareas }`
- [x] 4.2 Registrar el router en `app.ts` dentro de `/api`
