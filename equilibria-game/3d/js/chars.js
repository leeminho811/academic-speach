/* =========================================================
   인물: 의상 명세(LOOKS)대로 부품을 조립해 만드는 3D 캐릭터
   키 약 1.25칸, 원점은 발밑, 정면은 +z
   ========================================================= */
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const toH=(r,g,b)=>'#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
const dk=(h,a)=>{const [r,g,b]=hx(h);return toH(r*(1-a),g*(1-a),b*(1-a))};
const lt=(h,a)=>{const [r,g,b]=hx(h);return toH(r+(255-r)*a,g+(255-g)*a,b+(255-b)*a)};
const mixC=(h1,h2,a)=>{const A=hx(h1),B=hx(h2);return toH(A[0]+(B[0]-A[0])*a,A[1]+(B[1]-A[1])*a,A[2]+(B[2]-A[2])*a)};
const RAIN=['#e03a3a','#f08a24','#f2d02e','#5cbf4a','#2f9fd0','#2f5fbf','#7b4fa0','#c05aa8'];
const LOOKS={
  tech:{hair:'#3b2a22',hs:'short',top:'#2a9d8f',top2:'#1f6f66',pants:'#2f3e46',shoe:'#3a2e28',hat:'goggles',x:['collar','keycard','belt']},
  app:{skin:'#f6d0b0',hair:'#7b4fa0',hs:'bob',top:'#8e5bb5',top2:'#6a3f8e',pants:'#5a3a78',shoe:'#3a2a40',hat:'beret',hc:'#e86fa0',x:['apron']},
  eng:{skin:'#eebf96',hair:'#8a4b2a',hs:'short',top:'#efe2c4',top2:'#cdbb96',pants:'#4a3b30',shoe:'#2e2620',hat:'cap',hc:'#6b4a2b',x:['vest','scarf','monocle','soot']},
  merchant:{top:'#1f2a44',top2:'#141c30',shoe:'#0e1220',hat:'hood',hc:'#22304e',robe:1,x:['lantern']},
  iris:{hair:'#f2f2f2',hs:'long',top:'#1f5f5a',top2:'#164744',shoe:'#2a2228',hat:'tall',hc:'#1d4a46',robe:1,x:['beard','rbelt']},
  boss:{top:'#e9ecef',top2:'#adb5bd',pants:'#ced4da',shoe:'#868e96',hat:'helm',x:['cape','pauldron','cross']},
  nova:{hair:'#5a3a2a',hs:'bob',top:'#efe6d2',top2:'#d6caae',pants:'#2a4d9b',shoe:'#3a2e28',x:['sashB']},
  rosa:{hair:'#2a1a1a',hs:'long',top:'#7a1f3d',top2:'#5a1530',pants:'#3a1a24',shoe:'#2a1418',x:['sashG']},
  ceru:{hair:'#d8c8a0',hs:'short',top:'#2a4d9b',top2:'#1f3a78',pants:'#1f2a44',shoe:'#1a1e2c',x:['sashG']},
  orten:{hair:'#9a9a9a',hs:'short',top:'#4f7686',top2:'#3a5a68',pants:'#3a4048',shoe:'#2a2a2a',hat:'cap',hc:'#2f4a58',x:['belt']},
  marco:{hair:'#3a2a1a',hs:'short',top:'#c8642a',top2:'#a04e20',pants:'#4a3b30',hat:'bandana',hc:'#e9c46a',x:['apronS']},
  terra:{skin:'#e8b48a',hair:'#6a4a2a',hs:'bob',top:'#7a8a3a',top2:'#5e6c2c',pants:'#5a4630',hat:'straw',x:['apronS']},
  bella:{hair:'#c87a3a',hs:'long',top:'#efe6d2',top2:'#d6caae',pants:'#7a1f3d',shoe:'#3a2028',robe:1,x:['sashB']},
  elder:{skin:'#d8a77a',hair:'#e8e8e8',top:'#9a7444',top2:'#7a5a34',shoe:'#4a3420',robe:1,hat:'turban',hc:'#efe2c4',x:['beard','staff']},
  king:{skin:'#d8a77a',hair:'#2a1a1a',hs:'short',top:'#1f7d77',top2:'#165c58',shoe:'#3a2418',robe:1,hat:'crown',x:['beardD','cloakG']},
  keeper:{skin:'#c8946a',hair:'#5a5a5a',hs:'short',top:'#6f6c69',top2:'#4f4c49',pants:'#4a4038',shoe:'#2e2620',hat:'miner',x:['beardG','staff']},
  guard:{skin:'#d8a77a',hair:'#2a1a1a',hs:'short',top:'#c58b3c',top2:'#9a6a2a',pants:'#6a4a2a',shoe:'#3a2418',hat:'turban',hc:'#2a9d8f',x:['spear']},
  zahra:{skin:'#d8a77a',hair:'#2a1a1a',hs:'long',top:'#c0392b',top2:'#962a20',shoe:'#3a2418',robe:1,hat:'turban',hc:'#e9c46a'},
  albe:{hair:'#efefe9',hs:'short',top:'#a9d6e5',top2:'#86b8ca',pants:'#4a5a68',shoe:'#2a2e34',hat:'goggles',x:['labcoat']},
  mira:{hair:'#2a2a2a',hs:'bob',top:'#3a4a58',top2:'#2a3644',pants:'#2a3038',shoe:'#1e2228',x:['hazard','maskN']},
  pharm:{hair:'#4a3a5a',hs:'bob',top:'#7fd3a0',top2:'#5fb080',pants:'#4a5a68',shoe:'#2a2e34',x:['labcoat']},
  lumen:{hair:'#a0c8e0',hs:'short',top:'#a9d6e5',top2:'#86b8ca',pants:'#4a5a68',shoe:'#2a2e34',hat:'mask',x:['labcoat']},
  cook:{hair:'#7a4a2a',hs:'short',top:'#f4f1ea',top2:'#d8d2c4',pants:'#5a3a78',shoe:'#3a2a40',hat:'chef',x:['apronW']},
  fio:{skin:'#f6d8c0',hair:'#f0a0c8',hs:'long',top:'#7fd38a',top2:'#5fb06a',pants:'#5a8a4a',shoe:'#3a5a2a',hat:'mush',hc:'#d8406a',x:['wings']},
  heron:{hair:'#d8d2c4',hs:'short',top:'#c06a2c',top2:'#984f1e',pants:'#3a3028',shoe:'#2a201a',hat:'goggles',x:['beardG','belt']},
  bolt:{hair:'#4a3a2a',hs:'short',top:'#6a5a48',top2:'#4e4236',pants:'#3a3a48',shoe:'#26262e',hat:'cap',hc:'#3a3028',x:['soot','belt']},
  tick:{hair:'#c8c8c8',hs:'short',top:'#3a3a48',top2:'#2a2a36',pants:'#2a2a36',shoe:'#1a1a22',hat:'top',hc:'#2a2a2a',x:['vest2']},
  cit1:{hair:'#4a2a1a',hs:'short',top:'#2a4d9b',top2:'#1f3a78',pants:'#efe6d2'},
  cit2:{hair:'#2a2a2a',hs:'long',top:'#7a1f3d',top2:'#5a1530',robe:1}
};

const eyeMatC='#1d1a26';
function hair(K,c,hs){ // 머리카락: 뒤통수 구 + 앞머리 다발
  const l=lt(c,.12);K.ball('skin',c,.216,0,1.045,-.028,{n:18,s:[1,1,.98]});
  for(let i=0;i<7;i++){const a=(i-3)*.36;K.ball('skin',i%2?c:l,.075,Math.sin(a)*.158,1.158-Math.abs(i-3)*.012,Math.cos(a)*.148,{n:9,s:[.95,.8,.7],ry:a,rx:.5})}
  for(const s of [-1,1])K.ball('skin',c,.07,s*.188,1.06,.055,{n:9,s:[.45,1.25,.9]});
  if(hs==='bob')for(const s of [-1,1])K.ball('skin',c,.105,s*.158,.93,-.01,{n:10,s:[.55,1.25,1.1]}).ball('skin',c,.16,0,.93,-.1,{n:12,s:[1.15,.95,.7]});
  if(hs==='long'){K.lathe('skin',c,[[.05,0],[.15,.05],[.19,.2],[.2,.42]],0,.64,-.07,{n:14,s:[1,1,.62]});for(const s of [-1,1])K.lathe('skin',l,[[.01,0],[.04,.08],[.05,.3],[.03,.38]],s*.178,.72,.045,{n:8})}
}
const HATS={
  goggles(K){K.torus('dark','#3b2f2a',.21,.022,0,1.14,-.02,{rx:Math.PI/2-.18,n:26});for(const s of [-1,1])K.cyl('gold','#d0a038',.06,.06,.05,s*.075,1.135,.175,{rx:Math.PI/2-.3,n:14}).cyl('gem','#7fe0d0',.045,.045,.056,s*.075,1.135,.177,{rx:Math.PI/2-.3,n:14})},
  beret(K,c){K.ball('cloth',c,.235,.03,1.205,-.02,{n:16,s:[1.08,.42,1.05],rz:-.16}).torus('cloth',dk(c,.25),.19,.026,0,1.155,-.015,{rx:Math.PI/2-.1,n:22}).ball('cloth',dk(c,.2),.025,.06,1.31,-.03,{n:7})},
  cap(K,c){K.ball('cloth',c,.232,0,1.145,-.02,{n:16,s:[1,.72,1.03]}).cyl('cloth',dk(c,.25),.2,.2,.025,0,1.125,.09,{n:20,rx:.14,s:[.95,1,1]}).torus('cloth',dk(c,.3),.213,.018,0,1.135,-.018,{rx:Math.PI/2,n:24}).ball('gold','#d0a038',.022,0,1.17,.205,{n:7})},
  hood(K,c){K.lathe('cloth',c,[[.25,0],[.27,.14],[.25,.27],[.17,.38],[.05,.45],[0,.5]],0,.83,-.06,{n:18,rx:-.12});K.torus('cloth',lt(c,.12),.2,.04,0,1.03,.08,{n:22,s:[.95,1.1,1]})},
  tall(K,c){K.cyl('cloth',c,.33,.33,.025,0,1.14,-.02,{n:26,rx:-.05}).lathe('cloth',c,[[.2,0],[.17,.16],[.11,.38],[.04,.56],[0,.62]],0,1.15,-.02,{n:18,rx:-.1});for(let i=0;i<7;i++)K.box('glowN',RAIN[i],.045,.045,.02,-.135+i*.045,1.19,.165-Math.abs(i-3)*.012,{b:.004})},
  helm(K){K.ball('marble','#f1f3f5',.236,0,1.06,-.01,{n:18,s:[1,1.02,1.03]}).box('dark','#16181d',.3,.05,.05,0,1.03,.215).box('dark','#16181d',.04,.16,.05,0,.93,.22).box('glow','#4fe0a0',.05,.022,.02,-.08,1.045,.24,{b:0}).box('glow','#4fe0a0',.05,.022,.02,.08,1.045,.24,{b:0});for(const s of [-1,1])K.tube('marble','#dfe3e6',[[s*.2,1.16,0],[s*.33,1.28,-.04],[s*.36,1.46,-.1]],.03,{n:7});K.box('marble','#dfe3e6',.035,.2,.34,0,1.2,-.05)},
  bandana(K,c){K.ball('cloth',c,.226,0,1.12,-.02,{n:16,s:[1,.8,1]}).ball('cloth',dk(c,.15),.06,.12,1.06,-.2,{n:8,s:[1,.6,.6]})},
  straw(K){K.lathe('cloth','#e2c070',[[.42,0],[.36,.02],[.22,.05],[.21,.16],[.14,.24],[0,.26]],0,1.11,-.02,{n:24,rx:-.08}).torus('cloth','#8a3a2a',.215,.022,0,1.17,-.025,{rx:Math.PI/2-.08,n:22})},
  turban(K,c){for(let i=0;i<4;i++)K.torus('cloth',i%2?dk(c,.08):c,.185-i*.028,.06,0,1.14+i*.052,-.02,{rx:Math.PI/2+(i%2?.18:-.14),n:20});K.ball('cloth',c,.12,0,1.29,-.02,{n:12,s:[1,.7,1]}).ball('gem','#4fd0c0',.035,0,1.19,.215,{n:9})},
  crown(K){K.cyl('gold',GOLD,.195,.205,.09,0,1.15,-.01,{n:20});for(let i=0;i<8;i++){const a=i*.785;K.lathe('gold',GOLD,[[.035,0],[.03,.06],[0,.13]],Math.sin(a)*.195,1.22,Math.cos(a)*.195-.01,{n:6}).ball('gem',i%2?'#e23c4a':'#4fd0c0',.02,Math.sin(a)*.208,1.19,Math.cos(a)*.208-.01,{n:7})}},
  miner(K){K.ball('metal','#d8a53a',.236,0,1.13,-.015,{n:16,s:[1,.75,1.04]}).cyl('metal','#b8862a',.26,.26,.025,0,1.11,-.005,{n:22}).cyl('metal','#5a5a5a',.055,.055,.05,0,1.2,.19,{rx:Math.PI/2-.3,n:12}).ball('lamp','#ffe0a0',.045,0,1.215,.225,{n:9})},
  chef(K){K.cyl('cloth','#ffffff',.18,.185,.13,0,1.14,-.01,{n:18});for(let i=0;i<6;i++)K.ball('cloth','#ffffff',.1,Math.cos(i*1.05)*.11,1.34,Math.sin(i*1.05)*.11-.01,{n:10});K.ball('cloth','#ffffff',.14,0,1.36,-.01,{n:12})},
  mask(K){K.ball('paint','#3a464e',.105,0,.96,.16,{n:12,s:[1.05,.85,.75]});for(const s of [-1,1])K.cyl('metal','#6a767e',.04,.04,.07,s*.08,.925,.2,{rx:Math.PI/2,rz:0,ry:s*.5,n:12})},
  mush(K,c){K.lathe('paint',c,MUSH.map(p=>[p[0]*.33,p[1]*.3]),0,1.13,-.02,{n:22}).lathe('cloth','#f4e4c8',[[.33,0],[.18,-.02],[0,-.01]],0,1.135,-.02,{n:20});for(let i=0;i<7;i++){const a=i*.9+.3;K.ball('glowN','#fff0d8',.04,Math.sin(a)*.23,1.29-.03*(i%2),Math.cos(a)*.23-.02,{n:8,s:[1,.6,1]})}},
  top(K,c){K.cyl('cloth',c,.3,.3,.022,0,1.14,-.02,{n:24}).cyl('cloth',c,.19,.2,.3,0,1.15,-.02,{n:20}).torus('cloth','#7a1f3d',.195,.02,0,1.19,-.02,{rx:Math.PI/2,n:22}).cyl('gold',GOLD,.05,.05,.03,.12,1.24,.13,{rx:Math.PI/2,ry:.6,n:12})}
};
function buildChar(look){
  const o=LOOKS[look]||LOOKS.cit1,X=o.x||[],has=k=>X.includes(k),sk=o.skin||'#f2c9a0',top=o.top||'#888888',t2=o.top2||dk(top,.2),pants=o.pants||'#3a3a48',shoe=o.shoe||'#2a2228';
  const coat=has('labcoat')?'#f4f6f7':top,G=new THREE.Group(),part=(x,y,z,f)=>{const K=new Kit();K.ao=0;K.solid=1;f(K);const g=K.build();g.position.set(x,y,z);return g};
  // ---- 몸통 ----
  const body=part(0,0,0,K=>{
    if(o.robe)K.lathe('cloth',top,[[.27,.03],[.285,.06],[.245,.22],[.185,.44],[.168,.6],[.165,.72],[.12,.82],[.06,.86]],0,0,0,{n:22,s:[1,1,.84]}).torus('cloth',has('cloakG')?GOLD:t2,.275,.022,0,.055,0,{rx:Math.PI/2,n:26,s:[1,.84,1]});
    else{K.lathe('cloth',top,[[.1,.36],[.158,.4],[.17,.5],[.164,.66],[.15,.76],[.09,.83],[.05,.86]],0,0,0,{n:18,s:[1,1,.78]});K.lathe('cloth',pants,[[.05,.34],[.15,.36],[.156,.43]],0,0,0,{n:16,s:[1,1,.8]})}
    K.cyl('skin',sk,.055,.055,.09,0,.82,0,{n:10});
    const front=(z=.13)=>z;
    if(has('labcoat')){K.lathe('cloth','#f4f6f7',[[.215,.24],[.19,.44],[.18,.62],[.165,.75],[.1,.84]],0,0,0,{n:20,s:[1,1,.84]}).box('cloth',top,.085,.36,.03,0,.44,.135,{b:0});for(const s of [-1,1])K.box('cloth','#dfe6e9',.04,.3,.02,s*.06,.5,.153,{rz:s*.1,b:0}).box('cloth','#dfe6e9',.08,.02,.02,s*.1,.45,.155,{b:0})}
    if(has('vest'))for(const s of [-1,1])K.lathe('cloth','#7a4e2d',[[.176,.4],[.182,.52],[.174,.68],[.13,.8]],0,0,0,{n:18,s:[1,1,.82]}).box('cloth',top,.08,.38,.02,0,.41,.148,{b:0}).ball('gold',GOLD,.013,s*.055,.52,.152,{n:6}).ball('gold',GOLD,.013,s*.055,.62,.146,{n:6});
    if(has('vest2'))K.lathe('cloth','#7a1f3d',[[.172,.42],[.177,.52],[.17,.68],[.13,.79]],0,0,0,{n:18,s:[1,1,.8]}).box('cloth','#efe6d2',.06,.26,.02,0,.54,.14,{b:0}).tube('gold',GOLD,[[-.08,.55,.145],[-.02,.51,.155],[.06,.55,.15]],.006,{n:4});
    if(has('hazard')){K.lathe('cloth','#f2c230',[[.18,.4],[.186,.52],[.178,.68],[.12,.82]],0,0,0,{n:18,s:[1,1,.82]});for(const y of [.5,.64])K.torus('metal','#eef2f4',.183,.014,0,y,0,{rx:Math.PI/2,n:24,s:[1,.82,1]})}
    if(has('apron')){K.lathe('cloth','#f1e4c8',[[.2,.24],[.18,.44],[.176,.72]],0,0,.012,{n:18,s:[.98,1,.84]});['#f2d02e','#3fa34d','#2f6fc4'].forEach((c,i)=>K.cyl('gem',c,.022,.022,.08,-.07+i*.07,.46,.162,{n:8}).cyl('wood','#c9a06a',.012,.012,.03,-.07+i*.07,.54,.162,{n:6}));K.box('cloth','#d9c9a6',.24,.07,.02,0,.42,.166,{b:.005})}
    if(has('apronS'))K.box('cloth','#efe2c4',.24,.26,.03,0,.3,.13,{b:.01}).torus('cloth','#d6c8a8',.172,.014,0,.54,0,{rx:Math.PI/2,n:20,s:[1,.8,1]});
    if(has('apronW'))K.box('cloth','#ffffff',.25,.44,.03,0,.32,.132,{b:.01}).torus('cloth','#e2e2e2',.174,.014,0,.5,0,{rx:Math.PI/2,n:20,s:[1,.8,1]});
    if(has('sashB'))K.torus('cloth','#2a4d9b',.176,.028,0,.5,0,{rx:Math.PI/2,n:22,s:[1,.8,1]}).box('cloth','#2a4d9b',.05,.2,.02,.1,.3,.14,{rz:.1,b:0});
    if(has('sashG'))K.torus('gold',GOLD,.2,.02,0,.6,0,{ry:0,rx:.0,rz:.7,n:24,s:[.72,1.15,.82]}).torus('gold',GOLD,.21,.016,0,.6,.0,{rx:Math.PI/2,ry:0,n:24,s:[.8,.7,1]});
    if(has('belt'))K.torus('cloth','#6b4a2b',.164,.022,0,.43,0,{rx:Math.PI/2,n:22,s:[1,.8,1]}).box('gold',GOLD,.06,.05,.03,0,.405,.135).box('cloth','#5a3d22',.07,.08,.05,.13,.37,.06);
    if(has('rbelt'))for(let i=0;i<12;i++){const a=i/12*6.283;K.ball('gem',RAIN[i%8],.028,Math.sin(a)*.186,.5,Math.cos(a)*.156,{n:8})}
    if(has('collar'))K.torus('glowN','#7fe8c8',.1,.018,0,.8,.005,{rx:Math.PI/2-.12,n:20});
    if(has('keycard'))K.tube('cloth','#c9a227',[[-.07,.79,.07],[-.03,.66,.14],[0,.6,.148],[.03,.66,.14],[.07,.79,.07]],.007,{n:5}).box('gold','#f2d27a',.08,.1,.014,0,.51,.152,{b:.004}).box('glow','#58e0d0',.05,.02,.02,0,.535,.153,{b:0});
    if(has('scarf'))K.torus('cloth','#e07a2f',.105,.042,0,.81,.005,{rx:Math.PI/2-.1,n:20}).box('cloth','#c8642a',.07,.22,.03,.07,.6,.13,{rz:.12,b:.008});
    if(has('cross'))K.box('glow','#38d088',.045,.17,.02,0,.52,.148,{b:.004}).box('glow','#38d088',.12,.045,.02,0,.6,.146,{b:.004});
    if(has('cape'))K.lathe('cloth','#d5dbe0',[[.34,.06],[.28,.3],[.2,.6],[.12,.83]],0,0,-.07,{n:18,s:[1,1,.55]});
    if(has('cloakG'))K.lathe('cloth','#165c58',[[.34,.05],[.29,.3],[.22,.6],[.13,.84]],0,0,-.075,{n:18,s:[1,1,.58]}).torus('gold',GOLD,.11,.026,0,.81,0,{rx:Math.PI/2-.1,n:18});
    if(has('wings'))for(const s of [-1,1])K.ball('glass','#cdeffd',.2,s*.24,.76,-.14,{n:12,s:[1,.6,.08],rz:s*.5,ry:-s*.4}).ball('glass','#cdeffd',.14,s*.2,.56,-.14,{n:12,s:[1,.55,.08],rz:-s*.4,ry:-s*.4});
  });
  // ---- 머리 ----
  const head=part(0,0,0,K=>{
    const hel=o.hat==='helm',hood=o.hat==='hood';
    K.ball('skin',sk,.2,0,1.02,0,{n:20,s:[1,1.02,.97]});for(const s of [-1,1])K.ball('skin',sk,.036,s*.196,1.0,-.005,{n:8});
    if(hood)K.ball('dark','#0d1018',.19,0,1.02,.035,{n:16});
    if(!hel){for(const s of [-1,1]){K.ball(hood?'glow':'gem',hood?'#ffd98a':eyeMatC,.03,s*.073,1.02,hood?.212:.18,{n:10,s:[.8,1.35,.5]});if(!hood)K.ball('glow','#ffffff',.009,s*.073+.008,1.037,.196,{n:6}).box('skin',o.hair&&o.hair!=='#f2f2f2'?dk(o.hair,.1):'#8a8a8a',.055,.012,.014,s*.074,1.078,.182,{rz:-s*.1,b:0}).ball('skin','#ee9f8f',.026,s*.115,.965,.152,{n:8,s:[1,.6,.35]})}
      if(!hood)K.ball('skin',dk(sk,.06),.018,0,.982,.194,{n:7}).box('skin','#a85a50',.042,.009,.01,0,.936,.176,{b:0})}
    if(!hel&&!hood&&o.hair&&!(o.hat==='turban'&&!o.hs))hair(K,o.hair,o.hs);
    for(const [k,c] of [['beard','#f2f2f2'],['beardD','#2a1a1a'],['beardG','#a8a49c']])if(has(k)){const big=k==='beard';K.lathe('skin',c,big?[[0,0],[.06,.08],[.11,.2],[.12,.32]]:[[0,0],[.08,.06],[.12,.15]],0,big?.64:.8,.085,{n:12,s:[1,1,.62]});for(const s of [-1,1])K.ball('skin',c,.05,s*.04,.952,.182,{n:8,s:[1.1,.4,.5],rz:-s*.25})}
    if(o.hat&&HATS[o.hat])HATS[o.hat](K,o.hc||'#555555');
    if(has('monocle'))K.torus('gold',GOLD,.045,.008,.073,1.02,.196,{n:18}).tube('gold',GOLD,[[.115,1.0,.19],[.15,.9,.15],[.12,.8,.13]],.004,{n:4});
    if(has('maskN'))K.ball('paint','#3a464e',.07,0,.78,.13,{n:10,s:[1.1,.8,.7]});
    if(has('soot'))K.ball('skin','#5a4a40',.022,-.11,.99,.166,{n:7,s:[1.2,.6,.3]}).ball('skin','#5a4a40',.016,.05,.935,.186,{n:7,s:[1.3,.6,.3]});
  });
  // ---- 팔 (어깨가 회전축) ----
  const arm=s=>part(s*.17,.765,0,K=>{const c=has('pauldron')?'#dfe3e6':coat;K.ball('cloth',c,.062,0,0,0,{n:10});K.lathe('cloth',c,[[.05,-.27],[.058,-.2],[.056,-.05],[.04,0]],0,0,0,{n:11});K.torus('cloth',has('labcoat')?'#dfe6e9':t2,.052,.012,0,-.265,0,{rx:Math.PI/2,n:14});K.ball('skin',has('pauldron')?'#aab2b8':sk,.048,0,-.31,.004,{n:10});
    if(has('pauldron'))K.dome('marble','#f8f9fa',.11,.09,s*.02,.005,0,{n:14}).torus('gold',GOLD,.105,.012,s*.02,.008,0,{rx:Math.PI/2,n:18});
    if(s>0&&has('lantern'))K.cyl('metal',IRON,.006,.006,.08,0,-.42,.03,{n:5}).cyl('metal',IRON,.05,.05,.02,0,-.44,.03,{n:8}).cyl('lamp','#ffb95a',.04,.045,.1,0,-.54,.03,{n:8}).cyl('metal',IRON,.055,.055,.02,0,-.56,.03,{n:8});
    if(s>0&&has('staff'))K.cyl('wood','#7a5230',.018,.022,1.15,0,-.76,.05,{n:8}).ball('gem','#9fe0d0',.045,0,.42,.05,{n:10});
    if(s>0&&has('spear'))K.cyl('wood','#7a5230',.016,.016,1.5,0,-.76,.05,{n:8}).lathe('metal','#dfe6ea',[[.012,0],[.04,.05],[0,.2]],0,.74,.05,{n:6})});
  // ---- 다리 (골반이 회전축) ----
  const leg=s=>part(s*.078,.4,0,K=>{K.lathe('cloth',o.robe?dk(top,.35):pants,[[.052,-.32],[.06,-.15],[.074,.02]],0,0,0,{n:11}).ball('cloth',shoe,.062,0,-.355,.026,{n:11,s:[.95,.72,1.5]}).box('cloth',dk(shoe,.3),.1,.02,.17,0,-.4,.026)});
  const c={g:G,body,head,aL:arm(-1),aR:arm(1),lL:leg(-1),lR:leg(1),robe:!!o.robe,h:o.hat==='tall'?1.75:o.hat==='chef'||o.hat==='top'||o.hat==='hood'?1.5:1.36};
  const up=new THREE.Group();up.add(body,head,c.aL,c.aR);c.up=up;G.add(up,c.lL,c.lR);if(has('cape')||look==='boss')G.scale.setScalar(1.22);
  return c;
}
// 걷기·숨쉬기 동작
function poseChar(c,step,mv,tm,ph=0){
  const w=Math.sin(step*Math.PI),a=mv*(c.robe?.35:.72)*w;c.lL.rotation.x=a;c.lR.rotation.x=-a;c.aL.rotation.x=-a*.85;c.aR.rotation.x=a*.85;c.aL.rotation.z=-.1;c.aR.rotation.z=.1;
  const br=RM.matches?0:Math.sin(tm*1.9+ph);c.up.position.y=Math.abs(Math.cos(step*Math.PI))*.035*mv+br*.006*(1-mv);c.up.rotation.x=mv*.06;c.up.rotation.z=w*.025*mv;c.head.rotation.y=(1-mv)*(RM.matches?0:Math.sin(tm*.5+ph*2)*.12);c.head.position.y=br*.004;
}
