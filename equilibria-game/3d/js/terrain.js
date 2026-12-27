/* =========================================================
   지형: 노이즈 변위(Noise Displacement) + 바닥 재질 8겹
   한 칸을 4×4로 쪼갠 높이장을 만들고, 산·물가·길·모래언덕을 노이즈로 빚는다
   ========================================================= */
const MG=16,GR=4,GW=(MW+2*MG)*GR+1,GH=(MH+2*MG)*GR+1,WL=-.15;
const HF=new Float32Array(GW*GH),GD=new Float32Array(GW*GH);        // 높이, 풀 밀도
const gi=(i,j)=>j*GW+i;
const clampT=(x,y)=>[clamp(x,0,MW-1),clamp(y,0,MH-1)];
const zoneAt=(x,y)=>{const [a,b]=clampT(Math.floor(x),Math.floor(y));return sz[b][a]||'n'};
const cityAt=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);return inB(i,j)&&!!inner[j][i]};
const tAt=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);return inB(i,j)?map[j][i]:'M'};
// 물: 다리 밑도 물이다
const bodyAt=(()=>{const g=[];for(let y=0;y<MH;y++){g.push([]);for(let x=0;x<MW;x++){let b=wb[y][x]&&map[y][x]!=='F'?wb[y][x]:'';
  if(map[y][x]==='b'){out:for(let d=1;d<4;d++)for(const [dx,dy] of [[-1,0],[0,-1],[0,1],[1,0]]){const a=x+dx*d,c=y+dy*d;if(inB(a,c)&&map[c][a]==='w'){b=wb[c][a];break out}}}g[y].push(b)}}
  return (x,y)=>{const i=Math.floor(x),j=Math.floor(y);return inB(i,j)?g[j][i]:''}})();
const NATURAL={alake:1,ariver:1,amurk:1,cbtb:1,cphe:1,cmo:1,koasis:1,cwest:1,ceast:1};
const sandAt=(x,y)=>tAt(x,y)==='s';                         // 알칼리아 남쪽의 모래땅

let dMt,dWa,dLa,dSo;                                        // 산 안쪽 깊이, 물 안쪽 깊이, 물까지 거리, 북쪽 빈터에서 남으로 떨어진 거리
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
function chamfer(inside){ // inside=1인 점에서 가장 가까운 0까지의 거리(칸)
  const d=new Float32Array(GW*GH),a=1/GR,b=a*1.4142;for(let i=0;i<d.length;i++)d[i]=inside[i]?99:0;
  const rel=(i,j,k)=>{let v=d[k];if(!v)return;for(const [dx,dy,w] of k2){const x=i+dx,y=j+dy;if(x<0||y<0||x>=GW||y>=GH)continue;const t=d[y*GW+x]+w;if(t<v)v=t}d[k]=v};
  let k2=[[-1,0,a],[0,-1,a],[-1,-1,b],[1,-1,b]];for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)rel(i,j,j*GW+i);
  k2=[[1,0,a],[0,1,a],[1,1,b],[-1,1,b]];for(let j=GH-1;j>=0;j--)for(let i=GW-1;i>=0;i--)rel(i,j,j*GW+i);
  return d;
}
const W8=new Float32Array(GW*GH*8),TN3=new Float32Array(GW*GH*3);
function makeHeights(){
  const mI=new Uint8Array(GW*GH),wI=new Uint8Array(GW*GH),lI=new Uint8Array(GW*GH),wx=new Float32Array(GW*GH),wy=new Float32Array(GW*GH);
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
    const x=i/GR-MG,y=j/GR-MG,k=gi(i,j),z=zoneAt(x,y),built=cityAt(x,y)||z==='k'&&y<46||z==='t';
    const near=bodyAt(x,y)||bodyAt(x+.5,y)||bodyAt(x-.5,y)||bodyAt(x,y+.5)||bodyAt(x,y-.5);
    const amp=near?(NATURAL[near]?.7:0):built?.12:.85;
    wx[k]=x+1e-3+(fbm(x*.9+40,y*.9+40,201,3)-.5)*amp;wy[k]=y+1e-3+(fbm(x*.9+80,y*.9+20,203,3)-.5)*amp;
    const t=tAt(wx[k],wy[k]);mI[k]=t==='M'||t==='F'?1:0;wI[k]=bodyAt(wx[k],wy[k])?1:0;lI[k]=wI[k]?0:1;
  }
  dMt=chamfer(mI);dWa=chamfer(wI);dLa=chamfer(lI);
  dSo=new Float32Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=gi(i,j);dSo[k]=!mI[k]?0:j?Math.min(dSo[k-GW],i?dSo[k-GW-1]:99,i<GW-1?dSo[k-GW+1]:99)+1/GR:40}
  // 건물 주변은 평평하게
  const flat=new Float32Array((MW+2)*(MH+2));
  objs.forEach(o=>{if(o.deco)return;for(let y=o.y-1;y<=o.y+o.h;y++)for(let x=o.x-1;x<=o.x+o.w;x++)if(inB(x,y))flat[y*MW+x]=1});
  const flatAt=(x,y)=>{x-=.5;y-=.5;const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,g=(a,b)=>inB(a,b)?flat[b*MW+a]:0;return lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),v)};
  const AMP={n:.42,c:.5,a:.6,k:.06,t:.05};
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
    const x=i/GR-MG,y=j/GR-MG,k=gi(i,j),z=zoneAt(x,y),city=cityAt(x,y),t=tAt(wx[k],wy[k]);let h=0;
    if(mI[k]){
      const d=dMt[k],r=ridge(x*.21,y*.21,211,4),q=fbm(x*.8,y*.8,213,3);
      const st={n:[.35,.5,.8],c:[.7,.5,1],a:[1.35,.5,1.5],k:[1.1,.46,1.3],t:[1.2,.52,1.5]}[z];
      h=st[0]*smooth(0,.8,d)+Math.max(0,d-.5)*st[1]*.9+(r-.35)*st[2]*Math.min(d,5)*.42+(q-.5)*.5*Math.min(d,1);
      h+=(ridge(x*.93,y*.93,217,2)-.42)*{n:.5,c:.5,a:.75,k:.5,t:.85}[z]*Math.min(d,1.2);   // 울퉁불퉁한 바위 턱
      if(z==='a')h=lerp(h,Math.round(h*1.7)/1.7,.45);                       // 층진 사암 절벽
      // 빈터 남쪽의 산은 낮춘다. 남쪽에서 내려다보는 카메라를 가리지 않게
      h=Math.max(.12,smin(Math.min(h,11),(.55+Math.min(dSo[k],3)*.42+Math.max(0,dSo[k]-3)*.1)*(.72+.56*q),.9));
    }else if(wI[k]){
      const b=bodyAt(wx[k],wy[k]);h=-.16-(b==='amurk'?.16:.5)*smooth(0,NATURAL[b]?.9:.3,dWa[k]);
    }else{
      const pathy=t==='p'||t==='r'?.35:1;
      h=(fbm(x*.28,y*.28,221,4)-.5)*(t==='s'?.4:AMP[z])*(city?.12:1)*pathy*(1-flatAt(x,y));
      if(z==='a'&&!city||t==='s')h+=(Math.sin(y*.9+x*.35+fbm(x*.3,y*.3,223,2)*5)*.5+.5)*.16*(1-flatAt(x,y))*pathy;
      const b=dLa[k];if(b<1.1){const nb=NATURAL[bodyAt(x+.9,y)||bodyAt(x-.9,y)||bodyAt(x,y+.9)||bodyAt(x,y-.9)];h=lerp(nb?-.06:.02,h,smooth(0,nb?1:.5,b))}
      if(t==='f')h+=Math.sin(y*12.56)*.05+.03;
    }
    // 크로마 폭포 절벽
    if(x>32.4&&x<43.6&&y<3.6){const e=smooth(32.4,34,x)*smooth(43.6,42,x),c=smooth(3.15,2.65,y),ch=smooth(.95,.5,Math.abs(x-38));h=lerp(h,lerp(h,2.75+fbm(x,y,231,3)*.5-ch*.42+Math.max(0,-y)*.25,c),e)}
    HF[k]=h;
  }
  // 가벼운 평활화 (절벽 윤곽은 남긴다)
  const t=HF.slice();for(let j=1;j<GH-1;j++)for(let i=1;i<GW-1;i++){const k=gi(i,j);HF[k]=t[k]*.5+(t[k-1]+t[k+1]+t[k-GW]+t[k+GW])*.125}
  // 바닥 재질 가중치 · 색조 · 풀
  const L={grass:0,dirt:1,sand:2,slab:3,cobble:4,tile:5,rock:6,salt:7};
  const col=(k,h,f=1)=>{const c=lin(h);TN3[k*3]=c.r*f;TN3[k*3+1]=c.g*f;TN3[k*3+2]=c.b*f};
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
    const x=i/GR-MG,y=j/GR-MG,k=gi(i,j),z=zoneAt(x,y),city=cityAt(x,y),t=tAt(wx[k],wy[k]),n=fbm(x*.5,y*.5,241,3);
    const w=(name,v)=>{W8[k*8+L[name]]+=v};let g=0;
    if(mI[k]){
      const sl=Math.hypot((HF[gi(Math.min(i+1,GW-1),j)]-HF[gi(Math.max(i-1,0),j)]),(HF[gi(i,Math.min(j+1,GH-1))]-HF[gi(i,Math.max(j-1,0))]))*GR/2,st=smooth(.5,1.05,sl+(n-.5)*.7);
      if(z==='n'){w('rock',st);w('grass',1-st);col(k,n>.5?'#8fae5a':'#7f9f52');g=(1-st)*.75}
      else if(z==='c'){w('rock',st*.8);w('grass',1-st*.8);col(k,n>.5?'#5f8f4c':'#4f7f46');g=(1-st)*.8}
      else if(z==='a'){w('rock',.35+st*.65);w('sand',.65-st*.65);col(k,n>.5?'#d9a878':'#c08a62')}
      else if(z==='k'&&y>45.5){w('sand',.75-st*.6);w('rock',.25+st*.6);col(k,n>.5?'#e6d3ad':'#cdb48a')}
      else if(z==='k'){w('salt',1-st*.7);w('rock',st*.7);col(k,n>.5?'#c2c9ca':'#a9b2b6')}
      else{w('rock',1);col(k,n>.5?'#6b615b':'#544c49')}
    }else if(wI[k]||bodyAt(x,y)){
      const b=bodyAt(wx[k],wy[k])||bodyAt(x,y);if(b==='nE'){w('salt',.8);w('sand',.2);col(k,n>.45?'#f1e8d4':'#c9b48e')}else{w('dirt',.6);w('sand',.4);col(k,z==='t'?'#5d5a55':z==='k'?'#d8dad2':'#b7a27a')}
    }else if(t==='f'){w('dirt',1);col(k,'#7a5638')}
    else if(z==='n'){
      if(city||t==='p'){const m=Math.max(Math.abs(x-NC.x-.5),Math.abs(y-NC.y-.5)),lawn=t==='g'&&m>7.2&&n>.42?1:0;w('slab',1-lawn);w('grass',lawn);col(k,lawn?'#8fb85c':t==='p'?'#c9bb9d':'#d3cab6');g=lawn*.55}
      else{w('grass',1);col(k,n>.5?'#8da65a':'#75944b');g=1}
    }else if(z==='c'){if(t==='p'){w('dirt',1);col(k,'#947b5e')}else{w('grass',.9);w('dirt',.1);col(k,n>.5?'#5c8a4a':'#46743f');g=1}}
    else if(z==='a'){if(city||t==='p'){w('slab',.75);w('sand',.25);col(k,t==='p'?'#c99f6c':'#d2b07c')}else{w('sand',1);col(k,n>.5?'#e8c48a':'#dcb277');const d=dLa[k];g=d<2.4?smooth(2.4,.5,d)*.55*(n>.4?1:.2):0}}
    else if(t==='s'){w('sand',1);col(k,n>.5?'#eed6a6':'#e2c48e');const d=dLa[k];g=d<2?smooth(2,.4,d)*.6*(n>.4?1:.25):0}
    else if(z==='k'&&y>45){w('sand',.6);w('slab',.4);col(k,'#d8c6a0')}
    else if(z==='k'){if(t==='p'){w('dirt',.55);w('tile',.45);col(k,'#8d979d')}else{w('tile',1);col(k,'#b4bfc4')}}
    else{w('cobble',1);col(k,t==='p'?'#a3917f':'#8d847c');if(n>.62&&t==='g')g=.12}
    if(x<2.2&&z==='c'||0)g*=1;
    // 물가는 흙·젖은 모래
    if(!wI[k]&&!mI[k]&&dLa[k]<.42&&(z==='c'||z==='a'||t==='s'||(z==='n'&&!city))){W8[k*8]*=.25;w('dirt',.7);TN3[k*3]*=.72;TN3[k*3+1]*=.7;TN3[k*3+2]*=.68;g*=.35}
    GD[k]=g;
  }
  // 풀이 자라면 안 되는 곳: 건물 밑, 물체 자리
  objs.forEach(o=>{if(o.k==='ctree'||o.k==='cglow'||o.k==='cbush')return;const p=o.deco?-.1:.15;for(let y=(o.y-p+MG)*GR;y<=(o.y+o.h+p+MG)*GR;y++)for(let x=(o.x-p+MG)*GR;x<=(o.x+o.w+p+MG)*GR;x++)GD[gi(Math.round(x),Math.round(y))]=0});
}
// 높이 조회 (쌍선형 보간)
function hAt(x,z){const fx=clamp((x+MG)*GR,0,GW-1.001),fz=clamp((z+MG)*GR,0,GH-1.001),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,k=gi(i,j);
  return ((HF[k]*(1-u)+HF[k+1]*u)*(1-v)+(HF[k+GW]*(1-u)+HF[k+GW+1]*u)*v)*U.disp.value}
// 걷는 높이: 다리 위는 상판
function walkH(x,z){const i=Math.floor(x),j=Math.floor(z);if(inB(i,j)&&map[j][i]==='b')return .13;const h=hAt(x,z);return h}

const terrain=new THREE.Group();
function makeHeightTex(){
  const d=new Uint16Array(GW*GH*4),H=THREE.DataUtils.toHalfFloat;
  for(let k=0;k<GW*GH;k++){const x=(k%GW)/GR-MG,y=Math.floor(k/GW)/GR-MG,z=zoneAt(x,y);d[k*4]=H(HF[k]);d[k*4+1]=H(GD[k]);d[k*4+2]=H((z==='k'&&y>47?.85:{n:.62,c:1,a:.8,k:0,t:.34}[z])*(cityAt(x,y)?.6:1));d[k*4+3]=H({n:0,c:1,a:2,k:2,t:2}[z])}
  const t=new THREE.DataTexture(d,GW,GH,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
  U.hTex.value=t;U.hSize.value.set(MG,MG,GR/GW,GR/GH);
}
function terrainMat(){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.32});
  return patch(m,{key:'ter',noise:1,see:false,uni:{uCut:U.see,uTA:{value:TA},uTN:{value:TN},uDisp:U.disp,uHor:U.horC},
    vp:'attribute vec4 w0,w1;varying vec4 vW0,vW1;varying vec3 vGN;uniform float uDisp,uCut;',
    vert:`transformed.y*=uDisp;vW0=w0;vW1=w1;vGN=normal;
      if(uCut>0.){vec2 a=cameraPosition.xz,ab=uPl.xz-a;float tt=clamp(dot(transformed.xz-a,ab)/max(dot(ab,ab),.01),0.,1.),ds=length(transformed.xz-a-ab*tt);transformed.y=min(transformed.y,max(mix(cameraPosition.y,uPl.y,tt)-.5+ds*ds*.26+step(.995,tt)*99.,min(transformed.y,.3)));}`,
    fp:`varying vec4 vW0,vW1;varying vec3 vGN;uniform sampler2DArray uTA,uTN;uniform vec3 uHor;vec3 tnA;vec4 tcA;float pud;
      const float LS[8]=float[8](.42,.34,.3,.4,.62,.36,.24,.28);
      void lay(float w,int i,float brk,inout float tw){ if(w<.012)return;vec2 uv=vWP.xz*LS[i];vec4 c=texture(uTA,vec3(uv,float(i))),n=texture(uTN,vec3(uv,float(i)));
        if(i<3||i>5){vec4 c2=texture(uTA,vec3(uv*.37+.31,float(i)));c.rgb*=mix(vec3(1.),c2.rgb*1.35,.55);}
        float k=pow(w,1.4)*(.18+n.a*1.6);tcA+=c*k;tnA+=vec3(n.xy*2.-1.,0.)*k;tw+=k;}
      void rockL(float w,inout float tw){ if(w<.012)return;vec3 b=pow(abs(normalize(vGN)),vec3(4.));b/=b.x+b.y+b.z;vec3 p=vWP*LS[6];
        vec4 c=texture(uTA,vec3(p.zy,6.))*b.x+texture(uTA,vec3(p.xz,6.))*b.y+texture(uTA,vec3(p.xy,6.))*b.z;
        vec4 n1=texture(uTN,vec3(p.zy,6.)),n2=texture(uTN,vec3(p.xz,6.)),n3=texture(uTN,vec3(p.xy,6.));
        int ax=b.x>b.y&&b.x>b.z?0:b.y>b.z?1:2;vec2 dq=(ax==0?p.zy:ax==1?p.xz:p.xy)*3.7+.17;vec4 cd=texture(uTA,vec3(dq,6.)),nd=texture(uTN,vec3(dq,6.));c.rgb*=mix(vec3(1.),cd.rgb*1.75,.75);
        float sw=vns(vWP.xz*.33)*2.4,sb=vns(vec2(vWP.y*2.7+sw,1.7))*.6+vns(vec2(vWP.y*8.5+sw*1.6,4.1))*.4;c.rgb*=mix(1.,.72+.56*sb,1.-b.y*.8);
        float k=pow(w,1.4)*(.3+(n1.a*b.x+n2.a*b.y+n3.a*b.z)*1.1+nd.a*.4);tcA+=c*k;tw+=k;vec2 e=(nd.xy*2.-1.)*.75;
        vec3 q=(ax==0?vec3(0.,e.y,e.x):ax==1?vec3(e.x,0.,e.y):vec3(e.x,e.y,0.))+vec3(0.,n1.y*2.-1.,n1.x*2.-1.)*b.x+vec3(n2.x*2.-1.,0.,n2.y*2.-1.)*b.y+vec3(n3.x*2.-1.,n3.y*2.-1.,0.)*b.z;tnA+=vec3(q.x,q.z,q.y)*k;}`,
    map:`float tw=1e-4;tcA=vec4(0.);tnA=vec3(0.);
      lay(vW0.x,0,1.,tw);lay(vW0.y,1,1.,tw);lay(vW0.z,2,1.,tw);lay(vW0.w,3,0.,tw);lay(vW1.x,4,0.,tw);lay(vW1.y,5,0.,tw);rockL(vW1.z,tw);lay(vW1.w,7,1.,tw);
      tcA/=tw;tnA/=tw;rgT=tcA.a;diffuseColor.rgb*=mix(vec3(.8),pow(tcA.rgb,vec3(1.9))*1.75,uPBR);diffuseColor.rgb*=mix(1.,.82+.36*fbs(vWP.xz*.16),uPBR);
      // 자갈길에 고인 물웅덩이
      pud=vW1.x>.5?smoothstep(.63,.7,fbs(vWP.xz*.37+7.)-tcA.r*.1+.03)*uPBR:0.;diffuseColor.rgb*=mix(1.,.42,pud);rgT=mix(rgT,.05,pud);tnA*=1.-pud*.96;`,
    nor:'vec3 gw=normalize(vGN+vec3(tnA.x,tnA.z,tnA.y)*1.15);normal=normalize((viewMatrix*vec4(gw,0.)).xyz);',
    emis:'if(pud>.01){vec3 vD=normalize(cameraPosition-vWP);float fr=.05+.95*pow(1.-max(vD.y,0.),4.);totalEmissiveRadiance+=uHor*pud*fr*.75;}'});
}
function buildTerrain(){
  makeHeights();makeHeightTex();
  const mat=terrainMat(),CH=36;
  const N=new Float32Array(GW*GH*3);
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=gi(i,j),a=HF[gi(Math.max(i-1,0),j)]-HF[gi(Math.min(i+1,GW-1),j)],b=HF[gi(i,Math.max(j-1,0))]-HF[gi(i,Math.min(j+1,GH-1))],s=2/GR,l=1/Math.hypot(a,s,b);N[k*3]=a*l;N[k*3+1]=s*l;N[k*3+2]=b*l}
  for(let cj=0;cj<GH-1;cj+=CH)for(let ci=0;ci<GW-1;ci+=CH){
    const w=Math.min(CH,GW-1-ci)+1,h=Math.min(CH,GH-1-cj)+1,p=new Float32Array(w*h*3),n=new Float32Array(w*h*3),c=new Float32Array(w*h*3),a=new Float32Array(w*h*4),b=new Float32Array(w*h*4),ix=[];
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=gi(ci+i,cj+j),q=j*w+i;p.set([(ci+i)/GR-MG,HF[k],(cj+j)/GR-MG],q*3);
      for(let e=0;e<3;e++){n[q*3+e]=N[k*3+e];c[q*3+e]=TN3[k*3+e]}for(let e=0;e<4;e++){a[q*4+e]=W8[k*8+e];b[q*4+e]=W8[k*8+4+e]}
      if(i<w-1&&j<h-1){(i+j)%2?ix.push(q,q+w,q+1,q+1,q+w,q+w+1):ix.push(q,q+w,q+w+1,q,q+w+1,q+1)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('w0',new THREE.BufferAttribute(a,4));g.setAttribute('w1',new THREE.BufferAttribute(b,4));g.setIndex(ix);
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=true;terrain.add(m);
  }
  // 먼 산: 지도 바깥을 성긴 격자로 둘러싸 지평선까지 이어 준다
  const S=3,EX=84,X0=-MG-EX,Z0=-MG-EX,nx=Math.round((MW+2*MG+2*EX)/S),nz=Math.round((MH+2*MG+2*EX)/S),p=[],c=[],a=[],b=[],ix=[],ins=(x,z)=>x>-MG+1&&x<MW+MG-1&&z>-MG+1&&z<MH+MG-1,D=U.disp.value;U.disp.value=1;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+i*S,z=Z0+j*S,ex=Math.max(-MG-x,0,x-MW-MG),ez=Math.max(-MG-z,0,z-MH-MG),d=Math.hypot(ex,ez),k=zoneAt(x,z),r=ridge(x*.031,z*.031,261,4),q=ridge(x*.11,z*.11,263,3);
    const far=1.5+Math.pow(r,1.5)*27*smooth(4,70,d)+q*3.4,h=d?lerp(hAt(x,z),far,smooth(0,24,d)):hAt(x,z)-.4,sn=smooth(12.5,16,h+q*2),g='nc'.includes(k)?smooth(.62,.42,q)*(1-sn):0;p.push(x,h,z);
    a.push(g,0,k==='a'?.35*(1-sn):0,0);b.push(0,0,(1-g)*(1-sn)*(k==='a'?.65:1),sn);const o=lin(sn>.5?'#f2f6fa':{n:'#7f9258',c:'#567f4c',a:'#c99a6c',k:'#b4bfc2',t:'#6a615c'}[k]);c.push(o.r,o.g,o.b);
    if(i<nx&&j<nz&&!(ins(x,z)&&ins(x+S,z+S)&&ins(x+S,z)&&ins(x,z+S))){const v=j*(nx+1)+i;ix.push(v,v+nx+1,v+1,v+1,v+nx+1,v+nx+2)}}
  U.disp.value=D;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('w0',new THREE.Float32BufferAttribute(a,4));g.setAttribute('w1',new THREE.Float32BufferAttribute(b,4));g.setIndex(ix);g.computeVertexNormals();
  const far=new THREE.Mesh(g,mat);far.receiveShadow=true;terrain.add(far);scene.add(terrain);
}

/* =========================================================
   물 (Water Shader): 물결 노멀 · 물가 거품 · 깊이색 · 반사
   ========================================================= */
const BODIES=['alake','ariver','amurk','nW','nE','kcanal','cbtb','cphe','cmo','tcanal','koasis','cwest','ceast'],NB=BODIES.length;
const FLOW={alake:[.12,.05],ariver:[.25,.5],amurk:[-.7,0],nW:[.6,0],nE:[.6,0],kcanal:[0,.35],cbtb:[0,.7],cphe:[0,.7],cmo:[0,.3],tcanal:[0,.25],koasis:[.1,.05],cwest:[.6,0],ceast:[-.6,0]};
// [얕은 색, 깊은 색, 얼룩 색, 얼룩 방식(0없음 1탁함 2노랑·파랑 3하류만), 불투명도] · null이면 마른 바닥
function waterLook(b){
  switch(b){
    case 'alake':case 'ariver':return S.q.a1>=3?['#5fd6c4','#0f7f78','#ffffff',0,.62]:['#b4beba','#7f8c89','#e6ece9',1,.93];
    case 'amurk':return S.q.a1>=3?null:['#cdd3cc','#a3aba5','#f0f2ee',1,.95];
    case 'nW':return ['#7cc4ec','#1f64a4','#ffffff',0,.68];
    case 'nE':return S.q.n>=3?['#7cc4ec','#1f64a4','#ffffff',0,.68]:null;
    case 'kcanal':return S.q.k>=3?['#cfe9b2','#86b06a','#ffffff',0,.72]:['#e6da55','#b7a42c','#f4ee9a',1,.94];
    case 'cbtb':return S.rv.btb?['#5fce6d','#1f8a40','#ffffff',0,.74]:['#efcf28','#d9b414','#2563c9',2,.9];
    case 'cphe':return S.rv.phe?['#dff1f7','#9fc8d8','#ffffff',0,.42]:['#dff1f7','#a9cedc','#e2307a',3,.55];
    case 'cmo':return S.rv.mo?['#ffdc4a','#e0ac14','#ffffff',0,.8]:['#f2643a','#c83c18','#ffffff',0,.86];
    case 'koasis':return S.q.k1>=5?['#8fe3e8','#2584b4','#ffffff',0,.6]:['#cfc9ae','#8f8a68','#eeead6',1,.94];
    case 'cwest':return S.q.tower>=2?['#5fce6d','#1f8a40','#ffffff',0,.74]:['#5f96ea','#1f55bd','#ffffff',0,.84];
    case 'ceast':return S.q.tower>=2?['#5fce6d','#1f8a40','#ffffff',0,.74]:['#f6dd48','#d9b414','#ffffff',0,.86];
    default:return ['#3f7d80','#1c4246','#ffffff',0,.82];
  }
}
const WU={uS:{value:BODIES.map(()=>V3())},uD:{value:BODIES.map(()=>V3())},uM:{value:BODIES.map(()=>V3())},uK:{value:BODIES.map(()=>V3(-1,0,0))},uRT:{value:null},uRM:{value:new THREE.Matrix4()},uRO:{value:0},uWat:{value:1}};
let water=null,fall=null;
// 물이 바뀌면 목표값만 정해 두고 매 프레임 조금씩 다가간다. st: 얼룩이 보이는 정도
const WGO=BODIES.map(()=>null);let wFirst=1;
function syncWater(){BODIES.forEach((b,i)=>{const L=waterLook(b),g=WGO[i]={k:L?L[3]:-1,a:L?L[4]:0,c:L?[0,1,2].map(n=>{const c=lin(L[n]);return V3(c.r,c.g,c.b)}):null};
  if(wFirst){WU.uK.value[i].set(g.k,g.a,1);if(L)['uS','uD','uM'].forEach((u,n)=>WU[u].value[i].copy(g.c[n]))}});wFirst=0}
function stepWater(dt){const q=1-Math.exp(-dt*(RM.matches?30:.9));WGO.forEach((g,i)=>{if(!g)return;const K=WU.uK.value[i];if(g.k<0){if(K.x>=0){K.y=Math.max(0,K.y-dt*.35);if(!K.y)K.x=-1}return}
  if(K.x<0){K.set(g.k,0,1);['uS','uD','uM'].forEach((u,n)=>WU[u].value[i].copy(g.c[n]))}
  K.y=lerp(K.y,g.a,q);if(K.x!==g.k){K.z=Math.max(0,K.z-dt*.4);if(!K.z||!K.x)K.x=g.k}else{K.z=lerp(K.z,1,q);WU.uM.value[i].lerp(g.c[2],q)}WU.uS.value[i].lerp(g.c[0],q);WU.uD.value[i].lerp(g.c[1],q)})}
function buildWater(){
  const p=[],n=[],f=[],b=[],E=.42;
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    const B=bodyAt(x+.5,y+.5);if(!B)continue;const o=(dx,dy)=>!!bodyAt(x+.5+dx,y+.5+dy),nat=NATURAL[B]?E:.04;
    const x0=x-(o(-1,0)?0:nat),x1=x+1+(o(1,0)?0:nat),y0=y-(o(0,-1)?0:nat),y1=y+1+(o(0,1)?0:nat),id=BODIES.indexOf(B),fl=FLOW[B],D=3;
    for(let j=0;j<D;j++)for(let i=0;i<D;i++){const q=(a,c)=>{p.push(lerp(x0,x1,a/D),WL,lerp(y0,y1,c/D));n.push(0,1,0);f.push(...fl);b.push(id)};q(i,j);q(i,j+1);q(i+1,j+1);q(i,j);q(i+1,j+1);q(i+1,j)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aF',new THREE.Float32BufferAttribute(f,2));g.setAttribute('aB',new THREE.Float32BufferAttribute(b,1));
  const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.1,metalness:0,transparent:true,depthWrite:false,envMapIntensity:.9});
  patch(m,{key:'wat',noise:1,see:false,uni:{...WU,uHT:U.hTex,uHS:U.hSize,uHor:U.horC,uSky:U.skyC},
    vp:'attribute vec2 aF;attribute float aB;varying vec2 vF;varying float vB;varying vec4 vRP;uniform mat4 uRM;uniform float uWat;',
    vert:'vF=aF;vB=aB;float wv=sin(position.x*2.1+uTime*1.6)*cos(position.z*1.7+uTime*1.2);transformed.y+=wv*.022*uWat*uWind;vRP=uRM*vec4(transformed,1.);',
    fp:`varying vec2 vF;varying float vB;varying vec4 vRP;uniform vec3 uS[${NB}],uD[${NB}],uM[${NB}],uK[${NB}];uniform sampler2D uHT,uRT;uniform vec4 uHS;uniform vec3 uHor,uSky;uniform float uRO,uWat;float foam,cau;vec3 wN;
      // 방향이 다른 잔물결 여섯 겹을 더하고, 노이즈로 일그러뜨려 규칙을 지운다
      vec3 wnor(vec2 p){float t=uTime;vec2 g=vec2(0.);p+=vec2(vns(p*.9+vF*t*.3),vns(p*.9+9.-vF*t*.25))*.9-vF*t*.55;float f=2.3,a=.075;vec2 d=normalize(vec2(.8,.6));
        for(int i=0;i<6;i++){float ph=dot(d,p)*f+t*(1.1+float(i)*.35);g+=d*cos(ph)*a*(.6+.4*sin(ph*.37));d=normalize(vec2(d.x*.36-d.y*.93,d.x*.93+d.y*.36)+.12);f*=1.42;a*=.86;}
        return normalize(vec3(-g.x,1.,-g.y));}`,
    map:`int bi=int(vB+.5);vec3 kk=uK[bi];if(kk.x<-.5)discard;
      vec4 ht=texture2D(uHT,(vWP.xz+uHS.xy)*uHS.zw+.5/vec2(textureSize(uHT,0)));float dep=max(0.,vWP.y-ht.x);
      wN=wnor(vWP.xz);vec3 cS=uS[bi],cD=uD[bi];float dd=smoothstep(.02,.42,dep);vec3 wc=mix(cS,cD,dd);
      float bl=fbs(vWP.xz*.8-vF*uTime*.35+wN.xz*.5);float al=mix(kk.y*.55,min(1.,kk.y+.2),dd);
      if(kk.x>.5&&kk.x<1.5){wc=mix(wc,uM[bi],smoothstep(.52,.78,bl)*.75*kk.z);al=mix(al,max(al,.9),kk.z);}
      else if(kk.x>1.5&&kk.x<2.5){float m2=smoothstep(.46,.54,bl);wc=mix(wc,mix(uM[bi]*1.25,uM[bi]*.75,dd),m2*kk.z);}
      else if(kk.x>2.5){float m3=smoothstep(5.6,8.2,vWP.z+(bl-.5)*3.);wc=mix(wc,mix(uM[bi]*1.3,uM[bi]*.85,dd),m3*kk.z);al=mix(al,.86,m3*kk.z);}
      float fe=dep+(fbs(vWP.xz*3.2-vF*uTime*.8)-.5)*.16;foam=smoothstep(.115,.03,fe)*.85;foam=max(foam,smoothstep(.02,.0,abs(fe-.17-.03*sin(uTime*1.3+vWP.x)))*.4);
      foam*=uWat;wc=mix(wc,vec3(1.),foam);al=max(al,foam);
      {vec2 cq=(vWP.xz-(cameraPosition-vWP).xz/max((cameraPosition-vWP).y,.4)*-dep*.6)*.3+wN.xz*.02;float c1=texture2D(uNz,cq+vF*.02*uTime+uTime*vec2(.011,.007)).g,c2=texture2D(uNz,cq*1.13+.37-uTime*vec2(.009,.012)).g;cau=pow(max(0.,1.-abs(c1-c2)*4.6),6.)*smoothstep(.03,.2,dep)*(1.-al)*(1.-foam)*uWat;}
      if(uWat<.5){wc=vec3(.18,.42,.8);al=1.;if(kk.x<-.5)discard;}
      diffuseColor=vec4(wc,al);rgT=mix(.8,12.,foam);`,
    nor:'normal=normalize((viewMatrix*vec4(mix(vec3(0.,1.,0.),wN,uWat),0.)).xyz);',
    rough:'if(uWat<.5)roughnessFactor=1.;',
    emis:`vec3 vD=normalize(cameraPosition-vWP);float fr=.03+.97*pow(1.-max(dot(vD,normalize(mix(vec3(0.,1.,0.),wN,.6))),0.),5.);
      if(uWat>.5&&uRO>.5){vec2 ru=vRP.xy/vRP.w+wN.xz*.06;vec3 rc=texture2D(uRT,clamp(ru,.002,.998)).rgb;float rk=clamp(fr*2.2+.14,0.,.8)*(1.-foam);diffuseColor.rgb*=1.-rk*.6;totalEmissiveRadiance+=rc*rk;diffuseColor.a=max(diffuseColor.a,rk);}
      float gl=pow(max(dot(reflect(-uSunD,wN),vD),0.),420.);totalEmissiveRadiance+=uSunC*gl*2.2*uWat*(1.-foam);totalEmissiveRadiance+=uSunC*mix(vec3(.9,1.,.9),diffuseColor.rgb,.5)*cau*1.5*cloudS(vWP);`});
  water=new THREE.Mesh(g,m);water.receiveShadow=true;water.renderOrder=1;water.frustumCulled=false;scene.add(water);
  // 폭포: 절벽 위에서 못으로 떨어지는 곡면
  const pts=[[-3,2.62],[.6,2.6],[2.2,2.58],[2.75,2.5],[2.98,2.2],[3.08,1.5],[3.14,.7],[3.2,-.2]],cu=new THREE.CatmullRomCurve3(pts.map(q=>V3(0,q[1],q[0]))),fp=[],fu=[],SG=36,SX=10;
  const P2=[];for(let j=0;j<=SG;j++){const c=cu.getPointAt(j/SG);P2.push([])
    for(let i=0;i<=SX;i++){const u=i/SX;P2[j].push([38+(u-.5)*(1.75+(j/SG)*.25)+(fbm(i*.7,j*.22,251,2)-.5)*.1,c.y+Math.sin(u*Math.PI)*.05,c.z+Math.sin(u*Math.PI)*.1*(j/SG)+(fbm(i*.9,j*.15,253,2)-.5)*.14*(j/SG)])}}
  for(let j=0;j<SG;j++)for(let i=0;i<SX;i++)for(const [a,c] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){fp.push(...P2[j+c][i+a]);fu.push((i+a)/SX,(j+c)/SG)}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));fg.computeVertexNormals();
  const fm=patch(new THREE.MeshStandardMaterial({roughness:.25,transparent:true,side:THREE.DoubleSide,envMapIntensity:1.2}),{key:'fall',noise:1,see:false,uni:WU,vp:'varying vec2 vFu;',vert:'vFu=uv;',
    fp:`varying vec2 vFu;uniform vec3 uS[${NB}],uD[${NB}];uniform float uWat;`,
    // 세로로 길게 늘인 물줄기 세 겹을 빠르기를 달리해 흘려보낸다. 아래로 갈수록 하얗게 부서진다
    map:`float fv=vFu.y,fx=vFu.x+(vns(vec2(vFu.x*5.,fv*2.2-uTime*.9))-.5)*.07;
      float s1=vns(vec2(fx*44.,fv*1.5-uTime*1.9)),s2=vns(vec2(fx*18.+7.,fv*.8-uTime*1.3)),s3=vns(vec2(fx*90.,fv*3.-uTime*3.3)),sq=s1*.42+s2*.4+s3*.22;
      float ed=smoothstep(0.,.1,vFu.x+(s1-.5)*.06)*smoothstep(1.,.9,vFu.x+(s2-.5)*.06),ff=smoothstep(.56,.88,sq+fv*.06+smoothstep(.8,1.,fv)*.34);
      diffuseColor=vec4(mix(mix(uS[8],uD[8],smoothstep(.25,.75,s2))*(.82+s1*.3),vec3(1.),ff*.7*uWat),ed*(.78+ff*.22));if(diffuseColor.a<.03)discard;rgT=.8;`});
  fall=new THREE.Mesh(fg,fm);fall.renderOrder=2;fall.receiveShadow=true;scene.add(fall);
}
