// @linked docs/specs/2026-12-05-technique-demos-design.md
// @linked docs/specs/2026-12-05-workout-media-design.md
// Joint order: head, neck, hip, near elbow/hand, far elbow/hand, near knee/foot, far knee/foot.
const joints = value => value.trim().split(/\s+/).map(Number);
const demo = (duration, equipment, ...poses) => ({duration, equipment, frames: poses.map(joints)});
const march = demo(2200, '',
  '124 35 124 55 124 100 111 75 119 92 137 74 152 81 110 121 124 131 137 124 138 149',
  '124 37 124 57 124 101 114 77 115 96 136 77 136 96 116 125 116 149 134 125 134 149',
  '124 35 124 55 124 100 112 74 97 81 137 75 129 92 111 124 110 149 138 121 124 131',
  '124 37 124 57 124 101 114 77 115 96 136 77 136 96 116 125 116 149 134 125 134 149');
const standing = '132 33 130 54 124 99 138 74 150 86 119 72 133 85 120 125 126 148 111 125 116 148';
const seated = '125 58 121 77 106 120 139 87 160 91 132 89 152 100 140 120 129 148 131 120 119 148';
// @linked docs/specs/2026-12-05-training-plan-design.md
const DEMOS = {
  hinge: demo(3400, '', standing,
    '156 58 141 69 102 101 145 79 151 94 134 81 140 94 115 126 126 148 105 127 114 148'),
  reach: demo(3300, '',
    '122 34 122 54 122 101 131 75 131 97 111 75 113 97 113 126 112 149 130 127 133 149',
    '122 34 122 54 122 101 141 57 164 57 145 66 164 66 113 126 112 149 130 127 133 149'),
  brace: demo(4200, '',
    '124 35 124 55 124 100 109 76 108 95 138 76 139 95 112 125 112 149 136 125 136 149',
    '125 35 125 55 124 100 110 75 136 91 143 77 147 91 112 124 111 149 136 96 138 126',
    '124 35 124 55 124 100 109 76 108 95 138 76 139 95 112 125 112 149 136 125 136 149',
    '123 35 123 55 124 100 105 77 101 91 138 75 112 91 112 96 110 126 136 124 137 149'),
  clasp: demo(3100, '',
    '124 36 124 56 124 100 111 82 120 83 137 82 128 83 113 125 112 149 135 125 136 149',
    '124 36 124 56 124 100 111 82 94 78 137 82 154 78 113 125 112 149 135 125 136 149'),

  march,
  warm: {...march, duration: 3000},
  cool: {...march, duration: 4200},
  squat: demo(3300, '', standing,
    '130 48 123 67 104 112 145 77 168 78 139 82 158 85 138 120 126 148 129 121 116 148'),
  chair: demo(3700, 'chair', seated, standing),
  wall: demo(3300, 'wall',
    '157 42 150 61 130 100 165 65 181 69 165 69 181 76 117 124 102 148 110 124 95 148',
    '171 45 164 65 140 105 165 89 181 69 162 95 181 76 122 129 102 148 115 128 95 148'),
  incline: demo(3300, 'counter',
    '154 55 144 71 106 100 154 80 165 90 150 81 156 90 78 122 52 148 72 123 44 148',
    '164 61 149 81 110 112 150 103 165 90 143 107 156 90 79 131 52 148 72 132 44 148'),
  board: demo(3400, 'board',
    '185 86 166 100 111 119 166 119 166 137 175 114 184 132 79 131 49 144 72 130 42 144',
    '195 107 174 117 113 130 151 134 166 137 165 132 184 132 80 137 49 144 73 136 42 144'),
  side: demo(3200, '',
    '103 37 103 57 103 105 88 77 77 95 120 79 127 96 80 125 71 148 120 125 128 148',
    '124 33 124 53 124 101 108 77 105 95 140 77 143 95 115 125 113 148 133 125 135 148',
    '146 37 146 57 146 105 129 79 122 96 161 77 172 95 129 125 121 148 169 125 178 148',
    '124 33 124 53 124 101 108 77 105 95 140 77 143 95 115 125 113 148 133 125 135 148'),
  heel: demo(3000, 'heelWall',
    '126 34 126 55 124 100 147 69 167 65 114 75 114 97 125 125 126 148 116 125 115 148',
    '126 28 126 49 124 94 146 65 167 65 114 70 114 91 125 118 130 141 116 119 119 141'),
  bridge: demo(3500, '',
    '59 132 76 142 122 141 92 148 112 148 91 143 108 144 146 112 165 148 139 115 157 148',
    '59 132 76 140 117 116 91 147 112 148 89 141 108 144 148 101 165 148 142 105 157 148'),
  hip: demo(4200, 'hipWall',
    '147 34 144 55 133 101 158 72 177 66 152 78 177 76 138 125 141 149 125 125 111 148',
    '147 34 144 55 133 101 158 72 177 66 152 78 177 76 138 125 141 149 108 117 86 130',
    '147 34 144 55 133 101 158 72 177 66 152 78 177 76 138 125 141 149 125 125 111 148',
    '147 34 144 55 133 101 158 72 177 66 152 78 177 76 111 118 93 133 128 126 122 149'),
  bird: demo(4800, '',
    '168 83 152 96 101 101 151 121 149 149 159 120 162 149 93 144 76 148 104 141 86 144',
    '171 82 153 94 100 99 150 121 149 149 179 91 202 90 78 103 52 107 105 142 86 144',
    '168 83 152 96 101 101 151 121 149 149 159 120 162 149 93 144 76 148 104 141 86 144',
    '171 82 153 94 100 99 178 96 202 95 159 120 162 149 94 144 76 148 78 98 52 102'),
  plank: demo(1, '',
    '181 101 164 114 112 126 163 147 191 148 174 143 200 144 80 135 50 144 73 134 43 144'),

};

export function getDemo(key) { return Object.hasOwn(DEMOS, key) ? DEMOS[key] : undefined; }

export function samplePose({duration, frames}, elapsed) {
  if (frames.length === 1) return frames[0].slice();
  const phase = ((elapsed % duration) / duration) * frames.length;
  const index = Math.floor(phase);
  const fraction = phase - index;
  const ease = (1 - Math.cos(fraction * Math.PI)) / 2;
  const next = frames[(index + 1) % frames.length];
  return frames[index].map((point, i) => point + (next[i] - point) * ease);
}

const cues = {
  warm:'Marcha suave, sin saltar',
  cool:'Afloja los hombros y baja el ritmo',
  march:'Alterna los apoyos sin saltar',
  chair:'Plantas apoyadas al levantarte',
  squat:'Cadera atrás, plantas apoyadas',
  hinge:'Inclina el tronco desde la cadera',
  wall:'Acerca el cuerpo en bloque',
  incline:'Alinea hombros, cadera y tobillos',
  board:'Agarres fijos, cuerpo alineado',
  side:'Junta los pies sin cruzarlos',
  heel:'Sube sobre las puntas con control',
  bridge:'Pies firmes, sube la cadera',
  hip:'Tronco quieto, pierna atrás',
  reach:'Sube los brazos hacia delante',
  brace:'Acerca la mano a la rodilla contraria',
  clasp:'Gira con los codos cerca del cuerpo',
  bird:'Estira el brazo y la pierna contraria',
  plank:'Mantén la posición',
};

const supports = {
  chair: ['M71 92H79V117H113V124H108V153H103V124H79V153H73Z', 'M69 92V153'],
  wall: ['M183 29H221V153H183Z', 'M183 29V153'],
  counter: ['M151 91H222V99H151ZM166 99H217V153H166Z', 'M166 99V153M217 99V153'],
  board: ['M143 148L157 141H209L200 153H143Z', 'M159 149V140Q159 137 162 137H169Q173 137 173 141V147M177 141V135Q177 132 181 132H188Q191 132 191 136V143'],
  heelWall: ['M169 45H209V153H169Z', 'M169 45V153'],
  hipWall: ['M179 33H219V153H179Z', 'M179 33V153'],
};

const frontal = new Set(['march','warm','cool','side','brace','clasp']);
const headAngles = {wall:8,incline:16,board:37,plank:35,bridge:-82,bird:28,hinge:14};
const alignment = new Set(['wall','incline','board','plank']);
const lowPoses = new Set(['board','plank','bridge','bird']);
const between = ([x,y], [u,v], ratio) => [x + (u - x) * ratio, y + (v - y) * ratio];
const pair = point => point.map(value => Math.round(value * 10) / 10).join(',');
const line = (...points) => 'M' + points.map(pair).join('L');

export function createDemo(svg) {
  const artwork = document.getElementById('demo-artwork').content.firstElementChild.cloneNode(true);
  svg.append(...artwork.childNodes);
  const find = selector => svg.querySelector(selector);
  const head = find('.demo-head'), face = find('.demo-face'), neckLine = find('.demo-neck');
  const shirt = find('.demo-shirt'), equipment = find('.demo-equipment'), rails = find('.demo-rails');
  const guide = find('.demo-guide');
  const caption = svg.parentElement.querySelector('figcaption');
  const arms = [...svg.querySelectorAll('.demo-arm')].map(arm => [...arm.children]);
  const legs = [...svg.querySelectorAll('.demo-leg')].map(leg => [...leg.children]);
  let frame, last, elapsed = 0, current, key;

  function draw() {
    const pose = samplePose(current, elapsed);
    const point = i => pose.slice(i * 2, i * 2 + 2);
    const center = point(0), neck = point(1), hip = point(2);
    const front = frontal.has(key);
    const horizontal = hip[0] - neck[0], vertical = hip[1] - neck[1];
    const length = Math.hypot(horizontal, vertical);
    const across = (origin, width) => [origin[0] + width * vertical / length, origin[1] - width * horizontal / length];
    const chest = between(neck, hip, .17);
    const collar = between(neck, hip, .03);
    const shoulderWidth = front ? 14 : 10;
    shirt.setAttribute('points', [
      across(collar, -6), across(chest, -shoulderWidth), across(hip, -10),
      across(hip, 10), across(chest, shoulderWidth), across(collar, 6),
    ].map(pair).join(' '));
    neckLine.setAttribute('d', line(center, chest));
    head.setAttribute('cx', center[0]);
    head.setAttribute('cy', center[1]);
    face.setAttribute('transform', `translate(${pair(center)}) rotate(${headAngles[key] ?? 0})`);
    const toes = key === 'board' || key === 'plank';
    for (const [index, far] of [true,false].entries()) {
      // Frontal keyframes list the viewer's left side first.
      const side = far === front ? 1 : -1;
      const elbow = point(far ? 5 : 3), hand = point(far ? 6 : 4);
      const knee = point(far ? 9 : 7), foot = point(far ? 10 : 8);
      const shoulder = across(chest, side * (front ? 12 : 5));
      const pelvis = across(hip, side * (front ? 6 : 3));
      const [arm, sleeve, palm] = arms[index];
      const [leg, shoe] = legs[index];
      arm.setAttribute('d', line(shoulder, elbow, hand));
      sleeve.setAttribute('d', line(shoulder, between(shoulder, elbow, .42)));
      palm.setAttribute('transform', `translate(${pair(hand)}) rotate(${key === 'board' ? -18 : 0})`);
      leg.setAttribute('d', line(pelvis, knee, foot));
      const direction = front ? side : 1;
      const toe = key === 'heel'
        ? [far ? 122 : 133, 151]
        : [foot[0] + direction * 7, foot[1] + (toes ? 7 : 2)];
      const heel = [foot[0] - direction * 4, foot[1] + (toes ? -3 : 2)];
      shoe.setAttribute('d', line(heel, foot, toe));
    }
    if (alignment.has(key)) {
      const ankle = point(8);
      guide.setAttribute('d', line([ankle[0],ankle[1] - 12], [chest[0],chest[1] - 16]));
    }
  }

  function tick(time) {
    if (last !== undefined) elapsed += Math.min(64, time - last);
    last = time;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = last = undefined;
  }

  return {
    select(nextKey) {
      pause();
      key = nextKey;
      current = getDemo(key);
      elapsed = 0;
      if (current) {
        const [surface = '', edge = ''] = supports[current.equipment] ?? [];
        equipment.setAttribute('d', surface);
        rails.setAttribute('d', edge);
        svg.classList.toggle('demo-frontal', frontal.has(key));
        svg.setAttribute('viewBox', lowPoses.has(key) ? '25 56 198 106' : '0 0 248 166');
        svg.dataset.exercise = key;
        if (!alignment.has(key)) guide.removeAttribute('d');
        caption.textContent = cues[key];
        draw();
      }
      return Boolean(current);
    },
    get animated() { return (current?.frames.length ?? 0) > 1; },
    setPlaying(playing) {
      if (!playing) pause();
      else if (current?.frames.length > 1 && frame === undefined) frame = requestAnimationFrame(tick);
    },
  };
}
