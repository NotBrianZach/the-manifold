// The margins of the roster: what a particular scholar has become, as opposed
// to what their discipline can do.
//
// Nothing here touches combat. The game already grows a scholar in numbers —
// experience, techniques, masteries, traits, afflictions, virtues — and the
// balance of those numbers is delicate enough that adding another layer would
// cost more than it bought. What was missing was the person. So a beat is
// earned, recorded and read, and changes no roll.
//
// Every condition reads a fact the engine was already keeping, or a tally it now
// keeps alongside one: weeks served, a rescue accepted, a break held with
// companions close, a mastery chosen, a bonded friend buried. A scholar who
// never falls never earns `carried`, and that absence is itself a portrait.
//
// The arc belongs to the INDIVIDUAL, not the chair. When a Surveyor dies, their
// successor starts with an empty margin and earns their own — the Academy's four
// chairs outlive the people in them, which is the whole subject of the game.
export const beats=[
 {id:'first',title:'The first week',test:h=>(h.served||0)>=1},
 {id:'carried',title:'Carried',test:h=>(h.carried||0)>=1},
 {id:'held',title:'A rank closed',test:h=>(h.virtues||0)>=1},
 {id:'mastery',title:'A line chosen',test:h=>!!h.path},
 {id:'mourned',title:'A friend buried',test:h=>(h.mourned||0)>=1},
 {id:'tenured',title:'Five weeks',test:h=>(h.served||0)>=5}
]
// Four voices, one per discipline, in the order the roster uses them:
// Surveyor, Penitent, Fencer, Physician.
export const passages={
 first:[
  'I drew the east stair twice and got two different answers. I have filed both. One of them is a lie and I intend to find out which.',
  'I said the whole office on the way down and forgot every word of it at the bottom. The forgetting is the part I will confess.',
  'They told me to keep two steps between me and anything with a mouth. I kept one. It worked, which is worse.',
  'Four went down and four came up. I have written the number in the ledger. I do not yet know how rare that line will look.'
 ],
 carried:[
  'Someone carried me out through a corridor I had charted myself. I could not have told you which way was up. The chart was right. I was not.',
  'I have knelt for others all my life. Being lifted is a different sacrament, and I was not ready for it.',
  'Woke on somebody’s shoulder with my own blood in my ear. First time I have been the thing that needed moving.',
  'I am the one who kneels. Lying down and looking up at a colleague’s face, I understood for the first time what that expression costs.'
 ],
 held:[
  'Six. The room went very narrow. Then I counted the people standing inside two paces of me, and the number was enough, and the narrowness stopped.',
  'I expected the dark and got hands instead. Two of them, close enough to touch. I am told this is what the rule meant all along.',
  'I was one breath from coming apart, and somebody was standing exactly where I would have fallen. So I did not.',
  'I have watched this break in others and written the word for it. It did not break. I shall have to find another word.'
 ],
 mastery:[
  'I have stopped drawing everything. A chart that shows all of it shows none of it. This is either discipline or cowardice, and I have chosen to call it the first.',
  'The vow has a shape now. I know exactly whose weight I am asking for, and I have stopped pretending it is everyone’s.',
  'Picked a line and stopped trying the others. Half my repertoire gone, and I have never been faster.',
  'I have specialised, which is to say I have decided in advance whom I will reach first. I would rather not have had to decide.'
 ],
 mourned:[
  'I have their last position to the square. I keep the page. I do not look at the page.',
  'I vowed to take the blow, and the blow went elsewhere. There is no office for this. I have begun writing one.',
  'We swapped places all season. The last time, I was the one who got the better square.',
  'I had the bandage already out. The arithmetic was simply against me that round. I have checked it since, several times, hoping to find an error.'
 ],
 tenured:[
  'Five weeks of surveys. The building does not agree with itself between Mondays, and I have stopped filing that as an error.',
  'I no longer pray on the stair. I say the names of the ones still walking, and that appears to serve.',
  'Five weeks. I have started flinching before things happen, which they tell me is experience.',
  'Five weeks. I know all their resting pulses. I know which of them lies about pain, and in which direction.'
 ]
}
export const passage=(id,k)=>passages[id]?.[k]||''
export const find=id=>beats.find(b=>b.id===id)
// Earned beats, in the order the beats are declared rather than the order they
// happened to fire, so a margin reads as an arc instead of a log.
export function inscribe(h){
 if(!h)return []
 const had=new Set(h.annals||[])
 const fresh=beats.filter(b=>!had.has(b.id)&&b.test(h)).map(b=>b.id)
 if(fresh.length)h.annals=[...(h.annals||[]),...fresh].sort((a,b)=>beats.findIndex(x=>x.id===a)-beats.findIndex(x=>x.id===b))
 return fresh
}
export const written=h=>(h?.annals||[]).map(id=>({id,title:find(id)?.title||id,text:passage(id,h.k)}))
export const latest=h=>written(h).at(-1)||null
