/* =========================================================
   가방 창: 종류별 탭 · 물건 칸 · 설명
   칸에 보이는 그림은 물건마다 작은 3D 모형을 만들어 사진관 조명(view.js)으로 찍은 것이다
   ========================================================= */
// 시약병: 안에 든 액체, 유리병, 둥근 라벨. cork 코르크 마개, drop 스포이트, stop 유리 마개
function reagent(K,c,o={}){
  const r=o.r||.2,h=o.h||.4,f=o.f||.72,band=(k,col,y0,y1,w,e,a0=.38)=>K.surf(k,col,(u,v)=>{const a=(u-.5)*w+a0;return [Math.sin(a)*(r+e),h*lerp(y0,y1,v),Math.cos(a)*(r+e)]},18,1,0,0,0,{uv:[r*w,h*(y1-y0)]});
  K.lathe('gem',c,[[0,0],[r*.93,0],[r,.03],[r,h*f],[r*.96,h*f+.008],[0,h*f+.008]],0,0,0,{n:36}).lathe('glass',o.g||'#dff3fa',[[r,h*f],[r,h*.82],[r*.9,h*.94],[r*.5,h*1.06],[r*.47,h*1.24],[r*.56,h*1.26]],0,0,0,{n:36});
  band('cloth','#f6eedb',.15,.54,2,.004);if(o.tag)band('paint',o.tag,.19,.29,2,.007);band('glass','#ffffff',.1,.66,.16,.006,-.95);
  const y=h*1.24;
  if(o.drop)K.cyl('dark','#23282b',r*.6,r*.56,h*.16,0,y-.01,0,{n:22}).lathe('paint','#b23c2e',[[r*.34,0],[r*.4,h*.1],[r*.37,h*.3],[r*.2,h*.42],[0,h*.44]],0,y+h*.14,0,{n:20,r:.7});
  if(o.cork)K.cyl('wood','#c39a63',r*.44,r*.54,h*.22,0,y-h*.06,0,{n:18});
  if(o.stop)K.lathe('glass','#eefaff',[[0,-.05],[r*.4,-.05],[r*.46,.01],[r*.3,.03],[r*.5,.08],[r*.42,.15],[0,.17]],0,y+.01,0,{n:22}).ball('gem',c,r*.2,0,y+.095,0,{n:12});
}
function envelope(K,c,seal,o={}){
  K.at(0,.3,0,K=>{K.box('cloth',c,.82,.54,.03,0,-.27,0,{b:.008}).ext('cloth',tone(c,-.07),[[-.4,.262],[.4,.262],[0,-.05]],.012,0,0,.02).ext('cloth',tone(c,.05),[[-.4,-.262],[.4,-.262],[0,.06]],.008,0,0,.016);
    if(o.rim)for(const y of [-.27,.25])K.box('paint',o.rim,.82,.02,.036,0,y,0,{b:0});
    K.cyl('paint',seal,.078,.078,.022,0,-.045,.028,{rx:Math.PI/2,n:22,r:.35}).torus('paint',tone(seal,.16),.056,.009,0,-.045,.05,{n:22,r:.35}).ball('paint',tone(seal,.1),.028,0,-.045,.045,{n:10,s:[1,1,.5],r:.35})},{rx:-.1});
}
// 산 병과 염기 병, 두 나라의 색을 따라 노랑과 파랑으로 구분한다
const ITEM3={
  btb:K=>reagent(K,'#2f9a4a',{drop:1,tag:'#3fa34d'}),phe:K=>reagent(K,'#e3eef0',{drop:1,tag:'#e0407a'}),mo:K=>reagent(K,'#ee8f24',{drop:1,tag:'#e27a2a'}),cab:K=>reagent(K,'#7a3c9c',{r:.22,h:.36,cork:1,tag:'#7b4fa0'}),
  lit(K){for(let i=0;i<6;i++)K.at(0,.04,(i%2?.012:0)-i*.004,K=>K.box('cloth',i<3?'#4a72c4':'#cf4f48',.1,.86,.012,0,0,0,{b:0}),{rz:(2.5-i)*.17});
    K.box('paint','#efe3c6',.42,.36,.12,0,0,0,{b:.012,r:.8}).box('paint','#4a72c4',.422,.05,.122,0,.24,0,{b:0}).box('paint','#cf4f48',.422,.05,.122,0,.18,0,{b:0}).box('dark','#5a5042',.24,.018,.124,0,.09,0,{b:0})},
  h:K=>reagent(K,'#e6c93a',{r:.23,h:.5,stop:1,tag:'#d8493e'}),oh:K=>reagent(K,'#3f78d4',{r:.23,h:.5,stop:1,tag:'#2f59bd'}),
  acid:K=>reagent(K,'#a35a1e',{r:.15,h:.62,cork:1,tag:'#8a5a34',g:'#e9d2b0'}),
  neutral(K){reagent(K,'#f0dba6',{r:.24,h:.34,tag:'#d9a441'});K.lathe('cloth','#c8543f',[[.17,0],[.15,.05],[.1,.075],[0,.08]],0,.4,0,{n:26}).torus('cloth','#f0e2c0',.135,.012,0,.4,0,{rx:Math.PI/2,n:24})},
  base(K){reagent(K,'#b5dcec',{r:.19,h:.46,cork:1,tag:'#5aa6c8'});for(const [x,y,z,r] of [[.3,.1,.08,.075],[.36,.25,-.02,.05],[.27,.33,.1,.036],[-.3,.08,.1,.05]])K.ball('glass','#e6f7ff',r,x,y,z,{n:16})},
  antacid(K){K.lathe('paint','#f7f5ef',[[0,0],[.18,0],[.2,.02],[.2,.36],[.17,.41],[.14,.43]],0,0,0,{n:32,r:.45}).cyl('paint','#3b9c8b',.155,.155,.11,0,.42,0,{n:28}).surf('paint','#3b9c8b',(u,v)=>{const a=(u-.5)*2.4;return [Math.sin(a)*.203,.12+v*.15,Math.cos(a)*.203]},16,1);
    K.box('paint','#ffffff',.034,.1,.012,0,.145,.203,{b:0}).box('paint','#ffffff',.1,.034,.012,0,.178,.203,{b:0});K.cyl('clay','#fbfaf4',.085,.085,.04,.3,0,.12,{n:24}).cyl('clay','#f1efe6',.085,.085,.04,.27,.09,.02,{rx:1.1,ry:.5,n:24})},
  stones(K){K.rock('rock','#c08d7c',.27,.24,.17,.02,7,{d:2,fl:.85}).rock('rock','#8d7f7c',.11,.02,.06,.27,3,{d:2});for(const [x,z,r,h,a,b] of [[-.16,0,.1,.68,.1,0],[-.3,.08,.07,.44,.36,.1],[-.04,.1,.06,.36,-.22,.2]])K.at(x,0,z,K=>K.crystal('quartz','#f3e9f2',r,h),{rz:a,rx:b})},
  marble(K){K.box('marble','#fbf9f3',.46,.26,.34,-.24,0,0,{b:.02,ry:.06}).box('marble','#efece3',.46,.26,.34,.25,0,.03,{b:.02,ry:-.08}).box('marble','#ffffff',.46,.26,.34,.02,.262,0,{b:.02,ry:.26})},
  gear(K){K.at(0,0,0,K=>{K.ball('leather','#48574f',.3,0,.42,0,{n:30,s:[.95,1.12,.8]});
    for(const s of [-1,1])K.at(s*.135,.5,.2,K=>K.torus('metal','#a9b3b8',.108,.024,0,0,0,{n:28}).cyl('gem','#20474c',.106,.106,.02,0,0,-.004,{rx:Math.PI/2,n:26}).ball('paint','#dff6fb',.02,-.03,.04,.02,{n:8,s:[1.6,1,.3]}),{ry:s*.42,rx:-.08});
    K.at(0,.24,.2,K=>K.cyl('dark','#2b3330',.09,.115,.12,0,0,0,{n:24}).cyl('metal','#7f8c84',.13,.13,.09,0,.11,0,{n:28}).cyl('dark','#1d2322',.1,.1,.012,0,.198,0,{n:24}).torus('gold',GOLD,.112,.01,0,.2,0,{rx:Math.PI/2,n:26}),{rx:1.25});
    K.torus('leather','#2e2620',.29,.022,0,.52,-.03,{rx:1.45,n:30,s:[.97,.86,1]})},{ry:.24})},
  thermo(K){K.box('wood','#a87443',.3,1,.05,0,0,0,{b:.02}).cyl('gold',GOLD,.03,.03,.03,0,.93,.02,{rx:Math.PI/2,n:14}).box('paint','#f7f1e0',.22,.72,.012,0,.16,.03,{b:0});
    for(let i=0;i<9;i++)for(const s of [-1,1])K.box('dark','#3a332a',i%2?.03:.05,.008,.006,s*(i%2?.062:.07),.27+i*.066,.044,{b:0});
    K.rod('glass','#eefaff',[0,.14,.05],[0,.86,.05],.034,.034,{n:16}).ball('paint','#d8402c',.052,0,.13,.06,{n:18,r:.25}).rod('paint','#d8402c',[0,.14,.078],[0,.62,.078],.016,.016,{n:10,r:.25})},
  handle(K){valve(K,'#b8342a',0,.45,.05,.38);K.cyl('metal','#6d767c',.06,.06,.3,0,.45,-.24,{rx:Math.PI/2,n:16})},
  key(K){K.at(0,.32,0,K=>{K.box('paint','#16474b',.8,.5,.03,0,-.25,0,{b:.012,r:.4});for(const y of [-.24,.222])K.box('gold',GOLD,.77,.016,.036,0,y,0,{b:0});for(const x of [-.385,.385])K.box('gold',GOLD,.016,.47,.036,x,-.235,0,{b:0});
      K.box('gold','#e6b64a',.13,.1,.034,-.24,.03,.002,{b:0});K.ext('glowN','#7fe6d6',[[0,.17],[.07,.08],[0,-.12],[-.07,.08]],.016,.2,.01,.018);for(let i=0;i<3;i++)K.box('paint','#7fc8c0',.2-i*.05,.018,.034,-.205-i*.025,-.08-i*.05,.002,{b:0})},{rz:.16})},
  garden(K){K.at(0,.05,0,K=>{K.surf('cloth','#f3e8cb',(u,v)=>{const y=v,b=Math.max(0,.14-y),t=Math.max(0,y-.86);return [(u-.5)*.62,y*.9,.02+Math.sin(u*3.14)*.02+(b*b+t*t)*5]},14,18,0,0,0,{uv:[.62,.9]});
      for(const y of [.0,.9])K.rod('cloth','#e6d6ae',[-.31,y,.09],[.31,y,.09],.05,.05,{n:18});for(let i=0;i<4;i++)K.box('dark','#7a6a50',i===3?.24:.42,.014,.006,i===3?-.09:0,.66-i*.09,.046,{b:0});
      K.cyl('paint','#3f8f4f',.07,.07,.02,.14,.2,.056,{rx:Math.PI/2,n:22,r:.4}).box('cloth','#3f8f4f',.034,.15,.01,.115,.05,.05,{b:0,rz:.16}).box('cloth','#3f8f4f',.034,.15,.01,.17,.05,.05,{b:0,rz:-.16})})},
  note(K){K.box('cloth','#f4ead0',.56,.72,.012,0,0,0,{b:0,rz:.05}).box('cloth','#e9dbb6',.56,.72,.012,.03,.01,-.02,{b:0,rz:-.05})}
};
for(const [k,c,s,r] of [['king','#ecd9ab','#b5832a','#b5832a'],['pres','#eef2f5','#2f6fc4',''],['mayor','#dbe8f1','#4d93b8','#9cc3d8'],['court','#e8dfc9','#7a2836','#3a2f4a']])ITEM3['l_'+k]=K=>envelope(K,c,s,{rim:r});
for(const z in SHARDS)ITEM3['s_'+z]=K=>{const R=6,V=[[0,0,0],[0,1,0]],F=[];for(let i=0;i<R;i++){const a=i/R*6.2832+.3;V.push([Math.cos(a)*.23,.7,Math.sin(a)*.19])}for(let i=0;i<R;i++){const a=2+i,b=2+(i+1)%R;F.push([0,a,b],[1,b,a])}
  K.put(poly(V,F),'gem',tone(SHC[z],-.14))};
// 지도 조각: 이온 수를 적은 쪽만 물길에 색이 있다
for(const w of [0,1])for(const e of [0,1])ITEM3['m_'+w+e]=K=>{const pc=(x,rz,pts,on,c,riv)=>K.at(x,.35,0,K=>{K.ext('cloth',on?'#e8d6a8':'#a99a78',pts,.02).ext('cloth',on?'#cdb584':'#8d8064',pts.map(p=>[p[0]*1.03,p[1]*1.03]),.012,0,0,-.012);if(on){K.tube('paint',c,riv,.02,{n:8}).cyl('paint','#8a2f2a',.03,.03,.012,riv[0][0],riv[0][1]-.006,.014,{rx:Math.PI/2,n:14});for(let i=0;i<3;i++)K.box('dark','#7a6646',.1,.012,.004,-.06+i*.02,-.18-i*.045,.012,{b:0})}},{rz});
  pc(-.23,.05,[[-.22,.33],[.17,.35],[.21,.2],[.16,.05],[.22,-.1],[.17,-.33],[-.21,-.31],[-.18,-.05],[-.23,.1]],w,'#3f78d4',[[-.1,.24,.012],[-.02,.1,.012],[-.06,-.02,.012],[.12,-.1,.012]]);
  pc(.24,-.05,[[-.17,.34],[.22,.32],[.2,.08],[.23,-.12],[.2,-.32],[-.2,-.34],[-.15,-.1],[-.21,.04],[-.16,.2]],e,'#dcb72a',[[.1,.24,.012],[.02,.1,.012],[.06,-.02,.012],[-.12,-.1,.012]])};
const ICACHE={},itemPic=id=>ICACHE[id]||(ICACHE[id]=itemShot(ITEM3[id]));

/* ---------- 지금 가지고 있는 물건을 종류별로 모은다 ---------- */
const BKIND=[['ind','지시약','퀘스트를 도와주거나 지시약 정원에 가면 얻을 수 있다.'],['mat','재료','퀘스트를 하다 보면 약품과 재료가 모인다.'],['tool','도구','사람들을 도와주면 도구를 얻는다.'],
  ['key','귀중품','편지와 카드키, 균형의 파편이 여기에 모인다.'],['note','쪽지','물질을 조사하거나 사람들의 이야기를 들으면 모인다.']];
const BICON={ind:'<path d="M12 3c3.800 4.600 6 7.700 6 11a6 6 0 0 1-12 0c0-3.300 2.200-6.400 6-11z"/><path d="M9 14.500a3 3 0 0 0 3 3"/>',mat:'<path d="M9.500 3h5M10.500 3v5.500L5.300 18a2 2 0 0 0 1.800 3h9.800a2 2 0 0 0 1.800-3l-5.200-9.500V3"/><path d="M7.800 14.500h8.400"/>',
  tool:'<path d="M14.500 6.500a4 4 0 0 1 5-3l-2.600 2.600.4 2.100 2.100.4 1.600-1.600a4 4 0 0 1-5.300 4.200L8 18.900a2 2 0 0 1-2.900-2.900l7.700-7.700a4 4 0 0 1 1.700-1.800z"/>',key:'<path d="M12 2.500 17.500 9 12 21.500 6.500 9z"/><path d="M6.500 9h11M12 2.500 9.600 9 12 21.500 14.400 9z"/>',note:'<path d="M6 3h9l3.500 3.500V21H6z"/><path d="M9 10h6.500M9 13.500h6.500M9 17h4"/>'};
const LTR={king:()=>S.q.a2>=1,pres:()=>S.q.k2>=1,mayor:()=>S.q.t2>=1,court:()=>S.q.j>=1};
const memoOn=()=>S.q.m>=2||S.role==='app';
const INDT={btb:'산성, 중성, 염기성에서 색이 모두 다르다. 하나만 써도 액성을 알 수 있다.',phe:'염기성에서만 붉게 변한다. 색이 없으면 산성인지 중성인지 더 알아봐야 한다.',mo:'산성에서만 붉게 변한다. 노란색이면 중성인지 염기성인지 더 알아봐야 한다.',
  lit:'푸른 종이와 붉은 종이를 함께 쓴다. 두 장 모두 그대로면 중성이다.',cab:'붉은 양배추를 우려낸 물이다. 산성에서는 붉은색, 염기성에서는 초록색 쪽으로 변한다.'};
function bagItems(t){
  const q=S.q,L=[],add=(id,name,n,d,o)=>L.push({id,pic:id,name,n,d,...o}),ions=(k,n)=>`<span class="ion ${k}">${LBL[k]}</span> ${n}개`;
  if(t==='ind'){for(const k of INDS)if(S.inv[k])add(k,IND[k],S.inv[k],`<p>${memoOn()?INDT[k]:'물질이나 물가를 조사할 때 한 번에 하나씩 쓴다. 색이 어떻게 변하는지는 크로마의 지시약 마스터를 도와주면 알 수 있다.'}</p>`,{ind:memoOn()})}
  else if(t==='mat'){
    for(const k of ['h','oh'])if(S.bot[k]){const ok=Math.abs(S.I+(k==='h'?3:-3))<Math.abs(S.I);add(k,BOT[k][0],S.bot[k],`<p>${BOT[k][1].split(' · ')[0]}. 대륙이 ${k==='h'?'염기성':'산성'}으로 기울었을 때 흘려보내면 균형이 돌아온다.</p><p class="bi">${ions(k,3)}</p><p class="cap">${ok?'지금 쓰면 대륙 균형이 1 : 1에 가까워진다.':'지금 쓰면 균형이 오히려 나빠진다.'}</p><button data-b="${k}" ${ok?'':'disabled'}>흘려보내기</button>`)}
    if(q.c2===1)for(const [p,d] of [['acid','시큼한 냄새가 나는 식초다.'],['neutral','꿀벌에게 주는 달콤한 설탕물이다.'],['base','손에 닿으면 미끈거리는 비눗물이다.']])if(S.sol[p])add(p,SOL[p].n,S.sol[p],`<p>${d} 유적의 시든 꽃에 주면 꽃잎 색이 변한다.</p>${S.role==='eng'||S.dex[SOL[p].s]?`<p>${badge(p)}</p>`:''}`);
    if(S.antacid)add('antacid','제산제',1,'<p>위산을 중화하는 약. 뉴트랄리스 시장의 과일 상인 마르코가 기다리고 있다.</p>');
    if(S.stones)add('stones','석영과 화강암',1,'<p>산에 잘 녹지 않는 돌이다. 아시디아 왕에게 가져가면 무너진 성벽을 고칠 수 있다.</p>');
    if(S.marble)add('marble','대리석',1,`<p>염기에는 잘 견디지만 산에는 녹는 돌이다. 오아시스의 무너진 수로를 고칠 때 쓴다.</p><p class="cap">고친 곳 ${S.fixed}/3</p>`);
  }else if(t==='tool'){
    if(S.gear)add('gear','보호 장비',1,'<p>보안경, 장갑, 방호 앞치마, 방독면이다. 강한 산과 염기를 다룰 때나 노란 안개 속에 들어갈 때 몸을 지켜 준다.</p>');
    if(S.thermo)add('thermo','온도계',1,'<p>산과 염기를 섞을 때 나오는 열을 잰다. 한 번 쓰면 뜨거운 열에 상해서 다시 쓸 수 없다.</p>');
    if(S.handle)add('handle','밸브 핸들',1,`<p>테르미온의 반응 탱크에 끼우는 손잡이다.${q.h<2?' 발전소장 헤론이 찾고 있다.':' 덕분에 예비 탱크가 다시 움직였다.'}</p>`);
  }else if(t==='key'){
    if(S.key)add('key','균형의 탑 카드키',1,'<p>균형의 탑과 봉인된 지하 수로의 문을 연다.</p>');
    if(S.garden&&S.role!=='app')add('garden','마스터의 추천서',1,'<p>지시약 마스터 이리스가 써 주었다. 크로마의 지시약 정원에 보여 주면 하루에 한 번 지시약을 받을 수 있다.</p>');
    const c=count(S.cn.w,S.cn.e);if(c&&q.c1<3)add('map',`지도 조각 ${c}/2`,1,`<p>크로마의 두 지류에서 센 이온 수를 적은 지도다. 지도 창에서도 볼 수 있다.</p>${S.cn.w?`<p class="bi">서쪽 지류 ${ions('oh',S.ci.oh)}</p>`:''}${S.cn.e?`<p class="bi">동쪽 지류 ${ions('h',S.ci.h)}</p>`:''}`,{pic:'m_'+(S.cn.w?1:0)+(S.cn.e?1:0)});
    for(const z of ZORDER)if(S.shards.includes(z)&&!S.holes.includes(z))add('s_'+z,`${SHARDS[z]}의 균형의 파편`,1,`<p>다섯 왕국에 하나씩 있는 조각이다. 모두 모아 균형의 탑에 끼우면 멈춘 장치가 다시 움직인다.</p><p class="cap">모은 파편 ${S.shards.length}/5</p>`);
    for(const k in LTR)if(LTR[k]()&&!S.mail.includes(k))add('l_'+k,LETTER[k].h,1,`<div class="bl2">${LETTER[k].p.map(x=>`<p>${x}</p>`).join('')}</div><p class="cap">${LETTER[k].f}</p>`);
  }else for(const id of [...S.notes].reverse().sort((a,b)=>S.sold.includes(a)-S.sold.includes(b)))L.push({id:'n_'+id,note:id});
  return L;
}
// 아직 가방에서 보지 않은 물건. 쪽지와 지시약은 자주 생기므로 단추에는 알리지 않는다
const bagNew=()=>['mat','tool','key'].flatMap(bagItems).filter(o=>!S.got.includes(o.id)).length;
const bagSeen=()=>{S.got=[...new Set([...S.got,...BKIND.flatMap(b=>bagItems(b[0])).map(o=>o.id)])]};

let bTab='ind',bSel={};
function bagPanel(){
  const all=Object.fromEntries(BKIND.map(([k])=>[k,bagItems(k)])),fr=k=>all[k].some(o=>!S.got.includes(o.id)),nw=['mat','tool','key'].find(fr);
  if(nw)bTab=nw;else if(!all[bTab].length)bTab=(BKIND.find(([k])=>all[k].length)||BKIND[0])[0];     // 새로 얻은 물건이 있는 탭을 먼저 연다
  openModal(`<h2>가방</h2><p class="cap bk">방향키로 고르고 Q와 E로 종류를 바꾼다.</p><div id="bw"><div class="bgt" role="tablist" aria-label="물건 종류">${BKIND.map(([k,t])=>`<button id="bt_${k}" role="tab" aria-controls="bp"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round">${BICON[k]}</svg><span>${t}</span></button>`).join('')}</div><div id="bp" role="tabpanel"></div></div>`,true,'bag','bag');MENU='Digit4';
  const bp=$('bp'),keys=BKIND.map(b=>b[0]);let L=[],cur=0,run=0;
  const pics=()=>{const id=++run,Q=[...bp.querySelectorAll('canvas[data-p]')].filter(c=>!ICACHE[c.dataset.p]||shot(c,c.dataset.p)),go=()=>{if(id!==run||!Q.length||!bp.isConnected)return;const c=Q.shift();shot(c,c.dataset.p);requestAnimationFrame(go)};go()};   // 한 장면에 하나씩 찍어 화면이 멈추지 않는다
  const shot=(c,p)=>{const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(itemPic(p),0,0,c.width,c.height)};
  const pick=(i,snd)=>{const o=L[i];if(!o)return;cur=i;bSel[bTab]=o.id;if(snd)SFX('nav');
    bp.querySelectorAll('.bc').forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.tabIndex=j===i?0:-1});
    const d=$('bd');d.className=o.id.startsWith('l_')?'lt':'';d.innerHTML=tidy(`<canvas width="300" height="300" aria-hidden="true"></canvas><div class="bx"><h3>${o.name}${o.n>1?` <small>${o.n}개</small>`:''}</h3>${o.d}</div>${o.ind?`<div class="btu">${ALLPH.map(p=>`<div>${tubeSvg(o.id,indResult(o.id,p))}${badge(p)}</div>`).join('')}</div>`:''}`);
    d.scrollTop=0;shot(d.querySelector('canvas'),o.pic);const b=d.querySelector('[data-b]');if(b)b.onclick=()=>use(b.dataset.b)};
  const use=k=>{S.bot[k]--;S.I+=k==='h'?3:-3;hudKey='';SFX('pour');toast(`${BOT[k][0]}을 흘려보냈다 · ${balText()}`);draw(bTab);focusOn()};
  const focusOn=()=>(bp.querySelector('.bc[aria-pressed=true]')||$('bt_'+bTab)).focus({preventScroll:true});
  const draw=(k,at)=>{bTab=k;L=bagItems(k);run++;
    for(const t of keys){const b=$('bt_'+t),on=t===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;b.classList.toggle('nw',!on&&bagItems(t).some(o=>!S.got.includes(o.id)))}
    bp.setAttribute('aria-labelledby','bt_'+k);const hint=BKIND.find(b=>b[0]===k)[2],is=o=>!S.got.includes(o.id);
    if(k==='note'){const m=S.notes.length-S.sold.length;bp.className='nt';bp.innerHTML=L.length?tidy(`<p class="cap">팔 수 있는 쪽지 ${m}장 · 밤의 상인의 신뢰 ${S.trust}</p><ul class="bn">${L.map(o=>{const s=S.sold.includes(o.note);return `<li class="${s?'sd':''}${is(o)&&!s?' nw':''}"><small>${noteInfo(o.note).src}</small><span>${noteText(o.note)}</span>${s?'<em>판매함</em>':''}</li>`}).join('')}</ul>`):`<p class="be">아직 비어 있다. ${hint}</p>`}
    else{bp.className='';const n=Math.max(20,Math.ceil(L.length/5)*5);
      bp.innerHTML=`<div class="bg">${L.map((o,i)=>`<button class="bc${is(o)?' nw':''}" data-i="${i}" aria-label="${o.name}${o.n>1?` ${o.n}개`:''}${is(o)?', 새 물건':''}"><canvas width="168" height="168" data-p="${o.pic}" aria-hidden="true"></canvas>${o.n>1?`<b>${o.n}</b>`:''}</button>`).join('')}${'<i></i>'.repeat(n-L.length)}</div><div id="bd" aria-live="polite">${L.length?'':`<p class="be">아직 비어 있다. ${hint}</p>`}</div>`;
      bp.querySelectorAll('.bc').forEach(b=>b.onclick=()=>pick(+b.dataset.i,+b.dataset.i!==cur));
      if(L.length){const j=L.findIndex(o=>o.id===bSel[k]);pick(at==='end'?L.length-1:at==='top'?0:Math.max(0,fr0(L)>=0?fr0(L):j));pics()}}
    S.got.push(...L.filter(is).map(o=>o.id));$('panel').scrollTop=0};
  const fr0=L=>L.findIndex(o=>!S.got.includes(o.id)),turn=(d,at)=>{const i=keys.indexOf(bTab)+d;SFX('page');draw(keys[(i+keys.length)%keys.length],at);focusOn()};
  for(const k of keys)$('bt_'+k).onclick=()=>{if(bTab!==k){SFX('page');draw(k);$('bt_'+k).focus({preventScroll:true})}};
  draw(bTab);focusOn();
  // 방향키로 칸을 옮기고, 끝에서 더 가면 다음 종류로 넘어간다. Q와 E로도 종류를 바꾼다
  $('bw').onkeydown=e=>{
    const d={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[e.code],on=document.activeElement,tab=on?.getAttribute('role')==='tab';
    if(e.code==='KeyQ'||e.code==='KeyE'){e.preventDefault();if(!e.repeat)turn(e.code==='KeyE'?1:-1);return}
    if(!d)return;e.preventDefault();const [x,y]=d;
    if(bTab==='note'){if(x)return turn(x);$('panel').scrollTop+=y*60;return}
    if(tab||!L.length){if(x){turn(x);$('bt_'+bTab).focus({preventScroll:true})}else if(y>0&&L.length)focusOn();return}
    const c=getComputedStyle(bp.querySelector('.bg')).gridTemplateColumns.split(' ').length,i=cur+x+y*c;
    if(x&&(x<0?cur%c===0:cur%c===c-1||cur===L.length-1))return turn(x,x<0?'end':'top');
    if(i>=0&&i<L.length){pick(i,1);focusOn()}else if(y<0)$('bt_'+bTab).focus({preventScroll:true})};
}
