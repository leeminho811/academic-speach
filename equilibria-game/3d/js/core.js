/* =========================================================
   EQUILIBRIA 3D — 게임 데이터와 상태
   규칙은 2D판과 같은 칸(타일) 지도를 쓰고, 1칸 = 3D 공간의 1단위
   ========================================================= */
const T=16,MW=76,MH=60;
const $=i=>document.getElementById(i);
const hash=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*974634541)|0;h=Math.imul(h^(h>>>13),1274126177);h=Math.imul(h^(h>>>15),2246822519);return((h^(h>>>16))>>>0)/4294967296};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const RM=matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- 지역 ---------- */
const ZONES={
  n:{name:'뉴트랄리스',sub:'균형의 탑이 선 원형 연합 도시',r:[25,18,51,40]},
  c:{name:'크로마',sub:'지시약이 흐르는 요정의 숲',r:[18,1,57,14]},
  a:{name:'아시디아',sub:'석영 궁전과 산성 호수의 사막 왕국',r:[1,17,21,45]},
  k:{name:'알칼리아',sub:'대리석 탑과 유리 돔의 기술 도시',r:[55,17,74,45]},
  t:{name:'테르미온',sub:'중화열로 움직이던 증기 도시',r:[18,44,57,58]}
};
const ZORDER=['n','a','k','c','t'];

/* ---------- 인물(플레이어) ---------- */
const ROLES={
  tech:{name:'뉴트랄리스의 기술공',home:'n',x:36,y:31,inv:{btb:1,phe:0,mo:0,lit:0,cab:0},key:true,garden:false,handle:false,
    sh:'중화 퍼즐에서 계산 도우미가 보인다. 탑의 카드키를 가지고 있다.',
    ab:'중화시키는 방법을 미리 안다: 중화 퍼즐에서 계산 도우미가 보인다. 균형의 탑 중화 구역 카드키를 목에 걸고 있다.',
    hello:[['me','균형의 탑 기술공으로 일한 지 3년. 탑의 대륙 균형 장치가 멈춰 버렸다.'],['me','장치를 다시 돌리려면 다섯 왕국에서 균형의 파편을 모아야 한다. 광장의 노바에게 소식부터 들어 보자.']]},
  app:{name:'크로마의 견습공',home:'c',x:31,y:8,inv:{btb:3,phe:3,mo:2,lit:2,cab:0},key:false,garden:true,handle:false,
    sh:'지시약을 넉넉히 가지고 시작한다. 지시약 정원에도 들어갈 수 있다.',
    ab:'지시약을 넉넉히 가지고 시작하고, 매일 아침 다른 사람보다 많은 양과 종류의 지시약을 받는다. 지시약 정원에 처음부터 들어갈 수 있다.',
    hello:[['me','지시약 마스터 이리스의 집에서 견습공으로 일하고 있다.'],['me','요즘 숲의 강물 색이 제멋대로 변한다며 마스터가 걱정이 많으셨지. 마스터께 가 보자.']]},
  eng:{name:'테르미온의 증기기관사',home:'t',x:35,y:45,inv:{btb:0,phe:0,mo:0,lit:0,cab:0},key:false,garden:false,handle:true,
    sh:'물질의 액성을 한눈에 알아본다. 발전소의 밸브 핸들을 가지고 있다.',
    ab:'물질의 액성을 한눈에 알아본다: 지시약 없이 조사만 해도 도감에 기록된다. 발전소 밸브 핸들을 가지고 있다. 대신 화학 지식은 부족하다.',
    hello:[['me','중화열이 나오지 않아 발전소가 멈췄고, 나는 일자리를 잃었다.'],['me','지식은 많지 않지만 물질의 액성만큼은 한눈에 알아본다. 반응로 앞의 헤론 소장님을 찾아가 보자.']]}
};

/* ---------- 물질 (위치는 지도에서 정함) ---------- */
const SUBS={
  lemon:{n:'레몬 나무 열매즙',z:'a',ph:'acid',look:'lemon',d:'오아시스 옆에서 자라는 레몬. 시큼한 냄새가 난다.'},
  vinegar:{n:'시장의 식초 통',z:'a',ph:'acid',look:'barrel',col:'#8a5a34',d:'아시디아 사람들이 음식을 절일 때 쓰는 식초.'},
  soda:{n:'탄산수 샘',z:'a',ph:'acid',look:'spring',d:'화강암 틈에서 기포가 올라오는 샘물. 이산화 탄소가 녹아 있다.'},
  soap:{n:'비눗물 통',z:'k',ph:'base',look:'barrel',col:'#7b9ab0',d:'손에 닿으면 미끈거리는 비눗물.'},
  lime:{n:'석회수 우물',z:'k',ph:'base',look:'well',strong:true,d:'수산화 칼슘이 녹아 있는 맑은 물.'},
  ammonia:{n:'암모니아수 병',z:'k',ph:'base',look:'jar',col:'#bfe3ec',d:'코를 찌르는 냄새가 나는 병.'},
  antacid:{n:'약국의 제산제',z:'k',ph:'base',look:'jar',col:'#f2f0ea',d:'위산이 많을 때 먹는 약. 물에 탄 흰 현탁액이다.'},
  sugar:{n:'꿀벌의 설탕물 항아리',z:'c',ph:'neutral',look:'jar',col:'#d9c7a3',d:'숲의 꿀벌들을 위해 놓아 둔 설탕물.'},
  bsoda:{n:'요리사의 베이킹 소다 물',z:'c',ph:'base',look:'jar',col:'#eef2f4',d:'빵을 부풀릴 때 쓰는 베이킹 소다(탄산수소 나트륨)를 녹인 물.'},
  hcl:{n:'염산 저장 탱크',z:'t',ph:'acid',look:'tank',col:'#c0563c',d:'반응로에 공급하던 염산.'},
  naoh:{n:'수산화 나트륨 탱크',z:'t',ph:'base',look:'tank',col:'#3b6fd1',strong:true,d:'반응로에 공급하던 수산화 나트륨 수용액.'},
  brine:{n:'냉각용 소금물 통',z:'t',ph:'neutral',look:'barrel',col:'#6f7a80',d:'기계를 식히던 소금물.'},
  fountain:{n:'광장 분수 (증류수)',z:'n',ph:'neutral',look:'fountain',d:'탑에서 정제한 증류수가 솟는 분수.'},
  nriver:{n:'뉴트랄리스 강물',z:'n',ph:'neutral',water:'nW',d:'산성 수로와 염기성 수로가 만나 중화되어 생긴 강. 소금이 녹아 있는 물이다.'},
  cola:{n:'시장의 탄산음료 상자',z:'n',ph:'acid',look:'crate',d:'아시디아에서 들여온 톡 쏘는 탄산음료.'}
};
const NSUB=Object.keys(SUBS).length;
const PH={acid:'산성',neutral:'중성',base:'염기성'};
const PHC={acid:'#e2c52c',neutral:'#3f9b5f',base:'#2f6fc4'};

/* ---------- 지시약 ---------- */
const IND={btb:'BTB 용액',phe:'페놀프탈레인 용액',mo:'메틸 오렌지 용액',lit:'리트머스 종이',cab:'붉은 양배추즙'};
const INDS=Object.keys(IND);
const ISH={btb:'BTB',phe:'페놀프탈레인',mo:'메틸 오렌지',lit:'리트머스',cab:'양배추즙'};
const INDC={btb:'#3fa34d',phe:'#f4f1ea',mo:'#f0a23a',lit:'#c8453a',cab:'#7b4fa0'};
const ALLPH=['acid','neutral','base'];
// 결과: 색 견본, 설명, 이 결과로 가능한 액성들
function indResult(k,ph,strong){
  if(k==='btb'){const c={acid:['#e8c824','노란색'],neutral:['#3fa34d','초록색'],base:['#2f6fc4','파란색']}[ph];return {sw:[c[0]],t:`BTB 용액 → ${c[1]}`,set:[ph]}}
  if(k==='phe')return ph==='base'?{sw:['#e0407a'],t:'페놀프탈레인 용액 → 붉은색',set:['base']}:{sw:[''],t:'페놀프탈레인 용액 → 무색 (변화 없음)',set:['acid','neutral']};
  if(k==='mo')return ph==='acid'?{sw:['#d8402c'],t:'메틸 오렌지 용액 → 붉은색',set:['acid']}:{sw:['#f0c93a'],t:'메틸 오렌지 용액 → 노란색',set:['neutral','base']};
  if(k==='lit')return {sw:[ph==='acid'?'#c8453a':'#3f6fc4',ph==='base'?'#3f6fc4':'#c8453a'],
    t:`푸른 리트머스 종이 → ${ph==='acid'?'붉은색':'변화 없음'} · 붉은 리트머스 종이 → ${ph==='base'?'푸른색':'변화 없음'}`,set:[ph]};
  const c=ph==='acid'?['#d6336c','붉은색']:ph==='neutral'?['#7b4fa0','보라색']:strong?['#e8d23a','노란색']:['#3fa34d','초록색'];
  return {sw:[c[0]],t:`붉은 양배추즙 → ${c[1]}`,set:[ph]};
}
const swatch=c=>c?`<span class="sw" style="background:${c}"></span>`:'<span class="sw e"></span>';

/* ---------- 정보 쪽지 (밤의 상인에게 파는 정보) ---------- */
// [내용, 참(1)/거짓(0), 값, 출처, 거짓일 때 상인의 설명]
const NOTES={
  o_lake:['아시디아 호수에 지시약을 넣어 보니 산성이 아니었다. 원래는 산성인 호수다.',1,2,'관찰'],
  o_pipe:['아시디아 동쪽 절벽 뒤에 염기성 폐수 유입관이 숨겨져 있었다.',1,2,'관찰'],
  o_salt:['뉴트랄리스의 마른 강바닥에 흰 소금이 남아 있다. 강물은 중화 반응으로 생긴 소금물이었다.',1,2,'관찰'],
  o_gas:['알칼리아 운하에 산이 흘러들어 노란 기체가 생겼다. 락스에 산을 섞으면 위험하다.',1,2,'관찰'],
  o_mo:['크로마 폭포의 메틸 오렌지가 붉게 변했다. 산이 섞여 들었다는 뜻이다.',1,1,'관찰'],
  o_btb:['크로마 BTB 시냇물이 노란색과 파란색으로 얼룩졌다. 산과 염기가 따로따로 들어왔다.',1,1,'관찰'],
  o_phe:['크로마 페놀프탈레인 강의 하류가 붉게 물들었다. 염기가 섞여 들었다.',1,1,'관찰'],
  o_plant:['테르미온 반응로 탱크에는 염산이 들어 있다 (H⁺ 6개).',1,1,'관찰'],
  o_king:['아시디아 성벽은 산에 잘 녹지 않는 석영과 화강암으로 지었다. 대리석(탄산 칼슘)은 산에 녹는다.',1,2,'관찰'],
  o_bottle:['메틸 오렌지와 페놀프탈레인은 둘 다 한 가지 색으로만 변한다. 하나만으로는 세 액성을 다 구분할 수 없다.',1,2,'관찰'],
  o_oasis:['알칼리아 오아시스에 BTB 용액을 넣었더니 파란색이 아니었다. 원래는 염기성인 물이다.',1,2,'관찰'],
  o_ware:['알칼리아의 무너진 창고에서 산성 폐수가 새어 나왔다. 모래에 묻힌 수로를 타고 오아시스로 흘러들었다.',1,2,'관찰'],
  o_marble:['알칼리아의 수로는 대리석이다. 대리석은 염기에는 잘 견디지만 산에는 녹는다.',1,2,'관찰'],
  o_trib:['크로마의 동쪽 지류에는 산이, 서쪽 지류에는 염기가 섞여 있었다. 같은 때에 양쪽으로 흘러들었다.',1,2,'관찰'],
  o_heat:['농도가 같은 산과 염기를 5 : 5로 섞을 때 온도가 가장 높았다. H⁺와 OH⁻가 1 : 1로 만나기 때문이다.',1,2,'관찰'],
  o_crest:['숲속 유적에서 찾은 쪽지에 흰 저울 문양이 찍혀 있다. “모든 물을 같게 하라. 관은 두 나라에 하나씩.”',1,2,'관찰'],
  r_phe:['페놀프탈레인 용액이 무색이면 무조건 산성이래.',0,1,'소문','틀렸어. 페놀프탈레인은 산성과 중성에서 모두 무색이야. 무색이라고 산성이라 단정할 수 없지.'],
  r_vol:['산과 염기를 같은 부피만큼 섞으면 언제나 중성이 된대.',0,1,'소문','틀렸어. 중성이 되려면 H⁺와 OH⁻의 개수가 같아야 해. 부피가 같아도 들어 있는 이온 수가 다르면 중성이 아니야.'],
  r_heat:['중화 반응이 일어나면 열이 나온대. 테르미온 발전소가 그 열로 돌아간다지.',1,1,'소문'],
  r_mo:['메틸 오렌지는 염기성에서만 노란색이래.',0,1,'소문','틀렸어. 메틸 오렌지는 중성에서도 노란색이야. 붉은색은 산성일 때뿐이지.'],
  r_ion:['중화 반응이 끝나도 Na⁺나 Cl⁻ 같은 이온은 물속에 그대로 남는대.',1,1,'소문'],
  r_btb:['BTB 용액은 산성에서 파란색이 된대.',0,1,'소문','틀렸어. BTB 용액은 산성에서 노란색, 염기성에서 파란색이야.']
};
const eun=w=>([...w].reverse().find(x=>x>='가'&&x<='힣').charCodeAt(0)-0xAC00)%28?'은':'는';          // 받침이 있으면 은, 없으면 는
const noteText=id=>id.startsWith('d_')?`${SUBS[id.slice(2)].n}${eun(SUBS[id.slice(2)].n)} ${PH[SUBS[id.slice(2)].ph]}이다.`:NOTES[id][0];
const noteInfo=id=>id.startsWith('d_')?{truth:1,val:1,src:'도감'}:{truth:NOTES[id][1],val:NOTES[id][2],src:NOTES[id][3],why:NOTES[id][4]};

/* ---------- 상태 ---------- */
const S0=()=>({role:null,day:1,min:8*60,nextDrift:12*60,I:4,inv:{btb:0,phe:0,mo:0,lit:0,cab:0},key:false,handle:false,gear:false,
  antacid:false,stones:false,garden:false,gday:0,dex:{},notes:[],sold:[],trust:0,mday:0,
  q:{a1:0,a2:0,n:0,k:0,c:0,t:0,m:0,tower:0,s1:0,s2:0,s3:0,co:0,   // 0 시작 전 → 숫자가 커질수록 진행, 마지막 값이면 해결
    k1:0,k2:0,c1:0,c2:0,t2:0,h:0,j:0,s4:0},
  kState:'acid',kN:5,kc:0,dig:0,fixed:0,marble:false,thermo:false,temps:[],ci:{h:8,oh:5},cn:{w:0,e:0},doors:['acid','neutral','base'],fl:[0,0,0],sol:{acid:0,neutral:0,base:0},
  wit:{c:0,t:0},proof:0,mail:[],postOn:false,bot:{h:0,oh:0},holes:[],ev:null,evN:0,evW:0,evT:0,evSeen:[],auto:[],track:'',back:'',last:'',seen:[],fresh:[],sig:{},tip:0,got:[],
  aState:'base',rosa:false,ceru:false,rv:{mo:0,btb:0,phe:0},banUntil:0,keeperDay:0,bottles:null,
  shards:[],zone:'',miles:0,met:{},bossOn:false,litDay:0,coGlyph:null,quiz:0});
const S=Object.assign(S0(),{modal:false,talk:null});
// 위치는 실수 좌표(wx,wz)로 움직이고, 퀘스트 로직이 쓰는 칸 번호 x·y는 거기서 계산한다
const P={wx:38.5,wz:31.5,gy:0,ang:0,spd:0,v:0,step:0,dir:'down',mv:null,target:null,
  get x(){return Math.floor(this.wx)},set x(v){this.wx=v+.5},get y(){return Math.floor(this.wz)},set y(v){this.wz=v+.5},
  get px(){return (this.wx-.5)*T},set px(v){},get py(){return (this.wz-.5)*T},set py(v){}};
// 설정 막대의 값: 1이 보통. 브라우저에 남겨 두고 다음에 열 때도 쓴다
const CFG={move:1,look:1,mus:1,sfx:1};
try{const c=JSON.parse(localStorage.getItem('equilibria3d')||'{}');for(const k in CFG)if(c[k]>=0&&c[k]<=2)CFG[k]=c[k]}catch{}
const saveCfg=()=>{try{localStorage.setItem('equilibria3d',JSON.stringify(CFG))}catch{}};
const absMin=()=>(S.day-1)*1440+S.min;
const isNight=()=>S.min>=20*60||S.min<5*60;
const dexCount=()=>Object.keys(S.dex).length;
const SHARDS={a:'아시디아',n:'뉴트랄리스',k:'알칼리아',c:'크로마',t:'테르미온'};
