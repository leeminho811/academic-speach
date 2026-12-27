/* =========================================================
   길 안내: 목표 찾기 · 바닥의 금빛 화살표 · 목표의 빛기둥 · 작은 지도
   ========================================================= */
const NAV={on:true,t:0,mt:0,kt:3,key:'',goal:null,D:new Int32Array(MW*MH),pts:[],len:[],L:0,cell:-1,far:0,a:0};
const objOf=(k,f=()=>1)=>{const o=objs.find(o=>o.k===k&&f(o));return o&&{x:o.x+o.w/2,z:o.y+o.h/2,r:[o.x,o.y,o.x+o.w-1,o.y+o.h-1]}};
const npcOf=id=>{const n=NPCI[id];return n&&npcShown(n)?{x:n.px/T+.5,z:n.py/T+.5,r:[n.x,n.y,n.x,n.y]}:null};
// 지금 자리에서 걸어서 갈 수 있는 칸. 길이 열리거나 막힐 때만 다시 센다
const WLK={k:'',m:new Uint8Array(MW*MH)};
function walkSet(){
  const k=[S.gear,banned(),S.q.n>=3,S.q.c1>=3].join(),m=WLK.m,s=P.y*MW+P.x;if(k===WLK.k&&m[s])return m;
  WLK.k=k;m.fill(0);m[s]=1;const q=[[P.x,P.y]];
  while(q.length){const [x,y]=q.pop();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+i,b=y+j;if(!inB(a,b)||m[b*MW+a])continue;const w=blockedWhy(a,b);if(w&&!(w==='npc'&&npcAt(a,b).wander))continue;m[b*MW+a]=1;q.push([a,b])}}
  return m;
}
// 물가: 수역 b의 칸 가운데 걸어서 닿을 수 있는 가장 가까운 칸
function shoreOf(b){let m=null,d=1e9;const W=walkSet();for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(wb[y][x]!==b)continue;const e=Math.hypot(x+.5-P.wx,y+.5-P.wz);if(e<d&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>inB(x+i,y+j)&&W[(y+j)*MW+x+i])){d=e;m={x:x+.5,z:y+.5,r:[x,y,x,y]}}}return m}
const subOf=()=>{let m=null,d=1e9;for(const o of objs){if(o.k!=='sub'||S.dex[o.sid])continue;const e=Math.hypot(o.x-P.x,o.y-P.y);if(e<d){d=e;m={x:o.x+.5,z:o.y+.5,r:[o.x,o.y,o.x,o.y]}}}return m||(S.dex.nriver?null:shoreOf(SUBS.nriver.water))};
const nearest=L=>L.filter(Boolean).reduce((m,g)=>!m||Math.hypot(g.x-P.wx,g.z-P.wz)<Math.hypot(m.x-P.wx,m.z-P.wz)?g:m,null);
// 지금 목표가 가리키는 사람이나 물건
const goalPos=()=>posOf(goalInfo().k);
function posOf(k){
  const q=S.q,E=S.ev;
  switch(k){
    case 'a1':return banned()?null:q.a1===0?npcOf('elder'):q.a1===1?shoreOf('alake'):objOf('apipe');
    case 'a2':return banned()?null:angry()?objOf('ninn'):npcOf(q.a2===2?'keeper':'king');
    case 'k1':return q.k1===0?npcOf('water'):q.k1===1?shoreOf('koasis'):q.k1===2?objOf('kchan',o=>o.v===S.dig):S.gear?objOf('kware'):npcOf('mira');
    case 'k2':return q.k2===1?npcOf('quarry'):objOf('kchan',o=>o.v===S.fixed);
    case 'c1':return q.c1===0?npcOf('iris'):q.c1===2?objOf('cgate'):nearest([!S.cn.w&&shoreOf('cwest'),!S.cn.e&&shoreOf('ceast')]);
    case 'c2':{const i=nextDoor();return i<0?npcOf('iris'):objOf('cdoor',o=>o.v===i)}
    case 't':return q.t===0?npcOf('driver'):objOf('treactor');
    case 't2':return npcOf(q.t2===0?'post':'cargo');
    case 'j':return npcOf(q.j===1&&!S.wit.c?'iris':q.j===1&&!S.wit.t?'driver':'judge');
    case 'tower':return objOf('ntower');
    case 'key':return S.notes.length===S.sold.length?subOf():isNight()?npcOf('merchant'):objOf('ninn');
    case 'inn':return objOf('ninn');
    case 'm':return npcOf('iris');
    case 'dex':return subOf();
    case 's1':return npcOf(q.s1===1&&!S.antacid?'pharm':'marco');
    case 's2':return npcOf('terra');case 's3':return npcOf('cook');case 's4':return npcOf('kid');
    case 'n':return npcOf(q.n>=2?'orten':S.rosa?'ceru':'rosa');
    case 'k':return q.k===0?npcOf('albe'):S.gear?objOf('kpipe'):npcOf('mira');
    case 'c':return q.c===0||S.rv.mo&&S.rv.phe?npcOf('iris'):nearest([!S.rv.mo&&shoreOf('cmo'),!S.rv.phe&&shoreOf('cphe')]);
    case 'h':return q.h===0||S.handle?npcOf('heron'):posOf(q.t<2?'t':'t2');
    case 'co':return S.key?objOf('nseal'):posOf('key');
    // 돌발 퀘스트: 아직 살펴보지 않은 곳 가운데 가까운 곳
    case 'ev':return E.k==='cart'?npcOf('carter'):E.k==='meter'?nearest(E.pair.filter(z=>!E.ok.includes(z)).map(z=>objOf('phm',o=>o.z===z))):
      nearest([0,1,2,3,4].filter(v=>!E.chk[v]).map(v=>objOf('kgut',o=>o.v===v)))||nearest([0,1,2,3,4].filter(v=>!E.cov[v]).map(v=>objOf('kgut',o=>o.v===v&&o.m==='marble')));
  }
  return null;
}
// 목표에서 거꾸로 퍼져 나가며 모든 칸의 거리를 잰다. 길 위를 조금 더 싸게 쳐서 큰길로 이끈다
function goalField(g){
  const D=NAV.D,B=Array.from({length:32},()=>[]),INF=1e8;D.fill(INF);let n=0;
  const ok=(x,y)=>{const w=blockedWhy(x,y);return !w||w==='npc'&&!!npcAt(x,y).wander},road=(x,y)=>'pb'.includes(map[y][x]);
  const [a,b,c,d]=g.r;for(let y=b-1;y<=d+1;y++)for(let x=a-1;x<=c+1;x++){const in1=x>=a&&x<=c,in2=y>=b&&y<=d;if(in1===in2||!ok(x,y))continue;D[y*MW+x]=0;B[0].push(y*MW+x);n++}
  for(let v=0;n>0;v++){const Q=B[v&31];while(Q.length){const i=Q.pop();n--;if(D[i]!==v)continue;const x=i%MW,y=(i-x)/MW;
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){if(!j&&!k||!ok(x+k,y+j)||j&&k&&(!ok(x+k,y)||!ok(x,y+j)))continue;
      const e=v+(j&&k?14:10)*(road(x+k,y+j)?1:1.5),m=(y+j)*MW+x+k;if(e<D[m]){D[m]=e;B[e&31].push(m);n++}}}}
}
function goalPath(){
  const D=NAV.D;let x=P.x,y=P.y,v=D[y*MW+x],p=[];
  if(v<1e8)for(let i=0;i<400;i++){p.push([x+.5,y+.5]);if(v===0)break;let bx=x,by=y,bv=1e9;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){if(!j&&!k||!inB(x+k,y+j))continue;const e=D[(y+j)*MW+x+k];if(e>=v||j&&k&&(D[y*MW+x+k]>=1e8||D[(y+j)*MW+x]>=1e8))continue;const c=e+(j&&k?14:10);if(c<bv){bv=c;bx=x+k;by=y+j}}if(bx===x&&by===y)break;x=bx;y=by;v=D[y*MW+x]}
  // 목표 쪽부터 세어 두면 걸어가도 화살표가 따라 밀리지 않는다
  p.reverse();for(let t=0;t<2;t++){if(p.length<3)break;const q=[p[0]];for(let i=0;i<p.length-1;i++){const [a,b]=[p[i],p[i+1]];if(i)q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(i<p.length-2)q.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}q.push(p[p.length-1]);p=q}
  NAV.pts=p;NAV.len=[0];for(let i=1;i<p.length;i++)NAV.len.push(NAV.len[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));NAV.L=p.length>1?NAV.len[p.length-1]:0;
}

/* ---------- 바닥 화살표와 빛기둥 ---------- */
const CHV=24,CSP=1.05;let chevM=null,colM=null,padM=null;
function makeGuide(){
  const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(.74,.74).rotateX(-Math.PI/2);g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);
  for(const [n,s] of [['aP',4],['aR',2]])g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(CHV*s),s).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.ShaderMaterial({uniforms:{c:{value:lin('#ffc64d')},k:{value:1}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
    vertexShader:'attribute vec4 aP;attribute vec2 aR;varying vec2 vU;varying float vA;void main(){vU=uv*2.-1.;vA=aP.w;vec3 p=position;p.y+=p.z*aR.y;float s=sin(aR.x),c=cos(aR.x);p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);gl_Position=projectionMatrix*viewMatrix*vec4(p+aP.xyz,1.);}',
    fragmentShader:'uniform vec3 c;uniform float k;varying vec2 vU;varying float vA;void main(){vec2 u=vU;float d=abs(-u.y*.9+abs(u.x)*.72-.18),e=max(d-.185,abs(u.x)-.72),w=fwidth(e)+.001;float i=1.-smoothstep(-w,w,e),o=1.-smoothstep(.02,.2,e);gl_FragColor=vec4(mix(vec3(.035,.016,0.),c*k,i),vA*max(i*.96,o*.6));if(gl_FragColor.a<.01)discard;}'});
  chevM=new THREE.Mesh(g,m);chevM.frustumCulled=false;chevM.renderOrder=3;chevM.visible=false;scene.add(chevM);
  const u={c:{value:lin('#ffd27a')},a:{value:0},tm:U.time};
  colM=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,9,24,1,true).translate(0,4.5,0),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;uniform float a,tm;varying vec2 vU;varying vec3 vN,vV;void main(){float e=pow(abs(dot(vN,vV)),1.4);gl_FragColor=vec4(c*e*a*pow(1.-vU.y,1.7)*(.85+.15*sin(vU.y*26.-tm*4.)),1.);}'}));
  padM=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float a,tm;varying vec2 vU;void main(){float d=length(vU),k=fract(tm*.45);float r=exp(-pow((d-.3-k*.65)*16.,2.))*(1.-k)+exp(-pow((d-.34)*24.,2.))*.8;gl_FragColor=vec4(c*r*a*1.6*step(d,1.),1.);}'}));
  for(const m of [colM,padM]){m.frustumCulled=false;m.visible=false;m.renderOrder=3;scene.add(m)}
}
function stepGuide(dt,tm){
  if(!chevM||!S.role){if(chevM)chevM.visible=colM.visible=padM.visible=false;return}
  if((NAV.t-=dt)<0){NAV.t=.35;const g=goalPos(),k=g?[...g.r,S.gear,S.banUntil,S.q.n>=3,S.q.c1>=3,S.q.j,S.postOn,S.ev?.k].join():'';if(k!==NAV.key){NAV.key=k;NAV.cell=-1;if(g)goalField(g);else{NAV.pts=[];NAV.L=0}}NAV.goal=g}
  const c=P.y*MW+P.x;if(NAV.goal&&c!==NAV.cell){NAV.cell=c;goalPath()}
  const G=NAV.goal,show=NAV.on&&G&&!S.talk&&!S.modal&&CIN.m==='f';NAV.far=G?Math.hypot(G.x-P.wx,G.z-P.wz):0;
  NAV.a=lerp(NAV.a,show?1:0,1-Math.exp(-dt*(show?3:9)));
  const p=NAV.pts,L=NAV.L,A=chevM.geometry.attributes.aP,R=chevM.geometry.attributes.aR;let n=0;
  if(NAV.a>.02&&p.length>1){const fl=RM.matches?0:(tm*.55)%1;let j=p.length-1;
    for(let i=Math.floor((L-.9)/CSP+fl);i>=0&&n<CHV;i--){const s=(i+1-fl)*CSP-.35,q=L-s;if(q<.9||s<.1)continue;if(q>17)break;while(j>1&&NAV.len[j-1]>s)j--;
      const a=p[j-1],b=p[j],k=(s-NAV.len[j-1])/(NAV.len[j]-NAV.len[j-1]||1),x=lerp(a[0],b[0],k),z=lerp(a[1],b[1],k),l=Math.hypot(a[0]-b[0],a[1]-b[1])||1,dx=(a[0]-b[0])/l,dz=(a[1]-b[1])/l;
      const y0=walkH(x-dx*.2,z-dz*.2),y1=walkH(x+dx*.2,z+dz*.2),near=Math.hypot(x-P.wx,z-P.wz);
      A.setXYZW(n,x,Math.max(walkH(x,z),(y0+y1)/2)+.05,z,NAV.a*smooth(.75,1.5,near)*(1-smooth(9,17,q))*smooth(0,.7,s));R.setXY(n,Math.atan2(dx,dz),clamp((y1-y0)/.4,-1,1));n++}}
  chevM.geometry.instanceCount=n;chevM.visible=n>0;A.needsUpdate=R.needsUpdate=true;chevM.material.uniforms.k.value=lerp(1.25,1.9,LIT.night);
  const v=G?NAV.a*smooth(2.2,4.5,NAV.far):0;colM.material.uniforms.a.value=v*lerp(.8,.55,LIT.night);colM.visible=padM.visible=v>.02;
  if(G&&v>.02){const y=Math.max(walkH(G.x,G.z),0);colM.position.set(G.x,y,G.z);padM.position.set(G.x,y+.07,G.z)}
  // 완성된 지도 그림은 세상이 바뀌었을 때만, 멈춰 있는 틈에 다시 찍는다
  if((NAV.kt-=dt)<0){NAV.kt=1.5;if(!lazyB&&(S.modal||S.talk||P.spd<.1)&&mapKey!==worldKey())worldMap()}
  if((NAV.mt-=dt)<0&&!S.modal&&CIN.m!=='c'){NAV.mt=.08;drawMini()}
}
function toggleGuide(){NAV.on=!NAV.on;$('mm').setAttribute('aria-pressed',NAV.on);SFX('pick');toast(NAV.on?'길 안내를 켰다':'길 안내를 껐다')}

/* ---------- 작은 지도 ---------- */
const mmC=$('mmc'),mmX=mmC.getContext('2d');
function drawMini(){
  const w=mmC.clientWidth,r=Math.min(2,devicePixelRatio||1),g=mmX;if(!w||!mapImg)return;if(mmC.width!==Math.round(w*r))mmC.width=mmC.height=Math.round(w*r);
  const C=w/2,s=C/(w>130?11:9),k=mapImg.width/MW,X=x=>C+(x-P.wx)*s,Y=z=>C+(z-P.wz)*s,h=C/s;
  g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,w);g.save();g.beginPath();g.arc(C,C,C-3,0,7);g.clip();g.fillStyle='#16211f';g.fillRect(0,0,w,w);
  g.drawImage(mapImg,(P.wx-h)*k,(P.wz-h)*k,h*2*k,h*2*k,0,0,w,w);g.fillStyle=`rgba(10,18,44,${.12+LIT.night*.4})`;g.fillRect(0,0,w,w);
  // 카메라가 보는 방향
  const f=Math.atan2(-Math.cos(CAM.y),-Math.sin(CAM.y)),cg=g.createRadialGradient(C,C,4,C,C,C*.8);cg.addColorStop(0,'rgba(255,255,255,.42)');cg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=cg;g.beginPath();g.moveTo(C,C);g.arc(C,C,C,f-.5,f+.5);g.fill();
  const G=NAV.goal,p=NAV.pts;
  if(NAV.on&&p.length>1){g.beginPath();for(let i=p.length-1;i>=0;i--)g.lineTo(X(p[i][0]),Y(p[i][1]));g.lineJoin=g.lineCap='round';g.strokeStyle='rgba(20,12,0,.6)';g.lineWidth=5;g.stroke();g.strokeStyle='#ffce5e';g.lineWidth=2.5;g.stroke()}
  for(const n of npcs){if(!npcShown(n))continue;const x=X(n.px/T+.5),y=Y(n.py/T+.5),m=markOf(n);g.beginPath();g.arc(x,y,m?4.5:2.6,0,7);g.fillStyle=m==='?'?'#7fe6da':m?'#ffd166':'#f3ead7';g.fill();if(m){g.strokeStyle='#1a1510';g.lineWidth=1.5;g.stroke()}}
  if(G){let x=X(G.x),y=Y(G.z);const d=Math.hypot(x-C,y-C),m=C-13;
    if(d>m){const a=Math.atan2(y-C,x-C);x=C+Math.cos(a)*m;y=C+Math.sin(a)*m;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(9,0);g.lineTo(-5,-7);g.lineTo(-2,0);g.lineTo(-5,7);g.closePath()}else{g.save();g.translate(x,y);g.rotate(Math.PI/4);g.beginPath();g.rect(-5.5,-5.5,11,11)}
    g.fillStyle='#ffce5e';g.fill();g.strokeStyle='#1a1510';g.lineWidth=2;g.stroke();g.restore()}
  g.save();g.translate(C,C);g.rotate(Math.PI-P.ang);g.beginPath();g.moveTo(0,-8.5);g.lineTo(6.2,7);g.lineTo(0,3.8);g.lineTo(-6.2,7);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle='#16211f';g.lineWidth=2;g.stroke();g.restore();g.restore();
  g.beginPath();g.arc(C,C,C-2.5,0,7);g.strokeStyle='rgba(13,21,23,.9)';g.lineWidth=5;g.stroke();g.strokeStyle='#d9b25c';g.lineWidth=1.5;g.stroke();
  g.font='600 13px '+OVF;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#0d1517';g.beginPath();g.arc(C,10,10,0,7);g.fill();g.fillStyle='#f3ead7';g.fillText('북',C,10.5);
  const t=G?`목표까지 ${Math.max(1,Math.round(NAV.L>1?NAV.L:NAV.far))}m`:'';if(NAV.txt!==t){NAV.txt=t;$('mmd').textContent=t}
}
