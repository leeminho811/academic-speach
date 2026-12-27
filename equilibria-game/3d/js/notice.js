/* =========================================================
   퀘스트를 알게 되는 때와 위쪽 알림: 새 퀘스트 · 다음 할 일 · 해결 · 돌발을 잠깐 띄웠다가 지운다
   ========================================================= */
// 사람을 만나거나 이야기를 들으면 그 퀘스트의 이름을 알게 된다. 여기 없는 것은 첫걸음을 뗐을 때 알게 된다
const FOUND={
  tower:()=>S.role==='tech'||S.met.nova||S.met.tower,h:()=>S.role==='eng'||S.q.h>0,
  key:()=>S.key||S.met.nova||S.met.merchant||S.met.card,dex:()=>dexCount()>0,
  s2:()=>S.met.terra||S.q.s2>0,s3:()=>S.met.cook||S.q.s3>0,n:()=>S.met.orten||S.q.n>0,co:()=>S.met.seal||S.q.co>0
};
const found=k=>!!(FOUND[k]?FOUND[k]():S.q[k]>0);
// 지금 할 일을 글자로 견준다. 개수만 바뀐 것은 새 할 일로 치지 않는다
const stepOf=k=>questDone(k)?'ok':questOf(k).hint.replace(/\d+/g,'');
const unread=()=>S.fresh.filter(k=>k==='ev'?S.ev:!questDone(k));       // 목록에서 아직 보지 않은 새 퀘스트
const NT={q:[],on:null,st:0,end:0,wait:0,t:0};
const notify=(c,k)=>{NT.q=NT.q.filter(b=>b.k!==k||b.c==='ok');NT.q.push({c,k})};
function clearNotice(){NT.q=[];NT.on=null;$('qn').hidden=true}

// 새로 알게 된 퀘스트, 해결한 퀘스트, 바뀐 할 일을 찾아 알릴 차례를 세운다
function meet(){
  if(!S.role||busy()||S.mail.length||shardQ)return;
  const ok=[],nw=[],st=[],main=k=>MAINQ.includes(k);
  const learn=k=>{S.seen.push(k);S.sig[k]=stepOf(k);if(!questDone(k)){S.fresh.push(k);nw.push(k)}else if(!S.auto.includes(k))ok.push(k)};
  for(const k of ALLQ){
    if(!known(k)){if(found(k))learn(k);continue}
    const s=stepOf(k),o=S.sig[k];if(o===s)continue;S.sig[k]=s;if(o===undefined)continue;     // 이어하기 뒤 처음 세는 것은 알리지 않는다
    if(s!=='ok')st.push(k);else if(!S.auto.includes(k))ok.push(k);
  }
  // 지금 할 수 있는 메인 퀘스트를 하나도 모르면 다음 것을 알려 준다
  if(S.q.tower<2&&!MAINQ.some(k=>canGo(k)&&!onHold(k))){const k=lead();if(k&&!known(k))learn(k)}
  if(!ok.length&&!nw.length&&!st.length)return;
  hudKey='';if(ok.length)letterCheck();
  ok.forEach(k=>notify('ok',k));nw.filter(main).forEach(k=>notify('main',k));nw.filter(k=>!main(k)).forEach(k=>notify('sub',k));
  const one=st.find(k=>k===S.track)||st.find(main)||st[0];if(one)notify('step',one);      // 할 일이 여럿 바뀌면 하나만 알린다
}
function showNotice({c,k}){
  if(k==='ev'?!S.ev:c!=='ok'&&questDone(k))return false;                                 // 기다리는 사이에 끝난 일
  const {t,hint}=questOf(k),[small,big,text,ms]={main:['새 메인 퀘스트',t,hint,3300],sub:['새 서브 퀘스트',t,hint,3300],step:[t,'',hint,2700],
    ok:['퀘스트 해결',t,'',2500],ev:['돌발 퀘스트',t,S.ev?`${EV[S.ev.k].s} (${evLeft()}시간 안에)`:'',3600]}[c],e=$('qn'),d=ms+text.length*34;
  e.className=c;e.innerHTML=`<i></i><small>${small}</small>${big?`<b>${big}</b>`:''}${text?`<span>${text}</span>`:''}`;e.style.setProperty('--d',d+'ms');
  e.hidden=false;void e.offsetWidth;e.classList.add('go');NT.on={c,k};NT.st=performance.now();NT.end=NT.st+d;
  if(c==='ev')SFX('warn');else if(c==='step')SFX('goal');else if(c==='ok')SFX('solved');else SFX('quest',c==='main');
  return true;
}
function stepNotice(dt){
  const now=performance.now(),cut=busy()||CIN.m==='c'||!$('zoneT').hidden||!$('shardT').hidden;
  if((NT.t-=dt)<0){NT.t=.25;meet()}
  if(NT.on){
    if(now<NT.end&&!cut)return;
    if(cut&&now-NT.st<1500)NT.q.unshift(NT.on);                                          // 다 읽기 전에 가려졌으면 다시 띄운다
    NT.on=null;NT.wait=now+320;$('qn').hidden=true;
    if(!cut&&!NT.q.length&&!S.tip&&unread().length){S.tip=1;toast(`${matchMedia('(pointer:coarse)').matches?'퀘스트':'퀘스트(1)'}를 열고 ‘길 찾기’를 누르면 작은 지도와 화살표가 나온다`,5200)}
    return;
  }
  if(cut||S.mail.length||shardQ||now<NT.wait||now-AU.fx<600)return;
  while(NT.q.length&&!showNotice(NT.q.shift()));
}
