from pathlib import Path
p=Path('Demo 1/src/main.js')
s=p.read_text()
s=s.replace("import './style.css';", "import './style.css';\nimport { createNavigator } from './navigation.js';")
s=s.replace('const floors = [];', 'const floors = [];\nconst structuralWalls = [];')
s=s.replace("  { x: 4, z: -2.8, w: .8, d: .8 },", "  { x: 4, z: -2.8, w: .8, d: .8 },\n  { x: 3.35, z: .6, w: 1.3, d: .9 },\n  { x: 3.7, z: 2.85, w: .7, d: .7 },\n  { x: -2.7, z: -22.7, w: .85, d: 1.5 },\n  { x: -2.6, z: -24.3, w: .7, d: .7 },\n  { x: 2.8, z: -24.3, w: .7, d: .7 },")
a=s.index('// One physical room,');b=s.index('function plant(',a)
s=s[:a]+'''// All walls, ceilings, and solid props remain present in every perspective.
function wall(x, y, z, w, h, d, color = palette.plaster, parent = world) {
  const object = box(x,y,z,w,h,d,color,parent);
  structuralWalls.push(object);
  if (y - h / 2 < 1.6 && y + h / 2 > .2) obstacles.push({ x,z,w,d });
  return object;
}
function floorSlab(x,z,w,d,color) {
  const f = box(x,-.12,z,w,.24,d,color); f.userData.floor = true; floors.push(f); return f;
}
floorSlab(0,0,10,8,'#9a7854');
for (let x = -5; x < 5; x += .5) for (let z = -4; z < 4; z += 2) {
  const c = new THREE.Color('#ab8861').offsetHSL(0,0,Math.sin(x*21+z*7)*.025);
  box(x+.248,.007,z+.995,.482,.018,1.98,material(c.getStyle())).userData.floor = true;
}
const backWall = group();
wall(-4.45,2,-4.07,1.1,4,.17,palette.plaster,backWall);
wall(-.45,2,-4.07,2.9,4,.17,palette.plaster,backWall);
wall(4,2,-4.07,2,4,.17,palette.plaster,backWall);
wall(-2.9,.65,-4.07,2.05,1.3,.17,palette.plaster,backWall);
wall(-2.9,3.75,-4.07,2.05,.5,.17,palette.plaster,backWall);
wall(2,3.6,-4.07,2, .8,.17,palette.plaster,backWall);
const leftWall = group();
wall(-5.07,2,0,.17,4,8.2,'#a1a68a',leftWall);
wall(5.07,2,0,.17,4,8.2,'#bdaf93');
wall(0,2,4.07,10.3,4,.17,'#c4b79b');
wall(0,4.08,0,10.3,.16,8.3,'#d4cbb3');
box(-4.94,.48,0,.06,.95,8,'#65725b',leftWall);
box(-4.89,.98,0,.1,.07,8,palette.trim,leftWall);
for (let z = -3.7; z < 4; z += .8) box(-4.89,.47,z,.05,.8,.035,'#7a8569',leftWall);
for (const x of [-4.96,4.96]) box(x,.13,0,.07,.24,8,palette.trim);
box(0,.13,3.96,10,.24,.07,palette.trim);
box(-5,3.88,0,.28,.12,8.1,palette.cream,leftWall);
box(0,3.88,-4,10.2,.12,.28,palette.cream,backWall);
box(0,3.88,3.94,10.2,.12,.28,palette.cream);
box(4.94,3.88,0,.28,.12,8.1,palette.cream);
box(-2,.12,-3.94,6,.22,.08,palette.trim,backWall);
box(4,.12,-3.94,2,.22,.08,palette.trim,backWall);
const windowGlass = material('#d3dfca',{roughness:.22,emissive:'#9fb3a0',emissiveIntensity:.35});
box(-2.9,2.4,-4.13,2,2.2,.025,windowGlass,backWall).castShadow = false;
for (const x of [-3.94,-2.9,-1.86]) box(x,2.4,-3.94,.075,2.3,.16,palette.cream,backWall);
for (const y of [1.28,2.4,3.52]) box(-2.9,y,-3.94,2.18,.075,.16,palette.cream,backWall);
box(-2.9,1.24,-3.84,2.35,.12,.5,palette.cream,backWall);
for (const x of [1,3]) box(x,1.6,-3.93,.17,3.2,.3,palette.cream,backWall);
box(2,3.22,-3.93,2.18,.17,.3,palette.cream,backWall);
const door = group(1.1,0,-4); interactive(door,'door');
box(.9,1.55,0,1.8,3.1,.13,'#536c60',door);
for (const y of [.83,2.17]) {
  box(.9,y,.078,1.34,.96,.04,'#435e52',door);
  box(.9,y,.102,1.2,.81,.015,'#597165',door);
}
ball(1.55,1.45,.16,.067,.067,.067,palette.brass,door);
box(1.55,1.46,.105,.12,.32,.025,palette.brass,door);
box(2,.025,-4,1.9,.05,.38,'#b1a181').userData.floor = true;
// An eighteen-metre enclosed corridor, opening into a wider reading alcove.
floorSlab(2,-12.75,2.8,17.5,'#958c72');
floorSlab(0,-23.25,6.8,3.5,'#9e9277');
wall(.5,1.9,-12.75,.2,3.8,17.5,'#a7ad98');
wall(3.5,1.9,-14.5,.2,3.8,21,'#bdb29b');
wall(2,3.87,-12.75,3,.14,17.6,'#d1cab6');
wall(0,3.87,-23.25,7,.14,3.6,'#d1cab6');
wall(-3.5,1.9,-23.25,.2,3.8,3.7,'#a7ad98');
wall(-1.5,1.9,-21.4,4,.2+3.6,.2,'#a7ad98');
wall(0,1.9,-25.07,7,3.8,.14,'#b7b39e');
for (let z = -21; z < -4; z += .75) {
  box(2,.012,z,2.76,.024,.72,(Math.round(z*4)%3) ? '#aaa18a' : '#b5aa90').userData.floor = true;
}
box(2,.036,-12.7,1.34,.022,16.8,'#657368');
for (const x of [1.4,2.6]) box(x,.049,-12.7,.035,.005,16.65,'#b5a780');
for (const x of [.63,3.37]) {
  box(x,.43,-12.75,.06,.86,17.5,'#66786a');
  box(x,.9,-12.75,.09,.07,17.5,'#d1c6a7');
}
const hallLights = [];
for (const z of [-6.5,-12.8,-19.1]) {
  // Shallow frames and sconces emphasize the hallway's converging lines.
  for (const x of [.69,3.31]) {
    box(x,2.2,z,.09,.8,.1,'#746b4f');
    const glow = material('#e8c480',{emissive:'#efbb64',emissiveIntensity:1});
    box(x+(x<2?.07:-.07),2.24,z,.12,.42,.22,glow);
  }
  const light = new THREE.PointLight('#ffcf8e',22,10,2); light.position.set(2,2.8,z); world.add(light); hallLights.push(light);
  box(2,3.69,z,2.75,.15,.13,'#8f957e');
}
for (const z of [-9.3,-15.6]) {
  box(.69,1.96,z,.07,1.05,.8,'#61573f');
  box(.735,1.96,z,.025,.9,.66,'#b7aa80');
  box(.754,1.86,z,.018,.38,.5,'#647965');
}
// The enclosed far end is lit by a luminous window, not exposed sky.
box(0,2.12,-24.96,2.6,2.4,.04,windowGlass).castShadow = false;
for (const x of [-1.36,0,1.36]) box(x,2.12,-24.9,.07,2.55,.12,palette.cream);
for (const y of [.87,2.12,3.37]) box(0,y,-24.9,2.8,.07,.12,palette.cream);
box(0,.82,-24.8,2.95,.12,.4,palette.cream);
const bench = group(-2.7,0,-22.7);
box(0,.53,0,.8,.14,1.5,'#806b4e',bench);
for (const z of [-.58,.58]) for (const x of [-.25,.25]) box(x,.25,z,.075,.5,.075,'#5f614a',bench);
box(-.35,.92,0,.12,.8,1.5,'#7e8c72',bench);
const ceilingLight = new THREE.PointLight('#ffe0b1',30,13,2); ceilingLight.position.set(0,3.5,0); world.add(ceilingLight);
cyl(0,3.82,0,.42,.16,material('#eee0b7',{emissive:'#edd5a3',emissiveIntensity:.3}));
const endLight = new THREE.PointLight('#d3dcc0',24,8,2); endLight.position.set(0,3,-23.3); world.add(endLight);

''' +s[b:]
s=s.replace('plant(-4, -6.3, 1.45);\nplant(3.8, -6.3, 1.1);\nplant(-3, -6.5, .8);', 'plant(-2.6,-24.3,1.05);\nplant(2.8,-24.3,1.1);')
s=s.replace('// Chest: present in selected views, local lid state, shared reward.','// The solid chest and its lid state are shared by every camera.')
a=s.index('const definitions = [');b=s.index('const views = [];',a)
s=s[:a]+'''const definitions = [
  {id:'living',x:0,y:0,w:1120,h:360,points:[[0,0],[1120,0],[1065,360],[0,360]],pos:[4.5,2.9,3.5],target:[-1.7,.8,-.4],fov:39,mood:'day',key:false},
  {id:'window',x:1085,y:0,w:400,h:620,points:[[55,0],[400,0],[400,565],[0,620]],pos:[-.4,2.75,1.1],target:[-2.9,.75,-1.7],fov:58,mood:'night',key:true},
  {id:'threshold',x:1505,y:0,w:335,h:1005,points:[[0,0],[335,0],[335,965],[0,1005]],pos:[4.5,2.7,1.6],target:[2,.85,-3.7],fov:53,mood:'dawn',key:false},
  {id:'sofa',x:0,y:380,w:590,h:450,points:[[0,0],[590,0],[550,450],[0,450]],pos:[-4.55,2.8,3.6],target:[.2,.65,.4],fov:64,mood:'dusk',key:false},
  {id:'hall-long',x:610,y:642,w:875,h:292,points:[[0,0],[875,0],[875,292],[45,292]],pos:[2,2.7,-4.65],target:[2,1,-18.5],fov:40,mood:'day',key:false},
  {id:'hall-near',x:0,y:852,w:590,h:520,points:[[0,0],[540,0],[590,70],[590,520],[0,480]],pos:[.9,2.75,-11],target:[2,.7,-7.4],fov:63,mood:'night',key:false},
  {id:'hall-middle',x:610,y:954,w:875,h:418,points:[[0,0],[875,0],[820,418],[0,418]],pos:[3.08,2.7,-18.7],target:[1.9,.65,-14.8],fov:58,mood:'dawn',key:false},
  {id:'hall-reverse',x:1860,y:0,w:335,h:1005,points:[[0,0],[335,0],[335,1005],[0,965]],pos:[2,2.7,-24.55],target:[2,.8,-8],fov:55,mood:'night',key:false},
  {id:'reading',x:1505,y:1025,w:690,h:347,points:[[0,0],[690,0],[690,347],[38,347]],pos:[-3.05,2.8,-24.5],target:[1.6,.6,-22.35],fov:60,mood:'dusk',key:false},
  {id:'end-window',x:610,y:1394,w:875,h:340,points:[[0,0],[820,0],[875,340],[0,340]],pos:[3.02,2.65,-21.85],target:[-.9,.8,-23.65],fov:49,mood:'day',key:false},
];
const BOARD_W = 2195, BOARD_H = 1734;
''' +s[b:]
s=s.replace('Math.round(def.w * 1.3), Math.round(def.h * 1.3)', 'Math.round(def.w * 1.15), Math.round(def.h * 1.15)')
s=s.replace('const camera = new THREE.OrthographicCamera(-def.size * aspect / 2, def.size * aspect / 2, def.size / 2, -def.size / 2, .1, 70);','const camera = new THREE.PerspectiveCamera(def.fov, aspect, .08, 45);')
s=s.replace("views.push({ ...def, initialDoor: def.door, camera, target, panel, face, doorAngle: def.door ? -1.7 : 0, lidAngle: 0, chestOpen: false, lampOn: def.mood === 'night', visible: true });", "views.push({ ...def, camera, target, panel, face, lampOn: def.mood === 'night', visible: true, hasCharacter: false });")
s=s.replace('  interactionUntil: 0, markerTime:', '  doorOpen: true, doorAngle: -1.7, chestOpen: false, lidAngle: 0, rattleUntil: 0,\n  interactionUntil: 0, markerTime:')
s=s.replace('Math.min((innerWidth - 100) / 1450, (innerHeight - 95) / 940)', 'Math.min((innerWidth - 100) / 1660, (innerHeight - 95) / 1110)')
s=s.replace('(innerWidth - 32) / 790', '(innerWidth - 32) / 1120')
s=s.replace('door.rotation.y = view.doorAngle;', 'door.rotation.y = state.doorAngle;')
s=s.replace('  chest.visible = view.chest;\n  lid.rotation.x = -view.lidAngle;\n  reward.visible = view.chestOpen && !state.flower;', '  chest.visible = true;\n  lid.rotation.x = -state.lidAngle;\n  reward.visible = state.chestOpen && !state.flower;')
s=s.replace('  backWall.visible = view.camera.position.z > -4;\n  leftWall.visible = view.camera.position.x > -5;', '  ceilingLight.intensity = view.mood === \'night\' ? 12 : 30;\n  endLight.intensity = view.mood === \'night\' ? 12 : 24;\n  hallLights.forEach(light => light.intensity = view.mood === \'night\' ? 16 : 23);')
a=s.index('// Navigation is computed');b=s.index('function pointInPolygon',a)
s=s[:a]+'''// The one navigation graph uses the physical door angle, never camera state.
const navigation = createNavigator({
  obstacles,
  getDoor: () => ({ open: state.doorOpen, angle: state.doorAngle }),
});
const blocked = navigation.blocked;
const findPath = destination => navigation.findPath(character.position,destination).map(p => new THREE.Vector3(p.x,0,p.z));

const worldMeshes = [];
world.traverse(o => {
  if (!o.isMesh) return;
  let root = o;
  while (root && root !== character && root !== carriedFlower) root = root.parent;
  if (root || o === blob || o === marker || o === sunPatch) return;
  worldMeshes.push(o);
});
function effectivelyVisible(object) {
  for (let p = object; p; p = p.parent) if (!p.visible) return false;
  return true;
}
function firstSolidHit(ray, objects, maxDistance = Infinity) {
  ray.far = maxDistance;
  const hits = ray.intersectObjects(objects,false);
  return hits.find(hit => effectivelyVisible(hit.object) && !(hit.object.material.transparent && hit.object.material.opacity < .5));
}
const visibilityRay = new THREE.Raycaster();
const visibilitySample = new THREE.Vector3();
const projection = new THREE.Vector3();
function characterVisible(view, position = character.position) {
  // Test actual body samples against the polygon AND the solid scene. Empty,
  // clipped, and wall-occluded panels cannot send commands to the character.
  let visibleSamples = 0;
  for (const [dx,dy,dz] of [[0,.85,0],[0,1.35,0],[-.16,.85,0],[.16,.85,0],[0,.35,0]]) {
    visibilitySample.set(position.x+dx,dy,position.z+dz);
    projection.copy(visibilitySample).project(view.camera);
    if (projection.z < -1 || projection.z > 1 || Math.abs(projection.x)>1 || Math.abs(projection.y)>1) continue;
    if (!pointInPolygon((projection.x+1)*view.w/2,(1-projection.y)*view.h/2,view.points)) continue;
    const distance = view.camera.position.distanceTo(visibilitySample);
    visibilityRay.set(view.camera.position,visibilitySample.clone().sub(view.camera.position).normalize());
    visibilityRay.near = .03;
    if (!firstSolidHit(visibilityRay,worldMeshes,distance-.07) && ++visibleSamples >= 2) return true;
  }
  return false;
}
''' +s[b:]
a=s.index('    const localX =',s.index('function hitTest'));b=s.index('\n  return null;\n}',a)
s=s[:a]+'''    applyView(view);
    view.hasCharacter = characterVisible(view);
    if (!view.hasCharacter) return {view,type:null,reason:'character-not-visible'};
    const localX = (bx-view.x-view.w*(1-view.face.scale.x)/2)/view.face.scale.x;
    const localY = (by-view.y-view.h*(1-view.face.scale.y)/2)/view.face.scale.y;
    pointer.set(localX/view.w*2-1,1-localY/view.h*2);
    raycaster.setFromCamera(pointer,view.camera);
    raycaster.near = view.camera.near;
    const hit = firstSolidHit(raycaster,worldMeshes,view.camera.far);
    if (!hit) return {view,type:null};
    let object = hit.object;
    while (object && !object.userData.interaction) object = object.parent;
    if (object) return {view,type:object.userData.interaction,point:hit.point,object};
    return {view,type:hit.object.userData.floor ? 'floor' : null,point:hit.point};
  }''' +s[b:]
s=s.replace('state.path = findPath(new THREE.Vector3(point.x, 0, point.z), view);','state.path = findPath(new THREE.Vector3(point.x,0,point.z));')
s=s.replace("if (hit.type === 'door') destination = new THREE.Vector3(2, 0, character.position.z < -4 ? -4.7 : -3.25);", "if (hit.type === 'door') destination = character.position.z < -4 ? new THREE.Vector3(2,0,-4.85) : new THREE.Vector3(3.4,0,-2.9);")
a=s.index("  if (hit.type === 'door') {",s.index('function interact'));b=s.index('\n}\n// Trackpad',a)
s=s[:a]+'''  if (hit.type === 'door') {
    state.doorOpen = !state.doorOpen;
    // A command replaces the previous route. Recompute any later route against
    // the shared animated leaf; never walk through it while it is moving.
  }
  if (hit.type === 'lamp') hit.view.lampOn = !hit.view.lampOn;
  if (hit.type === 'chest') {
    if (state.chestOpen) { state.flower = true; carriedFlower.visible = true; }
    else if (state.key) state.chestOpen = true;
    else state.rattleUntil = state.time+.55;
  }''' +s[b:]
s=s.replace('const next = THREE.MathUtils.clamp(board.scale * factor, .28, 2.1);','const next = THREE.MathUtils.clamp(board.scale * factor, .12, 2.1);')
s=s.replace("  for (const view of views) { view.door = view.initialDoor; view.chestOpen = false; view.lampOn = view.mood === 'night'; view.rattleUntil = 0; }", "  state.doorOpen = true; state.doorAngle = -1.7; state.chestOpen = false; state.lidAngle = 0; state.rattleUntil = 0;\n  for (const view of views) view.lampOn = view.mood === 'night';")
s=s.replace('const distance = diff.length(), step = 2.05 * dt;', 'const distance = diff.length(), step = 2.7 * dt;\n    const candidate = character.position.clone().addScaledVector(diff,Math.min(1,step/Math.max(distance,.0001)));\n    if (blocked(candidate.x,candidate.z)) { state.path = []; state.pending = null; state.walking = false; return; }')
a=s.index('  for (const view of views) {\n    view.doorAngle');b=s.index('  if (fitAnimation)',a)
s=s[:a]+'''  state.doorAngle = THREE.MathUtils.damp(state.doorAngle,state.doorOpen ? -1.7 : 0,7,dt);
  state.lidAngle = THREE.MathUtils.damp(state.lidAngle,state.chestOpen ? 1.5 : 0,6,dt);
  door.rotation.y = state.doorAngle;
  lid.rotation.x = -state.lidAngle;
  world.updateMatrixWorld(true);
''' +s[b:]
a=s.index('    if (view.rattleUntil >');b=s.index('    renderer.setRenderTarget(view.target)',a)
s=s[:a]+'''    view.hasCharacter = characterVisible(view);
    if (state.rattleUntil > state.time) chest.rotation.z = Math.sin(state.time*45)*.018;
''' +s[b:]
a=s.index('// A read-only development snapshot');s=s[:a]+'''// Read-only development probes let browser checks audit coverage and collisions.
if (import.meta.env.DEV) {
  window.__demo = {
    snapshot: () => ({position:character.position.toArray(),walking:state.walking,pathLength:state.path.length,key:state.key,flower:state.flower,doorOpen:state.doorOpen,doorAngle:state.doorAngle,chestOpen:state.chestOpen,interactions:state.interactionCount,activeView:state.activeView.id,board:{...board},views:views.map(v=>({id:v.id,hasCharacter:characterVisible(v),cameraType:v.camera.type,keyVisible:v.key&&!state.key,lamp:v.lampOn}))}),
    project: (id,position) => {
      const v = views.find(v=>v.id===id), p = new THREE.Vector3(...position).project(v.camera);
      const x = (p.x+1)/2*v.w*v.face.scale.x+v.w*(1-v.face.scale.x)/2;
      const y = (1-p.y)/2*v.h*v.face.scale.y+v.h*(1-v.face.scale.y)/2;
      const cx = board.x+(v.x+x)*board.scale, cy = board.y+(v.y+y)*board.scale;
      return {x:cx,y:cy,inPanel:p.z>=-1&&p.z<=1&&pointInPolygon(x,y,v.points),inViewport:cx>=0&&cy>=0&&cx<innerWidth&&cy<innerHeight};
    },
    inspectHit: (x,y) => { const h=hitTest(x,y); return h ? {view:h.view.id,type:h.type,reason:h.reason,point:h.point?.toArray()} : null; },
    audit: positions => positions.map(([x,z])=>({position:[x,z],blocked:blocked(x,z),views:views.filter(v=>characterVisible(v,{x,z})).map(v=>v.id)})),
    route: position => findPath(new THREE.Vector3(...position)).map(p=>p.toArray()),
  };
}
'''
p.write_text(s)
