import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FOCUSES, DURATIONS, buildRoutine} from '../routines.mjs';
import {getDemo} from '../motion.mjs';
import {PLAN, getProgress, completePlanSession, restartPlan} from '../plan.mjs';

const fakeStorage = () => {
  const values = new Map();
  return {getItem: key => values.get(key) ?? null, setItem: (key,v) => values.set(key,v)};
};

test('PLAN-1: all focuses balance duration and equipment, with guidance and motion for every exercise', () => {
  for (const min of DURATIONS) for (const level of ['gentle', 'standard']) {
    for (const board of [false,true]) {
      const signatures = new Set();
      for (const focus of Object.keys(FOCUSES)) {
        const steps = buildRoutine(min,{level,board,focus});
        assert.equal(steps.reduce((n,step)=>n+step.seconds,0),min*60);
        assert.equal(steps[0].kind,'warm');
        assert.equal(steps.at(-1).kind,'cool');
        const work = steps.filter(x=>x.kind==='work');
        assert.equal(work.some(x=>x.key==='board'),level==='standard' && board && focus!=='legs');
        assert.ok(work.every(x=>x.instructions && x.caution && getDemo(x.key)));
        signatures.add(work.map(x=>x.key).join(','));
      }
      assert.equal(signatures.size,3);
    }
  }
  assert.throws(()=>buildRoutine(5,{focus:'missing'}),RangeError);
});

test('PLAN-2/3: explicit plan sessions progress strictly in order and cannot be counted twice', () => {
  const storage = fakeStorage();
  assert.equal(PLAN.length,6);
  assert.deepEqual(PLAN.map(x=>x.week),[1,1,2,2,3,3]);
  assert.deepEqual(PLAN.map(x=>x.minutes),[5,5,5,15,15,15]);
  assert.equal(getProgress(storage),0);
  assert.equal(completePlanSession(storage,1,120,120),false);
  assert.equal(completePlanSession(storage,0,95,120),false);
  assert.equal(completePlanSession(storage,0,96,120),true);
  assert.equal(completePlanSession(storage,0,120,120),false);
  for (let i=1;i<6;i++) assert.equal(completePlanSession(storage,i,120,120),true);
  assert.equal(getProgress(storage),6);
  assert.equal(completePlanSession(storage,6,120,120),false);
});

test('PLAN-4: saves only plan count and restarting does not erase the general history', () => {
  const storage = fakeStorage();
  storage.setItem('entrena-en-casa:history:v1','keep');
  assert.equal(restartPlan(storage),false);
  for (let i=0;i<6;i++) assert.equal(completePlanSession(storage,i,120,120),true);
  assert.equal(restartPlan(storage),true);
  assert.equal(getProgress(storage),0);
  assert.equal(storage.getItem('entrena-en-casa:history:v1'),'keep');
  assert.equal(completePlanSession(null,0,120,120),false);
});

test('TEC-4: a floor-only forearm plank occupies an existing upper standard interval', () => {
  for (const minutes of DURATIONS) for (const board of [false, true]) {
    const options = {focus:'upper', board};
    const standard = buildRoutine(minutes, {...options, level:'standard'});
    const gentle = buildRoutine(minutes, {...options, level:'gentle'});
    const plank = standard[5];
    assert.equal(plank.key, 'plank');
    assert.equal(plank.kind, 'work');
    assert.equal(plank.seconds, gentle[5].seconds);
    assert.match(plank.instructions, /Respira/);
    assert.match(plank.caution, /rodillas/);
    assert.equal(standard.reduce((sum, step) => sum + step.seconds, 0), minutes * 60);
    assert.equal(gentle.some(step => ['plank','board','bird','bridge'].includes(step.key)), false);
  }
});
