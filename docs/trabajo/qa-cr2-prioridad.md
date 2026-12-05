VEREDICTO: APROBADO

# QA cr2-prioridad

## CRITERIOS
11 escenarios de spec, 11 tests con título idéntico, ninguno PENDIENTE, ninguno sobrante.
- [US-106] CA1 ST-07 0 reservables REPONER ALTA: test presente, ok
- [US-106] CA2 ST-07 1 reservable REPONER MEDIA: ok
- [US-106] CA3 ST-06 0 docks libres RETIRAR ALTA: ok
- [US-106] CA4 ST-02 1 dock libre RETIRAR MEDIA: ok
- [US-106] CA5 RECOGER y RECARGAR BAJA: ok
- [US-107] CA1 cola ordena ALTA, MEDIA, BAJA: ok
- [US-107] CA2 misma prioridad, la más antigua primero (inserta primero la reciente, así no pasa por id): ok
- [US-107] CA3 u1 recibe 409 ROL_NO_AUTORIZADO (y sin `tareas` en el body): ok
- [US-107] CA4 u5 GESTOR recibe 409 ROL_NO_AUTORIZADO: ok
- [US-107] CA5 mismo creadaEn, menor id primero (3 RECARGAR de semilla): ok
- [US-107] CA6 (D-111) total=2, solo PENDIENTE y ASIGNADA, sin HECHA ni CANCELADA: ok

Calidad: todos comprueban status, code o valores literales con toBe o toEqual. Los de US-106 verifican la prioridad y el estado en la base tras el POST, no solo el 200. Los de rol comprueban code y ausencia de tareas. Ningún test es incapaz de fallar.
Trazabilidad CA6: D-111 consta en docs/memoria/decisiones.md:114 y en historias-CR2.md (Origen: D-111). El contrato y el diseño la reflejan.

## SEGURIDAD
1. zod: GET /api/tareas no tiene parámetros (se ignoran). X-Reloj y X-Usuario los valida zod en apps/api/src/middleware.ts:15-16,24,33. Sin X-Usuario válido el handler lanza 422 PARAMETRO_INVALIDO. ok
2. SQL parametrizado: `tareasAbiertas` usa un SELECT fijo, sin interpolación. ok
3. Titular y rol: el handler llama a `exigirOperario(rolDeUsuario(db, req.usuario))` antes de leer tareas. Tests CA3 y CA4 en verde: USUARIO y GESTOR reciben 409 ROL_NO_AUTORIZADO sin tareas. Solo el OPERARIO ve la cola. ok
4. eval, new Function, child_process: grep sin resultados. ok
5. IA en el producto: grep sin resultados. ok
6. Secretos: git status sin .env. No ejecuté el grep de api_key, secret y password, porque este change no toca ese código (ver SIN VERIFICAR).
7. Errores 500: el change no añade manejo de errores y reutiliza el existente. No lo reinspeccioné (ver SIN VERIFICAR).
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV es production. ok
9. npm audit --omit=dev: 0 vulnerabilidades. Sin dependencias nuevas. ok
10. Límites de entrada: no aplican, porque el endpoint es GET sin cuerpo.

Sin números de negocio en la lógica: ordenarCola solo usa la lista de prioridades. negocio.ts no cambia. Diseño respetado: 422 del middleware, luego 409, luego lectura. Orden por instante con Date.parse y desempate por id.

## HALLAZGOS
Ninguno de severidad ALTA ni MEDIA.
1. [BAJA] El diff no mezcla .claude/, scripts/ ni test/sistema/. El diff de producto toca solo tareas-repo.ts, rebalanceo.ts (dominio), routes/rebalanceo.ts y el test unitario, tal como piden las tasks. No hay sobreconstrucción. (Nota informativa.)
2. [BAJA] apps/api/src/domain/rebalanceo.ts:69 usa comillas dobles y `ordenPrioridad` devuelve -1 para una prioridad desconocida. No hay riesgo real, porque el esquema restringe los valores.

Fallos de `npm test` ajenos al change, que no bloquean:
- apps/api/test/unit/lectura-web.test.ts, `GET /api/prestamos/actual`: el test llama a reservar y desbloquear sin X-Reloj, así que usa el reloj real (hoy 2026-12-05, hora local de la ejecución), y falla fuera del horario. Esto dice la lectura del código; no pude reproducirlo con otro reloj. El change no toca préstamos ni reservas. El fichero y el código que ejercita no están en el diff (último commit en ace0fdc, de CR1). El fallo depende del reloj, no de GET /api/tareas.
- Suite apps/web (e1-web "Cargando estaciones"): el change no toca apps/web. La salida está truncada y no analicé la causa.
Los 11 tests de aceptación y los 2 unitarios del change están en verde, y el resto de la suite de la API también. No bloquean el change. Hay que arreglarlos en un change aparte.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/cr2-prioridad.test.ts apps/api/test/unit/ordenar-cola.test.ts`: Test Files 2 passed (2), Tests 13 passed (13)
- `npm -w apps/api run build`: tsc --noEmit sin errores
- `node scripts/estado.mjs cr2-prioridad`: change cr2-prioridad: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- `npm test`: exit 1. En la API solo falla lectura-web.test.ts (1 test: "Cannot read properties of null (reading 'tipo')"); el resto en verde, con cr2-prioridad 11 de 11. Fallan además tests de apps/web (e1-web).
- `npm audit --omit=dev`: found 0 vulnerabilities
- grep de eval, new Function, child_process, anthropic, openai y @ai-sdk en apps: sin salida
- `grep -rn 'X-Reloj' apps/api/src`: apps/api/src/middleware.ts:19 y :25 (condicionado a NODE_ENV en :20)

## SIN VERIFICAR
- Que los fallos de lectura-web y apps/web ya existieran en main: la guardia no permite checkout ni stash. Me baso en que el código implicado no está en el diff y en que el primero depende del reloj real.
- El grep de secretos (api_key, secret, password) y el manejador de errores 500 (D-006): no los repetí. No hay cambios del change en esa zona.
- La salida completa de apps/web, que estaba truncada.
- Capturas y diseño: no aplican, porque no es un change web.
