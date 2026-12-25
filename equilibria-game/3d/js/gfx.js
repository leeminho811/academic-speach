/* =========================================================
   그래픽 기반: 렌더러 · 노이즈 · 절차적 텍스처 · PBR 재질 · 조립 도구
   ========================================================= */
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C3=h=>new THREE.Color(h);
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---------- 화질 ---------- */
const QUAL={
  hi:{name:'상',px:1.5,msaa:4,shadow:2048,grass:52000,gseg:3,gr:32,trees:42,vol:22,refl:1,lights:6,tex:256,part:1},
  mid:{name:'중',px:1.15,msaa:2,shadow:1536,grass:26000,gseg:2,gr:27,trees:34,vol:14,refl:0,lights:4,tex:256,part:.7},
  lo:{name:'하',px:.8,msaa:0,shadow:1024,grass:9000,gseg:1,gr:22,trees:26,vol:0,refl:0,lights:2,tex:128,part:.4}
};
let qual='hi',QL=QUAL.hi,autoQ=true,resScale=1;

/* ---------- 그래픽 기법 10가지 켜고 끄기 ---------- */
const FX={noise:1,model:1,foliage:1,pbr:1,shadow:1,water:1,vol:1,emis:1,part:1,grade:1};

/* ---------- 모든 셰이더가 함께 쓰는 값 ---------- */
const U={
  time:{value:0},pl:{value:V3()},see:{value:1},pbr:{value:1},sh:{value:1},emis:{value:1},night:{value:0},
  wind:{value:RM.matches?0:1},disp:{value:1},hTex:{value:null},hSize:{value:new THREE.Vector4()},
  sun:{value:V3(0,1,0)},sunC:{value:C3('#ffffff')},skyC:{value:C3('#9cc4e8')},horC:{value:C3('#dce8ee')}
};

const cv=$('cv');
let R3=null;
try{R3=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false})}catch(e){console.warn(e)}
if(R3&&!R3.capabilities.isWebGL2)R3=null;
const GL_OK=!!R3;
if(R3){R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.info.autoReset=false}
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(36,1.5,.3,170);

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
   절차적 텍스처: 무늬 함수 → 색(+거칠기) · 노멀
   ========================================================= */
const brickAt=(u,v,cols,rows,m,s)=>{ // 벽돌·석재 줄눈
  const y=v*rows,r=Math.floor(y),x=u*cols+(r%2)*.5,c=Math.floor(x),fx=x-c,fy=y-r,ar=rows/cols;
  const ex=Math.min(fx,1-fx)*ar,ey=Math.min(fy,1-fy),e=Math.min(ex,ey);
  return [smooth(m*.35,m*1.5,e),hash(mod(c,cols),r,s),e];
};
// 각 무늬: (u,v) → [높이, 밝기r, g, b, 거칠기]
const PAT={
  block:(u,v)=>{const [e,id]=brickAt(u,v,2,4,.07,3),n=fbm(u*8,v*8,11,4,8);const c=.74+id*.16+(n-.5)*.22;return [e*.7+n*.3,c*(.55+.45*e),c*(.54+.45*e),c*(.51+.45*e),.78+n*.2]},
  brick:(u,v)=>{const [e,id]=brickAt(u,v,4,8,.11,5),n=fbm(u*16,v*16,21,3,16);const c=.62+id*.3+(n-.5)*.25;return [e*.75+n*.25,lerp(.62,c,e),lerp(.6,c*.95,e),lerp(.57,c*.93,e),lerp(.95,.8+n*.15,e)]},
  roof:(u,v)=>{const rows=6,y=v*rows,r=Math.floor(y),x=u*6+(r%2)*.5,fx=x-Math.floor(x)-.5,fy=y-r;const arc=Math.sqrt(Math.max(0,.25-fx*fx))*1.2;const h=smooth(0,.12,fy-(.35-arc)*.6)*(1-fy*.55);const id=hash(mod(Math.floor(x),6),r,8);const c=.58+id*.2+h*.26;return [h,c,c,c,.55+id*.2]},
  wood:(u,v)=>{const x=u*4,p=Math.floor(x),f=x-p,e=smooth(.0,.06,Math.min(f,1-f)),g=fbm(u*32,v*3+p*7,31+p,4),k=Math.sin((g*6+v*2)*6.28)*.5+.5;const c=.62+hash(p,0,33)*.2+k*.12;return [e*.8+k*.2,c*(.5+.5*e),c*(.49+.49*e),c*(.47+.47*e),.72+k*.14]},
  plaster:(u,v)=>{const n=fbm(u*6,v*6,41,5,6),m=fbm(u*24,v*24,47,2,24);const c=.88+(n-.5)*.16;return [n*.6+m*.4,c,c*.995,c*.985,.86+m*.1]},
  marble:(u,v)=>{const w=fbm(u*4,v*4,51,5,4),t=Math.abs(Math.sin((u*2+v*2+w*2.6)*3.1416)),vein=Math.pow(1-t,7);const [e]=brickAt(u,v,1,2,.018,53);const c=.95-vein*.34-(w-.5)*.1;{const q=c*.8;return [e*.8+.1,q*(.72+.28*e),q*(.73+.275*e),q*(.76+.26*e),.2+vein*.25+(1-e)*.5]}},
  quartz:(u,v)=>{const [d1,d2,id]=vor(u,v,5,61),e=smooth(0,.09,d2-d1),[b]=brickAt(u,v,2,4,.05,63),n=fbm(u*10,v*10,67,3,10);const c=.8+id*.16+(n-.5)*.1;return [b*.55+e*.3+n*.15,c*(.7+.26*b),c*(.69+.255*b),c*(.72+.265*b),.22+(1-e)*.3+n*.16]},
  metal:(u,v)=>{const n=fbm(u*64,v*4,71,3),g=fbm(u*6,v*6,73,4,6);const c=.74+(n-.5)*.24+(g-.5)*.3;return [n*.4+g*.6,c,c,c,.34+g*.42]},
  cobble:(u,v)=>{const [d1,d2,id]=vor(u,v,7,81,.7),e=smooth(.03,.32,d2-d1),n=fbm(u*20,v*20,83,3,20);const c=.6+id*.34+(n-.5)*.24;return [e*.82+n*.18,lerp(.44,c,e),lerp(.43,c*.985,e),lerp(.41,c*.96,e),lerp(.98,.62+n*.25,e)]},
  bark:(u,v)=>{const w=fbm(u*5,v*3,91,3,0),r=Math.pow(Math.abs(Math.sin((u*9+w*1.6)*3.1416)),.6),n=fbm(u*30,v*10,93,3);const c=.5+r*.34+(n-.5)*.2;return [r*.8+n*.2,c,c*.97,c*.93,.95]},
  cloth:(u,v)=>{const a=Math.sin(u*6.283*32)*.5+.5,b=Math.sin(v*6.283*32)*.5+.5,n=fbm(u*8,v*8,97,3,8);const c=.84+(a*b)*.1+(n-.5)*.14;return [a*.5+b*.5,c,c,c,.92]},
  // 땅 전용
  grass:(u,v)=>{const n=fbm(u*8,v*8,101,5,8),m=fbm(u*40,v*40,103,2,40);const c=.55+n*.4+(m-.5)*.35;return [n*.5+m*.5,c*.98,c,c*.86,.95]},
  dirt:(u,v)=>{const n=fbm(u*6,v*6,111,5,6),[d1,,id]=vor(u,v,14,113,1),p=id>.6?smooth(.32,.14,d1):0;const c=.62+n*.36+p*.22;return [n*.6+p*.5,c,c*.97,c*.93,.92-p*.2]},
  sand:(u,v)=>{const n=fbm(u*5,v*5,121,4,5),r=Math.sin((v*9+n*1.7+Math.sin(u*6.283)*.35)*6.283)*.5+.5,m=vn(u*128,v*128,123,128);const c=.8+r*.09+(n-.5)*.1+(m-.5)*.12;return [r*.55+n*.3+m*.12,c,c*.985,c*.95,.9]},
  slab:(u,v)=>{const [e,id]=brickAt(u,v,3,4,.045,131),n=fbm(u*10,v*10,133,4,10);const c=.72+id*.2+(n-.5)*.22;return [e*.7+n*.3,c*(.5+.5*e),c*(.49+.49*e),c*(.46+.48*e),.62+n*.3]},
  tile:(u,v)=>{const x=u*4,y=v*4,fx=x-Math.floor(x),fy=y-Math.floor(y),e=smooth(.01,.045,Math.min(fx,1-fx,fy,1-fy)),id=hash(mod(Math.floor(x),4),mod(Math.floor(y),4),141),w=fbm(u*4,v*4,143,4,4);const c=.86+id*.1-(Math.pow(1-Math.abs(Math.sin((u*3+w*3)*3.14)),8))*.16;return [e,c*(.62+.38*e),c*(.63+.38*e),c*(.65+.38*e),.24+(1-e)*.6+w*.12]},
  rock:(u,v)=>{const n=fbm(u*4,v*4,151,5,4),[d1,d2]=vor(u,v,4,153,1),e=smooth(0,.16,d2-d1),s=Math.sin((v*7+n*2.4)*6.283)*.5+.5;const c=.5+n*.42+s*.1;return [e*.35+n*.45+s*.2,c*(.7+.3*e),c*(.69+.3*e),c*(.68+.3*e),.9]},
  salt:(u,v)=>{const [d1,d2,id]=vor(u,v,6,161,.95),e=smooth(0,.1,d2-d1),n=fbm(u*14,v*14,163,4,14);const c=.84+id*.1+(n-.5)*.16;return [(1-e)*.5+n*.5,c*(1.0),c*1.0,c*1.0,.55+n*.35]}
};
function bakePat(name,size,bump){ // → {a:색+거칠기, n:노멀+높이}
  const f=PAT[name],H=new Float32Array(size*size),A=new Uint8Array(size*size*4),N=new Uint8Array(size*size*4);
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const r=f((x+.5)/size,(y+.5)/size);H[i]=r[0];A[i*4]=clamp(r[1],0,1)*255;A[i*4+1]=clamp(r[2],0,1)*255;A[i*4+2]=clamp(r[3],0,1)*255;A[i*4+3]=clamp(r[4],0,1)*255}
  const k=bump*size/64;
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const x0=y*size+(x+size-1)%size,x1=y*size+(x+1)%size,y0=((y+size-1)%size)*size+x,y1=((y+1)%size)*size+x;
    let nx=(H[x0]-H[x1])*k,ny=(H[y0]-H[y1])*k,l=1/Math.hypot(nx,ny,1);N[i*4]=(nx*l*.5+.5)*255;N[i*4+1]=(ny*l*.5+.5)*255;N[i*4+2]=(l*.5+.5)*255;N[i*4+3]=clamp(H[i],0,1)*255}
  return {a:A,n:N,size};
}
function dtex(data,size,srgb){const t=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
const TEX={};
let TA=null,TN=null;                          // 땅 텍스처 배열
const LAYERS=['grass','dirt','sand','slab','cobble','tile','rock','salt'];
const WALLTEX=['block','brick','roof','wood','plaster','marble','quartz','metal','cobble','bark','cloth'];
const BUMP={block:1.6,brick:1.5,roof:2.2,wood:.9,plaster:.55,marble:.35,quartz:.8,metal:.35,cobble:2,bark:2.4,cloth:.28};
async function makeTextures(step){
  const s=QL.tex;
  for(const n of WALLTEX){const b=bakePat(n,Math.min(s,n==='cloth'||n==='metal'?128:256),BUMP[n]);TEX[n]={map:dtex(b.a,b.size,true),nor:dtex(b.n,b.size)};await step()}
  const A=new Uint8Array(s*s*4*LAYERS.length),N=new Uint8Array(s*s*4*LAYERS.length);
  for(let i=0;i<LAYERS.length;i++){const b=bakePat(LAYERS[i],s,[1.3,1.3,1.1,1.5,1.9,.5,2.2,1][i]);A.set(b.a,i*s*s*4);N.set(b.n,i*s*s*4);await step()}
  const arr=d=>{const t=new THREE.DataArrayTexture(d,s,s,LAYERS.length);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};
  TA=arr(A);TN=arr(N);
}

/* =========================================================
   PBR 재질: MeshStandardMaterial을 공통 규칙으로 확장
   - 색 텍스처의 알파에 거칠기를 담는다
   - 카메라와 주인공 사이를 가리는 벽은 점점이 비친다
   - 단계별 보기에서 PBR·그림자·발광을 각각 끌 수 있다
   ========================================================= */
const SHADOW_SRC=GL_OK?THREE.ShaderChunk.shadowmap_pars_fragment.replace(/return shadow;\s*\}/,'return mix(1.,shadow,uSh);\n}'):'';
const NFB_ONE=GL_OK?THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'):'';
function patch(m,o={}){
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uTime:U.time,uPl:U.pl,uSee:o.see===false?{value:0}:U.see,uPBR:U.pbr,uSh:U.sh,uEm:U.emis,uWind:U.wind,uSunD:U.sun,uSunC:U.sunC,uNight:U.night},o.uni||{});
    let v=sh.vertexShader,f=sh.fragmentShader;
    v=v.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform float uTime,uWind,uNight;uniform vec3 uPl;'+(o.vp||''));
    if(o.normal)v=v.replace('#include <beginnormal_vertex>',o.normal);
    if(o.vert)v=v.replace('#include <begin_vertex>','#include <begin_vertex>\n'+o.vert);
    v=v.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wp0=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp0=instanceMatrix*wp0;\n#endif\nvWP=(modelMatrix*wp0).xyz;');
    f=f.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform float uTime,uSee,uPBR,uSh,uEm,uNight;uniform vec3 uPl,uSunD,uSunC;float rgT=.8;\n'+(o.noise?GLN:'')+(o.fp||''));
    f=f.replace('#include <shadowmap_pars_fragment>',SHADOW_SRC);
    f=f.replace('#include <clipping_planes_fragment>',`if(uSee>0.){vec3 cd=uPl-cameraPosition;float L=length(cd);cd/=L;vec3 q=vWP-cameraPosition;float tt=dot(q,cd);float rr=length(q-cd*tt);
      if(tt<L-.95&&vWP.y>.5){float k=smoothstep(.7,2.1,rr)+smoothstep(L-1.7,L-.95,tt)*.5;if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>k+.05)discard;}}`);
    f=f.replace('#include <map_fragment>',o.map||`#ifdef USE_MAP
      vec4 tx=texture2D(map,vMapUv);diffuseColor.rgb*=mix(vec3(.82),tx.rgb*1.3,uPBR);rgT=tx.a;
      #endif`);
    if(o.col)f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+o.col);
    f=f.replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(1.,clamp(roughness*rgT*1.25,.05,1.),uPBR);`+(o.rough||''));
    f=f.replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*uPBR;');
    if(o.oneSide)f=f.replace('#include <normal_fragment_begin>',NFB_ONE);
    f=f.replace('#include <normal_fragment_maps>',(o.nor||'#include <normal_fragment_maps>')+'\nnormal=normalize(mix(nonPerturbedNormal,normal,uPBR));');
    f=f.replace('#include <emissivemap_fragment>',(o.emis||'totalEmissiveRadiance*=uEm;'));
    sh.vertexShader=v;sh.fragmentShader=f;
  };
  m.customProgramCacheKey=()=>o.key||'std';
  return m;
}
/* 재질표: 텍스처, 반복 크기(칸), 거칠기, 금속성 */
const MDEF={
  stone:{t:'block',s:1.5,r:.95},brick:{t:'brick',s:1.3,r:1},roof:{t:'roof',s:1.1,r:.8},wood:{t:'wood',s:1,r:.95},plaster:{t:'plaster',s:1.6,r:1},
  marble:{t:'marble',s:2,r:.8,env:1.1},quartz:{t:'quartz',s:1.7,r:.8,env:1.2},metal:{t:'metal',s:1.2,r:.85,m:.85,env:1.1},gold:{t:'metal',s:1.4,r:.5,m:1,env:1.5},
  rock:{t:'cobble',s:2.4,r:1},bark:{t:'bark',s:1.1,r:1},cloth:{t:'cloth',s:.42,r:1},
  paint:{r:.55},leafy:{r:.85,side:1},skin:{r:.75},gem:{r:.16,env:1.6},dark:{r:.9},
  glass:{r:.12,env:1.7,op:.34,side:1},
  win:{r:.22,env:1.3,e:n=>.06+n*2.6},winOff:{r:.15,env:1.4},lamp:{r:.4,e:n=>.25+n*7},glow:{r:.4,e:()=>2.1},glowN:{r:.4,e:n=>.55+n*2.6}
};
const MATS={};
const EVC='totalEmissiveRadiance*=uEm*vColor.rgb;';
function matOf(k,solid){
  const id=k+(solid?'#':'');if(MATS[id])return MATS[id];
  const d=MDEF[k],m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:d.r,metalness:d.m||0,envMapIntensity:(d.env||.8)*.62});
  if(d.t){m.map=TEX[d.t].map;m.normalMap=TEX[d.t].nor}
  if(d.op){m.transparent=true;m.opacity=d.op;m.depthWrite=false}
  if(d.side)m.side=THREE.DoubleSide;
  if(d.e){m.emissive=C3('#ffffff');m.userData.e=d.e}
  patch(m,{key:'k'+(d.t?1:0)+(d.e?1:0),emis:d.e?EVC:null,see:!solid});
  return MATS[id]=m;
}
function updateMats(n){for(const k in MATS){const e=MATS[k].userData.e;if(e)MATS[k].emissiveIntensity=e(n)}}

/* =========================================================
   조립 도구(Kit): 기본 도형을 재질별로 모아 한 덩어리로 합친다
   ========================================================= */
const _v=V3(),_n=V3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_nm=new THREE.Matrix3(),_m4=new THREE.Matrix4();
const colC={};const lin=h=>colC[h]||(colC[h]=C3(h));
class Kit{
  constructor(){this.b={};this.m=new THREE.Matrix4();this.ao=1}
  at(x,y,z,f,o={}){const s=this.m;_e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');const k=o.s||1;
    this.m=s.clone().multiply(new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(_e),Array.isArray(k)?V3(...k):V3(k,k,k)));f(this);this.m=s;return this}
  // g: 도형, k: 재질, c: 색, o:{rx,ry,rz,s,c2:위쪽 색}
  put(g,k,c,x=0,y=0,z=0,o={}){
    _e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');const s=o.s||1;
    _m4.compose(V3(x,y,z),_q.setFromEuler(_e),Array.isArray(s)?V3(...s):V3(s,s,s)).premultiply(this.m);_nm.getNormalMatrix(_m4);
    const B=this.b[k]||(this.b[k]={p:[],n:[],c:[],u:[]}),P0=g.attributes.position,N0=g.attributes.normal,U0=g.attributes.uv,ix=g.index,cnt=ix?ix.count:P0.count;
    const sc=1/(MDEF[k].s||1),own=g.userData.uv,A=lin(c),Z=o.c2?lin(o.c2):null;
    let y0=1e9,y1=-1e9;if(Z)for(let i=0;i<P0.count;i++){const q=P0.getY(i);y0=Math.min(y0,q);y1=Math.max(y1,q)}
    const flip=_m4.determinant()<0;
    for(let t=0;t<cnt;t+=3){
      const id=[0,1,2].map(j=>ix?ix.getX(t+(flip?2-j:j)):t+(flip?2-j:j));
      let ax=0;
      if(!own){const nx=Math.abs(N0.getX(id[0])+N0.getX(id[1])+N0.getX(id[2])),ny=Math.abs(N0.getY(id[0])+N0.getY(id[1])+N0.getY(id[2])),nz=Math.abs(N0.getZ(id[0])+N0.getZ(id[1])+N0.getZ(id[2]));ax=ny>=nx&&ny>=nz?1:nx>nz?0:2}
      for(const i of id){
        const lx=P0.getX(i),ly=P0.getY(i),lz=P0.getZ(i);
        if(own)own[2]?B.u.push(U0.getY(i)*own[1]*sc,U0.getX(i)*own[0]*sc):B.u.push(U0.getX(i)*own[0]*sc,U0.getY(i)*own[1]*sc);
        else if(ax===1)B.u.push((lx+x)*sc,(lz+z)*sc);else if(ax===0)B.u.push((lz+z)*sc,(ly+y)*sc);else B.u.push((lx+x)*sc,(ly+y)*sc);
        _v.set(lx,ly,lz).applyMatrix4(_m4);_n.set(N0.getX(i),N0.getY(i),N0.getZ(i)).applyMatrix3(_nm).normalize();
        B.p.push(_v.x,_v.y,_v.z);B.n.push(_n.x,_n.y,_n.z);
        const a=this.ao?.66+.34*smooth(-.1,.75,_v.y)*(_n.y<-.4?.75:1)+(_n.y>.5?.06:0):1;
        if(Z){const h=(ly-y0)/(y1-y0||1);B.c.push((A.r+(Z.r-A.r)*h)*a,(A.g+(Z.g-A.g)*h)*a,(A.b+(Z.b-A.b)*h)*a)}else B.c.push(A.r*a,A.g*a,A.b*a);
      }}
    return this;
  }
  // 모서리를 살짝 깎은 상자 (y는 바닥)
  box(k,c,w,h,d,x=0,y=0,z=0,o={}){return this.put(cbox(w,h,d,o.b??Math.min(.045,Math.min(w,h,d)*.16)),k,c,x,y+h/2,z,o)}
  cyl(k,c,r0,r1,h,x=0,y=0,z=0,o={}){const g=new THREE.CylinderGeometry(r1,r0,h,o.n||18,1,!!o.open);g.userData.uv=[6.283*Math.max(r0,r1),h];return this.put(g,k,c,x,y+h/2,z,o)}
  lathe(k,c,pts,x=0,y=0,z=0,o={}){let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(Math.max(p[0],1e-4),p[1])),o.n||24);g.userData.uv=[6.283*Math.max(...pts.map(p=>p[0])),L];return this.put(g,k,c,x,y,z,o)}
  ball(k,c,r,x=0,y=0,z=0,o={}){const g=new THREE.SphereGeometry(r,o.n||14,Math.ceil((o.n||14)*.7));g.userData.uv=[6.283*r,3.14*r];return this.put(g,k,c,x,y,z,o)}
  dome(k,c,r,h,x=0,y=0,z=0,o={}){const p=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI/2;p.push([Math.cos(a)*r,Math.sin(a)*h])}return this.lathe(k,c,p,x,y,z,o)}
  onion(k,c,r,h,x=0,y=0,z=0,o={}){return this.lathe(k,c,[[.72,0],[.9,.08],[1.02,.2],[1.04,.32],[.96,.45],[.78,.58],[.52,.7],[.28,.8],[.13,.88],[.05,.95],[0,1]].map(p=>[p[0]*r,p[1]*h]),x,y,z,o)}
  // 박공지붕 (용마루가 x방향)
  gable(k,c,w,h,d,x=0,y=0,z=0,o={}){const s=new THREE.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(0,h);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(Math.PI/2);return this.put(g,k,c,x,y,z,o)}
  hip(k,c,w,h,d,x=0,y=0,z=0,o={}){const r=Math.max(0,w-d)/2,a=w/2,b=d/2,V=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-r,h,0],[r,h,0]],F=[[0,1,5],[0,5,4],[1,2,5],[2,3,4],[2,4,5],[3,0,4],[0,3,2],[0,2,1]];return this.put(poly(V,F),k,c,x,y,z,o)}
  // 아치 문·창 (정면 +z)
  arch(k,c,w,h,d,x=0,y=0,z=0,o={}){const s=new THREE.Shape(),r=w/2,q=o.pt?1.35:1;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r*q);if(o.pt){s.quadraticCurveTo(r,h-r*.35,0,h);s.quadraticCurveTo(-r,h-r*.35,-r,h-r*q)}else s.absarc(0,h-r,r,0,Math.PI,false);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:8});return this.put(g,k,c,x,y,z-d/2,o)}
  tube(k,c,pts,r,o={}){const cu=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),!!o.loop),g=new THREE.TubeGeometry(cu,o.seg||Math.max(6,pts.length*4),r,o.n||8,!!o.loop);g.userData.uv=[cu.getLength(),6.283*r,1];return this.put(g,k,c)}
  torus(k,c,R,r,x=0,y=0,z=0,o={}){const g=new THREE.TorusGeometry(R,r,8,o.n||22,o.arc||Math.PI*2);g.userData.uv=[6.283*R,6.283*r];return this.put(g,k,c,x,y,z,o)}
  // 노이즈로 일그러뜨린 바위
  rock(k,c,r,x=0,y=0,z=0,seed=1,o={}){const g=new THREE.IcosahedronGeometry(r,o.d??2),p=g.attributes.position;
    for(let i=0;i<p.count;i++){_v.fromBufferAttribute(p,i);const u=_v.clone().normalize(),q=.72+fbm(u.x*1.7+seed*3.1+9,u.y*1.7+u.z*1.3+seed+9,seed,3)*.62;_v.multiplyScalar(q);p.setXYZ(i,_v.x,_v.y*(o.fl||.8),_v.z)}
    g.computeVertexNormals();return this.put(g,k,c,x,y,z,o)}
  crystal(k,c,r,h,x=0,y=0,z=0,o={}){return this.lathe(k,c,[[r*.8,0],[r,h*.12],[r*.92,h*.72],[0,h]],x,y,z,{n:6,...o})}
  build(o={}){const G=new THREE.Group();for(const k in this.b){const b=this.b[k];if(!b.p.length)continue;const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));
      const m=new THREE.Mesh(g,matOf(k,this.solid));const tr=!!MDEF[k].op;m.castShadow=!tr&&o.cast!==false;m.receiveShadow=true;if(tr)m.renderOrder=3;G.add(m)}
    this.b={};return G}
}
function poly(V,F){const p=[];for(const f of F)for(const i of f)p.push(...V[i]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
const cbC={};
function cbox(w,h,d,b){
  const key=[w,h,d,b].map(v=>v.toFixed(3)).join();if(cbC[key])return cbC[key];
  const X=w/2,Y=h/2,Z=d/2,x=X-b,y=Y-b,z=Z-b,p=[],q=(a,b2,c,e)=>{p.push(...a,...b2,...c,...a,...c,...e)},t=(a,b2,c)=>p.push(...a,...b2,...c);
  const S=[1,-1];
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
    for(const sx of S)for(const sy of S)for(const sz2 of S){const a=[sx*X,sy*y,sz2*z],b2=[sx*x,sy*Y,sz2*z],c=[sx*x,sy*y,sz2*Z];sx*sy*sz2>0?t(a,b2,c):t(a,c,b2)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return cbC[key]=g;
}
const dispose=g=>g.traverse(o=>{if(o.geometry)o.geometry.dispose()});
