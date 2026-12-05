// @linked docs/specs/2026-12-05-workout-update-design.md
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = new URL('../', import.meta.url);
const prefix = '/entrena-en-casa/';
const v6 = '003c7ed9d03d292c53b6503536290f0cea0aa071';
const previousReleases = [
  '3ec4098ee7a0cbe6c459bcf639aa8ea19dc648f2',
  '5f511fb84051009b14dddabef8c3e7754b06cd22',
  'bdd57fd60e0a27252f081dbe6c9ec9d79b1ebdc0',
  '588e73ac870c9712ad88248fc2843adfc5bce23b',
  'b8a8cc6add7946720dd1459ae5f630849b18161d',
  v6,
];
const types = {html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webmanifest:'application/manifest+json',svg:'image/svg+xml',png:'image/png'};
let version, simulateNextRelease = false;
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const path = pathname === prefix ? 'index.html' : pathname.slice(prefix.length);
  if (!pathname.startsWith(prefix) || !/^(?:icons\/)?[a-z0-9._-]+$/.test(path)) return res.writeHead(404).end();
  try {
    let data = version
      ? execFileSync('git',['show', `${version}:${path}`], {cwd:root, stdio:['ignore','pipe','ignore']})
      : await readFile(new URL(path, root));
    if (simulateNextRelease && path === 'sw.js') data = data.toString().replace("PREFIX + 'v7'", "PREFIX + 'v8'");
    if (simulateNextRelease && path === 'index.html') data = data.toString().replace('Versión 7', 'Versión 8');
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
    await page.goto(`http://127.0.0.1:${server.address().port}${prefix}`);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    assert.equal(await page.locator('header #share-app').count(), 0);
    if (previous === v6) {
      await page.locator('#settings-panel > summary').click();
      await page.locator('#weight').fill('72.5');
      await page.locator('#remember-weight').check();
      await page.locator('#settings-panel > summary').click();
    }
    await page.evaluate(() => localStorage.setItem('entrena-en-casa:history:v1', '[{"date":"2026-12-05","seconds":300,"kcal":null}]'));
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
    assert.equal(await page.getByText('Versión 7', {exact:true}).isVisible(), true);
    assert.deepEqual(await page.evaluate(() => caches.keys()), ['entrena-en-casa:/entrena-en-casa/:v7']);
    assert.equal(await page.locator('#plan-prepare').isVisible(), false);
    assert.equal(await page.locator('#update-app').isVisible(), false);
    assert.equal(await page.locator('header').getByRole('button', {name:'Compartir app'}).isVisible(), true);
    if (previous === v6) {
      assert.equal(await page.locator('#weight').inputValue(), '72.5');
      assert.equal(await page.locator('#remember-weight').isChecked(), true);
    }
    await page.locator('#history-panel summary').click();
    assert.equal(await page.locator('#history-list li').count(),1);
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
  await page.getByText('Versión 8',{exact:true}).waitFor();
  assert.equal(await page.locator('#update-app').isVisible(), false);
  await context.close();
  console.log('PASS installation upgrade from v1–v6, offline reload, preserved history and weight, safe update prompt');
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
