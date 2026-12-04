import * as THREE from './vendor/three.module.js';

const TAU = 2 * Math.PI;
const group = () => new THREE.Group();
const vec = (x, y, z) => new THREE.Vector3(x, y, z);
const material = (color, roughness = .55, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

const white = material(0xfff8dc, .35);
const yolk = material(0xffad19, .27);
const porcelain = material(0xf7f4e7, .23);
const brass = material(0xc39351, .32, { metalness: .34 });
const enamel = material(0x35504b, .28);
const silver = material(0xb3bcc0, .27, { metalness: .47 });
const shell = material(0xe0a375, .74, { side: THREE.DoubleSide });
const glass = material(0xc8eeed, .14, {
  transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false
});

function mesh(parent, geometry, surface, x = 0, y = 0, z = 0) {
  const part = new THREE.Mesh(geometry, surface);
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

function lathe(parent, profile, surface, x = 0, y = 0, z = 0) {
  return mesh(parent, new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 64), surface, x, y, z);
}

function ring(parent, radius, thickness, surface, x, y, z) {
  const part = mesh(parent, new THREE.TorusGeometry(radius, thickness, 8, 64), surface, x, y, z);
  part.rotation.x = -Math.PI / 2;
  return part;
}

function oval(parent, surface, position, scale) {
  const part = mesh(parent, new THREE.SphereGeometry(1, 36, 22), surface, ...position);
  part.scale.set(...scale);
  return part;
}

// A sampled patch retains UV coordinates for surface grain, including the curved cut edges.
function patch(columns, rows, point) {
  const positions = [], uv = [], indices = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const u = column / columns, v = row / rows;
      positions.push(...point(u, v));
      uv.push(u, v);
      if (row && column) {
        const end = row * (columns + 1) + column;
        const start = end - columns - 2;
        indices.push(start, start + 1, end, start, end, end - 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function eggPoint(angle, latitude) {
  const h = Math.sin(latitude);
  const radius = .74 * Math.cos(latitude) * (1 - .15 * h);
  return [radius * Math.sin(angle), h, radius * Math.cos(angle)];
}

function eggBody(parent, surface, scale = 1, position = [0, 0, 0]) {
  const egg = mesh(parent, patch(64, 32, (u, v) => eggPoint(u * TAU, (v - .5) * Math.PI)), surface, ...position);
  egg.scale.setScalar(scale);
  return egg;
}

function randomSequence(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Pores and freckles are pigment on a curved body. The silhouette comes from its mesh.
function grain(seed, density, darkness) {
  const width = 256, height = 128;
  const pixels = new Uint8Array(width * height * 4);
  const random = randomSequence(seed);
  for (let i = 0; i < pixels.length; i += 4) {
    const tone = 249 + Math.floor(random() * 7);
    pixels.set([tone, tone, tone, 255], i);
  }
  for (let i = 0; i < density; i++) {
    const cx = Math.floor(random() * width), cy = Math.floor(random() * height);
    const radius = .55 + random() * 1.45;
    const strength = darkness * (.45 + .55 * random());
    for (let y = Math.max(0, cy - 2); y <= Math.min(height - 1, cy + 2); y++) {
      for (let x = Math.max(0, cx - 2); x <= Math.min(width - 1, cx + 2); x++) {
        const shade = strength * Math.max(0, 1 - Math.hypot(x - cx, y - cy) / radius);
        const offset = 4 * (y * width + x);
        pixels[offset] *= 1 - .69 * shade;
        pixels[offset + 1] *= 1 - .87 * shade;
        pixels[offset + 2] *= 1 - shade;
      }
    }
  }
  const texture = new THREE.DataTexture(pixels, width, height);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const speckled = material(0xe5b08a, .68, { map: grain(43, 760, .65) });
const toasted = material(0xe8b46b, .93, { map: grain(208, 1900, .72) });
const omeletteSkin = material(0xffc558, .48, { map: grain(989, 1100, .38), side: THREE.DoubleSide });

function blob(parent, surface, position, scale, seed, distortion = .095) {
  const geo = new THREE.SphereGeometry(1, 42, 26);
  const attr = geo.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i), y = attr.getY(i), z = attr.getZ(i);
    const noise = Math.sin(4 * x + 2 * z + seed) * Math.cos(3 * y - z)
      + .42 * Math.cos(7 * z - seed + 3 * y);
    const radius = 1 + distortion * noise;
    attr.setXYZ(i, x * radius, y * radius, z * radius);
  }
  geo.computeVertexNormals();
  const part = mesh(parent, geo, surface, ...position);
  part.scale.set(...scale);
  return part;
}

function wholeEgg() {
  const item = group();
  eggBody(item, speckled).rotation.z = -.14;
  return item;
}

function crackedShell(parent, surface) {
  const edge = a => .12 + .13 * Math.sin(9 * a + .4)
    + .095 * Math.sin(17 * a) + .065 * Math.cos(23 * a);
  mesh(parent, patch(128, 20, (u, v) => {
    const a = u * TAU;
    return eggPoint(a, -Math.PI / 2 + v * (Math.PI / 2 + edge(a)));
  }), surface);
  const lining = material(0xffeed2, .79, { side: THREE.DoubleSide });
  mesh(parent, patch(128, 5, (u, v) => {
    const a = u * TAU;
    const p = eggPoint(a, edge(a) - v * .24);
    return [p[0] * (.982 - .014 * v), p[1] - .007, p[2] * (.982 - .014 * v)];
  }), lining);
}

function brokenEgg() {
  const item = group();
  const bowl = group();
  item.add(bowl);
  crackedShell(bowl, shell);
  oval(bowl, white, [0, -.055, 0], [.70, .115, .70]);
  oval(bowl, yolk, [.035, .05, -.025], [.42, .28, .42]);
  bowl.rotation.x = .28;
  bowl.rotation.z = -.14;
  return item;
}

function powderTin() {
  const item = group();
  lathe(item, [[0, 0], [.56, 0], [.6, .04], [.6, 1.04], [.57, 1.06], [.54, 1.02], [.54, .87], [0, .87]], silver);
  lathe(item, [[.601, .19], [.601, .89]], enamel);
  ring(item, .604, .014, brass, 0, .25, 0);
  ring(item, .604, .014, brass, 0, .83, 0);
  ring(item, .589, .028, silver, 0, 1.045, 0);
  const powder = material(0xf4cf73, .97, { map: grain(51, 8000, .19) });
  blob(item, powder, [.01, .975, -.015], [.545, .13, .545], 2, .03);
  const spoon = group();
  item.add(spoon);
  lathe(spoon, [[0, -.06], [.14, -.045], [.205, .027], [.21, .055], [.19, .055], [.11, 0], [0, -.014]], brass);
  const handle = mesh(spoon, new THREE.CapsuleGeometry(.037, .55, 4, 10), brass, 0, .068, -.43);
  handle.rotation.x = -1.35;
  spoon.position.set(.34, 1.06, -.12);
  spoon.rotation.x = -.48;
  spoon.rotation.y = -.72;
  return item;
}

// Closed half-eggs have a curved wall and a real planar face shaped to the same meridian.
function cutEgg(parent, surface, face) {
  const half = group();
  parent.add(half);
  mesh(half, patch(40, 32, (u, v) => eggPoint(Math.PI * (.5 + u), (v - .5) * Math.PI)), surface);
  const outline = new THREE.Shape();
  const right = Array.from({ length: 41 }, (_, i) => eggPoint(Math.PI / 2, -Math.PI / 2 + i * Math.PI / 40));
  outline.moveTo(right[0][0], right[0][1]);
  right.slice(1).forEach(([x, y]) => outline.lineTo(x, y));
  right.slice().reverse().forEach(([x, y]) => outline.lineTo(-x, y));
  outline.closePath();
  mesh(half, new THREE.ShapeGeometry(outline), face);
  return half;
}

function boiledHalves() {
  const item = group();
  for (let i = 0; i < 2; i++) {
    const half = cutEgg(item, white, white);
    const center = oval(half, material(0xf4b231, .87, { map: grain(701, 4000, .21) }), [0, -.1, .009], [.435, .44, .055]);
    center.rotation.z = -.1;
    half.scale.setScalar(.7);
    half.position.set(i ? .45 : -.44, .05, i ? -.20 : .23);
    half.rotation.order = 'YXZ';
    half.rotation.set(-.94, i ? .40 : -.38, i ? -.29 : .24);
  }
  return item;
}

function breakfastCup() {
  const item = group();
  lathe(item, [[0, 0], [.48, 0], [.51, .035], [.48, .085], [.24, .13],
    [.12, .20], [.115, .41], [.22, .48], [.40, .58], [.52, .77], [.56, .94],
    [.545, .97], [.50, .94], [.45, .78], [.26, .57], [0, .52]], porcelain);
  ring(item, .55, .018, enamel, 0, .936, 0);
  ring(item, .49, .015, enamel, 0, .047, 0);
  eggBody(item, material(0xc08a60, .69), .715, [0, 1.24, 0]).rotation.z = -.06;
  return item;
}

function toastSlice() {
  const item = group();
  const shape = new THREE.Shape();
  shape.moveTo(-.77, -.86);
  shape.quadraticCurveTo(-.91, -.86, -.91, -.70);
  shape.lineTo(-.91, .44);
  shape.bezierCurveTo(-1.14, .57, -1.06, .91, -.73, .99);
  shape.bezierCurveTo(-.21, 1.10, .38, 1.10, .72, .99);
  shape.bezierCurveTo(1.07, .91, 1.16, .60, .91, .44);
  shape.lineTo(.91, -.70);
  shape.quadraticCurveTo(.91, -.86, .76, -.86);
  shape.closePath();
  const hole = new THREE.Path();
  hole.absellipse(-.035, .015, .53, .54, 0, TAU, true);
  shape.holes.push(hole);
  const bread = mesh(item, new THREE.ExtrudeGeometry(shape, {
    depth: .14, bevelThickness: .044, bevelSize: .032, bevelSegments: 3, curveSegments: 24
  }), [toasted, material(0xa65d2c, .86)]);
  const breadUV = bread.geometry.attributes.uv;
  const vertices = bread.geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    breadUV.setXY(i, (vertices.getX(i) + 1.1) / 2.2, (vertices.getY(i) + .91) / 2.05);
  }
  bread.rotation.x = -Math.PI / 2;
  blob(item, white, [-.035, .135, -.015], [.55, .099, .56], 7, .05);
  oval(item, yolk, [.05, .217, .045], [.29, .14, .29]);
  item.rotation.y = -.18;
  return item;
}

function gradedEggs() {
  const item = group();
  const shades = [0xf9eed7, 0xe0ac7c, 0xa15d3a];
  [.35, .50, .68].forEach((size, i) => {
    const x = [-.91, -.20, .74][i];
    const z = [.16, .00, -.13][i];
    const stand = size * .64;
    lathe(item, [[0, 0], [stand * 1.10, 0], [stand * 1.12, .047],
      [stand * .93, .07], [stand, .20], [stand * .92, .22], [stand * .80, .13], [0, .09]], brass, x, 0, z);
    eggBody(item, material(shades[i], .74), size, [x, size + .040, z]);
  });
  return item;
}

function candledEgg() {
  const item = group();
  const amber = material(0xe9a540, .43, { emissive: 0x743500, emissiveIntensity: .18 });
  const half = cutEgg(item, shell, amber);
  oval(half, material(0xe78820, .34), [.035, -.15, .018], [.40, .43, .14]);
  // Trace the exposed shell thickness around the section to catch a narrow highlight.
  const rim = [];
  for (let i = 0; i < 80; i++) {
    const lat = i <= 40 ? -Math.PI / 2 + i * Math.PI / 40 : Math.PI / 2 - (i - 40) * Math.PI / 40;
    const [x, y] = eggPoint(i <= 40 ? Math.PI / 2 : -Math.PI / 2, lat);
    rim.push(vec(x, y, .007));
  }
  mesh(half, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 90, .012, 6, true), white);
  // The air cell sits at the broad, blunt end of the egg. In this mount that end faces up.
  const cell = new THREE.Shape();
  cell.moveTo(-.48, -.78);
  cell.bezierCurveTo(-.27, -1.04, .27, -1.04, .48, -.78);
  cell.quadraticCurveTo(0, -.64, -.48, -.78);
  mesh(half, new THREE.ShapeGeometry(cell), material(0xffe9af, .54), 0, 0, .018);
  half.rotation.order = 'YXZ';
  half.rotation.set(-.23, .36, Math.PI - .13);
  return item;
}

function blisterPack() {
  const item = group();
  const tray = new THREE.Shape();
  tray.moveTo(-.74, -.88);
  tray.lineTo(.74, -.88); tray.quadraticCurveTo(.88, -.88, .88, -.73);
  tray.lineTo(.88, .74); tray.quadraticCurveTo(.88, .88, .74, .88);
  tray.lineTo(-.74, .88); tray.quadraticCurveTo(-.88, .88, -.88, .74);
  tray.lineTo(-.88, -.73); tray.quadraticCurveTo(-.88, -.88, -.74, -.88);
  const base = mesh(item, new THREE.ExtrudeGeometry(tray, { depth: .065, bevelSize: .023, bevelThickness: .02, bevelSegments: 2 }), material(0x83ad9b, .53));
  base.rotation.x = -Math.PI / 2;
  const egg = eggBody(item, material(0xda9e72, .67), .69, [0, .56, 0]);
  egg.rotation.z = -.24;
  lathe(item, [[.78, .10], [.77, .19], [.68, .27], [.63, .71], [.51, 1.03], [.32, 1.23], [.14, 1.30], [0, 1.32]], glass);
  ring(item, .755, .022, material(0xbfddd3, .2), 0, .16, 0);
  const seam = material(0xb1cfc5, .32);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8;
    const p = vec(Math.sin(a), 0, Math.cos(a));
    const points = [[.75, .17], [.68, .26], [.63, .70], [.51, 1.03], [.34, 1.22]]
      .map(([r, y]) => vec(p.x * r, y, p.z * r));
    mesh(item, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, .008, 5, false), seam);
  }
  return item;
}

function poachingMold() {
  const item = group();
  lathe(item, [[.57, .04], [.59, .07], [.59, .47], [.56, .48], [.55, .43], [.55, .09], [.57, .04]], silver, -.30, 0, -.20);
  const bowl = lathe(item, [[0, -.07], [.31, -.03], [.51, .05], [.55, .13], [.53, .14],
    [.45, .075], [.28, .013], [0, -.018]], enamel, .21, .58, .12);
  bowl.scale.z = .84;
  const handle = mesh(item, new THREE.CapsuleGeometry(.049, .98, 4, 12), enamel, .86, .69, -.13);
  handle.rotation.z = -1.47;
  handle.rotation.y = .42;
  blob(item, porcelain, [.20, .69, .12], [.49, .24, .41], 13, .1);
  blob(item, white, [.19, .80, .12], [.32, .18, .28], 5, .058);
  return item;
}

function foldedOmelette() {
  const item = group();
  const layers = [material(0xe59d37, .58, {side: THREE.DoubleSide}),
    material(0xffdf80, .64, {side: THREE.DoubleSide}), omeletteSkin];
  layers.forEach((surface, i) => {
    const y = i * .078;
    const curl = [0, .045, .135][i];
    const foldedPoint = (u, v) => {
      const angle = .01 + u * (Math.PI - .02);
      const span = Math.sin(angle);
      const x = -Math.cos(angle) * (1 - i * .022);
      const depth = (.91 - i * .037) * span;
      const frill = .041 * Math.sin(15 * angle + i) * v * v;
      const z = -.25 * span + depth * v + frill;
      const h = y + span * (.053 * Math.sin(Math.PI * v) + curl * (1 - v * v))
        + .022 * v * span * Math.sin(13 * angle + 3 * v + i);
      return [x, h, z];
    };
    mesh(item, patch(56, 22, foldedPoint), surface);
    mesh(item, patch(56, 3, (u, v) => {
      const [x, h, z] = foldedPoint(u, 1);
      const thickness = Math.sin(Math.PI * u) * (.051 + .015 * Math.cos(17 * u + i));
      return [x, h - thickness * v, z + .011 * Math.sin(Math.PI * v)];
    }), surface);
  });
  const fold = blob(item, omeletteSkin, [0, .15, -.16], [.925, .169, .16], 4, .046);
  fold.rotation.z = .015;
  return item;
}

function scrambledCurds() {
  const item = group();
  const palette = [0xffd56d, 0xf5b333, 0xffe08f, 0xf8c44d].map(c => material(c, .49));
  const rng = randomSequence(433);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    const radius = .16 * Math.sqrt(i);
    const x = Math.cos(a) * radius * 1.36, z = Math.sin(a) * radius;
    const r = .24 + rng() * .11;
    const curd = blob(item, palette[i % 4], [x, .11 + (1 - radius) * .17 + rng() * .085, z],
      [r * 1.18, r * .67, r], i + 1, .21);
    curd.rotation.set(rng() * .5, rng() * TAU, rng() * .37);
  }
  return item;
}

function shellFragments() {
  const item = group();
  const pieces = [
    [-.67, .05, -.04, .75, .15, -.2],
    [.06, .07, -.52, .69, .65, .19],
    [.55, .12, .04, .81, -.45, -.15],
    [-.13, .01, .48, .53, -.97, .32],
    [.63, .02, .63, .32, 1.3, .14]
  ];
  const outside = material(0xc5905b, .87, { map: grain(31, 1500, .46), side: THREE.DoubleSide });
  const inside = material(0xf3e6cd, .82, { side: THREE.DoubleSide });
  pieces.forEach(([x, y, z, scale, rotation, tilt], i) => {
    const shard = group();
    const edge = a => .78 + .115 * Math.sin(3 * a + i) + .078 * Math.cos(5 * a) + .035 * Math.sin(9 * a);
    const surface = (u, v, offset) => {
      const a = u * TAU, phi = edge(a) * v;
      return [.63 * Math.sin(phi) * Math.cos(a), .88 * (1 - Math.cos(phi)) + offset, .53 * Math.sin(phi) * Math.sin(a)];
    };
    mesh(shard, patch(48, 8, (u, v) => surface(u, v, 0)), outside);
    mesh(shard, patch(48, 8, (u, v) => surface(u, v, .022)), inside);
    mesh(shard, patch(48, 1, (u, v) => surface(u, 1, v * .022)), inside);
    item.add(shard);
    shard.position.set(x, y, z);
    shard.rotation.set(tilt, rotation, i === 2 ? .5 : -.1);
    if (i === 1 || i === 4) shard.rotation.z += Math.PI;
    shard.scale.setScalar(scale);
  });
  return item;
}

function pigmentPalette() {
  const item = group();
  const dishes = material(0x365658, .3);
  [-.57, .54].forEach((x, i) => {
    const cup = lathe(item, [[0, 0], [.39, 0], [.47, .045], [.53, .14], [.54, .19],
      [.52, .20], [.47, .15], [.37, .09], [0, .08]], dishes, x, 0, i ? -.09 : .12);
    cup.scale.z = i ? .93 : 1.04;
  });
  const albumen = material(0xdee9cc, .15, {transparent: true, opacity: .82});
  blob(item, albumen, [-.57, .112, .10], [.442, .09, .463], 4, .051);
  oval(item, yolk, [.54, .179, -.09], [.329, .25, .329]);
  return item;
}

const makers = [
  [wholeEgg, brokenEgg],
  [powderTin, boiledHalves],
  [breakfastCup, toastSlice],
  [gradedEggs, candledEgg],
  [blisterPack, poachingMold],
  [foldedOmelette, scrambledCurds],
  [shellFragments, pigmentPalette]
];

export function makeSpecimen(room, side) {
  const create = makers[room]?.[side];
  if (!create) throw new RangeError('Specimen requires room 0–6 and side 0 or 1');
  const object = create();
  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(object, true);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = 2 / Math.max(size.x, size.y, size.z);
  const frame = group();
  frame.add(object);
  object.position.sub(center);
  frame.scale.setScalar(scale);
  return frame;
}
