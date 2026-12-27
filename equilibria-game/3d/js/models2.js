/* =========================================================
   새 퀘스트의 사물과 인물
   오아시스 수로 · 무너진 창고 · 채석장 · 지류 수문 · 꽃의 문 · 법원 · 빗물 수로 · 마차 · pH 측정기
   ========================================================= */
Object.assign(LOOKS,{
  water:{skin:'#c98d5e',hair:'#2a1c16',hs:'short',eye:'#3a8a9a',top:'#e9dcc0',top2:'#2f8fa8',pants:'#b99a6a',shoe:'#6a4a2a',hat:'turban',hc:'#2f8fa8',ps:'hips',x:['belt','satchel','sashB','stub']},
  pres:{f:1,skin:'#e8c4a0',hair:'#e6e2ea',hs:'bob',eye:'#4a7fc0',top:'#eef3f7',top2:'#4a7fc0',pants:'#33415c',shoe:'#2a3040',ps:'clasp',x:['tailcoat','vest2','sashB','neck']},
  quarry:{skin:'#b98058',hair:'#8a8278',hs:'short',eye:'#6a5a4a',top:'#d8cfc0',top2:'#9a8f80',pants:'#5a5048',shoe:'#3a3028',hat:'bandana',hc:'#f4f1ea',ps:'staff',x:['apronS','pick','belt','glove','stub']},
  driver:{f:1,skin:'#e0aa80',hair:'#5a2a1a',hs:'braid',eye:'#7a5a2a',top:'#3a4a5a',top2:'#c8862a',pants:'#3a3028',shoe:'#26201a',hat:'cap',hc:'#2a3440',ps:'hips',x:['jacket','scarf','glove','belt','soot']},
  cargo:{skin:'#d8a47a',hair:'#3a2a1a',hs:'short',eye:'#4a5a4a',top:'#8a5a34',top2:'#6a4428',pants:'#4a4a42',shoe:'#2a2620',hat:'bandana',hc:'#4a7a5a',ps:'cross',x:['apronS','glove','belt','must']},
  post:{skin:'#f0c8a0',hair:'#8a5a2a',hs:'messy',eye:'#4a7a5a',top:'#2f6f9a',top2:'#d9a93e',pants:'#2a3a4a',shoe:'#3a2a20',hat:'beret',hc:'#2f6f9a',ps:'offer',x:['jacket','satchel','paper','scarf']},
  judge:{f:1,old:1,skin:'#d8a880',hair:'#eeeeea',hs:'long',eye:'#5a5a7a',top:'#23263a',top2:'#d9b25c',shoe:'#1a1a22',robe:1,bell:1,ps:'clasp',x:['neck','sashG']},
  carter:{skin:'#e0b088',hair:'#c89a4a',hs:'short',eye:'#5a7a5a',top:'#6a7a4a',top2:'#4a5a34',pants:'#5a4634',shoe:'#3a2c20',hat:'straw',ps:'open',x:['vest','belt','glove','must']},
  kid:{f:1,sz:.74,skin:'#f4cda6',hair:'#e08a3a',hs:'twin',eye:'#4a8a4a',top:'#f2c14a',top2:'#e08a2a',pants:'#5a7a9a',shoe:'#8a3a3a',ps:'clasp',x:['skirt','puff','scarf']}
});
const MRB='#f1eee6',MRB2='#d9d3c6';
/* 오래된 수로: 파묻혀 있다가(모래) → 파내면 금 간 돌벽 → 대리석으로 고친다. 안쪽 물 색으로 지금 상태를 보여 준다
   세 조각은 오아시스와 창고를 잇는 한 물길을 나눠 그린 것이다. 남쪽으로 내려가다 곡선으로 돌아 동쪽으로 간다 */
const CN={x:65.5,z:56.5,R:1.35,z0:53.78};
CN.a=CN.z-CN.R-CN.z0;CN.b=CN.a+CN.R*Math.PI/2;                       // 곡선이 시작하고 끝나는 거리
CN.cut=[0,CN.a+CN.R*Math.asin(1-.5/CN.R),CN.b+2.5-CN.R,CN.b+5.5-CN.R];  // 조각이 나뉘는 거리: z 56, x 68, x 71
// 물길을 따라 s만큼 간 곳에서 옆으로 d만큼 벗어난 자리와 방향. d가 양수면 곡선의 안쪽이다
function chanAt(s,d){
  if(s<CN.a)return [CN.x+d,CN.z0+s,0];
  if(s>CN.b)return [CN.x+CN.R+s-CN.b,CN.z-d,Math.PI/2];
  const a=(s-CN.a)/CN.R,r=CN.R-d;return [CN.x+CN.R-r*Math.cos(a),CN.z-CN.R+r*Math.sin(a),a]}
const chanWet=()=>S.q.k1<4?'y':S.q.k1>=5&&S.fixed>=3?'b':'',ACIDW='#d3c037';
MODEL.kchan=(K,o)=>{const v=o.v,ok=S.fixed>v,wet=chanWet(),ox=o.x+o.w/2,oz=o.y+o.h/2,s0=CN.cut[v],s1=CN.cut[v+1],L=s1-s0,nu=QL.det?26:14,E=[-1,1];
  const at=(s,d,y)=>{const q=chanAt(s,d);return [q[0]-ox,y,q[1]-oz]},Y=(y,s)=>typeof y==='function'?y(s):y;
  // 물길을 따라가는 면: 눕힌 띠, 세운 벽, 끝을 막는 조각
  const flat=(k,c,d0,d1,y)=>K.surf(k,c,(u,w)=>{const s=lerp(s0,s1,u);return at(s,lerp(d0,d1,w),Y(y,s))},nu,1,0,0,0,{uv:[L,d1-d0]});
  const wall=(k,c,d,y0,y1,inv)=>K.surf(k,c,(u,w)=>{const s=lerp(s0,s1,u);return at(s,d,lerp(Y(y0,s),y1,w))},nu,1,0,0,0,{uv:[L,.2],inv});
  const end=(k,c,s,d0,d1,y0,y1,far)=>K.surf(k,c,(u,w)=>at(s,far?lerp(d0,d1,u):lerp(d1,d0,u),lerp(y0,y1,w)),1,1,0,0,0,{uv:[d1-d0,y1-y0]});
  const stone=(k,c,s,d,w,h,t,y,o={})=>{const q=chanAt(s,d);K.box(k,c,w,h,t,q[0]-ox,y,q[1]-oz,{...o,ry:q[2]-Math.PI/2+(o.ry||0)})};
  const rk=(c,r,x,z,i,o)=>K.rock('rock',c,r,x-ox,.02,z-oz,i,{d:1,fl:.6,...o});
  // 곡선 바깥 모퉁이: 걷어 낸 모래와 돌, 고친 뒤에는 화분
  if(v===1){if(ok)potPlant(K,65.27-ox,0,56.74-oz,1.25,'#5f9a4a',['#f2c14a','#fff1c2'],'#e6e0d4');else{rk('#dcc08c',.27,65.27,56.72,41,{d:2});rk('#cdb487',.14,65.62,56.86,42);rk('#e2c890',.12,65.1,56.3,43)}}
  if(S.dig<=v){const n=Math.round(L*2.3),e=v?0:.36;for(let i=0;i<n;i++){const q=chanAt(lerp(s0+.2+e,s1-.16,i/(n-1)),(hash(i,v,902)-.5)*.3);K.rock('rock',i%2?'#e2c48e':'#d8b87e',.34+hash(i,v,901)*.12,q[0]-ox,-.1,q[1]-oz,i+v*9,{d:2,fl:.42})}
    for(let i=0;i<L+1;i++)stone('marble',i%2?MRB:MRB2,lerp(s0+.3+e,s1-.3,i/(L+1)),(i%2?1:-1)*.32,.26,.2,.09,.02,{ry:(hash(i,v,903)-.5)*.7,rz:(hash(i,v,904)-.5)*.7,b:.012});return}
  // 바닥: 벽이 서는 양쪽 턱과 가운데 물골. 오아시스 앞에서는 물골이 비탈져 물속으로 들어간다
  const bc=ok?'#cfc8b8':'#a8977c',dn=v?-.05:-.5,fl=s=>v?.05:lerp(-.42,.05,smooth(-.05,.5,s));
  for(const e of E){flat('stone',bc,Math.min(e*.235,e*.47),Math.max(e*.235,e*.47),.052);wall('stone',bc,e*.47,dn,.052,e>0);if(!v){wall('stone',bc,e*.235,s=>Math.min(.05,fl(s)),.052,e<0);end('stone',bc,s0,Math.min(e*.235,e*.47),Math.max(e*.235,e*.47),dn,.052)}}
  flat('stone',ok?'#a9a294':'#5a5142',-.237,.237,fl);
  if(wet)flat('gem',wet==='y'?ACIDW:'#3f9db8',-.255,.255,s=>v?.1:lerp(WL-.06,.1,smooth(-.02,.5,s)));
  if(!v&&wet==='y')for(const [r,y,p] of [[1.15,.028,1],[.86,.034,2.6],[.5,.04,4.1]])K.surf('glass',ACIDW,(u,w)=>{const a=u*Math.PI*2,k=w*r*(.62+.1*Math.sin(a*3+p)+.07*Math.sin(a*5-p*2)+.04*Math.sin(a*8+p));return [65.5-ox+Math.cos(a)*k+Math.sin(p)*.08,WL+y,53.62-oz-r*.18+Math.sin(a)*k*.82]},40,1,0,0,0,{uv:[1,1]});
  // 벽: 곡선에서는 바깥쪽 돌이 길고 안쪽 돌이 짧다
  const n=Math.round(L*3.1);for(const e of E)for(let i=0;i<n;i++){const s=s0+(i+.5)*L/n,q=hash(i,v*2+e,905),w=L/n*(s>CN.a&&s<CN.b?1-e*.33/CN.R:1);
    if(ok)stone('marble',i%2?'#fbf9f3':'#f3f0e8',s,e*.33,w-.01,.3,.17,.04,{b:.014});
    else if(q>.3)stone('marble',q>.7?MRB2:'#c9bfa6',s,e*(.33+(q-.6)*.05),w-.03,.12+q*.17,.15,.04,{b:.02,rz:(q-.6)*.24,ry:(q-.5)*.2})}
  if(!v)for(const e of E)ok?stone('marble','#ffffff',.13,e*.35,.27,.62,.27,-.12,{b:.02}):stone('marble',e>0?MRB2:'#c9bfa6',.13,e*.36,.24,e>0?.52:.36,.24,-.12,{b:.03,rz:e*.07,ry:.12});
  if(ok){for(const e of E){const a=e*.33-.115,b=e*.33+.115;flat('marble','#ffffff',a,b,.38);wall('marble','#ffffff',a,.33,.38,0);wall('marble','#ffffff',b,.33,.38,1);end('marble','#ffffff',s0,a,b,.33,.38);end('marble','#ffffff',s1,a,b,.33,.38,1);flat('paint','#d9ab48',e*.33-.016,e*.33+.016,.384);
      if(!v)stone('marble','#ffffff',.13,e*.35,.34,.05,.34,.5,{b:.012})}
    // 물길이 시작되는 끝: 대리석 벽에 단 금빛 물꼭지
    if(v===2){const s=s1-.1;stone('marble','#f7f4ec',s,0,.2,.6,.96,0,{b:.02});stone('marble','#ffffff',s,0,.28,.06,1.04,.6,{b:.014});const p=at(s-.1,0,.42);K.rod('gold',GOLD,p,[p[0]-.17,p[1]-.02,p[2]],.05,.05,{n:12}).torus('gold',GOLD,.055,.014,p[0]-.17,p[1]-.02,p[2],{ry:Math.PI/2,n:14});
      if(wet)K.tube('gem','#a6e4f0',[[p[0]-.15,p[1]-.02,p[2]],[p[0]-.25,p[1]-.05,p[2]],[p[0]-.31,p[1]-.17,p[2]],[p[0]-.33,.08,p[2]]],.036,{n:8,seg:12})}}
  else for(let i=0;i<5;i++){const q=chanAt(s0+.3+hash(i,v,907)*(L-.3),(i%2?1:-1)*(.48+hash(i,v,908)*.08));rk('#dcc08c',.09+hash(i,v,906)*.09,q[0],q[1],i+30)}
};
KEYOF.kchan=o=>(S.dig>o.v)+'_'+(S.fixed>o.v)+chanWet();
// 무너진 창고: 깨진 통에서 산성 폐수가 새어 나온다
MODEL.kware=K=>{const ok=S.q.k1>=4,w='#a07c50';
  K.box('stone','#b7a68a',2.9,.12,1.9,0,0,0,{b:.02});
  // 남아 있는 벽: 널마다 부러진 높이가 다르다
  for(let i=0;i<15;i++){const x=-1.36+i*.195,h=.55+hash(i,1,911)*1.05;K.box('plank',dk(w,hash(i,2,911)*.25),.18,h,.06,x,.12,-.86,{b:.006,rz:(hash(i,3,911)-.5)*.06})}
  for(let i=0;i<8;i++){const z=-.76+i*.2,h=1.25-i*.13+hash(i,4,911)*.3;K.box('plank',dk(w,hash(i,5,911)*.25),.06,h,.18,1.38,.12,z,{b:.006,rx:(hash(i,6,911)-.5)*.06})}
  for(const [x,z,h] of [[-1.38,-.86,1.7],[1.38,-.86,1.95],[1.38,.82,.7],[0,-.86,1.35]])K.box('wood','#6b4a2f',.12,h,.12,x,.1,z,{b:.012});
  // 주저앉은 지붕과 들보
  K.at(.42,.78,-.18,K=>{for(let i=0;i<9;i++)K.box('plank',dk('#8a6a48',hash(i,7,911)*.3),.2,.05,1.5,-.9+i*.215,0,(hash(i,8,911)-.5)*.16,{b:.006});for(const z of [-.5,.45])K.box('wood','#5f4228',2,.09,.1,0,-.09,z,{b:.01})},{rz:-.46,rx:.12});
  K.rod('wood','#6b4a2f',[-1.2,.1,.6],[.1,1.25,-.7],.05,.045,{n:6}).rod('wood','#5f4228',[-.5,.1,.8],[1.2,.55,.5],.045,.04,{n:6});
  // 폐수 통
  barrel(K,-.62,.12,-.35,.24,.6,'#7a6a4a');barrel(K,-.16,.12,-.52,.22,.56,'#6f6044');K.at(-.72,.32,.28,K=>barrel(K,0,-.28,0,.22,.56,'#7a6a4a'),{rz:Math.PI/2,ry:.2});
  for(const [x,z] of [[-.62,-.1],[-.16,-.29]])K.cyl('paint','#f0cf2a',.085,.085,.012,x,.42,z,{rx:Math.PI/2,n:3});
  if(ok){K.box('plank','#c49a62',.5,.36,.06,-1.36,.12,.5,{ry:Math.PI/2,b:.01});for(const e of [-1,1])K.box('metal',IRON,.03,.4,.08,-1.4,.1,.5+e*.16,{b:.004});valve(K,'#b8342a',-1.1,.62,.62,.14);pipe(K,'#7d6a58',[[-1.36,.3,.62],[-1.1,.3,.62],[-1.1,.56,.6]],.06)}
  else{K.cyl('gem',ACIDW,.62,.62,.02,-1.0,.122,.42,{n:22,s:[1,1,.62]}).cyl('gem',ACIDW,.3,.3,.02,-1.36,.1,.52,{n:16,s:[1.3,1,.7]});for(let i=0;i<4;i++)K.ball('gem','#f2e66a',.035,-1.1+i*.12,.15,.35+(i%2)*.14,{n:7})}
  for(let i=0;i<9;i++)K.rock('rock',i%2?'#dcc08c':'#b9a684',.08+hash(i,9,911)*.13,-1.3+hash(i,10,911)*2.6,.1,.4+hash(i,11,911)*.45,i+50,{d:1,fl:.6})};
KEYOF.kware=()=>S.q.k1>=4;
// 대리석 채석장: 계단처럼 잘라 낸 흰 돌, 기중기, 시험대
MODEL.kquarry=K=>{const m=['#f4f1ea','#e9e4da','#fbf9f4'];
  for(const [y,z,h,d,w] of [[0,-1.0,2.0,.9,2.9],[0,-.34,1.35,.62,2.7],[0,.2,.72,.6,1.5]])K.at(w<2?-.66:0,y,z,K=>{const n=Math.round(w/.72);for(let j=0;j*.62<h-.1;j++)for(let i=0;i<n;i++){const hh=Math.min(.62,h-j*.62);K.box('marble',m[(i+j*2)%3],w/n-.02,hh-.02,d-.02,-w/2+(i+.5)*w/n,j*.62,(hash(i,j+z*9,921)-.5)*.1,{b:.022})}
    K.fine(K=>{for(let i=0;i<Math.round(w*4);i++)K.box('dark','#8a8478',.012,.16,.012,-w/2+.1+i*.25,h-.2,d/2,{b:0})})});
  // 기중기
  K.box('wood','#7d5834',.16,.1,.9,1.05,0,.35,{b:.01}).box('wood','#7d5834',.9,.1,.16,1.05,.02,.35,{b:.01}).rod('wood','#94703f',[1.05,.06,.35],[1.05,2.35,.35],.07,.055,{n:8}).rod('wood','#94703f',[1.05,2.1,.35],[-.15,2.62,.62],.05,.035,{n:7}).rod('wood','#94703f',[1.05,1.2,.35],[.45,2.35,.48],.03,.03,{n:6});
  K.rod('cloth','#c9b48a',[-.15,2.6,.62],[-.15,1.16,.62],.011,.011,{n:5}).box('marble','#ffffff',.42,.32,.36,-.15,.8,.62,{b:.02}).torus('cloth','#c9b48a',.24,.012,-.15,.98,.62,{n:14}).cyl('metal','#565b62',.09,.09,.06,-.15,2.58,.62,{rx:Math.PI/2,n:14});
  // 시험대: 센 염기가 든 통과 재료 조각 세 개
  K.at(.62,0,1.1,K=>{K.box('plank','#9a6e40',1.3,.05,.42,0,.44,0,{b:.01});for(const s of [-1,1])K.box('wood','#7d5834',.07,.44,.36,s*.56,0,0,{b:.008});K.lathe('glass','#d6eefc',[[.13,0],[.14,.02],[.14,.26],[.15,.28],[.13,.28],[.125,.03]],-.4,.49,0,{n:18}).cyl('gem','#6fa0ea',.122,.122,.16,-.4,.52,0,{n:16});
    K.box('marble','#ffffff',.2,.06,.2,-.06,.49,0,{b:.01}).box('metal','#cfd8de',.2,.04,.2,.2,.49,0,{b:.006}).box('glass','#cfeaf4',.2,.05,.2,.46,.49,0,{b:.006})});
  for(let i=0;i<8;i++)K.rock('rock','#ece7dc',.06+hash(i,2,922)*.11,-1.3+hash(i,3,922)*2.1,.02,.65+hash(i,4,922)*.7,i+70,{d:1,fl:.7});crates(K,'#a5794a',[[-1.15,0,1.05,.34,.3]])};
KEYOF.kquarry=()=>1;
// 두 지류가 만나는 곳의 수문. 열면 노란 물과 파란 물이 섞여 초록 강이 된다
MODEL.cgate=K=>{const op=S.q.c1>=3,st='#9aa08c';
  K.box('stone',dk(st,.12),1.98,.12,.96,0,-.1,0,{b:.02});if(op)K.box('gem','#46b85c',1.3,.03,1.0,0,.03,0,{b:0});
  for(const s of [-1,1]){for(let i=0;i<5;i++)K.box('stone',i%2?st:lt(st,.12),.32+(i%2)*.04,.28,.62,s*.82,i*.28,0,{b:.022});K.lathe('stone',lt(st,.15),[[.24,0],[.2,.06],[.1,.12],[0,.2]],s*.82,1.4,0,{n:10});K.fine(K=>ivy(K,s*.82-.14,s*.82+.14,1.1,.32,s*3+11))}
  K.box('wood','#6b4a2f',1.6,.13,.16,0,1.16,0,{b:.014}).box('wood','#7d5834',1.5,.08,.1,0,.98,.1,{b:.01});
  [['#3f74d0',-.33],['#e2c52c',.33]].forEach(([c,x])=>{K.at(x,op?.62:0,0,K=>{for(let i=0;i<4;i++)K.box('plank',i%2?'#8a6238':'#7d5834',.145,.62,.07,-.225+i*.15,.02,.0,{b:.008});for(const y of [.14,.46])K.box('metal',IRON,.62,.045,.09,0,y,0,{b:.005});K.box('paint',c,.18,.18,.012,0,.24,.045,{b:.004,rz:.785})});K.rod('metal','#777f86',[x,op?1.2:.6,0],[x,1.62,0],.018,.018,{n:7})});
  valve(K,'#b0772e',0,1.62,.02,.2,{rx:0})};
KEYOF.cgate=()=>S.q.c1>=3;
// 유적으로 가는 길을 막은 가시덩굴
MODEL.cvine=K=>{for(let i=0;i<9;i++){const z=-.95+i*.23,q=hash(i,1,931),h=.75+q*.6;K.tube('bark',i%2?'#5f5038':'#4f4632',[[(q-.5)*.5,-.05,z],[.3*Math.sin(i*2),h*.55,z+.12],[-.24*Math.cos(i*1.4),h,z-.08],[.32*Math.sin(i),h*.72,z+.3],[(q-.5)*.4,.02,z+.44]],.034,{n:6,seg:16});K.fine(K=>{for(let j=0;j<5;j++)K.cyl('bark','#b9a27a',0,.012,.07,(hash(i,j,932)-.5)*.5,h*(.3+j*.13),z+(hash(i,j,933)-.5)*.3,{n:4,rz:(hash(i,j,934)-.5)*3})})}
  leaves(K,'#5f7f45',QL.det>1?150:60,i=>{const a=hash(i,1,935)*6.28;return [(hash(i,2,935)-.5)*.8,.1+hash(i,3,935)*1.05,(hash(i,4,935)-.5)*1.9,Math.cos(a),.5,Math.sin(a),.09+hash(i,5,935)*.06,a]});
  blooms(K,['#8a7a6a','#9a8078'],Array.from({length:7},(_,i)=>[(hash(i,6,935)-.5)*.7,.5+hash(i,7,935)*.6,(hash(i,8,935)-.5)*1.7,.05]))};
KEYOF.cvine=()=>1;
// 지시약 꽃의 문: 문 위 벽화와 같은 색으로 꽃이 피면 문이 열린다
const FLC={acid:'#e2485a',neutral:'#9a5ad0',base:'#4a78e0'};
function bigFlower(K,x,y,z,r,c,o={}){K.at(x,y,z,K=>{const n=7;ROUND(n,(a,i)=>K.at(0,0,0,K=>K.lathe(o.k||'leafy',i%2?c:lt(c,.14),[[.001,0],[r*.24,r*.2],[r*.3,r*.55],[r*.16,r*.92],[.001,r*1.02]],0,0,0,{n:8,s:[1,1,.3]}),{rz:a,rx:o.fl?0:.0}));K.ball(o.k||'paint','#f6d24a',r*.24,0,0,r*.08,{n:10,s:[1,1,.5]})},{rx:o.rx||0})}
MODEL.cdoor=(K,o)=>{const op=!!S.fl[o.v],p=S.doors[o.v],c=FLC[p],st='#a9ab98',st2='#8f937f';
  K.box('stone',st2,1.96,.16,1.9,0,0,0,{b:.02}).box('stone',st,1.8,.12,1.5,0,.14,-.14,{b:.02});
  for(const s of [-1,1]){for(let i=0;i<7;i++)K.box('stone',i%2?st:st2,.36+(i%2)*.05,.29,.66,s*.74,.24+i*.29,-.5,{b:.024,ry:(hash(i,s+o.v*3,941)-.5)*.05});K.lathe('stone',st,[[.13,0],[.13,.06],[.095,.1],[.085,1.1-s*o.v*.12],[.12,1.16-s*o.v*.12],[.12,1.24-s*o.v*.12],[0,1.24-s*o.v*.12]],s*.74,.24,.16,{n:14})}
  K.ext('stone',st,archBand(1.1,1.62,.16),.7,0,.24,-.5,{bv:.012}).box('stone',st2,2.0,.2,.8,0,2.06,-.5,{b:.03}).box('stone',st,1.7,.5,.62,0,2.24,-.52,{b:.03});
  // 벽화
  K.box('plaster','#e6dcc2',.62,.44,.03,0,2.27,-.2,{b:.006});bigFlower(K,0,2.49,-.178,.17,c,{k:'paint'});K.fine(K=>{for(const s of [-1,1])K.box('paint',dk(c,.1),.05,.3,.008,s*.25,2.34,-.182,{b:0})});
  if(op){K.arch('dark','#0c1012',1.1,1.6,.05,0,.24,-.8);K.arch('stone',lt(st2,.05),.5,1.56,.09,-.8,.24,-.16,{ry:1.25});K.ball('glow',c,.07,0,1.2,-.72,{n:10})}
  else{K.arch('stone',st2,1.09,1.6,.14,0,.24,-.44);K.torus('stone',st,.3,.03,0,1.02,-.29,{n:24});for(let i=0;i<6;i++)K.box('stone',st,.05,.3,.03,Math.cos(i*1.047)*.16,1.02-.15+Math.sin(i*1.047)*.16,-.29,{rz:i*1.047-Math.PI/2,b:.004})}
  // 화분의 꽃: 시들어 있다가 핀다
  K.lathe('stone',lt(st,.12),[[.2,0],[.22,.05],[.15,.1],[.14,.26],[.24,.4],[.24,.45],[.19,.45],[.18,.4]],0,.12,.56,{n:16}).cyl('dark','#3a2a1c',.19,.19,.02,0,.53,.56,{n:14});
  if(op){K.tube('leafy','#4f8a3c',[[0,.52,.56],[.03,.75,.56],[0,.98,.58]],.022,{n:7});bigFlower(K,0,1.02,.62,.23,c);leaves(K,'#5f9a44',8,i=>{const a=i*.785;return [Math.cos(a)*.06,.62+(i%3)*.07,.56+Math.sin(a)*.06,Math.cos(a),.6,Math.sin(a),.17,a+1.5]})}
  else{K.tube('bark','#7a6a48',[[0,.52,.56],[.02,.74,.56],[.12,.84,.6],[.2,.7,.64]],.02,{n:6});K.lathe('leafy','#8a7458',[[.001,0],[.05,.05],[.06,.13],[.02,.18]],.2,.55,.64,{n:8});leaves(K,'#8f8050',6,i=>{const a=i*1.05;return [Math.cos(a)*.08,.55,.56+Math.sin(a)*.08,Math.cos(a),.2,Math.sin(a),.13,a+1.5]})}
  if(QL.det)ivy(K,-1,-.55,1.5,-.16,o.v*7+3);K.fine(K=>{for(let i=0;i<5;i++)K.rock('rock',st2,.05+hash(i,o.v,942)*.08,-.9+hash(i,o.v,943)*1.8,.12,.75+hash(i,o.v,944)*.2,i+90,{d:1})})};
KEYOF.cdoor=o=>S.fl[o.v]+S.doors[o.v];
// 뉴트랄리스 법원: 천칭이 새겨진 박공과 돌기둥
MODEL.ncourt=K=>{const w='#f6efdf',c='#3a4a78';
  for(const [W2,D,y,h] of [[2.96,1.96,0,.1],[2.8,1.8,.1,.1],[2.66,1.66,.2,.1]])K.box('stone','#ddd0b4',W2,h,D,0,y,0,{b:.014});
  K.box('marble',w,2.4,1.5,1.06,0,.3,-.26,{b:.01});quoins(K,1.2,.53,.3,1.5,'#e6dabf',.13);
  for(const x of [-1.12,-.62,.62,1.12])K.lathe('marble','#fffaf0',[[.13,0],[.13,.05],[.1,.09],[.092,.14],[.088,.7],[.078,1.3],[.1,1.36],[.13,1.42],[.13,1.5]],x,.3,.5,{n:14}).torus('gold',GOLD,.095,.011,x,.42,.5,{rx:Math.PI/2,n:14});
  K.box('marble',w,2.72,.16,1.56,0,1.8,-.02,{b:.014}).box('gold',GOLD,2.6,.028,.02,0,1.87,.765,{b:0});K.fine(K=>{for(let i=0;i<14;i++)K.box('marble','#efe5cf',.07,.07,.09,-1.2+i*.185,1.735,.72,{b:.01})});
  roofG(K,{w:1.5,d:2.6,h:.72,c,y:1.96,z:-.02,ov:.12,ry:Math.PI/2,st:'slate',wall:['marble',w],trim:'#d9caa6',seed:21,gut:0});
  // 박공의 천칭
  K.at(0,2.02,.78,K=>{K.lathe('gold',GOLD,[[.1,0],[.05,.03],[.02,.07],[.018,.4],[.04,.44],[0,.5]],0,0,0,{n:10}).box('gold',GOLD,.74,.03,.03,0,.36,0,{b:.008});for(const s of [-1,1]){for(const e of [-.07,.07])K.rod('gold',GOLD,[s*.34,.36,0],[s*.34+e,.2,.02],.004,.004,{n:4});K.lathe('gold',GOLD,[[.001,0],[.06,.01],[.095,.045],[.05,.02]],s*.34,.15,.02,{n:16}).ball('gem',s<0?'#e0443c':'#3f6fd8',.05,s*.34,.2,.02,{n:10})}});
  K.at(0,.3,0,K=>door(K,0,.28,.56,.98,'#4a3020',{f:'#e9dfc8',lamp:1,mat:'#7a1f3d'}));for(const x of [-.9,.9])win(K,x,.78,.275,.26,.6,{arch:1,f:'#d9caa6',c:x<0?'#ff9c88':'#8fb4ff'});for(const s of [-1,1])win(K,s*1.205,.8,-.26,.34,.56,{ry:s*Math.PI/2,arch:1,f:'#d9caa6'});
  for(const s of [-1,1])flag(K,s*.88,1.72,.62,s<0?'#22998e':'#4a7fc0',.26,.5);for(const s of [-1,1])potPlant(K,s*1.32,0,.92,.8,'#4f8a3c',NFL[s<0?0:2])};
KEYOF.ncourt=()=>1;
// 빗물 수로: 대리석으로 만든 것만 산성비에 녹는다
MODEL.kgut=(K,o)=>{const g=o.m==='glass',cov=S.ev?.k==='rain'&&S.ev.cov[o.v],k=g?'glass':'marble',c=g?'#a8e0ee':'#fbf9f3';
  K.box('metal','#8a979e',.5,.05,.5,0,0,0,{b:.01});for(const s of [-1,1])K.rod('metal','#93a1a9',[s*.24,.04,-.12],[s*.24,.92-s*.1,-.12],.028,.028,{n:8});
  K.at(0,.86,-.02,K=>{K.box(k,c,.92,.04,.3,0,0,0,{b:.008});for(const s of [-1,1])K.box(k,g?c:'#eee9dd',.92,.15,.045,0,0,s*.14,{b:.01});if(!g)K.fine(K=>{for(let i=0;i<4;i++)K.box('dark','#b4ada0',.16,.008,.004,-.3+i*.2,.05+(i%2)*.04,.165,{rz:.5,b:0})})},{rz:-.2});
  K.lathe(k,c,[[.12,0],[.18,.06],[.2,.22],[.16,.22],[.13,.06]],.36,.04,0,{n:16}).cyl('gem','#9fd4ec',.155,.155,.01,.36,.2,0,{n:14});
  if(cov){K.surf('sheet','#3f7fc4',(u,v)=>[-.56+u*1.12,1.08-u*.22+Math.sin(v*Math.PI)*.1,-.32+v*.6],6,6,0,0,0,{uv:[1.1,.6]});for(const s of [-1,1])for(const e of [-1,1])K.rod('cloth','#e8dcc0',[s*.54,1.0-s*.1,e*.28-.02],[s*.5,.06,e*.3],.007,.007,{n:4})}};
KEYOF.kgut=o=>!!(S.ev?.k==='rain'&&S.ev.cov[o.v]);
// 강가에 뒤집힌 마차와 깨진 염기 병
MODEL.ccart=K=>{K.at(-.1,.42,-.05,K=>{K.box('plank','#9a6e40',1.3,.08,.72,0,0,0,{b:.01});for(const s of [-1,1])K.box('plank','#8a6238',1.3,.3,.06,0,.04,s*.34,{b:.008}).box('plank','#8a6238',.06,.3,.7,s*.62,.04,0,{b:.008});
    for(const s of [-1,1])K.at(s*.36,-.1,.44,K=>{K.torus('wood','#6b4a2f',.3,.035,0,0,0,{n:22}).cyl('metal',IRON,.06,.06,.1,0,-.05,0,{rx:Math.PI/2,n:10});for(let i=0;i<4;i++)K.rod('wood','#8a6238',[Math.cos(i*.785)*.29,Math.sin(i*.785)*.29,0],[-Math.cos(i*.785)*.29,-Math.sin(i*.785)*.29,0],.016,.016,{n:5})})},{rx:-1.25,rz:.08});
  K.rod('wood','#7a5632',[.5,.1,.1],[1.05,.06,.42],.03,.025,{n:6});
  for(const [x,z,r,b] of [[-.72,.36,.5,1],[-.46,.42,1.4,0],[-.88,.12,2.2,1],[.2,.42,.2,0]])K.at(x,.07,z,K=>K.lathe('glass','#bcd8f6',[[.065,0],[.07,.02],[.07,.16],[.028,.2],[.028,.25],[.02,.25]],0,0,0,{n:12}).cyl('gem','#4a86dd',.06,.06,b?.05:.12,0,.01,0,{n:10}),{rz:Math.PI/2,ry:r});
  K.cyl('gem','#5a92e4',.4,.4,.012,-.72,.0,.3,{n:20,s:[1.2,1,.7]});crates(K,'#a5794a',[[.62,0,-.16,.32,.5]])};
KEYOF.ccart=()=>1;
// pH 측정기: 화면이 달린 기둥과 물에 담근 전극
MODEL.phm=(K,o)=>{const c={n:'#7fe0a0',a:'#f2dc5a',k:'#7fb4ff',c:'#d8a0f0',t:'#ffb060'}[o.z];K.cyl('metal','#66727a',.2,.18,.06,0,0,0,{n:14}).rod('metal','#93a1a9',[0,.05,0],[0,.82,0],.03,.026,{n:9});
  K.at(0,.8,.02,K=>{K.box('metal','#3a464e',.44,.32,.14,0,0,0,{b:.02}).box('glow',c,.3,.15,.012,0,.12,.07,{b:0}).box('metal','#e4eaec',.46,.03,.16,0,.32,0,{b:.008});for(let i=0;i<3;i++)K.cyl('gold',['#e0443c','#3fa34d','#3f6fd8'][i],.018,.018,.014,-.1+i*.1,.055,.072,{rx:Math.PI/2,n:8})},{rx:-.3});
  K.tube('dark','#22282c',[[.18,.92,0],[.34,.8,.04],[.36,.3,.1],[.3,.06,.16]],.012,{n:6}).rod('glass','#d8eef6',[.3,.3,.16],[.3,.02,.16],.022,.018,{n:8})};
KEYOF.phm=()=>1;
Object.assign(TOPH,{ncourt:3.3,kware:1.9,kquarry:2.6,kchan:.6,cgate:2.1,cvine:1.4,cdoor:2.9,kgut:1.35,ccart:1.3,phm:1.3});
