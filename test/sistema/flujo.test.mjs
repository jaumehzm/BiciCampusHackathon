// Ensayo de punta a punta con una épica ficticia (E1) sobre un repo temporal.
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';
import { escribir, node, repoTemporal } from './_util.mjs';

// gh falso para Windows: mismo comportamiento que el script sh del test de publicar, en Node.
const FAKE_GH_JS = `import { appendFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const bin = dirname(fileURLToPath(import.meta.url));
const log = join(bin, 'log.txt');
const args = process.argv.slice(2);
if (args[1] === 'list') {
  appendFileSync(log + '.list', ['gh', ...args].join(' ') + '\\n');
  process.stdout.write(readFileSync(join(bin, 'abiertas.json'), 'utf8'));
} else {
  appendFileSync(log + '.body', readFileSync(0, 'utf8'));
  appendFileSync(log, ['gh', ...args].join(' ') + '\\n');
  process.stdout.write('https://github.com/x/y/issues/1\\n');
}
`;

const CAB = '| id | regla | actor | dado | cuando | status | code | efectos | parametros | decision |\n|---|---|---|---|---|---|---|---|---|---|\n';

const EPICA = `---
title: Alquiler
phase: 1
priority: alta
size: M
---
| Id | Regla | Errores |
|---|---|---|
| **R1** | Una bici por usuario | \`YA_ALQUILADA\` |
| R2 | Bici libre | \`NO_DISPONIBLE\` |
| R3 | Saldo suficiente | \`SIN_SALDO\` |
| R4 | Se registra la hora | |
`;

const DECISIONES = `# Decisiones
- D-001 (plazo): el plazo vencido devuelve \`PLAZO_VENCIDO\`. Decide: Ana, 2026-12-01.
- D-002 (saldo) (PROPUESTA): el saldo bajo devuelve \`BATERIA_BAJA\`. Decide: pendiente.
Texto suelto con \`CODE_SUELTO\` que no cuenta.
`;

const A = `analista: A, ID: E1, reloj base: 2026-12-02 10:00 Europe/Madrid

${CAB}| A-01 | E1-R1 | usuario | ya tiene bici | POST /alquileres | 409 | \`YA_ALQUILADA\` | no alquila | - | - |
| A-02 | E1-R2 | usuario | bici libre | POST | 409 | PLAZO_VENCIDO | | - | D-001 |
| A-03 | E1-R3 | usuario | saldo 0 | POST | 402 | SIN_SALDO | | saldo=0 | - |
| A-04 | E1-R4 | sistema | alquiler ok | POST | 201 | - | guarda hora | - | - |

## Huecos
HUECOS: SÍ (1)
- E1-R3: no dice el saldo mínimo
`;

const B = `analista: B, ID: E1, reloj base: 2026-12-02 10:00 Europe/Madrid

${CAB}| B-01 | E1-R1 | Usuario | ya   tiene \`bici\` | post | 409 | YA_ALQUILADA | | Minimo = 1 | - |
| B-02 | E1-R2 | usuario | bici libre | POST | 410 | PLAZO_VENCIDO | | - | - |
| B-03 | E1-R3 | usuario | saldo 0 | POST | 402 | BATERIA_BAJA | | saldo=0 | D-002 |

## Huecos
HUECOS: SÍ (1)
- E1-R2: falta la unidad del plazo
`;

function preparar() {
  const d = repoTemporal();
  escribir(d, 'docs/epicas/E1.md', EPICA);
  assert.equal(node(d, ['scripts/epicas.mjs', '--local']).code, 0);
  escribir(d, 'docs/memoria/decisiones.md', DECISIONES);
  escribir(d, 'docs/trabajo/analisis-E1.A.md', A);
  escribir(d, 'docs/trabajo/analisis-E1.B.md', B);
  return d;
}

const leerF = (d, r) => readFileSync(join(d, r), 'utf8');

test('comparar: capas, codes inventados, embudo.json y csv', () => {
  const d = preparar();
  const r = node(d, ['scripts/comparar.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /exactas 25 %, ya decididas 25 %, al reconciliador 2 \(50 %\), codes inventados 1/);
  const e = JSON.parse(leerF(d, 'docs/trabajo/embudo-E1.json'));
  const capas = Object.fromEntries(Object.entries(e.reglas).map(([k, v]) => [k, v.capa]));
  assert.deepEqual(capas, { 'E1-R1': 'exacta', 'E1-R2': 'decidida', 'E1-R3': 'difiere', 'E1-R4': 'difiere' });
  assert.deepEqual(e.reglas['E1-R1'], { capa: 'exacta', elegidas: ['B-01'], a: ['A-01'], b: ['B-01'] });
  assert.deepEqual(e.reglas['E1-R2'], { capa: 'decidida', elegidas: ['A-02'], a: ['A-02'], b: ['B-02'] });
  assert.deepEqual(e.reglas['E1-R3'], { capa: 'difiere', elegidas: [], a: ['A-03'], b: ['B-03'] });
  assert.deepEqual(e.reglas['E1-R4'], { capa: 'difiere', elegidas: [], a: ['A-04'], b: [] });
  assert.deepEqual(e.codesInventados, ['BATERIA_BAJA']);
  node(d, ['scripts/comparar.mjs', 'E1']);
  const csv = leerF(d, 'docs/evidencias/embudo.csv').trim().split('\n');
  assert.equal(csv.length, 3);
  assert.match(csv[0], /^fecha,epica/);
  assert.match(csv[1], /,E1,completo,4,1,1,2,0,1$/);
});

test('comparar --ligero: solo B y sin A', () => {
  const d = preparar();
  const r = node(d, ['scripts/comparar.mjs', 'E1', '--ligero']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /al reconciliador 0 \(0 %\)/);
  const e = JSON.parse(leerF(d, 'docs/trabajo/embudo-E1.json'));
  assert.equal(e.ligero, 4);
  assert.equal(e.modo, 'ligero');
  assert.deepEqual(e.reglas['E1-R1'].elegidas, ['B-01']);
  assert.deepEqual(e.huecosLigero, ['E1-R4']);
  assert.match(r.out, /1 sin filas/);
});

test('comparar falla si falta un análisis', () => {
  const d = repoTemporal();
  assert.equal(node(d, ['scripts/comparar.mjs', 'E1']).code, 1);
});

test('consolidar: exige reconciliar todo y genera requisitos con huecos', () => {
  const d = preparar();
  assert.equal(node(d, ['scripts/consolidar.mjs', 'E1']).code, 1, 'sin embudo');
  node(d, ['scripts/comparar.mjs', 'E1']);

  let r = node(d, ['scripts/consolidar.mjs', 'E1']);
  assert.equal(r.code, 1);
  assert.match(r.err, /E1-R3, E1-R4/);

  const REC = (r3, r4) => `| regla | clase | usar | pregunta |\n|---|---|---|---|\n| E1-R3 | CONFLICTO | ${r3} | |\n| E1-R4 | HUECO | ${r4} | |\n`;
  escribir(d, 'docs/trabajo/reconciliacion-E1.md', REC('PENDIENTE', 'A-04'));
  r = node(d, ['scripts/consolidar.mjs', 'E1']);
  assert.equal(r.code, 1);
  assert.match(r.err, /PENDIENTE: E1-R3/);

  escribir(d, 'docs/trabajo/reconciliacion-E1.md', REC('A-03', 'B-03'));
  r = node(d, ['scripts/consolidar.mjs', 'E1']);
  assert.equal(r.code, 1);
  assert.match(r.err, /no son de esa regla: B-03/);

  escribir(d, 'docs/trabajo/reconciliacion-E1.md', REC('A-03', 'A-04'));
  r = node(d, ['scripts/consolidar.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  const md = leerF(d, 'docs/trabajo/requisitos-E1.md');
  assert.match(md, /\| regla \| actor \| dado \| cuando \| status \| code \| efectos \| parametros \| decision \| origen \|/);
  assert.match(md, /E1-R1 .*\| B-01 \|/);
  assert.match(md, /E1-R2 .*D-001 \| A-02 \|/);
  assert.doesNotMatch(md, /B-02/);
  assert.match(md, /E1-R3 .*SIN_SALDO .*\| A-03 \|/);
  assert.doesNotMatch(md, /BATERIA_BAJA/);
  assert.match(md, /## Huecos señalados por los analistas \(revisar antes de sellar\)\n\n- \(A\) E1-R3: no dice el saldo mínimo\n- \(B\) E1-R2: falta la unidad del plazo/);

  escribir(d, 'docs/trabajo/reconciliacion-E1.md', REC('B-03, A-03', '-'));
  assert.equal(node(d, ['scripts/consolidar.mjs', 'E1']).code, 0);
  const md2 = leerF(d, 'docs/trabajo/requisitos-E1.md');
  assert.match(md2, /BATERIA_BAJA .*\| B-03 \|/);
  assert.match(md2, /SIN_SALDO .*\| A-03 \|/);
  assert.doesNotMatch(md2, /E1-R4/);
});

const HISTORIAS = `# Historias E1

## [US-1] Alquilar una bici
Épica: E1 | Cubre: E1-R1, E1-R2 | Estimación: M | Depende de: - | Change: nucleo | Capacidad: api | Estado-CR: -

Escenario: [US-1] CA1 [E1-R1] Alquilar con una bici libre
Dado una bici libre
Cuando el usuario la alquila
Entonces recibe 201
Origen: B-01

## [US-2] Pagar con saldo
Épica: E1 | Cubre: E1-R3 | Estimación: S | Depende de: nucleo | Change: pagos | Capacidad: api | Estado-CR: -

## [US-3] Ver el saldo
Épica: E1 | Cubre: E1-R3 | Estimación: M | Depende de: nucleo | Change: saldo-web | Capacidad: web | Estado-CR: MODIFICADA

## [US-4] Informe
Épica: E1 | Cubre: E1-R3 | Estimación: S | Depende de: - | Change: informe | Capacidad: web | Estado-CR: NUEVA
`;

const EQUIPO = `# Equipo
- Ana: api, web
- Luis: web
coste: S=1 M=3 L=5
`;

test('plan: olas, núcleo, capacidad única por ola, carriles y avisos', () => {
  const d = preparar();
  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS);
  escribir(d, 'docs/equipo.md', EQUIPO);
  const r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /4 historias, 4 changes, 3 olas/);
  assert.match(r.out, /AVISO: regla sin cubrir: E1-R4/);
  const p = leerF(d, 'docs/trabajo/plan-E1.md');
  const ola = (n) => p.split('## Ola ')[n + 1].split('\n## ')[0];
  assert.match(ola(0), /nucleo \| US-1 \| api \| Ana \| 3/);
  // saldo-web e informe comparten capacidad web: no pueden ir en la misma ola
  assert.match(ola(1), /pagos/);
  assert.match(ola(1), /informe/);
  assert.match(ola(2), /saldo-web/);
  assert.doesNotMatch(ola(1), /saldo-web/);
  assert.match(p, /\| NUEVA \|/);
  assert.match(ola(2), /MODIFICADA/);
});

test('plan: ciclo entre changes termina con exit 3', () => {
  const d = preparar();
  escribir(d, 'docs/trabajo/historias-E1.md', `## [US-1] Uno\nÉpica: E1 | Cubre: E1-R1 | Estimación: S | Depende de: b | Change: a | Capacidad: api | Estado-CR: -\n\n## [US-2] Dos\nÉpica: E1 | Cubre: E1-R2 | Estimación: S | Depende de: a | Change: b | Capacidad: web | Estado-CR: -\n`);
  const r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 3);
  assert.match(r.err, /ciclo/);
  assert.equal(existsSync(join(d, 'docs/trabajo/plan-E1.md')), false);
});

test('plan: sin equipo.md usa un carril por defecto', () => {
  const d = preparar();
  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS);
  const r = node(d, ['scripts/plan.mjs', 'E1']);
  assert.equal(r.code, 0, r.err);
  assert.match(leerF(d, 'docs/trabajo/plan-E1.md'), /sin-asignar/);
});

test('publicar: exige sello, ensaya por defecto y crea con --publicar', () => {
  const d = preparar();
  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS);
  let r = node(d, ['scripts/publicar.mjs', 'E1']);
  assert.equal(r.code, 1);
  assert.match(r.err, /no están selladas \(SIN_SELLO\)/);

  assert.equal(node(d, ['scripts/aprobar.mjs', 'docs/trabajo/historias-E1.md']).code, 0);
  const bin = mkdtempSync(join(tmpdir(), 'gh-'));
  const log = join(bin, 'log.txt');
  const abiertas = join(bin, 'abiertas.json');
  writeFileSync(abiertas, '[]');
  if (process.platform === 'win32') {
    // En Windows un script sh no se ejecuta: gh.cmd llama a un fake en Node con la misma lógica.
    writeFileSync(join(bin, 'fake-gh.mjs'), FAKE_GH_JS);
    writeFileSync(join(bin, 'gh.cmd'), '@echo off\r\nnode "%~dp0fake-gh.mjs" %*\r\n');
  } else {
    writeFileSync(
      join(bin, 'gh'),
      `#!/bin/sh\nif [ "$2" = list ]; then echo "$@" >> "${log}.list"; cat "${abiertas}"; exit 0; fi\ncat >> "${log}.body"\necho "$@" >> "${log}"\necho https://github.com/x/y/issues/1\n`,
    );
    chmodSync(join(bin, 'gh'), 0o755);
  }
  const env = { PATH: `${bin}${delimiter}${process.env.PATH}` };

  r = node(d, ['scripts/publicar.mjs', 'E1'], '', env);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /ENSAYO: \[US-1\] Alquilar una bici/);
  assert.match(r.out, /ENSAYO: 4 issues/);
  assert.equal(existsSync(log), false, 'el ensayo no llama a gh');

  r = node(d, ['scripts/publicar.mjs', 'E1', '--publicar'], '', env);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /4 issues creadas, 0 saltadas/);
  assert.equal(readFileSync(log, 'utf8').trim().split('\n').length, 4);
  assert.match(readFileSync(log, 'utf8'), /issue create --title \[US-2\] Pagar con saldo --label historia,estimacion:S/);
  assert.match(readFileSync(`${log}.body`, 'utf8'), /Parte de la épica E1/);

  // Con una issue abierta del mismo título, se salta; las demás se crean.
  rmSync(log);
  writeFileSync(abiertas, JSON.stringify([{ title: '[US-2] Pagar con saldo' }, { title: '[US-9] Otra' }]));
  r = node(d, ['scripts/publicar.mjs', 'E1', '--publicar'], '', env);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /SALTADA .*\[US-2\] Pagar con saldo/);
  assert.match(r.out, /3 issues creadas, 1 saltadas/);
  assert.doesNotMatch(readFileSync(log, 'utf8'), /\[US-2\]/);
  assert.equal(readFileSync(log, 'utf8').trim().split('\n').length, 3);

  escribir(d, 'docs/trabajo/historias-E1.md', HISTORIAS + '\nextra\n');
  assert.equal(node(d, ['scripts/publicar.mjs', 'E1', '--publicar'], '', env).code, 1, 'sello roto');
});

const SPEC = `## ADDED Requirements
### Requirement: Alquilar
#### Scenario: [US-1] Alquilar una bici libre
- **WHEN** alquila
#### Scenario: [NUCLEO-2] No cuenta 'comillas'
#### Scenario: [E1-R3] Sin saldo
#### Scenario: sin etiqueta
`;

test('esqueletos: exige spec sellada, escribe it() y no sobrescribe sin --forzar', () => {
  const d = preparar();
  escribir(d, 'openspec/changes/alquilar/specs/alquiler/spec.md', SPEC);
  let r = node(d, ['scripts/esqueletos.mjs', 'alquilar']);
  assert.equal(r.code, 1);
  assert.match(r.err, /no está sellada/);

  assert.equal(node(d, ['scripts/aprobar.mjs', 'openspec/changes/alquilar']).code, 0);
  r = node(d, ['scripts/esqueletos.mjs', 'alquilar']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /3 esqueletos en apps\/api\/test\/aceptacion\/alquilar\.test\.ts/);
  const t = leerF(d, 'apps/api/test/aceptacion/alquilar.test.ts');
  assert.match(t, /it\('\[US-1\] Alquilar una bici libre', \(\) => \{\n\s+throw new Error\('PENDIENTE: lo rellena autor-tests'\);/);
  assert.match(t, /it\('\[NUCLEO-2\] No cuenta \\'comillas\\'', /);
  assert.match(t, /it\('\[E1-R3\] Sin saldo', /);
  assert.doesNotMatch(t, /sin etiqueta/);

  writeFileSync(join(d, 'apps/api/test/aceptacion/alquilar.test.ts'), 'editado');
  r = node(d, ['scripts/esqueletos.mjs', 'alquilar']);
  assert.equal(r.code, 1);
  assert.equal(leerF(d, 'apps/api/test/aceptacion/alquilar.test.ts'), 'editado');
  assert.equal(node(d, ['scripts/esqueletos.mjs', 'alquilar', '--forzar']).code, 0);
  assert.match(leerF(d, 'apps/api/test/aceptacion/alquilar.test.ts'), /PENDIENTE/);
});

test('esqueletos: change web va a testsWeb', () => {
  const d = preparar();
  escribir(d, 'openspec/changes/saldo-web/specs/x/spec.md', '#### Scenario: [US-3] Ver saldo\n');
  node(d, ['scripts/aprobar.mjs', 'openspec/changes/saldo-web']);
  const r = node(d, ['scripts/esqueletos.mjs', 'saldo-web']);
  assert.equal(r.code, 0, r.err);
  assert.equal(existsSync(join(d, 'apps/web/test/aceptacion/saldo-web.test.tsx')), true);
});
