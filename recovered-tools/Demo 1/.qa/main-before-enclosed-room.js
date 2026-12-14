import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
const world = new THREE.Scene();
const paper = new THREE.Scene();
const paperCamera = new THREE.OrthographicCamera();
paperCamera.position.z = 100;
let previousFrame = performance.now();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const mats = {};
function material(color, options = {}) {
  const key = `${color}-${JSON.stringify(options)}`;
  return mats[key] ||= new THREE.MeshStandardMaterial({ color, roughness: .85, ...options });
}
const palette = { plaster: '#c2b79c', wood: '#896044', darkWood: '#483d30', trim: '#5b6550', brass: '#b99a51', cream: '#eee2bd', leaf: '#50674b', terracotta: '#b26747' };
const cube = new THREE.BoxGeometry(1, 1, 1);
const sphere = new THREE.SphereGeometry(1, 16, 12);
const cylinder = new THREE.CylinderGeometry(1, 1, 1, 20);
function mesh(geometry, color, parent = world, options = {}) {
  const object = new THREE.Mesh(geometry, typeof color === 'string' ? material(color, options) : color);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}
function box(x, y, z, w, h, d, color, parent = world) {
  const object = mesh(cube, color, parent);
  object.position.set(x, y, z); object.scale.set(w, h, d);
  return object;
}
function ball(x, y, z, sx, sy, sz, color, parent = world) {
  const object = mesh(sphere, color, parent);
  object.position.set(x, y, z); object.scale.set(sx, sy, sz);
  return object;
}
function cyl(x, y, z, r, h, color, parent = world, top = 1) {
  const geometry = top === 1 ? cylinder : new THREE.CylinderGeometry(top, 1, 1, 20);
  const object = mesh(geometry, color, parent);
  object.position.set(x, y, z); object.scale.set(r, h, r);
  return object;
}
function group(x = 0, y = 0, z = 0, parent = world) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g;
}
function torus(x, y, z, radius, tube, color, parent = world) {
  const o = mesh(new THREE.TorusGeometry(radius, tube, 8, 32), color, parent); o.position.set(x, y, z); return o;
}
const floors = [];
const interactions = [];
const obstacles = [
  { x: -3.75, z: .7, w: 1.65, d: 3.4 },
  { x: -.7, z: .65, w: 1.85, d: 1.12 },
  { x: -2.8, z: -2.25, w: .95, d: .85 },
  { x: -4.55, z: -2.6, w: .65, d: 1.8 },
  { x: 4, z: -2.8, w: .8, d: .8 },
];
function interactive(object, type) { object.userData.interaction = type; interactions.push(object); return object; }

// One physical room, shared by all six views.
const floor = box(0, -.12, 0, 10.25, .24, 8.2, '#9a7854');
floors.push(floor);
for (let x = -5; x < 5; x += .5) {
  for (let z = -4; z < 4; z += 2) {
    const grain = Math.sin(x * 21 + z * 7) * .025;
    const c = new THREE.Color('#ab8861').offsetHSL(0, 0, grain);
    box(x + .248, .007, z + .995, .482, .018, 1.98, material(c.getStyle()));
  }
}
box(0, -.18, 4.08, 10.35, .28, .1, palette.darkWood);
box(5.08, -.18, 0, .1, .28, 8.1, palette.darkWood);
const backWall = group();
// Window opening on the left, doorway on the right.
box(-4.45, 2, -4.07, 1.1, 4, .17, palette.plaster, backWall);
box(-.45, 2, -4.07, 2.9, 4, .17, palette.plaster, backWall);
box(4, 2, -4.07, 2, 4, .17, palette.plaster, backWall);
box(-2.9, .65, -4.07, 2.05, 1.3, .17, palette.plaster, backWall);
box(-2.9, 3.75, -4.07, 2.05, .5, .17, palette.plaster, backWall);
box(2, 3.6, -4.07, 2, .8, .17, palette.plaster, backWall);
const leftWall = group();
box(-5.07, 2, 0, .17, 4, 8.2, '#a1a68a', leftWall);
box(-4.94, .48, 0, .06, .95, 8, '#65725b', leftWall);
box(-4.89, .98, 0, .1, .07, 8, palette.trim, leftWall);
for (let z = -3.7; z < 4; z += .8) box(-4.89, .47, z, .05, .8, .035, '#7a8569', leftWall);
box(-5, 4.02, 0, .28, .12, 8.3, palette.cream, leftWall);
box(0, 4.02, -4, 10.2, .12, .28, palette.cream, backWall);
box(-2, .12, -3.94, 6, .22, .08, palette.trim, backWall);
box(4, .12, -3.94, 2, .22, .08, palette.trim, backWall);
// Window, with four panes and a deep sill.
const windowGlass = material('#d3dfca', { roughness: .22, emissive: '#9fb3a0', emissiveIntensity: .35 });
box(-2.9, 2.4, -4.13, 2, 2.2, .025, windowGlass, backWall);
for (const x of [-3.94, -2.9, -1.86]) box(x, 2.4, -3.94, .075, 2.3, .16, palette.cream, backWall);
for (const y of [1.28, 2.4, 3.52]) box(-2.9, y, -3.94, 2.18, .075, .16, palette.cream, backWall);
box(-2.9, 1.24, -3.84, 2.35, .12, .5, palette.cream, backWall);
// Door frame and a genuinely hinged door.
for (const x of [1, 3]) box(x, 1.6, -3.93, .17, 3.2, .3, palette.cream, backWall);
box(2, 3.22, -3.93, 2.18, .17, .3, palette.cream, backWall);
const door = group(1.1, 0, -4);
interactive(door, 'door');
box(.9, 1.55, 0, 1.8, 3.1, .13, '#536c60', door);
for (const y of [.83, 2.17]) {
  box(.9, y, .078, 1.34, .96, .04, '#435e52', door);
  box(.9, y, .102, 1.2, .81, .015, '#597165', door);
}
ball(1.55, 1.45, .16, .067, .067, .067, palette.brass, door);
box(1.55, 1.46, .105, .12, .32, .025, palette.brass, door);
box(2, .025, -4, 1.9, .05, .38, '#b1a181');
// A terrace is part of the same navigable space.
const terrace = box(0, -.16, -5.55, 10.2, .22, 3, '#858e79'); floors.push(terrace);
for (let x = -4.5; x < 5; x += 1) for (let z = -6.5; z < -4; z += .75) {
  box(x, -.035, z, .96, .04, .71, ((Math.round(x * 2 + z * 4) % 3) ? '#999c87' : '#a8aa95'));
}
box(0, .32, -7, 10.3, .65, .18, '#69765f');
for (let x = -4.9; x <= 5; x += .65) box(x, .9, -7, .055, 1.2, .055, '#4c6153');
box(0, 1.5, -7, 10.3, .065, .07, '#4c6153');

function plant(x, z, s = 1, parent = world) {
  const g = group(x, 0, z, parent);
  cyl(0, .24 * s, 0, .28 * s, .48 * s, '#a26e50', g, .78);
  cyl(0, .465 * s, 0, .225 * s, .018, '#4d4433', g);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4;
    const h = (.7 + (i % 3) * .24) * s;
    const stem = cyl(Math.sin(a) * .11 * s, h * .5 + .3 * s, Math.cos(a) * .11 * s, .016 * s, h, '#596747', g);
    stem.rotation.z = Math.sin(a) * .22;
    const leaf = ball(Math.sin(a) * .28 * s, h + .3 * s, Math.cos(a) * .28 * s, .16 * s, .38 * s, .08 * s, i % 2 ? '#667a51' : '#415f48', g);
    leaf.rotation.set(Math.cos(a) * .5, a, Math.sin(a) * -.5);
  }
  return g;
}
plant(4, -2.8, 1.25);
plant(-4, -6.3, 1.45);
plant(3.8, -6.3, 1.1);
plant(-3, -6.5, .8);
// Sofa.
const sofa = group(-3.75, 0, .7);
for (const x of [-.52, .52]) for (const z of [-1.25, 1.25]) cyl(x, .18, z, .065, .35, palette.darkWood, sofa);
box(0, .46, 0, 1.5, .48, 3.2, '#636e52', sofa);
box(-.65, .95, 0, .3, 1.2, 3.2, '#677557', sofa);
for (const z of [-1.47, 1.47]) box(0, .88, z, 1.6, .75, .25, '#727d5d', sofa);
for (const z of [-.92, 0, .92]) box(.12, .75, z, 1.14, .28, .86, '#84916c', sofa);
const cushion = box(-.1, 1.05, -.98, .7, .55, .2, '#d2b17c', sofa); cushion.rotation.x = -.2; cushion.rotation.z = -.18;
const cushion2 = box(-.28, 1.05, .9, .45, .65, .55, '#a6aa88', sofa); cushion2.rotation.z = -.25;
// Rug, woven stripes, and a low table.
box(-.35, .032, 1.15, 4.2, .025, 3.4, '#c4aa7f');
for (let z = -.45; z < 2.8; z += .24) box(-.35, .047, z, 4.02, .004, .025, '#917c5e');
for (const x of [-2.28, 1.58]) box(x, .049, 1.15, .06, .005, 3.2, '#6b7461');
for (let x = -2.4; x <= 1.7; x += .13) for (const z of [-.65, 2.95]) box(x, .034, z, .035, .008, .18, '#c9b18b');
const table = group(-.7, 0, .65);
for (const x of [-.72, .72]) for (const z of [-.36, .36]) box(x, .35, z, .09, .7, .09, palette.darkWood, table);
box(0, .74, 0, 1.85, .12, 1.12, '#8f6041', table);
box(-.4, .84, -.15, .52, .07, .42, '#415e61', table).rotation.y = .13;
box(-.4, .883, -.15, .48, .015, .39, '#e0d4b5', table).rotation.y = .13;
cyl(.46, .89, .16, .105, .18, '#ded7bc', table);
torus(.58, .9, .16, .055, .014, '#ded7bc', table).rotation.y = Math.PI / 2;
cyl(.46, .986, .16, .084, .004, '#5d4634', table);
// Side table and a key that only exists in some perspectives.
const sideTable = group(-2.8, 0, -2.25);
for (const x of [-.32, .32]) for (const z of [-.29, .29]) box(x, .48, z, .065, .96, .065, palette.darkWood, sideTable);
box(0, 1, 0, .95, .1, .85, '#956d48', sideTable);
box(0, .8, .38, .78, .25, .08, '#7a563e', sideTable);
ball(0, .81, .44, .035, .035, .035, palette.brass, sideTable);
const keyObject = group(-2.8, 1.12, -2.25);
interactive(keyObject, 'key');
const gold = material('#e7ba52', { metalness: .55, roughness: .26, emissive: '#b87913', emissiveIntensity: .12 });
torus(-.12, 0, 0, .115, .035, gold, keyObject).rotation.x = Math.PI / 2;
box(.08, 0, 0, .3, .06, .06, gold, keyObject);
box(.18, 0, .045, .055, .06, .13, gold, keyObject);
box(.08, 0, .045, .045, .06, .1, gold, keyObject);
// A little shelf of books.
const shelf = group(-4.57, 0, -2.65);
box(-.27, 1.26, 0, .1, 2.52, 1.75, palette.darkWood, shelf);
for (const z of [-.85, .85]) box(0, 1.26, z, .65, 2.52, .09, '#846345', shelf);
for (const y of [.12, .82, 1.52, 2.5]) box(0, y, 0, .68, .09, 1.8, '#916e4b', shelf);
const bookColors = ['#a77c51', '#5a7068', '#b8a075', '#74674f', '#a15942', '#d0c09c'];
for (let i = 0; i < 17; i++) {
  const row = Math.floor(i / 6), k = i % 6;
  box(.06, .18 + row * .7 + (.38 + (i % 3) * .06) / 2, -.65 + k * .22, .4, .38 + (i % 3) * .06, .14, bookColors[i % 6], shelf);
}
// Framed abstract art on the back wall.
box(-.44, 2.27, -3.91, 1.23, 1.47, .09, palette.darkWood, backWall);
box(-.44, 2.27, -3.85, 1.08, 1.32, .025, '#d1ba8e', backWall);
ball(-.56, 2.52, -3.825, .3, .3, .012, '#b2734c', backWall);
box(-.44, 1.99, -3.82, .9, .35, .015, '#69745a', backWall);
// A locally switchable standing lamp.
const lamp = group(3.7, 0, 2.85); interactive(lamp, 'lamp');
cyl(0, .055, 0, .32, .1, '#4c4b37', lamp);
cyl(0, 1.14, 0, .035, 2.2, '#69664c', lamp);
const shadeMaterial = material('#ead1a0', { emissive: '#f7bf65', emissiveIntensity: .3, side: THREE.DoubleSide });
const shade = mesh(new THREE.CylinderGeometry(.32, .6, .62, 32, 1, true), shadeMaterial, lamp); shade.position.y = 2.3;
cyl(0, 2.63, 0, .32, .025, '#bbae84', lamp);
const lampLight = new THREE.PointLight('#ffca80', 5, 5, 2); lampLight.position.set(3.7, 2, 2.85); world.add(lampLight);
// Chest: present in selected views, local lid state, shared reward.
const chest = group(3.35, 0, .6); interactive(chest, 'chest');
box(0, .38, 0, 1.25, .68, .85, '#785135', chest);
for (const x of [-.43, .43]) box(x, .4, .436, .075, .65, .02, '#b49b65', chest);
const lid = group(0, .75, -.43, chest);
box(0, .035, .43, 1.3, .15, .9, '#90633e', lid);
for (const x of [-.43, .43]) box(x, .12, .43, .075, .025, .9, '#b49b65', lid);
box(0, .68, .455, .16, .2, .045, palette.brass, chest);
const reward = group(0, .92, 0, chest);
cyl(0, .08, 0, .11, .16, '#ab7852', reward);
const rewardMat = material('#e1bd68', { emissive: '#d7a442', emissiveIntensity: .6 });
ball(0, .31, 0, .09, .09, .09, rewardMat, reward);
for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; ball(Math.sin(a) * .12, .31 + Math.cos(a) * .12, 0, .095, .095, .035, '#efce7b', reward); }
const carriedFlower = reward.clone(); world.add(carriedFlower); carriedFlower.visible = false;

// A simple, readable articulated character, animated in world space.
const character = group(.75, 0, 2.2);
const body = group(0, .62, 0, character);
const coatMat = material('#be6040');
const torso = mesh(new THREE.CylinderGeometry(.21, .29, .55, 12), coatMat, body); torso.position.y = .22;
ball(0, .51, 0, .14, .12, .14, '#dbb78b', body);
const head = group(0, .73, 0, body);
ball(0, 0, 0, .235, .26, .215, '#e3c5a0', head);
ball(0, .13, -.025, .24, .17, .21, '#3e3b31', head);
ball(-.22, -.025, 0, .04, .07, .04, '#d6b18a', head);
ball(.22, -.025, 0, .04, .07, .04, '#d6b18a', head);
const eyes = [];
for (const x of [-.081, .081]) eyes.push(ball(x, -.015, .203, .022, .03, .012, '#34362e', head));
ball(0, -.064, .219, .027, .025, .023, '#c69975', head);
const scarf = cyl(0, .49, 0, .173, .12, '#e5bc64', body);
box(.11, .29, .224, .12, .38, .04, '#e5bc64', body).rotation.z = -.15;
const armL = group(-.265, .4, 0, body), armR = group(.265, .4, 0, body);
for (const arm of [armL, armR]) {
  const sleeve = mesh(new THREE.CapsuleGeometry(.085, .23, 4, 8), coatMat, arm); sleeve.position.y = -.16;
  ball(0, -.35, 0, .076, .085, .076, '#e3c5a0', arm);
}
const legL = group(-.12, .48, 0, character), legR = group(.12, .48, 0, character);
for (const leg of [legL, legR]) {
  box(0, -.18, 0, .15, .36, .17, '#3f5551', leg);
  box(0, -.43, .06, .18, .12, .28, '#3e3a2f', leg);
}
box(0, .29, -.24, .32, .35, .15, '#726d47', body);
for (const x of [-.16, .16]) box(x, .29, -.05, .04, .43, .05, '#74623e', body);
const carriedKey = keyObject.clone(); armR.add(carriedKey); carriedKey.position.set(0, -.38, .09); carriedKey.scale.setScalar(.65); carriedKey.rotation.z = Math.PI / 2;
carriedKey.visible = false;
const blob = mesh(new THREE.CircleGeometry(.34, 32), material('#303e31', { transparent: true, opacity: .16, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; blob.position.y = .06; blob.castShadow = false;

// Click feedback stays in the room, so it also appears in overlapping views.
const markerMat = new THREE.MeshBasicMaterial({ color: '#faf0cd', transparent: true, opacity: .7, depthWrite: false, side: THREE.DoubleSide });
const marker = mesh(new THREE.RingGeometry(.19, .22, 40), markerMat); marker.rotation.x = -Math.PI / 2; marker.visible = false; marker.castShadow = false;
const ambient = new THREE.HemisphereLight('#e9e6cd', '#746750', 2.4); world.add(ambient);
const sun = new THREE.DirectionalLight('#ffdeaa', 3.4); sun.position.set(-3, 8, -2); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -8; sun.shadow.camera.right = 8; sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -8;
sun.shadow.normalBias = .045; sun.shadow.bias = -.0002; world.add(sun);
const fill = new THREE.DirectionalLight('#bfd7db', .7); fill.position.set(4, 4, 5); world.add(fill);
const sunPatch = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#fbe3a4', transparent: true, opacity: .11, depthWrite: false }));
sunPatch.rotation.x = -Math.PI / 2; sunPatch.rotation.z = -.35; sunPatch.position.set(-1.9, .065, -1.2); sunPatch.scale.set(2.4, 4.1, 1); sunPatch.castShadow = false;

const definitions = [
  { id: 'wide', x: 0, y: 0, w: 790, h: 470, points: [[0,0],[790,0],[722,470],[0,470]], pos: [10,10,13], target: [0, .45, -.8], size: 7.4, mood: 'day', door: false, key: false, chest: true },
  { id: 'window', x: 744, y: 0, w: 498, h: 470, points: [[68,0],[498,0],[498,470],[0,470]], pos: [-.4,5.7,7], target: [-2.9, .7, -1.65], size: 4.25, mood: 'night', door: true, key: true, chest: false },
  { id: 'doorway', x: 1264, y: 0, w: 370, h: 710, points: [[0,0],[370,0],[370,710],[0,665]], pos: [4.8,5.8,7.8], target: [2, .8, -3.1], size: 5.4, mood: 'dawn', door: true, key: false, chest: false },
  { id: 'reverse', x: 0, y: 492, w: 505, h: 405, points: [[0,0],[505,0],[463,405],[0,405]], pos: [-9,9,8], target: [0, .4, .2], size: 6.9, mood: 'dusk', door: true, key: false, chest: true },
  { id: 'close', x: 485, y: 492, w: 757, h: 405, points: [[42,0],[757,0],[757,405],[0,405]], pos: [9,6.5,4], target: [2, .4, .8], size: 4.55, mood: 'day', door: false, key: false, chest: true },
  { id: 'garden', x: 1264, y: 687, w: 370, h: 450, points: [[0,0],[370,45],[370,450],[0,450]], pos: [7,8,-11], target: [1, .25, -4.4], size: 5.6, mood: 'night', door: false, key: true, chest: false },
];
const BOARD_W = 1634, BOARD_H = 1137;
const views = [];
function panelShape(points) {
  const shape = new THREE.Shape(); points.forEach(([x,y],i) => i ? shape.lineTo(x, -y) : shape.moveTo(x, -y)); shape.closePath(); return shape;
}
function polygonGeometry(points, w, h) {
  const g = new THREE.ShapeGeometry(panelShape(points)); const p = g.attributes.position; const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w, 1 + p.getY(i) / h);
  return g;
}
for (const def of definitions) {
  const target = new THREE.WebGLRenderTarget(Math.round(def.w * 1.3), Math.round(def.h * 1.3), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
  const aspect = def.w / def.h;
  const camera = new THREE.OrthographicCamera(-def.size * aspect / 2, def.size * aspect / 2, def.size / 2, -def.size / 2, .1, 70);
  camera.position.fromArray(def.pos); camera.lookAt(...def.target); camera.updateMatrixWorld();
  const panel = group(def.x, -def.y, 0, paper);
  const geometry = polygonGeometry(def.points, def.w, def.h);
  const center = new THREE.Vector2(def.w / 2, -def.h / 2);
  const shadow = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: '#605f4e', transparent: true, opacity: .12 })); shadow.position.set(5, -7, -.2); panel.add(shadow);
  const border = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: '#303b33' })); panel.add(border);
  const face = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: target.texture, toneMapped: false }));
  face.scale.set((def.w - 7) / def.w, (def.h - 7) / def.h, 1); face.position.set(center.x * (1 - face.scale.x), center.y * (1 - face.scale.y), .1); panel.add(face);
  views.push({ ...def, initialDoor: def.door, camera, target, panel, face, doorAngle: def.door ? -1.7 : 0, lidAngle: 0, chestOpen: false, lampOn: def.mood === 'night', visible: true });
}
const moods = {
  day: { background: '#aeb8a2', sky: '#f1e8ce', ground: '#82775b', ambient: 2.25, sun: '#ffdda4', power: 3.5, fill: .6, exposure: 1.12, glass: '#d6e3c7' },
  night: { background: '#263c4b', sky: '#91a8cf', ground: '#263649', ambient: 1.05, sun: '#95b3df', power: 1.1, fill: .25, exposure: .98, glass: '#5d809d' },
  dusk: { background: '#b29d91', sky: '#e5bd9b', ground: '#6b605e', ambient: 1.65, sun: '#ffaa76', power: 2.25, fill: .45, exposure: 1.05, glass: '#d5b48d' },
  dawn: { background: '#b4beb0', sky: '#dfdfce', ground: '#797d6b', ambient: 2.1, sun: '#ffedc5', power: 2.4, fill: .75, exposure: 1.18, glass: '#e0dec4' },
};
const state = {
  key: false, flower: false, path: [], pending: null, activeView: views[0], walking: false,
  interactionUntil: 0, markerTime: 0, time: 0, hover: null, interactionCount: 0,
};
for (const mood of Object.values(moods)) mood.backgroundColor = new THREE.Color(mood.background);
const board = { scale: 1, x: 0, y: 0, width: innerWidth, height: innerHeight };
let fitAnimation = null;
function fit(animated = true) {
  const margin = innerWidth < 600 ? 24 : 55;
  const scale = Math.min((innerWidth - margin * 2) / BOARD_W, (innerHeight - margin * 2) / BOARD_H, 1.12);
  const target = { scale, x: (innerWidth - BOARD_W * scale) / 2, y: (innerHeight - BOARD_H * scale) / 2 };
  if (animated) fitAnimation = { from: { ...board }, to: target, start: performance.now() };
  else Object.assign(board, target);
}
function constrainBoard() {
  const pad = Math.min(innerWidth, innerHeight) * .3;
  board.x = THREE.MathUtils.clamp(board.x, -BOARD_W * board.scale + pad, innerWidth - pad);
  board.y = THREE.MathUtils.clamp(board.y, -BOARD_H * board.scale + pad, innerHeight - pad);
}
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  board.width = innerWidth; board.height = innerHeight;
  paperCamera.left = 0; paperCamera.right = innerWidth; paperCamera.top = 0; paperCamera.bottom = -innerHeight; paperCamera.near = .1; paperCamera.far = 200; paperCamera.updateProjectionMatrix();
  fit(false);
}
addEventListener('resize', resize); resize();
// Start close enough to read the room, while leaving a little more canvas to explore.
if (innerWidth > 800) { const s = Math.min((innerWidth - 100) / 1450, (innerHeight - 95) / 940); board.scale = s; board.x = 50; board.y = 44; }
else if (innerWidth < 600) { board.scale = (innerWidth - 32) / 790; board.x = 16; board.y = 42; }

function applyView(view) {
  const mood = moods[view.mood];
  world.background = mood.backgroundColor;
  ambient.color.set(mood.sky); ambient.groundColor.set(mood.ground); ambient.intensity = mood.ambient;
  sun.color.set(mood.sun); sun.intensity = mood.power; fill.intensity = mood.fill;
  renderer.toneMappingExposure = mood.exposure;
  windowGlass.color.set(mood.glass); windowGlass.emissive.set(mood.glass); windowGlass.emissiveIntensity = view.mood === 'night' ? .1 : .3;
  door.rotation.y = view.doorAngle;
  chest.rotation.z = 0;
  keyObject.visible = view.key && !state.key;
  chest.visible = view.chest;
  lid.rotation.x = -view.lidAngle;
  reward.visible = view.chestOpen && !state.flower;
  lampLight.intensity = view.lampOn ? 13 : 0;
  shadeMaterial.emissiveIntensity = view.lampOn ? .8 : .03;
  sunPatch.visible = view.mood === 'day' || view.mood === 'dawn';
  backWall.visible = view.camera.position.z > -4;
  leftWall.visible = view.camera.position.x > -5;
  world.updateMatrixWorld(true);
}

// Navigation is computed in shared world coordinates. The clicked perspective supplies
// its own door/chest collision state; the character and inventory never get duplicated.
const CELL = .25, COLS = 39, ROWS = 43;
const gridPoint = (i) => new THREE.Vector3(-4.75 + (i % COLS) * CELL, 0, -6.75 + Math.floor(i / COLS) * CELL);
function blocked(x, z, view) {
  const r = .24;
  if (x < -4.72 || x > 4.72 || z < -6.72 || z > 3.72) return true;
  if (Math.abs(z + 4) < .25 + r && (x < 1.1 + r || x > 2.9 - r || !view.door)) return true;
  for (const o of obstacles) if (Math.abs(x - o.x) < o.w / 2 + r && Math.abs(z - o.z) < o.d / 2 + r) return true;
  if (view.chest && Math.abs(x - 3.35) < .86 && Math.abs(z - .6) < .67) return true;
  if (Math.hypot(x - 3.7, z - 2.85) < .5) return true;
  return false;
}
function nearestCell(position, view) {
  let best = -1, distance = Infinity;
  for (let i = 0; i < COLS * ROWS; i++) {
    const p = gridPoint(i); if (blocked(p.x, p.z, view)) continue;
    const d = p.distanceToSquared(position); if (d < distance) { distance = d; best = i; }
  }
  return best;
}
function findPath(destination, view) {
  const start = nearestCell(character.position, view), end = nearestCell(destination, view);
  if (start < 0 || end < 0) return [];
  const open = [start], came = new Map(), g = new Map([[start, 0]]), f = new Map([[start, 0]]), closed = new Set();
  const endP = gridPoint(end);
  while (open.length) {
    let best = 0;
    for (let i = 1; i < open.length; i++) if (f.get(open[i]) < f.get(open[best])) best = i;
    const current = open.splice(best, 1)[0];
    if (current === end) {
      const path = []; let at = end;
      while (at !== start) { path.unshift(gridPoint(at)); at = came.get(at); }
      if (!path.length) path.push(gridPoint(end));
      return path;
    }
    closed.add(current);
    const cx = current % COLS, cz = Math.floor(current / COLS);
    for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nx >= COLS || nz < 0 || nz >= ROWS) continue;
      const ni = nz * COLS + nx, p = gridPoint(ni);
      if (closed.has(ni) || blocked(p.x, p.z, view)) continue;
      if (dx && dz && (blocked(p.x - dx * CELL, p.z, view) || blocked(p.x, p.z - dz * CELL, view))) continue;
      const score = g.get(current) + Math.hypot(dx, dz);
      if (score >= (g.get(ni) ?? Infinity)) continue;
      came.set(ni, current); g.set(ni, score); f.set(ni, score + p.distanceTo(endP) / CELL);
      if (!open.includes(ni)) open.push(ni);
    }
  }
  return [];
}
function pointInPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi,yi] = points[i], [xj,yj] = points[j];
    if (((yi > y) !== (yj > y)) && x < (xj-xi) * (y-yi) / (yj-yi) + xi) inside = !inside;
  }
  return inside;
}
function hitTest(clientX, clientY) {
  const bx = (clientX - board.x) / board.scale, by = (clientY - board.y) / board.scale;
  for (const view of [...views].reverse()) {
    if (!pointInPolygon(bx - view.x, by - view.y, view.points)) continue;
    const localX = (bx - view.x - view.w * (1-view.face.scale.x) / 2) / view.face.scale.x;
    const localY = (by - view.y - view.h * (1-view.face.scale.y) / 2) / view.face.scale.y;
    pointer.set(localX / view.w * 2 - 1, 1 - localY / view.h * 2);
    raycaster.setFromCamera(pointer, view.camera);
    applyView(view);
    const hit = raycaster.intersectObjects([...interactions.filter(o => o.visible), ...floors], true)[0];
    if (!hit) return { view, type: null };
    let o = hit.object;
    while (o && !o.userData.interaction) o = o.parent;
    return { view, type: o?.userData.interaction ?? 'floor', point: hit.point, object: o };
  }
  return null;
}
function moveTo(point, view, pending = null) {
  state.activeView = view;
  state.path = findPath(new THREE.Vector3(point.x, 0, point.z), view);
  state.pending = state.path.length ? pending : null;
  if (!state.path.length) return;
  const end = state.path.at(-1);
  marker.position.set(end.x, .08, end.z); marker.visible = true; state.markerTime = state.time;
}
function tap(x, y) {
  const hit = hitTest(x, y); if (!hit?.type) return;
  let destination = hit.point;
  if (hit.type === 'key') destination = new THREE.Vector3(-2.8, 0, -1.45);
  if (hit.type === 'chest') destination = new THREE.Vector3(3.35, 0, 1.6);
  if (hit.type === 'lamp') destination = new THREE.Vector3(2.95, 0, 2.8);
  if (hit.type === 'door') destination = new THREE.Vector3(2, 0, character.position.z < -4 ? -4.7 : -3.25);
  moveTo(destination, hit.view, hit.type === 'floor' ? null : hit);
}
function interact(hit) {
  state.interactionUntil = state.time + .7; state.interactionCount++;
  const target = hit.object.getWorldPosition(new THREE.Vector3());
  const look = Math.atan2(target.x - character.position.x, target.z - character.position.z); character.rotation.y = look;
  if (hit.type === 'key' && !state.key && hit.view.key) { state.key = true; carriedKey.visible = true; }
  if (hit.type === 'door') {
    if (hit.view.door || state.key) hit.view.door = !hit.view.door;
    else { hit.view.rattleUntil = state.time + .55; }
  }
  if (hit.type === 'lamp') hit.view.lampOn = !hit.view.lampOn;
  if (hit.type === 'chest') {
    if (hit.view.chestOpen) { state.flower = true; carriedFlower.visible = true; }
    else if (state.key) hit.view.chestOpen = true;
    else hit.view.rattleUntil = state.time + .55;
  }
}
// Trackpad scrolling pans the page, control-scroll / pinching zooms about the pointer.
function zoom(factor, x, y) {
  fitAnimation = null;
  const next = THREE.MathUtils.clamp(board.scale * factor, .28, 2.1);
  const ratio = next / board.scale;
  board.x = x - (x - board.x) * ratio; board.y = y - (y - board.y) * ratio; board.scale = next;
  constrainBoard();
}
canvas.addEventListener('wheel', e => {
  e.preventDefault(); fitAnimation = null;
  if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY * .008), e.clientX, e.clientY);
  else { const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1; board.x -= e.deltaX * unit; board.y -= e.deltaY * unit; constrainBoard(); }
}, { passive: false });
const touches = new Map();
let drag = null, pinch = null, space = false;
canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0 && e.button !== 1) return;
  canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  fitAnimation = null;
  drag = { x: e.clientX, y: e.clientY, bx: board.x, by: board.y, moved: space || e.button === 1, id: e.pointerId };
  if (touches.size === 2) { const [a,b] = [...touches.values()]; pinch = { distance: Math.hypot(a.x-b.x, a.y-b.y), x: (a.x+b.x)/2, y: (a.y+b.y)/2 }; drag.moved = true; }
});
canvas.addEventListener('pointermove', e => {
  if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && touches.size === 2) {
    const [a,b] = [...touches.values()], distance = Math.hypot(a.x-b.x, a.y-b.y), x = (a.x+b.x)/2, y = (a.y+b.y)/2;
    zoom(distance / Math.max(pinch.distance, 1), pinch.x, pinch.y);
    board.x += x-pinch.x; board.y += y-pinch.y; pinch = { distance, x, y }; return;
  }
  if (drag && drag.id === e.pointerId) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved) { board.x = drag.bx + dx; board.y = drag.by + dy; constrainBoard(); canvas.classList.add('dragging'); }
    return;
  }
  const hit = hitTest(e.clientX, e.clientY);
  state.hover = hit;
  canvas.style.cursor = hit?.type && hit.type !== 'floor' ? 'pointer' : hit?.type === 'floor' ? 'crosshair' : 'grab';
});
function endPointer(e, cancelled = false) {
  touches.delete(e.pointerId);
  if (drag && !drag.moved && !pinch && !cancelled) tap(e.clientX, e.clientY);
  if (pinch && touches.size < 2) { pinch = null; drag = null; }
  else if (drag?.id === e.pointerId) drag = null;
  canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', e => endPointer(e));
canvas.addEventListener('pointercancel', e => endPointer(e, true));
addEventListener('keydown', e => {
  if (e.code === 'Space') { space = true; e.preventDefault(); }
  if (e.code === 'Digit0' || e.code === 'Home') fit();
  if (e.code === 'Equal') zoom(1.15, innerWidth / 2, innerHeight / 2);
  if (e.code === 'Minus') zoom(1/1.15, innerWidth / 2, innerHeight / 2);
  if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)) { e.preventDefault(); fitAnimation = null; board.x += e.code === 'ArrowLeft' ? 70 : e.code === 'ArrowRight' ? -70 : 0; board.y += e.code === 'ArrowUp' ? 70 : e.code === 'ArrowDown' ? -70 : 0; constrainBoard(); }
});
addEventListener('keyup', e => { if (e.code === 'Space') space = false; });
addEventListener('blur', () => { touches.clear(); drag = null; pinch = null; space = false; canvas.classList.remove('dragging'); });
document.querySelector('#home').addEventListener('click', () => fit());
function reset() {
  state.key = false; state.flower = false; state.path = []; state.pending = null; state.interactionCount = 0; state.interactionUntil = 0; state.walking = false; state.activeView = views[0]; state.hover = null;
  character.position.set(.75, 0, 2.2); character.rotation.y = 0; carriedKey.visible = false; carriedFlower.visible = false; marker.visible = false;
  for (const view of views) { view.door = view.initialDoor; view.chestOpen = false; view.lampOn = view.mood === 'night'; view.rattleUntil = 0; }
  fit();
}
document.querySelector('#reset').addEventListener('click', reset);

let walkPhase = 0, lastRender = -1;
function update(dt) {
  state.time += dt;
  const moving = state.path.length > 0;
  state.walking = moving;
  if (moving) {
    const next = state.path[0], diff = next.clone().sub(character.position); diff.y = 0;
    const distance = diff.length(), step = 2.05 * dt;
    if (distance <= step) { character.position.x = next.x; character.position.z = next.z; state.path.shift(); }
    else { character.position.addScaledVector(diff, step / distance); }
    if (distance > .01) {
      const targetAngle = Math.atan2(diff.x, diff.z);
      character.rotation.y += Math.atan2(Math.sin(targetAngle - character.rotation.y), Math.cos(targetAngle - character.rotation.y)) * Math.min(1, dt * 13);
    }
    walkPhase += dt * 10;
    if (!state.path.length && state.pending) { interact(state.pending); state.pending = null; }
    state.walking = state.path.length > 0;
  }
  const stride = moving ? Math.sin(walkPhase) * .56 : Math.sin(state.time * 1.8) * .025;
  legL.rotation.x = stride; legR.rotation.x = -stride;
  armL.rotation.x = -stride * .75; armR.rotation.x = stride * .75;
  body.position.y = .62 + (moving ? Math.abs(Math.sin(walkPhase)) * .045 : Math.sin(state.time * 2) * .012);
  body.rotation.z = moving ? Math.sin(walkPhase) * .025 : 0;
  if (state.time < state.interactionUntil) { armR.rotation.x = -1.2 + Math.sin((state.interactionUntil - state.time) * 9) * .3; body.rotation.x = -.08; }
  else body.rotation.x = 0;
  head.rotation.y = moving ? 0 : Math.sin(state.time * .7) * .08;
  const blink = Math.sin(state.time * .79) > .995 ? .1 : 1;
  eyes.forEach(eye => eye.scale.y = .03 * blink);
  blob.position.x = character.position.x; blob.position.z = character.position.z;
  carriedFlower.position.copy(character.position).add(new THREE.Vector3(Math.sin(character.rotation.y) * .4, 1, Math.cos(character.rotation.y) * .4));
  carriedFlower.rotation.y = character.rotation.y;
  if (marker.visible) { const age = state.time - state.markerTime; markerMat.opacity = Math.max(0, .7 - age * .18); marker.scale.setScalar(1 + Math.sin(age * 5) * .1); if (age > 3.8) marker.visible = false; }
  for (const view of views) {
    view.doorAngle = THREE.MathUtils.damp(view.doorAngle, view.door ? -1.7 : 0, 7, dt);
    view.lidAngle = THREE.MathUtils.damp(view.lidAngle, view.chestOpen ? 1.5 : 0, 6, dt);
  }
  if (fitAnimation) {
    const t = Math.min((performance.now() - fitAnimation.start) / 450, 1), ease = 1 - Math.pow(1-t, 3);
    for (const key of ['scale','x','y']) board[key] = THREE.MathUtils.lerp(fitAnimation.from[key], fitAnimation.to[key], ease);
    if (t === 1) fitAnimation = null;
  }
}
function render(now) {
  requestAnimationFrame(render);
  const dt = Math.min((now - previousFrame) / 1000, .08); previousFrame = now; update(dt);
  // The simulation runs every frame; rendering is capped to conserve laptop power.
  if (now - lastRender < 1000 / 40) return;
  lastRender = now;
  for (const view of views) {
    const x = board.x + view.x * board.scale, y = board.y + view.y * board.scale;
    view.visible = x + view.w * board.scale > -50 && y + view.h * board.scale > -50 && x < innerWidth + 50 && y < innerHeight + 50;
    view.panel.visible = view.visible;
    if (!view.visible) continue;
    applyView(view);
    if (view.rattleUntil > state.time) {
      if (state.activeView === view) { door.rotation.y += Math.sin(state.time * 55) * .035; chest.rotation.z = Math.sin(state.time * 45) * .018; }
    } else chest.rotation.z = 0;
    renderer.setRenderTarget(view.target); renderer.render(world, view.camera);
    view.panel.position.set(board.x + view.x * board.scale, -board.y - view.y * board.scale, 0);
    view.panel.scale.setScalar(board.scale);
  }
  renderer.setRenderTarget(null); renderer.setClearColor('#000000', 0); renderer.toneMappingExposure = 1;
  renderer.render(paper, paperCamera);
  document.querySelector('#loading').classList.add('ready');
}
requestAnimationFrame(render);

// A read-only development snapshot supports checking shared-world behavior without UI labels.
if (import.meta.env.DEV) {
  window.__demo = {
    snapshot: () => ({ position: character.position.toArray(), walking: state.walking, pathLength: state.path.length, key: state.key, flower: state.flower, interactions: state.interactionCount, activeView: state.activeView.id, board: { ...board }, views: views.map(v => ({ id: v.id, door: v.door, chest: v.chest, keyVisible: v.key && !state.key, chestOpen: v.chestOpen, lamp: v.lampOn })) }),
    project: (id, position) => {
      const view = views.find(v => v.id === id); const p = new THREE.Vector3(...position).project(view.camera);
      const x = (p.x+1)/2 * view.w * view.face.scale.x + view.w*(1-view.face.scale.x)/2;
      const y = (1-p.y)/2 * view.h * view.face.scale.y + view.h*(1-view.face.scale.y)/2;
      return { x: board.x + (view.x+x)*board.scale, y: board.y+(view.y+y)*board.scale, inPanel: pointInPolygon(x,y,view.points) };
    },
  };
}
