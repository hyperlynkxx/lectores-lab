// fragmento.mjs · pasa el .mdx copiado de hyperlynkx a datos con anclas: bloques, oraciones y conceptos
//
// El lector comenta una oración, un bloque o un concepto, así que cada uno necesita un id estable. Lee
// `contenido/04-interpretative-amputation.mdx` (copia de hyperlynkx-main, no un import) y su capa, y
// escribe `src/datos/fragmento.json`. Los ids salen del orden: si el fragmento cambia, se regeneran.
//
//   node scripts/fragmento.mjs

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const mdx = readFileSync('contenido/04-interpretative-amputation.mdx', 'utf8').replace(/\r/g, '');
const capa = JSON.parse(readFileSync('contenido/interpretative-amputation.json', 'utf8'));

const fm = /^---\n([\s\S]*?)\n---\n/.exec(mdx);
const titulo = /title:\s*"(.*)"/.exec(fm[1])[1];
const fecha = /fecha:\s*"(.*)"/.exec(fm[1])[1];
const cuerpo = mdx.slice(fm[0].length).replace(/^import .*$/gm, '').trim();

/* runs de un bloque: texto con negrita, cursiva y concepto */
function runs(s) {
  const out = [];
  const re = /<Concept name="([^"]+)">\*\*(.+?)\*\*<\/Concept>|\*\*(.+?)\*\*|(?<![A-Za-z])_(.+?)_(?![A-Za-z])/g;
  let i = 0;
  let m;
  while ((m = re.exec(s))) {
    if (m.index > i) out.push({ t: s.slice(i, m.index) });
    if (m[1]) out.push({ t: m[2], b: 1, k: 1 });
    else if (m[3]) out.push({ t: m[3], b: 1, k: 1 });
    else out.push({ t: m[4], i: 1 });
    i = re.lastIndex;
  }
  if (i < s.length) out.push({ t: s.slice(i) });
  return out.filter((r) => r.t);
}

/* cortes de oración sobre el texto plano: punto, signo o cierre seguido de espacio y mayúscula */
function cortes(plano) {
  const out = [0];
  const re = /[.!?]["”)]*\s+(?=[A-Z"“(])/g;
  let m;
  while ((m = re.exec(plano))) out.push(m.index + m[0].length);
  out.push(plano.length);
  return [...new Set(out)];
}

const bloques = [];
let seccion = null;
let nb = 0;
for (const crudo of cuerpo.split(/\n\s*\n/)) {
  const lineas = crudo.split('\n');
  const piezas = lineas[0].startsWith('- ') ? lineas.map((l) => ({ tipo: 'li', s: l.slice(2) })) : [{ tipo: 'p', s: lineas.join(' ') }];
  for (const { tipo: t0, s: s0 } of piezas) {
    let tipo = t0;
    let s = s0;
    if (s.startsWith('## ')) {
      tipo = 'h2';
      s = s.slice(3);
    }
    nb++;
    const id = `b${String(nb).padStart(2, '0')}`;
    if (tipo === 'h2') seccion = s;
    const rs = runs(s);
    const plano = rs.map((r) => r.t).join('');
    const cs = tipo === 'h2' ? [0, plano.length] : cortes(plano);
    const oraciones = [];
    let nk = 0;
    for (let k = 0; k < cs.length - 1; k++) {
      const a = cs[k];
      const z = cs[k + 1];
      const partes = [];
      let pos = 0;
      for (const r of rs) {
        const fin = pos + r.t.length;
        const x = Math.max(a, pos);
        const y = Math.min(z, fin);
        if (y > x) {
          const p = { ...r, t: r.t.slice(x - pos, y - pos) };
          if (p.k) p.k = `${id}k${++nk}`;
          partes.push(p);
        }
        pos = fin;
      }
      // el espacio del final va afuera de la oración
      const ult = partes[partes.length - 1];
      const sobra = ult.t.match(/\s+$/)?.[0] ?? '';
      if (sobra) ult.t = ult.t.slice(0, -sobra.length);
      oraciones.push({ id: `${id}s${k + 1}`, partes, sep: sobra ? ' ' : '' });
    }
    bloques.push({ id, tipo, seccion, oraciones });
  }
}

/* los conceptos fijados de la capa, anclados a la oración que empieza con su frase */
const plano = (o) => o.partes.map((p) => p.t).join('');
const oracionDe = (frase) => {
  const f = frase.trim();
  for (const b of bloques) for (const o of b.oraciones) if (plano(o).includes(f)) return o.id;
  return null;
};
/* la capa le habla a Teo («your essay») y sus autores están en castellano: el lector necesita la otra voz */
const VOZ = [
  ['the interpretive layer you want to isolate', 'the interpretive layer the essay wants to isolate'],
  ['in your essay', 'in the essay'],
  ['the "interdependent" you add to Goffman', 'what the essay adds to Goffman'],
  ['It is the concept you name.', 'It is the concept the essay names.'],
  ['your "emitter"', 'the essay\'s "provider"'],
  ['The relief you name', 'The relief the essay names'],
  ['It is your example', 'It is the essay\'s example'],
  ['your streamer scene', 'the essay\'s streamer scene'],
  ['It is your sentence', 'It is the essay\'s sentence'],
  ['Your people always assimilate.', 'The people in the essay mostly assimilate.'],
];
const AUTOR = [
  [', sobre McLuhan', ', after McLuhan'],
  [' and colegas, teoría del cultivo', ' and colleagues, cultivation theory'],
  ['fines del siglo XIX', 'late 19th century'],
  ['Ser and tiempo', 'Being and Time'],
  ['Teoría de la acción comunicativa', 'The Theory of Communicative Action'],
  ['; retomada por', '; taken up by'],
  ['; retomado por', '; taken up by'],
  ['; desarrollada por', '; developed by'],
  ['siglo VI a. C.', '6th century BC'],
  ['Heráclito', 'Heraclitus'],
  ['; escala de', '; scale by'],
  ['«¿Qué es la Ilustración?»', '"What Is Enlightenment?"'],
];
const cambiar = (s, pares) => pares.reduce((x, [a, b]) => x.split(a).join(b), s);
const fijados = capa.fijados.map((f) => ({ nombre: f.nombre.en, autor: cambiar(f.autor, AUTOR), que: cambiar(f.que.en, VOZ), oracion: oracionDe(f.frase) }));
const quedan = fijados.filter((f) => /\byour\b|\byou (want|name|add)\b/i.test(f.que) || /[áéíóúñ«]| y | sobre /.test(f.autor));
if (quedan.length) console.log('Revisar la voz o el idioma de:', quedan.map((f) => `${f.nombre} (${f.autor})`).join('; '));
const sinAncla = fijados.filter((f) => !f.oracion);

mkdirSync('src/datos', { recursive: true });
writeFileSync(
  'src/datos/fragmento.json',
  JSON.stringify({ slug: 'interpretative-amputation', titulo, fecha, url: 'https://www.hyperlynkx.com/f/interpretative-amputation', bloques, fijados }, null, 1) + '\n'
);
const n = bloques.reduce((a, b) => a + b.oraciones.length, 0);
const k = bloques.reduce((a, b) => a + b.oraciones.reduce((x, o) => x + o.partes.filter((p) => p.k).length, 0), 0);
console.log(`${bloques.length} bloques, ${n} oraciones, ${k} conceptos, ${fijados.length} fijados (${sinAncla.length} sin ancla)`);
