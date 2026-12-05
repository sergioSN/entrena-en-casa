import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSettings, saveSettings, SETTINGS_KEY } from '../settings.mjs';

test('AJ-1: a fresh or damaged profile defaults to voice on, music off', () => {
  assert.equal(loadSettings().voice,true);
  assert.equal(loadSettings({getItem:()=>'{'}).music,false);
  assert.equal(loadSettings({getItem:()=>'{"minutes":12,"style":"unknown","focus":"unknown"}'}).minutes,5);
});

test('AJ-1/2: only supported preferences are written, and errors are reported', () => {
  let stored;
  const storage = {
    setItem(key,value) { assert.equal(key,SETTINGS_KEY); stored=value; },
    getItem:()=>stored,
  };
  const config = {minutes:30,focus:'upper',level:'standard',board:true,music:true,style:'hard',voice:false};
  assert.equal(saveSettings(storage,{...config,weight:72,plan:2}),true);
  assert.deepEqual(loadSettings(storage),config);
  assert.equal(saveSettings(storage,{...config,focus:'legs'}),true);
  assert.equal(loadSettings(storage).board,false);
  assert.equal(saveSettings(undefined,config),false);
  assert.equal(saveSettings({setItem(){throw new Error('blocked');}},config),false);
});
