import assert from 'node:assert/strict'
import test from 'node:test'
import * as E from './game/engine.js'
import {readFileSync} from 'node:fs'
import * as Q from './game/quirks.js'
import {digest,references,released,versioned} from './release.mjs'
const {enter,depart,commit,reveal,resolve,returnHome,fresh,legal,act,study,copy,footprint}=E
function play(g,k,...list){
 const h=g.team[k]
 assert(g.page==='battle'&&E.free(g).includes(h))
 let moved=false,used=false
 for(let [s,...targets] of list){
  for(let i=0;i<targets.length;i++)
   assert(legal(g,h,s,targets.slice(0,i),moved).includes(targets[i]),h.name+' at '+h.p+' cannot '+s+' '+targets)
  if(s==='Move'){assert(!moved);moved=true}
  else {assert(!used);used=true}
  act(g,k,s,targets)
 }
 commit(g,k);while(g.prompts?.length){const id=g.prompts.shift();g.team.find(h=>h.id===id).response="Detachment"}
}
const move=p=>['Move',p],shot=p=>['Lancet',p],stab=p=>['Thrust',p],plumb=p=>['Plumb',p],line=p=>['Sightline',p]
function start(g,key){enter(g,key);reveal(g)}
test('Boundary, degeneracy and full lines',()=>{
 assert(!footprint([22,62,46]).includes(55))
 assert(footprint([22,62,48]).includes(55))
 assert(!footprint([22,62,48],true).includes(55))
 assert(!footprint([22,42,62]).length)
 assert.deepEqual(footprint([42,44],false,true),[41,42,43,44,45,46,47,48,49])
})
for(const quick of [true,false])test('Study '+(quick?'immediate':'echo')+' victory',()=>{
 let g=study()
 play(g,2,stab(44),move(48));play(g,0,['Triangulate',62,48])
 assert.deepEqual(g.enemies.map(t=>t.hp),[3,0])
 if(quick)play(g,3,shot(44))
 else{
  play(g,3,move(31),['Clamp',31]);play(g,1,['Vow',48])
  let clone=copy(g)
  for(let v of [g,clone]){play(v,0,move(21));play(v,1,move(61));play(v,2,move(49));play(v,3)}
  assert.deepEqual(copy(g),clone)
 }
 assert.equal(g.result,'won');assert.deepEqual(g.team.map(t=>t.hp),quick?[16,24,18,1]:[16,22,18,3])
})
test('Fallen author and last-chance rescue',()=>{
 let g=study()
 play(g,2,stab(44),move(48));play(g,0,['Triangulate',62,48])
 g.team[0].hp=1;g.team[0].b=1
 play(g,3,move(31),['Clamp',31]);play(g,1,['Vow',48])
 assert(E.body(g.team[0]));assert(g.old.cells.includes(44))
 play(g,3,move(21),['Carry',22]);commit(g,null)
 assert.equal(g.result,'won');assert.equal(g.stock,2)
 returnHome(g);assert.equal(g.roster[0].friend,3);assert.equal(g.picked[0],4)
})
test('Wipe and replacement party',()=>{
 let g=study();for(let h of g.team)h.b=h.hp=4
 resolve(g);assert.equal(g.result,'lost');returnHome(g)
 assert.equal(g.grave.length,4);assert.deepEqual(g.picked,[4,5,6,7])
 depart(g);start(g,'lift');assert.equal(E.living(g).length,4)
})
test('Strain and patient recovery',()=>{
 let g=study();E.stricken(g,g.team[0],8);assert.deepEqual(g.prompts,[0])
 E.carry(g.team[1]);g.loot=5;g.papers=3;E.retreat(g)
 assert.equal(g.folios,1);assert.equal(g.silver,8);assert.equal(g.picked[1],5)
 depart(g);returnHome(g);assert.equal(g.roster[1].rest,false)
})
function drill(g){
 start(g,'drill');play(g,0,plumb(44));play(g,2,stab(44));play(g,3,shot(44))
 assert.equal(g.result,'won')
}
function ward(g){
 start(g,'ward')
 play(g,2,stab(44),move(43));play(g,3,shot(44),move(33));play(g,1,move(64),['Brace',64]);play(g,0,move(24),plumb(55))
 play(g,2,move(45),stab(55));play(g,0,plumb(36));play(g,3,shot(36));play(g,1,move(54),['Shoulder',55])
 play(g,0,plumb(36));play(g,3,shot(36));assert.equal(g.result,'won')
}
test('Two descents from the starting roster through the brass door',()=>{
 let g=fresh();depart(g);drill(g);ward(g);returnHome(g)
 assert.equal(g.folios,1);assert.equal(g.week,2)
 g.folios--;g.bound=true;g.chart='Long Hall';depart(g);drill(g);ward(g)
 g.stock--;for(let t of E.living(g))t.hp=Math.min(t.max,t.hp+3)
 E.stricken(g,g.team[1],2);g.loot+=3
 start(g,'boss')
 play(g,2,move(44),['Brace',44]);play(g,3,move(33),shot(45));play(g,0,move(42),line(44));play(g,1,move(52),['Brace',52])
 play(g,0,line(44),move(32));play(g,2,stab(45),move(54));play(g,3,shot(45));play(g,1,move(53),['Shelter',53])
 play(g,0,line(33),move(42));play(g,3,shot(45));play(g,2,stab(45));play(g,1,['Vow',42])
 for(let n=0;n<8&&!g.result;n++){
  for(let k of [0,2,3,1]){
   let h=g.team[k]
   if(g.result||h.out||!h.hp)continue
   if(k===0){const ally=g.team.find(t=>t!==h&&t.hp&&!t.out&&footprint([t.p,h.p],false,true).includes(45))
    play(g,0,ally?line(ally.p):plumb(45))}
   else if(k===2)play(g,2,stab(45))
   else if(k===3)play(g,3,shot(45))
   else play(g,1,['Brace',h.p])
  }
 }
 assert.equal(g.result,'won',g.log.slice(0,12).join(' / '));assert(g.plate)
 console.log('Rector defeated in round',g.round,g.team.map(h=>h.hp))
 returnHome(g);assert.equal(g.page,'ending')
})
test('Rector locks the farthest pair, tracks movement, and punishes isolation',()=>{
 let g=fresh();depart(g);enter(g,'boss')
 // The starting two corners are the farthest pair on column two.
 reveal(g)
 const boss=g.enemies[0]
 assert.deepEqual(boss.intent.targets,[0,1])
 assert(!E.intent(g,boss).self)
 // Verify the changed direction using a separate legal board state.
 g.team[0].p=25;g.team[1].p=65
 assert(E.intent(g,boss).self)
 resolve(g)
 assert.equal(boss.seals,2);assert.equal(boss.hp,32)
 assert.deepEqual(E.intent(g,boss).cells,[25,65])
 boss.hp=18;g.team[2].p=43;g.team[3].p=33;resolve(g);assert(boss.intent.double)
 assert(E.intent(g,boss).cells.includes(49))
})
test('Two separate seals can break on the same turn',()=>{
 let g=fresh();depart(g);start(g,'boss')
 g.team[0].p=25;g.team[1].p=65
 g.old={v:[42,48],cells:footprint([42,48])}
 resolve(g);assert.equal(g.enemies[0].hp,31);assert.equal(g.enemies[0].seals,1)
})
test('Replays with chart guard and push remain deterministic',()=>{
 let g=fresh();depart(g);g.chart='Close Hall';start(g,'lift')
 const clone=copy(g)
 assert(g.team[0].guard);resolve(g);resolve(clone);assert.deepEqual(clone,copy(g))
 assert.equal(g.team[2].p,41)
})
test('Stair encounter and free treatment at expiry',()=>{
 let g=fresh();depart(g);start(g,'stairs');g.team[1].hp=0;g.team[1].until=1
 g.enemies[0].hp=0;g.enemies[1].hp=2
 play(g,0,move(24),plumb(55))
 assert.equal(g.result,'won');assert(g.team[1].out);assert(!g.team[1].dead)
})
test('A rehearsed Long Hall formation beats the Rector with four survivors',()=>{
 let g=fresh();g.chart='Long Hall';depart(g);enter(g,'boss')
 g.team.forEach((h,i)=>h.p=[32,31,52,51][i]);reveal(g)
 play(g,3,move(41),shot(45));play(g,2,move(54),stab(45))
 play(g,0,move(42),line(41));play(g,1,move(32),['Shelter',32])
 assert.equal(g.enemies[0].seals,2)
 play(g,0,line(41),move(52));play(g,3,shot(45),move(51))
 play(g,2,stab(45));play(g,1,['Brace',32])
 assert.equal(g.enemies[0].seals,1)
 play(g,3,move(41),shot(45));play(g,2,move(44),stab(45))
 play(g,0,move(42),line(44));play(g,1,['Vow',41])
 assert.equal(g.enemies[0].seals,0)
 play(g,0,line(44),move(52))
 if(!g.result)play(g,2,move(54),stab(45))
 if(!g.result)play(g,3,shot(45),move(51))
 if(!g.result)play(g,1,['Brace',32])
 assert.equal(g.result,'won');assert.equal(E.living(g).length,4)
 console.log('Long Hall clear',g.round,g.team.map(h=>h.hp))
})

import {migrate,prepare,rank,schools,equip,specialize,paths} from './game/disciplines.js'
import {aim,shapePath,capture} from './game/animation.js'
test('New constructions snapshot the disk, equidistant lattice and strict Voronoi region',()=>{
 const g=study(),h=g.team[0]
 const disk=E.region(g,h,'Compass',[62])
 assert(disk.cells.includes(44));assert(!disk.cells.includes(55))
 assert.deepEqual(E.region(g,h,'Bisector',[62]).cells,[41,42,43,44,45,46,47,48,49])
 assert(!legal(g,h,'Bisector').includes(41))
 const cell=E.region(g,h,'Voronoi',[22])
 assert(cell.cells.includes(22));assert(!cell.cells.includes(44))
 play(g,0,['Compass',62],move(21));assert.deepEqual(g.fresh,disk)
 assert.equal(g.enemies[0].hp,7)
})
test('Fulcrum reflects across a lattice pivot, rejects roots and off-board wraps',()=>{
 let g=study(),p=g.team[1]
 act(g,1,'Move',[64])
 assert.deepEqual(legal(g,p,'Fulcrum'),[55])
 assert(legal(g,p,'Fulcrum',[55]).includes(56))
 act(g,1,'Fulcrum',[55,56])
 assert.equal(g.enemies[1].p,57);assert.equal(g.enemies[1].hp,3)
 assert.equal(E.reflect(48,49),null)
})
test('HP is conserved and guard has a remainder',()=>{
 const g=study()
 act(g,1,'Balance',[41]);assert.deepEqual(g.team.map(h=>h.hp),[16,19,18,8])
 assert.equal(g.team[3].guard,2);g.team[3].guard=0
 g.team[2].out=true;act(g,1,'Partition',[62])
 assert.equal(E.living(g).reduce((a,t)=>a+t.guard,0),8)
 assert.equal(g.team[1].guard,3);assert.deepEqual(legal(g,g.team[1],'Partition'),[])
})
test('Rotation and determinant distinguish lateral displacement from a charge',()=>{
 let g=study()
 play(g,2,['Orbit',44]);assert.equal(g.team[2].p,64)
 assert.equal(E.orbit(49,48),58)
 g=study();assert(!legal(g,g.team[2],'Determinant').length)
 play(g,2,move(56),['Determinant',44]);assert.equal(g.enemies[0].hp,7)
 g=study();play(g,2,move(45),['Determinant',44]);assert.equal(g.enemies[0].hp,9)
})
test('Bank shots include both legs, never hitting the same target twice',()=>{
 let g=study()
 let b=E.bank(46,49)
 assert(b.cells.includes(47)&&b.cells.includes(44));assert.equal(E.bank(46,79),null)
 g.enemies[1].p=47;play(g,2,['Ricochet',49])
 assert.deepEqual(g.enemies.map(h=>h.hp),[7,1])
})
test('Wound integration removes growth, half-life resolves after attacks, diffusion levels deficits',()=>{
 let g=study();play(g,3,['Integral',41,44])
 assert.equal(g.enemies[0].hp,4);assert.equal(g.team[3].b+g.team[3].g,0)
 g=study();act(g,3,'Diffusion',[41]);assert.equal(g.team[3].hp,9)
 assert(!legal(g,g.team[3],'Diffusion').length)
 g=fresh();depart(g);g.team[3].xp=5;prepare(g.team[3]);start(g,'reading')
 act(g,3,'Half-life',[44])
 for(let hp of [7,5,4]){resolve(g);assert.equal(g.enemies[0].hp,hp)}
 assert.equal(g.enemies[0].decay,0);assert.equal(legal(g,g.team[3],'Half-life').length,0)
})
test('A version 1 mid-battle save keeps the action order, charts, injury data and marks',()=>{
 let g=study();g.study=false;g.version=1;g.team[2].done=true;g.chart='Long Hall'
 for(let h of [...g.team,...g.roster]){delete h.xp;delete h.loadout;h.marks=2}
 let u=migrate(copy(g));assert.equal(u.team[0].xp,4)
 assert(u.team[2].done);assert.equal(u.chart,'Long Hall');assert.equal(u.team[3].b,2)
 assert.deepEqual(copy(migrate(u)),copy(u))
})
test('Room bonuses, roster persistence, training selections and both paths for every class',()=>{
 const g=fresh();depart(g);drill(g)
 for(const h of g.team){
  assert.equal(rank(h),1);equip(h,2)
  assert.deepEqual(h.loadout,schools[h.k].slice(1))
  specialize(h,0);assert(!h.path)
 }
 returnHome(g);depart(g);drill(g);drill(g)
 for(const h of g.team){
  assert.equal(rank(h),2)
  for(let i of [0,1]){specialize(h,i);assert.equal(h.path,paths[h.k][i][0])}
 }
 returnHome(g);depart(g);g.seed=0;drill(g);drill(g)
 assert(g.team.every(h=>h.loadout.length===3&&h.path&&rank(h)===3))
})
test('Masteries affect the same simulation as projections',()=>{
 let g=study()
 specialize(g.team[3],1);play(g,3,['Integral',41,44]);assert.equal(g.enemies[0].hp,1)
 specialize(g.team[2],0);play(g,2,['Orbit',44]);assert.equal(g.team[2].guard,3)
 specialize(g.team[0],1);play(g,0,['Bisector',62]);assert.equal(g.enemies[1].hp,5)
 specialize(g.team[1],0);g.team[1].p=63
 specialize(g.team[0],0);g.team[2].guard=0;reveal(g);assert.equal(g.team[2].guard,2);assert.equal(g.team[3].guard,2)
})
test('All target previews and recorded frames are finite and independent of saves',()=>{
 const g=study();g.team[1].p=64;g.team[2].origin=36
 const seen=new Set()
 for(let h of g.team)for(let s of h.loadout){
  for(let p of legal(g,h,s)){
   let sel=E.two(s)?[p]:[]
   for(let q of sel.length?legal(g,h,s,sel):[p]){
    const v=copy(g),frames=capture(v),m=aim(v,v.team[h.k],s,sel,q)
    assert(!/NaN|undefined|Infinity/.test(m.html),s)
    act(v,h.k,s,[...sel,q]);assert.equal(frames.length,1);seen.add(s)
    if(v.fresh)assert(!/NaN|undefined|Infinity/.test(shapePath(v.fresh)))
    assert.deepEqual(Object.keys(v),Object.keys(g))
   }
  }
 }
 assert.equal(seen.size,12)
})


test('Guided Compass lesson resolves before the second bite',()=>{
 let g=study()
 play(g,2,['Orbit',44]);play(g,0,['Compass',62])
 play(g,3,['Integral',41,44]);play(g,1,move(63),['Fulcrum',55,54])
 assert(g.old.cells.includes(53));assert.equal(g.round,3)
 play(g,0,move(21));play(g,1,['Partition',63]);play(g,2);play(g,3)
 assert.equal(g.result,'won');assert.deepEqual(g.team.map(t=>t.hp),[16,24,13,2])
})
test('Defensive and offensive paths modify guard, healing and exact damage',()=>{
 let g=study()
 specialize(g.team[3],0);act(g,3,'Suture',[41]);assert.equal(g.team[3].hp,10)
 specialize(g.team[0],1);g.team[2].p=48
 act(g,0,'Triangulate',[62,48]);assert.equal(g.enemies[0].hp,5)
 specialize(g.team[2],1);act(g,2,'Move',[46]);act(g,2,'Thrust',[44]);assert.equal(g.enemies[0].hp,0)
 g=study();specialize(g.team[1],1)
 g.enemies[1].hp=0
 act(g,1,'Vow',[46]);resolve(g)
 assert.equal(g.team[1].hp,24);assert.equal(g.team[2].hp,18)
})
test('XP never leaks to the reserve or a carried patient',()=>{
 let g=fresh();depart(g);E.carry(g.team[1]);drill(g)
 assert.deepEqual(g.team.map(h=>h.xp),[1,0,1,1]);returnHome(g)
 assert.equal(g.roster[1].xp,0);assert.equal(g.roster[5].xp,0)
})

function encounter(key,positions,level=1){
 const g=E.spar(key,level)
 if(positions)g.team.forEach((h,i)=>h.p=positions[i])
 reveal(g)
 return g
}
test('Parity swaps exactly, the bell excludes its inner boundary on even rounds',()=>{
 const g=encounter('tiles'),j=g.enemies[0],a=E.intent(g,j).cells
 assert(a.includes(11)&&!a.includes(12))
 g.round++;reveal(g)
 const b=E.intent(g,j).cells
 assert.equal(a.length+b.length,63);assert(a.every(p=>!b.includes(p)))
 const r=encounter('pit'),bell=r.enemies[1]
 assert(E.intent(r,bell).cells.includes(57))
 r.round++;reveal(r)
 assert(!E.intent(r,bell).cells.includes(57))
 assert(E.intent(r,bell).cells.includes(59))
 assert(!E.intent(r,bell).cells.includes(69))
})
test('The Axle moves its line and cycles through four orientations',()=>{
 const g=encounter('armillary'),e=g.enemies[0]
 assert.deepEqual(E.intent(g,e).cells,[74,64,54,44,34,24,14])
 e.p=46
 assert(E.intent(g,e).cells.includes(26))
 for(const p of [57,49,37,76]){
  g.round++;reveal(g)
  assert(E.intent(g,e).cells.includes(p))
 }
})
test('Binder chain uses transitive connectivity and a locked anchor',()=>{
 const g=encounter('pit',[43,41,21,11]),e=g.enemies[0]
 const before=E.intent(g,e)
 assert.equal(before.damage,6);assert.deepEqual(before.cells,[43,41,21,11])
 g.team[1].p=61
 const after=E.intent(g,e)
 assert.equal(after.damage,3);assert.deepEqual(after.cells,[43])
 g.team[0].hp=0
 assert.deepEqual(E.intent(g,e).cells,[])
})
test('Mirror pairs wound through guard, rotate and shift at half HP',()=>{
 const g=encounter('mirror',[22,62,31,51]),e=g.enemies[0]
 assert.equal(E.intent(g,e).recoil,8);assert.deepEqual(E.intent(g,e).cells,[])
 assert(!legal(g,g.team[1],'Fulcrum').includes(45))
 resolve(g);assert.equal(e.hp,39);assert.equal(e.guard,5)
 assert.deepEqual(E.intent(g,e).axis,['x',5])
 assert.equal(E.intent(g,e).cells.length,4)
 e.hp=20;assert.deepEqual(E.intent(g,e).axis,['x',5])
 g.round++;reveal(g);assert.deepEqual(E.intent(g,e).axis,['y',3])
 g.team.slice(1).forEach(h=>h.out=true);g.team[0].p=32
 assert.equal(E.intent(g,e).recoil,4);assert.deepEqual(E.intent(g,e).cells,[])
})
test('The Null Choir uses signed residues, changes coefficients, and punishes zeros in phase II',()=>{
 const g=encounter('choir'),e=g.enemies[0]
 assert.equal(E.intent(g,e).damage,4)
 act(g,0,'Move',[21])
 assert.equal(E.intent(g,e).recoil,7)
 const saved=copy(g);resolve(g);resolve(saved)
 assert.deepEqual(copy(g),copy(saved));assert.equal(e.hp,45)
 e.hp=25;reveal(g)
 const i=E.intent(g,e)
 const pick=value=>E.pts.filter(p=>p!==45&&i.marks[p]===value)
 const [a,b]=pick('0')
 g.team.forEach((h,n)=>h.p=[a,b,pick('+1')[0],pick('−1')[0]][n])
 assert.deepEqual(E.intent(g,e).cells,[a,b])
 resolve(g);assert.equal(e.hp,18)
 assert.deepEqual(g.team.map(h=>h.hp),[12,20,18,15])
})
test('A natural counter can win either trial without ending the campaign or advancing past the door',()=>{
 for(const key of ['mirror','choir']){
  const g=fresh();depart(g);g.stage=4;start(g,key)
  if(key==='choir')act(g,0,'Move',[21])
  g.enemies[0].hp=4
  resolve(g);assert.equal(g.result,'won');assert(g.trialDone)
  assert.equal(g.papers,2);assert.equal(g.loot,6);assert(!g.plate)
  assert(E.onward(g));assert.equal(g.page,'map');assert.equal(g.stage,4)
  returnHome(g);assert.equal(g.page,'hall');assert.equal(g.folios,2)
  depart(g);assert(!g.trialDone)
 }
})
test('Pilgrim, Scholar and Ordeal use distinct supplies, scaling, attrition and pay',()=>{
 let save=fresh();delete save.level;assert.equal(migrate(save).level,1)
 for(const n of [0,1,2]){
  const g=encounter('mirror',null,n)
  assert.equal(g.stock,4-n);assert.equal(g.team[0].guard,n===0?2:0)
  assert.equal(g.enemies[0].guard,n===0?3:5)
  assert.equal(g.enemies[0].max,n===2?59:47)
  enter(g,'stairs');assert.equal(g.enemies[0].hp,n===2?13:10)
  g.round=4;reveal(g)
  assert.equal(g.team[1].strain,+(n===2));assert.equal(g.enemies[0].guard,+(n===2))
  g.enemies.forEach(t=>t.hp=0);resolve(g)
  assert.equal(g.loot,+(n===2))
 }
})
test('Bisector rests for a round. A new room resets the cooldown',()=>{
 const g=encounter('reading'),h=g.team[0]
 act(g,0,'Bisector',[62]);assert.equal(g.enemies[0].hp,6)
 resolve(g);assert.deepEqual(legal(g,h,'Bisector'),[])
 g.round++;reveal(g);assert(legal(g,h,'Bisector').includes(62))
 enter(g,'reading');reveal(g);assert(legal(g,h,'Bisector').includes(62))
})
test('Ricochet distinguishes the two legs and Determinant caps at five',()=>{
 const g=encounter('reading'),h=g.team[2]
 h.p=33;g.enemies[0].p=55;g.enemies[1].p=77
 const ray=E.bank(33,77)
 assert(ray.cells.includes(55)&&!ray.reflected.includes(55))
 act(g,2,'Ricochet',[77]);assert.equal(g.enemies[0].hp,9)
 h.origin=31
 assert.equal(E.damage(g,h,'Determinant',{p:63}),5)
})
test('All visitor patterns stay on board, survive saves and forecast deterministically',()=>{
 for(const key of ['tiles','pit','armillary','mirror','choir'])for(const level of [0,1,2]){
  const g=encounter(key,null,level)
  for(const round of [1,2,3,4,5,6]){
   const v=copy(g);v.round=round;reveal(v)
   for(const e of v.enemies){
    const i=E.intent(v,e)
    assert(i.cells.every(p=>E.pts.includes(p)))
    assert(!/undefined|NaN/.test(i.text))
   }
   const backup=migrate(copy(v))
   const frames=capture(v);resolve(v);resolve(backup)
   assert(frames.length);assert.deepEqual(copy(v),copy(backup))
  }
 }
})

import * as V from './game/space.js'
import * as C from './game/cathedral.js'
import {drills,echo,model} from './game/lessons.js'
import {volume} from './game/volume.js'

test('lattices and open simplices in one through eight dimensions',()=>{
 for(let d=1;d<=8;d++){
  const origin=Array(d).fill(2),grid=V.lattice(Array(d).fill(100))
  assert.equal(grid.reach(origin,1).length,2*d)
  const ends=origin.map((_,i)=>origin.map((x,j)=>x+Number(i===j)*(d+1)))
  const s=V.simplex([origin,...ends])
  assert.equal(s.rank,d)
  assert.ok(s.contains(origin.map(x=>x+1),true))
  assert.ok(s.contains(origin)&&!s.contains(origin,true))
  assert.ok(!s.contains(origin.map(x=>x+d+2)))
  assert.ok(!V.simplex([origin,origin]).contains(origin,true))
  if(d>1)assert.deepEqual(V.turn(ends[0],origin,0,d-1),ends[d-1])
 }
 assert.deepEqual(V.lattice([4]).reach([1],3,p=>p[0]===3),[[2]])
 for(const p of V.flat.space.points())assert.deepEqual(V.flat.read(V.flat.write(p)),p)
})
test('guided turns finish with all four scholars unhurt',()=>{
 for(const [i,list] of [drills,echo].entries()){
  const {g}=model(i,list.length)
  assert.equal(g.result,'won')
  assert.deepEqual(g.team.map(t=>t.hp),model(i,0).g.team.map(t=>t.hp))
 }
})
function porch(){
 const g=C.begin()
 C.enter(g,'porch')
 return g
}
test('camera and forecast preserve state, climbing escapes the fixed attack, retry restores entry',()=>{
 const g=porch(),before=copy(g),h=g.team[0],p=C.suggestion(g,h)
 for(let yaw=0;yaw<4;yaw++)for(const slice of [0,2]){
  const svg=volume(g,{yaw,slice,k:0,legal:C.moves(g,h),suggested:p})
  assert.match(svg,/Suggested step/)
  assert.equal(svg.match(/role="button"/g).length,slice?25:75)
 }
 assert.equal(C.forecast(g).team[0].hp,h.hp-4)
 assert.deepEqual(g,before)
 C.walk(g,0,p)
 assert.equal(C.forecast(g).team[0].hp,h.hp)
 C.cast(g,0,'Section',p)
 C.commit(g,null)
 assert.equal(g.old.length,25)
 assert.equal(C.forecast(g).enemies[0].hp,4)
 assert.deepEqual(C.retry(g),before)
})
test('boss shell rejects flat parties and ordinary attacks, losing a corner permits retry',()=>{
 const g=C.begin()
 g.stage=3
 C.enter(g,'vault')
 const e=g.enemies[0]
 assert.equal(C.solid(g),null)
 C.cast(g,0,'Ray',e.p)
 assert.equal(e.hp,e.max)
 g.team[2].hp=0
 C.commit(g,null)
 assert.equal(g.page,'lost')
 assert.equal(C.alive(C.retry(g)).length,4)
})
// A deterministic player uses only legal moves and techniques. Follow the
// highlighted corners until the boss opens, then prefer damage and safety.
function playRoom(g,id){
 C.enter(g,id)
 while(g.page==='fight'&&g.round<16){
  const h=C.alive(g).find(t=>!t.done),k=h.k
  if(id==='vault'&&!g.opened){
   const p=C.suggestion(g,h)
   if(p)C.walk(g,k,p)
   C.cast(g,k,'Brace',h.p)
  }else{
   let best=-Infinity,choice
   for(const p of [h.p,...C.moves(g,h)]){
    const v=copy(g),hero=v.team[k]
    if(p!==h.p)C.walk(v,k,p)
    for(const [s] of C.skills(v,hero)){
     for(const target of C.targets(v,hero,s)){
      const u=copy(v)
      C.cast(u,k,s,target)
      const harm=C.foes(u).reduce((a,e)=>a+e.hp+2,0)
      const risk=C.foes(u).reduce((a,e)=>a+(e.intent.tiles.some(q=>V.same(q,u.team[k].p))?e.intent.dmg:0),0)
      const score=-harm*10-Math.max(0,risk-u.team[k].guard)-Math.min(30,...C.foes(u).map(e=>V.sq(u.team[k].p,e.p)))/50
      if(score>best){best=score;choice={p,s,target}}
     }
    }
   }
   if(choice.p!==h.p)C.walk(g,k,choice.p)
   C.cast(g,k,choice.s,choice.target)
  }
  C.commit(g,k)
 }
 assert.equal(g.page,id==='vault'?'won':'clear',id+' '+g.page+' '+g.round)
 if(id==='vault')assert.ok(g.opened)
 else C.advance(g)
}
for(const level of [0,1,2])test('complete cathedral route at difficulty '+level,()=>{
 const g=C.begin(level)
 for(const id of ['porch',level===1?'pipes':'pendulum','graves'])playRoom(g,id)
 C.rest(g,level===0?'iron':'spring')
 if(level!==0)playRoom(g,'rose')
 playRoom(g,'vault')
})


test('a scholar may cast before walking, once each per turn',()=>{
 const g=porch(),h=g.team[0]
 C.cast(g,0,'Brace',h.p)
 assert.throws(()=>C.cast(g,0,'Brace',h.p))
 C.walk(g,0,[1,2,2])
 assert.throws(()=>C.walk(g,0,[1,2,3]))
 C.commit(g,null)
 assert.ok(C.moves(g,h).length&&C.targets(g,h,'Brace').length)
})

import {manifold,lattice,identity,swap,mirror,shear,invert,compose,applied,affine} from './game/space.js'
test('transition maps invert exactly and refuse to be anything but a lattice bijection',()=>{
 const m=shear(3,0,2,1,2)
 assert.deepEqual(applied(m,[5,3,1]),[4,3,1])
 assert.deepEqual(applied(m,[5,3,3]),[6,3,3])
 assert.deepEqual(applied(invert(m),applied(m,[2,4,3])),[2,4,3])
 assert.deepEqual(applied(compose(m,invert(m)),[3,3,2]),[3,3,2])
 const flip=mirror(3,0,5)
 assert.deepEqual(applied(flip,[1,2,3]),[5,2,3])
 assert.deepEqual(applied(flip,applied(flip,[1,2,3])),[1,2,3])
 assert.deepEqual(applied(swap(3,0,1),[2,4,1]),[4,2,1])
 // Doubling an axis is a lattice map but not a bijection: two squares would
 // share an image, so it cannot be a veil.
 assert.throws(()=>invert(affine([[2,0,0],[0,1,0],[0,0,1]])),/lattice bijection/)
})
test('identity veils reproduce the plain lattice, and a real veil bends reach, overlap and range',()=>{
 const extents=[5,5,3,3],flat=lattice(extents),plain=manifold(extents,[identity(3),identity(3)])
 for(const p of [[1,1,1,1],[3,3,2,2],[5,5,3,3],[2,4,2,1]])
  assert.deepEqual(plain.reach(p,2).map(q=>q.join()).sort(),flat.reach(p,2).map(q=>q.join()).sort(),'reach at '+p)
 assert.deepEqual(plain.cross([3,4,2,1],1),[3,4,2,2])

 // Written reads Erased sideways. Crossing transposes column and row, and
 // crossing back undoes it.
 const turned=manifold(extents,[swap(3,0,1),identity(3)])
 assert.deepEqual(turned.cross([2,4,1,1],1),[4,2,1,2])
 assert.deepEqual(turned.cross(turned.cross([2,4,1,1],1),-1),[2,4,1,1])
 assert.deepEqual(turned.image([2,4,1,1],3),[4,2,1,3])

 // Erased lets the floor bleed into the column. On the Crown the far column
 // has no counterpart at all, so the charts only partly overlap and there is
 // no veil to step through there.
 const bled=manifold(extents,[shear(3,0,2,1,2),identity(3)])
 assert.deepEqual(bled.cross([4,3,3,1],1),[5,3,3,2])
 assert.equal(bled.image([5,3,3,1],2),null)
 assert.equal(bled.cross([5,3,3,1],1),null)
 assert.ok(!bled.neighbors([5,3,3,1]).some(q=>q[3]===2))
 assert.ok(bled.neighbors([5,3,2,1]).some(q=>q[3]===2))

 // Range is read in the attacker's chart, so the same pair of squares is near
 // from one side of the veil and far from the other.
 const a=[1,1,2,1],b=[3,1,3,2]
 assert.equal(bled.apart(a,b),3)
 assert.equal(bled.apart(b,a),6)
 assert.equal(plain.apart(a,b),6)
 assert.equal(plain.apart(b,a),6)
})
import * as L from './game/library.js'
test('crossing changes only w, previews cancel damage and leave the original state alone',()=>{
 const g=L.begin(),h=g.team[0],p=[2,2,2,3]
 assert.equal(L.loss(g,h),4)
 const v=L.plan(g,0,[p,'Ray'])
 assert.equal(L.loss(v,v.team[0]),0)
 assert.equal(v.hp,3)
 assert.equal(g.hp,6)
 assert.deepEqual(h.p,[2,2,2,2])
 assert.throws(()=>L.walk(v,0,h.p))
 assert.throws(()=>L.cast(v,0,'Brace'))
 assert.throws(()=>L.walk(g,0,[2,2,2,1]))
})
test('identity and discipline are separate: a reordered roster keeps every rule',()=>{
 // Nothing in the rules may read a scholar's position in g.team. Hand the same
 // party back with ids shuffled away from disciplines and reversed in the array,
 // then drive it by id and check the discipline-keyed tables still follow the k.
 const g=L.begin(9)
 const before=g.team.map(h=>({k:h.k,hp:h.hp,p:h.p}))
 g.team.forEach((h,n)=>{h.id=20+n})
 g.team.reverse()
 for(const h of g.team){
  const was=before.find(t=>t.k===h.k)
  assert.deepEqual(h.p,was.p,'discipline '+h.k+' kept its square')
  assert.equal(L.unit(g,h.id),h)
  assert.equal(L.member(g,h.k),h)
  assert.equal(L.nameOf(h),L.names[h.k])
 }
 // Ray belongs to the Surveyor (k 0) wherever that scholar now sits in the array.
 const surveyor=L.member(g,0)
 assert.ok(L.actions(g,surveyor).some(a=>a.name.startsWith('Ray')))
 assert.ok(!L.actions(g,L.member(g,1)).some(a=>a.name.startsWith('Ray')))
 L.cast(g,surveyor.id,'Ray · Hand')
 assert.equal(g.log[0].split(' · ')[0],L.names[0])
 assert.ok(surveyor.acted)
 assert.throws(()=>L.cast(g,0,'Brace'),/Unavailable technique/,'a stale array index is not an id')
 for(const h of g.team)L.commit(g,h.id)
 assert.equal(g.round,2)
})
test('the cage has a fourth exit, and correspondence attacks extend through it',()=>{
 const g=L.begin(1)
 assert.ok(L.moves(g,g.team[0]).every(p=>p[3]===3))
 assert.ok(!L.actions(g,g.team[0]).some(a=>a.damage))
 L.walk(g,0,[2,3,2,3])
 assert.ok(L.actions(g,g.team[0]).some(a=>a.damage))
 const c=L.begin(2)
 assert.ok([2,3].every(w=>L.danger(c,[2,2,2,w])))
 assert.ok(!L.danger(c,[3,2,2,2]))
})
test('a blocked turn cannot overlap a scholar, four turns restore the coils, piercing hits all three',()=>{
 const g=L.begin(6),start=structuredClone(g.parts)
 for(let n=0;n<4;n++)g.parts=L.rotated(g)
 assert.deepEqual(g.parts,start)
 const blocked=structuredClone(g)
 blocked.team[2].p=[3,3,2,3]
 assert.equal(L.rotated(blocked),null)
 assert.throws(()=>L.cast(g,2,'Transversal'))
 L.cast(g,0,'Quarter turn')
 assert.deepEqual(g.parts,[1,2,3].map(w=>[3,3,2,w]))
 L.cast(g,2,'Transversal')
 assert.equal(g.max-g.hp,12)
})
test('Bookworm swaps with an occupant and the Cartographer projects fixed lines',()=>{
 const g=L.begin(3)
 g.team[0].p=[3,3,2,2]
 for(const t of g.team)L.commit(g,t.k)
 assert.deepEqual(g.team[0].p,[3,3,2,1])
 // The Cartographer forgets the room, so his line runs through every room at a
 // fixed column, row and floor. From leaf six on, Erased numbers its columns
 // backwards, so the line he wrote in Written at column 2 lands on column 4
 // there: the same line of attack, read in two charts that disagree.
 const c=L.begin(5)
 assert.equal(L.rung(5),2)
 assert.deepEqual(c.mark,[2,2,2,2])
 assert.ok(L.danger(c,[4,2,2,1]))
 assert.ok(!L.danger(c,[2,2,2,1]))
 assert.ok(L.danger(c,[2,2,2,3]))
 L.walk(c,0,[2,2,1,2])
 assert.ok(L.danger(c,[2,2,2,2]))
 assert.ok(!L.danger(c,c.team[0].p))
})
test('the ladder rewrites the correspondence one rung at a time',()=>{
 assert.deepEqual([...Array(10)].map((_,i)=>L.rung(i)),[0,0,0,1,1,2,2,3,3,3])
 // Rung 0 teaches the identity: a crossing changes only the room.
 const first=L.begin(0)
 assert.deepEqual(L.counterpart(first,[2,2,2,2],3),[2,2,2,3])
 // Rung 1 mirrors the columns of Erased, so a crossing moves you sideways.
 const shelf=L.begin(3)
 assert.deepEqual(L.counterpart(shelf,[2,2,2,2],1),[4,2,2,1])
 assert.deepEqual(L.counterpart(shelf,[2,2,2,2],3),[2,2,2,3])
 // Rung 2 adds Unwritten reading rows as columns.
 const stair=L.begin(6)
 assert.deepEqual(L.counterpart(stair,[2,4,2,2],3),[4,2,2,3])
 assert.deepEqual(L.counterpart(stair,[2,4,2,2],1),[4,4,2,1])
 // Rung 3 lets the floor lean into the column, and then the two rooms stop
 // meeting everywhere: on the Crypt the far column has no counterpart at all,
 // so there is no veil to step through from that square.
 const orth=L.begin(7)
 assert.deepEqual(L.counterpart(orth,[3,3,1,2],1),[4,3,1,1])
 assert.deepEqual(L.counterpart(orth,[3,3,3,2],1),[2,3,3,1])
 assert.deepEqual(L.counterpart(orth,[3,3,2,2],1),[3,3,2,1])
 assert.equal(L.counterpart(orth,[5,3,1,2],1),null)
 assert.ok(![1,2,3,4,5].some(x=>L.aligned(orth,[5,3,1,2],[x,3,1,1])),'no square in Erased is that point')
 // The gap closes a crossing, not a route: you step to where the rooms still
 // meet and cross from there, which costs the second half of your walk.
 const edge={...orth,team:orth.team.map(h=>h.id===2?{...h,p:[5,3,1,2],walked:false}:h)}
 const away=L.moves(edge,L.unit(edge,2))
 assert.ok(away.some(p=>p[3]===1),'Erased is still reachable by detour')
 assert.ok(away.some(p=>p[3]===3),'the other veil is unaffected')
 // The rung is state, not a constant. At the page turn the Author rewrites the
 // correspondence under a party that is already walking into formation.
 const last=L.begin(9)
 assert.equal(last.rung,3)
 assert.deepEqual(L.counterpart(last,[2,4,2,2],3),[4,2,2,3])
 last.hp=last.max/2+1
 L.cast(last,0,'Ray · Hand')
 assert.ok(last.shift)
 L.commit(last,0)
 assert.equal(last.rung,4)
 assert.ok(last.seal)
 assert.match(last.log.join(' '),/no longer agree/)
 assert.deepEqual(L.counterpart(last,[2,4,2,2],3),[2,2,2,3])
 assert.deepEqual(L.counterpart(last,[2,4,2,2],1),[4,2,2,1])
 // Alignment means one point of the manifold, not one pair of coordinates.
 assert.ok(L.aligned(orth,[3,3,1,2],[4,3,1,1]))
 assert.ok(!L.aligned(orth,[3,3,1,2],[3,3,1,1]))
 assert.ok(L.aligned(first,[2,2,2,2],[2,2,2,3]))
})
test('opposite vectors have the same span and cannot earn a second direction',()=>{
 const g=L.begin(7)
 L.cast(g,0,'Ray')
 g.team[1].p=[4,3,2,2]
 assert.equal(L.actions(g,g.team[1]).find(a=>a.name==='Hammer').damage,0)
 assert.equal(g.basis.length,1)
})
test('a four-dimensional enclosure needs a strict interior and accepts non-template solutions',()=>{
 const g=L.begin(8)
 assert.equal(L.hull(g).contains(L.center,true),false)
 g.team.forEach((h,k)=>h.p=L.pads[k])
 assert.equal(L.hull(g).rank,4)
 assert.equal(L.hull(g).contains(L.center,true),true)
 assert.equal(L.hull(g).contains(L.pads[0],true),false)
 const v=L.begin(8)
 for(let k=0;k<4&&v.state==='play';k++){
  const [x,y,z,w]=L.pads[k]
  L.walk(v,k,[x,y,4-z,w])
 }
 assert.equal(v.state,'clear')
})
test('hand boosts damage, eye rotates, heart heals unless silenced',()=>{
 const g=L.begin(9)
 assert.equal(L.threat(g),9)
 L.cast(g,0,'Ray · Hand')
 assert.equal(L.threat(g),6)
 assert.equal(L.regen(g),3)
 for(const h of g.team)L.commit(g,h.k)
 assert.equal(g.hp,g.max)
 assert.equal(new Set(g.parts.map(p=>p[2])).size,3)
 const v=L.begin(9)
 L.cast(v,0,'Extrude')
 assert.equal(L.regen(v),0)
 assert.equal(v.muted.length,3)
})
for(const level of [0,1,2])test('ten Library encounters with legal hints and mid-fight save round trips, level '+level,()=>{
 for(let i=0;i<L.rooms.length;i++){
  let g=L.begin(i,level)
  for(let turn=0;turn<60&&g.state==='play';turn++){
   const h=L.free(g)[0]
   for(let a=0;a<3;a++){
    const choice=L.guide(g,h)
    if(choice==='Commit')break
    if(Array.isArray(choice))L.walk(g,h.k,choice)
    else L.cast(g,h.k,choice)
   }
   if(g.state==='play')L.commit(g,h.k)
   const tiles=[...L.live(g).map(t=>t.p),...g.parts,...g.walls]
   assert.equal(new Set(tiles.map(V.key)).size,tiles.length)
   g=JSON.parse(JSON.stringify(g))
  }
  assert.equal(g.state,'clear','leaf '+i)
  if(i>=8)assert.ok(g.broken)
 }
})

import {atlas} from './game/atlas.js'
test('Library controller hands a turn to Ysra and completes the ten leaves through rendered controls',()=>{
 let record,buttons=[]
 const noop=()=>{}
 const app={addEventListener:noop,set innerHTML(v){this.html=v}}
 const env={document:{body:{}},scrollTo:noop,localStorage:{getItem:()=>record,setItem:(key,v)=>{record=v}}}
 const btn=(id,text,cl,disabled)=>{
  if(!disabled)buttons.push({id:id.slice(6),text,cl})
  return text
 }
 const ui=atlas({app,btn,tone:noop,portrait:()=>'',flash:assert.fail},env)
 function press(id){
  assert.ok(buttons.some(b=>b.id===id),id)
  buttons=[]
  ui.click(...id.split(':'))
 }
 ui.open()
 press('new')
 press('tile:2,2,2,3')
 assert.match(app.html,/Everyone safe/)
 press('undo')
 assert.match(app.html,/Elian −4 HP/)
 let rotation=false
 for(let step=0;step<400;step++){
  const {g}=JSON.parse(record)
  if(g.state==='clear'){
   if(g.i===9)break
   press('start:'+(g.i+1));continue
  }
  if(rotation){
   assert.match(app.html,/Ysra here/)
   rotation=false
  }
  const action=buttons.find(b=>b.cl.includes('prompt'))||buttons.find(b=>b.id==='more')
  assert.ok(action,'no hint on '+g.i)
  if(action.id==='commit'&&g.i===6&&g.round===1&&!g.team[0].done)rotation=true
  press(action.id)
 }
 assert.match(app.html,/Chapter III complete/)
})

import {journal} from './game/chronicle.js'
test('Chronicle restores earned pages only and keeps the chosen ending apart from combat',()=>{
 const data=new Map()
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
 const j=journal(storage)
 assert.equal(j.count,1)
 j.decide('fire')
 assert.equal(j.ending,'')
 j.recover({study:true,stats:{wins:1}},null,null)
 assert.equal(j.count,1)
 const academy={won:true},cathedral={team:[],clears:['porch','pipes','graves','vault']},library={highest:9,g:{i:9,state:'play'}}
 j.recover(academy,cathedral,library)
 assert.equal(j.count,19)
 j.recover(academy,cathedral,library)
 assert.equal(j.count,19)
 assert.doesNotMatch(j.read(()=>'',18),/The Author’s last page/)
 library.g.state='clear'
 j.recover(null,null,library)
 assert.equal(j.count,20)
 for(const choice of ['fire','ink']){
  j.decide(choice)
  const restored=journal(storage)
  assert.equal(restored.ending,choice)
  assert.match(restored.read(()=>'',19),choice==='fire'?/onions/:/Present/)
 }
 assert.equal(data.size,1)
 assert.ok(data.has('manifold.chronicle.1'))
})
test('Chronicle still works during a session without local storage',()=>{
 const j=journal({getItem(){throw Error()},setItem(){throw Error()}})
 j.discover('chalk');j.discover('chalk');j.discover('unknown')
 assert.equal(j.count,2)
 assert.match(j.read(()=>'',1),/slate/)
})

import * as F from './game/faculty.js'
import {flourish,sigil} from './game/illuminations.js'
test('The coach refreshes with a hire, protects active chairs and respects capacity',()=>{
 const g=fresh(),offers=E.applicants(g)
 assert.deepEqual(offers,E.applicants(copy(g)))
 assert.equal(new Set(offers.map(h=>h.likeness)).size,8)
 assert(E.hire(g,3))
 const h=E.party(g)[1]
 assert.equal(h.name,offers[3].name)
 assert.equal(h.trait,offers[3].trait)
 assert.equal(g.silver,4)
 assert(!E.retire(g,h.id))
 assert(E.retire(g,1))
 assert(E.hire(g,0)&&E.hire(g,6))
 assert(!E.hire(g,0))
 g.silver=10;assert(E.hire(g,1)&&E.hire(g,3))
 assert.equal(g.roster.length,12)
 assert(!E.hire(g,3))
 assert.equal(new Set(g.roster.map(h=>h.name)).size,12)
})
test('A carried scholar survives a wipe, takes a scar and can seek a cure',()=>{
 const g=fresh();depart(g);start(g,'reading')
 const [h,...others]=g.team
 E.carry(h);h.rescued=true
 for(const t of others)t.hp=t.b=1
 resolve(g);assert.equal(g.result,'lost')
 assert.equal(g.grave.length,3)
 assert(!g.grave.some(t=>t.id===h.id))
 returnHome(g)
 const survivor=g.roster.find(t=>t.id===h.id)
 assert.equal(survivor.affliction,'Tremor')
 assert.equal(F.brace(survivor,3),1)
 assert(E.absolve(g,survivor));assert.equal(g.silver,3)
 assert(!E.absolve(g,survivor))
 assert.equal(F.brace(survivor,3),3)
})
test('Breaks persist beyond a return and can suppress a trait',()=>{
 const g=fresh();depart(g);start(g,'reading')
 E.stricken(g,g.team[0],6);E.respond(g,'Detachment')
 returnHome(g)
 const h=g.roster[0];assert.equal(h.affliction,'Despair')
 h.hp=2;F.spirit(h,1,false);assert.equal(h.guard,0)
 E.absolve(g,h);F.spirit(h,1,false);assert.equal(h.guard,2)
})
test('A closed rank turns a break into a virtue, and an open one does not',()=>{
 const g=fresh();depart(g);start(g,'reading')
 // Elian at 22 has Ysra at 42 and Maud at 31 inside 2; Ivo at 62 has only Ysra.
 assert.equal(E.tempered(g,g.team[0]),'Focused')
 assert.equal(E.tempered(g,g.team[1]),null)
 E.stricken(g,g.team[1],6)
 E.respond(g,'Stalwart')
 assert.equal(g.team[1].response,undefined,'an unearned virtue is refused')
 assert.deepEqual(g.prompts,[g.team[1].id],'and the break is still owed a choice')
 E.respond(g,'Detachment')
 assert.equal(g.team[1].affliction,'Despair')
})
test('The moment decides which virtue, in order of urgency',()=>{
 const g=fresh();depart(g);start(g,'reading')
 const h=g.team[0]
 assert.equal(E.tempered(g,h),'Focused')
 h.hp=Math.floor(h.max/2)
 assert.equal(E.tempered(g,h),'Stalwart','own wounds outrank a clean break')
 g.team[1].hp=0
 assert.equal(E.tempered(g,h),'Courageous','a companion down outranks both')
})
test('Each virtue pays out, and none of them is a cure',()=>{
 const g=fresh();depart(g);start(g,'reading')
 const h=g.team[0]
 E.stricken(g,h,6);E.respond(g,E.tempered(g,h))
 assert.equal(h.response,'Focused')
 assert.equal(h.affliction,undefined,'taking hold leaves no affliction')
 // Focused is a rallying effect: the guard lands on the companions, not on the
 // scholar who held. Ysra and Maud are the two inside 2.
 const before=g.team.map(t=>t.guard)
 reveal(g)
 assert(g.team[2].guard>before[2]&&g.team[3].guard>before[3])
 h.response='Courageous'
 assert.equal(E.steps(g,h).length,12,'three steps, as Detachment gets')
 h.response='Stalwart'
 const rallied=copy(g);reveal(rallied)
 assert(rallied.team[0].guard>=2)
 assert.equal(F.brace(h,3),4,'brace gives one more')
 h.affliction='Tremor'
 assert.equal(F.brace(h,3),2,'an affliction carried in still subtracts')
})
test('A virtue ends with the expedition and leaves nothing behind',()=>{
 const g=fresh();depart(g);start(g,'reading')
 const h=g.team[0]
 E.stricken(g,h,6);E.respond(g,E.tempered(g,h))
 returnHome(g)
 const home=g.roster.find(t=>t.id===h.id)
 assert.equal(home.response,null)
 assert.equal(home.affliction,undefined,'no Chapel bill for holding')
})
// The Cathedral asks faculty.virtue the same question the Academy does, with its
// own ruler. These tests exist mostly to pin the ruler: the chapter measures
// "within 2" as squared distance through a lattice, and a buried companion has
// to drop out of the rank while still counting as down.
test('The Cathedral names a virtue by the same order, measured its own way',()=>{
 const g=C.begin(1);C.enter(g,'porch')
 const [elian,ivo,ysra]=g.team
 // Everyone starts inside 2 of everyone else, so a clean break is already held.
 assert.equal(C.tempered(g,elian),'Focused')
 elian.hp=Math.floor(elian.max/2)
 assert.equal(C.tempered(g,elian),'Stalwart','own wounds outrank a clean break')
 ivo.hp=0
 assert.equal(C.tempered(g,elian),'Courageous','a companion down outranks both')
 // Two must still be STANDING. Ivo is down, so Ysra and Maud are the rank —
 // send Ysra to the far corner of the Crown and it is a rank of one.
 ysra.p=[5,5,3]
 assert.equal(C.tempered(g,elian),null,'a buried companion cannot hold a rank')
 assert.equal(C.tempered(g,ivo),null,'and the fallen earn nothing')
})
// Everyone begins on the floor the first bell marks, so stepping the party up to
// the Nave lets a round resolve without a volley. The break is the only event.
const quiet=g=>{for(const h of g.team)h.p=[h.p[0],h.p[1],2]}
test('Taking hold in the Cathedral keeps the step and the starting guard',()=>{
 const g=C.begin(1);C.enter(g,'porch')
 quiet(g)
 const h=g.team[0];h.strain=6
 C.commit(g,null)
 assert.equal(h.response,'Focused')
 assert.equal(h.shaken,false,'holding is not breaking')
 assert.equal(C.steps(h),2)
 assert.equal(h.strain,0,'the strain still clears')
 // Focused rallies the rank, not the scholar who held it.
 assert.equal(h.guard,0)
 assert.deepEqual(g.team.slice(1).map(t=>t.guard),[1,1,1])
})
test('Breaking alone in the Cathedral still costs the step and the guard',()=>{
 const g=C.begin(0);C.enter(g,'porch')
 quiet(g)
 const h=g.team[0];h.p=[5,5,2];h.strain=6
 C.commit(g,null)
 assert.equal(h.response,null)
 assert.equal(h.shaken,true)
 assert.equal(C.steps(h),1)
 assert.equal(h.guard,0,'difficulty 0 hands out two free guard, and a break takes them')
 assert.equal(g.team[1].guard,2,'which the rest of the party keeps')
 assert.equal(h.strain,0)
})
test('A Cathedral virtue outlasts the chamber, stops the strain and is not inherited',()=>{
 const g=C.begin(1);C.enter(g,'porch')
 const h=g.team[0]
 h.strain=6
 // Left standing in the bell's mark. The volley that lands the hold is the same
 // one the hold has to survive: 4 damage off 16 is not yet half.
 C.commit(g,null)
 assert.equal(h.response,'Focused')
 assert.equal(h.hp,12)
 assert.equal(h.strain,0)
 // A second bell wounds a held scholar without straining them.
 C.commit(g,null)
 assert.equal(h.hp,8)
 assert.equal(h.strain,0,'a scholar who holds takes no further strain')
 assert.equal(g.team[1].strain,2,'while the rest of the party keeps accruing it')
 // Clear the chamber and carry the virtue through the door.
 g.enemies[0].hp=0;C.commit(g,null)
 assert.equal(g.page,'clear')
 C.advance(g);C.enter(g,'pipes')
 assert.equal(h.response,'Focused','a virtue lasts the descent')
 // A successor arrives whole, and that includes arriving without a virtue.
 const band=F.company()
 band.crew[0]={...band.crew[0],name:'Mira Vale'}
 F.join(g,band)
 assert.equal(g.team[0].response,undefined,'nobody inherits a rank they never stood in')
})
test('Cathedral checkpoints preserve graves, successor identity and surviving scars',()=>{
 const g=C.begin(1);F.join(g,F.company());C.enter(g,'porch')
 g.team[0].hp=1
 for(let i=0;i<3;i++)F.hurt(g,g.team[1])
 const preview=C.forecast(g);assert.equal(preview.band.graves.length,1)
 assert.equal(g.band.graves.length,0)
 C.commit(g,null);assert.equal(F.vacancy(g.band),0)
 assert.throws(()=>C.retry(g))
 assert(F.replace(g.band,1))
 const replay=C.retry(JSON.parse(JSON.stringify(g)))
 assert.notEqual(replay.team[0].name,g.team[0].name)
 assert.equal(replay.band.graves[0].name,g.team[0].name)
 assert.equal(replay.team[1].affliction,'Tremor')
 assert.equal(replay.team[0].hp,replay.team[0].max)
})
test('Library mortality persists across leaves and cannot revive someone at the seal',()=>{
 const g=L.begin(0);F.join(g,F.company());g.team[0].hp=1
 L.commit(g,0);assert.equal(g.state,'lost')
 assert.equal(F.vacancy(g.band),0)
 F.replace(g.band,0)
 const end=L.begin(9);F.join(end,g.band)
 assert.equal(end.team[0].name,g.band.crew[0].name)
 end.team[1].hp=0;F.bury(end,end.team[1],'Author');end.shift=true
 L.commit(end,0);assert.equal(end.state,'lost')
 assert.equal(end.team.length,4);assert.equal(end.band.graves.length,2)
})
test('Command engravings are distinct and the projected solids contain all edges',()=>{
 const names=[...new Set([...E.constructs,...C.kits.flat().map(t=>t[0]),'Quarter turn','Transversal','Extrude','Half-life','Shadow wall','Confluence','Integral','Ricochet'])]
 const icons=names.map(sigil)
 assert(icons.every(Boolean));assert.equal(new Set(icons).size,names.length)
 const vertices=[[0,0],[30,10],[10,4],[0,5]]
 for(const s of names)assert.doesNotMatch(flourish(s,[0,0],vertices,vertices),/undefined|NaN/)
 assert.equal(flourish('Tetrahedron',[0,0],vertices).match(/class="trace"/g).length,6)
 assert.equal(flourish('Seal',[0,0],[...vertices,[20,10]]).match(/class="trace"/g).length,10)
})

test('The last bell can be reconsidered, then a Library recruit persists across reload',()=>{
 let record
 const noop=()=>{},app={addEventListener:noop},env={document:{body:{}},scrollTo:noop,localStorage:{getItem:()=>record,setItem:(key,value)=>{record=value}}}
 const open=()=>atlas({app,btn:(id,text)=>text,portrait:h=>h.name,tone:noop,flash:assert.fail},env)
 const ui=open();ui.open();ui.click('oath');ui.click('new')
 for(let i=0;i<6;i++)ui.click('commit')
 assert.match(app.innerHTML,/Elian will die permanently/)
 assert.equal(JSON.parse(record).g.team[0].hp,2)
 ui.click('back');ui.click('commit');ui.click('accept')
 assert.match(app.innerHTML,/vacant chair/)
 ui.click('successor','1')
 const recruit=JSON.parse(record).g.band.crew[0]
 const again=open();again.open();again.click('resume');again.click('start','0')
 const g=JSON.parse(record).g
 assert.notEqual(recruit.name,'Elian')
 assert.equal(g.team[0].name,recruit.name)
 assert.equal(g.band.graves.length,1)
 assert.equal(g.team[0].hp,16)
})

import * as A from './game/annals.js'
// The margin is earned from play, never granted. These drive real weeks rather
// than poking `annals` directly, because the thing worth protecting is the link
// between what happened and what gets written.
test('A margin fills from a week actually served, in each discipline’s own voice',()=>{
 const g=fresh();depart(g)
 for(const h of g.team)assert.equal(h.annals,undefined,'nothing is written in advance')
 drill(g);ward(g);returnHome(g)
 const four=E.party(g)
 assert.deepEqual(four.map(h=>h.annals),[['first'],['first'],['first'],['first']])
 assert.deepEqual(four.map(h=>h.served),[1,1,1,1])
 assert.equal(new Set(A.passages.first).size,4,'four disciplines, four passages')
 assert.match(A.latest(four[0]).text,/east stair/,'the Surveyor measures')
 assert.match(A.latest(four[3]).text,/ledger/,'the Physician counts')
 // A second week adds nothing it has already said.
 depart(g);drill(g);ward(g);returnHome(g)
 assert.deepEqual(E.party(g)[0].annals,['first'])
 assert.equal(E.party(g)[0].served,2)
})
test('Field study writes no margin',()=>{
 const g=study()
 play(g,2,stab(44),move(48));play(g,0,['Triangulate',62,48])
 returnHome(g)
 assert.ok(g.roster.every(h=>!h.annals),'practice is not a life')
 assert.ok(g.roster.every(h=>!h.served))
})
test('A rescue is remembered on both sides of it',()=>{
 let g=study()
 play(g,2,stab(44),move(48));play(g,0,['Triangulate',62,48])
 g.team[0].hp=1;g.team[0].b=1
 play(g,3,move(31),['Clamp',31]);play(g,1,['Vow',48])
 play(g,3,move(21),['Carry',22]);commit(g,null)
 assert.equal(g.team[3].saved,1,'the one who knelt')
 assert.equal(g.team[0].rescued,true,'the one who was lifted')
})
test('Being carried home writes a line the unscathed never earn',()=>{
 const g=fresh();depart(g);drill(g);ward(g)
 g.team[0].rescued=true
 returnHome(g)
 const carried=E.party(g)[0],whole=E.party(g)[1]
 assert.deepEqual(carried.annals,['first','carried'])
 assert.equal(carried.carried,1)
 assert.match(A.latest(carried).text,/chart was right/)
 assert.deepEqual(whole.annals,['first'],'and the one who never fell has no such line')
})
test('A closed rank outlasts the virtue that ended with the expedition',()=>{
 const g=fresh();depart(g);start(g,'reading')
 const h=g.team[0]
 E.stricken(g,h,6);E.respond(g,E.tempered(g,h))
 assert.equal(h.virtues,1)
 g.team[1].path='Bastion'
 returnHome(g)
 const home=E.party(g)[0]
 assert.equal(home.response,null,'the virtue itself is spent')
 assert.ok(home.annals.includes('held'),'that it happened is not')
 assert.match(A.latest(home).text,/two paces/)
 assert.ok(E.party(g)[1].annals.includes('mastery'),'and a chosen line reads differently')
})
test('A bonded friend buried is counted from the bond, not from proximity',()=>{
 const g=fresh();depart(g);start(g,'reading')
 const [a,b,c]=g.team
 a.friend=b.id
 b.dead=true
 returnHome(g)
 const mourner=g.roster.find(h=>h.id===a.id)
 assert.equal(mourner.mourned,1)
 assert.ok(mourner.annals.includes('mourned'))
 assert.equal(g.roster.find(h=>h.id===c.id).mourned,undefined,'a bystander is not a mourner')
 assert.ok(!g.roster.some(h=>h.id===b.id),'and the dead leave the roster')
})
test('Five weeks reads as tenure',()=>{
 const g=fresh();depart(g);drill(g)
 for(const h of g.team)h.served=4
 returnHome(g)
 const h=E.party(g)[2]
 assert.equal(h.served,5)
 assert.deepEqual(h.annals,['first','tenured'],'declaration order, not the order they fired')
 assert.match(A.latest(h).text,/flinching/)
})
test('A margin follows its scholar into the Memorial, and a successor starts blank',()=>{
 const g=fresh();depart(g);drill(g);ward(g);returnHome(g)
 depart(g);start(g,'reading')
 const doomed=g.team[2];doomed.virtues=1
 for(const t of g.team)t.b=t.hp=4
 resolve(g)
 assert.equal(g.result,'lost')
 const obit=g.grave.find(t=>t.id===doomed.id)
 assert.deepEqual(obit.annals,['first','held'],'inscribed before burial, so the last week counts')
 returnHome(g)
 assert.equal(E.party(g)[2].annals,undefined,'the chair outlives the person; the margin does not')
})
// Cheap guard against a typo in sixty-eight hand-written passages.
test('Every beat has a unique id and four distinct voices',()=>{
 const all=[...A.academy,...A.cathedral,...A.library]
 assert.equal(new Set(all.map(b=>b.id)).size,all.length,'ids collide across chapters')
 for(const b of all){
  assert.ok(A.passages[b.id],b.id+' has no passages')
  assert.equal(A.passages[b.id].length,4,b.id+' is missing a voice')
  assert.equal(new Set(A.passages[b.id]).size,4,b.id+' repeats a voice')
  assert.ok(b.title&&A.find(b.id),b.id+' is not findable')
 }
})
test('The longer arc: a rescue given, a scar taken, a discharge and the full case',()=>{
 const g=fresh();depart(g);drill(g);ward(g)
 g.team[0].saved=1;g.team[0].xp=5
 F.scar(g.team[1],'Tremor')
 returnHome(g)
 const saviour=E.party(g)[0],scarred=E.party(g)[1]
 assert.ok(saviour.annals.includes('saviour'))
 assert.ok(saviour.annals.includes('doctor'),'the full instrument case')
 assert.match(A.latest(saviour).text,/instrument case/)
 assert.ok(scarred.annals.includes('blooded'))
 assert.equal(scarred.scarred,1)
 g.page='hall';g.silver=5
 assert.ok(E.absolve(g,scarred))
 assert.equal(scarred.affliction,undefined)
 assert.ok(scarred.annals.includes('cured'),'the Chapel writes at once, not next week')
 assert.ok(scarred.annals.includes('blooded'),'and a cure does not unwrite having been afflicted')
})
test('Composure is one extra point of strain shed, earned once, at the third line',()=>{
 assert.equal(A.relief({annals:['first','saviour']}),1)
 assert.equal(A.relief({annals:['first','saviour','carried']}),2,'the third line is worth exactly one point')
 assert.equal(A.relief({annals:['first','saviour','carried','blooded','held','mastery','doctor']}),2,'a seventh is worth no more')
 assert.equal(A.relief({}),1,'an empty margin changes nothing')
 // It touches the break clock and nothing else — no damage arithmetic moves.
 const g=fresh();depart(g);drill(g)
 g.team[0].annals=['first','saviour','carried'];g.team[0].strain=4
 g.team[1].annals=['first'];g.team[1].strain=4
 returnHome(g)
 assert.equal(E.party(g)[0].strain,2,'a composed scholar sheds two')
 assert.equal(E.party(g)[1].strain,3,'everyone else sheds one')
})
test('The Cathedral writes its own margins, in its own set',()=>{
 const g=C.begin(1);C.enter(g,'porch')
 quiet(g)
 g.team[0].strain=6
 C.commit(g,null)
 assert.equal(g.team[0].virtues,1,'a hold under the bell is tallied')
 g.enemies[0].hp=0;C.commit(g,null)
 assert.equal(g.page,'clear')
 const [held,plain]=g.team
 assert.deepEqual(held.annals,['c.bell','c.held'])
 assert.deepEqual(plain.annals,['c.bell'],'only the one who held closed a rank')
 assert.equal(held.chambers,1)
 assert.match(A.latest(held).text,/under the bell/)
 assert.ok(!held.annals.some(id=>A.academy.some(b=>b.id===id)),'and no Academy beat leaks in')
})
test('A Library crossing is counted, and its margin is kept by discipline',()=>{
 const g=L.begin(0,0)
 const h=g.team[0]
 const across=L.moves(g,h).find(p=>p[3]!==h.p[3])
 assert.ok(across,'the first encounter offers a crossing')
 L.walk(g,h.id,across)
 assert.equal(h.crossings,1)
 assert.equal(L.unit(g,h.id).p[3],across[3])
 // The chair, not the body: a margin indexed by discipline outlives the party
 // the Library rebuilds for every encounter.
 const chair={k:2,annals:[],crossings:1,leaves:5}
 assert.deepEqual(A.inscribe(chair,A.library),['l.cross','l.deep'])
 chair.bound=true
 assert.deepEqual(A.inscribe(chair,A.library),['l.author'])
 assert.match(A.latest(chair).text,/four dimensions/,'and it speaks as the Fencer')
})
import * as S from './game/slots.js'
const shelf=(seed={})=>{
 const m={...seed}
 return {getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]},map:m}
}
// The whole point of the first ledger's naming: a campaign saved before the
// shelf existed must still be there afterwards, with no migration step.
test('The first ledger is the original save, and only the others are prefixed',()=>{
 assert.equal(S.keyFor(0,'chapter1'),'manifold.chapter1.1')
 assert.equal(S.keyFor(0,'cathedral'),'manifold.cathedral.1')
 assert.equal(S.keyFor(0,'library'),'manifold.library.1')
 assert.equal(S.keyFor(1,'chapter1'),'manifold.s2.chapter1.1')
 assert.equal(S.keyFor(2,'library'),'manifold.s3.library.1')
 const box=shelf({'manifold.chapter1.1':JSON.stringify({week:7})})
 assert.equal(S.digest(0,box).lines[0].label,'Week 7','a pre-shelf save reads as ledger I')
 assert.ok(S.digest(1,box).empty,'and does not leak into ledger II')
})
test('A ledger reports its chapters, its roster and its dead',()=>{
 const box=shelf({
  'manifold.s2.chapter1.1':JSON.stringify({week:4,roster:[{name:'Elian'},{name:'Ivo'},{name:'Mira Vale',dead:true}],grave:[{name:'Mira Vale'}]}),
  'manifold.s2.cathedral.1':JSON.stringify({team:[{name:'Elian'}],clears:['porch','pipes']}),
  'manifold.s2.library.1':JSON.stringify({highest:2,g:{i:3,state:'play'}})
 })
 const d=S.digest(1,box)
 assert.equal(d.empty,false)
 assert.deepEqual(d.lines.map(l=>l.label),['Week 4','2 chambers','Leaf 3'])
 assert.deepEqual(d.scholars,['Elian','Ivo'],'the dead are not the face of the ledger')
 assert.equal(d.graves,1)
 assert.equal(S.digest(1,shelf({'manifold.s2.cathedral.1':JSON.stringify({team:[{name:'Elian'}],clears:['porch']})})).lines[0].label,'1 chamber')
})
test('A finished campaign and a practice save read differently',()=>{
 const won=S.digest(0,shelf({'manifold.chapter1.1':JSON.stringify({week:9,won:true})}))
 assert.equal(won.lines[0].label,'The Rector has fallen')
 // Field study writes nothing a ledger should advertise.
 assert.ok(S.digest(0,shelf({'manifold.chapter1.1':JSON.stringify({week:1,study:true})})).empty)
})
test('Erasing one ledger leaves the others and the Chronicle standing',()=>{
 const box=shelf({
  'manifold.chapter1.1':JSON.stringify({week:2}),
  'manifold.s2.chapter1.1':JSON.stringify({week:5}),
  'manifold.s2.cathedral.1':JSON.stringify({team:[{name:'Ivo'}],clears:[]}),
  'manifold.s2.stamp':'1700000000000',
  'manifold.chronicle.1':JSON.stringify({seen:['supper','chalk'],ending:''})
 })
 S.erase(1,box)
 assert.ok(S.digest(1,box).empty)
 assert.equal(S.digest(0,box).lines[0].label,'Week 2','a neighbour is untouched')
 assert.ok(box.map['manifold.chronicle.1'],'the pages are the reader’s, not the party’s')
 assert.equal(box.map['manifold.s2.stamp'],undefined)
})
test('The open ledger round-trips and refuses nonsense',()=>{
 const box=shelf()
 assert.equal(S.use(2,box),2)
 assert.equal(S.restore(box),2)
 assert.equal(S.use(9,box),0,'out of range falls back to the first ledger')
 assert.equal(S.restore(shelf({'manifold.ledger':'frog'})),0)
 assert.equal(S.use(0,box),0)
})
// Drives the real title screen under a DOM shim. Last in the file on purpose:
// main.js installs itself on import and keeps the globals it finds.
test('The shelf opens the game, and choosing a ledger changes which save is live',async()=>{
 const taps={}
 const node=()=>{
  const n={innerHTML:'',textContent:'',scrollTop:0,dataset:{},style:{},open:false,
   classList:{add(){},remove(){},toggle(){},contains:()=>false},
   addEventListener(type,fn){taps[type]=fn},
   append(){},replaceChildren(){},remove(){},showModal(){n.open=true},close(){n.open=false},
   querySelector:()=>null,querySelectorAll:()=>[],focus(){},closest:()=>null}
  return n
 }
 const app=node(),modal=node(),notice=node(),box={}
 globalThis.localStorage={getItem:k=>k in box?box[k]:null,setItem:(k,v)=>{box[k]=String(v)},removeItem:k=>{delete box[k]}}
 globalThis.document={body:{},documentElement:node(),activeElement:null,hidden:false,
  querySelector:s=>({'#app':app,'#modal':modal,'#notice':notice})[s]||null,
  querySelectorAll:()=>[],createElement:node,addEventListener(type,fn){taps['doc:'+type]=fn}}
 globalThis.window={scrollTo(){},addEventListener(){}}
 globalThis.scrollTo=()=>{}
 // A campaign saved before the shelf existed, plus a cathedral run in ledger III.
 box['manifold.chapter1.1']=JSON.stringify({week:6,silver:5,folios:2,level:1,bonds:[],stats:{wins:2,loss:{},echoes:0},
  roster:[{name:'Elian',k:0,id:0,hp:16,max:16,strain:0},{name:'Ivo',k:1,id:1,hp:24,max:24,strain:0}],grave:[{name:'Signe Grey'}]})
 box['manifold.s3.cathedral.1']=JSON.stringify({version:1,level:1,page:'map',stage:1,clears:['porch'],rounds:4,salves:2,boon:'',log:[],
  team:[{k:0,name:'Elian',hp:16,max:16,strain:0,guard:0}]})

 await import('./game/main.js')
 const tap=a=>taps['doc:click']({target:{closest:()=>({dataset:{a},disabled:false})}})

 assert.equal((app.innerHTML.match(/data-a="ledger:/g)||[]).length,3,'the game opens on the shelf')
 assert.match(app.innerHTML,/Save 1[\s\S]*?Week 6/,'a pre-shelf save is simply save 1')
 assert.match(app.innerHTML,/Elian, Ivo/)
 assert.match(app.innerHTML,/1 lost/,'and its memorial is counted')
 assert.match(app.innerHTML,/Save 3[\s\S]*?1 chamber/)
 assert.equal((app.innerHTML.match(/data-a="wipe:/g)||[]).length,2,'an empty ledger has nothing to erase')
 assert.match(app.innerHTML,/data-a="settings"/)
 assert.match(app.innerHTML,/data-a="book">Game guide</,'the guide is reachable before a save is chosen')
 assert.ok(!/data-a="cathedral"/.test(app.innerHTML),'no chapter is reachable before a ledger is chosen')

 tap('ledger:2')
 assert.match(app.innerHTML,/data-a="cathedral"/,'choosing a ledger reveals the chapters')
 assert.match(app.innerHTML,/Begin the expedition/,'ledger III has no Academy save of its own')
 tap('shelf');tap('ledger:0')
 assert.match(app.innerHTML,/Continue · Week 6/,'and ledger I still has its week')

 tap('shelf');tap('wipe:2')
 assert.match(modal.innerHTML,/Erase save 3\?/)
 tap('burn:2')
 assert.equal(box['manifold.s3.cathedral.1'],undefined)
 assert.ok(box['manifold.chapter1.1'],'erasing one ledger spares its neighbours')
})
test('Quirks are earned from the record, one gift and one burden at a time',()=>{
 const h={tally:{...Q.blank(),trips:1}}
 assert.deepEqual(Q.record(h),[],'coming home once is not enough')
 h.tally.slain=8
 assert.deepEqual(Q.record(h),['Steady-handed'])
 assert.deepEqual(Q.record(h),[],'the same record earns nothing twice')
 h.tally={...Q.blank(),trips:4,rooms:12,slain:20,wounds:30,held:2,bosses:1}
 for(let i=0;i<10;i++)Q.record(h)
 assert.equal(Q.held(h).filter(q=>q.kind==='gift').length,Q.ROOM,'gifts stop at the ceiling')
 assert.deepEqual(new Set(Q.library.map(q=>q.name)).size,Q.library.length,'names are the identity')
})
test('Every effect a quirk declares is read somewhere',()=>{
 const declared=new Set(Q.library.flatMap(q=>Object.keys(q)).filter(k=>!['name','kind','note','earn'].includes(k)))
 const source=['engine.js','faculty.js'].map(f=>readFileSync(new URL('./game/'+f,import.meta.url),'utf8')).join('')
 for(const field of declared)assert(new RegExp("Q\\.sum\\(\\w+,'"+field+"'").test(source),field+' is declared and never read')
})
test('Purse and study quirks pay on a cleared room and never on an empty walk',()=>{
 const bank=(quirks,wins,loot=2,papers=1)=>{
  const g=fresh();g.roster[0].quirks=quirks;depart(g)
  Object.assign(g,{wins,loot,papers});const silver=g.silver,folios=g.folios
  returnHome(g);return [g.silver-silver,g.folios-folios]
 }
 assert.deepEqual(bank(['Thrift','Marginalian'],1),[3,2])
 assert.deepEqual(bank(['Open-handed','Ink-stained'],1),[1,0])
 assert.deepEqual(bank(['Open-handed','Ink-stained'],1,0,0),[0,0],'never below nothing')
 assert.deepEqual(bank(['Thrift','Marginalian'],0,0,0),[0,0],'an empty walk mints nothing')
})
test('A campaign saved before quirks starts a record on its next descent',()=>{
 const g=fresh();g.roster.forEach(h=>{delete h.tally;delete h.quirks})
 depart(g);returnHome(g)
 for(const h of g.roster.filter(h=>g.picked.includes(h.id)))assert.equal(h.tally.trips,1)
})
test('Field study earns no quirk',()=>{
 const g=study();returnHome(g)
 assert(g.roster.every(h=>!h.quirks?.length&&!h.tally?.trips))
})
test('An echo is counted on the scholar it strikes, and four make them Gun-shy',()=>{
 const g=fresh();depart(g);enter(g,'drill');reveal(g)
 const h=g.team[0],other=g.team[1]
 for(let i=0;i<4;i++){
  Object.assign(h,{hp:h.max,guard:0});g.prompts=[]
  g.old={cells:[h.p]};resolve(g)
 }
 assert.equal(h.tally.echoes,4)
 assert.equal(other.tally.echoes,0,'only the one it struck')
 assert(Q.find('Gun-shy').earn(h.tally))
})
test('Unbroken guards the first round only, and only the unhurt',()=>{
 const h={quirks:['Unbroken']}
 assert.equal(Q.sum(h,'guard',1,false,false),2)
 assert.equal(Q.sum(h,'guard',2,false,false),0)
 assert.equal(Q.sum(h,'guard',1,false,true),0)
})
test('Each discipline earns a gift from its own work',()=>{
 const g=fresh();depart(g);enter(g,'drill');reveal(g)
 const [s,p,f,d]=g.team,foe=g.enemies[0]
 Object.assign(foe,{hp:99,max:99,p:44})
 Object.assign(s,{p:43});Object.assign(p,{p:22});Object.assign(f,{p:45});Object.assign(d,{p:62,hp:d.max})
 E.act(g,0,'Sightline',[45])
 assert.equal(s.tally.drawn,1,'the foe on the line')
 p.hp=10;d.p=32;E.act(g,3,'Suture',[22])
 assert.equal(d.tally.mended,p.hp-10)
 d.hp=5;E.act(g,3,'Suture',[32])
 assert.equal(d.tally.mended,p.hp-10,'healing yourself is not tending')
 const gift=(k,n)=>Q.earned({tally:{...Q.blank(),trips:1,[k]:n}})
 assert.deepEqual([gift('drawn',24),gift('shielded',4),gift('answered',4),gift('mended',20)],[['Marginalian'],['Late-waking'],['Quick-footed'],['Lamp-tending']])
})
test('A Vow and a Riposte are credited to the scholar who made them',()=>{
 const g=fresh();depart(g);enter(g,'lift');reveal(g)
 const porter=g.enemies.find(e=>e.name==='Porter')
 g.enemies=[porter];porter.hp=porter.max=99;g.old=null
 const mark=E.intent(g,porter).target,t=g.team.find(h=>h.id===mark)
 if(t.k===1)return assert.fail('the Porter should not open on the Penitent')
 t.vow=true;g.team[1].riposte=true;resolve(g)
 assert.equal(g.team[1].tally.shielded,1)
 assert.equal(g.team[1].tally.answered,1)
 assert.equal(t.tally.shielded,0)
})
test('A record begun before a counter existed counts from nothing',()=>{
 const g=fresh();g.roster[0].tally={trips:2,rooms:6}
 depart(g)
 assert.equal(g.team[0].tally.drawn,0);assert.equal(g.team[0].tally.rooms,6)
 returnHome(g)
 assert.equal(g.roster[0].tally.trips,3);assert.equal(g.roster[0].tally.mended,0)
})
test('Changed scripts and styles carry a new version',()=>{
 const refs=references(),{version,digest:known}=released()
 assert.deepEqual([...new Set(refs.map(r=>r.version))],[version],'every reference is on one version')
 for(const name of versioned())assert(refs.some(r=>r.name===name),name+' is loaded without a version')
 assert.equal(digest(),known,'game/ changed since v='+version+'. Run: node release.mjs')
})
