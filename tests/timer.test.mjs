// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
import assert from 'node:assert/strict';
import test from 'node:test';
import { SessionClock } from '../timer.mjs';

function create() {
  let ms = 100;
  const timer = new SessionClock([{seconds:3},{seconds:2},{seconds:4}], () => ms);
  return {timer, add: value => { ms += value; }};
}

test('AC-2: pausar, mantener tiempo y continuar', () => {
  const {timer, add} = create();
  assert.equal(timer.snapshot().status, 'ready');
  timer.start();
  add(700);
  assert.equal(timer.pause().seconds, 2.3);
  add(3000);
  assert.equal(timer.tick().seconds, 2.3);
  timer.start();
  add(2300);
  assert.deepEqual([timer.tick().index, timer.snapshot().seconds], [1,2]);
});

test('AC-2: no acumula retraso de los callbacks', () => {
  const {timer, add} = create();
  timer.start();
  add(5500);
  assert.deepEqual([timer.tick().index, timer.snapshot().seconds], [2,3.5]);
  add(3900);
  assert.equal(timer.tick().status, 'finished');
  assert.equal(timer.snapshot().totalSeconds, 0);
});

test('AC-2: saltar en pausa mantiene el reloj detenido', () => {
  const {timer, add} = create();
  timer.start();
  timer.pause();
  timer.skip();
  add(6000);
  assert.equal(timer.tick().seconds, 2);
  assert.equal(timer.snapshot().status, 'paused');
  timer.skip();
  assert.equal(timer.skip().status, 'finished');
  assert.equal(timer.start().status, 'finished');
});

test('AC-2: saltar corriendo concede el siguiente intervalo entero', () => {
  const {timer, add} = create();
  timer.start();
  add(1500);
  assert.equal(timer.skip().seconds, 2);
  add(1900);
  assert.equal(timer.tick().index, 1);
  add(100);
  assert.equal(timer.tick().index, 2);
});

test('AC-2: no admite intervalos inválidos', () => {
  assert.throws(() => new SessionClock([]), TypeError);
  assert.throws(() => new SessionClock([{seconds:0}]), TypeError);
});

test('HIST-1: elapsed by phase excludes paused time, skipped remainder and repeated reads', () => {
  let now = 0;
  const clock = new SessionClock([
    {kind:'warm', seconds:5}, {kind:'work', seconds:5},
    {kind:'rest', seconds:5}, {kind:'cool', seconds:5},
  ], () => now);
  clock.start();
  now = 2000;
  clock.skip();
  now = 4500;
  clock.pause();
  now = 12000;
  assert.deepEqual(clock.elapsedByKind(), {warm:2, work:2.5});
  clock.start();
  now = 20000;
  clock.tick();
  assert.deepEqual(clock.elapsedByKind(), {warm:2, work:5, rest:5, cool:.5});
  clock.pause();
  clock.skip();
  assert.deepEqual(clock.elapsedByKind(), {warm:2, work:5, rest:5, cool:.5});
});
