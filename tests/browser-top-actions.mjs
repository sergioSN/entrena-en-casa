// @linked docs/specs/2026-12-05-top-route-actions-design.md
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { enterRoute } from './browser-routes.mjs';

export async function verifyTopActions(browser,url) {
  for (const [width,height] of [[320,640],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      const settings = page.getByRole('button',{name:'Ajustar rutina',exact:true});
      const plan = page.getByRole('button',{name:'Plan de entrenamiento',exact:true});
      const back = page.getByRole('button',{name:'Atrás: volver a elegir',exact:true});
      const settingsPanel = page.getByRole('dialog',{name:'Ajustar rutina'});
      const planPanel = page.getByRole('dialog',{name:'Plan de entrenamiento'});
      const start = page.locator('#start');
      const box = async locator => {
        const b = await locator.boundingBox();
        assert.ok(b && b.y>=0 && b.x>=0 && b.y+b.height<=height && b.x+b.width<=width, JSON.stringify(b));
        assert.ok(b.width>=44 && b.height>=44);
        return b;
      };
      const capture = async name => {
        if (process.env.TOP_ACTIONS_SCREENSHOTS) await page.screenshot({path:join(process.env.TOP_ACTIONS_SCREENSHOTS,`${width}-${name}.png`)});
      };
      const assertFocus = async locator => assert.equal(await locator.evaluate(el=>el===document.activeElement),true);
      const assertOrder = async (first,last) => assert.equal(await page.evaluate(([a,b]) =>
        Boolean(document.querySelector(a).compareDocumentPosition(document.querySelector(b)) & Node.DOCUMENT_POSITION_FOLLOWING),[first,last]),true);
      const assertAbove = async (first,last) => {
        const a = await box(first), b = await last.boundingBox();
        assert.ok(a.y+a.height<=b.y);
      };
      const stored = () => page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
      await page.goto(url);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      await context.setOffline(true);
      await page.reload();
      await enterRoute(page);
      assert.equal(await settings.count(),1);
      assert.equal(await plan.count(),1);
      await box(back);
      await box(start);
      await assertOrder('#headline','#settings-open');
      await assertOrder('#plan-open','#route-focus');
      const settingsBox = await box(settings), planBox = await box(plan);
      assert.ok(settingsBox.x+settingsBox.width<=planBox.x);
      await assertAbove(settings,page.locator('#route-focus'));
      await assertAbove(plan,page.locator('#route-focus'));
      await capture('ejercicios');
      await settings.focus();
      await page.keyboard.press('Enter');
      await settingsPanel.waitFor();
      assert.match(await settingsPanel.ariaSnapshot(),/dialog "Ajustar rutina"/);
      await assertFocus(settingsPanel.getByRole('button',{name:'Cerrar'}));
      assert.equal(await page.locator('#weight').isVisible(),true);
      await page.keyboard.press('Escape');
      await settingsPanel.waitFor({state:'hidden'});
      await assertFocus(settings);
      const before = await stored();
      await plan.tap();
      await planPanel.waitFor();
      assert.match(await planPanel.ariaSnapshot(),/dialog "Plan de entrenamiento"/);
      await page.keyboard.press('Escape');
      await assertFocus(plan);
      assert.deepEqual(await stored(),before);
      await plan.tap();
      await planPanel.getByRole('button',{name:'Ver próxima sesión'}).tap();
      assert.equal(await page.locator('#headline').textContent(),'Próxima sesión del plan');
      await assertFocus(page.locator('#headline'));
      await box(start);
      assert.deepEqual(await stored(),before);
      await page.getByRole('button',{name:'Atrás: volver a Ejercicios',exact:true}).tap();
      await plan.waitFor();
      await assertFocus(plan);

      await back.focus();
      await page.keyboard.press('Enter');
      await page.locator('#route-picker').waitFor();
      await assertFocus(page.locator('#mode-exercises'));
      await enterRoute(page,'treadmill');
      await box(start);
      await box(back);
      await assertOrder('#settings-open','#treadmill-options');
      await assertAbove(settings,page.locator('#treadmill-options'));
      assert.equal(await plan.count(),0);
      await capture('cinta');
      await settings.tap();
      for (const id of ['music','music-style','voice-enabled']) assert.equal(await page.locator('#'+id).isVisible(),true);
      for (const id of ['route-level','route-focus','weight','board','plan-panel']) assert.equal(await page.locator('#'+id).isVisible(),false);
      await settingsPanel.getByRole('button',{name:'Cerrar'}).tap();
      await assertFocus(settings);
      await page.goBack();
      await page.locator('#route-picker').waitFor();
      await assertFocus(page.locator('#mode-treadmill'));
      assert.deepEqual(await stored(),before);
      console.log(`ACC-1/2/3 at ${width}px: visible actions, semantic dialogs, keyboard and browser Back offline`);
    } finally {
      await context.close();
    }
  }
}
