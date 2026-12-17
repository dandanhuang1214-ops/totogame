import {bellySilhouette} from './strike-feel.mjs'
import {CAST,clamp,sat,chargePower,ease,radius,decks,edges,FLOOR,W,H,CENTER_DECK} from './match.mjs'
import {edgeCue} from './edge-cue.mjs'
const TAU=Math.PI*2, ink='#282536',teak='#452b32'
let c
function fill(color,outline,width){
 if(color){c.fillStyle=color;c.fill()}
 if(outline){c.lineWidth=width;c.strokeStyle=outline;c.stroke()}
}
function ellipse(x,y,rx,ry,col,line,w=2,rot=0){
 c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);fill(col,line,w)
}
function path(d,col,line,w=2){
 const p=new Path2D(d)
 if(col){c.fillStyle=col;c.fill(p)}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
}
function polygon(pts,col,line,w=2){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();fill(col,line,w)
}
function line(x,y,u,v,col,w=2){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);fill(null,col,w)
}
function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#fff1a100');rect(x-r,y-r,r*2,r*2,g)
}
function local(x,y,rot,sx,sy,draw){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(sx,sy);draw();c.restore()
}
function fade(k,draw){c.save();c.globalAlpha*=sat(k);draw();c.restore()}
function star(x,y,r,color,rot=0){
 local(x,y,rot,r,r,()=>path('M0 -1 Q.13 -.14 .79 0 Q.1 .14 0 1 Q-.14 .17 -.79 0 Q-.12 -.16 0 -1',color))
}
function use(ctx){c=ctx;c.lineCap='round';c.lineJoin='round'}
function text(msg,x,y,size,color='#fff7d3',stroke='#253333',w=4){
 c.font='1000 '+size+'px "Microsoft YaHei",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.strokeText(msg,x,y)}
 c.fillStyle=color;c.fillText(msg,x,y)
}
function cloud(x,y,k){
 local(x,y,0,k,k,()=>{
   path('M-157 0 Q-150 -6 -89 -6 Q-87 -15 -44 -14 Q-15 -39 18 -21 Q38 -23 54 -11 Q132 -13 141 -4 Q66 0 15 0Z','#fffad0a3')
   ellipse(52,7,40,1.8,'#fffccda6');ellipse(-99,10,43,1.7,'#fffdc98a')
 })
}
function pine(x,y,k,color){
 local(x,y,0,k,k,()=>{
   polygon([[-2,0],[0,-57],[3,0]],color)
   for(let j=0;j<4;j++){const w=9+j*3,ty=-62+j*12
     polygon([[0,ty],[-w,ty+21],[-3,ty+18],[0,ty+21],[w,ty+21]],color)
   }
 })
}
function roof(x,y,k,color){
 local(x,y,0,k,k,()=>{
   line(0,-106,0,0,color,3)
   for(let i=0;i<3;i++){
     const u=1-i*.19
     local(0,-i*23,0,u,u,()=>{
       rect(-16,-21,32,23,color)
       path('M -46 -25 Q-32 -19 -4 -41 L0 -51 L4 -41 Q32 -19 46 -25 Q39 -15 23 -15 H-23 Q-39 -15 -46 -25',color)
       for(let j=-1;j<2;j++)rect(j*9-2,-12,4,8,'#ffd993')
     })
   }
 })
}
function lantern(x,y,k,angle){
 local(x,y,angle,k,k,()=>{
   line(0,-44,0,69,teak,2)
   for(let i=-2;i<=2;i++)line(i*1.6,47,i*2,72-Math.abs(i)*2,'#d5572d',2)
   ellipse(0,45,6,6,'#ffc84c',teak,2)
   ellipse(0,0,29,36,grad(-35,70,'#e24c28','#ff9d42','#df3827'),teak,3)
   for(let i=-1;i<=1;i++)ellipse(0,0,8+Math.abs(i)*11,35,null,'#af2f254a',1.8)
   for(const j of [-1,1]){
     rect(-16,j*33-4,32,8,teak);line(-12,j*33,12,j*33,'#ffd25a',2)
     line(-15,j*29,15,j*29,'#ffd275',3)
   }
   star(0,0,13,'#fff2a0')
 })
}
// A cached panoramic backdrop keeps the cost of the scenery out of each physics frame.
export function backdrop(lobby){
 const art=document.createElement('canvas')
 art.width=2400;art.height=1320;use(art.getContext('2d'));c.scale(2,2)
 let seed=123
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 rect(0,0,W,H,grad(0,503,'#268a9d','#72cdbf','#ffe5a6','#ef9862'))
 glow(847,174,333,'#fff5aabd');ellipse(847,174,93,93,grad(80,180,'#fffee1','#ffdf83'))
 glow(847,174,127,'#fff59e80')
 for(const [x,y,k] of [[120,91,.8],[404,224,.85],[1040,129,.88],[805,211,.73],[711,52,.54],[134,196,1.14],[1113,262,.91]])cloud(x,y,k)
 for(let j=0;j<3;j++){
   const color=['#78b8a6','#499991','#236f70'][j]
   const y0=246+j*69
   for(let i=-1;i<10;i++){
     const x=i*147+rand()*92,k=.7+rand()*.8,y=y0+rand()*68-(Math.abs(x-600)/600)**2*74
     local(x,y,0,k,.95+rand()*.65,()=>{
       path('M-163 180 Q-150 142 -93 84 L-56 31 L-33 18 L-14 4 Q-7 -3 1 0 L35 29 L49 34 Q75 97 148 155 L154 194 H-163 Z',color)
       path('M0 0 L35 29 L49 34 L67 65 L27 39 L16 40 L24 37 L10 24 L-5 20 L2 17Z','#ffedac4d')
       path('M-82 139 L-51 63 L-34 53 L-15 25 L-36 86 L-57 104Z','#03475114')
     })
   }
   if(j===1){roof(190,258,.74,color);roof(1011,250,.86,color);roof(966,278,.44,color)}
   for(let a=0;a<12;a++)ellipse(rand()*1200,y0+81+rand()*27,18+rand()*81,1+rand()*2,'#fff9c739')
   rect(0,y0+12,1200,114,grad(y0+12,114,'#ffe9bb00','#ffe9bb67'))
 }
 rect(0,424,W,240,grad(424,232,'#88c8ad','#348283','#15374b'))
 for(let i=0;i<150;i++){
   const x=rand()*1210,y=426+rand()*234
   ellipse(x,y,rand()*32+4,.5+rand()*1.6,Math.abs(x-845)<95+rand()*48?'#ffeb9d8c':'#c4ffe331')
 }
 for(const side of [1,-1])local(side===1?0:1200,0,0,side,1,()=>{
   polygon([[-20,310],[42,298],[102,353],[154,413],[207,436],[225,513],[0,537]],'#225d60')
   for(let j=0;j<43;j++){const x=rand()*212;pine(x,333+x*.69+rand()*29,.49+rand()*1.19,'#1a575a')}
   polygon([[-6,335],[67,371],[98,404],[121,477],[227,546],[233,660],[0,660]],'#133f49')
   for(let j=0;j<18;j++)pine(rand()*153,386+rand()*185,.8+rand()*1.5,'#103c43')
   // Silk bunting and lanterns frame the play area.
   path('M-10 29 Q91 137 369 -26',null,teak,3.5)
   for(let j=0;j<7;j++){
     const t=.12+j*.116
     const x=-10+202*t+177*t*t,y=29+216*t-271*t*t
     local(x,y,Math.atan2(216-542*t,202+354*t),1,1,()=>{
       polygon([[-14,1],[15,1],[0,33]],['#ffe194','#f76242','#257f81'][j%3],teak,1.6)
       line(-11,4,12,4,'#fff2b3',2)
     })
   }
   line(84,65,84,124,teak,2);lantern(84,161,.97,side*.08)
   line(19,44,19,96,teak,2);lantern(19,101,.58,-.09)
 })
 if(lobby){
   const y=368
   rect(0,y-27,1200,88,grad(y-27,88,'#f9c579','#aa5632'))
   for(let x=-160;x<=1400;x+=70)line(600+(x-600)*.84,y-27,x,y+53,'#67332f90',2)
   for(let i=0;i<90;i++){
     let x=rand()*1200,v=y-8+rand()*50
     line(x,v,x+rand()*59,v,'#ffdfa34d',1.8)
   }
   rect(0,y+37,1200,257,grad(y+37,184,'#783826','#472830','#212333'))
   line(0,y+39,1200,y+39,teak,6);line(0,y+44,1200,y+44,'#f7ae61',5)
   for(let i=0;i<=12;i++){
     let x=i*100;line(x,y+49,x,y+203,'#361c2844',3);ellipse(x+12,y+60,3,3,'#482634')
   }
   for(let i=0;i<100;i++){
     const x=rand()*1200,v=458+rand()*174
     line(x,v,x+rand()*40,v,'#ef8b5621',1.6)
   }
   rect(0,437,1200,224,grad(437,223,'#291d2a23','#241d2e95','#191e2f'))
 }
 return art
}
export function scenery(ctx,art,t,lobby){
 use(ctx);c.drawImage(art,0,0,W,H)
 for(let i=0;i<26;i++){
   let x=(i*197+t*(9+i%9))%1250-20,y=(i*87+Math.sin(t+i)*8+t*11)%450
   if(lobby&&y>369)continue
   if(i%4===1)star(x,y,3+1.8*Math.sin(i+t*2),'#fffdd9cc')
   else ellipse(x,y,3+i%3,1.5, i%2?'#ffe88bd4':'#ff9568bd',null,0,t*2.2+i)
 }
}
function topper(id,lag){
 local(-5,-33-lag,-.13-lag*.021,1,1,()=>{
   if(id===0){
     path('M-23 0 Q-27 -20 -12 -23 L0 -20 L13 -23 Q21 -22 22 0Z',grad(-22,22,'#fff298','#eba544'),ink,3)
     path('M-23 -9 Q0 -4 22 -9 L22 0 L-23 0Z','#ff6644',ink,2)
     ellipse(0,0,35,6,'#ffdd74',ink,3)
     line(-26,-1,-13,-3,'#fff6ad',2)
     star(12,-5,6,'#fff1af')
   }else if(id===1){
     path('M-22 2 L-17 -11 Q0 -19 18 -11 L23 2 Q0 11 -22 2Z','#ffe58a',ink,2.8)
     ellipse(0,-11,18,5,'#c96a34',ink,2.4)
     path('M4 -20 Q2 -28 14 -32',null,ink,2.5)
     ellipse(3,-19,8,7,'#f45446',ink,2.5);ellipse(1,-22,2,1.5,'#fff4ba')
   }else if(id===2){
     path('M0 0 Q-26 2 -26 -20 Q-5 -20 0 0 M1 0 Q-3 -27 25 -27 Q26 -7 1 0Z','#93db70',ink,3)
     line(-1,-1,12,-15,'#468460',2.4);line(-13,-10,0,0,'#468460',2)
   }else{
     for(let i=0;i<5;i++){
       let a=i*TAU/5
       ellipse(8+11*Math.sin(a),-10+11*Math.cos(a),8.4,9,'#fff1e1',ink,2.3)
     }
     ellipse(8,-10,7.5,7.5,'#ffbf3e',ink,2.3)
   }
 })
}
function bean(id,expr,lag,look,flash,belly=0){
 const b=CAST[id]
 const body=grad(-40,80,b.light,b.color,b.color,b.shade)
 path('M0 -39 C24 -39 44 -22 45 3 C47 25 27 36 0 36 C-28 36 -46 23 -45 3 C-44 -22 -24 -39 0 -39Z',flash?'#fff7cd':body,ink,3.2)
 path('M-38 8 Q-27 35 9 30 Q-32 36 -38 8','#fff7e050')
 ellipse(-28,-16,8,3.7,'#ffffffa1',null,0,-.87)
 if(belly>0)fade(belly,()=>{
   ellipse(19,18,20,12,b.light,null,0,-.37)
   ellipse(27,12,6.5,2.8,'#fff9da',null,0,-.55)
 })
 local(look-belly*9,1-9*belly,0,1,1,()=>{
   for(const i of [-1,1]){
     const x=i*15
     ellipse(i*25,8,7.5,4,'#f363788c')
     if(expr==='ouch'||expr==='happy'){
       if(expr==='ouch'){
         line(x+6*i,-9,x-4*i,-4,ink,3.5);line(x-4*i,-4,x+6*i,1,ink,3.5)
       }else path('M'+(x-5)+' -2 q5 -10 10 0',null,ink,3)
     }else if(expr==='blink')line(x-4,-4,x+4,-4,ink,3)
     else {
       ellipse(x,-4,4.4,6.5,ink)
       ellipse(x+1,-6.5,1.6,1.8,'#fffbe1')
       if(expr==='focus')line(x+6*i,-14,x-6*i,-10,ink,3.4)
     }
   }
   if(expr==='ouch')ellipse(0,9,4,5,ink)
   else if(expr==='happy'){path('M-7 6 Q0 8 7 6 Q1 22 -7 6','#b94d62',ink,2.4)}
   else path(expr==='focus'?'M-5 9 Q0 7 5 9':'M-6 7 Q0 14 6 7',null,ink,2.6)
 })
 topper(id,lag)
}
function paw(x,y,k,id,far=false){
 local(x,y,0,k,k,()=>{
   ellipse(0,0,13,12,far?CAST[id].shade:CAST[id].color,ink,2.9)
   ellipse(-3,-5,4,2,'#ffffff7a',null,0,-.28)
 })
}
export function mascot(ctx,id,x,y,k,t,selected=false,face=1,portrait=false){
 use(ctx)
 const wave=Math.sin(t*3+id*1.83),blink=(t+id*1.29)%4.4<.11
 if(!portrait)ellipse(x,y,49*k,7*k,'#51232865')
 local(x,y,0,k*face,k,()=>{
   for(const j of [-1,1])ellipse(j*22,-8,15,8,CAST[id].shade,ink,3,-j*.1)
   const bounce=portrait?0:wave*(selected?.04:.02)
   local(0,-45-bounce*35,portrait?0:wave*.023,1-bounce*.64,1+bounce,()=>{
     paw(-39,14+wave,1,id,true)
     bean(id,selected?'happy':blink?'blink':'idle',Math.max(0,wave*1.4),portrait?0:3,false)
     paw(selected?42:39,selected?-7-wave*7:15-wave*1.6,1,id)
   })
 })
}
function plank(l,r,y,top,warning=0){
 const h=top?18:45
 polygon([[l-4,y],[r+4,y],[r-2,y+h],[l+2,y+h]],grad(y,h,'#fcb05f','#aa5035','#773935'),teak,4)
 for(let j=l+26;j<r-4;j+=43){
   line(j,y+6,j-3,y+h-3,'#78302faa',2);ellipse(j-8,y+10,2,2,teak)
   if(!top)line(j-21,y+17,j-23,y+27,'#ffc97963',2)
 }
 rect(l-3,y-4,r-l+5,8,top?'#fff1b5':'#ffe691')
 line(l,y-2,r,y-2,top?'#fff9d9':'#fff3b3',2)
 line(l,y+5,r,y+5,teak,2)
 for(const dir of [-1,1]){
   const edge=dir>0?l:r, metal=edge+6*dir, inset=edge+22*dir
   line(metal,y-3,metal,y+h-2,'#453342',9)
   line(metal,y-2,metal,y+h-3,top?'#b78248':'#d69d57',4)
   ellipse(metal,y+7,2.7,2.7,'#fff1b4',teak,1)
   if(!top){
     ellipse(metal,y+h-8,2.7,2.7,'#f6d694',teak,1)
     polygon([[edge+10*dir,y-3],[inset+12*dir,y-3],[inset+8*dir,y+4],
       [edge+10*dir,y+4]],warning>0?'#f98d55':'#bd704a')
     line(inset,y-3,inset-3*dir,y+4,'#fff1b5',2)
   }
 }
}
export function drawDeck(ctx,s,motion=true){
 use(ctx)
 const [l,r]=edges(s)
 for(const x of [l+38,r-38]){
   rect(x-14,FLOOR+7,28,260,grad(490,154,'#482b30','#213141'))
   line(x-9,523,x-9,660,'#a76446',4)
   line(x,563,x+(x<600?70:-70),500,'#533334',12)
 }
 path('M'+(l+32)+' 527 Q600 597 '+(r-32)+' 527',null,'#3c2e36',4)
 for(let i=0;i<15;i++){
   const t=(i+1)/16,x=l+32+(r-l-64)*t,y=527+140*t*(1-t)
   polygon([[x-8,y],[x+8,y],[x,y+18]],['#f87447','#fee27b','#49c7b1'][i%3],teak,1.5)
 }
 const warning=s.time<=10&&!s.practice
 for(const deck of decks(s)){
   const [a,b,y]=deck
   plank(a,b,y,y<FLOOR,warning?1:0)
   if(deck===CENTER_DECK){
     line(a+8,y-2,b-8,y-2,'#bdf5db',3)
     line(a+18,y+11,b-18,y+11,'#327469',4)
     for(const x of [a+26,(a+b)/2,b-26])
       path('M'+(x-4)+' '+(y+13)+' l4 -4 4 4',null,'#e9ffe8',1.6)
   }
 }
 if(warning)for(const edge of [l,r]){
   const dir=edge===l?1:-1
   const v=motion?.64+.17*Math.sin(s.elapsed*5):.7
   fade(v,()=>{
     glow(edge,FLOOR,33,'#ef7850')
     for(let i=0;i<3;i++){
       const x=edge+dir*(13+i*9)
       line(x,FLOOR+9,x+dir*7,FLOOR+18,'#ffcc83',3)
     }
   })
 }
}

function pose(p,s){
 const a=p.action||{},t=a.t||0,k=a.kind
 const pre=k==='wind'?t:k==='belly'?a.wind:0
 const tension=pre?(.46*ease(pre/.13)+.54*ease((pre-.13)/.54))*(k==='belly'?1-ease(t/.08):1):k==='jab'?ease(t/.065)*(1-ease((t-.065)/.04)):0
 const jab=k==='jab'?ease((t-.062)/.043)*(1-ease((t-.122)/.139)):0
 const belly=k==='belly'?ease(t/.08)*(1-ease((t-.12)/.265)):0
 const slam=k==='hammer'?ease(t/.43)*(1-ease((t-.43)/.23)):0
 const dash=k==='dash'?Math.sin(Math.PI*sat(t/.155)):0
 const hurt=ease(p.hurt/.22),land=Math.sin(Math.PI*sat(p.land/.14))
 const walk=p.ground?Math.min(1,Math.abs(p.walk)/250):0
 const bob=walk*Math.abs(Math.sin(p.step))*5
 const air=p.ground?0:clamp(p.vy/500,-1,1)
 const squish=land*.18+tension*.10+dash*.17+slam*.065
 const bounce=k==='belly'?bellySilhouette(t,a.amount):{wide:0,flat:0}
 const sx=1+squish*.60+bounce.wide+jab*.07-hurt*.22,sy=1-squish-bounce.flat+hurt*.17-air*.05
 const scale=radius(p)/45
 const tilt=-tension*.18-.14*belly+.11*jab+walk*.12+hurt*.32*p.hitDir*p.dir
 // Shorten the reach before contact so a point-blank strike never jumps backwards on the hit frame.
 let reach=a.reach??100
 if(!a.fired&&(jab||belly)){
   for(const target of s.all){
     const d=(target.x-p.x)*p.dir
     if(target===p||target.removed||target.respawn||d<0||Math.abs(target.y-p.y)>52)continue
     reach=Math.min(reach,(d-radius(target)*.79)/scale)
   }
 }
 const xOffset=scale*(jab*8+clamp(reach-59,-10,32)*belly-17*tension-7*slam)
 return {a,t,k,pre,tension,jab,belly,slam,dash,hurt,walk,bob,air,sx,sy,scale,tilt,xOffset,reach}
}
function hammer(t,scale,id){
 const lift=ease(t/.23), swing=ease((t-.337)/.093), end=ease((t-.44)/.265)
 const angle=-2.47+.29*lift+2.07*swing+.56*end
 if(t<.43){
   const x=172,progress=ease(t/.43)
   line(6,-4,x,-4,'#ffda6d75',6)
   line(6,-4,6+(x-6)*progress,-4,'#fff4bb',4)
   line(x,-10,x,3,'#ffefb1',3)
 }
 if(t>.337&&t<.57)fade((1-ease((t-.43)/.14))*swing,()=>{
   path('M 22 -73 Q 103 -102 158 -51 Q 140 -62 123 -64 Q 81 -79 39 -57 Z','#ffb275b3')
   path('M 51 -76 Q 107 -95 148 -57',null,'#fff0b9',3)
 })
 if(t>=.72)return
 fade(1-.52*end,()=>{
   const hx=-5*scale,hy=-44*scale
   local(hx,hy,angle,1,1,()=>{
     const shaft=67+26*swing
     line(0,0,shaft+7,0,ink,10);line(0,0,shaft+7,0,'#ecad58',5)
     paw(10,0,.66,id);paw(25,0,.63,id,true)
     local(shaft,0,0,1,1,()=>{
       c.beginPath();c.roundRect(-11,-20,27,40,6);fill('#f78455',ink,3.5)
       line(-6,-13,11,-13,'#ffda84',3);line(-6,13,11,13,'#ffda84',3)
     })
   })
 })
}
function gloveStamp(x,y,k,alpha=1){
 fade(alpha,()=>local(x,y,-.22,k,k,()=>{
   const col='#df456c'
   ellipse(0,4,12,7,'#ff86a7',col,1.8)
   for(const [dx,dy] of [[-9,-1],[-4,-6],[2,-7],[8,-4]])
     ellipse(dx,dy,3.7,4.1,'#ffb2bd',col,1.4)
 }))
}
function fighter(p,s){
 const v=pose(p,s),{scale,walk,air,t,k,a,jab,tension,belly,hurt}=v
 const inv=p.guard>0&&p.stun===0
 if(p.ghost){
   const g=p.ghost
   const k=g.delay<0?0:ease(1-g.delay/.135)
   fade(.57,()=>mascot(c,p.id,g.x,g.y,scale,p.anim,false,g.dir))
   fade(.82,()=>local(g.x,g.y-27,0,g.dir,1,()=>{
     ellipse(0,0,38,38,null,'#ffdeff',2.5)
     if(k>0){
       line(12,0,18+138*k,0,'#b790ff',15)
       line(12,-4,18+138*k,-4,'#ffebfe',3)
       paw(18+138*k,0,1.4,p.id)
     }
   }))
 }
 const below=decks(s).filter(([l,r,y])=>p.x>=l&&p.x<=r&&y>=p.y-1).sort((a,b)=>a[2]-b[2])[0]
 if(below)ellipse(p.x,below[2],38*scale,5,'#422e3455')
 if(inv){
   ellipse(p.x,p.y-43*scale,58*scale,60*scale,'#bbfbff44','#d4ffff',2.6)
   star(p.x+46*scale,p.y-76*scale,9,'#fffed9')
 }
 if(k==='cloud'||k==='rescue'){
   const y=p.y+24+136*t
   for(let i=-2;i<3;i++)ellipse(p.x+i*11-p.dir*t*170,y+(i%2)*4,14,10,'#ebfcfc','#91dbea',1.5)
 }
 if(k==='dash'||p.ball>0)for(let i=0;i<3;i++){
   let x=p.x-(k==='dash'?p.dir:p.hitDir)*32
   line(x,p.y-11-i*11,x-(k==='dash'?p.dir:p.hitDir)*(30+i%2*33),p.y-11-i*11,'#ffffcabc',3)
 }
 local(p.x,p.y,0,p.dir,1,()=>{
   local(v.xOffset,-(42*v.sy+v.bob)*scale,p.spin*p.dir+v.tilt,scale,scale,()=>{
     const cycle=Math.sin(p.step)*walk
     for(const i of [-1,1]){
       const leg=i*cycle
       ellipse(i*(21+air*3)+leg*9-v.xOffset/scale,42*v.sy-7-Math.max(0,leg)*9-Math.abs(air)*4,15,8,CAST[p.id].shade,ink,3,-.16*i+leg*.28)
     }
     const front=a.side===-1
     const push=(far)=>{
       const strike=(far?!front:front),reach=strike?jab:0
       const home=far?-39:37
       const end=clamp(v.reach-23,41,79)
       const px=home+(strike?(end-home)*reach-12*tension:far?0:-33*jab)
       const py=14-17*reach-8*tension+(far?cycle*7:-cycle*7)-belly*13-hurt*15
       if(reach>.3){
         line(31,py+6,px,py,ink,22);line(31,py+6,px,py,CAST[p.id].color,16)
       }
       paw(px,py+(far?-4:1),1+.48*reach,p.id,far)
     }
     if(a.side)push(true);else paw(-39,13+cycle*8-20*belly,1,p.id,true)
     const face=hurt>.05?'ouch':k==='wind'||jab||belly||v.slam?'focus':(p.anim+p.id)%4.2<.08?'blink':'idle'
     local(0,0,0,v.sx,v.sy,()=>bean(p.id,face,Math.max(0,5*v.dash+7*hurt+6*belly+v.bob),6+jab*3,p.stop>0&&hurt>.7,belly))
     if(a.side)push(false);else paw(37-61*belly,15-cycle*8+12*belly,1,p.id)
     if(p.stamp>0)gloveStamp(25,9,.78,sat(p.stamp*3))
   })
 })
 if(k==='hammer')local(p.x,p.y,0,a.dir,1,()=>hammer(t,scale,p.id));
 if(k==='wind'&&chargePower(t)>0){
   const q=chargePower(t),rdy=q===1
   const focus=p.id===s.player
   fade(focus||rdy?1:.68,()=>{
     ellipse(p.x,p.y+2,34+7*q,7,null,rdy?'#fff2b0':'#ffd761',rdy?3:1.7)
     rect(p.x-28,p.y+10,56,6,'#2b2939')
     rect(p.x-27,p.y+11,54*q,4,rdy?'#fffbd9':'#ffbd3d')
     if(rdy){
       star(p.x+p.dir*41,p.y-16,focus?9:6,'#fff0a4',.22)
       star(p.x-p.dir*32,p.y-8,5,'#ffdaa0')
     }
   })
 }
}
function playerEdgeMarker(p,cue){
 const x=clamp(p.x,39,W-39),y=clamp(p.y-28,113,H-73)
 const k=cue.mode==='stunned'||cue.mode==='spent'?'#ffe8ad':'#fff2a0'
 if(x===p.x){
   const rr=radius(p)+11
   ellipse(x,y,rr,rr*.96,null,ink,6)
   ellipse(x,y,rr,rr*.96,null,k,2.7)
 }else{
   const dir=x>p.x?-1:1
   polygon([[x+dir*22,y],[x-dir*8,y-15],[x-dir*8,y+15]],k,ink,4)
 }
 if(!cue.under){
   const v=-cue.side,x=cue.edge,y=FLOOR-14
   polygon([[x+v*29,y],[x+v*12,y-9],[x+v*12,y-4],[x,y-4],
     [x,y+4],[x+v*12,y+4],[x+v*12,y+9]],k,ink,2.5)
 }
}
function tag(s,p,cue){
 const me=p.id===s.player
 const x=clamp(p.x,42,W-42)
 const y=clamp(p.y-radius(p)*2.63-16,102,cue?H-102:H-31)
 const msg=cue?'你':p.escape&&p.guard&&!p.stun?'保护':me?'你':CAST[p.id].name
 const w=msg.length*16+16
 c.beginPath();c.roundRect(x-w/2,y-12,w,23,9);fill(me?'#ffdf60':'#23343be8',ink,1.5)
 text(msg,x,y,15,me?ink:'#fff4d5',null)
 polygon([[x-5,y+12],[x+5,y+12],[x,y+18]],me?'#ffdf60':ink)
 if(cue&&(s.practice||cue.mode==='ready'||cue.mode==='stunned'))text(cue.tip,x,y-27,18,'#fff2b6')
}
export function fx(ctx,e){
 use(ctx)
 const u=sat(e.age/e.life),x=clamp(e.x,15,1185),y=e.y-28
 if(e.type==='score'){
   if(e.delta>0&&!e.visibleRecipient)return
   const col=e.delta>0?(e.id===e.player?'#ffe56e':CAST[e.id].light):'#ffc9cf'
   const edgePenalty=e.delta<0
   const px=clamp(e.x+(e.x>W/2?-1:1)*(edgePenalty?0:66),54,W-54)
   const py=clamp(e.y-(edgePenalty?27:60),146,H-138)-(e.still?0:26*ease(u))
   const msg=e.delta>0?'+'+e.delta:'−'+(-e.delta)
   fade(sat((1-u)*3),()=>{
     c.beginPath();c.roundRect(px-25,py-17,50,34,11);fill('#253447',col,2)
     text(msg,px,py,24,col,null)
   })
 }else if(e.type==='interrupt'){
   fade(1-u,()=>text('打断！',x,y-56-24*u,21,'#ffe6a8'));
 }else if(e.type==='hit'&&!e.burst&&e.shape!=='classic'&&e.shape){
   const v=e.still?0:ease(u),px=x-e.dir*22
   fade(1-u,()=>local(px,y,0,e.dir,1,()=>{
     if(e.shape==='pop'){
       ellipse(0,0,7+3*v,7+3*v,'#fff5c6','#eeb153',2)
       for(const dy of [-1,0,1])line(-8-10*v,dy*(9+4*v),-17-13*v,dy*(15+4*v),'#fff0a3',2.5)
     }else if(e.shape==='pulse'){
       const power=e.power??0
       ellipse(8+12*v,0,9+v*(13+8*power),15+v*(13+9*power),null,'#fff0a8',4*(1-u)+1,-.12)
       ellipse(0,0,7+6*v,11+7*v,'#ffe395','#fff7ce',2)
     }else if(e.shape==='sweep'){
       local(11*v,0,.18*v,1,1,()=>{
         path('M-29 6 Q-8 -31 43 -17 Q 11 -17 -6 12 Z','#ffb16acf')
         path('M-24 2 Q-5 -26 28 -19',null,'#fff0c3',3)
         for(const [cx,cy] of [[12,4],[25,-3],[37,-14]])ellipse(cx+v*9,cy+v*10,2.9,2.9,'#ffe1a1')
       })
     }
   }))
 }else if(e.type==='hit'){
   fade(1-u,()=>{
     const px=x-e.dir*22
     for(let i=0;i<9;i++){
       const a=i*TAU/9+.18,l=15+u*57
       line(px+Math.cos(a)*l,y+Math.sin(a)*l,px+Math.cos(a)*(l+15),y+Math.sin(a)*(l+15),i%2?'#ffcb38':'#fffbd7',4*(1-u))
     }
     star(px,y,21*(1-u),'#fffce1',u*.7)
     if(e.kind==='relay')text('连撞！',x,y-51-u*44,19,'#ffe27c')
   })
 }else if(e.type==='swing'&&!e.connected){
   fade(1-u,()=>local(x,y,0,e.dir,1,()=>{
     const end=e.kind==='echo'?155:69
     path('M17 -20 Q'+end+' -36 '+end+' 3 Q56 -17 17 -20',e.kind==='echo'?'#c99dfa':'#ffffddc9')
   }))
 }else if(e.type==='drop'){
   for(let i=0;i<16;i++)fade(1-u,()=>star(clamp(x,50,1150)+Math.sin(i*7)*u*130,612-((i*71)%200+28)*Math.sin(u*2.7),8*(1-u),CAST[e.id].light,i+u))
 }else if(e.type==='jump'||e.type==='land'){
   for(const i of [-2,-1,1,2])fade(1-u,()=>ellipse(x+i*11*(1+u),e.y-12*u,9-4*u,6,'#fff1bbbd'))
 }
}
function launchStreak(p,e){
 if(!p||p.removed||p.respawn||!p.ball||p.vx*e.dir<=0)return
 const u=sat(e.age/e.life),dx=(p.x-e.x)*e.dir
 if(dx<9)return
 const t=Math.min(118,dx)
 fade((1-u)*.83,()=>{
   for(const [dy,fac,width,col] of [[0,1,5,'#fff0ab'],[-14,.75,3,CAST[p.id].light],[12,.60,2,'#ffca64']]){
     const y=p.y-30+dy, x=p.x-e.dir*19
     line(x-e.dir*(t*fac),y+6,x,y,col,width)
   }
 })
}
function burstPortrait(e,s){
 const u=sat(e.age/e.life),x=s.all[0].x<W/2?W-220:220,y=136
 fade(sat((1-u)*5),()=>{
   c.beginPath();c.roundRect(x-98,y,196,136,17);fill('#263748ef','#fff0a5',3)
   text('满胀击飞！',x,y+22,19,'#fff0a5',null)
   local(x,y+90,0,1,1,()=>{bean(e.id,'ouch',0,0,false);gloveStamp(25,10,1)})
 })
}
export function ring(ctx,s,shake,intro=false){
 use(ctx);c.save()
 if(shake)c.translate(Math.sin(s.elapsed*326)*s.shake,Math.sin(s.elapsed*486)*s.shake*.65)
 drawDeck(ctx,s,shake)
 const shown=s.all.filter(p=>!p.respawn&&!p.removed)
 const hero=intro?shown.find(p=>p.id===s.player):null
 if(hero){
   const hue=CAST[hero.id].light,foot=decks(s).find(([l,r,y])=>hero.x>=l&&hero.x<=r&&Math.abs(hero.y-y)<4)
   if(foot)ellipse(hero.x,hero.y+4,43,9,'#ffffff18',hue,2.2)
 }
 for(const e of s.fx)if(e.type==='launch-streak')launchStreak(shown.find(p=>p.id===e.id),e)
 for(const p of [...shown].reverse())fighter(p,s)
 for(const e of s.fx)if(e.type!=='launch-streak'&&e.type!=='score')fx(ctx,e)
 for(const p of [...shown].reverse()){
   const cue=edgeCue(s,p)
   if(cue)playerEdgeMarker(p,cue)
   tag(s,p,cue)
 }
 if(hero)text('你在这里',clamp(hero.x,65,W-65),clamp(hero.y-radius(hero)*2.63-48,114,H-100),21,'#fff1a3')
 for(const e of s.fx)if(e.type==='score')fx(ctx,{...e,player:s.player})
 const portrait=s.fx.findLast(e=>e.type==='burst-card')
 if(portrait)burstPortrait(portrait,s)
 c.restore()
}
