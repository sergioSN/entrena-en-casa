import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRoutine, DURATIONS } from '../routines.mjs';
import { getDemo, samplePose } from '../motion.mjs';

test('MEDIA-1: every active step offers a matching demo, but recovery rest does not', () => {
  const keys = new Set();
  for (const min of DURATIONS) for (const level of ['gentle', 'standard']) {
    for (const board of [false, true]) for (const step of buildRoutine(min, {level, board})) {
      if (step.kind === 'rest') assert.equal(getDemo(step.key), undefined);
      else {
        const demo = getDemo(step.key);
        assert.ok(demo, step.key);
        assert.equal(demo.frames[0].length, 22);
        assert.ok(demo.frames.every(frame => frame.length === 22 && frame.every(Number.isFinite)));
        assert.notDeepEqual(samplePose(demo, 0), samplePose(demo, demo.duration / demo.frames.length));
        if (step.kind === 'work') keys.add(step.key);
      }
    }
  }
  assert.equal(new Set([...keys].map(key => getDemo(key))).size, keys.size);
});

test('MEDIA-1: the illustrated push-ups use different surfaces, and poses loop smoothly', () => {
  assert.notEqual(getDemo('board').equipment, getDemo('wall').equipment);
  assert.notEqual(getDemo('incline').equipment, getDemo('wall').equipment);
  const demo = getDemo('board');
  assert.deepEqual(samplePose(demo, 0), samplePose(demo, demo.duration));
  const mid = samplePose(demo, demo.duration / 4);
  assert.ok(Math.abs(mid[0] - (demo.frames[0][0] + demo.frames[1][0]) / 2) < 1e-8);
});
