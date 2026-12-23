// Diagnostic deterministic, one-activation lookahead. Never models a human win rate.
import * as E from './game/engine.js'
import {prepare,specialize} from './game/disciplines.js'
const order=[[0,1,2,3],[2,0,3,1],[3,1,2,0],[1,3,0,2]]
const starts=[[22,62,42,31],[21,71,52,42],[32,31,52,51],[12,72,41,32]]
function score(v){
 const future=E.copy(v)
 E.resolve(future)
 const team=g=>g.team.reduce((sum,h)=>sum+(h.dead||h.out||!h.hp?-28:h.hp-h.strain*.45-h.b*.5-h.g),0)
 const enemy=g=>E.foes(g).reduce((sum,t)=>sum+t.hp+2+t.seals*2,0)
 return team(future)*.9-enemy(future)*1.65-enemy(v)*.35+future.sutures*.9
}
function select(g,k,core){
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
 while(result.prompts.length){let id=result.prompts.shift();result.team.find(h=>h.id===id).response='Detachment'}
 return [result,selection]
}
function run(key,level,seed,core,choices){
 let g=E.fresh()
 g.level=level
 if(!core)for(let h of g.roster){h.xp=5;prepare(h);specialize(h,seed%2)}
 g.chart=seed%2?'Close Hall':'Long Hall'
 E.depart(g);E.enter(g,key)
 g.team.forEach(h=>h.p=starts[seed%4][h.k]);E.reveal(g)
 let moves=0
 while(!g.result&&g.round<=12){
  const k=order[seed%4].find(t=>E.free(g).some(h=>h.k===t))
  const [v,s]=select(g,k,core)
  choices[s]=(choices[s]||0)+1;g=v;moves++
 }
 return [g.round,moves,73-g.team.reduce((a,h)=>a+(h.out?0:h.hp),0),g.result==='won'?1:0]
}
const trials=+(process.env.N||4)
for(let level of (process.env.LEVELS||'1').split(',').map(Number)){
 for(let core of process.env.FULL?[false]:[true,false]){
  const counts={}
  console.log('level',level,core?'base':'master', 'avg rounds / activations / HP lost / clears')
  for(let key of (process.env.ROOMS||Object.keys(E.rooms).join(',')).split(',')){
   let sums=[0,0,0,0]
   for(let i=0;i<trials;i++)run(key,level,i,core,counts).forEach((n,j)=>sums[j]+=n)
   console.log(key,...sums.map((n,i)=>i===3?n+'/'+trials:(n/trials).toFixed(2)))
  }
  console.log(JSON.stringify(counts))
 }
}
