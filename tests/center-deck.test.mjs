import assert from 'node:assert/strict'
import {match,step,queue,CENTER_DECK,decks,FLOOR,LIMIT,DT} from '../dist/match.mjs'
const idle={move:0,held:false}
const tick=(s,n)=>{for(let i=0;i<n;i++) step(s,idle)}
assert.equal(decks(match(0,false,9)).length,3)
for(const layout of ['classic','center']){
 const s=match(0,true,9,layout),[p]=s.all
 p.x=600;queue(p,'jump');tick(s,170)
 if(layout==='center'){assert.equal(p.y,CENTER_DECK[2]);assert.equal(p.ground,true)}
 else {assert.ok(p.y> CENTER_DECK[2]);assert.equal(p.ground,false)}
 tick(s,50);assert.equal(p.y,layout==='center'?CENTER_DECK[2]:FLOOR)
}
{
 const s=match(0,false,10,'center'),[p,bot,...rest]=s.all
 rest.forEach(q=>q.removed=true)
 Object.assign(p,{x:600,y:CENTER_DECK[2]})
 Object.assign(bot,{x:527,y:FLOOR})
 tick(s,5);assert.ok(s.events.some(e=>e.type==='jump'&&e.id===bot.id),'bot can pursue up from below')
 s.phase='extra';assert.ok(!decks(s).includes(CENTER_DECK))
}
{
 const s=match(0,true,12,'center'),[p]=s.all
 Object.assign(p,{x:600,y:368,vy:155,ready:false,ground:false})
 tick(s,30);assert.equal(p.y,CENTER_DECK[2]);assert.equal(p.ready,true)
}
for(const id of [0,1,2,3]){
 const s=match(id,false,44,'center'),[p]=s.all
 p.y=LIMIT+20;p.ground=false
 tick(s,1);assert.ok(p.respawn)
 for(let i=0;i<600;i++){tick(s,1);if(s.events.some(e=>e.type==='land'&&e.id===id))break}
 const first=s.events.find(e=>e.type==='land'&&e.id===id)
 assert.equal(first?.y,id===1||id===2?CENTER_DECK[2]:FLOOR)
 assert.ok(p.guard>0)
}
console.log('PASS: classic untouched, jump through/land, bot pursuit, E refresh, all four respawns, no center deck in overtime')
