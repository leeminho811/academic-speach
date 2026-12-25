/* =========================================================
   후처리: 빛줄기(Volumetric Light) · 블룸(Bloom) · 색보정(Color Grading)
   ========================================================= */
const FS=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))),fsS=new THREE.Scene(),fsC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);FS.frustumCulled=false;fsS.add(FS);
const FV='varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const fsm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:FV,fragmentShader:'varying vec2 vU;'+f,depthTest:false,depthWrite:false});
let rtM=null,rtV=null,rtB=[],rtR=null,rtA=null,rtO=null,vw=1,vh=1;
const reflCam=new THREE.PerspectiveCamera();
const VOL=fsm({tD:{value:null},tS:{value:null},uIV:{value:new THREE.Matrix4()},uSM:{value:new THREE.Matrix4()},uCP:{value:V3()},uSD:U.sun,uSC:{value:C3('#fff')},uAC:{value:C3('#fff')},uT:U.time,uSh:U.sh,uDen:{value:.02},uG:{value:.55},uAmb:{value:.2}},`
  #include <packing>
  uniform sampler2D tD,tS;uniform mat4 uIV,uSM;uniform vec3 uCP,uSD,uSC,uAC;uniform float uT,uSh,uDen,uG,uAmb;${GLN}
  void main(){float d=texture2D(tD,vU).x;vec4 w=uIV*vec4(vec3(vU,d)*2.-1.,1.);w/=w.w;vec3 r=w.xyz-uCP;float L=min(length(r),46.);r=normalize(r);
    float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float st=L/float(STEPS);vec3 c=vec3(0.);float tr=1.;
    float mu=dot(r,uSD),ph=(1.-uG*uG)/pow(1.+uG*uG-2.*uG*mu,1.5)*.25;
    for(int i=0;i<STEPS;i++){vec3 p=uCP+r*(st*(float(i)+j));float den=uDen*exp(-max(p.y,0.)*.34)*(.45+1.1*vns(p.xz*.32+vec2(uT*.12,p.y*.5+uT*.05)));if(p.y>11.)den=0.;
      vec4 s=uSM*vec4(p,1.);float v=1.;if(uSh>.5&&s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)v=step(s.z-.0012,unpackRGBAToDepth(texture2D(tS,s.xy)));
      float a=den*st;c+=tr*a*(uSC*v*ph*4.+uAC*uAmb);tr*=exp(-a);}
    gl_FragColor=vec4(c,tr);}`);
// 구석 그늘(Ambient Occlusion): 둘레의 깊이를 재서, 움푹 들어간 곳일수록 하늘빛을 덜 받게 한다
const AOP=fsm({tD:{value:null},uIP:{value:new THREE.Matrix4()},uPx:{value:new THREE.Vector2()},uPr:{value:new THREE.Vector2()}},`uniform sampler2D tD;uniform mat4 uIP;uniform vec2 uPx,uPr;
  vec3 vp(vec2 u){vec4 p=uIP*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return p.xyz/p.w;}
  void main(){vec3 P=vp(vU);if(P.z<-70.){gl_FragColor=vec4(1.,999.,0.,1.);return;}
    vec3 r=vp(vU+vec2(uPx.x,0.)),l=vp(vU-vec2(uPx.x,0.)),t=vp(vU+vec2(0.,uPx.y)),b=vp(vU-vec2(0.,uPx.y));
    vec3 dx=abs(r.z-P.z)<abs(l.z-P.z)?r-P:P-l,dy=abs(t.z-P.z)<abs(b.z-P.z)?t-P:P-b,N=normalize(cross(dx,dy));
    const float R=.62;float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.283,s=0.;vec2 q=uPr*min(R/-P.z,.16);
    for(int i=0;i<NS;i++){float k=(float(i)+.5)/float(NS),a=j+k*TURN*6.283;vec3 v=vp(vU+vec2(cos(a),sin(a))*q*k)-P;float vv=dot(v,v),f=max(0.,R*R-vv);s+=f*f*f*max(0.,(dot(v,N)-.012-.0016*-P.z)/(vv+.0006));}
    gl_FragColor=vec4(max(0.,1.-s*1.9/(pow(R,6.)*float(NS))*R),-P.z,0.,1.);}`);
const AOB=fsm({t:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,vU).xy;float s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 q=texture2D(t,vU+(vec2(float(x),float(y))+.5)*px).xy;float k=max(.002,1.-abs(q.y-c.y)*2.2/(1.+c.y*.06));s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`);
const DOWN=fsm({t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}},`uniform sampler2D t;uniform vec2 px;uniform float th;
  vec3 s(vec2 o){vec3 c=min(texture2D(t,vU+o*px).rgb,vec3(24.));if(th>0.){float b=max(c.r,max(c.g,c.b));c*=smoothstep(th*.75,th*1.9,b);c/=1.+b*.06;}return c;}
  void main(){vec3 c=s(vec2(0.))*.25;c+=(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.125;c+=(s(vec2(2.,0.))+s(vec2(-2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625;gl_FragColor=vec4(c,1.);}`);
const UP=fsm({t:{value:null},px:{value:new THREE.Vector2()},w:{value:1}},`uniform sampler2D t;uniform vec2 px;uniform float w;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float k=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,vU+vec2(float(x),float(y))*px*1.3).rgb*k;}gl_FragColor=vec4(c/16.*w,1.);}`);
UP.blending=THREE.AdditiveBlending;UP.transparent=true;
const COMP=fsm({tC:{value:null},tD:{value:null},tV:{value:null},tB:{value:null},uIV:{value:new THREE.Matrix4()},uCP:{value:V3()},uHor:U.horC,uExp:{value:1},uG:{value:1},uVol:{value:1},uBl:{value:1},uBS:{value:.06},uTint:{value:V3(1,1,1)},uSat:{value:1.08},uCon:{value:1.13},uLift:{value:V3()},uFog:{value:.012},uVpx:{value:new THREE.Vector2()},uT:U.time,uDone:{value:0},tO:{value:null},uAO:{value:0},uDof:{value:0},uFoc:{value:8},uAsp:{value:1},uShp:{value:0},uPx:{value:new THREE.Vector2()}},`
  uniform sampler2D tC,tD,tV,tB,tO;uniform float uAO,uDof,uFoc,uAsp,uShp;uniform vec2 uPx;uniform mat4 uIV;uniform vec3 uCP,uHor,uTint,uLift;uniform float uExp,uG,uVol,uBl,uBS,uSat,uCon,uFog,uT,uDone;uniform vec2 uVpx;${GLN}
  vec3 tone(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  float dl(vec2 u){float z=texture2D(tD,u).x;return .3*240./(240.-z*(240.-.3));}
  float coc(float z){return clamp((z-uFoc>0.?z-uFoc-.8:(uFoc-z-.9)*1.2)/z*2.1,0.,1.)*uDof;}
  void main(){vec3 c=texture2D(tC,vU).rgb;float d=texture2D(tD,vU).x;vec4 w=uIV*vec4(vec3(vU,d)*2.-1.,1.);w/=w.w;float L=length(w.xyz-uCP);
    if(uShp>.01){vec3 a=texture2D(tC,vU+vec2(uPx.x,0.)).rgb,b=texture2D(tC,vU-vec2(uPx.x,0.)).rgb,e=texture2D(tC,vU+vec2(0.,uPx.y)).rgb,f=texture2D(tC,vU-vec2(0.,uPx.y)).rgb;c=clamp(c+(c*4.-a-b-e-f)*uShp*.25,min(c,min(min(a,b),min(e,f))),max(c,max(max(a,b),max(e,f))));}
    if(uDof>.01){ // 말하는 사람에게 초점을 맞추고 먼 배경은 흐린다
      float z=dl(vU),cc=coc(z);if(cc>.03||uDof>.5){vec3 s=c;float n=1.,j=h21(gl_FragCoord.xy)*6.283;for(int i=0;i<20;i++){float k=sqrt((float(i)+.5)/20.),a=float(i)*2.39996+j;vec2 o=vec2(cos(a),sin(a)*uAsp)*k*.0105;float z2=dl(vU+o*max(cc,.001)),c2=z2<z-.5?coc(z2):cc;s+=min(texture2D(tC,vU+o*max(cc,.001)).rgb,vec3(6.))*c2;n+=c2;}c=mix(c,s/n,smoothstep(.02,.12,cc));}}
    if(uAO>.01){float o=texture2D(tO,vU).x;o=mix(1.,o,uAO);float lu=dot(c,vec3(.3,.59,.11));c*=mix(vec3(o*o*.55+o*.45)*vec3(1.,.985,.97)+vec3(0.,.004,.012)*(1.-o),vec3(1.),smoothstep(.55,2.2,lu)*.65);}
    if(d<.99999){float f=1.-exp(-pow(max(0.,L-13.)*uFog,1.5));c=mix(c,uHor*.8,clamp(f,0.,.85));}
    if(uVol>.5){vec4 v=(texture2D(tV,vU+vec2(uVpx.x,0.))+texture2D(tV,vU-vec2(uVpx.x,0.))+texture2D(tV,vU+vec2(0.,uVpx.y))+texture2D(tV,vU-vec2(0.,uVpx.y)))*.25;c=c*v.a+v.rgb;}
    if(uBl>.5)c+=texture2D(tB,vU).rgb*uBS;
    c*=uExp;
    if(uG>.5){c*=uTint;c=tone(c*.72);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,uSat);c=(c-.5)*uCon+.5;c+=uLift*(1.-l)*(1.-l);vec2 q=vU-.5;c*=1.-dot(q,q)*.62;c+=(h21(gl_FragCoord.xy+fract(uT))-.5)*.014;}
    else c=pow(clamp(c*.62,0.,1.),vec3(1./2.2));
    gl_FragColor=vec4(c,1.);}`);
function mkRT(w,h,o={}){return new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o})}
function resize(){
  const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,pr=Math.min(devicePixelRatio||1,QL.px)*resScale,W=Math.max(2,Math.round(w*pr)),H=Math.max(2,Math.round(h*pr));
  R3.setPixelRatio(1);R3.setSize(W,H,false);cam.aspect=w/h;cam.fov=clamp(w/h<1?44:36,30,50);cam.updateProjectionMatrix();
  if(vw===W&&vh===H&&rtM)return;vw=W;vh=H;for(const r of [rtM,rtV,rtR,rtA,rtO,...rtB])if(r){r.depthTexture&&r.depthTexture.dispose();r.dispose()}
  rtM=mkRT(W,H,{depthBuffer:true,samples:QL.msaa});rtM.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
  rtV=mkRT(W/2,H/2);rtB=[];for(let i=0,a=W,b=H;i<6;i++){a/=2;b/=2;if(Math.min(a,b)<4)break;rtB.push(mkRT(a,b))}
  rtR=QL.refl?mkRT(W/2,H/2,{depthBuffer:true}):null;rtA=QL.ao?mkRT(W/2,H/2,{magFilter:THREE.NearestFilter,minFilter:THREE.NearestFilter}):null;rtO=QL.ao?mkRT(W/2,H/2):null;
}
function pass(m,rt){FS.material=m;R3.setRenderTarget(rt);R3.render(fsS,fsC)}
// 물에 비친 모습: 수면 아래로 뒤집은 카메라로 한 번 더 그린다
const _clip=new THREE.Plane(),_c4=new THREE.Vector4(),_qv=new THREE.Vector4();
function renderReflection(){
  const hide=[water,grass,flowers,pts,fall,flies];hide.forEach(o=>{o.userData.v=o.visible;o.visible=false});
  reflCam.projectionMatrix.copy(cam.projectionMatrix);const p=V3().setFromMatrixPosition(cam.matrixWorld),t=V3(0,0,-1).applyQuaternion(cam.quaternion).add(p);
  reflCam.position.set(p.x,2*WL-p.y,p.z);reflCam.up.set(0,-1,0).applyQuaternion(new THREE.Quaternion());reflCam.up.set(0,1,0).applyQuaternion(cam.quaternion);reflCam.up.y*=-1;reflCam.lookAt(t.x,2*WL-t.y,t.z);reflCam.updateMatrixWorld();
  WU.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
  _clip.set(V3(0,1,0),-WL+.02).applyMatrix4(reflCam.matrixWorldInverse);_c4.set(_clip.normal.x,_clip.normal.y,_clip.normal.z,_clip.constant);
  const m=reflCam.projectionMatrix.elements;_qv.set((Math.sign(_c4.x)+m[8])/m[0],(Math.sign(_c4.y)+m[9])/m[5],-1,(1+m[10])/m[14]);_c4.multiplyScalar(2/_c4.dot(_qv));m[2]=_c4.x;m[6]=_c4.y;m[10]=_c4.z+1;m[14]=_c4.w;reflCam.projectionMatrixInverse.copy(reflCam.projectionMatrix).invert();
  const a=R3.shadowMap.autoUpdate,s=U.see.value;R3.shadowMap.autoUpdate=false;U.see.value=0;R3.setRenderTarget(rtR);R3.render(scene,reflCam);R3.shadowMap.autoUpdate=a;U.see.value=s;WU.uRT.value=rtR.texture;hide.forEach(o=>o.visible=o.userData.v);
}
const GR3={n:[[1.015,1.0,.97],1.1,[.004,.006,.014]],c:[[.98,1.01,.98],1.08,[0,.014,.02]],a:[[1.03,1.0,.955],1.07,[.014,.008,.014]],k:[[.96,1.01,1.05],1.02,[.0,.012,.02]],t:[[1.035,.995,.95],1.03,[.018,.008,.004]]};
const gz={t:V3(1,1,1),s:1.1,l:V3()};
let visWater=true,shN=0,dofK=0,eyeK=1;const FOC={on:0,d:9};             // 연출용 초점 거리
function renderFrame(dt){
  R3.info.reset();cam.updateMatrixWorld();
  const g=GR3[S.zone]||GR3.n,k=1-Math.exp(-dt*1.6);gz.t.lerp(_v.set(...g[0]),k);gz.s=lerp(gz.s,g[1],k);gz.l.lerp(_n.set(...g[2]),k);
  const n=LIT.night,refl=QL.refl&&FX.water&&rtR&&visWater&&bodyNear();WU.uRO.value=refl?1:0;if(refl){if(!sun.shadow.map){R3.shadowMap.needsUpdate=true;R3.setRenderTarget(rtM);R3.render(scene,cam)}renderReflection()}
  // 그림자 지도는 두 프레임에 한 번만 새로 그린다 (최상 화질은 매번)
  R3.shadowMap.autoUpdate=false;R3.shadowMap.needsUpdate=qual==='ult'||!sun.shadow.map||!(shN=(shN+1)&1);R3.setRenderTarget(rtM);R3.render(scene,cam);
  const iv=COMP.uniforms.uIV.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse),vol=FX.vol&&QL.vol&&sun.shadow.map;
  if(vol){const u=VOL.uniforms;if(VOL.defines?.STEPS!==QL.vol){VOL.defines={STEPS:QL.vol};VOL.needsUpdate=true}u.tD.value=rtM.depthTexture;u.tS.value=sun.shadow.map.texture;u.uIV.value.copy(iv);u.uSM.value.copy(sun.shadow.matrix);u.uCP.value.copy(cam.position);u.uSC.value.copy(sun.color).multiplyScalar(sun.intensity*.5);u.uAC.value.copy(U.horC.value);
    const h=LIT.hour,gold=Math.max(smooth(8.6,6.6,h)*smooth(5.2,6,h),smooth(16,18,h)*smooth(19.9,19,h));u.uDen.value=({n:.0095,c:.0125,a:.0105,k:.008,t:.013}[S.zone]||.014)*(1+gold*.8+n*.45);u.uAmb.value=.05+.08*n;pass(VOL,rtV)}
  if(FX.grade){let src=rtM.texture;rtB.forEach((r,i)=>{const u=DOWN.uniforms;u.t.value=src;u.px.value.set(1/r.width*.5,1/r.height*.5);u.th.value=i?0:1.05;pass(DOWN,r);src=r.texture});R3.autoClear=false;for(let i=rtB.length-1;i>0;i--){UP.uniforms.t.value=rtB[i].texture;UP.uniforms.px.value.set(1/rtB[i].width,1/rtB[i].height);UP.uniforms.w.value=.86;pass(UP,rtB[i-1])}R3.autoClear=true}
  const ao=FX.shadow&&QL.ao&&rtA;
  if(ao){if(AOP.defines?.NS!==QL.ao){AOP.defines={NS:QL.ao,TURN:QL.ao>9?'5.':'3.'};AOP.needsUpdate=true}const a=AOP.uniforms;a.tD.value=rtM.depthTexture;a.uIP.value.copy(cam.projectionMatrixInverse);a.uPx.value.set(1/rtA.width,1/rtA.height);a.uPr.value.set(cam.projectionMatrix.elements[0]*.5,cam.projectionMatrix.elements[5]*.5);pass(AOP,rtA);AOB.uniforms.t.value=rtA.texture;AOB.uniforms.px.value.set(1/rtA.width,1/rtA.height);pass(AOB,rtO)}
  dofK=lerp(dofK,QL.dof&&(S.talk||FOC.on)?1:0,1-Math.exp(-dt*4));if(!FX.grade)dofK=0;
  // 등불이 없는 밤길에서는 눈이 어둠에 적응하듯 서서히 밝아진다
  const glow=pls.reduce((a,l)=>a+l.intensity/(1+l.position.distanceToSquared(U.pl.value)*.06),0);eyeK=lerp(eyeK,1+n*.75*smooth(9,0,glow),1-Math.exp(-dt*(eyeK<1.01?3:.9)));
  const u=COMP.uniforms;u.tO.value=ao?rtO.texture:null;u.uAO.value=ao?.92:0;u.uDof.value=dofK<.02?0:dofK;u.uFoc.value=lerp(u.uFoc.value,FOC.on?FOC.d:CAM.d,1-Math.exp(-dt*6));u.uAsp.value=vw/vh;u.uShp.value=FX.grade&&QL.px*resScale<1.4?.5:.18;u.uPx.value.set(1/vw,1/vh);u.tC.value=rtM.texture;u.tD.value=rtM.depthTexture;u.tV.value=rtV.texture;u.tB.value=rtB[0].texture;u.uCP.value.copy(cam.position);u.uExp.value=LIT.exp*eyeK;u.uG.value=FX.grade;u.uVol.value=vol?1:0;u.uBl.value=FX.grade;u.uBS.value=.11+n*.09;u.uTint.value.copy(gz.t).lerp(_v.set(.86,.95,1.14),n*.55);u.uSat.value=gz.s-.14*(envKey==='dusk'?1:0);u.uLift.value.copy(gz.l).multiplyScalar(1+n);u.uFog.value=S.zone==='t'?.02:.0165;u.uVpx.value.set(.75/rtV.width,.75/rtV.height);
  pass(COMP,null);
}
const bodyNear=()=>{const p=U.pl.value;for(let y=-9;y<8;y+=2)for(let x=-10;x<=10;x+=2){const b=bodyAt(p.x+x,p.z+y);if(b&&waterLook(b))return true}return false};
