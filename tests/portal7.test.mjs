import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioEngine} from '../src/audio.js';
function machine(){
 const a=new AudioEngine();
 a.context={state:'running',currentTime:0};a.scoreBus={gain:{setTargetAtTime(){}}};
 a.tone=()=>{};
 const at=(time,inside=false,chapter=1,boss=false)=>{
  a.context.currentTime=time;
  a.update(true,boss,inside,chapter,false);
  return a.step;
 };
 return {a,at};
}
test('three fast portal returns continue the score with a fresh clock and no retained layer',()=>{
 const {a,at}=machine();at(0);at(2.5);
 for(let i=0;i<3;i++){
  const t=3+i,step=a.step;
  at(t,true);assert.equal(a.scene,'hall1');
  const next=at(t+.15);
  assert.equal(next,step+1);
  assert.equal(a.scene,'meadow1');assert.ok(a.nextNote>t+.15&&a.nextNote<t+.5);
  assert.equal(a.layerState,'explore');
 }
});
test('late returns, boss, other chapters and new games never inherit the last gate cursor',()=>{
 const {a,at}=machine();
 at(0);at(3);at(3.2,true);assert.equal(at(10),1);
 at(12);at(12.1,true);assert.equal(at(12.2,false,2),1);
 at(13,true,2);assert.equal(at(14,true,2,true),1);assert.equal(at(14.1,true,2),1);
 a.resetScore();assert.equal(a.previousRoom,null);assert.equal(at(14.2),1);
});
test('a paused gate never opens or reschedules on a background update',()=>{
 const {a,at}=machine();at(0);at(2.7,true);a.focus(false);
 const before=a.step;at(2.9);assert.equal(a.active,false);assert.equal(a.step,before);
 a.focus(true);assert.equal(a.active,false);at(3);assert.equal(a.active,true);
});
