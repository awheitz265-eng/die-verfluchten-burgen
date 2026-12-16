import {passable} from "./world.js";
export const SAVE_KEY=globalThis.FALKENSTEIN_PREVIEW?'cursed-kingdoms-falkenstein-preview':'cursed-kingdoms-v1';
export function savedText(){try{return globalThis.localStorage?.getItem(SAVE_KEY)??null;}catch{return null;}}
export function encode(state){return JSON.stringify({version:1,savedAt:new Date().toISOString(),state});}
export function decode(text){
 const fail=()=>{throw new Error('Dieser Spielstand ist beschädigt oder hat ein unbekanntes Format.');};
 if(typeof text!=='string'||text.length>3000000)fail();const data=JSON.parse(text),s=data.state;
 const num=(v,min=0,max=1e12)=>Number.isFinite(v)&&v>=min&&v<=max,arr=(v,max)=>Array.isArray(v)&&v.length<=max;
 if(data.version!==1||!s?.player||!Number.isInteger(s.chapter)||!num(s.chapter,1)||!['outside','inside'].includes(s.area)||!num(s.seed)||!num(s.random)||!num(s.nextId,1)||!num(s.rescued)||!s.worlds)fail();
 if(s.potionPurchases===undefined)s.potionPurchases=0;
 if(!Number.isSafeInteger(s.potionPurchases)||!num(s.potionPurchases,0,7))fail();
 const slots=['weapon','offhand','helmet','chest','gloves','boots'],kinds=['sword','greatsword','axe','spear','bow',...slots];
 const item=i=>{if(!i||typeof i.id!=='string'||!/^[-\w]{1,96}$/.test(i.id)||typeof i.name!=='string'||i.name.length>150||!slots.includes(i.slot)||!kinds.includes(i.kind)||(i.slot==='weapon'?!kinds.slice(0,5).includes(i.kind):i.kind!==i.slot)||!Number.isInteger(i.rarity)||!num(i.rarity,0,4)||!num(i.damage)||!num(i.defence)||!num(i.value)||!num(i.crit,0,1)||!num(i.speed,0,20))fail();};
 const p=s.player;if(!['x','y','hp','stamina','level','xp','gold','potions'].every(k=>num(p[k]))||p.level<1||!arr(p.inventory,80)||!p.equipment||!p.face||!num(p.face.x,-1,1)||!num(p.face.y,-1,1)||!num(p.radius,0,.5))fail();
 p.inventory.forEach(item);for(const slot of slots)if(p.equipment[slot]){
  item(p.equipment[slot]);if(p.equipment[slot].slot!==slot)fail();
 }if(!arr(s.shop,100))fail();s.shop.forEach(item);
 for(const area of ['outside','inside']){const w=s.worlds[area];if(!w||w.inside!==(area==="inside")||w.chapter!==s.chapter||!Number.isInteger(w.w)||!Number.isInteger(w.h)||!num(w.w,3,64)||!num(w.h,3,64)||!arr(w.grid,64)||w.grid.length!==w.h||!num(w.seed)||!num(w.chapter,1))fail();for(const row of w.grid)if(!arr(row,64)||row.length!==w.w||!row.every(v=>[0,1,2,3,4].includes(v)))fail();const pos=o=>{if(!o||!num(o.x,0,w.w-1)||!num(o.y,0,w.h-1))fail();};pos(w.start);pos(w.exit);
 if(w.inside){
  if(!w.princess||!arr(w.rooms,32)||w.rooms.length<1)fail();
  for(const r of w.rooms)if(!r||![r.x,r.y,r.w,r.h].every(Number.isInteger)||r.x<0||r.y<0||r.w<1||r.h<1||r.x+r.w>w.w||r.y+r.h>w.h)fail();
 }
 if(w.campaign){if(!Number.isInteger(w.chapter)||w.chapter<2||w.chapter>10||!arr(w.marks,6))fail();for(const m of w.marks){pos(m);if(typeof m.label!=='string'||m.label.length>80||typeof m.done!=='boolean')fail();}if(w.seal){if(!arr(w.seal,100))fail();for(const t of w.seal){pos(t);if(!Number.isInteger(t.x)||!Number.isInteger(t.y)||![0,3].includes(t.tile))fail();}}}if(w.vigil!==undefined){
  if(w.vigil!==1||!w.inside||!arr(w.hazards,8)||w.rooms.length<5)fail();
  if(w.rites!==undefined){
   if(w.rites!==2||w.echo!==undefined&&(!Number.isInteger(w.echo)||!num(w.echo,0,3)))fail();
   if(w.chapter===6){pos(w.shelter);if(!w.shelter.cover||typeof w.shelter.label!=='string')fail();}
  }
  const fork=[2,5,6,7,8,10].includes(w.chapter);
  if(fork&&(!w.seal?.length||!w.marks||[1,2,3].some((v,i)=>w.marks[i]?.wing!==v)))fail();
  if(w.seal&&!!w.unsealed!==w.marks.every(m=>m.done))fail();
  if(w.seal)for(const tile of w.seal)if(w.grid[tile.y][tile.x]!== (w.unsealed?tile.tile:w.chapter===9?2:1))fail();
  if(w.crypt&&w.crypt.taken&&!w.crypt.open)fail();
  pos(w.refuge);w.hazards.forEach(h=>{pos(h);if(!num(h.phase,0,6))fail();});
  if(w.crypt){
   const c=w.crypt;if(![3,6,9].includes(w.chapter)||w.h!==61||!Number.isInteger(c.bend)||!num(c.bend,48,56)||typeof c.open!=='boolean'||typeof c.taken!=='boolean')fail();
   for(const site of [c.door,c.lever,c.loot]){pos(site);if(typeof site.label!=='string'||site.label.length>80)fail();}
  }
 }if(w.falkenstein&&!w.inside){pos(w.sign);pos(w.ford);}if(w.princess)pos(w.princess);for(const list of ['decor','enemies','drops','chests','traps','explored'])if(!arr(w[list],5000))fail();
 for(const d of w.decor){pos(d);if(typeof d.type!=='string')fail();}
 if(w.inside&&!w.bossDead&&!w.enemies.some(e=>e?.boss&&!e.dead))fail();
 for(const d of w.drops){pos(d);if(d.item)item(d.item);}for(const e of w.enemies){pos(e);if(!['bandit','archer','skeleton','knight','mage','brute','assassin','cultist','boss0','boss1','boss2','boss3','boss4','boss5','boss6','boss7','boss8','boss9'].includes(e.type)||!['hp','maxHp','damage','speed','armour','radius'].every(k=>num(e[k])))fail();}w.chests.forEach(pos);w.traps.forEach(pos);}
 for(const world of Object.values(s.worlds)){
  const q=world.errand;if(q===undefined)continue;
  if(!q||!['moth','satchel','beacon'].includes(q.kind)||typeof q.done!=='boolean'||!num(q.progress,0,4)||!num(q.x,0,world.w)||!num(q.y,0,world.h))fail();
 }
 if(!s.settings||(s.settings.muted!==undefined&&typeof s.settings.muted!=='boolean')||!num(s.settings.music,0,1)||!num(s.settings.sfx,0,1)||!['auto','high','low'].includes(s.settings.quality))fail();
 // Saves from before the difficulty setting existed continue on "normal".
 if(s.settings.difficulty===undefined)s.settings.difficulty='normal';else if(!['leicht','normal','schwer','albtraum'].includes(s.settings.difficulty))fail();const w=s.worlds[s.area];// Match the collision model, including round tree trunks and legitimate wall tangents.
 if(!passable(w,p.x,p.y,p.radius))fail();
 return s;
}
export function save(state,storage=globalThis.localStorage){try{storage.setItem(SAVE_KEY,encode(state));return true;}catch{return false;}}
export function load(storage=globalThis.localStorage){try{const text=storage.getItem(SAVE_KEY);return text?decode(text):null;}catch{return null;}}
