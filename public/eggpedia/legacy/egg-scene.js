import * as THREE from '../vendor/three.module.js';

const mount = document.querySelector('#egg-scene');
const hero = document.querySelector('#egg-hero');

if (mount && hero && window.WebGLRenderingContext) {
  try {
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xdfe2dd, 8, 18);

    const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 40);
    camera.position.set(0.2, 2.7, 8.8);
    camera.lookAt(0, 1.35, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    mount.appendChild(renderer.domElement);

    const random = seededRandom(71983);
    const shellTextures = {
      white: makeMaterialTexture('#eee7d4', '#b7ad95', 70, seededRandom(1387), '#fff9e9'),
      brown: makeMaterialTexture('#c98f59', '#5d321d', 950, seededRandom(71983)),
      blue: makeMaterialTexture('#84aaa0', '#466e68', 150, seededRandom(8403), '#c2d9cb'),
      speckled: makeMaterialTexture('#d3b184', '#5f3926', 1750, seededRandom(2971), '#f0d3aa')
    };
    const plinthTexture = makeMaterialTexture('#7e563c', '#35251c', 1800, random, '#d7b78e');
    Object.values(shellTextures).forEach(texture => { texture.colorSpace = THREE.SRGBColorSpace; });
    plinthTexture.colorSpace = THREE.SRGBColorSpace;

    const eggGeometry = makeEggGeometry();
    const initialSpecimen = shellTextures[hero.dataset.specimen] ? hero.dataset.specimen : 'brown';
    const eggMaterial = new THREE.MeshStandardMaterial({ map: shellTextures[initialSpecimen], color: 0xffffff, roughness: 0.72, metalness: 0.01 });
    const egg = new THREE.Mesh(eggGeometry, eggMaterial);
    egg.position.set(0, 0.76, 0);
    egg.rotation.z = -0.035;
    egg.castShadow = true;
    egg.receiveShadow = true;
    scene.add(egg);

    const plinthMaterial = new THREE.MeshStandardMaterial({ map: plinthTexture, color: 0xb88a68, roughness: 0.88, metalness: 0 });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 1.02, 96, 1, false), plinthMaterial);
    plinth.position.y = 0.1;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const plinthTop = new THREE.Mesh(
      new THREE.TorusGeometry(0.89, 0.16, 20, 96),
      new THREE.MeshStandardMaterial({ color: 0x5f3c2a, roughness: 1 })
    );
    plinthTop.rotation.x = Math.PI / 2;
    plinthTop.position.y = 0.64;
    plinthTop.receiveShadow = true;
    scene.add(plinthTop);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 18),
      new THREE.MeshStandardMaterial({ color: 0x8f9870, roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.42, -2);
    ground.receiveShadow = true;
    scene.add(ground);

    const grass = makeGrass(random);
    grass.position.y = -0.39;
    scene.add(grass);

    const coop = makeCoop();
    coop.position.set(3.4, -0.26, -3.4);
    coop.rotation.y = -0.2;
    scene.add(coop);

    const smallEggMaterial = new THREE.MeshStandardMaterial({ color: 0xe5d2b2, roughness: 0.8 });
    const smallEggLeft = new THREE.Mesh(eggGeometry, smallEggMaterial);
    smallEggLeft.scale.setScalar(0.42);
    smallEggLeft.position.set(-3.1, -0.18, -1.65);
    smallEggLeft.rotation.z = 0.18;
    smallEggLeft.castShadow = true;
    scene.add(smallEggLeft);

    const smallEggRight = new THREE.Mesh(eggGeometry, new THREE.MeshStandardMaterial({ color: 0x79a49a, roughness: 0.82 }));
    smallEggRight.scale.setScalar(0.34);
    smallEggRight.position.set(2.45, -0.22, -1.25);
    smallEggRight.rotation.z = -0.12;
    smallEggRight.castShadow = true;
    scene.add(smallEggRight);

    const hemisphere = new THREE.HemisphereLight(0xfff8e8, 0x4b553a, 2.15);
    scene.add(hemisphere);

    const sun = new THREE.DirectionalLight(0xffefca, 4.2);
    sun.position.set(-3.5, 7, 5.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -4;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0xb7d2d0, 1.3);
    rim.position.set(5, 3, -5);
    scene.add(rim);

    let targetX = 0;
    let targetY = 0.16;
    let currentX = 0;
    let currentY = 0.16;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    mount.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const bounds = mount.getBoundingClientRect();
      targetY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.78;
      targetX = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.22;
    });
    mount.addEventListener('pointerleave', () => { targetX = 0; targetY = 0.16; });
    window.addEventListener('eggpedia:specimen-change', event => {
      const texture = shellTextures[event.detail?.id];
      if (!texture) return;
      eggMaterial.map = texture;
      eggMaterial.needsUpdate = true;
    });

    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    new ResizeObserver(resize).observe(mount);
    resize();

    const startedAt = performance.now();
    const render = () => {
      const time = (performance.now() - startedAt) / 1000;
      currentX += (targetX - currentX) * 0.045;
      currentY += (targetY - currentY) * 0.045;
      egg.rotation.x = currentX;
      egg.rotation.y = currentY + (reduceMotion ? 0 : Math.sin(time * 0.34) * 0.045);
      egg.position.y = 0.76 + (reduceMotion ? 0 : Math.sin(time * 0.7) * 0.015);
      renderer.render(scene, camera);
      requestAnimationFrame(render);
    };
    render();
    hero.classList.add('is-three-ready');
  } catch (error) {
    console.warn('Eggpedia 3D scene fell back to the CSS specimen.', error);
  }
}

function makeEggGeometry() {
  const points = [];
  const height = 3.18;
  for (let step = 0; step <= 64; step += 1) {
    const t = step / 64;
    const body = Math.pow(Math.sin(Math.PI * t), 0.36 + 0.18 * t);
    const asymmetry = 1.11 - 0.28 * t + 0.025 * Math.sin(t * Math.PI * 2);
    points.push(new THREE.Vector2(body * asymmetry, t * height));
  }
  const geometry = new THREE.LatheGeometry(points, 128);
  geometry.computeVertexNormals();
  return geometry;
}

function makeMaterialTexture(base, dark, count, random, fleck = '#f0d8b5') {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 768;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, lighten(base, 18));
  gradient.addColorStop(0.48, base);
  gradient.addColorStop(1, darken(base, 15));
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let index = 0; index < count; index += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const radius = 0.35 + Math.pow(random(), 3) * 3.8;
    context.globalAlpha = 0.12 + random() * 0.4;
    context.fillStyle = random() > 0.82 ? fleck : dark;
    context.beginPath();
    context.ellipse(x, y, radius, radius * (0.45 + random()), random() * Math.PI, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.35, 1.35);
  texture.anisotropy = 4;
  return texture;
}

function makeGrass(random) {
  const positions = [];
  for (let index = 0; index < 820; index += 1) {
    const x = (random() - 0.5) * 17;
    const z = -0.2 - random() * 8;
    if (Math.abs(x) < 1.9 && z > -2.1) continue;
    const height = 0.12 + random() * 0.42;
    positions.push(x, 0, z, x + (random() - 0.5) * 0.08, height, z + (random() - 0.5) * 0.06);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: 0x5f6d49, transparent: true, opacity: 0.52 }));
}

function makeCoop() {
  const group = new THREE.Group();
  const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x8f4d36, roughness: 1 });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x3b3025, roughness: 1 });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.15, 1.25), wallMaterial);
  walls.position.y = 0.62;
  group.add(walls);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.28, 0.72, 4), darkMaterial);
  roof.position.y = 1.55;
  roof.rotation.y = Math.PI / 4;
  group.add(roof);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.72), darkMaterial);
  door.position.set(0, 0.45, 0.631);
  group.add(door);
  const ramp = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 1.05), new THREE.MeshStandardMaterial({ color: 0x8a6b4d, roughness: 1 }));
  ramp.rotation.x = -1.18;
  ramp.position.set(0, 0.03, 0.96);
  group.add(ramp);
  group.traverse(item => { if (item.isMesh) { item.castShadow = true; item.receiveShadow = true; } });
  return group;
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function lighten(hex, amount) { return shiftColor(hex, amount); }
function darken(hex, amount) { return shiftColor(hex, -amount); }
function shiftColor(hex, amount) {
  const value = parseInt(hex.slice(1), 16);
  const red = Math.max(0, Math.min(255, (value >> 16) + amount));
  const green = Math.max(0, Math.min(255, ((value >> 8) & 255) + amount));
  const blue = Math.max(0, Math.min(255, (value & 255) + amount));
  return `rgb(${red}, ${green}, ${blue})`;
}
