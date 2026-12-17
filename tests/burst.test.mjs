import assert from 'node:assert/strict'
import {match,step,impact,queue,edges} from '../dist/match.mjs'
const setup=(size,burst,kind='jab')=>{
 const s=match(0,true,32,'classic',burst),[a,b]=s.all
 b.size=size
 assert.ok(impact(s,a,b,kind,1))
 return {s,a,b,e:s.events.find(e=>e.type==='hit')}
}
const full=setup(100,true),off=setup(100,false),almost=setup(99,true),relay=setup(100,true,'relay')
assert.equal(full.e.burst,true);assert.equal(full.b.stamp,1.1)
assert.ok(full.e.launchSpeed>off.e.launchSpeed)
for(const q of [off,almost,relay]){assert.equal(q.e.burst,false);assert.equal(q.b.stamp,0)}
assert.equal(almost.b.size,100,'hitting into 100 does not trigger until a following hit')
const protectedCase=match(0,true,32,'classic',true),[attacker,target]=protectedCase.all
target.size=100;target.guard=.08
assert.equal(impact(protectedCase,attacker,target,'jab',1),false)
assert.equal(target.stamp,0)
{
 const s=match(0,false,32,'classic',true),[p,b,...others]=s.all
 others.forEach(q=>q.removed=true)
 Object.assign(p,{x:edges(s)[1]-18,size:100})
 assert.ok(impact(s,b,p,'jab',1))
 for(let i=0;i<350&&!p.respawn;i++)step(s)
 assert.ok(p.respawn,'point-blank edge hit can finish the stock')
 assert.ok(s.events.some(e=>e.type==='score'&&e.id===b.id&&e.delta===1))
}
{
 const s=match(0,true,32,'classic',true),[p,b,...others]=s.all
 others.forEach(q=>q.removed=true)
 Object.assign(p,{x:340,size:100,dir:-1})
 assert.ok(impact(s,b,p,'jab',1))
 for(let i=0;i<180;i++){
   if(i===24||i===43)queue(p,'e')
   step(s,{move:-1,held:false})
 }
 assert.ok(s.events.some(e=>e.type==='recover'&&e.id===p.id),'center recovery still possible')
 assert.ok(!s.events.some(e=>e.type==='drop'&&e.id===p.id))
}
console.log('PASS: exactly max before hit; opt-in, valid direct hit, protected and relay excluded, center recovery possible')

// A shrinking deck must not open up extra recovery space past the edge.
for(const layout of ['classic','center'])for(const dir of [-1,1])for(const time of [60,2]){
 for(const distance of [18,340]){
   const s=match(0,false,56,layout,true),[p,b,...others]=s.all
   others.forEach(q=>q.removed=true)
   s.time=time
   const [l,r]=edges(s)
   Object.assign(p,{x:dir===1?r-distance:l+distance,size:100})
   assert.ok(impact(s,b,p,'jab',dir))
   for(let i=0;i<200&&!p.respawn;i++){
     if(i%10===0)queue(p,'e')
     step(s,{move:-dir,held:false})
   }
   if(distance===18){
     assert.ok(p.respawn,'outward jab finishes at the lip, even if E is buffered')
     assert.equal(b.score,1)
   }else{
     assert.equal(p.respawn,0,'a center launch remains recoverable')
     assert.ok(s.events.some(e=>e.type==='recover'&&e.id===p.id))
     assert.equal(b.score,0)
   }
 }
}
