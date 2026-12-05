// @linked docs/specs/2026-12-05-saved-settings-voice-design.md
import { enterRoute } from './browser-routes.mjs';
import assert from 'node:assert/strict';
import { SETTINGS_KEY } from '../settings.mjs';

export async function verifySettings(browser,url) {
  for (const width of [320,390]) {
    const context = await browser.newContext({viewport:{width,height:width===320?640:844},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      await page.goto(url);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      await context.setOffline(true);
      await enterRoute(page);
      const panel = page.locator('#settings-open');
      const save = page.getByRole('button',{name:'Guardar ajustes'});
      const status = page.locator('#settings-status');
      const weight = page.locator('#weight');
      const weightStatus = page.locator('#weight-status');
      const stored = () => page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SETTINGS_KEY);
      const weightStored = () => page.evaluate(()=>localStorage.getItem('entrena-en-casa:weight:v1'));
      const begin = page.locator('#start');

      assert.equal(await save.isVisible(),false);
      const rect = await begin.boundingBox();
      assert.ok(rect && rect.y + rect.height <= (width===320?640:844));
      await page.getByText('30 min',{exact:true}).tap();
      await page.getByText('Brazos, pecho y abdomen',{exact:true}).tap();
      await page.getByText('Estándar',{exact:true}).tap();
      await panel.tap();
      assert.equal(await save.isVisible(),true);
      assert.ok((await save.boundingBox()).height>=44);
      await page.locator('#board').check();
      await page.locator('#music').check();
      await page.locator('#music-style').selectOption('hard');
      await weight.fill('72.5');
      await save.tap();
      assert.match(await status.textContent(),/Ajustes guardados/);
      assert.equal(await status.getAttribute('role'),'status');
      assert.deepEqual(await stored(),{minutes:30,focus:'upper',level:'standard',board:true,music:true,style:'hard',voice:true});
      assert.equal(await weightStored(),null);
      await page.locator('#remember-weight').check();
      assert.match(await weightStatus.textContent(),/automáticamente/);
      assert.deepEqual(JSON.parse(await weightStored()),{kg:72.5});

      await page.reload();
      await enterRoute(page);
      assert.match(await begin.textContent(),/30 min/);
      assert.equal(await weight.inputValue(),'72.5');
      assert.equal(await page.locator('#board').isChecked(),true);
      assert.equal(await page.locator('#music-style').inputValue(),'hard');
      await panel.tap();
      await page.locator('#voice-enabled').uncheck();
      assert.equal((await stored()).voice,false);
      await page.locator('#settings-close').tap();
      await page.locator('#plan-open').tap();
      await page.locator('#plan-prepare').tap();
      assert.match(await begin.textContent(),/5 min/);
      await panel.tap();
      await save.tap();
      assert.match(await status.textContent(),/no sustituye tu rutina habitual/);
      assert.equal((await stored()).minutes,30);
      assert.equal((await stored()).focus,'upper');
      await page.locator('#settings-close').tap();
      await page.locator('#route-back').tap();
      await page.locator('#plan-open').waitFor();
      assert.match(await begin.textContent(),/30 min/);

      await panel.tap();
      await page.getByRole('button',{name:'Olvidar peso'}).tap();
      assert.equal(await weightStored(),null);
      await weight.fill('68');
      await save.tap();
      assert.equal(await weightStored(),null);
      await page.evaluate(()=>{
        Storage.prototype.setItem = () => { throw new DOMException('Blocked','QuotaExceededError'); };
      });
      await save.tap();
      assert.match(await status.textContent(),/No se pudieron guardar/);
      await page.locator('#remember-weight').tap();
      assert.equal(await page.locator('#remember-weight').isChecked(),false);
      assert.match(await weightStatus.textContent(),/No se pudo guardar/);
      await page.reload();
      await enterRoute(page);
      assert.match(await begin.textContent(),/30 min/);
      assert.equal(await weight.inputValue(),'');
      assert.equal(await page.locator('#voice-enabled').isChecked(),false);
    } finally {
      await context.close();
    }
  }
}
