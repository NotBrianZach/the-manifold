// Diagnostic deterministic, one-activation lookahead. Never models a human win rate.
import * as E from './game/engine.js'
import {prepare,specialize} from './game/disciplines.js'
import {find} from './game/quirks.js'
const order=[[0,1,2,3],[2,0,3,1],[3,1,2,0],[1,3,0,2]]
const starts=[[22,62,42,31],[21,71,52,42],[32,31,52,51],[12,72,41,32]]
function score(v){
 const future=E.copy(v)
 E.resolve(future)
 const team=g=>g.team.reduce((sum,h)=>sum+(h.dead||h.out||!h.hp?-28:h.hp-h.strain*.45-h.b*.5-h.g),0)
 const enemy=g=>E.foes(g).reduce((sum,t)=>sum+t.hp+2+t.seals*2,0)
 return team(future)*.9-enemy(future)*1.65-enemy(v)*.35+future.sutures*.9
}
function answer(g,id,hold){
 const h=g.team.find(h=>h.id===id)
 // Rooms measured alone always detach, as they always have. A campaign has to
 // go through `respond`, which is where a break leaves its affliction.
 if(!hold){h.response='Detachment';return}
 g.prompts.unshift(id)
 E.respond(g,E.tempered(g,h)||'Detachment')
 if(g.prompts[0]===id)g.prompts.shift() // already dead, so nobody to ask
}
function select(g,k,core,hold){
 const actor=g.team[k]
 let best=-Infinity,result,selection
 for(const move of [null,...E.steps(g,actor)]){
  let v=E.copy(g)
  if(move)E.act(v,k,'Move',[move])
  const h=v.team[k]
  for(const [s] of E.options(v,h)){
   if(core&&h.loadout.includes(s))continue
   for(const p of E.legal(v,h,s,[],!!move)){
    const targets=E.two(s)?E.legal(v,h,s,[p],!!move).map(q=>[p,q]):[[p]]
    for(let t of targets){
     const trial=E.copy(v)
     E.act(trial,k,s,t)
     const value=score(trial)
     if(value>best){best=value;result=trial;selection=s}
    }
   }
  }
 }
 if(!result)throw new Error('No legal choice')
 E.commit(result,k)
 while(result.prompts.length){let id=result.prompts.shift();answer(result,id,hold)}
 return [result,selection]
}
// Sixteen distinct trials. The first four pair each formation with its own order,
// so the default tables compare directly with older ones.
const turn=seed=>order[(seed+(seed>>2))%4]
function run(key,level,seed,core,choices,quirks){
 let g=E.fresh()
 g.level=level
 if(!core)for(let h of g.roster){h.xp=5;prepare(h);specialize(h,seed%2)}
 g.chart=seed%2?'Close Hall':'Long Hall'
 if(quirks)E.party(g).forEach(h=>h.quirks=quirks[h.k])
 E.depart(g);E.enter(g,key)
 g.team.forEach(h=>h.p=starts[seed%4][h.k]);E.reveal(g)
 let moves=0
 while(!g.result&&g.round<=12){
  const k=turn(seed).find(t=>E.free(g).some(h=>h.k===t))
  const [v,s]=select(g,k,core)
  choices[s]=(choices[s]||0)+1;g=v;moves++
 }
 return [g.round,moves,73-g.team.reduce((a,h)=>a+(h.out?0:h.hp),0),g.result==='won'?1:0]
}
// Play whole descents through the real homecoming, so a party's quirks are ones
// a campaign can hold together. Hand-picked sets overstate them: the ceiling
// fills with early gifts before the strong ones come due.
const doors=[['drill','reading','tiles'],['lift','ward','pit'],[],['stairs','armillary'],['mirror','choir','boss']]
function campaign(level,seed,weeks){
 let g=E.fresh()
 g.level=level;g.chart=seed%2?'Close Hall':'Long Hall'
 for(let week=0;week<weeks;week++){
  for(const h of E.party(g)){E.absolve(g,h);specialize(h,seed%2)}
  E.depart(g)
  while(g.stage<5){
   if(g.stage===2){g.stage++;continue}
   const last=g.stage===4
   // The brass door stays sealed until a folio from an earlier week is bound.
   const list=doors[g.stage].filter(key=>key!=='boss'||week)
   E.enter(g,list[(seed+week)%list.length])
   E.living(g).forEach(h=>h.p=starts[seed%4][h.k]);E.reveal(g)
   while(!g.result&&g.round<=12){
    const k=turn(seed).find(t=>E.free(g).some(h=>h.k===t))
    g=select(g,k,false,true)[0]
   }
   // Out of time, wiped or spent: go home. A stalled room is a retreat.
   if(!g.result){E.retreat(g);break}
   if(g.result==='lost'||last||E.living(g).length<4||E.living(g).some(h=>h.hp*2<h.max)){E.returnHome(g);break}
   E.onward(g)
  }
 }
 return E.party(g).map(h=>h.quirks||[])
}
// FROM starts at a later trial, so a long measurement can be split across processes.
const trials=+(process.env.N||4),from=+(process.env.FROM||0),weeks=+(process.env.WEEKS||0)
const named=process.env.QUIRKS?.split('+')
for(const name of named||[])if(!find(name))throw new Error('No quirk called '+name)
for(let level of (process.env.LEVELS||'1').split(',').map(Number)){
 const earned=weeks?Array.from({length:trials},(_,i)=>campaign(level,from+i,weeks)):null
 earned?.forEach((party,i)=>console.log('campaign',from+i,'after',weeks,'weeks',party.map((q,k)=>E.roles[k]+': '+(q.join(', ')||'none')).join(' | ')))
 const sets=[['',()=>null]]
 if(named)sets.push([' + '+named.join('+'),()=>E.classes.map(()=>named)])
 if(earned)sets.push([' + earned quirks',i=>earned[i]])
 for(let core of process.env.FULL?[false]:[true,false])for(const [label,quirks] of sets){
  const counts={}
  console.log('level',level,(core?'base':'master')+label, 'avg rounds / activations / HP lost / clears')
  for(let key of (process.env.ROOMS||Object.keys(E.rooms).join(',')).split(',')){
   let sums=[0,0,0,0]
   for(let i=0;i<trials;i++)run(key,level,from+i,core,counts,quirks(i)).forEach((n,j)=>sums[j]+=n)
   console.log(key,...sums.map((n,i)=>i===3?n+'/'+trials:(n/trials).toFixed(2)))
  }
  console.log(JSON.stringify(counts))
 }
}
