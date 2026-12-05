// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { asClock, buildRoutine, DURATIONS } from '../routines.mjs';

for (const minutes of DURATIONS) {
  for (const [level, board] of [['gentle', false], ['gentle', true], ['standard', false], ['standard', true]]) {
    test(`AC-1: ${minutes} minutos, ${level}, tabla ${board}`, () => {
      const steps = buildRoutine(minutes, {level, board});
      assert.equal(steps.reduce((total, step) => total + step.seconds, 0), minutes * 60);
      assert.equal(steps[0].kind, 'warm');
      assert.equal(steps.at(-1).kind, 'cool');
      assert.equal(steps.some(step => step.key === 'board'), board && level === 'standard');
      if (level === 'gentle') assert.ok(!steps.some(step => ['bridge', 'bird', 'board'].includes(step.key)));
      for (const [i, step] of steps.entries()) {
        assert.ok(step.instructions && step.caution);
        if (step.kind === 'work') assert.equal(steps[i + 1].kind, 'rest');
      }
    });
  }
}
test('AC-1: duración y nivel incorrectos', () => {
  assert.throws(() => buildRoutine(0), RangeError);
  assert.throws(() => buildRoutine(5, {level:'typo'}), RangeError);
});
test('AC-2: formato de reloj', () => {
  assert.equal(asClock(5.11), '0:06');
  assert.equal(asClock(90), '1:30');
  assert.equal(asClock(-1), '0:00');
});
test('AC-3: manifiesto y tamaño de los iconos', async () => {
  const page = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(page.start_url, './');
  assert.equal(page.scope, './');
  assert.equal(page.display, 'standalone');
  assert.equal(page.icons.length, 2);
  for (const item of page.icons) {
    const bytes = await readFile(new URL(item.src, new URL('../', import.meta.url)));
    assert.equal(bytes.subarray(1,4).toString(), 'PNG');
    assert.equal(`${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`, item.sizes);
  }
});

test('CAL-1/2: both circuits vary across zones, preserve time and finish full standard with distinct core', () => {
  const core = {5:['plank'],15:['deadbug','plank'],30:['deadbug','plank','sideplank']};
  for (const minutes of DURATIONS) for (const focus of ['full','legs','upper']) {
    for (const level of ['gentle','standard']) {
      const options = {level,focus,board:true};
      const a = buildRoutine(minutes,options);
      const b = buildRoutine(minutes,{...options,variant:'b'});
      const keys = steps => steps.filter(step=>step.kind==='work').map(step=>step.key);
      assert.notDeepEqual(new Set(keys(a)),new Set(keys(b)));
      for (const steps of [a,b]) {
        assert.equal(steps.reduce((sum,step)=>sum+step.seconds,0),minutes*60);
        assert.equal(steps[0].kind,'warm');
        assert.equal(steps.at(-1).kind,'cool');
        assert.deepEqual(steps.filter(step=>step.kind==='rest').map(step=>step.seconds),a.filter(step=>step.kind==='rest').map(step=>step.seconds));
        if (level === 'gentle') {
          assert.ok(keys(steps).every(key=>['chair','squat','lunge','wall','brace','stepjack','hinge','heel','side','march','hip','reach','clasp'].includes(key)));
        }
        if (level === 'standard' && focus === 'full') {
          assert.deepEqual(keys(steps).slice(-core[minutes].length),core[minutes]);
          if (minutes>5) assert.ok(['squat','lunge','burpee'].every(key=>keys(steps).includes(key)));
        }
        if (focus==='legs') assert.ok(!keys(steps).includes('board'));
      }
    }
  }
});
