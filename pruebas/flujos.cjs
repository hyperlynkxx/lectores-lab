// flujos.cjs · los flujos de CORRIDA.md, de punta a punta, con el Chrome del sistema
//   BASE=http://localhost:5191/lectores-lab/ ANCHO=375 node pruebas/flujos.cjs [comentario|respuesta|codigos|dos|todo]
const { chromium } = require('playwright');
const os = require('os'); const path = require('path'); const fs = require('fs');
const C = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.kx/lectores-lab/codigos.json'), 'utf8'));
const BASE = process.env.BASE ?? 'http://localhost:5191/lectores-lab/';
const ANCHO = Number(process.env.ANCHO ?? 1280);
const ALT = process.env.ALT ?? 'a';
const OUT = process.env.OUT ?? path.join(os.tmpdir(), 'lab-flujos'); fs.mkdirSync(OUT, { recursive: true });
const cual = process.argv[2] ?? 'todo';
const ok = []; const mal = [];
const chequear = (cond, que) => (cond ? ok : mal).push(que);

async function entrar(p, codigo, q = '') {
  if (p.url().startsWith('http')) { await p.evaluate(() => sessionStorage.clear()); await p.goto('about:blank'); }
  await p.goto(BASE + q + '#/');
  await p.waitForSelector('input[aria-label=Code]');
  await p.fill('input[aria-label=Code]', codigo);
  await p.click('button[type=submit]');
  await p.waitForSelector('.barra', { timeout: 20000 });
}
async function ir(p, q, ruta) { await p.goto(BASE + q + '#' + ruta); await p.waitForTimeout(400); }
const foto = (p, n) => p.screenshot({ path: path.join(OUT, `${n}-${ANCHO}.png`), fullPage: false });

async function comentario(b) {
  const ctx = await b.newContext({ viewport: { width: ANCHO, height: 860 } });
  const p = await ctx.newPage();
  const q = `?comentar=${ALT}&bandeja=${ALT}`;
  const texto = `Prueba ${Date.now()}: does this hold for podcasts too?`;
  await entrar(p, C.lectores.mara.codigo, q);
  await p.locator('[data-ancla="b20s3"]').first().click();
  await p.click('.barra-sel >> text=Comment');
  await p.fill('.nuevo-comentario textarea', texto);
  await foto(p, `comentario-${ALT}-escribiendo`);
  await p.click('.nuevo-comentario >> text=Send to Teo');
  await p.waitForTimeout(500);
  if (ALT === 'b') await p.locator('#b20 + .en-linea .en-linea-boton').click();
  if (ALT === 'c') { const pb = p.locator('.panel-boton'); if (!(await p.locator('.panel-hilos').count())) await pb.click(); }
  chequear(await p.locator(`.hilo >> text=${texto}`).count() > 0, `comentario ${ALT}: el lector ve su comentario`);
  await entrar(p, C.teo, q);
  await ir(p, '?bandeja=a', '/bandeja');
  await p.locator('.correo-fila', { hasText: texto.slice(0, 30) }).first().click();
  await p.fill('.correo-detalle .hilo textarea', 'Teo contesta: yes, and more so.');
  await p.click('.correo-detalle .hilo >> button:has-text("Answer")');
  await p.waitForTimeout(500);
  chequear(await p.locator('.correo-detalle .chip-aprobado').count() > 0, `comentario ${ALT}: contestar lo aprueba`);
  await foto(p, `comentario-${ALT}-teo-contesta`);
  await entrar(p, C.lectores.mara.codigo, q);
  await ir(p, q, '/mio');
  const h = p.locator('.hilo', { hasText: texto });
  chequear(await h.locator('text=Teo contesta').count() > 0, `comentario ${ALT}: el lector ve la respuesta de Teo`);
  await h.locator('textarea').fill('Then the piece needs a paragraph on audio.');
  await h.locator('button:has-text("Reply")').click();
  await p.waitForTimeout(400);
  chequear(await h.locator('.msj').count() === 3, `comentario ${ALT}: el hilo sigue (3 mensajes)`);
  await foto(p, `comentario-${ALT}-hilo`);
  await entrar(p, C.teo, q);
  await ir(p, '?bandeja=a', '/bandeja');
  chequear(await p.locator('.correo-fila.espera', { hasText: 'Then the piece needs' }).count() > 0, `comentario ${ALT}: vuelve a esperar a Teo`);
  await ctx.close();
}

async function respuesta(b) {
  const ctx = await b.newContext({ viewport: { width: ANCHO, height: 860 } });
  const p = await ctx.newPage();
  const q = `?responder=${ALT}&bandeja=a`;
  const titulo = `A test response ${Date.now()}`;
  await entrar(p, C.lectores.jonas.codigo, q);
  await ir(p, q, '/responder');
  await p.fill('.editor-titulo', titulo);
  await p.locator('.editor textarea.area').first().fill('The order of framing is the real claim. Speed only makes it visible.');
  // citar: A y B abren el modal; C usa la pestaña o la columna del texto
  if (ALT === 'c') { if (ANCHO < 860) await p.click('.pestanas >> text=The text'); await p.locator('.lado-fuente [data-ancla="b27s3"]').click(); }
  else { await p.locator('button:has-text("Quote a passage")').first().click(); await p.locator('.modal [data-ancla="b27s3"]').click(); }
  chequear(await p.locator('.editor .cita-ancla').count() > 0, `respuesta ${ALT}: la cita entra`);
  await p.locator('button:has-text("Link or video")').first().click();
  await p.fill('.adjuntar input >> nth=0', 'https://youtu.be/aircAruvnKk');
  await p.fill('.adjuntar input >> nth=1', 'An explainer');
  await p.click('.adjuntar >> text=Attach');
  chequear(await p.locator('.editor iframe').count() > 0, `respuesta ${ALT}: el video queda embebido`);
  await p.waitForTimeout(600);
  await p.reload(); await p.waitForSelector('.editor', { timeout: 15000 });
  chequear((await p.inputValue('.editor-titulo')) === titulo, `respuesta ${ALT}: el borrador sobrevive a recargar`);
  await foto(p, `respuesta-${ALT}-editor`);
  await p.click('.editor-pie >> text=Send to Teo');
  await p.waitForSelector('.mio', { timeout: 10000 });
  chequear(await p.locator('.mio-resp', { hasText: titulo }).count() > 0, `respuesta ${ALT}: aparece en lo del lector`);
  await entrar(p, C.teo, q);
  await ir(p, `?bandeja=a&responder=${ALT}`, '/bandeja');
  await p.locator('.correo-fila', { hasText: titulo }).first().click();
  await p.click('.correo-detalle >> button:has-text("Answer")');
  const fuente = ALT === 'c' ? '.contestar .lado-fuente' : '.modal';
  if (ALT === 'c') { if (ANCHO < 860) await p.click('.contestar .pestanas >> text=The text'); }
  else await p.locator('.contestar button:has-text("Quote a passage")').first().click();
  await p.locator(`${fuente} .fx-oracion`, { hasText: 'The order of framing is the real claim.' }).first().click();
  await p.locator('.contestar textarea.area').last().fill('Agreed, and order is exactly what anchoring measures. I will rewrite the middle.');
  await p.click('.contestar >> text=Send the answer');
  await p.waitForSelector('.ix-columnas', { timeout: 10000 });
  const suya = await p.locator('mark[data-lado=suya]').count(); const tuya = await p.locator('mark[data-lado=tuya]').count();
  chequear(suya > 0 && tuya > 0, `respuesta ${ALT}: la vista de dos columnas se arma sola (${suya}/${tuya} marcas)`);
  await foto(p, `respuesta-${ALT}-dos-columnas`);
  await entrar(p, C.lectores.jonas.codigo, q);
  await ir(p, q, '/mio');
  await p.locator('.mio-resp', { hasText: titulo }).locator('a.btn-primario').click();
  await p.waitForSelector('.ix-columnas');
  chequear(await p.locator('mark[data-lado=tuya]').count() > 0, `respuesta ${ALT}: el lector ve las dos columnas`);
  await ctx.close();
}

async function codigos(b) {
  const ctx = await b.newContext({ viewport: { width: ANCHO, height: 860 } });
  const p = await ctx.newPage();
  await p.goto(BASE);
  await p.waitForSelector('input[aria-label=Code]');
  chequear((await p.locator('.fx').count()) === 0, 'sin código no se ve el texto');
  const cuerpo = await p.content();
  chequear(!/Mara|Ruth|Jonas|Hi Teo/.test(cuerpo), 'sin código no hay nada de los lectores en la página');
  await p.fill('input[aria-label=Code]', 'luna-faro-sal-0420');
  await p.click('button[type=submit]');
  await p.waitForSelector('.puerta-error', { timeout: 15000 });
  chequear(true, 'un código inventado no abre');
  await p.fill('input[aria-label=Code]', C.lectores.mara.codigo.toUpperCase() + ' ');
  await p.click('button[type=submit]');
  await p.waitForSelector('.barra', { timeout: 15000 });
  chequear(true, 'el código abre con mayúsculas y espacios');
  await ir(p, '', '/bandeja');
  chequear((await p.locator('.bandeja').count()) === 0, 'un lector no abre la bandeja');
  await ir(p, '', '/decidir');
  chequear((await p.locator('.decidir').count()) === 0, 'un lector no abre /decidir');
  await ir(p, '', '/mio');
  const texto = await p.locator('main').innerText();
  chequear(!/Ruth|Jonas|\bCat\b|referential reality/.test(texto) && /Deskilling/.test(texto), 'un lector ve solo lo suyo');
  const regs = await p.evaluate(async () => (await (await fetch('datos/registros.json')).json()).map((r) => r.id));
  let abre = 0;
  for (const id of regs) {
    await ir(p, '', `/r/${id}`);
    if (await p.locator('.ix-columnas').count()) abre++;
  }
  chequear(abre === 0, `un lector no abre la vista de dos columnas de otro (${abre} abiertas)`);
  await ctx.close();
}

async function dos(b) {
  const q = '?almacen=servidor&comentar=a';
  const mk = async (codigo) => {
    const c = await b.newContext({ viewport: { width: ANCHO, height: 860 } });
    const p = await c.newPage();
    await entrar(p, codigo, q);
    return { c, p };
  };
  const [m, r] = await Promise.all([mk(C.lectores.mara.codigo), mk(C.lectores.ruth.codigo)]);
  const t = Date.now();
  const comentar = async ({ p }, quien) => {
    await p.locator('[data-ancla="b18s2"]').first().click();
    await p.click('.barra-sel >> text=Comment');
    await p.fill('.nuevo-comentario textarea', `${quien} a la vez ${t}`);
    await p.click('.nuevo-comentario >> text=Send to Teo');
  };
  await Promise.all([comentar(m, 'Mara'), comentar(r, 'Ruth')]);
  await m.p.waitForTimeout(3500);
  chequear((await m.p.locator(`text=Ruth a la vez ${t}`).count()) === 0, 'dos a la vez: Mara no ve lo de Ruth');
  chequear((await m.p.locator(`text=Mara a la vez ${t}`).count()) > 0, 'dos a la vez: Mara ve lo suyo');
  const te = await mk(C.teo);
  await ir(te.p, '?almacen=servidor&bandeja=a', '/bandeja');
  const ambos = await te.p.locator('.correo-fila', { hasText: `a la vez ${t}` }).count();
  chequear(ambos === 2, `dos a la vez: Teo recibe los dos (${ambos})`);
  await foto(te.p, 'dos-a-la-vez-teo');
  for (const x of [m, r, te]) await x.c.close();
}

(async () => {
  const b = await chromium.launch({ channel: process.env.CANAL ?? 'chrome' });
  const correr = { comentario, respuesta, codigos, dos };
  for (const [n, f] of Object.entries(correr)) {
    if (cual !== 'todo' && cual !== n) continue;
    try {
      await f(b);
    } catch (e) {
      mal.push(`${n} ${ALT} ${ANCHO}: se cortó: ${e.message.split('\n')[0]}`);
    }
  }
  await b.close();
  console.log(`ANCHO ${ANCHO} ALT ${ALT}`);
  for (const x of ok) console.log('  ok   ', x);
  for (const x of mal) console.log('  FALLA', x);
  process.exit(mal.length ? 1 : 0);
})();
