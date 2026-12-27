
/* =========================================================
   지도: 문자 타일 + 지역(zg) + 수역(wb) + 성 안쪽(inner)
   M 산·절벽  g 땅  p 길  W 뉴트랄리스 성벽  Q 아시디아 석영 성벽
   w 물(수역별 색)  b 다리  r 철로  f 밭  F 폭포  s 모래(알칼리아 오아시스)
   ========================================================= */
const map=[],zg=[],wb=[],inner=[];
for(let y=0;y<MH;y++){map.push(Array(MW).fill('M'));zg.push(Array(MW).fill(''));wb.push(Array(MW).fill(''));inner.push(Array(MW).fill(0))}
const inB=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
const set=(x,y,t,z)=>{if(!inB(x,y))return;map[y][x]=t;if(z!==undefined)zg[y][x]=z};
const fillR=(x0,y0,x1,y1,t,z)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)set(x,y,t,z)};
const wat=(x,y,b)=>{if(!inB(x,y))return;map[y][x]='w';wb[y][x]=b};
const watR=(x0,y0,x1,y1,b)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)wat(x,y,b)};
for(const z in ZONES){const [a,b,c,d]=ZONES[z].r;fillR(a,b,c,d,'g',z)}
fillR(37,15,39,17,'p','');fillR(22,28,24,30,'p','');fillR(52,28,54,30,'p','');fillR(37,41,39,43,'p','');

/* ---- 뉴트랄리스: 팔각 성곽, 고리 길, 방사형 길, 중앙 광장 ---- */
const NC={x:38,y:29};
const oct=(dx,dy)=>Math.max(Math.abs(dx),Math.abs(dy))<=10&&Math.abs(dx)+Math.abs(dy)<=15;
for(let y=18;y<=40;y++)for(let x=25;x<=51;x++){
  const dx=x-NC.x,dy=y-NC.y,ax=Math.abs(dx),ay=Math.abs(dy);
  if(!oct(dx,dy))continue;
  inner[y][x]=1;
  const edge=!oct(dx-1,dy)||!oct(dx+1,dy)||!oct(dx,dy-1)||!oct(dx,dy+1);
  if(edge){map[y][x]=(ax<=1||ay<=1)?'p':'W';continue}
  const m=Math.max(ax,ay),s=ax+ay;
  if(ax<=1||ay<=1||(m<=6&&s<=9&&(m===6||s===9))||Math.hypot(dx,dy)<=3.3)map[y][x]='p';
}
fillR(25,28,27,30,'p');fillR(48,28,51,30,'p');fillR(37,18,39,18,'p');fillR(37,40,39,40,'p');
for(let x=22;x<=51;x++)for(const y of [36,37]){if(x===25||x===26)continue;wat(x,y,x<=24?'ariver':x<=39?'nW':'nE')}
fillR(37,36,39,37,'b');
fillR(25,38,27,39,'f');

/* ---- 아시디아: 산성 호수, 청록 강, 석영 성곽 도시, 화강암 절벽 ---- */
for(let y=17;y<=26;y++)for(let x=1;x<=14;x++){if(((x-7)/4.8)**2+((y-21.5)/2.7)**2<=1)wat(x,y,'alake')}
watR(11,22,19,23,'ariver');watR(18,22,19,37,'ariver');watR(18,36,24,37,'ariver');
watR(11,20,20,20,'amurk');
fillR(20,17,21,19,'M','a');
for(let y=26;y<=39;y++)for(let x=3;x<=17;x++){const b=x===3||x===17||y===26||y===39;map[y][x]=b?'Q':'g';if(!b)inner[y][x]=1}
fillR(4,26,5,26,'p');fillR(17,28,17,30,'p');fillR(10,39,11,39,'p');
fillR(4,25,5,25,'p');fillR(4,27,5,30,'p');fillR(15,28,16,30,'p');fillR(4,31,16,32,'p');fillR(10,33,11,38,'p');fillR(10,40,11,41,'p');
fillR(18,28,19,30,'b');fillR(20,28,21,30,'p');
fillR(1,42,12,43,'M','a');fillR(1,40,1,41,'M','a');fillR(13,43,13,43,'M','a');

/* ---- 알칼리아: 바둑판 도시, 락스 운하, 염소 기체 구역 ---- */
for(let y=17;y<=45;y++)for(let x=55;x<=74;x++)inner[y][x]=1;
fillR(55,28,74,30,'p');fillR(55,22,74,22,'p');fillR(55,36,74,36,'p');fillR(58,17,58,45,'p');fillR(70,17,70,45,'p');
watR(63,17,64,45,'kcanal');fillR(63,22,64,22,'b');fillR(63,28,64,30,'b');fillR(63,36,64,36,'b');
const GAS=[59,37,69,45];
const inGas=(x,y)=>x>=GAS[0]&&x<=GAS[2]&&y>=GAS[1]&&y<=GAS[3];

/* ---- 크로마: 숲, BTB 시냇물, 페놀프탈레인 강, 숨은 메틸 오렌지 폭포 ---- */
fillR(19,9,56,10,'p');fillR(37,11,39,14,'p');
watR(25,1,26,14,'cbtb');fillR(25,9,26,10,'b');
watR(50,1,51,14,'cphe');fillR(50,9,51,10,'b');
fillR(33,1,42,2,'M','c');for(const x of [37,38])for(const y of [1,2]){map[y][x]='F';wb[y][x]='cmo'}
watR(36,3,39,4,'cmo');
fillR(30,7,31,8,'p');fillR(21,6,21,8,'p');fillR(45,3,45,8,'p');

/* ---- 테르미온: 자갈 도시, 운하, 순환 철로 ---- */
watR(25,44,26,58,'tcanal');
fillR(37,44,39,48,'p');fillR(18,53,50,54,'p');fillR(25,53,26,54,'b');fillR(25,47,26,48,'b');fillR(18,47,29,48,'p');
const LOOP=[];
for(let x=30;x<=46;x++)LOOP.push([x,46]);for(let y=47;y<=56;y++)LOOP.push([46,y]);
for(let x=45;x>=30;x--)LOOP.push([x,56]);for(let y=55;y>=47;y--)LOOP.push([30,y]);
LOOP.forEach(([x,y])=>{if(map[y][x]!=='b')map[y][x]='r'});

/* ---- 알칼리아 남쪽의 대리석 오아시스, 크로마의 두 지류와 숲속 유적 ---- */
fillR(70,46,72,47,'p','k');fillR(60,48,74,57,'s','k');
for(let y=48;y<=53;y++)for(let x=61;x<=69;x++)if(((x-65)/3.7)**2+((y-51)/2.1)**2<=1)wat(x,y,'koasis');
watR(19,1,24,2,'cwest');watR(27,1,32,2,'ceast');
fillR(25,3,26,3,'g','c');wb[3][25]=wb[3][26]='';                 // 두 지류가 만나는 곳의 수문 자리
fillR(9,5,16,13,'g','c');fillR(13,9,18,10,'p','c');

/* ---- 지역 스타일(경계 산의 모양을 정할 가장 가까운 지역) ---- */
const sz=[];for(let y=0;y<MH;y++)sz.push(zg[y].slice());
{const q=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(sz[y][x])q.push([x,y]);
  for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(inB(nx,ny)&&!sz[ny][nx]){sz[ny][nx]=sz[y][x];q.push([nx,ny])}}}}

/* =========================================================
   건물·사물
   ========================================================= */
const objs=[];
const O=o=>{o.w=o.w||1;o.h=o.h||1;objs.push(o);return o};
// 뉴트랄리스
O({k:'ntower',name:'균형의 탑',use:'tower',x:37,y:27,w:3,h:3});
O({k:'ninn',name:'여관 «저울과 잔»',use:'inn',x:33,y:20,w:3,h:2});
O({k:'ncourt',name:'뉴트랄리스 법원',use:'court',x:41,y:20,w:3,h:2});
O({k:'nhouse',v:1,name:'민가',use:'house',x:29,y:24,w:3,h:2});
O({k:'nhouse',v:2,name:'동쪽 구역 민가',use:'house',x:45,y:24,w:3,h:2,east:1});
O({k:'nhouse',v:3,name:'동쪽 구역 민가',use:'house',x:45,y:32,w:3,h:2,east:1});
O({k:'nstall',v:0,name:'과일 노점',use:'stall',x:30,y:31,w:2,h:1});
O({k:'nstall',v:1,name:'잡화 노점',use:'stall',x:30,y:35,w:2,h:1});
O({k:'nseal',name:'봉인된 지하 수로 문',use:'seal',x:40,y:24,w:2,h:1});
O({k:'nsluice',name:'합류 수문',use:'sluice',x:25,y:36,w:2,h:2});
O({k:'barr',v:0,x:37,y:36,hide:()=>S.q.n>=3});O({k:'barr',v:0,x:37,y:37,hide:()=>S.q.n>=3});
O({k:'barr',v:1,x:39,y:36,hide:()=>S.q.n>=3});O({k:'barr',v:1,x:39,y:37,hide:()=>S.q.n>=3});
for(const [x,y,e] of [[35,26],[41,26,1],[35,32],[41,32,1],[32,22],[44,22,1],[44,35,1],[33,34]])O({k:'nlamp',x,y,east:e,deco:1});
// 아시디아
O({k:'apalace',name:'아시디아 석영 궁전',use:'palace',x:7,y:27,w:8,h:4});
O({k:'aquartz',v:0,name:'석영 집',use:'house',x:4,y:34,w:3,h:2});
O({k:'aquartz',v:1,name:'석영 집',use:'house',x:13,y:34,w:3,h:2});
O({k:'aquartz',v:2,name:'석영 집',use:'house',x:4,y:37,w:3,h:2});
O({k:'aquartz',v:1,name:'석영 집',use:'house',x:13,y:37,w:3,h:2});
O({k:'astall',v:0,name:'향신료 노점',use:'stall',x:8,y:34,w:2,h:1});
O({k:'astall',v:1,name:'천막 노점',use:'stall',x:12,y:36,w:1,h:1});
O({k:'amine',name:'화강암 광산 입구',use:'mine',x:4,y:42,w:3,h:2});
O({k:'apipe',name:'숨겨진 유입관',use:'apipe',x:21,y:20});
O({k:'acamel',name:'짐 낙타',x:20,y:32,w:2,h:1});
// 알칼리아
O({k:'khub',name:'알칼리아 기술 허브',use:'hub',x:65,y:18,w:5,h:3});
O({k:'ktower',v:0,name:'대리석 연구탑',use:'house',x:59,y:19,w:3,h:2});
O({k:'ktower',v:1,name:'대리석 연구탑',use:'house',x:71,y:19,w:3,h:2});
O({k:'ktower',v:2,name:'대리석 주거탑',use:'house',x:59,y:25,w:3,h:2});
O({k:'ktower',v:1,name:'대리석 주거탑',use:'house',x:71,y:32,w:3,h:2});
O({k:'kdome',v:0,name:'유리 돔 온실',use:'house',x:65,y:25,w:3,h:2});
O({k:'kdome',v:1,name:'유리 돔 거주지',use:'house',x:66,y:32,w:3,h:2});
O({k:'kpharm',name:'약국',use:'house',x:71,y:24,w:3,h:2});
O({k:'kdepot',name:'방독면 보급소',use:'depot',x:55,y:32,w:3,h:2});
O({k:'kpipe',name:'산성 폐수 유입관',use:'kpipe',x:62,y:44});
const chanName=v=>S.fixed>v?'대리석 수로':S.dig>v?'무너진 수로':'모래에 묻힌 수로';
// 대리석 오아시스: 모래에 묻힌 수로를 따라가면 무너진 창고가 나온다
O({k:'kchan',v:0,get name(){return chanName(this.v)},use:'chan',x:65,y:54,w:1,h:2});
O({k:'kchan',v:1,get name(){return chanName(this.v)},use:'chan',x:65,y:56,w:3,h:1});
O({k:'kchan',v:2,get name(){return chanName(this.v)},use:'chan',x:68,y:56,w:3,h:1});
O({k:'kware',name:'무너진 창고',use:'ware',x:71,y:55,w:3,h:2});
O({k:'kquarry',name:'대리석 채석장',use:'quarry',x:60,y:54,w:3,h:3});
for(const [x,y] of [[62,48],[68,48],[61,52],[69,53],[73,50],[60,49],[74,48]])O({k:'apalm',x,y,deco:1,v:0});
for(const [x,y] of [[74,53],[60,57]])O({k:'arock',x,y,deco:1,v:0});
// 빗물 수로: 돌발 퀘스트 '산성비 경보'에서 대리석으로 된 것만 덮개를 씌운다 (m: 재료)
[[62,21,'marble'],[73,23,'glass'],[57,26,'marble'],[69,31,'marble'],[62,31,'glass']].forEach(([x,y,m],v)=>O({k:'kgut',v,m,name:'빗물 수로',use:'gut',x,y}));
// 크로마
O({k:'cmaster',name:'지시약 마스터의 집',use:'mhouse',x:29,y:4,w:4,h:3});
O({k:'cgarden',name:'지시약 정원',use:'garden',x:20,y:4,w:3,h:2});
O({k:'cmush',v:0,name:'버섯 집',use:'house',x:43,y:3,w:2,h:2});
O({k:'cmush',v:1,name:'버섯 집',use:'house',x:46,y:3,w:2,h:2});
O({k:'cmush',v:2,name:'요리사의 버섯 부엌',use:'kitchen',x:43,y:6,w:2,h:2});
O({k:'cmush',v:1,name:'버섯 집',use:'house',x:46,y:6,w:2,h:2});
for(const [x,y] of [[28,12],[33,12],[35,7],[42,12],[47,12],[23,12],[28,6]])O({k:'clitmus',name:'리트머스 나무',use:'litmus',x,y});
O({k:'cgate',name:'두 지류의 수문',use:'cgate',x:25,y:3,w:2,h:1});
O({k:'cvine',name:'가시덩굴',use:'vine',x:17,y:9,w:1,h:2,hide:()=>S.q.c1>=3});
for(const [v,x] of [[0,9],[1,12],[2,15]])O({k:'cdoor',v,name:'지시약 꽃의 문',use:'cdoor',x,y:5,w:2,h:2});
O({k:'ccart',name:'뒤집힌 마차',use:'cart',x:52,y:7,w:2,h:1,hide:()=>S.ev?.k!=='cart'});
// 테르미온
O({k:'tclock',name:'시계탑',use:'clock',x:37,y:49,w:2,h:2});
O({k:'treactor',name:'지하 중화 반응로 입구',use:'reactor',x:51,y:53,w:4,h:3});
O({k:'tfactory',v:0,name:'벽돌 공장',use:'factory',x:19,y:49,w:5,h:3});
O({k:'tfactory',v:1,name:'증기 공장',use:'factory',x:49,y:46,w:5,h:3});
for(const [x,y] of [[19,44],[28,44],[41,44],[19,57],[31,57],[41,57],[47,57]])O({k:'tterrace',name:'연립 주택',use:'house',x,y,w:4,h:2});
O({k:'ttool',name:'공장 공구함',use:'tool',x:21,y:52});
for(const [x,y] of [[36,47],[40,47],[33,52],[43,52],[28,52],[48,52],[22,46],[36,58]])O({k:'tlamp',x,y,deco:1});
// 물질
const SUBPOS={lemon:[15,24],vinegar:[8,37],soda:[16,42],soap:[59,33],lime:[65,34],ammonia:[74,26],antacid:[74,24],
  sugar:[23,5],bsoda:[48,7],hcl:[48,51],naoh:[49,51],brine:[24,51],fountain:[35,25],cola:[32,34]};
for(const id in SUBPOS){const [x,y]=SUBPOS[id];SUBS[id].x=x;SUBS[id].y=y;O({k:'sub',sid:id,name:SUBS[id].n,use:'sub',x,y})}
// pH 측정기: 왕국마다 한 대. sid는 재고 있는 물
for(const [x,y,z,sid] of [[34,25,'n','fountain'],[16,24,'a','lemon'],[66,34,'k','lime'],[24,5,'c','sugar'],[23,52,'t','brine']])O({k:'phm',z,sid,name:'pH 측정기',use:'phm',x,y});

/* =========================================================
   인물(NPC)
   ========================================================= */
const inTrial=()=>S.q.j>0&&S.q.j<4;                         // 재판이 열린 동안: 두 나라 대표와 증인이 법원 앞에 있다
const npcs=[
  {id:'nova',name:'시민 노바',x:36,y:32,dir:'down',look:'nova'},
  {id:'merchant',name:'밤의 상인',x:32,y:33,dir:'down',look:'merchant',night:true},
  {id:'rosa',name:'붉은 연합 단장 로사',x:36,y:35,dir:'right',look:'rosa',hide:()=>S.q.n>=3},
  {id:'ceru',name:'푸른 연합 단장 세룰',x:40,y:35,dir:'left',look:'ceru',hide:()=>S.q.n>=3},
  {id:'orten',name:'수문지기 오르텐',x:27,y:35,dir:'down',look:'orten'},
  {id:'marco',name:'과일 상인 마르코',x:29,y:32,dir:'right',look:'marco'},
  {id:'terra',name:'농부 테라',x:28,y:39,dir:'left',look:'terra'},
  {id:'gossipN',name:'수다쟁이 주민 벨라',x:38,y:22,dir:'down',look:'bella',wander:[36,21,39,23]},
  {id:'elder',name:'호숫가 마을 이장 사브',x:13,y:24,dir:'up',look:'elder'},
  {id:'king',name:'아시디아 왕 카르난',x:11,y:31,dir:'down',look:'king',hide:()=>inTrial()},
  {id:'keeper',name:'산 지킴이 그라니트',x:8,y:44,dir:'down',look:'keeper'},
  {id:'guard',name:'아시디아 성문 경비',x:20,y:27,dir:'left',look:'guard'},
  {id:'gossipA',name:'향신료 상인 자흐라',x:9,y:35,dir:'down',look:'zahra'},
  {id:'albe',name:'운하 기술자 알베',x:62,y:35,dir:'down',look:'albe'},
  {id:'mira',name:'보급소장 미라',x:56,y:34,dir:'down',look:'mira'},
  {id:'pharm',name:'약사 소다',x:72,y:26,dir:'down',look:'pharm'},
  {id:'gossipK',name:'연구원 루멘',x:67,y:28,dir:'down',look:'lumen',wander:[65,27,69,29]},
  {id:'iris',name:'지시약 마스터 이리스',x:30,y:7,dir:'down',look:'iris',hide:()=>inTrial()&&S.wit.c},
  {id:'cook',name:'버섯 마을 요리사 포포',x:45,y:8,dir:'down',look:'cook'},
  {id:'gossipC',name:'숲의 요정 피오',x:41,y:11,dir:'down',look:'fio',wander:[40,11,48,12]},
  {id:'heron',name:'발전소장 헤론',x:52,y:56,dir:'up',look:'heron'},
  {id:'gossipT',name:'정비공 볼트',x:34,y:53,dir:'down',look:'bolt',wander:[32,53,44,54]},
  {id:'clockk',name:'시계탑지기 틱',x:36,y:51,dir:'down',look:'tick'},
  // 알칼리아: 물장수, 대통령, 채석장 지킴이
  {id:'water',name:'물장수 와디',x:70,y:50,dir:'left',look:'water'},
  {id:'pres',name:'알칼리아 대통령 셀렌',x:67,y:21,dir:'down',look:'pres',hide:()=>inTrial()},
  {id:'quarry',name:'채석장 지킴이 마르모',x:63,y:55,dir:'down',look:'quarry'},
  // 테르미온: 기관사, 화물 담당
  {id:'driver',name:'기관사 모터',x:34,y:47,dir:'down',look:'driver',hide:()=>inTrial()&&S.wit.t},
  {id:'cargo',name:'화물 담당 로프',x:32,y:48,dir:'down',look:'cargo'},
  // 크로마: 벌에 쏘인 아이, 돌발 퀘스트의 마부
  {id:'kid',name:'벌에 쏘인 아이 니아',x:22,y:7,dir:'down',look:'kid'},
  {id:'carter',name:'마부 콜',x:54,y:8,dir:'left',look:'carter',hide:()=>S.ev?.k!=='cart'},
  // 재판: 소환장이 온 뒤 법원 앞에 모인다
  {id:'judge',name:'재판관 리브라',x:42,y:22,dir:'down',look:'judge'},
  {id:'king2',name:'아시디아 왕 카르난',x:41,y:23,dir:'right',look:'king',hide:()=>!inTrial()},
  {id:'pres2',name:'알칼리아 대통령 셀렌',x:43,y:23,dir:'left',look:'pres',hide:()=>!inTrial()},
  {id:'iris2',name:'지시약 마스터 이리스',x:40,y:21,dir:'right',look:'iris',hide:()=>!(inTrial()&&S.wit.c)},
  {id:'driver2',name:'기관사 모터',x:44,y:23,dir:'left',look:'driver',hide:()=>!(inTrial()&&S.wit.t)},
  // 편지를 들고 플레이어를 찾아온다
  {id:'post',name:'집배원 핀',x:38,y:47,dir:'down',look:'post',hide:()=>!S.postOn},
  {id:'boss',name:'백색의 수장',x:38,y:30,dir:'down',look:'boss',hide:()=>!S.bossOn}
];

/* ---- 장식(나무·바위·선인장 등): 길과 중요한 곳은 비워 둔다 ---- */
const keep=[];for(let y=0;y<MH;y++)keep.push(Array(MW).fill(0));
const keepR=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inB(x,y))keep[y][x]=1};
for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if('pbrF'.includes(map[y][x]))keepR(x-1,y-1,x+1,y+1)}
objs.forEach(o=>keepR(o.x-1,o.y-1,o.x+o.w,o.y+o.h+1));
npcs.forEach(n=>{keepR(n.x-1,n.y-1,n.x+1,n.y+1);if(n.wander)keepR(...n.wander)});
for(const r in ROLES)keepR(ROLES[r].x-1,ROLES[r].y-1,ROLES[r].x+1,ROLES[r].y+1);
keepR(40,3,40,8);keepR(41,8,41,8);keepR(35,3,40,5);   // 숨은 폭포로 가는 틈
keepR(20,20,21,27);keepR(12,21,17,21);keepR(1,17,3,25);keepR(1,17,19,18);  // 아시디아 북쪽 길
keepR(14,40,21,45);keepR(1,44,13,45);
keepR(25,31,27,35);keepR(28,38,36,40);
keepR(59,37,69,45);
keepR(18,1,33,4);keepR(9,7,18,13);keepR(52,6,55,9);keepR(40,21,45,24);keepR(31,47,35,49);
const DECO={c:[['ctree',.42],['cbush',.06],['cglow',.03]],a:[['apalm',.05],['acactus',.05],['acrystal',.04],['arock',.03]],
  n:[['ncypress',.12]],k:[['kcrystal',.05],['kvent',.03]],t:[['tcrate',.05],['tpipe',.04]]};
// 장식은 길을 끊지 않을 때만 놓는다 (연결성 검사)
const occ=[];for(let y=0;y<MH;y++)occ.push(Array(MW).fill(0));
objs.forEach(o=>{for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)occ[y][x]=1});
const blk=(x,y)=>!inB(x,y)||'MWQwfF'.includes(map[y][x])||occ[y][x];
function reachN(){const sx=ROLES.tech.x,sy=ROLES.tech.y,seen=new Uint8Array(MW*MH),q=[sx+sy*MW];seen[q[0]]=1;let n=0;
  while(q.length){const i=q.pop(),x=i%MW,y=(i-x)/MW;n++;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(blk(nx,ny))continue;const j=nx+ny*MW;if(!seen[j]){seen[j]=1;q.push(j)}}}return {n,seen}}
// 주변 8칸만 보고 길이 갈라질 수 있는지 빠르게 판단 (애매하면 전체 검사)
function risky(x,y){const R=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].map(([dx,dy])=>!blk(x+dx,y+dy));
  const par={1:1,3:3,5:5,7:7},f=a=>par[a]===a?a:(par[a]=f(par[a]));
  for(const [a,c,b] of [[1,2,3],[3,4,5],[5,6,7],[7,0,1]])if(R[a]&&R[c]&&R[b])par[f(a)]=f(b);
  return new Set([1,3,5,7].filter(i=>R[i]).map(f)).size>1}
let RS=reachN();
for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
  if(map[y][x]!=='g'||keep[y][x])continue;
  const z=zg[y][x];if(!z||!DECO[z])continue;
  if(z==='n'&&inner[y][x])continue;
  if((z==='k'||z==='t')&&hash(x,y,5)>.5)continue;
  const h=hash(x,y,9);let acc=0,k=null;
  for(const [kk,p] of DECO[z]){acc+=p;if(h<acc){k=kk;break}}
  if(!k)continue;
  const was=RS.seen[x+y*MW];occ[y][x]=1;
  if(risky(x,y)){const r=reachN();if(r.n<RS.n-was){occ[y][x]=0;continue}RS=r}else if(was)RS.n--;
  O({k,x,y,deco:1,v:Math.floor(hash(x,y,3)*4)});
}
const og=[];for(let y=0;y<MH;y++)og.push(Array(MW).fill(null));
objs.forEach(o=>{for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)og[y][x]=o});
const objAt=(x,y)=>{const o=inB(x,y)?og[y][x]:null;return o&&!(o.hide&&o.hide())?o:null};
