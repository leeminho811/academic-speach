/* =========================================================
   절차적 모델링(Procedural Modeling): 건물·사물을 부품으로 조립
   모든 모델은 발자국(칸) 가운데가 원점이고 정면은 +z(남쪽)
   ========================================================= */
const WINC='#ffc46e',GOLD='#e0a93e',IRON='#3a3f48';
// 창문: 정면(+z)에 붙는다. o.ry로 옆면에도 쓴다
function win(K,x,y,z,w,h,o={}){const f=o.f||'#e8e2d4',ry=o.ry||0;K.at(x,y,z,K=>{
  if(o.arch){K.arch('paint',f,w+.1,h+.09,.07,0,-.05,0,{pt:o.pt});K.arch(o.m||'win',o.c||WINC,w,h-.02,.09,0,0,.004,{pt:o.pt})}
  else{K.box('paint',f,w+.1,h+.1,.07,0,-.05,0);K.box(o.m||'win',o.c||WINC,w,h,.09,0,0,.002,{b:.004})}
  if(!o.plain){K.box('paint',f,.025,h,.11,0,0,.002,{b:0});K.box('paint',f,w,.025,.11,0,h*.52,.002,{b:0})}
  if(o.sill!==0)K.box('stone',f,w+.2,.05,.15,0,-.09,.03)},{ry})}
function door(K,x,z,w,h,c,o={}){K.at(x,0,z,K=>{K.arch('stone',o.f||'#d8cdb4',w+.16,h+.1,.1,0,0,0,{pt:o.pt});K.arch('wood',c,w,h,.13,0,0,.005,{pt:o.pt});K.ball('gold',GOLD,.024,w*.28,h*.42,.08,{n:8});K.box('stone',o.f||'#d8cdb4',w+.34,.07,.3,0,0,.13)},{ry:o.ry||0})}
const smokeAt=[];                                            // 굴뚝 위치 (입자용)
function chimney(K,x,y,z,h,c='#a05a44'){K.box('brick',c,.26,h,.26,x,y,z).box('stone','#b8ab98',.33,.07,.33,x,y+h,z).box('dark','#1c1816',.16,.03,.16,x,y+h+.06,z)}
function planks(K,c,x0,x1,y,z,d){K.box('wood',c,x1-x0,.06,d,(x0+x1)/2,y,z)}
function stripes(K,a,b,w,d,x,y,z,n,o={}){for(let i=0;i<n;i++){const X=x-w/2+w/n*(i+.5);K.at(X,y,z,K=>K.box('cloth',i%2?b:a,w/n+.002,.035,d,0,0,0,{b:0}).box('cloth',i%2?b:a,w/n+.002,.13,.03,0,-.11,d/2-.015,{b:0}),{rx:o.rx||0})}}
function crates(K,c,list){for(const [x,y,z,s,r] of list)K.at(x,y,z,K=>{K.box('wood',c,s,s,s);for(const q of [-1,1])K.box('wood',dk(c,.25),s+.03,.05,s+.03,0,q>0?s-.05:0,0)},{ry:r||0})}
function flag(K,x,y,z,c,w=.36,h=.62){K.cyl('gold',GOLD,.02,.02,w+.12,x-w/2-.06,y+.02,z,{rz:0,n:6}).box('cloth',c,w,h,.025,x,y-h,z,{b:0}).box('gold',GOLD,w,.03,.035,x,y-h,z,{b:0}).ball('gold',GOLD,.06,x,y-h*.45,z+.01,{n:8,s:[1,1,.3]})}
const cracks=(K,list,c='#4a4152')=>{for(const [x,y,z,l,r] of list){K.box('dark',c,.03,l,.02,x,y,z,{rz:r,b:0});K.box('dark',c,.022,l*.55,.02,x+Math.sin(-r)*l*.8,y+l*.55,z,{rz:r+.8,b:0})}};
const pipe=(K,c,pts,r)=>{K.tube('metal',c,pts,r,{n:10});for(const p of [pts[0],pts[pts.length-1]])K.ball('metal',dk(c,.2),r*1.25,...p,{n:10})};
const valve=(K,c,x,y,z,r,o={})=>K.at(x,y,z,K=>{K.torus('metal',c,r,.03,0,0,0);for(let i=0;i<3;i++)K.box('metal',c,r*2,.03,.03,0,-.015,0,{rz:i*Math.PI/3,b:0});K.cyl('metal','#777f86',.03,.03,.24,0,0,-.12,{rx:Math.PI/2,n:8})},o);

const MODEL={},KEYOF={};
/* ---------------- 뉴트랄리스: 아이보리 석조 · 남색과 적포도주색 지붕 · 금 ---------------- */
MODEL.ntower=K=>{
  K.cyl('stone','#e4d8be',1.72,1.66,.18,0,0,0,{n:8}).cyl('stone','#efe5cf',1.46,1.4,.2,0,.18,0,{n:8}).cyl('marble','#f6efdf',1.2,1.12,1.05,0,.38,0,{n:8});
  for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;K.at(Math.sin(a)*1.14,.38,Math.cos(a)*1.14,K=>K.cyl('marble','#fffaf0',.09,.08,1.02,0,0,0,{n:10}).box('gold',GOLD,.22,.06,.22,0,1.0,0),{ry:a})}
  K.cyl('stone','#efe5cf',1.3,1.24,.16,0,1.42,0,{n:8}).cyl('gold',GOLD,1.27,1.27,.05,0,1.57,0,{n:8});
  K.lathe('marble','#f4ecdb',[[.96,1.6],[.86,2.2],[.8,3.2],[.76,4.3],[.78,4.5],[.98,4.7],[1.02,4.86],[.98,4.9]],0,0,0,{n:16});
  for(const y of [2.35,3.4])K.torus('gold',GOLD,.86-(y-2.35)*.055,.04,0,y,0,{rx:Math.PI/2,n:28});
  for(let i=0;i<4;i++){const a=i/4*6.283;K.at(0,0,0,K=>{win(K,0,2.55,.84,.2,.6,{arch:1,plain:1,f:'#d9caa6'});win(K,0,3.6,.795,.17,.5,{arch:1,plain:1,f:'#d9caa6'})},{ry:a})}
  // 저울 장식: 정면의 천칭
  K.at(0,1.75,.98,K=>{K.torus('gold',GOLD,.3,.035,0,.2,0,{n:26}).box('gold',GOLD,.62,.04,.04,0,.2,0).box('gold',GOLD,.04,.36,.04,0,.02,0);for(const s of [-1,1])K.dome('gold',GOLD,.1,.07,.26*s,.08,0,{rx:Math.PI,n:10})});
  K.cyl('marble','#fffaf0',.62,.58,.14,0,4.9,0,{n:16});
  for(let i=0;i<6;i++){const a=i/6*6.283,x=Math.cos(a)*.56,z=Math.sin(a)*.56;K.tube('gold',GOLD,[[x,5,z],[x*1.32,5.4,z*1.32],[x*1.1,5.95,z*1.1],[x*.42,6.35,z*.42]],.035,{n:6})}
  K.torus('gold',GOLD,.3,.05,0,6.35,0,{rx:Math.PI/2,n:20}).lathe('gold',GOLD,[[.06,6.35],[.04,6.6],[.09,6.68],[0,7.1]],0,0,0,{n:8});
  door(K,0,1.12,.62,.95,'#5a3a24',{f:'#e9dfc8'});
  for(const s of [-1,1]){flag(K,s*.72,1.4,1.02,s>0?'#2a4d9b':'#7a1f3d',.24,.7)}
};
function nHouse(K,o){const v=o.v,red=v%2,rc=red?'#9a3048':'#34559c',wall=['#efe4cb','#ead9bd','#f1e8d6','#e6d8c0'][v],lit=!o.east||S.q.t>=2,m=lit?'win':'winOff',c=lit?WINC:'#46536a';
  K.box('stone','#cfc2a4',2.86,.26,1.86);K.box('plaster',wall,2.7,1.45,1.7,0,.24,0);
  for(const x of [-1.33,1.33])for(const z of [-.83,.83])K.box('stone','#dccfb2',.16,1.45,.16,x,.24,z);
  K.box('stone','#dccfb2',2.82,.12,1.82,0,1.66,0);
  if(v===0||v===2){K.hip('roof',rc,3.1,.95,2.1,0,1.76,0);const dx=v?.72:-.72;K.cyl('stone','#efe4cb',.46,.44,.72,dx,1.9,0,{n:14}).torus('gold',GOLD,.46,.035,dx,2.62,0,{rx:Math.PI/2}).dome('roof',rc,.47,.55,dx,2.62,0,{n:18}).lathe('gold',GOLD,[[.05,0],[.03,.12],[.07,.2],[0,.42]],dx,3.15,0,{n:8});
    for(let i=0;i<4;i++)K.at(dx,0,0,K=>win(K,0,2.12,.44,.15,.32,{arch:1,plain:1,m,c,sill:0}),{ry:i*Math.PI/2})}
  else{K.gable('roof',rc,3.08,1.15,2.12,0,1.76,0);K.at(-.7,2.05,.62,K=>{K.box('plaster',wall,.6,.52,.6);K.gable('roof',rc,.72,.36,.76,0,.5,0,{ry:Math.PI/2});win(K,0,.12,.31,.24,.28,{m,c,sill:0})});chimney(K,.85,2.1,-.35,.95)}
  door(K,0,.9,.46,.92,red?'#4a2a32':'#2c3c62');
  for(const x of [-.86,.86]){win(K,x,.72,.87,.38,.5,{arch:1,m,c});K.box('wood','#7a5230',.62,.13,.16,x,.5,.95);for(let i=0;i<5;i++)K.ball('leafy',['#e0506a','#f2c14a','#f4f1ea'][(i+v)%3],.055,x-.24+i*.12,.68,.96,{n:6});for(const s of [-1,1])K.box('wood',red?'#7a1f3d':'#2a4d9b',.12,.52,.05,x+s*.29,.71,.89)}
  for(const s of [-1,1])win(K,s*1.37,.8,0,.36,.46,{ry:s*Math.PI/2,m,c});
  if(!red)flag(K,1.12,1.55,.9,'#2a4d9b',.2,.44)}
MODEL.nhouse=nHouse;KEYOF.nhouse=o=>!o.east||S.q.t>=2;
MODEL.ninn=K=>{
  K.box('stone','#c4b594',2.9,.7,1.9);K.box('plaster','#efe3c8',2.76,1.35,1.76,0,.7,0);
  for(const x of [-1.36,-.46,.46,1.36])K.box('wood','#5f3d26',.12,1.35,.1,x,.7,.88);
  for(const y of [.72,1.36,2.0])K.box('wood','#5f3d26',2.84,.1,.1,0,y,.88);
  for(const s of [-1,1])K.box('wood','#5f3d26',.1,.74,.08,s*.9,1.36,.9,{rz:s*.5});
  K.box('wood','#5f3d26',2.95,.1,2,0,2.05,0);K.gable('roof','#8f2f48',3.2,1.35,2.3,0,2.12,0);
  for(const x of [-.8,.8])K.at(x,2.35,.66,K=>{K.box('plaster','#efe3c8',.62,.56,.6);K.gable('roof','#8f2f48',.78,.4,.78,0,.54,0,{ry:Math.PI/2});win(K,0,.12,.31,.28,.3,{sill:0})});
  chimney(K,-1.05,2.5,-.4,1.1);door(K,0,.95,.56,1,'#4a2c1c');
  for(const x of [-.92,.92]){win(K,x,.95,.9,.46,.36,{f:'#5f3d26'});win(K,x*.5,1.5,.9,.3,.38,{f:'#5f3d26'})}
  for(const s of [-1,1])win(K,s*1.4,1.1,0,.4,.5,{ry:s*Math.PI/2,f:'#5f3d26'});
  K.box('wood','#5f3d26',.06,.06,.6,1.34,1.72,1.16).at(1.34,1.2,1.32,K=>{K.box('wood','#c99a56',.07,.42,.42);K.torus('gold',GOLD,.13,.02,.04,.22,0,{ry:Math.PI/2,n:16})});
  K.cyl('wood','#8a5a34',.17,.17,.42,-1.15,0,1.08,{n:12}).cyl('wood','#8a5a34',.17,.17,.42,-.78,0,1.12,{n:12})};
MODEL.nstall=(K,o)=>{const a=o.v?'#34559c':'#9a3048';
  for(const x of [-.9,.9])for(const z of [-.38,.38])K.cyl('wood','#8a6238',.035,.035,z>0?1.42:1.7,x,0,z,{n:8});
  stripes(K,a,'#f4ecda',2.1,1.12,0,1.56,0,8,{rx:.3});
  K.box('wood','#9a6e40',1.86,.5,.6,0,0,.05).box('wood','#b88a54',1.96,.06,.72,0,.5,.05);
  const it=o.v?['#c9a56b','#5a86c0','#e8d9b0','#8a4a5a']:['#e23c34','#f29a24','#8fc63a','#f6d63a'];
  for(let b=0;b<4;b++){const x=-.7+b*.47;K.box('wood','#7a5230',.42,.12,.5,x,.56,.05);for(let i=0;i<9;i++)o.v?K.cyl('paint',it[b],.05,.04,.13+.05*(i%2),x-.13+(i%3)*.13,.62,-.1+Math.floor(i/3)*.14,{n:8}):K.ball('paint',it[b],.066,x-.13+(i%3)*.13,.7+(i===4?.05:0),-.09+Math.floor(i/3)*.14,{n:8})}
  crates(K,'#a5794a',[[-1.02,0,.5,.26,.3]])};
MODEL.nseal=K=>{const op=S.q.co>=2;
  K.box('stone','#b9ad97',1.96,.3,.96);K.box('stone','#a89c88',.34,1.35,.8,-.78,.3,-.05).box('stone','#a89c88',.34,1.35,.8,.78,.3,-.05).box('stone','#b9ad97',1.96,.3,.9,0,1.62,-.05);
  K.arch('dark','#0c1012',1.2,1.3,.1,0,.3,-.2);
  if(!op){K.arch('metal','#59626e',1.16,1.26,.14,0,.3,.1);for(let i=-2;i<3;i++)K.box('metal','#3d454f',.05,1.1,.05,i*.22,.3,.2);for(const y of [.55,1.1])K.box('metal','#3d454f',1.12,.09,.06,0,y,.2);valve(K,'#b0772e',0,.92,.32,.18);
    ['#e2c52c','#3fa34d','#2f6fc4'].forEach((c,i)=>K.ball('glow',c,.05,-.3+i*.3,1.77,.42,{n:8}))}
  else{K.arch('metal','#59626e',.56,1.2,.09,-.86,.3,.42,{ry:1.2});['#3fa34d','#3fa34d','#3fa34d'].forEach((c,i)=>K.ball('glow',c,.05,-.3+i*.3,1.77,.42,{n:8}));K.box('glow','#1f6fa8',.9,.05,.1,0,.32,-.1)}};
KEYOF.nseal=()=>S.q.co>=2;
MODEL.nsluice=K=>{const ok=S.q.n>=3;
  K.box('stone','#bfb298',1.9,.5,1.9);K.box('stone','#d2c6aa',1.7,.12,1.7,0,.5,0);
  for(const x of [-.7,.7])K.box('stone','#cbbd9f',.3,1.7,.4,x,.6,-.2);K.box('stone','#d8ccb0',1.9,.24,.5,0,2.2,-.2).gable('roof','#34559c',2.1,.42,.8,0,2.42,-.2);
  K.box('metal','#5c6670',1.05,.95,.1,0,ok?1.25:.6,-.2);for(let i=-2;i<3;i++)K.box('metal','#434b54',.06,.95,.14,i*.22,ok?1.25:.6,-.2);
  K.cyl('metal','#8a939c',.04,.04,1.0,-.25,1.2,-.2,{n:8}).cyl('metal','#8a939c',.04,.04,1.0,.25,1.2,-.2,{n:8});
  valve(K,'#c0392b',-.42,1.05,.5,.2);valve(K,'#2a5fbf',.42,1.05,.5,.2);for(const x of [-.42,.42])K.cyl('metal','#5a5a62',.05,.06,.5,x,.6,.42,{n:8});
  K.box(ok?'glow':'dark',ok?'#4fd0ff':'#33383c',.3,.12,.06,0,2.26,.07)};
KEYOF.nsluice=()=>S.q.n>=3;
MODEL.barr=(K,o)=>{const c=o.v?'#34559c':'#9a3048';K.at(0,.13,0,K=>{for(const x of [-.36,.36]){K.box('wood','#7a5230',.07,.72,.07,x,0,.12,{rx:.2}).box('wood','#7a5230',.07,.72,.07,x,0,-.12,{rx:-.2})}
  for(const [y,s] of [[.28,.05],[.52,-.05]])for(let i=0;i<6;i++)K.box('wood',i%2?'#f1e8d4':c,.165,.15,.05,-.41+i*.165,y+s*(i-2.5)*.1,.13,{b:.004});
  K.cyl('wood','#6b4a2b',.025,.025,1.3,.3,0,0,{n:6}).box('cloth',c,.02,.3,.42,.3,.95,.21,{b:0})})};
KEYOF.barr=()=>1;
const lampOn=o=>o.k==='tlamp'?S.q.t>=2:(!o.east||S.q.t>=2);
MODEL.nlamp=(K,o)=>{const on=lampOn(o);K.cyl('stone','#cbbd9f',.17,.13,.16,0,0,0,{n:8}).cyl('metal',IRON,.045,.03,1.5,0,.14,0,{n:8}).torus('gold',GOLD,.06,.018,0,.5,0,{rx:Math.PI/2,n:12});
  K.cyl('metal',IRON,.07,.13,.06,0,1.62,0,{n:6}).cyl(on?'lamp':'winOff',on?'#ffb95a':'#39424c',.075,.105,.24,0,1.68,0,{n:6,b:0}).lathe('metal',IRON,[[.17,0],[.1,.07],[.03,.15],[0,.24]],0,1.92,0,{n:6})};
KEYOF.nlamp=lampOn;
MODEL.ncypress=K=>K.cyl('bark','#6b4a30',.07,.05,.4,0,0,0,{n:7});

/* ---------------- 아시디아: 석영 · 사암 · 청록 양파 돔 · 황금 ---------------- */
MODEL.apalace=K=>{const ok=S.q.a2>=4,q='#efe8f8',q2='#ddd0ee',te='#2aa79b';
  K.box('stone','#dcbf90',7.9,.3,3.9).box('quartz',q2,7.6,.16,3.6,0,.3,0);
  K.box('quartz',q,6.1,2.1,2.7,0,.46,-.3).box('gold',GOLD,6.2,.09,2.8,0,2.5,-.3).box('quartz',q2,6.3,.3,2.9,0,2.58,-.3);
  for(let i=0;i<13;i++)K.arch('quartz',q,.3,.32,.14,-3+i*.5,2.86,1.05,{pt:1});
  // 가운데 큰 돔
  K.cyl('quartz',q,1.25,1.2,.75,0,2.86,-.35,{n:24}).torus('gold',GOLD,1.22,.06,0,3.6,-.35,{rx:Math.PI/2,n:32}).onion('paint',te,1.22,2.35,0,3.6,-.35,{n:30}).lathe('gold',GOLD,[[.09,0],[.05,.16],[.13,.28],[.03,.42],[0,.8]],0,5.86,-.35,{n:10});
  for(let i=0;i<8;i++)K.at(0,0,-.35,K=>win(K,0,2.98,1.22,.24,.44,{arch:1,pt:1,plain:1,c:'#7fe8d8',f:GOLD,sill:0}),{ry:i/8*6.283});
  for(const s of [-1,1]){K.cyl('quartz',q,.62,.6,.5,s*2.1,2.86,-.3,{n:18}).torus('gold',GOLD,.61,.04,s*2.1,3.35,-.3,{rx:Math.PI/2}).onion('paint',te,.6,1.2,s*2.1,3.35,-.3,{n:22}).lathe('gold',GOLD,[[.05,0],[.03,.1],[.07,.17],[0,.42]],s*2.1,4.5,-.3,{n:8})}
  // 네 귀퉁이 첨탑: 고치기 전에는 오른쪽 앞 탑이 무너져 있다
  for(const [x,z] of [[-3.45,1.3],[3.45,1.3],[-3.45,-1.45],[3.45,-1.45]]){const broke=!ok&&x>0&&z>0,h=broke?2.5:4.4;
    K.cyl('quartz',q,.44,.36,h,x,.46,z,{n:14});for(const y of [1.5,2.9])if(y<h)K.torus('gold',GOLD,.42,.035,x,y,z,{rx:Math.PI/2,n:20});
    if(!broke){K.cyl('quartz',q2,.5,.5,.14,x,4.86,z,{n:14}).cyl('gold',GOLD,.33,.33,.42,x,5,z,{n:10,open:1}).onion('paint',te,.42,.95,x,5.35,z,{n:18}).lathe('gold',GOLD,[[.04,0],[.06,.12],[0,.36]],x,6.26,z,{n:8})}
    else{for(let i=0;i<9;i++)K.rock('quartz',q2,.12+hash(i,1,5)*.16,x+(hash(i,2,5)-.5)*.9,.5+(i<4?2.5:.05),z+(i<4?(hash(i,3,5)-.5)*.6:.2+hash(i,3,5)*.5),i,{d:1});K.onion('paint',dk(te,.2),.4,.9,x-.62,.72,z+.42,{rz:1.9,rx:.4,n:16});for(let i=0;i<4;i++)K.cyl('wood','#8a5a34',.03,.03,2.6,x+(i<2?-.55:.55),.4,z+(i%2?-.5:.5),{n:6});for(const y of [1.4,2.6])K.box('wood','#a07a48',1.3,.05,.3,x,y,z+.55)}}
  // 정문
  K.box('quartz',q,2.3,2.7,.5,0,.46,1.2).arch('gold',GOLD,1.36,2.2,.12,0,.46,1.42,{pt:1}).arch('dark','#2a2036',1.2,2.06,.14,0,.46,1.43,{pt:1}).arch('lamp','#ffb24d',.5,1.1,.16,0,.5,1.43,{pt:1});
  for(let i=0;i<4;i++)K.box('marble','#fdf6ea',2.2-i*.2,.12,.26,0,.02+i*.12,2.05-i*.14);
  K.box('cloth','#1f7d77',.8,.02,1,0,.47,1.8,{b:0});
  for(const s of [-1,1]){for(const i of [0,1])win(K,s*(1.65+i*.85),1.1,1.06,.36,.85,{arch:1,pt:1,plain:1,c:'#7fe8d8',f:GOLD});flag(K,s*.92,2.75,1.48,'#1f7d77',.3,1.1);K.at(s*1.35,.46,1.6,K=>K.cyl('gold',GOLD,.13,.18,.3,0,0,0,{n:10}).ball('leafy','#5a9a4a',.22,0,.45,0,{n:10}))
    for(const z of [-.9,.1])win(K,s*3.06,1.1,z,.34,.8,{ry:s*Math.PI/2,arch:1,pt:1,plain:1,c:'#7fe8d8',f:GOLD})}
  if(!ok)cracks(K,[[-2.6,.7,1.07,.9,.3],[-.7,2.3,1.46,.7,-.4],[2.4,1.7,1.07,.7,.5],[2.9,.6,1.07,.8,-.3],[1.2,.6,1.07,.6,.4]]);
  else for(const x of [-2.6,2.9])K.box('gold','#f2d27a',.05,.8,.02,x,.8,1.07,{rz:.3,b:0})};
KEYOF.apalace=()=>S.q.a2>=4;
MODEL.aquartz=(K,o)=>{const ok=S.q.a2>=4,q=['#eee6f8','#f0dfe8','#e6e4f8'][o.v],q2=dk(q,.12);
  K.box('stone','#dcbf90',2.9,.2,1.9).box('quartz',q,2.64,1.5,1.62,0,.2,-.05);
  for(const x of [-1.32,1.32])for(const z of [-.84,.74])K.cyl('quartz',q2,.12,.1,1.68,x,.2,z,{n:8});
  K.box('gold',GOLD,2.72,.06,1.7,0,1.67,-.05).box('quartz',q2,2.66,.05,1.64,0,1.71,-.05,{b:0});
  for(let i=0;i<7;i++)for(const z of [-.84,.74])K.box('quartz',q2,.2,.18,.12,-1.2+i*.4,1.76,z);
  const cx=o.v===1?-.55:.5;K.cyl('quartz',q,.6,.58,.26,cx,1.74,-.05,{n:18}).torus('gold',GOLD,.58,.035,cx,2,-.05,{rx:Math.PI/2}).onion('paint',['#2aa79b','#c9772f','#7b5fa8'][o.v],.56,1.05,cx,2,-.05,{n:22}).lathe('gold',GOLD,[[.04,0],[.06,.1],[0,.34]],cx,3,-.05,{n:8});
  // 지붕에 자란 석영 결정
  for(const [x,z,r,h,t] of [[-cx*1.7,.1,.13,.62,.1],[-cx*1.7+.18,-.1,.09,.42,-.3],[-cx*1.7-.17,-.05,.08,.36,.35]])K.crystal('gem','#e6d8ff',r,h,x,1.72,z,{rz:t});
  door(K,o.v===2?-.6:.55,.79,.42,.98,'#7a4a2a',{pt:1,f:'#dcbf90'});for(const x of o.v===2?[.1,.8]:[-.8,-.2])win(K,x,.72,.77,.3,.52,{arch:1,pt:1,plain:1,c:'#8ff0e0',f:GOLD});
  for(const s of [-1,1])win(K,s*1.33,.75,-.05,.3,.52,{ry:s*Math.PI/2,arch:1,pt:1,plain:1,c:'#8ff0e0',f:GOLD});
  K.box('cloth',['#1f7d77','#c0592b','#6a4a98'][o.v],.8,.03,.5,o.v===2?-.6:.55,1.34,1,{rx:.35,b:0});
  if(!ok){cracks(K,[[1,.35,.78,.7,.3],[-1.05,.8,.78,.6,-.4],[.05,.4,.78,.5,.5]]);for(let i=0;i<5;i++)K.rock('quartz',q2,.09+hash(i,o.x,6)*.09,1.1+hash(i,o.x,7)*.3,.05,.8+hash(i,o.y,8)*.2,i+o.x,{d:1})}};
KEYOF.aquartz=()=>S.q.a2>=4;
MODEL.astall=(K,o)=>{const w=o.w,a=o.v?'#7b5fa8':'#2aa79b';for(const x of [-w/2+.1,w/2-.1])for(const z of [-.38,.38])K.cyl('wood','#a07a48',.03,.03,z>0?1.3:1.6,x,0,z,{n:8});
  stripes(K,a,'#f6e8c8',w+.1,1.1,0,1.46,0,w*4,{rx:.3});K.box('cloth',dk(a,.2),w-.16,.46,.5,0,0,0).box('wood','#b88a54',w-.06,.05,.62,0,.46,0);
  const n=w*3;for(let i=0;i<n;i++){const x=-w/2+.24+i*(w-.46)/(n-1),c=['#d8542a','#e8b22e','#a8342a','#6f8f3a','#c98a3a','#7a3a2a'][i%6];K.cyl('cloth','#d8c49a',.1,.115,.12,x,.51,.06,{n:10}).lathe('leafy',c,[[.1,0],[.07,.07],[0,.14]],x,.62,.06,{n:10})}};
MODEL.amine=K=>{
  for(const [x,y,z,r,s] of [[-1.05,.5,-.3,.95,3],[1.05,.45,-.3,.95,5],[0,1.65,-.5,1.05,7],[-.7,1.3,-.5,.8,9],[.75,1.25,-.5,.8,11]])K.rock('rock','#a79c93',r,x,y,z,s,{d:3,fl:.95});
  K.arch('dark','#0d0b0c',1.1,1.35,.4,0,0,.3);for(const s of [-1,1])K.box('wood','#6b4a2b',.15,1.35,.2,s*.58,0,.56);K.box('wood','#7a5632',1.5,.18,.24,0,1.32,.56);
  for(const s of [-1,1])K.box('metal','#7a6a5a',.04,.05,1,s*.2,.02,.6,{b:0});for(let i=0;i<4;i++)K.box('wood','#5a3f28',.66,.04,.1,0,0,.25+i*.25,{b:0});
  K.at(.28,1.05,.72,K=>K.cyl('metal',IRON,.05,.05,.05,0,.2,0,{n:6}).ball('lamp','#ffb24d',.065,0,.12,0,{n:8}));
  K.at(1.12,0,.75,K=>{K.box('metal','#5a5550',.5,.3,.36,0,.12,0);for(const x of [-.15,.15])for(const z of [-.16,.16])K.cyl('metal','#33302e',.08,.08,.05,x,.08,z,{rx:Math.PI/2,n:10});for(let i=0;i<6;i++)K.rock('rock','#cfc4bc',.09,-.15+(i%3)*.15,.45,-.07+Math.floor(i/3)*.14,i,{d:1})})};
MODEL.apipe=K=>{const ok=S.q.a1>=3;pipe(K,'#7d6a58',[[.7,.42,0],[.2,.42,0],[-.35,.42,0]],.17);K.torus('metal','#54483c',.19,.045,-.2,.42,0,{ry:Math.PI/2,n:16}).box('stone','#a8977c',.2,.3,.3,.1,0,0);valve(K,'#c0392b',.1,.78,0,.14,{rx:-Math.PI/2});
  if(ok)K.cyl('metal','#b8342a',.2,.2,.08,-.42,.42,0,{rz:Math.PI/2,n:14});else K.cyl('dark','#14110f',.13,.13,.03,-.52,.42,0,{rz:Math.PI/2,n:14})};KEYOF.apipe=()=>S.q.a1>=3;
function frond(K,c,x,y,z,a,l,droop){const V=[],F=[],N=9;for(let i=0;i<=N;i++){const t=i/N,r=t*l,h=Math.sin(t*2.1)*.22*l-t*t*droop*l,w=Math.sin(Math.min(1,t*1.15+.12)*Math.PI)*.17*l+.01,e=i%2?1:.62;for(const s of [-1,0,1])V.push([Math.cos(a)*r-Math.sin(a)*w*s*e,h-(s?.055*l*e:0),Math.sin(a)*r+Math.cos(a)*w*s*e]);if(i){const q=(i-1)*3;for(const s of [0,1])F.push([q+s,q+s+1,q+s+4],[q+s,q+s+4,q+s+3])}}K.put(poly(V,F),'leafy',c,x,y,z,{})}
MODEL.apalm=(K,o)=>{const h=1.9+hash(o.x,o.y,41)*.9,b=(hash(o.x,o.y,42)-.5)*.7,a0=hash(o.x,o.y,43)*6;K.tube('bark','#a5794a',[[0,-.1,0],[b*.35,h*.4,0],[b*.8,h*.75,0],[b,h,0]],.085,{n:8});K.cyl('bark','#8a6238',.17,.1,.18,0,-.03,0,{n:9});
  for(let i=0;i<9;i++)frond(K,i%2?'#7da04a':'#5f8a3c',b,h,0,a0+i*.698,1.05+hash(i,o.x,44)*.3,.55+hash(i,o.y,45)*.45);for(let i=0;i<4;i++)K.ball('paint','#b8622a',.06,b+Math.cos(i*1.6)*.1,h-.09,Math.sin(i*1.6)*.1,{n:7})};
MODEL.acactus=(K,o)=>{const c='#5f9a58',h=.8+hash(o.x,o.y,46)*.5;K.lathe('leafy',c,[[.13,0],[.17,.2],[.17,h*.8],[.1,h*.96],[0,h]],0,0,0,{n:9});K.tube('leafy',c,[[.1,h*.4,0],[.34,h*.42,0],[.36,h*.75,0]],.075,{n:7});K.tube('leafy',c,[[-.1,h*.55,0],[-.3,h*.56,0],[-.32,h*.85,0]],.065,{n:7});K.ball('leafy',c,.075,.36,h*.75,0,{n:7}).ball('leafy',c,.065,-.32,h*.85,0,{n:7}).ball('leafy','#f0708a',.07,0,h,0,{n:7})};
MODEL.acrystal=(K,o)=>{const r0=hash(o.x,o.y,47)*3;for(let i=0;i<6;i++){const a=r0+i*1.05,t=.25+hash(i,o.x,48)*.4;K.at(Math.cos(a)*.13,-.05,Math.sin(a)*.13,K=>K.crystal('gem',['#e6d8ff','#f4ecff','#d0bcf0'][i%3],.07+hash(i,o.y,49)*.06,.4+hash(i,o.x+o.y,50)*.55),{rz:-Math.cos(a)*t,rx:Math.sin(a)*t})}K.crystal('gem','#fbf6ff',.13,.95,0,-.05,0)};
MODEL.arock=(K,o)=>{K.rock('rock','#c9a684',.42,0,.16,0,o.x*3+o.y,{d:3});K.rock('rock','#b8906e',.2,.36,.06,.2,o.x+o.y*5,{d:2})};

/* ---------------- 알칼리아: 대리석 · 유리 · 청록 발광 ---------------- */
const TEAL='#58e0e8';
MODEL.khub=K=>{K.box('marble','#e2e8ea',4.9,.24,2.9).box('marble','#f6f8f8',4.6,1.5,2.4,0,.24,-.15).box('metal','#a8b4bc',4.7,.1,2.5,0,1.72,-.15);
  K.cyl('marble','#f2f5f5',1.3,1.2,.5,0,1.8,-.15,{n:28}).torus('glow',TEAL,1.24,.035,0,2.22,-.15,{rx:Math.PI/2,n:40});
  K.dome('glass','#bdeef4',1.16,1.12,0,2.3,-.15,{n:28});for(let i=0;i<8;i++){const p=[];for(let j=0;j<=8;j++){const a=j/8*Math.PI/2;p.push([Math.cos(a)*1.17,2.3+Math.sin(a)*1.13,-.15])}K.at(0,0,-.15,K=>K.tube('metal','#c9d4da',p.map(([x,y])=>[x,y,0]),.022,{n:5}),{ry:i/8*6.283})}
  K.cyl('metal','#b8c4cc',.05,.02,1.1,0,3.4,-.15,{n:8}).ball('glow',TEAL,.1,0,4.55,-.15,{n:12}).crystal('glow',TEAL,.24,.8,0,2.35,-.15);
  for(const s of [-1,1]){K.cyl('marble','#fafbfb',.44,.4,2.5,s*2.02,.24,.65,{n:18});for(const y of [.9,1.6,2.3])K.torus('glow',TEAL,.44,.022,s*2.02,y,.65,{rx:Math.PI/2,n:24});K.dome('glass','#bdeef4',.42,.42,s*2.02,2.74,.65,{n:18}).ball('glow',TEAL,.13,s*2.02,2.85,.65,{n:10});
    for(const i of [0,1])win(K,s*(.86+i*.52),.6,1.07,.36,.86,{f:'#c4ced4',c:'#a8f0ff',plain:1})
    for(const z of [-.8,-.1])win(K,s*2.31,.6,z,.4,.86,{ry:s*Math.PI/2,f:'#c4ced4',c:'#a8f0ff',plain:1})}
  K.box('metal','#8d9aa2',1.06,1.3,.14,0,.24,1.08).box('glass','#bdeef4',.8,1.1,.1,0,.26,1.16).box('glow',TEAL,1.1,.05,.18,0,1.52,1.1);for(let i=0;i<3;i++)K.box('marble','#fbfcfc',1.5-i*.16,.09,.24,0,.01+i*.085,1.42-i*.12)};
MODEL.ktower=(K,o)=>{const ok=S.q.k>=3,h=[3.7,4.5,3.2][o.v],c='#f4f7f7';
  K.box('marble','#dde4e6',2.9,.2,1.9);K.at(0,.2,-.05,K=>{const g=['c','r','c'][o.v];
    if(g==='c'){K.cyl('marble',c,.86,.78,h,0,0,0,{n:24});for(let y=.55;y<h-.3;y+=.52)K.cyl('win','#9fe6f6',.845-.08*y/h+.012,.84-.08*y/h+.012,.2,0,y,0,{n:24,open:1});for(let i=0;i<6;i++){const a=i/6*6.283;K.at(Math.sin(a)*.83,0,Math.cos(a)*.83,K=>K.box('marble',c,.12,h,.1),{ry:a})}K.cyl('marble','#e4eaec',.98,.9,.14,0,h,0,{n:24}).dome('glass','#bdeef4',.72,.6,0,h+.14,0,{n:22}).ball('glow',TEAL,.16,0,h+.3,0,{n:10}).cyl('metal','#b8c4cc',.03,.015,.8,0,h+.72,0,{n:6})}
    else{K.box('marble',c,1.6,h,1.4);K.box('marble','#e4eaec',1.1,h*.75,1.62,0,0,0);for(let y=.5;y<h-.3;y+=.5){K.box('win','#9fe6f6',1.36,.22,1.44,0,y,0,{b:.004});K.box('win','#9fe6f6',1.63,.22,1.1,0,y,0,{b:.004})}K.box('metal','#a8b4bc',1.72,.08,1.52,0,h,0).box('marble',c,.9,.4,.8,0,h+.08,0).torus('glow',TEAL,.34,.03,0,h+.72,0,{n:24}).cyl('metal','#b8c4cc',.03,.02,.9,0,h+.45,0,{n:6})}
    for(const s of [-1,1]){K.box('marble',c,.6,.95,1.2,s*1.12,0,.1);win(K,s*1.12,.3,.71,.3,.42,{plain:1,c:'#a8f0ff',f:'#c4ced4'});K.box('leafy','#6aa06a',.5,.12,1.05,s*1.12,.95,.1)}
    K.box('metal','#8d9aa2',.5,.86,.1,0,0,.84).box('glass','#bdeef4',.38,.76,.1,0,.02,.88).box('glow',TEAL,.56,.04,.14,0,.88,.85);
    if(!ok)for(let i=0;i<16;i++){const a=hash(i,o.x,51)*2.6-1.3,y=hash(i,o.y,52)*h*.8;K.at(0,y,0,K=>K.rock('leafy',i%3?'#c6b98c':'#a79a70',.1+hash(i,o.x,53)*.12,0,0,g==='c'?.83:.74,i,{d:1,s:[1.2,1.6,.22]}),{ry:g==='c'?a:0});}
  })};KEYOF.ktower=()=>S.q.k>=3;
MODEL.kdome=(K,o)=>{const r=1.12;K.cyl('marble','#e6ecee',1.32,1.28,.34,0,0,0,{n:28}).torus('glow',o.v?'#ffcf86':'#8fffb0',1.24,.025,0,.36,0,{rx:Math.PI/2,n:36});
  K.dome('glass','#c8f2f6',r,1.25,0,.36,0,{n:28});for(let i=0;i<8;i++){const p=[];for(let j=0;j<=8;j++){const a=j/8*Math.PI/2;p.push([Math.cos(a)*r*1.01,.36+Math.sin(a)*1.26,0])}K.at(0,0,0,K=>K.tube('metal','#dbe4e8',p,.024,{n:5}),{ry:i/8*6.283})}K.torus('metal','#dbe4e8',r*.79,.02,0,1.13,0,{rx:Math.PI/2,n:30}).ball('metal','#dbe4e8',.08,0,1.63,0,{n:10});
  if(!o.v){for(let i=0;i<14;i++){const a=i*2.4,d=.15+hash(i,3,54)*.7;K.ball('leafy',['#4f9a52','#7abf5a','#3f8a5a'][i%3],.13+hash(i,4,54)*.12,Math.cos(a)*d,.5+hash(i,5,54)*.5*(1-d),Math.sin(a)*d,{n:8});if(i%3===0)K.ball('leafy',['#f08ab8','#f2c14a','#fff'][i%4%3],.06,Math.cos(a)*d,.85-d*.2,Math.sin(a)*d+.12,{n:6})}}
  else{K.box('marble','#fff',.9,.5,.7,0,.36,-.1).box('win',WINC,.5,.3,.05,0,.45,.26,{b:0}).box('wood','#b88a54',.5,.08,.3,.5,.45,.5);K.ball('lamp','#ffc46e',.09,0,1.2,0,{n:8})}
  K.box('metal','#8d9aa2',.64,.86,.3,0,0,1.18).box('glass','#c8f2f6',.46,.7,.1,0,.04,1.32)};
MODEL.kpharm=K=>{K.box('marble','#dde4e6',2.9,.18,1.9).box('marble','#f6f8f8',2.66,1.5,1.6,0,.18,-.08).box('metal','#a8b4bc',2.8,.09,1.74,0,1.68,-.08).box('marble','#e8eef0',2.2,.3,1.2,0,1.76,-.08);
  K.at(0,2.06,.2,K=>K.box('marble','#fff',.62,.62,.14).box('glow','#4fe08a',.42,.13,.18,0,.245,0,{b:.01}).box('glow','#4fe08a',.13,.42,.18,0,.1,0,{b:.01}));
  for(const s of [-1,1]){win(K,s*.86,.52,.74,.62,.72,{c:'#d8fbff',f:'#9aa8ae',plain:1});K.box('marble','#fff',.6,.03,.08,s*.86,.86,.81);for(let i=0;i<8;i++)K.cyl('gem',['#e2574c','#3b6fd1','#f2d02e','#4fb06a'][i%4],.035,.03,.13+(i%2)*.05,s*.86-.24+(i%4)*.16,i<4?.53:.89,.81,{n:7});K.box('cloth',s>0?'#4fb08a':'#4fb08a',.8,.03,.34,s*.86,1.34,.88,{rx:.4,b:0})}
  door(K,0,.75,.44,.98,'#3f8a6a',{f:'#c4ced4'});for(const s of [-1,1])win(K,s*1.34,.55,-.08,.5,.6,{ry:s*Math.PI/2,c:'#d8fbff',f:'#9aa8ae',plain:1})};
MODEL.kdepot=K=>{K.box('metal','#7d878e',2.9,.12,1.9).box('metal','#9aa8b0',2.7,1.2,1.7,0,.12,0,{b:.03});for(let i=0;i<10;i++)K.box('metal','#85939b',.06,1.2,1.76,-1.22+i*.27,.12,0,{b:.01});
  {const p=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;p.push([Math.cos(a)*.9,Math.sin(a)*.55])}const V=[],F=[];for(const [z,y] of p)V.push([-1.42,y,z],[1.42,y,z]);for(let i=0;i<12;i++)F.push([i*2,i*2+1,i*2+3],[i*2,i*2+3,i*2+2]);for(let i=1;i<12;i++)F.push([1,i*2+3,i*2+1],[0,i*2,i*2+2]);K.put(poly(V,F.map(f=>[f[0],f[2],f[1]])),'metal','#aab8c0',0,1.32,0);K.put(poly(V,F),'metal','#aab8c0',0,1.32,0)}
  K.box('metal','#5a646c',1,1.02,.08,0,.12,.86);for(let i=0;i<8;i++)K.box('paint',i%2?'#1e2228':'#f2c230',.15,.13,.1,-.53+i*.152,1.18,.87,{rz:.4,b:0});
  for(const s of [-1,1]){win(K,s*.98,.55,.86,.4,.34,{f:'#5a646c',plain:1});K.at(s*.98,.98,.9,K=>K.ball('paint','#33404a',.1,0,.08,0,{n:10,s:[1,1.2,.6]}).ball('glass','#9fe6f6',.05,-.04,.1,.05,{n:8}).ball('glass','#9fe6f6',.05,.04,.1,.05,{n:8}))}
  for(let i=0;i<3;i++)K.cyl('metal',['#c0563c','#f2c230','#3b6fd1'][i],.11,.11,.5,1.16-i*.27,0,1.02,{n:12}).dome('metal',['#c0563c','#f2c230','#3b6fd1'][i],.11,.1,1.16-i*.27,.5,1.02,{n:12})};
MODEL.kpipe=K=>{const ok=S.q.k>=3;pipe(K,'#93a0a8',[[-.5,.4,0],[0,.4,0],[.42,.4,0]],.18);K.torus('metal','#66727a',.2,.045,.2,.4,0,{ry:Math.PI/2,n:16}).box('marble','#cfd6d9',.22,.26,.34,-.2,0,0);valve(K,'#c0392b',-.1,.78,0,.14,{rx:-Math.PI/2});
  if(ok)K.cyl('metal','#b8342a',.22,.22,.08,.48,.4,0,{rz:Math.PI/2,n:14});else{K.cyl('dark','#14110f',.14,.14,.03,.6,.4,0,{rz:Math.PI/2,n:14});for(let i=0;i<4;i++)K.box('paint',i%2?'#1e2228':'#f2c230',.09,.1,.38,-.42+i*.09,.36,0,{b:0})}};KEYOF.kpipe=()=>S.q.k>=3;
MODEL.kcrystal=(K,o)=>{for(let i=0;i<4;i++){const a=i*1.6+o.x,t=.3;K.at(Math.cos(a)*.12,-.04,Math.sin(a)*.12,K=>K.crystal('gem',i%2?'#c8eef6':'#e8fbff',.07+hash(i,o.x,55)*.05,.35+hash(i,o.y,56)*.4),{rz:-Math.cos(a)*t,rx:Math.sin(a)*t})}K.crystal('glowN','#48b8c8',.09,.7,0,0,0)};
MODEL.kvent=K=>{K.box('metal','#7a868e',.74,.16,.74);for(let i=0;i<5;i++)K.box('metal','#3a444c',.62,.04,.07,0,.16,-.24+i*.12,{b:0})};

/* ---------------- 크로마: 버섯 집 · 이끼 · 일곱 빛깔 ---------------- */
const MUSH=[[1,0],[1.02,.06],[.98,.2],[.86,.42],[.66,.62],[.4,.76],[.16,.83],[0,.85]];
function cap(K,c,r,x,y,z,o={}){const h=o.h||1;K.lathe('paint',c,MUSH.map(p=>[p[0]*r,p[1]*r*h]),x,y,z,{n:28,c2:lt(c,.22)});K.lathe('cloth','#f3e2c6',[[0,-.02],[r*.35,-.05],[r*.8,-.03],[r*1,.01]].reverse(),x,y,z,{n:28});for(let i=0;i<22;i++){const a=i/22*6.283;K.at(x,y-.035,z,K=>K.box('cloth','#e2c9a4',r*.62,.05,.02,r*.6,-.02,0,{b:0}),{ry:a})}
  for(let i=0;i<(o.n||9);i++){const a=i*2.4+(o.s||0),t=.18+hash(i,o.s||1,57)*.66,k=Math.floor(t*6),u=Math.sqrt(1-t*t*.72);K.at(x+Math.cos(a)*r*Math.sqrt(1-t*t)*.98,y+t*.85*r*h,z+Math.sin(a)*r*Math.sqrt(1-t*t)*.98,K=>K.ball(o.gl?'glowN':'paint',o.gl||'#fff4e4',.1*r+hash(i,2,58)*.07*r,0,0,0,{n:9,s:[1,.45,1]}),{rz:-Math.cos(a)*(1.35-t*1.2),rx:Math.sin(a)*(1.35-t*1.2)})}}
MODEL.cmush=(K,o)=>{const c=['#d8405e','#e88ab4','#8a5cb8'][o.v]||'#d8405e';K.lathe('plaster','#f2e4c8',[[.68,0],[.74,.16],[.62,.6],[.56,1.05],[.6,1.35]],0,0,0,{n:22,c2:'#fff4de'});cap(K,c,1.02,0,1.25,0,{s:o.v*3+1,h:.95});
  door(K,0,.62,.4,.76,'#7a4a2c',{f:'#a8845a'});for(const s of [-1,1])K.at(0,0,0,K=>win(K,0,.66,.64,.22,.24,{f:'#a8845a',arch:1}),{ry:s*.95});K.at(0,0,0,K=>win(K,0,.66,.64,.22,.24,{f:'#a8845a',arch:1}),{ry:Math.PI});
  for(let i=0;i<5;i++){const a=.7+i*.3+(i>2?3.4:0);K.at(Math.sin(a)*.84,0,Math.cos(a)*.84,K=>K.cyl('plaster','#f2e4c8',.03,.025,.16,0,0,0,{n:7}).dome('paint',i%2?c:'#e8c24a',.09,.08,0,.15,0,{n:10}))}
  if(o.v===2){K.tube('metal','#8a6a4a',[[.4,1.7,-.2],[.55,2.1,-.2],[.55,2.6,-.2]],.09,{n:9}).cyl('metal','#6a4a34',.15,.12,.08,.55,2.6,-.2,{n:10});K.at(.78,0,.5,K=>K.cyl('metal','#4a4a50',.2,.24,.26,0,.12,0,{n:12}).ball('glowN','#ff8a3a',.12,0,.06,0,{n:8}))}};
MODEL.cmaster=K=>{
  K.rock('rock','#8f9a86',1.0,-1.35,.05,.5,3,{fl:.35}).rock('rock','#8f9a86',.9,1.4,.05,.4,5,{fl:.35});
  K.lathe('plaster','#efe0c2',[[1.36,0],[1.42,.2],[1.18,.9],[1.05,1.6],[1.1,2.1]],0,0,-.1,{n:28,c2:'#fff2d8'});cap(K,'#6a4a9a',1.82,0,1.95,-.1,{s:4,h:.92,n:13,gl:'#c9a0ff'});
  // 옆으로 난 작은 버섯 탑과 전망 발코니
  K.lathe('plaster','#efe0c2',[[.42,0],[.4,1.5],[.44,2.7]],1.5,0,-.45,{n:16});cap(K,'#3f8f8a',.72,1.5,2.6,-.45,{s:9,h:1.1,n:7,gl:'#8ff0e0'});K.at(1.5,0,-.45,K=>{win(K,0,1.7,.41,.22,.34,{arch:1,f:'#8a6a48'});win(K,0,.8,.41,.2,.3,{arch:1,f:'#8a6a48'})});
  door(K,0,1.2,.6,1.05,'#5a3a78',{f:'#a8845a'});for(const s of [-1,1])K.at(0,0,-.1,K=>{win(K,0,.85,1.2,.36,.42,{arch:1,f:'#8a6a48'});},{ry:s*.62});K.at(0,0,-.1,K=>win(K,0,1.42,1.1,.4,.3,{arch:1,f:'#8a6a48',c:'#c9a0ff'}));
  // 지시약 선반: 빨주노초파남보 유리병
  for(const s of [-1,1])K.at(s*1.42,0,1.05,K=>{for(const x of [-.36,.36])K.box('wood','#7a5230',.05,.9,.22,x,0,0);for(const y of [.4,.8])K.box('wood','#9a6e40',.8,.04,.24,0,y,0);for(let i=0;i<8;i++){const c=RAIN[(i+(s>0?3:0))%8],y=i<4?.44:.84,x=-.27+(i%4)*.18;K.cyl('gem',c,.055,.055,.12,x,y,0,{n:9}).cyl('gem',c,.055,.022,.05,x,y+.12,0,{n:9}).cyl('wood','#c9a06a',.02,.02,.04,x,y+.17,0,{n:6})}},{ry:-s*.25});
  K.tube('metal','#6a5a4a',[[-.7,2.6,-.5],[-.85,3.2,-.5],[-.8,3.75,-.5]],.12,{n:10}).cyl('metal','#54463a',.2,.15,.1,-.8,3.72,-.5,{n:10});
  K.at(0,1.62,1.5,K=>{for(let i=0;i<7;i++)K.at(-.75+i*.25,-.05-.12*Math.sin(i/6*Math.PI),0,K=>K.ball('glowN',RAIN[i],.05,0,0,0,{n:8}));K.tube('dark','#3a2a20',[[-.8,.02,0],[0,-.13,0],[.8,.02,0]],.008,{n:4})})};
MODEL.cgarden=K=>{const full=S.garden&&S.gday!==S.day,fc=['#e2c52c','#e0407a','#f08a3a','#3b6fd1','#8a5cb8','#f4f1ea'];K.box('stone','#9a927e',2.96,.14,1.96).box('dark','#5a3f2a',2.76,.08,1.76,0,.12,0,{b:0});
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=-1.2+i*.343+(hash(i,j,59)-.5)*.1,z=-.62+j*.4,h=.24+hash(i,j,60)*.16;K.cyl('leafy','#4f8a3c',.014,.012,h,x,.18,z,{n:5});for(const s of [-1,1])K.ball('leafy','#5f9a48',.05,x+s*.05,.26,z,{n:6,s:[1,.35,.6]});if(full||(i+j)%3===0){const c=fc[(i+j*2)%6];for(let k=0;k<5;k++)K.ball('leafy',c,.042,x+Math.cos(k*1.256)*.05,.18+h,z+Math.sin(k*1.256)*.05,{n:6,s:[1,.5,1]});K.ball('paint','#ffe08a',.03,x,.2+h,z,{n:6})}else K.ball('leafy','#7ab05a',.035,x,.18+h,z,{n:6})}
  for(const z of [-.93,.93])for(let i=0;i<8;i++){if(z>0&&(i===3||i===4)&&S.garden)continue;K.box('wood','#b08a5c',.07,.55,.05,-1.42+i*.405,0,z)}for(const z of [-.93,.93])for(const y of [.2,.42])z>0&&S.garden?[-1,1].forEach(s=>K.box('wood','#c49a68',1.05,.05,.04,s*.93,y,z)):K.box('wood','#c49a68',2.9,.05,.04,0,y,z);for(const x of [-1.44,1.44])for(let i=0;i<5;i++)K.box('wood','#b08a5c',.05,.55,.07,x,0,-.9+i*.45);for(const x of [-1.44,1.44])for(const y of [.2,.42])K.box('wood','#c49a68',.04,.05,1.86,x,y,0);
  if(!S.garden)K.box('gold',GOLD,.18,.18,.08,0,.26,.99).torus('gold',GOLD,.06,.018,0,.47,.99,{n:12})};KEYOF.cgarden=()=>`${S.garden}${S.gday===S.day}`;
MODEL.clitmus=K=>{K.tube('bark','#7a6a78',[[0,-.1,0],[.05,.5,0],[-.04,1,0],[0,1.5,0]],.12,{n:9});for(let i=0;i<5;i++){const a=i*1.26;K.tube('bark','#7a6a78',[[0,.9+i*.1,0],[Math.cos(a)*.3,1.3+i*.08,Math.sin(a)*.3],[Math.cos(a)*.55,1.55+i*.1,Math.sin(a)*.55]],.045,{n:6})}for(let i=0;i<4;i++)K.tube('bark','#6a5a68',[[0,.1,0],[Math.cos(i*1.6)*.2,.02,Math.sin(i*1.6)*.2],[Math.cos(i*1.6)*.4,-.08,Math.sin(i*1.6)*.4]],.05,{n:6})};
MODEL.ctree=(K,o)=>{const h=1.15+hash(o.x,o.y,61)*.6,b=(hash(o.x,o.y,62)-.5)*.24;K.tube('bark','#7a5a40',[[0,-.15,0],[b*.4,h*.45,b*.2],[b,h,0]],.13,{n:9});for(let i=0;i<4;i++){const a=i*1.57+o.x;K.tube('bark','#6b4c36',[[0,.14,0],[Math.cos(a)*.18,.03,Math.sin(a)*.18],[Math.cos(a)*.36,-.1,Math.sin(a)*.36]],.055,{n:6})}for(let i=0;i<3;i++){const a=i*2.1+o.y;K.tube('bark','#7a5a40',[[b*.7,h*.72,0],[b+Math.cos(a)*.25,h*1.0,Math.sin(a)*.25],[b+Math.cos(a)*.42,h*1.25,Math.sin(a)*.42]],.05,{n:6})}};
MODEL.cbush=()=>{};
MODEL.cglow=(K,o)=>{for(let i=0;i<5;i++){const a=i*2.2+o.x,d=.1+i*.055,h=.18+hash(i,o.y,63)*.24,c=['#58d0ff','#b07aff','#5affd0'][i%3];K.at(Math.cos(a)*d,0,Math.sin(a)*d,K=>K.cyl('plaster','#efe8dc',.028,.02,h,0,0,0,{n:7}).dome('glowN',c,.09+hash(i,o.x,64)*.05,.09,0,h-.01,0,{n:12}))}};

/* ---------------- 테르미온: 벽돌 · 주철 · 구리 · 증기 ---------------- */
const BRK='#a8543c',COP='#c0753e';
MODEL.tclock=K=>{const on=S.q.t>=2;K.box('stone','#8a7f76',1.96,.3,1.96).box('brick',BRK,1.5,3.4,1.5,0,.3,0);for(const x of [-.72,.72])for(const z of [-.72,.72])K.box('stone','#b8a896',.2,3.5,.2,x,.3,z);for(const y of [1.3,2.4,3.62])K.box('stone','#b8a896',1.7,.13,1.7,0,y,0);
  K.box('brick',BRK,1.62,1.15,1.62,0,3.75,0).box('stone','#b8a896',1.86,.16,1.86,0,4.88,0);
  for(let i=0;i<4;i++)K.at(0,4.32,0,K=>{K.cyl('metal',COP,.52,.52,.08,0,-.04,.82,{n:28,rx:Math.PI/2}).cyl(on?'win':'paint',on?'#ffe9b8':'#e9dcc0',.44,.44,.1,0,-.05,.83,{n:28,rx:Math.PI/2});for(let k=0;k<12;k++)K.box('dark','#201c1c',.025,k%3?.05:.1,.02,Math.sin(k*.5236)*.37,Math.cos(k*.5236)*.37-(k%3?.025:.05),.885,{rz:0,b:0})},{ry:i*Math.PI/2});
  K.hip('roof','#3f5a54',1.95,1.25,1.95,0,5.02,0).lathe('gold',GOLD,[[.06,0],[.04,.14],[.1,.24],[0,.6]],0,6.2,0,{n:8});K.at(0,1.6,0,K=>{for(let i=0;i<4;i++)K.at(0,0,0,K=>win(K,0,0,.76,.3,.56,{arch:1,m:on?'win':'winOff',c:on?WINC:'#3a4450',f:'#b8a896'}),{ry:i*Math.PI/2})});
  door(K,0,.77,.5,.92,'#4a3226',{f:'#b8a896'});K.at(.62,1.95,.79,K=>{K.torus('metal',COP,.2,.05,0,0,0,{n:16});for(let i=0;i<8;i++)K.box('metal',COP,.07,.1,.08,Math.cos(i*.785)*.26,Math.sin(i*.785)*.26-.05,0,{b:.01})})};KEYOF.tclock=()=>S.q.t>=2;
MODEL.tfactory=(K,o)=>{const on=S.q.t>=2,m=on?'win':'winOff',c=on?WINC:'#3a4450';K.box('stone','#7f756c',4.9,.24,2.9).box('brick',BRK,4.6,1.9,2.5,0,.24,-.1);for(let i=0;i<6;i++)K.box('brick',dk(BRK,.15),.18,1.95,.1,-2.24+i*.896,.24,1.18);K.box('stone','#a2958a',4.76,.12,2.66,0,2.14,-.1);
  // 톱니 지붕
  for(let i=0;i<3;i++)K.at(-1.52+i*1.52,2.26,-.1,K=>{K.put(poly([[-.76,0,1.28],[.76,0,1.28],[-.76,.8,1.28],[-.76,0,-1.28],[.76,0,-1.28],[-.76,.8,-1.28]],[[0,1,2],[4,3,5],[1,4,5],[1,5,2],[3,0,2],[3,2,5]]),'metal','#5d666a');K.box(m,on?'#ffd28a':'#4a5a68',.03,.56,2.3,-.77,.12,0,{b:0})});
  K.cyl('brick','#96492f',.4,.3,3.4,1.85,1.9,-.8,{n:16}).cyl('stone','#b8a896',.38,.38,.14,1.85,5.2,-.8,{n:16}).torus('metal',IRON,.34,.04,1.85,4.4,-.8,{rx:Math.PI/2});
  K.box('metal','#4a4f56',1.1,1.35,.08,0,.24,1.18);for(let i=0;i<5;i++)K.box('metal','#5f666e',1.04,.05,.11,0,.36+i*.26,1.18,{b:.01});for(const x of [-1.8,-1.02,1.02,1.8])win(K,x,.85,1.17,.46,.8,{arch:1,m,c,f:'#a2958a'});
  for(const s of [-1,1])for(const z of [-.7,.4])win(K,s*2.32,.85,z,.44,.8,{ry:s*Math.PI/2,arch:1,m,c,f:'#a2958a'});
  if(o.v){pipe(K,COP,[[-2.1,.5,1.42],[-2.1,1.7,1.42],[-1.4,1.9,1.35],[-.8,1.9,1.35],[-.8,2.3,1.2]],.1);K.cyl('metal',COP,.38,.38,1,-1.9,.24,1.12,{n:18}).dome('metal',COP,.38,.24,-1.9,1.24,1.12,{n:18}).torus('metal',dk(COP,.35),.39,.03,-1.9,.6,1.12,{rx:Math.PI/2});}
  else{crates(K,'#8a6238',[[1.65,.0,1.28,.4,.2],[2.1,.0,1.25,.36,-.1],[1.85,.4,1.26,.3,.5]]);pipe(K,COP,[[-2.2,.4,1.3],[-2.2,2.6,1.3],[-1.5,2.9,.9]],.08)}};KEYOF.tfactory=()=>S.q.t>=2;
MODEL.tterrace=(K,o)=>{const on=S.q.t>=2,m=on?'win':'winOff',c=on?WINC:'#3a4450',b=['#a8543c','#9a4a3a','#b0634a'][o.x%3];K.box('stone','#7f756c',3.9,.2,1.86).box('brick',b,3.76,2,1.6,0,.2,-.06).box('stone','#a2958a',3.84,.09,1.68,0,1.2,-.06).box('stone','#a2958a',3.9,.1,1.74,0,2.18,-.06);
  K.gable('roof','#4a5558',4,.85,2,0,2.26,-.06);for(const x of [-1.86,-.62,.62,1.86])K.box('brick',b,.12,.5,1.7,x,2.26,-.06);for(const x of [-1.24,0,1.24]){chimney(K,x+.34,2.65,-.3,.7,b);win(K,x-.28,.45,.75,.26,.48,{m,c,f:'#b8a896'});win(K,x-.24,1.42,.75,.28,.46,{m,c,f:'#b8a896'});win(K,x+.26,1.42,.75,.28,.46,{m,c,f:'#b8a896'});door(K,x+.24,.75,.34,.78,['#3f5a54','#6a2f2a','#34455c'][(o.y+Math.round(x+2))%3],{f:'#b8a896'})}
  for(const s of [-1,1])win(K,s*1.89,1.42,-.06,.3,.46,{ry:s*Math.PI/2,m,c,f:'#b8a896'})};KEYOF.tterrace=()=>S.q.t>=2;
MODEL.treactor=K=>{const on=S.q.t>=2;K.box('stone','#6f665f',3.96,.32,2.96);for(const s of [-1,1])K.box('brick',BRK,.9,2,2.3,s*1.45,.32,-.2).box('stone','#a2958a',1.02,.14,2.42,s*1.45,2.32,-.2);
  K.box('metal','#4a4f56',2.1,.5,1.9,0,.32,-.35);K.cyl('metal',COP,.95,.95,1.7,0,.8,-.4,{n:26}).dome('metal',COP,.95,.7,0,2.5,-.4,{n:26});for(const y of [1.05,1.6,2.2])K.torus('metal',dk(COP,.4),.97,.05,0,y,-.4,{rx:Math.PI/2,n:30});
  K.cyl('metal','#3a3f48',.42,.42,.12,0,1.55,.6,{rx:Math.PI/2,n:24}).cyl(on?'glow':'dark',on?'#ff8a30':'#3a1c14',.33,.33,.14,0,1.54,.62,{rx:Math.PI/2,n:24});for(let i=0;i<8;i++)K.ball('metal','#8a8f98',.035,Math.cos(i*.785)*.38,1.61+Math.sin(i*.785)*.38-.06,.74,{n:6});
  // 산(빨강)·염기(파랑) 공급관
  pipe(K,'#c0563c',[[-1.45,2.4,.4],[-1.45,2.9,.2],[-.8,3,-.1],[-.3,3.1,-.3]],.12);pipe(K,'#3b6fd1',[[1.45,2.4,.4],[1.45,2.9,.2],[.8,3,-.1],[.3,3.1,-.3]],.12);K.cyl('metal','#5a6068',.18,.14,1.1,0,3.1,-.4,{n:12});
  valve(K,on?'#e0a93e':'#8a3a2a',0,.72,.72,.2);K.arch('dark','#120e0d',.7,1.1,.1,-1.45,.32,.96).arch('dark','#120e0d',.7,1.1,.1,1.45,.32,.96);for(const s of [-1,1])K.box(on?'glow':'dark',on?'#ff9a40':'#3a1c14',.5,.06,.06,s*1.45,1.6,1);for(let i=0;i<3;i++)K.box('metal','#5a6068',1.7,.09,.24,0,.02+i*.1,1.35-i*.12)};KEYOF.treactor=()=>S.q.t>=2;
MODEL.ttool=K=>{K.box('metal','#c0392b',.76,.4,.42,0,.06,0);if(S.toolTaken)K.box('dark','#201816',.66,.02,.32,0,.455,0,{b:0}).box('metal','#a8301f',.76,.4,.05,0,.44,-.24,{rx:-.3});else K.box('metal','#a8301f',.78,.08,.44,0,.46,0).box('metal','#33363a',.3,.05,.05,0,.58,0).box('metal','#33363a',.05,.08,.05,-.13,.53,0).box('metal','#33363a',.05,.08,.05,.13,.53,0);K.box('gold',GOLD,.12,.1,.03,0,.38,.22)};KEYOF.ttool=()=>!!S.toolTaken;
MODEL.tlamp=(K,o)=>{const on=lampOn(o);K.cyl('metal','#2c2f36',.16,.1,.24,0,0,0,{n:8}).cyl('metal','#2c2f36',.05,.035,1.55,0,.2,0,{n:8}).box('metal','#2c2f36',.44,.04,.04,0,1.7,0);for(const s of [-1,1])K.at(s*.2,1.42,0,K=>K.cyl('metal','#2c2f36',.04,.11,.05,0,.22,0,{n:8}).cyl(on?'lamp':'winOff',on?'#ffa648':'#39424c',.055,.09,.2,0,.02,0,{n:8}).ball('metal','#2c2f36',.03,0,0,0,{n:6}));K.lathe('metal','#2c2f36',[[.05,0],[.07,.05],[0,.2]],0,1.74,0,{n:8})};KEYOF.tlamp=lampOn;
MODEL.tcrate=(K,o)=>{crates(K,'#8a6238',o.v%2?[[0,0,0,.52,.2],[.08,.52,.02,.36,.6]]:[[-.14,0,.05,.44,-.2],[.27,0,-.12,.32,.5]]);if(o.v>1)K.cyl('metal','#6a5040',.17,.17,.5,.26,0,.28,{n:12})};
MODEL.tpipe=(K,o)=>{pipe(K,o.v%2?COP:'#6a7078',[[-.32,-.05,0],[-.32,.6,0],[.0,.78,0],[.32,.6,0],[.32,-.05,0]],.1);valve(K,'#c0392b',0,.78,.18,.13)};

/* ---------------- 물질 ---------------- */
const SUBM={
  barrel(K,s){const c=s.col||'#8a5a34';K.lathe('wood','#a5794a',[[.24,0],[.31,.18],[.33,.36],[.31,.54],[.24,.7]],0,0,0,{n:16});for(const y of [.12,.36,.58])K.torus('metal','#4a4f56',y===.36?.325:.295,.02,0,y,0,{rx:Math.PI/2,n:20});K.cyl('gem',c,.22,.22,.02,0,.68,0,{n:16})},
  jar(K,s){K.cyl('wood','#8a6238',.3,.3,.34,0,0,0,{n:14}).cyl('wood','#b88a54',.34,.34,.05,0,.34,0,{n:14});K.lathe('gem',s.col||'#ddd',[[.15,0],[.19,.08],[.19,.26],[.08,.36],[.08,.4]],0,.39,0,{n:14}).cyl('wood','#c9a06a',.07,.07,.08,0,.78,0,{n:10}).box('paint','#fbf5e4',.18,.13,.02,0,.5,.185,{b:0})},
  tank(K,s){for(const x of [-.2,.2])for(const z of [-.2,.2])K.cyl('metal','#3a3f48',.035,.035,.3,x,0,z,{n:6});K.cyl('metal',s.col,.36,.36,.95,0,.24,0,{n:18}).dome('metal',s.col,.36,.2,0,1.19,0,{n:18}).dome('metal',s.col,.36,.14,0,.26,0,{n:18,rx:Math.PI});for(const y of [.42,1])K.torus('metal','#c9d0d4',.365,.022,0,y,0,{rx:Math.PI/2,n:22});K.box('paint','#f6f2e6',.34,.22,.02,0,.62,.36,{b:0}).cyl('metal','#8a939c',.05,.05,.28,0,1.32,0,{n:8});valve(K,'#d8d2c4',0,.42,.44,.08)},
  spring(K){for(let i=0;i<8;i++){const a=i*.785;K.rock('rock','#b8aca2',.15,Math.cos(a)*.36,.05,Math.sin(a)*.36,i+3,{d:2})}K.cyl('gem','#8fdcec',.34,.34,.06,0,.02,0,{n:18});for(let i=0;i<9;i++)K.ball('glass','#ffffff',.03+hash(i,1,65)*.02,Math.cos(i*2.4)*.05*(i%5),.1,Math.sin(i*2.4)*.05*(i%5),{n:7})},
  well(K){K.cyl('marble','#e4eaec',.42,.4,.46,0,0,0,{n:16}).cyl('gem','#cdeef4',.3,.3,.02,0,.44,0,{n:16}).torus('marble','#f6f8f8',.37,.06,0,.46,0,{rx:Math.PI/2,n:20});for(const s of [-1,1])K.box('wood','#a5794a',.06,1.0,.06,s*.38,.3,0);K.gable('roof','#58808e',1.02,.34,.8,0,1.28,0).cyl('wood','#8a6238',.035,.035,.8,0,1.12,0,{rz:Math.PI/2,n:8}).cyl('dark','#d8c49a',.008,.008,.34,0,.8,0,{n:4}).cyl('wood','#a5794a',.08,.07,.13,0,.7,0,{n:10})},
  fountain(K){K.cyl('marble','#efe6d2',.47,.49,.26,0,0,0,{n:22}).torus('marble','#fffaf0',.45,.05,0,.26,0,{rx:Math.PI/2,n:26}).cyl('gem','#7cc4ec',.41,.41,.02,0,.21,0,{n:20}).lathe('marble','#fffaf0',[[.12,0],[.07,.2],[.07,.42],[.24,.52],[.25,.56],[.05,.55]],0,.2,0,{n:16}).cyl('gem','#7cc4ec',.21,.21,.02,0,.74,0,{n:16}).lathe('gold',GOLD,[[.04,0],[.03,.1],[.06,.15],[0,.24]],0,.75,0,{n:8})},
  crate(K){crates(K,'#a5794a',[[0,0,0,.62,0]]);for(let i=0;i<9;i++){const x=-.18+(i%3)*.18,z=-.18+Math.floor(i/3)*.18;K.cyl('gem',i%2?'#7a2a1a':'#a84a24',.055,.05,.2,x,.6,z,{n:9}).cyl('gem',i%2?'#7a2a1a':'#a84a24',.05,.022,.07,x,.8,z,{n:9}).cyl('gold',GOLD,.026,.026,.025,x,.87,z,{n:8})}},
  lemon(K){K.tube('bark','#7a5a40',[[0,-.1,0],[.05,.45,0],[0,.9,0]],.09,{n:8});for(let i=0;i<11;i++){const a=i*2.4,y=.95+hash(i,1,66)*.6,d=.42+hash(i,2,66)*.12;K.ball('paint','#ffd92e',.075,Math.cos(a)*d,y,Math.sin(a)*d,{n:9,s:[.85,1.15,.85]})}}
};
MODEL.sub=(K,o)=>{const s=SUBS[o.sid];SUBM[s.look](K,s)};
const TOPH={ntower:7.2,ninn:3.9,nhouse:3.4,nstall:1.9,nseal:2.1,nsluice:3,apalace:4.2,aquartz:3.3,astall:1.8,amine:2.6,apipe:1.2,khub:4,ktower:4.6,kdome:2,kpharm:2.9,kdepot:2.1,kpipe:1.2,cmaster:3.8,cgarden:1.1,cmush:2.4,clitmus:2.6,tclock:5.4,treactor:3.9,tfactory:3.4,tterrace:3.3,ttool:.9,sub:1.15};

/* ---------------- 성벽·다리·철로·밭 ---------------- */
function cityWall(K,x,y,t){const at=(a,b)=>inB(a,b)?map[b][a]:'M',same=(a,b)=>at(a,b)===t,n=t==='W',c=n?'#e2d6bc':'#eae0f4',c2=n?'#cfc2a4':'#d6c8e8',m=n?'stone':'quartz',h=1.75;
  const gate=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(x+a,y+b)==='p'&&inner[y+b]?.[x+a]!==undefined&&(same(x-a,y-b)||same(x+b,y+a)||same(x-b,y-a)));
  K.at(x+.5,0,y+.5,K=>{
    if(gate){K.cyl(m,c2,.62,.58,.3,0,-.2,0,{n:14}).cyl(m,c,.54,.5,2.4,0,0,0,{n:14}).cyl(m,c2,.62,.6,.22,0,2.36,0,{n:14}).torus('gold',GOLD,.55,.03,0,2.3,0,{rx:Math.PI/2});
      if(n)K.lathe('roof',(x+y)%2?'#34559c':'#9a3048',[[.7,0],[.5,.32],[.2,.95],[0,1.4]],0,2.56,0,{n:14}).lathe('gold',GOLD,[[.04,0],[.05,.1],[0,.32]],0,3.9,0,{n:8});else K.onion('paint','#2aa79b',.52,1.05,0,2.56,0,{n:18}).lathe('gold',GOLD,[[.04,0],[.05,.1],[0,.32]],0,3.55,0,{n:8});
      win(K,0,1.3,.52,.13,.36,{arch:1,plain:1,sill:0,f:c2});return}
    K.box(m,c2,1.02,.3,1.02,0,-.2,0,{b:0}).box(m,c,.94,h,.94,0,0,0,{b:0}).box(m,c2,1.02,.12,1.02,0,h,0,{b:.02});
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){if(same(x+a,y+b)){K.box(m,c,a?.1:.94,h,b?.1:.94,a*.48,0,b*.48,{b:0});continue}
      for(const s of [-.32,.32])n?K.box(m,c,a?.16:.3,.28,b?.16:.3,a?a*.42:s,h+.12,b?b*.42:s):K.arch(m,c,.32,.34,.15,a?a*.42:s,h+.12,b?b*.42:s,{pt:1,ry:a?Math.PI/2:0})}
    if(!n)K.box('gold',GOLD,1.03,.03,1.03,0,h-.06,0,{b:0});
  })}
function bridge(K,x,y){const z=sz[y][x],h=isLand2(x-1,y)||isLand2(x+1,y)||(map[y][x-1]==='b'&&isLand2(x-2,y))||(map[y][x+1]==='b'&&isLand2(x+2,y));
  const st={c:['wood','#a5794a','#7a5230'],a:['quartz','#eae0f4','#d6c8e8'],n:['stone','#e8ddc4','#cfc2a4'],k:['marble','#dfe7ea','#a8b4bc'],t:['wood','#8a6238','#3a3f48']}[z]||['wood','#a5794a','#7a5230'];
  const wet=(a,b)=>map[b]?.[a]==='w'||(wb[b]?.[a]&&map[b][a]!=='b');
  K.at(x+.5,0,y+.5,K=>{if(st[0]==='wood')for(let i=0;i<5;i++)K.box('wood',i%2?st[1]:dk(st[1],.08),h?.185:1.06,.09,h?1.06:.185,h?-.4+i*.2:0,.03,h?0:-.4+i*.2,{b:.012});else K.box(st[0],st[1],1.004,.14,1.004,0,-.01,0,{b:0});
    K.box(st[0]==='wood'?'wood':st[0],st[2],h?1:.12,.22,h?.12:1,0,-.2,0,{b:0});
    for(const s of [-1,1]){const a=h?0:s,b=h?s:0;if(!wet(x+a,y+b))continue;const rc=z==='t'||z==='k'?'metal':st[0];K.box(rc,st[2],h?1.004:.09,.08,h?.09:1.004,a*.46,.5,b*.46,{b:0});for(const q of [-.34,0,.34])K.box(rc,st[2],.08,.44,.08,h?q:a*.46,.1,h?b*.46:q);
      if(z==='n'||z==='a')K.ball('gold',GOLD,.06,h?0:a*.46,.64,h?b*.46:0,{n:8})}})}
const isLand2=(x,y)=>inB(x,y)&&!'wbF'.includes(map[y][x]);
function rails(K){const L=LOOP.length;for(let i=0;i<L;i++){const [x,y]=LOOP[i],[a,b]=LOOP[(i+1)%L],[c,d]=LOOP[(i-1+L)%L],P0=[(x+c)/2+.5,(y+d)/2+.5],P1=[(x+a)/2+.5,(y+b)/2+.5],bend=x!==a&&y!==d||y!==b&&x!==c,N=bend?5:2;
    const at=t=>{const u=1-t;return [u*u*P0[0]+2*u*t*(x+.5)+t*t*P1[0],u*u*P0[1]+2*u*t*(y+.5)+t*t*P1[1]]};
    for(let k=0;k<N;k++){const p=at(k/N),q=at((k+1)/N),ang=Math.atan2(q[1]-p[1],q[0]-p[0]),l=Math.hypot(q[0]-p[0],q[1]-p[1]),mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,y0=map[y][x]==='b'?.13:hAt(mx,mz);
      K.at(mx,y0,mz,K=>{for(const s of [-1,1])K.box('metal','#8f959c',l+.03,.05,.045,0,.07,s*.25,{b:0});K.box('wood','#5a4230',.13,.07,.74,0,.005,0,{b:.01});if(!bend)K.box('wood','#5a4230',.13,.07,.74,-l/2,.005,0,{b:.01})},{ry:-ang})}}}
function crops(K,x,y){const ok=S.q.s2>=2,h0=hAt(x+.5,y+.5);for(let j=0;j<2;j++)for(let i=0;i<3;i++){const px=x+.2+i*.3,pz=y+.25+j*.5,s=ok?.9+hash(x*3+i,y*2+j,67)*.35:.4;K.at(px,h0+.05,pz,K=>{if(ok){for(let k=0;k<6;k++)K.at(0,0,0,K=>K.ball('leafy',k%2?'#6ab04a':'#4f9a3c',.13,.09,.09,0,{n:7,s:[1,.35,.62],rz:.5}),{ry:k*1.05,s});K.ball('leafy','#a8d86a',.07,0,.11,0,{n:7})}else for(let k=0;k<3;k++)K.at(0,0,0,K=>K.ball('leafy','#a89048',.1,.05,.03,0,{n:6,s:[1,.25,.5]}),{ry:k*2.1,s})})}}
