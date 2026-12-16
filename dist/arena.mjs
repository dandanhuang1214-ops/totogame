export const FIELD={left:100,right:1000,floor:406,lose:550,shelves:[[236,389,331],[712,863,331]]};
export const MODES=[
 {id:'spring',name:'弹簧冲',icon:'≫',color:'#75ecdb',role:'抢位置',hint:'沿面向短冲，不伤人。按 A / D 转向后再施放。'},
 {id:'hammer',name:'大摆锤',icon:'◒',color:'#ffd073',role:'蓄力击退',hint:'先亮出范围，再扫向正前方。蓄力开始时锁方向。'},
 {id:'ghost',name:'影子坨',icon:'◈',color:'#d9adee',role:'延迟补拳',hint:'先施放留下残影，再按 J。残影从原地晚半拍补拳。'},
 {id:'cloud',name:'回弹云',icon:'☁',color:'#ace4ff',role:'台外自救',hint:'F 模拟飞出台边，随后按装有回弹云的键救回来。'}
];
const {left,right,floor,lose,shelves}=FIELD;
const platform=[...shelves,[left,right,floor]];
const actor=(x,tint,label)=>({x,y:floor,vx:0,vy:0,face:1,tint,label,flash:0,ground:true,out:false});
const inside=x=>x>=left&&x<=right;
const notice=(s,t)=>{s.notice=t};
const mark=(s,type,a,life)=>s.effects.push({type,x:a.x,y:a.y,face:a.face,life,total:life});
export function createDrill(mode='spring'){
 return {mode,t:0,p:actor(mode==='cloud'?932:422,'#62dbc3','你'),
  d:[actor(mode==='spring'?568:mode==='ghost'?468:544,'#ffc277','布丁'),actor(755,'#c5a5f7','芋圆'),actor(207,'#ef9eb4','莓莓')],
  note:'',notice:'准备就绪',effects:[],lock:0,next:{},nextPunch:0,dash:0,dashFace:1,wind:null,ghost:null,cloud:false};
}
export function jump(s){
 const p=s.p;if(!p.ground||p.out||s.t<s.lock||s.t<s.dash)return false;
 p.ground=false;p.vy=-350;mark(s,'jump',p,.28);notice(s,'起跳');return true;
}
function strike(s,o,range,height,speed,lift){
 let count=0;
 for(const d of s.d){
  const gap=(d.x-o.x)*o.face;if(d.out||gap<6||gap>range||Math.abs(d.y-o.y)>height)continue;
  d.vx=o.face*speed;d.vy=-lift;d.ground=false;d.flash=.24;count++;mark(s,'hit',d,.32);
 }
 return count>0;
}
export function punch(s){
 if(s.p.out||s.t<s.nextPunch||s.t<s.lock||s.t<s.dash||s.cloud&&s.p.vy<0)return false;
 s.nextPunch=s.t+.32;const p=s.p;
 mark(s,'punch',p,.23);const hit=strike(s,p,88,46,214,89);
 if(s.ghost&&!s.ghost.follow){s.ghost.follow={at:s.t+.52,face:p.face};notice(s,hit?'普攻命中，残影随后补拳':'普攻挥空，残影随后补拳');}
 else notice(s,hit?'普攻命中':'普攻挥空');
 return true;
}
export function launch(s){
 if(s.p.out||!s.p.ground)return false;
 const side=s.p.x<(left+right)/2&&s.mode==='cloud'?-1:1;
 Object.assign(s.p,{x:side>0?right+27:left-27,y:floor-57,vx:side*61,vy:-105,face:-side,ground:false});
 s.dash=0;s.wind=null;s.lock=0;mark(s,'launch',s.p,.34);notice(s,'飞出台边！用回弹云救场');return true;
}
export function skill(s,id=s.mode){
 const p=s.p;
 if(id==='cloud'){
  if(p.out||p.ground||inside(p.x)||s.cloud||p.y>=lose-13){notice(s,p.out?'落台了，按 R 重试':s.cloud?'正在回弹':'回弹云只能在台外用，按 F 可演练');return false}
  s.cloud=true;s.dash=0;s.wind=null;s.lock=0;
  p.face=p.x<(left+right)/2?1:-1;p.vx=p.face*443;p.vy=-360;
  mark(s,'cloud',p,.70);notice(s,'回弹中…');return true;
 }
 if(p.out||s.t<(s.next[id]??0)||s.t<s.lock||s.t<s.dash||s.cloud)return false;
 if(id==='spring'){
  s.next[id]=s.t+.86;s.dash=s.t+.18;s.dashFace=p.face;mark(s,'spring',p,.36);notice(s,'弹簧冲：只位移，不击退');
 }else if(id==='hammer'){
  s.next[id]=s.t+1.5;s.lock=s.t+.70;s.wind={at:s.t+.46,face:p.face};notice(s,'摆锤蓄力：面向锁定');
 }else if(id==='ghost'){
  s.next[id]=s.t+2.0;s.ghost={x:p.x,y:p.y,face:p.face,until:s.t+3,follow:null};
  mark(s,'ghost',p,.32);notice(s,'残影已留下，按 J 出拳');
 }else return false;
 return true;
}
function physics(a,dt){
 const old=a.y;
 a.x+=a.vx*dt;a.vx*=Math.exp(-dt*(a.ground?8:3.1));
 if(a.ground&&!platform.some(([l,r,y])=>a.x>=l&&a.x<=r&&a.y===y))a.ground=false;
 if(!a.ground){
  a.vy+=716*dt;a.y+=a.vy*dt;
  if(a.vy>=0){
   const deck=platform.find(([l,r,y])=>a.x>=l&&a.x<=r&&old<=y&&a.y>=y);
   if(deck){a.y=deck[2];a.vy=0;a.ground=true;}
  }
 }
 if(a.y>lose)a.out=true;a.flash=Math.max(0,a.flash-dt);
}
export function tick(s,dt,mx=0){
 s.t+=dt;const p=s.p;
 if(s.wind&&s.t>=s.wind.at){
  const o={...p,face:s.wind.face};s.wind=null;mark(s,'hammer',o,.39);
  notice(s,strike(s,o,177,62,650,163)?'摆锤命中！':'摆锤挥空');
 }
 if(s.ghost?.follow&&s.t>=s.ghost.follow.at){
  const o={...s.ghost,face:s.ghost.follow.face};s.ghost=null;mark(s,'echo',o,.40);
  notice(s,strike(s,o,107,49,110,57)?'残影补拳命中':'残影补拳挥空');
 }else if(s.ghost&&s.t>s.ghost.until&&!s.ghost.follow)s.ghost=null;
 if(!p.out){
  if(s.t<s.dash){p.x+=s.dashFace*815*dt;}
  else if(s.t>=s.lock&&!s.cloud&&mx){p.face=Math.sign(mx);p.x+=p.face*(p.ground?249:220)*dt;}
  const wasGround=p.ground;physics(p,dt);
  if(p.out){s.cloud=false;notice(s,'落台了，按 R 重试');}
  else if(!wasGround&&p.ground){if(s.cloud){s.cloud=false;p.vx=0;mark(s,'land',p,.43);notice(s,'救回来了！按 R 再试');}else if(s.notice==='起跳')notice(s,'落地，可以再跳');}
 }
 for(const d of s.d)if(!d.out)physics(d,dt);
 for(const f of s.effects)f.life-=dt;
 s.effects=s.effects.filter(f=>f.life>0);
}
