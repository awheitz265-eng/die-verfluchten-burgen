import test from 'node:test';
import assert from 'node:assert/strict';
import {Renderer} from '../src/render.js';
import {stridePose,heroFrame} from '../src/animation.js';
import {Game,advanceGame} from '../src/game.js';
import {decode,encode} from '../src/storage.js';
const camera=()=>Object.assign(Object.create(Renderer.prototype),{canvas:{clientWidth:1280,clientHeight:720},camera:{x:0,y:0}});
test('changing the internal raster keeps the camera and projected feet',()=>{
 const r=camera(),w={};r.resize();r.trackCamera(w,{x:0,y:0},.01,0,'play');
 r.trackCamera(w,{x:42,y:84},.04,0,'play');
 const before=r.project(1,2);
 r.assist=true;r.resize();assert.equal(r.canvas.width,1024);
 assert.equal(r.lastWorld,w);assert.deepEqual(r.project(1,2),before);
 r.trackCamera(w,{x:42,y:84},.2,0,'pause');assert.deepEqual(r.project(1,2),before);
 r.trackCamera(w,{x:42,y:84},.016,1,'play');assert.deepEqual(r.camera,{x:42,y:84});
 r.trackCamera({},{x:-19,y:13},.016,1,'play');assert.deepEqual(r.camera,{x:-19,y:13});
});
test('constant speed tracks independently of 10, 30, 60 or 120 Hz',()=>{
 const endpoints=[10,30,60,120].map(hz=>{
  const r=camera(),world={};
  for(let i=0;i<=hz;i++)r.trackCamera(world,{x:120*i/hz,y:0},1/hz,0,'play');
  return r.camera.x;
 });assert.ok(Math.max(...endpoints)-Math.min(...endpoints)<1e-6);
});
test('mobile camera and hero use one subpixel anchor',()=>{
 const r=camera(),world={};r.mobile=true;r.resize();
 const x=9.35,y=11.78;
 r.trackCamera(world,{x:(x-y)*42*r.zoom,y:(x+y)*21*r.zoom},1/30,0,'play');
 const a=r.project(x,y);assert.ok(Math.hypot(a.x-640,a.y-360)<1e-7);
});
test('stepping continues underneath combat. Pose weight settles, hit and roll interrupt',()=>{
 const p={vx:1,vy:-1,moving:true,step:0,cooldown:.45},s={kind:'sword',weapon:{cooldown:.45}};
 let prev=null;const phases=new Set();
 for(let i=0;i<24;i++){
  p.step=(i+.5)/15;prev=stridePose(p,false,prev,1/60);
  phases.add(prev.index);assert.equal(heroFrame(p,s,{},0),'hero-sword-attack-4');
 }
 assert.equal(phases.size,24);assert.equal(stridePose({...p,roll:.1},false,prev,.01),null);
 assert.equal(stridePose({...p,hurt:.1},false,prev,.01),null);p.moving=false;
 for(let i=0;i<6;i++)prev=stridePose(p,false,prev,1/60);
 assert.equal(prev,null);assert.equal(stridePose(p,false,null,-.01),null);
});
test('retry view epoch does not enter the save and 100 ms still uses two steps',()=>{
 const g=new Game();g.newGame(73);g.enter();g.mode='dead';g.retry();
 assert.equal(g.viewEpoch,1);assert.ok(!('viewEpoch' in decode(encode(g.state))));
 const steps=[];advanceGame({update:dt=>steps.push(dt)},.1);assert.deepEqual(steps,[.05,.05]);
});
