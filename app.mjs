// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
import { asClock, buildRoutine } from './routines.mjs';
import { SessionClock } from './timer.mjs';

const $ = id => document.getElementById(id);
const setup = $('setup'), session = $('session'), finished = $('finished');
const board = $('board'), dialog = $('exit-dialog');
const phaseNames = {warm: 'Calentamiento', work: 'Ejercicio', rest: 'Descanso', cool: 'Vuelta a la calma'};
let steps = [], minutes = 5, clock, interval, lastIndex = -1;
let interrupted = false, resumeAfterDialog = false, deferredInstall;

function updateSelection() {
  minutes = Number(document.querySelector('input[name=minutes]:checked').value);
  const level = document.querySelector('input[name=level]:checked').value;
  board.disabled = level === 'gentle';
  if (board.disabled) board.checked = false;
  $('board-help').textContent = board.disabled
    ? 'Opcional · elige Estándar para usarla'
    : 'Úsala solo si tienes una tabla estable y sus agarres';
  steps = buildRoutine(minutes, {level, board: board.checked});
  const names = [...new Set(steps.filter(s => s.kind === 'work').map(s => s.title))];
  $('preview').replaceChildren(...names.map(name => {
    const item = document.createElement('li');
    item.textContent = name;
    return item;
  }));
  $('start').firstChild.nodeValue = `Empezar ${minutes} min `;
}

function show(view, heading) {
  for (const pane of [setup, session, finished]) pane.hidden = pane !== view;
  heading.focus();
  scrollTo({top: 0, behavior: 'instant'});
}

function render(value) {
  if (value.status === 'finished') {
    stopTicker();
    show(finished, $('finished-title'));
    return;
  }
  const {step, index} = value;
  const seconds = asClock(value.seconds);
  if ($('timer').textContent !== seconds) $('timer').textContent = seconds;
  $('progress').value = minutes * 60 - value.totalSeconds;
  $('pause').textContent = value.status === 'running' ? 'Pausar' : 'Continuar';
  $('time-caption').textContent = value.status === 'paused'
    ? interrupted ? 'En pausa al salir de la pantalla' : 'En pausa'
    : 'Tiempo de este paso';
  if (index !== lastIndex) {
    lastIndex = index;
    $('session-label').textContent = `${minutes} MIN · PASO ${index + 1} DE ${steps.length}`;
    $('phase').textContent = phaseNames[step.kind];
    $('exercise').textContent = step.title;
    $('instruction').textContent = step.instructions;
    $('caution').textContent = step.caution;
    $('next').textContent = steps[index + 1] ? `Después: ${steps[index + 1].title}` : 'Último paso de la sesión';
    $('announcement').textContent = `${phaseNames[step.kind]}: ${step.title}`;
  }
}

function stopTicker() {
  if (interval != null) clearInterval(interval);
  interval = undefined;
}
function startTicker() {
  stopTicker();
  interval = setInterval(() => render(clock.tick()), 150);
}
function pauseClock(fromHidden = false) {
  interrupted = fromHidden;
  render(clock.pause());
  stopTicker();
}

document.querySelectorAll('input[name=minutes], input[name=level], #board').forEach(el => el.addEventListener('change', updateSelection));
$('start').addEventListener('click', () => {
  clock = new SessionClock(steps);
  lastIndex = -1;
  interrupted = false;
  $('progress').max = minutes * 60;
  render(clock.start());
  show(session, $('exercise'));
  startTicker();
});
$('pause').addEventListener('click', () => {
  if (clock.status === 'running') pauseClock();
  else {
    interrupted = false;
    render(clock.start());
    startTicker();
  }
});
$('skip').addEventListener('click', () => render(clock.skip()));
$('exit').addEventListener('click', () => {
  resumeAfterDialog = clock.status === 'running';
  if (resumeAfterDialog) pauseClock();
  if (clock.status === 'finished') return;
  dialog.returnValue = 'continue';
  dialog.showModal();
});
dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'exit') {
    stopTicker();
    show(setup, $('headline'));
  } else if (resumeAfterDialog) {
    render(clock.start());
    startTicker();
  }
});
$('restart').addEventListener('click', () => show(setup, $('headline')));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !session.hidden && clock?.status === 'running') pauseClock(true);
});

function setNetworkState() { $('offline-state').hidden = navigator.onLine; }
window.addEventListener('online', setNetworkState);
window.addEventListener('offline', setNetworkState);
setNetworkState();
updateSelection();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => { $('cache-state').textContent = 'Recursos guardados. Puedes abrir esta versión sin red en este mismo navegador.'; })
    .catch(() => { $('cache-state').textContent = 'No se pudo preparar el acceso sin red en este navegador.'; });
}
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
