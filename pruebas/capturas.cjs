// capturas.cjs · las capturas de cada alternativa, para docs/capturas/ y para /decidir
// Solo con lectores inventados: nada de Cat en las capturas, que entran al repo público.
//   BASE=http://localhost:5191/lectores-lab/ OUT=docs/capturas node pruebas/capturas.cjs
const { chromium } = require('playwright');
const os = require('os');
const path = require('path');
const fs = require('fs');
const C = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.kx/lectores-lab/codigos.json'), 'utf8'));
const BASE = process.env.BASE ?? 'http://localhost:5191/lectores-lab/';
const OUT = process.env.OUT ?? 'docs/capturas';
fs.mkdirSync(OUT, { recursive: true });

async function entrar(b, codigo, ancho) {
  const ctx = await b.newContext({ viewport: { width: ancho, height: ancho < 600 ? 812 : 900 }, deviceScaleFactor: ancho < 600 ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto(BASE);
  await p.fill('input[aria-label=Code]', codigo);
  await p.click('button[type=submit]');
  await p.waitForSelector('.barra', { timeout: 20000 });
  return { ctx, p };
}
// lo de Cat no sale en las capturas, que van al repo público: se saca de la pantalla antes de sacarla
const foto = async (p, n) => {
  await p.evaluate(() => {
    const esconder = () => {
      for (const el of document.querySelectorAll('.correo-fila, .col-tarjeta, .tira-resp, .col-pregunta'))
        if (/^Cat/.test(el.querySelector('.quien')?.textContent?.trim() ?? '')) el.style.display = 'none';
    };
    esconder();
    new MutationObserver(esconder).observe(document.body, { childList: true, subtree: true });
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, `${n}.png`) });
  const queda = await p.evaluate(() => [...document.querySelectorAll('.quien')].some((q) => /^Cat/.test(q.textContent.trim()) && q.offsetParent !== null));
  if (queda) console.log('OJO: Cat quedó en', n);
};
const ir = async (p, q, ruta) => {
  await p.goto(BASE + q + '#' + ruta);
  await p.waitForTimeout(1600);
};
// una vista con el pasaje a la vista, sin la barra fija tapándolo
const mirar = (p, sel) => p.locator(sel).first().evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 140));

(async () => {
  const b = await chromium.launch({ channel: process.env.CANAL ?? 'chrome' });
  for (const ancho of [1280, 375]) {
    const s = ancho < 600 ? 'celu' : 'compu';
    // comentar: Mara tiene un hilo en b18 y un concepto en b14
    const m = await entrar(b, C.lectores.mara.codigo, ancho);
    for (const a of ['a', 'b', 'c']) {
      await ir(m.p, `?comentar=${a}`, '/');
      await mirar(m.p, '#b18');
      if (a === 'b') await m.p.locator('#b18 + .en-linea .en-linea-boton').click();
      if (a === 'c') await m.p.locator('.panel-boton').click();
      await m.p.waitForTimeout(300);
      await foto(m.p, `comentar-${a}-${s}`);
    }
    // companion: la misma oración, las tres formas
    for (const a of ['a', 'b', 'c']) {
      await ir(m.p, `?comentar=b&companion=${a}`, '/')
      await mirar(m.p, '#b18')
      await m.p.locator('[data-ancla="b18s2"]').first().click()
      await m.p.click('.barra-sel >> text=Ask the companion')
      await m.p.waitForTimeout(300)
      await foto(m.p, `companion-${a}-${s}`)
    }
    // responder: Ruth empieza una respuesta con una cita
    for (const a of ['a', 'b', 'c']) {
      await ir(m.p, `?responder=${a}`, '/responder');
      await foto(m.p, `responder-${a}-${s}`);
    }
    await m.ctx.close();
    // bandeja y dos columnas: Teo; la de dos columnas es la de Ruth (inventada)
    const t = await entrar(b, C.teo, ancho);
    for (const a of ['a', 'b', 'c']) {
      await ir(t.p, `?bandeja=${a}`, '/bandeja');
      if (a === 'a') await t.p.locator('.correo-fila').first().click();
      await t.p.waitForTimeout(300);
      await foto(t.p, `bandeja-${a}-${s}`);
    }
    await ir(t.p, '', '/bandeja');
    await t.p.click('.filtro >> text=All');
    await t.p.locator('.correo-fila', { hasText: 'Who interprets first' }).click();
    await t.p.click('.correo-detalle >> text=Side by side');
    await t.p.waitForSelector('.ix-columnas');
    await t.p.waitForTimeout(300);
    await foto(t.p, `dos-columnas-${s}`);
    await ir(t.p, '', '/decidir');
    await foto(t.p, `decidir-${s}`);
    await t.ctx.close();
  }
  await b.close();
  console.log(fs.readdirSync(OUT).join('\n'));
})();
