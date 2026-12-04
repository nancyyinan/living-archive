import * as THREE from './vendor/three.module.js';

export const formStudies = [
  { title: 'Gentleness', description: 'A soft, almost spherical white carries a small amber yolk on its crown.' },
  { title: 'Extrovert', description: 'The yolk slips past the edge of the white, reaching out across the plate.' },
  { title: 'Coward', description: 'A pinhead of yolk sits in the middle of a broad, thin white.' },
  { title: 'Laziness', description: 'An upright column of white narrows at its foot. The yolk rests low on its side.' },
  { title: 'Stubborn', description: 'The white holds its shape as a tall block with four square shoulders.' },
  { title: 'Well-organized', description: 'Four straight edges frame a yolk centered precisely on a square of white.' },
  { title: 'Uniformity', description: 'Fine concentric ridges repeat across a perfectly circular white and its orange center.' },
  { title: 'Fickle', description: 'One edge of the fried white curls back toward its yolk while the other spreads flat.' },
  { title: 'Introvert', description: 'Four upturned edges fold around a yolk tucked inside a shallow square dish.' },
  { title: 'Emptiness', description: 'A dome parts along a deep seam, exposing the hollow beneath its white skin.' },
  { title: 'Shy', description: 'The white rises around a small opening. A recessed yolk peeks through.' },
  { title: 'Lazy', description: 'A smooth white mound slumps over the yolk, leaving one orange edge exposed.' },
  { title: 'Childish', description: 'A little upright egg balances a bead of orange at its tip.' },
  { title: 'Positive', description: 'The photograph shows a translucent edge standing upright. This study imagines the cropped upper half as a softly rounded slab.' }
];

const TAU = Math.PI * 2;
const shell = new THREE.MeshStandardMaterial({ color: 0xfff4d9, roughness: .28 });
const albumen = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32 });
const amber = new THREE.MeshStandardMaterial({ color: 0xf49a16, roughness: .24 });
const warmWhite = new THREE.Color(0xfff7e5);
const honey = new THREE.Color(0xce842c);
const unitSphere = new THREE.SphereGeometry(1, 48, 32);

function orb(material, width, height, depth, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(unitSphere, material);
  mesh.scale.set(width, height, depth);
  mesh.position.set(x, y, z);
  return mesh;
}

function yolk(radius, y, x = 0, z = 0, height = radius * .52) {
  return orb(amber, radius, height, radius * .98, x, y, z);
}

// Each ring describes the radius, elevation and toast color of a cross-section.
// Closing the profile underneath gives even the thinnest whites a finished back.
function whiteBody(profile, { square = 2, ripple = 0, seed = 1, oval = 1 } = {}) {
  const count = 96;
  const vertices = [], colors = [], indices = [];
  const tint = new THREE.Color();
  profile.forEach(([radius, height, toast = 0], row) => {
    for (let i = 0; i < count; i += 1) {
      const angle = TAU * i / count;
      const c = Math.cos(angle), s = Math.sin(angle);
      const edge = (Math.abs(c) ** square + Math.abs(s) ** square) ** (-1 / square);
      const wobble = Math.sin(3 * angle + seed) + .58 * Math.cos(5 * angle - seed) + .24 * Math.sin(9 * angle + seed);
      const r = radius * edge * (1 + ripple * wobble);
      const lift = ripple * radius ** 3 * (.22 + .2 * Math.cos(4 * angle + seed));
      vertices.push(c * r, height + lift, s * r * oval);
      const fleck = .69 + .17 * Math.sin(8 * angle + seed) + .14 * Math.sin(17 * angle - seed);
      tint.copy(warmWhite).lerp(honey, toast * fleck);
      colors.push(tint.r, tint.g, tint.b);
      if (row + 1 < profile.length) {
        const here = row * count + i;
        const next = row * count + ((i + 1) % count);
        indices.push(here, here + count, next, next, here + count, next + count);
      }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, albumen);
}

const crispProfile = [
  [0, 0], [.65, 0, .24], [.94, .012, .77], [1, .034, 1],
  [.992, .055, .7], [.959, .074, .17], [.88, .085], [.54, .095], [0, .1]
];

function fried(seed) {
  return whiteBody(crispProfile, { ripple: .047, seed, oval: .94 });
}

function gentleness(group) {
  group.add(orb(shell, .84, .75, .84, 0, .7), yolk(.265, 1.414, 0, .03, .14));
}

function extrovert(group) {
  group.add(fried(2), yolk(.31, .116, .98, .02, .158));
}

function coward(group) {
  group.add(fried(3), yolk(.095, .102, -.015, .015, .068));
}

function laziness(group) {
  const column = whiteBody([
    [0, 0], [.27, .035, .26], [.43, .17], [.53, .39], [.6, .78],
    [.615, 1.47], [.6, 1.54], [.52, 1.58], [.35, 1.596], [0, 1.60]
  ]);
  const sideYolk = orb(amber, .235, .282, .17, .15, .46, .46);
  sideYolk.rotation.z = -.10;
  group.add(column, sideYolk);
}

function stubborn(group) {
  const block = whiteBody([
    [0, 0], [.85, 0, .4], [.98, .035, .78], [1, .1, .48],
    [1, .16, .14], [1, 1.59, .08], [.989, 1.65, .49], [.945, 1.69, .15],
    [.84, 1.70], [0, 1.70]
  ], { square: 19 });
  group.add(block, yolk(.34, 1.699));
}

function wellOrganized(group) {
  group.add(whiteBody(crispProfile, { square: 27 }), yolk(.35, .1));
}

function uniformity(group) {
  const profile = [[0, 0], [.96, 0], [1, .025, .23], [1, .052]];
  for (let i = 30; i > 0; i -= 1) {
    const r = i / 31;
    profile.push([r, .065, .16], [r - .010, .08], [r - .021, .08]);
  }
  profile.push([0, .077]);
  group.add(whiteBody(profile));
  const yolkProfile = [new THREE.Vector2(0, .068)];
  for (let i = 0; i <= 30; i += 1) {
    const r = .32 * (1 - i / 30);
    yolkProfile.push(new THREE.Vector2(r, .08 + .09 * Math.sqrt(1 - (r / .32) ** 2) + (i % 2) * .008));
  }
  group.add(new THREE.Mesh(new THREE.LatheGeometry(yolkProfile, 72), amber));
}

function fickle(group) {
  const flap = fried(9);
  const vertices = flap.geometry.attributes.position;
  for (let i = 0; i < vertices.count; i += 1) {
    const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
    const crease = -.06 + .29 * x;
    if (z >= crease) continue;
    const radius = .34 + .06 * x;
    const angle = (crease - z) / radius;
    vertices.setY(i, radius * (1 - Math.cos(angle)) + y * Math.cos(angle));
    vertices.setZ(i, crease - (radius - y) * Math.sin(angle));
  }
  vertices.needsUpdate = true;
  flap.geometry.computeVertexNormals();
  group.add(flap, yolk(.30, .12, -.06, .24, .24));
}

function introvert(group) {
  const dish = whiteBody([
    [0, 0], [.75, 0], [.87, .04, .45], [.94, .12, .26], [1, .43, .65],
    [.985, .46, .75], [.95, .44, .12], [.91, .29], [.84, .16], [.63, .105], [0, .098]
  ], { square: 11 });
  group.add(dish, yolk(.285, .101, -.05, .24));
}

function emptiness(group) {
  // The section has an outer and inner wall, joined along the open equator.
  const lathe = [];
  for (let i = 0; i <= 20; i += 1) {
    const a = i / 20 * Math.PI / 2;
    lathe.push(new THREE.Vector2(.97 * Math.cos(a), .86 * Math.sin(a)));
  }
  for (let i = 20; i >= 0; i -= 1) {
    const a = i / 20 * Math.PI / 2;
    lathe.push(new THREE.Vector2(.9 * Math.cos(a), .8 * Math.sin(a)));
  }
  lathe.push(lathe[0].clone());
  for (const sign of [-1, 1]) {
    const half = new THREE.Group();
    const start = sign === 1 ? 0 : Math.PI;
    half.add(new THREE.Mesh(new THREE.LatheGeometry(lathe, 48, start, Math.PI), shell));
    // Cut faces run along the outer-to-inner thickness at each exposed edge.
    const section = new THREE.Shape();
    section.moveTo(lathe[0].x, lathe[0].y);
    lathe.slice(1).forEach(p => section.lineTo(p.x, p.y));
    const faceGeom = new THREE.ShapeGeometry(section);
    for (const end of [-1, 1]) {
      const face = new THREE.Mesh(faceGeom, shell);
      face.rotation.y = -end * Math.PI / 2;
      half.add(face);
    }
    half.position.x = sign * .17;
    half.rotation.z = -sign * .095;
    const cap = yolk(.245, .835, sign * .14, 0, .105);
    cap.scale.x = .15;
    half.add(cap);
    group.add(half);
  }
  group.rotation.y = -.56;
}

function shy(group) {
  group.add(whiteBody([
    [0, 0], [.52, .02], [.84, .15], [.95, .34], [.94, .51],
    [.82, .72], [.61, .845], [.425, .875], [.31, .84], [.26, .77, .04],
    [.237, .63, .08], [.2, .57], [0, .55]
  ]), yolk(.222, .65, 0, 0, .085));
}

function lazy(group) {
  const dome = whiteBody([
    [0, 0], [.86, .01, .35], [.985, .04, .9], [1, .1, .3], [.96, .26],
    [.88, .51], [.75, .71], [.57, .875], [.31, .965], [0, .99]
  ], { oval: .94, ripple: .012 });
  dome.rotation.z = -.075;
  group.add(dome, yolk(.35, .13, -.87, .15, .175));
}

function childish(group) {
  const white = whiteBody([
    [0, 0], [.28, .03], [.49, .18], [.6, .44], [.61, .72],
    [.57, .97], [.46, 1.18], [.31, 1.32], [.18, 1.365], [0, 1.38]
  ]);
  group.add(white, yolk(.19, 1.365, 0, 0, .145));
}

function positive(group) {
  const outline = new THREE.Shape();
  outline.moveTo(-.28, 0);
  outline.bezierCurveTo(-.40, .20, -.56, 1.43, -.52, 1.72);
  outline.quadraticCurveTo(-.49, 1.87, -.31, 1.89);
  outline.quadraticCurveTo(.26, 1.95, .42, 1.81);
  outline.quadraticCurveTo(.48, 1.73, .44, 1.56);
  outline.lineTo(.15, .12);
  outline.quadraticCurveTo(.12, -.015, .015, -.025);
  outline.quadraticCurveTo(-.22, -.052, -.28, 0);
  const pane = new THREE.ExtrudeGeometry(outline, {
    depth: .085, bevelEnabled: true, bevelSegments: 4, bevelSize: .022, bevelThickness: .018
  });
  const clear = new THREE.MeshStandardMaterial({
    color: 0xffeabb, transparent: true, opacity: .45, roughness: .16, depthWrite: false
  });
  const polished = new THREE.Mesh(pane, clear);
  const inlay = new THREE.Mesh(new THREE.ShapeGeometry(outline), shell);
  inlay.scale.set(.88, .973, 1);
  inlay.position.set(-.021, .021, .03);
  group.add(polished, inlay);
  group.rotation.y = -.32;
}

const builds = [
  gentleness, extrovert, coward, laziness, stubborn, wellOrganized, uniformity, fickle,
  introvert, emptiness, shy, lazy, childish, positive
];

export function makeFormStudy(room, side) {
  const index = room * 2 + side;
  const model = new THREE.Group();
  builds[index](model);
  const bounds = new THREE.Box3().setFromObject(model, true);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = 2 / Math.max(size.x, size.y, size.z);
  model.scale.setScalar(scale);
  model.position.copy(center).multiplyScalar(-scale);
  model.traverse(part => {
    if (part.isMesh) {
      part.castShadow = true;
      part.receiveShadow = true;
    }
  });
  const root = new THREE.Group();
  root.name = formStudies[index].title;
  root.add(model);
  return root;
}
