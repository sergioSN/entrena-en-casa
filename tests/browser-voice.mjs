// @linked docs/specs/2026-12-05-saved-settings-voice-design.md
import { enterRoute } from './browser-routes.mjs';
import assert from 'node:assert/strict';

export async function observeAudioFiles(page) {
  await page.addInitScript(() => {
    window.clipTest = {requests:[], voices:[], music:[], gains:[], stopped:0, active:0, maximum:0};
    Object.defineProperty(window,'speechSynthesis',{value:{
      getVoices:()=>[],
      speak(){throw new Error('The bundled guide must not use speechSynthesis');},
    }});
    const originalFetch = window.fetch;
    window.fetch = function (resource,options) {
      const match = String(resource).match(/voice-audio\/([\w-]+)\.mp3$/);
      if (match) window.clipTest.requests.push(match[1]);
      if (match && window.delayVoiceFetch) {
        return new Promise(resolve=>{window.releaseVoiceFetch=()=>resolve(originalFetch.call(this,resource));});
      }
      return originalFetch.call(this,resource,options);
    };
    const Native = window.AudioContext;
    const decoded = new WeakSet();
    window.AudioContext = class extends Native {
      async decodeAudioData(data) {
        const buffer = await super.decodeAudioData(data);
        decoded.add(buffer);
        return buffer;
      }
      createGain() {
        const gain = super.createGain();
        window.clipTest.gains.push(gain);
        return gain;
      }
      createBufferSource() {
        const source = super.createBufferSource();
        const start = source.start.bind(source), stop = source.stop.bind(source);
        let voice = false, counted = false;
        const release = () => {
          if (counted) { window.clipTest.active--; counted = false; }
        };
        source.start = (...args) => {
          const result = start(...args);
          voice = decoded.has(source.buffer);
          if (voice) {
            const stats = window.clipTest;
            counted = true;
            stats.active++;
            stats.maximum = Math.max(stats.maximum,stats.active);
            stats.voices.push({duration:source.buffer.duration, audio:source.buffer.getChannelData(0).some(x=>Math.abs(x)>.04)});
            source.addEventListener('ended',release,{once:true});
          } else if (source.buffer) {
            window.clipTest.music.push({
              duration:source.buffer.duration,
              audible:source.buffer.getChannelData(0).some(sample => Math.abs(sample) > .04),
            });
          }
          return result;
        };
        source.stop = (...args) => {
          if (voice) { release(); window.clipTest.stopped++; }
          return stop(...args);
        };
        return source;
      }
    };
  });
}

export async function verifyVoice(browser,url) {
  for (const [width,height] of [[320,640],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror',error=>errors.push(error.message));
      await observeAudioFiles(page);
      await page.goto(url);
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      await context.setOffline(true);
      await page.reload();
      await enterRoute(page);
      await page.clock.install();
      const settings = page.locator('#settings-open');
      const enabled = page.locator('#voice-enabled');
      const start = page.locator('#start');
      const repeat = page.locator('#repeat-voice');
      const state = () => page.evaluate(() => ({
        ...window.clipTest, gains:window.clipTest.gains.map(node=>node.gain.value)
      }));
      const voices = count => page.waitForFunction(n=>window.clipTest.voices.length===n,count);
      const silence = () => page.waitForFunction(()=>window.clipTest.active===0);

      assert.equal(await enabled.isChecked(),true);
      assert.equal(await enabled.isVisible(),false);
      assert.equal((await state()).voices.length,0);
      assert.deepEqual(await page.evaluate(()=>speechSynthesis.getVoices()),[]);
      const box = await start.boundingBox();
      assert.ok(box && box.y+box.height<=height);
      await settings.tap();
      await page.locator('#music').uncheck();
      await page.locator('#settings-close').tap();
      await start.tap();
      await voices(1);
      assert.deepEqual((await state()).requests,['warm']);
      assert.ok((await state()).voices[0].audio);
      assert.deepEqual((await state()).gains,[]);
      const repeatBox = await repeat.boundingBox();
      assert.ok(repeatBox && repeatBox.height>=44 && repeatBox.y+repeatBox.height<=height);
      await silence();
      await repeat.tap();
      await voices(2);
      await page.locator('#pause').tap();
      await silence();
      assert.equal(await repeat.isDisabled(),true);
      await page.locator('#skip').tap();
      assert.equal((await state()).voices.length,2);
      await page.locator('#pause').tap();
      await voices(3);
      await page.locator('#exit').tap();
      await silence();
      await page.getByRole('button',{name:'Terminar sesión',exact:true}).tap();
      await page.locator('#setup').waitFor({state:'visible'});

      await settings.tap();
      await enabled.uncheck();
      await page.reload();
      await enterRoute(page);
      assert.equal(await enabled.isChecked(),false);
      assert.equal((await state()).voices.length,0);
      await settings.tap();
      await page.getByRole('button',{name:'Probar voz'}).tap();
      await voices(1);
      assert.deepEqual((await state()).requests,['test']);
      await enabled.check();
      await page.locator('#music').check();
      await page.locator('#music-style').selectOption('hard');
      await page.locator('#settings-close').tap();
      await start.tap();
      await voices(2);
      await page.waitForFunction(()=>Math.abs(window.clipTest.gains[0]?.gain.value-.28)<.001);
      await silence();
      assert.ok(Math.abs((await state()).gains[0]-1)<.001);
      await page.locator('#skip').tap();
      await voices(3);
      await page.waitForFunction(()=>Math.abs(window.clipTest.gains[0]?.gain.value-.28)<.001);
      await page.locator('#session-music').uncheck();
      await page.evaluate(() => {
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await silence();
      assert.ok(Math.abs((await state()).gains[0]-1)<.001);
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.locator('#pause').tap();
      await page.evaluate(()=>{window.delayVoiceFetch=true;});
      await page.locator('#skip').tap();
      await page.waitForFunction(()=>Boolean(window.releaseVoiceFetch));
      await page.locator('#pause').tap();
      await page.evaluate(()=>{window.delayVoiceFetch=false;window.releaseVoiceFetch();});
      await page.waitForTimeout(200);
      assert.equal((await state()).voices.length,3);
      await page.locator('#pause').tap();
      await repeat.tap();
      await voices(4);
      assert.equal((await state()).requests.at(-1),'rest');
      for (let i=0;i<10 && await page.locator('#phase').textContent()!=='Vuelta a la calma';i++) {
        await page.locator('#skip').tap();
      }
      assert.equal(await page.locator('#phase').textContent(),'Vuelta a la calma');
      await page.waitForFunction(() => window.clipTest.requests.at(-1)==='cool' && window.clipTest.active===1);
      await page.clock.fastForward(75100);
      await page.locator('#finished').waitFor({state:'visible'});
      await page.waitForFunction(() => window.clipTest.requests.at(-1)==='finish' && window.clipTest.active===1);
      assert.equal((await state()).maximum,1);
      assert.deepEqual(errors,[]);
      console.log(`Bundled MP3 offline at ${width}px: ${(await state()).voices.length} native starts, one voice maximum`);
    } finally {
      await context.close();
    }
  }
}
