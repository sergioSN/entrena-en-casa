// @linked docs/specs/2026-12-05-workout-media-design.md
// Four original bars synthesized locally, with no samples or network requests.
const beat = 60 / 112;
const tau = 2 * Math.PI;
const hz = note => 440 * 2 ** ((note - 69) / 12);

function compose(context) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.round(16 * beat * rate), rate);
  const samples = buffer.getChannelData(0);
  function add(at, length, volume, voice) {
    const start = Math.round(at * beat * rate);
    const frames = Math.round(length * beat * rate);
    for (let i = 0; i < frames && start + i < samples.length; i++) {
      const t = i / rate;
      const envelope = Math.min(1, t / 0.008, (frames - i) / rate / 0.018);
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
  const roots = [45, 41, 48, 43];
  const melodies = [
    [69, 72, 76, 72], [69, 72, 77, 76],
    [67, 72, 76, 79], [67, 71, 74, 71],
  ];
  roots.forEach((root, bar) => {
    const start = bar * 4;
    for (let step = 0; step < 4; step++) {
      add(start + step, 0.44, 0.14,
        t => Math.sin(tau * (46 * t + 3 * (1 - Math.exp(-24 * t)))) * Math.exp(-t * 15));
      add(start + step + 0.5, 0.21, 0.035, t => noise() * Math.exp(-t * 46));
      if (step % 2 === 1) add(start + step, 0.26, 0.045, t => noise() * Math.exp(-t * 29));
    }
    [0, 0.75, 2, 2.75].forEach((time, index) => {
      add(start + time, 0.55, 0.08, tone(root + (index === 2 ? 7 : 0), 8, 0.2));
    });
    [0.25, 1.25, 2.5, 3.25].forEach((time, index) => {
      add(start + time, 0.62, 0.04, tone(melodies[bar][index], 6, 0.35));
    });
  });
  return buffer;
}

// Call play directly from the user's gesture. Nothing gets allocated at setup.
export function createMusic(Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext) {
  let context, buffer, source, startedAt;
  let offset = 0;
  let attempt = 0;
  async function play() {
    if (!Audio) return false;
    if (source && context.state === 'running') return true;
    const token = ++attempt;
    try {
      context ??= new Audio();
      await context.resume();
      if (token !== attempt || context.state !== 'running') return false;
      if (source) return true;
      buffer ??= compose(context);
      const next = context.createBufferSource();
      next.buffer = buffer;
      next.loop = true;
      next.connect(context.destination);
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
  }
  function pause() {
    attempt++;
    if (source) {
      offset = (offset + Math.max(0, context.currentTime - startedAt)) % buffer.duration;
      source.stop();
      source.disconnect();
      source = undefined;
    }
    if (context && context.state !== 'closed') void context.suspend().catch(() => {});
  }
  function stop() {
    pause();
    offset = 0;
  }
  return { play, pause, stop };
}
