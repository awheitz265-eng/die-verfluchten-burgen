import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioEngine,encounterMix} from '../src/audio.js';
import {METRE,playBarNote} from '../src/score.js';
function clock(){
 const a=new AudioEngine();
 a.context={state:'running',currentTime:0};a.scoreBus={gain:{setTargetAtTime(){}}};
 a.notes=[];a.tone=(...args)=>a.notes.push(args);
 return a;
}
const bar=(piece,b,phase=0)=>{
 const ticks=[];
 for(let i=0;i<METRE[piece].beats;i++){
  playBarNote(piece,b*METRE[piece].beats+i,'explore',phase,(...args)=>ticks.push([i,...args]));
 }
 return ticks;
};
test('three encounters change scoring only at bar lines and never restart the forest',()=>{
 const a=clock(),clean=clock(),switches=[];
 let prev;
 for(let i=0;i<460;i++){
  a.context.currentTime=clean.context.currentTime=i/10;
  a.update(true,false,false,1,[22,171,324].some(t=>i>=t&&i<t+7));clean.update(true);
  assert.equal(a.step,clean.step);assert.equal(a.nextNote,clean.nextNote);
  if(prev!==a.layerState){assert.equal((a.step-1)%6,0);switches.push(a.layerState);prev=a.layerState;}
 }
 assert.deepEqual(switches,['explore',...Array(3).fill(['battle','return','explore']).flat()]);
 assert.ok(a.step>144);assert.ok(a.notes.length>clean.notes.length);
});
test('different phrase, cadence, meter and boss pulse without a combat stem',()=>{
 assert.deepEqual(bar('meadow',0).filter(n=>n[1]==='lute'&&n[4]>.13).map(n=>n[2]),[62,65,67,69]);
 assert.deepEqual(bar('meadow',2).filter(n=>n[1]==='reed').map(n=>n[2]),[84,83,81,79]);
 assert.notDeepEqual(bar('meadow',7),bar('meadow',15));
 for(let i=0;i<4;i++)assert.notDeepEqual(bar('meadow',8+i),bar('meadow',i));
 for(const k of Object.keys(METRE))for(let i=0;i<16;i++)assert.deepEqual(bar(k,i),bar(k,i+16));
 assert.deepEqual([0,1,2].map(x=>bar('boss',0,x).filter(n=>n[1]==='drum').length),[2,4,6]);
 assert.notEqual(METRE.hall.eighth,METRE.meadow.eighth);
});
test('nearby sleeping boss stays silent, living twin controls the phase',()=>{
 const p={x:1,y:1},e={...p,boss:true,hp:100,maxHp:100,phase:1,state:'patrol'};
 const w={vigil:1,enemies:[e,{...e,phase:2}]};
 assert.equal(encounterMix(w,p).boss,false);
 w.awake=true;assert.equal(encounterMix(w,p).phase,2);
 w.enemies[1].dead=true;assert.equal(encounterMix(w,p).phase,1);
 w.seal=true;assert.equal(encounterMix(w,p).boss,false);
 w.unsealed=true;e.dead=true;assert.equal(encounterMix(w,p).boss,false);
});
test('app stalls skip elapsed beats in one update. Zero music still advances the score',()=>{
 const a=clock();a.music=0;a.update(true);a.context.currentTime=21.1;a.update(true);
 assert.ok(a.step>=69);assert.equal(a.notes.length,0);
 a.music=1;a.context.currentTime+=300;a.update(true);assert.ok(a.step>1000&&a.notes.length<6);
 const s=a.step;a.update(false);a.context.currentTime+=.05;a.update(true);
 assert.ok(Math.abs(a.step-s)<=1);
});
