// @linked docs/specs/2026-12-05-higher-levels-design.md
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { asClock,buildRoutine } from '../routines.mjs';
import { enterRoute } from './browser-routes.mjs';
import { observeAudioFiles } from './browser-voice.mjs';

export async function verifyLevels(browser,url) {
  for (const [width,height] of [[320,640],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      await observeAudioFiles(page);
      await page.goto(url);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      const pick = name => page.getByText(name,{exact:true}).tap();
      const start = page.locator('#start'), settings = page.locator('#settings-open');
      const skip = () => page.locator('#skip').tap();
      const stored = () => page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
      const preview = () => page.locator('#preview li').allTextContents();
      const boxCheck = async () => {
        const box = await start.boundingBox();
        assert.ok(box && box.y>=0 && box.y+box.height<=height);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      };
      const shot = async (name, view=page) => {
        if (process.env.LEVEL_SCREENSHOTS) await view.screenshot({path:join(process.env.LEVEL_SCREENSHOTS,`${width}-${name}.png`)});
      };
      const cue = key => page.waitForFunction(id=>window.clipTest.requests.at(-1)===id
        && window.clipTest.active===1 && window.clipTest.voices.at(-1)?.audio,key);

      await enterRoute(page);
      await pick('Avanzado');
      await pick('15 min');
      await boxCheck();
      await shot('ejercicios');
      await settings.tap();
      await page.locator('#change-routine').tap();
      await page.locator('#board').check();
      await page.locator('#weight').fill('72');
      await page.locator('#remember-weight').check();
      await page.locator('#save-settings').tap();
      await page.locator('#settings-close').tap();
      const before = await stored();
      const expected = await preview();
      assert.ok(expected.includes('Flexión lenta con tabla'));
      await context.setOffline(true);
      await page.reload();
      assert.equal(await page.locator('#route-picker').isVisible(),true);
      assert.equal(await start.isVisible(),false);
      await enterRoute(page);
      await boxCheck();
      assert.equal(await page.locator('input[name=level][value=advanced]').isChecked(),true);
      assert.match(await page.locator('#selection-summary').textContent(),/Avanzado.*Con tabla/);
      assert.equal(await page.locator('#routine-variant').textContent(),'Circuito B');
      assert.equal(await page.locator('#board').isChecked(),true);
      assert.deepEqual(await preview(),expected);
      assert.deepEqual(await stored(),before);

      await page.clock.install();
      await start.tap();
      const routine = buildRoutine(15,{level:'advanced',variant:'b',board:true});
      const heard = new Set();
      const samples = new Map([['bridge-offset',2600],['board-tempo',2900],['bird-hold',1800],['deadbug-long',1400]]);
      for (const step of routine.slice(1)) {
        await skip();
        assert.equal(await page.locator('#exercise').textContent(),step.title);
        assert.equal(await page.locator('#timer').textContent(),asClock(step.seconds));
        if (samples.has(step.key) && !heard.has(step.key)) {
          heard.add(step.key);
          await cue(step.key);
          if (process.env.LEVEL_SCREENSHOTS) {
            await page.clock.runFor(samples.get(step.key));
            await shot(step.key,page.locator('#exercise-demo svg'));
          }
        }
      }
      assert.ok(!expected.some(title=>!routine.some(step=>step.title===title)));
      assert.equal(heard.size,samples.size);
      await skip();
      await page.locator('#restart').tap();

      await page.locator('#plan-open').tap();
      const next = page.getByRole('button',{name:'Ver próxima sesión'});
      const fromFree = await stored();
      await next.tap();
      await pick('Intenso');
      await boxCheck();
      await shot('plan');
      assert.deepEqual(await stored(),fromFree);
      await start.tap();
      await page.clock.fastForward(180400); // 90 of 120 work seconds before skipping the remaining block.
      await skip();
      await skip();
      await page.clock.fastForward(75100);
      await page.getByText(/No se ha avanzado/).waitFor();
      await page.locator('#restart').tap();
      assert.equal(await page.locator('input[name=level][value=advanced]').isChecked(),true);
      assert.deepEqual(await preview(),expected);
      assert.equal((await stored())['entrena-en-casa:plan:v1'],undefined);

      await page.locator('#plan-open').tap();
      await next.tap();
      await pick('Intenso');
      await start.tap();
      await page.clock.fastForward(301000);
      await page.getByText('Sesión 1 de 6 del plan completada.',{exact:true}).waitFor();
      await page.locator('#restart').tap();
      assert.equal(await page.locator('input[name=level][value=advanced]').isChecked(),true);
      assert.equal((await stored())['entrena-en-casa:plan:v1'],'1');
      assert.equal((await stored())['entrena-en-casa:settings:v1'],before['entrena-en-casa:settings:v1']);
      console.log(`NIV-1/3/4 at ${width}px: layout, advanced circuit/board/preview offline and temporary plan level with threshold`);
    } finally {
      await context.close();
    }
  }
}
