export const DT=.005, W=1200, H=660, FLOOR=472, LIMIT=612
export const CAST=[
  {name:'青团',skill:'弹簧冲',info:'向前短冲，抢到对手身边。',cool:2.2,color:'#63e3ca',shade:'#259b90',light:'#baffdf'},
  {name:'布丁',skill:'大摆锤',info:'锁定朝向，蓄力横扫前方。',cool:4,color:'#ffbd51',shade:'#e47727',light:'#fff0a1'},
  {name:'芋圆',skill:'影子坨',info:'留下残影，下一次出手后从原地补拳。',cool:4.5,color:'#bb9cfb',shade:'#7952b6',light:'#eee1ff'},
  {name:'莓莓',skill:'回弹云',info:'在台外额外回弹一次，自动朝向擂台。',cool:4.5,color:'#ff92a1',shade:'#da506f',light:'#ffe0da'}
]
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const sat=x=>clamp(x,0,1)
export const radius=p=>30*(1+p.size*.004)
export const OPENING_CUE=1.10
const BURST_RINGOUT_MARGIN=156
export const firstBotAttackAt=id=>.72+id*.12
export const CHARGE_START=.17, CHARGE_SPAN=.50
export const chargePower=t=>sat((t-CHARGE_START+1e-9)/CHARGE_SPAN)
export const ease=x=>sat(x)**2*(3-2*sat(x))
export function edges(s){
  const k=s.phase==='extra'?1+Math.min(1,s.extra/10)*1.54:sat((10-s.time)/10)
  return [128+176*k,1072-176*k]
}
export const CENTER_DECK=Object.freeze([540,660,FLOOR-90])
export function decks(s){
  const [l,r]=edges(s),d=[[l,r,FLOOR]]
  if(l<416)d.push([Math.max(265,l+12),446,365],[754,Math.min(935,r-12),365])
  if(s.layout==='center'&&s.phase!=='extra')d.push(CENTER_DECK)
  return d
}
const actor=(id,x)=>({
 id,x,y:FLOOR,dir:x<600?1:-1,vx:0,vy:0,walk:0,ground:true,ready:true,
 score:0,size:0,last:-1,credit:0,respawn:0,removed:false,escape:false,
 stop:0,stun:0,guard:0,hits:0,combo:0,ball:0,hitDir:1,hurt:0,stamp:0,burstExit:null,land:0,cool:0,
 action:null,hand:1,prevHand:0,ghost:null,coyote:.07,trail:0,spin:0,step:0,
 think:0,botTarget:-1,botCharge:0,attackWait:0,rescueWait:0,anim:0,buffer:{}
})
export function match(player=0,practice=false,seed=(Math.random()*4294967295)>>>0,layout='classic',burst=false){
 const ids=[player,...[0,1,2,3].filter(i=>i!==player)]
 const all=ids.map((id,i)=>actor(id,(practice?[503,585,825,272]:[425,765,255,945])[i]))
 return {player,practice,all,burst,layout:layout==='center'?'center':'classic',phase:practice?'practice':'fight',time:60,extra:0,elapsed:0,
   winner:-1,events:[],seed,shake:0,chain:0,fx:[],replays:0}
}
function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function emit(s,type,p,data={}){s.events.push({type,id:p.id,x:p.x,y:p.y,...data})}
const active=p=>!p.removed&&p.respawn<=0
function fresh(p,x){
 const score=p.score
 Object.assign(p,actor(p.id,x),{score})
}
function fall(s,p){
 const by=p.credit>0?s.all.find(a=>a.id===p.last):null
 if(s.phase==='extra')p.removed=true
 else {
   if(!s.practice){
     const scorer=by??p,delta=by?1:-1
     scorer.score+=delta
     emit(s,'score',scorer,{delta,victim:p.id,visibleRecipient:active(scorer)})
   }
   p.respawn=s.practice?.85:1.5
 }
 emit(s,'drop',p,{by:by?.id??-1})
 p.action=null;p.ghost=null;p.buffer={};p.ball=0;p.vx=p.vy=0
}
function decide(s,finalists){
 if(finalists.length===1){s.winner=finalists[0].id;s.phase='done';emit(s,'end',finalists[0]);return}
 s.phase='extra';s.extra=0;s.replays++
 s.all.forEach(p=>{p.removed=!finalists.includes(p);p.ghost=null;p.action=null;p.buffer={}})
 finalists.forEach((p,i)=>{fresh(p,410+380*i/(finalists.length-1));p.guard=.6;p.attackWait=.4})
 emit(s,'extra',finalists[0])
}
export function rules(s){
 if(s.phase==='fight'&&s.time<=0){
   const top=Math.max(...s.all.map(p=>p.score))
   decide(s,s.all.filter(p=>p.score===top))
 }else if(s.phase==='extra'){
   const left=s.all.filter(active)
   if(left.length===1)decide(s,left)
   if(left.length===0)decide(s,s.all.filter(p=>s.finalIds.includes(p.id)))
 }
 if(s.phase==='extra')s.finalIds=s.all.filter(active).map(p=>p.id)
}
// A hit pauses the participants first. Stun and protection count down only after the pause.
export function impact(s,a,b,kind,dir,power=0,owner=a.id){
 if(!active(b)||b.guard>0||b.stop>0||b.stun>0)return false
 const light=kind==='jab'||kind==='echo',relay=kind==='relay',hammer=kind==='hammer'
 const force=light?1:relay?1.12:hammer?1.73:1.24+.53*power
 const canceled=b.action&&(b.action.kind==='wind'||((b.action.kind==='belly'||b.action.kind==='hammer')&&!b.action.fired))?b.action.kind:null
 const oldSize=b.size
 const growth=b.size/100,burst=!!s.burst&&oldSize===100&&!relay
 const normalSpeed=(light?330:relay?375:hammer?622:420+power*216)*(1+1.52*growth)
 const speed=burst?Math.max(1780,normalSpeed):normalSpeed
 const freeze=light?.04:relay?.045:.07
 b.stop=freeze
 b.stun=light?.12:relay?.15:hammer?.25:.22
 if(kind!=='echo')a.stop=Math.max(a.stop,freeze)
 b.hits=b.combo>0?b.hits+1:1;b.combo=.8
 const escape=b.hits>=2
 b.guard=b.stun+(escape?.45:.055)
 if(escape){b.hits=0;b.combo=0}
 b.escape=escape
 b.vx=dir*speed;b.vy=burst?-98:-(light?161:236)*Math.sqrt(force)*(1+growth*.44)
 b.burstExit=null
 if(burst){
   const [l,r]=edges(s)
   // Pin the knockout line to the ledge at impact, so a shrinking stage
   // does not make an otherwise identical edge finish easier to rescue.
   b.burstExit={dir,x:dir>0?r+BURST_RINGOUT_MARGIN:l-BURST_RINGOUT_MARGIN}
   b.stamp=1.1
 }
 b.size=Math.min(100,b.size+(light?16:relay?18:hammer?31:Math.round(21+12*power)))
 b.ground=false;b.coyote=0;b.action=null;b.botCharge=0;b.hurt=.22;b.hitDir=dir
 b.last=owner;b.credit=3;b.spin=0;b.ball=!relay&&speed>=515?.48:0
 b.walk=0;b.land=0;b.rescueWait=.12+rand(s)*.2
 s.shake=Math.max(s.shake,light?2.5:5.5)
 emit(s,'hit',b,{by:owner,dir,kind,escape,power,burst,growth:b.size-oldSize,launchSpeed:speed})
 if(canceled)emit(s,'interrupt',b,{kind:canceled})
 return true
}
const timing={jab:[.105,.265],belly:[.08,.39],hammer:[.43,.75],dash:[0,.155],cloud:[0,.2],rescue:[0,.17]}
function swing(s,p,kind,dir,amount=0,origin=p){
 const dist=kind==='hammer'?172:kind==='echo'?182:kind==='belly'?92:96
 const height=kind==='hammer'?73:kind==='belly'?57:46
 let connected=false
 for(const b of s.all){
   if(b===p||!active(b))continue
   const d=(b.x-origin.x)*dir
   if(d< -3||d>dist+radius(b)-30+(kind==='hammer'?0:radius(p)-30)||Math.abs(origin.y-b.y)>height+radius(b)-30)continue
   if(impact(s,p,b,kind,dir,amount)){
     connected=true
     if(kind==='jab'||kind==='belly')p.action.reach=Math.min(p.action.reach??Infinity,(d-radius(b)*.79)*45/radius(p))
   }
 }
 emit(s,'swing',p,{x:origin.x,y:origin.y,dir,kind,connected})
}
function recover(s,p,cloud){
 p.ground=false;p.coyote=0;p.ball=0;p.spin=0;p.vy=cloud?-626:-495
 const [l,r]=edges(s)
 const inward=p.x<l+20?1:p.x>r-20?-1:p.dir
 p.dir=inward;p.vx=inward*(cloud?610:338);p.action={kind:cloud?'cloud':'rescue',t:0,dir:p.dir}
 if(!cloud)p.ready=false
 emit(s,'recover',p,{cloud})
}
function skill(s,p){
 const [l,r]=edges(s)
 if(p.id===3&&(p.ground||(p.x>=l&&p.x<=r)))return false
 p.cool=CAST[p.id].cool
 if(p.id===0){p.action={kind:'dash',t:0,dir:p.dir};p.vx=0;p.trail=.26}
 if(p.id===1)p.action={kind:'hammer',t:0,dir:p.dir}
 if(p.id===2)p.ghost={x:p.x,y:p.y,dir:p.dir,life:3,delay:-1}
 if(p.id===3)recover(s,p,true)
 emit(s,'skill',p);return true
}
// Inputs are edge-triggered. A short queue survives hit stop and the last moments of stun.
export function queue(p,key){
 if(!active(p))return
 if(key==='release'){if(p.action?.kind==='wind')p.action.release=true;else if(p.buffer.j)p.buffer.tap=true}
 else p.buffer[key]=.16
}
function act(s,p,input){
 const b=p.buffer,a=p.action
 if(a){
   a.t+=DT
   if(a.kind==='wind'){
     if((a.release||!input.held)&&a.t>=.055){
       if(a.t<CHARGE_START){
         p.action={kind:'jab',t:a.t<.075?a.t:.075,dir:a.dir,side:p.hand}
         p.prevHand=p.hand;p.hand*=-1
       }else p.action={kind:'belly',t:0,dir:a.dir,amount:chargePower(a.t),wind:a.t}
     }else if(!a.ready&&chargePower(a.t)===1){
       a.ready=true;emit(s,'charge-ready',p)
     }
   }else{
     const [at,end]=timing[a.kind]
     if(at&&!a.fired&&a.t>=at-1e-8){
       a.fired=true
       swing(s,p,a.kind,a.dir,a.amount)
       if(p.ghost&&p.ghost.delay===-1){p.ghost.delay=.48;p.ghost.dir=a.dir}
     }
     if(a.t>=end-1e-8)p.action=null
   }
 }
 if(!p.action&&!p.stun&&!p.stop){
   if(input.move)p.dir=Math.sign(input.move)
   if(b.jump>0&&(p.ground||p.coyote>0)){
     p.vy=-505;p.ground=false;p.coyote=0;p.land=0;b.jump=0;emit(s,'jump',p)
   }
   if(b.e>0&&!p.ground&&p.ready){recover(s,p,false);b.e=0}
   else if(b.q>0&&!p.cool&&skill(s,p)){b.q=0}
   else if(b.j>0){
     p.action={kind:'wind',t:0,dir:p.dir,release:!!b.tap,side:p.hand}
     b.j=0;b.tap=false
   }
 }
 for(const k of ['j','q','e','jump'])if(b[k]>0)b[k]=Math.max(0,b[k]-DT)
 if(!b.j)b.tap=false
}
function bot(s,p){
 const [l,r]=edges(s)
 if(p.x<l+2||p.x>r-2){
   if(!p.ground&&!p.stun&&p.rescueWait<=0&&(p.vy>0||p.x<l-49||p.x>r+49)){
     if(p.ready)queue(p,'e')
     else if(p.id===3&&!p.cool)queue(p,'q')
   }
   return {move:Math.sign(600-p.x),held:false}
 }
 p.think-=DT;p.attackWait-=DT;p.botCharge-=DT
 const decideNow=p.think<=0
 if(decideNow){
   p.think=.09+rand(s)*.1
   let best=Infinity
   for(const target of s.all){
     if(p===target||!active(target))continue
     const dist=Math.abs(target.x-p.x)+.56*Math.abs(target.y-p.y)+rand(s)*55+(target.guard>.17?135:0)
     if(dist<best){best=dist;p.botTarget=target.id}
   }
 }
 const t=s.all.find(a=>a.id===p.botTarget)
 if(!t||!active(t))return {move:Math.sign(600-p.x),held:false}
 const x=t.x-p.x,d=Math.abs(x),dir=Math.sign(x)||1
 let move=d>67?dir:d<46?-dir:0
 if(t.y>p.y+74&&p.ground&&d<92)move=p.x<600?1:-1
 if(decideNow&&!p.stun&&!p.action){
   const onLevel=Math.abs(t.y-p.y)<58
   if(p.ground&&(t.y<p.y-78&&d<190||rand(s)<.035))queue(p,'jump')
   if(d<186||onLevel)p.dir=dir
   if(s.phase!=='fight'||s.elapsed+1e-8>=firstBotAttackAt(p.id)){
     if(!p.cool&&((p.id===0&&d>183&&d<330)||(p.id===1&&onLevel&&d<144)||(p.id===2&&d<180))){
       queue(p,'q')
     }else if(onLevel&&d<94&&p.attackWait<=0&&t.guard<.14){
       queue(p,'j');p.botCharge=rand(s)<.34?.21+.38*rand(s):0
       p.attackWait=.42+.52*rand(s)
     }
   }
 }
 if(p.x<l+43&&move<0||p.x>r-43&&move>0)move=0
 return {move,held:p.botCharge>0}
}
// Only intentional walking is stopped. Inertia from a confirmed hit is never
// transferred by body contact; high-speed attack rebounds are handled in contacts().
function walkStep(s,p,dx){
 const dir=Math.sign(dx);let room=Math.abs(dx);
 if(!dir)return 0;
 for(const q of s.all){
   if(q===p||!active(q)||q.ball>0||q.stun>0||q.action?.kind==='dash')continue;
   const dy=Math.abs(q.y-p.y),gap=(q.x-p.x)*dir;
   if(dy>39||gap<0||(gap===0&&dir!==(p.id<q.id?1:-1)))continue;
   const space=Math.sqrt((radius(p)+radius(q))**2-dy**2);
   room=Math.min(room,Math.max(0,gap-space));
 }
 return room*dir;
}
function moveActor(s,p,dir,platforms){
 const a=p.action,k=a?.kind,was=p.ground,old=p.y
 const free=!p.stun
 const target=free?dir*(p.ground?305:268)*(k==='wind'?.36:k==='jab'?.62:k==='hammer'?.06:k==='belly'?.2:1):0
 p.walk+=(target-p.walk)*(1-Math.exp(-DT*(p.ground?32:18)))
 const walk=walkStep(s,p,p.walk*DT)
 let dx=walk+p.vx*DT
 if(k==='dash')dx=865*a.dir*DT
 if(k==='belly'&&a.t<.105)dx=DT*a.dir*(211+148*a.amount)*(a.fired&&a.reach!=null?.22:1)
 p.x+=dx;p.step+=Math.abs(walk)*.052
 p.vx*=Math.exp(-DT*(p.ground?8.3:free?3.25:1.12))
 if(p.ground&&!platforms.some(([l,r,y])=>p.x>=l&&p.x<=r&&p.y===y))p.ground=false
 if(!p.ground){
   p.vy+=1010*DT;p.y+=p.vy*DT
   if(p.vy>=0){
     const floor=platforms.find(([l,r,y])=>p.x>=l&&p.x<=r&&old<=y&&p.y>=y)
     if(floor){
       p.y=floor[2];p.vy=0;p.ground=true;p.ready=true;p.ball=0;p.spin=0;p.burstExit=null
       if(!was){p.land=.14;emit(s,'land',p)}
     }
   }
 }
 if(p.ground)p.coyote=.065
 if(p.ball>0)p.spin=p.hitDir*Math.PI*2*ease((.48-p.ball)/.31)
 else p.spin=0
 const exit=p.burstExit
 if(p.y>LIMIT||p.x< -35||p.x>W+35||(exit&&(p.x-exit.x)*exit.dir>=0))fall(s,p)
}
function contacts(s){
 for(let i=0;i<s.all.length;i++)for(let j=i+1;j<s.all.length;j++){
   let a=s.all[i],b=s.all[j]
   if(!active(a)||!active(b)||a.stop||b.stop)continue
   if(b.ball>a.ball)[a,b]=[b,a]
   const dx=b.x-a.x,dy=b.y-a.y,sign=Math.sign(dx)||1
   const overlap=radius(a)+radius(b)-Math.hypot(dx,dy)
   if(overlap<=0)continue
   if(a.ball>0&&a.vx*sign>190&&b.id!==a.last&&a.credit>0){
     if(impact(s,a,b,'relay',sign,0,a.last)){
       a.ball=0;a.spin=0;a.vx*=-.38;a.vy=-150;a.ground=false
       continue
     }
   }
 }
}
const timers=['guard','stun','combo','ball','hurt','stamp','land','cool','coyote','trail','credit','rescueWait']
export function step(s,input={move:0,held:false},auto=false){
 if(s.phase==='done')return
 s.elapsed+=DT;s.shake*=.91
 if(s.phase==='fight')s.time=Math.max(0,Math.round((s.time-DT)*1000)/1000)
 if(s.phase==='extra')s.extra+=DT
 const platforms=decks(s)
 if(s.pressure){
   const frame=Math.round(s.elapsed/DT)
   if(frame===60||frame===172||frame===228)queue(s.all[1],'j')
   if(frame===116)queue(s.all[2],'j')
   if(frame>=310)s.pressure=false
 }
 for(const p of s.all){
   p.frozen=p.stop>0
   if(p.frozen)p.stop=p.stop<=DT+1e-8?0:p.stop-DT
 }
 for(const p of s.all){
   if(p.removed)continue
   if(p.respawn>0){
     p.respawn=Math.max(0,p.respawn-DT)
     if(p.respawn<.00001){
       fresh(p,s.practice?[503,585,825,272][s.all.indexOf(p)]:487+75*p.id)
       if(!s.practice){p.y=258;p.ground=false;p.coyote=0;p.guard=1.12;p.attackWait=.58}
       emit(s,'spawn',p)
     }
     continue
   }
   if(p.frozen||p.stop>0)continue
   for(const k of timers)if(p[k]>0)p[k]=p[k]<=DT+1e-8?0:p[k]-DT
   if(!p.guard)p.escape=false
   p.anim+=DT
   if(p.ghost){
     const g=p.ghost;g.life-=DT
     if(g.delay>=0){g.delay-=DT;if(g.delay<=0){swing(s,p,'echo',g.dir,0,g);p.ghost=null}}
     else if(g.life<=0)p.ghost=null
   }
   const u=p.id===s.player&&!auto?input:s.practice?{move:0,held:false}:bot(s,p)
   act(s,p,u)
   if(!p.stop)moveActor(s,p,u.move||0,platforms)
 }
 contacts(s)
 rules(s)
}

export function startPressure(s){
 if(!s.practice)return
 s.all.forEach((p,i)=>fresh(p,[600,520,738,907][i]))
 s.elapsed=0;s.fx.length=0;s.events.length=0
 s.pressure=true
}
