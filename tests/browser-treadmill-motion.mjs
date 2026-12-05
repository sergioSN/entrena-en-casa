// @linked docs/specs/2026-12-05-treadmill-silhouette-design.md
import { enterRoute } from './browser-routes.mjs';
import assert from 'node:assert/strict';
import { join } from 'node:path';

export async function verifyTreadmillMotion(browser,url) {
  for (const [width,height] of [[320,640],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      await page.goto(url);
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      await context.setOffline(true);
      await page.reload();
      await page.clock.install();
      const start = page.locator('#start'), pause = page.locator('#pause'), timer = page.locator('#timer');
      const svg = page.locator('#exercise-demo svg');
      const pose = () => svg.locator('.demo-shin').evaluateAll(nodes => nodes.map(node => node.getAttribute('d')));
      const skip = () => page.locator('#skip').tap();
      const exerciseMode = name => enterRoute(page,name === 'Cinta' ? 'treadmill' : 'exercises');
      const expected = key => svg.getAttribute('data-exercise').then(actual=>assert.equal(actual,key));
      const controls = async () => {
        const boxes = [await timer.boundingBox(),await pause.boundingBox()];
        for (const box of boxes) assert.ok(box && box.y>=0 && box.y+box.height<=height && box.x>=0 && box.x+box.width<=width);
        return boxes;
      };
      const assertFixed = async baseline => {
        const current = await controls();
        current.forEach((box,index) => {
          for (const coordinate of ['x','y','width','height']) {
            // A wrapped heading may introduce a fraction of a CSS pixel.
            assert.ok(Math.abs(box[coordinate]-baseline[index][coordinate])<.5);
          }
        });
      };
      const shot = async (name, capture = page) => {
        const folder = process.env.TREADMILL_MOTION_SCREENSHOTS;
        if (folder) await capture.screenshot({path:join(folder,`${width}-${name}.png`)});
      };
      const series = async (name, ms) => {
        await shot(name);
        if (!process.env.TREADMILL_MOTION_SCREENSHOTS) return;
        for (let i=0; i<4; i++) {
          await shot(`${name}-${i}`,svg);
          await page.clock.runFor(ms);
        }
      };

      await exerciseMode('Cinta');
      await page.getByText('Caminar y trotar',{exact:true}).tap();
      await start.tap();
      await expected('cinta-warm');
      assert.ok(await svg.locator('.demo-equipment').getAttribute('d'));
      assert.equal(await page.locator('#motion-toggle').isVisible(),false);
      const fixed = await controls();
      const initial = await pose();
      await page.clock.runFor(160);
      assert.notDeepEqual(await pose(),initial);
      await series('suave',360);
      await pause.tap();
      const paused = await pose();
      await page.clock.runFor(400);
      assert.deepEqual(await pose(),paused);
      await assertFixed(fixed);
      await pause.tap();
      await skip();
      await expected('cinta-trot');
      await assertFixed(fixed);
      await series('trote',200);
      await page.evaluate(() => {
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      const hidden = await pose();
      await page.clock.runFor(325);
      assert.deepEqual(await pose(),hidden);
      assert.equal(await pause.textContent(),'Continuar');
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await pause.tap();
      await skip();
      await expected('cinta-rest');
      await assertFixed(fixed);
      await skip();
      await expected('cinta-cool');
      await assertFixed(fixed);
      await skip();
      await page.locator('#finished').waitFor();
      const ended = await pose();
      await page.clock.runFor(325);
      assert.deepEqual(await pose(),ended);

      await page.locator('#restart').tap();
      await page.getByText('Caminar',{exact:true}).tap();
      await start.tap();
      await skip();
      await expected('cinta-walk');
      await assertFixed(fixed);
      await series('vivo',280);
      await page.locator('#exit').tap();
      const exited = await pose();
      await page.clock.runFor(320);
      assert.deepEqual(await pose(),exited);
      await page.getByRole('button',{name:'Terminar sesión',exact:true}).tap();

      // An Exercise demo override cannot enable treadmill motion under reduced motion.
      await page.emulateMedia({reducedMotion:'reduce'});
      await exerciseMode('Ejercicios');
      await start.tap();
      await expected('warm');
      assert.equal(await page.locator('#motion-toggle').isVisible(),true);
      await page.locator('#motion-toggle').tap();
      await page.locator('#exit').tap();
      await page.getByRole('button',{name:'Terminar sesión',exact:true}).tap();
      await exerciseMode('Cinta');
      await start.tap();
      await expected('cinta-warm');
      const reduced = await pose();
      await page.clock.runFor(450);
      assert.deepEqual(await pose(),reduced);
      await assertFixed(fixed);
      console.log(`SIL-1/2/3 at ${width}px: gait draw, stable controls, pause, hidden, finish, exit and reduced motion offline`);
    } finally {
      await context.close();
    }
  }
}
