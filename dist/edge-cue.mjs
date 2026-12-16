import {edges,FLOOR} from './match.mjs'

// Presentation only: never modify combat or input state.
export function edgeCue(s,p){
 if(s.phase==='done'||p.id!==s.player||p.ground||p.removed||p.respawn)return null
 const [l,r]=edges(s)
 const givesSide=p.x<l?-1:p.x>r?1:0
 if(!givesSide&&p.y<=FLOOR)return null
 const side=givesSide||(p.x<(l+r)/2?-1:1)
 const pos=givesSide?(side<0?'左侧台外':'右侧台外'):'台面下方'
 const q=givesSide&&p.id===3&&p.cool<=0
 const [mode,tip]=p.action?.kind==='rescue'||p.action?.kind==='cloud'?['returning','回台中 · 朝台面移动']:
   p.stop>0||p.stun>0?['stunned','受击中 · 暂不能回台']:
   p.action?['busy','动作未结束']:
   p.ready?['ready',q?'E 回台 / Q 回弹':'E 回台']:
   q?['ready','E 已用 · Q 回弹']:['spent','E 已用 · 朝台面移动']
 return {side,pos,mode,tip,edge:side<0?l:r,under:!givesSide}
}
