/* =========================================================
   연출: 장면 카메라 · 대화 카메라 · 한 글자씩 나오는 대사 · 왕국 이름 · 파편 알림
   ========================================================= */
// 장면 하나: a 자리에서 b 자리까지 t초 동안 천천히 옮긴다. [카메라 x, 높이, z, 바라보는 곳 x, 높이, z]
const SHOT={
  sky:{a:[57,17,55,38.5,1,29],b:[49,8.5,46,38.5,2.6,28.5],t:13},
  tower:{a:[42.4,1.2,36.4,38.8,2.5,28.5],b:[40.6,1.25,35.6,38.5,3.1,28.5],t:12},
  lake:{a:[3,6.6,11.5,10,.5,24],b:[6.6,7.2,11,10.8,1,25],t:13},
  shore:{a:[1.8,1.8,20.4,10,.1,23],b:[2.2,2.2,18.9,10.4,.4,23.6],t:13},
  canal:{a:[64.3,4.3,46.4,64,.6,32],b:[64.2,3.6,42.4,64.2,1.4,28],t:13},
  gas:{a:[66.9,1.7,45.2,63.4,.4,36.5],b:[66.2,2.1,42.6,63.6,.8,33],t:13},
  woods:{a:[30.6,2.3,13.4,25.6,.3,6.8],b:[28.9,2.6,11.8,25.6,.5,5],t:13},
  falls:{a:[36.2,1.1,8.4,37.9,1.5,2.4],b:[37.1,1.3,7,38,1.7,2.2],t:12},
  react:{a:[55.8,1.4,58.7,52.9,1.8,54],b:[54.8,1.8,58.4,53,2.1,54],t:12},
  yard:{a:[45.3,1.5,55.3,37.9,2.3,49.6],b:[43.7,1.8,55.6,37.9,2.7,49.8],t:13},
  river:{a:[50.6,1.5,36.9,42,.3,36.9],b:[45.4,1.2,36.9,38.8,.8,36.9],t:12},
  bridge:{a:[38.9,1.6,43,38.4,1.2,35],b:[38.7,1.45,40.6,38.4,1.15,34.5],t:12},
  wall:{a:[11.8,1.1,39.6,11.1,3,29],b:[11.5,1.7,36.4,11.1,3.3,28.5],t:12},
  field:{a:[29.6,1.2,41.2,26.4,.4,38.4],b:[28.4,1.6,41,26.2,.5,38.6],t:11},
  gem:{a:[42,4.8,33.4,38.5,5.4,28.5],b:[36.4,6.4,33,38.5,5.8,28.5],t:12},
  final:{a:[38.5,8,38,38.5,5,28.5],b:[47,23,63,38.5,0,27],t:15},
  oasis:{a:[72.6,3.4,57.4,65.4,.2,50.6],b:[70.6,2.7,56.4,65,.3,50.2],t:13},
  gate:{a:[31.4,3.4,9.2,26,.3,2.6],b:[29.2,2.8,7.8,26,.4,2.2],t:13},
  ruins:{a:[13,2.6,14.4,13,1.1,6],b:[13,1.9,12.4,13,1.35,5.6],t:12},
  court:{a:[45.6,2.1,27.6,42.4,1.2,21.8],b:[44,1.7,26.4,42.4,1.6,21],t:12},
  loco:{a:[36.2,1.7,50,32.2,.6,46.4],b:[34.8,1.35,49,32,.7,46.4],t:12},
  // 달리는 기차 옆을 함께 따라간다
  train:{t:12,f(){const c=cars[0],a=c.rotation.y,p=c.position,dx=38.5-p.x,dz=51-p.z,l=Math.hypot(dx,dz)||1;return [p.x+dx/l*3+Math.sin(a)*1.6,p.y+1.25,p.z+dz/l*3+Math.cos(a)*1.6,p.x-Math.sin(a)*.5,p.y+.5,p.z-Math.cos(a)*.5]}},
  t1:{a:[43.4,.95,35.4,38.2,3.3,28.2],b:[41.2,1.25,36.2,38.4,3.7,28.2],t:15},
  t2:{a:[3.4,2.3,18.1,10,2.1,28],b:[8.6,2.9,17.9,11.2,2.6,28],t:15},
  t3:{a:[31.2,1.1,55.3,38.6,3.2,49],b:[34.4,1.5,55.6,38.6,3.4,49],t:15}
};
const TITLE=['t1','t2','t3'];
const EYE={x:38.5,z:29};                                     // 잔디테일을 켤 기준 자리
const CIN={m:'',k:null,t:0,n:0,bl:0,bd:0,p:V3(),q:new THREE.Quaternion(),veil:-1};
function aimCam(v,see){
  const [px,,pz,lx,ly,lz]=v,py=Math.max(v[1],hAt(px,pz)+.4),d=Math.hypot(px-lx,py-ly,pz-lz)||1,g=Math.min(.6,9/d);
  cam.position.set(px,py,pz);cam.lookAt(lx,ly,lz);U.pl.value.set(lx,Math.min(ly,1.4),lz);U.see.value=see?1:0;
  FU.uGC.value.set(px+(lx-px)*g,0,pz+(lz-pz)*g);EYE.x=px+(lx-px)*g;EYE.z=pz+(lz-pz)*g;FOC.on=1;FOC.d=d;
}
// 막힌 곳 없이 두 사람을 볼 수 있는 자리인지 살핀다
function clearView(px,py,pz,lx,ly,lz){
  for(let i=1;i<=9;i++){const k=i/9,x=lx+(px-lx)*k,z=lz+(pz-lz)*k,y=ly+(py-ly)*k,a=Math.floor(x),b=Math.floor(z);if(!inB(a,b))return false;const o=objAt(a,b);if(hAt(x,z)+(topMap[b*MW+a]||(o&&i>2?Math.min(TOPH[o.k]||0,2):0))>y-.12)return false}
  return true;
}
// 말하는 사람의 얼굴을 상대의 어깨 너머로 잡는다. 말이 바뀌면 반대쪽에서 다시 잡는다
function talkView(dt){
  const K=S.talk,w=K.lines[K.i][0],near=n=>Math.hypot(n.px/T+.5-P.wx,n.py/T+.5-P.wz)<3.2;
  if(w&&w!=='me'){const n=NPCI[w];K.npc=n&&npcShown(n)&&near(n)?w:null;if(!K.npc)return null}
  const n=K.npc&&NPCI[K.npc],me=[P.wx,P.gy,P.wz],port=cam.aspect<1,sp=w==='me'||!w&&K.sp!==K.npc?'me':K.npc;
  if(!n&&w!=='me')return null;
  if(K.sp!==sp){if(K.sp!==undefined)K.cut=1;K.sp=sp;K.ct=0}
  K.ct=(K.ct||0)+dt;const push=RM.matches?1:1-.07*(1-Math.exp(-K.ct*.35));
  if(!n){const f=[Math.sin(P.ang),Math.cos(P.ang)],r=(port?3.6:2.75)*push;
    for(const s of [1,-1]){const v=[me[0]+f[0]*r+f[1]*s*.95,me[1]+1.42,me[2]+f[1]*r-f[0]*s*.95,me[0]+f[1]*s*.1,me[1]+(port?.5:.72),me[2]-f[0]*s*.1];if(clearView(...v))return v}return null}
  const he=[n.px/T+.5,walkH(n.px/T+.5,n.py/T+.5),n.py/T+.5],[X,Y]=sp==='me'?[me,he]:[he,me];
  let dx=X[0]-Y[0],dz=X[2]-Y[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const ax=he[0]-me[0],az=he[2]-me[2],m=Math.hypot(ax,az)||1;
  const hs=(sp==='me'?1:bodies[K.npc]?.g.scale.x||1),bk=(port?2.7:1.55)*push,sd=port?.75:.95;
  for(const s of K.side?[K.side]:[1,-1]){const ox=az/m*s*sd,oz=-ax/m*s*sd,v=[Y[0]-dx*bk+ox,Y[1]+1.5,Y[2]-dz*bk+oz,lerp(X[0],Y[0],.2),X[1]+(port?.5:.74)*hs,lerp(X[2],Y[2],.2)];
    if(clearView(...v)){K.side=s;return v}}
  return null;
}
const cineKey=()=>{const K=S.talk;if(!K||!K.cam)return null;for(let i=K.i;i>=0;i--)if(K.cam[i]!==undefined)return K.cam[i];return null};
function stepCam(dt,tm){
  let m='f',v=null,s=null;
  if(!S.role){m='T';const k=RM.matches?'t1':TITLE[CIN.n%TITLE.length];if(CIN.k!==k||CIN.m!=='T'){CIN.k=k;CIN.t=0}s=SHOT[k];if(!RM.matches&&CIN.t>s.t){CIN.n++;CIN.k=TITLE[CIN.n%TITLE.length];CIN.t=0;s=SHOT[CIN.k]}}
  else{const k=cineKey();if(k&&SHOT[k]){m='c';if(CIN.k!==k||CIN.m!=='c'){CIN.k=k;CIN.t=0;SFX('cut',k)}s=SHOT[k]}else if(S.talk&&(v=talkView(dt)))m='t'}
  if(s){CIN.t+=dt;const k=RM.matches?.6:m==='T'?CIN.t/s.t:1-Math.pow(1-Math.min(1,CIN.t/s.t),1.8);v=s.f?s.f(k):s.a.map((a,i)=>a+(s.b[i]-a)*k)}
  // 걷다가 말을 걸면 부드럽게 다가가고, 말하는 사람이 바뀌면 바로 자른다
  if(m!==CIN.m){if(!RM.matches&&(m==='t'&&CIN.m==='f'||m==='f'&&CIN.m==='t')){CIN.bl=CIN.bd=.55;CIN.p.copy(cam.position);CIN.q.copy(cam.quaternion)}else CIN.bl=0;if(m==='f'&&CIN.m!=='t')CAM.init=0;CIN.m=m;$('app').classList.toggle('cine',m==='c')}
  if(m==='t'&&S.talk.cut){S.talk.cut=0;CIN.bl=0}
  const fv=(cam.aspect<1?44:36)+(m==='c'?(cam.aspect<1?16:12):m==='T'?6:0);if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}
  if(v){aimCam(v,m==='t');if(m==='T'){cam.aspect>1.1?cam.rotateY(.2):cam.rotateX(-.17);cam.updateMatrixWorld()}}else{followCam(dt);FOC.on=0;EYE.x=P.wx;EYE.z=P.wz}
  if(CIN.bl>0){CIN.bl-=dt;const k=smooth(0,1,1-Math.max(0,CIN.bl)/CIN.bd),q=_cq.copy(cam.quaternion);cam.position.lerpVectors(CIN.p,_cv.copy(cam.position),k);cam.quaternion.slerpQuaternions(CIN.q,q,k)}
  PU.uSc.value=vh/(2*Math.tan(cam.fov*Math.PI/360));
  const vl=m!=='T'||RM.matches?0:Math.max(1-CIN.t/.9,(CIN.t-SHOT[CIN.k].t+.8)/.8,0);if(vl!==CIN.veil){CIN.veil=vl;$('veil').style.opacity=clamp(vl,0,1)}
}
const _cq=new THREE.Quaternion(),_cv=V3();

/* ---------- 한 글자씩 나오는 대사 ---------- */
const TYP={on:false,t:'',i:0,b:0};
function typeLine(t,w){
  const e=$('line');TYP.t=t;TYP.i=0;TYP.b=0;TYP.w=w;TYP.on=!RM.matches&&t.length>1;TYP.k=0;
  if(!TYP.on){e.textContent=t;return}
  e.innerHTML='<span></span><span class="un"></span>';e.lastChild.textContent=t;
}
function typeEnd(){TYP.on=false;$('line').textContent=TYP.t}
function stepTalk(dt){
  const K=S.talk;if(!K){TYP.on=false;return}
  if(TYP.on){TYP.i+=dt*(K.cam&&!TYP.w?30:44);const n=Math.min(TYP.t.length,Math.floor(TYP.i)),e=$('line');if(n!==TYP.k&&e.children.length===2){TYP.k=n;e.firstChild.textContent=TYP.t.slice(0,n);e.lastChild.textContent=TYP.t.slice(n);if(TYP.w&&n-TYP.b>=2&&/[^\s.,!?…]/.test(TYP.t[n-1]||'')){TYP.b=n;SFX('blip',TYP.w)}}if(n>=TYP.t.length)typeEnd();return}
  // 처음 이야기는 읽을 시간이 지나면 저절로 넘어간다
  if(K.auto&&!TYP.w&&!K.ask&&!RM.matches){K.wt=(K.wt||0)+dt;if(K.wt>1.5+TYP.t.length*.045){K.wt=0;nextLine()}}
}
function skipCine(){const K=S.talk;if(!K||K.skip===undefined||K.i>=K.skip)return;TYP.on=false;K.i=K.skip-1;nextLine()}

/* ---------- 왕국에 들어설 때 이름, 파편을 얻을 때 알림 ---------- */
function replay(e){e.hidden=false;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');clearTimeout(e._h);e._h=setTimeout(()=>e.hidden=true,3900)}
function zoneTitle(z){const e=$('zoneT');e.innerHTML=`<b>${ZONES[z].name}</b><span>${ZONES[z].sub}</span>`;replay(e);SFX('zone')}
const SHC={a:'#79d5cb',n:'#8fdc9f',k:'#8fbcf5',c:'#dc9fe6',t:'#f3b06c'};
const shardSvg=(k,on=1)=>`<svg viewBox="0 0 40 60" width="40" height="60" aria-hidden="true" style="${on?'':'opacity:.25'}"><path d="M20 2 34 18 20 58 6 18z" fill="${on?SHC[k]:'#8a9698'}"/><path d="M20 2 26 19 20 58 14 19z" fill="#fff" opacity=".42"/><path d="M20 2 14 19 6 18z" fill="#fff" opacity=".62"/><path d="M34 18 26 19 20 58z" fill="#0b2a30" opacity=".26"/><path d="M6 18 14 19 26 19 34 18" fill="none" stroke="#fff" stroke-opacity=".7"/></svg>`;
function shardShow(k){const e=$('shardT');e.innerHTML=`<div class="big">${shardSvg(k)}</div><b>${SHARDS[k]}의 균형의 파편</b><div class="row">${Object.keys(SHARDS).map(s=>shardSvg(s,S.shards.includes(s))).join('')}</div><span>${S.shards.length}/5 · 대륙 균형: ${balText()}</span>`;replay(e);SFX('shard')}

/* ---------- 균형의 탑에서 하늘로 솟는 빛 ---------- */
let beamM=null,ringM=null;
function makeBeam(){
  const u={c:{value:lin('#bff5cf')},a:{value:0},tm:U.time};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;uniform float a,tm;varying vec2 vU;varying vec3 vN,vV;void main(){float e=pow(abs(dot(vN,vV)),1.6),f=.7+.3*sin(vU.y*34.-tm*6.+sin(vU.x*12.566)*1.5);gl_FragColor=vec4(c*e*f*a*pow(1.-vU.y,.6),1.);}'});
  beamM=new THREE.Mesh(new THREE.CylinderGeometry(1.7,.42,46,28,1,true).translate(0,23,0),m);beamM.position.set(38.5,5.6,28.5);beamM.visible=false;scene.add(beamM);
  const r=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float a,tm;varying vec2 vU;void main(){float d=length(vU),k=fract(tm*.22);float r=exp(-pow((d-k)*22.,2.))*(1.-k);gl_FragColor=vec4(c*r*a*1.3*step(d,1.),1.);}'});
  ringM=new THREE.Mesh(new THREE.PlaneGeometry(110,110).rotateX(-Math.PI/2),r);ringM.position.set(38.5,3.2,28.5);ringM.visible=false;scene.add(ringM);
}
function stepBeam(dt){if(!beamM)return;const on=S.q.tower>=2&&S.role&&(CIN.m==='c'||S.beam>0);if(S.beam>0)S.beam-=dt;const u=beamM.material.uniforms.a;u.value=lerp(u.value,on?1.5:0,1-Math.exp(-dt*1.6));beamM.visible=ringM.visible=u.value>.02&&!!FX.emis}
