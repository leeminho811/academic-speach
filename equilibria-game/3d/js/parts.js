/* =========================================================
   건물 부품: 기와 지붕 · 창 · 문 · 천막 · 깃발 · 담쟁이 · 등불 · 배관
   건물(models.js)은 이 부품들을 조립해서 만든다
   ========================================================= */
const WINC='#ffc46e',GOLD='#e0a93e',IRON='#3a3f48';
// 작은 면 여러 장을 한 덩어리로 모으는 상자. 점마다 밝기(t)를 다르게 줄 수 있다
class Soup{
  constructor(){this.p=[];this.t=[];this.q=[];this.i=[]}
  v(p,t=1,u=0,w=0){this.p.push(p[0],p[1],p[2]);this.t.push(t);this.q.push(u,w);return this.p.length/3-1}
  f(...a){for(let k=1;k<a.length-1;k++)this.i.push(a[0],a[k],a[k+1]);return this}
  geo(){const g=new THREE.BufferGeometry(),A=THREE.Float32BufferAttribute;g.setAttribute('position',new A(this.p,3));g.setAttribute('uv',new A(this.q,2));g.setAttribute('tint',new A(this.t,1));g.setIndex(this.i);g.computeVertexNormals();g.userData.uv=[1,1];return g}
}
// 두 점을 잇는 막대
Kit.prototype.rod=function(k,c,a,b,r0,r1=r0,o={}){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1e-3,g=new THREE.CylinderGeometry(r1,r0,l,o.n||8,1,!!o.open);g.userData.uv=[6.283*Math.max(r0,r1),l];return this.put(g,k,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,{ry:Math.atan2(dx,dz),rx:Math.acos(clamp(dy/l,-1,1)),...o})};

/* ---------------- 기와 지붕 ----------------
   barrel 둥근 기와, slate 납작한 돌기와, scale 비늘 기와, shake 나무 널기와  [폭, 줄 간격, 두께] */
const TST={barrel:[.165,.2,.04],slate:[.2,.165,.016],scale:[.16,.135,.017],shake:[.125,.185,.019]};
// 기와 한 장. P(x,s,n): x 옆으로(-.5~.5), s 위로, n 바깥으로
function oneTile(S,st,P,s0,rh,tn,j1){
  const [tw,,th]=TST[st],d2=QL.det>1,u=tn*3.7,V=(x,s,n,t)=>S.v(P(x,s,n),t,x*tw+u,s+u);
  if(st==='barrel'){const m=d2?5:3,A=[],B=[],C=[];for(let k=0;k<=m;k++){const a=Math.PI*(1-k/m),x=Math.cos(a)*.49,n=Math.sin(a);A.push(V(x,s0-.012*j1,n*th+.014,tn));B.push(V(x*.9,s0+rh*1.1,n*th*.8-.004,tn*.86));C.push(V(x,s0-.012*j1,n*th+.014,tn*.5))}
    for(let k=0;k<m;k++)S.f(A[k],A[k+1],B[k+1],B[k]);S.f(...C.reverse());return}
  const lo=th*2+j1*.006,hi=th*.3,at=s=>lerp(lo,hi,clamp((s-s0)/(rh*1.25),0,1)),top=s0+rh*1.25;
  if(st==='scale'){const m=d2?6:4,r=TST.scale[0]*.44,T=[V(-.49,top,hi,tn*.8)],E=[];for(let k=0;k<=m;k++){const a=Math.PI*(1+k/m),x=Math.cos(a)*.49,s=s0+r+Math.sin(a)*r;T.push(V(x,s,at(s),tn));E.push([x,s])}T.push(V(.49,top,hi,tn*.8));S.f(...T);
    for(let k=0;k<m;k++){const [a,s]=E[k],[b,q]=E[k+1];S.f(V(a,s,at(s)-th*1.6,tn*.55),V(b,q,at(q)-th*1.6,tn*.55),V(b,q,at(q),tn*.62),V(a,s,at(s),tn*.62))}return}
  const w=st==='shake'?.44+.05*j1:.488,s1=st==='shake'?s0-j1*.035:s0-.006*j1;
  S.f(V(-w,s1,lo,tn),V(w,s1,lo,tn),V(w,top,hi,tn*.82),V(-w,top,hi,tn*.82)).f(V(-w,s1,lo-th*1.7,tn*.5),V(w,s1,lo-th*1.7,tn*.5),V(w,s1,lo,tn*.6),V(-w,s1,lo,tn*.6));
  if(d2)S.f(V(w,s1,lo-th*1.7,tn*.55),V(w,top,hi-th,tn*.55),V(w,top,hi,tn*.6),V(w,s1,lo,tn*.6)).f(V(-w,top,hi-th,tn*.55),V(-w,s1,lo-th*1.7,tn*.55),V(-w,s1,lo,tn*.6),V(-w,top,hi,tn*.6))}
const tileTint=(i,j,s)=>{const a=hash(i+s*7,j,501),b=hash(i,j+s*3,502);return .78+a*.36-(b>.93?.22:0)};
// 평평한 지붕면: 용마루에서 아래로 T만큼. lim(s)는 처마에서 s만큼 올라간 곳의 좌우 끝
function slope(K,st,c,T2,lim,seed=1){
  const [tw,rh0]=TST[st],R=Math.max(1,Math.round(T2/rh0)),rh=T2/R,S=new Soup();
  for(let j=0;j<R;j++){const s0=j*rh,[a0,a1]=lim(s0+rh*.4),n=Math.max(1,Math.round((a1-a0)/tw)),w=(a1-a0)/n,off=st==='barrel'?0:(j%2)*.5;
    for(let i=0;i<n+(off?1:0);i++){const xc=a0+(i+.5-off)*w;oneTile(S,st,(x,s,h)=>{const [l,r]=lim(Math.min(s,T2));return [clamp(xc+x*w,l,r),h,T2-s]},s0,rh,tileTint(i,j,seed),hash(i,j,503))}}
  return K.quiet(K=>K.put(S.geo(),'clay',c))}
// 두 점 사이를 덮는 마루기와
function ridgeCap(K,c,a,b,r=.055){
  const d=V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),n=Math.max(1,Math.round(L/.19)),S=new Soup(),m=QL.det>1?6:4;d.normalize();const sd=V3().crossVectors(d,V3(0,1,0)).normalize(),up=V3().crossVectors(sd,d);
  for(let i=0;i<n;i++){const t=.76+hash(i,Math.round(L*50),504)*.34,q=(k,e,f)=>{const g=Math.PI*(k/m),x=Math.cos(g)*r*f,y=Math.sin(g)*r*f*1.05,l=L*e;return [a[0]+d.x*l+sd.x*x+up.x*y,a[1]+d.y*l+sd.y*x+up.y*y,a[2]+d.z*l+sd.z*x+up.z*y]},A=[],B=[],C=[];
    for(let k=0;k<=m;k++){A.push(S.v(q(k,i/n,1.12),t,k*.05,i*.2));B.push(S.v(q(k,Math.min(1,(i+1.12)/n),.94),t*.9,k*.05,i*.2+.2));C.push(S.v(q(k,i/n,1.12),t*.5))}
    for(let k=0;k<m;k++)S.f(A[k],B[k],B[k+1],A[k+1]);S.f(...C)}
  return K.quiet(K=>K.put(S.geo(),'clay',c))}
/* 박공지붕. w·d는 벽 크기, h는 용마루 높이, ov는 처마가 나온 길이 */
function roofG(K,o){
  const {w,d,h,c}=o,ov=o.ov??.15,st=o.st||'barrel',W2=o.wall||['plaster','#efe4cb'];
  K.at(o.x||0,o.y,o.z||0,K=>{
    if(!QL.det){K.gable('roof',c,w+ov*2,h*1.06,d+ov*2,0,-.02,0);return}
    const th=Math.atan2(h,d/2),T2=Math.hypot(h,d/2)+ov,X=w/2+ov,tr=o.trim||'#6b4a2f';K.gable(...W2,w-.02,h-.03,d-.03,0,0,0);
    for(const s of [0,1])K.at(0,h+.015,0,K=>{K.box('plank',dk(tr,.1),X*2-.01,.045,T2,0,-.05,T2/2,{b:0});slope(K,st,c,T2,()=>[-X,X],(o.seed||1)+s*5);for(const e of [-1,1])K.box('wood',tr,.045,.13,T2+.03,e*(X+.012),-.085,T2/2+.01,{b:.008});
      K.fine(K=>{const n=Math.round(X*2/.3);for(let i=0;i<=n;i++)K.box('wood',tr,.045,.055,.22,-X+.05+i*(X*2-.1)/n,-.105,T2-.13,{b:.006})});if(o.gut!==0)K.rod('metal','#6d6a62',[-X+.01,-.03,T2+.035],[X-.01,-.03,T2+.035],.026,.026,{n:7})},{ry:s*Math.PI,rx:th});
    ridgeCap(K,dk(c,.08),[-X-.01,h+.03,0],[X+.01,h+.03,0],.062);if(o.fin!==0)for(const e of [-1,1])K.lathe('gold',GOLD,[[.03,0],[.018,.04],[.034,.08],[.012,.13],[0,.19]],e*(X-.03),h+.07,0,{n:9});
  },{ry:o.ry||0})}
/* 우진각 지붕 (네 방향으로 기운다) */
function roofH(K,o){
  const {w,d,h,c}=o,ov=o.ov??.18,st=o.st||'barrel';
  K.at(o.x||0,o.y,o.z||0,K=>{const W3=w+ov*2,D3=d+ov*2,y0=-ov*.45;
    if(!QL.det){K.hip('roof',c,W3,h-y0,D3,0,y0,0);return}
    const r=Math.max(.02,(W3-D3)/2),H=h-y0,t1=Math.atan2(H,D3/2),T1=Math.hypot(H,D3/2),t2=Math.atan2(H,W3/2-r),T3=Math.hypot(H,W3/2-r);
    K.hip('plank','#5c4230',W3-.02,H-.02,D3-.02,0,y0-.02,0);
    for(const s of [0,1]){K.at(0,h,0,K=>{slope(K,st,c,T1,q=>{const e=W3/2-(W3/2-r)*q/T1;return [-e,e]},1+s);K.rod('metal','#6d6a62',[-W3/2,-.03,T1+.02],[W3/2,-.03,T1+.02],.026,.026,{n:7})},{ry:s*Math.PI,rx:t1});
      K.at(s?-r:r,h,0,K=>{slope(K,st,c,T3,q=>{const e=D3/2*(1-q/T3)+.004;return [-e,e]},3+s);K.rod('metal','#6d6a62',[-D3/2,-.03,T3+.02],[D3/2,-.03,T3+.02],.026,.026,{n:7})},{ry:(s?-1:1)*Math.PI/2,rx:t2});
      for(const e of [-1,1])ridgeCap(K,dk(c,.08),[(s?-1:1)*W3/2,y0+.02,e*D3/2],[(s?-1:1)*r,h+.025,0],.05)}
    if(r>.1)ridgeCap(K,dk(c,.08),[-r,h+.03,0],[r,h+.03,0],.06)})}
/* 둥근 탑 지붕. prof: 처마에서 꼭대기까지 [반지름, 높이] */
function roofC(K,c,prof,x,y,z,o={}){
  const st=o.st||'scale',L=[0];for(let i=1;i<prof.length;i++)L.push(L[i-1]+Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]));const T2=L[L.length-1],[tw,rh0]=TST[st],R=Math.max(2,Math.round(T2/rh0)),rh=T2/R;
  K.lathe('roof',dk(c,.3),prof.map(p=>[Math.max(0,p[0]-.012),p[1]-.01]),x,y,z,{n:QL.det?26:16,...(QL.det?{}:{})});if(!QL.det)return;
  const at=s=>{s=clamp(s,0,T2);let i=0;while(i<L.length-2&&s>L[i+1])i++;const a=prof[i],b=prof[i+1],l=L[i+1]-L[i],t=(s-L[i])/l;return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),(b[1]-a[1])/l,-(b[0]-a[0])/l]},S=new Soup();
  for(let j=0;j<R;j++){const s0=j*rh,r=at(s0+rh*.3)[0];if(r<.05)break;const n=Math.max(6,Math.round(6.283*r/tw));for(let i=0;i<n;i++){const tc=-(i+(j%2)*.5)/n*6.283;oneTile(S,st,(q,s,h)=>{const [r2,y2,a,b]=at(s),t=tc+q/n*6.283,e=Math.max(.001,r2+a*h);return [Math.sin(t)*e,y2+b*h,Math.cos(t)*e]},s0,rh,tileTint(i,j,o.seed||4),hash(i,j,505))}}
  K.quiet(K=>K.put(S.geo(),'clay',c,x,y,z));K.torus('gold',GOLD,prof[0][0]*.985,.02,x,y-.005,z,{rx:Math.PI/2,n:30})}
const finial=(K,x,y,z,s=1,c=GOLD)=>K.lathe('gold',c,[[.05,0],[.03,.05],[.022,.12],[.05,.17],[.068,.21],[.05,.26],[.016,.31],[.026,.36],[.008,.42],[0,.56]].map(p=>[p[0]*s,p[1]*s]),x,y,z,{n:10});

/* ---------------- 창과 문 ---------------- */
// 아치 테두리: 바깥 아치에서 안쪽 아치를 뺀 띠
const archLine=(a,b,pt)=>{const p=archShape(a,b,pt).getPoints(QL.det>1?9:5);return p.slice(1,p[p.length-1].distanceTo(p[0])<1e-6?-1:undefined).concat([p[0]])};
const archBand=(w,h,t,pt)=>new THREE.Shape([...archLine(w+t*2,h+t,pt),...archLine(w,h,pt).reverse()]);
// 네모난 벽에 아치 구멍을 뚫은 모양
const archWall=(W,H,w,h,pt)=>new THREE.Shape([[W/2,0],[W/2,H],[-W/2,H],[-W/2,0]].map(p=>new THREE.Vector2(...p)).concat(archLine(w,h,pt).reverse()));
// 아치 안쪽의 천장 높이. q는 가운데에서 옆으로 떨어진 거리
const archTop=(q,w,h,pt)=>{const r=w/2,x=Math.min(1,Math.abs(q)/r),t=Math.sqrt(1-x);return pt?h-r*(1.35*(1-t)*(1-t)+.7*t*(1-t)):h-r+r*Math.sqrt(1-x*x)};
// 창 모양 안에 딱 맞게 끊은 빗살
function grille(K,k,c,w,h,o={}){const r=w/2,st=o.step||.1,m=o.m||1.25,t=o.t||.007,inn=(x,y)=>y>=0&&y<=(o.arch?archTop(x,w,h,o.pt):h);
  for(const s of [-1,1])for(let b=-w*m;b<h+w*m;b+=st*Math.sqrt(1+m*m)){let a=null,e=null;for(let i=0;i<=40;i++){const x=-r+w*i/40;if(inn(x,s*x*m+b)){if(a===null)a=x;e=x}}if(a===null||e-a<.01)continue;const L=(e-a)*Math.sqrt(1+m*m),cx=(a+e)/2;K.box(k,c,t,L,.008,cx,s*cx*m+b-L/2,o.z||.02,{rz:-s*Math.atan(1/m),b:0})}}
const WOODF=/^#(5f3d26|a8845a|8a6a48|7a5632)/;
function shutter(K,x,y,z,w,h,c,s){K.at(x,y,z,K=>{const m=QL.det>1?.022:.03;for(const e of [-1,1])K.box('wood',c,m*1.5,h,.032,e*(w/2-m*.75),0,0,{b:.004}).box('wood',c,w-.01,m*1.5,.032,0,e>0?h-m*1.5:0,0,{b:.004});K.box('wood',dk(c,.22),w-.02,h-.02,.012,0,.01,-.004,{b:0});
  K.if(2,K=>{const n=Math.round(h/.055);for(let i=1;i<n;i++)K.box('wood',c,w-m*3,.036,.012,0,i*h/n-.018,.006,{rx:-.55,b:0});for(const e of [.18,.82])K.box('metal',IRON,.03,.022,.04,-s*w*.5,h*e-.01,.002,{b:.004})})},{ry:-s*.14})}
/* 창문: 정면(+z)에 붙는다. m win|winOff, c 불빛, f 창틀, v 방 안 그림, shut 덧문 색, box 화분 */
function win(K,x,y,z,w,h,o={}){
  const f=o.f||'#e8e2d4',fk=f===GOLD?'gold':WOODF.test(f)?'wood':'paint',E=K.m.elements,v=o.v??(o.lab?3:Math.floor(hash(Math.round((x+E[12])*31),Math.round((y+E[14])*37),77)*3)),off=o.m==='winOff',c=o.c||WINC,sc=o.sc||(fk==='paint'?f:'#cfc2a4');
  K.at(x,y,z,K=>{
    if(o.arch){K.ext(fk,f,archBand(w,h,.045,o.pt),.09,0,0,.014,{bv:QL.det>1?.006:0}).box(fk,f,w+.09,.04,.09,0,-.035,.014,{b:.006});K.pane(c,w+.012,h+.006,0,0,.012,{v,off,sh:1,pt:o.pt});
      if(!o.pt&&o.vs&&QL.det)K.fine(K=>{const r=w/2+.1,n=7;for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n;K.box('stone',i===3?lt(sc,.2):sc,i===3?.085:.075,.085,i===3?.13:.1,Math.cos(a)*r,h-w/2+Math.sin(a)*r-.0425,.008,{rz:a-Math.PI/2,b:.01})}})}
    else{for(const s of [-1,1])K.box(fk,f,.05,h+.1,.09,s*(w/2+.025),-.05,.014,{b:.008}).box(fk,f,w+.02,.05,.09,0,s>0?h:-.05,.014,{b:.008});K.pane(c,w+.004,h+.004,0,-.002,.012,{v,off});if(o.hood!==0)K.box('stone',sc,w+.2,.075,.11,0,h+.045,.012,{b:.014})}
    if(!o.plain){const t=.018;K.box(fk,f,t,h-.012,.03,0,0,.026,{b:0});for(const q of h>w*1.25?[.36,.68]:[.5])K.box(fk,f,w,t,.03,0,h*q-t/2,.026,{b:0})}
    if(o.sill!==0){K.box('stone',sc,w+.2,.045,.15,0,-.09,.035,{b:.012});K.fine(K=>{for(const s of [-1,1])K.box('stone',sc,.055,.075,.085,s*w*.4,-.162,.012,{b:.014})})}
    if(o.shut)for(const s of [-1,1])shutter(K,s*(w/2+.05+w*.27),-.01,.035,w*.54,h*(o.arch?.92:1)+.02,o.shut,s);
    if(o.box)flowerBox(K,0,-.21,.115,w+.2,o.box)},{ry:o.ry||0})}
function door(K,x,z,w,h,c,o={}){
  const f=o.f||'#d8cdb4',fk=o.fk||'stone',pt=o.pt,r=w/2,top=q=>archTop(q,w,h,pt);
  K.at(x,0,z,K=>{K.ext(fk,f,archBand(w,h,.09,pt),.14,0,0,.005,{bv:QL.det>1?.01:0}).arch('dark','#120d0a',w+.02,h+.01,.02,0,0,.006,{pt});
    const n=QL.det>1?5:3;for(let i=0;i<n;i++){const a=-r+i*w/n+.004,b=-r+(i+1)*w/n-.004,m=(a+b)/2;K.ext('wood',dk(c,hash(i,Math.round(x*9),506)*.2),[[a,.012],[b,.012],[b,top(b)-.006],[m,top(m)-.004],[a,top(a)-.006]],.035,0,0,.03,{bv:QL.det>1?.004:0})}
    for(const y of [h*.2,h*.62])K.ext('metal',IRON,[[-r+.01,-.017],[r*.5,-.014],[r*.78,0],[r*.5,.014],[-r+.01,.017]],.01,0,y,.054).fine(K=>{for(let i=0;i<4;i++)K.ball('metal','#6a7078',.009,-r+.05+i*w*.18,y,.062,{n:6,s:[1,1,.6]})});
    K.box('metal',IRON,.045,.085,.01,r*.6,h*.43,.054,{b:.004}).torus('gold',GOLD,.03,.0065,r*.6,h*.43,.068,{n:14}).ball('gold',GOLD,.013,r*.6,h*.43+.032,.064,{n:8});
    K.box(fk,f,w+.34,.07,.3,0,0,.13,{b:.016});if(o.step)K.box(fk,dk(f,.08),w+.56,.04,.44,0,-.005,.16,{b:.014});
    K.fine(K=>{for(const s of [-1,1])for(let i=0;i*.17<h-r-.05;i++)K.box(fk,i%2?f:dk(f,.07),i%2?.13:.1,.15,.17,s*(r+(i%2?.062:.05)),.02+i*.17,.005,{b:.016});if(!pt)for(let i=0;i<7;i++){const a=Math.PI*(i+.5)/7,q=r+.055;K.box(fk,i===3?lt(f,.25):i%2?f:dk(f,.07),.12,i===3?.15:.115,i===3?.19:.165,Math.cos(a)*q,h-r+Math.sin(a)*q-.057,.005,{rz:a-Math.PI/2,b:.014})}});
    if(o.lamp!==undefined)wlamp(K,-(r+.24),h*.8,.02,o.lamp);
    if(o.mat)K.box('cloth',o.mat,w*.85,.012,.2,0,.068,.16,{b:0})},{ry:o.ry||0})}
// 벽에 매단 등불
function wlamp(K,x,y,z,on,ry=0){K.at(x,y,z,K=>{K.box('metal',IRON,.05,.14,.016,0,-.05,.008,{b:.005}).tube('metal',IRON,[[0,.05,.01],[0,.1,.07],[0,.07,.13],[0,.02,.135]],.009,{n:6,seg:10});K.fine(K=>K.tube('metal',IRON,[[0,-.03,.01],[0,-.01,.05],[0,.04,.06],[0,.05,.03]],.005,{n:5,seg:9}));
  K.at(0,0,.135,K=>{K.lathe('metal',IRON,[[.052,-.03],[.03,.0],[.008,.02]],0,0,0,{n:6}).cyl(on?'lamp':'winOff',on?'#ffb95a':'#39424c',.026,.038,.09,0,-.125,0,{n:6}).cyl('metal',IRON,.022,.03,.014,0,-.138,0,{n:6});K.fine(K=>{for(let i=0;i<6;i++){const a=i*1.047;K.rod('metal',IRON,[Math.sin(a)*.029,-.125,Math.cos(a)*.029],[Math.sin(a)*.043,-.033,Math.cos(a)*.043],.0035,.0035,{n:4})}})})},{ry})}

/* ---------------- 잎과 꽃 ---------------- */
// fn(i) → [x,y,z, 법선 x,y,z, 크기, 돌림] 잎 여러 장을 한 번에
function leaves(K,c,n,fn,o={}){const S=new Soup(),N=V3(),A=V3(),B=V3();
  for(let i=0;i<n;i++){const q=fn(i);if(!q)continue;const [x,y,z,nx,ny,nz,s,ro]=q;N.set(nx,ny,nz).normalize();A.set(0,1,0).addScaledVector(N,-N.y);if(A.lengthSq()<.01)A.set(1,0,0);A.normalize();B.crossVectors(A,N);const cs=Math.cos(ro),sn=Math.sin(ro),t=.72+hash(i,n,507)*.5,wd=o.w||.42;
    const V=(a,b,h,k)=>S.v([x+(A.x*(b*cs-a*sn)+B.x*(a*cs+b*sn)+N.x*h)*s,y+(A.y*(b*cs-a*sn)+B.y*(a*cs+b*sn)+N.y*h)*s,z+(A.z*(b*cs-a*sn)+B.z*(a*cs+b*sn)+N.z*h)*s],t*k,a,b);
    const m=V(0,-.5,.16,.82),b=V(0,0,0,.7),l=V(-wd,-.42,.02,1),r=V(wd,-.42,.02,1.05),p=V(0,-1,.0,1.08);S.f(b,l,m).f(l,p,m).f(p,r,m).f(r,b,m)}
  return S.i.length?K.quiet(K=>K.put(S.geo(),'leafy',c)):K}
// 담쟁이: 벽(정면 +z)을 타고 오른다
function ivy(K,x0,x1,y1,z,seed,o={}){if(!QL.det)return;const w=x1-x0,n=Math.round(w*y1*(QL.det>1?95:45)),top=x=>y1*(.35+.65*vn((x+9)*3.1,seed,508));
  leaves(K,o.c||'#4c7a34',n,i=>{const x=x0+hash(i,seed,509)*w,y=Math.pow(hash(i,seed,510),.8)*y1;if(y>top(x))return null;return [x,y+.03,z+.012+hash(i,seed,511)*.03,(hash(i,seed,512)-.5)*.9,.35,1,.075+hash(i,seed,513)*.045,(hash(i,seed,514)-.5)*2]});
  K.fine(K=>{for(let i=0;i<3;i++){const x=x0+w*(.2+.3*i);K.tube('bark','#5a4430',[[x,0,z+.008],[x+.05,top(x)*.3,z+.01],[x-.04,top(x)*.6,z+.01],[x+.02,top(x)*.92,z+.008]],.008,{n:5})}})}
// 꽃송이: [x,y,z,크기] 목록을 색마다 한 번에
function blooms(K,cols,list){const G=cols.map(()=>new Soup()),C=new Soup();list.forEach(([x,y,z,s],i)=>{const S=G[i%cols.length],t=.85+hash(i,3,515)*.25,a0=i*1.7,m=5;for(let k=0;k<m;k++){const a=a0+k*6.283/m,q=(d,b,h)=>S.v([x+Math.cos(a+b)*d*s,y+h*s,z+Math.sin(a+b)*d*s],t);S.f(q(.18,0,.1),q(.75,.5,.12),q(1.05,0,.2),q(.75,-.5,.12))}
    const c=C.v([x,y+.24*s,z],1);let p=null,f=null;for(let k=0;k<5;k++){const a=k*1.257,v=C.v([x+Math.cos(a)*.3*s,y+.12*s,z+Math.sin(a)*.3*s],.8);if(p!==null)C.f(c,v,p);else f=v;p=v}C.f(c,f,p)});
  K.quiet(K=>{G.forEach((S,i)=>S.i.length&&K.put(S.geo(),'leafy',cols[i]));K.put(C.geo(),'leafy','#f2c84a')})}
function flowerBox(K,x,y,z,w,cols){K.at(x,y,z,K=>{K.box('wood','#7a5230',w,.11,.13,0,0,0,{b:.01}).box('dark','#3a2a1c',w-.03,.01,.1,0,.105,0,{b:0});K.fine(K=>{for(const s of [-1,1])K.box('metal',IRON,.02,.1,.1,s*w*.36,-.07,-.03,{rx:.5,b:.003})});
  if(!QL.det){for(let i=0;i<5;i++)K.ball('leafy',cols[i%cols.length],.05,-w*.4+i*w*.2,.16,0,{n:6});return}
  const n=Math.round(w*(QL.det>1?70:36)),sd=Math.round(w*100+x*50);leaves(K,'#5c8a3c',n,i=>{const a=hash(i,sd,516)*6.283,e=.4+hash(i,sd,517);return [(hash(i,sd,518)-.5)*w,.13+hash(i,sd,519)*.05,(hash(i,sd,520)-.5)*.1,Math.cos(a)*e,1.1,Math.sin(a)*e+.35,.065,a]});
  blooms(K,cols,Array.from({length:Math.round(w*(QL.det>1?26:15))},(_,i)=>[(hash(i,sd,521)-.5)*w*.98,.17+hash(i,sd,522)*.075,(hash(i,sd,523)-.45)*.15,.034+hash(i,sd,524)*.014]))})}
function potPlant(K,x,y,z,s,c='#4f8a3c',cols=null,pc='#b4694a'){K.at(x,y,z,K=>{K.lathe('clay',pc,[[.09,0],[.13,.14],[.145,.17],[.145,.2],[.12,.2],[.115,.17]],0,0,0,{n:16}).cyl('dark','#3a2a1c',.115,.115,.012,0,.165,0,{n:12});const n=QL.det>1?40:18;
  leaves(K,c,n,i=>{const a=i*2.4,e=.25+hash(i,5,525)*.9,h=.2+hash(i,6,526)*.2;return [Math.cos(a)*e*.1,h,Math.sin(a)*e*.1,Math.cos(a),.9,Math.sin(a),.13+hash(i,7,527)*.05,a+Math.PI/2]},{w:.3});if(cols)blooms(K,cols,Array.from({length:9},(_,i)=>{const a=i*2.4,e=.04+hash(i,8,528)*.12;return [Math.cos(a)*e,.36+hash(i,9,529)*.08,Math.sin(a)*e,.04]}))},{s})}

/* ---------------- 천과 장식 ---------------- */
// 걸개 깃발: 아래쪽일수록 바람에 많이 흔들린다
function flag(K,x,y,z,c,w=.36,h=.62,o={}){
  const L=o.cut??.16,F=(u,v,d=0)=>[x+(u-.5)*w,y-(1-v)*h*(1-L+L*2*Math.abs(u-.5)),z+d+Math.sin(u*8+v*3)*.012*(1-v)],nu=QL.det>1?10:4,nv=QL.det>1?12:5,sw=(u,v)=>(1-v)*.42;
  K.rod('gold',GOLD,[x-w/2-.07,y+.012,z],[x+w/2+.07,y+.012,z],.017,.017,{n:8});for(const s of [-1,1])K.ball('gold',GOLD,.028,x+s*(w/2+.08),y+.012,z,{n:9});
  K.surf('flag',c,F,nu,nv,0,0,0,{uv:[w,h],sw});
  if(QL.det){const ln=(a,b)=>K.surf('flag',GOLD,(u,v)=>F(u,lerp(a,b,v),.005),nu,1,0,0,0,{uv:[w,.03],sw:(u,v)=>(1-lerp(a,b,v))*.42});ln(.93,.965);ln(.0,.045);
    const R0=w*.27,cy=.56,E=(r,a)=>[.5+Math.cos(a)*r/w,cy+Math.sin(a)*r/h];for(const [r0,r1] of [[R0*.82,R0],[0,R0*.34]])K.surf('flag',o.ec||GOLD,(u,v)=>{const q=E(lerp(r0,r1,v),u*6.283);return F(q[0],q[1],.006)},QL.det>1?20:10,1,0,0,0,{uv:[.2,.05],inv:1,sw:(u,v)=>(1-E(lerp(r0,r1,v),u*6.283)[1])*.42})}}
// 줄무늬 천막: 살짝 처지고 앞자락이 물결 모양으로 늘어진다
function stripes(K,a,b,w,d,x,y,z,n,o={}){K.at(x,y,z,K=>{const nv=QL.det>1?7:3,W3=w/n;
  for(let i=0;i<n;i++){const c=i%2?b:a,x0=-w/2+i*W3;K.surf('sheet',c,(u,v)=>[x0+u*W3+.0005,-Math.sin(v*Math.PI)*.045-Math.sin(((x0+u*W3)/w+.5)*Math.PI*3)*.0+.0,(v-.5)*d],2,nv,0,0,0,{uv:[W3,d],inv:1});
    K.surf('flag',c,(u,v)=>[x0+u*W3,-v*(.09+.06*Math.sin(u*Math.PI)),d/2+Math.sin(v*2)*.01],QL.det>1?7:4,2,0,0,0,{uv:[W3,.13],sw:(u,v)=>v*.3})}
  K.rod('cloth',dk(a,.18),[-w/2,.004,d/2],[w/2,.004,d/2],.014,.014,{n:7}).rod('wood','#7a5632',[-w/2,-.02,-d/2],[w/2,-.02,-d/2],.02,.02,{n:7});for(const s of [-1,0,1])K.rod('wood','#7a5632',[s*(w/2-.05),-.03,-d/2],[s*(w/2-.05),-.02,d/2-.02],.014,.014,{n:6})},{rx:o.rx||0})}
const cracks=(K,list,c='#4a4152')=>{for(const [x,y,z,l,r] of list){K.box('dark',c,.03,l,.02,x,y,z,{rz:r,b:0});K.box('dark',c,.022,l*.55,.02,x+Math.sin(-r)*l*.8,y+l*.55,z,{rz:r+.8,b:0}).box('dark',c,.016,l*.4,.02,x+Math.sin(-r)*l*.3,y+l*.2,z,{rz:r-.9,b:0})}};

/* ---------------- 나무 소품 ---------------- */
function planks(K,c,x0,x1,y,z,d){K.box('plank',c,x1-x0,.06,d,(x0+x1)/2,y,z)}
function crates(K,c,list){for(const [x,y,z,s,r] of list)K.at(x,y,z,K=>{const t=s*.11;K.box('plank',c,s-.02,s-.02,s-.02,0,.01,0,{b:.006});for(const a of [-1,1])for(const b of [-1,1])K.box('wood',dk(c,.18),t,s,t,a*(s/2-t*.45),0,b*(s/2-t*.45),{b:.008});
  for(const e of [0,s-t])for(let i=0;i<4;i++)K.at(0,0,0,K=>K.box('wood',dk(c,.24),s,t,t*.6,0,e,s/2-t*.18,{b:.007}),{ry:i*Math.PI/2});K.if(1,K=>{for(let i=0;i<4;i++)K.at(0,0,0,K=>K.box('wood',dk(c,.14),s*1.12,t*.85,.018,0,s/2-t*.42,s/2-.002,{rz:.76,b:.004}),{ry:i*Math.PI/2})});K.fine(K=>{for(let i=0;i<4;i++)K.at(0,0,0,K=>{for(const a of [-1,1])for(const e of [t*.5,s-t*.5])K.ball('metal','#5a6068',.0085,a*(s/2-t*.6),e,s/2+.022,{n:5})},{ry:i*Math.PI/2})})},{ry:r||0})}
function barrel(K,x,y,z,r,h,c='#8a5a34',o={}){K.at(x,y,z,K=>{K.lathe('plank',c,[[r*.78,0],[r*.93,h*.22],[r,h*.5],[r*.93,h*.78],[r*.8,h],[r*.72,h],[r*.71,h*.95],[.001,h*.95]],0,0,0,{n:QL.det>1?20:12});for(const q of [.1,.32,.68,.9])K.torus('metal','#565b62',r*(1-Math.pow(Math.abs(q-.5)*2,2)*.2)*1.005,r*.035,0,h*q,0,{rx:Math.PI/2,n:QL.det>1?22:12,m2:5,s:[1,1,1.8]});if(o.fill)K.cyl('gem',o.fill,r*.7,r*.7,.015,0,h*.94,0,{n:16});if(o.tap)K.cyl('gold',GOLD,.014,.014,.1,0,h*.24,r*.95,{rx:Math.PI/2,n:8}).cyl('gold',GOLD,.01,.01,.05,0,h*.26,r+.04,{n:6})},o)}
function sack(K,x,y,z,s,c='#cdb88e',o={}){K.at(x,y,z,K=>{K.lathe('cloth',c,[[.1,0],[.17,.05],[.18,.14],[.14,.24],[.06,.29],[.045,.31],[.085,.36],[.07,.37]],0,0,0,{n:14}).torus('leather','#7a5a38',.05,.012,0,.305,0,{rx:Math.PI/2,n:12});if(o.fill)K.ball('paint',o.fill,.1,0,.3,0,{n:10,s:[1,.5,1]})},{s,rz:o.rz||0,ry:o.ry||0})}
function bench(K,x,z,w,ry=0,c='#8a6238'){K.at(x,0,z,K=>{for(let i=0;i<3;i++)K.box('wood',dk(c,i*.05),w,.028,.075,0,.2,-.085+i*.085,{b:.006});for(let i=0;i<2;i++)K.box('wood',c,w,.07,.022,0,.31+i*.1,-.15,{rx:-.12,b:.006});for(const s of [-1,1])K.box('metal',IRON,.025,.2,.24,s*w*.4,0,0,{b:.006}).box('metal',IRON,.022,.26,.025,s*w*.4,.2,-.135,{rx:-.12,b:.005})},{ry})}
function bucket(K,x,y,z,s=1,fill='#7cc4ec'){K.at(x,y,z,K=>{K.lathe('plank','#9a6e44',[[.075,0],[.1,.15],[.088,.15],[.085,.12],[.001,.12]],0,0,0,{n:14}).torus('metal','#565b62',.082,.007,0,.035,0,{rx:Math.PI/2,n:16}).torus('metal','#565b62',.096,.007,0,.125,0,{rx:Math.PI/2,n:16}).cyl('gem',fill,.084,.084,.008,0,.118,0,{n:14}).torus('metal','#565b62',.092,.005,0,.145,0,{n:14,arc:Math.PI,rx:.4})},{s})}
function ladder(K,a,b,w=.24){const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.17);for(const s of [-1,1])K.rod('wood','#94703f',[a[0]+s*w/2,a[1],a[2]],[b[0]+s*w/2,b[1],b[2]],.017,.015,{n:6});for(let i=1;i<n;i++){const t=i/n;K.rod('wood','#a88250',[lerp(a[0],b[0],t)-w/2,lerp(a[1],b[1],t),lerp(a[2],b[2],t)],[lerp(a[0],b[0],t)+w/2,lerp(a[1],b[1],t),lerp(a[2],b[2],t)],.011,.011,{n:5})}}
// 매달린 간판
function sign(K,x,y,z,c,art,ry=0){K.at(x,y,z,K=>{K.rod('metal',IRON,[0,.27,-.02],[0,.27,.42],.012,.012,{n:7}).tube('metal',IRON,[[0,.05,-.01],[0,.12,.12],[0,.25,.2]],.008,{n:5}).ball('metal',IRON,.02,0,.27,.43,{n:8});for(const e of [.08,.36])K.rod('metal',IRON,[0,.27,e],[0,.2,e],.004,.004,{n:4});K.at(0,-.12,.22,K=>{K.ext('plank',c,[[-.17,.03],[-.12,0],[.12,0],[.17,.03],[.17,.27],[.12,.31],[-.12,.31],[-.17,.27]],.035,0,0,0,{bv:.006});for(const s of [0,1])K.at(0,.155,0,K=>K.at(0,0,.024,art),{ry:s*Math.PI})},{ry:Math.PI/2})},{ry})}

/* ---------------- 돌과 쇠 ---------------- */
function chimney(K,x,y,z,h,c='#a05a44'){K.at(x,y,z,K=>{K.box('brick',c,.27,h,.27,0,0,0,{b:.006}).box('metal','#7a7770',.33,.05,.33,0,.12,0,{b:.01});K.box('brick',dk(c,.08),.32,.07,.32,0,h-.14,0,{b:.006}).box('stone','#b8ab98',.37,.05,.37,0,h-.07,0,{b:.01}).box('stone','#a89c8a',.3,.03,.3,0,h-.02,0,{b:.008});for(const s of [-1,1])K.lathe('clay','#b86a44',[[.055,0],[.045,.03],[.042,.12],[.056,.14],[.056,.16],[.035,.16],[.033,.02]],s*.07,h+.01,0,{n:12})})}
// 모서리 귀돌: 크고 작은 돌을 엇갈려 쌓는다
function quoins(K,X,Z,y0,h,c,s=.17,k='stone'){const n=Math.max(2,Math.round(h/.2)),q=h/n;for(const a of [-1,1])for(const b of [-1,1])for(let i=0;i<n;i++){const l=i%2?s*1.5:s,m=i%2?s:s*1.5;K.box(k,i%2?c:dk(c,.06),l,q-.008,m,a*(X-l/2+.025),y0+i*q,b*(Z-m/2+.025),{b:.012})}}
const pipe=(K,c,pts,r)=>{K.tube('metal',c,pts,r,{n:QL.det>1?14:9});const col=(p,q)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1,e=d.map(v=>v/l*r*.32);K.rod('metal',dk(c,.22),[p[0]-e[0],p[1]-e[1],p[2]-e[2]],[p[0]+e[0],p[1]+e[1],p[2]+e[2]],r*1.32,r*1.32,{n:QL.det>1?14:9});return e};
  pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];col(p,[p[0]+b[0]-a[0],p[1]+b[1]-a[1],p[2]+b[2]-a[2]])})};
const valve=(K,c,x,y,z,r,o={})=>K.at(x,y,z,K=>{K.torus('metal',c,r,r*.13+.008,0,0,0,{n:QL.det>1?26:14});for(let i=0;i<5;i++){const a=i*1.257+.3;K.rod('metal',c,[0,0,-.01],[Math.cos(a)*r,Math.sin(a)*r,0],r*.08+.006,r*.06+.006,{n:6})}K.ball('metal',dk(c,.2),r*.24,0,0,.0,{n:10,s:[1,1,.7]}).cyl('metal','#777f86',.028,.028,.24,0,-.12,-.12,{rx:Math.PI/2,n:9}).ball('gold',GOLD,r*.1,0,0,r*.17,{n:7});K.fine(K=>{for(let i=0;i<8;i++){const a=i*.785;K.ball('metal',lt(c,.15),r*.16+.008,Math.cos(a)*r,Math.sin(a)*r,0,{n:7})}})},o);
// 난간: 항아리 모양 기둥을 늘어놓는다. at(t) → [x,z]
function balus(K,k,c,n,at,y,h=.26){const P=[[.028,0],[.028,.04],[.014,.07],[.03,.35],[.016,.75],[.028,.9],[.028,1]].map(p=>[p[0]*h/.26,p[1]*h]);for(let i=0;i<n;i++){const [x,z]=at(i/n);K.lathe(k,c,P,x,y,z,{n:QL.det>1?8:5})}}
// 줄에 매단 작은 등이나 깃발. c는 색 목록, kind: flag|bulb
function garland(K,a,b,cols,n,sag=.16,kind='flag'){const P=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-Math.sin(t*Math.PI)*sag,lerp(a[2],b[2],t)];K.tube('dark','#3a2e24',Array.from({length:9},(_,i)=>P(i/8)),.0065,{n:4,seg:16});const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
  for(let i=0;i<n;i++){const p=P((i+.5)/n),c=cols[i%cols.length];if(kind==='bulb')K.cyl('dark','#2a2420',.012,.012,.02,p[0],p[1]-.02,p[2],{n:6}).ball('glowN',c,.026,p[0],p[1]-.04,p[2],{n:8});
    else{const w=.055,ux=dx/l*w,uz=dz/l*w;K.surf('flag',c,(u,v)=>[p[0]+ux*(u*2-1)*(1-v),p[1]-v*.13,p[2]+uz*(u*2-1)*(1-v)],2,2,0,0,0,{uv:[.1,.13],sw:(u,v)=>v*.4})}}}
