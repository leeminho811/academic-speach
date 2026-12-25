/* =========================================================
   그래픽 기반: 렌더러 · 노이즈 · 통합 PBR 재질 · 조립 도구
   ========================================================= */
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C3=h=>new THREE.Color(h);
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---------- 화질 ----------
   det 모델 정밀도, ao 구석 그늘 표본 수, par 요철 깊이, dof 대화할 때 배경 흐림, leaf 잎 밀도, fine 잔디테일이 보이는 거리 */
const QUAL={
  ult:{name:'최상',px:2,msaa:4,shadow:4096,sr:21,grass:105000,gseg:4,gr:21,vol:28,refl:1,lights:7,tex:512,part:1,det:2,ao:14,par:1,dof:1,leaf:1.25,fine:13,aniso:8,deco:1},
  hi:{name:'상',px:1.5,msaa:4,shadow:3072,sr:20,grass:62000,gseg:3,gr:19,vol:20,refl:1,lights:6,tex:512,part:1,det:2,ao:10,par:1,dof:1,leaf:1,fine:8.5,aniso:4,deco:1},
  mid:{name:'중',px:1.15,msaa:2,shadow:2048,sr:19,grass:30000,gseg:2,gr:17,vol:12,refl:0,lights:4,tex:512,part:.7,det:1,ao:7,par:0,dof:0,leaf:.8,fine:5.5,aniso:4,deco:.6},
  lo:{name:'하',px:.8,msaa:0,shadow:1024,sr:18,grass:9000,gseg:1,gr:15,vol:0,refl:0,lights:2,tex:256,part:.4,det:0,ao:0,par:0,dof:0,leaf:.6,fine:0,aniso:1,deco:.3}
};
let qual='hi',QL=QUAL.hi,autoQ=true,resScale=1;

/* ---------- 그래픽 기법 10가지 켜고 끄기 ---------- */
const FX={noise:1,model:1,foliage:1,pbr:1,shadow:1,water:1,vol:1,emis:1,part:1,grade:1};

/* ---------- 모든 셰이더가 함께 쓰는 값 ---------- */
const U={
  time:{value:0},pl:{value:V3()},see:{value:1},pbr:{value:1},sh:{value:1},emis:{value:1},night:{value:0},
  wind:{value:RM.matches?0:1},disp:{value:1},hTex:{value:null},hSize:{value:new THREE.Vector4()},
  sun:{value:V3(0,1,0)},sunC:{value:C3('#ffffff')},skyC:{value:C3('#9cc4e8')},horC:{value:C3('#dce8ee')},
  nz:{value:null},wA:{value:null},wN:{value:null},par:{value:1},cs:{value:0}
};

const cv=$('cv');
let R3=null;
try{R3=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false})}catch(e){console.warn(e)}
if(R3&&!R3.capabilities.isWebGL2)R3=null;
const GL_OK=!!R3;
if(R3){R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.info.autoReset=false}
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(36,1.5,.3,240);

/* ---------- 노이즈 (JS) ---------- */
const mod=(x,n)=>((x%n)+n)%n;
function vn(x,y,s=0,n=0){ // 값 노이즈. n을 주면 n마다 이어지는 타일형
  const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const X0=n?mod(xi,n):xi,X1=n?mod(xi+1,n):xi+1,Y0=n?mod(yi,n):yi,Y1=n?mod(yi+1,n):yi+1;
  const a=hash(X0,Y0,s),b=hash(X1,Y0,s),c=hash(X0,Y1,s),d=hash(X1,Y1,s);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y,s=0,o=4,n=0){let a=.5,r=0,t=0;for(let i=0;i<o;i++){r+=a*vn(x,y,s+i*7,n);t+=a;a*=.5;x*=2;y*=2;n*=2}return r/t}
const ridge=(x,y,s,o=4)=>{let a=.5,r=0,t=0;for(let i=0;i<o;i++){const v=1-Math.abs(vn(x,y,s+i*7)*2-1);r+=a*v*v;t+=a;a*=.5;x*=2.03;y*=2.03}return r/t};
function vor(u,v,n,s,jit=.85){ // 타일형 보로노이 [가장 가까운 거리, 두 번째 거리, 칸 번호 난수]
  const x=u*n,y=v*n,xi=Math.floor(x),yi=Math.floor(y);let d1=9,d2=9,id=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=xi+i,cy=yi+j,hx1=hash(mod(cx,n),mod(cy,n),s),hy=hash(mod(cx,n),mod(cy,n),s+1);
    const dx=cx+.5+(hx1-.5)*jit-x,dy=cy+.5+(hy-.5)*jit-y,d=Math.sqrt(dx*dx+dy*dy);
    if(d<d1){d2=d1;d1=d;id=hash(mod(cx,n),mod(cy,n),s+2)}else if(d<d2)d2=d}
  return [d1,d2,id];
}

/* ---------- 셰이더 공용 함수 ---------- */
const GLN=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbs(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*vns(p);p=p*2.03+17.1;a*=.5;}return r/.9375;}
`;

/* =========================================================
   PBR 재질: MeshStandardMaterial을 공통 규칙으로 확장
   - 카메라와 주인공 사이를 가리는 벽은 점점이 비친다
   - 흘러가는 구름이 땅에 그늘을 드리운다
   - 단계별 보기에서 PBR·그림자·발광을 각각 끌 수 있다
   ========================================================= */
const SHADOW_SRC=GL_OK?THREE.ShaderChunk.shadowmap_pars_fragment.replace(/return shadow;\s*\}/,'return mix(1.,shadow,uSh)*cloudS(vWP);\n}'):'';
const NFB_ONE=GL_OK?THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'):'';
function patch(m,o={}){
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uTime:U.time,uPl:U.pl,uSee:o.see===false?{value:0}:U.see,uPBR:U.pbr,uSh:U.sh,uEm:U.emis,uWind:U.wind,uSunD:U.sun,uSunC:U.sunC,uNight:U.night,uNz:U.nz,uCS:U.cs},o.uni||{});
    let v=sh.vertexShader,f=sh.fragmentShader;
    v=v.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform float uTime,uWind,uNight;uniform vec3 uPl;'+(o.vp||''));
    if(o.normal)v=v.replace('#include <beginnormal_vertex>',o.normal);
    if(o.vert)v=v.replace('#include <begin_vertex>','#include <begin_vertex>\n'+o.vert);
    v=v.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wp0=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp0=instanceMatrix*wp0;\n#endif\nvWP=(modelMatrix*wp0).xyz;'+(o.vend||''));
    f=f.replace('#include <common>',`#include <common>\nvarying vec3 vWP;uniform float uTime,uSee,uPBR,uSh,uEm,uNight,uCS;uniform vec3 uPl,uSunD,uSunC;uniform sampler2D uNz;float rgT=.8;
      float cloudS(vec3 p){if(uCS<.01)return 1.;vec2 q=(p.xz-uSunD.xz/max(uSunD.y,.25)*(9.-p.y))*.0105+vec2(uTime*.0034,uTime*.0012);float c=texture2D(uNz,q).r*.72+texture2D(uNz,q*2.7+.3).g*.28;return 1.-uCS*smoothstep(.5,.68,c);}\n`+(o.noise?GLN:'')+(o.fp||''));
    f=f.replace('#include <shadowmap_pars_fragment>',SHADOW_SRC);
    f=f.replace('#include <clipping_planes_fragment>',`if(uSee>0.){vec3 cd=uPl-cameraPosition;float L=length(cd);cd/=L;vec3 q=vWP-cameraPosition;float tt=dot(q,cd);float rr=length(q-cd*tt);
      if(tt<L-.95&&vWP.y>.5){float k=smoothstep(.7,2.1,rr)+smoothstep(L-1.7,L-.95,tt)*.5;if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>k*1.02-.01)discard;}}`);
    f=f.replace('#include <map_fragment>',o.map||'');
    if(o.col)f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+o.col);
    f=f.replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(1.,clamp(roughness*rgT*1.25,.05,1.),uPBR);`+(o.rough||''));
    f=f.replace('#include <metalnessmap_fragment>',o.metal||'float metalnessFactor=metalness*uPBR;');
    if(o.oneSide)f=f.replace('#include <normal_fragment_begin>',NFB_ONE);
    f=f.replace('#include <normal_fragment_maps>',(o.nor||'')+'\nnormal=normalize(mix(nonPerturbedNormal,normal,uPBR));');
    f=f.replace('#include <emissivemap_fragment>',(o.emis||'totalEmissiveRadiance*=uEm;'));
    if(o.spec)f=f.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+o.spec);
    if(o.lit)f=f.replace('#include <aomap_fragment>',o.lit);
    sh.vertexShader=v;sh.fragmentShader=f;
  };
  m.customProgramCacheKey=()=>o.key||'std';
  return m;
}

/* 재질표: t 무늬, s 반복 크기(칸), r 거칠기, m 금속성, k 특별한 성질, w 비바람 자국, side 양면, op 투명 */
const KD={win:1,winOff:2,lamp:3,glow:4,glowN:5,sway:6,skin:7};
const MDEF={
  stone:{t:'block',s:1.5,r:.95,w:1},brick:{t:'brick',s:1.3,r:1,w:1},roof:{t:'roof',s:1.1,r:.8,w:1},wood:{t:'wood',s:1,r:.95,w:1},plank:{t:'plank',s:1.25,r:.95,w:1},plaster:{t:'plaster',s:1.9,r:1,w:1},
  marble:{t:'marble',s:2,r:.8,w:1},quartz:{t:'quartz',s:1.7,r:.8,w:1},metal:{t:'metal',s:1.2,r:.85,m:.85,w:1},gold:{t:'metal',s:1.4,r:.46,m:1},
  rock:{t:'cobble',s:2.4,r:1,w:1},crag:{t:'crag',s:1.5,r:1,w:1},bark:{t:'bark',s:1.1,r:1,w:1},cloth:{t:'cloth',s:.21,r:1},leather:{t:'leather',s:.42,r:.9},hair:{t:'hair',s:.2,r:.8,k:'skin'},scale:{t:'scale',s:1,r:.9,w:1},clay:{t:'plaster',s:.8,r:.78,w:1},
  paint:{r:.55},leafy:{r:.8,side:1},skin:{r:.62,k:'skin'},gem:{r:.14,sp:1},dark:{r:.9},flag:{t:'cloth',s:.21,r:1,k:'sway',side:1},sheet:{t:'cloth',s:.21,r:1,side:1},
  glass:{r:.1,op:1},
  win:{r:.16,k:'win'},winOff:{r:.12,k:'winOff'},lamp:{r:.4,k:'lamp'},glow:{r:.4,k:'glow'},glowN:{r:.4,k:'glowN'}
};
/* 건물·소품·인물을 모두 그리는 재질 하나. 점마다 무늬 번호와 거칠기를 담아 두어 한 번에 그린다 */
const UBER={
  vp:'attribute vec4 aC,aM;flat varying vec2 vLk;varying vec4 vC,vMt;varying vec2 vUw;varying vec3 vNw;',
  vert:`float cd0=floor(aM.z*255.+.5),kd0=floor(cd0/32.);vLk=vec2(cd0-kd0*32.-1.,kd0);vC=aC;vMt=aM;vUw=uv;
    if(kd0>5.5&&kd0<6.5&&aM.w>0.){vec3 q0=(modelMatrix*vec4(position,1.)).xyz;float s0=aM.w*uWind;transformed+=normal*(sin(q0.x*3.1+q0.z*2.7+q0.y*2.2-uTime*3.4)*.6+sin(q0.x*5.3-q0.y*4.1-uTime*5.1)*.3)*s0*.16;transformed.y+=sin(uTime*2.3+q0.x*2.)*s0*.02;vMt.w=0.;}`,
  vend:'vNw=(vec4(transformedNormal,0.)*viewMatrix).xyz;',
  fp:()=>`flat varying vec2 vLk;varying vec4 vC,vMt;varying vec2 vUw;varying vec3 vNw;uniform mediump sampler2DArray uWA,uWN;uniform float uPar;
    vec2 nxy;mat3 nTB;vec3 emC;float spB,skK;const float PD[${WTX.length}]=float[${WTX.length}](${PARD.map(v=>v.toFixed(3)).join()});
    mat3 tfr(vec3 N,vec3 px,vec3 py,vec2 ux,vec2 uy){vec3 a=cross(py,N),b=cross(N,px);vec3 T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;float m=max(dot(T,T),dot(B,B));m=m>0.?inversesqrt(m):0.;return mat3(T*m,B*m,N);}`,
  map:`vec3 bc=vC.rgb*vC.rgb;float ly=vLk.x,kd=vLk.y,hb=vMt.w*8.,wt=floor(vC.a*4.+.5);
    vec3 Ng=normalize(gl_FrontFacing?vNw:-vNw),Vw=cameraPosition-vWP;float vd=length(Vw);Vw/=vd;
    vec2 ux=dFdx(vUw),uy=dFdy(vUw),uvv=vUw;nTB=tfr(Ng,dFdx(vWP),dFdy(vWP),ux,uy);nxy=vec2(0.);emC=vec3(0.);spB=0.;skK=0.;rgT=.8;
    if(ly>-.5){vec3 vt=Vw*nTB;
      if(kd>.5&&kd<2.5){ // 유리창 너머로 방 안이 비친다
        vec2 q=clamp(uvv-vt.xy/max(vt.z,.4)*.17,.012,.988);vec3 rm=textureGrad(uWA,vec3(q,ly),ux,uy).rgb;rm*=rm;spB=.17;rgT=.8;
        emC=rm*bc*(kd<1.5?.1+uNight*4.2:0.);bc=rm*mix(vec3(.24,.27,.3),bc,.3)*.5;
      }else{
        float pd=PD[int(ly)]*uPar*smoothstep(19.,11.,vd);
        if(pd>.0008){vec2 dv=vt.xy/max(vt.z,.32)*pd;for(int i=0;i<4;i++){float h=textureGrad(uWN,vec3(uvv,ly),ux,uy).a;uvv=mix(uvv,vUw-dv*(1.-h),.7);}}
        vec4 tx=textureGrad(uWA,vec3(uvv,ly),ux,uy),nn=textureGrad(uWN,vec3(uvv,ly),ux,uy);nxy=nn.xy*2.-1.;rgT=tx.a;bc*=mix(vec3(.82),tx.rgb*tx.rgb*1.36,uPBR);
      }}
    if(kd>2.5&&kd<3.5)emC=bc*(.25+uNight*7.);else if(kd>3.5&&kd<4.5)emC=bc*2.1;else if(kd>4.5&&kd<5.5)emC=bc*(.55+uNight*2.6);else if(kd>.5&&kd<1.5&&ly<-.5)emC=bc*(.06+uNight*2.6);
    if(kd>6.5)skK=ly<-.5?1.:2.;
    if(wt>.5&&uPBR>.5){ // 비바람 자국: 큰 얼룩, 빗물 자국, 땅 가까이 쌓인 이끼·모래·그을음
      vec2 np=abs(Ng.y)>.62?vWP.xz:abs(Ng.x)>abs(Ng.z)?vWP.zy:vWP.xy;vec4 z1=texture2D(uNz,np*.083),z2=texture2D(uNz,np*.39);float wl=1.-abs(Ng.y);
      float ws=ly>-.5?1.:.4;bc*=1.+((z1.r*.58+z2.g*.42)-.5)*.62*ws;bc*=mix(vec3(1.03,1.,.95),vec3(.96,1.,1.04),z1.g);
      float st=texture2D(uNz,vec2(np.x*.8,np.y*.055+.37)).g;bc*=1.-smoothstep(.54,.8,st)*.2*wl*ws;
      float gb=smoothstep(.62,.0,hb-(z2.r-.45)*1.05),tp=smoothstep(.5,.9,Ng.y);vec3 dc;float am;
      if(wt<1.5){dc=vec3(.13,.13,.12);am=gb*.42+tp*smoothstep(.5,.8,z2.g)*.16;}
      else if(wt<2.5){dc=mix(vec3(.05,.085,.018),vec3(.13,.17,.035),z2.g);am=gb*.6*smoothstep(.3,.62,z2.g+wl*.12)+tp*smoothstep(.5,.72,z2.r*.6+z1.g*.4)*.62;}
      else if(wt<3.5){dc=vec3(.56,.385,.2)*(.8+.4*z2.g);am=gb*.62+tp*smoothstep(.42,.75,z2.r)*.46;}
      else{dc=vec3(.034,.03,.028);am=gb*.5+smoothstep(.46,.85,z1.g)*.24*wl+tp*.16;}
      am*=ws*(1.-vMt.y*.55);bc=mix(bc,dc,am);rgT=mix(rgT,1.05,am*.7);nxy+=(z2.ba*2.-1.)*.16*ws;}
    diffuseColor.rgb=bc;`,
  rough:'roughnessFactor=mix(1.,clamp(vMt.x*rgT*1.25,.045,1.),uPBR);',metal:'float metalnessFactor=vMt.y*uPBR;',
  nor:'{vec3 g=normalize(nTB*vec3(nxy,sqrt(max(0.,1.-dot(nxy,nxy)))));normal=normalize((viewMatrix*vec4(dot(g,g)>0.?g:vNw,0.)).xyz);if(vLk.x<-.5)normal=nonPerturbedNormal;}',
  emis:'totalEmissiveRadiance=emC*uEm;',
  spec:'material.specularColor=mix(material.specularColor,vec3(.95,1.,1.05),spB*uPBR);',
  // 피부: 빛이 살을 지나며 그늘 경계가 붉고 부드럽게 번진다
  // 머리카락: 가닥 방향을 따라 빛 띠가 흐른다(이방성 반사)
  lit:'if(skK>1.5){vec3 Hh=normalize(uSunD+normalize(cameraPosition-vWP)),Nh=normalize(vNw);float nl=smoothstep(-.1,.7,dot(Nh,uSunD)),a1=dot(normalize(nTB[1]+Nh*(.16+nxy.x*.12)),Hh),a2=dot(normalize(nTB[1]-Nh*.12),Hh);reflectedLight.directSpecular+=uSunC*nl*(pow(max(0.,1.-a1*a1),46.)*vec3(.13,.12,.11)+diffuseColor.rgb*pow(max(0.,1.-a2*a2),14.)*.34)*uPBR;}else if(skK>.5){float sw=dot(normal,(viewMatrix*vec4(uSunD,0.)).xyz);reflectedLight.indirectDiffuse+=diffuseColor.rgb*uSunC*vec3(.30,.115,.075)*smoothstep(-.55,.1,sw)*smoothstep(.75,.05,sw)*uPBR;}'
};
const MATS={};
function matOf(g,solid){ // g: m 기본, d 양면, g 유리
  const id=g+(solid?'#':'');if(MATS[id])return MATS[id];
  const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:.6}),gl=g==='g';
  if(gl){m.transparent=true;m.depthWrite=false;m.side=THREE.DoubleSide;m.envMapIntensity=1.15}
  if(g==='d')m.side=THREE.DoubleSide;
  return MATS[id]=patch(m,{...UBER,fp:UBER.fp(),key:gl?'ubg':'ub',see:!solid,uni:{uWA:U.wA,uWN:U.wN,uPar:U.par},
    spec:UBER.spec+(gl?'{float fz=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);diffuseColor.a=mix(.2,.72,fz);}':'')});
}

/* =========================================================
   조립 도구(Kit): 기본 도형을 모아 한 덩어리로 합친다
   fine 안에서 만든 부품은 가까이 갔을 때만 보이는 잔디테일이 된다
   ========================================================= */
const _v=V3(),_n=V3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_nm=new THREE.Matrix3(),_m4=new THREE.Matrix4(),_pa=V3(),_pb=V3(),NOO={};
// 화질이 낮으면 둥근 도형의 각 수를 줄인다
const seg=n=>QL.det>1?n:QL.det?Math.min(n,Math.max(12,Math.ceil(n*.75))):Math.min(n,Math.max(6,Math.ceil(n*.45)));
const colC={};const lin=h=>colC[h]||(colC[h]=C3(h));
class Kit{
  constructor(){this.b={};this.m=new THREE.Matrix4();this.ao=1;this.y0=0;this.wz=0;this.pre='';this.bn=null}
  at(x,y,z,f,o={}){const s=this.m;_e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');const k=o.s||1;
    this.m=s.clone().multiply(new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(_e),Array.isArray(k)?V3(...k):V3(k,k,k)));f(this);this.m=s;return this}
  fine(f){if(!QL.det)return this;const p=this.pre;this.pre='f';f(this);this.pre=p;return this}
  // 그림자를 만들지 않는 부품 (기와, 잎: 밑판이 대신 그림자를 드리운다)
  quiet(f){const p=this.pre;this.pre=p||'n';f(this);this.pre=p;return this}
  if(d,f,g){if(QL.det>=d)f(this);else g&&g(this);return this}
  // 따로 도는 부품(톱니바퀴, 시곗바늘, 환풍기). sp: 1초에 도는 각도, fn: 각도를 돌려주는 함수
  spin(x,y,z,f,o={}){const K=new Kit(),p=new THREE.Group();K.ao=0;K.y0=-9;K.wz=this.wz;K.solid=this.solid;f(K);p.matrixAutoUpdate=false;_e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');p.matrix.compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(_e),V3(1,1,1)).premultiply(this.m);const g=K.build({cast:false});p.add(g);(this.sp||(this.sp=[])).push({p,g,ax:o.ax||'z',sp:o.sp||0,fn:o.fn,far:o.far?60:22});return this}
  // g: 도형, k: 재질, c: 색, o:{rx,ry,rz,s,c2:위쪽 색, ly:무늬 번호, sw:흔들림 함수}
  put(g,k,c,x=0,y=0,z=0,o=NOO){
    const D=MDEF[k],s=o.s||1;_e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');_pa.set(x,y,z);Array.isArray(s)?_pb.set(s[0],s[1],s[2]):_pb.set(s,s,s);
    _m4.compose(_pa,_q.setFromEuler(_e),_pb).premultiply(this.m);_nm.getNormalMatrix(_m4);
    const E=_m4.elements,F=_nm.elements,A0=g.attributes,P0=A0.position.array,N0=A0.normal.array,U0=A0.uv&&A0.uv.array,T0=A0.tint&&A0.tint.array,W0=A0.sw&&A0.sw.array,ix=g.index&&g.index.array,own=g.userData.uv,flip=_m4.determinant()<0;
    const keep=!!ix&&!!(own||g.userData.flat),n=keep?P0.length/3:ix?ix.length:P0.length/3;
    const P=new Float32Array(n*3),N=new Int16Array(n*4),C=new Uint8Array(n*4),Q=new Float32Array(n*2),M=new Uint8Array(n*4),bn=this.bn,S=bn!==null?new Uint8Array(n*4):null,W=S?new Uint8Array(n*4):null;
    const sc=1/(D.s||1),A=lin(c),Z=o.c2?lin(o.c2):null,ly=o.ly??(D.t?WTI[D.t]:-1),code=ly+1+32*(KD[D.k]||0),rg=clamp((o.r??D.r)*255,0,255),mt=(o.m??D.m??0)*255,wz=D.w?this.wz*63.75:0,sway=D.k==='sway';
    // 손톱만 한 부품은 그림자를 만들지 않는다
    let tiny='';if(!this.pre&&bn===null&&ly<21){let q=0;const kx=Math.hypot(E[0],E[1],E[2]);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9,c0=1e9,c1=-1e9;for(let i=0;i<P0.length;i+=3){const u=P0[i],v=P0[i+1],w=P0[i+2];if(u<a0)a0=u;if(u>a1)a1=u;if(v<b0)b0=v;if(v>b1)b1=v;if(w<c0)c0=w;if(w>c1)c1=w}q=Math.max((a1-a0)*kx,(b1-b0)*Math.hypot(E[4],E[5],E[6]),(c1-c0)*Math.hypot(E[8],E[9],E[10]));if(q<.17)tiny='n'}
    let yA=1e9,yB=-1e9;if(Z)for(let i=1;i<P0.length;i+=3){if(P0[i]<yA)yA=P0[i];if(P0[i]>yB)yB=P0[i]}const yr=yB-yA||1;
    const vert=(i,j,ax)=>{ // 원본 i번 점을 j번 자리에
      const lx=P0[i*3],lY=P0[i*3+1],lz=P0[i*3+2],a=N0[i*3],b=N0[i*3+1],e=N0[i*3+2];
      const wx=E[0]*lx+E[4]*lY+E[8]*lz+E[12],wy=E[1]*lx+E[5]*lY+E[9]*lz+E[13],w2=E[2]*lx+E[6]*lY+E[10]*lz+E[14];P[j*3]=wx;P[j*3+1]=wy;P[j*3+2]=w2;
      let nx=F[0]*a+F[3]*b+F[6]*e,ny=F[1]*a+F[4]*b+F[7]*e,nz=F[2]*a+F[5]*b+F[8]*e;const l=1/(Math.hypot(nx,ny,nz)||1);nx*=l;ny*=l;nz*=l;N[j*4]=nx*32767;N[j*4+1]=ny*32767;N[j*4+2]=nz*32767;
      if(own){if(own[2]){Q[j*2]=U0[i*2+1]*own[1]*sc;Q[j*2+1]=U0[i*2]*own[0]*sc}else{Q[j*2]=U0[i*2]*own[0]*sc;Q[j*2+1]=U0[i*2+1]*own[1]*sc}}
      else{if(ax<0){const X=Math.abs(a),Y=Math.abs(b),q=Math.abs(e);ax=Y>=X&&Y>=q?1:X>q?0:2}
        if(ax===1){Q[j*2]=(lx+x)*sc;Q[j*2+1]=(lz+z)*sc}else if(ax===0){Q[j*2]=(lz+z)*sc;Q[j*2+1]=(lY+y)*sc}else{Q[j*2]=(lx+x)*sc;Q[j*2+1]=(lY+y)*sc}}
      const h=wy-this.y0;let t=T0?T0[i]:1;if(this.ao)t*=.74+.26*smooth(-.1,.6,h)*(ny<-.4?.72:1);
      let r=A.r,gr=A.g,bl=A.b;if(Z){const q=(lY-yA)/yr;r+=(Z.r-r)*q;gr+=(Z.g-gr)*q;bl+=(Z.b-bl)*q}
      C[j*4]=Math.min(255,Math.sqrt(r*t)*255+.5);C[j*4+1]=Math.min(255,Math.sqrt(gr*t)*255+.5);C[j*4+2]=Math.min(255,Math.sqrt(bl*t)*255+.5);C[j*4+3]=wz;
      M[j*4]=rg;M[j*4+1]=mt;M[j*4+2]=code;M[j*4+3]=sway?(W0?W0[i]*255:0):clamp(h*31.875,0,255);
      if(S){if(typeof bn==='function'){const q=bn(wx,wy,w2);let w=255;for(let e=1;e*2<q.length;e++){const v=Math.round(q[e*2+1]*255);S[j*4+e]=q[e*2];W[j*4+e]=v;w-=v}S[j*4]=q[0];W[j*4]=Math.max(0,w)}else{S[j*4]=bn;W[j*4]=255}}
    };
    let I;
    if(keep){for(let i=0;i<n;i++)vert(i,i,-1);I=Uint32Array.from(ix);if(flip)for(let t=0;t<I.length;t+=3){const q=I[t];I[t]=I[t+2];I[t+2]=q}}
    else{I=null;for(let t=0;t<n;t+=3){let i0=ix?ix[t]:t,i1=ix?ix[t+1]:t+1,i2=ix?ix[t+2]:t+2;if(flip){const q=i0;i0=i2;i2=q}let ax=0;
      if(!own){const X=Math.abs(N0[i0*3]+N0[i1*3]+N0[i2*3]),Y=Math.abs(N0[i0*3+1]+N0[i1*3+1]+N0[i2*3+1]),q=Math.abs(N0[i0*3+2]+N0[i1*3+2]+N0[i2*3+2]);ax=Y>=X&&Y>=q?1:X>q?0:2}
      vert(i0,t,ax);vert(i1,t+1,ax);vert(i2,t+2,ax)}}
    const key=(this.pre||tiny)+(D.op?'g':D.side?'d':'m');(this.b[key]||(this.b[key]=[])).push({n,P,N,C,Q,M,I,S,W});
    return this;
  }
  // 모서리를 살짝 깎은 상자 (y는 바닥)
  box(k,c,w,h,d,x=0,y=0,z=0,o={}){const e=Math.min(w,h,d),b=!QL.det||e<(QL.det>1?.02:.06)?0:o.b??Math.min(.045,e*.16);return this.put(cbox(w,h,d,b),k,c,x,y+h/2,z,o)}
  cyl(k,c,r0,r1,h,x=0,y=0,z=0,o={}){const g=new THREE.CylinderGeometry(r1,r0,h,seg(o.n||18),1,!!o.open);g.userData.uv=[6.283*Math.max(r0,r1),h];return this.put(g,k,c,x,y+h/2,z,o)}
  lathe(k,c,pts,x=0,y=0,z=0,o={}){let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(Math.max(p[0],1e-4),p[1])),seg(o.n||24),o.a0||0,o.al||Math.PI*2);g.userData.uv=[6.283*Math.max(...pts.map(p=>p[0])),L];return this.put(g,k,c,x,y,z,o)}
  ball(k,c,r,x=0,y=0,z=0,o={}){const n=seg(o.n||14),g=new THREE.SphereGeometry(r,n,Math.ceil(n*.7));g.userData.uv=[6.283*r,3.14*r];return this.put(g,k,c,x,y,z,o)}
  dome(k,c,r,h,x=0,y=0,z=0,o={}){const p=[],q=QL.det?14:9;for(let i=0;i<=q;i++){const a=i/q*Math.PI/2;p.push([Math.cos(a)*r,Math.sin(a)*h])}return this.lathe(k,c,p,x,y,z,o)}
  onion(k,c,r,h,x=0,y=0,z=0,o={}){return this.lathe(k,c,[[.72,0],[.9,.08],[1.0,.16],[1.045,.25],[1.03,.35],[.96,.45],[.86,.53],[.72,.61],[.52,.7],[.36,.77],[.22,.83],[.13,.88],[.05,.95],[0,1]].map(p=>[p[0]*r,p[1]*h]),x,y,z,o)}
  // 박공지붕 (용마루가 x방향)
  gable(k,c,w,h,d,x=0,y=0,z=0,o={}){const s=new THREE.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(0,h);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(Math.PI/2);return this.put(g,k,c,x,y,z,o)}
  hip(k,c,w,h,d,x=0,y=0,z=0,o={}){const r=Math.max(0,w-d)/2,a=w/2,b=d/2,V=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-r,h,0],[r,h,0]],F=[[0,1,5],[0,5,4],[1,2,5],[2,3,4],[2,4,5],[3,0,4],[0,3,2],[0,2,1]];return this.put(poly(V,F),k,c,x,y,z,o)}
  // 아치 문·창 (정면 +z)
  arch(k,c,w,h,d,x=0,y=0,z=0,o={}){const g=new THREE.ExtrudeGeometry(archShape(w,h,o.pt),{depth:d,bevelEnabled:false,curveSegments:QL.det?10:6});return this.put(g,k,c,x,y,z-d/2,o)}
  // 임의의 윤곽을 두께 d로 밀어낸 판 (정면 +z)
  ext(k,c,pts,d,x=0,y=0,z=0,o={}){const s=pts instanceof THREE.Shape?pts:new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!o.bv,bevelSize:o.bv||0,bevelThickness:o.bv||0,bevelSegments:1,curveSegments:o.cs||8});return this.put(g,k,c,x,y,z-d/2,o)}
  tube(k,c,pts,r,o={}){const cu=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),!!o.loop),g=new THREE.TubeGeometry(cu,seg(o.seg||Math.max(6,pts.length*4)),r,QL.det?o.n||8:Math.min(o.n||8,5),!!o.loop);g.userData.uv=[cu.getLength(),6.283*r,1];return this.put(g,k,c,0,0,0,o)}
  torus(k,c,R,r,x=0,y=0,z=0,o={}){const g=new THREE.TorusGeometry(R,r,Math.min(o.m2||8,QL.det>1?8:QL.det?6:4),seg(o.n||22),o.arc||Math.PI*2);g.userData.uv=[6.283*R,6.283*r];return this.put(g,k,c,x,y,z,o)}
  // 노이즈로 일그러뜨린 바위
  rock(k,c,r,x=0,y=0,z=0,seed=1,o={}){const g=new THREE.IcosahedronGeometry(r,o.d??2),p=g.attributes.position;
    for(let i=0;i<p.count;i++){_v.fromBufferAttribute(p,i);const u=_v.clone().normalize(),q=.72+fbm(u.x*1.7+seed*3.1+9,u.y*1.7+u.z*1.3+seed+9,seed,3)*.62;_v.multiplyScalar(q);p.setXYZ(i,_v.x,_v.y*(o.fl||.8),_v.z)}
    if(!o.flat)smoothN(g);else g.computeVertexNormals();return this.put(g,k,c,x,y,z,o)}
  crystal(k,c,r,h,x=0,y=0,z=0,o={}){return this.lathe(k,c,[[r*.8,0],[r,h*.12],[r*.92,h*.72],[0,h]],x,y,z,{n:6,...o})}
  // 매개변수 곡면 f(u,v) → [x,y,z]
  surf(k,c,f,nu,nv,x=0,y=0,z=0,o={}){return this.put(surfGeo(f,nu,nv,o),k,c,x,y,z,o)}
  // 끝이 가늘어지는 납작한 가닥: 머리카락, 잎, 뿔
  lock(k,c,pts,w,t,o={}){return this.put(lockGeo(pts,w,t,o),k,c,0,0,0,o)}
  // 창유리 (정면 +z, y는 바닥). v: 방 안 그림, off: 불 꺼진 창
  pane(c,w,h,x=0,y=0,z=0,o={}){const g=o.sh?archPane(w,h,o.pt):paneGeo;return this.put(g,o.off?'winOff':'win',c,x,o.sh?y:y+h/2,z,{...o,s:o.sh?1:[w,h,1],ly:WTI['win'+(o.v||0)]})}
  gather(list){let n=0,m=0;for(const b of list){n+=b.n;m+=b.I?b.I.length:b.n}
    const P=new Float32Array(n*3),N=new Int16Array(n*4),C=new Uint8Array(n*4),Q=new Float32Array(n*2),M=new Uint8Array(n*4),I=n>65535?new Uint32Array(m):new Uint16Array(m),sk=!!list[0].S,S=sk?new Uint8Array(n*4):null,W=sk?new Uint8Array(n*4):null;let a=0,q=0;
    for(const b of list){P.set(b.P,a*3);N.set(b.N,a*4);C.set(b.C,a*4);Q.set(b.Q,a*2);M.set(b.M,a*4);if(sk){S.set(b.S,a*4);W.set(b.W,a*4)}if(b.I)for(let i=0;i<b.I.length;i++)I[q++]=b.I[i]+a;else for(let i=0;i<b.n;i++)I[q++]=a+i;a+=b.n}
    const g=new THREE.BufferGeometry(),A=THREE.BufferAttribute;g.setAttribute('position',new A(P,3));g.setAttribute('normal',new A(N,4,true));g.setAttribute('uv',new A(Q,2));g.setAttribute('aC',new A(C,4,true));g.setAttribute('aM',new A(M,4,true));
    if(sk){g.setAttribute('skinIndex',new A(S,4));g.setAttribute('skinWeight',new A(W,4,true))}g.setIndex(new A(I,1));return g}
  build(o={}){const G=new THREE.Group();G.userData.fine=[];
    for(const k in this.b){const t=k.slice(-1),fine=k[0]==='f',g=this.gather(this.b[k]),m=o.skel?new THREE.SkinnedMesh(g,matOf(t,this.solid)):new THREE.Mesh(g,matOf(t,this.solid));
      m.castShadow=t!=='g'&&k.length<2&&o.cast!==false;m.receiveShadow=true;if(t==='g')m.renderOrder=3;if(fine)G.userData.fine.push(m);if(o.skel){m.bind(o.skel,new THREE.Matrix4());m.frustumCulled=false}G.add(m)}
    if(this.sp){for(const s of this.sp)G.add(s.p);G.userData.spin=this.sp;this.sp=null}
    this.b={};return G}
}
/* ---- 도형 만들기 ---- */
function poly(V,F){const p=[];for(const f of F)for(const i of f)p.push(...V[i]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
// 같은 자리에 있는 점끼리 법선을 평균 내 매끈하게
function smoothN(g){const p=g.attributes.position,n=p.count,M=new Map(),a=V3(),b=V3(),c=V3(),N=new Float32Array(n*3);const key=i=>`${Math.round(p.getX(i)*2e3)}_${Math.round(p.getY(i)*2e3)}_${Math.round(p.getZ(i)*2e3)}`,K=[];
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);b.cross(c);for(let j=0;j<3;j++){const k=K[i+j]=key(i+j),q=M.get(k);q?(q[0]+=b.x,q[1]+=b.y,q[2]+=b.z):M.set(k,[b.x,b.y,b.z])}}
  for(let i=0;i<n;i++){const q=M.get(K[i]),l=1/(Math.hypot(...q)||1);N[i*3]=q[0]*l;N[i*3+1]=q[1]*l;N[i*3+2]=q[2]*l}g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g}
function surfGeo(f,nu,nv,o={}){
  const P=new Float32Array((nu+1)*(nv+1)*3),Q=new Float32Array((nu+1)*(nv+1)*2),I=[],W=o.sw?new Float32Array((nu+1)*(nv+1)):null,T=o.tn?new Float32Array((nu+1)*(nv+1)):null;let q=0;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++,q++){const u=i/nu,v=j/nv,p=f(u,v);P[q*3]=p[0];P[q*3+1]=p[1];P[q*3+2]=p[2];Q[q*2]=u;Q[q*2+1]=v;if(W)W[q]=o.sw(u,v);if(T)T[q]=o.tn(u,v);
    if(i<nu&&j<nv){const a=q,b=q+1,c=q+nu+1,d=c+1;o.inv?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(Q,2));if(W)g.setAttribute('sw',new THREE.BufferAttribute(W,1));if(T)g.setAttribute('tint',new THREE.BufferAttribute(T,1));g.setIndex(I);g.computeVertexNormals();
  if(o.wrap){const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;_n.set(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,_n.x,_n.y,_n.z);N.setXYZ(b,_n.x,_n.y,_n.z)}}
  g.userData.uv=o.uv||[1,1];return g}
function lockGeo(pts,w,t,o={}){ // 가닥: 길이 방향 폭 변화는 o.p(v)
  const cu=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p))),nv=o.nv||Math.max(4,pts.length*2),nu=o.nu||6,pf=o.p||(v=>Math.sin(Math.min(1,v*1.25+.25)*Math.PI*.5)*Math.pow(1-v,.55)),up=o.up?V3(...o.up):V3(0,0,1),ou=o.out&&V3(...o.out),C=[],A=V3(),B=V3(),N=V3();
  for(let j=0;j<=nv;j++){const v=j/nv,p=cu.getPoint(v);cu.getTangent(v,A);N.copy(o.out?p.clone().sub(ou):up);N.addScaledVector(A,-N.dot(A)).normalize();B.crossVectors(A,N).normalize();C.push([p,B.clone(),N.clone()])}
  return surfGeo((u,v)=>{const [p,b,n]=C[Math.round(v*nv)],a=-u*6.2832,k=pf(v),x=Math.cos(a)*w*k,y=Math.sin(a)*t*k;return [p.x+b.x*x+n.x*y,p.y+b.y*x+n.y*y,p.z+b.z*x+n.z*y]},nu,nv,{wrap:1,uv:[w*4,cu.getLength()],tn:o.tn})}
function archShape(w,h,pt){const s=new THREE.Shape(),r=w/2,q=pt?1.35:1;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r*q);if(pt){s.quadraticCurveTo(r,h-r*.35,0,h);s.quadraticCurveTo(-r,h-r*.35,-r,h-r*q)}else s.absarc(0,h-r,r,0,Math.PI,false);s.closePath();return s}
const paneGeo=(()=>{const g=new THREE.PlaneGeometry(1,1);g.userData.uv=[1,1];return g})();
function archPane(w,h,pt){const g=new THREE.ShapeGeometry(archShape(w,h,pt),8),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h);g.userData.uv=[1,1];return g}
const cbC={};
function cbox(w,h,d,b){
  const key=[w,h,d,b].map(v=>v.toFixed(3)).join();if(cbC[key])return cbC[key];
  const X=w/2,Y=h/2,Z=d/2,x=X-b,y=Y-b,z=Z-b,p=[],nn=[],ix=[],S=[1,-1];
  const face=(L)=>{const [a,c,e]=L,u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=1/(Math.hypot(...n)||1),i=p.length/3;for(const q of L){p.push(...q);nn.push(n[0]*l,n[1]*l,n[2]*l)}ix.push(i,i+1,i+2);if(L.length>3)ix.push(i,i+2,i+3)};
  const q=(...L)=>face(L);
  for(const s of S){ // 여섯 면
    s>0?q([X,-y,z],[X,-y,-z],[X,y,-z],[X,y,z]):q([-X,-y,-z],[-X,-y,z],[-X,y,z],[-X,y,-z]);
    s>0?q([-x,Y,z],[x,Y,z],[x,Y,-z],[-x,Y,-z]):q([-x,-Y,-z],[x,-Y,-z],[x,-Y,z],[-x,-Y,z]);
    s>0?q([-x,-y,Z],[x,-y,Z],[x,y,Z],[-x,y,Z]):q([x,-y,-Z],[-x,-y,-Z],[-x,y,-Z],[x,y,-Z]);
  }
  if(b>0){
    const ed=(a,b2,c,e,o)=>{ // 바깥을 향하도록 감는 방향을 맞춘다
      const u=[b2[0]-a[0],b2[1]-a[1],b2[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const s=n[0]*o[0]+n[1]*o[1]+n[2]*o[2];s>0?q(a,b2,c,e):q(a,e,c,b2)};
    for(const sx of S)for(const sy of S)ed([sx*X,sy*y,-z],[sx*x,sy*Y,-z],[sx*x,sy*Y,z],[sx*X,sy*y,z],[sx,sy,0]);
    for(const sx of S)for(const sz2 of S)ed([sx*X,-y,sz2*z],[sx*x,-y,sz2*Z],[sx*x,y,sz2*Z],[sx*X,y,sz2*z],[sx,0,sz2]);
    for(const sy of S)for(const sz2 of S)ed([-x,sy*Y,sz2*z],[-x,sy*y,sz2*Z],[x,sy*y,sz2*Z],[x,sy*Y,sz2*z],[0,sy,sz2]);
    for(const sx of S)for(const sy of S)for(const sz2 of S){const a=[sx*X,sy*y,sz2*z],b2=[sx*x,sy*Y,sz2*z],c=[sx*x,sy*y,sz2*Z];sx*sy*sz2>0?q(a,b2,c):q(a,c,b2)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setIndex(ix);g.userData.flat=1;return cbC[key]=g;
}
const dispose=g=>g.traverse(o=>{if(o.geometry&&o.geometry!==quad&&!o.geometry.userData.keep)o.geometry.dispose();if(o.isSkinnedMesh&&o.skeleton)o.skeleton.dispose()});
