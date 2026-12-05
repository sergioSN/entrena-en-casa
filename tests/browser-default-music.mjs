// @linked docs/specs/2026-12-05-default-music-design.md
import { enterRoute } from './browser-routes.mjs';
import assert from 'node:assert/strict';
import { observeAudioFiles } from './browser-voice.mjs';

export async function verifyDefaultMusic(browser, url) {
  for (const [width,height] of [[320,640],[390,844]]) {
    for (const mode of ['Ejercicios','Cinta']) {
      const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
      try {
        const page = await context.newPage();
        await observeAudioFiles(page);
        await page.goto(url);
        await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
        await context.setOffline(true);
        await page.reload();
        const switchMode = name => enterRoute(page,name === 'Cinta' ? 'treadmill' : 'exercises');
        const start = page.locator('#start');
        const toggle = page.locator('#session-music');
        const finish = async () => {
          await page.locator('#exit').tap();
          await page.getByRole('button',{name:'Terminar sesión',exact:true}).tap();
          await page.locator('#setup').waitFor();
        };
        const musicCount = () => page.evaluate(() => window.clipTest.music.length);
        const preferences = () => page.evaluate(() => JSON.parse(localStorage.getItem('entrena-en-casa:settings:v1')));
        await switchMode(mode);
        assert.equal(await musicCount(),0);
        assert.equal(await page.evaluate(() => window.clipTest.gains.length),0);
        await start.tap();
        assert.equal(await toggle.isChecked(),true);
        await page.waitForFunction(() => window.clipTest.music[0]?.audible);
        await finish();

        await switchMode('Ejercicios');
        await page.locator('#settings-open').tap();
        await page.locator('#music-style').selectOption('hard');
        await page.locator('#settings-close').tap();
        await switchMode(mode);
        await start.tap();
        await page.locator('#skip').tap();
        await page.waitForFunction(() => window.clipTest.music.some(track => track.audible && Math.abs(track.duration-12.8)<.01));
        await toggle.uncheck();
        assert.equal((await preferences()).music,false);
        assert.equal((await preferences()).musicExplicit,true);
        assert.equal((await preferences()).style,'hard');
        await finish();

        await page.reload();
        await switchMode(mode === 'Cinta' ? 'Ejercicios' : 'Cinta');
        await start.tap();
        assert.equal(await toggle.isChecked(),false);
        await page.waitForFunction(() => window.clipTest.voices[0]?.audio);
        assert.equal(await musicCount(),0);
        assert.equal(await page.locator('#music-style').inputValue(),'hard');
      } finally {
        await context.close();
      }
    }
    console.log(`MUS-1/2 at ${width}px: first-touch offline PCM in both modes, shared mute and saved style`);
  }
}
