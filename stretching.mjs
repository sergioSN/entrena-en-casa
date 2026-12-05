// @linked docs/specs/2026-12-05-warmup-stretching-design.md
const calves = ['Pantorrilla', 'Apoya las manos en la pared y da un paso corto atrás. Dobla la rodilla delantera y deja el talón de atrás en el suelo.'];
const thighs = ['Parte posterior del muslo', 'Apoya una mano en la pared. Adelanta un talón, dobla un poco la otra rodilla e inclínate ligeramente desde la cadera.'];
const shoulders = ['Hombro', 'Cruza un brazo a la altura del pecho. Sujétalo suavemente con el otro antebrazo y relaja el hombro.'];
const chest = ['Pecho', 'Apoya un antebrazo en la pared con el codo por debajo del hombro. Gira el pecho apenas hacia el lado contrario.'];

export const stretchGuides = {
  full: {label:'Cuerpo completo', moves:[calves, shoulders]},
  legs: {label:'Piernas y glúteos', moves:[calves, thighs]},
  upper: {label:'Brazos y pecho', moves:[shoulders, chest]},
  treadmill: {label:'Después de la cinta', moves:[calves, thighs]},
};
