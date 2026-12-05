// @linked docs/specs/2026-12-05-workout-update-design.md
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { observeAudioFiles } from './browser-voice.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = new URL('../', import.meta.url);
const prefix = '/entrena-en-casa/';
const v6 = '003c7ed9d03d292c53b6503536290f0cea0aa071';
const v7 = 'b7580535750aa9dd6f02bc09aebf0494ff2fab3b';
const v8 = '451330d4d27e0117b4732cdb9468fa5954db161a';
const v9 = '9bd4339a5c9e1386bbdd9336c91c3e2c84496c18';
const v10 = 'ae5ecf9c0376d71ad32d87e93fcf782d5a84af8e';
const previousReleases = [
  '3ec4098ee7a0cbe6c459bcf639aa8ea19dc648f2',
  '5f511fb84051009b14dddabef8c3e7754b06cd22',
  'bdd57fd60e0a27252f081dbe6c9ec9d79b1ebdc0',
  '588e73ac870c9712ad88248fc2843adfc5bce23b',
  'b8a8cc6add7946720dd1459ae5f630849b18161d',
  v6,
  v7,
  v8,
  v9,
  v10,
];
const types = {html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webmanifest:'application/manifest+json',svg:'image/svg+xml',png:'image/png',mp3:'audio/mpeg'};
let version, simulateNextRelease = false;
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const path = pathname === prefix ? 'index.html' : pathname.slice(prefix.length);
  if (!pathname.startsWith(prefix) || !/^(?:(?:icons|voice-audio)\/)?[a-z0-9._-]+$/.test(path)) return res.writeHead(404).end();
  try {
    let data = version
      ? execFileSync('git',['show', `${version}:${path}`], {cwd:root, stdio:['ignore','pipe','ignore']})
      : await readFile(new URL(path, root));
    if (simulateNextRelease && path === 'sw.js') data = data.toString().replace("PREFIX + 'v11'", "PREFIX + 'v12'");
    if (simulateNextRelease && path === 'index.html') data = data.toString().replace('Versión 11', 'Versión 12');
    res.writeHead(200, {'Content-Type':types[path.split('.').at(-1)], 'Cache-Control':'no-store'}).end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const browser = await chromium.launch({...(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {}),args:['--no-sandbox']});
try {
  for (const previous of previousReleases) {
    version = previous;
    const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page = await context.newPage();
    if (previous === v10) await observeAudioFiles(page);
    await page.goto(`http://127.0.0.1:${server.address().port}${prefix}`);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    assert.equal(await page.locator('header #share-app').count(), [v7,v8,v9,v10].includes(previous) ? 1 : 0);
    if ([v6,v7,v8,v9,v10].includes(previous)) {
      await page.locator('#settings-panel > summary').click();
      await page.locator('#weight').fill('72.5');
      await page.locator('#remember-weight').check();
      await page.locator('#settings-panel > summary').click();
    }
    await page.evaluate(() => localStorage.setItem('entrena-en-casa:history:v1', '[{"date":"2026-12-05","seconds":300,"kcal":null}]'));
    if (previous === v10) await page.evaluate(() => localStorage.setItem('entrena-en-casa:plan:v1', '2'));
    await page.locator('#start').click();
    await page.waitForFunction(() => document.getElementById('pause').textContent === 'Pausar');
    await page.evaluate(() => navigator.serviceWorker.addEventListener('controllerchange', () => { window.upgraded = true; }, {once:true}));
    version = null;
    await page.evaluate(async () => { const registration = await navigator.serviceWorker.ready; await registration.update(); });
    await page.waitForFunction(() => window.upgraded, null, {timeout:4000});
    assert.equal(await page.locator('#session').isVisible(), true);
    assert.equal(await page.locator('#pause').textContent(), 'Pausar');
    await context.setOffline(true);
    await page.reload();
    assert.equal(await page.locator('#settings-panel > summary').isVisible(), true);
    assert.equal(await page.getByText('Versión 11', {exact:true}).isVisible(), true);
    assert.deepEqual(await page.evaluate(() => caches.keys()), ['entrena-en-casa:/entrena-en-casa/:v11']);
    assert.equal(await page.locator('#plan-prepare').isVisible(), false);
    assert.equal(await page.locator('#update-app').isVisible(), false);
    assert.equal(await page.locator('header').getByRole('button', {name:'Compartir app'}).isVisible(), true);
    if ([v6,v7,v8,v9,v10].includes(previous)) {
      assert.equal(await page.locator('#weight').inputValue(), '72.5');
      assert.equal(await page.locator('#remember-weight').isChecked(), true);
    }
    await page.locator('#history-panel summary').click();
    assert.equal(await page.locator('#history-list li').count(),1);
    if (previous === v10) {
      assert.equal(await page.locator('#plan-progress').evaluate(el => el.value), 2);
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('entrena-en-casa:history:v1'))),
        [{date:'2026-12-05', seconds:300, kcal:null}]);
      await page.locator('#settings-panel > summary').click();
      await page.locator('#grip-guide > summary').click();
      assert.equal(await page.locator('#grip-guide figcaption').count(), 3);
      await page.getByText('Brazos, pecho y abdomen', {exact:true}).click();
      await page.getByText('Estándar', {exact:true}).click();
      await page.locator('#board').check();
      await page.locator('#music-style').selectOption({label:'Hard Dance'});
      await page.locator('#music').check();
      await page.evaluate(() => {
        const Native = window.AudioContext;
        window.playedDurations = [];
        // The constructor is saved when the application loads, so watch its native prototype.
        const original = Native.prototype.createBufferSource;
        Native.prototype.createBufferSource = function () {
          const source = original.call(this);
          const start = source.start.bind(source);
          source.start = (...args) => {
            window.playedDurations.push(source.buffer.duration);
            return start(...args);
          };
          return source;
        };
      });
      assert.equal(await page.evaluate(async () => {
        const resources = ['app.mjs','motion.mjs','music.js','voice.mjs','settings.mjs','voice-audio/warm.mp3','styles.css','manifest.webmanifest','icons/icon-192.png'];
        return !navigator.onLine && (await Promise.all(resources.map(async path => (await fetch('./'+path)).ok))).every(Boolean);
      }), true);
      assert.equal(await page.locator('#voice-enabled').isChecked(),true);
      await page.locator('#start').tap();
      await page.waitForFunction(() => window.clipTest.voices[0]?.audio);
      assert.ok(await page.evaluate(() => window.clipTest.requests.includes('warm')));
      await page.locator('#skip').click();
      assert.equal(await page.locator('#exercise-demo svg').getAttribute('data-exercise'), 'board');
      assert.ok(await page.locator('#exercise-demo .demo-equipment').getAttribute('d'));
      await page.waitForFunction(() => window.clipTest.voices[1]?.audio);
      assert.ok(await page.evaluate(() => window.clipTest.requests.includes('board')));
      await page.waitForFunction(() => window.playedDurations.some(duration => Math.abs(duration-12.8)<.001));
      for (let step = 0; step < 4; step++) await page.locator('#skip').click();
      assert.equal(await page.locator('#exercise').textContent(), 'Plancha de antebrazos');
      assert.equal(await page.locator('#exercise-demo figcaption').textContent(), 'Mantén la posición');
    }
    await context.close();
  }
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}${prefix}`);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  assert.equal(await page.locator('#update-app').isVisible(), false);
  await page.locator('#start').click();
  simulateNextRelease = true;
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    await new Promise((resolve, reject) => {
      navigator.serviceWorker.addEventListener('controllerchange', resolve, {once:true});
      registration.update().catch(reject);
    });
  });
  assert.equal(await page.locator('#session').isVisible(), true);
  assert.equal(await page.locator('#update-app').isVisible(), false);
  await page.locator('#exit').click();
  await page.getByRole('button',{name:'Terminar sesión',exact:true}).click();
  await page.getByRole('button',{name:'Actualizar app'}).click();
  await page.getByText('Versión 12',{exact:true}).waitFor();
  assert.equal(await page.locator('#update-app').isVisible(), false);
  await context.close();
  console.log('PASS installation upgrade from v1–v10, offline demos, grip guide, bundled audio and Hard Dance, preserved history, weight and plan, safe update prompt');
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
