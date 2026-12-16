// Rendering-only animation selection; combat timings remain authoritative.
// Walk cycles are driven by the distance actually covered (STRIDE frames per tile), so feet do not slide.
export const STRIDE=4.8;
// Rendering only. 1.6 tiles per cycle, 24 sampled phases. The simulation
// wraps distance at 1000, exactly 625 cycles. Match legs to actual travel
// even when aim, attack pose or shield are independent of the march.
const gaitIndex=step=>Math.floor((step||0)*15)%24;
export function stridePose(p,flip,prev,dt){
 if(p.roll>0||p.hurt>0||p.guardImpact>0)return null;
 if(!(dt>0))return prev||null;
 const vx=(p.vx||0)-(p.vy||0),vy=(p.vx||0)+(p.vy||0);
 const moving=p.moving&&Math.hypot(vx,vy)>.001;
 if(!moving&&!prev)return null;
 const strength=Math.max(0,Math.min(1,(prev?.strength||0)+(moving?1:-1)*dt*15));
 if(!strength)return null;
 const heading=moving?Math.round(Math.atan2(vy,flip?-vx:vx)*4/Math.PI):prev.heading;
 return {heading,index:gaitIndex(p.step),strength,weight:Math.ceil(strength*4)/4};
}
export function heroFrame(player,stats,input,time){
 const prefix='hero-'+(stats.kind||'sword');
 if(player.guardImpact>0)return prefix+'-guardhit-'+Math.min(2,Math.floor((.18-player.guardImpact)/.06));
 if(player.hurt>0)return prefix+'-hit-'+Math.min(2,Math.floor((.22-player.hurt)/.08));
 if(input.block&&stats.kind!=='bow')return prefix+'-block-0';
 // Damage happens when the input fires: begin with the contact pose, then recover.
 if(player.cooldown>0){const progress=1-player.cooldown/stats.weapon.cooldown;if(input.attack&&progress>.72)return prefix+'-attack-'+Math.min(3,Math.floor((progress-.72)/.28*4));
 return prefix+'-attack-'+Math.min(7,4+Math.floor(progress*5));}
 return prefix+(player.moving?'-walk-'+gaitIndex(player.step):'-idle-'+(Math.floor(time*4)%8));
}
export function enemyFrame(enemy,time,moving,step){
 const prefix=enemy.type;
 if(enemy.type==='boss0'&&enemy.atk==='charge'&&(enemy.state==='windup'||enemy.state==='charge'))return 'boss0-brace-'+(enemy.state==='charge'?3:Math.min(2,Math.max(0,Math.floor(3*(1-enemy.timer/enemy.windup)))));
 if(enemy.type==='boss0'&&enemy.exposed>0)return 'boss0-break-'+Math.min(3,Math.max(0,Math.floor((1-enemy.exposed/enemy.recoverTotal)*4)));
 if(enemy.hit>0)return prefix+'-hit-'+Math.min(2,Math.floor((.16-enemy.hit)/.054));
 if(enemy.state==='windup'){const duration=enemy.windup||(enemy.boss?1.15:['archer','mage'].includes(enemy.type)?.7:enemy.type==='knight'?.95:.55);return prefix+'-attack-'+Math.min(3,Math.max(0,Math.floor((1-enemy.timer/duration)*4)));}
 if(enemy.state==='recover'){const total=enemy.recoverTotal||(enemy.boss?1.6:enemy.type==='knight'?1.8:1.1),elapsed=total-enemy.cooldown;if(elapsed<.32)return prefix+'-attack-'+Math.min(7,4+Math.max(0,Math.floor(elapsed/.08)));}
 if(enemy.state==='charge'||enemy.state==='leap')return prefix+'-attack-4';
 if(enemy.state==='channel')return prefix+'-attack-'+(3+Math.floor(time*8)%2);
 const walk=step===undefined?Math.floor(time*15+enemy.x*2):Math.floor(step*STRIDE);
 return prefix+(moving?'-walk-'+(walk%12):'-idle-'+(Math.floor(time*4+enemy.x*3)%8));
}
// Death: 6 collapse frames over .42 s, then the renderer tips the last frame over and fades it.
export function deathFrame(enemy,since){return enemy.type+'-die-'+Math.min(5,Math.floor(since/.07));}
