import assert from 'node:assert/strict';
import test from 'node:test';
import { buildRoutine, DURATIONS, FOCUSES } from '../routines.mjs';
import { createVoice, describeStep } from '../voice.mjs';

const spanish = {lang:'es-ES',localService:true};
const mexican = {lang:'es-MX',localService:true};
const remote = {lang:'es-ES',localService:false};
const english = {lang:'en-GB',localService:true};

function fixture(voices = [spanish], timeoutMs) {
  const spoken = [], ducked = [];
  const synth = {
    voices, cancels:0,
    getVoices() { return this.voices; },
    speak(utterance) { spoken.push(utterance); },
    cancel() { this.cancels++; }
  };
  class Utterance { constructor(text) { this.text = text; } }
  const voice = createVoice({synth,Utterance,duck:value => ducked.push(value),timeoutMs});
  return {voice,synth,spoken,ducked};
}

test('VOZ-1: empty/remote/unknown voices are rejected and a late local Spanish voice is discovered', () => {
  const {voice,synth,spoken} = fixture();
  synth.voices = [english,remote,{lang:'es-ES'}];
  assert.equal(voice.available(),false);
  assert.equal(voice.speak('Calentamiento'),false);
  assert.deepEqual(spoken,[]);
  synth.voices = [];
  assert.equal(voice.speak('Calentamiento'),false);
  synth.voices = [mexican];
  assert.equal(voice.speak('Calentamiento'),true);
  assert.equal(spoken[0].voice,mexican);
  synth.voices = [remote,mexican,spanish];
  assert.equal(voice.speak('Descanso'),true);
  assert.equal(spoken[1].voice,spanish);
  assert.equal(spoken[1].lang,'es-ES');
  voice.cancel();
  assert.equal(createVoice({synth:null}).supported,false);
});

test('VOZ-2: all exercise keys have concise and distinct cues; rest can name the next exercise', () => {
  const cues = new Map();
  for (const minutes of DURATIONS) for (const focus of Object.keys(FOCUSES)) {
    for (const level of ['gentle','standard']) for (const board of [true,false]) {
      const steps = buildRoutine(minutes,{level,board,focus});
      for (const [index,step] of steps.entries()) {
        const text = describeStep(step,steps[index+1]);
        assert.doesNotMatch(text,/undefined/);
        assert.ok(text.length<115);
        if (step.kind === 'work') {
          assert.ok(text.startsWith(step.title+'. '));
          cues.set(step.key,text);
        }
      }
    }
  }
  assert.equal(cues.size,16);
  assert.equal(new Set(cues.values()).size,16);
  assert.equal(describeStep({kind:'rest'},{kind:'work',title:'Sentadilla cómoda'}),'Descansa. Después, sentadilla cómoda.');
  assert.match(describeStep({kind:'cool'}),/^Vuelta a la calma/);
});

test('VOZ-3/4: deduplication, replay, cancel and stale events affect only the owning request', () => {
  const {voice,synth,spoken,ducked} = fixture();
  voice.speak('Calentamiento');
  voice.speak('Calentamiento');
  assert.equal(spoken.length,1);
  spoken[0].onstart();
  voice.speak('Descanso');
  assert.equal(synth.cancels,1);
  spoken[1].onstart();
  spoken[0].onend();
  spoken[0].onerror();
  spoken[0].onstart();
  assert.deepEqual(ducked,[true,false,true]);
  spoken[1].onend();
  voice.speak('Descanso');
  assert.equal(spoken.length,3);
  voice.cancel();
  spoken[2].onstart();
  assert.deepEqual(ducked,[true,false,true,false]);
});

test('VOZ-4: playback error, thrown synthesis and timeout release ownership and attenuation', async () => {
  const {voice,synth,spoken,ducked} = fixture([spanish],10);
  let errors = 0;
  voice.speak('Descanso',() => errors++);
  spoken[0].onstart();
  spoken[0].onerror();
  assert.deepEqual(ducked,[true,false]);
  assert.equal(errors,1);
  const failure = new Promise(resolve => voice.speak('Otra indicación',resolve));
  spoken[1].onstart();
  await failure;
  assert.deepEqual(ducked,[true,false,true,false]);
  synth.speak = () => { throw new Error('engine disabled'); };
  voice.speak('Calentamiento',() => errors++);
  assert.equal(errors,2);
  assert.equal(synth.cancels,3);
});

test('VOZ-1: an engine that ignores the selected voice cannot speak with its default', () => {
  let submissions = 0, failures = 0;
  const synth = {getVoices:() => [spanish],speak:() => submissions++,cancel() {}};
  class Utterance {
    get voice() { return null; }
    set voice(value) {}
  }
  const voice = createVoice({synth,Utterance});
  voice.speak('Calentamiento',() => failures++);
  assert.equal(submissions,0);
  assert.equal(failures,1);
});
