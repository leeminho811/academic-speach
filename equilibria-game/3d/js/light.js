/* =========================================================
   하늘 · 해와 달 · 그림자(Shadow Mapping) · 점광원 · 입자(Particles)
   ========================================================= */
const SKYU={top:{value:C3('#3f7fc8')},hor:{value:C3('#cfe4f0')},glo:{value:C3('#ffd9a0')},sd:{value:V3(0,1,0)},sg:{value:1},star:{value:0},t:U.time,cl:{value:1}};
const skyMat=new THREE.ShaderMaterial({uniforms:SKYU,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 vD;uniform vec3 top,hor,glo,sd;uniform float sg,star,t,cl;${GLN}
  float cd(vec2 p){return fbs(p)*.72+fbs(p*2.7+4.)*.3;}
  void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(hor,top,pow(h,.5));float s=max(dot(d,sd),0.);c+=glo*(pow(s,6.)*.3+pow(s,60.)*.6)*sg*(1.-star*.6);
    vec3 A=normalize(cross(sd,vec3(0.,1.,.01))),B=cross(A,sd);vec2 m=vec2(dot(d,A),dot(d,B))/.05;float rr=dot(m,m)+(dot(d,sd)<0.?99.:0.);
    if(star<.5)c+=glo*smoothstep(.9992,.9996,s)*14.*sg;
    if(star>.01){ // 별: 크기와 빛깔이 저마다 다르고 은하수 둘레에 더 많다
      float mw=exp(-pow(dot(d,normalize(vec3(.42,.5,-.75))),2.)*13.),md=fbs(d.xz*4.+d.y*3.);c+=mix(vec3(.10,.13,.26),vec3(.26,.2,.32),md)*mw*smoothstep(.3,.8,md)*star*.55*smoothstep(0.,.3,d.y);
      for(int k=0;k<2;k++){float z=k==0?150.:260.;vec3 q=floor(d*z);float r=h21(q.xy+q.z*7.7);vec3 f=fract(d*z)-.5;float tw=.65+.35*sin(t*(1.5+r*40.)+r*600.);c+=mix(vec3(.65,.8,1.2),vec3(1.2,.95,.7),fract(r*91.))*smoothstep(k==0?.9972:.9962-mw*.004,1.,r)*smoothstep(.5,.12,length(f))*tw*star*smoothstep(0.,.22,d.y)*(k==0?3.4:1.5);}
      // 달: 분화구와 그늘진 쪽이 있는 공
      if(rr<1.){float z=sqrt(1.-rr),cr=smoothstep(.42,.62,fbs(m*1.7+7.))*.34+fbs(m*5.+3.)*.22,li=smoothstep(-.12,.5,dot(vec3(m,z),normalize(vec3(-.5,.3,.75))));c=mix(c,vec3(1.,.96,.86)*(1.1-cr)*li*2.7+vec3(.015,.02,.04),smoothstep(1.,.92,rr)*star);}
      c+=vec3(.42,.52,.85)*(exp(-max(sqrt(rr)-1.,0.)*.62)*.3)*star;}
    if(d.y>.01&&cl>.5){ // 구름: 해를 향한 쪽이 밝고 반대쪽은 그늘진다
      vec2 p=d.xz/(d.y+.16)*1.3+t*.005;float n=cd(p),k=smoothstep(.5,.72,n)*smoothstep(.012,.15,d.y);
      if(k>.004){float li=clamp((n-cd(p+normalize(sd.xz+1e-3)*.24))*3.4+.55,0.,1.);vec3 cc=mix(hor*.6+top*.16,hor*.62+glo*(.72-.5*star),li)+glo*pow(s,9.)*(1.-k)*.9*sg;c=mix(c,cc,k*.88);}}
    if(d.y<0.)c=mix(hor*.8,hor*.45,min(1.,-d.y*3.));gl_FragColor=vec4(c,1.);}`});
const skyScene=new THREE.Scene();
const sky=new THREE.Mesh(new THREE.SphereGeometry(10,32,20),skyMat);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const sun=new THREE.DirectionalLight('#ffffff',3),hemi=new THREE.HemisphereLight('#bcd8f0','#8a7a5a',.8);
sun.castShadow=true;sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=1.6;scene.add(sun,sun.target,hemi);
{const c=sun.shadow.camera;c.near=1;c.far=90}
function setShadowSize(){const c=sun.shadow.camera,r=QL.sr;c.left=c.bottom=-r;c.right=c.top=r;c.updateProjectionMatrix();sun.shadow.mapSize.set(QL.shadow,QL.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
// 시각(시)별 하늘: [위, 지평선, 해 주변, 햇빛색, 햇빛 세기, 하늘빛 세기, 노출]
const TOD=[[0,'#0a1330','#1d2d50','#7f9fd8','#a9c0ff',.98,.6,1.3],[4.6,'#0d1740','#2a3a60','#8fa8d8','#a9c0ff',.92,.6,1.3],[5.8,'#3d5a92','#e8b09a','#ffa56a','#ffc090',1.6,.8,1.12],[7.4,'#4c86c6','#ecd6c2','#ffd498','#ffdcb0',3.1,.8,1.0],[10,'#3f82cc','#cfe4f0','#ffeccc','#fff4e4',3.6,.92,.95],[14.5,'#3f82cc','#d2e4ee','#ffe8c4','#fff2de',3.6,.92,.95],[16.8,'#4a7cc0','#ecd6c0','#ffcf98','#ffdcb4',3.3,.86,1.0],[18.3,'#4a5a9c','#f2ad86','#ff9a5e','#ffb887',2.5,.95,1.08],[19.4,'#26346a','#b0708e','#ff7f70','#d498a8',1.0,.72,1.2],[20.3,'#0d1740','#2c3968','#8098d0','#a9bcf6',.92,.6,1.3],[24,'#0a1330','#1d2d50','#7f9fd8','#a9c0ff',.98,.6,1.3]].map(a=>[a[0],C3(a[1]),C3(a[2]),C3(a[3]),C3(a[4]),a[5],a[6],a[7]]);
const LIT={exp:1,night:0,hour:8,cz:{n:0,c:0,a:0,k:0,t:0}};
let envs=null,envKey='';
const nightF=()=>{const m=curMin();if(m>=1200||m<300)return 1;if(m>=1070)return (m-1070)/130;if(m<400)return (400-m)/100;return 0};
function skyAt(h){let i=0;while(i<TOD.length-2&&h>=TOD[i+1][0])i++;const a=TOD[i],b=TOD[i+1],k=clamp((h-a[0])/(b[0]-a[0]),0,1);
  SKYU.top.value.lerpColors(a[1],b[1],k);SKYU.hor.value.lerpColors(a[2],b[2],k);SKYU.glo.value.lerpColors(a[3],b[3],k);sun.color.lerpColors(a[4],b[4],k);
  const day=h>5.2&&h<19.9,t=day?(h-5.2)/14.7:((h+24-19.9)%24)/9.3,el=Math.sin(t*Math.PI),az=lerp(-1.15,1.15,t);
  // 해는 동쪽에서 떠 남쪽 하늘을 지나 서쪽으로 진다. 그림자가 너무 길어지지 않게 고도는 최소 18도
  const e=(day?.32+el*.72:.75+el*.3);SKYU.sd.value.set(-Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e)*.72).normalize();
  if(day&&(h<7.5||h>16.3)){const g=h<12?clamp((7.5-h)/2,0,1):clamp((h-16.3)/2.2,0,1);SKYU.sd.value.y=lerp(SKYU.sd.value.y,.3,g*.8);SKYU.sd.value.normalize()}
  const dip=Math.min(Math.abs(h-5.2),Math.abs(h-19.9));                   // 해와 달이 바뀔 때는 빛을 잠깐 죽인다
  return {sun:lerp(a[5],b[5],k)*smooth(0,.4,dip),hem:lerp(a[6],b[6],k),exp:lerp(a[7],b[7],k)}}
function bakeEnvs(){ // 낮·노을·밤 하늘을 반사용 환경맵으로 굽는다 (PBR)
  const pm=new THREE.PMREMGenerator(R3),old=skyMat.uniforms.cl.value;skyScene.add(sky);envs={};
  for(const [k,h] of [['day',12],['dusk',18.1],['night',23]]){skyAt(h);SKYU.star.value=0;SKYU.sg.value=.5;envs[k]=pm.fromScene(skyScene,0,.1,100).texture}
  scene.add(sky);pm.dispose();skyMat.uniforms.cl.value=old;
}
const _ld=V3(),_lm=new THREE.Matrix4(),_lt=V3();
function updateLight(){
  const h=curMin()/60,L=skyAt(h),n=nightF();LIT.hour=h;LIT.night=n;LIT.exp=L.exp;U.night.value=n;U.cs.value=FX.shadow&&S.role?lerp(.5,.0,n):0;SKYU.star.value=n;SKYU.sg.value=h>5.2&&h<19.9?1:.5;
  const key=n>.6?'night':(h<7||h>16.9)?'dusk':'day';if(envs&&key!==envKey){envKey=key;scene.environment=envs[key]}
  sun.intensity=L.sun*(1-.5*RN.k);hemi.intensity=L.hem*(FX.pbr?.62:1.4);hemi.color.copy(SKYU.top.value).lerp(SKYU.hor.value,.55);hemi.groundColor.set('#8d7c5e').multiplyScalar(.55+.45*(1-n));
  U.sun.value.copy(SKYU.sd.value);U.sunC.value.copy(sun.color).multiplyScalar(L.sun*.33*(1-.5*RN.k));U.skyC.value.copy(SKYU.top.value);U.horC.value.copy(SKYU.hor.value);
  // 그림자 카메라는 주인공을 따라가되 텍셀 단위로만 움직여 떨림을 막는다
  const f=U.pl.value,D=SKYU.sd.value;_lm.lookAt(D,V3(),V3(0,1,0));const R=new THREE.Matrix4().copy(_lm).invert(),tx=2*QL.sr/QL.shadow;_lt.set(f.x,0,f.z-3).applyMatrix4(R);_lt.x=Math.round(_lt.x/tx)*tx;_lt.y=Math.round(_lt.y/tx)*tx;_lt.applyMatrix4(_lm);
  sun.target.position.copy(_lt);sun.position.copy(_lt).addScaledVector(D,42);sun.target.updateMatrixWorld();
}

/* ---- 점광원: 가까운 등불 몇 개만 실제 빛을 낸다 ---- */
const pls=[];
function makePointLights(){for(const l of pls){scene.remove(l);l.dispose()}pls.length=0;for(let i=0;i<QL.lights;i++){const l=new THREE.PointLight('#ffb45e',0,7,1.6);pls.push(l);scene.add(l)}}
let lampList=[];                                             // {x,y,z,c,i,r,day}
const LC={warm:'#ffb45e',teal:'#6fe8dc',cyan:'#74dcff',fire:'#ff8436',pink:'#c79aff',green:'#8fffb0'};
function rebuildLamps(){
  const L=[],A=(o,dx,y,dz,c,i,day=0,r=7)=>L.push({x:o.x+o.w/2+dx,y,z:o.y+o.h/2+dz,c:LC[c],i,day,r});
  for(const o of objs){if(o.hide&&o.hide())continue;const T2=S.q.t>=2,k=o.k;
    if((k==='nlamp'||k==='tlamp')&&lampOn(o))A(o,0,1.75,.05,'warm',11);
    else if((k==='nhouse'&&(!o.east||T2))||k==='ninn'||k==='ncourt')A(o,0,1.1,1.5,'warm',7);
    else if(k==='tterrace'&&T2)A(o,0,1,1.5,'warm',7);else if(k==='tfactory'&&T2)A(o,0,1.4,2.1,'warm',10);else if(k==='tclock'&&T2)A(o,0,3,1.8,'warm',8);
    else if(k==='treactor')T2?A(o,0,1.6,1.6,'fire',16,.6,9):0;else if(k==='apalace')A(o,0,1.5,2.7,'warm',14,0,9);else if(k==='aquartz')A(o,0,1,1.3,'teal',6);
    else if(k==='khub')A(o,0,2.4,2,'cyan',14,0,9);else if(k==='ktower'||k==='kdome')A(o,0,1.4,1.5,'cyan',7);else if(k==='kpharm')A(o,0,2,1.4,'green',7);
    else if(k==='cmaster')A(o,0,1.4,2.2,'warm',11);else if(k==='cmush')A(o,0,1,1.4,'warm',7);else if(k==='cglow')A(o,0,.5,0,'cyan',4,0,4.5);else if(k==='amine')A(o,.3,1.2,1,'warm',8,.3);else if(k==='kcrystal')A(o,0,.6,0,'cyan',2.5,0,3.5);
    else if(k==='cdoor')A(o,0,1.2,.8,S.fl[o.v]?'pink':'green',S.fl[o.v]?9:4,0,6);else if(k==='phm')A(o,0,1,.3,'cyan',3,0,3);else if(k==='kquarry')A(o,.6,1,1.5,'warm',6,0,6)}
  lampList=L}
function updateLamps(tm){
  const n=LIT.night,p=U.pl.value,c=[...lampList],me=NPCI.merchant;if(npcShown(me))c.push({x:me.px/T+.75,y:.7,z:me.py/T+.6,c:LC.warm,i:9,day:0,r:6});
  c.push({x:38.5,y:5.8,z:28.5,c:balCol(),i:20,day:.12,r:13});
  for(const l of c)l.d=(l.x-p.x)**2+(l.z-p.z+1)**2;c.sort((a,b)=>a.d-b.d);
  pls.forEach((l,i)=>{const q=c[i],k=q?FX.emis*Math.max(q.day,n)*smooth(QL.lights>3?18:13,8,Math.sqrt(q.d)):0;if(!q||k<=0){l.intensity=0;return}l.position.set(q.x,q.y+(hAt(q.x,q.z)>0?hAt(q.x,q.z):0),q.z);l.color.set(q.c);l.distance=q.r;l.intensity=q.i*k*.8*(RM.matches?1:1+Math.sin(tm*7+q.x*3)*.05)});
}

/* =========================================================
   입자: 점 하나하나를 CPU에서 움직이고 한 번에 그린다
   ========================================================= */
const PM=1400,PA={p:new Float32Array(PM*3),c:new Float32Array(PM*4),s:new Float32Array(PM*2)},parts=[];
let pts=null;const PU={uSc:{value:700}};
function makeParticles(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(PA.p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aC',new THREE.BufferAttribute(PA.c,4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aS',new THREE.BufferAttribute(PA.s,2).setUsage(THREE.DynamicDrawUsage));
  pts=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:PU,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:'attribute vec4 aC;attribute vec2 aS;varying vec4 vC;varying float vA;uniform float uSc;void main(){vC=aC;vA=aS.y;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(260.,aS.x*uSc/-m.z);}',
    fragmentShader:'varying vec4 vC;varying float vA;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=pow(1.-r,1.6);a*=vC.a;if(vA>.5){a=max(a,step(r,.09)*vC.a);}gl_FragColor=vec4(vC.rgb*a,vA>.5?0.:a);}'}));
  pts.frustumCulled=false;pts.renderOrder=6;scene.add(pts)}
// o: {x,y,z, vx,vy,vz, l:수명, s0,s1:크기, c:색, a:진하기, add:빛나는 점, k:흔들림, g:중력, em:밝기}
function emit(o){if(parts.length>=PM*QL.part)return;o.t=0;const c=lin(o.c),e=o.em||1;o.r=c.r*e;o.gn=c.g*e;o.b=c.b*e;o.ph=Math.random()*6.3;parts.push(o)}
const R=(a,b)=>a+Math.random()*(b-a);
function stepParticles(dt,tm){
  const p=U.pl.value;let n=0;
  for(let i=parts.length-1;i>=0;i--){const o=parts[i];o.t+=dt;if(o.t>=o.l){parts[i]=parts[parts.length-1];parts.pop();continue}o.vy=(o.vy||0)-(o.g||0)*dt;const w=o.k||0;o.x+=((o.vx||0)+Math.sin(tm*1.3+o.ph)*w)*dt;o.y+=(o.vy+Math.sin(tm*1.9+o.ph*2)*w*.5)*dt;o.z+=((o.vz||0)+Math.cos(tm*1.1+o.ph*3)*w)*dt}
  if(!FX.part){pts.visible=false;return}pts.visible=true;
  const sh=lerp(.95,.16,LIT.night);
  for(const o of parts){const k=o.t/o.l,a=(o.a??1)*Math.min(1,k*(o.fi||6))*Math.min(1,(1-k)*2.2)*(o.bl?.45+.55*Math.sin(tm*4+o.ph)**2:1);PA.p[n*3]=o.x;PA.p[n*3+1]=o.y;PA.p[n*3+2]=o.z;const q=o.add?1:sh;PA.c[n*4]=o.r*q;PA.c[n*4+1]=o.gn*q;PA.c[n*4+2]=o.b*q;PA.c[n*4+3]=a;PA.s[n*2]=lerp(o.s0,o.s1??o.s0,k);PA.s[n*2+1]=o.add?1:0;n++}
  const g=pts.geometry;g.setDrawRange(0,n);for(const k of ['position','aC','aS'])g.attributes[k].needsUpdate=true;
}
const acc={};const every=(k,rate,dt,f)=>{acc[k]=Math.min(6,(acc[k]||0)+rate*dt*QL.part);while(acc[k]>=1){acc[k]--;f()}};
function smokeP(x,y,z,c,s=.35,v=.7){emit({x:x+R(-.05,.05),y,z:z+R(-.05,.05),vx:.22+R(-.05,.1),vy:v,vz:R(-.05,.05),l:R(2.6,4),s0:s*.6,s1:s*3.4,c,a:.42,k:.12})}
function emitWorld(dt,tm){
  if(RM.matches||!FX.part)return;const p=U.pl.value,near=(x,z,r=17)=>Math.abs(x-p.x)<r&&Math.abs(z-p.z)<r,n=LIT.night,zk=zoneAt(p.x,p.z);
  const rnd2=(r=13)=>[p.x+R(-r,r),p.z+R(-r-3,r*.7)];
  // 지역마다 떠다니는 것: 반딧불·꽃가루·모래먼지·불티
  if(n>.3)every('fire',zk==='c'?20:zk==='n'?9:zk==='a'?3:0,dt,()=>{const [x,z]=rnd2();const t=tAt(x,z);if(t==='M'||zoneAt(x,z)==='k')return;emit({x,z,y:hAt(x,z)+R(.25,1.7),vx:R(-.15,.15),vz:R(-.15,.15),vy:R(-.05,.12),l:R(4,8),s0:.085,c:Math.random()<.6?'#e6ff7a':'#ffe07a',em:5,a:1,add:1,k:.45,bl:1})});
  if(n<.7)every('pol',zk==='c'?22:zk==='n'?10:zk==='k'?7:0,dt,()=>{const [x,z]=rnd2();emit({x,z,y:hAt(x,z)+R(.3,3.4),vx:.18,vy:R(-.06,.08),l:R(5,9),s0:zk==='k'?.035:.045,c:zk==='k'?'#cff6ff':'#fff0c0',em:1.8,a:.75,add:1,k:.22,fi:3})});
  if(zk==='a')every('dust',16,dt,()=>{const [x,z]=rnd2();emit({x,z,y:hAt(x,z)+R(.05,1.6),vx:R(.7,1.5),vy:R(0,.12),l:R(3,5),s0:.04,c:'#ffe2b0',em:1.1,a:.6,add:1,k:.2,fi:3})});
  if(zk==='t'&&S.q.t>=2)every('ember',14,dt,()=>{const [x,z]=rnd2();emit({x,z,y:R(.2,2.6),vx:R(.1,.4),vy:R(.2,.6),l:R(2,4),s0:.04,c:'#ff9a40',em:5,a:.9,add:1,k:.4})});
  for(const o of objs){const cx=o.x+o.w/2,cz=o.y+o.h/2;if(o.deco||!near(cx,cz))continue;const on=S.q.t>=2,id=o.x+'_'+o.y;
    if(o.k==='tfactory'&&on)every(id,7,dt,()=>smokeP(cx+1.85,5.35,cz-.8,'#a9a39c',.5,.9));
    else if(o.k==='tterrace'&&on)every(id,2.4,dt,()=>smokeP(cx+[-.9,.34,1.58][rnd(3)],3.5,cz-.3,'#b8b2aa',.24,.6));
    else if(o.k==='treactor'&&on){every(id,8,dt,()=>smokeP(cx,4.3,cz-.4,'#e8e2da',.4,1.1));every(id+'f',10,dt,()=>emit({x:cx+R(-.3,.3),y:1.6,z:cz+.8,vx:R(-.5,.5),vy:R(.4,1.3),vz:R(.2,.9),l:R(.5,1.2),s0:.05,s1:.01,c:'#ff9a3a',em:7,add:1,g:1.4}))}
    else if(o.k==='nhouse'&&o.v%2&&(!o.east||on))every(id,2.4,dt,()=>smokeP(cx+.85,3.2,cz-.35,'#cfc8be',.22,.55));
    else if(o.k==='ninn')every(id,3,dt,()=>smokeP(cx-1.05,3.75,cz-.4,'#cfc8be',.24,.6));
    else if(o.k==='cmaster')every(id,4,dt,()=>smokeP(cx-.8,3.85,cz-.5,['#d9b8f0','#b8e8d8','#f0c8d8'][rnd(3)],.26,.6));
    else if(o.k==='cmush'&&o.v===2)every(id,3,dt,()=>smokeP(cx+.55,2.75,cz-.2,'#efe8e0',.2,.55));
    else if(o.k==='apipe'&&S.q.a1<3)every(id,34,dt,()=>emit({x:cx-.52,y:.42+R(-.08,.08),z:cz+R(-.09,.09),vx:R(-1.3,-.8),vy:R(0,.3),l:.65,s0:.12,s1:.2,c:'#c3c6bb',a:.75,g:3.2}));
    else if(o.k==='kpipe'&&S.q.k<3)every(id,34,dt,()=>emit({x:cx+.6,y:.4+R(-.08,.08),z:cz+R(-.09,.09),vx:R(.7,1.2),vy:R(0,.3),l:.65,s0:.12,s1:.2,c:'#d8cc3e',a:.8,g:3.2}));
    else if(o.k==='kware'&&S.q.k1<4&&S.dig>=3)every(id,22,dt,()=>emit({x:cx-1.4,y:.3+R(-.06,.06),z:cz+.5+R(-.09,.09),vx:R(-1,-.5),vy:R(0,.3),l:.6,s0:.1,s1:.18,c:'#e6d646',a:.8,g:3.2}));
    else if(o.k==='kchan'&&S.dig>o.v&&chanWet()){const c=chanWet()==='y'?'#f6eda2':'#ffffff';
      every(id,9,dt,()=>{const [x,z,a]=chanAt(R(CN.cut[o.v],CN.cut[o.v+1]),R(-.17,.17));if(z>54.35)emit({x,z,y:.125,vx:-Math.sin(a)*.6,vz:-Math.cos(a)*.6,l:R(.5,.9),s0:.03,s1:.055,c,a:.6})});
      if(!o.v)every(id+'m',13,dt,()=>emit({x:cx+R(-.24,.24),z:R(53.7,54),y:WL+.03,vx:R(-.12,.12),vz:R(-.4,-.1),vy:R(.05,.3),l:R(.6,1.1),s0:.05,s1:.15,c,a:.5,g:.5}))}
    else if(o.k==='cgate'&&S.q.c1>=3)every(id,24,dt,()=>emit({x:cx+R(-.6,.6),y:R(.05,.3),z:cz+R(.4,.8),vx:R(-.2,.2),vy:R(.3,.9),vz:R(.4,1.1),l:.7,s0:.08,s1:.18,c:'#d8f6de',a:.6,g:2.6}));
    else if(o.k==='nsluice'&&S.q.n>=3)every(id,26,dt,()=>emit({x:cx+R(.7,1.2),y:R(.1,.4),z:cz+R(-.5,.5),vx:R(.4,1.2),vy:R(.3,1),l:.8,s0:.08,s1:.2,c:'#eaf8ff',a:.6,g:2.6}));
    else if(o.sid==='fountain')every(id,60,dt,()=>{const a=R(0,6.28);emit({x:cx+Math.cos(a)*.04,y:1.15,z:cz+Math.sin(a)*.04,vx:Math.cos(a)*.55,vz:Math.sin(a)*.55,vy:R(1.5,1.9),l:.85,s0:.05,s1:.07,c:'#e4f6ff',em:1.3,a:.9,g:5.2})});
    else if(o.sid==='spring')every(id,16,dt,()=>emit({x:cx+R(-.25,.25),y:.12,z:cz+R(-.25,.25),vy:R(.3,.8),l:R(.4,1),s0:.05,s1:.03,c:'#ffffff',a:.9,k:.2}))}
  if(near(38,3.5,20))every('fall',QL.part*70,dt,()=>{const s=Math.random()<.35;emit({x:38+R(-1.05,1.05),y:s?.1:R(-.05,.25),z:3.25+R(-.1,.45),vx:R(-.35,.35),vy:s?R(.2,.5):R(.8,1.7),vz:R(.1,.7),l:s?R(1.4,2.4):R(.5,.9),s0:s?.5:.08,s1:s?1.5:.05,c:S.rv.mo?'#fff2b8':'#ffd2bc',a:s?.16:.85,g:s?0:4.2})});
  if(S.q.k<3&&near(64,41,20))every('gas',11,dt,()=>emit({x:R(GAS[0],GAS[2]+1),z:R(GAS[1],GAS[3]+1),y:R(.15,.8),vx:R(-.15,.15),vy:.04,l:R(5,8),s0:1.6,s1:3.2,c:'#c3cc4c',a:.2,k:.3,fi:2}));
  if(RN.k>.4)every('spl',130,dt,()=>{const [x,z]=rnd2(9);if(!'wb'.includes(tAt(x,z)))emit({x,z,y:.05,vx:R(-.4,.4),vz:R(-.4,.4),vy:R(.7,1.3),l:.28,s0:.05,s1:.03,c:'#f6f2cc',a:.9,g:6,fi:30})});
  if(near(38.5,28.5,16))every('tow',9,dt,()=>{const a=R(0,6.28);emit({x:38.5+Math.cos(a)*.9,z:28.5+Math.sin(a)*.9,y:R(4.6,5.4),vx:-Math.sin(a)*.6,vz:Math.cos(a)*.6,vy:R(.3,.8),l:R(1.5,2.6),s0:.09,s1:.02,c:balCol(),em:6,add:1,k:.3})});
  if(P.spd>1.2&&!'wb'.includes(tAt(p.x,p.z)))every('step',9,dt,()=>emit({x:p.x+R(-.12,.12),z:p.z+R(-.12,.12),y:p.y+.05,vx:R(-.3,.3),vy:R(.15,.4),l:.7,s0:.1,s1:.36,c:{a:'#e6c896',c:'#a5b080',n:'#d8ccb0',k:'#e2e8ea',t:'#948a80'}[zk]||'#ccc',a:.32}));
  if(S.bossOn&&near(NPCI.boss.x,NPCI.boss.y))every('boss',26,dt,()=>{const a=R(0,6.28),r=R(.4,1);emit({x:NPCI.boss.x+.5+Math.cos(a)*r,z:NPCI.boss.y+.5+Math.sin(a)*r,y:R(.1,.5),vy:R(.7,1.7),l:R(1,2),s0:.1,s1:.02,c:'#8affd0',em:5,add:1})});
}
/* ---- 산성비: 알칼리아에 경보가 울리는 동안 주인공 둘레로 노르스름한 빗줄기가 떨어진다 ---- */
const RN={k:0,m:null,u:{uP:{value:V3()},uT:{value:0},uK:{value:0}}};
function stepRain(dt,tm){
  const p=U.pl.value,on=S.role&&S.ev?.k==='rain'&&zoneAt(p.x,p.z)==='k';
  RN.k+=((on?1:0)-RN.k)*(1-Math.exp(-dt*1.5));if(!on&&RN.k<.01){RN.k=0;if(RN.m)RN.m.visible=false;return}
  if(!RN.m){const N=Math.round(3600*Math.max(.5,QL.part)),A=[],B=[],I=[];
    for(let i=0;i<N;i++){const q=[R(0,28),R(0,10),R(0,28)],v=R(9,12);for(const [e,s] of [[0,-1],[0,1],[1,-1],[1,1]]){A.push(...q);B.push(v,e,s)}const b=i*4;I.push(b,b+1,b+2,b+2,b+1,b+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('aR',new THREE.Float32BufferAttribute(B,3));g.setIndex(I);
    RN.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:RN.u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      vertexShader:'attribute vec3 aR;uniform vec3 uP;uniform float uT;varying float vA;void main(){vec2 c=uP.xz+mod(position.xz-uP.xz,28.)-14.;float y=mod(position.y-uT*aR.x,10.)+aR.y*.85;vec4 m=viewMatrix*vec4(c.x-y*.09,y,c.y-1.5,1.);m.x+=aR.z*.011;gl_Position=projectionMatrix*m;vA=1.-aR.y;}',
      fragmentShader:'uniform float uK;varying float vA;void main(){float a=vA*uK;gl_FragColor=vec4(vec3(.84,.78,.34)*a,a);}'}));
    RN.m.frustumCulled=false;RN.m.renderOrder=6;pts.add(RN.m)}
  RN.m.visible=true;RN.u.uP.value.copy(p);RN.u.uT.value=tm%600;RN.u.uK.value=RN.k*lerp(.62,.24,LIT.night);
}
function burst(x,y,z,cols=['#5fe0c0','#ffd96a','#ffffff'],n=90){if(RM.matches)n=14;for(let i=0;i<n*QL.part;i++){const a=R(0,6.28),e=R(.2,1.4),v=R(1.2,3.8);emit({x,y,z,vx:Math.cos(a)*Math.cos(e)*v,vy:Math.sin(e)*v+.6,vz:Math.sin(a)*Math.cos(e)*v,l:R(.9,2.2),s0:R(.08,.16),s1:.01,c:cols[i%cols.length],em:6,add:1,g:2.4,k:.3})}}
