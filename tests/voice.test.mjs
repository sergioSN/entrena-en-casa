import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { buildRoutine, DURATIONS, FOCUSES, LEVELS } from '../routines.mjs';
import { buildTreadmill } from '../treadmill.mjs';
import { clipForStep, createVoice, describeStep, extraClips } from '../voice.mjs';

function fixture() {
  const sources = [], ducked = [], requests = [];
  class Audio {
    state = 'running';
    destination = {};
    resume() { return Promise.resolve(); }
    decodeAudioData() { return Promise.resolve({duration:1}); }
    createBufferSource() {
      const source = {start(){this.started=true;},stop(){this.stopped=true;},connect(){},disconnect(){}};
      sources.push(source);
      return source;
    }
  }
  const fetchClip = (url, {signal}) => new Promise(resolve => requests.push({url, signal, resolve}));
  const voice = createVoice({Audio,fetchClip,duck:value=>ducked.push(value)});
  return {voice,sources,ducked,requests};
}

const successful = {ok:true,arrayBuffer:async()=>new ArrayBuffer(12)};

test('VO-1: every routine cue has a local clip and the worker names every file', async () => {
  const clips = new Set(Object.keys(extraClips));
  for (const minutes of DURATIONS) for (const focus of Object.keys(FOCUSES)) {
    for (const level of Object.keys(LEVELS)) for (const board of [false,true]) for (const variant of ['a','b']) {
      for (const step of buildRoutine(minutes,{level,board,focus,variant})) {
        clips.add(clipForStep(step));
        assert.doesNotMatch(describeStep(step),/undefined/);
      }
    }
  }
  for (const mode of ['walk','intervals']) for (const step of buildTreadmill(30,mode)) {
    clips.add(clipForStep(step));
    assert.match(clipForStep(step),/^cinta-/);
    assert.doesNotMatch(describeStep(step),/undefined/);
  }
  const files = await readdir(new URL('../voice-audio/',import.meta.url));
  assert.equal(clips.size,42);
  assert.deepEqual(files.filter(file=>file.endsWith('.mp3')).sort(),[...clips].map(clip=>clip+'.mp3').sort());
  const worker = await readFile(new URL('../sw.js',import.meta.url),'utf8');
  for (const clip of clips) assert.ok(worker.includes(`'${clip}'`),clip);
});

test('VO-2: replaced and cancelled downloads never start a source or change gain', async () => {
  const {voice,sources,ducked,requests} = fixture();
  const first = voice.play('warm');
  await Promise.resolve();
  await voice.play('warm');
  assert.equal(requests.length,1);
  const second = voice.play('rest');
  await Promise.resolve();
  assert.equal(requests[0].signal.aborted,true);
  requests[1].resolve(successful);
  await second;
  assert.equal(sources.length,1);
  assert.equal(sources[0].started,true);
  requests[0].resolve(successful);
  await first;
  assert.equal(sources.length,1);
  assert.deepEqual(ducked,[true]);
  const ended = sources[0].onended;
  voice.cancel();
  const replay = voice.play('rest');
  await replay;
  ended();
  assert.equal(sources[0].stopped,true);
  assert.deepEqual(ducked,[true,false,true]);
  sources[1].onended();
  assert.deepEqual(ducked,[true,false,true,false]);
});

test('VO-2: failure and timeout clear requests without starting audio', async () => {
  const {voice,requests,sources} = fixture();
  let errors = 0;
  const pending = voice.play('board',()=>errors++);
  await Promise.resolve();
  requests[0].resolve({ok:false});
  await pending;
  assert.equal(errors,1);
  assert.equal(sources.length,0);
  let signal;
  const Audio = class { async resume() {} };
  const expires = createVoice({Audio,timeoutMs:5,fetchClip:(_url,options)=>{
    signal=options.signal;
    return new Promise(()=>{});
  }});
  await new Promise(resolve=>{void expires.play('warm',resolve);});
  assert.equal(signal.aborted,true);
});
