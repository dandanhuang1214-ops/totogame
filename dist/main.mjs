import {FIELD,MODES,createDrill,tick,punch,skill,launch,jump} from './arena.mjs';
const $=q=>document.querySelector(q),canvas=$('canvas'),g=canvas.getContext('2d'),nav=$('#skills');
const W=1100,H=560,field=FIELD;
let qIndex=0,eIndex=3,s=createDrill(),keys=new Set(),last=0,label='';
const icons=MODES.map((m,i)=>{
 const b=document.createElement('button');b.type='button';b.style.setProperty('--gf',m.color);
 b.innerHTML='<span class="badge" aria-hidden="true">'+m.icon+'</span><span><b>'+m.name+'<span class="slot"></span></b><small>'+m.role+' · '+(i+1)+'</small></span>';
 b.onclick=()=>assign(i,'q');nav.append(b);return b;
});
function refresh(reset=false){
 const q=MODES[qIndex],e=MODES[eIndex];if(reset)s=createDrill(q.id);
 icons.forEach((b,j)=>{const isQ=j===qIndex,isE=j===eIndex;b.setAttribute('aria-pressed',String(isQ||isE));b.dataset.slot=isQ?'Q':isE?'E':'';b.querySelector('.slot').textContent=b.dataset.slot;});
 $('#cue').textContent='Q '+q.name+'　/　E '+e.name;
 $('#hint').textContent=q.hint+(e.id==='cloud'&&q.id!=='cloud'?' E 可在台外回弹。':'');
 $('#launch').hidden=!(q.id==='cloud'||e.id==='cloud');
 $('#cast').setAttribute('aria-label','施放 '+q.name+' Q');$('#alt').setAttribute('aria-label','施放 '+e.name+' E');
 canvas.dataset.drill=q.id;
}
function assign(i,slot){
 if(slot==='q'){if(i===eIndex)eIndex=qIndex;qIndex=i;refresh(true)}
 else {if(i===qIndex)qIndex=eIndex;eIndex=i;refresh(false)}
}
const usingCloud=()=>[qIndex,eIndex].some(i=>MODES[i].id==='cloud');
const fire=slot=>skill(s,MODES[slot==='q'?qIndex:eIndex].id);
$('#cast').onclick=()=>fire('q');$('#alt').onclick=()=>fire('e');$('#launch').onclick=()=>launch(s);$('#reset').onclick=()=>refresh(true);
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();if(k==='a'||k==='d'||e.code==='Space')e.preventDefault();
 if(k==='a'||k==='d'){keys.add(k);if(!s.p.out&&s.t>=s.lock&&s.t>=s.dash&&!s.cloud)s.p.face=k==='a'?-1:1;}
 if(e.repeat)return;
 const n=/^Digit([1-4])$/.exec(e.code);
 if(n){assign(Number(n[1])-1,e.shiftKey?'e':'q');return;}
 if(e.code==='Space')jump(s);
 if(k==='j')punch(s);
 if(k==='q'||k==='e')fire(k);
 if(k==='f'&&usingCloud())launch(s);
 if(k==='r')refresh(true);
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
function ellipse(ctx,x,y,rx,ry,fill,stroke='',line=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}}
function line(ctx,a,b,x,y,color,w=2){ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}

function buddy(a,detail=true,ghost=false){
 if(a.out)return;
 const drop=0,y=a.y,hurt=(a.flash||0)>0;
 g.save();g.translate(a.x,y);if(ghost)g.globalAlpha=.55;else if(drop>0)g.globalAlpha=1-drop*.37;
 ellipse(g,0,5,25,9,'#34272755');
 const side=a.face||1,squash=hurt ? .84 : 1;g.translate(0,-4);g.scale((1+((1-squash)*.55))*(1-drop*.16),squash*(1-drop*.16));
 ellipse(g,-13,-3,11,7,a.tint,'#453330',2.5);ellipse(g,13,-3,11,7,a.tint,'#453330',2.5);
 const col=g.createLinearGradient(0,-44,0,-3);col.addColorStop(0,hurt?'#fff2c4':a.tint);col.addColorStop(1,a.tint+'b8');
 ellipse(g,0,-24,28,23,col,'#423831',3.6);
 ellipse(g,-17,-20,5,3.4,'#f48d9977');ellipse(g,17,-20,5,3.4,'#f48d9977');
 ellipse(g,-9+4*side,-26,3.2,4.2,'#302830');ellipse(g,9+4*side,-26,3.2,4.2,'#302830');
 g.beginPath();g.moveTo(-2+2*side,-19);g.quadraticCurveTo(2+2*side,-16,6+2*side,-19);g.strokeStyle='#473337';g.lineWidth=1.7;g.stroke();
 if(a.label==='你'){g.save();g.rotate(-.15);ellipse(g,1,-43,24,6,'#eee1a6','#493c31',3);ellipse(g,-2,-47,13,8,'#f2cd80','#493c31',2);g.restore();}
 if(a.label==='布丁')ellipse(g,-10,-41,9,4,'#ffd99c','#5f4934',2);
 if(a.label==='芋圆'){g.beginPath();g.moveTo(-7,-41);g.quadraticCurveTo(-15,-59,5,-53);g.quadraticCurveTo(12,-46,-7,-41);g.fillStyle='#abe098';g.fill();g.lineWidth=2;g.strokeStyle='#4d6042';g.stroke()}
 if(a.label==='莓莓'){ellipse(g,9,-46,6,5,'#fae087','#704951',2)}
 g.restore();
 if(detail){
  const text=a.label;g.font='bold 15px system-ui';g.textAlign='center';
  g.strokeStyle='#23362e';g.lineWidth=4;g.strokeText(text,a.x,y+22);
  g.fillStyle=a.label==='你'?'#f9efa7':'#f5e5c9';g.fillText(text,a.x,y+22);
 }
}

const stage=document.createElement('canvas');stage.width=W;stage.height=H;const h=stage.getContext('2d');
function polygon(ctx,points,col){ctx.beginPath();for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);ctx.closePath();ctx.fillStyle=col;ctx.fill();}
function deck(x,r,y,small=false){
 const d=small?16:55;
 polygon(h,[[x-9,y-5],[r+9,y-5],[r,y+d],[x,y+d]],'#48372f');
 const warm=h.createLinearGradient(0,y,0,y+d);warm.addColorStop(0,'#b67347');warm.addColorStop(1,'#80513a');
 h.fillStyle=warm;h.fillRect(x,y,r-x,d-4);
 h.fillStyle='#e3b97e';h.fillRect(x-7,y-5,r-x+14,8);
 line(h,x,y+8,r,y+8,'#f3c891',2);line(h,x,y+4,r,y+4,'#85503a',3);
 for(let a=x+19;a<r;a+=42){line(h,a,y+10,a,y+d-5,'#6d4734a0',2);ellipse(h,a-7,y+12,2.1,2.1,'#573e33');if(!small)line(h,a+5,y+18,a+27,y+23,'#edb1794a',1.6)}
}
function paintStage(){
 const sky=h.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#2b5b59');sky.addColorStop(.50,'#64947f');sky.addColorStop(1,'#293d3d');h.fillStyle=sky;h.fillRect(0,0,W,H);
 ellipse(h,790,142,102,102,'#d7c78ba1');
 for(const [x,y,w] of [[105,132,131],[469,104,114],[911,191,80]]){
  const c='#eff4c329';ellipse(h,x,y,w,6,c);ellipse(h,x+24,y-11,w*.49,8,c);ellipse(h,x-31,y+7,w*.37,5,c);
 }
 polygon(h,[[0,303],[90,243],[160,277],[256,182],[384,297],[467,251],[565,314],[677,223],[758,271],[835,235],[968,293],[1100,223],[1100,560],[0,560]],'#426f63');
 polygon(h,[[0,354],[110,301],[182,330],[269,293],[367,348],[495,305],[585,353],[700,294],[825,344],[945,310],[1100,356],[1100,560],[0,560]],'#315752');
 const fog=h.createLinearGradient(0,385,0,H);fog.addColorStop(0,'#486b5d00');fog.addColorStop(1,'#273838');h.fillStyle=fog;h.fillRect(0,385,W,H-385);
 for(const x of [28,73,1042,1080])for(const y of [340,377,450,495]){
  line(h,x,y,x+3,y-12,'#9eae7458',2);line(h,x,y,x-6,y-8,'#aac38450',2);
 }
 h.beginPath();h.moveTo(122,272);h.quadraticCurveTo(540,325,978,270);h.strokeStyle='#614941';h.lineWidth=3;h.stroke();
 for(let i=0;i<17;i++){let x=145+i*50,y=271+22*Math.sin(Math.PI*(i+1)/18);polygon(h,[[x,y],[x+17,y+1],[x+8,y+16]],['#f0bc79','#99d6b7','#cc91a1'][i%3]);}
 for(const x of [118,981]){line(h,x,404,x,242,'#573f34',9);line(h,x-2,398,x-2,246,'#d39f64',2);ellipse(h,x,242,6,8,'#e6b67d','#5f4636',2);}
 for(const [l,r,y] of field.shelves)deck(l,r,y,true);
 deck(field.left,field.right,field.floor);
 for(const x of [143,324,550,776,958]){
  polygon(h,[[x-10,454],[x+10,454],[x+20,560],[x-17,560]],'#483b34');
  line(h,x-7,457,x-10,559,'#9e734e',4);
 }
 line(h,113,452,985,452,'#643f34',5);
 h.textAlign='center';h.font='900 14px system-ui';h.fillStyle='#f4d5a1';h.fillText('坨　坨　长　台',550,440);
}
paintStage();
function sweep(x,y,face,r,opacity,kind){
 g.save();g.translate(x,y-21);g.scale(face,1);
 g.beginPath();g.moveTo(0,0);g.ellipse(0,0,r,Math.min(r*.39,61),0,-.93,.90);g.closePath();
 g.fillStyle=kind==='echo'?'#d7aafb90':kind==='hammer'?'#ffbc649a':'#fff0b870';g.globalAlpha=opacity;
 g.fill();g.lineWidth=3;g.strokeStyle=kind==='echo'?'#eed6ff':'#fff4cb';g.stroke();g.restore();
}
function effect(f){
 const t=1-f.life/f.total;g.save();g.globalAlpha=1-t*.82;
 const {x,y,face}=f;
 if(f.type==='hammer'||f.type==='echo'||f.type==='punch')sweep(x,y,face,(f.type==='hammer'?177:f.type==='echo'?107:88)*(.62+.38*t),1-t*.80,f.type);
 else if(f.type==='spring'){for(let k=0;k<9;k++)ellipse(g,x+face*k*15*(.55+t),y-16,13-k*.9,4,'#a0ffda');}
 else if(f.type==='cloud'){for(let k=0;k<7;k++)ellipse(g,x+face*k*6*t-20*t,y+Math.sin(k*1.5)*t*27,11+t*10,7+t*6,'#e3fbff','#9ed9e5',1.4);}
 else if(f.type==='hit'){
  for(let k=0;k<6;k++){const a=k*1.047,r=16+28*t;line(g,x+r*Math.cos(a),y-21+r*Math.sin(a),x+(r+8)*Math.cos(a),y-21+(r+8)*Math.sin(a),'#fff0a5',4)}
 }else ellipse(g,x,y,7+t*30,3+t*8,'','#effdcc',3);
 g.restore();
}
function frame(ms){
 const dt=last?Math.min(.034,(ms-last)/1e3):0;last=ms;
 tick(s,dt,Number(keys.has('d'))-Number(keys.has('a')));
 if(s.notice!==label){label=s.notice;$('#state').textContent=label}
 canvas.dataset.grounded=String(s.p.ground);
 canvas.dataset.facing=s.p.face===1?'right':'left';
 g.clearRect(0,0,W,H);g.drawImage(stage,0,0);
 if(s.wind){
  const t=1-(s.wind.at-s.t)/.46;sweep(s.p.x,s.p.y,s.wind.face,177,.31,'hammer');sweep(s.p.x,s.p.y,s.wind.face,177*Math.max(.12,t),.83,'hammer');
 }
 if(s.ghost)buddy({...s.ghost,tint:'#d5a7ef',label:'残影'},false,true);
 for(const a of [...s.d,s.p])buddy(a);
 s.effects.forEach(effect);
 if(!s.p.out){
  const p=s.p,a=p.face;line(g,p.x+33*a,p.y-22,p.x+44*a,p.y-22,MODES[qIndex].color,4);
  if(!p.ground&&(p.x<field.left||p.x>field.right)&&usingCloud()&&!s.cloud){
   g.textAlign='center';g.font='900 19px system-ui';g.strokeStyle='#22433e';g.lineWidth=4;const hint=(MODES[qIndex].id==='cloud'?'Q':'E')+' 回弹';
   g.strokeText(hint,p.x,p.y-65);g.fillStyle='#daf9ff';g.fillText(hint,p.x,p.y-65);
  }
 }
 requestAnimationFrame(frame);
}
refresh(true);requestAnimationFrame(frame);
