/* =========================================================
   인스턴싱 식생(Instanced Foliage): 잎·풀·꽃을 한 번에 수천 개 복사
   ========================================================= */
const FU={uGC:{value:V3()},uGR:{value:18}};
let leafTex=null;
function makeLeafTex(){ // 잎 다발 한 장을 그려 둔다 (흑백 명암 + 투명)
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.scale(2,2);
  for(let i=0;i<34;i++){const a=i*2.399,d=Math.sqrt(1-i/34)*46,x=64+Math.cos(a)*d,y=64+Math.sin(a)*d,s=9+hash(i,1,71)*6,r=a+(hash(i,2,71)-.5)*1.3,v=120+i*2.4+hash(i,3,71)*50|0;
    g.save();g.translate(x,y);g.rotate(r);g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.moveTo(-s,0);g.bezierCurveTo(-s*.5,-s*.62,s*.45,-s*.5,s*1.1,0);g.bezierCurveTo(s*.45,s*.5,-s*.5,s*.62,-s,0);g.fill();g.fillStyle='rgba(20,20,20,.16)';g.beginPath();g.moveTo(-s,0);g.bezierCurveTo(-s*.5,s*.62,s*.45,s*.5,s*1.1,0);g.fill();g.strokeStyle='rgba(40,40,40,.42)';g.lineWidth=.7;g.beginPath();g.moveTo(-s,0);g.lineTo(s*.95,0);for(let j=-2;j<3;j++){const q=j*s*.34;g.moveTo(q,0);g.lineTo(q+s*.26,-s*.3);g.moveTo(q,0);g.lineTo(q+s*.26,s*.3)}g.stroke();g.restore()}
  const d=g.getImageData(0,0,256,256).data,u=new Uint8Array(d.length);for(let i=0;i<d.length;i+=4){const a=d[i+3];u[i]=u[i+1]=u[i+2]=a?d[i]:190;u[i+3]=a}
  leafTex=new THREE.DataTexture(u,256,256,THREE.RGBAFormat);leafTex.magFilter=THREE.LinearFilter;leafTex.minFilter=THREE.LinearMipmapLinearFilter;leafTex.generateMipmaps=true;leafTex.needsUpdate=true;
}
let leafMat=null;
function getLeafMat(){return leafMat||(leafMat=patch(new THREE.MeshStandardMaterial({map:leafTex,alphaTest:.42,side:THREE.DoubleSide,roughness:.72,envMapIntensity:.5}),{key:'leaf',oneSide:1,
  vp:'attribute vec3 aN;varying float vTip;',
  vert:`vec3 lwp=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float lw=sin(uTime*1.5+lwp.x*.7+lwp.z*.5)*.05+sin(uTime*3.7+lwp.x*2.3+lwp.y*3.)*.035;transformed.xy+=vec2(lw,lw*.5)*uWind*1.6;
    transformedNormal=normalize(normalMatrix*normalize(aN+vec3(0.,.25,0.)));vNormal=transformedNormal;vTip=clamp(aN.y*.5+.5,0.,1.);`,
  fp:'varying float vTip;',map:'vec4 tx=texture2D(map,vMapUv);diffuseColor*=vec4(vec3(.5+tx.r*.75)*(.5+.62*vTip),tx.a);',
  emis:'float bk=pow(max(dot(normalize(vWP-cameraPosition),uSunD),0.),3.);totalEmissiveRadiance+=diffuseColor.rgb*uSunC*bk*.32*vTip;'}))}
const quad=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);return g})();
// 잎 덩어리: 중심 c, 반지름 r, 잎다발 n장, 색 고르기 함수
class Leaves{constructor(){this.l=[]}
  blob(cx,cy,cz,rx,ry,n,size,col,seed){const q=(QL.det>1?2.1:QL.det?1.4:1)*QL.leaf;n=Math.max(5,Math.round(n*q));size*=Math.pow(q,-.44);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996+seed,k=.78+hash(i,seed*7|0,72)*.3,nx=Math.cos(a)*r,nz=Math.sin(a)*r;this.l.push([cx+nx*rx*k,cy+y*ry*k,cz+nz*rx*k,nx,y,nz,size*(.75+hash(i,seed*5|0,73)*.5),col(i,nx,y,nz)])}}
  build(){const n=this.l.length;if(!n)return null;const g=quad.clone(),m=new THREE.InstancedMesh(g,getLeafMat(),n),N=new Float32Array(n*3),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),z=V3(0,0,1),d=V3();
    this.l.forEach(([x,y,z0,nx,ny,nz,s,c],i)=>{d.set(nx+(hash(i,1,74)-.5)*.9,ny*.7+(hash(i,2,74)-.5)*.6,nz+(hash(i,3,74)-.5)*.9).normalize();q.setFromUnitVectors(z,d);e.set(0,0,hash(i,4,74)*6.28);q.multiply(new THREE.Quaternion().setFromEuler(e));M.compose(V3(x,y,z0),q,V3(s,s,s));m.setMatrixAt(i,M);m.setColorAt(i,lin(c));N[i*3]=nx;N[i*3+1]=ny;N[i*3+2]=nz});
    g.setAttribute('aN',new THREE.InstancedBufferAttribute(N,3));m.castShadow=true;m.receiveShadow=true;return m}}
const TREEPAL=[['#4f9a48','#6fb84e','#3f8544'],['#3f8f58','#5fae62','#2f7a50'],['#38907a','#58b096','#2c7a68'],['#8a78c0','#a890d8','#6f60a8']];
function objLeaves(L,o){const x=o.x+.5,z=o.y+.5,y=hAt(x,z),s=o.x*.77+o.y*1.3;
  const pal=P=>(i,a,b)=>P[b>.35?1:i%3===0?2:0];
  if(o.k==='ctree'){const h=1.15+hash(o.x,o.y,61)*.6,b=(hash(o.x,o.y,62)-.5)*.24,P=TREEPAL[o.v],c=pal(P);const f=(i,a,q)=>i%23===0&&o.v===1?'#f2c14a':i%19===0&&o.v===3?'#f2b0d8':c(i,a,q);
    L.blob(x+b,y+h+.45,z,.72,.6,46,.56,f,s);L.blob(x+b+Math.cos(s)*.45,y+h+.2,z+Math.sin(s)*.45,.46,.4,22,.48,f,s+1);L.blob(x+b-Math.cos(s)*.42,y+h+.26,z-Math.sin(s)*.42,.46,.4,22,.48,f,s+2);L.blob(x+b,y+h+1.0,z,.42,.4,18,.46,f,s+3)}
  else if(o.k==='cbush')L.blob(x,y+.22,z,.42,.32,26,.36,(i,a,b)=>i%9===0?['#f08ab8','#f2d04a','#fff4e4','#b07aff'][o.v]:pal(TREEPAL[o.v%2])(i,a,b),s);
  else if(o.k==='ncypress'){for(let j=0;j<5;j++)L.blob(x,y+.45+j*.42,z,.34-j*.052,.34,16,.36-j*.03,pal(['#4d7f48','#6a9a54','#3b6b40']),s+j)}
  else if(o.k==='clitmus'){if(S.q.c>=2)L.blob(x,y+1.72,z,.85,.62,72,.44,(i,a)=>a<0?['#e2485a','#f0707e'][i%2]:['#4a62d0','#6f86ea'][i%2],s)}
  else if(o.k==='sub'&&o.sid==='lemon')L.blob(x,y+1.25,z,.52,.46,40,.38,pal(['#5a9a3c','#7ab84a','#4a8634']),s);
  else if(o.k==='amine')for(let i=0;i<3;i++)L.blob(o.x+.4+i*1.1,y+1.7+(i%2)*.3,o.y+.45,.3,.16,9,.3,pal(['#a0a04a','#b8b45a','#86883c']),s+i)}
const hasLeaves=o=>['ctree','cbush','ncypress','clitmus','amine'].includes(o.k)||(o.k==='sub'&&o.sid==='lemon');

/* ---- 풀밭: 카메라 둘레를 따라다니며 높이·밀도 텍스처를 읽어 자란다 ---- */
let grass=null,flowers=null;
const RINGV=`attribute vec4 iO;uniform sampler2D uHT;uniform vec4 uHS;uniform vec3 uGC;uniform float uGR,uDisp;varying float vH;varying vec3 vTint;
  vec4 hts(vec2 p){return texture2D(uHT,(p+uHS.xy)*uHS.zw+.5/vec2(textureSize(uHT,0)));}
  ${GLN}`;
const ringBase=`vec2 gc=uGC.xz-uGR;vec2 gp=gc+mod(iO.xy*2.*uGR-gc,2.*uGR);vec4 gh=hts(gp);float fd=smoothstep(uGR,uGR-3.5,max(abs(gp.x-uGC.x),abs(gp.y-uGC.z)));`;
function ringGeo(base,n,seed){const g=new THREE.InstancedBufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);g.index=base.index;const a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=hash(i,seed,1);a[i*4+1]=hash(i,seed,2);a[i*4+2]=hash(i,seed,3);a[i*4+3]=hash(i,seed,4)}g.setAttribute('iO',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;return g}
function makeGrass(){
  for(const m of [grass,flowers])if(m){scene.remove(m);m.geometry.dispose();m.material.dispose()}
  const sg=QL.gseg,p=[],ix=[],nn=[],uv=[];for(let i=0;i<sg;i++){const t=i/sg,w=.5*(1-t*.55);p.push(-w,t,0,w,t,0);uv.push(0,t,1,t);nn.push(0,1,0,0,1,0);if(i){const q=i*2;ix.push(q-2,q-1,q,q-1,q+1,q)}}p.push(0,1,0);uv.push(.5,1);nn.push(0,1,0);ix.push(sg*2-2,sg*2-1,sg*2);
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(p,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));b.setIndex(ix);
  const uni={uHT:U.hTex,uHS:U.hSize,uDisp:U.disp,...FU};FU.uGR.value=QL.gr;
  grass=new THREE.Mesh(ringGeo(b,QL.grass,75),patch(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.62,envMapIntensity:.45}),{key:'grass',oneSide:1,uni,vp:RINGV,
    vert:`${ringBase}float ck=vns(gp*1.3+iO.zw*.4);float al=step(iO.z*.92,gh.g)*fd;float gl=(.2+.34*ck+iO.w*.14)*al*mix(.6,1.,gh.b);float th=iO.w*6.283;vec2 fw=vec2(cos(th),sin(th));
      float t=position.y;float wd=(vns(gp*.35-uTime*vec2(.7,.35))-.35)*.9+sin(uTime*2.6+gp.x*2.+gp.y*1.4+iO.z*5.)*.12;vec2 lean=fw.yx*vec2(-1.,1.)*(.22+iO.z*.35)+vec2(.85,.45)*wd*uWind;
      vec2 dp=gp-uPl.xz;float dl=length(dp);lean+=dp/max(dl,.05)*smoothstep(.62,.12,dl)*1.6;
      float wB=.058*(1.+iO.z*.5)*step(.001,al);transformed=vec3(gp.x+fw.x*position.x*wB,gh.x*uDisp-.02+gl*t*(1.-.22*dot(lean,lean)*t),gp.y+fw.y*position.x*wB);transformed.xz+=lean*gl*t*t;
      vH=t;float zc=gh.a;vec3 cn=mix(vec3(.20,.30,.065),vec3(.40,.42,.10),ck),cc=mix(vec3(.045,.17,.06),vec3(.17,.31,.085),ck),ca=vec3(.42,.36,.12);vTint=zc<1.?mix(cn,cc,zc):mix(cc,ca,zc-1.);vTint*=.82+.36*iO.z;
      vec3 gn=normalize(vec3(fw.y*.35*(position.x*2.),1.,-fw.x*.35*(position.x*2.))+vec3(lean.x,0.,lean.y)*.35);transformedNormal=normalize(normalMatrix*gn);vNormal=transformedNormal;`,
    fp:'varying float vH;varying vec3 vTint;',map:'diffuseColor.rgb=vTint*mix(.34,1.45,vH*vH*.6+vH*.4);rgT=.8;',
    emis:'float bk=pow(max(dot(normalize(vWP-cameraPosition),uSunD),0.),3.);totalEmissiveRadiance+=vTint*uSunC*bk*.5*vH;'}));
  // 꽃: 줄기 + 꽃잎 5장 + 꽃술
  const K=new Kit();K.ao=0;K.pre='x';K.put(poly([[-.05,0,.03],[.05,0,.03],[0,0,-.06],[-.03,.82,.02],[.03,.82,.02],[0,.82,-.04]],[[0,1,4],[0,4,3],[1,2,5],[1,5,4],[2,0,3],[2,3,5]]),'paint','#3f7a30').put(poly([[0,.12,0],[.16,.42,.05],[.3,.5,0],[.17,.36,-.06],[0,.2,0],[-.15,.5,.05],[-.27,.6,0],[-.16,.44,-.06]],[[0,3,1],[1,3,2],[4,5,7],[5,6,7]]),'paint','#4a8a38');for(let i=0;i<5;i++){const a=i*1.2566,q=(d,b,h)=>[Math.cos(a+b)*d,h,Math.sin(a+b)*d];K.put(poly([q(.06,0,.8),q(.27,-.5,.93),q(.45,-.2,.9),q(.45,.2,.9),q(.27,.5,.93),q(.3,0,.86)],[[0,5,1],[1,5,2],[2,5,3],[3,5,4],[4,5,0]]),'paint','#ffffff')}for(let i=0;i<5;i++){const a=i*1.2566,b=a+1.2566;K.put(poly([[Math.cos(a)*.11,.84,Math.sin(a)*.11],[Math.cos(b)*.11,.84,Math.sin(b)*.11],[0,.95,0]],[[0,2,1]]),'paint','#ffd040')}
  const fg=K.gather(K.b.xm),fN=Math.round(QL.grass*.075);
  flowers=new THREE.Mesh(ringGeo(fg,fN,77),patch(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.7,envMapIntensity:.5}),{key:'flw',oneSide:1,uni,vp:RINGV+'attribute vec4 aC;varying vec3 vFc;',
    vert:`${ringBase}vFc=aC.rgb*aC.rgb;float pt=fbs(gp*.42);float al=step(.55,gh.g)*step(gh.a,1.4)*smoothstep(.5,.62,pt+iO.z*.1)*fd;float th=iO.w*6.283,cs=cos(th),sn=sin(th);float sc=(.2+iO.z*.14)*al;vec3 q=position*sc;q.y*=1.35;q.xz=mat2(cs,-sn,sn,cs)*q.xz;
      float wd=sin(uTime*2.1+gp.x*1.7+gp.y)*.05*uWind;transformed=vec3(gp.x+q.x+wd*position.y,gh.x*uDisp+q.y,gp.y+q.z);float kk=fract(iO.w*7.3+floor(gp.x*.4)*.31+floor(gp.y*.4)*.17);
      vTint=kk<.28?vec3(.95,.93,.86):kk<.5?vec3(.95,.35,.5):kk<.7?vec3(.98,.72,.16):kk<.87?vec3(.45,.42,.95):vec3(.78,.42,.92);vH=position.y;transformedNormal=normalize(normalMatrix*vec3(0.,1.,.15));vNormal=transformedNormal;`,
    fp:'varying float vH;varying vec3 vTint,vFc;',map:'diffuseColor.rgb=vH>.8&&vFc.b>.6?vTint:vFc;rgT=.8;'}));
  for(const m of [grass,flowers]){m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
}
