/* =========================================================
   왕국별 퀘스트 1·2, 두 나라의 재판, 파편 끼우기, 돌발 퀘스트
   팀 문서 '게임세부설정' 탭의 퀘스트 설명을 그대로 따른다
   ========================================================= */
const gift=o=>{for(const k in o)S.inv[k]+=o[k];hudKey=''};
// 대륙 균형을 n만큼 1 : 1 쪽으로 되돌린다
const calm=n=>{S.I=S.I>0?Math.max(0,S.I-n):Math.min(0,S.I+n)};

/* ---------- 편지: 여러 통이 겹치면 한 통씩 보여 준다 ---------- */
const LETTER={
  king:{h:'아시디아 왕의 편지',f:'아시디아 왕 카르난',p:['“그대가 요즘 세계의 균형을 복원한다고 들었네. 우리 왕국도 도와줄 수 있겠는가?”','“아시디아의 석영 성벽이 하루가 다르게 무너지고 있다네. 궁전으로 찾아와 주게.”']},
  pres:{h:'알칼리아 대통령의 편지',f:'알칼리아 대통령 셀렌',p:['“오아시스를 되살려 주셨다고 들었습니다. 알칼리아를 대표해 감사드립니다.”','“하지만 산성 폐수에 녹은 수로 벽은 아직 무너진 채입니다. 오아시스 서쪽 채석장의 지킴이 마르모에게 재료를 받아 수로 벽을 고쳐 주시겠습니까?”']},
  mayor:{h:'먼 도시 시장의 편지',f:'눈의 도시 시장 에델',p:['“북쪽 마을이 눈에 갇혔습니다. 난방 물자를 실은 기차가 꼭 필요합니다.”','“테르미온의 마지막 증기기관차가 다시 달릴 수 있다면 부디 보내 주십시오. 기관차 옆에서 화물 담당 로프가 기다리고 있을 겁니다.”']},
  court:{h:'뉴트랄리스 법원의 소환장',f:'재판관 리브라',p:['“아시디아의 왕과 알칼리아의 대통령이 서로를 물을 망친 범인으로 고발했습니다. 다툼이 전쟁이 되기 전에 진실을 가려야 합니다.”','“두 나라를 모두 살펴본 사람은 그대뿐입니다. 모아 둔 정보 쪽지를 들고 와 주십시오. 크로마와 테르미온에서 증언해 줄 사람도 한 명씩 데려와 주십시오.”']}
};
function showLetter(id){const L=LETTER[id];openModal(`<h2>${L.h}</h2>${L.p.map(t=>`<p>${t}</p>`).join('')}<p class="cap">— ${L.f}</p>`,true,'letter','letter')}
// 네 왕국의 일을 모두 끝내면 법원에서 소환장이 온다
function trialCheck(){if(S.q.j===0&&S.q.a2>=4&&S.q.k2>=3&&S.q.c2>=2&&S.q.t2>=2){S.q.j=1;S.mail.push('court')}}
// 인물을 플레이어 옆의 빈칸에 세우고 마주 보게 한다
function summon(id,ds,def){
  let s=null;for(const d of ds)for(const k of ['down','left','right','up']){const [dx,dy]=DIRS[k],x=P.x+dx*d,y=P.y+dy*d;if(!s&&passable(x,y)&&(d===1||passable(P.x+dx,P.y+dy)))s=[x,y,k]}
  s=s||def;const n=NPCI[id];Object.assign(n,{x:s[0],y:s[1],px:s[0]*T,py:s[1]*T,face:undefined,dir:{up:'down',down:'up',left:'right',right:'left'}[s[2]]});
  talkAt=[n.x+.5,n.y+.5];P.ang=Math.atan2(n.x+.5-P.wx,n.y+.5-P.wz);
}

/* ---------- 이온 세기: 물 시료에서 찾는 이온을 하나씩 눌러 센다 ---------- */
function countIons(o){
  const L=shuffle(Object.entries(o.ions).flatMap(([k,n])=>Array(n).fill(k))),m=L.length,ph=innerWidth<760,jt=ph?.2:.3,C=ph?(m>12?4:3):Math.ceil(Math.sqrt(m*1.7)),W=Math.ceil(m/C),need=o.ions[o.t],on=new Set();
  openModal(`<h2>${o.title}</h2><p class="cap">${o.cap}</p>
  <div class="pool" style="--c:${o.tint}">${L.map((k,i)=>`<button class="ion ${k}" data-i="${i}" aria-pressed="false" style="left:${((i%C+.5+(hash(i,m,3)-.5)*jt)/C*100).toFixed(1)}%;top:${((Math.floor(i/C)+.5+(hash(i,m,5)-.5)*jt)/W*100).toFixed(1)}%;animation-delay:${(-hash(i,m,7)*7).toFixed(1)}s">${LBL[k]}</button>`).join('')}</div>
  <div class="ctrl cnt"><span>센 ${LBL[o.t]} <b id="cn">0</b>개</span><button id="cok" class="main">다 셌다</button></div><div id="fb" class="fb" hidden></div>`,true,'','dip');
  const fb=$('fb'),bt=[...$('panel').querySelectorAll('.pool button')];
  bt.forEach(b=>b.onclick=()=>{const i=+b.dataset.i,k=L[i];
    if(k!==o.t){mark(fb,0);fb.hidden=false;fb.innerHTML=`<b>그건 ${LBL[k]}야.</b> 물이 되는 반응에 참여하지 않는 구경꾼 이온이니 세지 않아도 돼.`;return}
    on.has(i)?on.delete(i):on.add(i);SFX('tink',on.size-1);b.setAttribute('aria-pressed',on.has(i));$('cn').textContent=on.size;fb.hidden=true});
  $('cok').onclick=()=>{fb.hidden=false;
    if(on.size<need){mark(fb,0);fb.innerHTML=`<b>아직 세지 않은 ${LBL[o.t]}가 있어.</b> 시료를 다시 살펴보자.`;return}
    mark(fb,1,'good');fb.innerHTML=`<b>${LBL[o.t]} ${need}개.</b> ${o.ok}<button id="go" class="main">${o.go} ▶︎</button>`;[...bt,$('cok')].forEach(b=>b.disabled=true);
    $('go').onclick=()=>{closeModal();o.done()};$('go').focus({preventScroll:true})};
}

/* =========================================================
   알칼리아 · 흐려지는 대리석 오아시스 (k1) · 수로 복원하기 (k2)
   ========================================================= */
Object.assign(TALK,{
  water(){
    const q=S.q.k1;
    if(q>=5)return say([['water','물맛이 돌아왔어! 이 미끈하고 쌉쌀한 물이 바로 우리 오아시스 물이지.']]);
    if(q===0){S.q.k1=1;return say([['water','물 사세요, 하고 싶지만 요즘은 팔 수가 없어. 오아시스 물맛이 변했거든.'],
      ['water','여기 물은 원래 염기성이라 살짝 미끈하고 쌉쌀해. 그런데 며칠 전부터 그 맛이 사라졌어.'],
      ['water','물가에서 BTB 용액을 떨어뜨려 봐 줄래? 원래대로라면 파란색이 나와야 해.']],()=>{if(S.role!=='eng'&&S.inv.btb<2){gift({btb:2});SFX('got','glass');toast('BTB 용액 2개를 받았다')}})}
    if(q===1)return say([['water','물가에 서서 오아시스에 BTB 용액을 떨어뜨려 봐. 원래는 파란색이야.']]);
    if(q===2)return say([['water','남쪽 모래밭에 옛날 대리석 수로가 묻혀 있어. 뭔가 그쪽에서 흘러드는 걸까? 모래를 걷어 내면서 따라가 봐.']]);
    say([['water','그 창고는 모래 폭풍에 무너진 뒤로 아무도 가지 않아. 통에 뭐가 들었는지 모르니 맨손으로 만지지 마.']]);
  },
  pres(){
    if(S.q.k2>=3)return say([['pres','수로가 예전보다 튼튼해졌습니다. 염기에 강한 돌을 골라 주신 덕분이에요.'],...(S.q.j>=4?[['pres','아시디아와는 이제 물 자료를 함께 나누기로 했습니다. 진작 물어봤어야 했는데 말이죠.']]:[])]);
    if(S.q.k2>=1)return say([['pres','편지를 읽고 와 주셨군요. 수로를 고칠 재료는 오아시스 서쪽 채석장의 마르모가 내줄 겁니다.'],['pres','우리 수로에는 늘 염기성 물이 흐른다는 점을 잊지 마세요.']]);
    say([['pres','알칼리아의 대통령 셀렌입니다. 표백제와 유리, 대리석이 이 도시를 떠받치고 있지요.'],['pres','요즘 물이 이상하다는 보고가 자꾸 올라옵니다. 남쪽 오아시스의 물장수에게 이야기를 들어 봐 주시겠습니까?']]);
  },
  quarry(){
    const q=S.q.k2;
    if(q>=3)return say([['quarry','잘 고쳤더군. 산만 다시 흘려보내지 않으면 백 년은 갈 거야.']]);
    if(q===2)return say([['quarry','대리석은 충분히 줬지? 오아시스 쪽부터 차례로 쌓아 올리면 돼.']]);
    if(q===0)return say([['quarry','여긴 알칼리아 채석장이야. 도시의 흰 건물은 전부 여기서 캔 대리석으로 지었지.']]);
    say([['quarry','대통령의 편지를 받았다고? 수로 벽에 쓸 만한 건 대리석, 알루미늄, 유리 세 가지야. 하나만 골라.'],
      ['quarry','못 미더우면 저 통에 먼저 담가 봐도 돼. 우리 수로에 흐르는 것과 같은 강한 염기야.']],materials);
  }
});
WACT.koasis=()=>{
  const q=S.q.k1;
  if(q>=5)return say([['','맑고 푸른 오아시스. 원래의 염기성을 되찾았다.',0,['dip']]]);
  if(q===0)return say([['','오아시스 물이 뿌옇다. 물장수에게 사정을 물어보자.',0,['dip']]]);
  if(q===4)return leakCount();
  if(q>=2)return say([['','이미 확인했다. 이 물은 원래의 염기성이 아니다.',0,['dip']],['','남쪽 모래밭에 하얀 돌이 줄지어 나와 있다. 묻힌 수로를 따라가 보자.']]);
  const head='<h2>대리석 오아시스</h2><p class="cap">원래는 염기성이라 BTB 용액을 넣으면 파란색이 나와야 하는 물. 지금은 뿌옇고 맛도 변했다.</p>',done=()=>{S.q.k1=2;addNote('o_oasis')};
  if(S.role==='eng'){done();return openModal(head+`<p>증기기관사의 눈: 이 물은 지금 ${badge(S.kState)}이다. 원래의 염기성이 아니다!</p><p class="cap">산성 물질이 흘러들어 원래 있던 염기를 중화해 버린 것 같다. 남쪽 모래에 묻힌 수로를 따라가 보자.</p>`,true,'','dip')}
  testUI({head,snd:'dip',ph:S.kState,q:'오아시스는 지금 어떤 액성일까?',onRight:fb=>{done();fb.innerHTML=`<b>맞아.</b> 지금 오아시스는 ${badge(S.kState)}이야. 산성 물질이 흘러들어 원래 있던 염기가 중화된 거야. 남쪽 모래에 묻힌 수로를 따라가 보자.`}});
};
Object.assign(USE,{
  chan(o){
    const v=o.v,q=S.q.k1;
    if(S.fixed>v)return say([['','대리석으로 다시 쌓은 수로. 맑은 물이 졸졸 흐른다.',0,['flow']]]);
    if(S.q.k2===2){
      if(v>S.fixed)return say([['','물이 흘러가는 순서대로 고쳐야 새지 않는다. 오아시스 쪽부터 쌓자.']]);
      S.fixed++;
      if(S.fixed<3)return say([['',['녹아내린 벽을 걷어 내고 새 대리석을 쌓았다.','금 간 자리마다 대리석 조각을 맞춰 끼웠다.'][v]+` (${S.fixed}/3)`,0,['got','stone']]]);
      S.q.k2=3;S.marble=false;S.bot.oh++;addNote('o_marble',true);
      return say([['','마지막 대리석을 끼워 넣자 맑은 물이 수로를 따라 흐르기 시작했다.',0,['flow']],['pres','소식을 듣고 왔습니다. 수로가 예전보다 더 튼튼해졌군요!'],
        ['pres','대리석은 산에는 약하지만 염기에는 잘 견디지요. 산성 폐수를 먼저 막아 주신 덕분입니다.'],['pres','알칼리아의 균형의 파편과 염기 병을 드리겠습니다. 대륙이 산성으로 기울었을 때 쓸모가 있을 거예요.',0,['got','glass']]],()=>grantShard('k'),{0:'oasis',1:0});
    }
    if(q<2)return say([['','모래 위로 하얀 돌 조각이 줄지어 나와 있다. 무언가 묻혀 있는 것 같다.',0,['gravel']]]);
    if(S.dig>v)return say([['',q<4?'금 간 대리석 수로. 바닥에 고인 물이 노랗다. 물이 닿은 자리마다 돌이 녹아 패였다.':'물이 빠진 수로. 산성 폐수에 녹은 벽이 군데군데 무너져 있다.',0,[q<4?'dip':'cold']]]);
    if(v>S.dig)return say([['','모래가 깊어 어디로 이어지는지 알 수 없다. 물가에 가까운 쪽부터 차례로 파 보자.',0,['gravel']]]);
    S.dig++;
    if(v===0)return say([['','모래를 걷어 내자 대리석으로 쌓은 수로가 드러났다. 바닥에 고인 물이 노랗다.',0,['gravel']],['me','오아시스에서 시작된 게 아니라, 오아시스로 흘러드는 물이다. 더 따라가 보자.']]);
    if(v===1)return say([['','수로가 동쪽으로 꺾인다. 노란 물이 닿은 대리석이 거품을 내며 녹고 있다.',0,['gravel']],['me','대리석이 녹는다는 건… 이 물은 산성이다.']]);
    S.q.k1=3;say([['','수로 끝에 무너진 창고가 있다. 노란 물은 저 안에서 흘러나온다!',0,['gravel']]],0,{0:'oasis'});
  },
  ware(){
    const q=S.q.k1;
    if(q>=5)return say([['','널빤지로 막고 밸브를 잠근 창고. 더는 아무것도 새지 않는다.',0,['cold']]]);
    if(q===4)return leakCount();
    if(q<2)return say([['','모래 폭풍에 무너진 창고. 통마다 노란 경고 딱지가 붙어 있다.',0,['crate']]]);
    if(q===2)return say([['','깨진 통에서 노란 물이 새어 모래 속으로 사라진다. 어디로 흘러가는지 묻힌 수로부터 따라가 보자.',0,['drip']]]);
    if(!S.gear)return say([['','깨진 통에서 산성 폐수가 새어 나온다. 맨손으로 만지면 위험하다!',0,['warn']],['me','보안경과 장갑이 필요하다. 북서쪽 방독면 보급소에서 보호 장비부터 받아 오자.']]);
    say([['','깨진 통에서 산성 폐수가 쏟아져 수로로 흘러든다!',0,['flow']],['','보안경과 장갑을 끼고 널빤지로 벽을 막은 다음 밸브를 잠갔다.',0,['valve']],['me','이제 오아시스로 흘러든 H⁺가 몇 개인지 세어 보자. 그래야 염기를 얼마나 넣을지 알 수 있다.']],()=>{S.q.k1=4;addNote('o_ware',true);leakCount()});
  },
  quarry(){SFX('mine');say([['','하얀 대리석을 계단처럼 잘라 낸 채석장. 시험대 위에 강한 염기가 담긴 통과 재료 조각이 놓여 있다.']])}
});
// 흘러든 H⁺를 세고, 그보다 더 많은 염기를 넣어 원래의 염기성으로 되돌린다
function leakCount(){
  if(S.kc)return mix(MIXES.oasis());
  const n=S.kN,rest=n-3;
  countIons({title:'창고에서 새어 나온 폐수',cap:'폐수 시료다. 오아시스로 흘러든 H⁺만 골라 누르며 세어 보자.',ions:{h:n,cl:n},t:'h',tint:'#8c7a1c',go:'염기 넣으러 가기',
    ok:`오아시스에 있던 OH⁻ 3개가 이 H⁺와 만나 모두 물이 됐다. ${rest?`그러고도 H⁺가 ${rest}개 남아서 지금은 산성이다.`:'딱 맞게 사라져서 지금은 중성이다.'}`,done(){S.kc=1;mix(MIXES.oasis())}});
}
MIXES.oasis=()=>{const r=S.kN-3;return {th:'k',title:'알칼리아 오아시스 · 수질 조절 탱크',goal:'b',pl:'오아시스',min:2,max:4,start:r?{h:r,cl:S.kN,na:3,w:3}:{cl:3,na:3,w:3},reag:[RG.na1,RG.ca],
  text:'목표: 오아시스를 원래의 염기성 범위(OH⁻ 2~4개, H⁺ 0개)로 되돌리기. 중성이 목표가 아니다!',log:r?`오아시스 물 시료: 흘러든 산이 염기를 모두 중화하고도 H⁺ ${r}개가 남았다.`:'오아시스 물 시료: 흘러든 산이 원래 있던 염기를 모두 중화해 중성이 됐다.',
  done:()=>{S.q.k1=5;S.q.k2=1;S.mail.push('pres');letterCheck();say([['water','물맛이 돌아왔어! 중화만 하고 멈췄으면 그냥 짭짤한 물이었을 텐데, 염기를 더 넣어서 원래대로 만들었구나.'],['water','모든 물이 중성일 필요는 없지. 우리 오아시스는 염기성일 때가 제 모습이야.']],0,{0:'oasis',1:0})}}};

/* ---------- 채석장: 강한 염기에 담가 보고 수로 재료를 고른다 ---------- */
const MAT={
  marble:{n:'대리석',c:['#f6f3ec','#cfc7b8'],dip:'아무 변화가 없다. 강한 염기에도 멀쩡하다.'},
  alu:{n:'알루미늄',c:['#d3dce2','#8d9aa3'],dip:'거품이 일면서 점점 얇아진다. 녹고 있다!',no:'알루미늄은 강한 염기를 만나면 수소 기체를 내며 녹아 버려. 수로가 통째로 사라질 거야.'},
  glass:{n:'유리',c:['#d4f0f8','#7fb9cc'],dip:'금방 녹지는 않는다. 그런데 꺼내 보니 겉이 뿌옇게 상했다.',no:'유리는 강한 염기에 조금씩 상해. 지금은 멀쩡해 보여도 언젠가 닳아서 물이 새고 말아.'}
};
const matSvg=k=>{const [a,b]=MAT[k].c;return `<svg class="mt ${k}" viewBox="0 0 160 126" aria-hidden="true"><path d="M44 50h72v56a8 8 0 0 1-8 8H52a8 8 0 0 1-8-8z" fill="#3f6fd8" opacity=".6"/><path d="M44 50h72v5H44z" fill="#a9c6ff" opacity=".6"/>
  <g class="bk"><g class="sz"><rect x="56" y="82" width="48" height="28" rx="3" fill="${a}"/><path d="M56 104h48v3a3 3 0 0 1-3 3H59a3 3 0 0 1-3-3z" fill="${b}"/><path d="M62 88l14-3M80 98l18-5M66 101l9-2" stroke="${b}" stroke-width="1.6" fill="none"/></g><rect class="fr" x="56" y="82" width="48" height="28" rx="3" fill="#eef3f4"/></g>
  <g class="bb" fill="#eaf4ff">${[[62,80,3],[72,70,4],[84,76,3],[94,66,4],[101,78,2.6],[78,60,2.6]].map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" style="animation-delay:${i*.23}s"/>`).join('')}</g>
  <path d="M36 20h88l-6 6v80a10 10 0 0 1-10 10H52a10 10 0 0 1-10-10V26z" fill="none" stroke="#a9c0ca" stroke-width="2.4" stroke-linejoin="round"/><path d="M52 34v66" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/></svg>`};
function materials(){
  openModal(`<h2>수로 벽에 쓸 재료</h2><p class="cap">통에는 알칼리아 수로에 흐르는 것과 같은 강한 염기가 들어 있다. 담가 보고 하나를 고르자.</p>
  <div class="mats">${Object.keys(MAT).map(k=>`<div class="mat"><b>${MAT[k].n}</b>${matSvg(k)}<p id="m_${k}" class="cap">아직 담가 보지 않았다.</p><button data-d="${k}">담가 보기</button><button data-m="${k}" class="main">이걸로 고른다</button></div>`).join('')}</div><div id="fb" class="fb" hidden></div>`,true,'mid','vial');
  const p=$('panel');
  p.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const k=b.dataset.d;b.disabled=true;SFX(k==='alu'?'steam':'dip');p.querySelector('.mt.'+k).classList.add('on');$('m_'+k).textContent=MAT[k].dip});
  p.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const k=b.dataset.m,fb=$('fb');fb.hidden=false;
    if(k!=='marble'){worsen(2,'잘못된 재료 · 대륙 균형 악화');mark(fb,0);fb.innerHTML=`<b>마르모가 고개를 젓는다.</b> “${MAT[k].no}”`;b.disabled=true;return}
    S.q.k2=2;S.marble=true;mark(fb,1,'good');p.querySelectorAll('.mats button').forEach(x=>x.disabled=true);
    fb.innerHTML='<b>“좋은 선택이야.”</b> 대리석은 염기에는 잘 견디지만 산에는 녹는다. 산성 폐수를 먼저 막은 게 다행이다.<button id="go" class="main">대리석 받기 ▶︎</button>';
    $('go').onclick=()=>{closeModal();say([['quarry','오아시스 쪽부터 차례로, 무너진 곳 세 군데에 쌓으면 돼.'],['','대리석 블록을 받았다.',0,['got','stone']]])};$('go').focus({preventScroll:true})});
}

/* =========================================================
   크로마 · 얼룩진 BTB 강 (c1) · 지시약 꽃의 문 (c2)
   ========================================================= */
const SOL={acid:{n:'식초',s:'vinegar'},neutral:{n:'설탕물',s:'sugar'},base:{n:'비눗물',s:'soap'}};
const FLN={acid:['붉은색','#e2485a'],neutral:['보라색','#a066d6'],base:['푸른색','#4f7fe8']};
TALK.iris=()=>{
  const q=S.q,n=[S.rv.phe,S.rv.mo].filter(Boolean).length;
  if(q.j===1&&!S.wit.c)return say([['iris','재판이라고? 두 지류에 산과 염기가 같은 때에 흘러든 걸 내 눈으로 똑똑히 봤어.'],['iris','기꺼이 증언할게. 먼저 가서 기다리고 있으마.'],['',`이리스가 증인이 되어 주기로 했다. (증인 ${1+S.wit.t}/2)`,0,['note']]],()=>{S.wit.c=1});
  if(q.m===0){q.m=1;return say([['iris',S.role==='app'?'왔구나, 내 견습공. 큰일이 났어.':'어서 오렴. 나는 지시약 마스터 이리스란다.'],
    ['iris','창고가 엉망이 돼서 지시약 병 세 개의 라벨이 떨어져 버렸어. BTB 용액, 페놀프탈레인 용액, 메틸 오렌지 용액이야.'],
    ['iris','산성, 중성, 염기성 용액에 하나씩 떨어뜨려 보고 어떤 병인지 맞혀 주겠니?']],bottles)}
  if(q.m===1)return say([['iris','라벨 없는 병 세 개를 구분해 줘.']],bottles);
  if(q.c1===0){q.c1=1;return say([['iris','이제 진짜 문제를 말해 줄게. 숲 서쪽의 BTB 시냇물은 원래 초록색이야. 그런데 요즘 노란색과 파란색으로 얼룩져 흐르고 있어.'],
    ['iris','시냇물은 숲 북쪽에서 두 지류가 만나 시작돼. 동쪽 지류와 서쪽 지류에 가서, 물속에 이온이 몇 개 들어 있는지 세어 지도에 적어 주렴.'],
    ['iris','두 곳을 다 적으면 가운데 수문을 열어 물을 섞어 보자.']])}
  if(q.c1===1)return say([['iris',`숲 북쪽의 두 지류를 찾아가 이온 수를 세어 주렴. 지금까지 ${S.cn.w+S.cn.e}/2곳을 적었구나.`]]);
  if(q.c1===2)return say([['iris','두 곳을 다 적었구나! 이제 가운데 수문을 열어 두 물을 섞어 보렴.']]);
  if(q.c2===1){
    const no=needSol();if(no.length){no.forEach(p=>S.sol[p]++);return say([['iris','용액이 떨어졌니? 여기 더 가져가렴.'],['',`${no.map(p=>SOL[p].n+' 한 병').join(', ')}을 받았다.`,0,['got','glass']]])}
    return say([['iris','유적의 꽃은 물의 액성에 따라 꽃잎 색이 달라진단다. 붉은 양배추즙이랑 같은 색소거든. 문 위의 벽화를 잘 보렴.']]);
  }
  if(q.c===0){q.c=1;return say([['iris','부탁이 하나 더 있단다. 북쪽에 숨은 메틸 오렌지 폭포와 동쪽의 페놀프탈레인 강도 색이 이상해졌어.'],
    ['iris','색을 읽으면 무엇이 섞여 들었는지 알 수 있어. 알맞은 방법으로 되돌려 주렴. 폭포는 버섯 마을 서쪽의 나무 사이 좁은 틈으로 가야 해.']])}
  if(q.c===1&&n<2)return say([['iris',`물줄기 ${n}/2곳을 되돌렸구나. 남은 곳도 부탁해.`]]);
  if(q.c===1){q.c=2;gift({btb:1,phe:1,mo:1});calm(2);return say([['iris','폭포는 노란색, 강은 무색으로 돌아왔어! 리트머스 나무에도 종이 잎이 다시 달렸단다.'],['','BTB 용액, 페놀프탈레인 용액, 메틸 오렌지 용액을 하나씩 받았다.',0,['got','glass']]],0,{0:'falls',1:0})}
  say([['iris','정원에서 매일 지시약을 받아 가렴. 색은 거짓말을 하지 않는단다.']]);
};
// 아직 열지 못한 문에 필요한데 다 떨어진 용액
const needSol=()=>[0,1,2].filter(i=>!S.fl[i]).map(i=>S.doors[i]).filter(p=>!S.sol[p]);
const TRIB={w:{n:'서쪽 지류',c:'파란색',k:'oh',o:'na',p:'base',t:'#2457a8'},e:{n:'동쪽 지류',c:'노란색',k:'h',o:'cl',p:'acid',t:'#94800f'}};
function trib(s){
  const R=TRIB[s],n=S.ci[R.k];
  if(S.q.tower>=2)return say([['',`${R.n}. 이제는 맑은 초록빛이다.`,0,['dip']]]);
  if(S.q.c1<1)return say([['',`${R.c}으로 물든 ${R.n}. 아래쪽 BTB 시냇물로 흘러든다.`,0,['dip']],['','지시약 마스터 이리스에게 물어보자.']]);
  if(S.cn[s])return say([['',`${R.n}는 지도에 적어 두었다. ${LBL[R.k]} ${n}개.`,0,['dip']]]);
  countIons({title:`${R.n} · ${R.c}`,cap:`BTB가 ${R.c}이니 ${PH[R.p]}이다. ${LBL[R.k]}가 몇 개인지 눌러 가며 세어 보자.`,ions:{[R.k]:n,[R.o]:n},t:R.k,tint:R.t,ok:`${R.n}의 이온 수를 지도에 적었다.`,go:'지도에 적기',
    done(){S.cn[s]=1;SFX('note');if(S.cn.w&&S.cn.e){S.q.c1=2;toast('지도 조각 2/2 · 이제 가운데 수문을 열자')}else toast(`지도 조각 1/2 · ${s==='w'?'동':'서'}쪽 지류도 세어 보자`)}});
}
Object.assign(WACT,{cwest(){trib('w')},ceast(){trib('e')},
  cbtb(){say(S.rv.btb?[['','초록빛 BTB 시냇물이 흐른다. 산과 염기가 서로 중화된 색이다.',0,['dip']]]:[['','노란색과 파란색으로 얼룩진 BTB 시냇물. 원래는 초록색이라고 한다.',0,['dip']],['',S.q.c1<1?'크로마의 지시약 마스터 이리스에게 물어보자.':'북쪽에서 흘러드는 두 지류를 조사하자.']],()=>{if(!S.rv.btb)addNote('o_btb')})}});
Object.assign(USE,{
  cgate(){
    const q=S.q.c1;
    if(q>=3)return say([['','활짝 열린 수문. 노란 물과 파란 물이 섞여 초록빛 시냇물이 된다.',0,['flow']]]);
    if(q<1)return say([['','두 지류가 만나는 곳의 수문. 굳게 닫혀 있다.',0,['lock']]]);
    if(q===1)return say([['',`섞기 전에 두 지류에 이온이 몇 개씩 있는지부터 알아야 한다. (지도에 적은 곳 ${S.cn.w+S.cn.e}/2)`,0,['lock']]]);
    say([['','수문 바퀴를 돌리자 노란 물과 파란 물이 한곳으로 쏟아져 들어온다!',0,['gate']]],()=>mix(MIXES.trib()),{0:'gate'});
  },
  vine(){say([['','시든 가시덩굴이 길을 막고 있다. 시냇물이 초록빛을 되찾으면 물러날지도 모른다.',0,['leaf']]])},
  cdoor(o){S.fl[o.v]?say([['','활짝 핀 꽃이 문을 열어 두었다.',0,['leaf']]]):flowerDoor(o.v)}
});
MIXES.trib=()=>{const {h,oh}=S.ci,m=Math.min(h,oh),k=h>oh?'H⁺':'OH⁻',d=Math.abs(h-oh);return {th:'c',title:'크로마 · 두 지류가 만나는 수문',goal:'n',start:{h:h-m,oh:oh-m,w:m,cl:h,na:oh},reag:[RG.na1,RG.hcl1],xl:'넣은 횟수(번)',xt:n=>n?`${n}번 넣었을 때`:'넣기 전',
  text:'목표: 남은 이온까지 중화해 BTB 시냇물을 원래의 초록색(중성)으로 되돌리기',log:`H⁺ ${h}개와 OH⁻ ${oh}개가 만나 물 ${m}개가 생기고, ${k}가 ${d}개 남았다.`,
  done:()=>{S.q.c1=3;S.rv.btb=1;S.q.c2=1;S.sol={acid:2,neutral:2,base:2};addNote('o_trib',true);letterCheck();
    say([['','얼룩이 사라지고 초록빛 시냇물이 흐르기 시작했다.',0,['flow']],['iris',`H⁺ ${h}개와 OH⁻ ${oh}개. 모자란 ${h>oh?'OH⁻':'H⁺'} ${d}개를 정확히 채웠구나. 잘했어!`],
      ['','시냇물 서쪽을 막고 있던 가시덩굴이 물러난다. 그 뒤로 낡은 돌문 세 개가 보인다.',0,['leaf']],['iris','저건… 지시약 꽃의 유적이야. 문마다 시든 꽃이 하나씩 있지. 벽화와 같은 색으로 꽃을 피우면 문이 열린다고 해.'],['','이리스에게 식초, 설탕물, 비눗물을 두 병씩 받았다.',0,['got','glass']]],0,{0:'gate',1:0,2:'ruins',3:0})}}};
const petals=(c,r)=>Array.from({length:7},(_,i)=>`<path transform="rotate(${(i*360/7).toFixed(1)})" d="M0 0C${-.4*r} ${-.3*r} ${-.32*r} ${-.86*r} 0 ${-r}C${.32*r} ${-.86*r} ${.4*r} ${-.3*r} 0 0Z" fill="${c}" stroke="rgba(20,10,30,.28)" stroke-width="1"/>`).join('')+`<circle r="${.22*r}" fill="#f6d24a"/>`;
const doorSvg=c=>{let b='';for(let y=0;y<7;y++)for(let x=-1;x<11;x++){const h=hash(x,y,951);b+=`<rect x="${x*42+(y%2)*21}" y="${y*32}" width="40" height="30" rx="3" fill="${h>.66?'#7f8472':h>.33?'#747a68':'#6b705f'}"/>`}
  return `<svg class="dr" viewBox="0 0 420 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="420" height="220" fill="#4c5146"/>${b}<path d="M132 220V108a78 78 0 0 1 156 0v112z" fill="#3a3f38"/><path d="M144 220V112a66 66 0 0 1 132 0v108z" fill="#5d6355"/><path class="gap" d="M144 220V112a66 66 0 0 1 132 0v108z" fill="#0b0f10"/><path d="M210 46v174" class="sl" stroke="#3a3f38" stroke-width="3"/>
  <g transform="translate(66 86)"><rect x="-46" y="-46" width="92" height="92" rx="5" fill="#e6dcc2" stroke="#8a8468" stroke-width="5"/>${petals(c,35)}</g><text x="66" y="154" text-anchor="middle" class="dt">벽화</text>
  <g transform="translate(210 0)"><path d="M0 178C-3 160 4 146 0 126" stroke="#5d8a45" stroke-width="5" fill="none"/><path d="M0 160c-16-2-22-10-24-18 12 0 20 6 24 18zM1 152c14-3 20-10 21-18-11 1-18 7-21 18z" fill="#6c8f4c"/><g transform="translate(0 122)"><g id="flw">${petals('#8d7a5c',34)}</g></g>
  <path d="M-34 176h68l-8 12c-4 8 2 14 6 20h-64c4-6 10-12 6-20z" fill="#a9ab98" stroke="#5f6354" stroke-width="2.5"/></g></svg>`};
function flowerDoor(v){
  const want=S.doors[v],eye=S.role==='eng';let lock=0;
  openModal(`<h2>지시약 꽃의 문</h2><p class="cap">받침돌에 “꽃잎은 물의 액성을 따라 물든다. 산에는 붉게, 염기에는 푸르게.”라고 새겨져 있다. 벽화와 같은 색으로 꽃을 피우자.</p>${doorSvg(FLN[want][1])}
  <p class="q">시든 꽃에 어떤 용액을 줄까?</p><div class="ctrl" id="sols"></div><div id="fb" class="fb" hidden></div>`,true,'','vial');
  const fb=$('fb'),fl=$('flw'),sv=$('panel').querySelector('.dr');
  const draw=()=>{$('sols').innerHTML=Object.keys(SOL).map(p=>`<button data-p="${p}" ${S.sol[p]&&!lock?'':'disabled'}>${SOL[p].n} (${S.sol[p]}) ${eye||S.dex[SOL[p].s]?badge(p):''}</button>`).join('');
    $('sols').querySelectorAll('button').forEach(b=>b.onclick=()=>pour(b.dataset.p))};
  const pour=p=>{S.sol[p]--;lock=1;hudKey='';SFX('pour');draw();fl.innerHTML=petals(FLN[p][1],34);sv.classList.add('bloom');
    if(p===want){S.fl[v]=1;const all=S.fl.every(Boolean);mark(fb,1,'open');sv.classList.add('open');fb.hidden=false;fb.innerHTML=`<b>벽화와 같은 ${FLN[p][0]}으로 피었다!</b> ${SOL[p].n}은 ${PH[p]}이다. 돌문이 천천히 열린다.`.replace('식초은','식초는')+`<button id="go" class="main">${all?'안으로 들어가기':'다음 문으로'} ▶︎</button>`;$('go').onclick=()=>{closeModal();if(all)ruinsDone()};$('go').focus({preventScroll:true});return}
    fb.hidden=false;mark(fb,0);fb.innerHTML=`<b>꽃이 ${FLN[p][0]}으로 피었다가 금세 오므라들었다.</b> ${SOL[p].n}은 ${PH[p]}이다. 벽화의 색을 다시 보자.`.replace('식초은','식초는')+(needSol().length?' 용액이 모자라면 이리스에게 받아 오자.':'');
    setTimeout(()=>{if(!sv.isConnected)return;sv.classList.remove('bloom');lock=0;draw()},RM.matches?0:1500)};
  draw();
}
function ruinsDone(){
  S.q.c2=2;addNote('o_crest',true);
  say([['','세 번째 꽃이 피자 유적 안쪽에서 낮은 울림이 들렸다. 돌문이 모두 열렸다.',0,['open']],['','안쪽 제단에 균형의 파편이 놓여 있다. 그 옆에 낯선 쪽지가 한 장 떨어져 있다.',0,['got','stone']],
    ['me','흰 저울 문양이 찍혀 있다. “모든 물을 같게 하라. 관은 두 나라에 하나씩.”',0,['page']],['me','아시디아의 유입관과 알칼리아의 창고. 누군가 두 나라에 모두 손을 댔다는 뜻일까?']],()=>grantShard('c'),{0:'ruins',2:0});
}

/* =========================================================
   테르미온 · 발전소 다시 켜기 (t) · 마지막 증기기관차 (t2)
   ========================================================= */
Object.assign(TALK,{
  heron(){
    const q=S.q.h,on=S.q.t>=2;
    if(q>=2)return say([['heron',on?'탱크도 발전소도 힘차게 돌아간다! 가스등이 켜진 밤이 얼마 만인지.':'예비 탱크는 살아났어. 이제 발전소 본체 차례야. 역 앞의 기관사 모터를 찾아가 봐.'],['heron','다만 중화열은 산과 염기가 반응하는 동안에만 나와. 반응 물질을 계속 채워 줘야 하지. 무한한 에너지는 없어.']]);
    if(q===0){S.q.h=1;const L=[];if(S.role==='eng')L.push(['heron','자네 왔군! 일자리를 되찾고 싶으면 이번 일을 도와주게.']);
      L.push(['heron',on?'발전소를 켜 준 게 자네로군! 그런데 지하의 예비 반응 탱크는 아직 멈춰 있어. H⁺와 OH⁻가 1 : 1로 맞지 않아서야.':'우리 반응로는 중화 반응에서 나오는 열로 증기를 만들어 도시를 움직여. 그런데 H⁺와 OH⁻가 1 : 1로 맞지 않아 멈춰 버렸지.']);
      L.push(['heron','반응로를 다시 돌리려면 밸브 핸들이 필요해.'+(S.handle?' 자네가 가지고 있군!':' 화물 담당 로프가 하나 맡아 두고 있는데, 기차가 다시 달려야 내줄 거야.')]);
      return say(L,()=>addNote('o_plant'))}
    if(!S.handle)return say([['heron','밸브 핸들은 화물 담당 로프가 가지고 있어. 기차가 다시 달리게 도와주면 내줄 거야.']]);
    say([['heron','핸들을 끼웠다! 반응 탱크에 염기를 넣어 정확히 중화점을 맞춰 줘. 온도계를 잘 봐. 완전히 중화될 때 온도가 가장 높아.',0,['tool']]],()=>mix(MIXES.thermion()));
  },
  driver(){
    if(S.q.j===1&&!S.wit.t)return say([['driver','아시디아와 알칼리아가 재판을 한다고? 두 나라가 갈라서면 산도 염기도 못 받아. 발전소가 또 멈춘다고!'],['driver','할 말이 아주 많지. 법원으로 바로 갈게.'],['',`모터가 증인이 되어 주기로 했다. (증인 ${1+S.wit.c}/2)`,0,['note']]],()=>{S.wit.t=1});
    if(S.q.t2>=2)return say([['driver','저 기적 소리가 얼마나 그리웠는지 몰라. 눈에 갇힌 마을에도 물자가 잘 도착했대.']]);
    if(S.q.t>=2)return say([['driver','가로등이 켜졌어! 이제 기차만 달리면 되는데. 화물 담당 로프가 기관차 옆에서 기다리고 있어.']]);
    if(S.q.t===1)return say([['driver','발전소는 동쪽 끝이야. 산과 염기를 합쳐 10칸. 비율을 바꿔 가며 온도를 재 봐.']]);
    S.q.t=1;S.thermo=true;
    say([['driver','발전소가 식어 버려서 도시가 통째로 멈췄어. 기차도, 공장도, 가로등도 전부.'],['driver','발전소는 산과 염기를 섞을 때 나오는 열로 돌아가. 그런데 어떤 비율로 섞어야 가장 뜨거운지 적어 둔 기록이 사라졌지 뭐야.'],
      ['driver','이 온도계를 줄게. 비율을 바꿔 가며 재 보고, 가장 뜨거운 비율로 발전소를 켜 줘. 한 번 쓰고 나면 열에 상해서 못 쓰니까 아껴 써.'],['','온도계를 받았다.',0,['got','glass']]]);
  },
  cargo(){
    if(S.q.t2>=2)return say([['cargo','덕분에 물자가 제때 도착했어! 마을 사람들이 고맙다고 편지를 보냈더라.']]);
    if(S.q.t2<1)return say([['cargo',S.q.t>=2?'발전소가 켜졌네! 집배원 핀이 자네를 찾던데, 못 만났어?':'기관차가 식어서 짐이 산더미야. 발전소부터 켜져야 뭐라도 하지.']]);
    say([['cargo','편지 봤지? 난방 물자는 다 실었는데 기관차가 꿈쩍도 안 해.'],['cargo','보일러에 H⁺ 6개랑 OH⁻ 2개가 들어 있거든. 물이 2개밖에 안 생겨서 열이 모자라. 남은 자리는 네 칸이야. 뭘 더 실으면 될까?']],loco,{0:'loco'});
  },
  post(){say([['post','잠깐만요! 발전소를 다시 켠 분 맞으시죠? 편지 왔습니다!'],['post','먼 도시의 시장님이 보낸 급한 편지예요. 꼭 읽어 주세요.']],()=>{S.q.t2=1;S.postOn=false;S.mail.push('mayor')})}
});
USE.reactor=()=>{
  if(S.q.t===1)return ratio();
  const on=S.q.t>=2;SFX(on?'steam':'cold');say([['',on?'반응로 깊은 곳에서 주황빛 노심이 힘차게 빛난다.':'차갑게 식은 발전소. '+(S.role==='eng'&&S.q.h<2?'반응로 앞의 발전소장 헤론에게 말을 걸어 보자.':'역 앞의 기관사 모터가 사정을 알 것 같다.')]]);
};
USE.tool=()=>say([['',S.handle?'비어 있는 공구함.':'텅 빈 공구함. “밸브 핸들은 화물 담당 로프가 보관 중”이라는 쪽지가 붙어 있다.',0,['cold']]]);

/* ---------- 혼합 실험: 합쳐서 10칸, 비율을 바꿔 가며 온도를 재고 그래프를 그린다 ---------- */
const mixT=a=>20+1.6*Math.min(a,10-a);
function ratio(){
  let a=S.temps.length?S.temps[S.temps.length-1]:3,shown=0;
  openModal(`<h2>테르미온 발전소 · 혼합 실험</h2><p class="cap">농도가 같은 산과 염기를 합쳐 10칸 넣는다. 비율을 바꿔 온도를 재고, 가장 뜨거운 비율을 찾자.</p>
  <div class="labw"><div><div id="rt"></div><div class="rs"><b>산</b><input id="ra" type="range" min="1" max="9" step="1" value="${a}" aria-label="산의 칸 수, 나머지는 염기"><b>염기</b></div>
  <p id="rx" class="q"></p><p id="rr" class="cap" role="status"></p><div class="ctrl"><button id="rm" class="main">섞고 온도 재기</button><button id="ru">이 비율로 사용한다</button></div></div>
  <div class="labr"><figure id="rg" class="gr"></figure></div></div><div id="fb" class="fb" hidden></div>`,true,'lab','lab');
  const fb=$('fb');
  const art=()=>{const m=Math.min(a,10-a),t=shown?mixT(a):20,x=i=>14+i*29,hh=(t-20)/10*104;let s='';
    for(let i=0;i<10;i++){const ac=i<a,w=shown&&(i>=a-m&&i<a+m);s+=`<g><rect x="${x(i)}" y="26" width="26" height="112" rx="4" fill="${w?'#2f8f86':ac?'#a8362d':'#294e9e'}"/><rect x="${x(i)}" y="26" width="26" height="9" rx="4" fill="#fff" opacity=".22"/><text x="${x(i)+13}" y="${w?87:87}" text-anchor="middle">${w?'H₂O':ac?'H⁺':'OH⁻'}</text></g>`}
    $('rt').innerHTML=`<svg class="rt" viewBox="0 0 366 160" role="img" aria-label="산 ${a}칸, 염기 ${10-a}칸${shown?`, ${t.toFixed(1)}도`:''}"><rect x="6" y="18" width="306" height="128" rx="9" fill="#0c1518" stroke="#a87b3a" stroke-width="3"/>${s}
      <rect x="333" y="14" width="14" height="118" rx="7" fill="#16232a" stroke="#8fa3a8" stroke-width="1.6"/><circle cx="340" cy="138" r="12" fill="#e0563f"/><rect class="hg" x="336" y="${130-hh}" width="8" height="${hh+4}" rx="3" fill="#e0563f"/>${[0,2,4,6,8,10].map(d=>`<path d="M${d%4?349:348} ${130-d*10.4}h6" stroke="#8fa3a8" stroke-width="1.4"/>`).join('')}</svg>`;
    $('rx').textContent=`산 ${a}칸 : 염기 ${10-a}칸`};
  const plot=()=>{const P2=[...new Set(S.temps)].sort((p,q)=>p-q).map(x=>({x,temp:mixT(x)}));
    if(!P2.length){$('rg').innerHTML='<figcaption>섞은 비율과 온도</figcaption><p class="cap">온도를 재면 여기에 점이 찍힌다.</p>';return}
    chart($('rg'),{pts:P2,keys:['temp'],from:99,cur:P2.findIndex(p=>p.x===S.temps[S.temps.length-1]),dots:1,xmin:10,ttl:'섞은 비율과 온도(°C)',xl:'산의 칸 수(칸), 나머지는 염기',xt:n=>`산 ${n}칸 : 염기 ${10-n}칸`,name:'온도',unit:'°C',color:{temp:'#d99a3c'},lo:20,hi:30,h:230})};
  $('ra').oninput=e=>{a=+e.target.value;shown=0;$('rr').textContent='';fb.hidden=true;SFX('nav');art()};
  $('rm').onclick=()=>{shown=1;S.temps=S.temps.filter(x=>x!==a);S.temps.push(a);SFX('pour');const m=Math.min(a,10-a),r=10-2*m;$('rr').textContent=`${mixT(a).toFixed(1)}°C. 물 ${m}개가 생겼다. `+(r?`${a>5?'H⁺':'OH⁻'} ${r}개는 짝이 없어 그대로 남았다.`:'남은 H⁺와 OH⁻가 하나도 없다.');fb.hidden=true;art();plot()};
  $('ru').onclick=()=>{fb.hidden=false;const t=S.temps,no=h=>{mark(fb,0);fb.innerHTML=h};
    if(!t.includes(a))return no('<b>이 비율은 아직 재 보지 않았어.</b> 먼저 섞어서 온도를 재 보자.');
    if(a!==5)return no(`<b>${mixT(a).toFixed(1)}°C로는 증기가 모자라.</b> ${t.some(x=>mixT(x)>mixT(a))?'그래프에 더 뜨거운 비율이 있어.':'더 뜨거운 비율이 있는지 다른 비율도 재 보자.'}`);
    if(!t.some(x=>x<5)||!t.some(x=>x>5))return no('<b>아직 가장 뜨겁다고 말할 수 없어.</b> 산이 더 많을 때와 염기가 더 많을 때도 재서 비교해 보자.');
    mark(fb,1,'good');SFX('steam');fb.innerHTML='<b>5 : 5에서 가장 뜨겁다!</b> 농도가 같으니 칸 수가 같을 때 H⁺와 OH⁻가 남김없이 만나 물이 가장 많이 생기고, 열도 가장 많이 난다.<button id="go" class="main">발전소 켜기 ▶︎</button>';
    ['ra','rm','ru'].forEach(i=>$(i).disabled=true);$('go').focus({preventScroll:true});
    $('go').onclick=()=>{closeModal();S.q.t=2;S.thermo=false;addNote('o_heat',true);letterCheck();
      say([['','산과 염기가 5 : 5로 쏟아져 들어가자 압력계 바늘이 끝까지 솟았다. 온도계는 뜨거운 열에 금이 가 버렸다.',0,['steam']],['','굴뚝마다 증기가 피어오르고 가로등이 하나씩 켜진다. 뉴트랄리스 동쪽 구역에도 불이 들어왔다.']],()=>{S.postOn=true;summon('post',[2,1,3],[50,57,'left']);SFX('hey');TALK.post()},{0:'react',1:'yard'})}};
  art();plot();
}

/* ---------- 마지막 증기기관차: 빈칸 네 개에 무엇을 실을까 ---------- */
function loco(){
  const c=[];
  openModal(`<h2>마지막 증기기관차</h2><p class="cap">보일러에서 물(H₂O)이 6개 생겨야 출발할 만큼 뜨거워진다. 빈 화물칸 네 칸에 무엇을 더 실을지 정하자.</p>
  <div id="lc"></div><div class="slots" id="ls"></div><div class="ctrl"><button data-c="oh">OH⁻ 상자 싣기</button><button data-c="h">H⁺ 상자 싣기</button><button id="lgo" class="main">출발!</button></div><div id="fb" class="fb" hidden></div>`,true,'mid','lab');
  const fb=$('fb'),cnt=k=>c.filter(x=>x===k).length;
  const ion=(k,x,y,r=13)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="${{h:'#d8493e',oh:'#2f59bd',w:'#c3e6f4'}[k]}" stroke="rgba(0,0,0,.35)"/><text y="4" text-anchor="middle" fill="${k==='w'?'#0e2d3a':'#fff'}">${LBL[k]}</text></g>`;
  const draw=()=>{const h=6+cnt('h'),oh=2+cnt('oh'),w=Math.min(h,oh),L=[...Array(w).fill('w'),...Array(h-w).fill('h'),...Array(oh-w).fill('oh')],hot=Math.min(1,w/6);
    $('lc').innerHTML=`<svg class="lc" viewBox="0 -26 560 216" role="img" aria-label="보일러 속 물 ${w}개, 남은 H⁺ ${h-w}개, 남은 OH⁻ ${oh-w}개"><path d="M0 172h560" stroke="#6b5a48" stroke-width="5"/><path d="M0 180h560" stroke="#3b332c" stroke-width="7" stroke-dasharray="16 14"/>
      <path d="M452 34h34v-14h8v-8h-50v8h8z" fill="#2f363c"/><g class="puff${w>=6?' on':''}" fill="#e8e2da"><circle cx="470" cy="2" r="9"/><circle cx="452" cy="-10" r="12"/></g><path d="M98 26h84v116H98z" fill="#24553a"/><path d="M88 18h104v11H88z" fill="#1c2226"/><rect x="112" y="42" width="52" height="38" rx="4" fill="#f6cf7a" opacity=".9"/>
      <rect x="176" y="38" width="330" height="98" rx="46" fill="#2f7d4a"/><rect x="194" y="50" width="286" height="74" rx="34" fill="#0c1a1c" stroke="#d9b25c" stroke-width="3"/><path d="M500 142l36 24h-46z" fill="#8a2f2a"/><path d="M92 136h420v14H92z" fill="#26292f"/>
      ${[132,206,280,354,428].map((x,i)=>`<g transform="translate(${x} 150)"><circle r="${i?19:22}" fill="#8a2f2a" stroke="#1c1f24" stroke-width="5"/><path d="M-14 0h28M0-14v28" stroke="#d9c7b0" stroke-width="3"/></g>`).join('')}
      ${L.map((k,i)=>ion(k,224+(i%8)*32.500,72+Math.floor(i/8)*30)).join('')}<rect x="16" y="40" width="26" height="104" rx="13" fill="#16232a" stroke="#8fa3a8" stroke-width="2"/><rect x="21" y="${46+92*(1-hot)}" width="16" height="${92*hot}" rx="8" fill="${w>=6?'#f0a23a':'#c0563c'}"/><path d="M12 46h34" stroke="#ffdc8c" stroke-width="2.4"/><text x="52" y="50" class="lt">출발선</text></svg>`;
    $('ls').innerHTML=[0,1,2,3].map(i=>`<button data-s="${i}" class="slot" ${c[i]?`aria-label="${i+1}번 칸에서 내리기"`:'disabled'}>${c[i]?`<span class="ion ${c[i]}">${LBL[c[i]]}</span>`:'빈칸'}</button>`).join('')+`<p class="cap">물 ${w}개 · 짝 없이 남은 ${h>oh?`H⁺ ${h-w}개`:oh>h?`OH⁻ ${oh-w}개`:'이온 없음'}</p>`;
    $('ls').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{c.splice(+b.dataset.s,1);SFX('crate');fb.hidden=true;draw()});$('panel').querySelectorAll('[data-c]').forEach(b=>b.disabled=c.length>=4)};
  $('panel').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const k=b.dataset.c,w0=Math.min(6+cnt('h'),2+cnt('oh'));c.push(k);SFX('crate');fb.hidden=true;draw();if(k==='h'&&Math.min(6+cnt('h'),2+cnt('oh'))===w0){mark(fb,0,'no');fb.hidden=false;fb.innerHTML='<b>눈금이 그대로다.</b> 짝이 될 OH⁻가 없으니 H⁺를 더 실어도 물이 늘지 않고, 열도 늘지 않는다.'}});
  $('lgo').onclick=()=>{fb.hidden=false;const w=Math.min(6+cnt('h'),2+cnt('oh'));
    if(w<6){mark(fb,0,'bad');fb.innerHTML=`<b>푸시식… 기관차가 움직이지 않는다.</b> 물이 ${w}개뿐이라 열이 모자라다. `+(cnt('h')?'남아 있는 H⁺의 짝이 되어 줄 이온을 실어야 한다. 칸을 누르면 상자를 내릴 수 있다.':'짝 없이 남은 H⁺가 아직 있다.');return}
    mark(fb,1,'good');SFX('steam');fb.innerHTML='<b>물 6개!</b> 남아 있던 H⁺ 4개가 OH⁻ 4개를 만나 모두 물이 됐다.<button id="go" class="main">출발 ▶︎</button>';$('panel').querySelectorAll('.slots button,.ctrl button').forEach(b=>b.disabled=true);
    $('go').focus({preventScroll:true});$('go').onclick=()=>{closeModal();const had=S.handle;S.q.t2=2;S.handle=true;if(had)gift({btb:1,phe:1,mo:1});
      say([['','압력계가 출발선을 넘었다. 기적 소리와 함께 마지막 증기기관차가 움직이기 시작했다.',0,['steam']],['','난방 물자를 실은 기차가 눈에 갇힌 마을로 달려간다.'],['cargo','해냈어! 테르미온의 균형의 파편은 자네 몫이야.'],
        had?['cargo','밸브 핸들은 이미 가지고 있군. 대신 이 지시약들을 가져가.',0,['got','glass']]:['cargo','이 발전소 밸브 핸들도 가져가. 발전소장 헤론이 예비 탱크에 쓸 걸 찾고 있었어.',0,['got','metal']]],()=>grantShard('t'),{0:'train',2:0})}};
  draw();
}

/* =========================================================
   뉴트랄리스 · 두 나라의 재판 (j)
   ========================================================= */
const CASE=[
  {w:'pres2',e:'o_lake',t:'아시디아 호수에는 산이 남아돕니다. 남는 산을 우리 오아시스에 버린 거예요!',ok:'제가 조사했을 때 호수는 산성이 아니었습니다. 산이 남아돌기는커녕 원래 있던 산마저 사라진 상태였어요.',hint:'호수에 정말 산이 남아돌았을까?'},
  {w:'pres2',e:'o_pipe',t:'아시디아만 아무 일도 없지 않습니까? 피해가 없다는 게 범인이라는 증거예요.',ok:'아시디아 동쪽 절벽 뒤에도 염기성 폐수 유입관이 숨겨져 있었습니다. 아시디아도 피해를 봤어요.',hint:'아시디아에도 누군가 손을 댄 흔적이 있었다.'},
  {w:'pres2',e:'o_king',t:'성벽이 무너진 것도 자기네 산 때문이겠죠. 산을 함부로 다루는 나라라는 뜻입니다.',ok:'성벽은 산에 잘 녹지 않는 석영과 화강암으로 지었습니다. 산 때문에 무너졌다고 볼 수 없어요.',hint:'성벽을 어떤 돌로 지었는지 떠올려 보자.'},
  {w:'king2',e:'o_oasis',t:'알칼리아의 물은 멀쩡하지 않은가. 염기를 흘려보낸 쪽은 알칼리아일세!',ok:'알칼리아 오아시스도 원래의 염기성을 잃었습니다. BTB 용액을 넣어도 파란색이 나오지 않았어요.',hint:'알칼리아의 물도 정말 멀쩡했을까?'},
  {w:'king2',e:'o_ware',t:'그 물은 저절로 변했겠지. 알칼리아에 산이 흘러든 곳이 어디 있단 말인가?',ok:'모래에 묻힌 수로를 따라가니 무너진 창고에서 산성 폐수가 새어 나오고 있었습니다.',hint:'수로를 따라가서 찾아낸 곳이 있다.'},
  {w:'king2',e:'o_marble',t:'그렇다면 알칼리아가 제 손으로 산을 흘려 놓고 피해자인 척하는 걸세!',ok:'알칼리아의 수로는 대리석입니다. 대리석은 산에 녹아요. 산을 흘리면 자기 수로부터 무너지는데 그럴 이유가 없습니다.',hint:'산을 흘리면 알칼리아의 수로는 어떻게 될까?'}
];
const EVN={o_lake:'호수의 지시약 검사',o_pipe:'동쪽 절벽의 유입관',o_king:'성벽의 재료',o_oasis:'오아시스의 지시약 검사',o_ware:'무너진 창고',o_marble:'수로의 재료',o_trib:'크로마의 두 지류',o_heat:'가장 뜨거운 비율',o_crest:'흰 저울 문양'};
Object.assign(TALK,{
  judge(){
    const j=S.q.j;
    if(j>=4)return say([['judge','저울이 다시 평형을 찾았습니다. 이제 진짜 범인을 찾는 일이 남았군요. 균형의 탑으로 가 보십시오.']]);
    if(j===0)return say([['judge','뉴트랄리스 법원의 재판관 리브라입니다. 이 저울은 어느 쪽 편도 들지 않지요.']]);
    if(!S.wit.c||!S.wit.t)return say([['judge','와 주셨군요. 그런데 증인이 아직 다 모이지 않았습니다.'],['judge',!S.wit.c&&!S.wit.t?'크로마와 테르미온에서 이 일을 지켜본 사람을 한 명씩 데려와 주십시오.':S.wit.c?'테르미온에서도 증인을 한 명 데려와 주십시오.':'크로마에서도 증인을 한 명 데려와 주십시오.']]);
    if(j===1){for(const k in EVN)addNote(k,true);S.q.j=2;S.proof=0;return say([['judge','증인도 증거도 모였군요. 재판을 시작하겠습니다.'],['pres2','아시디아가 우리 오아시스에 산을 버렸습니다!'],['king2','무슨 소리! 알칼리아가 우리 호수에 염기를 흘려보냈네!'],
      ['judge','두 분의 말이 사실인지 하나씩 따져 봅시다. 사실과 다른 말이 있으면 정보 쪽지를 증거로 내 주십시오.']],trial,{0:'court',1:0})}
    S.proof<6?say([['judge','재판을 이어 가겠습니다.']],trial):witness();
  },
  king2(){say([['king2','알칼리아가 우리 호수에 염기를 흘려보낸 게 틀림없네! 재판관이 밝혀 줄 걸세.']])},
  pres2(){say([['pres2','아시디아가 우리 오아시스에 산을 버렸어요. 법정에서 가려지겠지요.']])},
  iris2(){say([['iris2','증언할 준비는 됐단다. 다 모였으면 재판관에게 말을 걸어 주렴.']])},
  driver2(){say([['driver2','언제든 증언할 수 있어. 재판관에게 시작하자고 해 줘.']])}
});
USE.court=()=>{if(S.q.j>0)return TALK.judge();SFX('palace');say([['','뉴트랄리스 법원. 지붕 아래에 산과 염기를 단 천칭이 새겨져 있다.']])};
// 거짓 증언마다 정해진 쪽지 한 장으로만 반박할 수 있다
function trial(){
  const i=S.proof,c=CASE[i],n=NPCI[c.w],who=i<3?'아시디아 왕':'알칼리아 대통령',used=CASE.slice(0,i).map(x=>x.e),L=Object.keys(EVN).filter(k=>!used.includes(k)).sort((a,b)=>hash(a.charCodeAt(2),a.length,i)-hash(b.charCodeAt(2),b.length,i));let miss=0;
  openModal(`<h2>두 나라의 재판</h2><p class="cap">${who}을 위한 변호 ${i%3+1}/3 · 이 말이 거짓임을 보여 주는 쪽지를 고르자.</p>
  <div class="tst"><canvas width="192" height="192" id="tf"></canvas><div><b>${n.name}</b><p>“${c.t}”</p></div><i id="stp" hidden>거짓</i></div><div id="fb" class="fb" hidden></div>
  <div class="evd">${L.map(k=>`<button data-e="${k}"><b>${EVN[k]}</b><span>${NOTES[k][0]}</span></button>`).join('')}</div>`,true,'mid','page');
  $('tf').getContext('2d').drawImage(portrait(n.look),0,0);const fb=$('fb');
  $('panel').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{fb.hidden=false;
    if(b.dataset.e!==c.e){miss++;b.disabled=true;worsen(1,'증거가 맞지 않는다 · 대륙 균형 악화');mark(fb,0,'bad');fb.innerHTML=`<b>그 쪽지로는 이 말을 뒤집을 수 없다.</b> ${miss>1?c.hint:'증언에서 무엇을 사실이라고 우기는지 다시 읽어 보자.'}`;$('panel').scrollTop=0;return}
    S.proof++;mark(fb,1,'good');$('stp').hidden=false;b.classList.add('hit');$('panel').querySelectorAll('[data-e]').forEach(x=>x.disabled=true);
    fb.innerHTML=`<b>이의 있습니다!</b> ${c.ok}<button id="go" class="main">${i===2||i===5?'다음 순서로':'다음 증언'} ▶︎</button>`;$('panel').scrollTop=0;$('go').focus({preventScroll:true});
    $('go').onclick=()=>{closeModal();
      if(i===2)say([['judge','아시디아 왕이 산을 버렸다는 말은 사실이 아니군요.'],['pres2','아시디아도 피해를 봤다고요…?'],['judge','이번에는 아시디아 왕의 주장을 따져 보겠습니다.']],trial);
      else if(i===5)witness();else trial()}});
}
function witness(){
  S.q.j=3;const ask=[['흰 저울 문양이 찍힌 쪽지를 보여 준다',reveal],['더 할 말이 없다고 한다',()=>say([['judge','잠시만요. 두 나라에 모두 손을 댄 자의 흔적을 어디선가 보지 않았습니까?',ask]])]];
  say([['judge','알칼리아 대통령이 염기를 흘려보냈다는 말도 사실이 아닙니다.'],['king2','허… 알칼리아도 우리처럼 당한 것이었나.'],['judge','증인들의 이야기를 듣겠습니다.'],
    ['iris2','크로마의 동쪽 지류에는 산이, 서쪽 지류에는 염기가 같은 때에 흘러들었습니다. 한 나라가 벌인 일이라면 한 가지 색만 나타났을 거예요.'],
    ['driver2','발전소는 산과 염기가 1 : 1로 만날 때 가장 뜨거워요. 두 나라가 등을 돌리면 어느 쪽도 이득이 없다고요.'],
    ['judge','그렇다면 두 나라의 물을 모두 망가뜨린 자가 따로 있다는 뜻이군요. 짚이는 것이 있습니까?',ask]],0,{0:'court',1:0});
}
function reveal(){
  say([['me','숲속 유적에서 찾은 쪽지입니다. “모든 물을 같게 하라. 관은 두 나라에 하나씩.”',0,['page']],['king2','우리 절벽 뒤의 유입관과…'],['pres2','우리 창고의 폐수. 같은 자가 벌인 일이었군요.'],
    ['king2','미안하네. 확인도 하지 않고 의심부터 했구려.'],['pres2','저도 사과드립니다. 물의 성질이 다르다고 적은 아닌데 말이에요.'],
    ['judge','두 나라의 오해가 풀렸습니다. 뉴트랄리스의 균형의 파편, 마지막 한 조각을 그대에게 맡기겠습니다.',0,['got','glass']]],()=>{S.q.j=4;grantShard('n')},{0:0,5:'court'});
}

/* =========================================================
   균형의 탑: 장치 아래 홈에 파편을 하나씩 끼운다
   ========================================================= */
const HOLE={a:'산성 호수에 비친 석영의 성',k:'염기성 물이 흐르는 대리석 수로',c:'색으로 말하는 물줄기',t:'1 : 1에서 가장 뜨거운 심장',n:'산과 염기가 만나 생긴 소금물의 강'};
function slots(){
  let sel='';const order=['c','a','n','k','t'];
  openModal(`<h2>균형의 탑 · 대륙 균형 장치</h2><p class="cap">멈춘 중화 장치 아래에 홈이 다섯 개 있다. 홈마다 그 왕국의 원래 모습이 새겨져 있다. 파편을 고르고 알맞은 홈에 끼우자.</p><div id="sh" class="shs"></div><div id="ho" class="hos"></div><div id="fb" class="fb" hidden></div>`,true,'mid','palace');
  const fb=$('fb'),draw=()=>{
    $('sh').innerHTML=ZORDER.map(k=>`<button data-k="${k}" aria-pressed="${sel===k}" ${S.holes.includes(k)?'disabled':''}>${shardSvg(k,!S.holes.includes(k))}<span>${SHARDS[k]}</span></button>`).join('');
    $('ho').innerHTML=order.map(k=>`<button data-h="${k}" class="${S.holes.includes(k)?'in':''}" ${S.holes.includes(k)?'disabled':''}><i>${S.holes.includes(k)?shardSvg(k):''}</i><span>${HOLE[k]}</span></button>`).join('');
    $('sh').querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=b.dataset.k;SFX('pick');fb.hidden=true;draw()});
    $('ho').querySelectorAll('button').forEach(b=>b.onclick=()=>{fb.hidden=false;
      if(!sel){mark(fb,0);fb.innerHTML='먼저 위에서 파편을 고르자.';return}
      if(sel!==b.dataset.h){mark(fb,0,'lock');fb.innerHTML=`<b>${SHARDS[sel]}의 파편은 이 홈에 맞지 않는다.</b> 새겨진 글을 다시 읽어 보자.`;return}
      S.holes.push(sel);sel='';hudKey='';draw();
      if(S.holes.length<5){fb.className='fb good';SFX('got','stone');fb.innerHTML=`<b>찰칵.</b> 파편이 홈에 꼭 맞는다. (${S.holes.length}/5)`;return}
      mark(fb,1,'good');fb.innerHTML='<b>다섯 파편이 한꺼번에 빛난다!</b> 멈춰 있던 중화 장치가 낮게 울리며 깨어난다.<button id="go" class="main">장치 작동하기 ▶︎</button>';$('go').onclick=()=>{closeModal();finale()};$('go').focus({preventScroll:true})})};
  draw();
}
// 장치가 돌기 시작하면 아직 되돌리지 못한 물도 저마다의 액성을 되찾는다
function towerOn(){
  S.I=0;S.q.tower=2;S.bossOn=false;S.ev=null;
  S.auto=['n','k','c','h'].filter(k=>!questDone(k));S.auto.forEach(k=>S.q[k]=QEND[k]);S.rv={mo:1,btb:1,phe:1};
}

/* =========================================================
   서브 퀘스트 · 벌에 쏘인 아이
   ========================================================= */
TALK.kid=()=>{
  if(S.q.s4>=2)return say([['kid','이제 안 따가워! 벌도 놀라서 그랬을 거야. 다음엔 천천히 지나갈게.']]);
  S.q.s4=1;const ask=[['묽은 암모니아수를 바른다',()=>{S.q.s4=2;gift({lit:2});say([['kid','어, 덜 따가워! 벌의 독은 산성이니까 염기성인 암모니아수가 중화해 준 거구나.',0,['yes']],['me','(실제로 쏘였을 때는 침을 빼고 깨끗이 씻은 다음 차게 식히는 게 먼저다. 많이 붓거나 숨이 차면 바로 병원에 가야 한다.)'],['','리트머스 종이 두 장을 받았다.',0,['got','leaf']]])}],
    ['식초를 바른다',()=>say([['kid','아야야! 식초는 산성이잖아. 벌의 독도 산성인데 더 따가워!',0,['no']],['kid','다른 걸로 발라 줘.',ask]])],
    ['설탕물을 바른다',()=>say([['kid','끈적거리기만 하고 그대로 따가워. 설탕물은 중성이라 산을 중화하지 못하나 봐.',0,['no']],['kid','다른 걸로 발라 줘.',ask]])]];
  say([['kid','으앙, 꿀벌 항아리 옆에서 놀다가 벌에 쏘였어. 따갑고 부어올라!'],['me','(벌의 독은 산성이라고 들었다. 가방에 쓸 만한 게 있을까?)'],['kid','뭘 발라야 해?',ask]]);
};

/* =========================================================
   돌발 퀘스트: 대륙 균형이 흔들릴 때 가끔 터진다. 시간 안에 막지 못하면 균형이 더 나빠진다
   ========================================================= */
const EV={rain:{t:'산성비 경보',s:'알칼리아의 대리석 수로가 녹기 전에 덮개를 씌우자',f:'산성비에 대리석 수로가 녹았다'},
  cart:{t:'뒤집힌 마차',s:'크로마의 강에 염기 병이 쏟아졌다',f:'쏟아진 염기가 강 아래로 퍼졌다'},
  meter:{t:'거짓말하는 측정기',s:'고장 난 pH 측정기 한 대를 찾아내자',f:'틀린 측정값 때문에 물을 잘못 섞었다'}};
const PHV={n:[7,'neutral'],a:[2.5,'acid'],k:[12.4,'base'],c:[7,'neutral'],t:[7,'neutral']};
function rollEvent(){
  if(busy()||S.ev||S.bossOn||S.q.tower>=2||S.q.j===2||S.q.j===3||!S.shards.length||absMin()<S.evT)return;
  const left=Object.keys(EV).filter(k=>!S.evSeen.includes(k));if(Math.random()>(!S.evN?1:left.length?.7:.35))return;
  startEvent((left.length?left:Object.keys(EV))[rnd(left.length||3)]);
}
function startEvent(k){
  const E=S.ev={k,nw:1,until:absMin()+(k==='meter'?1440:1080)};if(!S.evSeen.includes(k))S.evSeen.push(k);
  if(k==='rain'){E.cov=[0,0,0,0,0];E.chk=[0,0,0,0,0]}if(k==='cart'){E.n=5+rnd(4);E.c=0}
  if(k==='meter'){const z=shuffle(ZORDER.filter(z=>!(banned()&&z==='a')));E.z=z[0];E.pair=shuffle([z[0],z[1]]);E.ok=[];E.bad={n:3.2,a:9.6,k:4.8,c:10.3,t:3.6}[z[0]]}
  hudKey='';
}
// 이야기나 창이 끝난 틈에 알리고, 시간이 다 되면 실패로 끝낸다
function evTick(){
  const E=S.ev;if(!E||busy())return;
  if(E.nw){if($('shardT').hidden&&$('zoneT').hidden){E.nw=0;evTitle()}return}
  if(absMin()>=E.until)evFail();
}
const evLeft=()=>Math.max(0,Math.ceil((S.ev.until-absMin())/60));
function evTitle(){const e=$('zoneT');e.innerHTML=`<b>${EV[S.ev.k].t}</b><span>돌발 퀘스트 · ${EV[S.ev.k].s}</span>`;replay(e);SFX('warn')}
const BOT={h:['산 병','묽은 염산 30 mL · H⁺ 3개'],oh:['염기 병','묽은 수산화 나트륨 수용액 30 mL · OH⁻ 3개']};
function evEnd(){S.evN++;S.evT=absMin()+720;S.ev=null;hudKey=''}
function evWin(L,cam){
  const b=S.I>0?'oh':S.I<0?'h':'';evEnd();S.evW++;calm(3);b?S.bot[b]++:gift({btb:1,mo:1});
  say([...L,['',`${b?'대륙 균형이 조금 돌아왔다. '+BOT[b][0]:'대륙 균형을 지켜 냈다. BTB 용액과 메틸 오렌지 용액'}을 받았다.`,0,['got','glass']]],0,cam);
}
function evFail(){const f=EV[S.ev.k].f;evEnd();worsen(2,f)}
Object.assign(USE,{
  gut(o){
    const m=o.m==='marble',E=S.ev?.k==='rain'?S.ev:null;
    if(!E)return say([['',m?'빗물을 받아 내리는 수로. 하얀 돌에 회색 무늬가 흐른다. 대리석이다.':'빗물을 받아 내리는 수로. 속이 훤히 비치는 유리로 만들었다.',0,['cold']]]);
    E.chk[o.v]=1;hudKey='';
    if(E.cov[o.v])return say([['','덮개 위로 빗물이 흘러내린다. 이 수로는 안전하다.',0,['cloth']]]);
    say([['',m?'하얀 돌에 회색 무늬가 흐르는 수로. 빗방울이 닿은 자리마다 작은 거품이 올라온다.':'맑고 매끈한 수로. 빗방울이 방울져 그대로 흘러내린다.',0,['drip']],['','덮개를 씌울까?',[
      ['덮개를 씌운다',()=>{
        if(!m){advance(60);return say([['','유리는 산성비에 녹지 않는다. 씌웠던 덮개를 다시 걷느라 한 시간이 지났다.',0,['no']]])}
        E.cov[o.v]=1;hudKey='';const n=E.cov.filter(Boolean).length;SFX('got','cloth');
        if(n<3)return say([['',`대리석 수로에 덮개를 씌웠다. (${n}/3)`]]);
        evWin([['','대리석 수로 세 곳을 모두 지켰다. 대리석(탄산 칼슘)은 산성비의 H⁺를 만나면 이산화 탄소를 내며 녹는다.'],['pres','제때 막아 주셨군요. 덕분에 도시의 물길이 무사합니다.']])}],
      ['그냥 둔다',()=>{}]]]]);
  },
  cart(){TALK.carter()},
  phm(o){meterPanel(o)}
});
TALK.carter=()=>{if(S.ev?.k!=='cart')return;say(S.ev.c?[['carter','쏟아진 OH⁻와 같은 수만큼 산을 부어 줘!']]:[['carter','큰일 났어! 바퀴가 빠지면서 염기 병을 강에 쏟아 버렸어.'],['carter','강물이 붉게 변하고 있어. 쏟아진 만큼만 산을 넣어 되돌려야 하는데, 얼마나 쏟았는지 모르겠어. 도와줘!']],()=>{
  const n=S.ev.n;if(S.ev.c)return acidPick(n);
  countIons({title:'강에 쏟아진 염기',cap:'페놀프탈레인 강의 물 시료다. 붉게 변한 까닭인 OH⁻를 하나씩 눌러 세어 보자.',ions:{oh:n,na:n},t:'oh',tint:'#a82f62',ok:'같은 수의 H⁺를 넣으면 남김없이 물이 된다.',go:'산 병 고르기',done(){S.ev.c=1;acidPick(n)}})})};
// 크기가 다른 산 병을 골라 필요한 H⁺ 수를 딱 맞춘다
function acidPick(n){
  const on=new Set(),V=[1,2,3,4];
  openModal(`<h2>산 병 고르기</h2><p class="cap">강에 쏟아진 OH⁻는 ${n}개. 병을 골라 H⁺ 수를 똑같이 맞추자.</p><div class="acs">${V.map(v=>`<button data-v="${v}" aria-pressed="false"><b>산 병</b><span>${ions(Array(v).fill('h'))}</span></button>`).join('')}</div>
  <div class="ctrl cnt"><span>고른 H⁺ <b id="cn">0</b>개</span><button id="cok" class="main">강에 붓기</button></div><div id="fb" class="fb" hidden></div>`,true,'','vial');
  const fb=$('fb'),sum=()=>[...on].reduce((a,v)=>a+v,0);
  $('panel').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;on.has(v)?on.delete(v):on.add(v);b.setAttribute('aria-pressed',on.has(v));$('cn').textContent=sum();SFX('pick');fb.hidden=true});
  $('cok').onclick=()=>{const s=sum();fb.hidden=false;
    if(!s){mark(fb,0);fb.innerHTML='부을 산 병을 먼저 고르자.';return}
    if(s<n){mark(fb,0,'pour');fb.innerHTML=`<b>강이 아직 붉다.</b> OH⁻가 ${n-s}개 남는다. 더 큰 병을 섞어 보자.`;return}
    if(s>n){worsen(1,'산을 너무 많이 부었다');mark(fb,0,'pour');fb.innerHTML=`<b>무색이 됐지만 중성은 아니다.</b> H⁺가 ${s-n}개 남아 산성이 됐다. 페놀프탈레인은 산성에서도 무색이라 색만 보고는 알 수 없다.`;return}
    closeModal();evWin([['','OH⁻와 H⁺가 하나도 남지 않고 만났다. 붉던 강물이 맑아진다.',0,['pour']],['carter','살았다! 넣은 개수가 딱 맞아야 하는 거였구나.']])};
}
// 측정기의 값과 지시약 색을 견주어 본다
function meterPanel(o){
  const E=S.ev?.k==='meter'?S.ev:null,[v0,ph]=PHV[o.z],bad=E&&E.z===o.z,v=bad?E.bad:v0,rd=v<6.5?'acid':v>7.5?'base':'neutral',s=SUBS[o.sid],eye=S.role==='eng',know=eye||S.dex[o.sid];let poss=know?[ph]:ALLPH.slice();
  const head=`<h2>pH 측정기 · ${ZONES[o.z].name}</h2><p class="cap">재고 있는 물: ${s.n}. pH가 7보다 작으면 산성, 7이면 중성, 7보다 크면 염기성이다.</p><div class="mtr"><b>pH ${v.toFixed(1)}</b><span>화면 표시: ${badge(rd)}</span></div>`;
  if(!E||E.ok.includes(o.z))return openModal(head+(E?'<p>이미 확인했다. 이 측정기는 멀쩡하다.</p>':'<p class="cap">측정기는 가끔 고장이 난다. 값이 이상하면 지시약으로 확인해 보자.</p>'),true,'','hub');
  openModal(head+(know?`<p>${eye?'증기기관사의 눈':'도감 기록'}: 이 물은 ${badge(ph)}이다.</p>`:`<p class="q">같은 물에 지시약을 넣어 보자</p><div class="ctrl sm" id="inds"></div>${INDS.some(k=>S.inv[k])?'':'<p class="cap">지시약이 하나도 없다. 크로마의 지시약 정원, 밤의 상인, 마을 사람들의 부탁으로 얻을 수 있다.</p>'}<div id="res" class="rack">${tubeCell(null,null,'시료')}</div>`)+
    '<p class="q">측정기의 값을 믿어도 될까?</p><div class="ctrl"><button id="mok">값이 맞다</button><button id="mno">고장 났다</button></div><div id="fb" class="fb" hidden></div>',true,'','hub');
  const fb=$('fb'),inds=()=>{if(know)return;$('inds').innerHTML=INDS.map(k=>`<button data-k="${k}" ${S.inv[k]?'':'disabled'}>${ISH[k]} (${S.inv[k]})</button>`).join('');
    $('inds').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k,r=indResult(k,ph,s.strong);S.inv[k]--;hudKey='';poss=poss.filter(p=>r.set.includes(p));dropFx(r);$('res').insertAdjacentHTML('beforeend',tubeCell(k,r,tubeTxt(k,r)));fb.hidden=true;inds()})};
  const unsure=()=>{mark(fb,0);fb.hidden=false;fb.innerHTML=poss.length===3?'<b>아직 비교한 게 없어.</b> 지시약으로 먼저 확인하자.':`<b>아직 확신할 수 없어.</b> 지금까지의 색으로는 ${poss.map(x=>PH[x]).join(' 또는 ')} 모두 가능해. 다른 지시약도 써 보자.`},end=()=>['mok','mno'].forEach(i=>$(i).disabled=true);
  $('mok').onclick=()=>{if(poss.length>1&&poss.includes(rd))return unsure();fb.hidden=false;
    if(!poss.includes(rd)){mark(fb,0);fb.innerHTML='<b>색과 화면이 서로 다른 말을 하고 있어.</b> 다시 비교해 보자.';return}
    E.ok.push(o.z);mark(fb,1);end();hudKey='';fb.innerHTML='<b>맞는 값이다.</b> '+(E.pair.includes(o.z)?`그렇다면 고장 난 건 ${ZONES[E.z].name}의 측정기다. 가서 직접 확인하자.`:'이제 의심받는 두 대를 확인하러 가자.')};
  $('mno').onclick=()=>{if(poss.includes(rd)&&poss.length>1)return unsure();fb.hidden=false;
    if(poss.includes(rd)){worsen(1,'멀쩡한 측정기를 껐다');mark(fb,0);fb.innerHTML='<b>지시약 색도 측정기와 같은 말을 하고 있어.</b> 이 측정기는 멀쩡하다.';return}
    closeModal();evWin([['',`화면에는 ${PH[rd]}이라고 떴지만 실제로는 ${PH[ph]}인 물이다. 고장 난 측정기를 찾아냈다!`,0,['hub']],['',`센서를 닦고 다시 맞추자 화면의 숫자가 pH ${v0.toFixed(1)}로 바뀌었다.`]])};
  inds();
}
