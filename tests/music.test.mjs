import assert from 'node:assert/strict';
import test from 'node:test';
import { createMusic } from '../music.js';

function fixture() {
  const sources = [];
  let context;
  class AudioContext {
    sampleRate = 8000;
    state = 'suspended';
    currentTime = 0;
    destination = {};
    constructor() { context = this; }
    resume() { this.state = 'running'; return Promise.resolve(); }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    createBuffer(_channels, frames, rate) {
      this.samples = new Float32Array(frames);
      const samples = this.samples;
      return { duration: frames / rate, getChannelData: () => samples };
    }
    createGain() {
      this.level = {gain:{value:1}, connect() {}};
      return this.level;
    }
    createBufferSource() {
      const source = {
        stopped: false, connected: false, offset: null,
        connect() { this.connected = true; },
        disconnect() { this.connected = false; },
        start(_when, offset) { this.offset = offset; },
        stop() { this.stopped = true; }
      };
      sources.push(source);
      return source;
    }
  }
  return { music: createMusic(AudioContext), sources, get context() { return context; } };
}

test('music is silent and lazy until play, then produces a repeatable quiet beat', async () => {
  const first = fixture();
  const { music, sources } = first;
  assert.equal(first.context, undefined);
  const second = fixture();
  assert.equal(await music.play(), true);
  assert.equal(sources[0].loop, true);
  assert.equal(await music.play(), true);
  assert.equal(sources.length, 1);
  assert.equal(await second.music.play(), true);
  const samples = second.context.samples;
  assert.deepEqual(samples, first.context.samples);
  assert.equal(samples[0], 0);
  assert.ok(samples.some(value => Math.abs(value) > 0.05));
  assert.ok(samples.every(value => Number.isFinite(value) && Math.abs(value) < 0.32));
});
test('pause disconnects sound; resume preserves position and stop resets it', async () => {
  const f = fixture();
  await f.music.play();
  f.context.currentTime = 2;
  f.music.pause();
  assert.equal(f.sources[0].connected, false);
  assert.equal(f.context.state, 'suspended');
  await f.music.play();
  assert.equal(f.sources[1].offset, 2);
  f.music.stop();
  assert.equal(f.sources[1].stopped, true);
  await f.music.play();
  assert.equal(f.sources[2].offset, 0);
});
test('missing or blocked audio safely returns false', async () => {
  assert.equal(await createMusic(null).play(), false);
  const music = createMusic(class { resume() { return Promise.reject(Error('blocked')); } });
  assert.equal(await music.play(), false);
});
test('pause before playback settles prevents late sound', async () => {
  const f = fixture();
  const play = f.music.play();
  f.music.pause();
  assert.equal(await play, false);
  assert.equal(f.sources.length, 0);
});
test('play queues resume after a just-requested suspend', async () => {
  const f = fixture();
  await f.music.play();
  let pending = Promise.resolve();
  f.context.suspend = () => (pending = pending.then(() => {
    f.context.state = 'suspended';
  }));
  f.context.resume = () => (pending = pending.then(() => {
    f.context.state = 'running';
  }));
  f.music.pause();
  assert.equal(f.context.state, 'running');
  assert.equal(await f.music.play(), true);
  assert.equal(f.context.state, 'running');
  assert.equal(f.sources.length, 2);
});

test('phase tracks differ and reuse their buffers without overlapping sources', async () => {
  const f = fixture();
  for (const track of ['calm', 'dance', 'trance', 'retro', 'edm']) {
    assert.equal(await f.music.play(track), true);
    assert.equal(f.sources.filter(source => source.connected).length, 1);
  }
  const buffers = f.sources.map(source => source.buffer);
  assert.equal(new Set(buffers.map(buffer => buffer.duration)).size, 5);
  const peak = buffer => buffer.getChannelData(0).reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
  for (const buffer of buffers.slice(1)) assert.ok(peak(buffer) > peak(buffers[0]));
  await f.music.play('calm');
  assert.equal(f.sources.at(-1).buffer, buffers[0]);
  f.music.stop();
  await f.music.play('calm');
  assert.notEqual(f.sources.at(-1).buffer, buffers[0]);
});

test('only the newest phase starts after rapid requests with pending audio', async () => {
  const f = fixture();
  await f.music.play('calm');
  const pending = [];
  f.context.resume = () => new Promise(resolve => pending.push(resolve));
  const work = f.music.play('trance');
  const rest = f.music.play('calm');
  const workAgain = f.music.play('edm');
  pending.forEach(resolve => resolve());
  assert.deepEqual(await Promise.all([work, rest, workAgain]), [false, false, true]);
  assert.equal(f.sources.length, 2);
  assert.equal(f.sources.filter(source => source.connected).length, 1);
});

test('HARD-1: Hard Dance is a bounded eight-bar phrase at 150 BPM', async () => {
  const {music,sources} = fixture();
  assert.equal(await music.play('hard'), true);
  const {buffer} = sources[0];
  assert.equal(buffer.duration, 12.8);
  const pcm = buffer.getChannelData(0);
  assert.ok(pcm.every(value => Number.isFinite(value) && Math.abs(value) <= .281));
  assert.notDeepEqual(pcm.slice(0,12800),pcm.slice(12800,25600));
});

test('voice attenuation affects the existing music output without starting or adding sources', async () => {
  const f = fixture();
  f.music.setDucked(true);
  assert.equal(f.context, undefined);
  await f.music.play('hard');
  assert.equal(f.context.level.gain.value, .28);
  const level = f.context.level;
  await f.music.play('calm');
  assert.equal(f.context.level, level);
  assert.equal(f.sources.filter(source => source.connected).length, 1);
  f.music.setDucked(false);
  assert.equal(level.gain.value, 1);
  assert.equal(f.sources.length, 2);
  f.music.pause();
  f.music.setDucked(true);
  f.music.setDucked(false);
  assert.equal(f.sources.filter(source => source.connected).length, 0);
});
