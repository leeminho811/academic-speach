/* =========================================================
   불러오기 · 설정 창(조작·소리, 그래픽 10단계)
   ========================================================= */
const TECH=[
  ['noise','노이즈 변위','부드럽게 이어지는 무작위 수(노이즈)로 땅을 밀어 올리고 눌러 산맥, 모래언덕, 물가의 굴곡을 만든다.'],
  ['model','절차적 모델링','건물을 그려 넣지 않고, 기둥·돔·창문 같은 부품을 코드로 하나씩 조립한다. 끄면 상자만 남는다.'],
  ['foliage','인스턴싱 식생','풀잎 한 장과 잎 다발 한 장을 수만 번 복사해 숲과 풀밭을 채운다. 바람과 발걸음에 따라 눕는다.'],
  ['pbr','PBR 재질','거칠기와 금속성, 표면의 요철을 따로 정해 돌·금속·석영이 실제처럼 빛을 반사하게 한다.'],
  ['shadow','그림자 매핑','해의 위치에서 본 깊이를 저장해 두고, 빛이 가로막힌 곳을 찾아 그늘지게 한다.'],
  ['water','물 셰이더','물결과 물가 거품, 하늘과 건물의 반사를 매 순간 계산한다. 산·염기에 따라 물색도 여기서 바뀐다.'],
  ['vol','볼류메트릭 라이트','공기 중 안개를 여러 걸음으로 나눠 훑으며 빛이 닿는 양을 더해 빛줄기를 그린다.'],
  ['emis','발광 조명','창문, 가로등, 결정, 반응로가 스스로 빛나고, 밤에는 주변 바닥까지 밝힌다.'],
  ['part','입자 시스템','반딧불, 꽃가루, 연기, 물보라, 염소 기체처럼 작은 점 수백 개를 따로따로 움직인다.'],
  ['grade','블룸과 색보정','밝은 곳의 빛을 번지게 하고, 왕국과 시간대마다 영화처럼 색감을 맞춘다.']
];
let lvl=10;
function drawGfx(){
  const on=TECH.filter(t=>FX[t[0]]).length,cur=TECH[lvl-1];
  $('gfxN').textContent=lvl;$('gfxR').value=lvl;
  $('gfxT').textContent=lvl?cur[1]:'아무 기법도 없는 상태';$('gfxD').textContent=lvl?cur[2]:'평평한 땅과 회색 상자만 있다. 단계를 하나씩 올려 보자.';
  $('gfxL').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',!!FX[TECH[i][0]]);b.classList.toggle('cur',i===lvl-1)});
  $('gfxQ').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',autoQ?b.dataset.q==='auto':b.dataset.q===qual));$('gfxNow').textContent=`지금 화질: ${QUAL[qual].name}`+(QL.vol?'':' · 이 화질에서는 빛줄기를 생략한다');
}
function setLevel(n){lvl=n;const o={...FX};TECH.forEach(([k],i)=>FX[k]=i<n?1:0);applyFX(o.noise!==FX.noise||o.model!==FX.model||o.foliage!==FX.foliage?undefined:'x');drawGfx()}
let cfgTab='A';
function showTab(k){cfgTab=k;for(const t of ['A','B']){const on=t===k;$('gt'+t).setAttribute('aria-selected',on);$('gt'+t).tabIndex=on?0:-1;$('gp'+t).hidden=!on}$('gfx').classList.toggle('ctl',k==='A');k==='A'?drawCfg():drawGfx()}
function toggleGfx(){const g=$('gfx');if(!g.hidden){closeGfx();return}if(S.modal)return;SFX('pick');g.hidden=false;showTab(cfgTab);$('gt'+cfgTab).focus({preventScroll:true})}
function closeGfx(){SFX('close');$('gfx').hidden=true;$('gfxB').focus({preventScroll:true});cv.focus?.()}
// 조작·소리: 움직여 보면서 맞출 수 있게 바로바로 반영한다
const CFGI=[...document.querySelectorAll('#gpA input')];
function drawCfg(){for(const e of CFGI){const v=Math.round(CFG[e.dataset.c]*100);e.value=v;e.nextElementSibling.textContent=v+'%'}}
for(const e of CFGI)e.addEventListener('input',()=>{CFG[e.dataset.c]=e.value/100;saveCfg();auVol();drawCfg()});
$('cfgR').onclick=()=>{for(const k in CFG)CFG[k]=1;saveCfg();auVol();drawCfg()};
$('gtA').onclick=()=>showTab('A');$('gtB').onclick=()=>showTab('B');
$('gfx').querySelector('[role=tablist]').addEventListener('keydown',e=>{if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();e.stopPropagation();showTab(cfgTab==='A'?'B':'A');$('gt'+cfgTab).focus()}});
$('gfxL').innerHTML=TECH.map(t=>`<button type="button" aria-pressed="true">${t[1]}</button>`).join('');
$('gfxL').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{const k=TECH[i][0];FX[k]=FX[k]?0:1;lvl=i+1;applyFX(k);drawGfx()});
$('gfxR').addEventListener('input',e=>setLevel(+e.target.value));
$('gfxAll').onclick=()=>setLevel(10);$('gfxB').onclick=toggleGfx;$('gfxX').onclick=closeGfx;
$('gfxQ').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.q==='auto'){autoQ=true;perf.wait=2}else{autoQ=false;setQuality(b.dataset.q)}drawGfx()});
$('gfx').addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyG'){e.preventDefault();e.stopPropagation();closeGfx()}else if(e.target.type==='range')e.stopPropagation()});

function guessQuality(){
  const q=new URLSearchParams(location.search).get('q');if(QUAL[q]){autoQ=false;return q}
  let r='';try{const g=R3.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');r=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch{}
  if(/swiftshader|llvmpipe|software|basic render/i.test(r))return 'lo';
  if(matchMedia('(pointer:coarse)').matches)return 'mid';
  if(/intel(?!.*arc)|mali|adreno|radeon\(tm\) graphics|vega \d\b/i.test(r))return 'mid';if(/rtx|rx [67]\d{3}|arc.*[ab]\d{3}|apple m\d+ (pro|max|ultra)/i.test(r))return 'ult';return 'hi';
}
async function load3D(){
  const bar=(k,t)=>{$('ldF').style.width=Math.round(k*100)+'%';$('ldP').setAttribute('aria-valuenow',Math.round(k*100));$('ldT').textContent=t};
  const rest=()=>new Promise(r=>setTimeout(r,0));
  if(!GL_OK){$('ldT').innerHTML='이 브라우저에서는 3D(WebGL 2)를 쓸 수 없다. 최신 크롬이나 엣지에서 열거나 2D판을 이용해 줘.';$('ldP').hidden=true;return}
  try{
    qual=guessQuality();QL=QUAL[qual];U.par.value=QL.par;let n=0;
    bar(.02,'돌과 나무, 풀의 무늬를 만드는 중');await rest();
    await makeTextures(()=>bar(.02+.28*(++n)/(PAT_N+1),'돌과 나무, 풀의 무늬를 만드는 중'));
    bar(.31,'산과 모래언덕을 빚는 중');await rest();buildTerrain();makeLeafTex();
    bar(.37,'강과 호수에 물을 채우는 중');await rest();buildWater();syncWater();initChunks();
    for(let i=0;i<chunks.length;i++){buildChunk(chunks[i]);if(i%3===2){bar(.41+.24*i/chunks.length,'다섯 왕국을 세우는 중');await rest()}}
    bar(.65,'하늘과 등불을 켜는 중');await rest();setShadowSize();bakeEnvs();makeGrass();makeParticles();makePointLights();makeTrain();makeGem();makeLife();makeBeam();makeGuide();rebuildLamps();
    P.gy=walkH(P.wx,P.wz);resize();addEventListener('resize',resize);applyFX('x');envKey='';frame.k=worldKey();
    bar(.68,'빛과 그림자를 준비하는 중');await rest();stepCam(0,0);updateLight();stepChars(.016,0);stepTrain(0);stepGem(0);stepLife(0,0);const wc=buildChar('eng',1).g;scene.add(wc);await warmShaders(k=>bar(.68+.2*k,'빛과 그림자를 준비하는 중'));scene.remove(wc);dispose(wc);
    bar(.88,'대륙 지도를 그리는 중');await rest();worldMap();
    bar(.94,'사람들을 부르는 중');await rest();if(!S.role)title();renderFrame(.016);bar(1,'준비 완료');await rest();$('load').classList.add('done');setTimeout(()=>$('load').hidden=true,700);$('hud').hidden=false;
    last=performance.now();warmL=npcs.slice().reverse();requestAnimationFrame(frame);
  }catch(e){console.error(e);$('ldT').textContent='3D 장면을 불러오지 못했다. 새로 고침해도 같으면 2D판을 이용해 줘. ('+(e?.message||e)+')'}
}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('그래픽 장치 연결이 끊겼다. 새로 고침해 줘.')});
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data??{});
