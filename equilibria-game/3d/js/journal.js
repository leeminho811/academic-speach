/* =========================================================
   퀘스트 목록 · 길 찾기 · 퀘스트 창 · 지도 창 · 도감 창
   ========================================================= */
// 이 단계에 닿으면 해결한 것으로 본다
const QEND={a1:3,a2:4,k1:5,k2:3,c1:3,c2:2,t:2,t2:2,j:4,tower:2,m:2,s1:2,s2:2,s3:2,s4:2,n:3,k:3,c:2,h:2,co:2};
const KQ=[['a','a1','a2'],['k','k1','k2'],['c','c1','c2'],['t','t','t2'],['n','j','tower']];
const MAINQ=KQ.flatMap(r=>r.slice(1)),SUBQ=['s1','s2','s3','s4','n','k','c','h','co'],SIDEQ=['key','m','dex',...SUBQ],ALLQ=[...MAINQ,...SIDEQ];
const questDone=k=>k==='key'?S.key:k==='dex'?dexCount()>=NSUB:S.q[k]>=QEND[k];
const count=(...a)=>a.filter(Boolean).length;
// 산 지킴이가 화가 난 날은 다음 날까지 기다려야 한다
const angry=()=>S.q.a2===2&&S.keeperDay===S.day;
const banText=()=>`아시디아 출입 금지 중이다 (${S.banUntil}일차부터 가능). 여관에서 쉬며 기다리자.`;
// 퀘스트마다 [이름, 지금 할 일, 아직 시작할 수 없으면 1]
const QI={
  a1:()=>['강물 되돌리기',banned()?banText():['아시디아 호숫가(성 북쪽)의 마을 이장 사브를 만나자.','물가에 서서 호수에 지시약을 떨어뜨려 보자.','탁한 물줄기를 거슬러 올라가 숨겨진 유입관을 찾자. 성 동문으로 나가 강 동쪽 기슭을 따라 북쪽으로.'][S.q.a1]],
  a2:()=>['무너지는 석영 성벽',banned()?banText():angry()?'산 지킴이가 화가 나서 등을 돌렸다. 여관에서 쉬고 내일 다시 찾아가자.':['다른 퀘스트를 하나 해결하면 왕의 편지가 온다.','편지를 보낸 아시디아 왕을 궁전 앞에서 만나자.','아시디아 성 남쪽 화강암 광산 입구의 산 지킴이를 찾아가자.','얻은 성벽 재료를 아시디아 왕에게 가져가자.'][Math.min(3,S.q.a2)],S.q.a2<1],
  k1:()=>['흐려지는 대리석 오아시스',['알칼리아 남쪽 오아시스의 물장수 와디를 만나자.','물가에 서서 오아시스에 지시약을 떨어뜨려 보자.',`모래에 묻힌 수로를 오아시스 쪽부터 차례로 파며 따라가자 (${S.dig}/3).`,S.gear?'수로 끝의 무너진 창고에서 새는 산성 폐수를 막자.':'산성 폐수를 막으려면 보호 장비가 필요하다. 알칼리아 서쪽 방독면 보급소의 미라를 만나자.','무너진 창고에서 흘러든 H⁺를 세고, 그보다 많은 염기를 넣어 오아시스를 되돌리자.'][S.q.k1]],
  k2:()=>['대리석 수로 복원하기',['오아시스를 되살리면 대통령의 편지가 온다.','대통령의 부탁이다. 오아시스 서쪽 채석장의 지킴이 마르모에게 수로 재료를 받자.',`받은 대리석으로 무너진 수로를 오아시스 쪽부터 차례로 고치자 (${S.fixed}/3).`][S.q.k2],S.q.k2<1],
  c1:()=>['얼룩진 BTB 강',S.q.m<1?'크로마 숲의 지시약 마스터 이리스를 만나자.':S.q.m<2?'이리스의 부탁부터 들어주자. 라벨 없는 병 세 개를 구분하면 된다.':['지시약 마스터 이리스에게 다시 말을 걸자.',`숲 북쪽의 두 지류를 찾아가 이온 수를 세고 지도에 적자 (${count(S.cn.w,S.cn.e)}/2).`,'두 지류 사이의 수문을 열어 물을 섞자.'][S.q.c1]],
  c2:()=>['지시약 꽃의 문',S.q.c2<1?'BTB 강이 초록색으로 돌아오면 숲속 유적이 드러난다.':nextDoor()<0?'남은 문에 맞는 용액이 떨어졌다. 이리스에게 다시 받아 오자.':`숲 서쪽 유적의 문 세 개를 열자. 벽화와 같은 색으로 꽃을 피우면 된다 (${count(...S.fl)}/3).`,S.q.c2<1],
  t:()=>['발전소 다시 켜기',['테르미온 역 앞의 기관사 모터를 만나자.','동쪽 끝 발전소에서 산과 염기의 비율을 바꿔 가며 온도를 재고, 가장 뜨거운 비율을 찾자.'][S.q.t]],
  t2:()=>['마지막 증기기관차',S.q.t2<1?(S.postOn?'집배원 핀이 편지를 들고 찾고 있다.':'발전소를 다시 켜면 먼 도시에서 편지가 온다.'):'기관차 옆에서 기다리는 화물 담당 로프를 만나자.',S.q.t2<1&&!S.postOn],
  j:()=>['두 나라의 재판',S.q.j<1?'네 왕국의 퀘스트를 모두 해결하면 법원에서 소환장이 온다.':S.q.j>1?'뉴트랄리스 법원의 재판관 리브라에게 말을 걸어 재판을 이어 가자.':!S.wit.c&&!S.wit.t?'증언해 줄 사람을 데려오자. 크로마의 이리스와 테르미온의 기관사 모터.':!S.wit.c?'증인이 한 명 더 필요하다. 크로마의 이리스에게 부탁하자.':!S.wit.t?'증인이 한 명 더 필요하다. 테르미온의 기관사 모터에게 부탁하자.':'증인이 모두 모였다. 뉴트랄리스 법원의 재판관 리브라에게 말을 걸자.',S.q.j<1],
  tower:()=>['균형의 탑 복원하기',S.shards.length<5?`다섯 왕국의 균형의 파편을 모두 모아야 한다 (${S.shards.length}/5).`:!S.key?'탑의 문을 열 카드키가 필요하다. 밤에 광장 서남쪽 시장의 밤의 상인과 거래하자.':S.holes.length<5?'균형의 탑으로 가서 장치의 홈에 파편을 끼우자.':'균형의 탑에서 대륙 균형 장치를 다시 움직이자.',S.shards.length<5],
  key:()=>['밤의 상인과의 거래',`정보 쪽지를 모아 밤(20시~5시)에 광장 서남쪽 시장의 밤의 상인에게 팔자. 신뢰 5가 되면 카드키를 준다 (${Math.min(5,S.trust)}/5).`],
  m:()=>['마스터의 잃어버린 지시약','크로마 숲의 지시약 마스터 이리스를 도와 라벨 없는 병 세 개를 구분하자.'],
  dex:()=>['도감 채우기',`지시약으로 물질의 액성을 확인해 도감에 등록하자 (${dexCount()}/${NSUB}). 4개, 8개마다 보조 기능이 열린다.`],
  s1:()=>['속쓰린 상인',S.q.s1<1?'뉴트랄리스 시장의 과일 상인 마르코를 만나자.':S.antacid?'마르코에게 제산제를 가져다주자.':'알칼리아 약국의 약사 소다에게 제산제를 얻자.'],
  s2:()=>['텃밭의 토양','뉴트랄리스 성 밖 남서쪽 밭의 농부 테라를 도와주자.'],
  s3:()=>['요리사의 실험','크로마 버섯 마을의 요리사 포포와 붉은 양배추즙 실험을 해 보자.'],
  s4:()=>['벌에 쏘인 아이','크로마의 꿀벌 항아리 근처에서 우는 아이 니아를 도와주자.'],
  n:()=>['갈라진 강',['뉴트랄리스 남쪽 다리 위에서 다투는 두 연합 단장을 만나자.','다른 쪽 단장의 이야기도 들어 보자.','서쪽 성 밖 합류 수문의 수문지기 오르텐을 만나자.'][S.q.n]],
  k:()=>['락스 운하의 노란 안개',S.q.k<1?'알칼리아 운하 옆의 운하 기술자 알베를 만나자.':S.gear?'노란 안개 속, 운하 남쪽 끝의 산성 폐수 유입관을 찾자.':'서쪽 방독면 보급소의 미라에게 보호 장비를 받자.'],
  c:()=>['색이 변한 폭포와 강',S.q.c<1?'지시약 마스터 이리스에게 다시 말을 걸자.':count(S.rv.mo,S.rv.phe)<2?`메틸 오렌지 폭포(북쪽)와 페놀프탈레인 강(동쪽)의 색을 읽고 되돌리자 (${count(S.rv.mo,S.rv.phe)}/2).`:'이리스에게 알리자.',S.q.c2<2],
  h:()=>['멈춘 예비 반응 탱크',S.q.h<1?'테르미온 동쪽 반응로 앞의 발전소장 헤론을 만나자.':S.handle?'헤론에게 말을 걸어 반응 탱크를 가동하자.':'밸브 핸들이 필요하다. 마지막 증기기관차가 출발하면 화물 담당 로프가 내준다.'],
  co:()=>['봉인된 지하 수로',S.key?'뉴트랄리스 광장 북동쪽의 봉인된 문을 열자. 지시약과 액성 지식이 모두 필요하다.':'봉인된 문을 열려면 카드키부터 있어야 한다. 정보 쪽지를 모아 밤의 상인과 거래하자.'],
  ev:()=>{const E=S.ev;return [EV[E.k].t,E.k==='rain'?`알칼리아의 빗물 수로 가운데 산성비에 녹는 대리석 수로에만 덮개를 씌우자 (${count(...E.cov)}/3).`:
    E.k==='cart'?(E.c?'마부 콜의 산 병을 골라 쏟아진 OH⁻와 같은 수의 H⁺를 부어 주자.':'크로마 동쪽 강가의 마부 콜을 도와 쏟아진 OH⁻를 세자.'):`${ZONES[E.pair[0]].name}·${ZONES[E.pair[1]].name}의 pH 측정기 중 한 대가 고장 났다. 지시약과 비교해 가려내자.`]}
};
const questOf=k=>{const [t,hint,lock]=QI[k]();return {k,t,hint,lock:!!lock}};
// 유적에서 지금 열 수 있는 문. 알맞은 용액이 하나도 없으면 -1
const nextDoor=()=>[0,1,2].findIndex(i=>!S.fl[i]&&S.sol[S.doors[i]]>0);

/* ---------- 길 찾기: 퀘스트 창에서 고른 퀘스트 하나만 작은 지도와 화살표로 안내한다 ---------- */
const PREF={tech:['a1','a2','k1','k2','c1','c2','t','t2'],app:['c1','c2','a1','a2','k1','k2','t','t2'],eng:['t','t2','k1','k2','a1','a2','c1','c2']};
const known=k=>S.seen.includes(k);
const canGo=k=>k==='ev'?!!S.ev:known(k)&&!questDone(k)&&!questOf(k).lock;
const tracked=()=>S.track&&canGo(S.track)?S.track:'';
// 편지나 앞 이야기로 저절로 열리는 퀘스트는 한 걸음 더 나가야 시작한 것으로 친다
const begun=k=>k==='dex'||(k==='key'?S.trust>0:k==='tower'?S.holes.length>0:(S.q[k]||0)>(['a2','k2','c2','t2'].includes(k)?1:0));
// 지금은 기다려야 하는 퀘스트: 출입 금지이거나 산 지킴이가 화가 났을 때
const onHold=k=>banned()&&k[0]==='a'||k==='a2'&&angry();
// 다음에 할 메인 퀘스트. 인물마다 가까운 왕국부터 간다
function lead(){
  const L=PREF[S.role].filter(k=>!questDone(k)),R=L.filter(k=>!questOf(k).lock),A=R.filter(k=>!onHold(k));
  return A.find(begun)||A[0]||R[0]||(L.length?'':questDone('j')?'tower':'j');
}
function findWay(k){
  const o=tracked();S.back=k==='ev'&&o!=='ev'?o:'';S.track=k;if(k&&k!=='ev')S.last=k;
  NAV.t=0;if(!k)NAV.goal=null;SFX('pick');toast(k?`길 찾기 · ${questOf(k).t}`:'길 찾기를 껐다');
}
// 찾던 퀘스트가 끝나면 작은 지도도 사라진다. 돌발 퀘스트였다면 그 전에 찾던 길로 돌아간다
function stepTrack(){
  if(S.track&&!tracked()){S.track=S.track==='ev'&&canGo(S.back)?S.back:'';S.back=''}
  const on=!!tracked();if(on!==NAV.on){NAV.on=on;$('mm').classList.toggle('off',!on)}
}
// F: 켜져 있으면 끄고, 꺼져 있으면 마지막에 찾던 길을 다시 연다
function toggleGuide(){if(tracked())findWay('');else if(canGo(S.last))findWay(S.last);else questPanel()}

/* ---------- 머리 위 표시: ! 부탁이 있다, ? 답을 가져왔다 ---------- */
function markOf(n){
  const q=S.q;
  switch(n.id){
    case 'nova':return S.met.nova?'':'!';
    case 'merchant':return S.notes.some(id=>!S.sold.includes(id))?'?':'';
    case 'rosa':return q.n<2&&!S.rosa?'!':'';case 'ceru':return q.n<2&&!S.ceru?'!':'';
    case 'orten':return q.n===2?'!':'';
    case 'marco':return q.s1===0?'!':q.s1===1&&S.antacid?'?':'';
    case 'terra':return q.s2<2?'!':'';
    case 'elder':return q.a1===0?'!':'';
    case 'king':return q.a2===1||q.a2===3?'?':'';
    case 'keeper':return q.a2===2&&!banned()&&!angry()?'!':'';
    case 'albe':return q.k===0?'!':'';
    case 'mira':return (q.k>=1||q.k1>=3)&&!S.gear?'!':'';
    case 'pharm':return q.s1===1&&!S.antacid?'!':'';
    case 'water':return q.k1===0?'!':'';
    case 'quarry':return q.k2===1?'!':'';
    case 'iris':return q.j===1||q.m<2||q.c1===0||q.c2===1&&nextDoor()<0||q.c2>=2&&q.c===0?'!':q.c===1&&S.rv.mo&&S.rv.phe?'?':'';
    case 'cook':return q.s3<2?'!':'';
    case 'kid':return q.s4<2?'!':'';
    case 'heron':return q.h===0?'!':q.h===1&&S.handle?'?':'';
    case 'driver':return q.t===0||q.j===1?'!':'';
    case 'cargo':return q.t2===1?'!':'';
    case 'judge':return q.j===1?S.wit.c&&S.wit.t?'?':'!':q.j>1&&q.j<4?'?':'';
    case 'post':case 'carter':case 'boss':return '!';
  }
  return '';
}

/* ---------- 퀘스트 창: 메인과 서브를 나누고, 아직 모르는 퀘스트는 ???와 실마리만 보여 준다 ---------- */
const CLUE={a1:()=>'북쪽 호숫가 마을에 도움이 필요한 사람이 있다.',a2:()=>'다른 퀘스트를 하나 해결하면 편지가 온다.',k1:()=>'남쪽 오아시스에 도움이 필요한 사람이 있다.',k2:()=>'1번 퀘스트를 해결하면 알 수 있다.',
  c1:()=>'숲의 지시약 마스터를 도우면 알 수 있다.',c2:()=>'1번 퀘스트를 해결하면 알 수 있다.',t:()=>'기차역 앞에 도움이 필요한 사람이 있다.',t2:()=>S.postOn?'집배원이 역 근처에서 편지 받을 사람을 찾고 있다.':'1번 퀘스트를 해결하면 알 수 있다.',
  j:()=>'네 왕국의 퀘스트를 모두 해결하면 알 수 있다.',tower:()=>'광장에 있는 노바가 무언가 알고 있다.',
  key:()=>'뉴트랄리스 시장, 밤에만',m:()=>'크로마 숲, 마스터의 집 앞',dex:()=>'어디서든 물질을 하나 조사하면',s1:()=>'뉴트랄리스 시장',s2:()=>'뉴트랄리스 성 밖 남서쪽 밭',s3:()=>'크로마 버섯 마을',s4:()=>'크로마 꿀벌 항아리 근처',
  n:()=>'뉴트랄리스 남쪽 다리',k:()=>'알칼리아 운하 옆',c:()=>'크로마 메인 퀘스트를 끝낸 뒤',h:()=>'테르미온 반응로 앞',co:()=>'뉴트랄리스 광장 북동쪽'};
const TAG={key:'능력',m:'능력',dex:'능력',co:'협동'};
let qTab='m';
function questPanel(){
  const isM=k=>MAINQ.includes(k),fr=unread().filter(k=>k!=='ev'),on=tracked();
  if(fr.length)qTab=fr.some(isM)?'m':'s';else if(on&&on!=='ev')qTab=isM(on)?'m':'s';       // 새 퀘스트나 찾는 중인 퀘스트가 있는 쪽을 먼저 연다
  S.fresh=[];S.tip=1;clearNotice();
  const st=k=>questDone(k)?['ok',S.auto.includes(k)?'장치가 되돌림':'해결']:questOf(k).lock?['no','아직']:fr.includes(k)?['nw','새 퀘스트']:begun(k)?['on','진행 중']:['','시작 전'];
  const bt=k=>canGo(k)?`<button data-t="${k}"${on===k?' class="on"':''}>${on===k?'길 찾기 끄기':'길 찾기'}</button>`:'';
  const card=(k,no)=>{if(!known(k))return `<div class="qc uk"><div class="qh"><small>${no}</small><b>???</b></div><p>${CLUE[k]()}</p></div>`;
    const q=questOf(k),[c,s]=st(k);return `<div class="qc ${c}${on===k?' go':''}"><div class="qh"><small>${no}</small><b>${q.t}</b><em>${s}</em></div>${c==='ok'?'':`<p>${q.hint}</p>`}${bt(k)}</div>`};
  // 지금 할 수 있는 퀘스트가 있는 왕국을 위에, 다 끝낸 왕국을 아래에 놓는다
  const rank=k=>canGo(k)?0:questDone(k)?2:1;
  const main=()=>KQ.map((r,i)=>[Math.min(rank(r[1]),rank(r[2]))*9+i,r]).sort((a,b)=>a[0]-b[0]).map(([,[z,a,b]])=>`<section class="qr"><h4>${shardSvg(z,S.shards.includes(z))}<span>${SHARDS[z]}<small>${S.shards.includes(z)?'파편을 찾았다':'파편 없음'}</small></span></h4>${card(a,1)}${card(b,2)}</section>`).join('');
  const side=()=>{const K=SIDEQ.filter(k=>known(k)&&!questDone(k)),U=SIDEQ.filter(k=>!known(k)),D=SIDEQ.filter(k=>known(k)&&questDone(k));
    return (K.length?`<div class="qg">${K.map(k=>card(k,TAG[k]||'부탁')).join('')}</div>`:'<p class="cap">지금 하고 있는 서브 퀘스트가 없다.</p>')+
      (U.length?`<h3>아직 모르는 퀘스트 ${U.length}</h3><p class="cap">머리 위에 느낌표(!)가 뜬 사람을 만나면 이름을 알 수 있다.</p><ul class="qu">${U.map(k=>`<li><b>???</b><span>${CLUE[k]()}</span></li>`).join('')}</ul>`:'')+
      (D.length?`<h3>해결한 퀘스트 ${D.length}</h3><ul class="qu ok">${D.map(k=>`<li><b>${questOf(k).t}</b><span>${st(k)[1]}</span></li>`).join('')}</ul>`:'')};
  const tab=(k,t,L)=>`<button id="qt${k}" role="tab" aria-controls="qp">${t}<small>${L.filter(questDone).length}/${L.length}</small>${fr.some(q=>L.includes(q))?'<i aria-label="새 퀘스트"></i>':''}</button>`;
  openModal(`<h2>퀘스트</h2>${S.ev?`<div class="qe"><div><b>돌발 · ${questOf('ev').t}</b><span>${evLeft()}시간 남음</span></div><p>${questOf('ev').hint}</p>${bt('ev')}</div>`:''}
  <div class="qt" role="tablist" aria-label="퀘스트 종류">${tab('m','메인',MAINQ)}${tab('s','서브',SIDEQ)}</div>
  <p class="cap">${on?`지금 찾는 길: <b>${questOf(on).t}</b>`:'‘길 찾기’를 누르면 작은 지도와 바닥 화살표가 나타난다.'}</p><div id="qp" role="tabpanel"></div>`,true,'wide quest');MENU='Digit1';
  const wire=e=>e.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;closeModal();findWay(k===on?'':k)});
  const draw=k=>{qTab=k;for(const t of ['m','s']){$('qt'+t).setAttribute('aria-selected',t===k);$('qt'+t).tabIndex=t===k?0:-1}
    const p=$('qp');p.setAttribute('aria-labelledby','qt'+k);p.innerHTML=tidy(k==='m'?main():side());wire(p)};
  wire($('panel'));draw(qTab);
  for(const t of ['m','s'])$('qt'+t).onclick=()=>{if(qTab!==t){SFX('nav');draw(t)}};
  $('panel').querySelector('.qt').onkeydown=e=>{if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();SFX('nav');draw(qTab==='m'?'s':'m');$('qt'+qTab).focus()}};
}

/* ---------- 지도 창 ---------- */
function mapPanel(){
  openModal(`<h2>대륙 지도</h2><canvas id="mapc" role="img" aria-label="대륙 지도. 하얀 화살표가 현재 위치, 노란 마름모가 길 찾기 목표, 느낌표와 물음표는 퀘스트가 있는 사람"></canvas>
  <p class="lgd"><span><i class="me"></i>현재 위치</span>${tracked()?'<span><i class="go"></i>길 찾기 목표</span>':''}<span><i class="ex">!</i>부탁이 있는 사람</span><span><i class="ex q">?</i>답을 기다리는 사람</span></p>`,true,'wide map');MENU='Digit2';
  drawWorldMap($('mapc'));
}
function drawWorldMap(c){
  const w=c.clientWidth,h=w*MH/MW,r=Math.min(2,devicePixelRatio||1),s=w/MW,g=c.getContext('2d'),sm=w<520;c.width=Math.round(w*r);c.height=Math.round(h*r);g.setTransform(r,0,0,r,0,0);
  g.imageSmoothingQuality='high';g.drawImage(worldMap(),0,0,w,h);g.fillStyle='rgba(8,16,20,.14)';g.fillRect(0,0,w,h);g.textBaseline='middle';
  const chip=(t,x,y,f,bg,ink,al='center')=>{g.font=f;const tw=g.measureText(t).width+12,H=sm?18:22,x0=clamp(al==='left'?x:x-tw/2,3,w-tw-3),y0=clamp(y-H/2,3,h-H-3);g.fillStyle=bg;g.beginPath();g.roundRect(x0,y0,tw,H,5);g.fill();g.fillStyle=ink;g.textAlign='left';g.fillText(t,x0+6,y0+H/2+1)};
  for(const z in ZONES){const [a,b,cc,d]=ZONES[z].r;chip((S.shards.includes(z)?'◆ ':'')+ZONES[z].name,(a+cc+1)/2*s,(z==='n'?b+2.200:(b+d+1)/2)*s,`700 ${sm?12:16}px Hahmlet,serif`,'rgba(13,21,23,.84)',S.shards.includes(z)?SHC[z]:'#f3ead7')}
  // 지류에서 센 이온 수는 지도에 적힌다
  if(S.cn.w)chip(`OH⁻ ${S.ci.oh}개`,(sm?19:21.500)*s,1.500*s,`600 ${sm?11:13}px ${LFONT}`,'#2f59bd','#fff');if(S.cn.e)chip(`H⁺ ${S.ci.h}개`,(sm?32:29.800)*s,1.500*s,`600 ${sm?11:13}px ${LFONT}`,'#d8493e','#fff');
  const pin=(x,y,m,q)=>{const R=sm?7:9;g.beginPath();g.arc(x*s,y*s,R,0,7);g.fillStyle=q?'#7fe6da':'#ffd166';g.fill();g.strokeStyle='#1a1510';g.lineWidth=1.500;g.stroke();g.fillStyle='#1a1510';g.font=`700 ${sm?11:14}px ${LFONT}`;g.textAlign='center';g.fillText(m,x*s,y*s+1)};
  for(const n of npcs){if(!npcShown(n))continue;const m=markOf(n);if(m)pin(n.px/T+.5,n.py/T+.5,m,m==='?')}
  const G=NAV.goal;if(G){g.save();g.translate(G.x*s,G.z*s);g.rotate(Math.PI/4);const R=sm?6:8;g.fillStyle='#ffce5e';g.strokeStyle='#1a1510';g.lineWidth=2;g.beginPath();g.rect(-R,-R,R*2,R*2);g.fill();g.stroke();g.restore();g.beginPath();g.arc(G.x*s,G.z*s,sm?15:19,0,7);g.strokeStyle='#ffce5e';g.lineWidth=2.500;g.stroke()}
  g.save();g.translate(P.wx*s,P.wz*s);g.rotate(Math.PI-P.ang);g.scale(sm?1:1.300,sm?1:1.300);g.beginPath();g.moveTo(0,-10);g.lineTo(7,8);g.lineTo(0,4.500);g.lineTo(-7,8);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle='#16211f';g.lineWidth=2;g.stroke();g.restore();
}

/* ---------- 도감 창: 나 · 가방 · 물질 · 쪽지 · 지시약 메모 · 과학 문제 ---------- */
function bag(){
  const q=S.q,L=[[S.key,'균형의 탑 카드키','균형의 탑과 지하 수로의 문을 연다.'],[S.handle,'밸브 핸들','테르미온 반응 탱크에 끼우는 손잡이.'],[S.garden&&S.role!=='app','마스터의 추천서','크로마의 지시약 정원에 들어갈 수 있다.'],
    [S.gear,'보호 장비','보안경, 장갑, 방호 앞치마, 방독면. 강한 산과 염기를 다룰 때 꼭 착용한다.'],[S.thermo,'온도계','중화열을 잰다. 한 번 쓰면 열에 상해 다시 쓸 수 없다.'],[S.stones,'석영과 화강암','산에 잘 녹지 않는 성벽 재료.'],[S.marble,'대리석','염기에 잘 견디는 수로 재료.'],[S.antacid,'제산제','위산을 중화하는 약.'],
    [q.c1>=1&&q.c1<3&&count(S.cn.w,S.cn.e),`지도 조각 ${count(S.cn.w,S.cn.e)}/2`,'크로마 지류의 이온 수를 적은 지도. 지도 창에서 볼 수 있다.'],[q.c2===1,`식초 ${S.sol.acid}, 설탕물 ${S.sol.neutral}, 비눗물 ${S.sol.base}`,'유적의 시든 꽃에 줄 용액.']].filter(a=>a[0]).map(([,n,d])=>`<li><div><b>${n}</b><span class="cap">${d}</span></div></li>`);
  for(const k of ['h','oh'])if(S.bot[k]){const d=k==='h'?3:-3,ok=Math.abs(S.I+d)<Math.abs(S.I);L.push(`<li><div><b>${BOT[k][0]} ${S.bot[k]}개</b><span class="cap">${BOT[k][1]}. ${ok?'지금 쓰면 대륙 균형이 1 : 1에 가까워진다.':'지금 쓰면 균형이 오히려 나빠진다.'}</span></div><button data-b="${k}" ${ok?'':'disabled'}>흘려보내기</button></li>`)}
  return L.length?`<ul class="ql two">${L.join('')}</ul>`:'<p class="cap">아직 비어 있다. 퀘스트를 해결하면 채워진다.</p>';
}
function book(){
  const role=ROLES[S.role],memo=S.q.m>=2||S.role==='app';
  openModal(`<h2>도감</h2>
  <h3>나 · ${role.name}</h3><p class="cap">${role.ab}</p>
  <h3>가방</h3><div class="rowc">${INDS.map(k=>`<span class="ic ${S.inv[k]?'':'off'}"><i style="background:${INDC[k]}"></i>${IND[k]} ${S.inv[k]}</span>`).join('')}</div>${bag()}
  <h3>물질 도감 ${dexCount()}/${NSUB}</h3><ul class="list two">${ZORDER.flatMap(z=>Object.keys(SUBS).filter(k=>SUBS[k].z===z).map(k=>
    `<li><span>${S.dex[k]?SUBS[k].n:'???'} <span class="cap">${ZONES[z].name}</span></span><span>${S.dex[k]?badge(SUBS[k].ph):''}</span></li>`)).join('')}</ul>
  <h3>정보 쪽지 ${S.notes.length-S.sold.length}장 · 상인의 신뢰 ${S.trust}</h3>
  ${S.notes.length?`<ul class="list">${S.notes.map(id=>`<li class="${S.sold.includes(id)?'done':''}"><span><span class="cap">[${noteInfo(id).src}]</span> ${noteText(id)}</span><span>${S.sold.includes(id)?'판매함':''}</span></li>`).join('')}</ul>`:'<p class="cap">아직 없다. 물질을 조사하거나 사람들의 이야기를 들으면 모인다.</p>'}
  ${memo?`<h3>지시약 색 메모</h3><ul class="list">
    <li><span>BTB 용액</span><span>산성 노랑 · 중성 초록 · 염기성 파랑</span></li>
    <li><span>페놀프탈레인 용액</span><span>산성·중성 무색 · 염기성 붉은색</span></li>
    <li><span>메틸 오렌지 용액</span><span>산성 붉은색 · 중성·염기성 노랑</span></li>
    <li><span>리트머스 종이</span><span>산성: 푸른→붉은 · 염기성: 붉은→푸른</span></li>
    <li><span>붉은 양배추즙</span><span>산성 붉은색 · 중성 보라 · 염기성 파랑~초록~노랑</span></li></ul>
    <p class="cap">게임 속 색은 교과서의 단순화한 표를 따른다. 실제 지시약은 색이 바뀌는 pH 범위가 있어, 약한 산이나 염기에서는 중간색이 나올 수 있다.</p>`:''}
  <h3>과학 문제</h3><p class="cap">중화 반응을 얼마나 이해했는지 다섯 단계로 확인해 보자.${S.quiz?' 다섯 문제를 모두 풀었다.':''}</p><div class="ctrl"><button id="qz">${S.quiz?'다시 풀기':'문제 풀기'}</button></div>`,true,'','book');MENU='Digit3';
  $('qz').onclick=()=>quiz(0);
  $('panel').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const k=b.dataset.b,y=$('panel').scrollTop;S.bot[k]--;S.I+=k==='h'?3:-3;hudKey='';book();$('panel').scrollTop=y;SFX('pour');toast(`${BOT[k][0]}을 흘려보냈다 · ${balText()}`)});
}
