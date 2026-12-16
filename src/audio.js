import {METRE,PARTIALS,playBarNote} from './score.js';
// A musical encounter follows the simulation. Proximity to an inactive boss is insufficient.
export function encounterMix(world,p){
 let boss=false,combat=false,phase=0;
 for(const e of world.enemies){
  if(e.dead)continue;
  if(e.boss){
   const engaged=world.vigil?world.awake:e.hp<e.maxHp||['windup','charge','channel','leap','recover'].includes(e.state);
   if(engaged&&(!world.seal||world.unsealed)){boss=true;phase=Math.max(phase,e.phase||0);}
  }else if(e.state!=='patrol'&&Math.hypot(e.x-p.x,e.y-p.y)<6)combat=true;
 }
 return {boss,phase,combat};
}
const EFFECTS={
 death:[196,38,.75],phase:[147,390,.5],checkpoint:[330,660,.44],
 swing:[185,58,.12],hit:[112,40,.14],hurt:[190,75,.23],coin:[880,1175,.12],bow:[630,145,.14],
 block:[480,180,.12],roll:[132,62,.17],door:[95,46,.35],chest:[392,523,.22],heal:[440,660,.32],
 levelup:[523,659,.24],rescue:[523,784,.3],bossdefeat:[294,392,.32],slam:[105,30,.39],
 summon:[196,370,.44],nova:[392,110,.33],blink:[800,270,.18],quest:[587,740,.23],rally:[155,80,.21]
};
export function warningNotes({id,boss,phase=0,shape}){
 const shift=(boss?.82:1)*(1+phase*.12);
 const line=['charge','cross','hook','iceLanes','snipe','volley'].includes(id)||shape==='line';
 const contact=['melee','cone','gale'].includes(id);
 return (line?[530,1060]:contact?[246,174]:[740,494,370]).map(f=>f*shift);
}
const MIX_KEY='burgen-mix-1';
export class AudioEngine{
 constructor(){
  this.context=null;this.music=.22;this.sfx=.5;this.muted=false;this.scene='';this.step=0;
  this.nextNote=0;this.foot=0;this.voices=new Set();this.peakVoices=0;
  try{const mix=JSON.parse(localStorage.getItem(MIX_KEY));if(mix&&[mix.music,mix.sfx].every(v=>Number.isFinite(v)&&v>=0&&v<=1))this.configure(mix);}catch{}
 }
 configure(settings,remember=false){
  this.music=settings.music;this.sfx=settings.sfx;this.muted=!!settings.muted;
  const ctx=this.context;
  if(ctx){
   this.master.gain.setTargetAtTime(this.muted?0:.82,ctx.currentTime,.009);
   this.fxBus.gain.setTargetAtTime(this.sfx,ctx.currentTime,.014);
   this.airBus.gain.setTargetAtTime(this.sfx,ctx.currentTime,.014);
   if(this.muted)this.update(false);
  }
  if(remember)try{localStorage.setItem(MIX_KEY,JSON.stringify({music:this.music,sfx:this.sfx,muted:this.muted}));}catch{}
 }
 start(){
  if(!this.context){
   const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;
   try{this.attach(new C());}catch{return;}
  }
  if(globalThis.document?.hasFocus())this.focus(true);
  if(this.context.state==='suspended')this.context.resume().catch(()=>{});
 }
 attach(ctx){
  this.context=ctx;
  const limiter=ctx.createWaveShaper();
  limiter.curve=Float32Array.from({length:2049},(_,i)=>.93*Math.tanh((i-1024)/1024));
  limiter.connect(ctx.destination);
  this.bus=(target,volume)=>{const node=ctx.createGain();node.gain.value=volume;node.connect(target);return node;};
  this.output=this.bus(limiter,1);this.master=this.bus(this.output,this.muted?0:.82);
  this.scoreBus=this.bus(this.master,0);this.fxBus=this.bus(this.master,this.sfx);
  this.airBus=this.bus(this.master,this.sfx);
  this.alarms=new Map();this.waves=new Map();this.foreground=true;
 }
 focus(value){
  if(!this.context)return;
  this.foreground=value;
  if(!value){
   this.deathUntil=0;
   if(!this.active)this.silence(this.context.currentTime);
   this.update(false);
  }
 }
 gate(active){
  if(!this.output)return;
  const open=!!(this.foreground&&active);
  if(this.open===open)return;
  this.open=open;this.output.gain.setTargetAtTime(open?1:0,this.context.currentTime,open?.012:.005);
 }
 // Only hold future automation on the gain being retired. Never recycle a scene bus.
 fade(node,now,seconds){
  if(!node)return;
  const gain=node.gain;
  if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now);
  else{const v=gain.value;gain.cancelScheduledValues(now);gain.setValueAtTime(v,now);}
  gain.linearRampToValueAtTime(0,now+seconds);
 }
 retire(o,now,seconds){
  if(o.end<=now+seconds)return;
  this.fade(o.envelope,now,seconds);o.end=now+seconds;o.stop(o.end);
 }
 silence(now,keepDeath=false){
  for(const o of this.voices)if(!(keepDeath&&o.death))this.retire(o,now,.015);
  this.alarms?.clear();this.duckUntil=0;this.contactUntil=0;
  this.fade(this.layer,now,.015);this.fade(this.airLayer,now,.015);
  this.layer=this.airLayer=null;
 }
 changeScene(now,piece){
  if(!this.bus)return;
  this.fade(this.layer,now,.24);this.fade(this.airLayer,now,.24);
  for(const o of this.voices)if(o.layer){
   if(o.layer===this.layer||o.layer===this.airLayer){
    if(o.end>now+.25){o.stop(now+.25);o.end=now+.25;}
   }else this.retire(o,now,.02);
  }
  this.layer=this.bus(this.scoreBus,0);this.airLayer=this.bus(this.airBus,0);
  for(const node of [this.layer,this.airLayer]){
   node.gain.setValueAtTime(0,now);node.gain.linearRampToValueAtTime(1,now+.24);
  }
  // Two quiet, filtered early reflections. No feedback loop or external impulse response.
  this.instrument=this.bus(this.layer,1);
  for(const [delay,v] of piece==='meadow'?[[.043,.095],[.084,.044]]:[[.067,.165],[.139,.09]]){
   const tap=this.context.createDelay(.2),filter=this.context.createBiquadFilter();
   tap.delayTime.value=delay;filter.frequency.value=1850;filter.Q.value=.35;
   this.instrument.connect(tap);tap.connect(filter);filter.connect(this.bus(this.layer,v));
  }
 }
 register(o,g,t,end){
  o.end=end;o.envelope=g;o.death=!!this.deathVoice;
  this.voices.add(o);this.peakVoices=Math.max(this.peakVoices,this.voices.size);
  o.onended=()=>{this.voices.delete(o);o.disconnect();g.disconnect();};
  o.start(t);o.stop(end);
 }
 // A fixed local noise table and cursor never touch the campaign random stream.
 air(piece,chapter,now){
  if(!this.airLayer||this.sfx<=0||this.muted||this.voices.size>=30||piece==='boss')return;
  const ctx=this.context;
  if(!this.wind){
   const buffer=ctx.createBuffer(1,64000,16000),data=buffer.getChannelData(0);
   let seed=1879;
   for(let i=0;i<data.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    data[i]=seed/2147483648-1;
   }
   this.wind=buffer;
  }
  const n=this.rustle=(this.rustle||0)+1,hall=piece==='hall';
  const start=now+.025,len=hall?2.82:2.16+.29*(n%5);
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  source.buffer=this.wind;source.playbackRate.value=.85+.04*(n%4);
  filter.type='bandpass';filter.Q.value=hall?2.9:.81;
  const freq=hall?235+chapter*6:[660,1210,470,950][(n+chapter)%4];
  filter.frequency.setValueAtTime(freq,start);
  filter.frequency.exponentialRampToValueAtTime(freq*(hall?1.21:.45),start+len);
  gain.gain.setValueAtTime(0,start);
  gain.gain.linearRampToValueAtTime(hall?.105:.049,start+len*.36);
  gain.gain.linearRampToValueAtTime(0,start+len);
  source.connect(filter);filter.connect(gain);gain.connect(this.airLayer);
  source.layer=this.airLayer;this.register(source,gain,start,start+len+.01);
  if(hall&&n%2===1)this.tone(587.33,.82,.026,'bell',.51,undefined,true,'air');
  if(!hall&&n%3===2){
   this.tone(1460,.095,.018,'sine',1.29,1820,true,'air');
   this.tone(1750,.135,.014,'sine',1.46,1380,true,'air');
  }
 }
 // Each motif owns one oscillator for its full duration. Simultaneous repeats
 // of the same contour share it, leaving room for different warnings.
 alarm(data,now){
  const notes=warningNotes(data),key=notes.join('/');
  if(now<(this.alarms.get(key)||0)||this.voices.size>=40)return;
  const ctx=this.context,o=ctx.createOscillator(),g=ctx.createGain();
  o.type='triangle';g.gain.value=0;o.connect(g);g.connect(this.fxBus);
  notes.forEach((f,i)=>{
   const t=now+i*.078;
   o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.97,t+.074);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(data.boss?.175:.145,t+.012);
   g.gain.exponentialRampToValueAtTime(.0001,t+.076);
  });
  this.alarms.set(key,now+.105);o.motif=notes;
  // Only the short falling pair intersects the sword sweep near 174 Hz.
  if(notes.length===2&&notes[1]<notes[0])this.contactUntil=now+.156;
  this.register(o,g,now,now+notes.length*.078);
 }
 tone(freq,duration,volume,type='sine',delay=0,end=freq,music=false,busName=''){
  const ctx=this.context;
  if(!ctx||ctx.state!=='running'||this.muted||volume<=0||this.voices.size>=32)return;
  const air=busName==='air';
  if(!music){
   let burst=0;for(const o of this.voices)if(!o.layer&&!o.motif)burst++;
   volume*=Math.min(1,3/(burst+1))**2;
  }else if(!air){
   let n=0;for(const o of this.voices)if(o.layer===this.layer)n++;
   if(n>=8)return;
  }
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain(),wave=PARTIALS[type];
  if(wave){
   if(!this.waves.has(type))this.waves.set(type,ctx.createPeriodicWave(new Float32Array(wave.length+1),Float32Array.from([0,...wave])));
   o.setPeriodicWave(this.waves.get(type));
  }else o.type=type;
  o.frequency.setValueAtTime(freq,t);
  if(end!==freq)o.frequency.exponentialRampToValueAtTime(end,t+duration);
  g.gain.setValueAtTime(.0001,t);
  const bowed=['viol','reed','horn','bass'].includes(type);
  if(bowed){
   const attack=Math.min(duration*.32,type==='viol'?.099:type==='bass'?.042:.061);
   o.detune.setValueAtTime(type==='horn'?-19:-7,t);o.detune.linearRampToValueAtTime(0,t+attack);
   for(let i=0;t+attack+.1*i<t+duration;i++)
    o.detune.linearRampToValueAtTime((i%2?1:-1)*Math.min(i*1.3,type==='bass'?1:5),t+attack+.1*i);
   g.gain.linearRampToValueAtTime(volume,t+attack);
   g.gain.linearRampToValueAtTime(volume*.72,t+duration*.8);
   g.gain.linearRampToValueAtTime(.0001,t+duration);
  }else if(wave){
   const attack=type==='felt'?.021:.005;
   g.gain.linearRampToValueAtTime(volume,t+attack);
   g.gain.exponentialRampToValueAtTime(volume*(type==='drum'?.11:.31),t+duration*.31);
   g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  }else{
   g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+Math.min(.018,duration/3));
   g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  }
  o.connect(g);g.connect(air?this.airLayer:music?this.instrument:this.fxBus);
  if(music)o.layer=air?this.airLayer:this.layer;
  this.register(o,g,t,t+duration+.012);
 }
 sound(kind,data={}){
  if(!this.context||this.muted||this.sfx===0||this.foreground===false)return;
  const now=this.context.currentTime;
  const v=.155*(kind==='swing'&&now<this.contactUntil?.52:1);
  if(kind==='enemyattack'){
   this.duckUntil=now+.38;this.scoreBus.gain.setTargetAtTime(this.music*.32,now,.014);this.busVolume=-1;
   this.alarm(data,now);
   return;
  }
  if(kind==='death'){this.deathUntil=now+.96;this.gate(true);this.deathVoice=true;}
  if(kind==='echo'||kind==='answer'){
   const f=[392,494,587][data.note]*(kind==='answer'?2:1);
   this.tone(f,.38,.17);this.tone(f*2.76,.18,.044);return;
  }
  if(kind==='step'){const hz=(data?149:97)+(this.foot++%2)*17;this.tone(hz,.065,v*.36,'triangle',0,47);return;}
  const fx=EFFECTS[kind];if(!fx)return;
  this.tone(fx[0],fx[2],v,kind==='coin'?'sine':'triangle',0,fx[1]);
  if(['chest','quest','levelup','rescue','bossdefeat','checkpoint'].includes(kind)){
   this.tone(fx[0]*1.25,.24,v*.8,'sine',.1);this.tone(fx[0]*1.5,.46,v*.72,'triangle',.22);
  }else if(kind==='block'||kind==='bow')this.tone(fx[0]*2.71,.09,v*.35,'sine',.012);
  else if(kind==='death'||kind==='phase')this.tone(fx[0]*.5,.75,v,'sine',.15,43);
  this.deathVoice=false;
 }
 resetScore(){
  if(this.context)this.silence(this.context.currentTime);
  this.scene='';this.active=false;this.deathUntil=0;this.pausedAt=null;this.previousRoom=null;
 }
 update(active,boss=false,inside=false,chapter=1,combat=false,phase=0){
  const ctx=this.context;if(!ctx)return;
  const now=ctx.currentTime;
  const playing=!!(active&&this.foreground!==false&&!this.muted);
  const dying=!playing&&this.foreground!==false&&!this.muted&&this.deathUntil>now;
  this.gate(playing||dying);
  const volume=playing?this.music*(now<this.duckUntil?.32:1):0;
  if(volume!==this.busVolume){
   this.scoreBus.gain.setTargetAtTime(volume,now,volume?.075:.014);this.busVolume=volume;
  }
  if(!playing){
   if(this.active||this.pausedAt==null){
    this.pausedAt=now;
    this.silence(now,dying);
   }
   this.active=false;return;
  }
  if(ctx.state!=='running')return;
  const piece=boss?'boss':inside?'hall':'meadow',key=piece+chapter;
  const {beats,eighth}=METRE[piece];
  if(this.scene!==key){
   // A short return through a real gate restores one cursor, never voices,
   // combat layers or the old audio clock. Discard on chapter or boss change.
   const gate=inside?this.scene==='meadow'+chapter:this.scene==='hall'+chapter;
   const back=this.previousRoom;
   const sameGate=gate&&!boss;
   this.previousRoom=sameGate?{key:this.scene,step:this.step,until:now+6}:null;
   this.changeScene(now,piece);this.scene=key;this.nextNote=now+.025;
   this.step=sameGate&&back?.key===key&&now<=back.until?back.step:0;
   this.combatUntil=this.returnUntil=-Infinity;this.nextAir=now+.33;
   this.layerState='explore';
  }else if(!this.active){
   // Freeze the metric cursor. Reissue only a cancelled future event.
   const gap=now-this.pausedAt;
   this.nextNote+=gap;this.combatUntil+=gap;this.returnUntil+=gap;
   // A pause cancelled the old breeze as well. Re-enter softly in this room.
   this.nextAir=Math.min(now+.48,this.nextAir+gap);
   if(this.step>0&&this.nextNote-eighth>now){this.nextNote-=eighth;this.step--;}
   this.changeScene(now,piece);
  }
  this.active=true;this.pausedAt=null;
  if(combat){this.combatUntil=now+5;this.returnUntil=this.combatUntil+3.5;}
  if(now>=this.nextAir){
   this.air(piece,chapter,now);this.nextAir=now+4.3+((chapter+(this.rustle||0)*3)%5)*.63;
  }
  // Skip stale ticks in constant time after a stall, retaining the original downbeat.
  if(this.nextNote<now-.045){
   const missed=Math.ceil((now-.045-this.nextNote)/eighth);
   this.nextNote+=missed*eighth;this.step+=missed;
  }
  while(this.nextNote<now+.225){
   const t=this.nextNote;
   if(this.step%beats===0){
    this.layerState=boss?'boss':t<this.combatUntil?'battle':t<this.returnUntil?'return':'explore';
   }
   if(volume>0)playBarNote(piece,this.step,this.layerState,phase,(instrument,midi,length,v)=>{
    const frequency=440*2**((midi-69)/12);
    const drum=instrument==='drum',pluck=['psaltery','lute','felt','bell'].includes(instrument);
    const duration=eighth*length+(pluck?.21:drum?0:.063);
    this.tone(drum?frequency*1.58:frequency,duration,v,instrument,Math.max(0,t-now),drum?frequency*.54:frequency,true);
   },chapter);
   this.step++;this.nextNote+=eighth;
  }
 }
}
