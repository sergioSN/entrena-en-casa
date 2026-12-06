// @linked docs/specs/2026-12-06-session-screen-design.md
import assert from 'node:assert/strict';
import { enterRoute } from './browser-routes.mjs';

export async function verifyScreenAwake(browser, url) {
  for (const route of ['exercises','treadmill']) {
    const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    try {
      await context.addInitScript(() => {
        const locks = [];
        const test = window.wakeTest = {request:0, releases:0, mode:'normal', hidden:false};
        Object.defineProperty(document,'visibilityState',{get:()=>test.hidden?'hidden':'visible'});
        Object.defineProperty(document,'hidden',{get:()=>test.hidden});
        Object.defineProperty(navigator,'wakeLock',{configurable:true,get:()=> test.mode==='unsupported' ? undefined : {
          request(kind) {
            if (kind!=='screen') throw new Error('Bad wake lock type');
            test.request++;
            if (test.mode==='rejected') return Promise.reject(new Error('Denied'));
            const lock = new EventTarget();
            lock.released = false;
            lock.release = async () => {
              if (lock.released) return;
              lock.released = true;
              test.releases++;
              lock.dispatchEvent(new Event('release'));
            };
            locks.push(lock);
            if (test.mode==='pending') return new Promise(resolve=>{test.resolve=()=>resolve(lock);});
            return Promise.resolve(lock);
          },
        }});
        test.systemRelease = ()=>locks.at(-1)?.release();
      });
      const page = await context.newPage();
      await page.goto(url);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      await context.setOffline(true);
      await page.reload();
      await enterRoute(page,route);
      const configure = args => page.evaluate(({mode,hidden})=>{
        if(mode) window.wakeTest.mode=mode;
        if(hidden!==undefined){
          window.wakeTest.hidden=hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        }
      },args);
      const count = (requests,releases) => page.evaluate(()=>[window.wakeTest.request,window.wakeTest.releases]).then(result=>assert.deepEqual(result,[requests,releases]));
      const indicator = page.locator('#screen-awake-status');
      const pause = page.locator('#pause'), start = page.locator('#start'), exit = page.locator('#exit');
      await count(0,0);
      await start.click();
      await count(1,0); // v19 has no request in either mode.
      await indicator.getByText('Pantalla activa').waitFor();
      await configure({hidden:true});
      await count(1,1);
      await configure({hidden:false});
      await count(1,1);
      assert.equal(await pause.textContent(),'Continuar');
      await pause.click();
      await count(2,1);
      await page.evaluate(()=>window.wakeTest.systemRelease());
      await indicator.getByText(/no puede mantener/i).waitFor();
      assert.equal(await pause.textContent(),'Pausar');
      await pause.click();
      await configure({mode:'pending'});
      await pause.click();
      await count(3,2);
      await pause.click();
      await page.evaluate(()=>window.wakeTest.resolve());
      await page.waitForFunction(()=>window.wakeTest.releases===3);
      assert.equal(await indicator.isVisible(),false);
      await configure({mode:'rejected'});
      await pause.click();
      await indicator.getByText(/no puede mantener/i).waitFor();
      assert.equal(await pause.textContent(),'Pausar');
      await exit.click();
      await indicator.waitFor({state:'hidden'});
      await configure({mode:'unsupported'});
      await page.locator('#exit-dialog button[value=continue]').click();
      await indicator.getByText(/no puede mantener/i).waitFor();
      await count(4,3);
      await pause.click();
      await configure({mode:'normal'});
      await pause.click();
      await count(5,3);
      for (let i=0;i<30 && !await page.locator('#restart').isVisible();i++) await page.locator('#skip').click();
      assert.equal(await page.locator('#restart').isVisible(),true);
      await count(5,4);
      assert.equal(await indicator.isVisible(),false);
      await page.locator('#restart').click();
      await start.click();
      await count(6,4);
      await exit.click();
      await page.locator('#exit-dialog button[value=exit]').click();
      await count(6,5);
    } finally { await context.close(); }
  }
  console.log('PASS ACC-1/2: wake lock for both offline modes, pause, hidden, release, rejection, exit, finish');
}
