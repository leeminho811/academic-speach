/* =========================================================
   살아 있는 것들: 비둘기, 나비, 물고기, 고양이, 낙타, 정찰 드론, 비행선
   물고기는 물이 중화되어 살 만해진 뒤에야 돌아온다
   ========================================================= */
/* ---- 움직이는 부위가 표시된 몸 만들기 ----
   aW: x 부위(1 왼날개 2 오른날개 3 꼬리·몸통 흔들기 4 머리), y 정도   iS: 날개 각도, 흔드는 위상, 머리 높이, 날개 접힘 */
function joinParts(L){let n=0,m=0;const G=L.map(([K,c,w])=>{const g=K.gather(Object.values(K.b).flat()),p=g.attributes.position,a=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){a[i*2]=c;a[i*2+1]=w?w(p.getX(i),p.getY(i),p.getZ(i)):1}g.setAttribute('aW',new THREE.BufferAttribute(a,2));n+=p.count;m+=g.index.count;return g});
  const o=new THREE.BufferGeometry(),I=new Uint32Array(m);for(const k in G[0].attributes){const A=G[0].attributes[k],d=new A.array.constructor(n*A.itemSize);let q=0;for(const g of G){d.set(g.attributes[k].array,q);q+=g.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(d,A.itemSize,A.normalized))}
  let v=0,q=0;for(const g of G){for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+v;v+=g.attributes.position.count}o.setIndex(new THREE.BufferAttribute(I,1));return o}
const wildMat={};
// 물고기는 물을 그린 다음에 반투명하게 얹어 물빛이 배어들게 한다. 물 위로 뛰어오른 부분은 또렷하다
const getWildMat=f=>wildMat[f]||(wildMat[f]=patch(new THREE.MeshStandardMaterial({roughness:1,envMapIntensity:.6,side:THREE.DoubleSide,...(f?{transparent:true,depthWrite:false}:{})}),{...UBER,...(f?{map:UBER.map+`diffuseColor.a=mix(.66,1.,smoothstep(${(WL-.01).toFixed(3)},${(WL+.05).toFixed(3)},vWP.y));`}:{}),fp:UBER.fp(),key:f?'fish':'wild',see:false,uni:{uWA:U.wA,uWN:U.wN,uPar:U.par},vp:UBER.vp+'attribute vec2 aW;attribute vec4 iS;',
  vert:UBER.vert+`if(aW.x>.5&&aW.x<2.5){float sd=aW.x<1.5?-1.:1.,fo=iS.w,an=mix(iS.x*(.55+aW.y*.6),-1.25,fo);vec2 q=vec2((transformed.x*sd-.03)*mix(1.,.34,fo),0.);float y0=transformed.y;transformed.x=sd*(.03+q.x*cos(an));transformed.y=y0+q.x*sin(an);transformed.z-=q.x*.55*fo;}
    else if(aW.x>2.5&&aW.x<3.5)transformed.x+=sin(iS.y+position.z*9.)*aW.y*.05;
    else if(aW.x>3.5){transformed.y-=iS.z*.075;transformed.z+=iS.z*.035;}`}));
class Herd{constructor(geo,n,o={}){this.m=new THREE.InstancedMesh(geo,getWildMat(o.fish?1:0),n);if(o.fish)this.m.renderOrder=2;this.s=new Float32Array(n*4);geo.setAttribute('iS',new THREE.InstancedBufferAttribute(this.s,4).setUsage(THREE.DynamicDrawUsage));this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.m.frustumCulled=false;this.m.castShadow=!!o.cast;this.m.receiveShadow=true;this.m.count=0;this.i=0;scene.add(this.m)}
  begin(){this.i=0}
  put(x,y,z,ang,pitch,s,a,b,c,d,col){_e.set(-pitch,ang,0,'YXZ');_pa.set(x,y,z);_pb.set(s,s,s);this.m.setMatrixAt(this.i,_m4.compose(_pa,_q.setFromEuler(_e),_pb));if(col)this.m.setColorAt(this.i,lin(col));this.s.set([a,b,c,d],this.i*4);this.i++}
  end(){this.m.count=this.i;this.m.visible=this.i>0;this.m.instanceMatrix.needsUpdate=true;this.m.geometry.attributes.iS.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}
const newK=()=>{const K=new Kit();K.ao=0;K.y0=-9;K.pre='';return K};
function birdGeo(crow){ // 앞은 +z, 길이 약 .3
  const B=newK(),H=newK(),W1=newK(),W2=newK(),c=crow?'#23242b':'#8f98a6',c2=crow?'#1a1b21':'#6d7686';
  B.ball('paint',c,.05,0,.085,0,{n:10,s:[.95,.9,1.75],r:.7}).ball('paint',crow?c:'#a9b2bc',.04,0,.078,.04,{n:8,s:[1,1,1.2],r:.6});
  B.put(poly([[-.022,.09,-.07],[.022,.09,-.07],[-.04,.082,-.17],[.04,.082,-.17],[0,.1,-.08]],[[0,2,4],[2,3,4],[3,1,4],[0,1,3],[0,3,2]]),'paint',c2);for(const s of [-1,1])B.rod('paint',crow?'#1a1a1a':'#c8705a',[s*.018,.05,.0],[s*.02,0,.008],.005,.004,{n:4}).rod('paint',crow?'#1a1a1a':'#c8705a',[s*.02,.003,-.006],[s*.022,.002,.03],.004,.002,{n:3});
  H.lathe('paint',crow?c:'#4f7f78',[[.034,.09],[.026,.115],[.022,.135]],0,0,.055,{n:8,r:.35,m:.2}).ball('paint',crow?c:'#5f7788',.026,0,.146,.066,{n:8}).lathe('paint',crow?'#111':'#e0d2c0',[[.009,0],[.006,.018],[0,.034]],0,.143,.088,{rx:Math.PI/2,n:5});for(const s of [-1,1])H.ball('gem',crow?'#111':'#d8742a',.006,s*.021,.151,.076,{n:5});
  const wing=(K,s)=>{const f=(u,v)=>{const x=.03+u*.17,ch=lerp(.1,.045,u)*(u>.86?1-(u-.86)*3.6:1),z=.035-u*.03-v*ch;return [s*x,.1+.012*Math.sin(v*3.1)*(1-u),z]};K.surf('paint',c,f,5,2).surf('paint',c2,(u,v)=>{const p=f(.18+u*.8,.62+v*.5);p[1]-=.003;return p},4,1);if(!crow)K.surf('paint','#474d5a',(u,v)=>{const p=f(.12+u*.5,.5+v*.16);p[1]+=.003;return p},3,1)};wing(W1,-1);wing(W2,1);
  const w=x=>clamp((Math.abs(x)-.03)/.17,0,1);return joinParts([[B,0],[H,4],[W1,1,w],[W2,2,w]])}
function fishGeo(){const B=newK(),w=(x,y,z)=>.12+smooth(.06,-.16,z)*1.1;
  B.lathe('scale','#ffffff',[[.003,-.13],[.016,-.1],[.034,-.04],[.04,.02],[.032,.075],[.016,.108],[.002,.12]].reverse(),0,0,0,{rx:Math.PI/2,n:10,s:[.62,1,1],r:.4}).put(poly([[0,0,-.115],[0,.062,-.19],[0,.012,-.165],[0,-.055,-.185]],[[0,1,2],[0,2,3]]),'paint','#fff4e4').put(poly([[0,.036,.03],[0,.066,-.03],[0,.03,-.06]],[[0,1,2]]),'paint','#fff4e4');
  for(const s of [-1,1])B.put(poly([[s*.018,-.01,.05],[s*.06,-.028,.0],[s*.02,-.016,.01]],[[0,1,2]]),'paint','#fff4e4').ball('gem','#14181c',.006,s*.015,.008,.088,{n:5});return joinParts([[B,3,w]])}

/* ---- 새 떼 ---- */
const FLOCK=[{x:35.5,z:31.5,n:8,alt:[42.5,31.4]},{x:42.4,z:25.6,n:6,alt:[36,34.4]},{x:12.5,z:33.4,n:6,alt:[7.5,31.6]},{x:61.5,z:29.3,n:6,alt:[68,29.2]},{x:33.5,z:9.6,n:5,alt:[41,10.2]},{x:40.5,z:51.4,n:6,crow:1,alt:[35,55]},{x:27.5,z:42.6,n:4,crow:1,alt:[24,41.5]}];
let bird=null,crow=null,fishH=null;
function stepBirds(dt,tm){
  bird.begin();crow.begin();const px=P.wx,pz=P.wz,on=S.role;
  for(const F of FLOCK){
    if(!F.b){F.b=[];F.cx=F.x;F.cz=F.z;for(let i=0;i<F.n;i++){const a=i*2.4,r=.25+Math.sqrt(i)*.42;F.b.push({x:F.x+Math.cos(a)*r,z:F.z+Math.sin(a)*r,y:0,a:i*1.7,st:0,t:i*.37,w:1,pk:0,ph:i*1.3,hx:Math.cos(a)*r,hz:Math.sin(a)*r,v:0})}}
    if(Math.hypot(F.cx-U.pl.value.x,F.cz-U.pl.value.z)>24)continue;const night=LIT.night>.8&&!F.crow;if(night)continue;
    const d=Math.hypot(F.cx-px,F.cz-pz);if(on&&!F.fly&&d<(P.spd>4?3.1:2.1)&&P.spd>.4){F.fly=1;F.t=0;F.dur=5+Math.random()*3;[F.nx,F.nz]=Math.hypot(F.alt[0]-F.cx,F.alt[1]-F.cz)<1?[F.x,F.z]:F.alt;SFX('flap');F.b.forEach((b,i)=>{b.st=1;b.t=-i*.07-Math.random()*.12;b.y=Math.max(b.y,hAt(b.x,b.z))})}
    if(F.fly){F.t+=dt;if(F.t>F.dur){if(Math.hypot(F.nx-px,F.nz-pz)<3.4&&on)F.dur+=2;else{F.fly=0;F.cx=F.nx;F.cz=F.nz;F.b.forEach((b,i)=>{b.st=2})}}}
    const H=F.crow?crow:bird;
    F.b.forEach((b,i)=>{
      if(b.st===1||b.st===2){b.t+=dt;if(b.t<0){H.put(b.x,b.y,b.z,b.a,0,1.25,0,0,0,b.w);return}
        const k=F.t*1.15+i*.55,tx=b.st===2?F.cx+b.hx:(F.cx+F.nx)/2+Math.cos(k)*(3.4+i%3*.7),tz=b.st===2?F.cz+b.hz:(F.cz+F.nz)/2+Math.sin(k)*(3.4+i%2*.9),gy=hAt(tx,tz),ty=b.st===2?gy:3.1+(i%4)*.42+Math.sin(tm*1.7+i)*.3,dx=tx-b.x,dy=ty-b.y,dz=tz-b.z,L=Math.hypot(dx,dy,dz)||1;
        const sp=b.st===2?Math.min(3.6,.5+L*1.7):4.6,q=1-Math.exp(-dt*3.2);b.vx=lerp(b.vx||0,dx/L*sp,q);b.vy=lerp(b.vy||2.4,dy/L*sp,q);b.vz=lerp(b.vz||0,dz/L*sp,q);b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.a=turn(b.a,Math.atan2(b.vx,b.vz),1-Math.exp(-dt*7));b.w=lerp(b.w,0,1-Math.exp(-dt*14));
        if(b.st===2&&L<.12){b.st=0;b.y=gy;b.vx=b.vy=b.vz=0;b.t=Math.random()*2}
        const gl=b.vy<-.4&&b.st===2&&L>1?1:0;H.put(b.x,b.y,b.z,b.a,clamp(b.vy*.16,-.5,.5),1.25,gl?.35:Math.sin(tm*(F.crow?15:24)+i*2)*.95,0,0,b.w);return}
      // 땅: 콕콕 쪼고 종종걸음 친다
      b.w=lerp(b.w,1,1-Math.exp(-dt*9));b.t-=dt;if(b.t<0){const r=Math.random();if(r<.55){b.pk=1.1;b.t=1.2+Math.random()*1.4}else{const a=Math.random()*6.28,R2=.2+Math.random()*1.3;b.hx=Math.cos(a)*R2;b.hz=Math.sin(a)*R2;const gx=F.cx+b.hx,gz=F.cz+b.hz;if(!passable(Math.floor(gx),Math.floor(gz))){b.hx*=.3;b.hz*=.3}b.t=1+Math.random()*2.4}}
      const dx=F.cx+b.hx-b.x,dz=F.cz+b.hz-b.z,L=Math.hypot(dx,dz);let hop=0;if(L>.05&&b.pk<=0){const v=Math.min(L,.55*dt);b.x+=dx/L*v;b.z+=dz/L*v;b.a=turn(b.a,Math.atan2(dx,dz),1-Math.exp(-dt*10));hop=Math.abs(Math.sin(tm*13+b.ph))*.018}b.pk=Math.max(0,b.pk-dt);
      const y=hAt(b.x,b.z);b.y=y;H.put(b.x,y+hop,b.z,b.a,0,1.25,0,0,b.pk>0?Math.max(0,Math.sin(b.pk*17)):L>.05?Math.sin(tm*13+b.ph)*.12:0,b.w)})}
  bird.end();crow.end()}

/* ---- 물고기: 중화된 물에만 산다 ---- */
const SHOAL=[{b:'nW',n:13,x:33.5,z:37,on:()=>1,c:['#f07a32','#f8e6cc','#e8a03c','#d8dde4']},{b:'nE',n:11,x:46,z:37,on:()=>S.q.n>=3,c:['#f07a32','#f8e6cc','#e8a03c','#d8dde4']},{b:'alake',n:15,x:7.5,z:21.8,on:()=>S.q.a1>=3,c:['#3fb8a8','#e8d06a','#dfe8ea','#6a8fd8']},{b:'cbtb',n:8,x:26,z:6,on:()=>S.rv.btb,c:['#f6f0dc','#f0b040']}];
function stepFish(dt,tm){
  fishH.begin();const p=U.pl.value,vis=FX.water;
  for(const H of SHOAL){if(!vis||!H.on()||Math.hypot(H.x-p.x,H.z-p.z)>22)continue;
    if(!H.f){H.f=[];for(let i=0;i<H.n*3&&H.f.length<H.n;i++){const x=H.x+(hash(i,1,881)-.5)*7,z=H.z+(hash(i,2,881)-.5)*(H.b==='cbtb'?9:2.6);if(bodyAt(x,z)===H.b&&dNear(dWa,x,z)>.25)H.f.push({x,z,a:hash(i,3,881)*6.28,s:.8+hash(i,4,881)*.75,v:.35,ph:i*1.9,c:H.c[i%H.c.length],j:0})}}
    for(const f of H.f){
      const near=Math.hypot(f.x-p.x,f.z-p.z),sc=near<1.7&&S.role?1:0;f.v=lerp(f.v,sc?1.7:.32+.18*Math.sin(tm*.5+f.ph),1-Math.exp(-dt*(sc?7:1.2)));
      let ta=f.a+Math.sin(tm*.6+f.ph)*.7*dt*2;if(sc)ta=Math.atan2(f.x-p.x,f.z-p.z);
      // 앞이 물가면 물이 깊은 쪽으로 돌아선다
      const ok=a=>{const x=f.x+Math.sin(a)*.42,z=f.z+Math.cos(a)*.42;return bodyAt(x,z)&&dNear(dWa,x,z)>.2};if(!ok(ta)){let g=0;for(let k=1;k<7&&!g;k++)for(const s of [1,-1])if(ok(f.a+s*k*.5)){g=f.a+s*k*.5;break}ta=g||f.a+Math.PI}
      f.a=turn(f.a,ta,1-Math.exp(-dt*3.4));const nx=f.x+Math.sin(f.a)*f.v*dt,nz=f.z+Math.cos(f.a)*f.v*dt;if(bodyAt(nx,nz)&&dNear(dWa,nx,nz)>.12){f.x=nx;f.z=nz}else f.a+=dt*4;
      // 가끔 물 위로 튀어 오른다
      let y=WL-.09-.03*Math.sin(tm*.7+f.ph)-.04*(f.s-1),pi=0;if(!f.j&&!RM.matches&&Math.random()<dt*.012)f.j=.001;if(f.j){f.j+=dt*1.5;const u=f.j;y=WL-.15+Math.sin(Math.min(1,u)*Math.PI)*.62;pi=Math.cos(Math.min(1,u)*Math.PI)*1.1;if((u-dt*1.5<.13&&u>=.13)||(u-dt*1.5<.88&&u>=.88)){splash(f.x,f.z);if(near<6)SFX('plop')}f.x+=Math.sin(f.a)*dt*.8*(bodyAt(f.x+Math.sin(f.a)*.3,f.z+Math.cos(f.a)*.3)?1:0);if(u>=1)f.j=0}
      f.ph+=dt*f.v*5;fishH.put(f.x,y,f.z,f.a,pi,f.s*1.3,0,tm*4+f.ph*2.6,0,0,f.c)}}
  fishH.end()}
function splash(x,z){for(let i=0;i<12;i++){const a=R(0,6.28),v=R(.2,.7);emit({x,y:WL+.03,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:R(.7,1.5),l:R(.35,.6),s0:.045,s1:.02,c:'#eaf8ff',em:1.2,a:.9,g:4.6})}}

/* ---- 나비: 풀밭처럼 주인공 둘레를 따라다니며 풀이 있는 곳에만 나타난다 ---- */
let flies=null;
function makeFlies(){
  if(flies){scene.remove(flies);flies.geometry.dispose()}const p=[],c=[],w=[],V=(x,y,z,k,s)=>{p.push(x,y,z);c.push(k,k,k);w.push(s)};
  for(const s of [-1,1]){const T=[[0,.02],[.55,.62],[.95,.5],[.9,.08],[.5,-.05],[.72,-.5],[.36,-.66],[0,-.2]];for(let i=1;i<T.length-1;i++)for(const j of [0,i,i+1]){const [a,b]=T[j];V(s*a,0,b,j===0?1:j===2||j===3?.12:.85,s)}}
  for(const [a,b,d] of [[[-.05,0,.34],[.05,0,.34],[0,.05,-.36]],[[-.05,0,.34],[0,.05,-.36],[-.03,-.03,-.36]],[[.05,0,.34],[.03,-.03,-.36],[0,.05,-.36]]])for(const q of [a,b,d])V(...q,-1,0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('aK',new THREE.Float32BufferAttribute(c.filter((_,i)=>i%3===0),1));g.setAttribute('aS',new THREE.Float32BufferAttribute(w,1));
  const G=new THREE.InstancedBufferGeometry();for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);const n=Math.round(90*QL.deco),a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=hash(i,5,891);G.setAttribute('iO',new THREE.InstancedBufferAttribute(a,4));G.instanceCount=n;
  flies=new THREE.Mesh(G,patch(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.6}),{key:'fly',see:false,uni:{uHT:U.hTex,uHS:U.hSize,uDisp:U.disp,...FU},vp:RINGV.replace('varying float vH;','attribute float aK,aS;varying float vK;')+'',
    vert:`${ringBase}float ph=iO.z*40.,t=uTime*(.55+iO.w*.4);vec2 o1=vec2(sin(t+ph)*1.1+sin(t*2.3+ph*2.)*.4,cos(t*.83+ph*1.7)*1.1+cos(t*1.9+ph)*.4),o2=vec2(sin(t+.12+ph)*1.1+sin((t+.12)*2.3+ph*2.)*.4,cos((t+.12)*.83+ph*1.7)*1.1+cos((t+.12)*1.9+ph)*.4);vec2 hd=normalize(o2-o1+1e-4);
      float al=smoothstep(.3,.5,gh.g)*step(gh.a,1.4)*step(iO.w,gh.a>.5?1.:.5)*fd*(1.-smoothstep(.25,.6,uNight));float fl=sin(uTime*(17.+iO.w*7.)+ph)*.95+.25;vec3 q=vec3(position.x*cos(fl),abs(position.x)*sin(fl)+position.y,position.z)*(.075+iO.z*.05)*al;
      transformed=vec3(gp.x+o1.x+q.x*hd.y+q.z*hd.x,gh.x*uDisp+.5+.3*sin(t*1.7+ph)+.08*sin(uTime*9.+ph)+iO.w*.7+q.y,gp.y+o1.y-q.x*hd.x+q.z*hd.y);vK=aK;vTint=iO.z<.3?vec3(.95,.62,.12):iO.z<.55?vec3(.3,.5,.95):iO.z<.8?vec3(.95,.93,.82):vec3(.86,.4,.8);`,
    fp:'varying float vK;varying vec3 vTint;',map:'diffuseColor.rgb=vK<-.5?vec3(.03):vTint*(.08+.92*smoothstep(.15,.6,vK));'}));flies.frustumCulled=false;scene.add(flies)}

/* ---- 고양이: 앉고, 걷고, 졸고, 가만히 있으면 다가온다 ---- */
const CATS=[{x:34.5,z:27.5,c:'#e09a4e',c2:'#f6e2c4',st:1,R:[32,25,43,33]},{x:41.5,z:33.2,c:'#3a3a40',c2:'#f4f2ee',R:[33,26,43,33]},{x:43.4,z:9.3,c:'#e8e2d8',c2:'#c8a078',st:1,R:[38,9,48,12]},{x:34.6,z:50.6,c:'#6a6a72',c2:'#d8d8dc',st:1,R:[31,48,44,55]},{x:7.6,z:33.2,c:'#c89a62',c2:'#f0dcb8',st:1,R:[5,31,15,33]}];
function makeCat(o){
  const g=new THREE.Group(),mk=(f,p=g,x=0,y=0,z=0)=>{const K=newK();K.solid=true;f(K);const m=K.build();m.position.set(x,y,z);p.add(m);return m},c=o.c,c2=o.c2,fur={r:1},stp=o.st?(u,v)=>1-.42*smooth(.25,.75,Math.sin(v*34+Math.sin(u*12.566)*.7)*.5+.5)*smooth(-.35,.25,Math.sin(u*6.2832)):undefined;
  const B=mk(K=>{K.surf('paint',c,(u,v)=>{const a=u*6.2832,t=v,r=.058*Math.pow(Math.sin(Math.min(1,t*.93+.06)*Math.PI),.42)*(1+.1*Math.sin(t*5));return [Math.cos(a)*r*.88,Math.sin(a)*r*1.05,-.15+t*.29]},QL.det>1?18:12,QL.det>1?26:14,0,0,0,{wrap:1,uv:[.36,.3],tn:stp,...fur}).ball('paint',c2,.045,0,-.018,.085,{n:12,s:[.85,.95,1],...fur});},g,0,.155,0);
  const H=mk(K=>{K.ball('paint',c,.052,0,0,0,{n:14,s:[1.05,.94,.95],...fur}).ball('paint',c2,.024,0,-.016,.04,{n:10,s:[1.2,.8,.8]}).ball('paint','#c06a6a',.006,0,-.006,.06,{n:6});for(const s of [-1,1]){K.put(poly([[s*.012,.03,.008],[s*.05,.026,-.004],[s*.038,.088,.0],[s*.03,.034,-.022]],[[0,1,2],[1,3,2],[3,0,2]]),'paint',c).put(poly([[s*.02,.034,.0095],[s*.042,.032,.002],[s*.036,.07,.003]],[[0,1,2]]),'paint','#d89a94').ball('gem',o.c==='#3a3a40'?'#e8c83a':'#7fb84a',.0115,s*.023,.008,.0425,{n:8}).ball('dark','#0c0c0c',.006,s*.0238,.008,.0515,{n:6,s:[.55,1.2,.6]});for(let i=0;i<3;i++)K.rod('paint','#f4f0e8',[s*.016,-.014,.052],[s*.075,-.02+i*.012,.045],.0012,.0006,{n:3})}},B,0,.052,.155);
  const L=[];for(const [x,z] of [[-.032,.09],[.032,.09],[-.034,-.1],[.034,-.1]])L.push(mk(K=>K.lathe('paint',c,[[.019,0],[.0165,-.06],[.013,-.1]].reverse(),0,0,0,{n:8,...fur}).ball('paint',c2,.0165,0,-.112,.008,{n:8,s:[1,.7,1.3]}),g,x,.125,z));
  const T=[];let par=B,pz=-.14;for(let i=0;i<5;i++){const t=mk(K=>K.lathe('paint',i===4?c2:o.st&&i%2?'#'+C3(c).multiplyScalar(.55).getHexString():c,[[.0145-i*.0012,0],[.0145-i*.0012,-.052]].reverse(),0,0,0,{rx:Math.PI/2,n:7,...fur}).ball('paint',i===4?c2:c,.0145-i*.0012,0,0,-.05,{n:7}),par,0,i?0:.012,i?-.048:pz);T.push(t);par=t}
  g.scale.setScalar(1.3);scene.add(g);Object.assign(o,{g,B,H,L,T,a:hash(o.x*10|0,1,901)*6.28,m:'sit',t:2+hash(o.x*10|0,2,901)*3,ph:0,s:1,w:0});g.traverse(m=>{if(m.isMesh)m.castShadow=!m.parent.parent||true})}
function stepCats(dt,tm){
  for(const o of CATS){const far=Math.abs(o.x-U.pl.value.x)>17||Math.abs(o.z-U.pl.value.z)>15;if(!o.g){if(far)continue;makeCat(o)}o.g.visible=!far&&!!FX.model;if(far)continue;
    const d=Math.hypot(o.x-P.wx,o.z-P.wz),still=S.role&&P.spd<.2;o.near=d<3.2&&still?(o.near||0)+dt:0;o.t-=dt;
    if(o.m!=='walk'&&o.near>1.6&&d>.85&&o.m!=='nap'){if(!(o.mt>tm)){o.mt=tm+14;SFX('mew',o)}o.m='walk';o.tx=P.wx+(o.x-P.wx)/d*.62;o.tz=P.wz+(o.z-P.wz)/d*.62;o.t=6}
    else if(o.t<0){if(o.m==='walk'||Math.random()<.45){o.m=Math.random()<.28?'nap':'sit';o.t=4+Math.random()*7}else{for(let k=0;k<8;k++){const x=lerp(o.R[0],o.R[2]+1,Math.random()),z=lerp(o.R[1],o.R[3]+1,Math.random());let ok=Math.hypot(x-o.x,z-o.z)<4.5;for(let i=0;i<=10&&ok;i++)ok=passable(Math.floor(lerp(o.x,x,i/10)),Math.floor(lerp(o.z,z,i/10)));if(ok){o.m='walk';o.tx=x;o.tz=z;o.t=9;break}}if(o.m!=='walk')o.t=3}}
    let v=0;if(o.m==='walk'){const dx=o.tx-o.x,dz=o.tz-o.z,L=Math.hypot(dx,dz);if(L<.06||!passable(Math.floor(o.x+dx/L*.2),Math.floor(o.z+dz/L*.2))&&o.near<=0){o.m='sit';o.t=3+Math.random()*5}else{v=.62;o.x+=dx/L*v*dt;o.z+=dz/L*v*dt;o.a=turn(o.a,Math.atan2(dx,dz),1-Math.exp(-dt*7))}}
    const k=1-Math.exp(-dt*6);o.s=lerp(o.s,o.m==='sit'?1:0,k);o.n=lerp(o.n||0,o.m==='nap'?1:0,k);o.w=lerp(o.w,v>0?1:0,k);o.ph+=dt*v*15;
    const {B,H,L,T,s,w}=o,n=o.n,br=Math.sin(tm*1.8+o.x)*.004;o.g.position.set(o.x,hAt(o.x,o.z),o.z);o.g.rotation.y=o.a;
    B.position.y=.155-s*.028-n*.1+br+Math.abs(Math.sin(o.ph))*.006*w;B.position.z=-s*.03;B.rotation.x=-s*.72;B.scale.set(1+n*.12,1,1);
    let ly=0,lx=0;if(d<4&&S.role&&!n){ly=clamp(wrapA(Math.atan2(P.wx-o.x,P.wz-o.z)-o.a),-1.1,1.1);lx=-clamp((.9-0)/Math.max(d,.8),.1,.7)}o.hy=lerp(o.hy||0,ly,k*.7);o.hx=lerp(o.hx||0,lx,k*.7);H.rotation.set(s*.72+o.hx*(1-n)+n*.5,o.hy,0);H.position.set(0,.052-n*.03,.155-s*.012);
    L.forEach((q,i)=>{const f=i<2,ph=o.ph+(i===0||i===3?0:Math.PI);q.rotation.x=Math.sin(ph)*.55*w+(f?-s*.04:s*-1.25)+n*1.45*(f?-1:1);q.position.y=.125-n*.085-(f?0:s*.085);q.position.z=(f?.09+s*-.02:-.1+s*.03);q.scale.y=1-n*.35});
    T.forEach((q,i)=>{const wv=RM.matches?0:Math.sin(tm*1.5-i*.8+o.x*3);q.rotation.set((i?0:.0)+(w*(i<2?.55:.1)-s*(i?.02:-.52))+wv*.04,(s+n)*(i?.42:.75)*(o.st?1:-1)*(.8+.2*wv)+wv*.12*(1-n),0)})}}

/* ---- 낙타 · 정찰 드론 · 비행선 ---- */
const CAMX=20.95,CAMZ=32.5,CAMA=-1.42;let camel=null,drones=[],ship=null;
function makeCamel(){
  const g=new THREE.Group(),c='#c9995e',c2='#a87a44',mk=(f,p,x,y,z)=>{const K=newK();f(K);const m=K.build();m.position.set(x,y,z);p.add(m);return m},f={r:1};
  const B=mk(K=>{K.surf('leather',c,(u,v)=>{const a=u*6.2832,t=v,r=.25*Math.pow(Math.sin(Math.min(1,t*.94+.04)*Math.PI),.45),h=Math.max(0,Math.sin(a))*.24*Math.exp(-(((t-.47)/.17)**2));return [Math.cos(a)*r*.82,Math.sin(a)*r+h,-.5+t*1.0]},QL.det>1?20:12,QL.det>1?16:9,0,0,0,{wrap:1,uv:[1.4,1],...f});
    K.surf('flag','#8a2f48',(u,v)=>{const a=lerp(-.25,Math.PI+.25,u),r=.225+.012*Math.sin(v*20);return [Math.cos(a)*r*1.02,Math.sin(a)*r*1.04+.035,-.3+v*.13]},14,3,0,0,0,{inv:1}).surf('flag','#2f7f84',(u,v)=>{const a=lerp(-.35,Math.PI+.35,u),r=.232;return [Math.cos(a)*r*1.02,Math.sin(a)*r*1.05+.03,.13+v*.16]},14,3,0,0,0,{inv:1});
    for(const s of [-1,1])for(let i=0;i<6;i++)K.quiet(K=>K.cyl('cloth',i%2?'#e0b04a':'#f0e4c8',.012,.006,.05,s*.232,-.1,.135+i*.03,{n:5}));for(const s of [-1,1])K.box('leather','#7a4a2c',.1,.2,.24,s*.27,-.14,-.02,{b:.03}).cyl('gold',GOLD,.018,.018,.012,s*.325,-.02,-.02,{rz:Math.PI/2,n:8});K.box('leather','#5a3420',.03,.03,.5,0,.3,-.04)},g,0,.92,0);
  const N=mk(K=>{K.tube('leather',c,[[0,0,0],[0,-.05,.16],[0,.06,.3],[0,.3,.38],[0,.5,.42]],.082,{n:10,seg:14}).surf('leather',c,(u,v)=>{const a=u*6.2832,r=lerp(.085,.05,v)*(v>.93?.6:1);return [Math.cos(a)*r*.9,Math.sin(a)*r*.95+.52-v*.05,.36+v*.27]},10,7,0,0,0,{wrap:1,uv:[.5,.3],...f}).ball('leather',c2,.05,0,.465,.62,{n:10,s:[.95,.8,.8]});for(const s of [-1,1])K.lock('leather',c2,[[s*.05,.57,.38],[s*.1,.62,.35],[s*.13,.61,.33]],.026,.01).ball('dark','#1a1210',.014,s*.066,.545,.47,{n:8}).lock('leather',c2,[[s*.05,.565,.44],[s*.07,.575,.48],[s*.06,.56,.52]],.012,.008);K.tube('leather','#8a2f48',[[-.075,.53,.52],[0,.48,.55],[.075,.53,.52],[0,.575,.5]],.009,{loop:1,n:6}).ball('leather',c2,.07,0,.6,.37,{n:10,s:[.8,.55,.9]})},g,0,.95,.42);
  const L=[];for(const [x,z] of [[-.13,.3],[.13,.3],[-.13,-.32],[.13,-.32]])L.push(mk(K=>K.lathe('leather',c,[[.082,0],[.06,-.2],[.043,-.36],[.05,-.42],[.034,-.52],[.032,-.72]].reverse(),0,0,0,{n:10,...f}).ball('leather',c2,.055,0,-.75,.02,{n:10,s:[1,.6,1.25]}),g,x,.8,z));
  const T=mk(K=>K.rod('leather',c,[0,0,0],[0,-.3,-.05],.018,.01).lock('hair',c2,[[0,-.28,-.05],[0,-.36,-.055],[0,-.42,-.05]],.028,.02),g,0,.98,-.5);
  g.position.set(CAMX,hAt(CAMX,CAMZ),CAMZ);g.rotation.y=CAMA;scene.add(g);camel={g,B,N,L,T}}
function makeDrones(){for(let i=0;i<3;i++){const K=newK();K.solid=true;K.box('paint','#f4f7f8',.2,.06,.26,0,0,0,{b:.025,r:.3}).ball('gem','#9fe8f4',.045,0,.0,.12,{n:10}).box('glowN','#7fe8f4',.12,.008,.02,0,.062,-.06,{b:0}).cyl('glow','#ff7a5a',.01,.01,.012,0,.062,-.1,{n:6});for(const x of [-1,1])for(const z of [-1,1]){K.rod('paint','#c4d0d4',[x*.08,.035,z*.09],[x*.2,.05,z*.19],.012,.009,{n:6}).cyl('metal','#5a666c',.016,.016,.04,x*.2,.045,z*.19,{n:8}).torus('paint','#e4eaec',.1,.006,x*.2,.08,z*.19,{rx:Math.PI/2,n:18,m2:5});K.spin(x*.2,.088,z*.19,K=>K.box('paint','#30383c',.17,.004,.016,0,0,0,{b:0}),{ax:'y',sp:38*x*z,far:1})}
    const g=K.build();scene.add(g);const [a,b,c,d]=[[57,22.5,72,29.5],[60,29.5,69,36.5],[56,18.5,70,30.5]][i];drones.push({g,k:i*7,p:[[a,b],[c,b],[c,d],[a,d]],h:2.7+i*.5,l:2*(c-a)+2*(d-b)})}}
function makeShip(){const K=newK(),p=[];for(let i=0;i<=14;i++){const t=i/14;p.push([1.15*Math.pow(Math.sin(Math.min(1,t*.96+.03)*Math.PI),.62),-3+t*6])}
  K.lathe('cloth','#b8543c',p.slice().reverse(),0,0,0,{rx:Math.PI/2,n:QL.det>1?24:14});for(let i=0;i<8;i++){const a=i*Math.PI/4;K.tube('gold',GOLD,p.filter((_,j)=>j%2===0).map(q=>[Math.cos(a)*q[0]*1.012,Math.sin(a)*q[0]*1.012,-q[1]]),.018,{n:4,seg:14})}for(const z of [-1.7,0,1.7])K.torus('metal','#5a4a3a',Math.pow(Math.sin(Math.min(1,(z+3)/6*.96+.03)*Math.PI),.62)*1.16,.03,0,0,z,{n:24});
  K.box('wood','#6a4028',.62,.42,1.7,0,-1.72,.1,{b:.06}).box('gold',GOLD,.66,.05,1.74,0,-1.36,.1).box('win',WINC,.64,.16,1.3,0,-1.58,.1,{b:0});for(const s of [-1,1]){for(const z of [-.6,.1,.8])K.rod('metal','#4a4036',[s*.28,-1.32,z],[s*.5,-.95,z],.014);K.at(s*.62,-1.4,-.5,K=>{K.cyl('metal','#4a5258',.09,.07,.34,0,-.17,0,{rx:Math.PI/2,n:12}).rod('metal','#4a5258',[0,0,0],[-s*.34,.02,0],.025);K.spin(0,0,-.2,K=>{for(let i=0;i<3;i++)K.box('wood','#8a5a34',.05,.34,.012,0,.02,0,{rz:0,b:0}).at(0,0,0,K=>K.box('wood','#8a5a34',.05,.34,.012,0,.02,0,{b:0}),{rz:i*2.094})},{ax:'z',sp:11*s,far:1})})}
  for(const [a,l] of [[0,1],[Math.PI/2,1],[Math.PI,1],[-Math.PI/2,1]])K.at(0,0,-2.4,K=>K.ext('flag','#e0c48a',[[.3,.5],[1.25,-.35],[1.25,-.75],[.2,-.4]],.03,0,0,0,{rx:-Math.PI/2}),{rz:a});K.ball('lamp','#ffd9a0',.07,0,-1.78,1.0,{n:10});
  const g=K.build();g.scale.setScalar(1.15);scene.add(g);ship={g}}
function stepRest(dt,tm){const p=U.pl.value,ok=!!FX.model,near=(x,z,r)=>Math.abs(x-p.x)<r&&Math.abs(z-p.z)<r,mv=RM.matches?0:1;
  if(near(CAMX,CAMZ,18)){if(!camel)makeCamel();camel.g.visible=ok;const {B,N,L,T}=camel;B.position.y=.92+Math.sin(tm*1.3)*.006*mv;const d=Math.hypot(P.wx-CAMX,P.wz-CAMZ),ly=d<4&&S.role?clamp(wrapA(Math.atan2(P.wx-CAMX,P.wz-CAMZ)-CAMA),-.8,.8):Math.sin(tm*.23)*.35*mv;camel.y=lerp(camel.y||0,ly,1-Math.exp(-dt*2));N.rotation.set(Math.sin(tm*.5)*.05*mv,camel.y,Math.sin(tm*5.2)*.012*(Math.sin(tm*.3)>0?1:0)*mv);T.rotation.z=Math.sin(tm*2.1)*.35*mv*(Math.sin(tm*.4)>.2?1:.2);L.forEach(q=>q.rotation.x=0)}else if(camel)camel.g.visible=false;
  if(near(65,28,26)){if(!drones.length&&QL.deco>.5)makeDrones();for(const o of drones){o.g.visible=ok;o.k=(o.k+dt*1.15*mv)%o.l;let s=o.k,i=0;const Q=o.p;for(;i<4;i++){const l=Math.hypot(Q[(i+1)%4][0]-Q[i][0],Q[(i+1)%4][1]-Q[i][1]);if(s<l)break;s-=l}i%=4;const a=Q[i],b=Q[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=lerp(a[0],b[0],s/l)+.5,z=lerp(a[1],b[1],s/l)+.5;o.a=turn(o.a??0,Math.atan2(b[0]-a[0],b[1]-a[1]),1-Math.exp(-dt*2.2));o.g.position.set(x,o.h+Math.sin(tm*1.6+o.h*5)*.07*mv,z);o.g.rotation.set(.12,o.a,Math.sin(tm*1.1+o.h)*.05*mv,'YXZ');for(const s of o.g.userData.spin)s.g.rotation.y+=s.sp*dt*mv}}else for(const o of drones)o.g.visible=false;
  const a=tm*.02*mv+.6,x=38+Math.cos(a)*19,z=44+Math.sin(a)*12;if(S.q.t>=2||!S.role){if(!ship&&QL.deco>.5)makeShip();if(ship){ship.g.visible=ok&&near(x,z,48);ship.g.position.set(x,9.6+Math.sin(tm*.4)*.18*mv,z);ship.g.rotation.set(0,Math.atan2(-Math.sin(a)*19,Math.cos(a)*12),Math.sin(tm*.3)*.03*mv);for(const s of ship.g.userData.spin)s.g.rotation.z+=s.sp*dt*mv}}else if(ship)ship.g.visible=false}
function makeLife(){bird=new Herd(birdGeo(0),40,{cast:1});crow=new Herd(birdGeo(1),12,{cast:1});fishH=new Herd(fishGeo(),52,{fish:1});makeFlies()}
function stepLife(dt,tm){const on=!!FX.model;stepCats(dt,tm);stepRest(dt,tm);if(on){stepBirds(dt,tm);stepFish(dt,tm)}bird.m.visible=on&&bird.i>0;crow.m.visible=on&&crow.i>0;fishH.m.visible=on&&fishH.i>0;flies.visible=on&&!!FX.foliage&&!RM.matches}
