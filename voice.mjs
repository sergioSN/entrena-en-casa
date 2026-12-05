// @linked docs/specs/2026-12-05-voice-guidance-design.md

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

export function describeStep(step, next) {
  if (step.kind === 'warm') return 'Calentamiento. Marcha suave, sin saltar.';
  if (step.kind === 'cool') return 'Vuelta a la calma. Camina despacio y respira con calma.';
  if (step.kind === 'rest') return next?.kind === 'work'
    ? `Descansa. Después, ${next.title.toLowerCase()}.`
    : 'Descansa y recupera la respiración.';
  return `${step.title}. ${technique[step.key]}`;
}

export function createVoice({synth = globalThis.speechSynthesis,
  Utterance = globalThis.SpeechSynthesisUtterance, duck = () => {}, timeoutMs = 14000} = {}) {
  let active;
  const supported = Boolean(synth && Utterance && typeof synth.getVoices === 'function'
    && typeof synth.speak === 'function' && typeof synth.cancel === 'function');

  function localVoice() {
    if (!supported) return undefined;
    try {
      const voices = synth.getVoices().filter(voice => voice.localService === true && /^es(?:-|$)/i.test(voice.lang));
      return voices.find(voice => voice.lang.toLowerCase() === 'es-es') ?? voices[0];
    } catch { return undefined; }
  }

  function finish(request, {cancelled = false, failed = false} = {}) {
    if (active !== request) return;
    active = undefined;
    clearTimeout(request.timeout);
    if (cancelled) {
      try { synth.cancel(); } catch { /* Some engines fail while stopping. */ }
    }
    if (request.speaking) duck(false);
    if (failed) request.onFailure();
  }

  function cancel() {
    if (active) finish(active, {cancelled:true});
  }

  function speak(text, onFailure = () => {}) {
    if (active?.text === text) return true;
    cancel();
    const voice = localVoice();
    if (!voice) return false;

    let utterance;
    try {
      utterance = new Utterance(text);
      utterance.voice = voice;
      if (utterance.voice?.localService !== true) {
        onFailure();
        return true;
      }
      utterance.lang = voice.lang;
      utterance.rate = .96;
    } catch {
      onFailure();
      return true;
    }

    const request = {text, utterance, onFailure};
    active = request;
    utterance.onstart = () => {
      if (active !== request || request.speaking) return;
      request.speaking = true;
      duck(true);
    };
    utterance.onend = () => finish(request);
    utterance.onerror = () => finish(request, {cancelled:true, failed:true});
    request.timeout = setTimeout(() => finish(request, {cancelled:true, failed:true}), timeoutMs);
    try { synth.speak(utterance); }
    catch { finish(request, {cancelled:true, failed:true}); }
    return true;
  }

  return {supported, available:() => Boolean(localVoice()), speak, cancel};
}
