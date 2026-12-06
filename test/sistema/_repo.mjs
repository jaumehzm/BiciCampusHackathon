// Utilidades de repo.test.mjs (sin tests, para poder probarlas aparte).
// Títulos de it('...', ...): el título llega hasta la misma comilla que lo abre, seguida de coma.
export function titulosIt(src) {
  const titulos = [];
  const re = /\bit\(\s*(['"`])/g;
  let m;
  while ((m = re.exec(src))) {
    const q = m[1];
    let s = '';
    let i = re.lastIndex;
    for (; i < src.length; i++) {
      if (src[i] === '\\') {
        s += src[i + 1] ?? '';
        i++;
      } else if (src[i] === q) break;
      else s += src[i];
    }
    if (/^\s*,/.test(src.slice(i + 1))) titulos.push(s);
  }
  return titulos;
}

// Un valor es una línea "nombre: valor" o "export const nombre = valor" que no abre un bloque.
export function valoresSinEtiqueta(src) {
  const sin = [];
  const reglas = [];
  src.split(/\r?\n/).forEach((linea, i) => {
    const [codigo, ...resto] = linea.split('//');
    const comentario = resto.join('//');
    const m = /^\s*(?:export\s+)?(?:const\s+)?[A-Za-z_$][\w$]*\s*[:=]\s*(.*)$/.exec(codigo);
    if (!m) return;
    const valor = m[1].trim();
    if (!valor || /^\{$|^[A-Za-z_$][\w$<>,\s]*=\s*\{$|\{$|^\(|=>|^function\b/.test(valor)) return;
    const etiquetas = [...comentario.matchAll(/\[([A-Z]+\d+-[RCW]\d+)\]/g)].map((x) => x[1]);
    if (!etiquetas.length) sin.push(`línea ${i + 1}: ${linea.trim()}`);
    reglas.push(...etiquetas);
  });
  return { sin, reglas };
}

