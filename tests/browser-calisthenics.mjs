// @linked docs/specs/2026-12-05-calisthenics-design.md
import { enterRoute } from './browser-routes.mjs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { observeAudioFiles } from './browser-voice.mjs';

export async function verifyCalisthenics(browser,url) {
  for (const [width,height] of [[320,640],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      await observeAudioFiles(page);
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await context.setOffline(true);
      await page.reload();
      await enterRoute(page);
      await page.clock.install();
      const settings = page.locator('#settings-open');
      const change = page.locator('#change-routine');
      const preview = () => page.locator('#preview li').allTextContents();
      const start = page.locator('#start'), skip = page.locator('#skip');
      const svg = page.locator('#exercise-demo svg');
      const sampleTimes = {
        lunge:[1200,3600], jack:[375,750], stepjack:[780,2300], burpee:[130,1100,3120],
        deadbug:[1100,3300], sideplank:[0],
      };
      const seen = new Set();
      async function compareRoutine() {
        const expected = await preview();
        const actual = [];
        if (await page.locator('#settings-close').isVisible()) await page.locator('#settings-close').tap();
        await start.tap();
        for (const title of expected) {
          await skip.tap();
          assert.equal(await page.locator('#exercise').textContent(),title);
          actual.push(title);
          const key = await svg.getAttribute('data-exercise');
          if (key in sampleTimes && !seen.has(key)) {
            seen.add(key);
            await page.waitForFunction(id=>window.clipTest.requests.at(-1)===id
              && window.clipTest.active===1 && window.clipTest.voices.at(-1)?.audio,key);
            const folder = process.env.CALISTHENICS_SCREENSHOTS;
            if (folder) {
              let elapsed = 0;
              for (const target of sampleTimes[key]) {
                await page.clock.runFor(target-elapsed);
                await svg.screenshot({path:join(folder,`${width}-${key}-${target}.png`)});
                elapsed = target;
              }
              if (key === 'burpee' || key === 'deadbug') {
                await page.evaluate(()=>scrollTo(0,0));
                await page.screenshot({path:join(folder,`${width}-session-${key}.png`)});
              }
            }
          }
          await skip.tap();
        }
        assert.deepEqual(actual,expected);
        await skip.tap();
        await skip.tap();
        await page.locator('#restart').tap();
      }

      const bounds = await start.boundingBox();
      assert.ok(bounds.y + bounds.height <= height);
      await page.getByText('30 min',{exact:true}).tap();
      await page.getByText('Estándar',{exact:true}).tap();
      await settings.tap();
      await page.locator('#music').uncheck();
      const a = await preview();
      await change.tap();
      assert.equal(await page.locator('#routine-variant').textContent(),'Circuito B');
      assert.notDeepEqual(new Set(await preview()),new Set(a));
      await page.reload();
      await enterRoute(page);
      await page.getByText('15 min',{exact:true}).tap();
      await page.getByText('Estándar',{exact:true}).tap();
      await settings.tap();
      assert.equal(await page.locator('#routine-variant').textContent(),'Circuito B');
      await compareRoutine();

      // An independent plan selection uses A and cannot overwrite B.
      const settingsPanel = page.locator('#settings-panel');
      if (await settingsPanel.getAttribute('open') === null) await settings.tap();
      await page.locator('#save-settings').tap();
      await page.locator('#settings-close').tap();
      await page.locator('#plan-open').tap();
      await page.locator('#plan-prepare').tap();
      assert.equal(await page.locator('#routine-variant').textContent(),'Circuito A · Plan');
      assert.equal(await change.isDisabled(),true);
      await page.locator('#route-back').tap();
      await page.locator('#plan-open').waitFor();
      assert.equal(await page.locator('#routine-variant').textContent(),'Circuito B');
      await settings.tap();
      await change.tap();
      await page.locator('#settings-close').tap();
      await page.getByText('30 min',{exact:true}).tap();
      await compareRoutine();
      assert.deepEqual([...seen].sort(),Object.keys(sampleTimes).sort());
      console.log(`CAL-2/3 at ${width}px: preview parity, persistent circuit, isolated plan and six native offline cues`);
    } finally {
      await context.close();
    }
  }
}
