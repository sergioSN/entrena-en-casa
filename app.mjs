// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
import { asClock, buildRoutine, FOCUSES, LEVELS, levelAllowsBoard } from './routines.mjs';
import { SessionClock } from './timer.mjs';
// @linked docs/specs/2026-12-05-treadmill-design.md
import { buildTreadmill } from './treadmill.mjs';
// @linked docs/specs/2026-12-05-warmup-stretching-design.md
import { stretchGuides } from './stretching.mjs';
// @linked docs/specs/2026-12-05-workout-media-design.md
import { createDemo } from './motion.mjs';
import { createMusic } from './music.js';
// @linked docs/specs/2026-12-05-saved-settings-voice-design.md
import { createVoice, clipForStep } from './voice.mjs';
import { loadSettings, saveSettings } from './settings.mjs';
// @linked docs/specs/2026-12-05-workout-history-design.md
import { clearHistory, estimateCalories, loadHistory, saveWorkout, weekSummary } from './history.mjs';

// @linked docs/specs/2026-12-05-training-plan-design.md
import { PLAN, getProgress, completePlanSession, restartPlan } from './plan.mjs';

const $ = id => document.getElementById(id);
const setup = $('setup'), session = $('session'), finished = $('finished');
const board = $('board'), dialog = $('exit-dialog');
const phaseNames = {warm: 'Calentamiento', work: 'Ejercicio', rest: 'Descanso', cool: 'Vuelta a la calma'};
let steps = [], minutes = 5, clock, interval, lastIndex = -1;
// @linked docs/specs/2026-12-05-neutral-home-design.md
let route = 'picker', treadmillMode = false, treadmillMinutes = 5;
let interrupted = false, resumeAfterDialog = false, deferredInstall;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let motionOverride, audioRequest = 0, requestedTrack, workout, historyLimit = 12;
// @linked docs/specs/2026-12-05-technique-demos-design.md
const demo = createDemo($('exercise-demo').querySelector('svg'));
const music = createMusic();
const voice = createVoice({duck:music.setDucked});
const voiceEnabled = $('voice-enabled'), repeatVoice = $('repeat-voice');
let voiceIndex = -1;

function syncVoiceControls() {
  repeatVoice.hidden = !voiceEnabled.checked;
  repeatVoice.disabled = clock?.status !== 'running' || document.hidden;
}

function say(clip, status) {
  if (document.hidden) return;
  status.textContent = '';
  void voice.play(clip, () => {
    status.textContent = 'No se pudo reproducir el audio de la guía. Sigue las indicaciones en pantalla.';
  });
}

$('try-voice').addEventListener('click', () => say('test', $('voice-setup-status')));
repeatVoice.addEventListener('click', () => {
  if (repeatVoice.disabled || repeatVoice.hidden || session.hidden) return;
  say(clipForStep(clock.steps[clock.index]), $('voice-session-status'));
});
// @linked docs/specs/2026-12-05-workout-update-design.md
const previewDemo = createDemo($('preview-demo').querySelector('svg'));
previewDemo.select('chair');
let updateReady = false;

function syncWelcome() {
  $('share-app').hidden = setup.hidden;
  $('update-notice').hidden = !updateReady || !session.hidden;
  previewDemo.setPlaying((route === 'exercises' || route === 'plan') && !document.hidden && !setup.hidden && $('settings-panel').open && !$('preview-demo').hidden);
}
// @linked docs/specs/2026-12-05-top-route-actions-design.md
const settingsPanel = $('settings-panel'), planPanel = $('plan-panel');
function openSettings() {
  if (!settingsPanel.open) settingsPanel.showModal();
  syncWelcome();
}
$('settings-open').addEventListener('click', openSettings);
settingsPanel.addEventListener('close', syncWelcome);
$('plan-open').addEventListener('click', () => planPanel.showModal());
$('preview-motion-toggle').addEventListener('click', () => {
  const opening = $('preview-demo').hidden;
  $('preview-demo').hidden = !opening;
  $('preview-motion-toggle').setAttribute('aria-expanded', opening);
  $('preview-motion-toggle').textContent = opening ? 'Ocultar animación de ejemplo' : 'Ver animación de ejemplo';
  syncWelcome();
});
$('update-app').addEventListener('click', () => {
  if (updateReady && session.hidden) location.reload();
});
let storage;
try { storage = window.localStorage; } catch { /* Private or restricted storage. */ }

// @linked docs/specs/2026-12-05-weight-and-music-design.md
const weightInput = $('weight');
const rememberWeight = $('remember-weight');
const forgetWeight = $('forget-weight');
const weightKey = 'entrena-en-casa:weight:v1';

function restoreWeight() {
  let preference;
  try { preference = JSON.parse(storage?.getItem(weightKey) ?? 'null'); } catch { /* Optional preference. */ }
  const kg = preference?.kg;
  const valid = Number.isFinite(kg) && kg >= 1 && kg <= 500;
  rememberWeight.checked = valid || kg === null;
  forgetWeight.hidden = !rememberWeight.checked;
  weightInput.value = valid ? kg : '';
  $('weight-status').textContent = valid ? 'Peso guardado automáticamente en este navegador.' : '';
}

function saveWeightPreference() {
  const remembering = rememberWeight.checked;
  forgetWeight.hidden = !remembering;
  $('weight-status').textContent = '';
  try {
    if (!remembering) storage.removeItem(weightKey);
    else if (weightInput.validity.valid) {
      const kg = weightInput.value === '' ? null : weightInput.valueAsNumber;
      storage.setItem(weightKey, JSON.stringify({kg}));
      $('weight-status').textContent = kg === null
        ? 'Se guardará automáticamente al introducir un peso válido.'
        : 'Peso guardado automáticamente en este navegador.';
    }
    return true;
  } catch {
    $('weight-status').textContent = remembering
      ? 'No se pudo guardar el peso en este navegador.'
      : 'No se pudo borrar el peso guardado en este navegador.';
    return false;
  }
}

restoreWeight();
rememberWeight.addEventListener('change', () => {
  if (rememberWeight.checked && !weightInput.validity.valid) {
    rememberWeight.checked = false;
    weightInput.reportValidity();
    return;
  }
  if (!saveWeightPreference()) {
    rememberWeight.checked = !rememberWeight.checked;
    forgetWeight.hidden = !rememberWeight.checked;
  }
});
weightInput.addEventListener('input', () => {
  if (rememberWeight.checked) saveWeightPreference();
});
forgetWeight.addEventListener('click', () => {
  rememberWeight.checked = false;
  if (saveWeightPreference()) {
    weightInput.value = '';
    weightInput.focus();
    $('weight-status').textContent = 'Peso olvidado.';
  } else {
    rememberWeight.checked = true;
    forgetWeight.hidden = false;
  }
});
window.addEventListener('storage', event => {
  if (event.key === weightKey || event.key === null) restoreWeight();
});

let preparedPlan = null, habitualBeforePlan;
const selected = name => document.querySelector(`input[name=${name}]:checked`).value;
const selectMinutes = duration => {
  document.querySelector(`input[name=minutes][value="${duration}"]`).checked = true;
};

function selectRoutine({minutes: duration, focus}) {
  selectMinutes(duration);
  document.querySelector(`input[name=focus][value="${focus}"]`).checked = true;
}

// @linked docs/specs/2026-12-05-default-music-design.md
// @linked docs/specs/2026-12-05-calisthenics-design.md
// @linked docs/specs/2026-12-05-higher-levels-design.md
for (const [value,{label}] of Object.entries(LEVELS)) {
  const choice = $('level-choice').content.firstElementChild.cloneNode(true);
  choice.querySelector('input').value = value;
  choice.querySelector('b').textContent = label;
  $('route-level').insertBefore(choice,$('level-description'));
}
const initialSettings = loadSettings(storage);
let variant = initialSettings.variant ?? 'a';
let musicExplicit = initialSettings.musicExplicit === true;
selectRoutine(initialSettings);
minutes = initialSettings.minutes;
document.querySelector(`input[name=level][value="${initialSettings.level}"]`).checked = true;
board.checked = initialSettings.board;
$('music').checked = initialSettings.music;
$('music-style').value = initialSettings.style;
voiceEnabled.checked = initialSettings.voice;

$('save-settings').addEventListener('click', () => {
  const habit = habitualBeforePlan ?? {minutes, focus:selected('focus'), level:selected('level'), board:board.checked};
  const saved = saveSettings(storage, {
    minutes:habit.minutes, focus:habit.focus, level:habit.level, music:$('music').checked,
    style:$('music-style').value, voice:voiceEnabled.checked, musicExplicit, variant,
    board:habit.board,
  });
  $('settings-status').textContent = saved
    ? habitualBeforePlan ? 'Ajustes guardados. La sesión del plan no sustituye tu rutina habitual.' : 'Ajustes guardados en este navegador.'
    : 'No se pudieron guardar los ajustes en este navegador.';
});

function persistMusicSettings() {
  return saveSettings(storage, {...loadSettings(storage), music:$('music').checked, musicExplicit, style:$('music-style').value});
}

for (const id of ['music', 'music-style']) {
  $(id).addEventListener('change', () => {
    if (id === 'music') musicExplicit = true;
    $('settings-status').textContent = persistMusicSettings() ? '' : 'No se pudo guardar la preferencia de música.';
    updateSelection();
  });
}

voiceEnabled.addEventListener('change', () => {
  voice.cancel();
  $('settings-status').textContent = '';
  const saved = saveSettings(storage, {...loadSettings(storage), voice:voiceEnabled.checked});
  $('voice-setup-status').textContent = saved ? '' : 'No se pudo guardar la preferencia de voz en este navegador.';
  syncVoiceControls();
});

function restoreHabitual() {
  if (habitualBeforePlan) {
    selectRoutine(habitualBeforePlan);
    minutes = habitualBeforePlan.minutes;
    document.querySelector(`input[name=level][value="${habitualBeforePlan.level}"]`).checked = true;
    board.checked = habitualBeforePlan.board;
    habitualBeforePlan = undefined;
  }
  preparedPlan = null;
}

function renderPlan(message = '') {
  const count = getProgress(storage);
  const next = PLAN[count];
  $('plan-progress').value = count;
  $('plan-summary').textContent = message || (next
    ? `${count} de ${PLAN.length} hechas · Sigue: ${FOCUSES[next.focus]} · ${next.minutes} min`
    : `Plan completo · ${PLAN.length} de ${PLAN.length} sesiones hechas`);
  $('plan-prepare').hidden = !next;
  $('plan-restart').hidden = Boolean(next);
  $('plan-note').hidden = !next;
  $('plan-sessions').replaceChildren(...PLAN.map((entry, index) => {
    const row = document.createElement('li');
    if (index === count) row.setAttribute('aria-current', 'step');
    row.textContent = `${FOCUSES[entry.focus]} · ${entry.minutes} min` +
      (index < count ? ' · Hecha' : index === count ? ' · Siguiente' : '');
    return row;
  }));
}

$('plan-prepare').addEventListener('click', () => {
  planPanel.close();
  openRoute('plan');
});
$('plan-restart').addEventListener('click', () => {
  const restarted = restartPlan(storage);
  renderPlan(restarted ? 'Plan reiniciado. El historial sigue guardado.' : 'No se pudo reiniciar el plan en este navegador.');
  if (restarted) $('plan-prepare').focus();
});

function updateMotion() {
  const enabled = motionOverride ?? !motionPreference.matches;
  const label = enabled ? 'Pausar animación' : 'Animar ejercicio';
  if ($('motion-toggle').textContent !== label) $('motion-toggle').textContent = label;
  const animate = workout?.activity === 'treadmill' ? !motionPreference.matches : enabled;
  demo.setPlaying(animate && !document.hidden && clock?.status === 'running');
}

function quietMusic(reset = false) {
  audioRequest++;
  requestedTrack = undefined;
  if (reset) music.stop();
  else music.pause();
  $('music-status').textContent = '';
}

async function startMusic() {
  if (!$('session-music').checked || clock?.status !== 'running' || document.hidden) return;
  const track = clock.steps[clock.index].kind === 'work' ? workout.musicStyle : 'calm';
  if (track === requestedTrack) return;
  requestedTrack = track;
  const request = ++audioRequest;
  $('music-status').textContent = '';
  const playing = await music.play(track);
  if (request === audioRequest && !playing) {
    quietMusic();
    $('session-music').checked = false;
    $('music-status').textContent = 'No se pudo reproducir la música. Puedes seguir entrenando sin ella.';
  }
}

function timeLabel(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return !min ? `${sec} s` : sec ? `${min} min ${sec} s` : `${min} min`;
}

const weekday = new Intl.DateTimeFormat('es-ES', {weekday:'short'});
const longDay = new Intl.DateTimeFormat('es-ES', {day:'numeric', month:'short', year:'numeric'});
const shortDay = new Intl.DateTimeFormat('es-ES', {day:'numeric', month:'long'});
const asDay = entry => new Date(entry.date + 'T12:00:00');

function renderHistory(message = '') {
  const rows = loadHistory(storage);
  $('history-data').hidden = !rows.length;
  $('history-status').textContent = message || (!rows.length
    ? 'Aún no tienes entrenamientos guardados.' : '');
  if (!rows.length) {
    $('week-chart').replaceChildren();
    $('history-list').replaceChildren();
    return;
  }
  const week = weekSummary(rows);
  const max = Math.max(1, ...week.map(day => day.seconds));
  const sum = week.reduce((total, day) => ({seconds: total.seconds + day.seconds,
    sessions: total.sessions + day.sessions}), {seconds:0, sessions:0});
  $('week-total').textContent = `${timeLabel(sum.seconds)} · ${sum.sessions} ${sum.sessions === 1 ? 'sesión' : 'sesiones'}`;
  $('week-chart').replaceChildren(...week.map(day => {
    const row = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = weekday.format(asDay(day)).replace('.', '');
    label.title = shortDay.format(asDay(day));
    const track = document.createElement('span');
    track.className = 'chart-track';
    track.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('span');
    bar.className = 'chart-bar';
    bar.style.width = `${day.seconds / max * 100}%`;
    track.append(bar);
    const value = document.createElement('span');
    value.className = 'chart-value';
    value.textContent = timeLabel(day.seconds);
    row.append(label, track, value);
    return row;
  }));
  $('history-list').replaceChildren(...rows.slice(0, historyLimit).map(entry => {
    const row = document.createElement('li');
    const date = document.createElement('time');
    const details = document.createElement('span');
    date.dateTime = entry.date;
    date.textContent = longDay.format(asDay(entry));
    details.textContent = (entry.activity === 'treadmill' ? 'Cinta · ' : '') + timeLabel(entry.seconds) + (entry.kcal == null ? '' : ` · ${entry.kcal} kcal est.`);
    row.append(date, details);
    return row;
  }));
  $('history-more').hidden = rows.length <= historyLimit;
}

function recordWorkout(ended = false) {
  if (!workout) return;
  const {level, weight, plan, targetWork, activity} = workout;
  const treadmill = activity === 'treadmill';
  workout = null;
  if (!treadmill && !rememberWeight.checked) weightInput.value = '';
  const secondsByKind = clock.elapsedByKind();
  const elapsed = Math.floor(Object.values(secondsByKind).reduce((sum, value) => sum + value, 0));
  const result = $('workout-result');
  result.hidden = elapsed < 1;
  if (plan && ended) {
    const enough = (secondsByKind.work ?? 0) >= targetWork * .8;
    const counted = enough && completePlanSession(storage, plan.index, secondsByKind.work, targetWork);
    $('plan-outcome').hidden = false;
    $('plan-outcome').textContent = counted
      ? `Sesión ${plan.index + 1} de ${PLAN.length} del plan completada.`
      : enough ? 'No se ha añadido otra sesión al plan. Revisa tu avance en Inicio.'
        : 'No se ha avanzado en el plan: faltó tiempo de ejercicio. Puedes volver a preparar esta sesión.';
    renderPlan();
  }
  if (elapsed < 1) return;
  const kcal = treadmill ? null : estimateCalories({secondsByKind, level, weight});
  const saved = saveWorkout(storage, {date:new Date(), seconds:elapsed, kcal, activity});
  const feedback = saved ? 'Entrenamiento guardado.' : 'El navegador no pudo guardar este entrenamiento.';
  result.textContent = `${timeLabel(elapsed)}${kcal == null ? '' : ` · ${kcal} kcal estimadas`}. ${feedback}`;
  renderHistory(saved ? '' : feedback);
  return feedback;
}

function presentRoute(next, moveFocus = true) {
  const previous = route;
  if (route === 'plan' && next !== 'plan') restoreHabitual();
  if (next === 'plan' && !preparedPlan) {
    const index = getProgress(storage);
    const entry = PLAN[index];
    if (entry) {
      habitualBeforePlan = {minutes, focus:selected('focus'), level:selected('level'), board:board.checked};
      preparedPlan = {index,...entry};
      selectRoutine(entry);
    } else next = 'exercises';
  }
  route = next;
  treadmillMode = route === 'treadmill';
  const picker = route === 'picker', plan = route === 'plan';
  $('route-picker').hidden = !picker;
  $('route-form').hidden = picker;
  $('choose').setAttribute('aria-labelledby', picker ? 'picker-heading' : 'headline');
  $('headline').textContent = treadmillMode ? 'Cinta' : plan ? 'Próxima sesión del plan' : 'Ejercicios';
  $('route-back').setAttribute('aria-label', plan ? 'Atrás: volver a Ejercicios' : 'Atrás: volver a elegir');
  $('route-focus').hidden = treadmillMode || plan;
  $('route-level').hidden = treadmillMode;
  $('level-guidance').hidden = treadmillMode;
  $('route-duration').hidden = plan;
  if (previous !== route) {
    if (settingsPanel.open) settingsPanel.close();
    if (planPanel.open) planPanel.close();
  }
  $('plan-open').hidden = route !== 'exercises';
  for (const id of ['exercise-settings','circuit-settings','save-settings']) $(id).hidden = treadmillMode;
  for (const id of ['treadmill-options','treadmill-guide','how-treadmill']) $(id).hidden = !treadmillMode;

  if (!picker) {
    selectMinutes(treadmillMode ? treadmillMinutes : plan ? preparedPlan.minutes : minutes);
    updateSelection();
  }
  if (moveFocus) {
    const target = picker
      ? $(previous === 'treadmill' ? 'mode-treadmill' : 'mode-exercises')
      : previous === 'plan' && route === 'exercises' ? $('plan-open') : $('headline');
    target.focus({preventScroll:true});
    scrollTo(0,0);
  }
  syncWelcome();
}

// Route entries stay within the document. A fresh load always starts at the picker.
const routeVisit = performance.timeOrigin;
function openRoute(next) {
  history.pushState({...history.state, workoutRoute:next, routeVisit}, '');
  presentRoute(next);
}
history.replaceState({...history.state, workoutRoute:'picker', routeVisit}, '');
function routeFromHistory(state) {
  return state?.routeVisit === routeVisit ? state.workoutRoute : 'picker';
}
window.addEventListener('popstate', event => {
  if (!setup.hidden) presentRoute(routeFromHistory(event.state));
});
$('route-back').addEventListener('click', () => history.back());
$('mode-exercises').addEventListener('click', () => openRoute('exercises'));
$('mode-treadmill').addEventListener('click', () => openRoute('treadmill'));
$('how-open').addEventListener('click', () => $('how-dialog').showModal());

function showPhaseSummary(routine) {
  const warm = timeLabel(routine[0].seconds);
  const cool = timeLabel(routine.at(-1).seconds);
  $('phase-summary').textContent = `Calentamiento ${warm} · Vuelta a la calma ${cool}`;
}

function prepareStretchGuide(area) {
  const {label, moves} = stretchGuides[area];
  $('stretch-area').textContent = label;
  $('stretch-treadmill-warning').hidden = area !== 'treadmill';
  $('stretch-moves').replaceChildren(...moves.map(([name, instructions]) => {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = name;
    item.append(title, document.createTextNode(` ${instructions}`));
    return item;
  }));
}

$('stretch-open').addEventListener('click', () => {
  voice.cancel();
  $('stretch-dialog').showModal();
});

$('change-routine').addEventListener('click', () => {
  if (preparedPlan) return;
  variant = variant === 'a' ? 'b' : 'a';
  const saved = saveSettings(storage, {...loadSettings(storage), variant});
  $('settings-status').textContent = saved ? '' : 'No se pudo guardar el circuito en este navegador.';
  updateSelection();
});

function updateSelection() {
  const duration = Number(selected('minutes'));
  if (treadmillMode) {
    treadmillMinutes = duration;
    $('plan-prepared').hidden = true;
    $('start').firstChild.nodeValue = `Empezar en cinta · ${duration} min `;
    const mode = selected('treadmill-mode');
    $('selection-summary').textContent = mode === 'walk' ? 'Caminar' : 'Caminar y trotar';
    showPhaseSummary(buildTreadmill(duration, mode));
    return;
  }
  minutes = duration;
  const level = selected('level'), focus = selected('focus');
  $('plan-prepared').hidden = !preparedPlan;
  $('plan-prepared').textContent = preparedPlan
    ? `Sesión ${preparedPlan.index + 1} de ${PLAN.length} · ${preparedPlan.index} completadas · ${FOCUSES[focus]} · ${minutes} min`
    : '';
  $('level-description').textContent = LEVELS[level].description;
  board.disabled = !levelAllowsBoard(level,focus);
  if (board.disabled) board.checked = false;
  $('board-help').textContent = focus === 'legs' ? 'Esta rutina no incluye flexiones' : board.disabled
    ? 'Opcional · disponible desde Estándar'
    : 'Úsala solo si tienes una tabla estable y sus agarres';
  const activeVariant = preparedPlan ? 'a' : variant;
  $('change-routine').disabled = Boolean(preparedPlan);
  $('routine-variant').textContent = `Circuito ${activeVariant.toUpperCase()}${preparedPlan ? ' · Plan' : ''}`;
  steps = buildRoutine(minutes, {level, board:board.checked, focus, variant:activeVariant});
  showPhaseSummary(steps);
  const names = steps.filter(step => step.kind === 'work').map(step => step.title);
  $('preview').replaceChildren(...names.map(name => {
    const item = document.createElement('li');
    item.textContent = name;
    return item;
  }));
  $('selection-summary').textContent = [FOCUSES[focus], LEVELS[level].label, board.checked && 'Con tabla', $('music').checked && 'Con música'].filter(Boolean).join(' · ');
  $('start').firstChild.nodeValue = `Empezar ${minutes} min `;
}

function show(view, heading) {
  for (const pane of [setup, session, finished]) pane.hidden = pane !== view;
  if (view === setup) {
    const backRoute = routeFromHistory(history.state);
    if (route === 'plan' && backRoute === 'plan') {
      presentRoute('exercises', false);
      history.back();
    } else if (backRoute !== route) presentRoute(backRoute, false);
    else updateSelection();
    if (route === 'picker') heading = $('picker-heading');
  }
  syncWelcome();
  heading.focus();
  scrollTo({top: 0, behavior: 'instant'});
}

function render(value, announceFinish = true) {
  if (value.status === 'finished') {
    if (!workout) return;
    stopTicker();
    demo.setPlaying(false);
    voice.cancel();
    quietMusic(true);
    const treadmill = workout.activity === 'treadmill';
    const completedCooldown = clock.elapsedByKind().cool === clock.steps.at(-1).seconds;
    $('stretch-open').hidden = !completedCooldown;
    if (completedCooldown) prepareStretchGuide(treadmill ? 'treadmill' : workout.focus);
    recordWorkout(true);
    show(finished, $('finished-title'));
    if (announceFinish && voiceEnabled.checked) say(treadmill ? 'cinta-finish' : 'finish', $('voice-finished-status'));
    return;
  }
  const {step, index} = value;
  const treadmill = workout.activity === 'treadmill';
  const seconds = asClock(value.seconds);
  if ($('timer').textContent !== seconds) $('timer').textContent = seconds;
  $('progress').value = workout.duration * 60 - value.totalSeconds;
  $('pause').textContent = value.status === 'running' ? 'Pausar' : 'Continuar';
  $('time-caption').textContent = value.status === 'paused'
    ? treadmill ? 'Reloj en pausa. Usa los controles de la cinta.'
      : interrupted ? 'En pausa al salir de la pantalla' : 'En pausa'
    : 'Tiempo de este paso';
  if (index !== lastIndex) {
    voice.cancel();
    lastIndex = index;
    $('session-label').textContent = `${treadmill ? 'CINTA · ' : ''}${workout.duration} MIN · PASO ${index + 1} DE ${clock.steps.length}`;
    const phase = treadmill && step.kind === 'rest' ? 'Recuperación' : phaseNames[step.kind];
    $('phase').textContent = phase;
    $('exercise').textContent = step.title;
    const visible = demo.select(step.key);
    $('exercise-demo').hidden = !visible;
    $('motion-toggle').hidden = treadmill || !demo.animated;
    $('instruction').textContent = step.instructions;
    $('caution').textContent = treadmill ? 'La app solo guía. Ajusta el paso con los controles de la cinta.' : step.caution;
    const next = clock.steps[index + 1];
    $('next').textContent = next ? `Después: ${next.title}` : 'Último paso de la sesión';
    $('announcement').textContent = `${phase}: ${step.title}`;
  }
  if (value.status === 'running' && index !== voiceIndex) {
    voiceIndex = index;
    if (voiceEnabled.checked) say(clipForStep(step), $('voice-session-status'));
  }
  syncVoiceControls();
  updateMotion();
  void startMusic();
}

// @linked docs/specs/2026-12-06-session-screen-design.md
let screenLock, screenRequestGeneration = 0;
const screenStatus = $('screen-awake-status');
function reportScreenLock(message = '') {
  screenStatus.hidden = !message;
  screenStatus.textContent = message;
}
const screenUnavailable = 'El móvil no puede mantener la pantalla activa. Si se apaga, amplía el tiempo de espera del móvil.';
function releaseScreenLock(lock) {
  if (lock && !lock.released) void lock.release().catch(() => {});
}
function stopScreenAwake() {
  screenRequestGeneration++;
  const lock = screenLock;
  screenLock = undefined;
  reportScreenLock();
  releaseScreenLock(lock);
}
async function requestScreenAwake() {
  if (document.hidden || session.hidden || clock?.status !== 'running') return;
  const generation = ++screenRequestGeneration;
  try {
    if (typeof navigator.wakeLock?.request !== 'function') {
      reportScreenLock(screenUnavailable);
      return;
    }
    const lock = await navigator.wakeLock.request('screen');
    if (generation !== screenRequestGeneration || document.hidden || session.hidden || clock?.status !== 'running') {
      releaseScreenLock(lock);
      return;
    }
    if (lock.released) {
      reportScreenLock(screenUnavailable);
      return;
    }
    screenLock = lock;
    lock.addEventListener('release', () => {
      if (screenLock !== lock) return;
      screenLock = undefined;
      if (!document.hidden && !session.hidden && clock?.status === 'running') reportScreenLock(screenUnavailable);
    }, {once:true});
    reportScreenLock('Pantalla activa');
  } catch {
    if (generation === screenRequestGeneration && !document.hidden && !session.hidden && clock?.status === 'running') {
      reportScreenLock(screenUnavailable);
    }
  }
}

function stopTicker() {
  if (interval != null) clearInterval(interval);
  interval = undefined;
  stopScreenAwake();
}
function startTicker() {
  if (interval != null) return;
  interval = setInterval(() => render(clock.tick()), 150);
  void requestScreenAwake();
}
function pauseClock(fromHidden = false) {
  interrupted = fromHidden;
  voice.cancel();
  render(clock.pause(), false);
  stopTicker();
  quietMusic();
}

document.querySelectorAll('input[name=minutes], input[name=level], input[name=focus], input[name=treadmill-mode], #board')
  .forEach(el => el.addEventListener('change', () => {
    $('settings-status').textContent = '';
    updateSelection();
  }));
function launchWorkout(activeSteps, duration, details) {
  workout = {...details, duration, musicStyle:$('music-style').value};
  const treadmill = details.activity === 'treadmill';
  session.dataset.activity = treadmill ? 'treadmill' : 'exercises';
  $('exercise-demo').setAttribute('aria-hidden', String(treadmill));
  const actions = $('session-actions');
  (treadmill ? $('voice-session-status') : session.querySelector('.media-controls')).before(actions);
  (treadmill ? $('caution') : $('announcement')).before($('next'));
  if (treadmill) actions.after($('repeat-voice'));
  else $('time-caption').after($('repeat-voice'));
  $('finished-title').textContent = treadmill ? 'Sesión de cinta terminada' : 'Sesión terminada';
  $('finished-message').textContent = treadmill
    ? 'Baja el paso y detén la cinta con sus controles. Baja de la banda antes de estirar.'
    : 'Has llegado al final. Respira con calma y tómate un momento antes de seguir con tu día.';
  $('exit-message').textContent = treadmill
    ? 'El reloj está en pausa. Usa los controles de la cinta para detener la máquina.'
    : 'Puedes volver a las rutinas o continuar por donde ibas.';
  $('plan-outcome').hidden = true;
  $('session-music').checked = $('music').checked;
  $('workout-result').hidden = true;
  voice.cancel();
  $('voice-setup-status').textContent = '';
  $('voice-session-status').textContent = '';
  $('voice-finished-status').textContent = '';
  clock = new SessionClock(activeSteps);
  lastIndex = voiceIndex = -1;
  interrupted = false;
  $('progress').max = duration * 60;
  render(clock.start());
  show(session, $('exercise'));
  startTicker();
}

$('start').addEventListener('click', () => {
  if (treadmillMode) {
    launchWorkout(buildTreadmill(treadmillMinutes, selected('treadmill-mode')), treadmillMinutes, {activity:'treadmill'});
    return;
  }
  if (!weightInput.validity.valid) {
    openSettings();
    weightInput.reportValidity();
    return;
  }
  const plan = preparedPlan;
  const targetWork = steps.filter(step => step.kind === 'work').reduce((n, step) => n + step.seconds, 0);
  launchWorkout(steps, minutes, {level:selected('level'), focus:selected('focus'), weight:weightInput.value, plan, targetWork});
});
$('pause').addEventListener('click', () => {
  if (clock.status === 'running') pauseClock();
  else {
    interrupted = false;
    render(clock.start());
    startTicker();
  }
});
$('skip').addEventListener('click', () => {
  if (!workout) return;
  voice.cancel();
  render(clock.skip(), false);
});
$('exit').addEventListener('click', () => {
  voice.cancel();
  resumeAfterDialog = clock.status === 'running';
  if (resumeAfterDialog) pauseClock();
  if (clock.status === 'finished') return;
  dialog.returnValue = 'continue';
  dialog.showModal();
});
dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'exit') {
    stopTicker();
    quietMusic(true);
    const feedback = recordWorkout();
    if (feedback) {
      $('history-panel').open = true;
      $('history-status').textContent = feedback;
    }
    show(setup, $('headline'));
  } else if (resumeAfterDialog) {
    render(clock.start());
    startTicker();
  }
});
$('motion-toggle').addEventListener('click', () => {
  motionOverride = !(motionOverride ?? !motionPreference.matches);
  updateMotion();
});
motionPreference.addEventListener('change', updateMotion);
$('session-music').addEventListener('change', () => {
  $('music').checked = $('session-music').checked;
  musicExplicit = true;
  const saved = persistMusicSettings();
  if ($('session-music').checked) void startMusic();
  else quietMusic();
  if (!saved) $('music-status').textContent = 'No se pudo guardar la preferencia de música.';
});
$('history-more').addEventListener('click', () => {
  historyLimit += 12;
  renderHistory();
});
const historyDialog = $('history-dialog');
$('history-clear').addEventListener('click', () => {
  historyDialog.returnValue = 'cancel';
  historyDialog.showModal();
});
historyDialog.addEventListener('close', () => {
  if (historyDialog.returnValue !== 'clear') return;
  const cleared = clearHistory(storage);
  historyLimit = 12;
  renderHistory(cleared ? 'Historial borrado.' : 'No se pudo borrar el historial.');
  if (cleared) $('history-panel').querySelector('summary').focus();
});
window.addEventListener('storage', () => { renderHistory(); renderPlan(); });
renderHistory();
renderPlan();
$('restart').addEventListener('click', () => {
  voice.cancel();
  show(setup, $('headline'));
});
window.addEventListener('pagehide', () => {
  voice.cancel();
  if (!session.hidden && clock?.status === 'running') pauseClock(true);
  else stopScreenAwake();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    voice.cancel();
    if (!session.hidden && clock?.status === 'running') pauseClock(true);
  }
  syncVoiceControls();
  syncWelcome();
});

function setNetworkState() { $('offline-state').hidden = navigator.onLine; }
window.addEventListener('online', setNetworkState);
window.addEventListener('offline', setNetworkState);
setNetworkState();
presentRoute('picker', false);

if ('serviceWorker' in navigator) {
  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Installing for the first time is not an update. Never reload an active routine.
    if (hadController) {
      updateReady = true;
      syncWelcome();
    }
    hadController = Boolean(navigator.serviceWorker.controller);
  });
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'})
    .then(registration => {
      const check = () => {
        if (!document.hidden && navigator.onLine) void registration.update().catch(() => {});
      };
      document.addEventListener('visibilitychange', check);
      window.addEventListener('online', check);
      return navigator.serviceWorker.ready;
    })
    .then(() => { $('cache-state').textContent = 'Recursos guardados. Puedes abrir esta versión sin red en este mismo navegador.'; })
    .catch(() => { $('cache-state').textContent = 'No se pudo preparar el acceso sin red en este navegador.'; });
}
// @linked docs/specs/2026-12-05-weight-and-music-design.md
const appUrl = 'https://sergiosn.github.io/entrena-en-casa/';
let sharing = false;
$('share-app').addEventListener('click', async () => {
  if (sharing) return;
  sharing = true;
  const status = $('share-status'), fallback = $('share-fallback');
  status.textContent = '';
  fallback.hidden = true;
  try {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({title:'Entrena en casa', url:appUrl});
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(appUrl);
      status.textContent = 'Enlace copiado.';
    } catch {
      const link = $('share-url');
      link.value = appUrl;
      fallback.hidden = false;
      link.focus();
      link.select();
      status.textContent = 'Mantén pulsado el enlace o usa el teclado para copiarlo.';
    }
  } finally {
    sharing = false;
  }
});
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstall = event;
  $('install').hidden = false;
});
$('install').addEventListener('click', async () => {
  if (!deferredInstall) return;
  const prompt = deferredInstall;
  deferredInstall = undefined;
  $('install').hidden = true;
  try { await prompt.prompt(); } catch { /* The browser decides availability. */ }
});
window.addEventListener('appinstalled', () => {
  deferredInstall = undefined;
  $('install').hidden = true;
});
