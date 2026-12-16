import test from 'node:test';
import assert from 'node:assert/strict';
import {FieldPages} from '../src/render.js';

function setup(t,width,height,mobile){
 const ctx={setTransform(){},drawImage(){},clearRect(){},fillRect(){}};
 const mock={document:{createElement:()=>({getContext:()=>ctx})},window:{devicePixelRatio:3}};
 for(const [key,value] of Object.entries(mock)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key];});
 }
 const r={ctx,width,height,mobile,zoom:1,camera:{x:0,y:0},game:{input:{x:0,y:0}}};
 const world={w:64,h:64,grid:Array.from({length:64},()=>Array(64).fill(0))};
 const cache=new FieldPages(r,world,{ground:'#123'},0,'test');
 cache.build=function*(_,job){job.surface={width:192,height:192};yield;};
 return {r,cache};
}
for(const [w,h,m] of [[844,390,true],[390,844,true],[1280,720,false],[3840,2160,false]]){
 test('bounds, pins and eviction at '+w+'x'+h,t=>{
  const {r,cache:c}=setup(t,w,h,m);
  for(const x of [0,5000,-5000,0]){
   r.camera.x=x;
   for(let i=0;i<300;i++){
    c.draw(r);
    assert.ok(c.bytes<=c.maxBytes);
    assert.ok(c.pages.size<=c.capacity);
    if(!c.pending.length&&!c.job)break;
   }
   assert.ok(!c.pending.length&&!c.job);
   assert.ok([...c.pinned].every(k=>c.pages.has(k)));
  }
  assert.ok(c.evictions>0);
 });
}
test('first moving frame and reversal yield to input without starving detail',t=>{
 const {r,cache:c}=setup(t,844,390,true);
 r.game.input.x=1;c.draw(r);assert.equal(c.built,0);
 c.draw(r);assert.ok(c.built>0);
 const before=c.built;
 c.lastDefer=-100;r.game.input.x=-1;c.draw(r);assert.equal(c.built,before);
 r.game.input.x=1;c.draw(r);assert.ok(c.built>before);
});
