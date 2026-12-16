import test from 'node:test';import assert from 'node:assert/strict';
import {Game} from '../src/game.js';import {TouchControls,stickVector,touchAim} from '../src/touch.js';
// Minimal event targets exercise the real pointer handlers without a browser dependency.
class Surface{
 constructor(){this.handlers={};this.style={};this.hidden=false;this.capture=new Set();this.classes=new Set();this.classList={add:n=>this.classes.add(n),remove:n=>this.classes.delete(n),toggle:(n,on)=>on?this.classes.add(n):this.classes.delete(n)};this.child={};}
 addEventListener(n,fn){(this.handlers[n]??=[]).push(fn);}fire(n,id=1,x=66,y=66){for(const fn of this.handlers[n]||[])fn({pointerId:id,clientX:x,clientY:y,preventDefault(){}});}
 setPointerCapture(id){this.capture.add(id);}hasPointerCapture(id){return this.capture.has(id);}releasePointerCapture(id){this.capture.delete(id);this.fire('lostpointercapture',id);}getBoundingClientRect(){return {left:0,top:0,width:132,height:132};}querySelector(){return this.child;}setAttribute(n,v){this[n]=v;}
}
function setup(visualViewport){const nodes=new Map(),doc=new Surface(),win=new Surface(),saved=new Map();Object.assign(doc,{createElement:()=>new Surface(),body:{append(){}},documentElement:new Surface(),getElementById:id=>{if(!nodes.has(id))nodes.set(id,new Surface());return nodes.get(id);}});Object.assign(win,{visualViewport,innerWidth:820,innerHeight:1180});globalThis.document=doc;globalThis.window=win;globalThis.localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};Object.defineProperty(globalThis,'navigator',{configurable:true,value:{maxTouchPoints:5}});globalThis.matchMedia=()=>({matches:true});const g=new Game();g.newGame(73);const t=new TouchControls(g,{start(){}});t.update(.1);return {g,t,win,nodes};}
test('stick dead zone, clamping and isometric screen directions',()=>{assert.equal(stickVector(2,2).x,0);const v=stickVector(300,0);assert.equal(v.x,1);assert.equal(v.knobX,46);const {t}=setup();t.stick.fire('pointerdown',11,110,66);assert.deepEqual(t.vector,{x:1,y:-1});t.stick.fire('pointermove',11,66,22);assert.deepEqual(t.vector,{x:-1,y:-1});t.stick.fire('pointercancel',11);assert.deepEqual(t.vector,{x:0,y:0});});
test('independent fingers move, attack and block; releasing one preserves the others',()=>{const {g,t}=setup();t.stick.fire('pointerdown',1,110,66);const stamina=g.player.stamina;t.buttons.attack.fire('pointerdown',2);assert.ok(g.player.stamina<stamina);assert.ok(t.attack);t.buttons.block.fire('pointerdown',3);assert.ok(t.block);t.buttons.attack.fire('pointerup',2);assert.ok(!t.attack);assert.ok(t.block);assert.deepEqual(t.vector,{x:1,y:-1});t.buttons.block.fire('pointercancel',3);assert.ok(!t.block);assert.equal(t.stickId,1);t.stick.fire('pointerup',1);assert.deepEqual(t.vector,{x:0,y:0});});
test('pause, lost capture and orientation changes clear held controls',()=>{const {g,t,win}=setup();t.stick.fire('pointerdown',1,110,66);t.buttons.attack.fire('pointerdown',2);g.mode='pause';t.update(.01);assert.ok(t.root.hidden);assert.ok(!g.input.attack);assert.equal(t.stickId,null);assert.equal(t.pointers.size,0);g.mode='play';t.update(.1);t.buttons.block.fire('pointerdown',4);win.fire('resize');assert.ok(!t.block);t.stick.fire('pointerdown',5,66,110);t.stick.fire('lostpointercapture',5);assert.deepEqual(t.vector,{x:0,y:0});});
test('touch aiming ignores dead enemies and walls, with movement fallback',()=>{const {g}=setup();g.world.grid=Array.from({length:15},()=>Array(15).fill(0));g.world.w=g.world.h=15;g.player.x=4.5;g.player.y=4.5;g.world.enemies=[{x:5.5,y:4.5,dead:true},{x:6.5,y:4.5},{x:4.5,y:7}];g.world.grid[4][5]=1;assert.deepEqual(touchAim(g,{x:1,y:-1}),{x:0,y:2.5});g.world.enemies[2].dead=true;assert.deepEqual(touchAim(g,{x:1,y:-1}),{x:1,y:-1});});
test('touch action opens a nearby chest and dodge follows the stick',()=>{const {g,t}=setup();g.world.chests=[{x:g.player.x,y:g.player.y,opened:false}];g.world.drops=[];t.update(.1);t.buttons.interact.fire('pointerdown',2);assert.ok(g.world.chests[0].opened);t.buttons.interact.fire('pointerup',2);t.stick.fire('pointerdown',1,110,66);t.buttons.dodge.fire('pointerdown',3);assert.ok(g.player.roll>0);assert.ok(g.player.rollDir.x>0&&g.player.rollDir.y<0);});

test('WebKit gestures only belong to the active play surfaces',()=>{
 const {g,t,nodes}=setup();
 const surfaces=[nodes.get('world'),nodes.get('hud'),t.root];
 for(const mode of ['title','play','pause','inventory','dead']){
  g.mode=mode;
  for(const surface of surfaces)for(const type of ['gesturestart','gesturechange']){
   let cancelled=false;
   for(const handler of surface.handlers[type]||[]){
    handler({cancelable:true,preventDefault(){cancelled=true;}});
   }
   assert.equal(cancelled,mode==='play',mode+' '+type);
  }
 }
});

test('pinched and panned viewport fits both thumbs, keeps coordinates local and releases menus',()=>{
 const view=Object.assign(new Surface(),{width:820,height:1180,offsetLeft:0,offsetTop:0});
 const {t,g,nodes}=setup(view);
 const world=nodes.get('world'),hud=nodes.get('hud');
 assert.ok(!world.style.transform);
 Object.assign(view,{width:164,height:236,offsetLeft:150,offsetTop:166});
 view.fire('resize');
 const scale=t.bounds.scale;
 for(const surface of [t.root,hud,world]){
  assert.equal(surface.style.left,'150px');
  assert.equal(surface.style.top,'166px');
  assert.equal(surface.style.transform,'scale('+scale+')');
  assert.ok(Math.abs(parseFloat(surface.style.width)*scale-164)<.01);
  assert.ok(Math.abs(parseFloat(surface.style.height)*scale-236)<.01);
 }
 view.offsetLeft=98;view.fire('scroll');
 assert.equal(t.root.style.left,'98px');
 const rect={left:98,top:166,width:132*scale,height:132*scale};
 t.stick.getBoundingClientRect=world.getBoundingClientRect=()=>rect;
 const x=98+110*scale,y=166+66*scale;
 const pointer=t.pointerPoint({clientX:x,clientY:y});
 assert.ok(Math.abs(pointer.x-110)<.01&&Math.abs(pointer.y-66)<.01);
 t.stick.fire('pointerdown',1,x,y);t.buttons.attack.fire('pointerdown',2);
 assert.ok(t.vector.x>.99&&t.vector.y<-.99&&t.attack);
 g.mode='pause';t.update(.1);
 assert.ok(t.root.hidden&&!t.attack&&!t.bounds);
 assert.equal(world.style.transform,'');
 g.mode='play';t.update(.1);assert.ok(!t.root.hidden&&t.bounds);
 Object.assign(view,{width:820,height:1180,offsetLeft:0,offsetTop:0});view.fire('resize');
 assert.equal(t.root.style.height,'');
 assert.deepEqual(t.pointerPoint({clientX:45,clientY:80}),{x:45,y:80});
});

test('browser bars shrink just the visible region without releasing either finger',()=>{
 const view=Object.assign(new Surface(),{width:820,height:1180,offsetLeft:0,offsetTop:0});
 const {t}=setup(view);
 t.stick.fire('pointerdown',1,105,66);t.buttons.attack.fire('pointerdown',2);
 view.height=1090;view.fire('resize');
 assert.equal(t.root.style.height,'1090px');
 assert.equal(t.root.style.transform,'');
 assert.equal(t.stickId,1);assert.ok(t.attack);
});
