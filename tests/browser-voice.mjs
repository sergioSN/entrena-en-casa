// @linked docs/specs/2026-12-05-voice-guidance-design.md
import assert from 'node:assert/strict';
import { join } from 'node:path';

export async function installVoiceMock(page) {
  await page.addInitScript(() => {
    const synth = new EventTarget();
    const stats = window.voiceTest = {
      voices:[],
      spoken:[],
      cancellations:0,
      current:null,
      setVoices(voices) {
        this.voices = voices;
        synth.dispatchEvent(new Event('voiceschanged'));
      },
      event(index, name) {
        const item = this.spoken[index];
        if (this.current === item && name !== 'start') this.current = null;
        item.utterance['on' + name]?.();
      }
    };
    synth.getVoices = () => stats.voices;
    synth.speak = utterance => {
      if (stats.current) throw new Error('Queued speech in test');
      const item = {utterance, gesture:navigator.userActivation.isActive};
      stats.current = item;
      stats.spoken.push(item);
    };
    synth.cancel = () => { stats.cancellations++; stats.current = null; };
    Object.defineProperty(window,'speechSynthesis',{value:synth});
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  });
}

export async function verifyVoice(browser, url) {
  const local = {lang:'es-ES',localService:true};
  const fallback = {lang:'es-MX',localService:true};
  const remote = {lang:'es-ES',localService:false};
  for (const [width,height] of [[320,640],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror',error=>errors.push(error.message));
      await installVoiceMock(page);
      await page.addInitScript(() => {
        window.musicTest = {gains:[], started:0, stopped:0, maxActive:0, buffers:[]};
        const Native = window.AudioContext;
        window.AudioContext = class extends Native {
          createGain() {
            const node = super.createGain();
            window.musicTest.gains.push(node);
            return node;
          }
          createBufferSource() {
            const node = super.createBufferSource();
            const start = node.start.bind(node);
            const stop = node.stop.bind(node);
            node.start = (...args) => {
              const test = window.musicTest;
              test.buffers.push(node.buffer.duration);
              test.started++;
              test.maxActive = Math.max(test.maxActive,test.started-test.stopped);
              return start(...args);
            };
            node.stop = (...args) => {
              window.musicTest.stopped++;
              return stop(...args);
            };
            return node;
          }
        };
      });
      await page.goto(url);
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      await context.setOffline(true);
      await page.reload();
      await page.clock.install();
      const enabled = page.getByRole('checkbox',{name:'Guía por voz'});
      const repeat = page.getByRole('button',{name:'Repetir indicación'});
      const settings = page.locator('#settings-panel > summary');
      const start = page.locator('#start');
      const pause = page.locator('#pause');
      const skip = page.locator('#skip');
      const phase = page.locator('#phase');
      const count = () => page.evaluate(() => window.voiceTest.spoken.length);
      const text = () => page.evaluate(() => window.voiceTest.spoken.at(-1)?.utterance.text);
      const event = (index,name) => page.evaluate(([i,n]) => window.voiceTest.event(i,n),[index,name]);
      const status = page.locator('#voice-session-status');
      const gain = async value => {
        await page.waitForFunction(expected => Math.abs(window.musicTest.gains.at(-1)?.gain.value-expected)<.001,value);
      };

      assert.equal(await enabled.isVisible(),false);
      const box = await start.boundingBox();
      assert.ok(box && box.y+box.height <= height);
      await settings.click();
      assert.equal(await enabled.isChecked(),false);
      await page.evaluate(value => window.voiceTest.setVoices([value]), remote);
      await enabled.tap();
      assert.equal(await count(),0);
      assert.match(await page.locator('#voice-setup-status').textContent(),/no ofrece una voz local en español/);
      await start.tap();
      assert.equal(await repeat.isVisible(),false);
      assert.match(await status.textContent(),/no ofrece una voz local en español/);
      await page.evaluate(voices => window.voiceTest.setVoices(voices), [remote,fallback,local]);
      assert.equal(await count(),0);
      assert.equal(await repeat.isVisible(),true);
      if (process.env.VOICE_SCREENSHOTS) {
        await page.screenshot({path:join(process.env.VOICE_SCREENSHOTS,`voice-${width}.png`)});
      }
      const repeatBox = await repeat.boundingBox();
      assert.ok(repeatBox && repeatBox.height>=44);
      assert.ok(repeatBox.x>=0 && repeatBox.x+repeatBox.width<=width && repeatBox.y+repeatBox.height<=height);
      await repeat.tap();
      assert.match(await text(),/^Calentamiento/);
      assert.equal(await page.evaluate(() => window.voiceTest.spoken[0].gesture),true);
      assert.equal(await page.evaluate(() => window.musicTest.started),0);
      await page.locator('#exit').click();
      assert.equal(await page.evaluate(() => window.voiceTest.current),null);
      await page.getByRole('button',{name:'Terminar sesión',exact:true}).click();
      await page.locator('#setup').waitFor({state:'visible'});

      await enabled.tap();
      await enabled.tap();
      assert.match(await text(),/^Guía por voz/);
      assert.equal(await page.evaluate(() => window.voiceTest.spoken.at(-1).gesture),true);
      await page.locator('#music-style').selectOption('hard');
      await page.locator('#music').check();
      await start.tap();
      assert.equal(await phase.textContent(),'Calentamiento');
      assert.match(await text(),/^Calentamiento/);
      assert.equal(await page.evaluate(() => window.voiceTest.spoken.at(-1).utterance.voice.lang),'es-ES');
      assert.equal(await page.evaluate(() => window.voiceTest.spoken.at(-1).gesture),true);
      await gain(1);
      await event(2,'start');
      await gain(.28);
      await event(1,'end');
      await gain(.28);
      await event(2,'end');
      await gain(1);

      await page.clock.fastForward(45100);
      assert.equal(await phase.textContent(),'Ejercicio');
      assert.match(await text(),/Sentarse y levantarse.*pies bien apoyados/);
      await page.waitForFunction(() => window.musicTest.buffers.includes(12.8));
      await event(3,'start');
      await gain(.28);
      await repeat.tap();
      assert.equal(await count(),4);
      await event(3,'end');
      await gain(1);
      await repeat.tap();
      assert.equal(await count(),5);
      assert.equal(await page.evaluate(() => window.voiceTest.spoken.at(-1).gesture),true);
      await event(4,'start');
      await skip.tap();
      assert.equal(await phase.textContent(),'Descanso');
      assert.match(await text(),/^Descansa\. Después/);
      await skip.tap();
      assert.equal(await phase.textContent(),'Ejercicio');
      await event(6,'start');
      await event(4,'end');
      await event(5,'error');
      await gain(.28);
      await event(6,'error');
      await gain(1);
      assert.match(await status.textContent(),/No se pudo reproducir/);

      await repeat.tap();
      await event(7,'start');
      await pause.tap();
      assert.equal(await page.evaluate(() => window.voiceTest.current),null);
      assert.equal(await repeat.isDisabled(),true);
      await gain(1);
      await skip.tap();
      assert.equal(await phase.textContent(),'Descanso');
      assert.equal(await count(),8);
      const frozen = await page.locator('#timer').textContent();
      await page.clock.fastForward(1000);
      assert.equal(await page.locator('#timer').textContent(),frozen);
      await pause.tap();
      assert.match(await text(),/^Descansa/);
      await event(8,'start');
      await page.evaluate(() => {
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      assert.equal(await page.evaluate(() => window.voiceTest.current),null);
      assert.equal(await repeat.isDisabled(),true);
      await gain(1);
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      assert.equal(await pause.textContent(),'Continuar');
      await pause.tap();
      assert.equal(await count(),9);
      await skip.tap();
      await event(9,'start');
      await gain(.28);
      await page.clock.fastForward(14100);
      await gain(1);
      assert.match(await status.textContent(),/No se pudo reproducir/);

      const beforeCool = await count();
      for (let i=0;i<8 && await phase.textContent()!=='Vuelta a la calma';i++) await skip.tap();
      assert.ok(await count()>beforeCool);
      assert.match(await text(),/^Vuelta a la calma/);
      await event(await count()-1,'start');
      await page.locator('#session-music').uncheck();
      const sources = await page.evaluate(() => window.musicTest.started);
      await event(await count()-1,'end');
      await gain(1);
      assert.equal(await page.evaluate(() => window.musicTest.started),sources);
      await page.clock.fastForward(75100);
      assert.equal(await page.locator('#finished').isVisible(),true);
      assert.match(await text(),/^Sesión terminada/);
      assert.equal(await page.evaluate(() => window.musicTest.maxActive),1);
      await page.locator('#restart').click();
      assert.equal(await page.evaluate(() => window.voiceTest.current),null);
      await page.reload();
      await settings.click();
      assert.equal(await enabled.isChecked(),false);
      assert.deepEqual(errors,[]);
    } finally {
      await context.close();
    }
  }
}

export async function verifyNativeVoice(browser, url) {
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  try {
    const page = await context.newPage();
    await page.goto(url);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    await page.reload();
    const inventory = await page.evaluate(async () => {
      const synth = window.speechSynthesis;
      if (!synth) return {supported:false,voices:[]};
      if (!synth.getVoices().length) {
        await Promise.race([
          new Promise(resolve => synth.addEventListener('voiceschanged',resolve,{once:true})),
          new Promise(resolve => setTimeout(resolve,1500)),
        ]);
      }
      return {supported:true,voices:synth.getVoices().map(({lang,localService})=>({lang,localService}))};
    });
    const local = inventory.voices.some(v=>v.localService && /^es(?:-|$)/i.test(v.lang));
    await page.locator('#settings-panel > summary').click();
    if (!local) {
      await page.getByRole('checkbox',{name:'Guía por voz'}).tap();
      assert.match(await page.locator('#voice-setup-status').textContent(),/no ofrece una voz local|no admite la guía/);
      console.log('Native speech offline inventory:',JSON.stringify(inventory));
      return;
    }
    await page.evaluate(() => {
      window.nativeSpeech = [];
      const original = SpeechSynthesis.prototype.speak;
      SpeechSynthesis.prototype.speak = function (utterance) {
        for (const name of ['start','end','error']) utterance.addEventListener(name,() => {
          window.nativeSpeech.push({name,text:utterance.text,local:utterance.voice?.localService});
        });
        return original.call(this,utterance);
      };
    });
    await page.getByRole('checkbox',{name:'Guía por voz'}).tap();
    await page.waitForFunction(() => window.nativeSpeech.some(event=>event.name==='end' && event.local));
    await page.locator('#start').tap();
    await page.waitForFunction(() => window.nativeSpeech.some(event=>event.name==='end' && /^Calentamiento/.test(event.text)));
    await page.getByRole('button',{name:'Repetir indicación'}).tap();
    await page.waitForFunction(() => window.nativeSpeech.filter(event=>event.name==='end' && event.local &&
      /^Calentamiento/.test(event.text)).length===2);
    console.log('Native speech offline: preview, start and touch repeat finished with a local Spanish voice');
  } finally {
    await context.close();
  }
}
