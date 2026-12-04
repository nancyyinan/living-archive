import * as THREE from './vendor/three.module.js';

const TAU = Math.PI * 2;
const STEP = TAU / 6;
const RADIUS = 15.5;
const HEIGHT = 20.8;
// The order is the visitor's route. Geography stays fixed across visits.
const stations = [
  [-42, 54], [6, -13], [63, 33], [101, -38],
  [182, 8], [225, 50], [287, -29]
].map(([longitude, latitude]) => ({
  angle: THREE.MathUtils.degToRad(longitude), latitude: THREE.MathUtils.degToRad(latitude)
}));
// Each room's local Y follows the egg's surface normal. Local -Z is the
// eastward tangent, keeping the hanging posters upright in each room.
function surface(angle, latitude, point) {
  const s = Math.sin(latitude), c = Math.cos(latitude);
  const r = RADIUS * c * (1 - .15 * s);
  return point.set(r * Math.sin(angle), HEIGHT * s, r * Math.cos(angle));
}
const origin = new THREE.Vector3(), normal = new THREE.Vector3();
const back = new THREE.Vector3(), right = new THREE.Vector3();
const basis = new THREE.Matrix4();
function frame(angle, latitude) {
  surface(angle, latitude, origin);
  const s = Math.sin(latitude), c = Math.cos(latitude);
  const slope = RADIUS * (s * (1 - .15 * s) + .15 * c * c);
  normal.set(HEIGHT * c * Math.sin(angle), slope, HEIGHT * c * Math.cos(angle)).normalize();
  back.set(-Math.cos(angle), 0, Math.sin(angle));
  right.crossVectors(normal, back);
  basis.makeBasis(right,normal,back);
}
export function createEggWorld(scene) {
  const profile = Array.from({length:97}, (_,i) => {
    const p = surface(0, (i/96 - .5)*Math.PI, new THREE.Vector3());
    return new THREE.Vector2(p.z,p.y);
  });
  const grain = document.createElement('canvas');
  grain.width = 1024; grain.height = 512;
  const ink = grain.getContext('2d');
  ink.fillStyle = '#eee6d5'; ink.fillRect(0,0,1024,512);
  let seed = 1923;
  const sample = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  for(let i=0;i<23000;i++){
    const x=sample()*1024,y=sample()*512,r=.25+sample()**4*1.65;
    ink.fillStyle = 'rgba(81,53,25,' + (.09+sample()*.32) + ')';
    ink.beginPath(); ink.ellipse(x,y,r,r*.73,0,0,TAU); ink.fill();
  }
  const texture = new THREE.CanvasTexture(grain);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  const localShell = new THREE.Color(0x434238), wholeShell = new THREE.Color(0xc3a56e);
  const shell = new THREE.Mesh(new THREE.LatheGeometry(profile,144), new THREE.MeshStandardMaterial({
    color:localShell, map:texture, roughness:.77, metalness:.17, emissive:0x242419, emissiveIntensity:.52
  }));
  shell.receiveShadow = true;
  scene.add(shell);
  const gridPoints = [];
  function appendLine(points, output) {
    let last;
    for (const [angle,lat] of points) {
      const vertex = surface(angle,lat,new THREE.Vector3()).multiplyScalar(1.002);
      if (last) output.push(last,vertex);
      last = vertex;
    }
  }
  for (let i=0;i<72;i++) appendLine(Array.from({length:65},(_,j)=>[i*TAU/72,(j/64-.5)*Math.PI]),gridPoints);
  for (let i=-14;i<=14;i++) appendLine(Array.from({length:145},(_,j)=>[j*TAU/144,i*Math.PI/32]),gridPoints);
  function lines(points,color,opacity) {
    return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color,transparent:true,opacity}));
  }
  shell.add(lines(gridPoints,0xc6bb76,.19));
  let angle = stations[0].angle, latitude = stations[0].latitude;
  let destination = angle, destinationLatitude = latitude, wide = 0, overview = false;
  let fromAngle = angle, fromLatitude = latitude, progress = 1, duration = 1;
  const eye = new THREE.Vector3(), aim = new THREE.Vector3(), wideEye = new THREE.Vector3();
  const cameraUp = new THREE.Vector3(), pole = new THREE.Vector3(0,1,0), centre = new THREE.Vector3();
  let orbitYaw = 0, orbitPitch = .27;
  const closeOrbit = new THREE.Spherical(), farOrbit = new THREE.Spherical();
  function orbit(dx,dy){
    orbitYaw -= dx*.008;
    orbitPitch = THREE.MathUtils.clamp(orbitPitch + dy*.006,-1.08,1.08);
  }
  function anchor(room, group) {
    frame(stations[room].angle,stations[room].latitude);
    group.position.copy(origin).addScaledVector(normal,.53);
    group.quaternion.setFromRotationMatrix(basis);
    scene.add(group);
  }
  function travel(room, direction = 0) {
    const delta = THREE.MathUtils.euclideanModulo(stations[room].angle-destination,TAU);
    let turn = delta > Math.PI ? delta - TAU : delta;
    if (direction > 0 && turn < -1e-8) turn += TAU;
    if (direction < 0 && turn > 1e-8) turn -= TAU;
    fromAngle = angle;
    fromLatitude = latitude;
    progress = 0;
    destination += turn;
    destinationLatitude = stations[room].latitude;
    duration = .7 + .26 * Math.min(3,Math.hypot(destination-angle,destinationLatitude-latitude)/STEP);
    overview = false;
  }
  function update(camera, dt, reduced, lookX, lookY) {
    const blend = reduced ? 1 : -Math.expm1(-dt*4.8);
    progress = reduced ? 1 : Math.min(1,progress+dt/duration);
    const ease = progress*progress*(3-2*progress);
    angle = THREE.MathUtils.lerp(fromAngle,destination,ease);
    latitude = THREE.MathUtils.lerp(fromLatitude,destinationLatitude,ease);
    wide += (Number(overview)-wide)*blend;
    frame(angle,latitude);
    eye.copy(origin).addScaledVector(normal,3.65).addScaledVector(back,8.8).addScaledVector(right,lookX*.36);
    aim.copy(origin).addScaledVector(normal,2.15+lookY*.5).addScaledVector(right,lookX*.9);
    const distance = 35 / (Math.tan(THREE.MathUtils.degToRad(camera.fov*.5))*Math.min(1,camera.aspect));
    shell.material.color.copy(localShell).lerp(wholeShell,wide);
    closeOrbit.setFromVector3(eye);
    farOrbit.set(distance, Math.PI/2-orbitPitch,angle-.49+orbitYaw);
    const yawDelta = THREE.MathUtils.euclideanModulo(farOrbit.theta-closeOrbit.theta+Math.PI,TAU)-Math.PI;
    wideEye.setFromSphericalCoords(
      THREE.MathUtils.lerp(closeOrbit.radius,farOrbit.radius,wide),
      THREE.MathUtils.lerp(closeOrbit.phi,farOrbit.phi,wide),
      closeOrbit.theta+yawDelta*wide
    );
    camera.position.copy(wideEye);
    cameraUp.copy(normal).lerp(pole,wide).normalize();
    camera.up.copy(cameraUp);
    camera.lookAt(aim.lerp(centre,wide));
  }
  return {anchor,travel,update,shell,orbit,setOverview(value){
    if(value && !overview){orbitYaw=0;orbitPitch=.27;}
    overview=value;
  }};
}
