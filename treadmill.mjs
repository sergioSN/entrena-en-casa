// @linked docs/specs/2026-12-05-treadmill-design.md
const sequences = {
  5: {ramp:120, rounds:1, work:20, recovery:40},
  15: {ramp:300, rounds:3, work:30, recovery:70},
  30: {ramp:300, rounds:8, work:45, recovery:105},
};

const warm = {
  kind:'warm', key:'cinta-warm', title:'Camina suave',
  instructions:'Empieza a paso suave. Aumenta el ritmo poco a poco, mientras puedas hablar con comodidad.',
  spoken:'Calentamiento. Camina suave y sube el ritmo poco a poco.',
};
const brisk = {
  kind:'work', key:'cinta-walk', title:'Camina algo más vivo',
  instructions:'Da un paso algo más vivo si te resulta cómodo. Mantén un ritmo al que puedas hablar.',
  spoken:'Camina algo más vivo, siempre que puedas hablar con comodidad.',
};
const jog = {
  kind:'work', key:'cinta-trot', title:'Trote suave opcional',
  instructions:'Trota solo si tu cinta permite correr y te resulta cómodo. Si te cuesta hablar, sigue caminando.',
  spoken:'Trote suave, solo si tu cinta lo permite. Si te cuesta hablar, sigue caminando.',
};
const rest = {
  kind:'rest', key:'cinta-rest', title:'Recupera caminando',
  instructions:'Baja el paso poco a poco y sigue caminando suavemente.',
  spoken:'Recupera caminando. Baja el paso poco a poco y sigue en movimiento.',
};
const cool = {
  kind:'cool', key:'cinta-cool', title:'Vuelve a caminar suave',
  instructions:'Reduce el paso de forma gradual antes de detener la máquina con sus controles.',
  spoken:'Vuelta a la calma. Reduce el paso poco a poco y sigue caminando.',
};

export function buildTreadmill(minutes, mode = 'walk') {
  if (!Object.hasOwn(sequences,minutes) || !['walk','intervals'].includes(mode)) {
    throw new RangeError('Rutina de cinta no disponible');
  }
  const {ramp, rounds, work, recovery} = sequences[minutes];
  const effort = mode === 'walk' ? brisk : jog;
  const steps = [{...warm, seconds:ramp}];
  for (let i = 0; i < rounds; i++) {
    steps.push({...effort, seconds:work}, {...rest, seconds:recovery});
  }
  steps.push({...cool, seconds:ramp});
  return steps;
}
