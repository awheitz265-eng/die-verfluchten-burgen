// Original chamber music. Each tuple is [eighth within bar, MIDI note, duration in eighths].
// The three scores use different metre, articulation, voicing and phrase lengths.
const groveHarmony=[
 [50,57,64,65],[43,55,59,64],[53,57,62,65],[48,55,62,64],
 [50,57,64,65],[43,55,59,64],[53,57,62,65],[48,55,62,64],
 [52,55,59,62],[43,55,59,64],[48,55,62,64],[45,52,57,62],
 [50,57,64,65],[43,55,59,64],[53,57,62,65],[48,55,62,64]
];
const groveLine=[
 [[0,62,2],[2,65,1],[3,67,2],[5,69,1]],[],
 [[0,84,1],[1,83,1],[2,81,1],[3,79,2]],[],
 [[0,62,1],[1,65,2],[3,67,1],[4,69,2]],[[1,71,2],[3,69,1]],
 [[0,84,2],[2,83,1],[3,81,1],[4,79,1]],[[3,76,1.7]],
 [[0,76,2],[3,79,1],[4,83,2]],[[0,81,2],[3,79,2]],
 [[1,76,1],[2,74,1],[3,72,2]],[[0,74,2],[3,69,1]],
 [[0,62,2],[2,65,1],[3,67,1],[4,69,2]],[[0,72,1],[1,71,2],[3,69,1],[4,67,2]],
 [[0,77,2],[3,76,1],[4,74,2]],[[0,62,2.5]]
];
// Three slow steps in the gallery, with a displaced metallic answer.
const hallHarmony=[
 [43,50,58,62],[39,46,55,62],[36,43,51,62],[38,45,55,57],
 [43,50,58,62],[39,46,55,62],[36,43,51,62],[38,45,54,57],
 [46,53,58,62],[41,48,57,60],[39,46,55,62],[38,45,54,57],
 [43,50,58,62],[39,46,55,62],[36,43,51,62],[38,45,54,57]
];
const hallLine=[
 [[0,55,4],[4,53,2]],[[0,50,4.5]],[[0,48,4],[4,51,2]],[[0,50,3]],
 [[0,55,3],[3,58,3]],[[0,55,3],[3,53,2]],[[0,51,3],[3,50,2]],[[1,45,2],[3,54,2]],
 [[0,62,5]],[[0,60,2],[2,57,4]],[[0,58,3],[3,55,3]],[[0,54,3.5]],
 [[0,55,4],[4,53,2]],[[0,50,5]],[[0,48,2],[2,51,2],[4,50,2]],[[0,45,2],[2,54,1],[3,55,2.8]]
];
// The call leaves space for attack signals. The pedal stays on C below Db5 and Bb5.
const keepLine=[
 [[0,60,1.4],[2,61,1.5],[4,67,3]],[],
 [[1,55,2],[3,58,1],[4,61,2]],[[0,60,3]],
 [[0,48,2],[3,49,1],[4,55,3]],[[2,60,1],[4,55,2]],
 [[0,58,3],[4,56,2]],[[0,55,3]],
 [[0,67,2],[2,68,2],[5,65,2]],[[0,61,4]],[],
 [[1,58,1],[3,55,1],[5,49,2]],[[0,60,2],[2,61,2],[4,67,3]],
 [[1,72,2],[5,70,2]],[[0,68,2],[2,65,2],[4,61,2]],[[0,60,4]]
];
export const METRE={
 meadow:{beats:6,eighth:60/66/3},hall:{beats:6,eighth:30/82},boss:{beats:8,eighth:30/108}
};
// Fixed harmonic recipes cached as PeriodicWaves per audio context.
export const PARTIALS={
 lute:[1,.49,.26,.085,.052,.017],reed:[1,.165,.095,.028,.01],
 viol:[1,.41,.28,.22,.13,.11,.064,.04],psaltery:[1,.27,.34,.13,.095,.07,.04,.03],
 horn:[.78,1,.41,.23,.1,.05,.038],felt:[1,.21,.045],bell:[1,.12,.29,.014,.087],
 drum:[1,.19,.13],bass:[1,.32,.095,.032]
};
// Regional replies leave the principal subject intact. MIDI notes above C(add9)
// in the open and Dsus in the hall, with a different rhythm for each place.
const replies=[null,null,
 ['reed',[[1,67,69],[4,64,62]]],['felt',[[2,60,50],[3,67,57],[5,72,62]]],
 ['bell',[[0,76,74],[4,72,69]]],['viol',[[1,55,50],[3,60,55]]],
 ['horn',[[0,48,50],[3,55,57],[4,60,62]]],['bell',[[1,67,69],[2,72,74],[5,67,69]]],
 ['psaltery',[[0,72,74],[2,67,69],[4,64,62],[5,67,69]]],
 ['bass',[[1,36,38],[4,43,45]]],['horn',[[1,55,57],[2,52,55],[4,48,50]]]
];
export function playBarNote(piece,step,layer,phase,emit,chapter=1){
 const {beats}=METRE[piece],b=Math.floor(step/beats)%16,i=step%beats;
 const line=piece==='meadow'?groveLine:piece==='hall'?hallLine:keepLine;
 const inBattle=layer==='battle',recover=layer==='return';
 const sing=(instrument,level)=>{
  for(const [at,midi,length] of line[b])if(i===at)emit(instrument,midi,length,level);
 };
 const reply=replies[chapter];
 if(reply&&piece!=='boss'&&b===3&&!inBattle){
  for(const [at,field,room] of reply[1])if(i===at)
   emit(reply[0],piece==='hall'?room:field,1.55,.076);
 }
 if(piece==='meadow'){
  const c=groveHarmony[b],middle=b>=8&&b<12,breath=b%4===3;
  sing([2,6,8,9,10,14].includes(b)?'reed':'lute',inBattle?.134:.16);
  if(i===0)emit(middle?'viol':'felt',c[0],breath?2.4:middle?4.5:3,.133);
  if(!breath){
   if(i===3)emit('lute',c[1],1.7,.098);
   if((b%2&&i===2)||middle&&i===1)emit('lute',c[2],1.4,.074);
   if((b%2||middle)&&i===5)emit('lute',c[3],1.2,.062);
   if(middle&&i===4)emit('felt',c[1]-12,1.9,.093);
  }else if(b===7&&i===1)emit('lute',67,2,.09);
  if(inBattle&&(i===0||i===3||i===5))emit('drum',i===0?43:48,.64,i===0?.131:.087);
  if(inBattle&&i===2)emit('bass',c[0]-12,2.5,.112);
  if(recover&&i===1)emit('reed',c[2]+12,2,.059);
 }else if(piece==='hall'){
  const c=hallHarmony[b];
  sing('viol',.168);
  if(i===0)emit('bass',c[0],b===15?2.6:4.8,.114);
  if(i===1&&b!==11)emit('psaltery',c[2]+12,2.2,.092);
  if(i===3&&b%4!==3)emit('psaltery',c[3]+12,2.1,.073);
  if(i===5&&b%2===0)emit('psaltery',c[1]+12,1.3,.056);
  if(i===2&&(b===7||b===15))emit('bell',b===7?69:67,3.4,.062);
  if(inBattle&&i%2===0)emit('drum',i?48:38,.84,i?.071:.11);
  if(inBattle&&i===2)emit('viol',c[1],2.1,.08);
  if(recover&&i===4)emit('felt',c[1]+12,2,.071);
 }else{
  const root=[48,49,46,48,48,49,46,48,49,48,46,49,48,46,49,48][b];
  sing('horn',.144);
  if(i===0||i===4)emit('bass',36,i===0?3.7:2.3,.133);
  if(i===1||i===5)emit(phase?'viol':'felt',root+(i===5?7:0),1.8,.088);
  const pulse=phase>=2?[0,2,3,4,6,7]:phase?[0,3,4,6]:[0,4];
  if(pulse.includes(i))emit('drum',i%4?46:38,.69,i%4?.063:.12);
  if(phase>=2&&i===7)emit('psaltery',root+12,1,.052);
 }
}
