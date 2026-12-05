import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HISTORY_KEY, clearHistory, estimateCalories, loadHistory, saveWorkout, weekSummary } from '../history.mjs';

function mockStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  };
}

test('HIST-1: keeps only local date, seconds and optional kcal; deletion removes only history', () => {
  const storage = mockStorage();
  const when = new Date(2026, 11, 5, 23, 58);
  storage.setItem('another-setting', 'leave');
  assert.equal(saveWorkout(storage, {date: when, seconds: 123.6, kcal: 7, weight: 67}), true);
  assert.equal(saveWorkout(storage, {date: '2026-12-06', seconds: 60}), true);
  assert.equal(saveWorkout(storage, {date: '2026-02-30', seconds: 60}), false);
  assert.equal(saveWorkout(storage, {date: when, seconds: 0}), false);
  assert.deepEqual(loadHistory(storage), [
    {date: '2026-12-06', seconds: 60, kcal: null},
    {date: '2026-12-05', seconds: 124, kcal: 7},
  ]);
  assert.equal(storage.getItem(HISTORY_KEY).includes('weight'), false);
  assert.equal(clearHistory(storage), true);
  assert.deepEqual(loadHistory(storage), []);
  assert.equal(storage.getItem('another-setting'), 'leave');
});

test('HIST-4: malformed data and unavailable/denied/quota-limited storage do not crash', () => {
  const storage = mockStorage();
  storage.setItem(HISTORY_KEY, '!this is not JSON');
  assert.deepEqual(loadHistory(storage), []);
  storage.setItem(HISTORY_KEY, JSON.stringify([
    {date: '2026-12-05', seconds: 10, kcal: -2}, {date: 'wrong', seconds: 42},
    {date: '2026-12-05', seconds: 0}, null,
  ]));
  assert.deepEqual(loadHistory(storage), [{date:'2026-12-05', seconds: 10, kcal: null}]);
  const denied = new Proxy({}, {get() { throw new Error('Permission denied'); }});
  assert.deepEqual(loadHistory(denied), []);
  assert.equal(saveWorkout(denied, {date: new Date(), seconds: 150, kcal: 12}), false);
  assert.equal(clearHistory(denied), false);
  assert.deepEqual(loadHistory(null), []);
  assert.equal(saveWorkout({...storage, setItem() { throw new Error('Quota exceeded'); }}, {date: new Date(), seconds: 12}), false);
});

test('HIST-2: summarizes the last seven local calendar dates across DST, including zero days', () => {
  const entries = [
    {date: '2026-03-26', seconds: 150},
    {date: '2026-03-26', seconds: 300},
    {date: '2026-03-31', seconds: 67},
    {date: '2026-03-24', seconds: 400},
    {date: '2026-04-01', seconds: 400},
    {date: '2026-03-28', seconds: -1},
  ];
  assert.deepEqual(weekSummary(entries, new Date(2026, 2, 31, 1, 0)), [
    {date: '2026-03-25', seconds: 0, sessions: 0},
    {date: '2026-03-26', seconds: 450, sessions: 2},
    {date: '2026-03-27', seconds: 0, sessions: 0},
    {date: '2026-03-28', seconds: 0, sessions: 0},
    {date: '2026-03-29', seconds: 0, sessions: 0},
    {date: '2026-03-30', seconds: 0, sessions: 0},
    {date: '2026-03-31', seconds: 67, sessions: 1},
  ]);
});

test('HIST-3: estimates active kcal by elapsed phase only and never assumes weight', () => {
  const secondsByKind = {warm: 30, work: 600, rest: 120, cool: 60};
  assert.equal(estimateCalories({secondsByKind, level:'gentle', weight: 70}), 24);
  assert.equal(estimateCalories({secondsByKind, level:'standard', weight: 70}), 36);
  assert.equal(estimateCalories({secondsByKind: {work: 600}, level:'standard', weight: '70,5'}), 33);
  for (const weight of [null, 0, '', '2e3', '70kg', false, -70, Infinity]) {
    assert.equal(estimateCalories({secondsByKind, level:'gentle', weight}), null);
  }
  assert.equal(estimateCalories({secondsByKind: {work:0}, weight: 70}), null);
  assert.equal(estimateCalories({secondsByKind: {work:-1}, weight: 70}), null);
});

test('CIN-4: treadmill entries preserve v1 rows and retain only timer duration plus activity', () => {
  const storage = mockStorage();
  storage.setItem(HISTORY_KEY, '[{"date":"2026-12-04","seconds":480,"kcal":22}]');
  assert.equal(saveWorkout(storage, {
    date:'2026-12-05',seconds:300,activity:'treadmill',kcal:30,weight:72,distance:4,
  }),true);
  assert.deepEqual(loadHistory(storage),[
    {date:'2026-12-05',seconds:300,kcal:null,activity:'treadmill'},
    {date:'2026-12-04',seconds:480,kcal:22},
  ]);
  assert.ok(weekSummary(loadHistory(storage),new Date(2026,11,5)).some(day=>day.seconds===300));
});
