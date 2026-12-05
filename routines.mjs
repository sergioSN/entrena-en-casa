// @linked docs/specs/2026-12-05-technique-demos-design.md
// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
// @linked docs/specs/2026-12-05-training-plan-design.md
export const FOCUSES = Object.freeze({full:'Cuerpo completo',legs:'Piernas y glúteos',upper:'Brazos, pecho y abdomen'});
export const DURATIONS = Object.freeze([5, 15, 30]);

const entry = (title, area, instructions, caution) => ({title, area, instructions, caution});
const moves = {
  warm: entry('Calienta poco a poco', 'Preparación', 'Marcha suave en el sitio. Añade movimientos cómodos de hombros y brazos.', 'Empieza despacio y sube el ritmo solo si te encuentras bien.'),
  rest: entry('Descansa', 'Pausa', 'Camina despacio, suelta los hombros y recupera la respiración.', 'Puedes pausar el reloj si necesitas más tiempo.'),
  cool: entry('Baja el ritmo', 'Vuelta a la calma', 'Camina más despacio y respira con calma. Mueve los hombros suavemente.', 'No fuerces estiramientos ni busques llegar al límite.'),
  march: entry('Marcha en el sitio', 'Movimiento', 'Alterna los pies sin saltar. Mueve los brazos con naturalidad y mantén la mirada al frente.', 'Levanta menos las rodillas si quieres reducir el esfuerzo.'),
  squat: entry('Sentadilla cómoda', 'Piernas', 'Lleva la cadera hacia atrás como al sentarte. Baja solo hasta donde controles y vuelve a subir.', 'Apoya ambas plantas. Puedes usar una silla firme como referencia.'),
  chair: entry('Sentarse y levantarse', 'Piernas', 'Usa una silla firme, sin ruedas y apoyada contra la pared. Levántate despacio y vuelve a sentarte con control.', 'Ayúdate con las manos si lo necesitas.'),
  wall: entry('Flexiones en pared', 'Empuje', 'Apoya las manos a la altura de los hombros. Dobla los codos y acércate a la pared sin hundir la cadera, luego empuja.', 'Acerca los pies a la pared para que sea más fácil.'),
  incline: entry('Flexiones inclinadas', 'Empuje', 'Apoya las manos en una encimera fija o en una pared. Mantén el cuerpo alineado y flexiona los codos con control.', 'Cuanto más alto el apoyo, más fácil. No uses muebles que se muevan.'),
  board: entry('Flexiones con tabla', 'Empuje · tabla opcional', 'Coloca la tabla en suelo firme, plano y seco. Comprueba que no se mueva y encaja los agarres en posiciones simétricas admitidas por el manual. Baja con control.', 'Puedes apoyar las rodillas para reducir el esfuerzo. Alternativa: flexiones en pared. No eleves la tabla ni improvises el significado de los colores.'),
  side: entry('Pasos laterales', 'Movimiento', 'Da un paso corto a un lado, junta los pies y vuelve hacia el otro lado. Mantén un ritmo cómodo.', 'No cruces los pies y deja espacio a ambos lados.'),
  heel: entry('Elevación de talones', 'Piernas', 'De pie, sube sobre las puntas de los pies y baja despacio. Puedes tocar una pared para equilibrarte.', 'Eleva solo lo que puedas controlar sin balancearte.'),
  bridge: entry('Puente de glúteos', 'Cadera', 'Túmbate boca arriba con rodillas dobladas y pies apoyados. Eleva la cadera con suavidad y vuelve a bajar.', 'No arquees la espalda. Alternativa de pie: lleva la pierna unos centímetros hacia atrás.'),
  hip: entry('Extensión de cadera de pie', 'Cadera', 'Apoya las manos en la pared. Lleva un pie un poco hacia atrás sin inclinarte; alterna las piernas.', 'Acorta el recorrido para mantener el equilibrio.'),
  hinge: entry('Bisagra de cadera', 'Piernas y cadera', 'De pie, flexiona un poco las rodillas. Lleva la cadera hacia atrás e inclina el tronco ligeramente. Vuelve a ponerte de pie sin impulso.', 'Mantén la espalda neutra y limita la inclinación a un recorrido cómodo. Puedes cambiarlo por sentarte y levantarte.'),
  reach: entry('Elevar y bajar los brazos', 'Hombros', 'De pie, sube los brazos hacia delante hasta una altura cómoda y bájalos despacio. Mantén los hombros relajados.', 'No necesitas llegar por encima de los hombros. Hazlo sentado si lo prefieres.'),
  brace: entry('Rodilla y mano contrarias', 'Abdomen y equilibrio', 'Lleva una rodilla un poco hacia arriba y acerca la mano contraria sin encorvarte. Baja el pie y repite al otro lado.', 'Si pierdes el equilibrio, usa el otro brazo como apoyo en una pared o cambia a marcha suave.'),
  clasp: entry('Abrir los brazos', 'Hombros y parte alta de la espalda', 'Con los codos doblados a los lados, gira los antebrazos hacia fuera. Regresa despacio manteniendo los codos cerca del cuerpo.', 'Relaja el cuello y abre solo hasta donde controles. Puedes hacerlo sentado.'),
  plank: entry('Plancha de antebrazos', 'Abdomen', 'Apoya los antebrazos en el suelo, con los codos debajo de los hombros. Alinea el tronco y la cadera. Respira con normalidad.', 'Para hacerlo más fácil, apoya las rodillas y mantén el tronco alineado. Descansa cuando lo necesites. Hazla sin tabla.'),
  bird: entry('Brazo y pierna alternos', 'Equilibrio', 'A cuatro apoyos, estira suavemente un brazo y la pierna contraria. Vuelve al centro y cambia de lado.', 'Haz primero solo el brazo o la pierna. Puedes sustituirlo por marcha en el sitio.'),
};

const settings = {
  5:  {warm: 45, cool: 75, work: 30, rest: 15, rounds: 1, count: 4},
  15: {warm: 120, cool: 180, work: 40, rest: 20, rounds: 2, count: 5},
  30: {warm: 180, cool: 180, work: 40, rest: 20, rounds: 4, count: 6},
};

export function buildRoutine(minutes, {level = 'gentle', board = false, focus = 'full'} = {}) {
  const format = settings[minutes];
  if (!DURATIONS.includes(minutes) || !format) throw new RangeError('Duración no disponible');
  if (level !== 'gentle' && level !== 'standard') throw new RangeError('Nivel no disponible');
  if (!Object.hasOwn(FOCUSES, focus)) throw new RangeError('Zona no disponible');
  const gentle = level === 'gentle';
  const push = board && !gentle ? 'board' : gentle ? 'wall' : 'incline';
  const selection = {
    full: [gentle ? 'chair' : 'squat', push, 'march', gentle ? 'side' : 'bridge', gentle ? 'hip' : 'bird', 'heel'],
    legs: gentle ? ['chair','hip','heel','side','hinge','march'] : ['squat','bridge','heel','side','hinge','hip'],
    upper: [push, gentle ? 'reach' : 'bird', gentle ? 'brace' : 'plank', 'clasp', gentle ? 'march' : 'reach', gentle ? 'side' : 'march'],
  };
  const exercises = selection[focus].slice(0, format.count);
  const step = (key, kind, seconds, round = 0) => ({...moves[key], key, kind, seconds, round});
  const result = [step('warm', 'warm', format.warm)];
  for (let round = 1; round <= format.rounds; round += 1) {
    for (const key of exercises) {
      result.push(step(key, 'work', format.work, round), step('rest', 'rest', format.rest, round));
    }
  }
  result.push(step('cool', 'cool', format.cool));
  return result;
}

export function asClock(seconds) {
  const value = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}
