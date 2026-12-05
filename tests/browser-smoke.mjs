// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
// Optional developer-only smoke: use an installed Playwright without adding a site dependency.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = new URL('../', import.meta.url);
const prefix = '/entrena-en-casa/';
const files = [
  'index.html', 'app.mjs', 'styles.css', 'routines.mjs', 'timer.mjs', 'motion.mjs', 'music.js', 'history.mjs', 'plan.mjs', 'sw.js', 'manifest.webmanifest',
  'icons/app.svg', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
];
const types = {html:'text/html; charset=utf-8', mjs:'text/javascript; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8', webmanifest:'application/manifest+json', svg:'image/svg+xml', png:'image/png'};
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = pathname === prefix ? 'index.html' : pathname.slice(prefix.length);
  if (!pathname.startsWith(prefix) || !files.includes(file)) return res.writeHead(404).end();
  try {
    const body = await readFile(new URL(file, root));
    res.writeHead(200, {'Content-Type': types[file.split('.').at(-1)], 'Cache-Control':'no-store'}).end(body);
  } catch {
    res.writeHead(500).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}${prefix}`;
const browser = await chromium.launch({
  ...(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {}),
  args: ['--no-sandbox'],
});
try {
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page = await context.newPage();
  const errors = [], external = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (!r.url().startsWith(url)) external.push(r.url()); });
  await page.addInitScript(() => {
    window.testAudio = [];
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      constructor() { super(); window.testAudio.push({context:this, sources:0, nonSilent:false, stopped:0}); }
      createBufferSource() {
        const source = super.createBufferSource();
        const test = window.testAudio.find(row => row.context === this);
        const start = source.start.bind(source), stop = source.stop.bind(source);
        source.start = (...args) => {
          test.sources++;
          test.nonSilent = source.buffer.getChannelData(0).some(sample => Math.abs(sample) > .05);
          return start(...args);
        };
        source.stop = (...args) => { test.stopped++; return stop(...args); };
        return source;
      }
    };
  });
  await page.goto(url);
  assert.equal(await page.title(), 'Entrena en casa');
  assert.equal(await page.locator('#update-app').isVisible(), false);
  // UX-1/2: the first screen is ready to train, with optional content collapsed.
  for (const [width, height] of [[320,640], [390,844]]) {
    await page.setViewportSize({width,height});
    const start = await page.locator('#start').boundingBox();
    assert.ok(start && start.y + start.height <= height, 'start visible above fold');
    assert.equal(await page.locator('#settings-panel').getAttribute('open'), null);
    assert.equal(await page.locator('#plan-panel').getAttribute('open'), null);
    assert.equal(await page.locator('#history-panel').getAttribute('open'), null);
  }
  assert.equal(await page.locator('#music').isVisible(), false);
  await page.locator('#settings-panel > summary').click();
  assert.equal(await page.locator('#music').isVisible(), true);
  await page.locator('#music').check();
  assert.match(await page.locator('#selection-summary').textContent(), /Con música/);
  await page.locator('#music').uncheck();
  await page.locator('#weight').fill('501');
  await page.locator('#settings-panel > summary').click();
  await page.locator('#start').click();
  assert.equal(await page.locator('#settings-panel').getAttribute('open'), '');
  assert.equal(await page.locator('#session').isVisible(), false);
  await page.locator('#weight').fill('');
  await page.getByRole('button', {name:'Ver animación de ejemplo'}).click();
  const previewY = await page.locator('#preview-demo circle').getAttribute('cy');
  await page.waitForFunction(y => document.querySelector('#preview-demo circle').getAttribute('cy') !== y, previewY);
  await page.getByRole('button', {name:'Ocultar animación de ejemplo'}).click();
  assert.equal(await page.locator('#preview-demo').isVisible(), false);
  assert.equal(await page.locator('#board').isDisabled(), true);
  assert.equal(await page.locator('#preview').getByText('Flexiones en pared').count(), 1);
  await page.locator('input[name=minutes][value="15"]').focus();
  await page.keyboard.press('Space');
  await page.locator('input[name=level][value="standard"]').focus();
  await page.keyboard.press('Space');
  await page.locator('#board').check({force:true});
  await page.waitForFunction(() => document.getElementById('preview').textContent.includes('Flexiones con tabla'));
  await page.getByRole('button', {name:'Empezar 15 min'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Calienta poco a poco');
  assert.equal(await page.locator('#exercise').evaluate(el => el === document.activeElement), true);
  await page.getByRole('button', {name:'Pausar',exact:true}).click();
  const before = await page.locator('#timer').textContent();
  await page.waitForTimeout(1100);
  assert.equal(await page.locator('#timer').textContent(), before);
  await page.getByRole('button', {name:'Continuar'}).click();
  await page.getByRole('button', {name:'Saltar paso'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Sentadilla cómoda');
  await page.getByRole('button', {name:'Saltar paso'}).click();
  await page.getByRole('button', {name:'Saltar paso'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Flexiones con tabla');
  await page.getByRole('button', {name:'Terminar', exact:true}).click();
  await page.getByRole('button', {name:'Seguir'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Flexiones con tabla');
  await page.getByRole('button', {name:'Terminar', exact:true}).click();
  await page.getByRole('button', {name:'Terminar sesión', exact:true}).click();
  await page.locator('#setup').waitFor({state:'visible'});
  assert.equal(await page.locator('#setup').isVisible(), true);
  for (const width of [320,390,1280]) {
    await page.setViewportSize({width,height:844});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `horizontal overflow at ${width}px`);
    assert.ok((await page.locator('#start').boundingBox()).height >= 44);
  }
  await page.waitForFunction(() => navigator.serviceWorker.controller != null);
  await context.setOffline(true);
  await page.reload();
  const previous = await page.evaluate(() => JSON.parse(localStorage.getItem('entrena-en-casa:history:v1') || '[]').length);
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#settings-panel > summary').click();
  await page.locator('#weight').fill('70');
  assert.equal(await page.locator('#music').isChecked(), false);
  await page.getByRole('button', {name:'Empezar 5 min'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Calienta poco a poco');
  assert.equal(await page.evaluate(() => window.testAudio.length), 0);
  const head = page.locator('#exercise-demo circle');
  const pose = await head.getAttribute('cy');
  await page.waitForTimeout(120);
  assert.equal(await head.getAttribute('cy'), pose);
  await page.getByRole('button', {name:'Animar ejercicio'}).click();
  await page.waitForFunction(initial => document.querySelector('#exercise-demo circle').getAttribute('cy') !== initial, pose);
  await page.locator('#session-music').check();
  await page.waitForFunction(() => window.testAudio[0]?.nonSilent && window.testAudio[0].context.state === 'running');
  await page.getByRole('button', {name:'Pausar',exact:true}).click();
  await page.waitForFunction(() => window.testAudio[0].stopped === 1 && window.testAudio[0].context.state === 'suspended');
  const frozen = await head.getAttribute('cy');
  await page.waitForTimeout(200);
  assert.equal(await head.getAttribute('cy'), frozen);
  await page.getByRole('button', {name:'Continuar'}).click();
  await page.waitForFunction(() => window.testAudio[0].sources === 2);
  await page.waitForTimeout(1200);
  await page.getByRole('button', {name:'Terminar',exact:true}).click();
  await page.getByRole('button', {name:'Terminar sesión',exact:true}).click();
  await page.waitForFunction(n => document.querySelectorAll('#history-list li').length === n + 1, previous);
  assert.equal(await page.locator('#week-chart li').count(), 7);
  const entries = await page.evaluate(() => JSON.parse(localStorage.getItem('entrena-en-casa:history:v1')));
  assert.deepEqual(Object.keys(entries[0]).sort(), ['date','kcal','seconds']);
  assert.ok(entries[0].seconds >= 1 && entries[0].seconds < 10 && Number.isInteger(entries[0].kcal));
  assert.equal(await page.locator('#weight').inputValue(), '');
  await page.reload();
  await page.locator('#history-panel summary').click();
  assert.equal(await page.locator('#history-list li').count(), previous + 1);
  await page.getByRole('button', {name:'Borrar historial',exact:true}).click();
  await page.getByRole('button', {name:'Cancelar',exact:true}).click();
  assert.equal(await page.locator('#history-list li').count(), previous + 1);
  await page.getByRole('button', {name:'Borrar historial',exact:true}).click();
  await page.locator('#history-dialog').getByRole('button', {name:'Borrar historial',exact:true}).click();
  await page.waitForFunction(() => document.getElementById('history-status').textContent === 'Historial borrado.');
  assert.equal(await page.evaluate(() => localStorage.getItem('entrena-en-casa:history:v1')), null);
  await page.locator('#settings-panel > summary').click();
  // PLAN-1/2/3/4: practice different content, then complete a real timed plan session offline.
  await page.getByText('Piernas y glúteos',{exact:true}).click();
  assert.equal(await page.locator('#board').isDisabled(), true);
  await page.getByText('Brazos, pecho y abdomen',{exact:true}).click();
  await page.waitForFunction(() => document.getElementById('preview').textContent.includes('Abrir los brazos'));
  await page.locator('#plan-panel > summary').click();
  await page.getByText('Ver las 6 sesiones',{exact:true}).click();
  assert.equal(await page.locator('#plan-sessions li').count(),6);
  await page.getByRole('button',{name:'Preparar sesión del plan'}).click();
  await page.getByText('Piernas y glúteos',{exact:true}).click();
  assert.equal(await page.locator('#plan-prepared').isVisible(),false);
  await page.getByRole('button',{name:'Preparar sesión del plan'}).click();
  assert.match(await page.locator('#plan-prepared').textContent(),/Sesión 1 del plan/);
  await page.getByRole('link',{name:'Ir a rutina libre'}).click();
  assert.equal(await page.locator('#plan-prepared').isVisible(),false);
  await page.getByRole('button',{name:'Preparar sesión del plan'}).click();
  await page.getByRole('button',{name:'Empezar 5 min'}).click();
  for (let i=0;i<10;i++) await page.getByRole('button',{name:'Saltar paso'}).click();
  assert.match(await page.locator('#plan-outcome').textContent(),/No se ha avanzado/);
  assert.equal(await page.locator('#plan-progress').evaluate(el=>el.value),0);
  await page.getByRole('button',{name:'Volver a las rutinas'}).click();
  await page.clock.install();
  await page.getByRole('button',{name:'Preparar sesión del plan'}).click();
  await page.getByRole('button',{name:'Empezar 5 min'}).click();
  await page.clock.fastForward(301000);
  await page.getByText('Sesión 1 de 6 del plan completada.',{exact:true}).waitFor();
  await page.reload();
  assert.match(await page.locator('#plan-summary').textContent(),/1 de 6.*Piernas y glúteos/);
  assert.equal(await page.locator('#plan-progress').evaluate(el=>el.value),1);
  if (process.env.UX_SCREENSHOT) {
    await page.setViewportSize({width:390,height:844});
    await page.screenshot({path:process.env.UX_SCREENSHOT});
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('PASS immediate start at 320/390 px, progressive disclosure, validation, mobile + desktop, board, reduced motion, real audio lifecycle, offline reload, local history, deletion and training plan');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
