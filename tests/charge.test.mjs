import assert from 'node:assert/strict'
import {match,step,queue,impact,DT,radius} from '../dist/match.mjs'
const adv=(s,secs,move=0,held=false)=>{for(let i=0;i<Math.round(secs/DT);i++)step(s,{move,held})}
const lab=()=>match(1,true,414)
const charge=secs=>{
 const s=lab(),[p,d]=s.all
 queue(p,'j');adv(s,secs,0,true);queue(p,'release');adv(s,.095)
 const hit=s.events.find(e=>e.type==='hit'&&e.kind==='belly')
 assert.ok(hit);assert.equal(d.size,hit.growth)
 return {s,p,d,hit}
}
const low=charge(.175),high=charge(.68)
assert.equal(low.hit.growth,21);assert.equal(high.hit.growth,33)
assert.ok(high.hit.launchSpeed>low.hit.launchSpeed)
adv(low.s,.22);adv(high.s,.22);assert.ok(high.d.x>low.d.x+20)
for(const [kind,ready] of [
 ['wind',(s,p)=>{queue(p,'j');adv(s,.22,0,true)}],
 ['belly',(s,p)=>{queue(p,'j');adv(s,.22,0,true);queue(p,'release');adv(s,.04)}],
 ['hammer',(s,p)=>{queue(p,'q');adv(s,.22)}]
]){
 const s=lab(),[p,d]=s.all;ready(s,p);assert.equal(p.action.kind,kind)
 assert.ok(impact(s,d,p,'jab',-1));assert.equal(p.action,null)
 assert.ok(s.events.some(e=>e.type==='interrupt'&&e.id===p.id&&e.kind===kind))
 queue(p,'release');adv(s,.65);assert.equal(d.size,0)
 assert.ok(!s.events.some(e=>e.type==='swing'&&e.id===p.id))
}
{
 const s=lab(),[p,d]=s.all;queue(p,'q');adv(s,.22);p.guard=.1
 assert.equal(impact(s,d,p,'jab',-1),false);assert.equal(p.action.kind,'hammer')
 assert.ok(!s.events.some(e=>e.type==='interrupt'))
}
{
 const s=lab(),[p,d]=s.all;p.dir=-1;queue(p,'q');adv(s,.55)
 assert.ok(s.events.some(e=>e.type==='swing'&&e.id===p.id&&!e.connected));assert.ok(!s.events.some(e=>e.type==='interrupt'))
}
for(const dir of [-1,1]){
 const s=lab(),[p,d]=s.all;p.x=d.x-dir*82
 const x=d.x;adv(s,.7,dir)
 assert.equal(d.x,x);assert.equal(d.vx,0);assert.ok(Math.abs(Math.abs(p.x-d.x)-radius(p)-radius(d))<1e-6)
 assert.equal(d.size,0);adv(s,.22,-dir);assert.ok((d.x-p.x)*dir>80)
}
{
 const s=lab(),[p,d]=s.all;adv(s,.25,1);queue(p,'jump');adv(s,.45,1)
 assert.ok(p.x>d.x);assert.equal(d.x,585)
}
console.log('PASS: both charge rewards, interrupt/failure separation, protection, body-block both ways, jumping over')

{
 const s=lab(),[p,d]=s.all;queue(p,'j');adv(s,.66,0,true)
 assert.equal(s.events.filter(e=>e.type==='charge-ready').length,0)
 adv(s,.02,0,true);adv(s,.4,0,true)
 assert.equal(s.events.filter(e=>e.type==='charge-ready'&&e.id===p.id).length,1)
 assert.ok(impact(s,d,p,'jab',-1))
 queue(p,'release');adv(s,.7)
 assert.equal(d.size,0)
 assert.equal(s.events.filter(e=>e.type==='charge-ready').length,1)
}
{
 const s=lab(),[p]=s.all;queue(p,'j');adv(s,.08,0,true);queue(p,'release');adv(s,.8)
 assert.ok(s.events.some(e=>e.type==='hit'&&e.kind==='jab'))
 assert.ok(!s.events.some(e=>e.type==='charge-ready'))
}
console.log('PASS: full-charge cue fires once and cannot outlive interruption')
