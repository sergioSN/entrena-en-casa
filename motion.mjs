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
  chair: demo(3700, 'M73 105V148M73 120H113V148', seated, standing),
  wall: demo(3300, 'M183 29V150',
    '157 42 150 61 130 100 165 65 181 69 163 66 181 76 117 124 102 148 110 124 95 148',
    '171 45 164 65 140 105 165 89 181 69 162 95 181 76 122 129 102 148 115 128 95 148'),
  incline: demo(3300, 'M150 91H210M164 91V148M203 91V148',
    '154 55 144 71 106 100 154 80 165 90 150 81 156 90 78 122 52 148 72 123 44 148',
    '164 61 149 81 110 112 150 103 165 90 143 107 156 90 79 131 52 148 72 132 44 148'),
  board: demo(3400, 'M143 147H203V151H143ZM159 147V138H171V147M178 147V138H190V147',
    '177 90 161 103 111 115 165 119 166 137 174 119 184 137 78 129 47 148 71 130 40 148',
    '187 107 170 119 114 128 155 140 166 137 171 144 184 137 79 136 47 148 72 137 40 148'),
  side: demo(3200, '',
    '103 37 103 57 103 105 88 77 77 95 120 79 127 96 80 125 71 148 120 125 128 148',
    '124 33 124 53 124 101 108 77 105 95 140 77 143 95 115 125 113 148 133 125 135 148',
    '146 37 146 57 146 105 129 79 122 96 161 77 172 95 129 125 121 148 169 125 178 148',
    '124 33 124 53 124 101 108 77 105 95 140 77 143 95 115 125 113 148 133 125 135 148'),
  heel: demo(3000, 'M168 45V150',
    '126 34 126 55 124 100 147 69 168 65 114 75 114 97 125 125 126 144 116 125 115 145',
    '126 26 126 47 124 92 146 65 168 65 114 70 114 91 125 117 130 137 116 118 119 137'),
  bridge: demo(3500, '',
    '59 132 76 142 122 141 92 148 112 148 91 143 108 144 146 112 165 148 139 115 157 148',
    '59 132 76 140 117 116 91 147 112 148 89 141 108 144 148 101 165 148 142 105 157 148'),
  hip: demo(4200, 'M178 33V150',
    '147 34 144 55 133 101 158 72 178 66 152 78 178 76 138 125 141 149 125 125 111 148',
    '147 34 144 55 133 101 158 72 178 66 152 78 178 76 138 125 141 149 108 117 86 130',
    '147 34 144 55 133 101 158 72 178 66 152 78 178 76 138 125 141 149 125 125 111 148',
    '147 34 144 55 133 101 158 72 178 66 152 78 178 76 111 118 93 133 128 126 122 149'),
  bird: demo(4800, '',
    '168 83 152 96 101 101 151 121 149 149 159 120 162 149 93 144 76 148 104 141 86 144',
    '171 82 153 94 100 99 150 121 149 149 179 91 202 90 78 103 52 107 105 142 86 144',
    '168 83 152 96 101 101 151 121 149 149 159 120 162 149 93 144 76 148 104 141 86 144',
    '171 82 153 94 100 99 178 96 202 95 159 120 162 149 94 144 76 148 78 98 52 102'),
};

export function getDemo(key) { return Object.hasOwn(DEMOS, key) ? DEMOS[key] : undefined; }

export function samplePose({duration, frames}, elapsed) {
  const phase = ((elapsed % duration) / duration) * frames.length;
  const index = Math.floor(phase);
  const fraction = phase - index;
  const ease = (1 - Math.cos(fraction * Math.PI)) / 2;
  const next = frames[(index + 1) % frames.length];
  return frames[index].map((point, i) => point + (next[i] - point) * ease);
}

const limbOrder = [[1,5,6], [2,9,10], [0,1,2], [2,7,8], [1,3,4]];
export function createDemo(svg) {
  const limbs = [...svg.querySelectorAll('polyline')];
  const head = svg.querySelector('circle');
  const equipment = svg.querySelector('.demo-equipment');
  let frame, last, elapsed = 0, current;

  function draw() {
    const pose = samplePose(current, elapsed);
    const point = i => [pose[i * 2], pose[i * 2 + 1]];
    limbOrder.forEach((limb, i) => limbs[i].setAttribute('points', limb.map(index => point(index).join(',')).join(' ')));
    head.setAttribute('cx', pose[0]);
    head.setAttribute('cy', pose[1]);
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
    select(key) {
      pause();
      current = getDemo(key);
      elapsed = 0;
      if (current) {
        equipment.setAttribute('d', current.equipment);
        draw();
      }
      return Boolean(current);
    },
    setPlaying(playing) {
      if (!playing) pause();
      else if (current && frame === undefined) frame = requestAnimationFrame(tick);
    },
  };
}
