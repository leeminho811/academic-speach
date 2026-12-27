
/* =========================================================
   시간 · 균형
   ========================================================= */
function toast(t,ms=2800){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>e.hidden=true,ms)}
const balText=()=>S.I>0?`H⁺ 과잉 ${S.I}`:S.I<0?`OH⁻ 과잉 ${-S.I}`:'균형';
function drift(){
  const step=1+rnd(1+Math.floor(S.day/2));
  let dir=S.I===0?(Math.random()<.5?1:-1):Math.sign(S.I);
  if(Math.random()<.25)dir=-dir;
  S.I=clamp(S.I+dir*step,-24,24);
  SFX('sway',.55);toast(`대륙 균형이 흔들렸다 · ${balText()}`);
  rollEvent();
}
function worsen(n,why){const dir=S.I===0?(Math.random()<.5?1:-1):Math.sign(S.I);S.I=clamp(S.I+dir*n,-24,24);SFX('sway');toast(`${why} · ${balText()}`)}
function newDay(){
  if(S.role==='app'){S.inv.btb+=2;S.inv.phe+=2;S.inv.mo+=1;S.inv.lit+=1;SFX('got','glass');toast(`${S.day}일차 아침 · 견습공 몫의 지시약을 받았다`)}
  else toast(`${S.day}일차 아침`);
  if(S.banUntil&&S.day>=S.banUntil){S.banUntil=0;setTimeout(()=>toast('아시디아 출입 금지가 풀렸다'),2900)}
}
function advance(m){
  let left=m;
  while(left>0){
    const s=Math.min(left,1440-S.min,Math.max(0,S.nextDrift-absMin()));
    S.min+=s;left-=s;
    if(S.min>=1440){S.min-=1440;S.day++;newDay()}
    if(absMin()>=S.nextDrift){S.nextDrift+=360;drift()}
  }
}
// 시계는 10분 단위로만 바뀐다
const hhmm=()=>`${String(Math.floor(S.min/60)).padStart(2,'0')}:${Math.floor(S.min%60/10)}0`;

/* =========================================================
   이동 · 충돌
   ========================================================= */
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const NPCI=Object.fromEntries(npcs.map(n=>[n.id,n]));
npcs.forEach(n=>{n.px=n.x*T;n.py=n.y*T;n.idle=true;n.home=[n.x,n.y]});
const npcShown=n=>!(n.hide&&n.hide())&&(!n.night||isNight());
const npcAt=(x,y)=>npcs.find(n=>npcShown(n)&&n.x===x&&n.y===y);
const banned=()=>S.banUntil&&S.day<S.banUntil;
function blockedWhy(x,y){
  if(!inB(x,y))return 'edge';
  if('MWQwfF'.includes(map[y][x]))return 'wall';
  if(objAt(x,y))return 'obj';
  if(npcAt(x,y))return 'npc';
  if(inGas(x,y)&&S.q.k<3&&!S.gear)return 'gas';
  if(banned()&&zg[y][x]==='a')return 'ban';
  return '';
}
const passable=(x,y)=>!blockedWhy(x,y);
const held=[],stick={x:0,y:0};let shift=false,dash=false;        // dash: 휴대폰의 달리기 버튼
// 걷기, 달리기 속도(칸/초). 휴대폰은 화면이 작아 같은 속도라도 빨라 보이므로 원판은 키보드보다 느리게 잡는다
const SPD={key:[4.4,6.6],pad:[3.2,5]};
const busy=()=>S.modal||!!S.talk||!S.role;
let bumpT=0;
// 반지름 .26칸짜리 몸으로 칸 지도 위를 자유롭게 걷는다. 이미 걸쳐 있는 칸은 막지 않아 끼지 않는다
const RAD=.26;
function hitAt(x,z){
  const cur=[Math.floor(P.wx-RAD),Math.floor(P.wx+RAD),Math.floor(P.wz-RAD),Math.floor(P.wz+RAD)];
  for(let j=Math.floor(z-RAD);j<=Math.floor(z+RAD);j++)for(let i=Math.floor(x-RAD);i<=Math.floor(x+RAD);i++){
    if(i>=cur[0]&&i<=cur[1]&&j>=cur[2]&&j<=cur[3])continue;const w=blockedWhy(i,j);if(w)return {w,i,j}}
  return null;
}
function moveBy(dx,dz){
  let why='',ox=P.wx,oz=P.wz;
  const go=(ax,az)=>{const h=hitAt(P.wx+ax,P.wz+az);if(!h){P.wx+=ax;P.wz+=az;return true}why=why||h.w;return false};
  const sx=dx&&go(dx,0),sz=dz&&go(0,dz),L=Math.hypot(dx,dz);
  // 모퉁이에 살짝 걸리면 칸 가운데 쪽으로 미끄러진다
  if(dx&&!sx&&Math.abs(dz)<L*.5&&passable(Math.floor(P.wx+Math.sign(dx)),P.y)){const c=P.y+.5-P.wz;go(0,clamp(c,-L*.8,L*.8))}
  if(dz&&!sz&&Math.abs(dx)<L*.5&&passable(P.x,Math.floor(P.wz+Math.sign(dz)))){const c=P.x+.5-P.wx;go(clamp(c,-L*.8,L*.8),0)}
  return [Math.hypot(P.wx-ox,P.wz-oz),why];
}
function update(dt){
  pendingCheck();evTick();
  if(!busy())advance(dt*6);
  const z=zg[P.y]?.[P.x];
  if(z&&z!==S.zone&&S.role){S.zone=z;zoneTitle(z)}
  let ix=stick.x,iz=stick.y,moved=0;
  if(!busy()){for(const d of held){ix+=DIRS[d][0];iz+=DIRS[d][1]}}else ix=iz=0;
  const m=Math.min(1,Math.hypot(ix,iz)),kb=held.length>0;
  if(m<=.12)P.v=0;else{
    // 첫발은 천천히 떼고 금세 제 속도가 된다
    const a=Math.atan2(ix,iz)+CAM.yaw,to=(kb?SPD.key:SPD.pad)[shift||dash&&!kb?1:0]*(kb?1:Math.pow(m,1.3))*CFG.move,sp=P.v=lerp(Math.max(P.v,to*.3),to,1-Math.exp(-dt*9));
    P.ang=a;P.dir=Object.keys(YAW).reduce((b,k)=>Math.cos(YAW[k]-a)>Math.cos(YAW[b]-a)+1e-6?k:b,'down');
    let why;[moved,why]=moveBy(Math.sin(a)*sp*dt,Math.cos(a)*sp*dt);
    if(why&&moved<sp*dt*.5&&performance.now()-bumpT>2500){
      if(why==='gas'){bumpT=performance.now();SFX('warn');toast('노란 기체가 자욱하다. 보호 장비 없이는 들어갈 수 없다.')}
      else if(why==='ban'){bumpT=performance.now();SFX('lock');toast(`아시디아 성문 경비가 막아선다 · 출입 금지 (${S.banUntil}일차부터 가능)`)}
    }
  }
  P.spd=lerp(P.spd,dt?moved/dt:0,1-Math.exp(-dt*14));P.step+=moved*2.2/Math.sqrt(Math.max(1,P.spd));   // 빨라질수록 보폭이 길어진다
  P.gy=lerp(P.gy,walkH(P.wx,P.wz),1-Math.exp(-dt*16));
  P.target=busy()?null:findTarget();
  const tl=P.target?(P.target.n?'대화하기':P.target.w?'물 살펴보기':'조사하기'):'';
  if(tl!==update.tl){update.tl=tl;$('act').hidden=!tl;$('actT').textContent=tl}
  wander(dt);
  hud();stepNotice(dt);
}
// 가까운 순서와 바라보는 방향을 함께 따져 상호작용할 대상을 고른다
function findTarget(){
  let best=null,bs=9;
  for(let j=P.y-2;j<=P.y+2;j++)for(let i=P.x-2;i<=P.x+2;i++){
    if(!canTalk(i,j))continue;const n=npcAt(i,j);
    const cx=n?n.px/T+.5:clamp(P.wx,i,i+1),cz=n?n.py/T+.5:clamp(P.wz,j,j+1),dx=cx-P.wx,dz=cz-P.wz,d=Math.max(0,Math.hypot(dx,dz)-(n?.42:0));
    if(d>.92)continue;const mx=n?dx:i+.5-P.wx,mz=n?dz:j+.5-P.wz,l=Math.hypot(mx,mz)||1,f=(mx*Math.sin(P.ang)+mz*Math.cos(P.ang))/l,o=objAt(i,j);
    const s=d+(1-f)*.62-(n?.35:0)+(o||n?0:.12);if(f<-.35&&d>.45)continue;
    if(s<bs){bs=s;best={x:i,y:j,n,o:n?null:o,w:!n&&!(o&&o.use),cx:n?cx:i+.5,cz:n?cz:j+.5}}
  }
  return best;
}
function wander(dt){
  for(const n of npcs){
    if(!n.wander||!npcShown(n))continue;
    if(n.mv){n.mv.t+=dt*1.5;const k=Math.min(1,n.mv.t);n.px=(n.mv.fx+(n.x-n.mv.fx)*k)*T;n.py=(n.mv.fy+(n.y-n.mv.fy)*k)*T;n.step=(n.step||0)+dt*1.5;if(k>=1)n.mv=null;continue}
    if(busy())continue;
    n.wt=(n.wt??(1+Math.random()*2))-dt;
    if(n.wt>0)continue;
    n.wt=1.2+Math.random()*2.5;
    const ds=Object.keys(DIRS),d=ds[rnd(4)],[dx,dy]=DIRS[d],nx=n.x+dx,ny=n.y+dy,[a,b,c,e]=n.wander;
    n.dir=d;
    if(nx<a||nx>c||ny<b||ny>e||!passable(nx,ny)||(nx===P.x&&ny===P.y))continue;
    if(Math.abs(nx+.5-P.wx)<.85&&Math.abs(ny+.5-P.wz)<.85)continue;
    n.mv={fx:n.x,fy:n.y,t:0};n.x=nx;n.y=ny;
  }
}
let last=performance.now(),syncT=0;
const curMin=()=>S.role?S.min:1078;
function frame(now){
  requestAnimationFrame(frame);
  const raw=(now-last)/1000,dt=Math.min(.05,raw),tm=now/1000;last=now;U.time.value=tm%3600;
  update(dt);
  stepChunks(dt);if((syncT-=dt)<0&&!lazyB){syncT=.25;const k=worldKey();if(k!==frame.k||chunks.some(c=>c.key!==chunkKey(c))){syncWorld();frame.k=worldKey()}}
  stepTalk(dt);stepCam(dt,tm);stepBeam(dt);stepGuide(dt,tm);stepAudio();updateLight();stepChars(dt,tm);stepTrain(dt);stepSpin(dt);stepWater(dt);stepLife(dt,tm);stepGem(tm);updateLamps(tm);emitWorld(dt,tm);stepRain(dt,tm);stepParticles(dt,tm);
  if(!warming&&(!S.modal||!S.role||!((frame.n=(frame.n||0)+1)%3))){renderFrame(dt);overlay(tm)}   // 창이 떠 있는 동안 뒤쪽 3D는 천천히 그린다
  if(!S.modal||!S.role)watchPerf(raw);
}

/* =========================================================
   상호작용 · 입력
   ========================================================= */
function canTalk(x,y){
  if(!inB(x,y))return false;
  if(npcAt(x,y))return true;
  if((map[y][x]==='w'||map[y][x]==='F')&&WACT[wb[y][x]])return true;
  const o=objAt(x,y);return !!(o&&o.use);
}
function action(){
  if(S.modal||!S.role)return;
  if(S.talk){nextLine();return}
  const t=P.target||findTarget();if(!t)return;
  P.ang=Math.atan2(t.cx-P.wx,t.cz-P.wz);talkAt=[t.cx,t.cz];
  if(t.n)t.n.face=Math.atan2(P.wx-t.cx,P.wz-t.cz);
  interactAt(t.x,t.y);
}
let talkAt=null;
function interactAt(x,y){
  if(!inB(x,y))return false;
  const n=npcAt(x,y);
  if(n){S.met[n.id]=1;SFX('hey');if(!n.mv){n.dir=P.x<n.x?'left':P.x>n.x?'right':P.y<n.y?'up':'down'}TALK[n.id]?.(n);return true}
  if((map[y][x]==='w'||map[y][x]==='F')&&WACT[wb[y][x]]){WACT[wb[y][x]](x,y);return true}
  const o=objAt(x,y);
  if(o&&o.use&&USE[o.use]){USE[o.use](o);return true}
  return false;
}
const KEY={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
let MENU='';                                                   // 열어 둔 창(퀘스트·지도·도감)의 글쇠. 다시 누르면 닫힌다
addEventListener('keydown',e=>{
  if(S.modal){if(!e.repeat&&$('x')&&(e.code==='Escape'||MENU&&e.code===MENU)){e.preventDefault();closeModal()}return}
  const d=KEY[e.code];
  if(S.talk&&S.talk.ask){
    if(d){e.preventDefault();if(!e.repeat)moveChoice(d==='up'||d==='left'?-1:1);return}
  }
  shift=e.shiftKey;
  if(d){e.preventDefault();if(!held.includes(d))held.push(d);return}
  if(['Space','Enter','KeyE','KeyZ'].includes(e.code)){e.preventDefault();if(!e.repeat)action()}
  const pn={Digit1:questPanel,Digit2:mapPanel,Digit3:book}[e.code];if(pn&&!S.talk&&S.role)pn();
  if(e.code==='KeyG'&&!S.talk)toggleGfx();
  if(e.code==='KeyF'&&!S.talk&&S.role&&!e.repeat)toggleGuide();                    // 길 찾기 켜고 끄기
  if(e.code==='Escape'&&S.talk)skipCine();
  if(e.code==='KeyV'){Object.assign(CAM,{yaw:0,pitch:.6,dist:11});SFX('nav')}
});
addEventListener('keyup',e=>{shift=e.shiftKey;const d=KEY[e.code];if(d){const i=held.indexOf(d);if(i>=0)held.splice(i,1)}});
addEventListener('blur',()=>{held.length=0;shift=false;stick.x=stick.y=0});
// 폰: 왼쪽 원판을 끌어 걷고, 달리기는 버튼으로 켠다. 화면을 끌면 시점이 돈다
{const st=$('stick'),kn=$('knob');let id=null;
  const mv=e=>{const r=st.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/(R*.85),y=(e.clientY-r.top-R)/(R*.85);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.x=x;stick.y=y;kn.style.transform=`translate(${x*R*.55}px,${y*R*.55}px)`};
  const up=()=>{id=null;stick.x=stick.y=0;kn.style.transform=''};
  st.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;st.setPointerCapture?.(id);mv(e)});
  st.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>st.addEventListener(ev,up))}
{const pt=new Map();let pinch=0,mvd=0;
  cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture?.(e.pointerId);mvd=0;pinch=0});
  cv.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pt.set(e.pointerId,[e.clientX,e.clientY]);mvd+=Math.abs(dx)+Math.abs(dy);
    if(pt.size>1){const [a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)CAM.dist=clamp(CAM.dist*pinch/d,5.5,17);pinch=d;return}
    CAM.yaw-=dx*.003*CFG.look;CAM.pitch=clamp(CAM.pitch+dy*.0024*CFG.look,.18,1.25)});
  ['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,e=>{pt.delete(e.pointerId);pinch=0}));
  cv.addEventListener('wheel',e=>{e.preventDefault();CAM.dist=clamp(CAM.dist*Math.exp(e.deltaY*.0011),5.5,17)},{passive:false})}
$('act').addEventListener('click',()=>{if(!S.talk)action()});
$('btnA').addEventListener('pointerdown',e=>{e.preventDefault();action()});
// 원판을 누른 채 다른 손가락으로도 눌리도록 pointerdown으로 받는다 (click은 키보드·보조 기기용)
const toggleDash=()=>{$('btnR').setAttribute('aria-pressed',dash=!dash);SFX(dash?'hey':'close')};
$('btnR').addEventListener('pointerdown',e=>{e.preventDefault();toggleDash()});$('btnR').addEventListener('click',e=>{if(!e.detail)toggleDash()});
$('skip').addEventListener('click',skipCine);$('mm').addEventListener('click',()=>{if(!S.talk&&S.role)mapPanel()});
$('talk').addEventListener('click',e=>{if(S.talk&&!S.talk.ask&&!e.target.closest('button'))nextLine()});
for(const [id,f] of [['quests',()=>questPanel()],['mapB',()=>mapPanel()],['book',()=>book()]])$(id).addEventListener('click',()=>{if(!S.talk&&S.role)f()});

/* =========================================================
   대화 (초상화 · 선택지)
   ========================================================= */
const fc=$('face').getContext('2d');
function whoOf(w){
  if(w==='me')return {name:ROLES[S.role].name,look:S.role};
  if(!w)return {name:'',look:null};
  const n=NPCI[w];return n?{name:n.name,look:n.look}:{name:w,look:null};
}
// 대사 한 줄은 [말하는 사람, 말, 선택지, 함께 낼 효과음]. cam: {대사 번호: 장면 이름}, 0을 주면 원래 카메라로 돌아온다
function say(lines,cb,cam,o){S.talk={lines,i:0,cb,at:talkAt,cam,...o};talkAt=null;held.length=0;showLine()}
function showLine(){
  const L=S.talk.lines[S.talk.i],[w,t,ask,fx]=L,info=whoOf(w);if(fx)SFX(...fx);
  $('who').textContent=info.name;$('who').hidden=!info.name;typeLine(t,w);
  $('talk').classList.toggle('nf',!info.look);$('talk').classList.toggle('sub',!w&&!!cineKey());$('skip').hidden=!(S.talk.skip>S.talk.i);
  if(info.look){const im=portrait(info.look);fc.clearRect(0,0,192,192);fc.drawImage(im,0,0)}
  const ch=$('choices');ch.innerHTML='';S.talk.ask=ask||null;S.talk.sel=0;
  if(ask){ask.forEach(([lab],i)=>{const b=document.createElement('button');b.textContent=lab;b.className=i?'':'sel';b.onclick=ev=>{ev.stopPropagation();pick(i)};ch.appendChild(b)})}
  $('more').hidden=!!ask;$('talk').hidden=false;
}
function moveChoice(dv){const a=S.talk.ask;SFX('nav');S.talk.sel=(S.talk.sel+dv+a.length)%a.length;[...$('choices').children].forEach((b,i)=>b.classList.toggle('sel',i===S.talk.sel))}
function endTalk(){S.talk=null;TYP.on=false;$('talk').hidden=true;$('skip').hidden=true}
function pick(i){const f=S.talk.ask[i][1];SFX('pick');endTalk();f&&f()}
function nextLine(){
  if(TYP.on){typeEnd();return}
  if(S.talk.ask){pick(S.talk.sel);return}
  if(!S.talk.auto)SFX('next');S.talk.i++;
  if(S.talk.i>=S.talk.lines.length){const cb=S.talk.cb;endTalk();cb&&cb()}
  else showLine();
}

/* =========================================================
   상태 표시줄
   ========================================================= */
let hudKey='';
function hud(){
  if($('hud').classList.contains('off')!==!S.role)$('hud').classList.toggle('off',!S.role);
  const z=ZONES[S.zone]?.name||'길';
  const where=`${z} · ${S.day}일차 ${hhmm()} ${isNight()?'밤':'낮'}`;
  const key=where+JSON.stringify([S.I,S.inv,S.key,S.handle,S.gear,S.stones,S.antacid,S.garden,S.thermo,S.marble,S.shards.length,dexCount(),S.notes.length,S.sold.length,S.q,S.rv,S.trust,S.bot,S.sol,S.cn,S.wit,S.dig,S.fixed,S.fl,S.fresh.length,S.ev&&evLeft()]);
  if(key===hudKey)return;hudKey=key;
  $('where').textContent=where;
  const f=$('gfill'),w=Math.min(50,Math.abs(S.I)/24*50*2.2);
  f.style.background=balCol();$('gtext').style.color=S.I?mixC(balCol(),'#ffffff',.45):'#a8e6b4';f.style.width=w+'%';f.style.left=S.I>0?(50-w)+'%':'50%';
  $('gtext').textContent=balText();
  const items=[[S.key,'카드키'],[S.handle,'밸브 핸들'],[S.garden&&S.role!=='app','추천서'],[S.gear,'보호 장비'],[S.thermo,'온도계'],[S.stones,'석영·화강암'],[S.marble,'대리석'],[S.antacid,'제산제'],
    [S.bot.h,`산 병 ${S.bot.h}`],[S.bot.oh,`염기 병 ${S.bot.oh}`],[S.q.c1<3&&(S.cn.w||S.cn.e),`지도 조각 ${S.cn.w+S.cn.e}/2`],[S.q.c2===1,`식초 ${S.sol.acid}`],[S.q.c2===1,`설탕물 ${S.sol.neutral}`],[S.q.c2===1,`비눗물 ${S.sol.base}`]].filter(a=>a[0]).map(a=>`<span>${a[1]}</span>`).join('');
  $('inv').innerHTML=INDS.map(k=>`<span class="${S.inv[k]?'':'off'}"><i style="background:${INDC[k]}"></i>${ISH[k]} ${S.inv[k]}</span>`).join('')+items+
    `<span class="sh">균형의 파편 ${S.shards.length}/5</span><span>도감 ${dexCount()}/${NSUB}</span><span>쪽지 ${S.notes.length-S.sold.length}</span>`;
  $('evt').hidden=!S.ev;if(S.ev)$('evt').textContent=`돌발 퀘스트 ${evLeft()}시간 남음`;
  const nw=unread().length;$('quests').classList.toggle('new',nw>0);$('quests').setAttribute('aria-label',nw?`퀘스트, 새 퀘스트 ${nw}개`:'퀘스트');
}
