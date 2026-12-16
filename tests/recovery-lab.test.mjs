import assert from 'node:assert/strict'
import {match,step,queue,edges,DT} from '../dist/match.mjs'
import {startRecoveryDrill,drillEvent,drillText} from '../dist/recovery-lab.mjs'

const run=(id,side,key)=>{
 const s=match(id,true,5),p=s.all[0]
 const drill=startRecoveryDrill(s,side)
 assert.equal(p.dir,-side)
 assert.ok(side>0?p.x>edges(s)[1]:p.x<edges(s)[0])
 assert.match(drillText(drill,1),/即将击飞/)
 let early=false
 for(let i=0;i<400&&drill.phase==='flight';i++){
   if(i===50&&key)queue(p,key.toLowerCase())
   step(s,{move:0,held:false})
   for(const e of s.events)drillEvent(drill,e)
   s.events.length=0
   if(drill.used&&drill.phase==='flight'){early=true;assert.doesNotMatch(drillText(drill,0),/成功/)}
 }
 assert.ok(s.elapsed<=400*DT+1e-7)
 if(key){
   assert.equal(drill.used,key);assert.ok(early)
   assert.equal(drill.phase,'landed');assert.equal(p.ground,true)
   assert.match(drillText(drill,0),/回台成功/)
 }else{
   assert.equal(drill.phase,'missed');assert.match(drillText(drill,0),/掉下去了/)
 }
}
for(const side of [-1,1]){
 for(const id of [0,1,2,3])run(id,side,'E')
 run(3,side,'Q');run(0,side,null)
}
const fight=match(0,false,5)
assert.equal(startRecoveryDrill(fight,1),null);assert.equal(fight.all[0].ground,true)
console.log('PASS: both edges, all fighters with E, Berry Q, actual landing, failed recovery, training-only isolation')
