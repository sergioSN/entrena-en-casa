import { verifyScreenAwake } from './browser-screen-awake.mjs';
// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
// Optional developer-only smoke: use an installed Playwright without adding a site dependency.
import { verifyTopActions } from './browser-top-actions.mjs';
import { enterRoute, verifyRoutes } from './browser-routes.mjs';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyCalisthenics } from './browser-calisthenics.mjs';
import { verifyLevels } from './browser-levels.mjs';
import { verifyDefaultMusic } from './browser-default-music.mjs';
import { verifyVoice } from './browser-voice.mjs';
import { verifyStretching } from './browser-stretching.mjs';
import { verifyTreadmillMotion } from './browser-treadmill-motion.mjs';
import { verifyTreadmill } from './browser-treadmill.mjs';
import { verifySettings } from './browser-settings.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = new URL('../', import.meta.url);
const prefix = '/entrena-en-casa/';
const files = [
  'index.html', 'app.mjs', 'styles.css', 'routines.mjs', 'treadmill.mjs', 'stretching.mjs', 'timer.mjs', 'motion.mjs', 'music.js', 'voice.mjs', 'settings.mjs', 'history.mjs', 'plan.mjs', 'sw.js', 'manifest.webmanifest',
  'icons/app.svg', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
];
const types = {html:'text/html; charset=utf-8', mjs:'text/javascript; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8', webmanifest:'application/manifest+json', svg:'image/svg+xml', png:'image/png', mp3:'audio/mpeg'};
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = pathname === prefix ? 'index.html' : pathname.slice(prefix.length);
  if (!pathname.startsWith(prefix) || (!files.includes(file) && !/^voice-audio\/[a-z-]+\.mp3$/.test(file))) return res.writeHead(404).end();
  try {
    const body = await readFile(new URL(file, root));
    res.writeHead(200, {'Content-Type': types[file.split('.').at(-1)], 'Cache-Control':'no-store'}).end(body);
  } catch {
    res.writeHead(500).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}${prefix}`;
const browser = await chromium.launch({
  ...(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {}),
  args: ['--no-sandbox'],
});
try {
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page = await context.newPage();
  const errors = [], external = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (!r.url().startsWith(url)) external.push(r.url()); });
  await page.addInitScript(() => {
    window.testAudio = [];
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      constructor() {
        if (window.noAudioOutput) throw new DOMException('Simulated unavailable output', 'NotSupportedError');
        super();
        window.testAudio.push({context:this, sources:0, nonSilent:false, stopped:0, buffers:[], maxActive:0});
      }
      createBufferSource() {
        const source = super.createBufferSource();
        const test = window.testAudio.find(row => row.context === this);
        const start = source.start.bind(source), stop = source.stop.bind(source);
        source.start = (...args) => {
          test.sources++;
          test.buffers.push(source.buffer);
          test.maxActive = Math.max(test.maxActive, test.sources - test.stopped);
          test.nonSilent = source.buffer.getChannelData(0).some(sample => Math.abs(sample) > .05);
          return start(...args);
        };
        source.stop = (...args) => { test.stopped++; return stop(...args); };
        return source;
      }
    };
  });
  await page.goto(url + '?test=local#ayuda');
  await enterRoute(page);
  assert.equal(await page.title(), 'Entrena en casa');
  assert.equal(await page.locator('#update-app').isVisible(), false);
  const share = page.getByRole('button', {name:'Compartir app', exact:true});
  assert.equal(await page.locator('header').locator('#share-app').count(), 1);
  assert.equal(await share.getAttribute('title'), 'Compartir app');
  assert.equal((await share.textContent()).trim(), '');
  assert.equal(await share.locator('svg[aria-hidden="true"]').count(), 1);
  // UX-1/2: the first screen is ready to train, with optional content collapsed.
  for (const [width, height] of [[320,640], [390,844]]) {
    await page.setViewportSize({width,height});
    const target = await share.boundingBox();
    assert.ok(target && target.width >= 44 && target.height >= 44, 'share touch target');
    assert.ok(target.x >= 0 && target.x + target.width <= width && target.y >= 0 && target.y + target.height <= height,
      'share visible above fold');
    assert.equal(await page.locator('#help-panel').getAttribute('open'), null);
    const start = await page.locator('#start').boundingBox();
    assert.ok(start && start.y + start.height <= height, 'start visible above fold');
    assert.equal(await page.locator('#settings-panel').getAttribute('open'), null);
    assert.equal(await page.locator('#plan-panel').getAttribute('open'), null);
    assert.equal(await page.locator('#history-panel').getAttribute('open'), null);
  }
  // SHARE-1: no external share target or real clipboard is used.
  const shareStatus = page.locator('#share-status');
  const shareUrl = 'https://sergiosn.github.io/entrena-en-casa/';
  assert.equal(await share.count(), 1);
  assert.equal(await page.locator('#help-panel button').count(), 0);
  await page.evaluate(() => {
    window.shareCalls = [];
    window.clipboardCalls = [];
    Object.defineProperty(navigator, 'share', {configurable:true, value: async data => {
      window.shareCalls.push(data);
      if (window.shareError) throw new DOMException('Simulated', window.shareError);
    }});
    Object.defineProperty(navigator, 'clipboard', {configurable:true, value:{
      async writeText(text) {
        window.clipboardCalls.push(text);
        if (window.copyError) throw new Error('Simulated clipboard failure');
      }
    }});
  });
  await share.tap({timeout:2000});
  assert.deepEqual(await page.evaluate(() => window.shareCalls), [{title:'Entrena en casa', url:shareUrl}]);
  await page.evaluate(() => { window.shareError = 'AbortError'; });
  await share.click();
  assert.equal(await shareStatus.textContent(), '');
  assert.deepEqual(await page.evaluate(() => window.clipboardCalls), []);
  await page.evaluate(() => { window.shareError = 'NotAllowedError'; });
  await share.click();
  assert.deepEqual(await page.evaluate(() => window.clipboardCalls), [shareUrl]);
  assert.match(await shareStatus.textContent(), /copiado/);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'share', {value:undefined});
    window.copyError = true;
  });
  await share.click();
  const manualLink = page.getByRole('textbox', {name:'Enlace de la app'});
  assert.equal(await manualLink.isVisible(), true);
  assert.equal(await manualLink.inputValue(), shareUrl);
  assert.equal(await manualLink.evaluate(el => el.selectionEnd - el.selectionStart), shareUrl.length);
  assert.deepEqual(await page.evaluate(() => window.clipboardCalls), [shareUrl, shareUrl]);
  assert.equal(await manualLink.evaluate(el => el === document.activeElement), true);
  assert.match(await shareStatus.textContent(), /copiarlo/);
  assert.equal(await page.locator('#help-panel').getAttribute('open'), null);
  assert.equal(await page.locator('#music').isVisible(), false);
  await page.locator('#settings-open').click();
  assert.equal(await page.locator('#music').isVisible(), true);
  assert.equal(await page.getByRole('checkbox', {name:'Guía por voz'}).count(), 1);
  assert.equal(await page.getByRole('checkbox', {name:'Guía por voz'}).isChecked(), true);
  await page.getByRole('checkbox', {name:'Guía por voz'}).uncheck();
  await page.locator('#music').check();
  assert.match(await page.locator('#selection-summary').textContent(), /Con música/);
  await page.locator('#music').uncheck();
  await page.locator('#weight').fill('501');
  await page.locator('#settings-close').click();
  await page.locator('#start').click();
  assert.equal(await page.locator('#settings-panel').getAttribute('open'), '');
  assert.equal(await page.locator('#session').isVisible(), false);
  await page.locator('#weight').fill('');
  await page.getByRole('button', {name:'Ver animación de ejemplo'}).click();
  const previewY = await page.locator('#preview-demo circle').getAttribute('cy');
  await page.waitForFunction(y => document.querySelector('#preview-demo circle').getAttribute('cy') !== y, previewY);
  await page.getByRole('button', {name:'Ocultar animación de ejemplo'}).click();
  assert.equal(await page.locator('#preview-demo').isVisible(), false);
  assert.equal(await page.locator('#board').isDisabled(), true);
  assert.equal(await page.locator('#preview').getByText('Flexiones en pared').count(), 1);
  await page.locator('#settings-close').click();
  await page.locator('input[name=minutes][value="15"]').focus();
  await page.keyboard.press('Space');
  await page.locator('input[name=level][value="standard"]').focus();
  await page.keyboard.press('Space');
  await page.locator('#settings-open').click();
  await page.locator('#board').check({force:true});
  await page.locator('#settings-close').click();
  await page.waitForFunction(() => document.getElementById('preview').textContent.includes('Flexiones con tabla'));
  await page.getByRole('button', {name:'Empezar 15 min'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Calienta poco a poco');
  assert.equal(await page.locator('#exercise').evaluate(el => el === document.activeElement), true);
  assert.equal(await share.isVisible(), false);
  await page.getByRole('button', {name:'Pausar',exact:true}).click();
  const before = await page.locator('#timer').textContent();
  await page.waitForTimeout(1100);
  assert.equal(await page.locator('#timer').textContent(), before);
  await page.getByRole('button', {name:'Continuar'}).click();
  await page.getByRole('button', {name:'Saltar paso'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Sentadilla cómoda');
  await page.getByRole('button', {name:'Saltar paso'}).click();
  await page.getByRole('button', {name:'Saltar paso'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Flexiones con tabla');
  await page.getByRole('button', {name:'Terminar', exact:true}).click();
  await page.getByRole('button', {name:'Seguir'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Flexiones con tabla');
  await page.getByRole('button', {name:'Terminar', exact:true}).click();
  await page.getByRole('button', {name:'Terminar sesión', exact:true}).click();
  await page.locator('#setup').waitFor({state:'visible'});
  assert.equal(await page.locator('#setup').isVisible(), true);
  for (const width of [320,390,1280]) {
    await page.setViewportSize({width,height:844});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `horizontal overflow at ${width}px`);
    assert.ok((await page.locator('#start').boundingBox()).height >= 44);
  }
  await page.waitForFunction(() => navigator.serviceWorker.controller != null);
  await context.setOffline(true);
  await page.reload();
  await enterRoute(page);
  const previous = await page.evaluate(() => JSON.parse(localStorage.getItem('entrena-en-casa:history:v1') || '[]').length);
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#settings-open').click();
  await page.locator('#weight').fill('70.5');
  await page.getByRole('checkbox', {name:'Recordar mi peso en este navegador'}).check({timeout:2000});
  assert.equal(await page.locator('#music').isChecked(), false);
  await page.locator('#settings-close').click();
  await page.getByRole('button', {name:'Empezar 5 min'}).click();
  assert.equal(await page.locator('#exercise').textContent(), 'Calienta poco a poco');
  assert.equal(await page.evaluate(() => window.testAudio.length), 0);
  const head = page.locator('#exercise-demo circle');
  const pose = await head.getAttribute('cy');
  await page.waitForTimeout(120);
  assert.equal(await head.getAttribute('cy'), pose);
  await page.getByRole('button', {name:'Animar ejercicio'}).click();
  await page.waitForFunction(initial => document.querySelector('#exercise-demo circle').getAttribute('cy') !== initial, pose);
  await page.locator('#session-music').check();
  await page.waitForFunction(() => window.testAudio[0]?.nonSilent && window.testAudio[0].context.state === 'running');
  await page.getByRole('button', {name:'Pausar',exact:true}).click();
  await page.waitForFunction(() => window.testAudio[0].stopped === 1 && window.testAudio[0].context.state === 'suspended');
  const frozen = await head.getAttribute('cy');
  await page.waitForTimeout(200);
  assert.equal(await head.getAttribute('cy'), frozen);
  await page.getByRole('button', {name:'Continuar'}).click();
  await page.waitForFunction(() => window.testAudio[0].sources === 2);
  await page.waitForTimeout(1200);
  await page.getByRole('button', {name:'Terminar',exact:true}).click();
  await page.getByRole('button', {name:'Terminar sesión',exact:true}).click();
  await page.waitForFunction(n => document.querySelectorAll('#history-list li').length === n + 1, previous);
  assert.equal(await page.locator('#week-chart li').count(), 7);
  const entries = await page.evaluate(() => JSON.parse(localStorage.getItem('entrena-en-casa:history:v1')));
  assert.deepEqual(Object.keys(entries[0]).sort(), ['date','kcal','seconds']);
  assert.ok(entries[0].seconds >= 1 && entries[0].seconds < 10 && Number.isInteger(entries[0].kcal));
  assert.equal(await page.locator('#weight').inputValue(), '70.5');
  await page.locator('#settings-open').click();
  await page.locator('#weight').fill('71.25');
  await page.locator('#weight').fill('501');
  await page.reload();
  await enterRoute(page);
  await page.locator('#settings-open').click();
  assert.equal(await page.locator('#weight').inputValue(), '71.25');
  assert.equal(await page.getByRole('checkbox', {name:'Recordar mi peso en este navegador'}).isChecked(), true);
  await page.getByRole('button', {name:'Olvidar peso'}).click();
  assert.equal(await page.locator('#weight').inputValue(), '');
  assert.equal(await page.getByRole('checkbox', {name:'Recordar mi peso en este navegador'}).isChecked(), false);
  await page.locator('#weight').fill('65');
  await page.reload();
  await enterRoute(page);
  assert.equal(await page.locator('#weight').inputValue(), '');
  await page.locator('#history-panel summary').click();
  assert.equal(await page.locator('#history-list li').count(), previous + 1);
  await page.getByRole('button', {name:'Borrar historial',exact:true}).click();
  await page.getByRole('button', {name:'Cancelar',exact:true}).click();
  assert.equal(await page.locator('#history-list li').count(), previous + 1);
  await page.getByRole('button', {name:'Borrar historial',exact:true}).click();
  await page.locator('#history-dialog').getByRole('button', {name:'Borrar historial',exact:true}).click();
  await page.waitForFunction(() => document.getElementById('history-status').textContent === 'Historial borrado.');
  assert.equal(await page.evaluate(() => localStorage.getItem('entrena-en-casa:history:v1')), null);
  // PLAN-1/2/3/4: practice different content, then complete a real timed plan session offline.
  await page.getByText('Piernas y glúteos',{exact:true}).click();
  assert.equal(await page.locator('#board').isDisabled(), true);
  await page.getByText('Brazos, pecho y abdomen',{exact:true}).click();
  await page.waitForFunction(() => document.getElementById('preview').textContent.includes('Abrir los brazos'));
  await page.locator('#plan-open').click();
  await page.getByText('Ver las 6 sesiones',{exact:true}).click();
  assert.equal(await page.locator('#plan-sessions li').count(),6);
  const nextPlan = page.getByRole('button',{name:'Ver próxima sesión'});
  await nextPlan.click();
  assert.match(await page.locator('#plan-prepared').textContent(),/Sesión 1 de 6/);
  assert.equal(await page.locator('#route-focus').isVisible(),false);
  await page.locator('#route-back').click();
  await page.locator('#plan-open').click();
  await nextPlan.click();
  await page.getByRole('button',{name:'Empezar 5 min'}).click();
  for (let i=0;i<10;i++) await page.getByRole('button',{name:'Saltar paso'}).click();
  assert.match(await page.locator('#plan-outcome').textContent(),/No se ha avanzado/);
  assert.equal(await page.locator('#plan-progress').evaluate(el=>el.value),0);
  await page.getByRole('button',{name:'Volver a las rutinas'}).click();
  await page.clock.install();
  await page.locator('#plan-open').click();
  await nextPlan.click();
  await page.getByRole('button',{name:'Empezar 5 min'}).click();
  await page.clock.fastForward(301000);
  await page.getByText('Sesión 1 de 6 del plan completada.',{exact:true}).waitFor();
  await page.reload();
  await enterRoute(page);
  assert.match(await page.locator('#plan-summary').textContent(),/1 de 6.*Piernas y glúteos/);
  assert.equal(await page.locator('#plan-progress').evaluate(el=>el.value),1);
  // AUDIO-1/2: accelerated routine time leaves the native audio clock untouched.
  await page.locator('#settings-open').click();
  await page.locator('#music-style').selectOption('hard');
  await page.locator('#music').check();
  await page.locator('#settings-close').click();
  await page.getByRole('button', {name:'Empezar 5 min'}).click();
  const activeAudio = count => page.waitForFunction(n => {
    const audio = window.testAudio[0];
    return audio?.sources === n && audio.stopped === n - 1 && audio.context.state === 'running';
  }, count);
  await activeAudio(1);
  await page.waitForFunction(() => window.testAudio[0].context.currentTime > 0);
  await page.clock.fastForward(45100);
  await activeAudio(2);
  assert.equal(await page.locator('#phase').textContent(), 'Ejercicio');
  // Render the actual live AudioContext buffer through Chromium's native audio graph.
  const audioEvidence = await page.evaluate(async includeWav => {
    const {buffers} = window.testAudio[0];
    const rate = 22050;
    const offline = new OfflineAudioContext(1, Math.round(12.8 * rate), rate);
    const source = offline.createBufferSource();
    source.buffer = buffers[1];
    source.connect(offline.destination);
    source.start();
    const pcm = (await offline.startRendering()).getChannelData(0);
    const peak = data => data.reduce((max,value) => Math.max(max,Math.abs(value)),0);
    const rms = (start,end) => Math.sqrt(pcm.slice(Math.round(start*rate),Math.round(end*rate))
      .reduce((sum,value) => sum + value ** 2,0) / Math.round((end-start)*rate));
    const evidence = {seconds:buffers[1].duration, peak:peak(pcm), calmPeak:peak(buffers[0].getChannelData(0)),
      kicks:Array.from({length:32},(_,i)=>rms(i*.4+.008,i*.4+.055)),
      offbeat:rms(.215,.27), gap:rms(.175,.19),
      phraseDifference:Math.sqrt(pcm.slice(0, Math.round(1.6*rate))
        .reduce((sum,value,i) => sum+(value-pcm[i+Math.round(6.4*rate)])**2,0) / Math.round(1.6*rate))};
    if (includeWav) {
      const wav = new Uint8Array(44 + 2*pcm.length);
      const header = new DataView(wav.buffer);
      for (const [offset,label] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']]) {
        for (let i=0;i<label.length;i++) wav[offset+i]=label.charCodeAt(i);
      }
      for (const [offset,value] of [[4,wav.length-8],[16,16],[24,rate],[28,rate*2],[40,pcm.length*2]]) header.setUint32(offset,value,true);
      for (const [offset,value] of [[20,1],[22,1],[32,2],[34,16]]) header.setUint16(offset,value,true);
      pcm.forEach((value,i)=>header.setInt16(44+i*2,Math.round(value*32767),true));
      evidence.wav = Array.from(wav);
    }
    return evidence;
  }, Boolean(process.env.HARD_DANCE_WAV));
  const {wav,...audioStats}=audioEvidence;
  assert.ok(Math.abs(audioStats.seconds-12.8)<.001);
  assert.ok(audioStats.peak>.15 && audioStats.peak<=.285 && audioStats.calmPeak<audioStats.peak);
  assert.ok(audioStats.kicks.every(rms=>rms>.07));
  assert.ok(audioStats.offbeat>audioStats.gap*2);
  assert.ok(audioStats.phraseDifference>.02);
  if (wav) await writeFile(process.env.HARD_DANCE_WAV,Buffer.from(wav));
  console.log('Hard Dance native PCM',JSON.stringify({...audioStats,kicks:[Math.min(...audioStats.kicks),Math.max(...audioStats.kicks)]}));
  await page.getByRole('button', {name:'Saltar paso'}).click();
  await activeAudio(3);
  assert.equal(await page.locator('#phase').textContent(), 'Descanso');
  await page.getByRole('button', {name:'Saltar paso'}).click();
  await activeAudio(4);
  assert.equal(await page.evaluate(() => {
    const {buffers, maxActive} = window.testAudio[0];
    return buffers[0] === buffers[2] && buffers[1] === buffers[3] && maxActive === 1;
  }), true);
  await page.evaluate(() => {
    const toggle = document.getElementById('session-music');
    toggle.click();
    toggle.click();
    toggle.click();
    toggle.click();
  });
  await activeAudio(5);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {configurable:true, value:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForFunction(() => window.testAudio[0].context.state === 'suspended');
  assert.equal(await page.locator('#pause').textContent(), 'Continuar');
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.getByRole('button', {name:'Continuar'}).click();
  await activeAudio(6);
  for (let i = 0; i < 6; i++) await page.getByRole('button', {name:'Saltar paso'}).click();
  assert.equal(await page.locator('#phase').textContent(), 'Vuelta a la calma');
  await activeAudio(11);
  assert.equal(await page.evaluate(() => {
    const {buffers, maxActive} = window.testAudio[0];
    return buffers[0] === buffers.at(-1) && maxActive === 1;
  }), true);
  await page.clock.fastForward(75100);
  await page.locator('#finished').waitFor({state:'visible'});
  await page.waitForFunction(() => {
    const audio = window.testAudio[0];
    return audio.context.state === 'suspended' && audio.stopped === audio.sources;
  });
  await page.reload();
  await enterRoute(page);
  await page.evaluate(() => { window.noAudioOutput = true; });
  await page.locator('#settings-open').click();
  await page.locator('#music').check();
  await page.locator('#settings-close').click();
  await page.getByRole('button', {name:'Empezar 5 min'}).click();
  await page.getByText('No se pudo reproducir la música. Puedes seguir entrenando sin ella.').waitFor();
  await page.clock.fastForward(45100);
  assert.equal(await page.locator('#phase').textContent(), 'Ejercicio');
  await page.reload();
  await enterRoute(page);
  await page.evaluate(() => {
    window.AudioContext.prototype.resume = () => new Promise(() => {});
  });
  await page.locator('#settings-open').click();
  await page.locator('#music').check();
  await page.locator('#settings-close').click();
  await page.getByRole('button', {name:'Empezar 5 min'}).click();
  await page.clock.fastForward(2100);
  await page.getByText('No se pudo reproducir la música. Puedes seguir entrenando sin ella.').waitFor({timeout:2500});
  await page.clock.fastForward(43100);
  assert.equal(await page.locator('#phase').textContent(), 'Ejercicio');
  await page.reload();
  await enterRoute(page);
  // TEC-1–4: inspect native SVG poses and the optional guide at both mobile widths.
  for (const [width, height] of [[320,640], [390,844]]) {
    const technique = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const demoPage = await technique.newPage();
    const pictures = process.env.TECHNIQUE_SCREENSHOTS;
    const capture = async (name, locator = demoPage) => {
      if (!pictures) return;
      if (locator === demoPage) await demoPage.evaluate(() => window.scrollTo(0, 0));
      await locator.screenshot({path:join(pictures, `${width}-${name}.png`)});
    };
    await demoPage.goto(url);
    await enterRoute(demoPage);
    await demoPage.clock.install();
    const start = await demoPage.locator('#start').boundingBox();
    assert.ok(start.y + start.height <= height);
    await demoPage.locator('#settings-open').click();
    const guide = demoPage.locator('#grip-guide');
    assert.equal(await guide.getAttribute('open'), null);
    await guide.locator('summary').click();
    assert.deepEqual(await guide.locator('figcaption').allTextContents(), ['Anchura de hombros','Más juntas','Más separadas']);
    assert.equal(await demoPage.evaluate(() => document.documentElement.scrollWidth), width);
    await capture('agarres', guide);
    await demoPage.locator('#settings-close').click();
    await demoPage.getByText('Brazos, pecho y abdomen', {exact:true}).click();
    await demoPage.getByText('Estándar', {exact:true}).click();
    await demoPage.locator('#settings-open').click();
    await demoPage.locator('#board').check();
    await demoPage.locator('#settings-close').click();
    await demoPage.locator('#start').click();
    const figure = demoPage.locator('#exercise-demo');
    await figure.locator('svg[data-exercise=warm]').waitFor();
    await capture('marcha');
    const skip = demoPage.locator('#skip');
    await skip.click();
    assert.equal(await demoPage.locator('#exercise').textContent(), 'Flexiones con tabla');
    assert.ok(await figure.locator('.demo-rails').getAttribute('d'));
    const head = figure.locator('.demo-head');
    const raised = Number(await head.getAttribute('cy'));
    await capture('tabla-arriba');
    await demoPage.getByRole('button', {name:'Animar ejercicio'}).click();
    await demoPage.clock.runFor(1700);
    assert.ok(Number(await head.getAttribute('cy')) > raised + 15);
    await demoPage.locator('#pause').click();
    const lowered = await head.getAttribute('cy');
    await demoPage.clock.runFor(500);
    assert.equal(await head.getAttribute('cy'), lowered);
    await capture('tabla-abajo');
    for (let step = 0; step < 4; step++) await skip.click();
    assert.equal(await demoPage.locator('#exercise').textContent(), 'Plancha de antebrazos');
    assert.equal(await figure.locator('figcaption').textContent(), 'Mantén la posición');
    assert.equal(await figure.locator('.demo-equipment').getAttribute('d'), '');
    assert.equal(await demoPage.locator('#motion-toggle').isVisible(), false);
    await demoPage.locator('#pause').click();
    const pose = await figure.locator('.demo-shirt').getAttribute('points');
    await demoPage.clock.runFor(2000);
    assert.equal(await figure.locator('.demo-shirt').getAttribute('points'), pose);
    await capture('plancha');
    await technique.close();
  }
  if (process.env.UX_SCREENSHOT) {
    await page.setViewportSize({width:390,height:844});
    await page.screenshot({path:process.env.UX_SCREENSHOT});
  }
  await verifyTopActions(browser, url);
  await verifyRoutes(browser, url);
  await verifyScreenAwake(browser, url);
  await verifyLevels(browser, url);
  await verifyCalisthenics(browser, url);
  await verifyDefaultMusic(browser, url);
  await verifyVoice(browser, url);
  await verifySettings(browser, url);
  await verifyTreadmill(browser, url);
  await verifyTreadmillMotion(browser, url);
  await verifyStretching(browser, url);

  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('PASS immediate start at 320/390 px, progressive disclosure, validation, mobile + desktop, board, reduced motion, native phase audio, offline weight, local history, training plan, share fallbacks, grip guide, technique poses and local voice');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
