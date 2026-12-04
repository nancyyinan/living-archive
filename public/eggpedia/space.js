import * as THREE from './vendor/three.module.js';
import {createEggWorld} from './egg-world.js';
import {makeWallPoster, createPosterReader, studyPair} from './posters.js';
import {makeSpecimen} from './specimens.js';
import {researchByRoom} from './research.js';

// Research in the posters and notes grounds the exhibition. The allocation is a design scenario.
const film = ['Haugeneder and Sanders · go to work on an egg', 'https://juliahaugeneder.com/work/go-to-work-on-an-egg/'];
const fraser = ['Nancy Fraser · Contradictions of Capital and Care', 'https://newleftreview.org/issues/ii100/articles/nancy-fraser-contradictions-of-capital-and-care'];
const mead = ['Joel Mead · Dried Eggs, Gender and Domesticity', 'https://doi.org/10.1111/1468-0424.70056'];
const ROOMS = [
  {name:'Who covers breakfast?', system:'Entrance', question:'How does capitalism organize the work we do for one another?',
   body:['My proposition is that a society organized through exploitation can only shift exploitation elsewhere. Ending it requires changing the terms on which people work.'],
   evidence:[['Exhibition scenario','An employer adds breakfast for an early shift and budgets no extra paid prep time. Follow the labor wherever you assign it.']], sources:[film,fraser]},
  {name:'Who takes the extra prep?', system:'Ration', question:'Who provides the breakfast that the budget leaves out?',
   body:['The workplace needs its early shift fed. Its budget adds no paid preparation time. Give the task to a household cook or fit it into an existing canteen shift. The household gives up unpaid time. The canteen worker has more to do in the hours already paid for.'],
   evidence:[['On the shelf','The ration token models a supply limit. The allocation buttons assign labor in the exhibition scenario.'],['Historical comparison','In wartime Britain a ration entitlement determined what a family could claim. Someone still had to turn the allocation into meals.']],sources:[fraser]},
  {name:'Whose clock is running?', system:'Labor', question:'Whose time does the working day count?',
   body:['“Go to work on an egg” pictures a worker setting off after breakfast. In a 1964 egg advert Sheila stays in bed and her husband gets breakfast. Changing the cook makes a familiar division of labor visible.'],
   evidence:[['The conveyor','Speed it up and compare the pressure on the breakfast cook with the start time of the people being fed.']],sources:[film]},
  {name:'What does the scale count?', system:'Market', question:'Which parts of breakfast can the buyer put a price on?',
   body:['A packer weighs an egg to put it in a market category. The person who must turn a purchase into enough portions faces a different calculation.'],
   evidence:[['The scale','A Class A egg moves from medium to large at 63 grams. That grade travels with the carton. Time spent finding an affordable substitute seldom does.']],sources:[]},
  {name:'Who gets the minutes saved?', system:'Plastic', question:'Which part of breakfast does the cooker take over?',
   body:['A device can shorten cooking time. Someone still checks supplies, loads it, takes the food out and washes it. Follow those tasks to the person already responsible for breakfast.'],
   evidence:[['The cooker','The Smithsonian documents a microwave egg cooker from Julia Child’s kitchen. Its instructions time the egg in seconds.']],sources:[['Smithsonian · Microwave Egg Cooker','https://www.americanhistory.si.edu/collections/object/nmah_905748']]},
  {name:'Where the work lands', system:'Care', question:'What changes when you give the same job to somebody else?',
   body:['Light the windows. Someone anticipates what is needed, chooses among options and checks that a meal reaches the table. In this scenario you can move that obligation between the home and the canteen. Observe what happens to the paid hours in the budget.'],
   evidence:[['Cognitive labor','Allison Daminger identifies anticipating needs, finding options, deciding and monitoring as dimensions of household labor.'],['Social reproduction','Nancy Fraser describes how paid production depends on care work and can undermine the conditions that sustain it.']],sources:[fraser,['Allison Daminger · The Cognitive Dimension of Household Labor','https://doi.org/10.1177/0003122419859007']]},
  {name:'Who can challenge the terms?', system:'Evidence', question:'What happens when the person absorbing a cut speaks in public?',
   body:['In 1946 Britain announced that American dried egg shipments would stop to save dollars. Mrs Berry Perkins, a grandmother with three grandchildren to feed, protested in a London cinema about the priority given to American films.'],
   evidence:[['An objection on record','Joel Mead records her protest. Perkins made the effects of a public spending decision visible from the kitchen.'],['At the table','Rearranging a record can make a burden public. Proceed to Ration to see which budget rule still governs your next shift.']],sources:[mead,film]}
];
ROOMS.forEach((room,index) => {room.number = index ? 'Room ' + index + ' of 6' : 'Entrance';});

const accountReadings = [
  null, null,
  ['The early shift clocks in after breakfast. The cook at home started earlier, unpaid.', 'The early shift clocks in after breakfast. The canteen worker fits extra prep into the same shift.'],
  ['The shop weighs the egg. Finding a meal that fits the household budget takes the cook’s time.', 'The buyer prices the eggs. The canteen worker still has to portion them for the whole shift.'],
  ['The cooker shortens cooking time. The household cook still stocks and cleans it.', 'The cooker shortens cooking time. The canteen worker still stocks and cleans it on shift.'],
  ['The household cook gives up unpaid time. Reassign breakfast and watch where that demand goes.', 'The canteen worker must do more in the same hours. Reassign breakfast and watch where that demand goes.'],
  ['The household cook still owes the prep. In 1946, Mrs Perkins brought a food cut out of the kitchen and into a public protest.', 'The canteen still owes the prep. At the table, a 1946 protest asks who has a say in a food budget.']
];
let assignee = null;
let priorAssignee = null;
const cookNames = {home:'Household cook', canteen:'Canteen worker'};
function updateAccount() {
  const panel = get('work-account');
  panel.hidden = !entered || overview || currentRoom === 0;
  if (panel.hidden) return;
  const choosing = currentRoom === 1 || currentRoom === 5;
  get('account-options').hidden = !choosing;
  panel.querySelectorAll('[data-assignee]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.assignee === assignee));
  });
  const name = cookNames[assignee];
  let heading = name ? 'Assigned to ' + name.toLowerCase() : 'Breakfast prep unassigned';
  let copy;
  if (currentRoom === 1) {
    heading = loopCount > 1 ? 'Next shift · same budget' : 'Scenario · the early shift';
    const situation = loopCount > 1
      ? (priorAssignee ? 'Last shift: ' + cookNames[priorAssignee].toLowerCase() + '. ' : 'Last shift: unassigned. ') + 'Breakfast is due again. No extra hours funded.'
      : 'The workplace adds breakfast with no extra paid prep time. Who covers it?';
    copy = situation + (assignee === 'home' ? ' The cook gives unpaid time.' : assignee === 'canteen' ? ' The canteen fits it into the existing shift.' : '');
  } else {
    copy = assignee ? accountReadings[currentRoom][assignee === 'home' ? 0 : 1] : ROOMS[currentRoom].question;
    if (currentRoom === 6 && archiveSpread) {
      heading = 'London · February 1946';
      copy = 'Mrs Berry Perkins protested the cut to dried egg imports. Her three grandchildren still needed feeding. Open room notes for Joel Mead’s account.';
    }
  }
  get('account-heading').textContent = heading;
  get('account-reading').textContent = copy;
}
const ROOM_ACTIONS = [
  ['egg-entrance', 'Examine the shell'],
  ['ration-token', 'Spend the ration token'],
  ['labor-clock', 'Accelerate the clock'],
  ['market-scale', 'Tip the market scale'],
  ['plastic-cooker', 'Open the plastic cooker'],
  ['care-houses', 'Reveal hidden care work'],
  ['archive-table', 'Open the protest record']
];

const mount = document.querySelector('#world');
const app = document.querySelector('#space-app');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


let currentRoom = 0;
let overview = false;

let entered = false;
let entranceNeedsRender = true;
let pointerDown = false;
let pointerMoved = false;
let pointerStart = { x: 0, y: 0 };
let lookOffsetX = 0;
let lookOffsetY = 0;
let targetLookOffsetX = 0;
let targetLookOffsetY = 0;
let wheelLock = false;
let rationScarce = false;
let laborFast = false;
let marketTilt = false;
let cookerClosed = true;
let careVisible = false;
let archiveSpread = false;
let loopCount = 0;


const suspension = [];
const installations = [];
const wallPairs = [];
const interactiveMeshes = [];
const conveyorEggs = [];
const rationEggs = [];
const careWindows = [];
const careLabels = [];
const archivePapers = [];


const pointer = new THREE.Vector2(10, 10);
const raycaster = new THREE.Raycaster();

let clockHands;
let scaleBeam;
let cookerShell;
let cookerEgg;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x15150f);
scene.fog = new THREE.FogExp2(0x15150f, .009);

const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 160);
camera.position.set(0, 2.35, 10.4);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
mount.appendChild(renderer.domElement);

const eggGeometry = makeEggGeometry();
const shellMaterial = new THREE.MeshStandardMaterial({ color: 0xe2bc73, roughness: .78, metalness: 0 });
const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x24231c, roughness: .92 });
const woodMaterial = new THREE.MeshStandardMaterial({ color: 0x6d4934, roughness: .9 });
const acidMaterial = new THREE.MeshStandardMaterial({ color: 0xf0d92e, roughness: .7, emissive: 0x5e5105, emissiveIntensity: .16 });
const paperMaterial = new THREE.MeshStandardMaterial({ color: 0xf0ead2, roughness: 1, side: THREE.DoubleSide });

const reader = createPosterReader(ROOMS.map(room => room.name));
const world = createEggWorld(scene);
const builders = [buildEntrance,buildRationRoom,buildLaborRoom,buildMarketRoom,buildPlasticRoom,buildCareRoom,buildEvidenceRoom];
const steel = new THREE.MeshStandardMaterial({color:0x645d42,roughness:.68,metalness:.33});
const platformGeometry = new THREE.CylinderGeometry(4.9,4.62,.19,64);
const decking = new THREE.MeshStandardMaterial({color:0x303026,roughness:.55,metalness:.2});
const platformTop = -.485;
// A repeated doorway beyond the hanging sheets gives every room the same way forward.
const passageFrame = new THREE.BoxGeometry(2.12, 4.84, .18);
const passageFace = new THREE.PlaneGeometry(1.94, 4.66);
const passageLight = new THREE.MeshBasicMaterial({ color: 0x9b8958 });
const passageDark = new THREE.MeshBasicMaterial({ color: 0x202019 });
builders.forEach((build,room) => {
  const firstChild = scene.children.length;
  const firstHit = interactiveMeshes.length;
  build(0);
  const installation = new THREE.Group();
  scene.children.slice(firstChild).forEach(part => installation.add(part));
  installations.push(installation);
  const gallery = new THREE.Group();
  gallery.add(installation);
  const platform = new THREE.Mesh(platformGeometry,decking);
  platform.position.y = platformTop - platformGeometry.parameters.height / 2;
  platform.receiveShadow = true;
  gallery.add(platform);
  const jamb = new THREE.Mesh(passageFrame, passageLight);
  jamb.position.set(0, 2.52, -6.12);
  const passage = new THREE.Mesh(passageFace, passageDark);
  passage.position.z = .095;
  jamb.add(passage);
  gallery.add(jamb);
  makeInteractive(jamb, 'passage');
  makeInteractive(passage, 'passage');
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(13.5,.09,.09),steel);
  crossbar.position.set(0,6.25,-2.1);
  gallery.add(crossbar);
  [-6.36,6.36].forEach(x => {
    gallery.add(makeCord(new THREE.Vector3(x,6.25,-2.1),new THREE.Vector3(x,-1.25,-1.78),0x89816b));
  });
  const sheets = [];
  for (const research of [false,true]) {
    for (const side of [0,1]) {
      const support = new THREE.Group();
      const sheet = makeWallPoster(room,side,research);
      support.add(sheet);
      const id = (research ? 'research-' : 'poster-') + side;
      sheet.traverse(part => {if(part.isMesh) makeInteractive(part,id);});
      for (const x of [-1.4,1.4]) {
        const cord = makeCord(new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0),0xb8ac80);
        gallery.add(cord);
        suspension.push({support,x,cord});
      }
      gallery.add(support);
      sheets.push(support);
    }
  }
  wallPairs.push(sheets);
  const lamp = new THREE.PointLight(0xffe888,15,15,2);
  lamp.position.set(-1.6,4.9,2.4);
  gallery.add(lamp);
  interactiveMeshes.slice(firstHit).forEach(part => {part.userData.room = room;});
  world.anchor(room,gallery);

});
scene.add(new THREE.AmbientLight(0xfff5ce,1.45));
const key = new THREE.DirectionalLight(0xffe7a0,2.1);
key.position.set(12,22,28);
scene.add(key);
const fill = new THREE.DirectionalLight(0xe6eaff,1.3);
fill.position.set(-22,-15,-28);
scene.add(fill);

function buildEntrance(z) {
  const egg = makeEgg(shellMaterial,.72);
  egg.position.set(0, 1.38, z);
  egg.castShadow = true;
  scene.add(egg);
  makeInteractive(egg,'egg-entrance');

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, .75, 64), woodMaterial);
  plinth.position.set(0, -.2, z);
  plinth.castShadow = true;
  scene.add(plinth);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.97, .12, 18, 72), acidMaterial);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, .22, z);
  scene.add(ring);
}

function buildRationRoom(z) {

  const shelf = new THREE.Group();
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0x454137, roughness: .86 });
  [-.35, 1.1, 2.55].forEach(y => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(5.7, .14, 1.15), shelfMat);
    board.position.y = y;
    board.castShadow = true;
    shelf.add(board);
  });
  [-2.75, 2.75].forEach(x => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(.16, 3.4, 1.15), shelfMat);
    side.position.set(x, 1.1, 0);
    shelf.add(side);
  });
  shelf.position.set(.5, -.15, z);
  scene.add(shelf);

  for (let index = 0; index < 12; index += 1) {
    const egg = makeEgg(shellMaterial, .26);
    const level = Math.floor(index / 4);
    egg.position.set(-1.65 + (index % 4) * 1.05, .0 + level * 1.45, z + .12);
    egg.rotation.z = (index % 3 - 1) * .08;
    egg.castShadow = true;
    rationEggs.push(egg);
    scene.add(egg);
    makeInteractive(egg,'ration-token');
  }

  const token = new THREE.Mesh(new THREE.CylinderGeometry(.37, .37, .085, 48), new THREE.MeshStandardMaterial({color:0xb38735,roughness:.46,metalness:.32}));
  token.rotation.x = Math.PI / 2;
  token.position.set(-2.25, 1.46, z + .74);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.302,.023,8,48), acidMaterial);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = .049;
  token.add(rim);
  const stamp = new THREE.Mesh(new THREE.SphereGeometry(1,18,12),acidMaterial);
  stamp.scale.set(.105,.028,.155);
  stamp.position.y = .05;
  token.add(stamp);
  scene.add(token);
  makeInteractive(token, 'ration-token');
}

function buildLaborRoom(z) {

  const conveyor = new THREE.Group();
  const belt = new THREE.Mesh(new THREE.BoxGeometry(7.4, .24, 1.5), new THREE.MeshStandardMaterial({ color: 0x302e29, roughness: .66, metalness: .24 }));
  belt.position.y = .35;
  conveyor.add(belt);
  for (let x = -3.4; x <= 3.4; x += .85) {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,1.54,16), new THREE.MeshStandardMaterial({ color: 0x827b66, metalness: .45, roughness: .42 }));
    roller.rotation.x = Math.PI / 2;
    roller.position.set(x,.51,0);
    conveyor.add(roller);
  }
  [-3.2, 3.2].forEach(x => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(.18,1.5,.18), darkMaterial);
    leg.position.set(x,-.35,0);
    conveyor.add(leg);
  });
  conveyor.position.set(0,-.12,z);
  scene.add(conveyor);

  for (let index = 0; index < 7; index += 1) {
    const egg = makeEgg(shellMaterial.clone(), .3);
    egg.position.set(-3.1 + index * 1.02, .7, z);
    egg.castShadow = true;
    egg.userData.conveyorOffset = index * 1.02;
    conveyorEggs.push(egg);
    scene.add(egg);
    makeInteractive(egg,'labor-clock');
  }

  const clock = makeClock();
  clock.position.set(3.4, 3.1, z - .2);
  clock.rotation.y = -.16;
  scene.add(clock);
  const clockHit = new THREE.Mesh(new THREE.CircleGeometry(1.28, 48), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide }));
  clockHit.position.set(3.4, 3.1, z + .02);
  scene.add(clockHit);
  makeInteractive(clockHit, 'labor-clock');
}

function buildMarketRoom(z) {

  const scale = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.5,.42,48), woodMaterial);
  base.position.y = -.31;
  scale.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,3.3,20), darkMaterial);
  pole.position.y = 1.35;
  scale.add(pole);
  scaleBeam = new THREE.Group();
  const beam = new THREE.Mesh(new THREE.BoxGeometry(5.8,.18,.22), acidMaterial);
  scaleBeam.add(beam);
  [-2.3,2.3].forEach((x, sideIndex) => {
    const cordA = makeCord(new THREE.Vector3(x,.0,0), new THREE.Vector3(x-.42,-1.15,0), 0xaaa17d);
    const cordB = makeCord(new THREE.Vector3(x,.0,0), new THREE.Vector3(x+.42,-1.15,0), 0xaaa17d);
    scaleBeam.add(cordA, cordB);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(.82,.58,.14,40), new THREE.MeshStandardMaterial({ color: 0x8a826e, metalness: .45, roughness: .46 }));
    pan.position.set(x,-1.2,0);
    scaleBeam.add(pan);
    if (sideIndex === 0) {
      const egg = makeEgg(shellMaterial.clone(), .44);
      egg.position.set(x,-.82,0);
      scaleBeam.add(egg);
      makeInteractive(egg,'market-scale');
    } else {
      for (let i = 0; i < 3; i += 1) {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.1,32), acidMaterial);
        coin.rotation.x = Math.PI / 2;
        coin.position.set(x + (i-1)*.28,-.98 + Math.abs(i-1)*.08,.1);
        scaleBeam.add(coin);
      }
    }
  });
  scaleBeam.position.y = 2.55;
  scale.add(scaleBeam);
  scale.position.set(0,-.05,z);
  scene.add(scale);
  makeInteractive(beam, 'market-scale');


}

function buildPlasticRoom(z) {

  cookerEgg = makeEgg(shellMaterial.clone(), .92);
  cookerEgg.position.set(0,.1,z);
  cookerEgg.castShadow = true;
  scene.add(cookerEgg);
  makeInteractive(cookerEgg,'plastic-cooker');

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe35c, transparent: true, opacity: .34, roughness: .12, metalness: 0,
    clearcoat: .65, side: THREE.DoubleSide, depthWrite: false
  });
  cookerShell = new THREE.Mesh(new THREE.SphereGeometry(1.7,64,40),shellMat);
  cookerShell.scale.set(.92,1.25,.92);
  cookerShell.position.set(0,.8,z);
  scene.add(cookerShell);
  makeInteractive(cookerShell,'plastic-cooker');

  const hinge = new THREE.Mesh(new THREE.TorusGeometry(1.55,.06,14,72),new THREE.MeshStandardMaterial({color:0xd04d25,roughness:.5}));
  hinge.rotation.x = Math.PI/2;
  hinge.position.set(0,.72,z);
  scene.add(hinge);

}

function buildCareRoom(z) {

  const houses = new THREE.Group();
  for (let index=0; index<5; index+=1) {
    const house = makeHouse(index);
    house.position.set((index-2)*1.55,platformTop,(index%2)*-.35);
    houses.add(house);
  }
  houses.position.set(0,0,z);
  scene.add(houses);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(8,3.4,2),new THREE.MeshBasicMaterial({transparent:true,opacity:0}));
  hit.position.set(0,1.1,z);
  scene.add(hit);
  makeInteractive(hit,'care-houses');

  [0,1].forEach(side => {
    const dish = makeSpecimen(5,side);
    dish.scale.multiplyScalar(.63);
    const bottom = new THREE.Box3().setFromObject(dish,true).min.y;
    dish.position.set(side ? 1.25 : -1.25, platformTop - bottom, z + 1.68);
    scene.add(dish);
    dish.traverse(part => {if (part.isMesh) makeInteractive(part,'research-' + side);});
  });
  ['plan','store','cook','feed','clean','repeat'].forEach((label,index) => {
    const sprite = makeTextSprite(label.toUpperCase(),'#efe7c8','#2d2b21',.9,.27);
    const angle = (index/6)*Math.PI*2;
    sprite.position.set(Math.cos(angle)*3.2,1.8+Math.sin(angle)*.55,z+.75);
    sprite.material.opacity = 0;
    sprite.material.transparent = true;
    careLabels.push(sprite);
    scene.add(sprite);

  });
}

function buildEvidenceRoom(z) {

  const table = new THREE.Mesh(new THREE.BoxGeometry(7.4,.28,3.8),woodMaterial);
  table.position.set(0,.65,z);
  table.castShadow = true;
  table.receiveShadow = true;
  scene.add(table);
  makeInteractive(table,'archive-table');
  [-3.1,3.1].forEach(x => [-1.35,1.35].forEach(offsetZ => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(.25,2.3,.25),darkMaterial);
    leg.position.set(x,-.45,z+offsetZ);
    scene.add(leg);
  }));

  [0,1].forEach(side => {
    const artifact = makeSpecimen(6,side);
    artifact.scale.multiplyScalar(.83);
    const floor = new THREE.Box3().setFromObject(artifact,true).min.y;
    artifact.position.set(side ? 1.65 : -1.65,.82 - floor,z + .79);
    scene.add(artifact);
    artifact.traverse(part => {if (part.isMesh) makeInteractive(part,'research-' + side);});
  });
  const labels = ['RATION','LABOR','PRICE','PLASTIC','CARE','GRADE'];
  labels.forEach((label,index) => {
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.28,.78),paperMaterial.clone());
    const col = index%3;
    const row = Math.floor(index/3);
    paper.rotation.x = -Math.PI/2;
    paper.rotation.z = (index%2?-.08:.06);
    paper.position.set(-2.1+col*2.1,.81,z-1.05+row*1.05);
    paper.userData.home = paper.position.clone();
    paper.userData.spread = new THREE.Vector3((col-1)*.7,.2+index*.025,(row-1)*.55);
    archivePapers.push(paper);
    scene.add(paper);
    const text = makeTextSprite(label,'#28271f','#eee7cf',.9,.28);
    // Parent labels to their sheets so they travel with the archive.
    text.position.set(0,0,.025);
    paper.add(text);
  });

}

function makeEgg(material,scale=1) {
  const egg=new THREE.Mesh(eggGeometry,material);
  egg.scale.setScalar(scale);
  return egg;
}

function makeEggGeometry() {
  const points=[];const height=3.18;
  for(let step=0;step<=40;step+=1){
    const t=step/40;
    const body=Math.sqrt(Math.max(0,1-(2*t-1)**2));
    const asymmetry=1.11-.28*t+.025*Math.sin(t*Math.PI*2);
    points.push(new THREE.Vector2(body*asymmetry,t*height));
  }
  const geometry=new THREE.LatheGeometry(points,56);
  geometry.translate(0,-height/2,0);
  return geometry;
}

function makeClock() {
  const group=new THREE.Group();
  const face=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,.18,64),new THREE.MeshStandardMaterial({color:0xe9e2c9,roughness:.65}));
  face.rotation.x=Math.PI/2;
  group.add(face);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(1.24,.065,12,64),darkMaterial);
  rim.position.z=.11;
  group.add(rim);
  for(let i=0;i<12;i+=1){
    const mark=new THREE.Mesh(new THREE.BoxGeometry(i%3===0?.06:.035,i%3===0?.24:.14,.025),darkMaterial);
    const angle=(i/12)*Math.PI*2;
    mark.position.set(Math.sin(angle)*1.02,Math.cos(angle)*1.02,.14);
    mark.rotation.z=-angle;
    group.add(mark);
  }
  const hour=new THREE.Mesh(new THREE.BoxGeometry(.08,.66,.04),darkMaterial);
  hour.geometry.translate(0,.28,0);
  hour.position.z=.18;
  const minute=new THREE.Mesh(new THREE.BoxGeometry(.05,.96,.035),acidMaterial);
  minute.geometry.translate(0,.42,0);
  minute.position.z=.2;
  group.add(hour,minute);
  clockHands={hour,minute};
  return group;
}

function makeHouse(index) {
  const group=new THREE.Group();
  const wall=new THREE.Mesh(new THREE.BoxGeometry(1.42,1.7,1.35),new THREE.MeshStandardMaterial({color:index%2?0x7c513e:0x65544a,roughness:.92}));
  wall.position.y=.85;
  group.add(wall);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(1.02,.72,4),darkMaterial);
  roof.rotation.y=Math.PI/4;
  roof.position.y=2.05;
  group.add(roof);
  const door=new THREE.Mesh(new THREE.PlaneGeometry(.34,.76),new THREE.MeshStandardMaterial({color:0x2d2921}));
  door.position.set(0,.42,.681);
  group.add(door);
  [-.38,.38].forEach(x=>[.72,1.28].forEach(y=>{
    const material=new THREE.MeshStandardMaterial({color:0x37362c,emissive:0x000000,emissiveIntensity:0});
    const windowMesh=new THREE.Mesh(new THREE.PlaneGeometry(.28,.28),material);
    windowMesh.position.set(x,y,.686);
    careWindows.push(windowMesh);
    group.add(windowMesh);
  }));
  return group;
}

function makeCord(start,end,color) {
  const direction=end.clone().sub(start);
  const length=direction.length();
  const geometry=new THREE.CylinderGeometry(.008,.008,length,6);
  const material=new THREE.MeshBasicMaterial({color});
  const cylinder=new THREE.Mesh(geometry,material);
  cylinder.position.copy(start).add(end).multiplyScalar(.5);
  cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
  return cylinder;
}

function makeTextSprite(text,foreground,background,width,height) {
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
  const context=canvas.getContext('2d');context.fillStyle=background;context.fillRect(0,0,canvas.width,canvas.height);
  context.fillStyle=foreground;context.font='700 58px Arial';context.textAlign='center';context.textBaseline='middle';
  const lines=String(text).split('\n');lines.forEach((line,index)=>context.fillText(line,canvas.width/2,canvas.height/2+(index-(lines.length-1)/2)*68));
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const material=new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false});
  const sprite=new THREE.Sprite(material);sprite.scale.set(width,height,1);return sprite;
}

function makeInteractive(mesh,id) {
  mesh.userData.objectId = id;
  interactiveMeshes.push(mesh);
}

const get = id => document.getElementById(id);

const actionLabels = [
  null, 'Restore the shelf', 'Slow the clock', 'Rebalance the scale',
  'Close the plastic cooker', 'Dim the houses', 'Close the protest record'
];
function updateAction() {
  const switched = [false,rationScarce,laborFast,marketTilt,!cookerClosed,careVisible,archiveSpread][currentRoom];
  get('object-action-button').textContent = switched ? actionLabels[currentRoom] : ROOM_ACTIONS[currentRoom][1];
}
function setOverview(value) {
  overview = value;
  world.setOverview(value);
  get('world-view').setAttribute('aria-pressed',String(value));
  get('world-view').textContent = value ? 'Return to room' : 'View whole egg';
  updateAccount();
}
function goToRoom(index, direction = 0) {
  currentRoom = index;
  setOverview(false);
  world.travel(index,direction);
  targetLookOffsetX = targetLookOffsetY = 0;
  get('room-number').textContent = ROOMS[index].number;
  get('room-name').textContent = ROOMS[index].name;
  get('progress-label').textContent = ROOMS[index].name;
  get('progress-bar').style.width = (index / 6 * 100) + '%';
  get('loop-counter').textContent = 'LOOP ' + String(loopCount).padStart(2,'0');
  get('exhibit-index').open = false;
  document.querySelectorAll('[data-room]').forEach(button => {
    button.classList.toggle('is-active',Number(button.dataset.room) === index);
    if (Number(button.dataset.room) === index) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  const map = get('room-map');
  if (entered && map.scrollWidth > map.clientWidth) {
    const active = map.querySelector('[aria-current]');
    map.scrollTo({left:active.offsetLeft-(map.clientWidth-active.offsetWidth)/2,behavior:reduceMotion?'instant':'smooth'});
  }
  get('poster-links').replaceChildren(...studyPair(index).map((study,side) => {
    const button = document.createElement('button');
    button.textContent = study.title;
    button.onclick = () => reader.open(index,side);
    return button;
  }));
  get('research-links').replaceChildren(...researchByRoom[index].map((record,side) => {
    const button = document.createElement('button');
    button.textContent = record.title;
    button.onclick = () => reader.open(index,side,true);
    return button;
  }));
  get('action-status').textContent = '';
  updateAction();
}
function enterExperience() {
  entered = true;
  loopCount = 1;
  app.classList.add('has-entered');

  assignee = priorAssignee = null;
  goToRoom(1);
  get('room-map').querySelector('[aria-current]').focus({preventScroll:true});
}
function returnToEntrance() {
  entered = false;
  entranceNeedsRender = true;
  loopCount = 0;
  app.classList.remove('has-entered');

  goToRoom(0);
}
function openStory() {
  const room = ROOMS[currentRoom];
  get('story-system').textContent = room.system;
  get('story-title').textContent = room.name;
  get('story-question').textContent = room.question;
  get('story-body').innerHTML = room.body.map(copy => '<p>' + copy + '</p>').join('');
  get('story-evidence').innerHTML = '<dl>' + room.evidence.map(([name,copy]) => '<dt>' + name + '</dt><dd>' + copy + '</dd>').join('') + '</dl>';
  const sources = get('story-sources');
  sources.innerHTML = '<h3>Sources</h3>';
  [...researchByRoom[currentRoom].map(record => [record.source,record.url]), ...room.sources].forEach(([name,url]) => {
    if ([...sources.querySelectorAll('a')].some(link => link.getAttribute('href') === url)) return;
    const link = document.createElement('a');
    link.textContent = name; link.href = url; link.target = '_blank'; link.rel = 'noreferrer';
    sources.append(link);
  });
  get('story-panel').showModal();
}

function advanceRoom() {
  if (!entered) {enterExperience(); return;}
  if (currentRoom === 6) { priorAssignee = assignee; loopCount++; }
  goToRoom(currentRoom === 6 ? 1 : currentRoom + 1,1);
}
function retreatRoom() {
  if (!entered) return;
  goToRoom(currentRoom <= 1 ? 6 : currentRoom - 1,-1);
}

function activateObject(id, room = currentRoom) {
  if (id.startsWith('research-')) {reader.open(room,Number(id.slice(9)),true);return;}
  if (id.startsWith('poster-')) {reader.open(room, Number(id.slice(7))); return;}
  if (id === 'egg-entrance') {reader.open(0,0,true); return;}
  if(id==='ration-token'){
    rationScarce=!rationScarce;
    rationEggs.forEach((egg,index)=>{egg.visible=!rationScarce||index<3;});
    announceAction(rationScarce?'Purchase limit activated · 3 eggs remain':'Supply restored · 12 eggs visible');
  }
  if(id==='labor-clock'){
    laborFast=!laborFast;
    announceAction(laborFast?'Clock accelerated · productivity mode':'Clock slowed · domestic time');
  }
  if(id==='market-scale'){
    marketTilt=!marketTilt;
    announceAction(marketTilt?'Price outweighs the egg':'The egg outweighs price');
  }
  if(id==='plastic-cooker'){
    cookerClosed=!cookerClosed;
    announceAction(cookerClosed?'Plastic membrane closed':'Plastic membrane opened');
  }
  if(id==='care-houses'){
    careVisible=!careVisible;
    careWindows.forEach(windowMesh=>{
      windowMesh.material.color.set(careVisible?0xf0d92e:0x37362c);
      windowMesh.material.emissive.set(careVisible?0xd69e12:0x000000);
      windowMesh.material.emissiveIntensity=careVisible?1.2:0;
    });
    announceAction(careVisible?'Hidden work made visible':'Work returned behind the façade');
  }
  if(id==='archive-table'){
    archiveSpread=!archiveSpread;
    announceAction(archiveSpread?'Evidence dispersed · new relations appear':'Evidence gathered · one archive');
  }
  updateAction();
  updateAccount();
}

function announceAction(copy) {get('action-status').textContent = copy;}

function pick(event) {
  const rect = mount.getBoundingClientRect();
  pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
  raycaster.setFromCamera(pointer,camera);
  const targets = interactiveMeshes.filter(mesh => mesh.visible &&
    (mesh.userData.room === currentRoom || /^(poster|research)-/.test(mesh.userData.objectId)) &&
    !(overview && mesh.userData.objectId === 'passage'));
  const surfaceHit = raycaster.intersectObject(world.shell,false)[0];
  const hit = raycaster.intersectObjects(targets,false).find(item => !surfaceHit || item.distance < surfaceHit.distance);
  if (hit?.object.userData.objectId === 'passage') {
    const blockers = raycaster.intersectObject(installations[currentRoom],true);
    if (blockers.some(item => item.object.visible && item.object.isMesh && item.distance < hit.distance)) return;
  }
  return hit?.object;
}
let dragOrigin, lastDrag;
mount.addEventListener('pointerdown',event => {
  if (!entered || !event.isPrimary || event.button !== 0) return;
  pointerDown = true; pointerMoved = false;
  pointerStart = {x:event.clientX,y:event.clientY};
  lastDrag = pointerStart;
  dragOrigin = [targetLookOffsetX,targetLookOffsetY];
  mount.setPointerCapture(event.pointerId);
});
mount.addEventListener('pointermove',event => {
  if (!entered) return;
  if (!pointerDown) {mount.style.cursor = pick(event) ? 'pointer' : 'grab'; return;}
  const dx = event.clientX - pointerStart.x, dy = event.clientY - pointerStart.y;
  if (Math.hypot(dx,dy) > 6) pointerMoved = true;
  if (overview) {
    world.orbit(event.clientX-lastDrag.x,event.clientY-lastDrag.y);
    lastDrag = {x:event.clientX,y:event.clientY};
    return;
  }
  targetLookOffsetX = THREE.MathUtils.clamp(dragOrigin[0] - dx * .009,-2.6,2.6);
  targetLookOffsetY = THREE.MathUtils.clamp(dragOrigin[1] + dy * .007,-1,1);
});
mount.addEventListener('pointerup',event => {
  if (!pointerDown || !event.isPrimary) return;
  pointerDown = false;
  if (pointerMoved) return;
  const hit = pick(event);
  if (overview) {
    if (hit) goToRoom(hit.userData.room);
    return;
  }
  if (hit?.userData.objectId === 'passage') advanceRoom();
  else if (hit) activateObject(hit.userData.objectId,hit.userData.room);
});
mount.addEventListener('lostpointercapture',() => {pointerDown = false;});
mount.addEventListener('wheel',event => {
  if (!entered || Math.abs(event.deltaY) < 22) return;
  event.preventDefault();
  if (wheelLock) return;
  wheelLock = true;
  event.deltaY > 0 ? advanceRoom() : retreatRoom();
  setTimeout(() => {wheelLock = false;},720);
},{passive:false});

document.addEventListener('keydown',event => {
  if (!entered || document.querySelector('dialog[open]') || event.altKey || event.metaKey || event.ctrlKey) return;
  if (overview && ['ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault(); world.orbit(event.key==='ArrowLeft' ? -24 : 24,0);return;
  }
  if (['ArrowDown','PageDown'].includes(event.key)) {event.preventDefault();advanceRoom();}
  if (['ArrowUp','PageUp'].includes(event.key)) {event.preventDefault();retreatRoom();}
  if (event.key.toLowerCase() === 'i') openStory();
});
get('world-view').onclick = () => setOverview(!overview);
get('account-options').addEventListener('click', event => {
  const button = event.target.closest('[data-assignee]');
  if (!button) return;
  assignee = button.dataset.assignee;
  updateAccount();
});
get('enter-button').onclick = enterExperience;
get('brand-button').onclick = returnToEntrance;
get('about-button').onclick = () => get('field-guide').showModal();
get('room-notes-button').onclick = openStory;
get('object-action-button').onclick = () => activateObject(ROOM_ACTIONS[currentRoom][0]);
get('previous-room').onclick = retreatRoom;
get('next-room').onclick = advanceRoom;
document.querySelectorAll('[data-room]').forEach(button => {button.onclick = () => goToRoom(Number(button.dataset.room));});
document.querySelectorAll('dialog').forEach(dialog => {
  if (dialog.id === 'poster-reader') return;
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('click',event => {if (event.target === dialog) {
    const b = dialog.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();
  }});
});
function resize() {
  entranceNeedsRender = true;
  const width = mount.clientWidth, height = mount.clientHeight;
  const small = width <= 760;
  camera.aspect = width / height;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(.36, (small ? 4.8 : 7.05) / (9.7 * camera.aspect))));
  camera.updateProjectionMatrix();
  renderer.setSize(width,height,false);
  installations.forEach(installation => {
    installation.scale.setScalar(small ? .69 : 1);
    installation.position.y = platformTop * (1 - installation.scale.y);
  });
  wallPairs.forEach(sheets => sheets.forEach((sheet,index) => {
    const sign = index%2 ? 1 : -1;
    const rear = index >= 2;
    const halfWidth = rear ? (small ? 1.48 : 2.05) : (small ? 3.1 : 4.85);
    sheet.position.set(sign * halfWidth,
      (rear ? 3.9 : 2.85) + (small ? .55 : 0) + sign*.19,
      (rear ? -5.2 : -.85) + sign*.21);
    sheet.rotation.set(.015*sign,-sign*(rear ? .22 : .15),sign*(rear ? .037 : .014));
    sheet.scale.setScalar((rear ? .76 : 1) * (small ? .78 : 1));
  }));
  const axis = new THREE.Vector3(0,1,0);
  suspension.forEach(({support,x,cord}) => {
    support.updateMatrix();
    const tip = new THREE.Vector3(x,2.39,0).applyMatrix4(support.matrix);
    const clamp = new THREE.Vector3(tip.x*.92,6.25,-2.1);
    const direction = clamp.clone().sub(tip);
    cord.position.copy(tip).lerp(clamp,.5);
    cord.scale.y = direction.length();
    cord.quaternion.setFromUnitVectors(axis,direction.normalize());
  });
}
new ResizeObserver(resize).observe(mount);
goToRoom(0); resize();

const startTime=performance.now();
let lastFrame = startTime;
function render() {
  if (document.hidden || (!entered && !entranceNeedsRender) || document.querySelector('dialog[open]')) {requestAnimationFrame(render);return;}
  const now = performance.now();
  const time = (now - startTime) / 1000;
  const dt = Math.min((now-lastFrame)/1000,.1);
  lastFrame = now;
  lookOffsetX += (targetLookOffsetX-lookOffsetX)*(1-Math.exp(-dt*9));
  lookOffsetY += (targetLookOffsetY-lookOffsetY)*(1-Math.exp(-dt*9));
  world.update(camera,dt,reduceMotion || !entered,lookOffsetX,lookOffsetY);
  entranceNeedsRender = false;

  const speed=laborFast?2.6:.72;
  conveyorEggs.forEach((egg,index)=>{
    const cycle=((time*speed+egg.userData.conveyorOffset)%7.3)-3.65;
    egg.position.x=cycle;
    egg.rotation.z=Math.sin(time*speed*.55+index)*.19;
  });
  if(clockHands){clockHands.minute.rotation.z=-time*(laborFast?3.6:.42);clockHands.hour.rotation.z=-time*(laborFast?.52:.06);}
  if(scaleBeam) scaleBeam.rotation.z+=((marketTilt?-.16:.12)-scaleBeam.rotation.z)*.055;
  if(cookerShell){
    const targetScale=cookerClosed?1:1.34;
    const opacityTarget=cookerClosed?.34:.12;
    cookerShell.scale.x+=(.92*targetScale-cookerShell.scale.x)*.06;
    cookerShell.scale.y+=(1.25*targetScale-cookerShell.scale.y)*.06;
    cookerShell.scale.z+=(.92*targetScale-cookerShell.scale.z)*.06;
    cookerShell.material.opacity+=(opacityTarget-cookerShell.material.opacity)*.06;
    cookerShell.rotation.y=time*.12;
  }
  if(cookerEgg) cookerEgg.rotation.y=time*.16;
  careLabels.forEach((sprite,index)=>{
    const target=careVisible?1:0;
    sprite.material.opacity+=(target-sprite.material.opacity)*.08;
    sprite.position.y+=Math.sin(time*.9+index)*.0008;
  });
  archivePapers.forEach((object,index)=>{
    if(!object.userData.home) return;
    const target=object.userData.home.clone();
    if (archiveSpread) target.add(object.userData.spread);
    const rotationTarget=archiveSpread?(index%2?-.18:.14):0;
    object.position.lerp(target,.06);
    object.rotation.z+=(rotationTarget-object.rotation.z)*.05;
  });


  renderer.render(scene,camera);
  requestAnimationFrame(render);
}

render();
requestAnimationFrame(() => get('loading-screen').classList.add('is-hidden'));
