// @linked docs/specs/2026-12-05-rigged-demos-design.md
// @linked docs/specs/2026-12-05-technique-demos-design.md
// @linked docs/specs/2026-12-05-treadmill-silhouette-design.md
// @linked docs/specs/2026-12-05-calisthenics-design.md
// Foot targets are ankles. Y=146 plants the shoe sole on the floor at Y=153.
const frame = (hip, lean, feet, hands, head = lean) =>
  [...hip, lean, ...feet.flat(), ...hands.flat(), head];
const demo = (duration, equipment, ...frames) => ({duration, equipment, frames});
const stance = [[124,146], [115,146]];
const relaxed = [[136,94], [109,93]];
const standing = frame([119,88], 4, stance, relaxed);
const march = demo(2200, '',
  standing,
  frame([119,89], 5, [[136,126], stance[1]], [[113,92],[138,75]]),
  standing,
  frame([119,89], 5, [stance[0],[128,125]], [[146,77],[106,91]]));
const seated = frame([101,114], 24, stance, [[152,89],[143,86]], 8);
const kneelingFeet = [[82,147],[74,147]];
const birdHands = [[146,149],[138,149]];
const birdBase = frame([107,117], 68, kneelingFeet, birdHands, 36);

const sideSteps = [
  [116,146,132,146], [107,138,132,146], [98,146,132,146],
  [98,146,124,138], [98,146,115,146], [98,146,124,138],
  [98,146,132,146], [107,138,132,146],
].map(([lx,ly,rx,ry]) => {
  const x = (lx + rx) / 2;
  return frame([x,88],0,[[lx,ly],[rx,ry]],[[x-21,91],[x+21,91]],0);
});

// The same pelvis and limb renderer draws original contact targets for each
// move. The frontal angels keep distinct left/right sockets during openings.
const angelClosed = frame([124,88],0,[[118,146],[130,146]],[[106,86],[142,86]]);
const angelWide = frame([124,94],0,[[96,146],[152,146]],[[81,29],[167,29]]);
const stepAngelLeft = frame([119,91],0,[[96,146],[130,146]],[[80,39],[160,39]]);
const stepAngelRight = frame([129,91],0,[[118,146],[152,146]],[[88,39],[168,39]]);
const jackAir = frame([124,84],0,[[106,133],[142,133]],[[84,47],[164,47]]);
const lungeBase = frame([123,92],7,[[129,146],[117,146]],[[140,90],[105,91]]);
const burpeeCrouch = frame([117,116],77,[[121,146],[130,146]],[[154,148],[160,148]],35);
const burpeeReach = frame([111,117],74,[[66,146],[126,146]],[[154,148],[160,148]],49);
const burpeePlank = frame([111,121],74,[[62,146],[56,146]],[[154,148],[160,148]],49);
const deadBase = frame([110,141],-90,[[140,108],[133,105]],[[79,101],[69,103]],-80);

const DEMOS = {
  march,
  warm: {...march, duration:3000},
  cool: {...march, duration:4200},
  chair: demo(3700, 'chair', seated,
    frame([110,103], 29, stance, [[153,83],[145,83]], 12),
    standing,
    frame([110,103], 29, stance, [[153,83],[145,83]], 12)),
  squat: demo(3300, '', standing, frame([102,111], 27, stance, [[155,82],[149,78]], 13)),
  hinge: demo(3400, '', standing, frame([102,92], 49, stance, [[151,97],[144,95]], 25)),
  reach: demo(3300, '', standing, frame([119,88], 4, stance, [[169,54],[161,51]], 0)),
  brace: demo(4200, '', standing,
    frame([119,89], 5, [[142,120],stance[1]], [[130,83],[137,89]], 5),
    standing,
    frame([119,89], 5, [stance[0],[128,120]], [[141,94],[111,82]], 5)),
  clasp: demo(3100, '',
    frame([124,88], 0, [[111,146],[137,146]], [[119,80],[129,80]], 0),
    frame([124,88], 0, [[111,146],[137,146]], [[93,80],[155,80]], 0)),
  side: demo(4400, '', ...sideSteps),
  wall: demo(3300, 'wall',
    frame([122,95], 32, [[97,146],[89,146]], [[181,67],[181,74]], 10),
    frame([128,101], 43, [[97,146],[89,146]], [[181,67],[181,74]], 23)),
  incline: demo(3300, 'counter',
    frame([105,112], 44, [[64,145],[56,145]], [[164,88],[154,88]], 27),
    frame([113,122], 56, [[64,145],[56,145]], [[164,88],[154,88]], 34)),
  board: demo(3400, 'board',
    frame([107,121], 65, [[60,144],[52,144]], [[166,135],[172,131]], 30),
    frame([112,129], 76, [[60,144],[52,144]], [[166,135],[172,131]], 48)),
  heel: demo(3000, 'heelWall',
    frame([126,88], 2, [[126,146],[116,146]], [[167,65],[121,93]], 0),
    frame([129,81], 2, [[130,139],[120,139]], [[167,65],[124,87]], 0)),
  bridge: demo(3500, '',
    frame([112,140], -88, [[163,146],[156,146]], [[106,148],[98,146]], -90),
    frame([116,117], -123, [[163,146],[156,146]], [[106,148],[98,146]], -90)),
  hip: demo(4200, 'hipWall',
    frame([132,88], 14, [[132,146],[123,146]], [[177,65],[172,73]], 5),
    frame([130,88], 14, [[105,139],[123,146]], [[177,65],[172,73]], 5),
    frame([132,88], 14, [[132,146],[123,146]], [[177,65],[172,73]], 5),
    frame([131,88], 14, [[132,146],[99,139]], [[177,65],[172,73]], 5)),
  bird: demo(4800, '', birdBase,
    frame([107,117], 68, [kneelingFeet[0],[48,110]], [[189,105],birdHands[1]], 36),
    birdBase,
    frame([107,117], 68, [[56,110],kneelingFeet[1]], [birdHands[0],[181,103]], 36)),
  lunge: demo(4800, '', lungeBase,
    frame([121,98],9,[[129,146],[92,139]],[[143,95],[104,93]]),
    frame([119,109],10,[[129,146],[83,146]],[[139,105],[102,102]]),
    frame([121,98],9,[[129,146],[92,139]],[[143,95],[104,93]]), lungeBase,
    frame([121,98],9,[[93,139],[117,146]],[[143,95],[104,93]]),
    frame([117,109],10,[[80,146],[117,146]],[[139,105],[102,102]]),
    frame([121,98],9,[[93,139],[117,146]],[[143,95],[104,93]])),
  stepjack: demo(3100, '', angelClosed,
    frame([122,90],0,[[104,135],[130,146]],[[89,56],[155,56]]), stepAngelLeft,
    frame([122,90],0,[[106,137],[130,146]],[[89,56],[155,56]]), angelClosed,
    frame([126,90],0,[[118,146],[144,135]],[[93,56],[159,56]]), stepAngelRight,
    frame([126,90],0,[[118,146],[142,137]],[[93,56],[159,56]])),
  jack: demo(1500, '', angelClosed, jackAir, angelWide, jackAir),
  burpee: demo(6600, '', standing,
    frame([112,111],36,stance,[[155,104],[149,107]],16), burpeeCrouch,
    frame([114,114],76,[[86,119],[130,146]],[[154,148],[160,148]],41), burpeeReach,
    frame([111,117],74,[[66,146],[85,117]],[[154,148],[160,148]],49), burpeePlank, burpeePlank,
    frame([111,117],74,[[66,146],[85,117]],[[154,148],[160,148]],49), burpeeReach,
    frame([114,114],76,[[86,119],[130,146]],[[154,148],[160,148]],41), burpeeCrouch,
    frame([112,111],36,stance,[[155,104],[149,107]],16)),
  deadbug: demo(4500, '', deadBase,
    frame([110,141],-90,[[160,137],[133,105]],[[79,101],[37,128]],-80), deadBase,
    frame([110,141],-90,[[140,108],[158,137]],[[37,128],[69,103]],-80)),
  sideplank: demo(1, '', frame([105,131],80,[[60,125],[56,125]],[[160,149],[107,122]],70)),
  plank: demo(1, '',
    frame([105,131], 80, [[54,144],[46,144]], [[163,149],[157,145]], 35)),
};

// @linked docs/specs/2026-12-05-higher-levels-design.md
function holdFrames(source, duration, held) {
  const frames = source.frames.flatMap((pose,index) => held.includes(index) ? [pose,pose,pose] : [pose]);
  return demo(duration,source.equipment,...frames);
}

const staggeredFeet = [[149,146],[163,146]];
const staggeredDown = frame([112,140],-88,staggeredFeet,[[106,148],[98,146]],-90);
const staggeredUp = frame([115,119],-123,staggeredFeet,[[106,148],[98,146]],-90);
const floorFeet = [[62,144],[54,144]];
const floorHands = [[156,149],[149,146]];
const kneeHands = [[166,148],[159,146]];
Object.assign(DEMOS,{
  'squat-tempo':holdFrames(DEMOS.squat,6500,[1]),
  'lunge-pause':holdFrames(DEMOS.lunge,7800,[2,6]),
  'bridge-hold':holdFrames(DEMOS.bridge,6000,[1]),
  'bridge-offset':demo(6500,'',staggeredDown,staggeredUp,staggeredUp,staggeredUp),
  'board-tempo':holdFrames(DEMOS.board,6500,[1]),
  'bird-hold':holdFrames(DEMOS.bird,7200,[1,3]),
  'push-floor':demo(6500,'',
    frame([110,121],64,floorFeet,floorHands,23),
    frame([110,132],75,floorFeet,floorHands,33),
    frame([110,132],75,floorFeet,floorHands,33)),
  'push-knees':demo(6500,'',
    frame([139,128],47,floorFeet,kneeHands,23),
    frame([139,137],67,floorFeet,kneeHands,32),
    frame([139,137],67,floorFeet,kneeHands,32)),
  'deadbug-long':demo(5800,'',deadBase,
    frame([110,141],-90,[[169,140],[133,105]],[[79,101],[37,128]],-80),deadBase,
    frame([110,141],-90,[[140,108],[163,140]],[[37,128],[69,103]],-80)),
});

for (const [key, data] of Object.entries(DEMOS)) data.key = key;
const gait = (duration, stance, stride, lift, hipHeight, lean, elbow) =>
  ({duration, equipment:'treadmill', gait:{stance,stride,lift,hipHeight,lean,elbow}});
const easyWalk = gait(1450,.62,15,8,91,5,28);
const treadmillDemos = {
  'cinta-warm':easyWalk,
  'cinta-rest':easyWalk,
  'cinta-cool':easyWalk,
  'cinta-walk':gait(1120,.58,20,11,93,8,38),
  'cinta-trot':gait(820,.43,22,21,94,13,72),
};
export function getDemo(key) {
  if (Object.hasOwn(treadmillDemos,key)) return treadmillDemos[key];
  return Object.hasOwn(DEMOS,key) ? DEMOS[key] : undefined;
}

const rad = degrees => degrees * Math.PI / 180;
const polar = (origin, angle, length) => [origin[0] + Math.cos(rad(angle)) * length, origin[1] + Math.sin(rad(angle)) * length];
const between = ([x,y], [u,v], ratio) => [x + (u - x) * ratio, y + (v - y) * ratio];
const frontal = new Set(['side','clasp','jack','stepjack']);
const alignment = new Set(['wall','incline','board','plank','push-floor','board-tempo']);
const lowPoses = new Set(['board','plank','bridge','bird','deadbug','sideplank','push-floor','push-knees','board-tempo','deadbug-long','bridge-hold','bridge-offset','bird-hold']);

// Solve the triangle at every frame. The bend selects one side of the axis
// from socket to contact. Keeping that side fixed prevents knee reversal.
function chain(root, target, upper, lower, bend) {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  const reach = Math.hypot(dx,dy);
  const ux = reach ? dx / reach : 0;
  const uy = reach ? dy / reach : 1;
  const d = Math.min(upper + lower, Math.max(Math.abs(upper - lower) + .001, reach));
  const along = (upper * upper - lower * lower + d * d) / (2 * d);
  const across = bend * Math.sqrt(Math.max(0, upper * upper - along * along));
  return {
    root,
    joint:[root[0] + ux * along + uy * across, root[1] + uy * along - ux * across],
    end:reach === d ? target : [root[0] + ux * d, root[1] + uy * d],
    target,
  };
}

function controls({duration,frames}, elapsed) {
  if (frames.length === 1) return frames[0];
  const phase = ((elapsed % duration) / duration) * frames.length;
  const index = Math.floor(phase);
  const ease = (1 - Math.cos((phase - index) * Math.PI)) / 2;
  const next = frames[(index + 1) % frames.length];
  return frames[index].map((value, i) => value + (next[i] - value) * ease);
}

function sampleGait({duration,gait}, elapsed) {
  const {stance,stride,lift,hipHeight,lean,elbow} = gait;
  const phase = (elapsed % duration) / duration;
  const hip = [111,hipHeight + 1.4 * Math.cos(4 * Math.PI * (phase - .18))];
  const neck = polar(hip, lean - 90, 42);
  const head = polar(neck, 5 - 90, 15);
  const chest = between(neck,hip,.16);
  const legs = [], arms = [];
  for (const offset of [0,.5]) {
    const cycle = (phase + offset) % 1;
    const swing = Math.max(0,(cycle - stance) / (1 - stance));
    // The belt carries the planted foot back at a constant rate. In swing,
    // the foot first lifts behind the body, then reaches forward for contact.
    const x = swing ? -stride * Math.cos(Math.PI * swing) : stride * (1 - 2 * cycle / stance);
    const raised = swing ? lift * Math.sin(Math.PI * swing) * (1.35 - .7 * swing) : 0;
    const side = offset ? -1 : 1;
    const pelvis = [hip[0] + side * 2,hip[1]];
    legs.push(chain(pelvis,[pelvis[0]+x,146-raised],30,29,1));
    const shoulder = [chest[0]+side*3,chest[1]+side];
    const angle = 92 + x * 20 / stride;
    const joint = polar(shoulder,angle,24);
    const end = polar(joint,angle-elbow,23);
    arms.push({root:shoulder,joint,end,target:end});
  }
  return {hip,neck,head,chest,headTilt:5,legs,arms};
}

export function sampleRig(data, elapsed) {
  if (data.gait) return sampleGait(data,elapsed);
  const p = controls(data, elapsed);
  const kneelingPush = data.key === 'push-knees';
  const hip = kneelingPush
    ? polar([110,147], p[2]-90, 30)
    : alignment.has(data.key)
    ? polar(between(p.slice(3,5),p.slice(5,7),.5), p[2]-90, 58.97)
    : p.slice(0,2);
  const neck = polar(hip, p[2] - 90, 42);
  const head = polar(neck, p[11] - 90, 15);
  const chest = between(neck, hip, .16);
  const front = frontal.has(data.key);
  const legs = [], arms = [];
  for (const [i, far] of [false,true].entries()) {
    const sign = far ? -1 : 1;
    const pelvis = [hip[0] + (front ? -sign * 7 : sign * 4), hip[1]];
    const shoulder = [chest[0] + (front ? -sign * 12 : sign * 4), chest[1] + (front ? 0 : sign * (data.key === 'bird' ? .5 : 1.5))];
    const foot = p.slice(3 + i * 2, 5 + i * 2);
    const hand = p.slice(7 + i * 2, 9 + i * 2);
    let leg = chain(pelvis, foot, 30, 29, front ? -sign : 1);
    if (data.key === 'sideplank') {
      const drop = 147 - pelvis[1];
      const knee = [pelvis[0] - Math.sqrt(30**2 - drop**2),147];
      const ankle = polar(knee,189,29);
      leg = {root:pelvis,joint:knee,end:ankle,target:ankle};
    }
    if (kneelingPush) {
      const knee = polar(pelvis,p[2]+90,30);
      const ankle = polar(knee,185,29);
      leg = {root:pelvis,joint:knee,end:ankle,target:ankle};
    }
    if (data.key === 'bird' || data.key === 'bird-hold') {
      // Kneeling knee stays at floor height while the other leg opens back.
      const raised = (147 - foot[1]) / 37;
      const knee = polar(pelvis, 90 + 79 * raised, 30);
      const ankle = polar(knee, 180 + 9 * raised, 29);
      leg = {root:pelvis, joint:knee, end:ankle, target:ankle};
    }
    let arm = chain(shoulder, hand, 24, 23, front ? sign : -1);
    if (data.key === 'sideplank' && !far) {
      const elbow = [shoulder[0] - Math.sqrt(24**2 - (149-shoulder[1])**2),149];
      const wrist = [elbow[0]+23,149];
      arm = {root:shoulder,joint:elbow,end:wrist,target:wrist};
    }
    if (data.key === 'plank' || data.key.startsWith('bridge')) {
      const y = far ? 145 : 149;
      const drop = y - shoulder[1];
      const offset = Math.sqrt(Math.max(0, 24 ** 2 - drop ** 2));
      const elbow = [shoulder[0] + (data.key.startsWith('bridge') ? offset : -offset), y];
      arm = {root:shoulder, joint:elbow, end:[elbow[0] + 23,y], target:[elbow[0] + 23,y]};
    }
    legs.push(leg);
    arms.push(arm);
  }
  return {hip, neck, head, chest, headTilt:p[11], legs, arms};
}

export function samplePose(data, elapsed) {
  const {head,neck,hip,arms,legs} = sampleRig(data,elapsed);
  return [head,neck,hip,...[...arms,...legs].flatMap(limb => [limb.joint,limb.end])].flat();
}

const cues = {
  'squat-tempo':'Baja despacio y haz una pausa',
  'lunge-pause':'Pausa abajo y alterna el apoyo',
  'bridge-hold':'Mantén arriba y baja despacio',
  'bridge-offset':'Ambos pies apoyados, pelvis estable',
  'board-tempo':'Agarres fijos y pausa breve',
  'push-knees':'Alinea hombros, cadera y rodillas',
  'push-floor':'Exhala al subir sin hundir la cadera',
  'bird-hold':'Pausa con el tronco estable',
  'deadbug-long':'Alarga sin arquear la espalda',
  lunge:'Paso corto atrás y rodilla alineada',
  stepjack:'Abre los brazos y conserva un apoyo',
  jack:'Salto bajo o pasos laterales',
  burpee:'Entra y vuelve pie a pie',
  deadbug:'Brazo y talón contrarios',
  sideplank:'Mantén la posición y respira',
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
  treadmill: [
    'M35 153H203Q214 153 214 159V162H34Q29 162 29 158T35 153ZM186 153L197 76H204L194 153ZM181 67H208L216 77H188ZM37 162H48V166H37ZM194 162H205V166H194Z',
    'M37 153H186M40 158H188M199 78L189 150M188 69H207M195 74H208M177 89H199',
  ],
  chair: ['M71 92H79V117H113V124H108V153H103V124H79V153H73Z', 'M69 92V153'],
  wall: ['M183 29H221V153H183Z', 'M183 29V153'],
  counter: ['M151 91H222V99H151ZM166 99H217V153H166Z', 'M166 99V153M217 99V153'],
  board: ['M143 148L157 141H209L200 153H143Z', 'M159 149V138Q159 135 162 135H169Q173 135 173 139V147M171 142V135Q171 131 174 131H181Q185 131 185 135V144'],
  heelWall: ['M169 45H209V153H169Z', 'M169 45V153'],
  hipWall: ['M179 33H219V153H179Z', 'M179 33V153'],
};

const pair = point => point.map(value => Math.round(value * 10) / 10).join(',');
const line = (...points) => 'M' + points.map(pair).join('L');

// Rounded cross-sections taper towards the joint and ankle instead of
// drawing strokes of equal width all the way down the limb.
function taper(a,b,widthA,widthB) {
  const dx=b[0]-a[0], dy=b[1]-a[1];
  const length=Math.hypot(dx,dy) || 1;
  const offset = ([x,y], half) => [x-dy/length*half,y+dx/length*half];
  const extended = [b[0]+dx/length*widthB*.5,b[1]+dy/length*widthB*.5];
  return line(offset(a,widthA),offset(b,widthB)) + 'Q' + pair(extended) + ' ' +
    pair(offset(b,-widthB)) + 'L' + pair(offset(a,-widthA)) + 'Z';
}

function footwear(key, [x,y], far, front) {
  const direction = ['bird','bird-hold','push-knees','sideplank'].includes(key) || (front && !far) ? -1 : 1;
  const toe = key === 'heel' ? [far ? 125 : 135,153] : [x+direction*11,y+(['bird','bird-hold','push-knees'].includes(key) ? 6 : ['board','plank','board-tempo','push-floor'].includes(key) ? 9 : key === 'incline' ? 8 : 7)];
  const tip = [toe[0],toe[1]-3.5];
  const heel = [x-direction*4,y+(alignment.has(key) ? 1 : 7)];
  return line([x-direction*3,y-3],[x+direction*3,y-2],[toe[0]-direction*3,tip[1]],tip,toe,heel) + 'Z';
}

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
    const pose = sampleRig(current, elapsed);
    const {head:center, neck, hip, chest} = pose;
    const front = frontal.has(key);
    const dx = hip[0] - neck[0], dy = hip[1] - neck[1];
    const across = (origin, width) => [origin[0] + width * dy / 42, origin[1] - width * dx / 42];
    const collar = between(neck, hip, .03);
    const hem = between(neck, hip, .94);
    const shoulderWidth = front ? 15 : 11;
    shirt.setAttribute('points', [
      across(collar,-6), across(chest,-shoulderWidth), across(hem,-9),
      across(hem,9), across(chest,shoulderWidth), across(collar,6),
    ].map(pair).join(' '));
    neckLine.setAttribute('d', line(center,chest));
    head.setAttribute('cx', center[0]);
    head.setAttribute('cy', center[1]);
    face.setAttribute('transform', `translate(${pair(center)}) rotate(${front ? 0 : pose.headTilt * .6})`);
    for (const [index, far] of [true,false].entries()) {
      const i = far ? 1 : 0;
      const arm = pose.arms[i], leg = pose.legs[i];
      const [upperArm, forearm, palm] = arms[index];
      const [thigh, shin, shoe] = legs[index];
      const sleeve = between(arm.root,arm.joint,.57);
      upperArm.setAttribute('d', taper(arm.root,sleeve,5,4));
      forearm.setAttribute('d', taper(sleeve,arm.joint,3.3,3.2) + taper(arm.joint,arm.end,3.3,2.4));
      const wristAngle = Math.atan2(arm.end[1] - arm.joint[1],arm.end[0] - arm.joint[0]) * 180 / Math.PI;
      const palmAngle = ['board','plank','bird','board-tempo','bird-hold','push-floor','push-knees'].includes(key) ? 0 : wristAngle;
      palm.setAttribute('transform', `translate(${pair(arm.end)}) rotate(${palmAngle})`);
      thigh.setAttribute('d', taper(leg.root,leg.joint,8,5.4));
      shin.setAttribute('d', taper(leg.joint,leg.end,5.5,3.6));
      shoe.setAttribute('d', footwear(key,leg.end,far,front));
    }
    if (alignment.has(key)) {
      const ankle = pose.legs[0].end;
      guide.setAttribute('d', line([ankle[0],ankle[1] - 13], [chest[0],chest[1] - 15]));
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
        svg.classList.toggle('demo-treadmill', Boolean(current.gait));
        svg.setAttribute('viewBox', current.gait ? '20 13 207 159'
          : lowPoses.has(key) ? '25 56 198 106' : '0 0 248 166');
        svg.dataset.exercise = key;
        if (!alignment.has(key)) guide.removeAttribute('d');
        caption.textContent = cues[key] ?? '';
        draw();
      }
      return Boolean(current);
    },
    get animated() { return Boolean(current?.gait) || (current?.frames.length ?? 0) > 1; },
    setPlaying(playing) {
      if (!playing) pause();
      else if (this.animated && frame === undefined) frame = requestAnimationFrame(tick);
    },
  };
}
