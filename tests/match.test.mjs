import assert from 'node:assert/strict'
import {match,step,queue,edges,impact,startPressure,DT,rules,FLOOR} from '../dist/match.mjs'
const advance=(s,sec,input)=>{for(let i=0;i<Math.round(sec/DT);i++)step(s,input)}
const lab=(i=0)=>match(i,true,414)
const tap=p=>{queue(p,'j');queue(p,'release')}
const hero=s=>s.all[0]
for(let i=0;i<4;i++){
 const s=lab(i),[p,d]=s.all
 tap(p);advance(s,.10);assert.equal(d.size,0)
 advance(s,.01);assert.equal(d.size,16);assert.equal(p.prevHand,1)
 advance(s,.35);tap(p);advance(s,.12);assert.equal(p.prevHand,-1)
 advance(s,.36);tap(p);advance(s,.12);assert.equal(p.prevHand,1)
 const t=lab(i);queue(hero(t),'j');advance(t,.68,{move:0,held:true})
 assert.equal(t.all[1].size,0)
 queue(hero(t),'release');advance(t,.095)
 assert.equal(t.all[1].size,33);assert.equal(hero(t).action.kind,'belly')
 assert.equal(t.all[1].stun,.22);advance(t,1.4);assert.ok(t.events.some(e=>e.kind==='relay'&&e.by===i))
 const u=lab(i);startPressure(u);advance(u,1.28)
 const hits=u.events.filter(e=>e.type==='hit'&&e.id===i)
 assert.deepEqual(hits.map(e=>e.escape),[false,true])
 assert.deepEqual(u.events.filter(e=>e.type==='swing').map(e=>e.connected),[true,true,false,false])
 assert.equal(hero(u).size,32);assert.ok(hero(u).guard>0);advance(u,.03)
 assert.equal(hero(u).guard,0)
 assert.ok(impact(u,u.all[1],hero(u),'jab',1))
}
console.log('PASS: 4 characters, alternating hands, full belly, relay credit, pressure immunity and expiry')
{
 const s=lab(),[p,b]=s.all
 impact(s,b,p,'jab',-1)
 advance(s,.04);assert.equal(p.stop,0);assert.equal(p.stun,.12)
 advance(s,.115);assert.ok(p.stun>0);queue(p,'e')
 advance(s,.005);assert.equal(p.stun,0);assert.equal(p.action.kind,'rescue')
 assert.ok(p.guard>0);assert.equal(p.ready,false)
 advance(s,.06);assert.equal(p.guard,0)
}
{
 const s=lab(),[p,b]=s.all
 impact(s,b,p,'hammer',-1);advance(s,.07);assert.equal(p.stun,.25)
 advance(s,.24);assert.ok(p.stun>0);assert.equal(impact(s,b,p,'jab',-1),false)
 advance(s,.01);assert.equal(p.stun,0);assert.equal(impact(s,b,p,'jab',-1),false)
 advance(s,.06);assert.ok(impact(s,b,p,'jab',-1));assert.equal(p.escape,true)
 advance(s,.16);assert.equal(p.stun,0);assert.ok(Math.abs(p.guard-.45)<1e-5)
 advance(s,.445);assert.equal(impact(s,b,p,'jab',1),false)
 advance(s,.005);assert.ok(impact(s,b,p,'jab',1))
}
console.log('PASS: 40ms + 120ms light hit, 70ms + 250ms hammer, buffered E, exactly 450ms escape')
{
 const s=lab(0);const p=hero(s);queue(p,'q');advance(s,.2);assert.ok(p.x>628);assert.equal(s.all[1].size,0)
 const t=lab(1);queue(hero(t),'q');advance(t,.425);assert.equal(t.all[1].size,0)
 advance(t,.01);assert.equal(t.all[1].size,31)
 const u=lab(2);queue(hero(u),'q');advance(u,.04);tap(hero(u));advance(u,.75)
 assert.ok(u.events.some(e=>e.kind==='echo'&&e.type==='hit'&&e.escape))
 const v=lab(3);const heroV=hero(v);queue(heroV,'q');advance(v,.2);assert.equal(heroV.cool,0)
 Object.assign(heroV,{x:1098,ground:false,y:427,ready:false});queue(heroV,'q');advance(v,1.45)
 assert.ok(heroV.ground&&heroV.x<1072&&heroV.cool>0)
}
{
 const s=match(0,false,4),[p,b]=s.all
 s.all.slice(2).forEach(x=>x.removed=true)
 Object.assign(b,{x:-60,credit:1,last:p.id,ground:false})
 step(s);assert.equal(p.score,1);assert.equal(b.respawn,1.5)
 advance(s,1.5);assert.equal(b.respawn,0);assert.equal(b.size,0);assert.ok(b.guard>0)
 p.x=-55;step(s);assert.equal(p.score,0)
 s.time=5;assert.deepEqual(edges(s),[216,984])
 s.time=0;rules(s);assert.equal(s.phase,'extra')
 s.all.forEach((x,i)=>{if(i)x.removed=true});rules(s)
 assert.equal(s.phase,'done');assert.equal(s.winner,p.id)
}
{
 const s=match(3);s.time=0;s.all[0].score=3;s.all[3].score=3;rules(s)
 assert.equal(s.phase,'extra');assert.equal(s.all.filter(p=>!p.removed).length,2)
 s.all.forEach(p=>p.removed=true);rules(s)
 assert.equal(s.all.filter(p=>!p.removed).length,2)
}
console.log('PASS: abilities, respawn and scoring, arena shrink, tie and simultaneous overtime falls')
let extras=0,longest=0
for(let seed=1;seed<=48;seed++){
 const s=match(seed%4,false,seed)
 for(let i=0;i<20000&&s.phase!=='done';i++){
   step(s,undefined,true)
   if(i%50===0)for(const p of s.all)assert.ok(Number.isFinite(p.x+p.y+p.vx+p.vy)&&p.size<=100&&p.size>=0)
   s.events.length=0
 }
 assert.equal(s.phase,'done','unfinished match '+seed)
 assert.ok(s.elapsed>=59.99)
 assert.equal(s.all.find(p=>p.id===s.winner).score,Math.max(...s.all.map(p=>p.score)))
 extras+=Number(s.replays>0);longest=Math.max(longest,s.elapsed)
}
console.log('PASS: 48 simulated matches,',extras,'overtimes, longest',longest.toFixed(2),'seconds')
