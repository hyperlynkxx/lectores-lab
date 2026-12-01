// humo.cjs · entra con cada código y saca una captura de cada vista, juntando los errores de consola
const { chromium } = require('playwright');
const os = require('os'); const path = require('path'); const fs = require('fs');
const C = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.kx/lectores-lab/codigos.json'), 'utf8'));
const BASE = process.env.BASE ?? 'http://localhost:5191/lectores-lab/';
const OUT = process.env.OUT ?? path.join(os.tmpdir(), 'lab-humo'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ channel: process.env.CANAL ?? 'chrome' });
  const errores = [];
  async function con(codigo, nombre, rutas, ancho = 1280) {
    const ctx = await b.newContext({ viewport: { width: ancho, height: 900 } });
    const p = await ctx.newPage();
    p.on('console', (m) => m.type() === 'error' && errores.push(`${nombre}: ${m.text()}`));
    p.on('pageerror', (e) => errores.push(`${nombre}: ${e.message}`));
    await p.goto(BASE);
    await p.fill('input[aria-label=Code]', codigo);
    await p.click('button[type=submit]');
    await p.waitForSelector('.barra', { timeout: 15000 });
    for (const r of rutas) {
      await p.goto(BASE + r); await p.waitForTimeout(700);
      await p.screenshot({ path: path.join(OUT, `${nombre}-${r.replace(/[^a-z0-9]+/gi, '_')}-${ancho}.png`), fullPage: false });
    }
    await ctx.close();
  }
  await con(C.teo, 'teo', ['#/', '?bandeja=a#/bandeja', '?bandeja=b#/bandeja', '?bandeja=c#/bandeja', '#/decidir']);
  await con(C.lectores.mara.codigo, 'mara', ['?comentar=a#/', '?comentar=b#/', '?comentar=c#/', '#/mio', '?responder=a#/responder', '?responder=b#/responder', '?responder=c#/responder']);
  await con(C.lectores.ruth.codigo, 'ruth', ['#/mio'], 375);
  console.log(errores.length ? errores.join('\n') : 'sin errores'); console.log(OUT);
  await b.close();
})();
