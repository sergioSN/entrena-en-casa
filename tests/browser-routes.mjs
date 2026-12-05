// @linked docs/specs/2026-12-05-neutral-home-design.md
import assert from 'node:assert/strict';
import { join } from 'node:path';

export async function enterRoute(page,id = 'exercises') {
  const label = id === 'exercises' ? 'Ejercicios' : 'Cinta';
  const picker = page.locator('#route-picker');
  if (!(await picker.isVisible())) {
    if (await page.locator('#headline').textContent() === label) return;
    await page.locator('#route-back').click();
    await picker.waitFor();
  }
  await page.locator(`#mode-${id}`).click();
  await page.locator('#headline').waitFor();
  assert.equal(await page.locator('#headline').textContent(),label);
}

export async function verifyRoutes(browser,url) {
  for (const [width,height] of [[320,640],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    try {
      const page = await context.newPage();
      const picker = page.locator('#route-picker'), start = page.locator('#start');
      const settings = page.locator('#settings-open');
      const back = page.getByRole('button',{name:'Atrás: volver a elegir'});
      const read = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
      const withinFold = async locator => {
        const box = await locator.boundingBox();
        assert.ok(box && box.y>=0 && box.y+box.height<=height, JSON.stringify(box));
      };
      const capture = async name => {
        if (process.env.ROUTE_SCREENSHOTS) await page.screenshot({path:join(process.env.ROUTE_SCREENSHOTS,`${width}-${name}.png`)});
      };
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      assert.equal(await start.isVisible(),false);
      assert.equal(await page.getByRole('group',{name:'Duración'}).isVisible(),false);
      assert.equal(await picker.locator('[aria-pressed]').count(),0);
      await withinFold(picker.getByRole('button',{name:'Ejercicios'}));
      await withinFold(picker.getByRole('button',{name:'Cinta'}));
      await capture('neutral');

      await page.locator('#mode-exercises').focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('#headline').evaluate(el=>el===document.activeElement),true);
      await withinFold(start);
      await page.getByText('30 min',{exact:true}).tap();
      await page.getByText('Brazos, pecho y abdomen',{exact:true}).tap();
      await page.getByText('Estándar',{exact:true}).tap();
      await withinFold(start);
      await capture('ejercicios');
      await settings.tap();
      await page.locator('#board').check();
      await page.locator('#weight').fill('72');
      await page.locator('#remember-weight').check();
      await page.locator('#save-settings').tap();
      await page.locator('#settings-close').tap();
      await back.tap();
      await picker.waitFor();
      assert.equal(await page.locator('#mode-exercises').evaluate(el=>el===document.activeElement),true);
      await enterRoute(page,'treadmill');
      await withinFold(start);
      assert.equal(await page.getByRole('group',{name:'Dificultad'}).isVisible(),false);
      assert.equal(await page.getByRole('group',{name:'Zona'}).isVisible(),false);
      await capture('cinta');
      await settings.tap();
      for (const id of ['music','music-style','voice-enabled']) assert.equal(await page.locator('#'+id).isVisible(),true);
      for (const id of ['weight','board','save-settings','plan-panel']) assert.equal(await page.locator('#'+id).isVisible(),false);
      await page.locator('#music-style').selectOption('hard');
      await page.keyboard.press('Escape');
      await page.goBack();
      await picker.waitFor();
      assert.equal(await page.locator('#mode-treadmill').evaluate(el=>el===document.activeElement),true);
      await enterRoute(page);
      assert.match(await start.textContent(),/30 min/);
      assert.equal(await page.locator('#music-style').inputValue(),'hard');
      await page.locator('#plan-open').tap();
      const next = page.getByRole('button',{name:'Ver próxima sesión'});
      const original = await read();
      await next.tap();
      assert.match(await page.locator('#plan-prepared').textContent(),/Sesión 1 de 6.*Cuerpo completo.*5 min/);
      assert.equal(await page.getByRole('group',{name:'Duración'}).isVisible(),false);
      await withinFold(start);
      await capture('plan');
      await page.getByText('Suave',{exact:true}).tap();
      assert.deepEqual(await read(),original);
      await page.getByRole('button',{name:'Atrás: volver a Ejercicios'}).tap();
      await page.locator('#plan-open').waitFor();
      assert.equal(await page.locator('#plan-open').evaluate(el=>el===document.activeElement),true);
      assert.equal(await page.locator('input[name=level][value=standard]').isChecked(),true);
      assert.equal(await page.locator('#board').isChecked(),true);
      assert.match(await start.textContent(),/30 min/);

      await context.setOffline(true);
      await page.reload();
      assert.equal(await picker.isVisible(),true);
      assert.equal(await start.isVisible(),false);
      assert.deepEqual(await read(),original);
      await enterRoute(page);
      await page.locator('#plan-open').tap();
      await next.tap();
      await page.getByText('Suave',{exact:true}).tap();
      await page.clock.install();
      await start.tap();
      assert.equal(await page.locator('#session').isVisible(),true);
      await page.clock.fastForward(301000);
      await page.getByText('Sesión 1 de 6 del plan completada.',{exact:true}).waitFor();
      await page.locator('#restart').tap();
      assert.match(await start.textContent(),/30 min/);
      assert.equal(await page.locator('input[name=level][value=standard]').isChecked(),true);
      const completed = await read();
      assert.equal(completed['entrena-en-casa:plan:v1'],'1');
      assert.equal(completed['entrena-en-casa:settings:v1'],original['entrena-en-casa:settings:v1']);
      console.log(`INI-1/2/3 at ${width}px: picker, scoped inputs, focus, back and plan completion offline`);
    } finally {
      await context.close();
    }
  }
}
