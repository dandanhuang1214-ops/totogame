import assert from 'node:assert/strict'
import {match,step,queue,DT,firstBotAttackAt} from '../dist/match.mjs'
const attack=(e)=>['skill','swing','charge-ready'].includes(e.type)
for(const id of [0,1,2,3]){
 const s=match(id,false,57)
 const [hero]=s.all,start=hero.x,botStarts=s.all.slice(1).map(p=>p.x)
 let firstHostile=Infinity
 for(let i=0;i<320;i++){
   if(i===5)queue(hero,'jump')
   step(s,{move:i<50?1:0,held:false})
   if(s.elapsed<.72)assert.ok(s.events.every(e=>e.id===id||!attack(e)), 'no hostile attack in earliest opening')
   for(const e of s.events)if(e.id!==id&&attack(e)){
     assert.ok(s.elapsed+1e-8>=firstBotAttackAt(e.id))
     firstHostile=Math.min(firstHostile,s.elapsed)
   }
   if(i===50){
     assert.ok(hero.x>start+20,'hero can move immediately')
     assert.ok(hero.y<450,'hero can jump immediately')
     assert.ok(s.all.slice(1).some((p,j)=>Math.abs(p.x-botStarts[j])>10),'bots can move before attacking')
   }
   s.events.length=0
 }
 assert.ok(Number.isFinite(firstHostile),'bots resume attacks without permanent slowdown')
}
{
 const s=match(1,false,15),[hero]=s.all;queue(hero,'q')
 for(let i=0;i<20;i++)step(s,{move:0,held:false})
 assert.ok(s.events.some(e=>e.type==='skill'&&e.id===1),'player has no opening attack lock')
}
console.log('PASS: bots can move, stagger attack starts, player can move, jump and use skills immediately')
