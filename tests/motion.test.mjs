import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRoutine, DURATIONS, FOCUSES } from '../routines.mjs';
import { getDemo, samplePose, sampleRig } from '../motion.mjs';

test('MEDIA-1: every active step offers a matching demo, but recovery rest does not', () => {
  const keys = new Set();
  for (const min of DURATIONS) for (const level of ['gentle', 'standard']) {
    for (const board of [false, true]) for (const focus of Object.keys(FOCUSES)) for (const step of buildRoutine(min, {level, board, focus})) {
      if (step.kind === 'rest') assert.equal(getDemo(step.key), undefined);
      else {
        const demo = getDemo(step.key);
        assert.ok(demo, step.key);
        assert.equal(samplePose(demo,0).length, 22);
        assert.ok(samplePose(demo,0).every(Number.isFinite));
        if (demo.frames.length > 1) assert.notDeepEqual(samplePose(demo, 0), samplePose(demo, demo.duration / demo.frames.length));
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
  assert.ok(mid[1] > samplePose(demo, 0)[1] && mid[1] < samplePose(demo, demo.duration / 2)[1]);
});

test('TEC-1/4: board hands and feet stay planted, and the plank holds still without equipment', () => {
  const board = getDemo('board');
  const contacts = pose => [4, 6, 8, 10].flatMap(index => pose.slice(index * 2, index * 2 + 2));
  assert.deepEqual(contacts(samplePose(board, 0)), contacts(samplePose(board, board.duration / 2)));
  const plank = getDemo('plank');
  assert.equal(plank.equipment, '');
  assert.equal(plank.frames.length, 1);
  assert.deepEqual(samplePose(plank, 0), samplePose(plank, 19034));
});

test('RIG-1: fixed segments and reachable contacts throughout all exercise demos', () => {
  const keys = new Set();
  for (const focus of Object.keys(FOCUSES)) for (const level of ['gentle','standard']) {
    for (const board of [false,true]) for (const step of buildRoutine(30,{focus,level,board})) {
      if (getDemo(step.key)) keys.add(step.key);
    }
  }
  assert.equal(keys.size,24);
  const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
  for (const key of keys) {
    const demo = getDemo(key);
    for (let frame=0;frame<120;frame++) {
      const {legs,arms} = sampleRig(demo,demo.duration*frame/120);
      for (const [limbs,upper,lower] of [[legs,30,29],[arms,24,23]]) for (const {root,joint,end,target} of limbs) {
        assert.ok(Math.abs(distance(root,joint)-upper)<.001,key+' upper');
        assert.ok(Math.abs(distance(joint,end)-lower)<.001,key+' lower');
        assert.ok(distance(end,target)<.001,key+' contact');
      }
      for (const {joint,end} of legs) assert.ok(joint[1]<=147.001 && end[1]<=147.001,key+' floor');
      if (['warm','cool','march','brace','side','hip'].includes(key)) {
        assert.ok(legs.some(({end})=>end[1]===146),key+' grounded');
      }
      if (key === 'bird') {
        assert.ok(legs.some(({joint})=>joint[1]===147));
        assert.ok(arms.some(({end})=>end[1]===149));
      }
      if (key === 'board') assert.ok(arms.every(({joint})=>joint[1]<=149),key+' elbow clearance');
      if (key === 'plank') assert.ok(arms.every(({joint,end})=>joint[1]===end[1]));
      if (['march','warm','cool','chair','squat','hinge','brace','bridge'].includes(key)) {
        for (const {root,joint,end} of legs) {
          const signed = (end[1]-root[1])*(joint[0]-root[0])-(end[0]-root[0])*(joint[1]-root[1]);
          assert.ok(signed >= -.001,key+' knee direction');
        }
      }
    }
  }
});
