// @linked docs/specs/2026-12-05-warmup-stretching-design.md
import assert from 'node:assert/strict';
import { join } from 'node:path';

export async function verifyStretching(browser, url) {
  for (const [width, height] of [[320,640],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await context.setOffline(true);
      await page.reload();
      await page.clock.install();
      const start = page.locator('#start');
      const summary = page.locator('#phase-summary');
      const stretch = page.getByRole('button',{name:'Estirar',exact:true});
      const restart = page.getByRole('button',{name:'Volver a las rutinas'});
      const dialog = page.getByRole('dialog',{name:'Estirar',exact:true});
      const minutes = duration => page.getByText(`${duration} min`,{exact:true}).tap();
      const localState = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
      const inFold = async locator => {
        const box = await locator.boundingBox();
        assert.ok(box && box.y >= 0 && box.y + box.height <= height, `Fuera del pliegue: ${locator}`);
      };
      const touchTarget = async locator => {
        const box = await locator.boundingBox();
        assert.ok(box && box.width > 44 && box.height > 44, `Objetivo táctil pequeño: ${locator}`);
      };
      const shot = async name => {
        if (process.env.STRETCH_SCREENSHOTS) {
          await page.evaluate(() => scrollTo(0,0));
          await page.screenshot({path:join(process.env.STRETCH_SCREENSHOTS,`${width}-${name}.png`)});
        }
      };

      assert.equal(await dialog.isVisible(), false);
      assert.equal(await stretch.isVisible(), false);
      const labels = (warm,cool) => `Calentamiento ${warm} · Vuelta a la calma ${cool}`;
      for (const [duration,warm,cool] of [[30,'3 min','3 min'],[15,'2 min','3 min'],[5,'45 s','1 min 15 s']]) {
        await minutes(duration);
        assert.equal(await summary.textContent(), labels(warm,cool));
        await inFold(start);
      }
      await shot('inicio-ejercicios');
      await page.getByRole('button',{name:'Cinta',exact:true}).tap();
      for (const [duration,ramp] of [[30,'5 min'],[15,'5 min'],[5,'2 min']]) {
        await minutes(duration);
        assert.equal(await summary.textContent(), labels(ramp,ramp));
        await inFold(start);
      }
      assert.equal(await page.locator('#offline-state').isVisible(), true);
      assert.equal(await page.locator('#treadmill-guide').isVisible(), true);
      const pace = page.getByRole('group',{name:'Ritmo'});
      const durationGroup = page.getByRole('group',{name:'Duración'});
      const paceBox = await pace.locator('.choice').first().boundingBox();
      const durationBox = await durationGroup.locator('.choice').first().boundingBox();
      assert.ok(durationBox.y - paceBox.y - paceBox.height >= 12);
      assert.ok(paceBox.y - (await page.locator('#headline').boundingBox()).y >= 28);
      for (const selector of ['#mode-exercises','#mode-treadmill','#start','#how-open','#treadmill-options .choice','.minutes .choice']) {
        for (const item of await page.locator(selector).all()) await touchTarget(item);
      }
      const help = page.getByRole('dialog',{name:'Cómo funciona'});
      assert.equal(await help.isVisible(), false);
      await page.getByRole('button',{name:'Cómo funciona'}).tap();
      const safety = help.getByRole('region',{name:'Antes de usar la cinta'});
      assert.match(await safety.textContent(), /clip de seguridad/);
      assert.match(await safety.textContent(), /pausa el reloj/);
      const closeHelp = help.getByRole('button',{name:'Cerrar'});
      await inFold(closeHelp);
      await closeHelp.tap();
      await shot('inicio-cinta');
      await page.getByRole('button',{name:'Ejercicios',exact:true}).tap();
      const settings = page.locator('#settings-panel > summary');
      await settings.tap();
      await page.locator('#voice-enabled').uncheck();
      await settings.tap();

      const cases = [
        {label:'Cuerpo completo', moves:['Pantorrilla','Hombro'], timeToCool:225000, totalCool:75000},
        {label:'Piernas y glúteos', moves:['Pantorrilla','Parte posterior del muslo'], focus:'Piernas y glúteos', timeToCool:225000, totalCool:75000},
        {label:'Brazos y pecho', moves:['Hombro','Pecho'], focus:'Brazos, pecho y abdomen', timeToCool:225000, totalCool:75000},
        {label:'Después de la cinta', moves:['Pantorrilla','Parte posterior del muslo'], treadmill:true, timeToCool:180000, totalCool:120000},
      ];
      for (const [index, item] of cases.entries()) {
        if (item.focus) {
          await settings.tap();
          await page.getByText(item.focus,{exact:true}).tap();
          await settings.tap();
        }
        if (item.treadmill) await page.getByRole('button',{name:'Cinta',exact:true}).tap();
        await start.tap();
        assert.equal(await page.locator('#phase').textContent(), 'Calentamiento');
        if (item.treadmill) {
          const pause = page.locator('#pause');
          await inFold(pause);
          await inFold(page.locator('#skip'));
          await touchTarget(pause);
          await pause.focus();
          await page.keyboard.press('Tab');
          assert.equal(await page.locator('#skip').evaluate(el => el === document.activeElement), true);
          await shot('sesion-cinta');
        }
        assert.equal(await stretch.isVisible(), false);
        await page.clock.fastForward(item.timeToCool + 200);
        assert.equal(await page.locator('#phase').textContent(), 'Vuelta a la calma');
        assert.equal(await stretch.isVisible(), false);
        await page.clock.fastForward(item.totalCool + 200);
        await stretch.waitFor();
        await inFold(restart);
        await inFold(stretch);
        if (item.treadmill) {
          assert.match(await page.locator('#finished-message').textContent(), /detén la cinta con sus controles.*baja de la banda/i);
          await shot('fin-cinta');
        }
        assert.equal(await dialog.isVisible(), false);
        const saved = await localState();
        assert.equal(JSON.parse(saved['entrena-en-casa:history:v1']).length, index + 1);
        await stretch.focus();
        await page.keyboard.press('Enter');
        assert.equal(await dialog.isVisible(), true);
        assert.equal(await dialog.locator('#stretch-area').textContent(), item.label);
        assert.deepEqual(await dialog.locator('li strong').allTextContents(), item.moves);
        assert.equal(await dialog.locator('#stretch-treadmill-warning').isVisible(), Boolean(item.treadmill));
        const close = dialog.getByRole('button',{name:'Cerrar'});
        assert.equal(await close.evaluate(el => el === document.activeElement), true);
        await inFold(dialog.getByRole('heading',{name:'Estirar'}));
        if (item.treadmill) await inFold(dialog.locator('#stretch-treadmill-warning'));
        await inFold(close);
        if (index === 0) await shot('guia-ejercicios');
        if (item.treadmill) await shot('guia-cinta');
        await page.keyboard.press('Escape');
        assert.equal(await dialog.isVisible(), false);
        assert.equal(await stretch.evaluate(el => el === document.activeElement), true);
        await stretch.tap();
        await close.tap();
        assert.equal(await dialog.isVisible(), false);
        assert.equal(await stretch.evaluate(el => el === document.activeElement), true);
        assert.deepEqual(await localState(), saved);
        await restart.tap();
        assert.deepEqual(await localState(), saved);
      }

      await start.tap();
      await page.clock.fastForward(300400);
      await restart.waitFor();
      const beforeOmitting = await localState();
      await restart.tap();
      assert.deepEqual(await localState(), beforeOmitting);

      await start.tap();
      await page.locator('#exit').tap();
      await page.getByRole('button',{name:'Terminar sesión',exact:true}).tap();
      assert.equal(await stretch.isVisible(), false);
      await start.tap();
      await page.clock.fastForward(180200);
      await page.locator('#skip').tap();
      assert.equal(await restart.isVisible(), true);
      assert.equal(await stretch.isVisible(), false);
      console.log(`EST-1/2/3/5 at ${width}px: phases, zone guides, treadmill warning, keyboard/focus and storage`);
    } finally {
      await context.close();
    }
  }
}
