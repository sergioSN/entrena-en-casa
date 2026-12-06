// @linked docs/specs/2026-12-05-workout-update-design.md
import { enterRoute } from './browser-routes.mjs';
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
const v11 = 'ad0326d3a22dee94f2716d54c880a69e20fb790c';
const v12 = 'bc51b5231feba535c9c80caca5c11e5711c252f2';
const v13 = '3b0fc6fe3d1f30d912c7cca4fc493d3639d010a0';
const v14 = '40983cebbe8a108f6d546ed98be3223701767546';
const v15 = 'dc64be7d0c78a3c87f7c17c937c80ddbea809a70';
const v16 = '4c227e4d83f8b05a42b77d20261a9d886490d5df';
const v17 = '4084274eae678ce1d89a527ccb3fd85779b8d1a4';
const v18 = 'c373e26eaeb853f573cd253a878ab70943347325';
const v19 = 'a1b4511f798c62cb95574e6cd3b82be0baf6ba70';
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
  v11,
  v12,
  v13,
  v14,
  v15,
  v16,
  v17,
  v18,
  v19,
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
    if (simulateNextRelease && path === 'sw.js') data = data.toString().replace("PREFIX + 'v20'", "PREFIX + 'v21'");
    if (simulateNextRelease && path === 'index.html') data = data.toString().replace('Versión 20', 'Versión 21');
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
    if ([v11,v12,v13,v14,v15,v16,v17,v18,v19].includes(previous)) await observeAudioFiles(page);
    await page.goto(`http://127.0.0.1:${server.address().port}${prefix}`);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    if ([v17,v18,v19].includes(previous)) await enterRoute(page);
    assert.equal(await page.locator('header #share-app').count(), [v7,v8,v9,v10,v11,v12,v13,v14,v15,v16,v17,v18,v19].includes(previous) ? 1 : 0);
    if ([v6,v7,v8,v9,v10,v11,v12,v13,v14,v15,v16,v17,v18,v19].includes(previous)) {
      await page.locator(previous === v19 ? '#settings-open' : '#settings-panel > summary').click();
      await page.locator('#weight').fill('72.5');
      await page.locator('#remember-weight').check();
      if (previous === v19) await page.keyboard.press('Escape');
      else await page.locator('#settings-panel > summary').click();
    }
    const previousHistory = [{date:'2026-12-05', seconds:300, kcal:null}];
    if ([v12,v13,v14,v15,v16,v17,v18,v19].includes(previous)) previousHistory.push({date:'2026-12-04', seconds:900, kcal:null, activity:'treadmill'});
    await page.evaluate(rows => localStorage.setItem('entrena-en-casa:history:v1', JSON.stringify(rows)), previousHistory);
    if ([v11,v12,v13,v14,v15,v16,v17,v18,v19].includes(previous)) await page.evaluate(({explicit,advanced}) => {
      localStorage.setItem('entrena-en-casa:plan:v1', '2');
      localStorage.setItem('entrena-en-casa:settings:v1', JSON.stringify({
        minutes:15,focus:'upper',level:advanced ? 'advanced' : 'standard',board:true,music:false,style:'hard',voice:false,
        ...(explicit && {musicExplicit:true}),
        ...(advanced && {variant:'b'}),
      }));
    }, {explicit:[v14,v15,v16,v17,v18,v19].includes(previous), advanced:[v18,v19].includes(previous)});
    const localState = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
    const saved = await localState();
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
    assert.equal(await page.locator('#route-picker').isVisible(),true);
    assert.equal(await page.locator('#start').isVisible(),false);
    await enterRoute(page);
    assert.equal(await page.locator('#settings-open').isVisible(), true);
    assert.equal(await page.getByText('Versión 20', {exact:true}).isVisible(), true);
    assert.deepEqual(await page.evaluate(() => caches.keys()), ['entrena-en-casa:/entrena-en-casa/:v20']);
    assert.equal(await page.locator('#plan-prepare').isVisible(), false);
    assert.equal(await page.locator('#update-app').isVisible(), false);
    assert.equal(await page.locator('header').getByRole('button', {name:'Compartir app'}).isVisible(), true);
    if ([v6,v7,v8,v9,v10,v11,v12,v13,v14,v15,v16,v17,v18,v19].includes(previous)) {
      assert.equal(await page.locator('#weight').inputValue(), '72.5');
      assert.equal(await page.locator('#remember-weight').isChecked(), true);
    }
    await page.locator('#history-panel summary').click();
    assert.equal(await page.locator('#history-list li').count(),previousHistory.length);
    if ([v12,v13,v14,v15,v16,v17,v18,v19].includes(previous)) assert.deepEqual(await localState(), saved);
    if ([v11,v12,v13,v14,v15,v16,v17,v18,v19].includes(previous)) {
      assert.equal(await page.locator('#plan-progress').evaluate(el => el.value), 2);
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('entrena-en-casa:history:v1'))),
        previousHistory);
      assert.match(await page.locator('#start').textContent(),/15 min/);
      assert.equal(await page.locator('#voice-enabled').isChecked(),false);
      assert.equal(await page.locator('#board').isChecked(),true);
      const expectedLevel = [v18,v19].includes(previous) ? 'advanced' : 'standard';
      assert.equal(await page.locator(`input[name=level][value=${expectedLevel}]`).isChecked(),true);
      if ([v18,v19].includes(previous)) assert.equal(await page.locator('#routine-variant').textContent(),'Circuito B');
      assert.equal(await page.locator('#music-style').inputValue(),'hard');
      assert.equal(await page.locator('#music').isChecked(),![v14,v15,v16,v17,v18,v19].includes(previous));
      const cached = await page.evaluate(async () => {
        const resources = ['voice-audio/push-floor.mp3','voice-audio/burpee.mp3','voice-audio/deadbug.mp3','treadmill.mjs','motion.mjs','stretching.mjs','voice.mjs','settings.mjs','styles.css','icons/icon-192.png',
          ...['warm','walk','trot','rest','cool','finish'].map(name=>`voice-audio/cinta-${name}.mp3`)];
        return !navigator.onLine && (await Promise.all(resources.map(async path => (await fetch('./'+path)).ok))).every(Boolean);
      });
      assert.equal(cached,true);
      await page.locator('#settings-open').click();
      await page.locator('#voice-enabled').check();
      await page.locator('#settings-close').click();
      await enterRoute(page,'treadmill');
      await page.locator('#start').tap();
      await page.waitForFunction(() => window.clipTest.voices[0]?.audio);
      assert.ok(await page.evaluate(() => window.clipTest.requests.includes('cinta-warm')));
      await page.locator('#skip').click();
      await page.waitForFunction(() => window.clipTest.voices[1]?.audio);
      assert.ok(await page.evaluate(() => window.clipTest.requests.includes('cinta-walk')));
      assert.equal(await page.locator('#exercise-demo').isVisible(),true);
      assert.ok(await page.locator('#exercise-demo .demo-equipment').getAttribute('d'));
      assert.equal(await page.locator('#exercise-demo svg').getAttribute('data-exercise'),'cinta-walk');
      if ([v12,v13,v14,v15,v16,v17,v18,v19].includes(previous)) {
        await page.clock.install();
        await page.clock.fastForward(300500);
        const openStretch = page.getByRole('button',{name:'Estirar',exact:true});
        await openStretch.waitFor();
        await page.waitForFunction(() => window.clipTest.requests.at(-1) === 'cinta-finish' && window.clipTest.active === 1);
        const beforeStretch = await localState();
        const audioRequests = await page.evaluate(() => window.clipTest.requests.slice());
        await openStretch.tap();
        const stretch = page.getByRole('dialog',{name:'Estirar',exact:true});
        assert.equal(await stretch.locator('#stretch-area').textContent(),'Después de la cinta');
        assert.equal(await page.evaluate(() => window.clipTest.active), 0);
        await stretch.getByRole('button',{name:'Cerrar'}).tap();
        assert.deepEqual(await page.evaluate(() => window.clipTest.requests), audioRequests);
        assert.deepEqual(await localState(), beforeStretch);
      }

    }
    await context.close();
  }
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}${prefix}`);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  assert.equal(await page.locator('#update-app').isVisible(), false);
  await enterRoute(page);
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
  await page.getByText('Versión 21',{exact:true}).waitFor();
  assert.equal(await page.locator('#update-app').isVisible(), false);
  await context.close();
  console.log('PASS installation upgrade from v1–v19, offline stretching, treadmill and audio, preserved history, weight, settings and plan, safe update prompt');
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
