import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/game.js';
import {decode,encode} from '../src/storage.js';
import {warningNotes,AudioEngine} from '../src/audio.js';
import {updateEnemies} from '../src/ai.js';
import {enemy,passable,flowField,direction} from '../src/world.js';
function run(ch=1,seed=73){const g=new Game();g.persist=()=>true;g.newGame(seed);g.state.chapter=ch;g.createChapter();return g;}
function clearMarks(g,w){
 for(let t=0;t<200;t++){
  const m=w.marks?.find(m=>!m.done);
  if(!m)return;
  Object.assign(g.player,{x:m.x,y:m.y});
  g.interact();
  if(!m.done)g.update(.05);
 }
 assert.fail('No progress '+w.chapter+' '+JSON.stringify(w.marks));
}

test('death keeps opened rooms, recovered seals and unique drops, and clears input',()=>{
 for(const ch of [1,2,7,8,9,10]){
  const g=run(ch);g.enter();const w=g.world;
  clearMarks(g,w);
  Object.assign(g.player,w.refuge);g.update(.05);assert.equal(w.rested,true);
  const target=w.enemies.find(e=>!e.boss);g.damageEnemy(target,9999);
  const drops=w.drops.length;g.player.invulnerable=0;g.input.attack=true;
  g.damagePlayer(10000,g.player);g.retry();assert.ok(target.dead);assert.equal(w.drops.length,drops);
  assert.equal(g.input.attack,false);assert.equal(g.player.x,w.refuge.x);assert.equal(g.player.y,w.refuge.y);
  assert.equal(w.awake,false);assert.ok(w.enemies.filter(e=>e.boss).every(e=>e.hp===e.maxHp));
  assert.ok(passable(w,g.player.x,g.player.y,g.player.radius));
 }
});
test('an old or new wounded adventurer can leave each keep and come back',()=>{
 for(let ch=1;ch<=10;ch++){const g=run(ch);for(const m of g.world.marks||[])m.done=true;
  Object.assign(g.player,g.world.exit);g.interact();assert.ok(g.world.inside);Object.assign(g.player,g.world.exit);
  g.interact();assert.ok(!g.world.inside);assert.ok(passable(g.world,g.player.x,g.player.y,.23));}
});
test('a foot caught between trunks has a real steering vector after a dodge',()=>{
 const g=run(5,283),w=g.world;Object.assign(g.player,{x:17.429040155908766,y:44.96137332876838});
 const m=w.marks[0],v=direction(w,g.player,m,flowField(w,m));assert.ok(Math.hypot(v.x,v.y)>0);
});
test('warnings use shape and phase while mute leaves the simulation identical',()=>{
 assert.equal(new Set(['hook','slam','cone'].map(id=>warningNotes({id}).join())).size,3);
 assert.notDeepEqual(warningNotes({id:'hook',boss:true}),warningNotes({id:'hook',boss:true,phase:1}));
 const sample=muted=>{
  const g=run(),w=g.world;w.grid=w.grid.map(r=>r.map(()=>0));
  const a=new AudioEngine();a.muted=muted;let warning;
  g.onEvent=(kind,data)=>{a.sound(kind,data);if(kind==='enemyattack')warning=data;};
  const e=enemy('archer',g.player.x+4,g.player.y,1,'test');e.cooldown=0;w.enemies=[e];
  updateEnemies(g,.05);assert.equal(warning.id,'volley');assert.equal(warning.shape,'line');
  assert.equal(warning.windup,e.timer);assert.ok(e.tele.length);
  const angle=e.aim;g.player.y+=2;for(let i=0;i<16;i++)updateEnemies(g,.05);
  assert.equal(g.projectiles.length,1);assert.equal(Math.atan2(g.projectiles[0].vy,g.projectiles[0].vx),angle);
  return g.projectiles;
 };assert.deepEqual(sample(true),sample(false));
});
test('damaged optional areas cannot be imported',()=>{
 const g=run(3);g.state.worlds.inside.crypt.bend=-1;assert.throws(()=>decode(encode(g.state)));
});
