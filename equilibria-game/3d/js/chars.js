/* =========================================================
   인물: 뼈대 19개에 옷과 살을 입힌 3D 캐릭터
   키 약 1.37칸, 원점은 발밑, 정면은 +z. 이름의 N·P는 x가 음·양인 쪽
   ========================================================= */
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const toH=(r,g,b)=>'#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
const dk=(h,a)=>{const [r,g,b]=hx(h);return toH(r*(1-a),g*(1-a),b*(1-a))};
const lt=(h,a)=>{const [r,g,b]=hx(h);return toH(r+(255-r)*a,g+(255-g)*a,b+(255-b)*a)};
const mixC=(h1,h2,a)=>{const A=hx(h1),B=hx(h2);return toH(A[0]+(B[0]-A[0])*a,A[1]+(B[1]-A[1])*a,A[2]+(B[2]-A[2])*a)};
const RAIN=['#e03a3a','#f08a24','#f2d02e','#5cbf4a','#2f9fd0','#2f5fbf','#7b4fa0','#c05aa8'];
/* f: 눈매가 큰 얼굴, old: 주름, eye: 눈동자 색, ps: 서 있는 자세 */
const LOOKS={
  tech:{hair:'#4a3226',hs:'messy',eye:'#2f8f86',top:'#2a9d8f',top2:'#1f6f66',pants:'#34444e',shoe:'#4a3628',hat:'goggles',x:['jacket','collar','keycard','belt','glove','kneepad','satchel']},
  app:{f:1,skin:'#f6d0b0',hair:'#7b4fa0',hs:'bob',eye:'#7a4fc0',top:'#8e5bb5',top2:'#6a3f8e',pants:'#4d3268',shoe:'#4a3044',hat:'beret',hc:'#d85c93',x:['skirt','apron','satchel','puff']},
  eng:{skin:'#eebf96',hair:'#8a4b2a',hs:'short',eye:'#8a5a2a',top:'#efe2c4',top2:'#cdbb96',pants:'#4a3b30',shoe:'#3a2c22',hat:'cap',hc:'#6b4a2b',x:['vest','scarf','monocle','soot','glove','wrenchB','belt']},
  merchant:{top:'#26345a',top2:'#c9a227',shoe:'#0e1220',hat:'hood',hc:'#22304e',robe:1,ps:'lantern',x:['lantern','pack']},
  iris:{old:1,hair:'#f2f2f2',hs:'long',eye:'#3a7a72',top:'#1f5f5a',top2:'#c9a24a',shoe:'#2a2228',hat:'tall',hc:'#1d4a46',robe:1,bell:1,ps:'back',x:['beard','rbelt']},
  boss:{top:'#e9ecef',top2:'#adb5bd',pants:'#ced4da',shoe:'#868e96',hat:'helm',ps:'hips',x:['plate','cape','pauldron','cross']},
  nova:{f:1,hair:'#6a4430',hs:'bob',eye:'#4a6fb0',top:'#efe6d2',top2:'#2a4d9b',pants:'#2a4d9b',shoe:'#5a4032',ps:'paper',x:['skirt','sashB','paper']},
  rosa:{f:1,hair:'#2e1c1e',hs:'pony',eye:'#a03a3a',top:'#7a1f3d',top2:'#d9a93e',pants:'#3a1a24',shoe:'#2a1418',ps:'cross',x:['jacket','sashG','belt','epau']},
  ceru:{hair:'#d8c8a0',hs:'slick',eye:'#3a6fc0',top:'#2a4d9b',top2:'#d9a93e',pants:'#1f2a44',shoe:'#1a1e2c',ps:'cross',x:['jacket','sashG','belt','epau']},
  orten:{old:1,hair:'#a8a8a4',hs:'short',eye:'#4a5a68',top:'#4f7686',top2:'#3a5a68',pants:'#3a4048',shoe:'#3a342e',hat:'cap',hc:'#2f4a58',ps:'hips',x:['jacket','belt','must','glove']},
  marco:{hair:'#3a2a1a',hs:'short',eye:'#6a4a2a',top:'#c8642a',top2:'#a04e20',pants:'#4a3b30',shoe:'#4a3628',hat:'bandana',hc:'#e9c46a',ps:'offer',x:['apronS','apple','stub']},
  terra:{f:1,skin:'#e8b48a',hair:'#6a4a2a',hs:'braid',eye:'#5a7a3a',top:'#7a8a3a',top2:'#5e6c2c',pants:'#5a4630',shoe:'#4a3a28',hat:'straw',ps:'hips',x:['apronS','freck']},
  bella:{f:1,hair:'#c87a3a',hs:'long',eye:'#5a9a5a',top:'#efe6d2',top2:'#7a1f3d',shoe:'#3a2028',robe:1,ps:'clasp',x:['sashB']},
  elder:{old:1,skin:'#d8a77a',hair:'#e8e8e8',eye:'#6a5a4a',top:'#9a7444',top2:'#6a4a2a',shoe:'#4a3420',robe:1,bell:1,hat:'turban',hc:'#efe2c4',ps:'staff',x:['beard','staff']},
  king:{skin:'#d8a77a',hair:'#2a1c1a',hs:'short',eye:'#2a9a8a',top:'#1f7d77',top2:'#e0a93e',shoe:'#3a2418',robe:1,hat:'crown',ps:'hips',x:['beardD','cloakG','sashG']},
  keeper:{old:1,skin:'#c8946a',hair:'#6a6a68',hs:'short',eye:'#5a5a5a',top:'#7a746e',top2:'#4f4c49',pants:'#4a4038',shoe:'#3a2e24',hat:'miner',ps:'staff',x:['jacket','beardG','pick','belt','glove']},
  guard:{skin:'#d8a77a',hair:'#2a1a1a',hs:'short',eye:'#4a3a2a',top:'#c58b3c',top2:'#8a5a24',pants:'#6a4a2a',shoe:'#3a2418',hat:'turban',hc:'#2a9d8f',ps:'staff',x:['armor','spear','belt','stub']},
  zahra:{f:1,skin:'#d8a77a',hair:'#2a1a1a',hs:'long',eye:'#8a5a2a',top:'#c0392b',top2:'#e0a93e',shoe:'#3a2418',robe:1,bell:1,hat:'turban',hc:'#e9c46a',ps:'clasp',x:['neck']},
  albe:{hair:'#efefe9',hs:'messy',eye:'#4a9ac0',top:'#a9d6e5',top2:'#86b8ca',pants:'#4a5a68',shoe:'#2a2e34',hat:'goggles',ps:'tablet',x:['labcoat','tablet']},
  mira:{f:1,hair:'#2a2a2e',hs:'bob',eye:'#8a7a3a',top:'#3a4a58',top2:'#2a3644',pants:'#2a3038',shoe:'#1e2228',ps:'tablet',x:['hazard','maskN','tablet','belt','glove']},
  pharm:{f:1,hair:'#5a4470',hs:'pony',eye:'#3a9a6a',top:'#7fd3a0',top2:'#5fb080',pants:'#4a5a68',shoe:'#2a2e34',ps:'clasp',x:['labcoat']},
  lumen:{hair:'#a0c8e0',hs:'messy',eye:'#4aa0c0',top:'#a9d6e5',top2:'#86b8ca',pants:'#4a5a68',shoe:'#2a2e34',hat:'mask',x:['labcoat']},
  cook:{hair:'#7a4a2a',hs:'short',eye:'#6a4a2a',top:'#f4f1ea',top2:'#d8d2c4',pants:'#5a3a78',shoe:'#3a2a40',hat:'chef',ps:'ladle',x:['jacket','apronW','ladle','must']},
  fio:{f:1,skin:'#f6d8c0',hair:'#f0a0c8',hs:'twin',eye:'#4ab07a',top:'#7fd38a',top2:'#f0e0a0',pants:'#5a8a4a',shoe:'#3a5a2a',hat:'mush',hc:'#d8406a',ps:'open',x:['petal','wings']},
  heron:{old:1,hair:'#d8d2c4',hs:'short',eye:'#8a6a3a',top:'#b8622a',top2:'#7a4018',pants:'#3a3028',shoe:'#2a201a',hat:'goggles',ps:'cross',x:['jacket','beardG','belt','glove']},
  bolt:{hair:'#4a3a2a',hs:'short',eye:'#5a6a7a',top:'#6a5a48',top2:'#4e4236',pants:'#3a3a48',shoe:'#26262e',hat:'cap',hc:'#3a3028',ps:'wrench',x:['jacket','soot','belt','glove','wrench','stub']},
  tick:{old:1,hair:'#c8c8c8',hs:'slick',eye:'#5a5a6a',top:'#3a3a48',top2:'#2a2a36',pants:'#2a2a36',shoe:'#1a1a22',hat:'top',hc:'#2a2a2a',ps:'back',x:['tailcoat','vest2','must','monocle']},
  cit1:{hair:'#4a2a1a',hs:'short',eye:'#4a5a6a',top:'#2a4d9b',top2:'#1f3a78',pants:'#efe6d2',x:['jacket']},
  cit2:{f:1,hair:'#2a2a2a',hs:'braid',eye:'#7a4a5a',top:'#7a1f3d',top2:'#d9a93e',robe:1}
};

/* ---- 뼈대: 이름, 부모, 부모에서 떨어진 자리 ---- */
const SX=.14;                                               // 어깨 관절의 x
const SKEL=[['root',-1,0,0,0],['hip',0,0,.62,0],['chest',1,0,.16,0],['head',2,0,.29,.005],
  ['uaN',2,-SX,.2,0],['faN',4,0,-.178,0],['haN',5,0,-.162,0],['uaP',2,SX,.2,0],['faP',7,0,-.178,0],['haP',8,0,-.162,0],
  ['thN',1,-.064,-.015,0],['shN',10,0,-.275,0],['ftN',11,0,-.26,0],['thP',1,.064,-.015,0],['shP',13,0,-.275,0],['ftP',14,0,-.26,0],
  ['cape',2,0,.2,-.085],['tail',3,0,.1,-.13],['item',6,0,-.05,.012]];
const BI=Object.fromEntries(SKEL.map((s,i)=>[s[0],i]));
const legW=(x,y)=>{const k=smooth(.63,.28,y)*.86,s=smooth(-.07,.07,x);return [BI.hip,1-k,BI.thN,k*(1-s),BI.thP,k*s]};
const legS=(x,y)=>{const k=smooth(.65,.45,y)*.95,s=smooth(-.05,.05,x);return [BI.hip,1-k,BI.thN,k*(1-s),BI.thP,k*s]};
const torW=L=>(x,y)=>{if(y<.64)return L(x,y);if(y>.9)return [BI.chest,1];const k=smooth(.64,.88,y);return [BI.chest,k,BI.hip,1-k]};
const BNW={
  robe:torW(legW),torso:torW(legS),
  leg:s=>{const [t,h,f]=s<0?[BI.thN,BI.shN,BI.ftN]:[BI.thP,BI.shP,BI.ftP];return (x,y)=>{if(y>.53){const k=smooth(.53,.67,y)*.75;return [t,1-k,BI.hip,k]}if(y>.24){const k=smooth(.265,.39,y);return [h,1-k,t,k]}const k=smooth(.04,.1,y);return [f,1-k,h,k]}},
  arm:s=>{const [u,f,h]=s<0?[BI.uaN,BI.faN,BI.haN]:[BI.uaP,BI.faP,BI.haP];return (x,y)=>{if(y>.92){const k=smooth(.94,1.03,y)*.6;return [u,1-k,BI.chest,k]}if(y>.7){const k=smooth(.752,.85,y);return [f,1-k,u,k]}const k=smooth(.615,.66,y);return [h,1-k,f,k]}},
  hair:(x,y,z)=>{if(y>1.1||z>0)return [BI.head,1];const k=smooth(1.12,.86,y)*.75;return [BI.head,1-k,BI.chest,k]},
  tail:(x,y)=>{const k=smooth(1.24,1.1,y);return [BI.tail,k,BI.head,1-k]},
  cape:(x,y)=>{const k=smooth(1.02,.72,y);return [BI.cape,k,BI.chest,1-k]}
};

/* ---- 몸 만들기 도구 ---- */
// 높이별 단면(타원)을 매끈하게 이은 관. keys: [높이, x반지름, z반지름, 중심x, 중심z] 아래에서 위로
Kit.prototype.loft=function(k,c,keys,o={}){
  const n=keys.length,q=QL.det,nv=(n-1)*(o.sub||[1,2,3][q]),nu=o.nu||[10,16,24][q],a0=o.a0??-Math.PI,a1=o.a1??Math.PI,full=a1-a0>6.28;
  const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),R=[];
  for(let j=0;j<=nv;j++){const t=Math.min(j/nv*(n-1),n-1-1e-6),i=Math.floor(t),f=t-i,A=keys[Math.max(i-1,0)],B=keys[i],C=keys[i+1],D=keys[Math.min(i+2,n-1)];R.push([0,1,2,3,4].map(e=>cr(A[e]||0,B[e]||0,C[e]||0,D[e]||0,f)))}
  let m=0;for(const e of keys)m=Math.max(m,e[1],e[2]);const e=o.e||1,p=x=>Math.sign(x)*Math.pow(Math.abs(x),e);
  const pt=(q,a,off=0)=>{const [y,rx,rz,cx,cz]=q,g=o.f?o.f(a,y):1,s=Math.sin(a),c=Math.cos(a),l=off/Math.hypot(s/rx,c/rz);return [cx+p(s)*rx*g+s/rx*l,y,cz+p(c)*rz*g+c/rz*l]},da=(a1-a0)/nu;
  // 만들어진 겉면 위의 점을 그대로 되짚어 주는 계산기 (장식을 뚫림 없이 얹는 데 쓴다)
  this.ev={grid:[a0,da,nu],fit:a=>{while(a<a0-1e-6)a+=2*Math.PI;while(a>a0+2*Math.PI-1e-6)a-=2*Math.PI;return a>a1+1e-6?null:a},
    at:(a,y,off=0)=>{let j=0;while(j<nv-1&&y>R[j+1][0])j++;const A=R[j],B=R[j+1],t=clamp((y-A[0])/(B[0]-A[0]||1),0,1),q=A.map((v,i)=>v+(B[i]-v)*t),i=clamp(Math.floor((a-a0)/da),0,nu-1),f=clamp((a-a0)/da-i,0,1),P=pt(q,a0+i*da,off),Q=pt(q,a0+(i+1)*da,off);return [lerp(P[0],Q[0],f),y,lerp(P[2],Q[2],f)]}};
  return this.put(surfGeo((u,v)=>pt(R[Math.round(v*nv)],lerp(a0,a1,u)),nu,nv,{wrap:full,uv:[(a1-a0)*m,keys[n-1][0]-keys[0][0]],tn:o.tn}),k,c,0,0,0,o.o);
};
// 몸통 둘레: [높이, x반지름, z반지름]
const TK=[[.44,.122,.104],[.52,.124,.104],[.60,.117,.093],[.66,.108,.083],[.72,.104,.079],[.80,.113,.084],[.88,.126,.09],[.95,.126,.085],[1.0,.096,.067],[1.03,.062,.054],[1.06,.047,.047]];
const wrk=(s,A=.02)=>(a,y)=>1+A*(Math.sin(a*3+s+y*31)*.5+Math.sin(a*5-s*2+y*53)*.32+Math.sin(a*2+s*3-y*70)*.3);

/* ---- 머리 ---- */
const HC=1.195;
let jawT=.24,jawE=.62,hatOn=0;                              // 턱이 좁아지는 정도, 모자를 썼는지
function headPt(a,b){ // 방위 a(0이 정면), 고도 b → 얼굴 표면의 점
  const sb=Math.sin(b),cb=Math.pow(Math.max(0,Math.cos(b)),b<0?jawE:1),sx=Math.sin(a)*cb,cz=Math.cos(a)*cb,d=smooth(-.05,-1,sb);
  let X=sx*.146*(1-jawT*d),Y=sb*.176,Z=cz*(cz>0?.153:.165)*(1-(cz>0?.1:.3)*d);
  if(cz>0){const g=(x,y,w,h)=>Math.exp(-(((Math.abs(X)-x)/w)**2)-(((Y-y)/h)**2)),N=Math.exp(-((X/.0125)**2));
    Z+=N*(Math.exp(-(((Y+.040)/.017)**2))*.021+smooth(-.05,-.02,Y)*smooth(.035,0,Y)*.007)-g(.052,-.006,.026,.018)*.007+g(.078,-.05,.03,.028)*.004+Math.exp(-((X/.03)**2)-(((Y+.150)/.028)**2))*.012+Math.exp(-((X/.024)**2)-(((Y+.084)/.011)**2))*.005}
  return [X,HC+Y,Z];
}
const HP=(a,b,f=0)=>{if(hatOn&&b>.4)f*=lerp(1,.12,smooth(.4,.62,b));const p=headPt(a,b),y=p[1]-HC,l=f/Math.hypot(p[0],y,p[2]);return [p[0]*(1+l),HC+y*(1+l),p[2]*(1+l)]};
const lk=(K,c,pts,w,t,o={})=>K.lock('hair',c,pts.map(p=>p.p||HP(...p)),w,t,{out:[0,HC-.02,-.01],nu:QL.det>1?6:QL.det?5:4,nv:QL.det>1?9:QL.det?6:4,...o});
function hairCap(K,c,front,side,back,f=.017,to=1.5708){
  const nu=[16,24,34][QL.det],nv=[5,8,11][QL.det],b0=a=>{a=Math.abs(a);return a<.75?front:a<1.45?lerp(front,side,smooth(.75,1.45,a)):lerp(side,back,smooth(1.6,2.3,a))};
  K.surf('hair',c,(u,v)=>{const a=(u*2-1)*Math.PI,b=lerp(b0(a),to,v);return HP(a,b,f*smooth(0,.16,v)+.004+Math.sin(a*nu*.5)*.0012)},nu,nv,0,0,0,{wrap:1,uv:[1,.4],tn:u=>.84+.32*hash(Math.round(u*nu),2,7)});
}
const HAIR={
  bangs(K,c,n,end,sw,w=.036,seed=0){for(let i=0;i<n;i++){const q=i/(n-1)*2-1,a=q*1.05,s=sw(q),h=hash(i,seed,91)-.5;lk(K,i%3===1?lt(c,.09):i%3===2?dk(c,.08):c,[[a*.45,1.22,.018],[a*.86+s*.35,.82,.036],[a+s,.48,.034],[a+s*1.35,end+h*.16+Math.abs(q)*-.12,.02]],w*(1+h*.35),.014)}},
  back(K,c,n,end,f=.02,w=.05,seed=3){for(let i=0;i<n;i++){const q=i/(n-1),a=lerp(1.35,2*Math.PI-1.35,q),h=hash(i,seed,92)-.5;lk(K,i%3===1?lt(c,.07):i%3===2?dk(c,.1):c,[[a,1.05,.012],[a+h*.12,.5,f+.012],[a+h*.2,-.05,f+.01],[a+h*.3,end+h*.2,f*.7]],w*(1+h*.3),.016)}},
  sides(K,c,end,w=.034,f=.024){for(const s of [-1,1])for(let i=0;i<3;i++)lk(K,i===1?lt(c,.08):c,[[s*(1.0+i*.2),1.0,.014],[s*(1.18+i*.2),.5,f+.008],[s*(1.27+i*.17),.02,f],[s*(1.23+i*.16),end-(i%2)*.14,f*.55]],w,.013)},
  crown(K,c,n,seed=5){for(let i=0;i<n;i++){const a=i/n*6.283+hash(i,seed,93)*.6,h=hash(i,seed,94);lk(K,i%2?lt(c,.1):c,[[a-.5,1.45,.012],[a-.1,1.15,.034+h*.016],[a+.3,.85,.038+h*.02],[a+.55,.6+h*.16,.026]],.036,.014)}},
  short(K,c){hairCap(K,c,.52,.05,-.62);HAIR.bangs(K,c,8,.3,q=>.16+q*.1);HAIR.sides(K,c,-.2,.028,.018);HAIR.back(K,c,11,-.62,.012)},
  slick(K,c){hairCap(K,c,.6,.02,-.62,.02);for(let i=0;i<9;i++){const q=i/8*2-1;lk(K,i%2?lt(c,.1):c,[[q*.72,.56,.01],[q*.75,.85,.04],[q*.95,1.25,.03],[q*2.2,1.2,.022]],.04,.012)}HAIR.sides(K,c,-.2,.026,.014);HAIR.back(K,c,11,-.68,.012)},
  messy(K,c){hairCap(K,c,.5,.02,-.62,.02);HAIR.bangs(K,c,9,.26,q=>Math.sin(q*4)*.16+.1,.036,2);HAIR.crown(K,c,9);HAIR.sides(K,c,-.3,.032,.028);HAIR.back(K,c,12,-.66,.022,.048,8);for(let i=0;i<5;i++)lk(K,lt(c,.06),[[2.4+i*.38,.7,.02],[2.4+i*.38,.25,.05],[2.5+i*.34,-.1,.075]],.034,.013)},
  bob(K,c){hairCap(K,c,.5,-.2,-.72,.024);HAIR.bangs(K,c,9,.2,q=>q*.1+.05,.04,4);
    for(let i=0;i<17;i++){const a=lerp(1.02,2*Math.PI-1.02,i/16),h=hash(i,6,95)-.5,r=HP(a,-.55,.05),t=HP(a,-.6,.018);lk(K,i%3===1?lt(c,.09):i%3===2?dk(c,.08):c,[[a,1.0,.016],[a,.42,.036],[a,-.1,.044],{p:[r[0],1.105,r[2]]},{p:[t[0]*.96,1.045+h*.02,t[2]*.96+.004]}],.043,.017)}},
  long(K,c){hairCap(K,c,.52,-.1,-.7,.024);HAIR.bangs(K,c,8,.24,q=>q*.26,.038,7);HAIR.sides(K,c,-.42,.032,.026);K.bn=BNW.hair;
    for(let i=0;i<13;i++){const q=i/12,a=lerp(1.5,2*Math.PI-1.5,q),h=hash(i,7,96),x=Math.sin(a)*.135,z=Math.cos(a)*.105-.055;lk(K,i%3===1?lt(c,.08):i%3===2?dk(c,.08):c,[[a,.95,.014],[a,.3,.038],{p:[x*1.12,1.09,z*1.08-.01]},{p:[x*1.06,.95,z-.022]},{p:[x*.9,.80-h*.06,z*.9-.03]}],.046,.017,{nv:QL.det>1?12:7})}K.bn=BI.head},
  pony(K,c){hairCap(K,c,.52,-.05,-.55,.022);HAIR.bangs(K,c,8,.26,q=>q*.3+.06,.037,9);HAIR.sides(K,c,-.5,.026,.024);HAIR.back(K,c,9,-.45,.01);K.bn=BNW.tail;
    K.torus('gold',GOLD,.03,.01,0,1.262,-.182,{rx:.5,n:16});for(let i=0;i<8;i++){const a=i/8*6.283,x=Math.cos(a)*.026,z=Math.sin(a)*.022,h=hash(i,8,97);K.lock('hair',i%2?lt(c,.08):c,[[x*.4,1.265,-.165],[x*1.4,1.285,-.225+z],[x*1.9,1.18,-.255+z*1.4],[x*1.8,1.02,-.225+z],[x*.8,.86-h*.05,-.19]],.036,.02,{nu:6,nv:QL.det>1?12:7,up:[0,0,-1]})}K.bn=BI.head},
  twin(K,c){hairCap(K,c,.5,-.05,-.55,.022);HAIR.bangs(K,c,9,.2,q=>q*.14,.038,12);HAIR.sides(K,c,-.5,.026,.022);HAIR.back(K,c,9,-.45,.01);K.bn=BNW.hair;
    for(const s of [-1,1]){K.torus('paint','#8fe08a',.022,.009,s*.158,1.155,-.06,{ry:.6*s,n:14});for(let i=0;i<6;i++){const a=i/6*6.283,x=Math.cos(a)*.02,z=Math.sin(a)*.02;K.lock('hair',i%2?lt(c,.1):c,[[s*.145,1.165,-.055],[s*.2+x,1.14,-.07+z],[s*.225+x*1.5,1.02,-.06+z*1.4],[s*.195+x,.9,-.045+z],[s*(.215),.8,-.03]],.03,.018,{nu:5,nv:9,up:[s,0,0]})}}K.bn=BI.head},
  braid(K,c){hairCap(K,c,.52,-.05,-.6,.022);HAIR.bangs(K,c,8,.25,q=>q*.28+.05,.037,14);HAIR.sides(K,c,-.5,.026,.022);HAIR.back(K,c,9,-.5,.012);K.bn=BNW.hair;
    for(let i=0;i<9;i++){const t=i/8,y=1.07-t*.29,r=.034*(1-t*.45);for(const s of [-1,1])K.ball('hair',s>0?lt(c,.07):c,r,.12+s*r*.45-t*.012,y,.012+.05*smooth(0,.4,t),{n:9,s:[.85,.95,.8],rz:s*.7})}K.torus('paint','#c0392b',.017,.007,.108,.775,.062,{rx:1.57,n:12}).lock('hair',c,[[.108,.775,.062],[.108,.745,.066],[.106,.715,.062]],.018,.014,{});K.bn=BI.head}
};
const beardL=(K,c,n,len,w,y0,spread)=>{for(let r=0;r<2;r++)for(let i=0;i<n;i++){const q=n>1?i/(n-1)*2-1:0,a=q*spread*(1-r*.25),h=hash(i,r,98),L=len*(1-q*q*.55)*(.82+h*.3)*(1-r*.28),p=HP(a,y0+Math.abs(q)*.28,.004+r*.012),x=p[0],y=p[1],z=p[2];K.lock('hair',(i+r)%3?c:dk(c,.1),[[x,y+.018,z-.006],[x*1.02,y-L*.3,z+.016+r*.004],[x*.8,y-L*.68,z+.01],[x*.45,y-L,z-.012]],w,.012,{up:[Math.sin(a),0,Math.cos(a)],nu:5,nv:QL.det>1?9:6})}};

/* ---- 모자와 머리 장식 ---- */
const HATS={
  goggles(K){K.surf('leather','#4a372b',(u,v)=>{const a=(u*2-1)*Math.PI;return HP(a,.46-Math.abs(a)*.16+(v-.5)*.13,.036)},36,2,0,0,0,{wrap:1,uv:[1,.05]});
    for(const s of [-1,1])K.at(s*.05,HC+.093,.158,K=>{K.cyl('metal','#8a6a34',.043,.04,.03,0,-.015,0,{rx:Math.PI/2,n:22}).torus('gold','#d8a83e',.041,.0075,0,0,.017,{n:24}).ball('gem','#7fe6d6',.037,0,0,.01,{n:16,s:[1,1,.42]});for(let i=0;i<6;i++)K.ball('gold','#f0cc70',.0045,Math.cos(i*1.047)*.041,Math.sin(i*1.047)*.041,.024,{n:5})},{rx:-.5,ry:s*.26});
    K.box('leather','#4a372b',.026,.014,.014,0,HC+.084,.174,{rx:-.4})},
  beret(K,c){K.at(.012,HC+.1,-.016,K=>{K.lathe('cloth',c,[[.15,-.018],[.17,-.008],[.215,.028],[.222,.05],[.19,.075],[.1,.092],[.012,.096]],0,0,0,{n:32}).torus('cloth',dk(c,.3),.153,.013,0,-.018,0,{rx:Math.PI/2,n:32,s:[1,1,1.5]}).cyl('cloth',dk(c,.25),.007,.004,.03,0,.092,0,{n:7});
      K.at(.13,.0,.1,K=>{K.torus('gold',GOLD,.022,.005,0,0,0,{n:18}).cyl('gem','#ffd96a',.009,.009,.034,0,-.017,.004,{n:9}).cyl('wood','#c9a06a',.007,.007,.01,0,.017,.004,{n:7});K.lock('leafy','#6fbf5a',[[.008,.016,0],[.03,.05,.0],[.07,.066,-.01]],.018,.003,{})},{ry:.9})},{rz:-.2,rx:-.1})},
  cap(K,c){K.at(0,HC+.066,-.008,K=>{for(let i=0;i<8;i++)K.surf('cloth',i%2?c:dk(c,.07),(u,v)=>{const a=(i+u)/8*6.283,b=v*1.5708,r=1+Math.sin(u*Math.PI)*.045*Math.cos(b);return [Math.sin(a)*Math.cos(b)*.186*r,Math.sin(b)*.118*r+.01+Math.cos(b)*.0,Math.cos(a)*Math.cos(b)*.192*r]},4,6,0,0,0,{uv:[.15,.25]});
      K.torus('cloth',dk(c,.3),.174,.013,0,.004,0,{rx:Math.PI/2,n:32,s:[1,1.03,1.7]}).ball('cloth',dk(c,.2),.014,0,.13,0,{n:8,s:[1,.6,1]});
      K.surf('leather',dk(c,.35),(u,v)=>{const a=(u*2-1)*1.12,r=.166+v*.085*Math.cos(a*.9);return [Math.sin(a)*r*1.01,.004-v*.03-a*a*.004,Math.cos(a)*r+.004]},14,4,0,0,0,{uv:[.4,.1],inv:1}).surf('leather',dk(c,.5),(u,v)=>{const a=(u*2-1)*1.12,r=.166+v*.085*Math.cos(a*.9);return [Math.sin(a)*r*1.01,-.004-v*.03-a*a*.004,Math.cos(a)*r+.004]},14,4,0,0,0,{uv:[.4,.1]});
      K.ball('gold','#d8a83e',.011,0,.012,.19,{n:9})},{rx:-.07})},
  hood(K,c){K.bn=(x,y)=>y>1.06?[BI.head,1]:[BI.head,smooth(.98,1.06,y),BI.chest,1-smooth(.98,1.06,y)];
    const rim=.86,S=(u,v)=>{const a=lerp(rim,2*Math.PI-rim,u),y=lerp(.985,HC+.225,v),t=(y-HC)/.225,r=v<.45?lerp(.15,.2,smooth(0,.45,v)):.2*Math.sqrt(Math.max(.0004,1-Math.pow(Math.max(0,t),2.1))),c=Math.cos(a);return [Math.sin(a)*r*(.95+Math.sin(a*7+v*5)*.012),y+smooth(.9,1,v)*.012,c*r*(c>0?1.12:1.06)+.034*(c>0?1:.35)-smooth(.6,1,v)*.02]};
    K.surf('sheet',c,S,QL.det?28:16,QL.det?14:8,0,0,0,{uv:[1,.45]});
    K.surf('dark','#0d111b',(u,v)=>{const p=S(u,v);return [p[0]*.965,p[1]-.006*v,(p[2]-.03)*.965+.026]},QL.det?28:16,QL.det?14:8,0,0,0,{inv:1});for(const e of [0,1])K.tube('cloth',lt(c,.16),[0,.15,.3,.45,.6,.75,.88,1].map(v=>S(e,v)),.011,{n:7,seg:24});
    K.bn=BI.chest;K.loft('sheet',c,[[.86,.2,.152],[.94,.176,.13],[1.0,.12,.095],[1.045,.075,.075]],{f:(a,y)=>1+Math.sin(a*9)*.025*smooth(1,.86,y)}).torus('gold','#c9a227',.02,.006,0,.985,.108,{n:16}).ball('gem','#ffb347',.014,0,.985,.11,{n:9});K.bn=BI.head},
  tall(K,c){K.at(0,HC+.075,-.01,K=>{K.surf('sheet',c,(u,v)=>{const a=u*6.283,r=lerp(.14,.29,v);return [Math.sin(a)*r,.004+Math.sin(a*2+.6)*.022*v*v-v*.012,Math.cos(a)*r]},40,5,0,0,0,{wrap:1,uv:[1.6,.2]}).torus('cloth',dk(c,.2),.289,.006,0,-.008,0,{rx:Math.PI/2,n:40});
      const P=[[0,0,0],[0,.13,-.006],[.0,.25,-.016],[.012,.35,-.045],[.04,.42,-.09],[.09,.445,-.125]].map(p=>V3(...p)),cu=new THREE.CatmullRomCurve3(P);
      K.surf('cloth',c,(u,v)=>{const p=cu.getPoint(v),a=u*6.283,r=lerp(.158,.012,Math.pow(v,.82))*(1+Math.sin(v*26)*.02);return [p.x+Math.sin(a)*r,p.y,p.z+Math.cos(a)*r]},26,16,0,0,0,{wrap:1,uv:[1,.5]});K.torus('leather','#6a4a2a',.156,.011,0,.022,0,{rx:Math.PI/2,n:32,s:[1,1,1.6]}).ball('gold',GOLD,.018,.095,.448,-.127,{n:9});
      for(let i=0;i<7;i++){const a=(i-3)*.24;K.at(Math.sin(a)*.166,.004,Math.cos(a)*.166,K=>K.cyl('glowN',RAIN[i],.0085,.0085,.036,0,0,0,{n:8}).cyl('wood','#d8b27a',.007,.007,.01,0,.036,0,{n:7}),{ry:a})}},{rx:-.1})},
  helm(K){const w='#f3f5f7';K.surf('marble',w,(u,v)=>HP((u*2-1)*Math.PI,lerp(-.95,1.5708,v),.03+smooth(.2,0,v)*.012),30,18,0,0,0,{wrap:1,uv:[1,.5]});
    K.surf('dark','#101216',(u,v)=>HP((u*2-1)*1.0,lerp(-.16,.13,v)+Math.abs(u*2-1)*.1,.036),14,3).surf('dark','#101216',(u,v)=>HP((u*2-1)*.1,lerp(-.85,-.1,v),.036),3,6);
    for(const s of [-1,1]){K.at(...HP(s*.36,-.005,.041),K=>K.box('glow','#4fe0a0',.046,.012,.006,0,-.006,0,{b:.002}),{ry:s*.36,rz:s*.16});for(let i=0;i<4;i++)K.at(...HP(s*(.32+i*.13),-.5,.034),K=>K.box('dark','#101216',.007,.04,.006,0,-.02,0,{b:0}),{ry:s*(.32+i*.13)});
      K.surf('marble','#d9dee2',(u,v)=>HP(s*lerp(.62,1.3,u),lerp(-.7,.05,v)+u*.1,.04+.014*Math.sin(u*3.14)*Math.sin(v*3.14)),8,6,0,0,0,{inv:s<0});
      const p=HP(s*1.35,.62,.02);K.lock('marble','#cfd5da',[p,[s*.235,HC+.15,-.03],[s*.285,HC+.27,-.075],[s*.25,HC+.40,-.12]],.036,.036,{nu:10,nv:14,p:v=>1-v*.92,tn:(u,v)=>.8+.2*Math.sin(v*50)}).torus('gold',GOLD,.036,.008,...p,{rz:s*.9,ry:s*.4,n:16})}
    K.surf('gold',GOLD,(u,v)=>{const b=lerp(.2,2.9,v),q=b<1.5708?HP(0,b,.042+Math.sin(v*3.14)*.03):HP(Math.PI,Math.PI-b,.042+Math.sin(v*3.14)*.03);return [q[0]+(u-.5)*.016,q[1],q[2]]},3,16);K.torus('gold',GOLD,.1,.01,0,HC-.146,.004,{rx:Math.PI/2+.1,n:26,s:[1.05,1.15,1]})},
  bandana(K,c){K.surf('cloth',c,(u,v)=>HP((u*2-1)*Math.PI,lerp(.44-Math.abs(u*2-1)*.55,1.5708,v),.034+Math.sin(u*40)*.002),34,9,0,0,0,{wrap:1,uv:[1,.4]}).surf('cloth',dk(c,.22),(u,v)=>HP((u*2-1)*Math.PI,.44-Math.abs(u*2-1)*.55+(v-.5)*.1,.04),34,2,0,0,0,{wrap:1,uv:[1,.05]});
    K.if(1,K=>{for(let i=0;i<22;i++){const p=HP(i*2.4,.62+hash(i,1,99)*.7,.036);K.ball('paint','#c8542a',.009,...p,{n:6,s:[1,.5,1]})}});K.ball('cloth',dk(c,.15),.026,.03,HC-.02,-.196,{n:9});for(const s of [-1,1])K.lock('cloth',dk(c,.1),[[.03,HC-.02,-.196],[.03+s*.03,HC-.07,-.215],[.03+s*.045,HC-.15,-.2]],.026,.006,{up:[0,0,-1],p:v=>.5+v*.5})},
  straw(K){K.at(0,HC+.085,-.01,K=>{const y='#e4c478';for(let i=0;i<8;i++)K.torus('cloth',i%2?y:dk(y,.12),.172+i*.0165,.0105,0,-.004-i*.0035,0,{rx:Math.PI/2,n:36,m2:6});for(let i=0;i<8;i++){const t=i/7;K.torus('cloth',i%2?y:dk(y,.12),lerp(.164,.1,t*t),.0115,0,.01+t*.09,0,{rx:Math.PI/2,n:30,m2:6})}K.ball('cloth',y,.108,0,.098,0,{n:16,s:[1,.18,1]});K.torus('cloth','#8a3a2a',.17,.013,0,.022,0,{rx:Math.PI/2,n:32,s:[1,1,1.9]});
      for(let i=0;i<5;i++){const a=i*1.257;K.ball('leafy','#fff4d8',.014,.12+Math.cos(a)*.018,.03+Math.sin(a)*.018,.13,{n:7,s:[1,1,.5]})}K.ball('paint','#f0b02a',.011,.12,.03,.136,{n:7});for(const s of [-1,1])K.lock('leafy','#7a9a3a',[[.12,.03,.125],[.12+s*.03,.05,.12],[.12+s*.05,.045,.11]],.012,.003,{})},{rx:-.13})},
  turban(K,c){const q=QL.det;K.surf('cloth',c,(u,v)=>{const a=(u*2-1)*Math.PI,b=lerp(-.28,1.5708,v),ph=b*3.1-Math.pow(Math.abs(a),1.15)*.5+(a>0?.5:0)*smooth(.02,.3,Math.abs(a)),rd=Math.sqrt(Math.abs(Math.sin(ph*Math.PI)))*.02,cb=Math.cos(b),R=.182+rd;return [Math.sin(a)*cb*R,HC+.105+Math.sin(b)*(.1+rd),Math.cos(a)*cb*R*1.04-.012]},q>1?64:q?40:22,q>1?34:q?22:11,0,0,0,{wrap:1,uv:[1.1,.4],tn:(u,v)=>.9+.1*Math.sin(v*40)});
    K.lock('cloth',dk(c,.1),[[-.07,HC+.02,-.16],[-.085,HC-.08,-.175],[-.08,HC-.2,-.16]],.036,.008,{up:[0,0,-1],p:v=>.7+v*.3});
    K.torus('gold',GOLD,.022,.006,0,HC+.112,.198,{n:20}).ball('gem','#4fd0c0',.02,0,HC+.112,.198,{n:14,s:[1,1.2,.6]}).lock('cloth','#fffaf0',[[0,HC+.13,.19],[0,HC+.215,.18],[.012,HC+.29,.14]],.016,.004,{p:v=>Math.sin((v*.85+.15)*Math.PI)})},
  crown(K){K.at(0,HC+.082,-.008,K=>{K.cyl('gold',GOLD,.166,.172,.05,0,0,0,{n:36,open:1}).cyl('gold','#a8782a',.168,.162,.05,0,0,0,{n:36,open:1,s:[-1,1,1]});for(const y of [.004,.048])K.torus('gold','#f2cf78',.169,.0065,0,y,0,{rx:Math.PI/2,n:36});K.dome('cloth','#1f6f6a',.155,.09,0,.02,0,{n:24});
      for(let i=0;i<8;i++){const a=i*.7854,b=i%2;K.at(Math.sin(a)*.171,.05,Math.cos(a)*.171,K=>{K.ext('gold',GOLD,[[-.03,0],[.03,0],[.014,b?.05:.075],[0,b?.075:.115],[-.014,b?.05:.075]],.008,0,0,0,{bv:.002}).ball('gem',b?'#4fd0c0':'#e23c4a',b?.011:.015,0,-.026,.007,{n:11,s:[1,1.2,.6]}).ball('gold','#f6da90',.009,0,b?.08:.12,0,{n:8})},{ry:a})}})},
  miner(K){const y='#d8a53a';K.surf('metal',y,(u,v)=>HP((u*2-1)*Math.PI,lerp(.34,1.5708,v),.045),32,9,0,0,0,{wrap:1,uv:[1,.4]}).surf('metal',dk(y,.12),(u,v)=>{const a=(u*2-1)*Math.PI,p=HP(a,.34,.042+v*.045*(1+.5*Math.max(0,Math.cos(a))));return [p[0],p[1]-v*.008,p[2]]},32,2,0,0,0,{wrap:1,inv:1});
    for(const x of [-.05,0,.05])K.tube('metal',lt(y,.12),[.55,.95,1.4].map(b=>HP(x*7,b,.05)).concat([HP(Math.PI-x*7,1.1,.05),HP(Math.PI-x*7,.6,.05)]),.007,{n:6});K.at(0,HC+.112,.178,K=>K.cyl('metal','#4a4a4c',.036,.032,.034,0,-.017,0,{rx:Math.PI/2,n:18}).torus('metal','#8a8f94',.034,.006,0,0,.018,{n:20}).ball('lamp','#ffe2a8',.028,0,0,.012,{n:12,s:[1,1,.5]}),{rx:-.3});K.surf('leather','#4a372b',(u,v)=>HP((u*2-1)*Math.PI,.27+(v-.5)*.08,.03),32,2,0,0,0,{wrap:1})},
  chef(K){K.at(0,HC+.082,-.008,K=>{K.cyl('cloth','#f6f4ee',.158,.162,.09,0,0,0,{n:32}).torus('cloth','#e4e0d6',.161,.005,0,.004,0,{rx:Math.PI/2,n:32});K.surf('cloth','#ffffff',(u,v)=>{const a=u*6.283,b=v*Math.PI,r=.06+Math.sin(b)*.15+Math.cos(a*11)*.012*Math.sin(b),y=.09+(1-Math.cos(b))*.075;return [Math.sin(a)*(v<.5?Math.max(r,.158-v*.1):r*Math.sin(b)),y,Math.cos(a)*(v<.5?Math.max(r,.158-v*.1):r*Math.sin(b))]},44,12,0,0,0,{wrap:1,uv:[1.4,.4]})},{rx:-.05,rz:.05})},
  mask(K){K.surf('paint','#46545e',(u,v)=>HP((u*2-1)*.66,lerp(-.82,-.2,v),.014+.02*Math.sin(u*3.14)*Math.sin(v*3.14)),14,8,0,0,0,{uv:[.3,.2]});for(const s of [-1,1])K.at(s*.056,HC-.1,.148,K=>{K.cyl('metal','#7a868e',.026,.03,.03,0,0,0,{rx:Math.PI/2,n:18}).torus('metal','#c0c8cd',.026,.004,0,0,.03,{n:18});for(let i=0;i<4;i++)K.box('dark','#1c2226',.004,.034,.004,-.012+i*.008,-.017,.031,{b:0})},{ry:s*.7});for(const s of [-1,1])K.tube('leather','#2c343a',[HP(s*.66,-.4,.012),HP(s*1.2,-.12,.016),HP(s*2.2,.0,.02),HP(s*3.1,.05,.022)],.006,{n:6});K.box('paint','#5fd0e0',.03,.008,.006,0,HC-.055,.172,{b:.002})},
  mush(K,c){K.at(0,HC+.06,-.012,K=>{K.surf('paint',c,(u,v)=>{const a=u*6.283,b=v*1.5708,r=.262*Math.cos(b)*(1+Math.sin(a*5)*.015);return [Math.sin(a)*r,Math.pow(Math.sin(b),.85)*.2,Math.cos(a)*r]},34,12,0,0,0,{wrap:1,o:0}).surf('cloth','#f8ead0',(u,v)=>{const a=u*6.283,r=lerp(.262,.14,v);return [Math.sin(a)*r,-.022*Math.sin(v*3.14),Math.cos(a)*r]},34,4,0,0,0,{wrap:1,inv:1});for(let i=0;i<15;i++){const a=i*2.4,b=.18+hash(i,3,99)*1.05,r=.262*Math.cos(b);K.ball('glowN','#fff0d8',.014+hash(i,4,99)*.02,Math.sin(a)*r,Math.pow(Math.sin(b),.85)*.2,Math.cos(a)*r,{n:9,s:[1,.6,1]})}},{rx:-.09,rz:.07})},
  top(K,c){K.at(.004,HC+.085,-.012,K=>{K.lathe('cloth',c,[[.15,0],[.146,.05],[.15,.14],[.162,.2],[.158,.206],[.01,.21]],0,0,0,{n:34}).surf('sheet',c,(u,v)=>{const a=u*6.283,r=lerp(.145,.238,v);return [Math.sin(a)*r,Math.pow(v,2)*.03*Math.pow(Math.abs(Math.sin(a)),2),Math.cos(a)*r]},38,4,0,0,0,{wrap:1}).torus('cloth',dk(c,.3),.237,.006,0,.012,0,{rx:Math.PI/2,n:34}).cyl('cloth','#7a1f3d',.151,.149,.042,0,.006,0,{n:34,open:1});
      K.at(.1,.034,.118,K=>{const G=[];for(let i=0;i<20;i++){const a=i/20*6.283,r=(i>>1)%2?.036:.028;G.push([Math.cos(a)*r,Math.sin(a)*r])}K.ext('gold',GOLD,G,.008,0,0,0,{bv:.001}).cyl('metal','#8a5a2a',.012,.012,.014,0,-.007,0,{rx:Math.PI/2,n:12})},{ry:.7});K.lock('cloth','#c0392b',[[-.12,.03,.08],[-.15,.12,.07],[-.16,.2,.03]],.018,.004,{p:v=>Math.sin((v*.85+.15)*Math.PI),up:[-1,0,0]})},{rx:-.09,rz:-.07})}
};

/* ---- 얼굴 그림: 눈 뜸 · 감음 · 말하는 입 두 가지 ---- */
const FCS=.27;                                             // 얼굴 그림이 덮는 폭(칸)
function drawFace(g,o,fr,X){
  const px=x=>128+x/FCS*256,py=y=>134-y/FCS*256,sk=o.skin||'#f2c9a0',hc=o.hair||'#4a3a2a',f=o.f,old=o.old,ln=(w,c,fn)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();fn();g.stroke()},has=k=>X.includes(k);
  const blush=(x,y,r,c,a)=>{const q=g.createRadialGradient(px(x),py(y),0,px(x),py(y),r);q.addColorStop(0,c+Math.round(a*255).toString(16).padStart(2,'0'));q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(px(x)-r,py(y)-r,r*2,r*2)};
  for(const s of [-1,1])blush(s*.082,-.05,30,f?'#e8705e':'#c8603a',f?.34:.2);blush(0,-.045,20,'#c86a44',.2);
  if(has('stub'))for(const [x,y] of [[-.05,-.1],[.05,-.1],[0,-.12],[-.03,-.075],[.03,-.075]])blush(x,y,30,'#3a2a22',.16);
  const shut=fr===1,ew=f?26.5:old?22:24.5,eh=f?22.5:old?12:17,ey=py(-.006),lid=mixC(dk(hc,.55),'#1c1218',.55);
  for(const s of [-1,1]){const cx=px(s*.054),I=s; // I: 바깥쪽 방향
    blush(s*.054,.006,30,'#8a4a3a',.16);
    if(shut){ln(f?4.6:4,lid,()=>{g.moveTo(cx-I*ew*.92,ey+3);g.quadraticCurveTo(cx,ey+eh*.62+3,cx+I*ew,ey+1)});if(f)for(const k of [.55,.8,1])ln(2.4,lid,()=>{g.moveTo(cx+I*ew*k,ey+eh*.5*(1-k)+3);g.lineTo(cx+I*(ew*k+5),ey+eh*.5*(1-k)+9)})}
    else{
      const E=()=>{g.beginPath();g.moveTo(cx-I*ew*.92,ey+eh*.32);g.bezierCurveTo(cx-I*ew*.62,ey-eh*1.02,cx+I*ew*.5,ey-eh*1.22,cx+I*ew,ey-eh*.1);g.bezierCurveTo(cx+I*ew*.72,ey+eh*.95,cx-I*ew*.45,ey+eh*1.02,cx-I*ew*.92,ey+eh*.32);g.closePath()};
      g.save();E();g.fillStyle='#fcfaf6';g.fill();g.clip();
      const ic=o.eye||'#5a4636',ix=cx-I*1.5,iy=ey-eh*.03,rx=f?14.5:12.2,ry=f?19.5:14.5,q=g.createLinearGradient(0,iy-ry,0,iy+ry);q.addColorStop(0,dk(ic,.62));q.addColorStop(.45,ic);q.addColorStop(1,lt(ic,.45));
      g.fillStyle=dk(ic,.72);g.beginPath();g.ellipse(ix,iy,rx+1.6,ry+1.6,0,0,7);g.fill();g.fillStyle=q;g.beginPath();g.ellipse(ix,iy,rx,ry,0,0,7);g.fill();
      for(let i=0;i<16;i++){const a=i/16*6.283;ln(1,'rgba(255,255,255,.13)',()=>{g.moveTo(ix+Math.cos(a)*rx*.45,iy+Math.sin(a)*ry*.45);g.lineTo(ix+Math.cos(a)*rx*.92,iy+Math.sin(a)*ry*.92)})}
      g.fillStyle='#120c12';g.beginPath();g.ellipse(ix,iy+.5,rx*.46,ry*.48,0,0,7);g.fill();
      const sh=g.createLinearGradient(0,ey-eh*1.05,0,ey-eh*.1);sh.addColorStop(0,'rgba(50,30,50,.62)');sh.addColorStop(1,'rgba(50,30,50,0)');g.fillStyle=sh;g.fillRect(cx-40,ey-eh*1.2,80,eh*1.2);
      g.fillStyle='#ffffff';g.beginPath();g.ellipse(ix-4,iy-ry*.42,f?4.6:3.4,f?5.6:4,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(ix+4.5,iy+ry*.46,f?2.5:1.8,0,7);g.fill();g.restore();
      ln(f?5.4:4.4,lid,()=>{g.moveTo(cx-I*ew*.94,ey+eh*.3);g.bezierCurveTo(cx-I*ew*.62,ey-eh*1.04,cx+I*ew*.5,ey-eh*1.24,cx+I*ew*1.03,ey-eh*.1)});
      if(f){ln(3.4,lid,()=>{g.moveTo(cx+I*ew*.98,ey-eh*.16);g.lineTo(cx+I*(ew+8),ey-eh*.5)});ln(2.4,lid,()=>{g.moveTo(cx+I*ew*.84,ey-eh*.5);g.lineTo(cx+I*(ew+4),ey-eh*.86)})}
      ln(1.6,mixC(sk,'#4a2420',.6),()=>{g.moveTo(cx-I*ew*.6,ey+eh*.72);g.quadraticCurveTo(cx+I*ew*.2,ey+eh*1.08,cx+I*ew*.9,ey+eh*.18)});
      ln(1.7,mixC(sk,'#5a2a20',.5),()=>{g.moveTo(cx-I*ew*.7,ey-eh*.9-3);g.quadraticCurveTo(cx+I*ew*.1,ey-eh*1.3-5,cx+I*ew*.98,ey-eh*.55-3)});
    }
    // 눈썹
    const by=ey-eh-(f?15:12),bw=f?21:24,bt=f?3.6:old?6.4:6,bc=old?mixC(hc,'#8a8680',.4):dk(hc,.28);g.fillStyle=bc;g.beginPath();g.moveTo(cx-I*bw*.86,by+4);g.quadraticCurveTo(cx+I*bw*.1,by-bt-3.5,cx+I*bw*1.08,by+2.5);g.quadraticCurveTo(cx+I*bw*.1,by-bt*.1,cx-I*bw*.84,by+4+bt*.85);g.closePath();g.fill();
    if(old){for(const d of [0,1])ln(1.5,mixC(sk,'#5a2a1a',.42),()=>{g.moveTo(cx+I*(ew+5),ey-2+d*7);g.lineTo(cx+I*(ew+15),ey-7+d*13)});ln(1.6,mixC(sk,'#5a2a1a',.36),()=>{g.moveTo(cx-I*ew*.8,ey+eh+5);g.quadraticCurveTo(cx+I*4,ey+eh+11,cx+I*ew,ey+eh+3)});ln(2,mixC(sk,'#5a2a1a',.36),()=>{g.moveTo(px(s*.026),py(-.05));g.quadraticCurveTo(px(s*.05),py(-.066),px(s*.05),py(-.092))})}
  }
  // 코 그늘과 콧방울
  blush(.012,-.05,12,'#a0502e',.3);ln(1.8,mixC(sk,'#6a2a1a',.5),()=>{g.moveTo(px(-.0095),py(-.0535));g.quadraticCurveTo(px(0),py(-.0595),px(.0095),py(-.0535))});
  // 입
  const my=py(-.0855),lc=f?'#b0463f':'#8a4236';
  if(fr<2){ln(f?2.6:3,lc,()=>{g.moveTo(px(-.021),my-1.5);g.quadraticCurveTo(px(0),my+5,px(.021),my-2.5)});if(f)blush(0,-.092,14,'#d8605a',.42);else ln(1.5,mixC(sk,'#6a2a1a',.3),()=>{g.moveTo(px(-.009),my+11);g.quadraticCurveTo(px(0),my+14,px(.009),my+11)})}
  else{const w=fr===2?.017:.0105,h=fr===2?.0135:.016;g.save();g.beginPath();g.moveTo(px(-w),my-3);g.quadraticCurveTo(px(0),my-7,px(w),my-3);g.quadraticCurveTo(px(w*.95),my-3+h/FCS*330,px(0),my-3+h/FCS*330);g.quadraticCurveTo(px(-w*.95),my-3+h/FCS*330,px(-w),my-3);g.closePath();g.fillStyle='#5a1c20';g.fill();g.clip();g.fillStyle='#fbf4ee';g.fillRect(px(-w),my-9,px(w)-px(-w),8);g.fillStyle='#d0686a';g.beginPath();g.ellipse(px(0),my+h/FCS*300,px(w*.8)-128,8,0,0,7);g.fill();g.restore();ln(2,lc,()=>{g.moveTo(px(-w),my-3);g.quadraticCurveTo(px(0),my-7,px(w),my-3)})}
  if(has('freck'))for(let i=0;i<16;i++){g.fillStyle='rgba(150,80,40,.5)';g.beginPath();g.arc(px((i%2?1:-1)*(.03+hash(i,1,100)*.06)),py(-.035-hash(i,2,100)*.03),1.5,0,7);g.fill()}
  if(has('soot')){blush(-.085,-.045,22,'#2a211c',.62);blush(-.066,-.036,13,'#2a211c',.5);blush(.045,-.115,15,'#2a211c',.5);blush(.03,.085,15,'#2a211c',.42)}
}
const faceT={};
function faceTex(look,o,X){if(faceT[look])return faceT[look];const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  for(let i=0;i<4;i++){g.save();g.beginPath();g.rect((i%2)*256,(i>>1)*256,256,256);g.clip();g.translate((i%2)*256,(i>>1)*256);drawFace(g,o,i,X);g.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(.5,.5);t.offset.set(0,.5);t.anisotropy=4;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return faceT[look]=t}

/* ---- 옷 겉면에 얹기: 여러 겹 옷 가운데 가장 바깥 면을 찾아 장식을 그 위에 붙인다 ---- */
class Wear{
  constructor(K){this.K=K;this.L=[]}
  lay(k,c,keys,o={}){this.K.loft(k,c,keys,o);this.L.push({...this.K.ev,y0:keys[0][0],y1:keys[keys.length-1][0]});return this}
  pick(a,y){let b=null,m=-1;for(const l of this.L){if(y<l.y0-.003||y>l.y1+.003)continue;const q=l.fit(a);if(q===null)continue;const p=l.at(q,y,0),r=p[0]*p[0]+p[2]*p[2];if(r>m){m=r;b=l}}return b||this.L[0]}
  at(a,y,off=0){const l=this.pick(a,y);return l.at(l.fit(a)??a,clamp(y,l.y0,l.y1),off)}
  // 겉면을 따라 두른 띠나 덧댄 천. sk(a): 방위마다 높이를 다르게
  band(k,c,y0,y1,off=.008,o={}){
    const a0=o.a0??-Math.PI,a1=o.a1??Math.PI,full=a1-a0>6.28,[g0,da,nu]=this.pick((a0+a1)/2,(y0+y1)/2).grid,A=[],V=[],e=Math.min(.06,(a1-a0)*.2),h=y1-y0,e2=Math.min(.008,h*.24),n=Math.max(1,Math.ceil((h-2*e2)/.05));
    if(full){const m=da*nu>6.2?nu:40;for(let i=0;i<=m;i++)A.push([da*nu>6.2?g0+i*da:-Math.PI+i/m*6.2832,1])}
    else{A.push([a0,0],[a0+e,1]);for(let i=Math.ceil((a0+e-g0)/da+.1);g0+i*da<a1-e-da*.1;i++)A.push([g0+i*da,1]);A.push([a1-e,1],[a1,0])}
    V.push([y0,0]);for(let i=0;i<=n;i++)V.push([y0+e2+(h-2*e2)*i/n,1]);V.push([y1,0]);
    this.K.surf(k,c,(u,v)=>{const [a,p]=A[Math.round(u*(A.length-1))],[y,q]=V[Math.round(v*(V.length-1))];return this.at(a,y+(o.sk?o.sk(a):0),off*p*q+.0007)},A.length-1,V.length-1,0,0,0,{uv:[(a1-a0)*.13,h],wrap:full,...o.o});return this}
  // 겉면의 한 점에 소품을 붙인다 (정면 +z가 바깥쪽)
  on(a,y,off,f,rz=0){const p=this.at(a,y,off),u=this.at(a+.06,y,off),v=this.at(a,y+.015,off);_v.set(u[0]-p[0],u[1]-p[1],u[2]-p[2]);_n.set(v[0]-p[0],v[1]-p[1],v[2]-p[2]);_v.cross(_n).normalize();this.K.at(...p,f,{ry:Math.atan2(_v.x,_v.z),rx:-Math.asin(clamp(_v.y,-.6,.6)),rz});return this}
  path(k,c,pts,r,off=.008,o={}){const P=[];for(let i=0;i<pts.length-1;i++)for(let j=0;j<4;j++){const t=j/4;P.push(this.at(lerp(pts[i][0],pts[i+1][0],t),lerp(pts[i][1],pts[i+1][1],t),off))}P.push(this.at(...pts[pts.length-1],off));this.K.tube(k,c,P,r,{n:6,seg:P.length*2,...o});return this}
}
/* ---- 옷과 소품 ---- */
function dress(K,o,has){
  const q=QL.det,top=o.top||'#888888',t2=o.top2||dk(top,.2),pants=o.pants||'#3a3a48',sk=o.skin||'#f2c9a0',W=o.robe?BNW.robe:BNW.torso,w=new Wear(K),nuF=[12,20,30][q],nuP=[16,32,52][q];K.bn=W;
  const T=TK.map(([y,a,b])=>[y,a*(o.f?1-.075*Math.exp(-(((y-.71)/.07)**2)):1),b*(o.f?1-.05*Math.exp(-(((y-.71)/.07)**2)):1),0,o.f?.006*Math.exp(-(((y-.87)/.06)**2)):0]);
  const fold=(s,A=.022)=>(a,y)=>1+A*smooth(1.02,.9,y)*(Math.sin(a*3+s+y*31)*.5+Math.sin(a*5-s*2+y*53)*.32+Math.sin(a*2+s*3-y*70)*.3),grow=(d,y0,y1)=>T.filter(k=>k[0]>=y0&&k[0]<=y1).map(k=>[k[0],k[1]+d,k[2]+d,k[3],k[4]]);
  const btn=(a,y,c=GOLD,off=.006,r=.0078)=>w.on(a,y,off,K=>K.ball('gold',c,r,0,0,0,{n:9,s:[1,1,.55]}));
  const pocket=(a,y,W2,H,c,off=.002)=>w.on(a,y,off,K=>{K.box('cloth',c,W2,H,.008,0,-H/2,0,{b:.003}).box('cloth',dk(c,.14),W2+.005,H*.32,.012,0,H*.24,0,{b:.003}).ball('gold',GOLD,.0045,0,H*.33,.008,{n:7,s:[1,1,.5]})});
  // 1) 바지·치마·로브
  if(o.robe){const pl=(a,y)=>(1+.05*smooth(.64,.05,y)*Math.sin(a*9+Math.sin(y*7)*.5)+.02*smooth(.6,.1,y)*Math.sin(a*4+1.3))*fold(2,.012)(a,y);
    w.lay('cloth',top,[[.045,.192,.172],[.13,.183,.162],[.3,.158,.136],[.46,.135,.113],[.6,.118,.095],...T.slice(3)],{f:pl,nu:nuP});
    w.band('cloth',lt(top,.1),.05,.985,.004,{a0:-.24,a1:.24}).band('cloth',t2,.043,.075,.007).band('cloth',t2,.094,.106,.0055);for(const s of [-1,1])w.band('gold',t2,.05,.985,.0062,{a0:s*.262-.022,a1:s*.262+.022});
    if(!has('cloakG')&&!has('lantern')){K.bn=BI.chest;w.band('cloth',t2,.985,1.052,.012);K.bn=W}}
  else{w.lay('cloth',pants,[[.53,.05,.05],[.565,.109,.09],[.605,.107,.086],[.66,.092,.07]],{nu:nuF});
    if(has('skirt')){const c=has('puff')?t2:pants,pl=(a,y)=>1+.075*smooth(.63,.36,y)*Math.sin(a*11);w.lay('cloth',c,[[.352,.186,.168],[.42,.17,.15],[.52,.14,.118],[.62,.114,.09],[.69,.106,.081]],{f:pl,nu:nuP});w.band('cloth',has('puff')?lt(c,.35):'#ffffff',.35,.372,.006).band('cloth',has('puff')?lt(c,.35):'#ffffff',.384,.392,.005)}
    if(has('petal'))for(let r=0;r<2;r++)for(let i=0;i<9;i++){const a=(i+r*.5)/9*6.283,s=Math.sin(a),c=Math.cos(a);K.lock('leafy',r?top:lt(top,.25),[[s*.09,.7,c*.07],[s*.135,.6,c*.112],[s*.185,.47-r*.04,c*.165],[s*.215,.42-r*.05,c*.195]],.062,.007,{up:[s,.3,c],p:v=>Math.sin((v*.8+.2)*Math.PI)})}
    w.lay('cloth',top,has('jacket')||has('tailcoat')?[[.455,.143,.118],[.53,.134,.11],[.6,.122,.099],...T.slice(3)]:has('skirt')||has('petal')?T.slice(3):[[.5,.131,.108],[.56,.128,.105],[.61,.12,.096],...T.slice(3)],{f:fold(top.length+(o.hair||'x').charCodeAt(1)),nu:nuF})}
  K.bn=BI.chest;K.loft('skin',sk,[[.99,.05,.05],[1.05,.043,.045,0,.002],[1.1,.049,.051,0,.004]],{sub:2});K.bn=W;
  // 2) 겉옷
  if(has('jacket')){w.band('cloth',dk(top,.12),.458,1.0,.0045,{a0:-.02,a1:.24}).band('cloth',t2,.453,.476,.006);for(let i=0;i<6;i++)btn(.11,.505+i*.088);if(!has('armor'))for(const s of [-1,1]){pocket(s*.68,.885,.052,.046,dk(top,.05));pocket(s*.72,.565,.062,.056,dk(top,.05))}
    K.if(1,()=>{for(const s of [-1,1])w.path('cloth',dk(top,.28),[[s*.42,.99],[s*.46,.9],[s*.5,.72],[s*.55,.5]],.0018,.001,{n:4})});
    K.bn=BI.chest;for(const s of [-1,1]){const A0=s>0?.2:-Math.PI,A1=s>0?Math.PI:-.2;K.surf('cloth',t2,(u,v)=>{const a=lerp(A0,A1,u),r=lerp(.058,.071,v)+smooth(0,.4,v)*.004,dn=(1-Math.abs(a)/Math.PI)*.012;return [Math.sin(a)*r*1.04,1.0+v*.07-dn,Math.cos(a)*r+.004]},q?14:8,4,0,0,0,{uv:[.25,.07]});K.surf('cloth',dk(t2,.3),(u,v)=>{const a=lerp(A0,A1,u),r=lerp(.056,.066,v),dn=(1-Math.abs(a)/Math.PI)*.012;return [Math.sin(a)*r*1.04,1.0+v*.07-dn,Math.cos(a)*r+.004]},q?14:8,4,0,0,0,{uv:[.25,.07],inv:1});K.tube('cloth',lt(t2,.12),Array.from({length:7},(_,i)=>{const a=lerp(A0,A1,i/6);return [Math.sin(a)*.0725,1.07-(1-Math.abs(a)/Math.PI)*.012,Math.cos(a)*.0705+.004]}),.0036,{n:6})}K.bn=W}
  if(has('collar')){K.bn=BI.chest;K.torus('glowN','#7fe8c8',.077,.0036,0,1.032,.004,{rx:Math.PI/2+.1,n:30,s:[1.02,1,1]});K.bn=W}
  if(has('labcoat')){const cl='#f2f5f6',g=.34;w.lay('sheet',cl,[[.27,.168,.15],[.38,.16,.14],[.5,.145,.123],[.62,.128,.104],[.72,.117,.092],[.82,.125,.096],[.92,.138,.102],[.985,.113,.082],[1.035,.066,.064]],{a0:g,a1:2*Math.PI-g,f:(a,y)=>1+.03*smooth(.7,.27,y)*Math.sin(a*7)+.012*Math.sin(a*3+y*40),nu:nuF});
    for(const s of [-1,1]){K.surf('sheet',lt(cl,.4),(u,v)=>{const y=lerp(.72,1.045,v),a=s*lerp(.345,.36+.42*Math.sin(Math.min(1,v*1.2)*Math.PI),u);return w.at(a,y,.004+.007*Math.sin(u*Math.PI*.6))},5,12,0,0,0,{uv:[.07,.32],inv:s<0});pocket(s*.95,.58,.068,.072,dk(cl,.04))}
    pocket(.72,.87,.046,.046,dk(cl,.04));K.if(1,()=>w.on(.72,.885,.008,K=>K.cyl('paint','#c0392b',.0038,.0038,.045,-.01,-.012,0,{n:7}).cyl('paint','#2f5fbf',.0038,.0038,.045,.004,-.012,0,{n:7}).box('metal','#d8dee2',.003,.02,.004,-.01,.012,.005,{b:0})));
    K.loft('cloth',t2,[[.79,.013,.005,0,.09],[.9,.018,.006,0,.099],[.985,.009,.006,0,.076]],{a0:-1.57,a1:1.57,nu:6});K.ball('cloth',dk(t2,.1),.012,0,.992,.076,{n:9});K.if(1,()=>{for(let i=0;i<3;i++)btn(-.5,.66+i*.06,'#c8d0d4',.004)});w.on(-.72,.9,.006,K=>K.box('paint','#ffffff',.05,.03,.004,0,-.015,0,{b:.001}).box('paint','#2f8f86',.05,.008,.005,0,.007,0,{b:0}).box('paint','#8a949a',.03,.003,.005,0,-.005,0,{b:0}))}
  if(has('vest')){const c='#7a4e2d';w.lay('leather',c,grow(.01,.55,.99),{a0:.17,a1:2*Math.PI-.17,f:fold(4,.01),nu:nuF});for(const s of [-1,1]){K.surf('leather',lt(c,.14),(u,v)=>w.at(s*lerp(.175,.2+.38*Math.sin(Math.min(1,v*1.15)*Math.PI),u),lerp(.77,.985,v),.003+.005*u),5,8,0,0,0,{uv:[.06,.22],inv:s<0});for(let i=0;i<4;i++)btn(s*.24,.6+i*.05);pocket(s*.75,.7,.05,.042,dk(c,.1))}
    K.if(1,()=>w.path('gold',GOLD,[[.3,.7],[.45,.675],[.62,.695]],.0026,.012,{n:5}))}
  if(has('vest2')){w.band('cloth','#7a1f3d',.6,.965,.005,{a0:-.95,a1:.95});K.loft('cloth','#efe6d2',[[.84,.016,.004,0,.099],[.92,.032,.004,0,.1],[.985,.03,.004,0,.079]],{a0:-1.57,a1:1.57,nu:6});for(let i=0;i<4;i++)btn(.04,.63+i*.05,GOLD,.009);K.ball('cloth','#7a1f3d',.012,0,.997,.076,{n:9});for(const s of [-1,1])K.ball('cloth','#8a2846',.02,s*.022,.997,.072,{n:10,s:[1.25,.75,.5]})}
  if(has('tailcoat')){w.lay('sheet',top,[[.36,.15,.142],[.5,.142,.12],[.6,.127,.102],[.7,.115,.09],[.82,.127,.097],[.92,.139,.101],[.985,.112,.081]],{a0:.62,a1:2*Math.PI-.62,nu:nuF});for(const s of [-1,1]){K.surf('sheet',dk(top,.3),(u,v)=>w.at(s*lerp(.625,.64+.34*Math.sin(v*Math.PI),u),lerp(.66,.98,v),.003+.005*u),5,9,0,0,0,{uv:[.06,.3],inv:s<0});for(let i=0;i<3;i++)btn(s*.78,.62+i*.05)}w.path('gold',GOLD,[[-.55,.7],[-.2,.675],[.2,.68],[.55,.71]],.0026,.012,{n:5})}
  if(has('hazard')){w.lay('cloth','#f2c230',grow(.011,.55,1.0),{f:fold(3,.012),nu:nuF});w.band('metal','#eef3f5',.66,.688,.004).band('metal','#eef3f5',.8,.828,.004);for(const s of [-1,1])w.band('metal','#eef3f5',.828,.975,.0036,{a0:s*.55-.11,a1:s*.55+.11}).band('metal','#eef3f5',.828,.975,.0036,{a0:s*2.6-.11,a1:s*2.6+.11});w.band('cloth','#3a3a34',.56,.985,.004,{a0:-.05,a1:.05});w.on(-.62,.755,.003,K=>K.box('paint','#d8402f',.03,.022,.004,0,0,0,{b:.002}))}
  if(has('armor')){w.lay('metal','#d8a84e',grow(.011,.67,.99),{f:(a,y)=>1+.02*Math.cos(a*2)-.012*Math.exp(-((a/.09)**2)),nu:nuF});for(let r=0;r<3;r++)for(let i=0;i<11;i++){const a=(i+r%2*.5)/11*6.283;w.on(a,.635-r*.046,.005+r*.004,K=>K.box('leather',r%2?'#8a5a2c':'#9c6a36',.062,.058,.009,0,-.045,0).ball('gold',GOLD,.004,0,-.034,.006,{n:6}))}w.band('gold','#f0cc70',.672,.688,.006).band('gold','#f0cc70',.955,.97,.006).on(0,.84,.008,K=>K.torus('gold','#f0cc70',.032,.005,0,0,0,{n:22}).ball('gem','#2fd0bc',.02,0,0,0,{n:14,s:[1,1,.5]}));
    for(const s of [-1,1]){K.bn=BNW.arm(s);K.at(s*(SX+.002),.99,0,K=>{for(let i=0;i<3;i++)K.dome('metal',i%2?'#c8943e':'#d8a84e',.066-i*.004,.045,0,-.012-i*.026,0,{n:18})},{rz:-s*.42});K.bn=W}}
  if(has('plate')){const c='#f1f4f6';w.lay('marble',c,grow(.018,.7,1.005),{f:(a,y)=>1+.06*Math.max(0,Math.cos(a))**3*smooth(.72,.88,y)*smooth(1.0,.92,y),nu:nuF});for(let r=0;r<3;r++)w.lay('marble',r%2?'#dfe5e9':c,[[.555-r*.055,.13+r*.012,.107+r*.012],[.6-r*.055,.131+r*.01,.108+r*.01],[.7-r*.055,.122+r*.012,.096+r*.012]],{f:a=>1+.02*Math.abs(Math.sin(a*2)),nu:nuF});w.band('gold',GOLD,.7,.718,.006).band('gold',GOLD,.975,.99,.006);for(const s of [-1,1])w.path('gold',GOLD,[[s*.95,.72],[s*.7,.8],[s*.6,.9],[s*.75,.98]],.004,.003,{n:6})}
  // 3) 앞치마·띠·허리띠
  if(has('apron')||has('apronW')){const c=has('apron')?'#f1e4c8':'#ffffff',c2=dk(c,.13),b=has('apron')?.385:.47,am=has('apron')?1.05:1.0;w.band('cloth',c,b,.672,.006,{a0:-am,a1:am}).band('cloth',c,.67,.9,.006,{a0:-.6,a1:.6}).band('cloth',c2,.895,.908,.008,{a0:-.58,a1:.58}).band(has('apron')?'leather':'cloth',has('apron')?'#7a5a3a':c2,.655,.683,.0105);
    for(const s of [-1,1])w.path('cloth',c2,[[s*.52,.9],[s*.62,.97],[s*1.2,1.0]],.0075,.004);K.ball('cloth',c2,.017,0,.67,-.1,{n:9});for(const s of [-1,1])K.lock('cloth',c2,[[0,.672,-.1],[s*.03,.62,-.128],[s*.045,.53,-.15]],.018,.005,{up:[0,0,-1],p:v=>.6+v*.4});
    if(has('apron'))w.on(0,.56,.007,K=>{K.box('cloth',c2,.13,.07,.012,0,-.052,0,{b:.004}).box('cloth',dk(c,.24),.134,.01,.014,0,.012,0,{b:.002});['#f2d02e','#3fa34d','#2f6fc4'].forEach((h,i)=>K.cyl('gem',h,.0105,.0105,.05,-.038+i*.038,-.022,.004,{n:10}).cyl('glass','#eaf6ff',.0125,.0125,.075,-.038+i*.038,-.024,.004,{n:10}).cyl('wood','#c9a06a',.0095,.0095,.013,-.038+i*.038,.048,.004,{n:8}))}).on(.42,.82,.008,K=>K.ball('paint','#b07aff',.014,0,0,0,{n:9,s:[1.3,1,.2]}).ball('paint','#5fd0a0',.009,.018,-.02,0,{n:8,s:[1,1.2,.2]}));
    else for(let i=0;i<4;i++)for(const s of [-1,1])btn(s*.3,.73+i*.05,'#d8d4ca',.009)}
  if(has('apronS')){const c='#efe2c4';w.band('cloth',c,.455,.672,.0095,{a0:-.95,a1:.95}).band('cloth',dk(c,.16),.655,.688,.0125);K.ball('cloth',dk(c,.16),.019,0,.672,-.106,{n:9});for(const s of [-1,1])K.lock('cloth',dk(c,.16),[[0,.672,-.105],[s*.03,.61,-.135],[s*.045,.52,-.145]],.018,.005,{up:[0,0,-1],p:v=>.6+v*.4});pocket(.42,.565,.07,.058,dk(c,.07),.012)}
  if(has('sashB')){w.band('cloth','#2a4d9b',.642,.712,.011).band('gold',GOLD,.645,.652,.0135).band('gold',GOLD,.702,.709,.0135);const p=w.at(.8,.675,.02);K.ball('cloth','#2a4d9b',.021,...p,{n:10});for(const s of [0,1])K.lock('cloth',s?'#23418a':'#2f57ae',[p,[p[0]+.01+s*.02,.59,p[2]+.025],[p[0]+.015+s*.03,.47,p[2]+.055]],.024,.006,{p:v=>.55+v*.45})}
  if(has('sashG')){const y=a=>Math.sin(a+.3)*.145;w.band('gold',GOLD,.812,.846,.0085,{sk:y}).band('cloth','#fff4d0',.8265,.8315,.0105,{sk:y});w.on(-.72,.77,.014,K=>K.torus('gold','#f2cf78',.019,.0045,0,0,0,{n:18}).ball('gem','#e23c4a',.015,0,0,0,{n:12,s:[1,1,.5]}))}
  if(has('belt')){w.band('leather','#6b4a2b',.628,.668,.0115).on(0,.648,.012,K=>K.box('gold',GOLD,.046,.04,.008,0,-.02,0,{b:.003}).box('dark','#2a1c10',.026,.022,.01,0,-.011,0,{b:.001}).box('gold','#f0cc70',.005,.03,.011,.004,-.015,0,{b:0}));for(const [a,b] of [[.98,.05],[-1.02,.046],[2.35,.05],[-2.3,.046]])w.on(a,.648,.014,K=>K.box('leather','#5a3d22',b,.058,.03,0,-.05,.006,{b:.007}).box('leather','#7a5432',b+.006,.026,.034,0,-.012,.006,{b:.006}).ball('gold',GOLD,.005,0,-.006,.024,{n:7}))}
  if(has('rbelt')){w.band('leather','#6b4a2b',.652,.68,.0095);for(let i=0;i<14;i++)w.on(i/14*6.283+.22,.652,.018,K=>K.ball('gem',RAIN[i%8],.0135,0,-.016,0,{n:10}).cyl('glass','#eaf6ff',.0065,.0065,.024,0,-.01,0,{n:8}).cyl('wood','#d8b27a',.006,.006,.01,0,.013,0,{n:7}))}
  if(has('keycard')){for(const s of [-1,1])w.path('cloth','#c9a227',[[s*.85,1.0],[s*.42,.93],[s*.14,.83],[s*.02,.785]],.0034,.009,{n:5});w.on(0,.74,.013,K=>K.box('gold','#f2d27a',.05,.066,.006,0,-.035,0,{b:.003}).box('glow','#58e0d0',.034,.012,.004,0,.008,.003,{b:0}).box('paint','#2f3e46',.034,.022,.004,0,-.025,.003,{b:0}).ball('metal','#c9d0d4',.007,0,.036,0,{n:7}))}
  if(has('neck')){K.bn=BI.chest;for(let i=0;i<11;i++){const a=(i-5)*.25;K.ball(i%2?'gem':'gold',i%2?'#4fd0c0':GOLD,i===5?.014:.0095,Math.sin(a)*.09,1.0-Math.cos(a)*.03,Math.cos(a)*.084,{n:9})}K.bn=W}
  if(has('cross'))w.on(0,.85,.009,K=>K.box('glow','#38d088',.019,.1,.006,0,-.055,0,{b:.002}).box('glow','#38d088',.06,.019,.006,0,-.001,0,{b:.002}).torus('gold',GOLD,.061,.0052,0,0,0,{n:30}));
  if(has('satchel')){w.path('leather','#6b4a2b',[[-1.15,.995],[-.6,.93],[.1,.82],[.8,.71],[1.45,.64]],.0085,.009).path('leather','#6b4a2b',[[-1.15,.995],[-1.9,.97],[-2.7,.86],[-3.7,.74],[-4.6,.64]],.0085,.009);K.bn=(x,y)=>[BI.hip,.65,BI.thP,.35];K.at(.162,.53,0,K=>{K.box('leather','#7a5432',.05,.105,.125,0,-.03,0,{b:.012}).box('leather','#8f6540',.056,.058,.131,.002,.024,0,{b:.01}).box('gold',GOLD,.008,.022,.018,.03,.014,0,{b:.002}).cyl('gem','#9fe6c0',.012,.012,.05,0,.06,.035,{n:9}).cyl('wood','#d8b27a',.01,.01,.012,0,.11,.035,{n:8}).cyl('paint','#f4ecd8',.014,.014,.07,0,.055,-.03,{n:9})},{rz:-.1});K.bn=W}
  if(has('scarf')){K.bn=BI.chest;for(let i=0;i<3;i++)K.torus('cloth',i%2?'#c8642a':'#e07a2f',.074-i*.006,.021,0,1.0+i*.024,.004,{rx:Math.PI/2-.12+i*.1,ry:i*.1,n:28,m2:10});for(const s of [0,1])K.lock('cloth',s?'#c8642a':'#e07a2f',[[.045,1.0,.075],[.055+s*.014,.92,.118],[.05+s*.03,.79,.122]],.03,.008,{p:v=>.65+v*.35});K.bn=W}
  if(has('epau'))for(const s of [-1,1]){K.bn=BNW.arm(s);K.at(s*(SX-.004),1.0,0,K=>{K.ball('gold',GOLD,.048,0,0,0,{n:16,s:[1,.32,1]});for(let i=0;i<16;i++){const a=i/16*6.283;K.cyl('gold',dk(GOLD,.12),.005,.004,.032,Math.cos(a)*.045,-.034,Math.sin(a)*.045,{n:5})}},{rz:-s*.34});K.bn=W}
  if(has('pack')){K.bn=BI.chest;K.at(0,.83,-.15,K=>{K.box('leather','#5a3f2a',.2,.2,.1,0,-.14,0,{b:.025}).cyl('cloth','#8a2f48',.045,.045,.26,0,-.025,0,{n:16,rz:Math.PI/2}).torus('cloth','#a84460',.046,.004,-.1,.105,0,{ry:Math.PI/2,n:16}).torus('cloth','#a84460',.046,.004,.1,.105,0,{ry:Math.PI/2,n:16}).box('leather','#4a3322',.12,.08,.03,0,-.12,-.06,{b:.01});for(const s of [-1,1])K.box('leather','#3a281a',.016,.21,.108,s*.05,-.145,0,{b:.004}).ball('gold',GOLD,.008,s*.05,-.03,-.056,{n:7});for(const s of [-1,1])w.path('leather','#3a281a',[[s*2.5,.92],[s*1.75,1.0],[s*.75,.96],[s*.62,.86],[s*1.0,.74]],.009,.008);K.lathe('gem','#7fd0c0',[[.02,0],[.028,.012],[.024,.04],[.009,.052],[.009,.066]],.118,-.09,.02,{n:12}).cyl('wood','#d8b27a',.008,.008,.012,.118,-.026,.02,{n:7}).lathe('gem','#e0a04a',[[.016,0],[.022,.01],[.018,.03],[.007,.04],[.007,.052]],-.115,-.08,.02,{n:12})});K.bn=W}
  if(has('wrenchB')){K.bn=BI.chest;K.at(0,.84,-.118,K=>wrench(K,1.35),{rz:.75});K.bn=W}
  if(has('cape')||has('cloakG')){const c=has('cape')?'#dfe5ea':'#165c58',c2=has('cape')?'#8a96a0':'#8a2f48',nu=q>1?44:22;K.bn=BNW.cape;const f=(u,v,k)=>{const y=lerp(.07,1.01,v),a=lerp(1.15,2*Math.PI-1.15,u),w2=lerp(1,.62,v),fl=Math.sin(a*8)*.018*(1-v*.8),r=(.19*w2+.028+fl-k)*(1+.1*(1-v));return [Math.sin(a)*r*1.12,y,Math.cos(a)*r-.028-(1-v)*.05]};K.surf('cloth',c,(u,v)=>f(u,v,0),nu,12,0,0,0,{uv:[.9,.95]}).surf('cloth',c2,(u,v)=>f(u,v,.006),nu,12,0,0,0,{uv:[.9,.95],inv:1});for(const e of [0,1])K.tube('gold',GOLD,[0,.2,.4,.6,.8,1].map(v=>f(e,v,.003)),.007,{n:7,seg:20});K.tube('gold',GOLD,Array.from({length:nu+1},(_,i)=>f(i/nu,0,.003)),.007,{n:7,seg:nu*2});K.bn=BI.chest;
    if(has('cloakG'))for(let i=0;i<17;i++){const a=i/17*6.283;K.ball('cloth',i%3?'#fffaf0':'#e8dcc8',.027,Math.sin(a)*.104,1.0+Math.cos(a)*-.012,Math.cos(a)*.086,{n:10})}else K.torus('gold',GOLD,.088,.011,0,1.012,0,{rx:Math.PI/2,n:30,s:[1.15,.95,1]});K.bn=W}
  if(has('wings')){K.bn=BNW.cape;for(const s of [-1,1])for(const [a,l,b] of [[.75,.36,.1],[-.15,.26,.075]]){const dx=Math.cos(a)*s,dy=Math.sin(a);K.surf('glass','#d8f6ff',(u,v)=>{const t=v*l,k=Math.sin(Math.min(1,v*.92+.08)*Math.PI)*b,z=-.1-t*.35;return [dx*t-dy*(u-.5)*2*k*s,.92+dy*t+Math.cos(a)*(u-.5)*2*k,z]},6,10);for(const e of [0,.5,1])K.tube('glowN',e===.5?'#9fe8f0':'#d8fbff',Array.from({length:9},(_,i)=>{const v=i/8,t=v*l,k=Math.sin(Math.min(1,v*.92+.08)*Math.PI)*b;return [dx*t-dy*(e-.5)*2*k*s,.92+dy*t+Math.cos(a)*(e-.5)*2*k,-.1-t*.35]}),e===.5?.002:.0032,{n:5})}K.bn=W}
  if(has('maskN')){K.bn=BI.chest;K.at(0,.95,.125,K=>K.ball('paint','#46545e',.042,0,0,0,{n:16,s:[1.1,.85,.6]}).cyl('metal','#7a868e',.02,.022,.022,-.03,-.012,.012,{rx:Math.PI/2,ry:-.5,n:14}).cyl('metal','#7a868e',.02,.022,.022,.03,-.012,.012,{rx:Math.PI/2,ry:.5,n:14}));for(const s of [-1,1])w.path('leather','#2c343a',[[s*.3,.95],[s*.8,.99],[s*1.4,1.0]],.004,.006);K.bn=W}
}
// 스패너: 손잡이 가운데가 원점, 위로 뻗는다
const wrench=(K,s=1)=>K.at(0,0,0,K=>{K.box('metal','#9aa4ac',.02,.2,.011,0,-.1,0).box('metal','#7e8890',.01,.15,.014,0,-.075,0);K.ext('metal','#aab4bc',[[-.036,.0],[-.016,-.022],[.016,-.022],[.036,.0],[.036,.036],[.014,.05],[.014,.018],[-.014,.018],[-.014,.05],[-.036,.036]],.016,0,.118,0,{bv:.002}).torus('metal','#aab4bc',.018,.008,0,-.118,0,{n:16})},{s});
/* 손에 드는 물건: 원점은 손아귀, 위가 +y */
const ITEMS={
  staff(K){K.tube('wood','#7a5230',[[0,-.56,0],[.004,-.2,.004],[-.004,.25,0],[.012,.62,0]],.0135,{n:9,seg:18});K.if(1,K=>{for(let i=0;i<4;i++)K.torus('leather','#4a3020',.016,.004,0,-.03+i*.018,0,{rx:Math.PI/2,n:12})});for(let i=0;i<3;i++){const a=i*2.094;K.lock('bark','#6a4426',[[.012,.6,0],[.012+Math.cos(a)*.055,.68,Math.sin(a)*.055],[.012+Math.cos(a)*.035,.76,Math.sin(a)*.035]],.012,.012,{p:v=>1-v*.6})}K.ball('glowN','#9fe0d0',.034,.012,.7,0,{n:14})},
  spear(K){K.cyl('wood','#7a5230',.011,.011,1.5,0,-.6,0,{n:9}).cyl('gold',GOLD,.016,.02,.05,0,.88,0,{n:12}).ext('metal','#e6edf1',[[0,.2],[-.034,.07],[-.012,0],[.012,0],[.034,.07]],.01,0,.92,0,{bv:.003});for(const s of [0,1,2])K.lock('cloth','#c0392b',[[0,.89,0],[.02*(s-1),.85,.02],[.03*(s-1),.79,.025]],.011,.004,{});K.ball('gold',GOLD,.016,0,-.6,0,{n:9})},
  pick(K){K.cyl('wood','#8a6238',.013,.0155,.95,0,-.5,0,{n:9}).box('metal','#5a6068',.03,.05,.05,0,.41,0);for(const s of [-1,1])K.lock('metal','#8a949c',[[0,.435,s*.01],[0,.43,s*.1],[0,.375,s*.2]],.021,.019,{up:[0,1,0],p:v=>1-v*.9,nu:8})},
  lantern(K){K.torus('metal',IRON,.022,.0042,0,-.03,0,{n:16}).lathe('metal',IRON,[[.045,0],[.03,.02],[.008,.034]],0,-.09,0,{n:8}).cyl('lamp','#ffb95a',.026,.03,.07,0,-.162,0,{n:12}).cyl('glass','#fff0d0',.036,.036,.076,0,-.166,0,{n:8}).cyl('metal',IRON,.044,.04,.014,0,-.18,0,{n:8});for(let i=0;i<4;i++){const a=i*1.571+.785;K.cyl('metal',IRON,.0035,.0035,.08,Math.cos(a)*.038,-.168,Math.sin(a)*.038,{n:5})}},
  paper(K){K.at(0,.02,.06,K=>{K.surf('sheet','#f2ead6',(u,v)=>[(u-.5)*.16,(v-.5)*.13,Math.cos((u-.5)*3)*.012],10,2);K.if(1,K=>{K.box('paint','#3a342c',.12,.014,.003,0,.036,.013,{b:0});for(let i=0;i<5;i++)K.box('paint','#8a8272',.055,.004,.003,i<3?-.035:.035,.02-(i%3)*.014,.013,{b:0})})},{rx:-.5})},
  tablet(K){K.at(.03,.03,.075,K=>K.box('metal','#5a666e',.13,.012,.1,0,0,0,{b:.004}).box('glow','#58d0e0',.108,.003,.078,0,.011,0,{b:0}).box('paint','#0f3a44',.09,.002,.005,0,.0145,-.02,{b:0}).box('paint','#0f3a44',.06,.002,.005,-.012,.0145,-.004,{b:0}).box('paint','#0f3a44',.075,.002,.005,-.006,.0145,.012,{b:0}),{rx:.62})},
  ladle(K){K.cyl('metal','#c9d0d4',.006,.006,.3,0,-.03,0,{n:8}).at(0,-.045,.022,K=>K.surf('sheet','#c9d0d4',(u,v)=>{const a=u*6.283,b=-v*1.5708;return [Math.sin(a)*Math.cos(b)*.036,Math.sin(b)*.03,Math.cos(a)*Math.cos(b)*.036]},14,6,0,0,0,{wrap:1}))},
  apple(K){K.lathe('paint','#d8392c',[[.004,-.024],[.02,-.027],[.034,-.008],[.036,.01],[.026,.028],[.006,.022]],0,.02,.035,{n:18}).cyl('wood','#5a3a20',.003,.002,.02,0,.042,.035,{n:5}).lock('leafy','#5f9a3c',[[0,.055,.035],[.016,.066,.035],[.032,.06,.035]],.01,.003,{})},
  wrench:K=>K.at(0,.05,0,K=>wrench(K,1.15))
};

/* ---- 조립 ---- */
const charG={};
function charGeo(look,det=QL.det){
  const id=look+det;if(charG[id])return charG[id];const Q0=QL;QL={...QL,det};try{return charG[id]=makeChar(look)}finally{QL=Q0}
}
function makeChar(look){
  const o=LOOKS[look]||LOOKS.cit1,X=o.x||[],has=k=>X.includes(k),q=QL.det,sk=o.skin||'#f2c9a0',top=o.top||'#888888',t2=o.top2||dk(top,.2),pants=o.robe?dk(top,.45):o.pants||'#3a3a48',shoe=o.shoe||'#2a2228',coat=has('labcoat')?'#f2f5f6':has('hazard')?'#3a4a58':top;
  jawT=o.f?.3:o.old?.2:.23;jawE=o.f?.66:o.old?.58:.61;hatOn=0;
  const K=new Kit();K.ao=0;K.solid=1;K.bn=BI.chest;dress(K,o,has);
  const item=Object.keys(ITEMS).find(has),hel=o.hat==='helm',hood=o.hat==='hood';
  for(const s of [-1,1]){
    // 팔
    const x=s*SX,pl=has('plate'),W=BNW.arm(s);K.bn=W;const sl=has('vest')?.735:.66,f=wrk(s*2+1,.035);
    K.loft('cloth',pl?'#cfd6db':coat,o.bell?[[.63,.064,.066,x],[.69,.056,.058,x],[.78,.042,.045,x],[.88,.041,.047,x],[.945,.042,.049,x-s*.003],[.985,.036,.045,x-s*.013],[1.008,.016,.024,x-s*.028]]:[[sl,.032,.034,x],[sl+.05,.0345,.0365,x],[.8,.037,.04,x],[.88,.04,.046,x],[.945,.042,.049,x-s*.003],[.985,.036,.045,x-s*.013],[1.008,.016,.024,x-s*.028]],{f});
    if(has('puff')){K.ball('cloth',lt(top,.12),.068,x,.955,0,{n:18,s:[1,.95,1.05]}).torus('cloth',t2,.05,.009,x,.897,0,{rx:Math.PI/2,n:20})}
    const cy=o.bell?.622:sl-.012;K.loft('cloth',has('labcoat')?'#dfe6e9':t2,o.bell?[[cy,.066,.068,x],[cy+.012,.069,.071,x],[cy+.03,.064,.066,x]]:[[cy,.037,.039,x],[cy+.012,.0405,.0425,x],[cy+.036,.04,.042,x]],{sub:1});
    if(has('vest'))K.loft('skin',sk,[[.63,.022,.024,x],[.68,.027,.029,x],[.74,.031,.033,x]]);
    if(pl){K.loft('marble','#f4f6f8',[[.655,.042,.045,x],[.7,.046,.05,x],[.775,.041,.045,x]],{sub:2});K.torus('gold',GOLD,.044,.006,x,.775,0,{rx:Math.PI/2,n:20});K.at(x,.98,0,K=>{for(let i=0;i<3;i++)K.dome('marble',i%2?'#dfe5e9':'#f8fafb',.088-i*.006,.062,0,-.012-i*.03,0,{n:22}).torus('gold',GOLD,.087-i*.006,.005,0,-.01-i*.03,0,{rx:Math.PI/2,n:24})},{rz:-s*.34})}
    // 손: 손바닥, 네 손가락, 엄지. 물건을 쥔 손은 손가락을 감는다
    const gl=has('glove')||pl,hc=pl?'#aab4bc':gl?'#6a4628':sk,hm=pl?'metal':gl?'leather':'skin',B=s<0?BI.haN:BI.haP,grip=item&&s<0;K.bn=B;
    K.loft(hm,hc,[[.578,.011,.021,x,.002],[.592,.0145,.026,x,.002],[.615,.0165,.0285,x,.001],[.64,.018,.022,x],[.66,.02,.021,x]],{sub:q>1?2:1,nu:q>1?14:9});if(gl)K.loft(hm,lt(hc,.12),[[.64,.026,.028,x],[.655,.031,.033,x],[.69,.036,.038,x]],{sub:1});
    if(q)for(let i=0;i<4;i++){const z=-.0185+i*.0128,l=[.036,.044,.047,.042][i];grip?K.lock(hm,hc,[[x-s*.002,.586,z],[x-s*.004,.563,z+.002],[x-s*.026,.556,z+.002],[x-s*.038,.572,z],[x-s*.03,.59,z]],.0078,.0078,{p:v=>1-v*.25,nu:6,nv:9,up:[0,0,1]}):K.lock(hm,hc,[[x,.584,z],[x-s*.001,.584-l*.55,z+.001],[x-s*.009,.584-l,z+.002]],.0074,.0074,{p:v=>v>.93?.62:1-v*.18,nu:6,nv:q>1?7:4,up:[s,0,0]})}
    K.lock(hm,hc,grip?[[x-s*.002,.625,.024],[x-s*.018,.598,.034],[x-s*.034,.585,.02]]:[[x-s*.002,.63,.022],[x-s*.004,.604,.039],[x-s*.008,.578,.043]],.0085,.0085,{p:v=>v>.93?.62:1-v*.12,nu:6,nv:6,up:[s,0,0]});
    // 다리와 신발
    const lx=s*.064;K.bn=BNW.leg(s);K.loft('cloth',pl?'#b8c0c6':pants,o.robe?[[.09,.036,.04,lx],[.2,.038,.042,lx],[.34,.036,.04,lx]]:[[.09,.039,.043,lx],[.2,.042,.046,lx],[.29,.045,.049,lx],[.335,.048,.053,lx,.002],[.45,.056,.061,lx],[.56,.06,.07,lx-s*.006],[.625,.05,.066,lx-s*.014]],{f:wrk(s+5,.03)});
    const bt=has('skirt')||has('petal')?.24:.17,lb=lt(shoe,.12);K.loft(pl?'marble':'leather',pl?'#f1f4f6':shoe,[[.03,.045,.055,lx,.004],[.07,.042,.05,lx,.002],[.12,.0435,.0485,lx],[bt,.05,.055,lx],[bt+.022,.053,.058,lx]],{sub:2});K.loft(pl?'gold':'leather',pl?GOLD:lb,[[bt+.004,.054,.059,lx],[bt+.016,.057,.062,lx],[bt+.032,.053,.058,lx]],{sub:1});
    K.bn=s<0?BI.ftN:BI.ftP;K.surf(pl?'marble':'leather',pl?'#f1f4f6':shoe,(u,v)=>{const a=(u*2-1)*Math.PI,b=(v-.5)*Math.PI,c=Math.cos(b),z=Math.cos(a)*c,t=smooth(-.4,1,z);return [lx+Math.sin(a)*c*(.041+.008*t)+s*.004*t,Math.max(.012,.036+Math.sin(b)*(.042-.011*t)),.032+z*.09]},q>1?20:12,q>1?12:8,0,0,0,{wrap:1,uv:[.4,.15]});
    K.surf('dark',dk(shoe,.5),(u,v)=>{const a=(u*2-1)*Math.PI,z=Math.cos(a),t=smooth(-.4,1,z),k=1.06;return [lx+Math.sin(a)*(.041+.008*t)*k+s*.004*t,v*.016,.032+z*.09*k]},q>1?20:12,1,0,0,0,{wrap:1}).surf('dark',dk(shoe,.5),(u,v)=>{const a=(u*2-1)*Math.PI,z=Math.cos(a),t=smooth(-.4,1,z);return [lx+Math.sin(a)*(.041+.008*t)*1.06*(1-v)+s*.004*t,.016,.032+z*.09*1.06*(1-v)]},q>1?20:12,1,0,0,0,{wrap:1});
    if(!pl)K.if(1,K=>{for(let i=0;i<3;i++)K.tube('leather',lt(shoe,.28),[[lx-.03,.052+i*.011,.075-i*.017],[lx,.069+i*.012,.079-i*.018],[lx+.03,.052+i*.011,.075-i*.017]],.0035,{n:5,seg:7})});
    if(has('kneepad')||pl){K.bn=BNW.leg(s);K.at(lx,.335,.05,K=>K.ball(pl?'marble':'leather',pl?'#f1f4f6':'#5a3d22',.04,0,0,0,{n:14,s:[1,1.15,.5]}).torus(pl?'gold':'gold',GOLD,.024,.004,0,0,.016,{n:16}));for(const y of [.305,.365])K.torus('leather','#4a3020',.051,.006,lx,y,.001,{rx:Math.PI/2,n:20,s:[.95,1.05,1]})}
  }
  if(item){K.bn=BI.item;K.at(-SX,.59,.012,ITEMS[item])}
  // 머리
  K.bn=BI.head;const nu=[20,28,36][q],nv=[12,18,24][q];
  K.surf(hood?'dark':'skin',hood?'#0b0e16':sk,(u,v)=>{const p=headPt((u*2-1)*Math.PI,(v-.5)*Math.PI);return hood?[p[0]*.9,HC+(p[1]-HC)*.92,p[2]*.86]:p},nu,nv,0,0,0,{wrap:1,uv:[1,.5]});
  if(!hel&&!hood){for(const s of [-1,1])K.at(s*.143,HC-.012,-.008,K=>{K.ball('skin',sk,.03,0,0,0,{n:12,s:[.42,1.12,.75]}).ball('skin',dk(sk,.22),.02,s*.0045,.002,.004,{n:10,s:[.42,1.05,.7]});if(o.f||look==='king')K.ball('gold',GOLD,.0065,s*.006,-.036,.004,{n:8})},{ry:s*.35,rz:-s*.08});
    hatOn=/beret|cap|tall|bandana|straw|turban|crown|miner|chef|mush|top/.test(o.hat||'');if(o.hair&&o.hs)HAIR[o.hs](K,o.hair);K.bn=BI.head;hatOn=0;
    const must=(c,w=1)=>{for(const s of [-1,1])K.lock('hair',c,[[0,HC-.066,.163],[s*.02*w,HC-.068,.168],[s*.042*w,HC-.08,.152],[s*.056*w,HC-.084,.132]],.0125,.009,{up:[0,0,1],p:v=>Math.sin(Math.min(1,v*.86+.2)*Math.PI*.9)})};
    if(has('beard')){beardL(K,'#f0f0ec',9,look==='iris'?.34:.26,.03,-.62,1.15);must('#ffffff',1.15)}if(has('beardD')){beardL(K,'#2a1c1a',9,.095,.024,-.62,1.2);must('#2a1c1a')}if(has('beardG')){beardL(K,mixC(o.hair,'#8a867e',.35),10,.12,.028,-.6,1.25);must(mixC(o.hair,'#8a867e',.2),1.1)}if(has('must'))must(o.hair,.95);
    if(has('monocle')){K.at(.054,HC-.006,.156,K=>K.torus('gold',GOLD,.034,.0042,0,0,0,{n:26}).ball('glass','#4a6a78',.031,0,0,0,{n:12,s:[1,1,.12]}),{ry:.28});K.tube('gold',GOLD,[[.085,HC-.018,.146],[.11,HC-.09,.12],[.1,1.03,.08]],.0025,{n:4})}}
  if(hood)for(const s of [-1,1])K.at(s*.05,HC-.004,.124,K=>K.ball('glow','#ffd98a',.0165,0,0,0,{n:12,s:[1.25,.72,.6]}).ball('glow','#fff6d8',.007,0,0,.008,{n:8}),{ry:s*.3,rz:s*.16});
  if(o.hat&&HATS[o.hat])HATS[o.hat](K,o.hc||'#555555');
  const G={};for(const k in K.b)if(k.length===1)(G[k]=K.gather(K.b[k])).userData.keep=1;
  // 얼굴 그림을 붙일 면: 머리와 같은 눈금을 써서 꼭 맞게 얹는다
  if(!hel&&!hood){const i0=Math.round(nu*.5-nu*.2),i1=nu-i0,j0=Math.round(nv*.12),j1=Math.round(nv*.8),P=[],Nn=[],Uv=[],I=[],S=[],Wt=[],w=i1-i0+1;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const a=(i/nu*2-1)*Math.PI,b=(j/nv-.5)*Math.PI,p=HP(a,b,.0009),e=.02,pa=headPt(a+e,b),pb=headPt(a,b+e),pc=headPt(a,b);_v.set(pa[0]-pc[0],pa[1]-pc[1],pa[2]-pc[2]);_n.set(pb[0]-pc[0],pb[1]-pc[1],pb[2]-pc[2]);_v.cross(_n).normalize();P.push(...p);Nn.push(_v.x,_v.y,_v.z);Uv.push(p[0]/FCS+.5,(p[1]-HC)/FCS+(256-134)/256);S.push(BI.head,0,0,0);Wt.push(1,0,0,0);if(i<i1&&j<j1){const n=(j-j0)*w+i-i0;I.push(n,n+1,n+w,n+1,n+w+1,n+w)}}
    const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));A('position',P,3);A('normal',Nn,3);A('uv',Uv,2);A('skinWeight',Wt,4);g.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(S,4));g.setIndex(I);g.userData.keep=1;G.face=g}
  return {G,o,X};
}
const mkSkel=()=>{const b=SKEL.map(([n,,x,y,z])=>{const q=new THREE.Bone();q.name=n;q.position.set(x,y,z);return q});SKEL.forEach((s,i)=>s[1]>=0&&b[s[1]].add(b[i]));b[0].updateMatrixWorld(true);return new THREE.Skeleton(b)};
function buildChar(look,one){
  const {G,o,X}=charGeo(look),g=new THREE.Group(),sk=mkSkel(),b={},lod=[[],[]];sk.bones.forEach(q=>b[q.name]=q);g.add(sk.bones[0]);const I=new THREE.Matrix4();let face=null;
  // 가까이서 보는 정밀한 모델과 멀리서 보는 간단한 모델이 뼈대 하나를 함께 쓴다
  for(const [G1,far] of one||!QL.det?[[G,0]]:[[G,0],[charGeo(look,QL.det-1).G,1]])for(const k in G1){let mt;if(k==='face'){if(far)continue;const t=faceTex(look,o,X).clone();t.needsUpdate=true;mt=face=patch(new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.5,envMapIntensity:.45,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{key:'face',see:false,map:'#include <map_fragment>\nrgT=.8;'})}else mt=matOf(k,true);
    const m=new THREE.SkinnedMesh(G1[k],mt);if(k!=='face')lod[far].push(m);m.visible=!far;m.bind(sk,I);m.frustumCulled=false;m.castShadow=k!=='g'&&k!=='face';m.receiveShadow=true;m.renderOrder=k==='g'?3:k==='face'?1:0;g.add(m)}
  if(X.includes('cape'))g.scale.setScalar(1.24);if(o.sz)g.scale.setScalar(o.sz);
  return {g,b,sk,face,lod,far:0,robe:!!o.robe,ps:o.ps||'relax',item:Object.keys(ITEMS).some(k=>X.includes(k)),h:{tall:1.74,chef:1.62,top:1.56,hood:1.48,mush:1.53,crown:1.5,helm:1.6}[o.hat]||1.46,yaw:0,pit:0,bk:1+Math.random()*3,fr:-1,q:{},run:0};
}

/* ---- 자세: 위팔·아래팔이 향하는 방향 [바깥, 위, 앞] ---- */
const RLX=[[.15,-1,.03],[.05,-1,.24]];
const POSES={relax:[RLX,RLX],hips:[[[.80,-.6,-.16],[-.64,-.72,.28]],[[.80,-.6,-.16],[-.64,-.72,.28]]],cross:[[[.24,-.86,.34],[-.88,.2,.44]],[[.24,-.88,.3],[-.92,.05,.5]]],
  back:[[[.3,-.9,-.36],[-.6,-.7,-.34]],[[.3,-.9,-.36],[-.6,-.7,-.34]]],clasp:[[[.2,-.93,.18],[-.58,-.42,.68]],[[.2,-.93,.18],[-.58,-.42,.68]]],staff:[[[.24,-.88,.26],[.12,-.12,.96]],RLX],lantern:[[[.3,-.78,.42],[.1,.12,.96]],RLX],
  paper:[[[.16,-.9,.3],[-.42,.08,.88]],[[.2,-.9,.24],[-.62,-.02,.76]]],tablet:[[[.14,-.92,.24],[-.5,-.06,.84]],[[.18,-.9,.26],[-.62,-.1,.76]]],offer:[[[.16,-.84,.42],[-.1,.12,.95]],[[.78,-.62,-.16],[-.64,-.72,.28]]],
  ladle:[[[.2,-.84,.38],[-.12,.3,.9]],[[.78,-.62,-.16],[-.64,-.72,.28]]],wrench:[[[.2,-.95,.1],[-.05,-.35,.92]],RLX],open:[[[.42,-.86,.1],[.4,-.55,.62]],[[.42,-.86,.1],[.4,-.55,.62]]],
  say:[[[.22,-.88,.28],[.02,.2,.95]],[[.24,-.86,.34],[.1,.36,.9]]],lift:[[[.4,.1,.9],[.0,.85,.5]],[[.4,.1,.9],[0,.85,.5]]]};
const _dn=V3(0,-1,0),_d1=V3(),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_ax=V3(1,0,0);
function setArm(c,s,U0,F0,k,sw){ // 목표 방향으로 천천히 돌린다
  const n=s<0?'N':'P',ua=c.b['ua'+n],fa=c.b['fa'+n];_q1.setFromUnitVectors(_dn,_d1.set(U0[0]*s,U0[1],U0[2]).normalize());if(sw)_q1.premultiply(_q3.setFromAxisAngle(_ax,sw));
  _q2.setFromUnitVectors(_dn,_d1.set(F0[0]*s,F0[1],F0[2]).normalize());if(sw)_q2.premultiply(_q3.setFromAxisAngle(_ax,sw));_q2.premultiply(_q3.copy(_q1).invert());ua.quaternion.slerp(_q1,k);fa.quaternion.slerp(_q2,k)}
/* ex: {look:[좌우, 위아래], talk:말하는 중, run:달리기 0~1, dt, pose} */
function poseChar(c,step,mv,tm,ph=0,ex={}){
  const b=c.b,dt=ex.dt||.016,still=RM.matches,k=ex.snap?1:1-Math.exp(-dt*10),ph1=step*Math.PI,run=ex.run||0,A=mv*(c.robe?.42:lerp(.56,.86,run)),Kn=mv*(c.robe?.5:lerp(.85,1.5,run)),br=still?0:Math.sin(tm*1.8+ph);
  let lo=9;for(const [n,p] of [['N',ph1],['P',ph1+Math.PI]]){const t=-A*Math.sin(p)-mv*.06,s=mv*.14+Kn*Math.max(0,Math.cos(p)),ft=-(t+s)*.55+mv*.5*Math.max(0,-Math.sin(p));b['th'+n].rotation.set(t,0,(n==='N'?-1:1)*(1-mv)*.045);b['sh'+n].rotation.x=s;b['ft'+n].rotation.x=ft;b['ft'+n].rotation.y=(n==='N'?-1:1)*(1-mv)*.22;lo=Math.min(lo,.605-.275*Math.cos(t)-.26*Math.cos(t+s)-.07)}
  b.root.position.y=-lo+Math.abs(Math.cos(ph1))*mv*lerp(.012,.05,run);const w=Math.sin(ph1);
  const shf=still?0:Math.sin(tm*.42+ph*3)*(1-mv);b.hip.position.x=shf*.008;b.hip.rotation.set(mv*lerp(.05,.12,run),-w*.12*mv,shf*.02);b.chest.rotation.set(br*.012*(1-mv)+mv*lerp(.03,.1,run),w*.2*mv,-shf*.026);b.chest.scale.setScalar(1+br*.006);
  // 팔
  const P0=POSES[ex.pose]||POSES[c.ps]||POSES.relax,tk=ex.talk||0;
  for(const s of [-1,1]){const i=s<0?0:1,hold=c.item&&s<0;let [U1,F1]=P0[i],sw=0;
    if(mv>.12&&!hold){U1=[.16,-1,.02];F1=[-.04,-lerp(.8,.25,run),lerp(.55,.95,run)];sw=(s<0?-1:1)*w*mv*lerp(.62,.95,run)}
    else if(tk&&!hold&&(s>0||!c.item&&Math.sin(tm*.9+ph)>.2)){const g=Math.sin(tm*2.6+ph+s),h=Math.sin(tm*1.7+ph*2);U1=[.24+g*.05,-.88,.3+h*.07];F1=[.04+g*.2,.12+h*.32,.92]}
    setArm(c,s,U1,F1,k,sw);const ha=b[s<0?'haN':'haP'];ha.rotation.set(tk&&!hold?Math.sin(tm*3.1+s)*.18:0,0,0)}
  if(c.item){_q1.copy(b.uaN.quaternion).multiply(b.faN.quaternion).multiply(b.haN.quaternion);b.item.quaternion.copy(_q1.invert());b.item.rotateX(still?0:Math.sin(tm*1.6+ph)*.03+mv*.08*w)}
  // 머리: 바라볼 곳이 있으면 그쪽으로
  const L=ex.look,ty=L?clamp(L[0],-1.05,1.05):(1-mv)*(still?0:Math.sin(tm*.37+ph*2)*.3*smooth(.2,.9,Math.sin(tm*.21+ph))),tp=L?clamp(L[1],-.35,.35):0,kh=ex.snap?1:1-Math.exp(-dt*6);c.yaw+=(ty-c.yaw)*kh;c.pit+=(tp-c.pit)*kh;
  b.chest.rotation.y+=c.yaw*.18;b.head.rotation.set(c.pit+(tk?Math.sin(tm*5.2+ph)*.045:0)-mv*lerp(.03,.14,run)+br*.012,c.yaw*.82-w*.12*mv,(tk?Math.sin(tm*2.1+ph)*.05:0)+shf*.02);
  // 옷자락과 머리채는 움직임을 따라 늦게 흔들린다
  const drag=still?0:mv*lerp(.32,.75,run);b.cape.rotation.x+=((drag+(still?0:Math.sin(tm*2.2+ph)*.03+Math.sin(tm*7+ph)*.05*mv))-b.cape.rotation.x)*k*.7;b.tail.rotation.x+=((drag*.9+(still?0:Math.sin(tm*1.7+ph)*.04))-b.tail.rotation.x)*k*.5;b.tail.rotation.z=still?0:Math.sin(ph1)*mv*.16;
  // 눈 깜빡임과 입
  if(c.face){c.bk-=dt;if(c.bk<-.13)c.bk=1.6+Math.random()*3.6;let f=0;if(c.bk<0&&!still&&!ex.snap)f=1;else if(tk){const z=Math.sin(tm*17+ph)+Math.sin(tm*11.3);f=z>.5?2:z<-.7?3:0}if(f!==c.fr){c.fr=f;c.face.map.offset.set((f%2)*.5,(1-(f>>1))*.5)}}
}
