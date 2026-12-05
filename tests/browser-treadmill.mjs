// @linked docs/specs/2026-12-05-treadmill-design.md
import { enterRoute } from './browser-routes.mjs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { observeAudioFiles } from './browser-voice.mjs';

export async function verifyTreadmill(browser,url) {
  for (const [width,height] of [[320,640],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror',error=>errors.push(error.message));
      await observeAudioFiles(page);
      await page.goto(url);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      await page.evaluate(()=>{
        localStorage.setItem('entrena-en-casa:weight:v1','{"kg":67}');
        localStorage.setItem('entrena-en-casa:plan:v1','2');
        localStorage.setItem('entrena-en-casa:history:v1','[{"date":"2026-12-01","seconds":90,"kcal":8}]');
        localStorage.setItem('entrena-en-casa:settings:v1','{"minutes":15,"focus":"upper","level":"standard","board":true,"music":false,"musicExplicit":true,"style":"hard","voice":true}');
      });
      await context.setOffline(true);
      await page.reload();
      await page.clock.install();
      const start = page.locator('#start'), pause = page.locator('#pause'), clock = page.locator('#timer');
      const exercises = page.getByRole('button',{name:'Ejercicios',exact:true});
      const treadmill = page.getByRole('button',{name:'Cinta',exact:true});
      const guide = page.getByRole('button',{name:'Cómo funciona'});
      const help = page.getByRole('dialog',{name:'Cómo funciona'});
      const getRows = () => page.evaluate(()=>JSON.parse(localStorage.getItem('entrena-en-casa:history:v1')));
      const preferences = () => page.evaluate(()=>['settings','weight','plan'].map(key=>localStorage.getItem('entrena-en-casa:'+key+':v1')));
      const original = await preferences();
      const recordShot = async name => {
        if (process.env.TREADMILL_SCREENSHOTS) {
          await page.evaluate(()=>scrollTo(0,0));
          await page.screenshot({path:join(process.env.TREADMILL_SCREENSHOTS,`${width}-${name}.png`)});
        }
      };
      const inFold = async locator => {
        const box = await locator.boundingBox();
        assert.ok(box && box.x>=0 && box.y>=0 && box.x+box.width<=width && box.y+box.height<=height);
      };

      assert.equal(await start.isVisible(),false);
      assert.equal(await help.isVisible(),false);
      await inFold(exercises);
      await inFold(treadmill);
      await enterRoute(page);
      await inFold(start);
      assert.equal(await guide.isVisible(),true);
      assert.match(await start.textContent(),/15 min/);
      await recordShot('ejercicios');
      await page.getByText('30 min',{exact:true}).tap();

      await page.locator('#route-back').tap();
      await treadmill.waitFor();
      await treadmill.focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('#headline').textContent(),'Cinta');
      assert.equal(await page.locator('#settings-open').isVisible(),true);
      assert.equal(await page.locator('#settings-panel').isVisible(),false);
      assert.equal(await page.locator('#exercise-settings').isVisible(),false);
      assert.equal(await page.locator('#plan-panel').isVisible(),false);
      assert.equal(await page.locator('#start').count(),1);
      assert.equal(await page.locator('input[name=minutes]:visible').count(),3);
      assert.equal(await page.locator('input[name=treadmill-mode][value=walk]').isChecked(),true);
      assert.match(await start.textContent(),/cinta.*5 min/i);
      await inFold(start);
      await inFold(guide);
      await recordShot('cinta');
      await page.getByText('Caminar y trotar',{exact:true}).tap();
      await guide.focus();
      await page.keyboard.press('Enter');
      assert.equal(await help.isVisible(),true);
      assert.equal(await help.locator('li').count(),3);
      assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Cerrar');
      assert.equal(await page.evaluate(()=>window.clipTest.voices.length),0);
      await recordShot('guia');
      await page.keyboard.press('Escape');
      assert.equal(await help.isVisible(),false);
      assert.equal(await guide.evaluate(el=>el===document.activeElement),true);
      await guide.tap();
      await help.getByRole('button',{name:'Cerrar'}).tap();
      assert.equal(await help.isVisible(),false);
      assert.equal(await page.locator('input[name=treadmill-mode][value=intervals]').isChecked(),true);

      // One touch starts the offline guide, without music or a system voice.
      const cue = name => page.waitForFunction(id=>window.clipTest.requests.at(-1)===id &&
        window.clipTest.active===1 && window.clipTest.voices.at(-1)?.audio,name);
      await start.tap();
      await cue('cinta-warm');
      assert.equal(await page.evaluate(()=>speechSynthesis.getVoices().length),0);
      assert.equal(await page.evaluate(()=>window.clipTest.gains.length),0);
      assert.equal(await clock.textContent(),'2:00');
      assert.equal(await page.locator('#exercise-demo').isVisible(),true);
      assert.match(await page.locator('#next').textContent(),/Trote suave/);
      await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      assert.equal(await pause.textContent(),'Continuar');
      assert.equal(await page.evaluate(()=>window.clipTest.active),0);
      assert.match(await page.locator('#time-caption').textContent(),/controles de la cinta/);
      const frozen = await clock.textContent();
      await page.clock.fastForward(10000);
      assert.equal(await clock.textContent(),frozen);
      await page.evaluate(()=>{
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await pause.tap();
      await page.clock.fastForward(120100);
      await cue('cinta-trot');
      assert.match(await page.locator('#exercise').textContent(),/Trote suave/);
      await page.clock.fastForward(20100);
      await cue('cinta-rest');
      assert.equal(await page.locator('#phase').textContent(),'Recuperación');
      await page.clock.fastForward(40100);
      await cue('cinta-cool');
      await page.clock.fastForward(120100);
      await cue('cinta-finish');
      assert.match(await page.locator('#finished-title').textContent(),/cinta terminada/);
      assert.equal(await page.evaluate(()=>window.clipTest.maximum),1);
      const [completed,prior] = await getRows();
      assert.equal(completed.seconds,300);
      assert.equal(completed.kcal,null);
      assert.equal(completed.activity,'treadmill');
      assert.deepEqual(prior,{date:'2026-12-01',seconds:90,kcal:8});
      assert.deepEqual(await preferences(),original);

      await page.locator('#restart').tap();
      await start.tap();
      await page.clock.fastForward(2500);
      await page.locator('#exit').tap();
      assert.match(await page.locator('#exit-message').textContent(),/controles de la cinta/);
      await page.getByRole('button',{name:'Terminar sesión',exact:true}).tap();
      await page.locator('#setup').waitFor({state:'visible'});
      const [partial] = await getRows();
      assert.ok(partial.seconds>=2 && partial.seconds<5);
      assert.equal(partial.activity,'treadmill');
      assert.ok(await page.locator('#history-list').getByText(/Cinta/).count()>=2);
      await enterRoute(page);
      assert.match(await start.textContent(),/30 min/);
      assert.equal(await page.locator('input[name=focus][value=upper]').isChecked(),true);
      assert.equal(await page.locator('#board').isChecked(),true);
      assert.equal(await page.locator('#music').isChecked(),false);
      assert.deepEqual(await preferences(),original);
      assert.deepEqual(errors,[]);
      console.log(`CIN-1/3/4 at ${width}px: switches, tour, native offline cues, pause, finish and exit`);
    } finally {
      await context.close();
    }
  }
}
