// @linked docs/specs/2026-12-05-saved-settings-voice-design.md

const technique = {
  march:'Alterna los pies sin saltar.',
  squat:'Lleva la cadera atrás con las plantas apoyadas.',
  chair:'Levántate despacio con los pies bien apoyados.',
  wall:'Acércate a la pared sin hundir la cadera.',
  incline:'Alinea hombros, cadera y tobillos.',
  board:'Con los agarres bien encajados, baja con control.',
  side:'Da un paso corto y junta los pies sin cruzarlos.',
  heel:'Sube sobre las puntas despacio.',
  bridge:'Sube la cadera sin arquear la espalda.',
  hip:'Lleva una pierna atrás sin inclinar el tronco.',
  hinge:'Lleva la cadera atrás y mantén la espalda neutra.',
  reach:'Eleva los brazos hacia delante hasta una altura cómoda.',
  brace:'Acerca la mano a la rodilla contraria sin encorvarte.',
  clasp:'Gira los antebrazos con los codos cerca del cuerpo.',
  plank:'Apoya los antebrazos, alinea el cuerpo y respira.',
  bird:'Extiende un brazo y la pierna contraria con control.',
};

export function clipForStep(step) {
  return step.kind === 'work' || step.spoken ? step.key : step.kind;
}

export function describeStep(step) {
  if (step.spoken) return step.spoken;
  if (step.kind === 'warm') return 'Calentamiento. Marcha suave, sin saltar.';
  if (step.kind === 'cool') return 'Vuelta a la calma. Camina despacio y respira con calma.';
  if (step.kind === 'rest') return 'Descansa y recupera la respiración.';
  return `${step.title}. ${technique[step.key]}`;
}

export const extraClips = {
  test:'Guía por voz. Te acompañaré durante la rutina.',
  finish:'Sesión terminada. Respira con calma.',
  'cinta-finish':'Sesión de cinta terminada. Reduce el paso y detén la máquina con sus controles.',
};

export function createVoice({Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext,
  fetchClip = globalThis.fetch, duck = () => {}, timeoutMs = 14000} = {}) {
  const buffers = new Map();
  let context, active;

  function finish(request) {
    if (active !== request) return false;
    active = undefined;
    clearTimeout(request.timeout);
    request.controller.abort();
    if (request.source) {
      request.source.onended = null;
      try { request.source.stop(); } catch { /* The audio context may have closed. */ }
      request.source.disconnect();
      duck(false);
    }
    return true;
  }

  function cancel() {
    if (active) finish(active);
  }

  async function play(clip, onFailure = () => {}) {
    if (active?.clip === clip) return;
    cancel();
    if (!Audio) {
      onFailure();
      return;
    }
    const request = {clip, controller:new AbortController()};
    active = request;
    request.timeout = setTimeout(() => {
      if (finish(request)) onFailure();
    }, timeoutMs);
    try {
      if (!context || context.state === 'closed') {
        context = new Audio();
        buffers.clear();
      }
      const output = context;
      // Request the unlock before awaiting downloads, within Empezar or Probar voz.
      await output.resume();
      if (active !== request) return;
      if (!buffers.has(clip)) {
        const url = new URL(`./voice-audio/${clip}.mp3`, import.meta.url);
        const response = await fetchClip(url, {signal:request.controller.signal});
        if (!response.ok) throw new Error('Voice clip unavailable');
        const buffer = await output.decodeAudioData(await response.arrayBuffer());
        if (active !== request) return;
        buffers.set(clip,buffer);
      }
      const source = output.createBufferSource();
      source.buffer = buffers.get(clip);
      source.connect(output.destination);
      source.onended = () => finish(request);
      try { source.start(); }
      catch (error) { source.disconnect(); throw error; }
      request.source = source;
      duck(true);
    } catch {
      if (finish(request)) onFailure();
    }
  }

  return {play, cancel};
}
