// Original ink, pigment washes and reliefs. Coordinates are decorative, never collision geometry.
export const INKS=[null,
 ['#344e43','#839465','#6a7267','#294456','#853f3b','#f2c37e','falcon'],
 ['#27414a','#60796d','#516969','#233a44','#3f685c','#dfdb90','lantern'],
 ['#60423c','#8a6548','#7e5640','#403337','#ac472b','#ffa05d','anvil'],
 ['#849fab','#c7d8d5','#829dab','#304872','#306491','#e1ffff','ice'],
 ['#303d39','#626b40','#565944','#333947','#672e54','#e3cb7f','leaf'],
 ['#3e5d63','#728c83','#586c78','#3c5356','#237173','#96eee1','wind'],
 ['#403e41','#706552','#756247','#392d44','#724832','#efcb85','bell'],
 ['#555b79','#9c9caf','#7b7a95','#38395a','#655284','#eee4ff','mirror'],
 ['#293c42','#5d685b','#4e615e','#203437','#37605d','#9cd8c3','wheel'],
 ['#432e36','#935445','#523734','#271e2b','#922931','#ff9755','crown']
];
function brushSeed(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function illustration(width,height,scale=1){
 const a=document.createElement('canvas');a.width=width*scale;a.height=height*scale;
 const c=a.getContext('2d');c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';return [a,c];
}
function pens(c){
 function path(points,close=true){c.beginPath();for(const [i,p] of points.entries())if(i)c.lineTo(...p);else c.moveTo(...p);if(close)c.closePath();}
 function line(points,col,width=1){path(points,false);c.strokeStyle=col;c.lineWidth=width;c.stroke();}
 function fill(points,col,edge,width=1){path(points);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}}
 function grad(x,y,u,v,...cols){const g=c.createLinearGradient(x,y,u,v);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;}
 function disc(x,y,r,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill();}
 function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');disc(x,y,r,r,g);}
 return {path,line,fill,grad,disc,glow};
}
export function heraldry(c,n,x,y,size,colour){
 const {fill,line,disc}=pens(c);c.save();c.translate(x,y);c.scale(size/20,size/20);
 const t=colour||INKS[n][5],k='#15232b';
 switch(n){
 case 1:for(const d of [-1,1])fill([[0,1],[19*d,-13],[16*d,-4],[11*d,-4],[14*d,0],[6*d,5],[0,14]],t);break;
 case 2:line([[-9,-9],[9,-9],[8,9],[0,15],[-8,9],[-9,-9],[0,-17],[9,-9]],t,2);disc(0,1,4,7,t);break;
 case 3:fill([[-18,-7],[17,-7],[13,0],[4,4],[7,11],[-9,11],[-5,2]],t);break;
 case 4:for(let i=0;i<6;i++){c.rotate(Math.PI/3);line([[0,0],[0,-17]],t,2);line([[-5,-13],[0,-8],[5,-13]],t,2);}break;
 case 5:for(let i=0;i<3;i++){c.rotate(2*Math.PI/3);fill([[0,4],[-5,-6],[0,-18],[6,-6]],t);line([[0,0],[0,-10]],k);}break;
 case 6:for(let i=0;i<3;i++){c.rotate(2*Math.PI/3);fill([[0,2],[3,-18],[10,-6],[3,-9]],t);}break;
 case 7:fill([[-14,8],[-9,2],[-7,-8],[0,-14],[7,-8],[9,2],[14,8]],t);disc(0,12,3,3,t);break;
 case 8:for(const d of [-1,1])fill([[d*2,-16],[d*14,0],[d*2,16]],t);break;
 case 9:c.strokeStyle=t;c.lineWidth=2;c.beginPath();c.arc(0,0,13,0,7);c.stroke();for(let i=0;i<4;i++){c.rotate(Math.PI/4);line([[-18,0],[18,0]],t,2);}break;
 case 10:fill([[-16,-11],[-7,-2],[0,-16],[7,-2],[16,-11],[11,8],[-11,8]],t);line([[-10,12],[10,12]],t,2);
 }
 c.restore();
}
export function keepPortrait(n){
 const [cv,c]=illustration(610,476,1.5),{path,line,fill,grad,disc,glow}=pens(c);
 const rnd=brushSeed(2749+n),[,,stone,slate,cloth,gold]=INKS[n],ink='#15212a',warm='#f3c487',ice=n===4||n===8;
 c.translate(305,426);
 disc(5,0,292,38,'#0d172679');disc(-6,-3,275,26,'#0d1726a9');
 function arch(x,y,w,h,col,edge){
  c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w,y-h*.62);
  c.bezierCurveTo(x-w,y-h*.85,x-w*.44,y-h*.9,x,y-h);
  c.bezierCurveTo(x+w*.44,y-h*.9,x+w,y-h*.85,x+w,y-h*.62);c.lineTo(x+w,y);c.closePath();c.fillStyle=col;c.fill();
  if(edge){c.lineWidth=1.8;c.strokeStyle=edge;c.stroke();}
 }
 function windowAt(x,y,width=4,height=19,lit=false){
  arch(x,y+2,width+1,height+1,'#ffe9b941');arch(x,y,width,height,ink);
  if(lit){arch(x,y-2,width-1.7,height-4,'#ffbf6b');glow(x,y-7,19,'#ffb05755');}
  line([[x,y],[x,y-height+2]],'#111b23',1);
 }
 function blocks(x,y,w,h,round=false){
  const col=grad(x,y,x+w,y,'#1b2936',stone,stone,'#243342');
  c.fillStyle=col;c.fillRect(x,y,w,h);
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  for(let j=0;j<h;j+=8){
   let i=-rnd()*17;
   while(i<w){
    const a=9+rnd()*15;
    c.fillStyle=rnd()>.5?'#fae7b41d':'#050f1e2a';c.fillRect(x+i,y+j,a-.7,7.5);
    line([[x+i,y+j+7.7],[x+i+a,y+j+7.7]],'#0c172340',.7);
    if(rnd()<.6)line([[x+i,y+j+.7],[x+i+a*.77,y+j+.7]],'#ffe7c128',.7);
    i+=a;
   }
  }
  for(let i=0;i<w/2;i++){
   const xx=x+rnd()*w,yy=y+rnd()*h;
   line([[xx,yy],[xx-.4,yy+rnd()*28]],rnd()>.35?'#10162422':'#efffec24',.7+rnd()*2.2);
  }
  c.fillStyle=grad(x,y,x,y+h,'#0e132b99','#24314100','#07172977');c.fillRect(x,y,w,h);
  if(round){c.fillStyle=grad(x,y,x+w,y,'#19243566','#c7e8f521','#d9e6d000','#0b111d99');c.fillRect(x,y,w,h);}
  c.restore();
 }
 function ledge(x,y,w,deep=5){
  c.fillStyle='#101827a6';c.fillRect(x-1,y,w+2,deep+4);
  c.fillStyle=grad(x,y,x+w,y,stone,'#a9ada4',stone,'#243039');c.fillRect(x-3,y-2,w+6,deep);
  line([[x-2,y-2],[x+w+2,y-2]],ice?'#f6ffff':'#ebd8ab9c',1.6);
 }
 function pennant(x,y){
  line([[x,y],[x,y-46]],ink,2);disc(x,y-46,2.8,3,gold);
  fill([[x,y-43],[x+14,y-45],[x+34,y-39],[x+24,y-34],[x+29,y-28],[x+14,y-32],[x,y-26]],cloth,ink);
  line([[x+1,y-42],[x+14,y-44],[x+34,y-39]],gold);
 }
 function roof(x,y,r,h){
  if(!h){
   for(let i=-r;i<r;i+=14){blocks(x+i,y-15,9,15);ledge(x+i,y-15,9,2);}
   ledge(x-r,y,r*2);return;
  }
  const peak=[x,y-h],outline=[[x-r-6,y],[x-r*.5,y-h*.35],peak,[x+r*.5,y-h*.35],[x+r+6,y]];
  fill(outline,grad(x-r,y,x+r,y,ink,slate,'#111c2a'),ink,2);
  c.save();path(outline);c.clip();
  for(let i=0;i<h;i+=6){
   const w=(1-i/h)*r;
   line([[x-w-6,y-i],[x,y-i+3],[x+w+6,y-i]],ice?'#d4faff88':'#b7d2d244',1.3);
   for(let k=-w;k<w;k+=8)line([[x+k,y-i],[x+k+1,y-i-4]],'#08142266');
  }
  fill([[x-r-6,y],peak,[x-r*.3,y]],'#e0f2fb29');c.restore();
  line([[x-r-5,y],[x-r*.5,y-h*.35],peak],ice?'#f4ffff':'#e0d6ad99',2);
  if(ice)for(let i=0;i<9;i++){const u=x-r+r*2*rnd();fill([[u,y],[u+3,y],[u,y+5+rnd()*21]],'#cdeaf2cc');}
  return y-h;
 }
 function tower(x,y,r,h,cap,flag=false){
  const top=y-h;
  blocks(x-r,top,r*2,h,true);
  for(const dy of [0,36,h-24,h-7])ledge(x-r,top+dy,r*2);
  for(let j=17;j<h-26;j+=48)for(const i of [-1,0,1])windowAt(x+i*r*.59,top+j+11,Math.min(4,r*.15),18,rnd()<.48);
  roof(x,top,r,cap);if(flag)pennant(x,top-cap);
 }
 const heights=[[230,290,235],[253,217,285],[198,280,210],[270,290,272],[280,232,198],[206,220,295],[218,305,225],[255,284,255],[202,247,202],[275,305,254]][n-1];
 const caps=[[57,82,64],[94,56,73],[0,26,0],[97,82,97],[62,77,0],[0,51,67],[42,61,42],[74,92,74],[0,45,0],[81,54,80]][n-1];
 for(const [i,x] of [-126,0,126].entries())tower(x,-42,35+(i===1?12:0),heights[i],caps[i],i===1);
 if(n===7){arch(0,-264,22,69,ink);heraldry(c,n,0,-291,26,gold);}
 for(const d of [-1,1]){
  c.save();c.scale(d,1);
  fill([[45,-208],[155,-248],[243,-162],[211,-127],[70,-137]],slate,ink,3);
  c.save();c.transform(1,-.29,0,1,24,-19);
  blocks(32,-153,173,166);ledge(32,-150,173);ledge(32,-28,173);
  for(let i=0;i<10;i++){const x=35+i*17;blocks(x,-169,11,19);ledge(x,-169,11,3);if(i%2)windowAt(x+6,-85,5,32,i%3===1);}
  c.restore();
  tower(204,-18,41,193+(n===6&&d===1?38:0),[3,6,9].includes(n)?0:ice?98:64,true);
  fill([[148,-19],[252,-29],[269,-8],[172,9]],'#303a3b',ink,2);
  for(let j=0;j<3;j++)line([[155+j*4,-18+j*8],[253+j*5,-27+j*8]],'#b5c7bc66',3);
  c.restore();
 }
 blocks(-117,-183,234,183);ledge(-117,-184,234);ledge(-119,-14,238,10);
 for(let i=-4;i<=4;i++){blocks(i*25-7,-203,14,20);ledge(i*25-7,-203,14,3);}
 for(const d of [-1,1]){
  tower(d*114,-3,29,205,[1,3,5,9].includes(n)?0:56);
  const x=d*70;
  fill([[x-12,-159],[x+12,-159],[x+11,-80],[x,-65],[x-11,-80]],grad(x-12,0,x+12,0,ink,cloth,cloth,ink),gold);
  heraldry(c,n,x,-130,11,gold);
  line([[x-15,-160],[x+15,-160]],gold,3);
 }
 for(let j=4;j>=0;j--){
  const y=7+j*5,w=52+j*9;
  fill([[-w,y],[w,y],[w-9,y-5],[-w+9,y-5]],j%2?'#677373':'#798381',ink);
  line([[-w,y],[w,y]],'#f8d69599',1);
 }
 arch(0,0,57,147,ink);arch(0,0,53,143,'#a29a84');arch(0,0,49,138,stone);
 arch(0,0,41,124,'#253039','#f4ddb4aa');arch(0,0,34,115,grad(0,-80,0,0,'#090e18','#271d21','#97633e'));
 for(let i=-3;i<=3;i++)fill([[i*8-2,-105+Math.abs(i)*7],[i*8+2,-105+Math.abs(i)*7],[i*8,-65+Math.abs(i)*3]],'#171b21');
 for(const d of [-1,1]){
  for(let j=0;j<9;j++){const t=j/9;line([[d*43*Math.cos(t*1.57),-74-54*Math.sin(t*1.57)],[d*55*Math.cos(t*1.57),-74-70*Math.sin(t*1.57)]],ink,1.5);}
  windowAt(d*50,-42,6,20,true);glow(d*50,-54,50,'#ff914188');disc(d*50,-55,3,7,'#ffdf94');
 }
 disc(0,-158,25,25,ink);disc(0,-158,22,22,gold);disc(0,-158,20,20,cloth);heraldry(c,n,0,-158,17,gold);
 if(n===2||n===5)for(let i=0;i<76;i++){
  const d=i%2?1:-1,x=d*(88+rnd()*150),y=-145-rnd()*65;
  const l=rnd()*58;line([[x,y],[x+3,y+l*.5],[x-2,y+l]],'#26382a',1.5);
  for(let j=0;j<7;j++)disc(x+rnd()*7-3,y+l*rnd(),3,1.8,rnd()>.45?'#63704c':'#324634');
 }
 return cv;
}

// Distant layers live behind the playable polygon. Only the camera changes their placement.
export function distantValley(n){
 const [cv,c]=illustration(1200,700),{disc,glow,line,fill,grad}=pens(c);
 const [, ,rock,roof,,sky]=INKS[n],rnd=brushSeed(349+n);
 c.fillStyle=grad(0,0,0,700,n===1?'#154660':roof,n===1?'#51878b':rock,'#192631','#0b1722');c.fillRect(0,0,1200,700);
 glow(815,148,330,sky+'70');disc(815,148,62,62,'#fff4ca99');
 for(let j=0;j<5;j++){
  const points=[[0,700]],h=228+j*89;
  for(let i=0;i<=100;i++){
   const x=i*12,y=h+Math.sin(i*.15+j*7)*42+Math.sin(i*.53+j)*12+rnd()*23;
   points.push([x,y]);
   if(rnd()<.5){
    const h=14+rnd()*50,w=h*.17;
    const pine=[[x,y-h]];
    for(let k=1;k<=9;k++){
     const a=k/9;pine.push([x+a*w,y-h+a*h],[x+a*w*.36,y-h+a*h*.94]);
    }
    for(let k=9;k>=1;k--){
     const a=k/9;pine.push([x-a*w,y-h+a*h],[x-a*w*.48,y-h+a*h*.94]);
    }
    fill(pine,'#10283766');
   }
  }
  points.push([1200,700]);fill(points,grad(0,h-30,0,h+150,'#16253499',j<3?(n===1?'#51878b':rock):'#101e28'));
  for(let i=0;i<50;i++){
   const x=rnd()*1200,y=h+30+rnd()*50;c.save();c.translate(x,y);c.scale(1,.11);glow(0,0,40+rnd()*170,'#dfefe91b');c.restore();
  }
 }
 for(let i=0;i<90;i++){
  const x=rnd()*1200,y=700+rnd()*70,h=rnd()*280+15;
  for(let j=0;j<6;j++){const v=h*(.12+j*.043);fill([[x,y-h+j*h*.13],[x+v*.44,y-h+j*h*.13+v],[x-v*.44,y-h+j*h*.13+v]],'#0a1a21cf');}
 }
 for(let i=0;i<3500;i++){const x=rnd()*1200,y=rnd()*700;line([[x,y],[x+1+rnd()*5,y]],'#fffedc0c',.8);}
 return cv;
}
export function manuscriptFloor(renderer,w,vis){
 const c=renderer.ctx,z=renderer.zoom,[a,b,stone,roof,cloth,gold]=INKS[w.chapter]||INKS[1],{line,disc,glow,fill,grad}=pens(c);
 const rnd=brushSeed(w.seed);
 if(w.inside){
  const origin=renderer.project(36,9);
  c.save();c.translate(origin.x,origin.y);c.scale(z,z*.5);
  if(w.chapter===8){
   for(const d of [-1,1])for(let i=0;i<5;i++){
    const x=d*(32+i*61);
    fill([[x,-202],[x+38,-90],[x,194],[x-38,67]],grad(x,-214,x,160,'#d2ebffb9','#7688cb4e','#eee9ff80'),'#b9ddffab',2);
    line([[x-21,-62],[x+12,-122]],'#fcfaffac',5);
   }
   for(const d of [-1,1])fill([[d*12,-83],[d*74,0],[d*12,83]],'#f7f7ffad',roof,6);
  }else if(w.chapter===9){
   for(const d of [-1,1])for(let i=0;i<4;i++){
    const y=d*(63+i*44);
    line([[-179,y],[-38,y+17],[46,y-16],[165,y]],'#7bb6ad97',9);
    line([[-179,y],[-38,y+17],[46,y-16],[165,y]],'#cadacb',1.5);
   }
   heraldry(c,9,0,0,61,gold);
  }else if(w.chapter===10){
   const rand=brushSeed(181);
   for(let i=0;i<9;i++){
    c.rotate(.698);const pts=[[0,-48],[rand()*45,-93],[-31,-151],[rand()*46,-235],[12,-285]];
    line(pts,'#321b2c',15);line(pts,'#e0572d',5);line(pts,'#ffe093',1);
   }
   heraldry(c,10,0,0,57,gold);
  }else{
  const tips=[0,8,5,6,6,9,3,8,4,12,10][w.chapter]||6;
  disc(0,0,270,270,'#111d2855');
  for(const [radius,width,col] of [[263,12,roof],[252,2,gold],[233,4,stone],[157,12,cloth],[150,2,gold],[79,6,stone]]){
   c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.lineWidth=width;c.strokeStyle=col+'aa';c.stroke();
  }
  for(let i=0;i<tips;i++){
   c.rotate(Math.PI*2/tips);
   fill([[-38,-152],[0,-232],[38,-152],[0,-94]],grad(0,-220,0,-96,stone+'a3',roof+'ad'),gold+'88',2);
   line([[0,-224],[0,-115]],gold+'88',2);
   heraldry(c,w.chapter,0,-184,18,gold+'cc');
  }
  for(let i=0;i<96;i++){
   c.rotate(Math.PI/48);line([[0,-244],[0,i%4?-249:-257]],gold+'ab',i%4?1:4);
  }
  disc(0,0,70,70,roof+'bb');heraldry(c,w.chapter,0,0,57,gold+'b5');}c.restore();
  for(const p of w.decor)if(p.type==='brazier'){
   const pt=renderer.project(p.x,p.y);
   c.save();c.translate(pt.x,pt.y);c.scale(z,z*.5);glow(0,0,170,'#ff974947');
   for(let j=0;j<45;j++){
    const x=rnd()*68-34,y=rnd()*94+7;
    line([[x,y],[x+rnd()*17,y]],'#ffd88848',.5+rnd()*2);
   }c.restore();
  }
 }
 for(const {x,y,s,tile,hash} of vis){
  const random=brushSeed(hash),xx=s.x,yy=s.y;
  if(!w.inside&&(x===0||x===w.w-1||y===0||y===w.h-1)){
   if(x===w.w-1||y===w.h-1){
    const d=y===w.h-1?1:-1;
    c.save();c.translate(xx,yy);c.scale(z*d,z);
    const depth=45+random()*75;
    fill([[-43,0],[1,21],[1,depth],[ -18,depth+13],[-43,depth-26]],grad(0,0,0,depth,stone,roof,'#08162100'));
    for(let i=0;i<7;i++){
     const u=random()*42;line([[-u,21-u*.5],[-u-2,40-u*.5],[-u+3,depth*.85]],'#091c2c66',1+random()*4);
    }
    c.restore();
   }
   renderer.brush(roof,xx,yy,63*z,.69);
   for(let i=0;i<5;i++){
    const u=xx+(random()-.5)*70*z,v=yy+(random()-.5)*32*z;
    disc(u,v,(7+random()*13)*z,5*z,stone+'99');line([[u-6*z,v-3*z],[u+6*z,v-3*z]],'#dbe8c74d',1);
   }
  }
  if(tile===1)continue;
  if(tile===2){
   if(w.inside){renderer.diamond(xx,yy,43*z,22*z,'#173544');line([[xx-9*z,yy],[xx+12*z,yy]],'#bcf1e8aa',1);}
   continue;
  }
  if(hash%3===1){
   const colour=tile>=3?'#ffe1a9':w.inside?'#b8d6e5':b;
   renderer.brush(hash%2?colour:roof,xx,yy,(37+random()*56)*z,.13);
  }
  if(w.inside||tile===3){
   if(hash%5===1){
    c.save();c.translate(xx,yy);c.scale(z,z*.44);
    const pts=[];for(let i=0;i<16;i++){const a=i*Math.PI/8,r=14+random()*19;pts.push([Math.cos(a)*r,Math.sin(a)*r*.66]);}
    fill(pts,grad(-16,-14,8,19,'#111f3030','#7187953c','#afd7dc59'));
    for(let i=0;i<4;i++){const v=random()*12-3,u=random()*17-15;line([[u,v],[u+random()*18,v]],'#e3fcff77',1.4);}
    c.restore();
   }
   continue;
  }
  if(hash%4===2)renderer.brush('#142938',xx,yy,58*z,.20);
  if(hash%5>1)continue;
  for(let i=0;i<(renderer.mobile?1:3);i++){
   const u=xx+(random()-.5)*54*z,v=yy+(random()-.5)*27*z,h=(2+random()*(w.chapter===2?21:9))*z;
   line([[u-3*z,v],[u,v-h],[u+2*z,v]],hash%3?'#1d363475':'#c0bf7870',1.4);
   if(w.chapter===2&&i===1){line([[u,v-h],[u+1,v-h-5]],'#a69065',1.8);}
   if(w.chapter===4||w.chapter===8)line([[u,v-3],[u+10*z,v-2]],'#ecf8ff99',1.2);
   if(w.chapter===10||w.chapter===3)disc(u,v,2*z,1,'#ff96578a');
  }
 }
}


// Machinery and conduits of the optional vaults are drawn into the static floor buffer.
export function vaultFloor(r,w){
 const c=r.ctx,z=r.zoom,k=w.crypt,{disc,fill,line,glow,grad}=pens(c);
 const [,,stone,slate,cloth,gold]=INKS[w.chapter],a=r.project(10.5,52.5);
 if(a.y< -540||a.y>r.height+410)return;
 const pipe=(x,y,u,v)=>{
  const s=r.project(x,y),t=r.project(u,v);
  for(const [off,weight,col] of [[3,12,'#0c1b29ac'],[0,8,stone],[-2,1.3,gold]])line([[s.x,s.y+off*z],[t.x,t.y+off*z]],col,z*weight);
 };
 pipe(7,49.5,13.5,49.5);pipe(13.5,49.5,13.5,53.5);pipe(13.5,53.5,12.5,53.5);
 pipe(7,49.5,7,56.5);pipe(7,56.5,13.5,56.5);
 for(const [x,y] of [[7.5,49.5],[13.5,49.5],[7.5,56.5],[13.5,56.5],[25,48],[32,56],[32,48]]){
  const p=r.project(x,y);
  c.save();c.translate(p.x,p.y);c.scale(z,z);
  disc(0,1,31,15,'#172433aa');disc(0,-3,23,12,slate);disc(0,-5,19,10,gold);
  disc(0,-7,16,8,'#202333');glow(0,-9,74,gold+'79');
  for(let i=-1;i<=1;i++)fill([[i*6-5,-7],[i*6-3,-18],[i*6+3,-30+i*10],[i*6+6,-6]],grad(0,-33,0,-7,gold,'#fff1ad',cloth));
  c.restore();
 }
 const p=r.project(10.25,52.35);
 c.save();c.translate(p.x,p.y);c.scale(z,z*.5);
 disc(0,0,119,119,'#08152284');disc(0,0,108,108,stone);disc(0,0,100,100,slate);
 for(let i=0;i<24;i++){c.rotate(Math.PI/12);line([[0,91],[0,i%3?105:117]],gold,2);}
 heraldry(c,w.chapter,0,0,72,gold);c.restore();
 const b=r.project(k.lever.x,k.lever.y);
 c.save();c.translate(b.x+18*z,b.y-9*z);c.scale(z,z);
 fill([[-9,7],[1,-37],[12,7]],slate,gold);
 c.translate(0,-29);c.rotate(k.open?.8:0);
 for(let i=0;i<8;i++){c.rotate(Math.PI/4);line([[0,0],[0,28]],'#271b18',6);line([[0,0],[0,28]],'#c29762',2);}
 c.lineWidth=4;c.strokeStyle=gold;c.beginPath();c.arc(0,0,20,0,7);c.stroke();
 disc(0,0,7,7,stone);disc(0,0,4,4,gold);c.restore();
 const q=r.project(k.loot.x,k.loot.y);
 c.save();c.translate(q.x,q.y);c.scale(z,z);
 disc(0,0,36,15,'#0c1928');disc(0,-4,31,13,stone);
 if(!k.taken){glow(0,-32,75,gold+'aa');heraldry(c,w.chapter,0,-37,23,gold);}
 c.restore();
}

// A separate painted relief for the far gallery. Its base sits at the back
// of the arena and the moving parts share its local coordinates.
export function galleryRelief(n){
 const [cv,c]=illustration(800,324,1.25),{line,fill,disc,glow,grad}=pens(c);
 c.translate(400,303);
 const dark='#1d2030',brass='#ffc77e',stone=INKS[n][2],gold=INKS[n][5];
 function beam(x,y,u,v,w=15){
  line([[x,y],[u,v]],dark,w+6);line([[x,y],[u,v]],'#814a34',w);
  line([[x-2,y-3],[u-2,v-3]],'#d89a5b',w*.25);
  for(const [a,b] of [[x,y],[u,v]])disc(a,b,w*.23,w*.23,brass);
 }
 if(n===7){
  for(const side of [-1,1]){
   for(const i of [0,1])beam(side*(75+130*i),-6,side*(74+130*i),-154+i*41,18);
   beam(223*side,-8,78*side,-142);beam(77*side,-5,205*side,-112);
   beam(0,-209,side*245,-90,21);beam(224*side,-4,side*286,-4,30);
   const x=side*143;line([[x,-127],[x,-77]],dark,4);
   heraldry(c,7,x,-61,32,'#c68b48');line([[x-22,-55],[x+22,-55]],brass,3);
   for(let i=0;i<3;i++)line([[side*(250+22*i),-18],[side*(250+22*i),-95+i*21]],'#bd9264',9);
  }
  beam(-101,-152,101,-152,18);beam(-259,-6,259,-6,14);
  glow(0,-82,112,'#ffbc4b61');heraldry(c,7,0,-182,15);
 }else if(n===8){
  for(const d of [-1,1]){
   for(let i=0;i<6;i++){
    const x=(34+56*i)*d,y=-20+8*i,h=[101,163,138,94,71,44][i];
    const top=[x,y-h],a=[x-31,y-h*.64],b=[x+31,y-h*.64],foot=[x,y+16];
    fill([top,b,[x+28,y],foot,[x-28,y],a],grad(x-21,y-h,x+12,y,'#f8faff','#b3cdfa','#535781','#55458b'),dark,5);
    fill([a,top,foot],'#fff9ff64',gold,1.6);fill([b,foot,[x+28,y]],'#2c375f8c','#afbafa');
    line([[x-19,y-h*.55],[x+10,y-h*.81]],'#ffffffd8',4);
    line([[x-19,y-h*.43],[x-2,y-h*.58]],'#ffffffb9',2);
   }
   const x=94*d;
   fill([[x,-132],[x+d*34,-81],[x,-31]],'#ffffff',dark,5);
   fill([[x+6*d,-108],[x+22*d,-81],[x+6*d,-52]],'#6864c1');
   line([[d*24,-11],[d*341,36]],gold,5);
  }
 }else if(n===9){
  for(let i=-3;i<=3;i++){
   const x=i*97,y=Math.abs(i)*12;
   fill([[x-51,y-55],[x+51,y-55],[x+51,y],[x-51,y]],grad(x,y-66,x,y,'#233443','#356776','#86c7ce'),dark,3);
   for(let j=0;j<10;j++)line([[x-41+j*9,y-37],[x-37+j*9,y+3]],j%3?'#a5fff06b':'#fbfff2',2);
   beam(x-47,y-61,x+47,y-61,9);beam(x-47,y-68,x-47,y+3,12);
   for(let k=0;k<4;k++)line([[x-46,y-12*k],[x-36,y-12*k]],brass,3);
   disc(x,y+3,52,8,'#b4f5ed55');
  }
  for(const x of [-123,123]){disc(x,-58,54,54,dark);heraldry(c,9,x,-58,54,'#c08e56');disc(x,-58,11,11,brass);}
  beam(0,0,0,-124,18);
  for(let i=0;i<10;i++)line([[0,-16-i*11],[i%2?9:19,-16-i*11]],'#ffefd2',3);
 }else{
  const rnd=brushSeed(713);
  for(let i=0;i<23;i++){
   const x=-342+30*i,y=Math.abs(x)*.115,h=24+Math.abs(x-72)*.26+rnd()*37;
   if(x>30&&x<153){
    const a=x-93;
    glow(x,y-26,63,'#ff812856');fill([[x-21,y],[x+a*.28,y-41*rnd()],[x+22,y]],'#60363a',dark,3);continue;
   }
   fill([[x,y],[x-3,y-h],[x+26,y-h-6],[x+32,y]],grad(x,y-h,x,y,'#936157',stone,dark),dark,3);
   line([[x,y-h],[x+23,y-h-5]],gold,3);
   for(let j=1;j<h/15;j++)line([[x+4,y-j*15],[x+25,y-j*15-4]],'#24162879',2);
  }
  const tower=grad(-237,0,-99,0,'#241f33','#946059','#4b2e3a');
  fill([[-234,29],[-239,-159],[-194,-185],[-111,-158],[-109,9],[-170,35]],tower,dark,6);
  for(let i=0;i<5;i++){const x=-247+i*31;fill([[x,-155],[x,-183],[x+21,-185],[x+24,-154]],stone,dark,4);}
  for(const x of [-211,-172,-134]){line([[x,-121],[x,-90]],dark,14);line([[x,-115],[x,-93]],brass,5);}
  line([[-174,-167],[-174,-267]],dark,5);
  fill([[-171,-263],[-110,-256],[-70,-261],[-92,-244],[-61,-236],[-115,-228],[-171,-236]],'#cb4835',dark,3);
  heraldry(c,10,-173,-41,33,brass);
 }
 return cv;
}
export function galleryMotion(c,n,t,still,level){
 const {fill,line,disc,grad}=pens(c);
 if(n===7){
  const k=still?0:Math.sin(t*2.7);c.save();c.translate(0,-149);c.rotate(k*.25);
  line([[0,0],[0,21]],'#131524',9);
  fill([[-51,93],[-35,78],[-23,30],[0,14],[23,30],[35,78],[51,93]],grad(-40,40,46,90,'#794021','#ffe69a','#bf742d','#683c27'),'#301f24',4);
  disc(0,93,49,9,'#442127');disc(k*-23,98,9,10,'#ffd38b');
  line([[-31,76],[31,76]],'#ffdfa0',4);c.restore();
  for(const d of [-1,1])for(let j=0;j<3;j++){
   const x=d*(58+12*j+Math.abs(k)*5);
   line([[x,-101],[x+7*d,-81],[x,-61]],'#fff1a6',3);
  }
 }
 if(n===9){
  const h=level?17:42;
  for(let i=-3;i<=3;i++){
   const x=i*97,y=Math.abs(i)*12-h;
   line([[x-41,y],[x-14,y+2],[x+27,y],[x+41,y+2]],'#cdfffb',3);
  }
  line([[-20,-h],[22,-h]],'#ffb56d',6);
 }
}
