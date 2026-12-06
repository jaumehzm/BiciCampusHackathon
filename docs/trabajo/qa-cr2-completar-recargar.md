VEREDICTO: APROBADO

# QA cr2-completar-recargar

## CRITERIOS
Spec: 11 escenarios, 11 tests con título idéntico, sin PENDIENTE, sin tests sobrantes. Cada test comprueba status, code y valores (toBe/toEqual sobre campos concretos, más consulta SQL posterior del estado).
- [US-116] CA1 [CR2-W8] u4 completa RECARGAR de P-018 y la batería queda en 100: ok (200, estado HECHA, P-018 DISPONIBLE, bateria 100, ST-07)
- [US-116] CA2 [CR2-W8] u1 USUARIO no puede completar una tarea: ok
- [US-116] CA3 [CR2-W8] u5 GESTOR no puede completar una tarea: ok
- [US-116] CA8 [CR2-W8] u1 con lista vacía recibe ROL_NO_AUTORIZADO antes que VEHICULOS_INSUFICIENTES: ok
- [US-116] CA4 [CR2-W8] otro OPERARIO no puede completar la tarea de u4: ok
- [US-116] CA5 [CR2-W8] u4 no puede completar una tarea PENDIENTE sin tomar: ok
- [US-116] CA6 [CR2-W8] u4 no puede completar una tarea HECHA: ok
- [US-116] CA7 [CR2-W8] u4 no puede completar una tarea CANCELADA: ok
- [US-117] CA1 [E1-R6] P-018 con batería 19 no es reservable: ok
- [US-117] CA2 [E1-R6] P-017 con batería 20 (límite) es reservable: ok
- [US-117] CA3 [E1-R6] P-018 recargado con batería 100 vuelve a ser reservable: ok

## SEGURIDAD
1. zod en endpoints: ok. `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes/rebalanceo.ts` da el id con z.coerce...safeParse (líneas 67, 82). La rama RECARGAR no valida cuerpo, según design.md, que dice que se ignora.
2. SQL parametrizado: ok. El grep solo devuelve interpolaciones de listas de columnas constantes (consultas.ts, incidencias-repo.ts, tareas-repo.ts). Ninguna interpola entrada del usuario. La UPDATE de recargarBateria usa parámetros.
3. Titular y rol: ok. CA2, CA3, CA4 y CA8 están en verde (ROL_NO_AUTORIZADO). El código común (exigirOperario, puedeCompletar) va antes de la rama RECARGAR.
4. eval, new Function, child_process: vacío.
5. IA en el producto: vacío.
6. Secretos: grep de api_key, secret y password vacío. git status no muestra ningún .env.
7. Errores 500: app.ts:50 devuelve `{code:"ERROR_INTERNO", message:"Error interno"}` sin stack ni message interno.
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV es production.
9. npm audit --omit=dev: 0 vulnerabilidades. No hay dependencias nuevas en el diff.
10. Límites de entrada: express.json() sin límite explícito (app.ts:21), así que se aplica el valor por defecto de 100kb. No afecta a este change.

## HALLAZGOS
1. apps/api/src/routes/rebalanceo.ts:99-104 [BAJA]: la rama RECARGAR solo comprueba que el vehículo exista. No comprueba que la tarea tenga estacion_id ni que el vehículo sea un patinete DISPONIBLE. Es el supuesto documentado en design.md y no hay escenario que lo cubra, así que solo se anota. `recargarBateria` ya limita el UPDATE a ids P-%, por lo que una RECARGAR con un vehículo no patinete completaría la tarea sin cambiar nada.
2. Alcance: el diff solo toca rebalanceo.ts y la etiqueta de negocio.ts, conforme a tasks 1.1 a 1.4. No hay cambios de .claude/, scripts/ ni test/sistema/. Ninguna sobreconstrucción.
3. Parámetros: no hay números de negocio nuevos en la lógica. El valor 100 sale de negocio.bateriaCompletaPct.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/cr2-completar-recargar.test.ts`: Tests 11 passed (11)
- `npm run build`: sin errores (tsc --noEmit y vite build: built in 578ms)
- `npm test`: api Tests 790 passed (790); web Tests 70 passed (70); test:sistema pass 182, fail 0
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs cr2-completar-recargar`: change cr2-completar-recargar: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- `git diff main...HEAD --stat`: 2 ficheros, 8 inserciones, 2 borrados (negocio.ts, rebalanceo.ts)

## SIN VERIFICAR
- `git -C <ruta> diff` fue bloqueado por la guardia (hook), así que se usó `git diff` desde el directorio de trabajo. No afecta al resultado.
- No se ejecutó el servidor con NODE_ENV=production. Se comprobó solo por lectura de middleware.ts.
- El diff de main...HEAD solo incluye la parte ya commiteada. Los tests y la spec siguen sin trackear (untracked), según git status, y se revisaron leyendo los ficheros.
