import {Game,advanceGame} from './game.js';
import {Renderer} from './render.js';
import {AudioEngine} from './audio.js';
import {UI} from './ui.js';
import {TouchControls,touchAim} from './touch.js';
const game=new Game(),audio=new AudioEngine(),renderer=new Renderer(document.getElementById('world'),game),touch=new TouchControls(game,audio),ui=new UI(game,renderer,audio);
const keys=new Set();let pointer={x:innerWidth*.6,y:innerHeight*.5},last=performance.now(),footstep=0,mouseAttack=false,mouseBlock=false;
game.onEvent=(type,data)=>{if(type==='start'){audio.resetScore();audio.configure(game.state.settings);}
 if(type==='ui'&&game.mode!=='play')audio.update(false);
 audio.sound(type,data);if(type==='hurt')renderer.shake=1.8;if(type==='slam')renderer.shake=Math.max(renderer.shake,3);if(type==='ui'||type==='start'){if(game.mode!=='play'){touch.reset();keys.clear();mouseAttack=mouseBlock=false;}ui.render();}if(type==='saved')document.getElementById('save-status').textContent=data.ok?'Lokal gespeichert':'Speichern nicht möglich';};
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
 // Leave button activation, range keys, checkboxes and form editing to the browser.
 if(k==='escape'&&!e.repeat){
  if(game.mode==='title'){ui.render();return;}
  if(game.mode==='help'){game.mode=ui.helpFrom;ui.render();return;}
  if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))e.preventDefault();
  if(['map','character','inventory'].includes(game.mode))game.toggle(game.mode);
  else game.toggle('pause');
  return;
 }
 if(e.target.closest('input,select,textarea,button,a,[contenteditable]')&&
    !(game.mode===({i:'inventory',m:'map',c:'character'})[k]))return;
 if(['i','c','m'].includes(k)&&!e.repeat){
  game.toggle(({i:'inventory',m:'map',c:'character'})[k]);return;
 }
 if(game.mode!=='play'||e.target!==canvas||![' ','w','a','s','d','e','q'].includes(k))return;
 e.preventDefault();keys.add(k);if(e.repeat)return;
 audio.start();
 if(k==='e')game.interact();
 if(k==='q')game.heal();
 if(k===' ')game.dodge();
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')pointer={x:e.clientX,y:e.clientY};});
const canvas=document.getElementById('world');canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||game.mode!=='play')return;audio.start();pointer={x:e.clientX,y:e.clientY};if(e.button===0)mouseAttack=true;if(e.button===2)mouseBlock=true;canvas.focus();});window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')return;if(e.button===0)mouseAttack=false;if(e.button===2)mouseBlock=false;});canvas.addEventListener('contextmenu',e=>e.preventDefault());window.addEventListener('pointercancel',()=>{mouseAttack=mouseBlock=false;});
window.addEventListener('focus',()=>audio.focus(!document.hidden));
function blur(){audio.focus(false);audio.update(false);keys.clear();mouseAttack=mouseBlock=false;touch.reset();if(game.mode==='play'){game.mode='pause';game.persist();ui.render();}}
window.addEventListener('blur',blur);document.addEventListener('visibilitychange',()=>{last=performance.now();nextFrame=0;if(document.hidden)blur();else audio.focus(document.hasFocus());});window.addEventListener('beforeunload',()=>game.persist());
const fpsText=document.getElementById('fps');
let sampleStart=null,sampleFrames=0;
let nextFrame=0,mobileRate=60,slowTime=0,fastTime=0;
function frame(now){
 const automatic=game.state?.settings.quality==='auto';
 if(!automatic&&mobileRate!==60){mobileRate=60;slowTime=fastTime=nextFrame=0;}
 if(renderer.mobile){const interval=1000/(game.mode==='play'?mobileRate:15);if(now+.5<nextFrame){requestAnimationFrame(frame);return;}nextFrame=now+interval-Math.max(0,(now-nextFrame)%interval);}
 const showFps=game.mode==='play'&&game.state?.settings.showFps===1;
 if(showFps){
  if(sampleStart===null){sampleStart=now;sampleFrames=0;fpsText.textContent='';}
  else if(++sampleFrames&&now-sampleStart>=1000){
   fpsText.textContent=Math.round(sampleFrames*1000/(now-sampleStart))+' FPS · '+(renderer.economy?'Reduziert':renderer.assist?'Entlastet':'Voll');sampleStart=now;sampleFrames=0;
  }
 }else sampleStart=null;
 if(fpsText.hidden===showFps)fpsText.hidden=!showFps;
 const dt=Math.min((now-last)/1000,.2);last=now;touch.update(dt);const sx=(keys.has('d')?1:0)-(keys.has('a')?1:0),sy=(keys.has('s')?1:0)-(keys.has('w')?1:0),keyboard=sx||sy;game.input.x=keyboard?sx+sy:touch.vector.x;game.input.y=keyboard?sy-sx:touch.vector.y;game.input.attack=mouseAttack||touch.attack;game.input.block=mouseBlock||touch.block;if(game.player){if(touch.enabled&&!mouseAttack&&!mouseBlock){if(touch.attack||touch.block)game.input.aim=touchAim(game,touch.vector);else{game.bowTarget=null;game.input.aim=touch.vector.x||touch.vector.y?touch.vector:game.player.face;}}else{game.input.aim=renderer.pointerAim(pointer);}}advanceGame(game,dt);renderer.fallback=mobileRate===30;renderer.draw(dt);ui.update(dt);if(game.player?.moving&&game.mode==='play'){footstep+=dt;if(footstep>.32){audio.sound('step',game.world.inside);footstep=0;}}if(renderer.mobile&&automatic&&game.mode==='play'){
  const cost=performance.now()-now;
  if(mobileRate===60){
   slowTime=dt>.024||cost>19?slowTime+dt:Math.max(0,slowTime-dt*.5);
   if(slowTime>.65){mobileRate=30;fastTime=0;slowTime=0;}
  }else{
   fastTime=cost<10&&dt<.040?fastTime+dt:0;
   if(fastTime>5){mobileRate=60;fastTime=0;slowTime=0;}
  }
 }
 requestAnimationFrame(frame);}
window.addEventListener('error',e=>{const f=document.getElementById('fatal');f.hidden=false;f.textContent='Das Spiel wurde durch einen Fehler unterbrochen: '+e.message+'. Lade die Seite neu, um den letzten gespeicherten Stand fortzusetzen.';});
requestAnimationFrame(frame);
