// @linked docs/specs/2026-12-05-voice-guidance-design.md
// @linked docs/specs/2026-12-05-rigged-demos-design.md
// @linked docs/specs/2026-12-05-weight-and-music-design.md
const tau = 2 * Math.PI;
const hz = note => 440 * 2 ** ((note - 69) / 12);
const tracks = {
  hard: {bpm: 150, roots: [42,42,38,45,42,45,38,40]},
  calm: {bpm: 76, roots: [48, 45, 41, 43]},
  dance: {bpm: 124, roots: [45, 41, 48, 43], kick: [0, 1, 2, 3], hat: [.5, 1.5, 2.5, 3.5],
    bass: [0, .75, 1.5, 2.5, 3.25], lead: [.25, 1.25, 2.5, 3.25], notes: [12, 19, 15, 19], overtone: .3},
  trance: {bpm: 138, roots: [42, 38, 45, 40], kick: [0, 1, 2, 3], hat: [.5, 1.5, 2.5, 3.5],
    bass: [.5, 1.5, 2.5, 3.5], lead: Array.from({length: 16}, (_, i) => i / 4), notes: [12, 19, 24, 15, 19, 26, 24, 19], overtone: .65},
  retro: {bpm: 132, roots: [47, 43, 50, 45], kick: [0, 1, 2, 3], hat: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5],
    bass: [0, .5, 1.5, 2, 2.5, 3.5], lead: [.5, 1.5, 2.5, 3.5], notes: [12, 12, 17, 15], overtone: .9},
  edm: {bpm: 148, roots: [40, 40, 43, 38], kick: [0, 1.5, 2.75], hat: [.75, 1.75, 2.5, 3.25, 3.75],
    bass: [0, .75, 1.5, 2.25, 3, 3.5], lead: [0, .75, 2.25, 3.5], notes: [24, 19, 22, 12], overtone: 1.1},
};

function compose(context, track) {
  const {bpm, roots, kick, hat, bass, lead, notes, overtone} = tracks[track];
  const beat = 60 / bpm;
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.round(roots.length * 4 * beat * rate), rate);
  const samples = buffer.getChannelData(0);
  function add(at, length, volume, voice, attack = .008, release = .018) {
    const start = Math.round(at * beat * rate);
    const frames = Math.round(length * beat * rate);
    for (let i = 0; i < frames && start + i < samples.length; i++) {
      const t = i / rate;
      const envelope = Math.min(1, t / attack, (frames - i) / rate / release);
      samples[start + i] += volume * envelope * voice(t);
    }
  }
  let random = 17;
  const noise = () => {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    return random / 0x80000000 - 1;
  };
  const tone = (note, decay, overtone) => {
    const pitch = hz(note) * tau;
    return t => (Math.sin(pitch * t) + overtone * Math.sin(2 * pitch * t)) * Math.exp(-t * decay);
  };
  // The lead changes rhythm and contour across the eight-bar phrase.
  const hardLead = [
    [[.75,19],[1.75,24],[2.5,22],[3.25,19]],
    [[.25,17],[1.5,19],[2.75,26],[3.5,24]],
    [[.75,15],[1.25,19],[2.5,22],[3.5,27]],
    [[.25,24],[1,21],[2.25,19],[3.5,16]],
    [[.75,19],[1.5,24],[2.25,27],[3.5,24]],
    [[.25,21],[1.75,24],[2.5,28],[3.25,26]],
    [[.5,27],[1.25,24],[2,22],[3.25,19]],
    [[.25,17],[1.25,19],[2.25,22],[3.25,14],[3.75,17]],
  ];

  function hardBar(root, bar, start) {
    for (let beatIndex = 0; beatIndex < 4; beatIndex++) {
      const at = start + beatIndex;
      add(at,.48,.20,t => {
        const sweep = tau * (49 * t + 123 / 44 * (1 - Math.exp(-44 * t)));
        return Math.tanh(1.8 * Math.sin(sweep)) * Math.exp(-13 * t);
      },.003,.022);
      add(at,.10,.075,t => noise() * Math.exp(-110 * t),.0015,.012);
      add(at+.5,.39,.108,tone(root + (beatIndex === 3 && bar % 2 ? 7 : 0),7,.88),.009);
      add(at+.5,.12,.023,t => noise() * Math.exp(-54 * t));
      if (beatIndex % 2) add(at,.23,.051,t => noise() * Math.exp(-27 * t));
    }
    for (const [at,note] of hardLead[bar]) {
      const pitch = tau * hz(root + note);
      add(start+at,.40,.055,t => (
        Math.sin(pitch*t) + .50*Math.sin(pitch*1.006*t) + .35*Math.sin(pitch*2*t)
      ) * Math.exp(-7*t),.007);
    }
    if (bar === 3 || bar === 7) {
      for (const time of [3.25,3.5,3.75]) add(start+time,.14,.036,t => noise() * Math.exp(-46*t));
    }
  }

  roots.forEach((root, bar) => {
    const start = bar * 4;
    if (track === 'hard') { hardBar(root, bar, start); return; }
    if (track === 'calm') {
      for (const note of [root, root + 7, root + 12]) {
        add(start, 4, .022, tone(note, .28, .08), .25, .35);
      }
      [12, 19, 24].forEach((interval, i) => {
        add(start + .5 + i, 1.4, .025, tone(root + interval, 2, .12), .06, .18);
      });
      return;
    }
    for (const time of kick) {
      add(start + time, .5, track === 'edm' ? .17 : .14,
        t => Math.sin(tau * (46 * t + 3 * (1 - Math.exp(-24 * t)))) * Math.exp(-t * 15));
    }
    for (const time of hat) add(start + time, .18, .031, t => noise() * Math.exp(-t * 54));
    for (const time of track === 'edm' ? [2] : [1, 3]) {
      add(start + time, .27, .048, t => noise() * Math.exp(-t * 29));
    }
    bass.forEach((time, i) => {
      add(start + time, track === 'edm' ? .52 : .43, .063, tone(root + (i % 4 === 3 ? 12 : 0), 7, overtone * .55));
    });
    lead.forEach((time, i) => {
      const note = root + notes[i % notes.length];
      if (track === 'retro') {
        for (const interval of [0, bar % 2 === 0 ? 3 : 4, 7]) {
          add(start + time, .34, .028, tone(note + interval, 9, overtone));
        }
      } else {
        add(start + time, track === 'trance' ? .22 : .58, .047, tone(note, 6, overtone));
      }
    });
  });
  const peak = samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
  if (peak > .28) {
    for (let i = 0; i < samples.length; i++) samples[i] *= .28 / peak;
  }
  return buffer;
}

// Call play on the user's gesture or when an already enabled session changes phase.
export function createMusic(Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext) {
  const buffers = new Map();
  let context, gain, source, currentTrack, startedAt;
  let ducked = false;
  let offset = 0;
  let attempt = 0;

  function disconnect() {
    if (!source) return;
    offset = (offset + Math.max(0, context.currentTime - startedAt)) % source.buffer.duration;
    source.stop();
    source.disconnect();
    source = undefined;
  }

  async function play(track = 'dance') {
    if (!Audio || !Object.hasOwn(tracks, track)) return false;
    if (source && currentTrack === track && context.state === 'running') return true;
    const token = ++attempt;
    disconnect();
    if (track !== currentTrack) offset = 0;
    currentTrack = track;
    let timeout;
    try {
      if (!context || context.state === 'closed') {
        context = new Audio();
        gain = undefined;
      }
      // A blocked output can leave the browser's resume promise pending.
      const resumed = await Promise.race([
        context.resume().then(() => true),
        new Promise(resolve => { timeout = setTimeout(resolve, 2000, false); }),
      ]);
      if (!resumed || token !== attempt || context.state !== 'running') return false;
      if (!buffers.has(track)) buffers.set(track, compose(context, track));
      const next = context.createBufferSource();
      next.buffer = buffers.get(track);
      next.loop = true;
      if (!gain) {
        const level = context.createGain();
        level.gain.value = ducked ? .28 : 1;
        level.connect(context.destination);
        gain = level;
      }
      next.connect(gain);
      try {
        next.start(0, offset);
      } catch (error) {
        next.disconnect();
        throw error;
      }
      startedAt = context.currentTime;
      source = next;
      return true;
    } catch { return false; }
    finally { clearTimeout(timeout); }
  }

  function pause() {
    attempt++;
    disconnect();
    if (context && context.state !== 'closed') void context.suspend().catch(() => {});
  }

  function stop() {
    pause();
    buffers.clear();
    offset = 0;
  }
  function setDucked(value) {
    ducked = value;
    if (gain) gain.gain.value = ducked ? .28 : 1;
  }

  return { play, pause, stop, setDucked };
}
