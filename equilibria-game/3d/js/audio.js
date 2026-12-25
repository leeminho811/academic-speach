/* =========================================================
   소리: 녹음 파일 없이 음악 · 환경음 · 발소리 · 효과음을 모두 그 자리에서 만든다
   ========================================================= */
const AU={x:null,on:true,B:{},z:'',T:null,k:0,next:0,h:-1,ft:0,gust:.5,wt:0,bird:3,chug:0,wh:9,tk:0,bell:4};
const mHz=m=>440*Math.pow(2,(m-69)/12);
/* ---------- 악보: 왕국마다 음계, 화음, 가락이 다르다 ---------- */
// ch는 으뜸음에서 몇 반음 위의 화음인지(M 장, m 단, N 장7), mel은 '음계의 몇째 음:박자'. 첫 화면의 단조 가락은 결말에서 장조로 돌아온다
const THEME='4:3 2:1|3:2 5:2|4:3 7:1|6:2 3:2|5:3 4:1|2:2 4:2|1:4|0:4|7:3 8:1|9:2 7:2|7:2 4:2|6:3 5:1|5:2 7:2|4:2 2:2|3:2 1:2|0:4';
const TRK={
  0:{bpm:60,bt:4,m:62,sc:[0,2,3,5,7,8,10],ch:'0m 8M 3M 10M 5m 0m 7M 0m 0m 8M 3M 10M 5m 0m 7M 0m',mel:THEME,lead:'piano',arp:'harp',pt:[0,1,2,3,4,3,2,1],av:.2,lv:.3,pad:.05},
  1:{bpm:66,bt:4,m:62,sc:[0,2,4,5,7,9,11],ch:'0M 5M 0M 7M 9m 0M 7M 0M 0M 5M 0M 7M 9m 0M 7M 0M',mel:THEME,lead:'flute',arp:'harp',pt:[0,2,3,4,5,4,3,2],av:.24,lv:.135,pad:.06,two:'bell'},
  n:{bpm:96,bt:3,m:62,sc:[0,2,4,5,7,9,11],ch:'0M 9m 5M 7M 0M 4m 5M 7M 0M 5M 2m 7M 9m 5M 7M 0M',mel:'4:1 7:2|8:1 7:1 5:1|5:2 3:1|4:3|4:1 7:2|9:1 8:1 6:1|7:2 5:1|8:3|9:1.5 10:.5 9:1|7:2 5:1|8:1.5 9:.5 8:1|6:2 4:1|7:1 8:1 9:1|10:2 9:1|8:1 6:1 8:1|7:3',lead:'flute',arp:'harp',pt:[0,2,4,3,4,2],av:.19,lv:.13,pad:.04,full:()=>S.q.n>=3},
  a:{bpm:92,bt:4,m:64,sc:[0,1,4,5,7,8,10],ch:'0M 0M 1M 0M 10m 10m 1M 0M',mel:'4:1.5 5:.25 4:.25 3:1 2:1|2:.5 3:.5 4:1 4:2|5:1.5 6:.25 5:.25 4:1 3:1|4:3 r:1|6:1.5 7:.5 6:1 5:1|5:.5 6:.5 5:1 3:2|5:1 4:.5 3:.5 2:1 1:1|0:3 r:1',lead:'ney',arp:'oud',pt:[0,-1,1,2,-1,1,2,-1],lo:52,av:.3,lv:.13,pad:.032,drum:'D-T-TD-t',full:()=>S.q.a1>=3},
  k:{bpm:72,bt:4,m:67,sc:[0,2,4,6,7,9,11],ch:'0N 2M 11m 4m 9m 2M 0N 7M',mel:'4:3 3:1|5:2 3:2|6:3 5:1|4:4|2:3 4:1|5:2 8:2|6:3 4:1|4:4',lead:'glass',arp:'bell',pt:[0,-1,2,-1,4,3,-1,1],lo:62,av:.1,lv:.17,pad:.05,full:()=>S.q.k>=3},
  c:{bpm:80,bt:4,m:69,sc:[0,2,3,5,7,8,10],ch:'0m 8M 3M 10M 0m 8M 7m 0m',mel:'4:1.5 5:.5 4:1 2:1|3:1 2:1 0:2|2:1.5 3:.5 4:1 6:1|3:3 r:1|4:1.5 5:.5 7:1 6:1|5:1 4:1 2:2|1:1 2:1 1:1 -1:1|0:4',lead:'flute',arp:'kalimba',pt:[0,2,1,3,2,4,3,1],lo:57,av:.21,lv:.105,pad:.045,full:()=>S.q.c>=2},
  t:{bpm:104,bt:4,m:60,sc:[0,2,3,5,7,9,10],ch:'0m 0m 5M 0m 10M 5M 7m 0m',mel:'4:.5 6:.5 7:1 6:.5 4:.5 2:1|3:.5 2:.5 0:1 r:2|5:.5 7:.5 8:1 7:.5 5:.5 3:1|4:3 r:1|6:.5 7:.5 8:1 6:1 3:1|5:1.5 4:.5 3:1 5:1|4:1 3:.5 2:.5 1:1 -1:1|0:3 r:1',lead:'reed',arp:'pizz',pt:[-1,1,-1,2,-1,1,-1,3],lo:55,av:.4,lv:.09,pad:.036,walk:1,drum:'i-o-i-o-',full:()=>S.q.t>=2}
};
for(const k in TRK){const T=TRK[k];T.ch=T.ch.split(' ').map(c=>({r:parseInt(c),q:{M:[0,4,7],m:[0,3,7],N:[0,4,7,11]}[c.slice(-1)]}));T.mel=T.mel.split('|').map(b=>b.split(' ').map(n=>{const [d,l]=n.split(':');return [d==='r'?null:+d,+l]}))}

/* ---------- 음색: 소리 조각을 미리 계산해 둔다 ---------- */
let _sd=7;const wn=()=>{_sd=(_sd*1664525+1013904223)|0;return _sd/2147483648};
const VOICE=(()=>{
  // 뜯는 줄: 짧은 잡음을 되먹임 고리에 돌리면 줄이 떨리는 소리가 난다
  const pluck=(f,dec,br,pos)=>sr=>{const n=Math.round(sr/f-.5),L=new Float32Array(n);let l=0;for(let i=0;i<n;i++){l+=(wn()-l)*br;L[i]=l}if(pos)for(let i=n-1,p=Math.round(n*pos);i>=0;i--)L[i]-=L[(i+n-p)%n]*.8;let i=0,p=0;return [sr/(n+.5),()=>{const a=L[i],b=L[(i+1)%n],v=(a+b)*.5*dec;L[i]=v;i=(i+1)%n;p=p*.3+v*.7;return p}]};
  // 배음을 쌓은 종
  const part=(f,P)=>sr=>{const O=P.map(p=>{const w=2*Math.PI*f*p[0]/sr,k=Math.exp(-p[2]/sr);return [0,p[1],Math.cos(w)*k,Math.sin(w)*k]});return [f,(i,t)=>{let v=0;for(const o of O){v+=o[0];const a=o[0]*o[2]+o[1]*o[3];o[1]=o[1]*o[2]-o[0]*o[3];o[0]=a}return t<.0025?v*t*400:v}]};
  // 걸러 낸 잡음
  const nz=(lo,hi,env)=>sr=>{let a=0,b=0;const kl=1-Math.exp(-2*Math.PI*hi/sr),kh=1-Math.exp(-2*Math.PI*lo/sr);return [0,(i,t)=>{a+=(wn()-a)*kl;b+=(a-b)*kh;return (a-b)*env(t)}]};
  const add=(...F)=>sr=>{const G=F.map(f=>f(sr)[1]);return [0,(i,t)=>{let v=0;for(const g of G)v+=g(i,t);return v}]};
  const sweep=(f0,f1,k,d,a)=>sr=>{let p=0;return [0,(i,t)=>{p+=2*Math.PI*(f1+(f0-f1)*Math.exp(-t*k))/sr;return Math.sin(p)*Math.exp(-t*d)*Math.min(1,t*300)*a}]};
  const bur=(ts,d)=>t=>{let v=0;for(const [s,a] of ts)if(t>=s)v+=a*Math.exp(-(t-s)*d)*Math.min(1,(t-s)*900);return v};
  const bub=(n,len,f0,f1,a)=>sr=>{const B=Array.from({length:n},()=>[(wn()*.5+.5)*len,0,0]);B.forEach(b=>{const k=b[0]/len;b[1]=(f0+(f1-f0)*k)*(1+wn()*.45);b[2]=a*(.4+Math.abs(wn())*.6)});return [0,(i,t)=>{let v=0;for(const b of B){const q=t-b[0];if(q>0&&q<.12)v+=Math.sin(2*Math.PI*(b[1]*q+b[1]*4*q*q))*Math.exp(-q*42)*b[2]*Math.min(1,q*400)}return v}]};
  const bird=(N)=>sr=>{let p=0;return [0,(i,t)=>{for(const [s,l,a,b,v,tr] of N){const q=(t-s)/l;if(q>=0&&q<1){const f=a+(b-a)*q+(tr?Math.sin(t*tr)*260:0);p+=2*Math.PI*f/sr;return (Math.sin(p)+.18*Math.sin(p*2))*Math.sin(Math.PI*q)**.7*v}}return 0}]};
  const step=(H,lo,hi,d,a)=>add(nz(lo,hi,bur(H,d)),sweep(150,70,40,34,a));
  return {
    harp3:[3.2,pluck(mHz(50),.992,.75,.2)],harp4:[2.8,pluck(mHz(62),.9945,.8,.2)],harp5:[2,pluck(mHz(74),.994,.9,.2)],
    oud:[1.8,pluck(mHz(52),.991,.95,.12)],pizz:[.5,pluck(mHz(57),.93,.7,.3)],
    piano4:[3.4,part(mHz(62),[[1,.62,1.1],[2.002,.3,1.5],[3.006,.16,2.2],[4.012,.09,3.2],[5.02,.05,4.4],[6.03,.03,6],[1.002,.3,1.25]])],
    bell:[2.8,part(mHz(74),[[1,.6,1.7],[2,.12,2.6],[3.01,.2,3.4],[5.43,.09,7],[8.1,.04,14]])],glass:[3.6,part(mHz(74),[[1,.6,1],[1.004,.35,1.1],[2.76,.14,2.2],[5.4,.05,5]])],
    kalimba:[1.6,part(mHz(69),[[1,.8,3.2],[2,.1,6],[5.4,.16,22],[8.9,.07,40]])],big:[5,part(mHz(50),[[1,.5,.55],[2,.42,.8],[2.4,.3,1],[3,.22,1.4],[4.5,.16,2.2],[5.33,.1,3],[.5,.3,.45]])],
    D:[.6,add(sweep(150,66,26,9,.9),nz(80,700,t=>.5*Math.exp(-t*60)))],T:[.2,nz(1100,5200,t=>1.3*Math.exp(-t*38))],t:[.14,nz(1600,6000,t=>.7*Math.exp(-t*50))],
    i:[.08,add(part(2350,[[1,.5,90],[2.7,.25,130]]),nz(1500,7000,t=>.4*Math.exp(-t*170)))],o:[.09,add(part(1760,[[1,.55,80],[2.7,.22,120]]),nz(1200,6000,t=>.35*Math.exp(-t*160)))],
    stone0:[.17,step([[0,1],[.055,.55]],250,3200,75,.4)],stone1:[.17,step([[0,.9],[.048,.7]],320,2700,82,.38)],stone2:[.17,step([[0,1],[.062,.45]],280,3600,70,.42)],
    grass0:[.26,step([[0,.5],[.03,.55],[.075,.5],[.12,.35]],1500,6500,38,.22)],grass1:[.26,step([[0,.4],[.045,.6],[.085,.4]],1800,7000,34,.2)],grass2:[.26,step([[0,.55],[.025,.4],[.09,.5],[.14,.3]],1400,6000,40,.24)],
    sand0:[.3,step([[0,.6],[.05,.55],[.1,.4]],500,3300,24,.25)],sand1:[.3,step([[0,.55],[.06,.6]],450,3000,22,.27)],sand2:[.3,step([[0,.5],[.04,.5],[.11,.45]],550,3600,25,.24)],
    wood0:[.2,add(step([[0,.5],[.05,.4]],300,2400,80,.3),part(212,[[1,.5,38],[2.3,.22,52]]))],wood1:[.2,add(step([[0,.5],[.055,.35]],300,2200,80,.3),part(186,[[1,.5,36],[2.3,.24,50]]))],
    gravel0:[.24,step([[0,.7],[.02,.6],[.05,.7],[.08,.5],[.12,.4]],900,6000,80,.3)],gravel1:[.24,step([[0,.7],[.03,.7],[.06,.5],[.1,.5]],800,5600,76,.3)],
    drop:[.22,add(sweep(520,1500,-9,30,.5),sweep(900,1900,30,34,.35))],plop:[.5,add(sweep(240,640,22,13,.8),nz(500,3400,t=>.5*Math.exp(-t*16)))],
    pour:[1.15,add(nz(500,4200,t=>.45*Math.min(1,t*12)*Math.max(0,1-t/1.1)),bub(26,1,1050,1500,.34))],drain:[1.5,add(nz(160,1500,t=>.55*Math.min(1,t*8)*Math.max(0,1-t/1.45)),bub(34,1.35,760,240,.5))],
    gate:[1,add(sr=>{let p=0,l=0,b=0;return [0,(i,t)=>{if(t>.55)return 0;p+=(38+30*Math.sin(t*9)+t*46)/sr;const s=p%1<.12?1:0;l+=(s-l)*.22;b=b*.93+(l-.1)*.4*Math.sin(2*Math.PI*430*t);return (l*.5+b)*Math.sin(Math.PI*t/.55)*.55}]},nz(60,900,t=>t<.58?0:1.4*Math.exp(-(t-.58)*24)),sr=>{const g=sweep(130,58,20,11,1)(sr)[1];return [0,(i,t)=>t<.58?0:g(i,t-.58)]})],
    flap:[.62,nz(500,3000,bur([0,.055,.115,.18,.25,.33,.42].map((s,i)=>[s,.8-i*.09]),50))],page:[.34,nz(1500,7500,t=>.7*Math.sin(Math.min(1,t/.3)*Math.PI)*(.6+.4*Math.sin(t*90)))],
    pick:[.09,part(1180,[[1,.5,60],[2.42,.2,90]])],hiss:[1.8,nz(1800,9000,t=>.5*Math.min(1,t*9)*Math.exp(-t*2.2))],chuf:[.22,nz(120,1700,t=>1.1*Math.min(1,t*60)*Math.exp(-t*20))],
    toot:[1.5,sr=>{const F=[466,587,698].map(f=>2*Math.PI*f/sr);let n=0;return [0,(i,t)=>{const e=Math.min(1,t*14)*Math.min(1,Math.max(0,1.4-t)*5);n+=(wn()-n)*.3;return (Math.sin(F[0]*i)+Math.sin(F[1]*i)+.8*Math.sin(F[2]*i)+n*.7)*.24*e}]}],
    say:[.07,sr=>[220,(i,t)=>{const w=2*Math.PI*220*t;return (Math.sin(w)+.45*Math.sin(w*2)+.3*Math.sin(w*3)+.12*Math.sin(w*5))*.4*Math.sin(Math.PI*Math.min(1,t/.065))**1.5}]],
    bird0:[.5,bird([[0,.07,5200,3700,.5],[.12,.07,5300,3700,.55],[.24,.09,5400,3500,.6]])],bird1:[.95,bird([[0,.2,2900,3400,.4],[.24,.5,3500,2500,.5]])],bird2:[.9,bird([[0,.75,3500,3900,.4,130]])],bird3:[1,bird([[0,.09,4300,4800,.4],[.13,.09,3900,3300,.45],[.27,.05,4700,4200,.4],[.34,.05,4700,4200,.4],[.41,.05,4700,4200,.4],[.52,.28,3100,3800,.45]])],
    owl:[1.5,bird([[0,.26,395,372,.6],[.42,.16,372,366,.45],[.66,.6,388,350,.65]])],
    cricket:[2,sr=>[0,(i,t)=>{const q=t%.5,b=q<.15?Math.sin(Math.PI*((q%.05)/.05))**2:0;return Math.sin(2*Math.PI*4350*t)*b*.4}]],
    white:[4,()=>[0,()=>wn()*.6]],pink:[5,()=>{let a=0,b=0,c=0;return [0,()=>{const w=wn();a=.997*a+w*.03;b=.963*b+w*.09;c=.57*c+w*.3;return (a*3+b*1.6+c*.5+w*.1)*.55}]}],brown:[6,()=>{let a=0;return [0,()=>{a=a*.996+wn()*.06;return a}]}]
  }})();
function auBuf(k){const x=AU.x,[s,mk]=VOICE[k],n=Math.ceil(s*x.sampleRate),b=x.createBuffer(1,n,x.sampleRate),d=b.getChannelData(0),[f,g]=mk(x.sampleRate),e=s>1?Math.round(n*.45):Math.min(n,Math.round(x.sampleRate*.02)),lp=['white','pink','brown'].includes(k);
  for(let i=0;i<n;i++)d[i]=g(i,i/x.sampleRate);
  if(lp){const m=Math.round(x.sampleRate*.3);for(let i=0;i<m;i++){const q=i/m;d[i]=d[i]*Math.sqrt(q)+d[n-m+i]*Math.sqrt(1-q)}b.end=(n-m)/x.sampleRate}else if(k!=='cricket')for(let i=0;i<e;i++)d[n-1-i]*=s>1?.5-.5*Math.cos(Math.PI*i/e):i/e;
  b.f=f;AU.B[k]=b}

/* ---------- 소리 길: 음악·환경음·효과음 → 울림 → 전체 음량 ---------- */
function auInit(x){
  AU.x=x;const G=(v,...to)=>{const n=x.createGain();n.gain.value=v;to.forEach(t=>n.connect(t));return n},F=(type,f,q,to)=>{const n=x.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n};
  const lim=x.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=8;lim.ratio.value=6;lim.attack.value=.004;lim.release.value=.2;lim.connect(x.destination);
  AU.out=G(1.1,lim);const n=Math.round(x.sampleRate*2.6),ir=x.createBuffer(2,n,x.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(wn()-l)*lerp(.75,.12,Math.sqrt(t));d[i]=l*Math.pow(1-t,2.6)*(i<x.sampleRate*.012?0:1)}}
  const rv=x.createConvolver();rv.buffer=ir;rv.connect(AU.out);AU.rv=G(.5,rv);
  AU.musF=F('lowpass',9000,.3,G(1,AU.out,G(.5,AU.rv)));AU.mus=G(.62,AU.musF);AU.amb=G(.7,AU.out);AU.sfx=G(.75,AU.out,G(.22,AU.rv));AU.G=G;AU.F=F;
  const W=k=>{const re=new Float32Array(k.length+1),im=re.slice();k.forEach((v,i)=>im[i+1]=v);return x.createPeriodicWave(re,im)};
  AU.wPad=W([1,.42,.3,.16,.12,.07,.05,.03]);AU.wReed=W([1,.04,.5,.05,.24,.03,.1,.02,.04]);AU.wFl=W([1,.22,.08,.02]);
}
// 끊기지 않게 한 번에 하나씩 만든다
function auMake(){const L=Object.keys(VOICE);const f=()=>{const t=performance.now();while(L.length&&performance.now()-t<7)auBuf(L.shift());if(L.length)setTimeout(f,12);else auLoops()};f()}
function auStart(){
  if(!AU.on)return;if(AU.x){if(AU.x.state==='suspended'&&!document.hidden)AU.x.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{auInit(new C())}catch{return}AU.x.resume();auMake();setInterval(auTick,200);
}
for(const e of ['pointerdown','pointerup','touchend','keydown'])addEventListener(e,auStart,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!AU.x)return;if(document.hidden)AU.x.suspend();else if(AU.on)AU.x.resume()});
function sndToggle(){
  AU.on=!AU.on;$('snd').setAttribute('aria-pressed',AU.on);if(!AU.x){if(AU.on)auStart();return}
  const x=AU.x;if(AU.on){x.resume();AU.out.gain.setTargetAtTime(1.1,x.currentTime,.05)}else{AU.out.gain.setTargetAtTime(0,x.currentTime,.04);setTimeout(()=>{if(!AU.on)x.suspend()},260)}
}
$('snd').addEventListener('click',sndToggle);
addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)sndToggle()});

/* ---------- 악기 ---------- */
// 만들어 둔 조각을 재생 속도를 바꿔 원하는 높이로 낸다
function hit(k,o={}){const b=AU.B[k],x=AU.x;if(!b)return;const s=x.createBufferSource(),g=x.createGain();s.buffer=b;s.playbackRate.value=o.f&&b.f?o.f/b.f:o.r||1;g.gain.value=o.v??1;s.connect(g);
  let n=g;if(o.pan&&x.createStereoPanner){const p=x.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);g.connect(p);n=p}n.connect(o.to||AU.sfx);if(o.wet)n.connect(AU.G(o.wet,AU.rv));s.start(o.t||0);if(o.cut){g.gain.setValueAtTime(o.v??1,o.t+o.cut);g.gain.setTargetAtTime(0,o.t+o.cut,.06);s.stop(o.t+o.cut+.4)}}
function auPad(t,N,d,v,to){const x=AU.x,g=x.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(1.1,d*.4));g.gain.setValueAtTime(v,t+d-.1);g.gain.setTargetAtTime(0,t+d-.1,.45);g.connect(to);for(const m of N)for(const c of [-5,6]){const o=x.createOscillator();o.setPeriodicWave(AU.wPad);o.frequency.value=mHz(m);o.detune.value=c;o.connect(g);o.start(t);o.stop(t+d+1.8)}}
function auBlow(k,t,f,d,v,to){const x=AU.x,o=x.createOscillator(),g=x.createGain(),l=x.createOscillator(),lg=x.createGain(),reed=k==='reed';o.setPeriodicWave(reed?AU.wReed:AU.wFl);
  o.frequency.setValueAtTime(k==='ney'?f*.965:f*.992,t);o.frequency.setTargetAtTime(f,t,k==='ney'?.05:.02);l.frequency.value=reed?4.6:5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*(reed?.004:k==='ney'?.012:.007),t+Math.min(d,.55));l.connect(lg);lg.connect(o.frequency);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(reed?.03:.075));g.gain.linearRampToValueAtTime(v*.82,t+Math.max(.09,d*.6));g.gain.setTargetAtTime(0,t+d*.94,.06);o.connect(g);
  if(!reed&&AU.B.white){const s=x.createBufferSource(),b=x.createBiquadFilter(),q=x.createGain();s.buffer=AU.B.white;s.loop=true;b.type='bandpass';b.frequency.value=f*2;b.Q.value=1.4;q.gain.value=k==='ney'?.3:.15;s.connect(b);b.connect(q);q.connect(g);s.start(t,(f*7)%3);s.stop(t+d+.5)}
  g.connect(to);o.start(t);l.start(t);o.stop(t+d+.5);l.stop(t+d+.5)}
const harpOf=m=>m<56?'harp3':m<69?'harp4':'harp5';
function auNote(k,t,m,d,v,to){const f=mHz(m);if(k==='flute'||k==='ney'||k==='reed')auBlow(k,t,f,d,v,to);else hit(k==='harp'?harpOf(m):k==='piano'?'piano4':k,{f,t,v,to})}

/* ---------- 연주: 한 마디씩 앞서 예약한다 ---------- */
const inOct=(p,lo)=>lo+(((p-lo)%12)+12)%12;
function auBar(T,k,t0,to){
  const n=T.ch.length,b=((k%n)+n)%n,lp=Math.floor(k/n),C=T.ch[b],sb=60/T.bpm,D=T.bt*sb,pc=C.q.map(i=>(T.m+C.r+i)%12),nt=S.role&&isNight(),full=!T.full||T.full(),jit=()=>Math.random()*.012,vel=()=>.86+Math.random()*.22;
  auPad(t0,pc.map(p=>inOct(p,T.m>65?55:52)),D,T.pad*(nt?1.15:1),to);
  const bass=inOct(pc[0],38);if(T.walk){hit('pizz',{f:mHz(bass),t:t0,v:.5,to});hit('pizz',{f:mHz(inOct(pc[2],38)),t:t0+sb*2,v:.42,to})}else hit('harp3',{f:mHz(bass),t:t0,v:T.arp==='bell'?.16:.26,to});
  // 분산 화음: 밤에는 성기게
  const lo=T.lo||57,A=[0,12,24].flatMap(o=>pc.map(p=>inOct(p,lo)+o)).sort((a,c)=>a-c);
  T.pt.forEach((i,j)=>{if(i<0||nt&&(j%2||Math.random()<.25)||k<0&&j>T.pt.length/2&&k===-2)return;const e=(b%4===3&&j>T.pt.length-3)?1:0;auNote(T.arp,t0+j*D/T.pt.length+jit(),A[i+e],1,T.av*vel()*(j?.85:1),to)});
  if(T.drum&&!nt)[...T.drum].forEach((c,j)=>{if(c!=='-')hit(c,{t:t0+j*D/T.drum.length+jit()*.5,v:(c==='D'?.3:c==='T'?.14:c==='t'?.12:.11)*vel()*(k<0?.6:1),to})});
  // 가락: 세 번에 한 번은 쉬고, 왕국이 되살아나면 화음을 얹는다
  if(k<0||lp%3===2)return;let q=0;for(const [d,l] of T.mel[b]){if(d!==null){const m=d=>T.m+T.sc[((d%7)+7)%7]+12*Math.floor(d/7),t=t0+q*sb+jit();if(nt&&T.lead!=='piano')auNote('glass',t,m(d),l*sb,T.lv*.9,to);else auNote(T.lead,t,m(d),l*sb,T.lv*vel(),to);if(full&&!nt&&(lp%3===1||T.two))auNote(T.two||'bell',t,m(d-2)+(T.two?12:0),l*sb,.07,to)}q+=l}
}
const auZone=()=>!S.role||S.talk&&S.talk.skip>S.talk.i?'0':S.beam>0||S.q.tower>=2&&CIN.m==='c'?'1':TRK[S.zone]?S.zone:AU.z||'n';
function auTick(){
  const x=AU.x;if(!x||x.state!=='running'||!AU.L)return;const now=x.currentTime,z=auZone();
  if(z!==AU.z){if(AU.tg){const g=AU.tg;g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(0,now,.7);setTimeout(()=>g.disconnect(),6000)}AU.z=z;AU.T=TRK[z];AU.tg=AU.G(0,AU.mus);AU.tg.gain.setTargetAtTime(1,now+.2,.8);AU.k=-2;AU.next=now+.45}
  if(AU.next<now)AU.next=now+.15;while(AU.next<now+1.1){auBar(AU.T,AU.k++,AU.next,AU.tg);AU.next+=AU.T.bt*60/AU.T.bpm}
  const md=S.modal&&S.role,nt=S.role&&isNight();AU.mus.gain.setTargetAtTime(.62*(md?.5:S.talk&&CIN.m!=='c'?.72:1)*(nt?.85:1),now,.5);AU.musF.frequency.setTargetAtTime(md?1500:nt?3600:9500,now,.5);AU.amb.gain.setTargetAtTime(md?.25:S.role?.7:.4,now,.5);
  auWorld(.2,now);
}

/* ---------- 환경음: 바람, 물, 새, 풀벌레, 공장, 기차 ---------- */
function auLoops(){const x=AU.x,lp=(k,type,f,q,r=1)=>{const s=x.createBufferSource(),g=AU.G(0,AU.amb);s.buffer=AU.B[k];s.loop=true;if(AU.B[k].end)s.loopEnd=AU.B[k].end;s.playbackRate.value=r;const F=AU.F(type,f,q,g);s.connect(F);s.start(0,Math.random()*2);return {g:g.gain,f:F.frequency}};
  AU.L={wind:lp('pink','bandpass',420,.8),leaf:lp('white','highpass',4200,.4,.8),water:lp('white','bandpass',900,.6,.6),wat2:lp('pink','bandpass',2100,1.1,1.2),fall:lp('brown','lowpass',1500,.3),cric:lp('cricket','highpass',2500,.3),hum:lp('brown','lowpass',95,.8,.7),gas:lp('white','highpass',5200,.5)}}
const panOf=(px,pz)=>{const dx=px-P.wx,dz=pz-P.wz,l=Math.hypot(dx,dz)||1;return (dx*Math.cos(CAM.y)-dz*Math.sin(CAM.y))/l*Math.min(1,l/5)*.7};
function auWorld(dt,now){
  const L=AU.L,set=(l,v,k=.5)=>l.g.setTargetAtTime(v,now,k),z=S.role?S.zone:'n',ex=EYE.x,ez=EYE.z,nt=S.role&&isNight(),B=AU.B;
  // 물과의 거리
  let w=99,f=99;const X=Math.floor(ex),Y=Math.floor(ez);for(let j=Math.max(0,Y-12);j<=Math.min(MH-1,Y+12);j++)for(let i=Math.max(0,X-12);i<=Math.min(MW-1,X+12);i++){const c=map[j][i];if(c!=='w'&&c!=='F')continue;const d=Math.hypot(i+.5-ex,j+.5-ez);if(c==='F')f=Math.min(f,d);else if(!(wb[j][i]==='nE'&&S.q.n<3))w=Math.min(w,d)}
  if((AU.wt-=dt)<0){AU.wt=1.5+Math.random()*3;AU.gust=.25+Math.random()*.75}
  const wf=Math.pow(clamp(1-w/7,0,1),1.6),ff=Math.pow(clamp(1-f/13,0,1),1.5);
  set(L.wind,AU.gust*({a:.42,t:.24,k:.26,c:.16,n:.17}[z]||.2),1.2);L.wind.f.setTargetAtTime(300+AU.gust*380,now,1.4);set(L.leaf,AU.gust*({c:.05,n:.022}[z]||.004),1.1);
  set(L.water,wf*.2+ff*.1);set(L.wat2,wf*(.1+Math.random()*.07)+ff*.16,.12);set(L.fall,ff*1.5);
  set(L.cric,nt?({n:.09,c:.13,a:.06,k:.035,t:.02}[z]||0):0,2);set(L.hum,({t:S.q.t>=2?1.5:.8,k:.45}[z]||0),1.5);
  const gd=Math.hypot(ex-64,ez-41);set(L.gas,S.q.k<3?Math.pow(clamp(1-gd/12,0,1),1.4)*.07:0);
  if((AU.bird-=dt)<0){AU.bird=(z==='c'?1.4:2.6)+Math.random()*5;const v=.05+Math.random()*.09,pan=Math.random()*1.6-.8;
    if(!nt&&(z==='c'||z==='n'||z==='k'&&Math.random()<.35)||!S.role)hit('bird'+rnd(4),{v,pan,r:.86+Math.random()*.3,to:AU.amb,wet:.25});else if(nt&&z==='c'&&Math.random()<.3)hit('owl',{v:.16,pan,r:.95+Math.random()*.1,to:AU.amb,wet:.4});else if(z==='t'&&Math.random()<.4)hit('hiss',{v:.07,pan,r:.8+Math.random()*.4,to:AU.amb,wet:.2})}
  if(!S.role)return;
  // 시계탑의 초침과 매시 종소리
  const cd=Math.hypot(P.wx-38,P.wz-50);if((AU.tk+=dt)>1){AU.tk=0;AU.ti=!AU.ti;const v=Math.pow(clamp(1-cd/14,0,1),1.3)*.3;if(v>.01)hit(AU.ti?'i':'o',{v,pan:panOf(38,50),to:AU.amb,wet:.12})}
  const h=Math.floor(S.min/60);if(h!==AU.h){if(AU.h>=0&&!S.modal&&(z==='t'||h===6||h===20))for(let i=0;i<(h===6||h===20?2:1);i++)hit('big',{t:now+.05+i*1.7,v:z==='t'?.2:.09,pan:panOf(38,50),to:AU.amb,wet:.3});AU.h=h}
  // 기차
  if(S.q.t>=2&&cars[0]){const c=cars[0].position,d=Math.hypot(c.x-ex,c.z-ez),v=Math.pow(clamp(1-d/17,0,1),1.5);if(v>.01){for(;AU.chug<now+.25;AU.chug=Math.max(AU.chug,now)+.23){AU.cn=((AU.cn||0)+1)%4;hit('chuf',{t:Math.max(AU.chug,now),v:v*(AU.cn?.2:.34),r:.9+Math.random()*.12,pan:panOf(c.x,c.z),to:AU.amb,wet:.1})}
    if((AU.wh-=dt)<0){AU.wh=26+Math.random()*22;hit('toot',{v:v*.2,pan:panOf(c.x,c.z),to:AU.amb,wet:.35})}}}
  if(S.q.tower>=2&&(AU.bell-=dt)<0){AU.bell=1.2+Math.random()*2.4;const v=clamp(1-Math.hypot(P.wx-38.5,P.wz-28.5)/15,0,1)*.07;if(v>.005)hit('glass',{f:mHz(74+[0,2,4,7,9,12,14][rnd(7)]),v,pan:panOf(38.5,28.5),to:AU.amb,wet:.3})}
}

/* ---------- 발소리와 효과음 ---------- */
function groundAt(x,z){const i=Math.floor(x),j=Math.floor(z);if(!inB(i,j))return 'grass';const t=map[j][i],q=zg[j][i];if(t==='b')return q==='c'||q==='k'?'wood':'stone';if(t==='r')return 'gravel';if(q==='k'||q==='t'||t==='p'&&q!=='c')return 'stone';return q==='a'?'sand':t==='p'?'sand':'grass'}
function stepAudio(){if(!AU.L||!AU.on)return;const n=Math.floor(P.step+.5);if(n!==AU.ft){AU.ft=n;if(P.spd>.6){const g=groundAt(P.wx,P.wz),r=smooth(2.6,6.4,P.spd);hit(g+rnd(g==='wood'||g==='gravel'?2:3),{v:({stone:.26,grass:.2,sand:.2,wood:.28,gravel:.24}[g])*(.6+r*.6)*(.8+Math.random()*.4),r:.88+Math.random()*.22+r*.06,pan:n%2?.08:-.08})}}}
const tonic=()=>AU.T?AU.T.m:62,third=()=>AU.T&&AU.T.sc[2]===3?3:4;
const FXS={
  flap:()=>hit('flap',{v:.3,r:.9+Math.random()*.2,pan:Math.random()-.5}),plop:()=>hit('plop',{v:.16,r:.9+Math.random()*.4,pan:Math.random()-.5,wet:.1}),
  pour:()=>hit('pour',{v:.5}),gate(){hit('gate',{v:.55});hit('pour',{v:.4,t:AU.x.currentTime+.62,r:.8})},drain:()=>hit('drain',{v:.55}),drop:()=>hit('drop',{v:.4,r:.9+Math.random()*.25,wet:.12}),
  tink:n=>hit('bell',{f:mHz(tonic()+12+[0,2,4,7,9,12,14,16][Math.min(7,n||0)]),v:.1,wet:.1}),
  good(){const t=AU.x.currentTime,m=tonic(),h=third();[0,h,7,12,12+h].forEach((s,i)=>{hit(harpOf(m+s),{f:mHz(m+s),t:t+i*.09,v:.42});if(i>1)hit('bell',{f:mHz(m+s+12),t:t+i*.09,v:.13,wet:.3})})},
  bad(){const t=AU.x.currentTime;hit('harp3',{f:mHz(45),t,v:.55});hit('harp3',{f:mHz(46),t:t+.03,v:.4});hit('D',{t,v:.3,r:.8})},
  zone(){const t=AU.x.currentTime+.1,m={n:62,a:64,k:67,c:69,t:60}[S.zone]||62;hit('big',{f:mHz(m-24),t,v:.12,wet:.4});[0,7,12].forEach((s,i)=>hit('glass',{f:mHz(m+s),t:t+.12+i*.16,v:.1,wet:.35}))},
  shard(){const t=AU.x.currentTime+.05,m=tonic();[0,7,12,16,19,24].forEach((s,i)=>hit('glass',{f:mHz(m+(s===16&&third()===3?15:s)),t:t+i*.11,v:.17,wet:.45}));hit('big',{f:mHz(m-12),t:t+.55,v:.16,wet:.4})},
  blip(w){let h=0;for(const c of w||'')h=(h*31+c.charCodeAt(0))%997;hit('say',{r:.62+(h%60)/60*.95+Math.random()*.08,v:.1})},
  pick:()=>hit('pick',{v:.22}),close:()=>hit('pick',{v:.16,r:.74}),page:()=>hit('page',{v:.2,r:.9+Math.random()*.2})
};
function SFX(n,a){if(AU.L&&AU.on&&AU.x.state==='running')FXS[n]?.(a)}
