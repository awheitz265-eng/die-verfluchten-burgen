import {makeItem} from "./items.js";
import {enemy,flood,passable,lineOfSight,move} from './world.js';
import {nextMark,sealArena,unlockArena} from './campaign.js';

// The extra state is installed only on chapter creation. Old maps are never regenerated on resume.
export const FORKS={
 2:['Dammlicht','Zweite Laterne','Nebelsteg','skeleton'],
 5:['Ranken schneiden','Wurzelstock lösen','Dornengasse','brute'],
 6:['Windfahne','Windfenster','Kasematte','archer'],
 7:['Erster Nachhall','Zweiter Nachhall','Kapellengang','cultist'],
 8:['Silberseite','Spiegel wenden','Scherbengang','knight'],
 10:['Signal entzünden','Bresche kühlen','Sturmportal','assassin']
};
export const VIGILS=['',
 'Falkenfurt · Entkomme Gorms Ansturm. Dann ist seine Deckung offen.',
 'Irrlichter rauben Ausdauer. Zwei Laternen löschen den Spuk. Oder besiege den Steghüter.',
 'Schlackentakt · Die Esse speit in drei Wellen. Wechsle die Seite.',
 'Frostgalerie · Die Eisbahnen beschleunigen deine Schritte.',
 'Die Ranken bremsen dich. Rolle hindurch oder bezwinge den Dornwächter.',
 'Windfenster · Nutze die Pause zwischen den Böen oder nimm die Kasematte.',
 'Grabgeläut · Folge dem Echo oder räume die Kapelle. Läute beide Glocken.',
 'Zwei Gesichter · Trenne die Ritter. Achte auf die beiden halben Schilde.',
 'Flutkammer · Jedes Schütz senkt den Pegel. Säulen halten die Kette auf.',
 'Letzte Bresche · Zünde das Signal und quere die Glut oder besiege die Nachtwache.'
];
const CRYPTS={
 3:['Aschenkeller','Blasebalg anhalten','Glutglas','brute'],
 6:['Schmugglerkai','Kettenwinde lösen','Lotsenstern','archer'],
 9:['Tiefenarchiv','Siphon leeren','Flusssiegel','mage']
};
const nearSite=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<r;
const cellOf=p=>Math.floor(p.x)+64*Math.floor(p.y);
function gallery(w,diff){
 const [name,key,prize,guard]=CRYPTS[w.chapter];
 const carve=(x,y,a,b,v=0)=>{for(let j=y;j<y+b;j++)w.grid[j].fill(v,x,x+a);};
 while(w.h<61){w.grid.push(Array(w.w).fill(1));w.h++;}
 const bend=w.chapter===6?55:w.chapter===9?49:52;
 carve(9,40,2,11,3);carve(6,48,9,10);carve(15,bend,9,2,3);carve(24,47,10,12);
 w.rooms.push({x:6,y:48,w:9,h:10},{x:24,y:47,w:10,h:12});
 w.crypt={name,door:{x:10.5,y:43.5,label:name+' · freiwillig'},lever:{x:12.5,y:53.5,label:key},
  loot:{x:31.5,y:51.5,label:prize},bend,open:false,taken:false};
 // Vault, split pier and sunken cloister keep distinct footprints.
 if(w.chapter===3){
  carve(7,49,2,6,1);carve(24,55,7,4,1);carve(27,47,3,3,1);
 }else if(w.chapter===6){
  carve(6,51,5,5,2);carve(9,50,2,5,3);
  carve(15,55,9,2,2);carve(25,55,7,3,2);carve(27,54,2,4,3);
  w.crypt.pier=true;
 }else{
  carve(6,55,9,3,1);carve(8,50,4,2,2);carve(24,55,10,4,1);
  carve(12,53,14,1,2);carve(12,53,3,1);
 }
 carve(19,bend,1,2,1);
 for(let i=0;i<4;i++){
  if(w.chapter===3)w.traps.push({x:9.5+i,y:51.5,phase:i*.55,bellows:true});
  if(w.chapter===6)carve(26+i*2,50+i%2*4,1,1,1);
  if(w.chapter===9)carve(25+i*2,49+i%2*4,1,3,2);
 }
 w.enemies.push(enemy(guard,28.5,51.5,w.chapter,'keeper',diff));
}
function ringArena(w){
 const r=w.rooms[4];w.seal=[];
 for(let y=r.y-1;y<=r.y+r.h;y++)for(let x=r.x-1;x<=r.x+r.w;x++){
  if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)continue;
  if(w.grid[y][x]!==1)w.seal.push({x,y,tile:w.grid[y][x]});
 }
 sealArena(w);
}
export function installExpedition(w,diff){
 const ch=w.chapter,fork=FORKS[ch];
 w.vigil=1;w.rites=2;
 if(fork&&!w.seal)ringArena(w);
 const open=flood(w);
 // Select actual connected floor cells, keeping furniture, seals and switch prompts clear.
 const points=[...(w.marks||[])];
 const free=(p,sep)=>open.has(cellOf(p))&&passable(w,p.x,p.y,.39)&&!points.some(q=>nearSite(q,p,sep));
 function site(i,x,y,sep=2.1){
  const r=w.rooms[i],goal={x:r.x+x,y:r.y+y},tiles=[];
  for(let b=1;b<r.h-1;b++)for(let a=1;a<r.w-1;a++)tiles.push({x:r.x+a+.5,y:r.y+b+.5});
  const score=p=>Math.hypot(p.x-goal.x,p.y-goal.y);
  const point=tiles.sort((a,b)=>score(a)-score(b)).find(p=>free(p,sep));
  if(!point)throw Error('Kein Platz für Station '+i+' / '+ch+' / '+w.seed);
  points.push(point);return {...point};
 }
 w.refuge=site(3,3.5,4.5);
 if(fork){
  const [one,two,bypass,guard]=fork;
  const a={...site(1,1.5,5.5),label:one,done:false,wing:1};
  const b={...site(1,5.5,1.5),label:two,done:false,wing:2};
  const c={...site(2,4.5,5.5),label:bypass,done:false,wing:3};
  w.marks.unshift(a,b,c);
  if(ch===6){
   c.label='Kasematte · im Schutz bleiben';
   w.shelter=site(2,1.5,2.5,1.6);
   Object.assign(w.shelter,{label:'Deckung · Fallgatter senken',cover:true});
  }
  if(ch===7)c.label='Kapelle · schweigend verweilen';
  for(const d of w.decor)if(d.type==='landmark')d.mark+=3;
  w.watch='warden';const watcher=enemy(guard,c.x,c.y,ch,w.watch,diff);watcher.keyBearer=true;w.enemies.push(watcher);
 }
 w.traps=w.traps.filter(t=>!points.some(p=>nearSite(t,p,1.6)));
 w.enemies=w.enemies.filter(e=>e.boss||e.id===w.watch||(!nearSite(w.refuge,e,4.8)&&!w.seal?.some(t=>cellOf(t)===cellOf(e))));
 // A line of timed floor hazards rehearses each keep's rule before the arena.
 const r=w.rooms[ch===9?2:1];
 w.hazards=[];
 if(ch!==1)for(let i=0;i<5;i++){
  const x=r.x+1.5+i,y=r.y+3.5+(ch===4?i%2*2:ch===7?i%3:0);
  if(!open.has(cellOf({x,y})))continue;
  w.hazards.push({x,y,phase:[0,0,.25*i,.65*(i%3),i%2*2,0,0,.65*i,Math.abs(i-2)*.6,i*.3,.65*(i%3)][ch]});
 }
 if(CRYPTS[ch])gallery(w,diff);
}
export function sites(w){
 if(!w?.vigil)return [];
 const c=w.crypt;
 return [...(w.marks||[]).filter(m=>m.wing&&!m.done&&(m.wing===3||m===nextMark(w))),
  ...(w.shelter&&!w.covered&&!w.route?[w.shelter]:[]),
  {...w.refuge,label:w.rested?'Wachtfeuer':'Vorraum',fire:true},
  ...(c?[c.door,...(!c.open?[c.lever]:!c.taken?[c.loot]:[])]:[])];
}
function windCalm(t){return t%4>=1.25&&t%4<3.35;}
function bellBeat(t){return Math.floor(t/.62)%3;}
function stationHint(g,m){
 const w=g.world;
 if(!w.rites)return '';
 if(w.chapter===6&&m.wing===2)return windCalm(g.time)?' · jetzt!':' · Böe, warte';
 if(w.chapter===7&&m.wing===2)return ' · '+['I','II','III'][bellBeat(g.time)]+' / '+['I','II','III'][w.echo||0]+' gesucht';
 if(w.chapter===3&&m===w.crypt?.lever)return g.time%4>=2?' · jetzt!':' · warte auf die Pause';
 if(m.wing===3&&w.chapter===7)return w.quiet>=1.5?' · Eid ablegen':' · 1,5 s ohne Angriff';
 if(m.wing===3&&w.chapter===6)return w.covered||w.pilot?' · freier Durchgang':' · Deckung betätigen';
 return '';
}
function needsGuard(w){
 return !(w.rites&&[6,7].includes(w.chapter))&&w.enemies.some(e=>e.id===w.watch&&!e.dead);
}
export function expeditionAction(g){
 const w=g.world,p=g.player,c=w.crypt;
 if(!w.vigil)return null;
 const target=sites(w).find(m=>!m.fire&&m!==c?.door&&nearSite(m,p,1.65));
 if(!target)return null;
 const guarded=target.wing===3&&needsGuard(w);
 return {kind:'station',target,label:target.label+stationHint(g,target)+(guarded?' · Wächter besiegen':'')};
}
export function useStation(g,m){
 const w=g.world,c=w.crypt;
 if(m.cover){
  w.covered=true;g.notify('Das Fallgatter schirmt die Kasematte ab. Folge Zeichen II.');
 }else if(m.wing){
  if(w.rites){
   if(w.chapter===6&&m.wing===2&&!windCalm(g.time)){g.notify('Warte, bis die Fahne sinkt.');return;}
   if(w.chapter===6&&m.wing===3&&!w.covered&&!w.pilot){g.notify('Senke zuerst das Fallgatter am Schutzschild.');return;}
   if(w.chapter===7&&m.wing===2){
    const i=w.echo||0;
    if(bellBeat(g.time)!==i){g.notify('Lausche dem Takt. Antworte bei '+['I','II','III'][i]+'.');return;}
    w.echo=i+1;g.emit('answer',{note:i});
    if(w.echo<3){g.persist();return;}
   }
   if(w.chapter===7&&m.wing===3&&!(w.quiet>=1.5)){g.notify('Verweile in der Kapelle, ohne anzugreifen.');return;}
  }
  if(m.wing===3&&needsGuard(w)){
   g.notify('Die Wache trägt den Schlüssel. Besiege sie oder wähle den anderen Flügel.');return;
  }
  m.done=true;
  if(m.wing!==1){
   w.route=m.wing===2?'lights':'watch';
   for(const t of w.marks)if(t.wing)t.done=true;
   if(!nextMark(w))unlockArena(w);
  }
  const next=nextMark(w);
  g.notify(next?'Weiter zu '+next.label:'Das Siegel ist gebrochen. Der Weg zum Wachtfeuer ist frei.');
 }else if(m===c.lever){
  if(w.rites&&w.chapter===3&&g.time%4<2){g.notify('Der Balg glüht. Warte auf die Pause.');return;}
  for(let j=0;j<2;j++)w.grid[c.bend+j][19]=3;
  if(c.pier){for(let j=55;j<57;j++)w.grid[j].fill(3,15,24);}
  if(w.rites&&w.chapter===9)w.grid[53].fill(3,12,28);
  c.open=true;w.doorRevision=1;
  if(w.chapter===3)w.traps=w.traps.filter(t=>!t.bellows);
  if(w.chapter===9){
   for(let j=49;j<56;j++)for(let i=25;i<32;i++)if(w.grid[j][i]===2)w.grid[j][i]=3;
  }
  g.notify('Die Zwischentür ist offen. Der Rückweg bleibt frei.');
 }else if(m===c.loot&&!c.taken){
  const p=g.player;
  if(w.rites&&w.chapter===9&&p.inventory.length>=80){g.notify('Schaffe einen freien Platz für die Flussstiefel.');return;}
  c.taken=true;w.doorRevision=2;
  if(w.rites&&w.chapter===6){
   w.pilot=true;
   g.notify('Lotsenstern · Die Wache lässt dich ohne Fallgatter passieren.');
  }else if(w.rites&&w.chapter===9){
   const boots=makeItem(()=>0,9,'flusssiegel',{slot:'boots',rarity:2});
   boots.name='Flussstiefel des Archivs';boots.speed=.17;boots.defence=3;
   p.inventory.push(boots);g.notify('Flussstiefel · schnell, leicht und schwächer gepanzert.');
  }else{
  p.gold+=55;p.hp=Math.min(g.stats.maxHp,p.hp+Math.round(g.stats.maxHp*.35));
  const extra=!g.beltFull;
  if(extra)p.potions++;
  g.notify(m.label+' geborgen · 55 Gold und Heilung'+(extra?' · Trank +1':'')+'.');
  }
  g.emit('quest');
 }
 g.flow=null;g.emit('door');g.persist();
}
export function hazardPhase(w,t,h){
 if(w.route==='lights'||(w.chapter===9&&w.marks[0].done&& (w.unsealed||h.x>w.rooms[2].x+3)))return -1;
 return (t+h.phase)%4;
}
export function expeditionTick(g,dt){
 const w=g.world,p=g.player;if(!w.vigil)return;
 if(w.rites&&w.chapter===7&&!w.route){
  w.quiet=!g.input.attack&&nearSite(p,w.marks[2],1.65)?Math.min(2,(w.quiet||0)+dt):0;
  if(w.marks[0].done&&nearSite(p,w.marks[1],4)){
   const i=bellBeat(g.time);
   if(w.beat!==i){w.beat=i;g.emit('echo',{note:i});g.fx('text',w.marks[1].x,w.marks[1].y,'#ffe4ae',.58,{text:['I','II','III'][i]});}
  }
 }
 const contact=(!w.awake||!w.rested)&&!nextMark(w)&&((p.x>=28&&p.y<16)||w.enemies.some(e=>e.boss&&!e.dead&&nearSite(e,p,8)&&lineOfSight(w,p,e)));
 if(!w.rested&&!nextMark(w)&&(nearSite(w.refuge,p,2.6)||contact)){
  w.rested=true;p.stamina=g.stats.maxStamina;
  g.emit('checkpoint');g.notify('Wachtfeuer · Rückkehr gesichert. '+VIGILS[w.chapter]);g.persist();
 }
 if(contact)w.awake=true;
 for(const h of w.hazards){
  const phase=hazardPhase(w,g.time,h);
  if(phase<0||phase>.78||!nearSite(p,h,.86))continue;
  if(p.roll>0)continue;
  if(w.chapter===6){if(!g.input.block)move(w,p,0,dt*2.5);break;}
  if(w.chapter===2){p.stamina=Math.max(0,p.stamina-55*dt);break;}
  if(w.chapter===5){
   // Brambles catch a moving boot. A roll tears free.
   move(w,p,-(p.vx||0)*dt*.55,-(p.vy||0)*dt*.55);break;
  }
  if(w.chapter===4){move(w,p,(p.vx||0)*dt*.6,(p.vy||0)*dt*.6);break;}
  if(w.chapter===8&&g.input.block){p.stamina=Math.max(0,p.stamina-40*dt);break;}
  if(w.chapter===10&&h.phase===0)move(w,p,0,dt*1.8);

  g.damagePlayer(12+2*w.chapter,{...h,unblockable:true});
 }
}
export function expeditionHint(w){
 if(!w?.vigil)return '';
 if(w.bossDead)return '';
 const m=nextMark(w);
 if(m?.wing&&w.rites&&w.chapter===6)return 'I · '+m.label+'   /   II · '+(w.covered||w.pilot?'Kasematte frei':'Fallgatter im Schutz senken');
 if(m?.wing&&w.rites&&w.chapter===7)return 'I · Echo I → II → III   /   II · 1,5 s Stille in der Kapelle';
 if(m?.wing)return 'I · '+m.label+'   /   II · '+FORKS[w.chapter][2]+' (Wache)';
 if(m)return '';
 return !w.rested?'Suche das Wachtfeuer vor dem Thronsaal':w.awake?'Besiege den Burghüter':VIGILS[w.chapter];
}
