/* =========================================================
   효과음: 종이 · 유리 · 나무 · 금속 · 돌 · 물의 음색을 만들고, 상황마다 섞어서 낸다
   높이가 있는 소리는 지금 흐르는 음악의 으뜸음에 맞춘다
   ========================================================= */
Object.assign(VOICE,(({part,nz,add,sweep,bub})=>{
  const u1=()=>wn()*.5+.5,TAU=Math.PI*2,hump=(q,c,w)=>Math.exp(-(((q-c)/w)**2)),ex=(d,a=1)=>t=>a*Math.exp(-t*d);
  const at=(t0,F)=>sr=>{const g=F(sr)[1],n0=Math.round(t0*sr);return [0,(i,t)=>i<n0?0:g(i-n0,t-n0/sr)]};       // 조금 늦게 시작
  const amp=(a,F)=>sr=>{const g=F(sr)[1];return [0,(i,t)=>g(i,t)*a]},pit=(f,F)=>sr=>[f,F(sr)[1]];
  // 종이와 나뭇잎: 세기가 제각각인 바스락이 den 모양으로 흩어진다. soft가 있으면 끝이 둥글다
  const grain=(n,len,lo,hi,d,den,soft)=>sr=>{
    const G=[];while(G.length<n){const q=u1();if(u1()<den(q))G.push([q*len,-Math.log(1-u1()*.97)*.34])}G.sort((a,b)=>a[0]-b[0]);
    let j=0,e=0,s=0,a=0,b=0;const k=Math.exp(-d/sr),ks=soft?1-Math.exp(-soft/sr):1,kl=1-Math.exp(-TAU*hi/sr),kh=1-Math.exp(-TAU*lo/sr);
    return [0,(i,t)=>{while(j<n&&G[j][0]<=t)e+=G[j++][1];e*=k;s+=(e-s)*ks;a+=(wn()-a)*kl;b+=(a-b)*kh;return (a-b)*s*2}]};
  // 긁히거나 두드려진 물체가 제 높이들로 울린다. R: [높이, 세기, 잦아드는 빠르기], imp: 순간마다 받는 힘
  const ring=(R,imp)=>sr=>{
    const O=R.map(([f,g,d])=>{const w=TAU*f/sr,k=Math.exp(-d/sr);return [0,0,Math.cos(w)*k,Math.sin(w)*k,g]}),E=imp(sr);
    return [0,(i,t)=>{const e=E(t);let v=0;for(const o of O){if(e)o[0]+=e*o[4];v+=o[1];const x=o[0];o[0]=x*o[2]-o[1]*o[3];o[1]=x*o[3]+o[1]*o[2]}return v}]};
  // 뻑뻑한 것이 걸렸다 미끄러지기를 되풀이하는 힘 (경첩, 밸브, 까마귀 목청)
  const slip=(rate,env,jit=.15)=>sr=>{let p=0,th=1;return t=>{const a=env(t);if(a<=0)return 0;p+=rate(t)/sr;if(p<th)return 0;p=0;th=1+wn()*jit;return a*(.7+u1()*.3)}};
  const clunk=add(part(415,[[1,.46,30],[1.77,.34,38],[2.91,.26,48],[5.43,.13,75]]),sweep(140,72,40,26,.5),nz(300,3600,ex(120,.6)));
  const rap=add(part(208,[[1,.42,34],[1.71,.4,44],[2.93,.38,56],[4.7,.3,78],[7.1,.14,120]]),nz(600,3600,ex(170,1.3)));
  const shake=add(part(540,[[1,.3,58],[1.83,.26,70],[2.94,.2,92],[4.72,.1,130]]),nz(600,4600,ex(170,.42)));
  const turn3=[0,.36,.72];
  return {
    // 종이, 펜, 책
    paper0:[.56,add(grain(120,.5,1800,9500,420,q=>Math.max(hump(q,.16,.12),.85*hump(q,.6,.2))),nz(900,5200,t=>.16*(hump(t,.08,.05)+.8*hump(t,.3,.09))))],
    paper1:[.4,add(grain(64,.34,2000,9000,460,q=>hump(q,.25,.22)),nz(1100,5600,t=>.2*hump(t,.09,.06)))],
    pen:[.84,sr=>{const N=[[0,.12,1],[.155,.08,.8],[.27,.17,1],[.475,.07,.75],[.585,.2,.95]],kl=1-Math.exp(-TAU*7600/sr),kh=1-Math.exp(-TAU*2200/sr);let a=0,b=0;
      return [0,(i,t)=>{a+=(wn()-a)*kl;b+=(a-b)*kh;let e=0;for(const [s,l,v] of N){const q=(t-s)/l;if(q>0&&q<1)e=v*Math.sin(Math.PI*q)**.7*(.62+.38*Math.sin(TAU*(96+60*q)*t))}return (a-b)*e*1.1}]}],
    stamp:[.3,add(sweep(190,84,38,24,.85),nz(180,2400,ex(80,1.1)),part(520,[[1,.2,60]]))],
    book:[.85,add(nz(260,1700,t=>.3*hump(t,.07,.05)),at(.15,add(sweep(132,64,30,17,.9),nz(110,1500,ex(55,1.2)))),at(.2,grain(70,.5,1500,7500,380,q=>hump(q,.2,.3))))],
    swipe:[.2,nz(1600,9000,t=>.8*Math.sin(Math.min(1,t/.17)*Math.PI)**.8*(.3+t*4))],
    // 유리병
    clink0:[.6,pit(2349,add(part(2349,[[1,.42,11],[1.007,.2,10],[2.43,.26,19],[4.15,.12,34]]),nz(3000,11000,ex(520,.5))))],
    clink1:[.5,pit(3136,add(part(3136,[[1,.36,15],[1.009,.16,14],[2.31,.24,24],[3.9,.1,40]]),nz(3500,11000,ex(600,.5))))],
    // 나무
    knock:[.7,add(rap,at(.17,amp(.78,rap)),at(.335,amp(.9,rap)))],
    tock:[.28,pit(349,add(part(349,[[1,.7,30],[2.71,.2,62],[5.15,.08,110]]),nz(700,4200,ex(300,.3))))],
    door:[1.25,add(ring([[520,.5,150],[985,.42,190],[1610,.3,240],[2550,.14,320]],slip(t=>30+62*Math.sin(Math.min(1,t/.7)*Math.PI)+9*Math.sin(t*31),t=>t<.7?.45*Math.sin(t/.7*Math.PI)**.6:0)),at(.78,add(amp(.7,clunk),amp(.5,rap))))],
    // 금속
    latch:[.5,add(part(1660,[[1,.16,70],[1.74,.13,90],[2.6,.08,120]]),nz(900,6000,ex(260,.35)),at(.09,clunk))],
    rattle:[.62,add(...[[0,1],[.085,.7],[.16,.85],[.29,.6],[.355,.4]].map(([s,a])=>at(s,amp(a,shake))))],
    metal0:[1,pit(622,add(part(622,[[1,.36,6],[2.76,.32,9],[5.4,.18,15],[8.93,.07,24]]),nz(2000,9000,ex(420,.5))))],
    metal1:[.5,pit(466,add(part(466,[[1,.5,16],[2.1,.3,22],[3.87,.2,34],[6.2,.08,50]]),nz(900,6000,ex(260,.5))))],
    valve:[1.6,add(ring([[880,.34,90],[1460,.3,120],[2350,.2,170],[3900,.1,240]],slip(t=>{const q=(t%.36)/.25;return 118+105*Math.sin(Math.min(1,q)*Math.PI)+14*Math.sin(t*47)},t=>{const q=(t%.36)/.25;return t<1.08&&q<1?.3*Math.sin(q*Math.PI)**.7:0},.1)),...turn3.map(s=>at(s+.26,amp(.22,shake))),at(1.12,clunk))],
    // 돌
    rock0:[.42,add(part(690,[[1,.5,70],[1.93,.4,88],[2.87,.28,112],[4.61,.16,150]]),sweep(150,88,45,38,.5),nz(500,5200,ex(120,.8)),at(.05,grain(16,.28,900,6500,420,q=>Math.exp(-q*3))))],
    rock1:[.46,add(part(545,[[1,.55,62],[1.87,.4,80],[2.94,.26,104],[4.4,.16,140]]),sweep(132,76,42,34,.55),nz(420,4400,ex(105,.8)),at(.06,grain(20,.32,800,5600,380,q=>Math.exp(-q*3))))],
    // 천, 알약, 나뭇잎, 물
    cloth:[.62,add(nz(280,3600,t=>.8*(hump(t,.07,.045)+.7*hump(t,.22,.05)+.85*hump(t,.4,.07))*(.7+.3*Math.sin(t*210))),at(.17,part(2900,[[1,.16,70],[1.62,.1,90]])),at(.36,part(3300,[[1,.18,60],[1.7,.1,85]])))],
    pills:[.62,ring([[1080,.25,150],[2650,.5,230],[4100,.4,300],[6200,.2,420]],sr=>t=>{const q=t/.5;return q<1&&u1()<88*(hump(q,.12,.12)+.9*hump(q,.5,.12)+.6*hump(q,.86,.1))/sr?.3+u1()*.6:0})],
    rustle:[.95,grain(170,.8,2300,9800,150,q=>Math.max(hump(q,.22,.16),.75*hump(q,.66,.2)),900)],
    dip:[.8,add(nz(350,5200,t=>.7*Math.exp(-t*13)*Math.min(1,t*70)),at(.05,bub(9,.45,520,1300,.4)))],
    // 연출: 삐걱이는 대륙, 거꾸로 부풀어 오르는 울림, 불 붙는 등불
    groan:[2.3,add(ring([[168,.5,20],[281,.42,24],[447,.32,32],[790,.18,46]],slip(t=>9+7*Math.sin(t*2.1)+3*Math.sin(t*5.3),t=>t<1.7?.5*Math.sin(Math.PI*t/1.7)**.8:0,.35)),nz(30,150,t=>2.6*Math.min(1,t*4)*Math.exp(-t*1.7)))],
    swell:[1.7,sr=>{const L=1.6,Q=[[1,.3],[1.5,.2],[2,.22],[3,.13],[4.02,.08]].map(([r,a])=>[TAU*mHz(62)*r/sr,a]);let h=0;return [mHz(62),(i,t)=>{if(t>L)return 0;const e=Math.exp((t-L)*2.9)*Math.min(1,(L-t)*28),w=wn();let v=(w-h)*.16;h+=(w-h)*.45;for(const [o,a] of Q)v+=Math.sin(o*i)*a;return v*e}]}],
    whoomp:[.7,add(nz(110,1300,t=>1.2*Math.min(1,t*22)*Math.exp(-t*7)),part(3400,[[1,.1,160]]))],
    // 짐승: 목청 떨림에 입 모양(울림 자리)을 씌운다
    mew:[.78,sr=>{const G=new Float32Array(15),L=.7;let p=0,n=0;return [0,(i,t)=>{const q=t/L;if(q>=1)return 0;const f=lerp(455,690,hump(q,.38,.27))-70*q+6*Math.sin(t*36);p+=TAU*f/sr;
      if(!(i&63)){const a=lerp(640,1240,hump(q,.45,.24)),b=lerp(1750,2350,hump(q,.42,.26));for(let h=1;h<15;h++){const x=h*f;G[h]=1/(1+((x-a)/170)**2)+.5/(1+((x-b)/260)**2)+.22/(1+((x-3700)/420)**2)}}
      let v=0;for(let h=1;h<15;h++)v+=Math.sin(p*h)*G[h];n+=(wn()-n)*.4;return (v*.42+n*.05)*Math.min(1,q*11)*Math.sqrt(1-q)}]}],
    purr:[1.9,nz(50,760,t=>{const x=.5+.5*Math.sin(TAU*25*t);return 1.7*x*x*x*Math.sin(Math.PI*Math.min(1,t/1.85))**.6})],
    coo:[1.25,sr=>{let p=0;return [0,(i,t)=>{for(const [s,l,a,b,v] of [[0,.2,395,425,.55],[.27,.52,420,505,1],[.86,.26,430,392,.6]]){const q=(t-s)/l;if(q>=0&&q<1){p+=TAU*(a+(b-a)*Math.sin(q*Math.PI*.62))/sr;return (Math.sin(p)+.16*Math.sin(p*2)+.05*Math.sin(p*3))*Math.sin(Math.PI*q)**.6*v*(.72+.28*Math.sin(TAU*23*t))}}return 0}]}],
    caw:[.42,ring([[1180,.5,900],[1950,.4,1100],[2900,.2,1400]],slip(t=>505-190*t+20*Math.sin(t*60),t=>t<.36?.8*Math.min(1,t*40)*Math.sqrt(1-t/.36):0,.1))],
    frog:[.5,ring([[760,.5,130],[1480,.35,180],[2300,.16,240]],slip(t=>58+14*Math.sin(t*20),t=>t<.16?.5*Math.sin(t/.16*Math.PI):t>.24&&t<.42?.6*Math.sin((t-.24)/.18*Math.PI):0,.12))]
  }})(SYN));

/* ---------- 내는 방법 ---------- */
const tonic=()=>AU.T?AU.T.m:62,third=()=>AU.T&&AU.T.sc[2]===3?3:4;
// 기쁜 소리는 단조 왕국에서도 같은 음계 안의 장조 화음(나란한조)으로 울린다. 장조 기준 음을 넣으면 옮겨 준다
const up=(...L)=>{const j=third()===4?0:tonic()>66?-9:3;return L.map(s=>s+j)};
// 으뜸음에서 s반음 위의 음을 d초 뒤에
const son=(k,s,d=0,v=.2,o)=>{const m=tonic()+s;hit(k==='harp'?harpOf(m):k,{f:mHz(m),t:AU.x.currentTime+d,v,...o})};
// 재료 소리: 되풀이해도 똑같이 들리지 않게 높이를 조금씩 바꾼다
const raw=(k,d=0,v=.3,o={})=>hit(k,{t:AU.x.currentTime+d,v,...o,r:(o.r||1)*(.95+Math.random()*.1)});
// 유리와 금속은 제 높이에서 가장 가까운 화음 음으로 옮겨 음악과 부딪치지 않게 한다
const tun=(k,d=0,v=.3,o={})=>{const b=AU.B[k];if(!b)return;const m0=69+12*Math.log2((o.f||b.f)/440),C=[0,third(),7];let m=0,e=99;
  for(let i=Math.floor(m0)-5;i<=m0+6;i++)if(C.includes(((i-tonic())%12+12)%12)&&Math.abs(i-m0)<e){e=Math.abs(i-m0);m=i}hit(k,{t:AU.x.currentTime+d,v,...o,f:mHz(m)})};
// 바람과 물살: 잡음을 거르는 높이와 세기를 시간에 따라 옮긴다
function gust(sec,type,F,q,v,o={}){const x=AU.x,b=AU.B[o.b||'pink'];if(!b)return;const t=x.currentTime+(o.d||0),s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain();s.buffer=b;s.loop=true;s.loopEnd=b.end||0;f.type=type;f.Q.value=q;
  F.forEach(([k,hz],i)=>i?f.frequency.exponentialRampToValueAtTime(hz,t+sec*k):f.frequency.setValueAtTime(hz,t));g.gain.setValueAtTime(0,t);for(const [k,a] of o.e||[[.4,1],[1,0]])g.gain.linearRampToValueAtTime(v*a,t+sec*k);
  s.connect(f);f.connect(g);g.connect(AU.sfx);g.connect(AU.G(o.wet||.2,AU.wet));s.start(t,Math.random()*2);s.stop(t+sec+.05)}
// 기계가 도는 소리: 톱니 소리의 간격과 웅웅거림이 함께 빨라지거나(up) 느려진다
function gears(up){const x=AU.x,t=x.currentTime,o=x.createOscillator(),f=x.createBiquadFilter(),g=x.createGain(),n=12;o.type='sawtooth';f.type='lowpass';f.frequency.value=620;
  o.frequency.setValueAtTime(up?34:112,t);o.frequency.exponentialRampToValueAtTime(up?112:30,t+2.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(up?.05:.09,t+.25);g.gain.linearRampToValueAtTime(up?.1:.05,t+2);g.gain.linearRampToValueAtTime(0,t+2.9);
  o.connect(f);f.connect(g);g.connect(AU.sfx);o.start(t);o.stop(t+3);for(let i=0;i<n;i++){const k=i/n,d=up?2.6*(1-(1-k)**2):2.6*k*k;hit(i%2?'i':'o',{t:t+.05+d,v:.3,r:.8,wet:.15})}}
// 큰 소리가 날 때 음악이 잠깐 물러난다
function duck(sec,k=.5){const g=AU.dk.gain,t=AU.x.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,.05);g.setTargetAtTime(1,t+sec,.45)}
const run=(k,L,d,gap,v,o)=>L.forEach((s,i)=>son(k,s,d+i*gap,v*(1-i*.03),o));      // 차례로 이어 치기

/* ---------- 물건을 얻을 때: 물건의 재료 소리 ---------- */
const GOT={
  glass(){tun('clink0',0,.34,{pan:-.12});tun('clink1',.1,.26,{pan:.12})},
  leaf(){raw('rustle',0,.1);raw('paper1',.2,.15)},
  metal(){tun('metal0',0,.26);tun('metal1',.14,.24)},
  cloth(){raw('cloth',0,.38)},
  pill(){raw('pills',0,.3)},
  stone(){raw('rock0',0,.36);raw('rock1',.2,.3)},
  key(){raw('swipe',0,.36);tun('clink0',.14,.22)}
};
/* ---------- 장면마다: 이야기에 나오는 일을 소리로 들려준다 ---------- */
const CUT={
  sky(){gust(5,'bandpass',[[0,240],[.4,820],[1,260]],.7,.5);run('glass',[0,7,14],.7,.55,.08,{wet:.5})},
  lake(){raw('dip',.1,.2,{wet:.3});run('oud',[-12,-5,0],.3,.2,.26,{wet:.3})},
  canal(){run('glass',[7,12,19],.15,.22,.14,{wet:.4})},
  woods(){raw('rustle',0,.08);run('kalimba',[0,7,12],.3,.18,.17,{wet:.35})},
  yard(){raw('toot',.15,.2,{wet:.5});[.9,1.2,1.5,1.8].forEach((d,i)=>raw('chuf',d,.34-i*.05))},
  tower(){gears(0);son('big',-12,2.7,.2,{wet:.5});son('bell',12,2.7,.1,{wet:.5});raw('groan',2.2,.4)},
  gem(){duck(3);son('swell',0,0,.5);run('glass',[0,7,12,19,24],1.6,.09,.12,{wet:.5});son('big',-12,1.6,.18,{wet:.4})},
  final(){duck(3.5);gust(4.5,'bandpass',[[0,220],[.35,2600],[1,700]],.8,.34,{wet:.4});run('glass',[0,7,12,19,24,31],.3,.14,.12,{wet:.5});son('big',-12,.9,.2,{wet:.5})},
  river(){duck(2.4);raw('gate',0,.34,{r:.85});gust(4,'lowpass',[[0,180],[.45,2600],[1,900]],.4,.5,{b:'white',d:.4,e:[[.12,.15],[.45,1],[.7,.55],[1,0]]});raw('drain',.7,.34);raw('pour',1.5,.3)},
  bridge(){raw('door',0,.26,{r:.8});raw('wood0',.95,.6,{r:.62});raw('wood1',1.2,.5,{r:.6,pan:.2});raw('wood0',1.55,.55,{r:.55,pan:-.2});run('harp',[0,7,12],2.1,.13,.3)},
  shore(){duck(1.8);raw('dip',0,.3);run('glass',[0,7,12,19,24],.25,.13,.13,{wet:.5})},
  gas(){gust(3.4,'bandpass',[[0,420],[.35,1500],[1,300]],.8,.46);hit('bird3',{t:AU.x.currentTime+1.9,v:.16,pan:.3,wet:.3});run('glass',[7,12,19],1.3,.16,.1,{wet:.5})},
  falls(){gust(3.2,'lowpass',[[0,300],[.4,1900],[1,800]],.4,.28,{b:'white'});run('kalimba',[0,7,12,19],.5,.15,.18,{wet:.35})},
  react(){duck(2.4);gears(1);raw('hiss',.5,.44);raw('hiss',2.3,.56,{r:.8});[2.7,3,3.25,3.5].forEach(d=>raw('chuf',d,.46));run('harp',[0,7,12],2.4,.12,.3)},
  train(){raw('toot',.15,.32,{wet:.35});[1.1,1.45,1.75,2,2.2].forEach(d=>raw('chuf',d,.4))},
  wall(){duck(2);for(let i=0;i<7;i++)raw(i%2?'rock1':'rock0',i*.27+Math.random()*.05,.4,{pan:(i%3-1)*.3});tun('metal0',.42,.09);tun('metal0',1.24,.09,{pan:.3});run('glass',[12,19,24],2,.12,.13,{wet:.5})},
  oasis(){raw('dip',.1,.22,{wet:.3});run('oud',[-5,0,7],.35,.2,.24,{wet:.3});run('glass',[12,19],1.1,.16,.1,{wet:.5})},
  gate(){duck(2);raw('gate',0,.32,{r:.9});gust(3.4,'lowpass',[[0,200],[.45,2300],[1,800]],.4,.42,{b:'white',d:.4});raw('pour',1.3,.28)},
  ruins(){raw('rustle',0,.16);raw('groan',.6,.34,{r:.85});run('kalimba',[0,5,12],1.4,.2,.15,{wet:.45})},
  court(){son('big',-12,.05,.2,{wet:.5});raw('door',.2,.24,{r:.72})},
  loco(){raw('hiss',.1,.26);raw('chuf',.9,.26,{r:.75})},
  field(){raw('rustle',0,.12);raw('rustle',.55,.1,{pan:.3});run('kalimba',up(0,4,7,12,16),.4,.14,.18,{wet:.2})}
};
/* ---------- 상황별 효과음 ---------- */
const FXS={
  // 단추, 창, 대화
  pick:()=>tun('pick',0,1.1),nav:()=>tun('pick',0,.7,{f:1580}),next:()=>tun('pick',0,.5,{f:930}),close:()=>tun('pick',0,1,{f:790}),
  hey(){tun('pick',0,1,{f:1180});tun('pick',.075,.9,{f:1700})},page:()=>raw('page',0,.4),book:()=>raw('book',0,.42),bag(){raw('cloth',0,.34);raw('latch',.13,.26)},
  letter(){raw('paper0',0,.24);run('harp',up(7,12,16,19),.45,.11,.32);son('bell',up(24)[0],.9,.08,{wet:.3})},lab(){tun('clink0',0,.3);raw('latch',.1,.38)},
  blip(w){let h=0;for(const c of w||'')h=(h*31+c.charCodeAt(0))%997;hit('say',{r:.62+(h%60)/60*.95+Math.random()*.08,v:.34})},
  // 얻기, 배우기
  got(k){GOT[k]?.();run('harp',up(7,12,16),.2,.08,.3);son('bell',up(24)[0],.36,.07,{wet:.2})},
  note(rumor){raw('paper0',0,.2);run('harp',rumor?[13,12]:[12,19],.28,.12,.32)},                     // 소문은 반음 어긋난 수상한 가락
  dex(d=0){raw('pen',d,.42);raw('stamp',d+.84,.5);son('bell',19,d+.9,.08,{wet:.2})},
  mile(){duck(1);run('harp',up(0,4,7,12,16,19,24),0,.07,.32);son('bell',up(31)[0],.5,.1,{wet:.4})},
  goal(){run('harp',[0,7],0,.13,.26);son('bell',19,.26,.07,{wet:.2})},
  quest(main){if(main){duck(1.4,.6);son('big',-12,0,.1,{wet:.4})}run('harp',main?[0,7,12,19]:[7,12,19],0,.1,.34);son('bell',main?24:19,main?.44:.32,.1,{wet:.35})},
  solved(){run('harp',up(7,12,16),0,.09,.3);son('bell',up(24)[0],.29,.09,{wet:.3})},
  sell(ok){raw(ok?'paper1':'paper0',0,.2);if(ok)run('glass',[7,12],.18,.12,.15,{wet:.2});else FXS.no(.22)},
  // 맞고 틀림
  yes(){run('harp',[7,12],0,.09,.36);son('bell',24,.09,.09,{wet:.15})},
  good(d=0){duck(.9);up(0,4,7,12,16).forEach((s,i)=>{son('harp',s,d+i*.09,.36);if(i>1)son('bell',s+12,d+i*.09,.11,{wet:.3})})},
  no(d=0){son('tock',15,d,.5);son('tock',12,d+.15,.5)},
  bad(){const t=AU.x.currentTime;hit('harp3',{f:mHz(45),t,v:.44});hit('harp3',{f:mHz(46),t:t+.03,v:.32});hit('D',{t,v:.3,r:.8});FXS.no(.05)},
  sway(k=1){duck(1.2,.6);raw('groan',0,.7*k);son('big',-12,.1,.08*k,{wet:.3});son('glass',6,.15,.12*k,{wet:.4});son('glass',5,.55,.1*k,{wet:.4})},
  warn(){raw('hiss',0,.4,{r:1.3});FXS.no(.1)},
  // 사물
  knock(z){if(z==='k'){tun('clink1',0,.34,{f:1568});tun('clink1',.17,.28,{f:1568})}else raw('knock',0,.4,{r:{a:1.18,c:.8,t:.94}[z]||1})},
  inn(){raw('door',0,.46);son('bell',24,.5,.15,{wet:.2});son('bell',31,.66,.1,{wet:.2})},crate(){son('tock',7,0,.5);tun('clink1',.13,.28)},
  lock:()=>raw('rattle',0,.9),card(){raw('swipe',0,.36);son('bell',19,.2,.17);son('bell',24,.32,.17);raw('latch',.6,.46)},
  valve(){raw('valve',0,.62);raw('drain',1.1,.3,{r:.8})},tool(){raw('latch',0,.5);tun('metal1',.3,.24)},pipe:()=>raw('drain',0,.38,{r:.9}),
  hub(){run('glass',[19,19,24],0,.2,.1,{wet:.2})},mine(){[[0,.34],[.3,.13],[.6,.06]].forEach(([d,v])=>raw('rock1',d,v,{wet:v}));gust(2.4,'bandpass',[[0,180],[.5,330],[1,170]],2,.5)},
  palace(){tun('clink0',0,.16);run('glass',[12,19],.08,.12,.12,{wet:.4})},leaf:()=>raw('rustle',0,.12),
  steam(){raw('hiss',0,.5);tun('metal1',.04,.16)},cold:()=>tun('metal1',0,.4,{f:392,wet:.15}),
  clock(){[0,.5,1,1.5].forEach((d,i)=>hit(i%2?'o':'i',{t:AU.x.currentTime+d,v:.5,wet:.1}));son('big',0,.1,.08,{wet:.3})},
  dip:()=>raw('dip',0,.62),gravel(){raw('gravel0',0,.62);raw('sand0',.14,.5)},
  vial(){tun('clink0',0,.3,{pan:-.1});tun('clink1',.11,.22,{pan:.1})},open(){raw('latch',0,.5);raw('groan',.15,.5,{r:1.5});run('harp',[7,12],.5,.09,.34)},
  flow(){raw('valve',0,.46,{r:1.3});gust(2.4,'lowpass',[[0,260],[.4,2200],[1,700]],.4,.4,{b:'white',d:.5})},
  // 실험: 색이 바뀌면 맑은 음이 따라온다
  pour:()=>hit('pour',{v:.5}),gate(){hit('gate',{v:.44});hit('pour',{v:.4,t:AU.x.currentTime+.62,r:.8})},drain:()=>hit('drain',{v:.55}),
  drip(){hit('drop',{v:.55,r:.8,wet:.25});hit('drop',{t:AU.x.currentTime+.26,v:.42,r:1.08,pan:.15,wet:.25})},cloth(){raw('cloth',0,.3)},
  drop(change){hit('drop',{v:.8,r:.9+Math.random()*.25,wet:.12});if(change)run('glass',[12,19],.2,.09,.09,{wet:.2})},
  tink:n=>son('bell',12+[0,2,4,7,9,12,14,16][Math.min(7,n||0)],0,.19,{wet:.1}),
  // 장면
  begin(){duck(2.4);son('swell',0,0,.5);son('big',-12,1.6,.17,{wet:.4});run('harp',[0,7,12,12+third(),19,24],1.6,.1,.32)},
  zone(){const m={n:62,a:64,k:67,c:69,t:60}[S.zone]||62,t=AU.x.currentTime+.1;hit('big',{f:mHz(m-24),t,v:.1,wet:.4});[0,7,12].forEach((s,i)=>hit('glass',{f:mHz(m+s),t:t+.12+i*.16,v:.13,wet:.35}))},
  shard(){duck(1.8);up(0,7,12,16,19,24).forEach((s,i)=>son('glass',s,.05+i*.11,.17,{wet:.45}));son('big',up(-12)[0],.6,.16,{wet:.4})},
  cut:k=>CUT[k]?.(),boss(){duck(2.6,.35);son('big',-24,0,.24,{wet:.5});son('bell',0,0,.2,{wet:.5});son('bell',1,.55,.16,{wet:.5});raw('D',0,.46,{r:.8});raw('D',.55,.4,{r:.75});raw('groan',.2,.7)},
  fin(){duck(3);run('harp',[0,7,12,12+third(),19,24],0,.11,.38);run('glass',[12,19,24,31],.7,.16,.14,{wet:.5});son('big',-12,.7,.24,{wet:.5})},
  night(){run('glass',[19,12+third(),12,7],0,.3,.14,{wet:.4});raw('owl',1.5,.3,{wet:.4})},morning(){run('kalimba',up(7,12,16,19),0,.2,.18,{wet:.25});hit('bird1',{t:AU.x.currentTime+.8,v:.16,pan:-.3,wet:.3})},
  lamp(){for(let i=0;i<3;i++)raw('whoomp',i*.34+Math.random()*.1,.6-i*.12,{pan:[-.2,.4,-.5][i]})},
  // 살아 있는 것
  flap:()=>raw('flap',0,.8,{pan:Math.random()-.5}),plop:()=>raw('plop',0,.42,{r:.95+Math.random()*.35,pan:Math.random()-.5,wet:.1}),mew:o=>raw('mew',0,.2,{pan:o?panOf(o.x,o.z):0,r:o?.9+(o.c.charCodeAt(1)%7)*.04:1,wet:.12})
};
const FXW=new Set(['blip','tink','plop','flap','mew','cut','lamp']);      // 저절로 나는 소리: 단추 소리를 대신하지 않는다
function SFX(n,a){if(!FXW.has(n))AU.fx=performance.now();if(!AU.on)return;if(AU.L&&AU.x.state==='running')FXS[n]?.(a);else if(n==='begin')AU.wait=[n,a]}
// 따로 정한 소리가 없는 단추도 눌리면 가볍게 톡 소리를 낸다
addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!['snd','btnA','btnR'].includes(b.id)&&performance.now()-AU.fx>70)SFX('pick')});
addEventListener('change',e=>{if(e.target.tagName==='SELECT')SFX('nav')});
let _nvT=0;addEventListener('input',e=>{if(e.target.type==='range'&&performance.now()-_nvT>70){_nvT=performance.now();SFX('nav')}});

/* ---------- 곳곳의 작은 소리: 비둘기, 까마귀, 개구리, 공장 망치, 고양이, 저녁 등불 ---------- */
function auLife(dt,z,nt,water){
  const at=(k,x,y,v,R,o)=>{const q=Math.pow(clamp(1-Math.hypot(x-EYE.x,y-EYE.z)/R,0,1),1.4);if(q>.02)raw(k,0,v*q,{pan:panOf(x,y),to:AU.amb,wet:.2*q,...o})};
  if(nt!==AU.nt){if(nt&&AU.nt!==undefined&&(z==='n'||z==='t'))SFX('lamp');AU.nt=nt}
  if((AU.lt-=dt)<0){AU.lt=3.5+Math.random()*5;const F=FLOCK.filter(f=>f.b&&!f.fly&&Math.hypot(f.cx-EYE.x,f.cz-EYE.z)<9);if(F.length){const f=F[rnd(F.length)];if(f.crow){at('caw',f.cx,f.cz,.2,10);setTimeout(()=>AU.x.state==='running'&&at('caw',f.cx,f.cz,.16,10),430)}else if(!nt)at('coo',f.cx,f.cz,.24,9)}}
  if((AU.fr-=dt)<0){AU.fr=1.6+Math.random()*4;if(nt&&water<6&&(z==='n'||z==='c'))raw('frog',0,.2*Math.pow(1-water/6,1.2),{pan:Math.random()*1.4-.7,to:AU.amb,wet:.12,r:.85+Math.random()*.3})}
  if(S.q.t>=2&&(AU.hm-=dt)<0){AU.hm=1.5+Math.random()*1.6;for(const [x,y] of [[21.5,51],[51.5,48]]){at('metal1',x,y,.22,11,{r:.8});}}
  if((AU.pr-=dt)<0){AU.pr=1.9;const c=P.spd<.2&&CATS.find(c=>c.g&&c.m!=='walk'&&Math.hypot(c.x-P.wx,c.z-P.wz)<1.25);if(c)raw('purr',0,.5,{to:AU.amb})}
}
