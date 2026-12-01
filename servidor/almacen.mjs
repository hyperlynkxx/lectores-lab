// almacen.mjs · el servidor local de pruebas: lo que deja probar dos lectores a la vez
//
// Guarda registros cifrados y nada más: no tiene ninguna llave, así que no sabe qué dicen ni de quién
// son. Arranca con la semilla de `public/datos/` y le suma lo que llega, append-only, en
// `servidor/datos/registros.jsonl` (fuera del repo). Vite le pasa /api por el proxy.
//
//   node servidor/almacen.mjs [--limpio]      (--limpio borra lo que llegó antes)

import { createServer } from 'node:http';
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';

const PUERTO = Number(process.env.PUERTO ?? 5192);
const DIR = 'servidor/datos';
const LOG = `${DIR}/registros.jsonl`;
mkdirSync(DIR, { recursive: true });
if (process.argv.includes('--limpio') && existsSync(LOG)) rmSync(LOG);

const llavero = () => JSON.parse(readFileSync('public/datos/llavero.json', 'utf8'));
const semilla = () => JSON.parse(readFileSync('public/datos/registros.json', 'utf8'));
const llegados = () => (existsSync(LOG) ? readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const todos = () => [...semilla(), ...llegados()];

const valido = (r, ids) =>
  r &&
  typeof r.id === 'string' && /^[\w-]{3,40}$/.test(r.id) &&
  typeof r.lector === 'string' && ids.has(r.lector) &&
  Number.isFinite(r.t) &&
  typeof r.iv === 'string' && r.iv.length < 40 &&
  typeof r.ct === 'string' && r.ct.length < 400000;

const responder = (res, codigo, cuerpo) => {
  res.writeHead(codigo, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(cuerpo));
};

createServer((req, res) => {
  const url = req.url.replace(/^\/lectores-lab/, '').split('?')[0];
  if (req.method === 'GET' && url === '/api/llavero') return responder(res, 200, llavero());
  if (req.method === 'GET' && url === '/api/registros') return responder(res, 200, todos());
  if (req.method === 'POST' && url === '/api/registros') {
    let cuerpo = '';
    req.on('data', (c) => {
      cuerpo += c;
      if (cuerpo.length > 500000) req.destroy();
    });
    req.on('end', () => {
      let r;
      try {
        r = JSON.parse(cuerpo);
      } catch {
        return responder(res, 400, { error: 'json' });
      }
      const ids = new Set(llavero().entradas.map((e) => e.id));
      if (!valido(r, ids)) return responder(res, 400, { error: 'registro' });
      if (todos().some((x) => x.id === r.id)) return responder(res, 409, { error: 'ya está' });
      // una línea por registro: dos escrituras a la vez no se pisan
      appendFileSync(LOG, JSON.stringify({ id: r.id, lector: r.lector, t: r.t, iv: r.iv, ct: r.ct }) + '\n');
      responder(res, 201, { ok: true });
    });
    return;
  }
  responder(res, 404, { error: 'no' });
}).listen(PUERTO, () => console.log(`almacén local en http://localhost:${PUERTO} · ${llegados().length} registros llegados`));
