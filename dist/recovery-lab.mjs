import {edges,FLOOR} from './match.mjs'

export function startRecoveryDrill(s,side){
 if(!s.practice)return null
 const p=s.all[0],[l,r]=edges(s),out=side<0?-1:1
 Object.assign(p,{x:(out<0?l:r)+9*out,y:FLOOR-94,vx:120*out,vy:-98,
   ground:false,coyote:0,dir:-out,ready:true})
 return {side:out,phase:'flight',used:null,player:p.id}
}

export function drillEvent(drill,event){
 if(!drill||drill.phase!=='flight'||drill.player!==event.id)return
 if(event.type==='recover')drill.used=event.cloud?'Q':'E'
 if(event.type==='land')drill.phase='landed'
 if(event.type==='drop')drill.phase='missed'
}

export function drillText(drill,count){
 if(!drill)return ''
 const side=drill.side<0?'左侧':'右侧'
 if(drill.phase==='missed')return side+' · 掉下去了！按 F 换边再试'
 if(drill.phase==='landed')return (drill.used?drill.used+' 回台成功！':'靠走位回台！')+' · 按 F 换边再试'
 if(count>0)return side+'即将击飞，准备回台'
 if(drill.used)return drill.used+' 已用 · 朝台面移动，等双脚落地'
 return side+'台外 · 按 E 回台'+(drill.player===3?'，或 Q 回弹':'')
}
