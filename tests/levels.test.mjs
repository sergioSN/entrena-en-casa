// @linked docs/specs/2026-12-05-higher-levels-design.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRoutine, DURATIONS, FOCUSES, LEVELS, levelAllowsBoard } from '../routines.mjs';
import { getDemo,sampleRig } from '../motion.mjs';
import { estimateCalories } from '../history.mjs';
import { loadSettings,saveSettings } from '../settings.mjs';

const work = steps => steps.filter(step=>step.kind==='work');
const keys = steps => work(steps).map(step=>step.key);
const progressions = ['squat-tempo','lunge-pause','bridge-hold','bridge-offset','push-knees','push-floor','board-tempo','bird-hold','deadbug-long'];

test('NIV-2: every level, zone, duration, variant and board flag has exact phases', () => {
  const seen = new Set();
  assert.deepEqual(Object.values(LEVELS).map(level=>level.label),['Suave','Estándar','Intenso','Avanzado']);
  for (const minutes of DURATIONS) for (const focus of Object.keys(FOCUSES)) {
    for (const level of Object.keys(LEVELS)) for (const board of [false,true]) {
      const a = buildRoutine(minutes,{focus,level,board});
      const b = buildRoutine(minutes,{focus,level,board,variant:'b'});
      assert.notDeepEqual(new Set(keys(a)),new Set(keys(b)),`${level} ${focus} ${minutes}`);
      for (const steps of [a,b]) {
        assert.equal(steps.reduce((total,step)=>total+step.seconds,0),60*minutes);
        assert.equal(steps[0].kind,'warm');
        assert.equal(steps.at(-1).kind,'cool');
        assert.deepEqual(steps.map(({kind,seconds})=>[kind,seconds]),
          buildRoutine(minutes).map(({kind,seconds})=>[kind,seconds]));
        const equipment = steps.filter(step=>getDemo(step.key)?.equipment==='board');
        assert.equal(equipment.length>0,board && levelAllowsBoard(level,focus));
        assert.ok(equipment.every(step=>step.area.startsWith('Empuje')));
        if (focus==='full' && level!=='gentle') {
          const last = work(steps).slice(-({5:1,15:2,30:3}[minutes]));
          assert.ok(last.every(step=>step.area==='Abdomen'));
          assert.equal(new Set(last.map(step=>step.key)).size,last.length);
        }
        if (level==='intense' || level==='advanced') {
          assert.ok(!keys(steps).includes('jack'));
          const newMoves = work(steps).filter(step=>progressions.includes(step.key));
          assert.ok(newMoves.length>0);
          for (const step of newMoves) seen.add(step.key);
        }
      }
    }
  }
  assert.deepEqual(seen,new Set(progressions));
});

test('NIV-3: progressive poses preserve limb lengths, contacts and elbow clearance', () => {
  for (const key of progressions) {
    const demo = getDemo(key);
    assert.ok(demo?.frames.length>1,key);
    const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
    for (let i=0;i<180;i++) {
      const {legs,arms} = sampleRig(demo,demo.duration*i/180);
      for (const [limbs,upper,lower,maxY] of [[legs,30,29,147],[arms,24,23,149]]) {
        for (const {root,joint,end,target} of limbs) {
          assert.ok(Math.abs(distance(root,joint)-upper)<.001,key);
          assert.ok(Math.abs(distance(joint,end)-lower)<.001,key);
          assert.ok(distance(end,target)<.001,key+' contact');
          assert.ok(joint[1]<=maxY+.001,key+' joint above floor');
        }
      }
      if (key==='bridge-offset') assert.ok(legs.every(leg=>leg.end[1]===146));
      if (key==='push-knees') assert.ok(legs.every(leg=>Math.abs(leg.joint[1]-147)<.001));
    }
  }
});

test('NIV-2/4: advanced preferences round-trip and both new levels use the standard estimate', () => {
  let stored;
  const storage = {getItem:()=>stored,setItem:(_key,value)=>{stored=value;}};
  const progress = {level:'advanced',variant:'b',focus:'upper',board:true,minutes:15};
  assert.equal(saveSettings(storage,progress),true);
  for (const [key,value] of Object.entries(progress)) assert.equal(loadSettings(storage)[key],value);
  for (const level of ['intense','advanced']) {
    const input = {secondsByKind:{warm:120,work:600,rest:120,cool:60},weight:72,level};
    assert.equal(estimateCalories(input),estimateCalories({...input,level:'standard'}));
    assert.notEqual(estimateCalories(input),estimateCalories({...input,level:'gentle'}));
  }
});
