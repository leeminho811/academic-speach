
/* =========================================================
   공통 도우미
   ========================================================= */
const LBL={h:'H⁺',oh:'OH⁻',cl:'Cl⁻',na:'Na⁺',ca:'Ca²⁺',w:'H₂O'};
const ions=a=>a.map(k=>`<span class="ion ${k}">${LBL[k]}</span>`).join('');
const badge=p=>`<span class="ph ${p}">${PH[p]}</span>`;
const tidy=h=>h.replace(/ · /g,'\u00a0· ').replace(/(\d) : (?=\d)/g,'$1\u00a0:\u00a0').replace(/(\d) (?=mL)/g,'$1\u00a0');   // 줄이 바뀔 때 가운뎃점이 앞에 오거나 숫자와 단위가 떨어지지 않게
// snd: 창을 열 때 낼 소리
function openModal(html,exit=true,cls='',snd='page'){
  html=tidy(html);S.modal=true;MENU='';held.length=0;
  $('modal').className=cls?'m-'+cls:'';$('panel').className=cls;$('panel').innerHTML=(exit?'<button class="x" id="x">나가기</button>':'')+html;
  $('modal').hidden=false;$('panel').scrollTop=0;$('panel').focus({preventScroll:true});
  if(exit){$('x').onclick=closeModal;if(snd)SFX(snd)}
}
function closeModal(){SFX('close');S.modal=false;$('modal').hidden=true;$('panel').innerHTML='';$('panel').className='';hudKey=''}
const later=f=>setTimeout(f,2900);
// 답에 대한 반응: 맞으면 밝은 하프, 틀리면 나무 두드리는 소리
const mark=(fb,ok,fx)=>{fb.className='fb '+(ok?'good':'bad');SFX(fx||(ok?'yes':'no'))};
// 지시약을 떨어뜨린다. 색이 바뀌었으면 맑은 음이 따라온다
const dropFx=r=>SFX('drop',r.sw.some(c=>c)&&!/→ 변화 없음 · .*→ 변화 없음/.test(r.t));
function addNote(id,quiet){
  if(S.notes.includes(id))return;S.notes.push(id);
  if(quiet)return;
  const inf=noteInfo(id);SFX('note',inf.src==='소문');
  toast(inf.src==='소문'?'소문 쪽지를 얻었다 · 사실인지는 직접 확인해 보자':'정보 쪽지를 얻었다 · 밤의 상인에게 팔 수 있다');
}
function register(sid){
  if(S.dex[sid])return;S.dex[sid]=1;addNote('d_'+sid,true);SFX('dex',S.role==='eng'?0:.55);
  const n=dexCount();
  if(n>=4&&S.miles<1){S.miles=1;later(()=>{SFX('mile');toast('도감 4개 달성 · 이제 등록한 물질 위에 액성 색이 표시된다')})}
  if(n>=8&&S.miles<2){S.miles=2;later(()=>{SFX('mile');toast('도감 8개 달성 · 근처의 미등록 물질에 ? 표시가 뜬다')})}
}
function letterCheck(){if(S.q.a2===0){S.q.a2=1;S.mail.push('king')}}
function grantShard(k){
  if(!S.shards.includes(k))S.shards.push(k);
  S.I=Math.trunc(S.I/2)||0;
  shardQ=k;
  letterCheck();trialCheck();
}
// 파편 알림은 이야기가 끝난 다음에, 편지는 그 알림이 사라진 다음에 띄운다
let shardQ=null;
function pendingCheck(){if(busy())return;if(shardQ){shardShow(shardQ);shardQ=null;return}if(S.mail.length&&$('shardT').hidden)showLetter(S.mail.shift())}
function expel(){Object.assign(P,{x:25,y:29,px:25*T,py:29*T,mv:null,dir:'right'});S.zone='n'}

/* =========================================================
   인물 대화
   ========================================================= */
const TALK={
  nova(){say([['nova','탑이 멈춘 뒤로 대륙의 H⁺와 OH⁻ 균형이 점점 더 크게 흔들려요. 시간이 갈수록 되돌리기 어려워질 거예요.'],
    ['nova','다섯 왕국의 문제를 풀면 균형의 파편을 하나씩 얻는대요. 파편 다섯 개와 카드키가 있어야 탑의 장치가 다시 움직이죠.'],
    ['nova','밤이 되면 광장 서남쪽 시장에 이상한 상인이 나타나요. 돈 대신 정보 쪽지를 받는다나? 여관에서 쉬면 밤까지 시간을 보낼 수 있어요.'],
    ['nova','아, 이건 들은 얘긴데… 산과 염기를 같은 부피만큼 섞으면 언제나 중성이 된대요.']],()=>addNote('r_vol'))},
  merchant(){say([['merchant',S.key?'또 왔군. 쪽지를 팔면 지시약으로 값을 치러 주지.':'흐흐, 난 돈은 안 받아. 네가 보고 들은 정보를 팔아. 정확할수록 값을 쳐 주지. 틀린 정보를 팔면 신뢰를 잃을 거야.']],trade)},
  rosa(){S.rosa=true;say([['rosa','이 강이 마른 건 전부 푸른 연합 탓이야! 알칼리아 편을 드는 놈들이 염기를 너무 많이 흘려보냈거든.'],
    ['rosa','산이야말로 뉴트랄리스를 세운 힘이야. 우리 아시디아 수로만 열면 강은 다시 흐를 거라고.']],nStep)},
  ceru(){S.ceru=true;say([['ceru','붉은 연합 말은 믿지 마. 아시디아의 산이 강을 망친 거야.'],
    ['ceru','염기만 충분히 흘려보내면 강은 살아나. 우리 알칼리아 수로만 열면 돼.']],nStep)},
  orten(){
    if(S.q.n>=3)return say([['orten','강이 다시 흐르니 마음이 놓여. 산과 염기, 어느 한쪽만으로는 이 강이 생기지 않아.']]);
    if(S.q.n<2)return say([['orten','이 합류 수문에서 아시디아의 산성 수로와 알칼리아의 염기성 수로가 만나. 둘이 중화되어 생긴 소금물이 뉴트랄리스 강이지.'],
      ['orten','그런데 다리 위의 두 연합이 서로 자기 수로만 열겠다고 싸우는 통에 수문이 잠겨 버렸어. 두 단장의 이야기부터 들어 봐.']]);
    say([['orten','두 단장 모두 자기 쪽만 열면 된다고 했다고? 한쪽만 열면 강물이 산성이나 염기성으로 치우쳐 버려.'],
      ['orten','아시디아 수로는 한 번 열 때마다 H⁺ 2개, 알칼리아 수로는 OH⁻ 3개가 들어와. 강이 되살아나려면 물이 6개 이상 생기면서 중성이어야 해.']],()=>mix(MIXES.sluice()));
  },
  marco(){
    if(S.q.s1>=2)return say([['marco','속이 편해졌어! 제산제가 위산을 중화해 준 덕분이야.']]);
    if(S.q.s1===0){S.q.s1=1;return say([['marco','아이고 속이야… 위산이 너무 많이 나와서 속이 쓰려.'],['marco','알칼리아 약국에 가면 제산제가 있을 거야. 하나만 구해 줄래?']])}
    if(!S.antacid)return say([['marco','알칼리아 약국의 약사 소다에게 제산제를 부탁해 줘.']]);
    say([['marco','제산제를 구해 왔구나! 그런데 이게 왜 속쓰림에 듣는 걸까?',[
      ['제산제는 염기성이라 위산의 산을 중화한다',()=>{S.q.s1=2;S.antacid=false;S.inv.btb++;S.inv.mo++;say([['marco','맞아! 위산의 H⁺가 제산제의 염기와 반응해 줄어드니까 속이 편해지는 거야. 고마워, 이거 받아.',0,['yes']],['','BTB 용액과 메틸 오렌지 용액을 하나씩 받았다.',0,['got','glass']]])}],
      ['제산제는 산성이라 위산을 더 강하게 만든다',()=>say([['marco','음? 그러면 속이 더 쓰려야 하잖아. 다시 생각해 봐.',0,['no']]])],
      ['배를 따뜻하게 해 줘서',()=>say([['marco','그건 아닌 것 같은데… 다시 생각해 봐.',0,['no']]])]]]]);
  },
  terra(){
    if(S.q.s2>=2)return say([['terra','작물이 쑥쑥 자라! 산성 흙을 석회가 중화해 줬어.']]);
    say([['terra','밭 흙이 너무 산성이라 작물이 자라질 않아. 창고에 석회 가루랑 식초가 있는데…'],['terra','어느 쪽을 뿌려야 할까?',[
      ['석회 가루를 뿌린다',()=>{S.q.s2=2;S.inv.lit+=2;say([['terra','석회는 염기성이라 산성 흙을 중화해 줘. 고마워! 리트머스 종이 두 장 줄게.']],()=>SFX('got','leaf'),{0:'field'})}],
      ['식초를 뿌린다',()=>{worsen(1,'밭이 더 산성이 됐다');say([['terra','으악, 식초는 산성이잖아! 흙이 더 산성이 됐어.']])}]]]]);
  },
  gossipN(){say([['gossipN',S.q.t>=2?'테르미온 발전소가 다시 켜진 뒤로 동쪽 구역 밤길이 환해졌어요.':'동쪽 구역은 테르미온 발전소가 멈춘 뒤로 밤마다 깜깜해요.'],['gossipN','참, 그거 알아요? 페놀프탈레인 용액이 무색이면 무조건 산성이래요.']],()=>addNote('r_phe'))},
  elder(){
    const q=S.q.a1;
    if(q>=3)return say([['elder','호수가 다시 청록빛이 됐어. 원래의 산성 호수로 돌아온 거야. 고맙네.']]);
    if(q===0){S.q.a1=1;return say([['elder','어서 오게. 아시디아 호수는 원래 산성이라 맑은 청록빛인데, 요즘 물이 뿌옇고 흰 앙금이 떠다니네.'],
      ['elder','호수에 BTB 용액을 떨어뜨려 보게. 원래대로라면 노란색이 나와야 하네.']],()=>{if(S.role!=='eng'&&S.inv.btb<2){S.inv.btb+=2;SFX('got','glass');toast('BTB 용액 2개를 받았다')}})}
    if(q===1)return say([['elder','호수에 지시약을 떨어뜨려 봤나? 물가에 서서 호수를 조사해 보게.']]);
    say([['elder','뿌연 물줄기가 호수 동쪽에서 흘러든다네. 거슬러 올라가 보게. 동쪽 절벽 뒤쪽 같던데, 성 동문 쪽으로 돌아가야 할 걸세.']]);
  },
  king(){
    const q=S.q.a2;
    if(q>=4)return say([['king','성벽이 다시 빛나는구나. 산성 땅에서는 산에 강한 돌로 지어야 한다는 걸 잊지 않겠네.'],...(S.q.j>=4?[['king','알칼리아와는 서로의 물을 살펴 주기로 했네. 진작 물어봤으면 될 일이었지.']]:[])]);
    if(q===0)return say([['king','짐은 아시디아의 왕 카르난이다. 요즘 석영 성벽이 하루가 다르게 무너지고 있어 걱정이로다.'],['me','(아직은 나를 믿지 못하는 눈치다. 다른 곳의 문제를 해결해 이름이 알려지면 부탁할지도 모른다.)']]);
    if(q<=2){S.q.a2=2;return say([['king','오, 편지를 받고 와 주었군! 보다시피 성벽이 무너지고 있네.'],
      ['king','성벽을 고치려면 남쪽 화강암 산악 지대에서 성벽에 쓰인 재료를 구해 와야 하네. 광산 입구의 산 지킴이 그라니트를 찾아가게.']])}
    S.q.a2=4;S.stones=false;S.inv.btb++;S.inv.phe++;S.inv.mo++;S.inv.lit++;addNote('o_king',true);
    say([['king','석영과 화강암이로군! 산에 잘 녹지 않는 돌이지. 곧 성벽을 고치겠네.'],
      ['','석공들이 달려와 무너진 성벽을 석영과 화강암으로 메웠다. 궁전의 탑도 다시 세워졌다.'],
      ['king','고맙네. 약속한 지시약 세트와 정보 쪽지일세. 부디 요긴하게 쓰게.',0,['got','glass']]],trialCheck,{1:'wall',2:0});
  },
  keeper(){
    if(S.q.a2>=3)return say([['keeper','성벽 재료는 잘 전해 줬나? 산이 지켜보고 있소.']]);
    if(S.q.a2<2)return say([['keeper','여긴 아시디아의 화강암 산악 지대요. 석영과 화강암이 나지. 볼일 없으면 돌아가시오.']]);
    if(S.keeperDay===S.day)return say([['keeper','오늘은 더 할 말 없소. 내일 다시 오시오.']]);
    say([['keeper','무엇이 필요해서 오셨소? 설마… 알칼리아에서 온 건 아니겠지?',[
      ['예',()=>{S.banUntil=S.day+5;say([['keeper','알칼리아에서 온 간첩이구나! 당장 아시디아에서 나가시오!'],['','성문 밖으로 쫓겨났다. 5일 동안 아시디아에 들어갈 수 없다.',0,['lock']]],expel)}],
      ['아니요',()=>say([['keeper','그럼 무엇이 필요해서 오셨소? 내가 찾아 드리지.',[
        ['석영',()=>stonesOK('석영')],['화강암',()=>stonesOK('화강암')],
        ['대리석',()=>{S.keeperDay=S.day;worsen(2,'퀘스트 실패 · 대륙 균형 악화');say([['keeper','아닛, 대리석은 탄산 칼슘으로 된 돌이오! 산에 닿으면 거품(이산화 탄소)을 내며 녹아 버리지. 산성인 우리 왕국 성벽에 쓰라고? 썩 꺼지시오!'],['','지킴이가 등을 돌렸다. 내일 다시 찾아가 보자.']])}]]]])]]]]);
  },
  guard(){say([['guard','아시디아에 온 걸 환영하오. 우리 땅의 물은 원래 산성이오. 그래서 산에 강한 석영으로 성을 쌓았지.']])},
  gossipA(){say([['gossipA','향신료 사세요! 아시디아 레몬과 식초로 절인 향신료랍니다.'],['gossipA','그나저나 BTB 용액은 산성에서 파란색이 된다면서요?']],()=>addNote('r_btb'))},
  albe(){
    const q=S.q.k;
    if(q>=3)return say([['albe','운하가 원래의 염기성으로 돌아오고 노란 안개도 걷혔어. 대리석 탑의 얼룩도 곧 닦아 낼 거야.']]);
    if(q===0){S.q.k=1;return say([['albe','알칼리아 운하에는 원래 표백제(락스)가 섞인 염기성 물이 흘러. 우리 산업을 떠받치는 물이지.'],
      ['albe','그런데 서쪽에서 산성 폐수가 흘러들었어. 락스에 산이 섞이면 유독한 염소 기체가 생겨. 저 노란 안개가 그거야.'],
      ['albe','대리석 탑도 산에 닿아 얼룩지고 패이고 있어. 대리석은 탄산 칼슘이라 산에 약하거든.'],
      ['albe','보호 장비 없이는 들어가면 안 돼. 서쪽 방독면 보급소의 미라에게 장비를 받아. 그다음 안개 속 유입관을 막고 운하를 원래의 염기성으로 되돌려 줘.']],()=>addNote('o_gas'))}
    say([['albe',S.gear?'장비를 갖췄군. 운하 남쪽, 노란 안개 속에 산성 폐수 유입관이 있어.':'보호 장비부터 받아 와. 서쪽 방독면 보급소야.']]);
  },
  mira(){
    if(S.gear)return say([['mira','장비는 꼭 착용하고 다녀. 집에서도 락스와 산성 세제는 절대 섞지 말고!']]);
    say([['mira','방독면 보급소야. 장비를 주기 전에 확인할게. 락스(염기성 표백제)에 산성 세제를 섞으면 어떻게 될까?',[
      ['더 깨끗하게 청소된다',()=>say([['mira','위험한 생각이야! 다시 생각해 봐.',0,['no']]])],
      ['유독한 기체가 생길 수 있어 위험하다',()=>{S.gear=true;say([['mira','정답. 그래서 절대 섞으면 안 돼. 보안경, 장갑, 방호 앞치마, 방독면이야.',0,['yes']],['','보호 장비를 받았다. 이제 산성 폐수를 다루거나 노란 안개 구역에 들어갈 수 있다.',0,['got','cloth']]])}],
      ['아무 일도 일어나지 않는다',()=>say([['mira','아니야. 위험한 기체가 생길 수 있어. 다시 생각해 봐.',0,['no']]])]]]]);
  },
  pharm(){
    if(S.q.s1===1&&!S.antacid){S.antacid=true;return say([['pharm','마르코 씨 속쓰림 약이요? 여기 제산제예요. 위산을 중화하는 약이죠.'],['','제산제를 받았다.',0,['got','pill']]])}
    say([['pharm','약국이에요. 제산제는 위산을 중화해서 속쓰림을 줄여 줘요. 바깥 진열대의 제산제 병도 조사해 보세요.']]);
  },
  gossipK(){say([['gossipK','기술 허브의 센서로 운하의 액성을 재고 있어요. 요즘 수치가 엉망이에요.'],['gossipK','연구원들 사이에선 이런 말이 돌아요. 중화 반응이 끝나도 Na⁺나 Cl⁻ 같은 이온은 물속에 그대로 남는대요.']],()=>addNote('r_ion'))},
  cook(){
    if(S.q.s3>=2)return say([['cook','양배추즙 실험 재밌었지? 남은 즙은 지시약으로 써!']]);
    say([['cook','나는 버섯 마을 요리사 포포! 붉은 양배추즙으로 재료의 액성을 맞히는 실험을 하고 있어.'],['cook','양배추즙은 산성에서 붉은색, 중성에서 보라색, 염기성에서 초록색 쪽으로 변해. 같이 해 볼래?']],cabbage);
  },
  gossipC(){say([['gossipC',S.rv.btb&&S.rv.mo&&S.rv.phe?'숲의 물빛이 돌아오니 꽃들도 신이 났어.':'숲의 물줄기 색이 이상해서 꽃들이 시무룩해.'],['gossipC','있잖아, 메틸 오렌지는 염기성에서만 노란색이래!']],()=>addNote('r_mo'))},
  gossipT(){say([['gossipT',S.q.t2>=2?'기차가 다시 다니니 부품 나르느라 눈코 뜰 새가 없어.':'기차가 멈추니 부품 나를 일이 없어 심심해.'],['gossipT','들은 얘긴데, 중화 반응이 일어나면 열이 나온대. 반응로가 그 열로 돌아간다지.']],()=>addNote('r_heat'))},
  clockk(){say([['clockk',`지금은 ${S.day}일차 ${hhmm()}. 이 시계는 한 번도 틀린 적이 없지.`],['clockk','대륙의 균형은 6시간마다 흔들려. 날이 갈수록 더 크게 흔들리니 서두르게.']])},
  boss(){finale()}
};
function nStep(){if(S.q.n<2){S.q.n=S.rosa&&S.ceru?2:1;if(S.q.n===2)say([['me','두 사람 모두 자기 쪽 수로만 열면 된다고 한다. 서쪽 성 밖의 합류 수문지기에게 가 보자.']])}}
function stonesOK(m){S.q.a2=3;S.stones=true;say([['keeper',`${m}이라… 산성 땅을 잘 아는군. 석영과 화강암은 산에 잘 녹지 않지.`],['keeper','여기 석영과 화강암이오. 이걸 들고 가서 꼭 우릴 도와주시오.'],['','석영과 화강암을 얻었다. 아시디아 왕에게 가져가자.',0,['got','stone']]])}

/* =========================================================
   사물 · 물가
   ========================================================= */
const FLAVOR={n:['창가에 파란 덧창이 달린 하얀 집. 안에서 저녁 준비하는 냄새가 난다.','문패에 저울 문양이 새겨져 있다.'],a:['석영 블록으로 지은 집. 햇빛을 받아 은은하게 빛난다.','벽에 레몬과 향신료가 걸려 있다.'],
  k:['반짝이는 대리석 건물. 서쪽 벽면에 얼룩이 번져 있다.','유리창 너머로 연구 장비가 보인다.'],c:['커다란 버섯 모양 집. 갓에서 은은한 향이 난다.'],t:['벽돌 연립 주택. 굴뚝이 줄지어 서 있다.','문 앞에 석탄 자루가 쌓여 있다.']};
const USE={
  sub(o){examine(o.sid)},
  inn(){rest()},
  house(o){const z=zg[o.y][o.x]||'n';SFX('knock',z);const f=FLAVOR[z]||FLAVOR.n;let t=f[(o.x+o.y)%f.length];if(o.east&&S.q.t<2&&isNight())t='불이 꺼진 집. 테르미온 발전소가 멈춘 뒤로 동쪽 구역은 전기가 끊겼다.';if(z==='k'&&S.q.k>=3)t='반짝이는 대리석 건물. 얼룩을 닦아 내는 작업이 한창이다.';say([['',t]])},
  stall(o){SFX('crate');say([['',o.k==='astall'?'레몬, 식초에 절인 채소, 붉은 향신료가 놓인 노점.':'과일과 탄산음료가 쌓인 노점.']])},
  tower(){
    S.met.tower=1;if(!S.key){S.met.card=1;return say([['','균형의 탑 중화 구역. 카드키가 있어야 문이 열린다.',0,['lock']],['','(카드키는 밤의 상인에게서 얻을 수 있다고 한다.)']])}
    if(S.q.tower>=2)return say([['','대륙 균형 장치가 조용히 돌아가고 있다.',0,['palace']]]);
    if(S.shards.length<5)return say([['','카드키로 문을 열었다. 대륙 균형 장치에 파편 홈이 다섯 개 있다.',0,['card']],['',`모은 파편: ${S.shards.length}/5 · 다섯 왕국의 균형의 파편을 모두 모아야 장치가 작동한다.`]]);
    S.holes.length<5?slots():finale();
  },
  seal(){
    S.met.seal=1;
    if(S.q.co>=2)return say([['','지하 수로 문이 열려 있다. 맑은 물소리가 들린다.',0,['dip']]]);
    if(!S.key)return say([['','봉인된 지하 수로 문. 카드키 판독기가 있다.',0,['lock']],['','(카드키, 지시약, 물질의 액성 지식이 모두 필요한 협동 퀘스트다.)']]);
    coop();
  },
  sluice(){S.met.orten=1;TALK.orten()},
  palace(){SFX('palace');say([['',S.q.a2>=4?'다시 세워진 석영 궁전. 금빛 양파 돔이 눈부시다.':'석영 궁전. 성벽과 탑 곳곳에 금이 가 있다. 왕은 궁전 앞에 나와 있다.']])},
  mine(){SFX('mine');say([['','화강암 광산 입구. 어둠 속에서 석영 결정이 반짝인다.']])},
  apipe(){
    if(S.q.a1>=3)return say([['','잠가 둔 유입관. 더는 아무것도 흘러나오지 않는다.',0,['cold']]]);
    if(S.q.a1<1)return say([['','바위 틈에 녹슨 관이 숨겨져 있다. 뿌연 물이 흘러나온다.',0,['pipe']]]);
    say([['','바위 틈에 숨겨진 관에서 뿌옇고 미끈거리는 염기성 폐수가 흘러나오고 있다!',0,['pipe']],['','밸브를 돌려 유입관을 잠갔다. 이제 남은 산으로 호수를 원래의 산성으로 되돌려야 한다.',0,['valve']]],()=>{addNote('o_pipe');mix(MIXES.acidia())});
  },
  hub(){SFX('hub');say([['','기술 허브의 센서판이 대륙의 균형을 보여 준다.'],['',`센서 값: ${balText()}. pH나 이온 수 같은 측정값이 전기 신호로 바뀌어 화면에 표시된다.`]])},
  depot(){TALK.mira()},
  kpipe(){
    if(S.q.k>=3)return say([['','잠가 둔 유입관.',0,['cold']]]);
    say([['','산성 폐수가 운하로 흘러들고 있다. 노란 기체가 피어오른다.',0,['pipe']],['','밸브를 잠갔다. 이제 운하를 원래의 염기성으로 되돌리자.',0,['valve']]],()=>{if(S.q.k<1)S.q.k=1;mix(MIXES.alkaria())});
  },
  mhouse(){SFX('knock','c');say([['','지시약 병이 빼곡한 마스터의 집. 마스터 이리스는 집 앞에 나와 있다.']])},
  garden(){
    if(!S.garden)return say([['','울타리가 잠겨 있다. 지시약 마스터의 추천서가 있어야 들어갈 수 있다.',0,['lock']]]);
    if(S.gday===S.day)return say([['','오늘 몫의 지시약은 이미 받았다. 내일 다시 오자.',0,['leaf']]]);
    S.gday=S.day;S.inv.btb++;S.inv.phe++;S.inv.mo++;say([['','지시약 정원에서 BTB 용액, 페놀프탈레인 용액, 메틸 오렌지 용액을 하나씩 얻었다.',0,['got','glass']]]);
  },
  kitchen(){S.met.cook=1;TALK.cook()},
  litmus(){
    if(S.q.c<2)return say([['','종이 잎이 모두 떨어져 있다. 붉은 잎과 푸른 잎… 리트머스 종이다. 숲의 물줄기가 망가진 탓일까.',0,['leaf']]]);
    if(S.litDay!==S.day){S.litDay=S.day;S.inv.lit++;return say([['','붉은 종이 잎과 푸른 종이 잎이 바람에 흔들린다. 리트머스 종이 한 장을 땄다.',0,['got','leaf']]])}
    say([['','리트머스 나무. 오늘은 이미 한 장 땄다.',0,['leaf']]]);
  },
  clock(){SFX('clock');TALK.clockk()},
  factory(){SFX(S.q.t>=2?'steam':'cold');say([['',S.q.t>=2?'공장 굴뚝에서 증기가 피어오른다.':'멈춰 선 공장. 기계에 먼지가 쌓였다.']])}
};
const WACT={
  alake(){lakeAct()},ariver(){lakeAct()},
  amurk(){SFX(S.q.a1>=3?'gravel':'dip');say(S.q.a1>=3?[['','말라붙은 물길. 유입관을 잠근 뒤로 물이 흐르지 않는다.']]:[['','뿌옇고 미끈거리는 물줄기가 동쪽에서 흘러와 호수로 들어간다.'],['',S.q.a1>=1?'물줄기를 거슬러 올라가 보자. 동쪽 절벽 뒤에서 흘러오는 것 같다.':'호숫가 마을 이장에게 사정을 물어보자.']])},
  nW(){examine('nriver')},
  nE(){if(S.q.n>=3)return examine('nriver');
    say([['','말라붙은 강바닥에 흰 가루가 하얗게 남아 있다. 맛을 보니… 짜다. 소금이다.',0,['gravel']],['me','물이 증발하고 소금만 남았구나. 이 강은 산과 염기가 중화되어 생긴 소금물(염이 녹은 물)이었던 거야.']],()=>addNote('o_salt'))},
  kcanal(){SFX('dip');say([['',S.q.k>=3?'옅은 연둣빛 염기성 운하. 미끈한 물이 조용히 흐른다.':'운하가 누렇게 탁하고 코를 찌르는 냄새가 난다. 가까이 가면 위험하다.']])},
  cphe(){river('phe')},cmo(){river('mo')},
  tcanal(){SFX('dip');say([['','기름이 떠 있는 어두운 운하. 공장 폐열로 미지근하다.']])}
};
function lakeAct(){
  if(S.q.a1>=3)return say([['','맑은 청록빛 산성 호수. 원래의 모습을 되찾았다.',0,['dip']]]);
  if(S.q.a1===0)return say([['','물이 뿌옇고 흰 앙금이 떠다닌다. 호숫가 마을 이장에게 사정을 물어보자.',0,['dip']]]);
  if(S.q.a1>=2)return say([['','이미 확인했다. 호수는 원래의 산성이 아니다. 뿌연 물줄기가 동쪽에서 흘러든다.',0,['dip']]]);
  lakeTest();
}

/* =========================================================
   지시약 시험 (물질 조사 · 호수 조사)
   ========================================================= */
function testUI({head,ph,strong,q,onRight,snd='vial'}){
  openModal(head+`<p class="q">어떤 지시약을 써 볼까?</p><div class="ctrl sm" id="inds"></div><div id="res" class="rack">${tubeCell(null,null,"시료")}</div>
  <p class="q">${q||'이 물질의 액성은?'}</p><div class="ctrl" id="ans">${ALLPH.map(p=>`<button data-p="${p}">${PH[p]}</button>`).join('')}</div><div id="fb" class="fb" hidden></div>`,true,'',snd);
  let tests=0,poss=ALLPH.slice(),done=false;
  const inds=()=>{
    $('inds').innerHTML=INDS.map(k=>`<button data-k="${k}" ${S.inv[k]&&!done?'':'disabled'}>${ISH[k]} (${S.inv[k]})</button>`).join('');
    $('inds').querySelectorAll('button').forEach(b=>b.onclick=()=>{
      const k=b.dataset.k;S.inv[k]--;tests++;const r=indResult(k,ph,strong);poss=poss.filter(p=>r.set.includes(p));
      dropFx(r);$('res').insertAdjacentHTML('beforeend',tubeCell(k,r,tubeTxt(k,r)));$('fb').hidden=true;inds();hudKey='';
    });
    if(!INDS.some(k=>S.inv[k])&&!tests)$('res').innerHTML='<p class="cap">지시약이 하나도 없다. 크로마의 지시약 정원, 밤의 상인, 마을 사람들의 부탁으로 얻을 수 있다.</p>';
  };
  inds();
  $('ans').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const fb=$('fb'),p=b.dataset.p;fb.hidden=false;
    if(!tests){mark(fb,0);fb.innerHTML='먼저 지시약을 써 보자.';return}
    if(poss.length>1){
      if(!poss.includes(p)){mark(fb,0);fb.innerHTML='<b>지시약 색과 맞지 않아.</b> 결과를 다시 봐.';return}
      const why=poss.join()==='acid,neutral'?'페놀프탈레인 용액은 산성과 중성에서 모두 무색이야.':poss.join()==='neutral,base'?'메틸 오렌지 용액은 중성과 염기성에서 모두 노란색이야.':'';
      mark(fb,0);fb.innerHTML=`<b>아직 확신할 수 없어.</b> 지금까지의 결과로는 ${poss.map(x=>PH[x]).join(' 또는 ')} 모두 가능해. ${why} 다른 지시약으로도 확인해 보자.`;return}
    if(p!==poss[0]){mark(fb,0);fb.innerHTML='<b>지시약 색과 맞지 않아.</b> 결과를 다시 봐.';return}
    done=true;mark(fb,1,'good');onRight(fb);
    document.querySelectorAll('#ans button,#inds button').forEach(x=>x.disabled=true);
  });
}
function examine(sid){
  const s=SUBS[sid],snd=sid==='nriver'?'dip':'vial',head=`<h2>${s.n}</h2><p class="cap">${ZONES[s.z].name} · ${s.d}</p>`;
  if(S.dex[sid])return openModal(head+`<p>도감 기록: ${badge(s.ph)}</p>`,true,'',snd);
  if(S.role==='eng'){register(sid);return openModal(head+`<p>증기기관사의 눈: 한눈에 알 수 있다. 이 물질은 ${badge(s.ph)}이다.</p><p class="cap">도감에 기록하고 정보 쪽지를 얻었다 (${dexCount()}/${NSUB}).</p>`,true,'','')}
  testUI({head,snd,ph:s.ph,strong:s.strong,onRight:fb=>{register(sid);fb.innerHTML=`<b>정답!</b> 도감에 ${badge(s.ph)}으로 기록했다 (${dexCount()}/${NSUB}). 정보 쪽지도 한 장 생겼다.`}});
}
function lakeTest(){
  const head=`<h2>아시디아 호수</h2><p class="cap">원래는 산성이라 BTB 용액을 넣으면 노란색이 나와야 하는 호수. 지금은 물이 뿌옇고 흰 앙금이 떠다닌다.</p>`;
  const done=()=>{S.q.a1=2;addNote('o_lake')};
  if(S.role==='eng'){done();return openModal(head+`<p>증기기관사의 눈: 이 물은 지금 ${badge(S.aState)}이다. 원래의 산성이 아니다!</p><p class="cap">염기성 물질이 흘러들어 원래 있던 산을 중화해 버린 것 같다. 탁한 물줄기를 거슬러 올라가 보자.</p>`,true,'','dip')}
  testUI({head,snd:'dip',ph:S.aState,q:'호수는 지금 어떤 액성일까?',onRight:fb=>{done();fb.innerHTML=`<b>맞아.</b> 지금 호수는 ${badge(S.aState)}이야. 원래 산성이어야 할 호수에 염기성 물질이 흘러들어 산이 중화된 거야. 동쪽에서 흘러드는 탁한 물줄기를 거슬러 올라가 보자.`}});
}

/* =========================================================
   밤의 상인과의 거래
   ========================================================= */
function trade(){
  const render=(msg)=>{
    const left=S.notes.filter(id=>!S.sold.includes(id));
    openModal(`<h2>밤의 상인과의 거래</h2>
    <p class="cap">신뢰 ${S.trust} · ${S.key?'쪽지 한 장을 팔면 지시약 하나를 준다.':'신뢰 5가 되면 균형의 탑 카드키를 넘겨준다. 거짓 소문을 팔면 신뢰가 2 떨어진다.'}</p>
    ${left.length?`<ul class="list">${left.map(id=>{const inf=noteInfo(id);return `<li><span><span class="cap">[${inf.src}]</span> ${noteText(id)}</span><button data-n="${id}">팔기</button></li>`}).join('')}</ul>`:'<p class="cap">팔 수 있는 쪽지가 없다. 물질을 조사하거나 사람들의 이야기를 듣고 오자.</p>'}
    ${msg||''}
    ${!S.key?`<div class="ctrl"><button id="buy" class="main" ${S.trust>=5?'':'disabled'}>카드키와 교환 (신뢰 5)</button></div>`:''}`,true,'',msg?'':'page');
    $('panel').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.n,inf=noteInfo(id);S.sold.push(id);SFX('sell',inf.truth);
      if(inf.truth){S.trust+=inf.val;let gift='';if(S.key){const k=['btb','mo','lit','phe'][rnd(4)];S.inv[k]++;SFX('got','glass');gift=` 값으로 ${IND[k]} 하나를 받았다.`}
        render(`<div class="fb good"><b>좋은 정보야.</b> 신뢰 +${inf.val}.${gift}</div>`)}
      else{S.trust=Math.max(0,S.trust-2);render(`<div class="fb bad"><b>“${inf.why}”</b> 신뢰 −2.</div>`)}
    });
    if($('buy'))$('buy').onclick=()=>{S.key=true;S.trust-=5;closeModal();say([['merchant','흐흐, 이만하면 값으로 충분하지. 균형의 탑 중화 구역 카드키다. 잃어버리지 말라고.'],['','균형의 탑 카드키를 얻었다.',0,['got','key']]])};
  };
  render();
}

/* =========================================================
   마스터의 잃어버린 지시약 (라벨 없는 병 구분)
   ========================================================= */
function bottles(){
  if(!S.bottles)S.bottles=shuffle(['btb','phe','mo']);
  const sol=[['acid','묽은 염산'],['neutral','소금물'],['base','비눗물']],nm={btb:'BTB 용액',phe:'페놀프탈레인 용액',mo:'메틸 오렌지 용액'};
  const seen={};
  openModal(`<h2>마스터의 잃어버린 지시약</h2><p class="cap">병 A, B, C를 시험관 세 개(산성·중성·염기성)에 하나씩 떨어뜨려 색을 보고, 어떤 지시약인지 라벨을 붙이자.</p>
  <div class="grid3"><span></span>${sol.map(([p,n])=>`<span class="h">${n}<br>${badge(p)}</span>`).join('')}
  ${'ABC'.split('').map((L,i)=>`<b>병 ${L}</b>${sol.map(([p])=>`<div class="tube" id="t${i}${p}"><button data-i="${i}" data-p="${p}">떨어뜨리기</button></div>`).join('')}`).join('')}</div>
  <p class="q">라벨 붙이기</p>
  <div class="ctrl sm">${'ABC'.split('').map((L,i)=>`<label>병 ${L} <select id="s${i}"><option value="">고르기</option>${Object.entries(nm).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`).join('')}</div>
  <div class="ctrl"><button id="chk" class="main">라벨 확정</button></div><div id="fb" class="fb" hidden></div>`,true,'','vial');
  $('panel').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,p=b.dataset.p,r=indResult(S.bottles[i],p);seen[i+p]=1;
    dropFx(r);$('t'+i+p).innerHTML=`${tubeSvg(S.bottles[i],r,1)}<span>${r.t.split('→ ')[1].replace(' (변화 없음)','')}</span>`});
  $('chk').onclick=()=>{
    const fb=$('fb'),pick=[0,1,2].map(i=>$('s'+i).value);fb.hidden=false;
    if(pick.some(v=>!v)){mark(fb,0);fb.innerHTML='세 병 모두 라벨을 골라 줘.';return}
    if(new Set(pick).size<3){mark(fb,0);fb.innerHTML='같은 라벨을 두 번 붙였어. 세 병은 모두 다른 지시약이야.';return}
    const wrong=pick.map((v,i)=>v!==S.bottles[i]?'ABC'[i]:'').filter(Boolean);
    if(wrong.length){mark(fb,0);fb.innerHTML=`<b>병 ${wrong.join(', ')}의 라벨이 틀렸어.</b> 세 시험관의 색을 모두 비교해 봐. 산성과 중성에서 색이 같은 지시약, 중성과 염기성에서 색이 같은 지시약이 있어.`;return}
    S.q.m=2;const wasGarden=S.garden;S.garden=true;S.inv.mo+=2;S.inv.btb+=1;addNote('o_bottle');
    mark(fb,1,'good');fb.innerHTML=`<b>완벽해!</b> BTB는 세 액성의 색이 모두 다르고, 페놀프탈레인은 염기성에서만, 메틸 오렌지는 산성에서만 색이 변해. 그래서 페놀프탈레인이나 메틸 오렌지 하나만으로는 세 액성을 다 구분할 수 없지.<button id="go" class="main">완료 ▶︎</button>`;
    $('panel').querySelectorAll('[data-i],#chk,select').forEach(x=>x.disabled=true);
    $('go').onclick=()=>{closeModal();letterCheck();say([['iris',wasGarden?'역시 내 견습공이야. 메틸 오렌지 두 병을 더 줄게.':'고마워! 보답으로 추천서를 써 줄게. 서쪽 시냇물 건너편 지시약 정원에 보여 주면 하루에 한 번 지시약을 받을 수 있단다.'],...(wasGarden?[]:[['','마스터의 추천서를 받았다.',0,['got','leaf']]]),['iris','그리고… 부탁이 하나 더 있단다. 다시 말을 걸어 주렴.']])};
  };
}

/* =========================================================
   요리사의 실험 (붉은 양배추즙)
   ========================================================= */
function cabbage(){
  const items=shuffle([['레몬즙','acid'],['베이킹 소다 물','base'],['설탕물','neutral']]);const got={};
  openModal(`<h2>요리사의 실험 · 붉은 양배추즙</h2><p class="cap">재료마다 양배추즙을 떨어뜨리고 색을 보고 액성을 맞히자.</p>
  ${items.map(([n],i)=>`<h3>${n}</h3><div class="ctrl sm"><button data-c="${i}">양배추즙 떨어뜨리기</button><span id="cr${i}" class="res"></span></div><div class="ctrl sm" id="ca${i}">${ALLPH.map(p=>`<button data-a="${i}" data-p="${p}" disabled>${PH[p]}</button>`).join('')}</div>`).join('')}
  <div id="fb" class="fb" hidden></div>`,true,'','vial');
  $('panel').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const i=+b.dataset.c,r=indResult('cab',items[i][1]);dropFx(r);$('cr'+i).innerHTML=`<div>${tubeSvg('cab',r)}<span>${r.t}</span></div>`;b.disabled=true;$('ca'+i).querySelectorAll('button').forEach(x=>x.disabled=false)});
  $('panel').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const i=+b.dataset.a,fb=$('fb');fb.hidden=false;
    if(b.dataset.p!==items[i][1]){mark(fb,0);fb.innerHTML=`<b>${items[i][0]}</b>: 양배추즙 색을 다시 봐. 붉은색은 산성, 보라색은 중성, 초록색은 염기성이야.`;return}
    got[i]=1;$('ca'+i).querySelectorAll('button').forEach(x=>x.disabled=true);b.classList.add('main');
    if(Object.keys(got).length<3){mark(fb,1);fb.innerHTML=`<b>${items[i][0]}</b>${eun(items[i][0])} ${badge(items[i][1])}! 남은 재료도 맞혀 보자.`;return}
    S.q.s3=2;S.inv.cab+=3;mark(fb,1,'good');fb.innerHTML='<b>실험 성공!</b> 양배추즙만으로 세 액성을 모두 구분했어. 포포가 남은 양배추즙 3병을 줬다.<button id="go" class="main">완료 ▶︎</button>';
    $('go').onclick=closeModal;
  });
}

/* =========================================================
   크로마 · 색이 변한 폭포와 강
   ========================================================= */
const RIV={
  mo:{n:'메틸 오렌지 폭포',sw:[['#e0552c','지금: 붉은색']],was:'원래: 노란색',ans:'acid',note:'o_mo',
    fix:[['염기를 조금씩 넣으며 노란색으로 돌아오는지 본다',1],['산을 더 넣는다',0,'산을 더 넣으면 더 붉어질 뿐이야.'],['물을 조금 퍼낸다',0,'퍼낸다고 섞여 든 산이 사라지지는 않아.']],
    ok:'메틸 오렌지는 산성에서만 붉어져. 염기를 조금씩 넣어 산을 중화하니 다시 노란색이 됐다.'},
  phe:{n:'페놀프탈레인 강',sw:[['','상류: 무색'],['#e0407a','하류: 붉은색']],was:'원래: 무색',ans:'base',note:'o_phe',
    fix:[['붉은색이 사라질 때까지 산을 마구 붓는다',0,'페놀프탈레인은 산성에서도 무색이야. 무색이 됐다고 중성인 게 아니라 산을 너무 많이 넣었을 수도 있어!'],['산을 조금씩 넣고 BTB로 초록색(중성)인지 확인한다',1],['염기를 더 넣는다',0,'더 붉어질 뿐이야.']],
    ok:'산을 조금씩 넣으며 BTB로 확인하니, 붉은색이 사라지고 BTB도 초록색인 지점에서 멈출 수 있었다.'}
};
function river(k){
  const R=RIV[k];
  if(S.rv[k])return say([['',`${R.n}. ${k==='mo'?'노란 물이 쏟아져 내린다.':'맑고 투명한 강이 흐른다.'}`,0,['dip']]]);
  if(S.q.c<1)return say([['',`${R.n}. 물빛이 이상하다.`,0,['dip']],['','크로마의 지시약 마스터 이리스에게 물어보자.']]);
  openModal(`<h2>${R.n}</h2><p class="cap">이 물줄기는 그 자체가 지시약이다. ${R.was}</p>
  ${riverArt(k)}<div class="res rr">${R.sw.map(([c,t])=>`<div>${swatch(c)}<span>${t}</span></div>`).join('')}</div>
  <p class="q">무엇이 섞여 들었을까?</p><div class="ctrl" id="q1">${[['acid','산성 물질'],['base','염기성 물질']].map(([v,t])=>`<button data-v="${v}">${t}</button>`).join('')}</div>
  <div id="q2wrap" hidden><p class="q">어떻게 되돌릴까?</p><div class="ctrl" id="q2">${R.fix.map(([t],i)=>`<button data-f="${i}">${t}</button>`).join('')}</div></div><div id="fb" class="fb" hidden></div>`,true,'','dip');
  $('q1').querySelectorAll('button').forEach(b=>b.onclick=()=>{const fb=$('fb');fb.hidden=false;
    if(b.dataset.v!==R.ans){mark(fb,0);fb.innerHTML='<b>색을 다시 읽어 봐.</b> 원래 색과 지금 색을 비교하면 어느 쪽 물질이 들어왔는지 알 수 있어.';return}
    addNote(R.note);mark(fb,1);fb.innerHTML='<b>맞아.</b> 색이 그렇게 말해 주고 있어. 이제 되돌릴 방법을 고르자.';$('q1').querySelectorAll('button').forEach(x=>x.disabled=true);$('q2wrap').hidden=false});
  $('q2').querySelectorAll('button').forEach(b=>b.onclick=()=>{const fb=$('fb'),f=R.fix[+b.dataset.f];fb.hidden=false;
    if(!f[1]){worsen(1,'잘못된 처치 · 대륙 균형 악화');mark(fb,0);fb.innerHTML=`<b>앗.</b> ${f[2]}`;return}
    S.rv[k]=1;mark(fb,1,'good');$('panel').querySelector('.rv').classList.add('ok');fb.innerHTML=`<b>성공!</b> ${R.ok} (${[S.rv.mo,S.rv.phe].filter(Boolean).length}/2)<button id="go" class="main">완료 ▶︎</button>`;
    $('q2').querySelectorAll('button').forEach(x=>x.disabled=true);$('go').onclick=()=>{closeModal();if(S.rv.mo&&S.rv.phe)toast('폭포와 강을 모두 되돌렸다 · 이리스에게 알리자')}});
}

/* =========================================================
   협동 · 봉인된 지하 수로
   ========================================================= */
function coop(){
  if(!S.coGlyph)S.coGlyph=shuffle(['acid','base','neutral']);
  const G=S.coGlyph,read={};
  const pool=shuffle(['vinegar','soap','sugar','brine','cola','lime','fountain','bsoda'].map(id=>({id,ph:SUBS[id].ph})));
  const valves=[pool.find(v=>v.ph==='neutral'),pool.find(v=>v.ph==='acid'),pool.find(v=>v.ph==='base')];shuffle(valves);
  openModal(`<h2>봉인된 지하 수로</h2><p class="cap">① 카드키 확인 완료. 문이 열리자 벽면에 정체 모를 용액으로 그린 문양 세 개가 보인다.</p>
  <p class="q">② 문양의 액성을 읽어 비밀번호를 맞추자</p>
  ${[0,1,2].map(i=>`<div class="ctrl sm"><b style="align-self:center">문양 ${i+1}</b>${S.role==='eng'?`<button data-g="${i}" data-k="eye">증기기관사의 눈</button>`:INDS.map(k=>`<button data-g="${i}" data-k="${k}" ${S.inv[k]?'':'disabled'}>${ISH[k]} (${S.inv[k]})</button>`).join('')}<span id="g${i}" class="res"></span></div>`).join('')}
  <div class="ctrl sm">${[0,1,2].map(i=>`<label>${i+1}번 <select id="pw${i}"><option value="">?</option>${ALLPH.map(p=>`<option value="${p}">${PH[p]}</option>`).join('')}</select></label>`).join('')}<button id="pwok" class="main">비밀번호 입력</button></div>
  <div id="vwrap" hidden><p class="q">③ 중성 물질이 흐르는 관의 밸브를 열어라</p><div class="ctrl">${valves.map((v,i)=>`<button data-v="${i}">${SUBS[v.id].n.replace(/ \(.+\)/,'')} 관 ${S.dex[v.id]?badge(v.ph):'<span class="cap">(도감 미등록)</span>'}</button>`).join('')}</div></div>
  <div id="fb" class="fb" hidden></div>`,true,'','card');
  $('panel').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const i=+b.dataset.g,k=b.dataset.k;
    if(k==='eye'){$('g'+i).innerHTML=`<div>${badge(G[i])}</div>`;return}
    S.inv[k]--;$('panel').querySelectorAll(`[data-g][data-k=${k}]`).forEach(x=>{x.textContent=`${ISH[k]} (${S.inv[k]})`;x.disabled=!S.inv[k]});hudKey='';const r=indResult(k,G[i]);dropFx(r);$('g'+i).insertAdjacentHTML('beforeend',`<div>${r.sw.map(swatch).join('')}<span>${r.t}</span></div>`)});
  $('pwok').onclick=()=>{const fb=$('fb');fb.hidden=false;const pw=[0,1,2].map(i=>$('pw'+i).value);
    if(pw.some((v,i)=>v!==G[i])){mark(fb,0,'lock');fb.innerHTML='<b>철컥… 문이 꿈쩍도 하지 않는다.</b> 문양의 색을 지시약으로 다시 확인해 보자. 한 가지 지시약만으로는 확신할 수 없을 수도 있어.';return}
    mark(fb,1,'open');fb.innerHTML='<b>비밀번호가 맞았다!</b> 안쪽 문이 열리고 관 세 개가 보인다.';$('vwrap').hidden=false;$('pwok').disabled=true};
  $('panel').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const fb=$('fb'),v=valves[+b.dataset.v];fb.hidden=false;
    if(v.ph!=='neutral'){worsen(1,'잘못된 밸브 · 대륙 균형 악화');mark(fb,0,'flow');fb.innerHTML=`<b>콸콸콸… ${PH[v.ph]} 물이 쏟아진다!</b> 서둘러 밸브를 닫았다. 물질의 액성을 도감으로 확인하고 다시 골라 보자.`;return}
    S.q.co=2;INDS.forEach(k=>S.inv[k]++);S.trust+=3;mark(fb,1,'flow');SFX('good',1);
    fb.innerHTML='<b>맑은 물이 수로로 흘러간다!</b> 카드키(기술공), 지시약(견습공), 액성 지식(증기기관사)이 모두 필요한 문이었다. 수로 안쪽 상자에서 지시약 세트를 찾았다. 밤의 상인의 신뢰도 +3.<button id="go" class="main">완료 ▶︎</button>';
    $('vwrap').querySelectorAll('button').forEach(x=>x.disabled=true);$('go').onclick=closeModal});
}

/* =========================================================
   중화 퍼즐
   ========================================================= */
const RG={hcl1:{label:'묽은 염산 · H⁺ 1개',ion:'h',n:1,c:'cl',cn:1},hcl2:{label:'진한 염산 · H⁺ 2개',ion:'h',n:2,c:'cl',cn:2},hcl3:{label:'진한 염산 · H⁺ 3개',ion:'h',n:3,c:'cl',cn:3},
  na1:{label:'묽은 NaOH · OH⁻ 1개',ion:'oh',n:1,c:'na',cn:1},na3:{label:'진한 NaOH · OH⁻ 3개',ion:'oh',n:3,c:'na',cn:3},ca:{label:'Ca(OH)₂ · OH⁻ 2개',ion:'oh',n:2,c:'ca',cn:1},
  aq:{label:'아시디아 수로 열기 · H⁺ 2개',ion:'h',n:2,c:'cl',cn:2},kq:{label:'알칼리아 수로 열기 · OH⁻ 3개',ion:'oh',n:3,c:'na',cn:3}};
const MIXES={
  acidia:()=>({th:'a',title:'아시디아 호수 · 수질 조절 탱크',goal:'a',pl:'호수',min:3,max:5,start:S.aState==='base'?{oh:3,na:3}:{na:2,cl:2,w:2},reag:[RG.hcl1,RG.hcl2],
    text:'목표: 호수를 원래의 산성 범위(H⁺ 3~5개, OH⁻ 0개)로 되돌리기. 중성이 목표가 아니다!',
    log:S.aState==='base'?'호수 물 시료: 흘러든 NaOH 때문에 OH⁻ 3개와 Na⁺ 3개가 있다.':'호수 물 시료: 흘러든 염기가 원래 있던 산을 모두 중화해 중성이 됐다 (Na⁺ 2개, Cl⁻ 2개, 물 2개).',
    done:()=>{S.q.a1=3;say([['elder','호수가 원래의 청록빛으로 돌아왔어! 들어온 OH⁻만큼 중화하고, 산성 범위만큼 H⁺를 남긴 거로군.'],['elder','모든 물이 중성일 필요는 없다네. 우리 호수의 생물들은 산성 물에 맞춰 살아왔거든.'],['elder','호수가 맑아지니 바닥에서 이런 게 떠올랐네. 균형의 파편일세. 그대가 가져가게.',0,['got','glass']]],()=>grantShard('a'),{0:'shore',1:'lake',2:0})}}),
  alkaria:()=>({th:'k',title:'알칼리아 락스 운하 · 시료 탱크',goal:'b',pl:'운하',min:2,max:4,start:{h:2,cl:2},reag:[RG.na1,RG.ca],
    text:'목표: 운하를 원래의 염기성 범위(OH⁻ 2~4개, H⁺ 0개)로 되돌리기',log:'운하 물 시료: 흘러든 염산 때문에 H⁺ 2개와 Cl⁻ 2개가 있다.',
    done:()=>{S.q.k=3;calm(2);S.bot.h++;say([['albe','운하가 원래의 염기성으로 돌아왔어! 노란 안개도 걷히고 있어.'],['albe','폐수에서 거른 산을 묽혀 담은 병이야. 대륙이 염기성으로 기울면 써. 그리고 꼭 기억해. 락스와 산은 절대 섞으면 안 돼.',0,['got','glass']]],0,{0:'gas',1:0})}}),
  sluice:()=>({th:'n',title:'뉴트랄리스 합류 수문',goal:'n',wmin:6,start:{},reag:[RG.aq,RG.kq],
    text:'목표: 물(H₂O)이 6개 이상 생기면서 H⁺와 OH⁻가 남지 않도록(중성) 두 수로를 여는 횟수 정하기',log:'수문이 비어 있다.',
    done:()=>{S.q.n=3;calm(2);gift({btb:1,phe:1});say([['orten','강이 다시 흐른다! 아시디아 수로 3번(H⁺ 6개), 알칼리아 수로 2번(OH⁻ 6개).'],['orten','여는 횟수가 같아야 하는 게 아니라, H⁺와 OH⁻의 개수가 1 : 1이어야 했던 거야.'],['','다리 위의 바리케이드가 치워졌다. 두 연합 단장이 머쓱하게 웃으며 손을 맞잡았다.'],['orten','고마워. 물을 살필 때 쓰던 BTB 용액과 페놀프탈레인 용액이야. 가져가.',0,['got','glass']]],0,{0:'river',2:'bridge',3:0})}}),
  thermion:()=>({th:'t',title:'테르미온 반응로 · 반응 탱크',goal:'n',start:{h:6,cl:6},reag:[RG.na1,RG.na3],thermo:true,
    text:'목표: H⁺와 OH⁻를 1 : 1로 맞춰 완전 중화하기 (온도가 가장 높아지는 순간)',log:'반응 탱크: 염산이 채워져 있다 (H⁺ 6개, Cl⁻ 6개).',
    done:()=>{S.q.h=2;calm(2);gift({btb:1,mo:1});say([['heron','온도가 최고점이야! 중화열로 예비 터빈이 돈다!'],['heron','H⁺와 OH⁻가 정확히 1 : 1로 만날 때 열이 가장 많이 나와. 고맙네, 이 지시약들을 가져가게.',0,['got','glass']],
      ['heron',S.q.t>=2?'예비 탱크까지 살아났으니 이제 불이 꺼질 걱정은 없겠어.':'하지만 예비 탱크 하나로는 도시 전체를 못 돌려. 발전소 본체도 켜야 해. 역 앞의 기관사 모터가 온도계를 가지고 있으니 찾아가 봐.']],0,{0:'react',1:0})}}),
  tower:()=>{const I=S.I;return {th:'z',title:'균형의 탑 · 대륙 균형 장치',goal:'n',start:I>0?{h:I,cl:I}:{oh:-I,na:-I},reag:I>0?[RG.na1,RG.na3]:[RG.hcl1,RG.hcl3],thermo:true,
    text:'목표: 각 왕국의 액성은 그대로 두고, 대륙 전체의 H⁺와 OH⁻를 1 : 1로 맞추기',log:`대륙 전체의 균형: ${balText()}`,
    done:()=>{towerOn();say([['boss','…모든 것을 같게 만들지 않아도 전체의 균형은 맞출 수 있는 거였나.'],['','백색의 수장은 투구를 벗고, 말없이 탑을 떠났다.']],ending)}}}
};
let M,MC;
function mix(cfg,again){
  MC=cfg;M=Object.assign({h:0,oh:0,cl:0,na:0,ca:0,w:0,temp:20},cfg.start);M.log=cfg.log;
  const n0=Math.max(M.h,M.oh,6);MC.span=Math.max(15,1.6*n0+10);
  const at=x=>({x,h:M.h,oh:M.oh,cl:M.cl,na:M.na,ca:M.ca,w:M.w,temp:M.temp});M.at=at;M.hist=[at(0)];M.from=0;M.mark=0;M.react=M.h||M.oh;
  MC.keys=IONK.filter(k=>k==='h'||k==='oh'||k==='w'||M[k]||cfg.reag.some(r=>r.c===k));MC.two=cfg.reag[0].ion!==cfg.reag[1].ion;
  openModal(`<h2>${cfg.title}</h2><p class="cap">${cfg.text}</p>
  <div class="labw"><div><div id="tank" class="tank"><canvas id="labc" aria-hidden="true"></canvas><span id="btb" class="btb"></span></div>
  <p id="tlog" class="cap" role="status"></p>
  <div class="ctrl sm">${cfg.reag.map((r,i)=>`<button data-r="${i}" class="main">${r.label.replace(/ (\d개)$/,"\u00a0$1")}</button>`).join('')}</div></div>
  <div class="labr"><div id="bars" class="bars"></div><figure id="g1" class="gr"></figure>${cfg.thermo?'<figure id="g2" class="gr"></figure>':''}</div></div>
  ${S.role==='tech'?'<p id="calc" class="note"></p>':''}
  <div class="ctrl"><button id="drain">처음부터</button><button id="spec" aria-pressed="false">구경꾼 이온 흐리게</button><button id="open" class="main">결과 확정</button></div><div id="fb" class="fb" hidden></div>`,true,'lab',again?'':'lab');
  LB=new Lab($('labc'),cfg,M,showCount);
  if(MC.wmin)LB.rgC=[[104,196,184],[120,170,232]];
  $('panel').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>addR(cfg.reag[+b.dataset.r],+b.dataset.r));
  $('spec').onclick=()=>{const v=LB.fade?0:1;LB.fade=v;$('spec').setAttribute('aria-pressed',!!v);if(RM.matches)LB.draw()};
  $('drain').onclick=()=>{SFX('drain');mix(cfg,1)};$('open').onclick=judge;renderMix();
}
// 하나씩 넣는다고 보고 세면 그래프가 중화점에서 정확히 꺾인다
function addR(r,i){
  const x0=M.hist[M.hist.length-1].x,ca=M.ca;let made=0;M.from=x0;
  for(let n=1;n<=r.n;n++){
    M[r.ion]++;M[r.c]+=r.cn/r.n;
    if(M.h&&M.oh){M.h--;M.oh--;M.w++;made++;M.temp+=1.6}else M.temp=Math.max(20,M.temp-.4);
    const x=x0+(MC.two?n/r.n:n);M.hist.push(M.at(x));if(M.react&&!MC.two&&!M.mark&&!M.h&&!M.oh)M.mark=x;
  }
  M[r.c]=Math.round(M[r.c]);
  M.log=`${r.label.split(' · ')[0]} → 물 ${made}개 생성.`+(M.h?` 남은 H⁺ ${M.h}개.`:M.oh?` 남은 OH⁻ ${M.oh}개.`:' H⁺와 OH⁻가 모두 사라졌다.')+(MC.thermo?` 온도 ${M.temp.toFixed(1)}°C.`:'');
  LB.goal=M.temp;LB.add(i,r);SFX(MC.two?'gate':'pour');if(RM.matches)LB.settle();
  $('fb').hidden=true;renderMix();
}
// 탱크 안에서 실제로 반응한 만큼만 막대와 BTB 색 이름이 바뀐다
function showCount(V){
  if(!$('bars'))return;
  const st=V.h>V.oh?'acid':V.oh>V.h?'base':'neutral';
  $('btb').textContent='BTB '+{acid:'노란색 · 산성',neutral:'초록색 · 중성',base:'파란색 · 염기성'}[st];
  const mx=Math.max(8,...MC.keys.map(k=>V[k]));
  if(!$('bars').children.length)$('bars').innerHTML=MC.keys.map(k=>`<div class="bar" data-b="${k}"><span class="ion ${k}">${LBL[k]}</span><i style="--c:${GLINE[k]}"></i><b></b></div>`).join('');
  $('bars').querySelectorAll('.bar').forEach(e=>{const v=V[e.dataset.b],n=e.lastChild;e.children[1].style.setProperty('--w',v/mx);if(n.textContent!==''+v){n.textContent=v}});
}
function renderMix(){
  $('tlog').textContent=M.log;
  const ion=MC.reag[0].ion,n0=M.hist[0],xl=MC.xl||(MC.two?'수로를 연 횟수(번)':`넣은 ${LBL[ion]} 수(개)`),xt=MC.xt||(MC.two?n=>n?`${n}번 열었을 때`:'열기 전':n=>n?`${LBL[ion]} ${n}개 넣었을 때`:'넣기 전'),base={pts:M.hist,from:M.from,xl,xt,mark:M.mark,xu:'개',xmin:Math.max(6,Math.max(n0.h,n0.oh)+2)};
  chart($('g1'),{...base,ttl:MC.two?'H⁺, OH⁻, H₂O 수(개)':'이온 수 변화(개)',keys:MC.two?['h','oh','w']:MC.keys.filter(k=>k!=='w'),hi:Math.max(6,n0.h,n0.oh),h:MC.thermo?158:176});
  if(MC.thermo)chart($('g2'),{...base,ttl:'온도 변화(°C)',keys:['temp'],name:'온도',unit:'°C',color:{temp:'#d99a3c'},lo:20,hi:20+1.6*Math.max(n0.h,n0.oh)+1,h:140});
  if($('calc')){
    let t;
    if(MC.wmin)t=`H⁺는 2개씩, OH⁻는 3개씩 들어온다. 둘이 같아지는 가장 작은 수는 6이니 아시디아 수로 3번, 알칼리아 수로 2번이면 된다. (지금 H⁺ ${M.h} · OH⁻ ${M.oh} · 물 ${M.w})`;
    else if(MC.goal==='n'){const k=M.h?'h':M.oh?'oh':'',o=k==='h'?'oh':'h';t=!k?'지금이 중화점이다.':MC.two||MC.reag[0].ion===o?`${LBL[k]} ${M[k]}개가 남았으니 ${LBL[o]} ${M[k]}개를 더 넣으면 중화점이다.`:`${LBL[k]}가 ${M[k]}개 넘쳤다. 처음부터 다시 하자.`}
    else if(MC.goal==='a'){const lo=M.oh+MC.min-M.h,hi=M.oh+MC.max-M.h;t=hi<0?`H⁺가 너무 많다. 처음부터 다시.`:lo>0?`H⁺를 ${lo}~${hi}개 더 넣으면 목표다 (OH⁻ ${M.oh}개 중화 + 산성 범위만큼 남기기).`:'지금이 목표 범위다.'}
    else{const lo=M.h+MC.min-M.oh,hi=M.h+MC.max-M.oh;t=hi<0?`OH⁻가 너무 많다. 처음부터 다시.`:lo>0?`OH⁻를 ${lo}~${hi}개 더 넣으면 목표다 (H⁺ ${M.h}개 중화 + 염기성 범위만큼 남기기).`:'지금이 목표 범위다.'}
    $('calc').textContent='기술공의 계산 · '+t;
  }
}
function judge(){
  if(LB.busy())LB.settle();
  const fb=$('fb'),show=()=>fb.scrollIntoView({block:'nearest',behavior:RM.matches?'auto':'smooth'}),bad=t=>{mark(fb,0,'bad');fb.innerHTML=t;fb.hidden=false;show()};
  if(MC.goal==='n'){
    const k=M.h?'h':M.oh?'oh':'',st=M.h?'산성':'염기성',co=`BTB ${M.h?'노란색':'파란색'}`;
    if(k)return bad(!MC.two&&MC.reag[0].ion===k?`<b>너무 많이 넣었어!</b> ${LBL[k]}가 ${M[k]}개 남아 ${st}이 됐어 (${co}). 처음부터 다시 해 보자.`:`<b>아직 ${st}이야.</b> ${LBL[k]}가 ${M[k]}개 남았어 (${co}).`);
    if(MC.wmin&&M.w<MC.wmin)return bad(`<b>중성이긴 하지만 물이 ${M.w}개뿐이야.</b> 강이 흐르려면 물이 ${MC.wmin}개 이상 생겨야 해. 두 수로를 더 열어 보자.`);
  }else if(MC.goal==='a'){
    if(M.oh)return bad(`<b>아직 염기성이야.</b> OH⁻ ${M.oh}개를 먼저 중화해야 해.`);
    if(!M.h)return bad(`<b>지금은 중성이야.</b> 하지만 이 ${MC.pl}의 원래 모습은 산성이야. 중성이 목표가 아니야!`);
    if(M.h<MC.min)return bad(`<b>산성이긴 하지만 약해.</b> H⁺가 ${M.h}개뿐이야. 원래 ${MC.pl}는 H⁺ ${MC.min}~${MC.max}개 수준이야.`);
    if(M.h>MC.max)return bad(`<b>너무 강한 산성이야.</b> H⁺가 ${M.h}개야. 원래보다 강한 산성이면 호수 생물이 살 수 없어. 처음부터 다시.`);
  }else{
    if(M.h)return bad(`<b>아직 산성이야.</b> H⁺ ${M.h}개를 먼저 중화해야 해.`);
    if(!M.oh)return bad(`<b>지금은 중성이야.</b> 하지만 이 ${MC.pl}의 원래 모습은 염기성이야. 중성이 목표가 아니야!`);
    if(M.oh<MC.min)return bad(`<b>염기성이긴 하지만 약해.</b> OH⁻가 ${M.oh}개뿐이야. 원래 ${MC.pl}는 OH⁻ ${MC.min}~${MC.max}개 수준이야.`);
    if(M.oh>MC.max)return bad(`<b>너무 강한 염기성이야.</b> OH⁻가 ${M.oh}개야. 처음부터 다시.`);
  }
  const left=['cl','na','ca'].filter(k=>M[k]).map(k=>`${LBL[k]} ${M[k]}개`).join(', ');
  fb.hidden=false;
  fb.innerHTML=`<b>성공!</b> 물 ${M.w}개가 생겼다.${MC.thermo?' 온도가 가장 높아진 지금이 중화점이다(중화열).':''} ${left?`남은 ${left}는 반응하지 않은 구경꾼 이온이다.`:''}<button id="go" class="main">완료 ▶︎</button>`;
  mark(fb,1,'good');if(MC.thermo)SFX('steam');LB.win=LB.t;$('panel').querySelectorAll('.ctrl button:not(#spec)').forEach(b=>b.disabled=true);
  $('go').focus({preventScroll:true});show();$('go').onclick=()=>{closeModal();MC.done()};
}

/* =========================================================
   최종장 · 균형의 탑
   ========================================================= */
function finale(){
  SFX('boss');
  if(!S.bossOn){summon('boss',[2,3,1],[38,32,'down']);S.bossOn=true}
  say([['boss','멈춰라, 균형의 설계자.'],
    ['boss','나는 백색의 수장. 대륙의 모든 갈등은 서로 다르기 때문에 생겼다. 그러니 모든 땅을 pH 7, 중성으로 통일하면 싸울 일도 없지.'],
    ['boss','두 나라에 폐수를 흘려보낸 것도, 지류에 산과 염기를 푼 것도 나다. 어차피 모두 같아질 물이니까.'],
    ['boss','이 장치로 아시디아의 호수도, 알칼리아의 운하도, 크로마의 강도 전부 중성으로 만들 것이다. 너도 동의하겠지?',[
      ['모든 왕국을 중성으로 통일한다',badFuture],
      ['각 왕국의 원래 액성은 지키고, 대륙 전체의 H⁺와 OH⁻만 맞춘다',goodChoice]]]]);
}
function badFuture(){say([['','장치에 모든 왕국을 중성으로 만드는 명령을 넣으려는 순간, 앞으로 벌어질 일이 스쳐 지나간다…',0,['sway']],
  ['','산성 호수에 맞춰 살던 아시디아의 생물들이 사라지고, 염기성 운하로 돌아가던 알칼리아의 공장이 멈춘다. 크로마의 강은 모두 같은 색이 되어 더는 아무것도 알려 주지 않는다.'],
  ['me','이건 균형이 아니라… 모든 걸 똑같이 만드는 거잖아.'],
  ['boss','…다시 묻겠다. 어떻게 할 것이냐?',[['각 왕국의 원래 액성은 지키고, 대륙 전체의 H⁺와 OH⁻만 맞춘다',goodChoice]]]])}
function goodChoice(){say([['boss','서로 다른 채로 공존한다고? …그게 가능하다면 보여 봐라.'],['',`카드키를 꽂자 대륙 균형 장치가 깨어났다. 지금 대륙은 ${balText()} 상태다.`]],
  ()=>{if(S.I===0){towerOn();say([['','장치가 보여 주는 대륙의 H⁺와 OH⁻가 이미 1 : 1이다!'],['boss','…모든 것을 같게 만들지 않아도 전체의 균형은 맞출 수 있는 거였나.']],ending)}else mix(MIXES.tower())},{1:'gem'})}

/* =========================================================
   여관 · 과학 문제
   ========================================================= */
function rest(){
  openModal(`<h2>여관 «저울과 잔»</h2><p>지금은 ${S.day}일차 ${hhmm()}. 얼마나 쉴까?</p><p class="cap">쉬는 동안에도 대륙의 균형은 6시간마다 흔들린다.${S.ev?` 돌발 퀘스트 «${EV[S.ev.k].t}»도 ${evLeft()}시간 뒤에 끝난다.`:''}</p>
  <div class="ctrl"><button id="toNight" class="main">밤까지 쉬기 (20:00)</button><button id="toMorning">다음 날 아침까지 (06:00)</button></div>`,true,'','inn');
  $('toNight').disabled=isNight();
  $('toNight').onclick=()=>{advance(20*60-S.min);closeModal();SFX('night');toast('밤이 되었다 · 밤의 상인이 시장에 나타났다')};
  $('toMorning').onclick=()=>{advance(S.min<6*60?6*60-S.min:1440-S.min+6*60);closeModal();SFX('morning')};
}
/* 과학 문제: 팀 문서의 '과학 문제' 탭을 고르기 문제로 옮겼다 */
const QUIZ=[
  {q:'산과 염기가 만나 물이 만들어지는 반응의 이름은?',o:['중화 반응','연소 반응','앙금 생성 반응'],a:[0],w:'산의 H⁺와 염기의 OH⁻가 만나 물(H₂O)이 되는 반응이 중화 반응이다. 이때 열(중화열)도 난다.'},
  {q:'묽은 염산과 수산화 나트륨 수용액의 반응식이다. 빈칸에 들어갈 염은?<br>HCl + NaOH → (　　) + H₂O',o:['NaCl (염화 나트륨)','Na₂O (산화 나트륨)','HClO (하이포아염소산)'],a:[0],w:'H⁺와 OH⁻가 물이 되고, 남은 Na⁺와 Cl⁻가 짝을 이룬 염이 염화 나트륨이다.'},
  {q:'중화 반응을 이용한 예를 모두 고르면?',o:['속이 쓰릴 때 제산제를 먹는다','생선 비린내를 없애려고 레몬즙을 뿌린다','철로 만든 못이 붉게 녹슨다','산성으로 변한 땅에 석회 가루를 뿌린다'],a:[0,1,3],w:'제산제와 석회는 산을, 레몬즙의 산은 비린내를 내는 염기성 물질을 중화한다. 철이 녹스는 것은 산화 반응이다.'},
  {q:'묽은 염산에 수산화 나트륨 수용액을 넣어 완전히 중화시켰다. 용액에 주로 남아 있는 이온은?',o:['H⁺와 Cl⁻','Na⁺와 OH⁻','Na⁺와 Cl⁻'],a:[2],w:'H⁺와 OH⁻는 모두 물이 되고 구경꾼 이온인 Na⁺와 Cl⁻만 남는다. 그래서 액성은 중성이다.'},
  {q:'BTB 용액을 넣은 묽은 염산에 수산화 나트륨 수용액을 조금씩 넣었다. 초록색을 지나 파란색이 된 용액에 가장 많은 이온은?',o:['H⁺','Cl⁻','Na⁺','OH⁻'],a:[2],w:'H⁺는 초록색(중화점)에서 거의 다 사라졌고, 그 뒤로는 OH⁻가 늘어난다. Na⁺는 넣을 때마다 계속 늘어 Cl⁻와 남은 OH⁻를 합한 만큼 있으니 가장 많다.'}
];
function quiz(i){
  const z=QUIZ[i],many=z.a.length>1,sel=new Set();
  openModal(`<h2>과학 문제 ${i+1}단계</h2><p class="q">${z.q}</p>${many?'<p class="cap">고른 다음 확인을 누르자.</p>':''}
    <div class="ctrl" style="display:grid">${z.o.map((t,k)=>`<button data-z="${k}" aria-pressed="false" style="text-align:left">${t}</button>`).join('')}</div>
    ${many?'<div class="ctrl"><button id="zok" class="main">확인</button></div>':''}<div id="fb" class="fb" hidden></div>`);
  const fb=$('fb'),check=()=>{const ok=sel.size===z.a.length&&z.a.every(k=>sel.has(k));fb.hidden=false;mark(fb,ok,ok&&i===QUIZ.length-1?'good':'');
    if(!ok){fb.innerHTML=many?'<b>아직 아니야.</b> 산과 염기가 만나는 상황인지 하나씩 따져 보자.':'<b>아니야.</b> 어떤 이온이 물이 되고 어떤 이온이 남는지 생각해 보자.';if(!many)sel.clear();return}
    $('panel').querySelectorAll('[data-z],#zok').forEach(b=>b.disabled=true);const end=i===QUIZ.length-1;
    if(end&&!S.quiz){S.quiz=1;INDS.forEach(k=>S.inv[k]++)}
    fb.innerHTML=`<b>정답!</b> ${z.w}<button id="go" class="main">${end?'도감으로':'다음 단계'}</button>`;$('go').onclick=()=>end?(closeModal(),book(),toast('다섯 단계를 모두 풀었다 · 지시약을 하나씩 받았다')):quiz(i+1);$('go').focus({preventScroll:true})};
  $('panel').querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const k=+b.dataset.z;if(many){sel.has(k)?sel.delete(k):sel.add(k);b.setAttribute('aria-pressed',sel.has(k))}else{sel.clear();sel.add(k);check()}});
  if(many)$('zok').onclick=check;
}
/* =========================================================
   시작 · 엔딩
   ========================================================= */
function title(){
  openModal(`<div class="tt"><h1>EQUILIBRIA</h1><p class="ts">무너진 균형</p>
  <p>다섯 왕국을 이어 주던 균형의 탑이 멈췄다. 산과 염기가 제자리를 잃자 호수는 흐려지고, 강은 마르고, 기차는 섰다.</p></div>
  <div class="tr2"><p class="q">누구로 시작할까?</p>
  <div class="roles">${Object.entries(ROLES).map(([k,r],i)=>`<button class="role ${i?'':'main'}" data-role="${k}"><canvas width="280" height="420" data-look="${k}"></canvas><b>${r.name}</b><span>${r.sh}</span><span class="hm">${ZONES[r.home].name}에서 시작</span></button>`).join('')}</div></div>`,false,'ttl');
  $('panel').querySelectorAll('canvas[data-look]').forEach(c=>{const g=c.getContext('2d');g.drawImage(portrait(c.dataset.look,1),66,14,188,282,0,0,280,420)});
  $('panel').querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>start(b.dataset.role));
}
// 처음 이야기: 다섯 왕국을 차례로 보여 준다. 건너뛰기를 누르면 바로 시작한다
const INTRO=[['','다섯 왕국은 저마다 다른 물 위에 세워졌다.'],
  ['','아시디아의 호수는 산성이다. 그래서 산에 잘 녹지 않는 석영으로 성을 쌓았다.'],
  ['','알칼리아의 운하는 염기성이다. 표백제를 만드는 이 도시는 산을 가장 두려워한다.'],
  ['','크로마의 강은 그 자체가 지시약이다. 무엇이 섞여 들었는지 색으로 말해 준다.'],
  ['','테르미온은 산과 염기가 만날 때 나오는 열로 기차를 움직였다.'],
  ['','그 모두를 이어 주던 균형의 탑이, 어느 날 멈췄다.']],INTROC={0:'sky',1:'lake',2:'canal',3:'woods',4:'yard',5:'tower',6:0};
function start(role){
  const r=ROLES[role],keepI=(Math.random()<.5?1:-1)*(3+rnd(3)),lo=4+rnd(2),hi=lo+2+rnd(2),n=Math.random()<.5?3:5;
  clearNotice();Object.assign(S,S0(),{beam:0,role,seen:r.key?['key']:[],I:keepI,inv:{...r.inv},key:r.key,handle:r.handle,garden:r.garden,zone:r.home,aState:Math.random()<.5?'base':'neutral',
    kN:n,kState:n>3?'acid':'neutral',ci:Math.random()<.5?{h:hi,oh:lo}:{h:lo,oh:hi},doors:shuffle(ALLPH.slice())});bagSeen();
  Object.assign(P,{x:r.x,y:r.y,px:r.x*T,py:r.y*T,dir:'down',mv:null,step:0});
  CAM.init=0;P.gy=walkH(P.wx,P.wz);closeModal();SFX('begin');syncWorld();say([...INTRO,...r.hello],()=>zoneTitle(r.home),INTROC,{auto:1,skip:INTRO.length});
}
function ending(){
  say([['','장치가 다시 돌기 시작했다. 대륙의 H⁺와 OH⁻가 1 : 1로 만난다.'],
    ['','아시디아의 호수는 여전히 산성이고, 알칼리아의 운하는 여전히 염기성이다.'],
    ['','서로 달라도, 균형은 맞출 수 있었다.']],endPanel,{0:'gem',1:'lake',2:'final'});
}
function endPanel(){
  S.beam=40;SFX('fin');
  openModal(`<h2>대륙의 균형을 되찾았다</h2>
  <p>대륙 전체의 H⁺와 OH⁻가 1 : 1로 돌아왔다. 그래도 아시디아의 호수는 산성, 알칼리아의 운하는 염기성, 크로마의 강은 저마다의 색 그대로다.</p>
  <p>균형이란 모든 것을 같게 만드는 것이 아니라, 서로 다른 것들이 공존하도록 조절하는 것이었다.</p>
  <ul class="list"><li><span>인물</span><span>${ROLES[S.role].name}</span></li><li><span>걸린 시간</span><span>${S.day}일</span></li><li><span>물질 도감</span><span>${dexCount()}/${NSUB}</span></li>
  <li><span>왕국 퀘스트</span><span>${MAINQ.filter(q=>questDone(q)).length}/${MAINQ.length}</span></li><li><span>직접 해결한 서브·협동 퀘스트</span><span>${SUBQ.filter(k=>questDone(k)&&!S.auto.includes(k)).length}/${SUBQ.length}</span></li><li><span>막아 낸 돌발 퀘스트</span><span>${S.evW}번</span></li><li><span>판 정보 쪽지</span><span>${S.sold.length}장</span></li></ul>
  <div class="ctrl"><button id="stay" class="main">계속 둘러보기</button><button id="again">다른 인물로 처음부터</button></div>`,false);
  $('stay').onclick=closeModal;$('again').onclick=()=>{closeModal();S.role=null;title()};
}

/* =========================================================
   이어하기 · 시작
   ========================================================= */
const SAVE=['quiz','role','day','min','nextDrift','I','inv','key','handle','gear','antacid','stones','garden','gday','dex','notes','sold','trust','mday','q','aState','rosa','ceru','rv','banUntil','keeperDay','bottles','shards','zone','miles','met','litDay','coGlyph','bossOn',
  'kState','kN','kc','dig','fixed','marble','thermo','temps','ci','cn','doors','fl','sol','wit','proof','mail','postOn','bot','holes','ev','evN','evW','evT','evSeen','auto','track','back','last','seen','fresh','tip','got'];
window.claude?.hot?.snapshot?.(()=>({S:Object.fromEntries(SAVE.map(k=>[k,S[k]])),P:{x:P.x,y:P.y,dir:P.dir}}));
let booted=0;
function boot(d){
  const s=d?.S;
  if(s&&ROLES[s.role]){
    const f=S0();
    for(const k of SAVE)if(s[k]!==undefined)S[k]=(s[k]&&typeof s[k]==='object')?JSON.parse(JSON.stringify(s[k])):s[k];
    S.inv={...f.inv,...S.inv};S.q={...f.q,...S.q};S.rv={...f.rv,...S.rv};S.met=S.met||{};
    if(!s.seen)S.seen=ALLQ.filter(found);                   // 알림이 없던 때의 기록은 만난 사람으로 따진다
    if(!s.got)bagSeen();
    if(S.q.t>=2&&S.q.t2===0)S.postOn=true;                 // 편지를 받기 전에 끊겼으면 집배원이 역에서 기다린다
    const p=d.P||{};if(Number.isInteger(p.x)&&Number.isInteger(p.y)&&passable(p.x,p.y)){P.x=p.x;P.y=p.y}else{P.x=ROLES[s.role].x;P.y=ROLES[s.role].y}
    if(DIRS[p.dir]){P.dir=p.dir;P.ang=YAW[p.dir]}
    if(S.bossOn&&S.q.tower<2){S.bossOn=false}
  }
  if(booted)return;booted=1;load3D();
}
