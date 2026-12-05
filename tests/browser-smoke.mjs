// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
// Optional developer-only smoke: use an installed Playwright without adding a site dependency.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = new URL('../', import.meta.url);
const prefix = '/entrena-en-casa/';
const files = [
  'index.html', 'app.mjs', 'styles.css', 'routines.mjs', 'timer.mjs', 'sw.js', 'manifest.webmanifest',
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
  await page.goto(url);
  assert.equal(await page.title(), 'Entrena en casa');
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
  await page.getByRole('button', {name:'Pausar'}).click();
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
  assert.equal(await page.locator('#setup').isVisible(), true);
  for (const width of [320,390,1280]) {
    await page.setViewportSize({width,height:844});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `horizontal overflow at ${width}px`);
    assert.ok((await page.locator('#start').boundingBox()).height >= 44);
  }
  await page.waitForFunction(() => navigator.serviceWorker.controller != null);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', {name:'Empezar 5 min'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Calienta poco a poco');
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('PASS mobile + desktop, keyboard selection, board, pause, skip, exit and real offline reload under subpath');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
