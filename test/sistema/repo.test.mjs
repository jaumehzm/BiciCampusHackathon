// Comprobaciones sobre el repo REAL (el resto de tests usan un repo temporal).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { titulosIt, valoresSinEtiqueta } from './_repo.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = (p) => readFileSync(join(REPO, p), 'utf8');

function recorrer(dir, filtro) {
  const base = join(REPO, dir);
  if (!existsSync(base)) return [];
  const salida = [];
  const rec = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules') continue;
      const p = join(d, e.name);
      if (e.isDirectory()) rec(p);
      else if (filtro(e.name)) salida.push(p.slice(REPO.length + 1));
    }
  };
  rec(base);
  return salida.sort();
}

const CARPETAS_TESTS = ['apps/api/test', 'apps/web/test'];
const ficherosTests = () => CARPETAS_TESTS.flatMap((d) => recorrer(d, (n) => /\.tsx?$/.test(n)));

test('cada Scenario de openspec/specs tiene un it() con el mismo título', () => {
  const escenarios = [];
  for (const f of recorrer('openspec/specs', (n) => n === 'spec.md'))
    for (const l of leer(f).split(/\r?\n/)) {
      const m = /^####\s+Scenario:\s*(.+?)\s*$/.exec(l);
      if (m) escenarios.push({ titulo: m[1], fichero: f });
    }
  const existentes = new Set(ficherosTests().flatMap((f) => titulosIt(leer(f))));
  const sinTest = escenarios.filter((e) => !existentes.has(e.titulo)).map((e) => `${e.titulo} (${e.fichero})`);
  assert.deepEqual(sinTest, [], `escenarios sin test con el mismo título:\n${sinTest.join('\n')}`);
});

test('no queda ningún PENDIENTE en los tests', () => {
  const con = ficherosTests().filter((f) => /\.todo\(|\/\/\s*PENDIENTE:/.test(leer(f)));
  assert.deepEqual(con, [], `tests con PENDIENTE: ${con.join(', ')}`);
});

test('cada valor de negocio.ts lleva su etiqueta [Ex-Rn] o [CRn-Cm] y esa regla existe en el contrato', (t) => {
  const ruta = 'apps/api/src/domain/negocio.ts';
  if (!existsSync(join(REPO, ruta))) return t.skip(`todavía no existe ${ruta}`);
  const { sin, reglas } = valoresSinEtiqueta(leer(ruta));
  assert.deepEqual(sin, [], `valores sin etiqueta [Ex-Rn] o [CRn-Cm]:\n${sin.join('\n')}`);
  assert.ok(existsSync(join(REPO, 'docs/epicas/contrato.json')), 'falta docs/epicas/contrato.json: ejecuta node scripts/epicas.mjs');
  const contrato = JSON.parse(leer('docs/epicas/contrato.json'));
  const conocidas = new Set(
    Object.entries(contrato)
      .filter(([k]) => k !== '_catalogo')
      .flatMap(([, e]) => (e.reglas ?? []).map((r) => r.id)),
  );
  const inexistentes = [...new Set(reglas)].filter((r) => !conocidas.has(r));
  assert.deepEqual(inexistentes, [], `reglas que no existen en el contrato: ${inexistentes.join(', ')}`);
});
