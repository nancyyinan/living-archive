import * as THREE from './vendor/three.module.js';
import { formStudies, makeFormStudy } from './form-studies.js';
import { makeSpecimen } from './specimens.js';
import { researchByRoom } from './research.js';

export const studyPair = room => formStudies.slice(room * 2, room * 2 + 2);

export const posterHeadings = [
  ['A fragile body', 'Out of place'],
  ['Who gets an egg?', 'A measured share'],
  ['Go to work', 'On an egg'],
  ['Grade', 'Inspection'],
  ['Fragile', 'Synthetic'],
  ['Home', 'Care'],
  ['Evidence', 'Afterlives']
];

const interpretations = [
  ['An unbroken surface makes the familiar egg look still. The yolk perched on its crown asks what the shell normally keeps in balance.',
    'The yolk has crossed the white’s edge. Imagine the fine cords that suspend it inside an intact egg.'],
  ['A tiny yolk leaves most of the plate white. The gap between the size of a serving and the food it holds recalls a rationed shelf.',
    'The white rises like a measure filled to its brim. A family’s allowance gives that volume a different meaning at each age.'],
  ['A breakfast ingredient stands as stiff as a building block. Its square shoulders echo the discipline of eating for the working day.',
    'A square serving looks effortless on the plate. Someone had to shape it before another person could eat.'],
  ['The yolk and white repeat the same circles. On a grading line, a scale gives different eggs a common measure.',
    'A folded edge gives this egg a different outline as you turn it. A grader also turns a real egg to see how its contents move.'],
  ['The white folds into its own little carton. Follow the raised rim to see where the egg becomes its own packaging.',
    'The open seam reveals the space under the dome. In a poacher, the hollow of the mould determines the shape of the food.'],
  ['The white almost conceals the yolk. Remembering what a household needs for breakfast can be just as hard to see from the table.',
    'The mound rests on its yolk. A meal can look finished while someone is still clearing the plates.'],
  ['A small orange bead balances on top. A piece of shell just as slight can carry traces of a bird that lived centuries ago.',
    'The upright edge catches the light like a thin film. In a painter’s hands, separated egg yolk can give pigment a different surface.']
];

const researchCaptions = [
  ['Calcium', 'Two cords'], ['June 1942', 'February 1944'],
  ['1970', '1964'], ['63 grams', 'Class A'],
  ['Vibration test', '1994 patent'], ['76 couples', '2 h 38 min'],
  ['16 of 18', 'Oil & yolk']
];

function sheetCopy(room, side, research) {
  const form = formStudies[room * 2 + side];
  const record = researchByRoom[room][side];
  return research ? {
    heading: record.title, caption: researchCaptions[room][side],
    description: record.claim, interpretation: record.detail
  } : {
    heading: posterHeadings[room][side], caption: form.title,
    description: form.description, interpretation: interpretations[room][side]
  };
}

function wrap(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? line + ' ' + word : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const titleFont = getComputedStyle(document.documentElement).getPropertyValue('--title-font').trim();
const titleFace = '100 84px "cofo-cinema1909"';
const titleReady = document.fonts.load(titleFace).then(faces => faces.length > 0, () => false);

function drawPaper(canvas, copy, side, research, seed) {
  const ctx = canvas.getContext('2d');
  const dark = research && !side;
  const [light, shade] = research
    ? (side ? ['#dba553', '#b98744'] : ['#38655f', '#294e4b'])
    : (side ? ['#f0e9d5', '#d9d1bb'] : ['#f4e344', '#d9c937']);
  const wash = ctx.createLinearGradient(0, 0, 720, 960);
  wash.addColorStop(0, light);
  wash.addColorStop(1, shade);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 720, 960);

  // Fibres cross the print while the long, uneven bands catch light like a hung sheet.
  let state = seed + 83;
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  for (let i = 0; i < 2300; i++) {
    const x = random() * 720, y = random() * 960;
    ctx.strokeStyle = random() < .5 ? 'rgba(255,255,234,.14)' : 'rgba(63,55,30,.09)';
    ctx.lineWidth = .4 + random();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + random() * 19 - 9, y + random() * 27);
    ctx.stroke();
  }
  const ink = dark ? '#fff2d3' : '#25251b';
  ctx.fillStyle = ink;
  ctx.textBaseline = 'top';
  ctx.font = `100 84px ${titleFont}`;
  const heading = copy.heading.toUpperCase();
  const lines = wrap(ctx, heading, 634);
  if (lines.length > 2) ctx.font = `100 70px ${titleFont}`;
  wrap(ctx, heading, 634).forEach((line, i) => ctx.fillText(line, 42, 39 + i * 78));

  ctx.fillRect(43, 698, 634, 2);
  ctx.font = `100 59px ${titleFont}`;
  ctx.fillText(copy.caption, 41, 715, 634);
  ctx.font = '27px Georgia, serif';
  wrap(ctx, copy.description, 626).forEach((line, i) => ctx.fillText(line, 44, 806 + i * 33));
}

function paperTexture(copy, side, research, seed) {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 960;
  drawPaper(canvas, copy, side, research, seed);
  const texture = new THREE.CanvasTexture(canvas);
  // Canvas text is rasterized once. Refresh the sheet if Adobe finishes later.
  if (!document.fonts.check(titleFace)) {
    titleReady.then(loaded => {
      if (loaded) {
        drawPaper(canvas, copy, side, research, seed);
        texture.needsUpdate = true;
      }
    });
  }
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function makeWallPoster(room, side, research = false) {
  const group = new THREE.Group();
  const copy = sheetCopy(room, side, research);
  group.name = copy.heading;
  const geometry = new THREE.PlaneGeometry(3.6, 4.8, 18, 18);
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i);
    const hang = (2.4 - y) / 4.8;
    const curl = hang * (.038 * Math.sin(2.5 * x + side) + .018 * Math.sin(y * 2.1 + room));
    vertices.setZ(i, curl);
  }
  geometry.computeVertexNormals();
  const surface = new THREE.MeshBasicMaterial({
    map: paperTexture(copy, side, research, room * 7 + side + Number(research) * 3),
    side: THREE.DoubleSide, transparent: true, opacity: research ? .84 : .77,
    depthWrite: false, toneMapped: false, forceSinglePass: true
  });
  const sheet = new THREE.Mesh(geometry, surface);
  group.add(sheet);

  const art = research ? makeSpecimen(room, side) : makeFormStudy(room, side);
  // Give even a flat fried white a readable face from floor level.
  art.rotation.set(research ? .58 : .77, -.38, side ? .035 : -.04, 'XYZ');
  art.scale.multiplyScalar(.91);
  const bounds = new THREE.Box3().setFromObject(art, true);
  const fit = Math.min(1, 1.98 / (bounds.max.y - bounds.min.y), 2.65 / (bounds.max.x - bounds.min.x));
  art.scale.multiplyScalar(fit);
  bounds.setFromObject(art, true);
  art.position.y = .12 - (bounds.max.y + bounds.min.y) / 2;
  art.position.z = .065 - bounds.min.z;
  group.add(art);
  return group;
}

function makeStudio(stage) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 30);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  stage.append(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xfffbef, 0xaaa18c, 1.45));
  const key = new THREE.DirectionalLight(0xfff5dd, 2.45);
  key.position.set(-3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: .1, far: 18 });
  key.shadow.normalBias = .012;
  const rim = new THREE.DirectionalLight(0xffffff, 1.05);
  rim.position.set(3, 3, -2);
  scene.add(key, rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.ShadowMaterial({ opacity: .21 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const cache = new Map();
  let model, yaw = 0, pitch = .59, width = 0, height = 0;
  function draw() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!model || !w || !h) return;
    const aspect = w / h;
    const half = Math.max(1.6, 1.6 / aspect);
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
    camera.position.set(5 * Math.sin(yaw + .42) * Math.cos(pitch), 5 * Math.sin(pitch), 5 * Math.cos(yaw + .42) * Math.cos(pitch));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    if (w !== width || h !== height) {
      width = w; height = h;
      renderer.setSize(w, h, false);
    }
    renderer.render(scene, camera);
  }
  function show(room, side, research) {
    if (model) scene.remove(model);
    const id = [room, side, research].join('/');
    if (!cache.has(id)) {
      const item = research ? makeSpecimen(room, side) : makeFormStudy(room, side);
      item.traverse(part => { if (part.isMesh) { part.castShadow = true; part.receiveShadow = true; } });
      cache.set(id, item);
    }
    model = cache.get(id);
    scene.add(model);
    floor.position.y = new THREE.Box3().setFromObject(model, true).min.y - .01;
    yaw = 0;
    pitch = research ? .64 : .59;
    draw();
  }
  function turn(horizontal, vertical = 0) {
    yaw += horizontal;
    pitch = THREE.MathUtils.clamp(pitch + vertical, .05, 1.49);
    draw();
  }
  new ResizeObserver(draw).observe(stage);
  return { show, turn };
}

export function createPosterReader(roomNames) {
  const get = id => document.getElementById(id);
  const dialog = get('poster-reader');
  const stage = get('poster-stage');
  const description = document.createElement('p');
  description.id = 'poster-form-description';
  get('reading-title').after(description);
  let room = 0, side = 0, research = false, studio, drag = null, opener = null;

  function open(nextRoom, nextSide, objectView = false) {
    room = nextRoom; side = nextSide; research = objectView;
    const copy = sheetCopy(room, side, research);
    const record = researchByRoom[room][side];
    get('poster-room').textContent = roomNames[room];
    get('poster-title').textContent = research ? record.title : copy.caption;
    get('reading-title').textContent = research ? copy.caption : copy.heading;
    description.textContent = copy.description;
    get('reading-text').textContent = copy.interpretation;
    const source = get('reading-source');
    source.hidden = !research;
    source.textContent = research ? record.source : '';
    if (research) source.href = record.url;
    else source.removeAttribute('href');
    get('form-view').setAttribute('aria-pressed', String(!research));
    get('object-view').setAttribute('aria-pressed', String(research));
    const other = sheetCopy(room, 1 - side, research);
    get('other-poster').textContent = 'Other poster · ' + (research ? other.heading : other.caption);
    if (!dialog.open) {
      opener = document.activeElement;
      dialog.showModal();
    }
    dialog.scrollTop = 0;
    studio ??= makeStudio(stage);
    studio.show(room, side, research);
  }
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    drag = null;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
  get('other-poster').onclick = () => open(room, 1 - side, research);
  get('form-view').onclick = () => open(room, side, false);
  get('object-view').onclick = () => open(room, side, true);
  get('rotate-left').onclick = () => studio?.turn(-.35);
  get('rotate-right').onclick = () => studio?.turn(.35);
  stage.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    studio?.turn(event.key === 'ArrowLeft' ? -.24 : .24);
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    drag = [event.clientX, event.clientY];
  });
  stage.addEventListener('pointermove', event => {
    if (!drag || !stage.hasPointerCapture(event.pointerId)) return;
    studio?.turn((drag[0] - event.clientX) * .013, (event.clientY - drag[1]) * .008);
    drag = [event.clientX, event.clientY];
  });
  stage.addEventListener('lostpointercapture', () => { drag = null; });
  return { open };
}
