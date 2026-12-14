import test from 'node:test';
import assert from 'node:assert/strict';
import {createNavigator} from '../src/navigation.js';

function fixture() {
  const door={open:true,angle:-1.7};
  const obstacles=[
    {x:-2,z:-4.07,w:6,d:.17},{x:4,z:-4.07,w:2,d:.17},
    {x:.5,z:-12.75,w:.2,d:17.5},{x:3.5,z:-14.5,w:.2,d:21},
    {x:-1.5,z:-21.4,w:4,d:.2},
    {x:-.7,z:.65,w:1.85,d:1.12},
  ];
  return {door,nav:createNavigator({obstacles,getDoor:()=>door})};
}
function assertWalkable(nav,start,path) {
  assert.ok(path.length,'A route must exist');
  let previous=start;
  for(const next of path) {
    for(let i=1;i<=5;i++) {
      const t=i/5;
      assert.equal(nav.blocked(previous.x+(next.x-previous.x)*t,previous.z+(next.z-previous.z)*t),false,'Entire movement segment must be clear');
    }
    previous=next;
  }
}
test('A closed or still-opening shared door blocks the hallway from either side',()=>{
  const {door,nav}=fixture();
  for(const physicalState of [{open:false,angle:0},{open:true,angle:-.6},{open:false,angle:-1.7}]) {
    Object.assign(door,physicalState);
    assert.deepEqual(nav.findPath({x:2,z:-3},{x:2,z:-8}),[]);
    assert.deepEqual(nav.findPath({x:2,z:-8},{x:2,z:-3}),[]);
  }
});
test('An open doorway is traversable, while its swung leaf stays solid',()=>{
  const {nav}=fixture(),start={x:2,z:-3};
  assertWalkable(nav,start,nav.findPath(start,{x:2,z:-10}));
  assert.equal(nav.blocked(.98,-3.1),true);
});
test('Routes go around furniture without cutting its corners',()=>{
  const {nav}=fixture(),start={x:.75,z:2.2};
  const path=nav.findPath(start,{x:-1.9,z:-1.5});
  assertWalkable(nav,start,path);
  let length=0,previous=start;
  for(const p of path){length+=Math.hypot(p.x-previous.x,p.z-previous.z);previous=p;}
  assert.ok(length>Math.hypot(-1.9-start.x,-1.5-start.z)+.15);
});
test('The hallway connects to the wider end room without crossing its side walls',()=>{
  const {nav}=fixture(),start={x:2,z:-19};
  const path=nav.findPath(start,{x:-2,z:-23});
  assertWalkable(nav,start,path);
  assert.ok(path.filter(p=>p.x<.5).every(p=>p.z< -21.6));
});
test('Clicks outside the enclosed walkable space cannot snap into it',()=>{
  const {nav}=fixture();
  assert.deepEqual(nav.findPath({x:2,z:-8},{x:-2,z:-12}),[]);
});
