import assert from 'node:assert/strict'
import {match,step,impact,LIMIT} from '../dist/match.mjs'
const input={move:0,held:false}
const drop=(s,p)=>{
 Object.assign(p,{y:LIMIT+20,vy:100,ground:false,stop:0,stun:0})
 step(s,input)
 return s.events.filter(e=>e.type==='score')
}
{
 const s=match(0,false,11),[a,b]=s.all
 assert.ok(impact(s,a,b,'jab',1))
 const [e]=drop(s,b)
 assert.equal(a.score,1);assert.equal(b.score,0)
 assert.deepEqual([e.id,e.delta,e.victim,e.visibleRecipient],[a.id,1,b.id,true])
 assert.equal(e.x,a.x)
}
{
 const s=match(0,false,12),[origin,body,target]=s.all
 Object.assign(body,{x:500,vx:600,ball:.3,last:origin.id,credit:1})
 target.x=550;step(s,input)
 assert.ok(s.events.some(e=>e.type==='hit'&&e.kind==='relay'&&e.by===origin.id))
 const [e]=drop(s,target)
 assert.deepEqual([e.id,e.delta,e.victim],[origin.id,1,target.id])
 assert.equal(body.score,0)
}
{
 const s=match(0,false,13),[p]=s.all;p.last=2;p.credit=.001
 const [e]=drop(s,p)
 assert.deepEqual([e.id,e.delta,e.victim],[p.id,-1,p.id])
 assert.equal(p.score,-1)
}
for(const practice of [true,false]){
 const s=match(0,practice,14),[p,b]=s.all
 if(!practice)s.phase='extra'
 p.last=b.id;p.credit=2
 assert.deepEqual(drop(s,p),[]);assert.equal(b.score,0)
}
{
 const s=match(0,false,15),[p,b,c]=s.all
 for(const d of [b,c])Object.assign(d,{y:LIMIT+1,ground:false,last:p.id,credit:1})
 step(s,input)
 assert.equal(p.score,2)
 assert.deepEqual(s.events.filter(e=>e.type==='score').map(e=>[e.id,e.victim,e.delta]),[[p.id,b.id,1],[p.id,c.id,1]])
}
console.log('PASS: direct KO, relay owner, expired credit, no score in practice/overtime, simultaneous scores')
