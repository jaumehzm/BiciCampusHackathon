import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { escribir, git, node, repoTemporal } from './_util.mjs';

const HOOK = '.claude/guardias/al-terminar.mjs';

// npx falso: registra los argumentos, imprime 60 líneas y sale con el código de FAKE_NPX_EXIT.
// En Windows no se puede ejecutar un script sh: npx.cmd llama a un fake en Node con la misma lógica.
function npxFalso() {
  const bin = mkdtempSync(join(tmpdir(), 'npx-falso-'));
  if (process.platform === 'win32') {
    writeFileSync(
      join(bin, 'fake-npx.mjs'),
      "import { writeFileSync } from 'node:fs';\n" +
        "writeFileSync(process.env.FAKE_NPX_LOG, process.argv.slice(2).join(' ') + '\\n');\n" +
        "for (let i = 1; i <= 60; i++) console.log('linea ' + i);\n" +
        'process.exit(Number(process.env.FAKE_NPX_EXIT));\n',
    );
    writeFileSync(join(bin, 'npx.cmd'), '@echo off\r\nnode "%~dp0fake-npx.mjs" %*\r\n');
    return bin;
  }
  const f = join(bin, 'npx');
  writeFileSync(f, '#!/bin/sh\necho "$@" > "$FAKE_NPX_LOG"\nfor i in $(seq 1 60); do echo "linea $i"; done\nexit "$FAKE_NPX_EXIT"\n');
  chmodSync(f, 0o755);
  return bin;
}

function correr(d, entrada, { argv = [], salida = 0, bin = npxFalso() } = {}) {
  return node(d, [HOOK, ...argv], JSON.stringify(entrada), {
    PATH: `${bin}${delimiter}${process.env.PATH}`,
    FAKE_NPX_EXIT: String(salida),
    FAKE_NPX_LOG: join(d, 'npx.log'),
  });
}
const registros = (d) => {
  const f = join(d, '.claude/.estado/agentes.jsonl');
  return existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : [];
};
const verde = (d, c) => JSON.parse(readFileSync(join(d, `.claude/.estado/verde-${c}.json`), 'utf8'));

test('programador sin fichero de tests termina y queda registrado', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  const r = correr(d, { agent_type: 'programador', agent_id: 'a1', agent_transcript_path: '/t/a1.jsonl' });
  assert.equal(r.code, 0, r.err);
  assert.equal(existsSync(join(d, 'npx.log')), false);
  const [reg] = registros(d);
  assert.equal(reg.rama, 'feat-x');
  assert.equal(reg.agent_id, 'a1');
  assert.equal(reg.agente, 'programador');
  assert.equal(reg.transcript, '/t/a1.jsonl');
  assert.ok(!Number.isNaN(Date.parse(reg.t)));
});

test('programador: verde pone el contador a 0 y ejecuta vitest sobre su fichero', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  escribir(d, 'apps/api/test/aceptacion/feat-x.test.ts', 't');
  escribir(d, '.claude/.estado/verde-feat-x.json', '{"intento": 2}');
  const r = correr(d, { agent_type: 'programador' });
  assert.equal(r.code, 0, r.err);
  assert.equal(readFileSync(join(d, 'npx.log'), 'utf8').trim(), 'vitest run apps/api/test/aceptacion/feat-x.test.ts --reporter=dot');
  assert.equal(verde(d, 'feat-x').intento, 0);
  assert.equal(registros(d).length, 1);
});

test('programador: rojo bloquea dos veces y al tercer intento escribe rojo-<change>.md', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  escribir(d, 'apps/api/test/aceptacion/feat-x.test.ts', 't');
  const bin = npxFalso();
  for (const n of [1, 2]) {
    const r = correr(d, { agent_type: 'programador' }, { salida: 1, bin });
    assert.equal(r.code, 2);
    assert.match(r.err, /Corrige el CÓDIGO, no los tests/);
    assert.match(r.err, /linea 60/);
    assert.match(r.err, /linea 21\b/);
    assert.doesNotMatch(r.err, /linea 20\b/, 'solo las últimas 40 líneas');
    assert.equal(verde(d, 'feat-x').intento, n);
    assert.equal(existsSync(join(d, 'docs/trabajo/rojo-feat-x.md')), false);
    assert.equal(registros(d).length, 0);
  }
  const r = correr(d, { agent_type: 'programador' }, { salida: 1, bin });
  assert.equal(r.code, 0, r.err);
  assert.ok(existsSync(join(d, 'docs/trabajo/rojo-feat-x.md')));
  assert.match(readFileSync(join(d, 'docs/trabajo/rojo-feat-x.md'), 'utf8'), /Decide una persona/);
  assert.equal(verde(d, 'feat-x').intento, 3);
  assert.match(node(d, ['scripts/estado.mjs']).out, /intentos en rojo 3\/3/);
  assert.equal(registros(d).length, 1);
  // un verde posterior reinicia
  assert.equal(correr(d, { agent_type: 'programador' }, { salida: 0, bin }).code, 0);
  assert.equal(verde(d, 'feat-x').intento, 0);
});

test('programador en un change -web ejecuta los tests de apps/web', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x-web');
  escribir(d, 'apps/web/test/aceptacion/feat-x-web.test.tsx', 't');
  assert.equal(correr(d, { agent_type: 'programador' }).code, 0);
  assert.equal(readFileSync(join(d, 'npx.log'), 'utf8').trim(), 'vitest run apps/web/test/aceptacion/feat-x-web.test.tsx --reporter=dot');
});

test('autor-tests: exige el fichero, sin PENDIENTE, y lo sella como auto', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  const f = 'apps/api/test/aceptacion/feat-x.test.ts';
  let r = correr(d, { agent_type: 'autor-tests' });
  assert.equal(r.code, 2);
  assert.match(r.err, /No existe apps\/api\/test\/aceptacion\/feat-x\.test\.ts/);
  escribir(d, f, '// PENDIENTE: lo rellena autor-tests\n');
  r = correr(d, { agent_type: 'autor-tests' });
  assert.equal(r.code, 2);
  assert.match(r.err, /PENDIENTE/);
  assert.equal(registros(d).length, 0);
  escribir(d, f, "import { test } from 'vitest';\ntest('x', () => {});\n");
  r = correr(d, { agent_type: 'autor-tests' });
  assert.equal(r.code, 0, r.err);
  const sello = JSON.parse(readFileSync(join(d, 'docs/aprobaciones/apps__api__test__aceptacion__feat-x.test.ts.json'), 'utf8'));
  assert.equal(sello.tipo, 'auto');
  assert.match(node(d, ['scripts/estado.mjs']).out, /tests INTACTO/);
  assert.equal(registros(d).length, 1);
});

test('autor-tests en un change -web sella los tests de apps/web', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x-web');
  escribir(d, 'apps/web/test/aceptacion/feat-x-web.test.tsx', "test('x', () => {});\n");
  assert.equal(correr(d, { agent_type: 'autor-tests' }).code, 0);
  assert.ok(existsSync(join(d, 'docs/aprobaciones/apps__web__test__aceptacion__feat-x-web.test.tsx.json')));
});

function informar(d, content, change = 'feat-x') {
  const r = node(d, ['.claude/guardias/guardia.mjs', 'revisor'], JSON.stringify({ tool_name: 'Write', agent_id: 'r1', tool_input: { file_path: join(d, `docs/trabajo/qa-${change}.md`), content } }));
  assert.equal(r.code, 0, r.err);
  escribir(d, `docs/trabajo/qa-${change}.md`, content);
}

test('revisor: sin informe vigente no termina, salvo si el hook ya se reintentó', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  let r = correr(d, { agent_type: 'revisor' });
  assert.equal(r.code, 2);
  assert.match(r.err, /Escribe tu informe con Write en docs\/trabajo\/qa-feat-x\.md/);
  assert.equal(registros(d).length, 0);
  r = correr(d, { agent_type: 'revisor', stop_hook_active: true, agent_id: 'r1' });
  assert.equal(r.code, 0, r.err);
  assert.equal(registros(d).length, 1);
  assert.equal(registros(d)[0].agente, 'revisor');
});

test('revisor: informe vigente termina; diff cambiado o informe alterado, no', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  escribir(d, 'apps/api/src/a.ts', 'export const a = 1;\n');
  informar(d, 'VEREDICTO: RECHAZADO\nmotivo\n');
  assert.equal(correr(d, { agent_type: 'revisor' }).code, 0);
  escribir(d, 'apps/api/src/a.ts', 'export const a = 2;\n');
  const viejo = correr(d, { agent_type: 'revisor' });
  assert.equal(viejo.code, 2);
  assert.match(viejo.err, /diff ha cambiado/);
  informar(d, 'VEREDICTO: APROBADO\nahora sí\n');
  assert.equal(correr(d, { agent_type: 'revisor' }).code, 0);
  escribir(d, 'docs/trabajo/qa-feat-x.md', 'VEREDICTO: APROBADO\ntrucado\n');
  const alt = correr(d, { agent_type: 'revisor' });
  assert.equal(alt.code, 2);
  assert.match(alt.err, /ALTERADO/);
});

test('otros agentes terminan; el agente sale de argv[2] si falta agent_type', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  assert.equal(correr(d, { agent_type: 'arquitecto', agent_id: 'x' }).code, 0);
  assert.equal(correr(d, { agent_id: 'y' }, { argv: ['historiador'] }).code, 0);
  assert.equal(correr(d, {}).code, 0);
  assert.deepEqual(registros(d).map((r) => r.agente), ['arquitecto', 'historiador', '']);
  const sin = registros(d)[2];
  assert.equal(sin.agent_id, null);
});

test('un error interno no bloquea', () => {
  const d = repoTemporal();
  git(d, 'checkout -q -b feat-x');
  // la ruta de tests es un directorio: leerla como fichero lanza una excepción
  mkdirSync(join(d, 'apps/api/test/aceptacion/feat-x.test.ts'), { recursive: true });
  assert.equal(correr(d, { agent_type: 'autor-tests' }).code, 0);
  // .claude/.estado es un fichero: no se puede registrar
  const d2 = repoTemporal();
  escribir(d2, '.claude/.estado', 'no soy una carpeta');
  assert.equal(correr(d2, { agent_type: 'arquitecto' }).code, 0);
  // entrada que no es JSON
  assert.equal(node(d, [HOOK], 'basura').code, 0);
});
