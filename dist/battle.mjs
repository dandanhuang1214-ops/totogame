import {strikeStyle,strikeVoices} from './strike-feel.mjs'
import {match,step,DT,CAST,queue,edges,chargePower,W,H,OPENING_CUE,startPressure} from './match.mjs'
import {backdrop,scenery,mascot,ring} from './paint.mjs'
import {edgeCue} from './edge-cue.mjs'
import {startRecoveryDrill,drillEvent,drillText} from './recovery-lab.mjs'
const $=s=>document.getElementById(s),world=$('world'),c=world.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const home=backdrop(true),arena=backdrop(false)
let chosen=0,s=null,paused=false,slow=false,count=0,carry=0,last=0,clock=0,banner=0,saying='',message=0
let muted=false,ac=null,recovery=null,nextSide=1
try{muted=localStorage.getItem('toto-sound')==='off'}catch{}
const held=new Map(),touch=new Map()
const qName=()=>CAST[chosen].skill
function unlock(){
 if(muted)return
 try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
function tone(hz,end,length,vol=.06,wave='sine',delay=0){
 if(!ac||muted||ac.state!=='running')return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+length)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+length)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+length+.02)
}
function pop(){tone(426,721,.11,.06)}
function audioLabel(){
 $('audio').setAttribute('aria-label',muted?'打开音效':'关闭音效')
 $('audio').querySelector('use').setAttribute('href',muted?'#mute':'#sound')
}
function mute(){
 muted=!muted;unlock();audioLabel();pop()
 try{localStorage.setItem('toto-sound',muted?'off':'on')}catch{}
}
$('audio').onclick=mute;audioLabel()
const names=CAST.map((b,i)=>{
 const btn=document.createElement('button');btn.className='pick';btn.style.setProperty('--tint',b.light)
 btn.innerHTML='<canvas width="440" height="454" aria-hidden="true"></canvas><strong>'+b.name+'</strong><small>'+b.skill+'</small>'
 btn.onclick=()=>{unlock();select(i);pop()};$('cast').append(btn)
 return {btn,ctx:btn.querySelector('canvas').getContext('2d')}
})
function select(i){
 chosen=i
 names.forEach(({btn},j)=>btn.setAttribute('aria-pressed',String(i===j)))
 $('info').innerHTML='<b>Q　'+qName()+'</b>'+CAST[i].info
}
select(0)
const buildStamp=document.querySelector('meta[name="build-sha"]')?.content??''
if(/^[0-9a-f]{7}$/.test(buildStamp))$('buildStamp').textContent=' · '+buildStamp
function lineup(time){
 names.forEach(({btn,ctx},i)=>{
   const selected=chosen===i
   const t=reduced?.25:time
   ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,220,227)
   if(selected){
     const g=ctx.createRadialGradient(110,146,10,110,146,105)
     g.addColorStop(0,'#fff4a68c');g.addColorStop(1,'#fff5af00');ctx.fillStyle=g;ctx.fillRect(0,0,220,225)
     ctx.beginPath();ctx.ellipse(110,211,89,12,0,0,Math.PI*2);ctx.fillStyle='#ffe16177';ctx.fill()
     ctx.strokeStyle='#ffed86';ctx.lineWidth=3;ctx.stroke()
     const y=11+4*Math.sin(t*4),offset=i===1||i===2?52:0
     ctx.save()
     ctx.translate((i===1?-offset:offset),offset*.65)
     ctx.beginPath();ctx.moveTo(94,y+1);ctx.lineTo(126,y+1);ctx.lineTo(110,y+19);ctx.closePath()
     ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#302637';ctx.stroke();ctx.fillStyle='#ffdf4f';ctx.fill()
     ctx.restore()
   }
   mascot(ctx,i,110,212,selected?1.55:btn.matches(':hover')?1.41:1.32,t,selected,i<2?1:-1)
 })
}
function size(){
 const w=innerWidth,h=innerHeight,ratio=Math.min(2,window.devicePixelRatio||1,2560/w)
 world.width=Math.round(w*ratio);world.height=Math.round(h*ratio)
 if(paused)draw()
}
window.addEventListener('resize',size);size()
function draw(){
 const w=world.width,h=world.height
 // Limit foreground distortion on tall screens, cropping only the backdrop.
 const bg=Math.max(w,h*1.56)
 c.setTransform(bg/W,0,0,h/H,(w-bg)*.5,0)
 scenery(c,s?arena:home,reduced?1:clock,!s)
 if(!s){lineup(clock);return}
 const z=Math.min(w/W,h/H)
 c.setTransform(z,0,0,z,(w-z*W)/2,(h-z*H)/2)
 ring(c,s,!reduced,!s.practice&&s.phase==='fight'&&(count>0||s.elapsed<OPENING_CUE))
}
function icon(id){
 const portrait=document.createElement('canvas')
 portrait.width=150;portrait.height=142
 mascot(portrait.getContext('2d'),id,75,137,1.2,.5,false,id<2?1:-1,true)
 return portrait
}
let stats=[]
function scoreboard(){
 $('scores').replaceChildren()
 stats=CAST.map((b,i)=>{
   if(i===2){const time=document.createElement('div');time.id='time';$('scores').append(time)}
   const el=document.createElement('div');el.className='stat'+(chosen===i?' me':'')
   el.innerHTML='<div><span>'+b.name+(chosen===i?' · 你':'')+'</span><small></small><i></i></div><b></b>'
   el.prepend(icon(i));$('scores').append(el);el.style.setProperty('--bar',b.color)
   return {el,score:el.querySelector('b'),percent:el.querySelector('small'),size:-1}
 })
}
function write(el,msg){if(el.textContent!==String(msg))el.textContent=msg}
function describe(p){
 const a=p.action
 if(p.respawn)return '掉落 · 等待回场'
 if(p.stop>0)return '命中停顿 '+Math.round(p.stop*1000)+' ms'
 if(p.stun>0)return '受击僵直 '+Math.round(p.stun*1000)+' ms'
 if(a?.kind==='wind')return a.ready?'满蓄 · 松开 J':chargePower(a.t)===0?'预备':'收腹蓄力 '+Math.min(99,Math.round(chargePower(a.t)*100))+'%'
 if(a?.kind==='jab')return a.side===1?'左拳':'右拳'
 if(a?.kind==='belly')return '肚顶'
 if(a)return a.kind==='rescue'?'空中回台':qName()
 if(p.ghost)return '残影就绪'
 if(!p.ground)return p.vy<0?'起跳':'下落'
 return Math.abs(p.walk)>40?'移动':'待机'
}
function hud(){
 const hero=s.all[0],time=$('time')
 const warning=count>0||s.practice?null:edgeCue(s,hero),cue=$('edgeCue')
 cue.hidden=!warning
 if(warning){
   cue.dataset.mode=warning.mode
   write(cue,warning.pos+'　·　'+warning.tip)
 }
 for(const p of s.all){
   const m=stats[p.id]
   write(m.score,p.score);write(m.percent,p.removed?'出局':p.respawn?Math.ceil(p.respawn*10)/10+'s':p.size+'%')
   if(p.size!==m.size){m.el.style.setProperty('--fill',p.size+'%');m.size=p.size}
   m.el.classList.toggle('out',p.removed||!!p.respawn)
   const recent=s.fx.findLast(e=>e.type==='score'&&e.id===p.id)
   m.el.classList.toggle('gain',(recent?.delta??0)>0)
   m.el.classList.toggle('loss',(recent?.delta??0)<0)
 }
 const extra=s.phase==='extra'
 time.className=s.practice||extra?'words':s.time<=10?'end':''
 write(time,s.practice?'练习':extra?'加时':Math.ceil(s.time))
 const skill=hero.cool>0?(Math.ceil(hero.cool*10)/10).toFixed(1)+'s':qName()
 const e=hero.ready?'空中回台':'已使用'
 const qbutton=document.querySelector('[data-key="q"]')
 write(qbutton,skill)
 if($('qkey').dataset.txt!==skill){$('qkey').innerHTML='<kbd>Q</kbd> '+skill;$('qkey').dataset.txt=skill}
 if($('ekey').dataset.txt!==e){$('ekey').innerHTML='<kbd>E</kbd> '+e;$('ekey').dataset.txt=e}
 if(s.practice){
   const dummy=s.all[1],target=dummy.stop?'顿帧':dummy.stun?'僵直 '+Math.round(dummy.stun*1000)+'ms':dummy.escape?'保护中':dummy.respawn?'回场中':'自由'
   const protection=hero.escape&&hero.guard>0?(hero.stun?'随后保护 ':'保护 ')+Math.round((hero.guard-hero.stun)*1000)+'ms':''
   const status=describe(hero),feedback=protection||(message>0?saying:CAST[dummy.id].name+' '+target)
   write($('labState'),recovery?drillText(recovery,count):feedback.startsWith(status)?feedback:status+'　·　'+feedback)
 }
 let call=count>0?String(Math.ceil(count)):hero.removed?'加时观战':hero.respawn?'回场 '+(Math.ceil(hero.respawn*10)/10).toFixed(1)+'s':banner>0&&!recovery?'开打！':''
 $('call').classList.toggle('small',hero.removed||!!hero.respawn);write($('call'),call)
 write($('news'),s.practice?'':message>0?saying:extra?'加时决战 · 掉落即出局':s.time<=10?'台面正在收缩！':'')
}
function tell(str,d=1.5){message=d;saying=str}
function events(){
 for(const e of s.events){
   if(e.type==='hit'){
     const {shape,life}=strikeStyle(e.kind,e.power)
     s.fx.push({...e,age:0,life,shape,still:reduced})
   }else if(['swing','interrupt','jump','land','drop'].includes(e.type)){
     s.fx.push({...e,age:0,life:e.type==='drop'?.65:e.type==='interrupt'?.56:.24})
   }
   if(e.type==='score'){
     const previous=s.fx.findLast(f=>f.type==='score'&&f.id===e.id&&Math.sign(f.delta)===e.delta&&f.age<.25)
     if(previous){previous.delta+=e.delta;previous.age=0}
     else s.fx.push({...e,age:0,life:.82,still:reduced})
     if(e.id===chosen&&e.delta>0){tone(620,720,.077,.05,'triangle');tone(850,970,.15,.056,'sine',.068)}
     continue
   }
   const me=e.id===chosen
   const phase=recovery?.phase
   drillEvent(recovery,e)
   if(phase==='flight'&&recovery.phase==='landed'){
     tone(554,660,.11,.063,'triangle');tone(820,960,.18,.06,'sine',.075)
   }
   if(e.type==='charge-ready'&&me){
     tone(660,740,.066,.038,'triangle');tone(880,990,.09,.050,'sine',.055)
   }
   if(e.type==='hit'&&e.kind==='belly'&&e.power>=.62&&!reduced){
     s.fx.push({...e,type:'launch-streak',age:0,life:.32})
   }
   if(e.type==='interrupt'&&me){tell('蓄力被打断',.9);tone(285,155,.11,.045,'triangle')}
   if(e.type==='hit'){
     if(e.burst){
       if(me||e.by===chosen)s.fx.push({...e,type:'burst-card',age:0,life:.58})
       if(!reduced)s.fx.push({...e,type:'launch-streak',age:0,life:.33})
       tone(190,52,.19,.13,'triangle')
     }
     const vol=me||e.by===chosen?.15:.046
     for(const [start,end,len,gain,wave,delay] of strikeVoices(e.kind,e.power))tone(start,end,len,vol*gain,wave,delay)
     if(!s.practice&&e.by===chosen&&e.kind==='belly'&&e.power===1)tell('满蓄击飞！',.60)
     if(s.practice&&e.by===chosen){
       const a=s.all[0]
       const move=e.kind==='jab'?(a.prevHand===1?'左拳':'右拳'):e.kind==='belly'?'肚顶':e.kind==='relay'?'连撞':e.kind==='echo'?'残影补拳':qName()
       const stun=e.kind==='jab'||e.kind==='echo'?120:e.kind==='relay'?150:e.kind==='hammer'?250:220
       tell(e.kind==='belly'?move+' · 蓄力 '+Math.round(e.power*100)+'% · 膨胀 +'+e.growth+' · '+(e.power===1?'满蓄击飞':'击退'):move+' · 僵直 '+stun+'ms'+(e.escape?' · 保护 450ms':''),1.1)
     }else if(e.escape&&me)tell('连击保护 · 可脱身',.64)
     if(e.burst)tell('100%！'+CAST[e.id].name+' 被打飞',.95)
   }
   if(e.type==='swing'&&me&&!e.connected){tone(410,86,.12,.04,'triangle');if(s.practice)tell('挥空',.68)}
   if(e.type==='swing'&&e.kind==='hammer')tone(440,135,.115,me?.072:.029,'sine')
   if(e.type==='skill'&&me&&chosen!==1)tone(260,630,.22,.08,'triangle')
   if(e.type==='jump'&&me)tone(266,555,.14,.04)
   if(e.type==='recover'&&me)tone(214,820,.21,.09)
   if(e.type==='drop'){
     tone(400,78,.34,.09,'triangle')
     const who=CAST[e.id].name
     tell(s.phase==='extra'?who+' 出局':s.practice?who+' 掉落':e.by>=0?CAST[e.by].name+' 击落 '+who+'　+1':who+' 失足　−1',1.55)
   }
   if(e.type==='extra'){tell('同分加时 · 最后留在台上的获胜',2);tone(261,520,.38,.11)}
 }
 s.events.length=0
}
function clearKeys(){
 held.clear();touch.clear()
 document.querySelectorAll('#touch button').forEach(b=>b.classList.remove('down'))
 if(s)s.all[0].buffer={}
}
function display(id,on){$(id).hidden=!on}
function start(practice=false){
 unlock();pop();clearKeys()
 recovery=null;s=match(chosen,practice,undefined,$('arenaMap').value,$('burstMode').checked);count=practice?0:3;banner=0;carry=0;message=0;paused=false;slow=false
 $('speed').classList.remove('active');$('speed').textContent='慢放 ×¼'
 for(const id of ['lobby','tools','overlay'])display(id,false)
 display('hud',true);display('lab',practice);display('labState',practice);display('burstTarget',practice&&s.burst)
 if(practice)tell(s.layout==='center'?'中央跳台：按 T 进入夹击站位，再按空格向上撤':'轻点 J 出拳 · 按到金圈再松开 · T 试打断',4)
 scoreboard();hud();last=performance.now();document.activeElement?.blur()
}
function homeScreen(){
 clearKeys();s=null;recovery=null;nextSide=1;paused=false;carry=0;display('overlay',false);display('hud',false)
 display('lobby',true);display('tools',true);select(chosen)
}
function dialog(title,html,actions){
 clearKeys();paused=true
 $('dialogTitle').textContent=title;$('content').innerHTML=html;$('actions').replaceChildren()
 actions.forEach(([name,action])=>{
   const button=document.createElement('button');button.textContent=name
   button.onclick=()=>{unlock();pop();action()};$('actions').append(button)
 })
 display('overlay',true);$('actions').firstElementChild.focus({preventScroll:true})
}
function resume(){display('overlay',false);paused=false;last=performance.now()}
const how='<p><b>60 秒抢分</b>　击落对手得 1 分。离台后掉到下界才算出局，1.5 秒后回场。掉落前 3 秒内最后击中你的对手得分，连撞算发起者的。自己失足扣 1 分。</p>'+
 '<p><b>A / D</b> 移动，<b>空格</b> 跳跃。轻点 <b>J</b> 交替出拳，长按后松开用肚子顶。受击膨胀，越大越容易飞。短时间连挨两下，僵直结束后保护 0.45 秒。</p>'+
 '<p><b>Q</b> 专属技能，<b>E</b> 空中回台，落地恢复一次。莓莓在台外还能按 Q 再弹一次。按 <b>Esc</b> 暂停。</p>'+
 '<p>最后 10 秒台面收缩。最高分并列就加时，最后留在台上的坨坨获胜。</p>'
function help(){dialog('玩法',how+'<p><a href="./training.html">打开经典四技能训练场</a></p>',[['知道了',resume]])}
function pause(){
 if(!s||paused||s.phase==='done')return
 dialog(s.practice?'练习暂停':'对战暂停',s.practice?'<p>R 恢复自由练习，F 练习贴边回台（左右轮换），V 切换慢放，1–4 切换角色。</p><p>按 T 让陪练轮流出拳。第二击僵直结束后有 0.45 秒保护，空中按 E 可脱身。肚顶蓄得越久，击退越远，膨胀增量也越高；出手前受击会被打断。轻拳僵直 120 毫秒，肚顶 220 毫秒，大摆锤 250 毫秒。</p><p><a href="./training.html">经典四技能训练场</a></p>':how,
   [['继续',resume],['选角',homeScreen],[muted?'打开音效':'关闭音效',()=>{mute();resume()}]])
}
function end(){
 const win=s.winner===chosen
 ;(win?[392,494,587,784]:[392,330,262]).forEach((hz,i)=>tone(hz,hz,.29,.09,'triangle',i*.108))
 const ranking=s.all.slice().sort((a,b)=>Number(b.id===s.winner)-Number(a.id===s.winner)||b.score-a.score)
 dialog(win?'你赢了！':CAST[s.winner].name+' 获胜',s.replays?'<p>同分加时 · 最后留在台上的获胜</p>':'<p>时间到 · 最终积分</p>',[['再来一局',()=>start()],['更换角色',homeScreen]])
 ranking.forEach((p,i)=>{
   const row=document.createElement('div');row.className='result'+(p.id===chosen?' you':'')
   const rank=i&&ranking[i-1].score===p.score&&ranking[i-1].id!==s.winner?'=':i+1
   row.innerHTML='<strong>'+rank+'</strong><span></span><strong>'+CAST[p.id].name+(p.id===chosen?' · 你':'')+'</strong><b>'+p.score+' 分</b>'
   row.children[1].append(icon(p.id));$('content').append(row)
 })
}
function reset(){
 const keep=slow;start(true);if(keep)changeSpeed()
}
function launch(){
 reset();recovery=startRecoveryDrill(s,nextSide)
 nextSide=-nextSide
 count=1.15;banner=0;hud()
}
function changeSpeed(){
 slow=!slow;$('speed').classList.toggle('active',slow);$('speed').textContent=slow?'恢复 ×1':'慢放 ×¼'
}
$('battle').onclick=()=>start();$('practice').onclick=()=>start(true);$('help').onclick=help
$('pauseBtn').onclick=pause;$('restart').onclick=reset;$('launch').onclick=launch;$('speed').onclick=changeSpeed
function pressure(){
 reset();startPressure(s)
 tell(s.layout==='center'?'两侧轮流出拳 · 按空格跳上中台':'两侧轮流出拳 · 试试按 E 脱身',1.42)
}
$('pressure').onclick=pressure
function setupBurstTarget(){
 if(!s?.practice||!s.burst)return
 reset()
 const [p,b,c,d]=s.all,[,right]=edges(s)
 Object.assign(p,{x:right-107,dir:1})
 Object.assign(b,{x:right-22,dir:-1,size:100})
 c.removed=d.removed=true
 tell('陪练已站到台边 · 点 J 试试击落',3)
}
$('burstTarget').onclick=setupBurstTarget
const controls={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',KeyJ:'j',KeyE:'e',KeyQ:'q'}
function press(k,token){
 if(!s||paused||count>0||s.phase==='done'||!k)return
 held.set(token,k)
 if(!['left','right'].includes(k))queue(s.all[0],k)
}
function release(token){
 const k=held.get(token);held.delete(token)
 if(k==='j'&&s&&!paused)queue(s.all[0],'release')
}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 const code=e.code
 if(paused){
   if(code==='Escape'&&s?.phase!=='done'){e.preventDefault();resume()}
   if(code==='Tab'){const list=[...$('overlay').querySelectorAll('a,button')];e.preventDefault();list[(list.indexOf(document.activeElement)+(e.shiftKey?-1:1)+list.length)%list.length].focus()}
   return
 }
 if(code==='Escape'||code==='KeyP'){if(!e.repeat)pause();return}
 const digit=/^Digit([1-4])$/.exec(code)
 if(!s){
   if(digit)select(+digit[1]-1)
   if(code==='ArrowLeft'||code==='ArrowRight')select((chosen+(code==='ArrowLeft'?3:1))%4)
   if(code==='Enter'&&!e.repeat&&document.activeElement===document.body)start()
   return
 }
 if(controls[code])e.preventDefault()
 if(e.repeat)return
 if(s.practice){
   if(code==='KeyR')reset()
   if(code==='KeyV')changeSpeed()
   if(code==='KeyF')launch()
   if(code==='KeyT')pressure()
   if(code==='KeyB')setupBurstTarget()
   if(digit){select(+digit[1]-1);reset()}
 }
 press(controls[code],code)
})
window.addEventListener('keyup',e=>release(e.code))
for(const btn of document.querySelectorAll('[data-key]')){
 btn.addEventListener('pointerdown',e=>{
   e.preventDefault();btn.setPointerCapture(e.pointerId);btn.classList.add('down')
   touch.set(e.pointerId,btn);press(btn.dataset.key,e.pointerId)
 })
 const up=e=>{release(e.pointerId);touch.delete(e.pointerId);btn.classList.remove('down')}
 for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,up)
}
window.addEventListener('blur',()=>{clearKeys();if(s)pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s)pause();last=performance.now()})
function loop(ms){
 const dt=last?Math.max(0,Math.min((ms-last)/1000,.12)):0;last=ms
 if(!paused){
   clock+=dt
   if(s){
     if(count>0){
       const prev=Math.ceil(count);count=Math.max(0,count-dt)
       if(prev!==Math.ceil(count))tone(count?420:820,count?420:960,.16,.09)
       if(!count)banner=.42
     }else{
       const keys=[...held.values()]
       const input={move:Number(keys.includes('right'))-Number(keys.includes('left')),held:keys.includes('j')}
       carry+=dt*(slow?.25:1)
       while(carry>=DT&&s.phase!=='done'){
         step(s,input);carry-=DT;message-=DT;banner-=DT
         for(const e of s.fx)e.age+=DT
         if(s.fx.length)s.fx=s.fx.filter(e=>e.age<e.life)
         events()
       }
       if(s.phase==='done')end()
     }
     hud()
   }
   draw()
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
