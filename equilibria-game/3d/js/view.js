/* =========================================================
   장면 구성: 건물 묶음 · 나무 · 인물 · 기차 · 카메라 · 이름표 · 지도 · 초상화
   ========================================================= */
const balCol=()=>S.I>0?'#e2c52c':S.I<0?'#2f6fc4':'#3fa34d';
const CH=12,chunks=[];
function initChunks(){tops();for(let y=0;y<MH;y+=CH)for(let x=0;x<MW;x+=CH){const c={x,y,objs:[],tiles:[],g:null,key:null};for(let j=y;j<Math.min(MH,y+CH);j++)for(let i=x;i<Math.min(MW,x+CH);i++)if('WQbf'.includes(map[j][i]))c.tiles.push([i,j,map[j][i]]);chunks.push(c)}
  for(const o of objs)chunks[Math.floor(o.y/CH)*Math.ceil(MW/CH)+Math.floor(o.x/CH)].objs.push(o)}
const chunkKey=c=>QL.det+'_'+QL.leaf+c.objs.map(o=>(o.hide&&o.hide()?'x':'')+(KEYOF[o.k]?KEYOF[o.k](o):'')+(o.k==='clitmus'?S.q.c>=2:'')).join()+(c.tiles.some(t=>t[2]==='f')?S.q.s2>=2:'')+FX.noise+FX.model+FX.foliage;
const WZ={n:2,c:2,a:3,k:1,t:4};
const NOBASE={ctree:1,ncypress:1,apalm:1};
function buildChunk(c){
  if(c.g){scene.remove(c.g);dispose(c.g);c.lv&&c.lv.dispose()}
  const K=new Kit(),L=new Leaves();
  for(const o of c.objs){if(o.hide&&o.hide())continue;const x=o.x+o.w/2,z=o.y+o.h/2,y=hAt(x,z)-(NOBASE[o.k]?.02:0);
    if(!FX.model&&!o.deco){K.at(x,y,z,K=>K.box('dark','#b9b6ae',o.w*.86,(TOPH[o.k]||1.2)*.72,o.h*.86,0,0,0,{b:0}));continue}
    K.ao=1;K.y0=y;K.wz=WZ[zoneAt(x,z)]||1;K.at(x,y,z,K=>MODEL[o.k]?.(K,o),{ry:o.deco&&!'nlamptlamp'.includes(o.k)?hash(o.x,o.y,81)*6.28:0});if(hasLeaves(o))objLeaves(L,o)}
  K.y0=0;for(const [x,y,t] of c.tiles){K.wz=WZ[zoneAt(x,y)]||1;t==='b'?bridge(K,x,y):t==='f'?crops(K,x,y):FX.model?cityWall(K,x,y,t):K.box('dark','#b9b6ae',.98,1.7,.98,x+.5,0,y+.5,{b:0})}
  if(c.x===24&&c.y===36){K.ao=0;K.wz=4;rails(K)}
  scatter(K,L,c);c.g=K.build();c.lv=L.build();if(c.lv){c.lv.visible=!!FX.foliage;c.g.add(c.lv)}scene.add(c.g);c.key=chunkKey(c);c.near=null
}
const chunkDist=c=>Math.hypot(Math.max(c.x-EYE.x,0,EYE.x-c.x-CH),Math.max(c.y-EYE.z,0,EYE.z-c.y-CH));
// 잔디테일은 가까운 묶음만 그리고, 화질을 바꾸면 가까운 곳부터 한 묶음씩 다시 짓는다
let lazyB=0,warmL=[],warmT=0;
function stepChunks(dt){for(const c of chunks){const n=chunkDist(c)<QL.fine;if(c.g&&c.near!==n){c.near=n;for(const m of c.g.userData.fine)m.visible=n}}
  if(lazyB){let b=null,d=1e9;for(const c of chunks)if(c.key!==chunkKey(c)){const e=chunkDist(c);if(e<d){d=e;b=c}}b?buildChunk(b):lazyB=0;return}
  if(warmL.length&&(warmT-=dt)<0){warmT=.15;const n=warmL.pop();if(!bodies[n.id]){charOf(n.id,n.look).g.visible=false}}}
// 가까운 톱니바퀴·시곗바늘·환풍기를 돌린다
function stepSpin(dt){for(const c of chunks){const L=c.g&&c.g.userData.spin;if(!L)continue;const d=chunkDist(c);for(const s of L){s.p.visible=d<s.far;if(!s.p.visible)continue;if(s.fn)s.g.rotation[s.ax]=s.fn();else if(s.sp&&!RM.matches)s.g.rotation[s.ax]+=s.sp*dt}}}
function syncWorld(){for(const c of chunks)if(c.key!==chunkKey(c))buildChunk(c);syncWater();rebuildLamps()}

/* ---- 인물 ---- */
const YAW={down:0,up:Math.PI,left:-Math.PI/2,right:Math.PI/2};
const bodies={};
function charOf(id,look){let b=bodies[id];if(b&&b.look!==look){scene.remove(b.g);dispose(b.g);b=null}if(!b){b=bodies[id]=buildChar(look);b.look=look;b.mv=0;b.ang=0;scene.add(b.g)}return b}
const setLod=(b,far)=>{if(b.far===far||!b.lod[1].length)return;b.far=far;b.lod[0].forEach(m=>m.visible=!far);b.lod[1].forEach(m=>m.visible=!!far)};
const wrapA=d=>((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
// 몸의 방향을 기준으로 상대를 바라보는 각도 [좌우, 위아래]
const lookAng=(b,x,y,z,tx,ty,tz)=>[wrapA(Math.atan2(tx-x,tz-z)-b.ang),Math.atan2(y-ty,Math.max(.5,Math.hypot(tx-x,tz-z)))];
const turn=(a,b,k)=>{let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*k};
const camF=new THREE.Frustum(),_ps=new THREE.Matrix4(),_sp=new THREE.Sphere(V3(),2.8);
function stepChars(dt,tm){cam.updateMatrixWorld();camF.setFromProjectionMatrix(_ps.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const kt=1-Math.exp(-dt*12);
  const sp=S.talk&&S.role?S.talk.lines[S.talk.i][0]:null,at=S.talk&&S.talk.at;
  if(S.role){const b=charOf('me',S.role);b.g.visible=true;b.ang=turn(b.ang,P.ang,kt);b.mv=lerp(b.mv,Math.min(1,P.spd/2.6),kt);b.run=lerp(b.run,smooth(2.8,6.4,P.spd),kt);b.g.position.set(P.wx,P.gy,P.wz);b.g.rotation.y=b.ang;
    const tg=P.target,q=at?[at[0],1.15,at[1]]:tg&&b.mv<.3?[tg.cx,tg.n?1.15:tg.w?.1:.8,tg.cz]:null;poseChar(b,P.step,b.mv,tm,0,{dt,run:b.run,talk:sp==='me'?1:0,look:q&&lookAng(b,P.wx,P.gy+1.15,P.wz,q[0],q[1],q[2])})}else if(bodies.me)bodies.me.g.visible=false;
  for(const n of npcs){const wx=n.px/T+.5,wz=n.py/T+.5,vis=npcShown(n)&&Math.abs(wx-U.pl.value.x)<20&&Math.abs(wz-U.pl.value.z)<18&&(_sp.center.set(wx,1,wz),camF.intersectsSphere(_sp));if(!vis){if(bodies[n.id])bodies[n.id].g.visible=false;continue}
    const b=charOf(n.id,n.look);b.g.visible=true;const ta=n.mv||n.face===undefined?YAW[n.dir]:n.face;if(n.mv)n.face=undefined;b.ang=turn(b.ang,ta,kt*.6);b.mv=lerp(b.mv,n.mv?1:0,kt);const gy=walkH(wx,wz),d=Math.hypot(wx-P.wx,wz-P.wz);b.g.position.set(wx,gy,wz);b.g.rotation.y=b.ang;
    setLod(b,cam.position.distanceTo(b.g.position)>(b.far?9.5:10.5)?1:0);
    // 가까이 온 사람을 눈으로 따라가고, 말할 차례가 되면 입과 손을 움직인다
    let look=null;if(S.role&&d<3.4&&!n.mv){look=lookAng(b,wx,gy+1.15*b.g.scale.x,wz,P.wx,P.gy+1.15,P.wz);if(Math.abs(look[0])>1.5&&!at)look=null}
    poseChar(b,(n.step||0)*1.5,b.mv,tm,n.home[0]*.7+n.home[1],{dt,look,talk:sp===n.id?1:0})}
}
/* ---- 증기 기차 ---- */
let cars=[];
function makeTrain(){
  const eng=new Kit();eng.ao=0;eng.box('metal','#26292f',.62,.14,1.15,0,.2,0).cyl('metal','#2f7d4a',.25,.25,.72,0,.34+.24,-.12,{rx:Math.PI/2,n:18}).box('metal','#2f7d4a',.58,.56,.4,0,.34,-.36).box('metal','#26292f',.66,.06,.5,0,.92,-.36).box('win',WINC,.36,.2,.42,0,.62,-.36,{b:0}).cyl('metal','#26292f',.07,.1,.26,0,.78,.36,{n:12}).dome('gold',GOLD,.09,.1,0,.8,.08,{n:12}).cyl('gold',GOLD,.255,.255,.04,0,.56,.1,{rx:Math.PI/2,n:18}).cyl('lamp','#ffe0a0',.07,.07,.05,0,.56,.5,{rx:Math.PI/2,n:12}).box('metal','#8a2f2a',.6,.1,.08,0,.18,.6);
  const car=new Kit();car.ao=0;car.box('metal','#26292f',.62,.1,1.12,0,.2,0).box('wood','#8a2f48',.6,.5,1.08,0,.3,0).box('metal','#26292f',.68,.07,1.18,0,.8,0).box('gold',GOLD,.61,.03,1.09,0,.44,0,{b:0});for(const s of [-1,1])for(const z of [-.32,0,.32])car.box('win',WINC,.03,.2,.2,s*.3,.52,z,{b:0});
  for(const K of [eng,car])for(const s of [-1,1])for(const z of [-.36,0,.36])K.cyl('metal','#8a2f2a',.12,.12,.05,s*.29,.12,z,{rz:Math.PI/2,n:14}).cyl('metal','#c9d0d4',.03,.03,.07,s*.3,.165,z,{rz:Math.PI/2,n:8});
  const c0=car.build();cars=[eng.build(),c0,c0.clone()];cars.forEach(c=>scene.add(c))}
let trainT=2;
function stepTrain(dt){const L=LOOP.length;if(S.q.t2>=2)trainT=(trainT+dt*2.2)%L;const at=f=>{f=(f%L+L)%L;const i=Math.floor(f),k=f-i,a=LOOP[i],b=LOOP[(i+1)%L];return [a[0]+(b[0]-a[0])*k+.5,a[1]+(b[1]-a[1])*k+.5]};
  cars.forEach((c,i)=>{const f=trainT-i*1.24,p=at(f+.42),q=at(f-.42),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;c.position.set(x,(tAt(x,z)==='b'?.13:hAt(x,z))+.08,z);c.rotation.y=Math.atan2(p[0]-q[0],p[1]-q[1])});
  if(S.q.t2>=2&&!RM.matches&&Math.abs(cars[0].position.x-U.pl.value.x)<18)every('train',14,dt,()=>{const c=cars[0],a=c.rotation.y;smokeP(c.position.x+Math.sin(a)*.36,1.15,c.position.z+Math.cos(a)*.36,'#e6e2dc',.3,.9)})}
/* ---- 균형의 탑 꼭대기 결정 ---- */
let gem=null;
function makeGem(){const g=new THREE.OctahedronGeometry(.4,0);g.scale(1,1.5,1);gem=new THREE.Mesh(g,new THREE.MeshStandardMaterial({emissive:'#fff',emissiveIntensity:1.6,roughness:.15}));gem.position.set(38.5,5.75,28.5);scene.add(gem)}
function stepGem(tm){const c=lin(balCol());gem.material.color.copy(c);gem.material.emissive.copy(c);gem.material.emissiveIntensity=FX.emis*(1.6+LIT.night*2.2)*(1+(RM.matches?0:Math.sin(tm*2)*.15));gem.rotation.y=tm*.6;gem.position.y=5.75+(RM.matches?0:Math.sin(tm*1.1)*.07)}

/* ---- 카메라 ---- */
const CAM={yaw:0,pitch:.6,dist:11,tx:0,ty:0,tz:0,d:11,p:.6,y:0,init:0};
// 주인공과 카메라 사이를 건물이나 산이 막으면, 넘겨다볼 수 있는 각도까지 카메라를 올린다
let topMap=null;
function tops(){topMap=new Float32Array(MW*MH);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)topMap[y*MW+x]='WQ'.includes(map[y][x])?2:0;const big={apalace:5.4,ktower:3.6,tfactory:3.1,treactor:2.8};
  for(const o of objs){if(o.deco||o.k==='sub'||o.k==='clitmus'||o.k==='barr')continue;const h=big[o.k]||(o.w*o.h>2?Math.min(TOPH[o.k]||0,3.2):0);for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)topMap[y*MW+x]=h}}
function clearPitch(x,y,z,yaw,d){let m=0;const s=Math.sin(yaw),c=Math.cos(yaw);for(let t=.8;t<d*.95;t+=.4){const a=x+s*t,b=z+c*t,i=Math.floor(a),j=Math.floor(b),h=(inB(i,j)?topMap[j*MW+i]:0)+Math.min(hAt(a,b)*.6,2.6)-y;if(h>.4)m=Math.max(m,Math.atan2(h*.92,t))}return Math.min(m,1.12)}
function followCam(dt){
  const talk=S.talk?1:0,k=CAM.init?1-Math.exp(-dt*7):1,ks=CAM.init?1-Math.exp(-dt*3.2):1;
  let tx=P.wx,tz=P.wz,ty=P.gy+.75,d=CAM.dist,p=CAM.pitch,y=CAM.yaw;const port=cam.aspect<1;if(port)d*=1.12;
  if(talk){const t=S.talk.at;if(t){tx=lerp(tx,t[0],.5);tz=lerp(tz,t[1],.5)}d=Math.min(d,port?8.4:7.2);p=Math.min(p,.5);ty-=port?.95:.55}
  p=Math.max(p,clearPitch(tx,ty,tz,y,d));
  CAM.tx=lerp(CAM.tx,tx,k);CAM.ty=lerp(CAM.ty,ty,k);CAM.tz=lerp(CAM.tz,tz,k);CAM.d=lerp(CAM.d,d,ks);CAM.p=lerp(CAM.p,p,ks);CAM.y=turn(CAM.y,y,CAM.init?1-Math.exp(-dt*14):1);CAM.init=1;
  const h=Math.cos(CAM.p)*CAM.d;cam.position.set(CAM.tx+Math.sin(CAM.y)*h,CAM.ty+Math.sin(CAM.p)*CAM.d,CAM.tz+Math.cos(CAM.y)*h);cam.position.y=Math.max(cam.position.y,Math.min(hAt(cam.position.x,cam.position.z),1.2)+.9);
  cam.lookAt(CAM.tx,CAM.ty,CAM.tz);
  U.pl.value.set(P.wx,P.gy+.7,P.wz);U.see.value=1;FU.uGC.value.set(CAM.tx-Math.sin(CAM.y)*3.4,0,CAM.tz-Math.cos(CAM.y)*3.4);
}

/* ---- 이름표와 표시 (2D 캔버스) ---- */
const ov=$('ov'),ox=ov.getContext('2d');
const _p=V3();let ovW=0,ovH=0,ovR=1;
const proj=(x,y,z)=>{_p.set(x,y,z).project(cam);return _p.z>1?null:[(_p.x*.5+.5)*ovW,(-_p.y*.5+.5)*ovH]};
const OVF="'IBM Plex Sans KR','Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif";
function rr(x,y,w,h,r){ox.beginPath();ox.roundRect(x,y,w,h,r)}
function label(t,x,y,hot){ox.font=`${hot?600:500} 14px ${OVF}`;const w=ox.measureText(t).width+20,lx=clamp(x-w/2,6,ovW-w-6),ly=clamp(y-26,62,ovH-40);ox.fillStyle=hot?'rgba(12,20,22,.9)':'rgba(12,20,22,.66)';rr(lx,ly,w,25,6);ox.fill();if(hot){ox.strokeStyle='#d9b25c';ox.lineWidth=1.5;ox.stroke()}ox.fillStyle=hot?'#fff6e0':'#e9e2d2';ox.textAlign='center';ox.textBaseline='middle';ox.fillText(t,lx+w/2,ly+13.5)}
function marker(x,y,tm,ch){const b=RM.matches?0:Math.sin(tm*3.4)*3.5;ox.save();ox.translate(x,y-22+b);ox.rotate(Math.PI/4);ox.shadowColor=ch==='?'?'#6fe8dc':'#ffce5a';ox.shadowBlur=16;ox.fillStyle=ch==='?'?'#7fe6da':'#ffd166';rr(-11,-11,22,22,5);ox.fill();ox.restore();ox.fillStyle='#1a1510';ox.font=`700 17px ${OVF}`;ox.textAlign='center';ox.textBaseline='middle';ox.fillText(ch,x,y-21+b)}
function overlay(tm){
  if(ov.clientWidth!==ovW||ov.clientHeight!==ovH||ovR!==Math.min(2,devicePixelRatio||1)){ovW=ov.clientWidth;ovH=ov.clientHeight;ovR=Math.min(2,devicePixelRatio||1);ov.width=ovW*ovR;ov.height=ovH*ovR}
  ox.setTransform(ovR,0,0,ovR,0,0);ox.clearRect(0,0,ovW,ovH);if(!S.role||S.modal||S.talk)return;
  const tg=P.target;
  for(const n of npcs){if(!npcShown(n))continue;const wx=n.px/T+.5,wz=n.py/T+.5,d=Math.hypot(wx-P.wx,wz-P.wz);if(d>15)continue;const b=bodies[n.id],q=proj(wx,walkH(wx,wz)+(b?b.h*b.g.scale.x:1.4)+.1,wz);if(!q)continue;const m=markOf(n);if(m)marker(q[0],q[1],tm,m);if(d<2.6||(tg&&tg.n===n))label(n.name,q[0],q[1]-(m?42:0),tg&&tg.n===n)}
  for(const o of objs){if(!o.name||(o.hide&&o.hide()))continue;const cx=o.x+o.w/2,cz=o.y+o.h/2;if(Math.abs(cx-P.wx)>14||Math.abs(cz-P.wz)>12)continue;const h=(TOPH[o.k]||1.4)+hAt(cx,cz),hot=tg&&tg.o===o;
    if(o.k==='sub'){const kn=S.dex[o.sid];if(kn&&(S.miles>=1||S.role==='eng')||(!kn&&S.miles>=2&&Math.hypot(cx-P.wx,cz-P.wz)<8)){const q=proj(cx,h+.15,cz);if(q){ox.fillStyle='rgba(12,20,22,.85)';ox.beginPath();ox.arc(q[0],q[1],9,0,7);ox.fill();ox.fillStyle=kn?PHC[SUBS[o.sid].ph]:'#ffd166';ox.beginPath();ox.arc(q[0],q[1],6.5,0,7);ox.fill();if(!kn){ox.fillStyle='#1a1510';ox.font=`700 11px ${OVF}`;ox.textAlign='center';ox.textBaseline='middle';ox.fillText('?',q[0],q[1]+.5)}}}}
    if(hot){const q=proj(cx,Math.min(h,P.gy+2.6)+.1,cz);if(q)label(o.name,q[0],q[1]-(o.k==='sub'?12:0),1)}}
  if(tg&&tg.w){const q=proj(tg.x+.5,.35,tg.y+.5);if(q)label((wb[tg.y][tg.x]==='nE'&&S.q.n>=3?'뉴트랄리스 강':WNAME[wb[tg.y][tg.x]])||'물',q[0],q[1],1)}
}
const WNAME={alake:'아시디아 호수',ariver:'아시디아 청록 강',amurk:'탁한 물줄기',nW:'뉴트랄리스 강',nE:'말라붙은 강바닥',kcanal:'락스 운하',cbtb:'BTB 시냇물',cphe:'페놀프탈레인 강',cmo:'메틸 오렌지 폭포',tcanal:'테르미온 운하',koasis:'대리석 오아시스',cwest:'서쪽 지류',ceast:'동쪽 지류'};

/* ---- 화면 밖 렌더링: 초상화와 대륙 지도 ---- */
const SNAP=fsm({t:{value:null},e:{value:1},op:{value:0}},'uniform sampler2D t;uniform float e,op;void main(){vec4 c=texture2D(t,vU);float a=op>.5?1.:c.a;vec3 x=c.rgb*e/(op>.5?1.:max(c.a,.004));x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);gl_FragColor=vec4(pow(x,vec3(1./2.2)),a);}');
SNAP.blending=THREE.NoBlending;
function snap(camera,w,h,e,op){
  const a=mkRT(w,h,{depthBuffer:true,samples:op?QL.msaa:4}),b=new THREE.WebGLRenderTarget(w,h),d=new Uint8Array(w*h*4),hid=[grass,flowers,pts,sky,flies].filter(Boolean),v=hid.map(o=>o.visible),au=R3.shadowMap.autoUpdate,se=U.see.value;
  hid.forEach(o=>o.visible=false);R3.shadowMap.autoUpdate=false;U.see.value=0;const ca=R3.getClearAlpha();R3.setClearColor(0,0);R3.setRenderTarget(a);R3.render(scene,camera);SNAP.uniforms.t.value=a.texture;SNAP.uniforms.e.value=e;SNAP.uniforms.op.value=op?1:0;pass(SNAP,b);R3.readRenderTargetPixels(b,0,0,w,h,d);
  R3.setRenderTarget(null);R3.setClearColor(0,ca);R3.shadowMap.autoUpdate=au;U.see.value=se;hid.forEach((o,i)=>o.visible=v[i]);a.dispose();b.dispose();
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(d.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);g.putImageData(im,0,0);return c}
// 사진관: 무대에서 멀리 떨어진 곳에 세워 놓고 늘 같은 조명으로 찍는다
const STX=600,STY=-60;
function studio(g,shoot){
  scene.add(g);g.updateMatrixWorld(true);
  const L=[sun.position.clone(),sun.target.position.clone(),sun.color.clone(),sun.intensity,hemi.intensity,hemi.color.clone(),scene.environment,U.night.value,U.cs.value],ps=pls.map(l=>l.intensity);pls.forEach(l=>l.intensity=0);
  sun.target.position.set(STX,STY+1,0);sun.position.set(STX+2.4,STY+3.6,3.4);sun.target.updateMatrixWorld();sun.color.set('#fff0dc');sun.intensity=3;hemi.intensity=1.1;hemi.color.set('#cfe0f0');if(envs)scene.environment=envs.day;U.night.value=.35;U.cs.value=0;
  const im=shoot();scene.remove(g);dispose(g);
  sun.position.copy(L[0]);sun.target.position.copy(L[1]);sun.target.updateMatrixWorld();sun.color.copy(L[2]);sun.intensity=L[3];hemi.intensity=L[4];hemi.color.copy(L[5]);scene.environment=L[6];U.night.value=L[7];U.cs.value=L[8];pls.forEach((l,i)=>l.intensity=ps[i]);return im}
const pcache={};
function portrait(look,full){
  const key=look+(full?'F':'');if(pcache[key])return pcache[key];
  const b=buildChar(look,1),ry=full?.34:.3;b.g.position.set(STX,STY,0);b.g.rotation.y=ry;poseChar(b,0,0,.6,0,{snap:1,look:[-ry*.8,0]});
  const s=b.g.scale.x,c=full?new THREE.PerspectiveCamera(20,2/3,.1,20):new THREE.PerspectiveCamera(20,1,.1,20),hh=full?b.h+.12:clamp(b.h-.84,.58,.72),yc=full?b.h/2+.01:Math.min(b.h+.03,1.6)-hh/2,cd=hh/.353;c.position.set(STX,STY+(yc+(full?.3:.02))*s,cd*s);c.lookAt(STX,STY+yc*s,0);c.updateMatrixWorld();
  return pcache[key]=studio(b.g,()=>full?snap(c,320,480,.95):snap(c,192,192,.95))}
// 가방 속 물건 사진: 모형을 살짝 돌려 위에서 내려다보고, 화면에 꽉 차도록 거리를 맞춘다
function itemShot(make,n=300){
  const q=QL,K=newK();K.solid=true;QL={...QL,det:2};make(K);QL=q;const g=K.build({cast:false});g.userData.fine.forEach(m=>m.visible=true);g.rotation.y=-.38;g.updateMatrixWorld(true);
  const B=new THREE.Box3(),D=V3(0,.36,1).normalize(),Up=V3(0,1,0).addScaledVector(D,-D.y).normalize(),R=V3().crossVectors(Up,D),e=[1e9,-1e9,1e9,-1e9,-1e9],p=V3();
  g.traverse(m=>{if(!m.isMesh)return;const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);const x=p.dot(R),y=p.dot(Up);e[0]=Math.min(e[0],x);e[1]=Math.max(e[1],x);e[2]=Math.min(e[2],y);e[3]=Math.max(e[3],y);e[4]=Math.max(e[4],p.dot(D))}});
  const half=Math.max(e[1]-e[0],e[3]-e[2])/2,C=V3().addScaledVector(R,(e[0]+e[1])/2).addScaledVector(Up,(e[2]+e[3])/2),k=1/half;g.scale.setScalar(k);C.multiplyScalar(k);g.position.set(STX,STY,0);C.add(g.position);
  const c=new THREE.PerspectiveCamera(20,1,.1,30);c.position.copy(C).addScaledVector(D,1.06/Math.tan(Math.PI/18)+e[4]*k);c.lookAt(C);c.updateMatrixWorld();
  return studio(g,()=>snap(c,n,n,1))}
let mapImg=null,mapKey='';
const worldKey=()=>chunks.map(c=>c.key).join('|')+[S.q.a1>=3,S.q.n>=3,S.q.k>=3,S.rv.btb,S.rv.phe,S.rv.mo,S.q.k1>=5,S.q.tower>=2].join();
function worldMap(){const k=worldKey();if(mapImg&&mapKey===k)return mapImg;mapKey=k;const c=new THREE.OrthographicCamera(-MW/2,MW/2,MH/2,-MH/2,1,120);c.position.set(MW/2,60,MH/2);c.up.set(0,0,-1);c.lookAt(MW/2,0,MH/2);c.updateMatrixWorld();
  const L=[sun.color.clone(),sun.intensity,hemi.intensity,scene.environment,U.sh.value,sun.position.clone()],o=[WU.uRO.value],lv=chunks.map(c=>c.g.visible);U.sh.value=0;WU.uRO.value=0;sun.color.set('#fff2dc');sun.intensity=3;sun.position.copy(sun.target.position).add(V3(-14,34,16));hemi.intensity=1;if(envs)scene.environment=envs.day;
  const mk=QL.det?16:10;mapImg=snap(c,MW*mk,MH*mk,1,1);sun.color.copy(L[0]);sun.intensity=L[1];hemi.intensity=L[2];scene.environment=L[3];U.sh.value=L[4];sun.position.copy(L[5]);WU.uRO.value=o[0];return mapImg}

/* ---- 그래픽 기법 켜고 끄기 · 화질 ---- */
function applyFX(k){
  U.pbr.value=FX.pbr;U.sh.value=FX.shadow;U.emis.value=FX.emis;WU.uWat.value=FX.water;grass.visible=flowers.visible=!!FX.foliage;chunks.forEach(c=>c.lv&&(c.lv.visible=!!FX.foliage));
  if(!FX.pbr){scene.environment=null;envKey=''}else envKey='';
  if(U.disp.value!==FX.noise){U.disp.value=FX.noise}if(!k||k==='noise'||k==='model'||k==='foliage'){syncWorld();P.gy=walkH(P.wx,P.wz)}
  if(!FX.pbr)scene.environment=null}
function setQuality(k,keep){if(!QUAL[k])return;const od=QL.det;qual=k;QL=QUAL[k];U.par.value=QL.par;if(!keep)resScale=1;if(!grass)return;lazyB=1;if(od!==QL.det){for(const id in bodies){scene.remove(bodies[id].g);dispose(bodies[id].g);delete bodies[id]}warmL=[...npcs]}setShadowSize();makeGrass();makePointLights();rtM&&(vw=0);resize();applyFX('q');updateLight();warmShaders()}
/* ---- 셰이더 준비 ----
   그래픽카드용 번역(컴파일)을 한꺼번에 맡기고, 다 될 때까지 화면을 멈추지 않고 기다린다.
   게임 중 화질이 바뀔 때는 준비가 끝날 때까지 마지막 그림을 그대로 둔다 */
let warming=0;
async function warmShaders(tick){
  const L=new Set(),id=++warmShaders.id,take=(s,c,rt)=>{R3.setRenderTarget(rt);R3.compile(s,c).forEach(m=>L.add(m))};warming=1;
  try{
    take(scene,cam,rtM);if(QL.vol&&VOL.defines?.STEPS!==QL.vol){VOL.defines={STEPS:QL.vol};VOL.needsUpdate=true}if(QL.ao&&AOP.defines?.NS!==QL.ao){AOP.defines={NS:QL.ao,TURN:QL.ao>9?'5.':'3.'};AOP.needsUpdate=true}
    for(const x of [QL.vol&&[VOL,rtV],rtA&&[AOP,rtA],rtA&&[AOB,rtO],[DOWN,rtB[0]],[UP,rtB[0]],[SNAP,rtB[0]],[COMP,null]])if(x){FS.material=x[0];take(fsS,fsC,x[1])}
  }catch(e){console.warn(e)}
  R3.setRenderTarget(null);const n=L.size||1,t0=performance.now();
  while(L.size&&performance.now()-t0<4e4&&id===warmShaders.id){L.forEach(m=>{const p=R3.properties.get(m).currentProgram;if(!p||p.isReady())L.delete(m)});tick&&tick(1-L.size/n);await new Promise(r=>setTimeout(r,20))}
  if(id===warmShaders.id)warming=0}
warmShaders.id=0;
const perf={t:0,n:0,low:0,wait:2};
function watchPerf(dt){ // 느리면 해상도 → 화질 순서로 낮춘다
  if(!autoQ||document.hidden||warming){perf.t=perf.n=0;return}perf.t+=dt;perf.n++;if(perf.t<2.5)return;const f=perf.n/perf.t;perf.t=perf.n=0;if(perf.wait-->0&&f>14)return;if(f<27){if(++perf.low>1||f<14){perf.low=0;perf.wait=1;if(resScale>.8&&f>=14){resScale=.75;resize()}else if(qual==='ult')setQuality('hi');else if(qual==='hi')setQuality('mid');else if(qual==='mid')setQuality('lo');else if(resScale>.6){resScale=.6;resize()}}}else perf.low=0}
