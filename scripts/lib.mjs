// Utilidades compartidas del sistema. Sin dependencias.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { RUTAS } from './rutas.mjs';

export const raiz = () => process.env.CLAUDE_PROJECT_DIR || process.cwd();
export const abs = (p) => (isAbsolute(p) ? p : resolve(raiz(), p));
export const rel = (p) => relative(raiz(), abs(p)).split('\\').join('/');

export function sh(cmd) {
  try {
    return execSync(cmd, {
      cwd: raiz(),
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 256 * 1024 * 1024,
      encoding: 'utf8',
    });
  } catch {
    return '';
  }
}

export const ramaActual = () => sh('git branch --show-current').trim();

// Los hashes no dependen del fin de línea: con core.autocrlf en Windows el mismo fichero
// llega con CRLF y saldría ROTO. Los binarios (con algún byte 0) se hashean tal cual.
const CRLF = Buffer.from('\r\n');
const LF = Buffer.from('\n');
export function normalizar(dato) {
  if (typeof dato === 'string') return dato.replace(/\r\n/g, '\n');
  if (dato.includes(0) || !dato.includes(CRLF)) return dato;
  const partes = [];
  let i = 0;
  for (let j = dato.indexOf(CRLF); j !== -1; j = dato.indexOf(CRLF, i)) {
    partes.push(dato.subarray(i, j), LF);
    i = j + 2;
  }
  partes.push(dato.subarray(i));
  return Buffer.concat(partes);
}
const leer = (f) => normalizar(readFileSync(f));

const sha = (...partes) => {
  const h = createHash('sha256');
  for (const p of partes) h.update(normalizar(p));
  return h.digest('hex');
};
export const sha256 = (txt) => sha(txt);

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export function ficheros(ruta) {
  const a = abs(ruta);
  if (!existsSync(a)) return [];
  if (statSync(a).isFile()) return [rel(a)];
  const salida = [];
  const rec = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) rec(p);
      else if (e.isFile()) salida.push(rel(p));
    }
  };
  rec(a);
  return salida.sort(cmp);
}

// tasks.md de un change lo marca el orquestador tras la revisión: no es parte de lo aprobado.
const RE_TASKS = new RegExp(`^${RUTAS.changes}/[^/]+/tasks\\.md$`);

export function hashRuta(ruta) {
  const esCarpeta = existsSync(abs(ruta)) && statSync(abs(ruta)).isDirectory();
  const fs = ficheros(ruta).filter((f) => !(esCarpeta && RE_TASKS.test(f)));
  if (!fs.length) return null;
  const h = createHash('sha256');
  for (const f of fs) {
    h.update(f);
    h.update('\0');
    h.update(leer(abs(f)));
    h.update('\0');
  }
  return h.digest('hex');
}

// ---- Sellos de aprobación -------------------------------------------------
export const rutaSello = (ruta) =>
  `${RUTAS.aprobaciones}/${rel(ruta).split('/').join('__')}.json`;

export function leerJSON(ruta, defecto) {
  try {
    return JSON.parse(readFileSync(abs(ruta), 'utf8'));
  } catch {
    return defecto;
  }
}

export function escribirJSON(ruta, datos) {
  mkdirSync(dirname(abs(ruta)), { recursive: true });
  writeFileSync(abs(ruta), JSON.stringify(datos, null, 2) + '\n');
}

export function sellar(ruta, tipo, nota = '') {
  const r = rel(ruta);
  const h = hashRuta(r);
  if (!h) throw new Error(`no existe o está vacío: ${r}`);
  const por = sh('git config user.name').trim() || process.env.USER || 'desconocido';
  const sello = { ruta: r, sha256: h, tipo, por, fecha: new Date().toISOString(), nota };
  escribirJSON(rutaSello(r), sello);
  return sello;
}

export function estadoSello(ruta) {
  const s = leerJSON(rutaSello(ruta), null);
  if (!s) return 'SIN_SELLO';
  return hashRuta(ruta) === s.sha256 ? 'INTACTO' : 'ROTO';
}

// ---- Tests de aceptación ---------------------------------------------------
export const rutaTests = (change) =>
  change.endsWith('-web')
    ? `${RUTAS.testsWeb}/${change}.test.tsx`
    : `${RUTAS.testsAceptacion}/${change}.test.ts`;

// ---- Hash del diff respecto a main ----------------------------------------
const EXCLUIDOS = [RUTAS.trabajo, RUTAS.aprobaciones, RUTAS.evidencias, RUTAS.estado];
const excluido = (p) => EXCLUIDOS.some((x) => p === x || p.startsWith(x + '/'));
const lista = (cmd) => sh(cmd).split('\0').filter(Boolean);

export function hashDiff() {
  const base = sh('git merge-base main HEAD').trim() || 'HEAD';
  const rutas = new Set([
    ...lista(`git diff -z --name-only --no-renames ${base}`),
    ...lista('git ls-files -z --others --exclude-standard'),
  ]);
  const h = createHash('sha256');
  for (const p of [...rutas].filter((p) => !excluido(p)).sort(cmp)) {
    h.update(`\0${p}\0`);
    const a = abs(p);
    h.update(existsSync(a) && statSync(a).isFile() ? leer(a) :'\0BORRADO\0');
  }
  return h.digest('hex');
}

// ---- QA --------------------------------------------------------------------
export const rutaQA = (change) => `${RUTAS.trabajo}/qa-${change}.md`;
export const rutaSelloQA = (change) => `${RUTAS.aprobaciones}/qa-${change}.json`;
export const RE_VEREDICTO = /^VEREDICTO: (APROBADO|RECHAZADO)\s*$/;

export function estadoQA(change) {
  const f = abs(rutaQA(change));
  const sello = leerJSON(rutaSelloQA(change), null);
  if (!existsSync(f) || !sello) return 'SIN_VEREDICTO';
  const txt = readFileSync(f, 'utf8');
  if (sha256(txt) !== sello.contenido) return 'ALTERADO';
  const m = txt.split(/\r?\n/).map((l) => RE_VEREDICTO.exec(l)).filter(Boolean).pop();
  if (!m) return 'SIN_VEREDICTO';
  return { estado: m[1], vigente: sello.diff === hashDiff() };
}

export async function entradaHook() {
  let txt = '';
  try {
    for await (const c of process.stdin) txt += c;
  } catch {}
  try {
    return txt.trim() ? JSON.parse(txt) : {};
  } catch {
    return {};
  }
}

export function pausados() {
  const d = leerJSON(`${RUTAS.estado}/pausados.json`, []);
  return Array.isArray(d) ? d : Object.keys(d || {}).filter((k) => d[k]);
}

// ---- Épicas ----------------------------------------------------------------
const celdas = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
const esSeparador = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);

const codigos = (txt) => [
  ...new Set([...txt.matchAll(/`([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)`/g)].map((m) => m[1])),
];

function frontmatter(md) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(md);
  const fm = {};
  if (m)
    for (const l of m[1].split(/\r?\n/)) {
      const kv = /^(\w+):\s*(.*?)\s*$/.exec(l);
      if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
    }
  return fm;
}

// Reglas de épica que cita la columna "Afecta a": "E2 R8–R9" da E2-R8 y E2-R9; "E1 R2–R3, E2 R2" da tres.
// Acepta raya, guion y "a" en los rangos. "nueva", "E2" sin regla o "-" no dan ninguna.
export function expandirAfecta(texto) {
  const salida = [];
  let epica = null;
  for (const m of String(texto ?? '').matchAll(/\bE(\d+)\b|\bR(\d+)(?:\s*(?:[–—-]|\s+a\s+)\s*R?(\d+))?/gi)) {
    if (m[1] !== undefined) {
      epica = `E${m[1]}`;
      continue;
    }
    if (!epica) continue;
    const [de, a] = [Number(m[2]), Number(m[3] ?? m[2])];
    for (let n = Math.min(de, a); n <= Math.max(de, a) && n - Math.min(de, a) < 100; n++) {
      const r = `${epica}-R${n}`;
      if (!salida.includes(r)) salida.push(r);
    }
  }
  return salida;
}

export function parsear(id, md) {
  const fm = frontmatter(md);
  const esCR = /^CR\d+$/.test(id);
  const reRegla = new RegExp(`^\\s*\\|\\s*\\**(${esCR ? '[A-Z]+' : 'R'}\\d+)\\**\\s*\\|(.*)$`);
  const reViñeta = /^\s*[-*]\s+\*\*(R\d+)\*\*[\s:.\-–—]*(.*)$/;
  const ls = md.split(/\r?\n/);
  const reglas = [];
  let cab = [];
  let enReglas = false;
  for (let i = 0; i < ls.length; i++) {
    const l = ls[i];
    if (/^\s*\|/.test(l) && esSeparador(ls[i + 1] ?? '')) cab = celdas(l);
    const h = /^#{1,6}\s+(.*)$/.exec(l);
    if (h) enReglas = /^reglas\b/i.test(h[1].trim());
    let m = reRegla.exec(l);
    if (m) {
      const cs = celdas('|' + m[2]);
      const col = cab.findIndex((c) => /^afecta/i.test(c));
      reglas.push({
        id: `${id}-${m[1]}`,
        texto: cs[0] ?? '',
        codes: codigos(l.slice(l.indexOf(m[1]) + m[1].length)),
        afecta: col > 0 ? expandirAfecta(cs[col - 1]) : [],
      });
      continue;
    }
    m = reViñeta.exec(l);
    if (m) {
      reglas.push({ id: `${id}-${m[1]}`, texto: m[2].trim(), codes: codigos(m[2]), afecta: [] });
      continue;
    }
    m = enReglas ? /^\s*(\d+)[.)]\s+(.*)$/.exec(l) : null;
    if (m && !reglas.some((r) => r.id === `${id}-R${m[1]}`))
      reglas.push({ id: `${id}-R${m[1]}`, texto: m[2].trim(), codes: codigos(m[2]), afecta: [] });
  }
  return {
    id,
    titulo: fm.title ?? '',
    fase: fm.phase ?? '',
    prioridad: fm.priority ?? '',
    tamano: fm.size ?? '',
    reglas,
  };
}

// Lee todas las tablas markdown. Con `columnas` se asignan por posición;
// sin ellas se usan las cabeceras de cada tabla.
export function filasRegla(md, columnas) {
  const filas = [];
  const ls = md.split(/\r?\n/);
  for (let i = 0; i < ls.length; i++) {
    if (!/^\s*\|/.test(ls[i]) || !esSeparador(ls[i + 1] ?? '')) continue;
    const cab = columnas ?? celdas(ls[i]);
    for (i += 2; i < ls.length && /^\s*\|/.test(ls[i]); i++) {
      const cs = celdas(ls[i]);
      filas.push(Object.fromEntries(cab.map((c, j) => [c, cs[j] ?? ''])));
    }
    i--;
  }
  return filas;
}
