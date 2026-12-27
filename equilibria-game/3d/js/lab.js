/* =========================================================
   실험 장면
   - Lab: 탱크 속 이온 모형. 공 하나가 이온 하나다. H⁺와 OH⁻는 만나면 물이 되고, 나머지는 끝까지 구경만 한다.
   - chart: 넣은 이온 수에 따른 이온 수·온도 그래프
   - tubeSvg: 지시약을 떨어뜨린 시험관 그림
   ========================================================= */
const IONC={h:['#d8493e','#fff'],oh:['#2f59bd','#fff'],cl:['#37774a','#fff'],na:['#8152b3','#fff'],ca:['#cdab4d','#231a05'],w:['#c3e6f4','#0e2d3a']};
const IONR={h:15,oh:20,cl:23,na:18,ca:19,w:20};
const IONK=['h','oh','cl','na','ca','w'];
// 그래프 선 색: 어두운 배경에서 색각 이상이 있어도 구분되는지 계산으로 확인한 값
const GLINE={h:'#ee6a5a',oh:'#4a90f2',cl:'#3fa36a',na:'#b379e6',ca:'#bb9a3e',w:'#2fa9a0'};
const tone=(c,t)=>{const n=parseInt(c.slice(1),16),f=t<0?0:255,k=Math.abs(t);return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(f-v)*k).toString(16).padStart(2,'0')).join('')};
const rgbOf=c=>{const n=parseInt(c.slice(1),16);return [n>>16,n>>8&255,n&255]};
const rgba=(a,o=1)=>`rgba(${a.map(v=>Math.round(v)).join()},${o})`;
const LFONT='"IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';

/* ---------- 그림 조각 ---------- */
function ball2(g,x,y,r,c){
  const q=g.createRadialGradient(x-r*.36,y-r*.42,r*.08,x,y,r);
  q.addColorStop(0,tone(c,.62));q.addColorStop(.38,tone(c,.14));q.addColorStop(.74,c);q.addColorStop(1,tone(c,-.42));
  g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=Math.max(1,r*.08);g.beginPath();g.arc(x,y,r*.9,.12*Math.PI,.62*Math.PI);g.stroke();
  g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(x-r*.36,y-r*.52,r*.25,r*.13,-.6,0,7);g.fill();
}
const ionSp={};
function ionSprite(k,s,d){
  const id=k+s.toFixed(2)+d;if(ionSp[id])return ionSp[id];
  const r=IONR[k]*s,S=Math.ceil(r*2+18),c=document.createElement('canvas');c.width=c.height=S*d;
  const g=c.getContext('2d');g.scale(d,d);const m=S/2,[col,ink]=IONC[k];
  const L=k==='w'?[[m,m-r*.12,r*.84,col],[m-r*.72,m+r*.62,r*.42,'#f7fbfd'],[m+r*.72,m+r*.62,r*.42,'#f7fbfd']]:k==='oh'?[[m-r*.08,m-r*.04,r*.9,col],[m+r*.78,m+r*.58,r*.4,'#e9eefb']]:[[m,m,r,col]];
  g.shadowColor='rgba(4,14,20,.5)';g.shadowBlur=6;g.shadowOffsetY=2.5;g.fillStyle='#fff';
  for(const [x,y,q] of L){g.beginPath();g.arc(x,y,q+1.4,0,7);g.fill()}
  g.shadowColor='transparent';
  for(const [x,y,q,cc] of [...L].reverse())ball2(g,x,y,q,cc);
  g.font=`600 ${Math.max(13,Math.round(14.5*s))}px ${LFONT}`;g.textAlign='center';g.textBaseline='middle';
  if(ink==='#fff'){g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=3}
  g.fillStyle=ink;g.fillText(LBL[k],m+(k==='oh'?-r*.06:0),m+(k==='w'?-r*.08:1));
  return ionSp[id]={c,S};
}
// 뒷배경 실루엣: 종류, 가로 위치(0~1), 너비, 높이
function silhou(g,W,H,y,c,L){
  g.fillStyle=c;
  for(let [t,x,w,h] of L){x*=W;w*=W;h*=H;const l=x-w/2,p=y-h;g.beginPath();
    if(t==='onion'){const d=h*.44;g.rect(l,p+d,w,h-d);g.moveTo(x-w*.4,p+d);g.bezierCurveTo(x-w*.8,p+d*.5,x-w*.08,p+d*.4,x,p-3);g.bezierCurveTo(x+w*.08,p+d*.4,x+w*.8,p+d*.5,x+w*.4,p+d)}
    else if(t==='cone'){g.rect(l,p+h*.34,w,h*.66);g.moveTo(l-3,p+h*.34);g.lineTo(x,p);g.lineTo(l+w+3,p+h*.34)}
    else if(t==='wall'){g.rect(l,p+6,w,h-6);for(let i=l;i<l+w-4;i+=11)g.rect(i,p,6,7)}
    else if(t==='glass'){g.rect(l,y-h*.4,w,h*.4);g.ellipse(x,y-h*.4,w/2,h*.6,0,Math.PI,0);g.rect(x-1.5,p-9,3,10)}
    else if(t==='chim'){g.moveTo(l,y);g.lineTo(l+w*.2,p);g.lineTo(l+w*.8,p);g.lineTo(l+w,y);g.rect(l+w*.08,p-4,w*.84,6)}
    else if(t==='saw'){g.rect(l,p+h*.36,w,h*.64);for(let i=0;i<3;i++){const a=l+w*i/3;g.moveTo(a,p+h*.36);g.lineTo(a,p);g.lineTo(a+w/3,p+h*.36)}}
    else if(t==='mush'){g.rect(x-w*.08,p+h*.4,w*.16,h*.6);g.moveTo(l,p+h*.45);g.bezierCurveTo(l+w*.04,p-h*.12,l+w*.96,p-h*.12,l+w,p+h*.45)}
    else if(t==='hill'){g.moveTo(l,y);g.quadraticCurveTo(x,p-h,l+w,y)}
    else g.rect(l,p,w,h);
    g.fill()}
}
const LABT={
  a:{sky:['#2c2530','#7c4b3c','#c08a5c'],far:'#8a5846',near:'#4a302e',c:'#b98a5e',st:'sand',
    L1:[['hill',.2,.7,.12],['hill',.85,.6,.1],['onion',.3,.07,.3],['onion',.72,.06,.27]],L2:[['onion',.16,.1,.36],['wall',.32,.24,.16],['onion',.49,.13,.46],['wall',.66,.24,.16],['onion',.83,.1,.37]]},
  k:{sky:['#1f2d45','#5877a0','#a9c1d8'],far:'#6f8db0',near:'#2f4666',c:'#cfd6da',st:'marble',
    L1:[['glass',.22,.16,.26],['cone',.6,.05,.4],['glass',.8,.12,.24]],L2:[['cone',.1,.06,.44],['glass',.3,.2,.3],['wall',.5,.3,.12],['glass',.56,.26,.4],['cone',.74,.05,.5],['glass',.9,.16,.3]]},
  n:{sky:['#1d3038','#4a6f71','#9db79b'],far:'#5d8583',near:'#2a4346',c:'#8f938a',st:'stone',
    L1:[['hill',.15,.6,.12],['hill',.8,.7,.13],['cone',.5,.07,.5]],L2:[['wall',.5,1,.15],['cone',.13,.08,.33],['cone',.36,.07,.28],['cone',.66,.07,.29],['cone',.88,.08,.34]]},
  c:{sky:['#14262b','#37665a','#a3c587'],far:'#4c7d66',near:'#1f3a30',c:'#90967c',st:'stone',
    L1:[['hill',.18,.6,.14],['hill',.82,.7,.16],['mush',.3,.16,.36],['mush',.68,.2,.42]],L2:[['hill',.5,1.3,.1],['mush',.1,.2,.44],['mush',.36,.12,.28],['mush',.6,.13,.3],['mush',.88,.22,.5]]},
  t:{sky:['#241f24','#5f3f34','#b0744c'],far:'#774c3d',near:'#38262a',c:'#a87b3a',st:'brass',
    L1:[['chim',.2,.05,.46],['chim',.62,.05,.42],['saw',.42,.3,.24],['chim',.9,.05,.5]],L2:[['saw',.16,.26,.26],['chim',.33,.055,.5],['wall',.5,.2,.18],['cone',.52,.09,.48],['saw',.78,.28,.27],['chim',.7,.05,.44]]},
  z:{sky:['#0c1020','#232748','#4a4672'],far:'#31345c',near:'#171a33',c:'#4c5064',st:'gold',
    L1:[['cone',.2,.05,.34],['onion',.38,.06,.3],['glass',.64,.12,.24],['chim',.84,.04,.36]],L2:[['wall',.5,1,.1],['cone',.08,.06,.3],['cone',.92,.06,.3]]}
};
const LRND=()=>{let s=7;return ()=>(s=(s*16807)%2147483647)/2147483647};
function pillar(g,x,y,w,h,T,R){
  const c=T.c,q=g.createLinearGradient(x,0,x+w,0);
  q.addColorStop(0,tone(c,-.42));q.addColorStop(.3,tone(c,.16));q.addColorStop(.62,c);q.addColorStop(1,tone(c,-.52));
  g.fillStyle=q;g.fillRect(x,y,w,h);
  if(T.st==='brass'){
    for(let i=y+8;i<y+h-4;i+=19){ball2(g,x+4.5,i,2,'#d9b26a');ball2(g,x+w-4.5,i,2,'#b98d45')}
    for(let i=y+44;i<y+h-10;i+=62){g.fillStyle='rgba(30,16,4,.55)';g.fillRect(x,i,w,1.5);g.fillStyle='rgba(255,230,170,.35)';g.fillRect(x,i+1.5,w,1)}
  }else if(T.st==='marble'){
    for(const f of [.26,.5,.74]){const a=x+w*f;g.fillStyle='rgba(60,76,92,.34)';g.fillRect(a-1.4,y,2,h);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(a+.8,y,1.2,h)}
    g.strokeStyle='rgba(90,104,120,.28)';g.lineWidth=1;for(let i=0;i<5;i++){let a=x+R()*w,b=y+R()*h;g.beginPath();g.moveTo(a,b);for(let j=0;j<4;j++)g.lineTo(a=clamp(a+(R()-.5)*14,x,x+w),b+=6+R()*9);g.stroke()}
  }else{
    let b=y,i=0;while(b<y+h){const s=Math.min(y+h-b,20+R()*13);g.fillStyle=`rgba(${R()>.5?'255,240,210':'20,12,8'},${R()*.13})`;g.fillRect(x,b,w,s);
      g.fillStyle='rgba(16,10,8,.6)';g.fillRect(x,b+s-1.6,w,1.6);g.fillStyle='rgba(255,246,224,.28)';g.fillRect(x,b,w,1.1);if(i++%2){g.fillStyle='rgba(16,10,8,.5)';g.fillRect(x+w*(.35+R()*.3),b,1.4,s)}b+=s}
    if(T.st==='gold'){g.fillStyle='#d9b25c';g.fillRect(x+w*.5-1,y,2,h);for(let i=y+16;i<y+h-8;i+=34){g.save();g.translate(x+w*.5,i);g.rotate(.785);g.fillRect(-4,-4,8,8);g.fillStyle='#2f6f78';g.fillRect(-2,-2,4,4);g.fillStyle='#d9b25c';g.restore()}}
  }
  for(let i=0;i<w*h/26;i++){g.fillStyle=R()>.5?'rgba(255,250,235,.12)':'rgba(10,8,6,.16)';g.fillRect(x+R()*w,y+R()*h,1+R()*1.4,1)}
}
function slab(g,x,y,w,h,T,R){
  const c=T.c,q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,tone(c,.3));q.addColorStop(.16,tone(c,.05));q.addColorStop(1,tone(c,-.5));
  g.fillStyle=q;g.beginPath();g.roundRect(x,y,w,h,3);g.fill();g.fillStyle='rgba(255,250,232,.4)';g.fillRect(x+2,y+.6,w-4,1.1);g.fillStyle='rgba(8,8,10,.35)';g.fillRect(x+1,y+h-1.6,w-2,1.6);
  if(T.st==='brass')for(let i=x+8;i<x+w-4;i+=22)ball2(g,i,y+h/2,2.2,'#d9b26a');
  if(T.st==='gold'||T.st==='sand'){g.fillStyle=T.st==='sand'?'#2f9a90':'#d9b25c';g.fillRect(x+3,y+h*.42,w-6,Math.max(2,h*.16))}
  for(let i=0;i<w*h/30;i++){g.fillStyle=R()>.5?'rgba(255,250,235,.12)':'rgba(10,8,6,.18)';g.fillRect(x+R()*w,y+R()*h,1.5,1)}
}
function metal(g,x,y,w,h,c,v){
  const q=v?g.createLinearGradient(x,0,x+w,0):g.createLinearGradient(0,y,0,y+h);
  q.addColorStop(0,tone(c,-.4));q.addColorStop(.28,tone(c,.5));q.addColorStop(.5,c);q.addColorStop(1,tone(c,-.6));g.fillStyle=q;g.beginPath();g.roundRect(x,y,w,h,2);g.fill();
}

/* ---------- 탱크 ---------- */
let LB=null;
class Lab{
  constructor(cv,cfg,start,onCount){
    this.cv=cv;this.g=cv.getContext('2d');this.cfg=cfg;this.T=LABT[cfg.th||'n'];this.side=!!cfg.wmin;this.on=onCount;
    this.P=[];this.Q=[];this.rg=[];this.fx=[];this.pl=[];this.st=[];this.bb=[];this.pour=[0,0];this.valve=[0,0];this.t=0;this.gap=0;this.wob=0;this.add0=0;this.spin=0;this.fade=0;this.glow=0;
    this.temp=start.temp;this.tg=start.temp;this.win=0;
    this.size();
    for(const k of IONK)for(let i=0;i<start[k];i++)this.put(k);
    this.V=this.count();this.lv=this.level();this.col=rgbOf(this.want());
    for(let i=0;i<90;i++)this.push(.03);
    this.ro=new ResizeObserver(()=>{if(cv.isConnected&&Math.abs(cv.parentNode.clientWidth-this.W)>1){this.size();this.draw()}});this.ro.observe(cv.parentNode);
    this.on(this.V);this.draw();
    if(!RM.matches){let l=performance.now();const f=n=>{if(LB!==this||!cv.isConnected){this.ro.disconnect();return}requestAnimationFrame(f);const d=Math.min(.05,(n-l)/1000);l=n;this.step(d);this.draw()};requestAnimationFrame(f)}
  }
  size(){
    const cv=this.cv,W=this.W=Math.max(240,cv.parentNode.clientWidth),H=this.H=Math.round(clamp(W*.6,226,Math.min(346,innerHeight*.5))),d=this.d=Math.min(2,Math.max(1,devicePixelRatio||1));
    cv.width=W*d;cv.height=H*d;cv.style.height=H+'px';
    const f=this.f=clamp(W*.052,15,29),o=this.b;this.b={x0:f+5,x1:W-f-5,y0:this.side?48:62,y1:H-f*.8-5};
    if(o){const n=this.b;for(const p of this.P){p.x=n.x0+(p.x-o.x0)/(o.x1-o.x0)*(n.x1-n.x0);p.y=n.y0+(p.y-o.y0)/(o.y1-o.y0)*(n.y1-n.y0)}}
    this.nz=this.side?[this.b.x0+22,this.b.x1-22]:[W*.3,W*.6];
    this.bg=this.layer(g=>this.back(g));this.fg=this.layer(g=>this.front(g));this.fit();
  }
  layer(f){const c=document.createElement('canvas');c.width=this.cv.width;c.height=this.cv.height;const g=c.getContext('2d');g.scale(this.d,this.d);f(g);return c}
  fit(){ // 이온이 많아지면 공을 조금 줄인다
    const b=this.b,A=(b.x1-b.x0)*(b.y1-b.y0)*.76;let a=0;for(const p of this.P)a+=Math.PI*IONR[p.k]**2;for(const q of this.Q)a+=Math.PI*IONR[q.k]**2;
    this.s=Math.round(clamp(Math.sqrt(.3*A/Math.max(1,a)),.7,1)*20)/20;
  }
  count(){const v={h:0,oh:0,cl:0,na:0,ca:0,w:0};for(const p of this.P)if(p.in)v[p.k]++;return v}
  want(){const v=this.V;return v.h>v.oh?'#e3c528':v.oh>v.h?'#3d7fd6':'#3f9f62'}
  level(){return this.side?Math.min(.8,.07+this.add0*.05):Math.min(.9,.68+this.add0*.012)}
  sy(){return this.b.y1-(this.b.y1-this.b.y0)*this.lv}
  put(k){const b=this.b,r=IONR[k];this.P.push({k,x:b.x0+r+Math.random()*(b.x1-b.x0-2*r-(this.cfg.thermo?46:0)),y:lerp(b.y1-r,b.y0+(b.y1-b.y0)*.4,Math.random()),vx:0,vy:0,in:1,t:9,a:Math.random()*7,pop:0})}
  add(i,r){
    const L=[];for(let n=0;n<r.n;n++)L.push(r.ion);for(let n=0;n<r.cn;n++)L.splice(1+n*2,0,r.c);
    const d0=Math.max(0,...this.Q.map(q=>q.d));L.forEach((k,n)=>this.Q.push({k,i,d:d0+.28+n*.13}));
    this.pour[i]=Math.max(this.pour[i],d0+.35+L.length*.13);this.add0+=r.n+r.cn;this.fit();
  }
  out(q){const x=this.nz[q.i],s=this.side?(q.i?-1:1):0;
    this.P.push({k:q.k,x:x+(Math.random()-.5)*8,y:this.b.y0+(this.side?16:-2),vx:s*(70+Math.random()*50)+(Math.random()-.5)*26,vy:s?20:90,in:0,t:0,a:Math.random()*7,pop:0})}
  recount(){this.V=this.count();this.on(this.V)}
  react(o,h,mute){ // OH⁻에 H⁺가 붙어 물이 된다
    if(!mute)SFX('tink',this.nk=(this.nk||0)+1);this.P.splice(this.P.indexOf(h),1);o.k='w';o.m=null;o.pop=1;o.x=(o.x*2+h.x)/3;o.y=(o.y*2+h.y)/3;this.fx.push({x:o.x,y:o.y,t:0});this.glow=Math.min(1.4,this.glow+.4);this.recount();
  }
  push(dt){ // 이온 움직임: 흔들림, 서로 밀어내기, 벽
    const b=this.b,P=this.P,s=this.s,top=this.sy(),hot=1+clamp(this.temp-20,0,20)*.05,tw=this.cfg.thermo?46:0,cx=(b.x0+b.x1-tw)/2,cy=(top+b.y1)/2;
    for(const p of P){p.t+=dt;p.pop=Math.max(0,p.pop-dt*2.2);const r=IONR[p.k]*s;
      if(!p.in){p.vy+=460*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>top+r*.3){p.in=1;p.vy*=.4;p.vx*=.6;p.t=0;this.wob=Math.min(1,this.wob+.35);this.pl.push({x:p.x,y:p.y,t:0,c:p.k==='h'||p.k==='cl'?[232,200,40]:[52,112,214]});for(let i=0;i<4;i++)this.st.push({x:p.x,y:top,vx:(Math.random()-.5)*90,vy:-40-Math.random()*70,t:0});this.recount()}continue}
      p.a+=(Math.random()-.5)*5*dt;p.vx+=(Math.cos(p.a)*26*hot-p.vx*1.3)*dt;p.vy+=(Math.sin(p.a)*22*hot-p.vy*1.3)*dt;
      const sw=(.25+this.wob*1.6)*dt;p.vx+=(cy-p.y)*sw*1.5;p.vy+=(p.x-cx)*sw*.34;   // 천천히 도는 물살
      if(p.m){const dx=p.m.x-p.x,dy=p.m.y-p.y,D=Math.hypot(dx,dy)||1,f=(p.k==='h'?620:420);p.vx+=dx/D*f*dt;p.vy+=dy/D*f*dt;p.vx*=1-2*dt;p.vy*=1-2*dt}
      const v=Math.hypot(p.vx,p.vy),mx=p.m?300:p.t<1?170:62*hot;if(v>mx){p.vx*=mx/v;p.vy*=mx/v}
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      const L=b.x0+r+3,R=b.x1-r-3-tw,U=Math.min(top+r+4,b.y1-r-4),D=b.y1-r-3;
      if(p.x<L){p.x=L;p.vx=Math.abs(p.vx)}if(p.x>R){p.x=R;p.vx=-Math.abs(p.vx)}if(p.y<U){p.y=U;p.vy=Math.abs(p.vy)}if(p.y>D){p.y=D;p.vy=-Math.abs(p.vy)}
    }
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],c=P[j];if(!a.in||!c.in||a.m===c)continue;
      const dx=c.x-a.x,dy=c.y-a.y,D=Math.hypot(dx,dy)||.01,w=(IONR[a.k]+IONR[c.k])*s+3-D;if(w>0){const q=w/D*(a.m||c.m?.08:.32);a.x-=dx*q;a.y-=dy*q;c.x+=dx*q;c.y+=dy*q}}
  }
  pair(){ // 가장 가까운 H⁺와 OH⁻를 한 쌍씩 고른다
    let best=null;for(const o of this.P)if(o.k==='oh'&&o.in&&!o.m&&o.t>.25)for(const h of this.P)if(h.k==='h'&&h.in&&!h.m&&h.t>.25){const d=(o.x-h.x)**2+(o.y-h.y)**2;if(!best||d<best[0])best=[d,o,h]}
    if(best){best[1].m=best[2];best[2].m=best[1];return true}
  }
  step(dt){
    this.t+=dt;
    for(let i=this.Q.length-1;i>=0;i--){const q=this.Q[i];q.d-=dt;if(q.d<=0){this.Q.splice(i,1);this.out(q)}}
    for(let i=0;i<2;i++){this.pour[i]=Math.max(0,this.pour[i]-dt);this.valve[i]+=((this.pour[i]>0?1:0)-this.valve[i])*Math.min(1,dt*9)}
    this.push(dt);
    if((this.gap-=dt)<=0)this.gap=this.pair()?.17:.05;
    for(const o of [...this.P])if(o.k==='oh'&&o.m){const h=o.m;if(Math.hypot(o.x-h.x,o.y-h.y)<(IONR.oh+IONR.h)*this.s*.72)this.react(o,h)}
    const e=Math.min(1,dt*3),w=rgbOf(this.want());this.col=this.col.map((v,i)=>v+(w[i]-v)*e);
    this.lv+=(this.level()-this.lv)*Math.min(1,dt*2);this.wob*=1-dt*1.6;this.glow*=1-dt*1.1;
    if(!this.busy())this.tg=this.goal??this.tg;else if(this.goal!=null)this.tg+=(this.goal-this.tg)*Math.min(1,dt*.8);
    this.temp+=(this.tg-this.temp)*Math.min(1,dt*3);this.spin+=dt*clamp(this.temp-20,0,14)*(this.win?1.6:.8);
    for(const L of [this.fx,this.pl,this.st,this.bb])for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>(L===this.fx?.8:L===this.pl?1.5:L===this.st?.7:3.6))L.splice(i,1)}
    for(const p of this.st){p.vy+=330*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
    for(const p of this.bb){p.y-=p.v*dt;p.x+=Math.sin(p.t*5+p.v)*8*dt}
    if(this.bb.length<14&&Math.random()<dt*(2+clamp(this.temp-20,0,14)*1.1))this.bb.push({x:this.b.x0+12+Math.random()*(this.b.x1-this.b.x0-24),y:this.b.y1-8,v:20+Math.random()*26,r:1.2+Math.random()*2.2,t:0});
  }
  busy(){return this.Q.length>0||this.P.some(p=>!p.in||p.m)||(this.V.h>0&&this.V.oh>0)}
  settle(){ // 남은 반응을 한꺼번에 끝낸다
    this.nk=0;for(const q of this.Q)this.put(q.k);this.Q=[];this.pour=[0,0];for(const p of this.P){p.m=null;if(!p.in){p.in=1;p.y=Math.max(p.y,this.sy()+20)}}
    const h=this.P.filter(p=>p.k==='h'),o=this.P.filter(p=>p.k==='oh');for(let i=0;i<Math.min(h.length,o.length);i++)this.react(o[i],h[i],1);
    if(this.goal!=null)this.tg=this.temp=this.goal;this.recount();this.lv=this.level();
    if(RM.matches){this.col=rgbOf(this.want());this.fx=[];this.valve=[0,0];for(const p of this.P)p.pop=0;for(let i=0;i<60;i++)this.push(.03);this.draw()}
  }

  /* ----- 그리기 ----- */
  back(g){
    const {W,H,T,b,f}=this,R=LRND();let q=g.createLinearGradient(0,0,0,H);T.sky.forEach((c,i)=>q.addColorStop(i*.42,c));g.fillStyle=q;g.fillRect(0,0,W,H);
    if(T.st==='gold')for(let i=0;i<60;i++){g.fillStyle=`rgba(255,248,226,${.2+R()*.6})`;g.fillRect(R()*W,R()*H*.6,1+R(),1+R())}
    else{q=g.createRadialGradient(W*.72,H*.36,4,W*.72,H*.36,H*.6);q.addColorStop(0,'rgba(255,236,196,.5)');q.addColorStop(1,'rgba(255,236,196,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}
    silhou(g,W,H,H*.8,T.far,T.L1);q=g.createLinearGradient(0,H*.3,0,H*.8);q.addColorStop(0,rgba(rgbOf(T.sky[2]),0));q.addColorStop(1,rgba(rgbOf(T.sky[2]),.5));g.fillStyle=q;g.fillRect(0,0,W,H);
    silhou(g,W,H,H*.84,T.near,T.L2);
    for(let i=0;i<26;i++){g.fillStyle=`rgba(255,214,130,${.35+R()*.5})`;const x=R()*W,y=H*(.55+R()*.24);g.fillRect(x,y,2.2,3.6)}
    if(T.st==='gold'){g.strokeStyle='rgba(217,178,92,.55)';for(const [a,e,l] of [[.5,.2,2],[.44,.34,1.2],[.38,.46,1.2]]){g.lineWidth=l;g.beginPath();g.ellipse(W/2,H*.46,W*a,H*e,-.12,0,7);g.stroke()}}
    g.fillStyle='rgba(8,14,18,.3)';g.fillRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);
    // 뒤쪽 유리와 눈금
    g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=1.5;g.strokeRect(b.x0+5,b.y0+4,b.x1-b.x0-10,b.y1-b.y0-10);
  }
  front(g){
    const {W,H,T,b,f}=this,R=LRND();
    // 유리 반사
    let q=g.createLinearGradient(b.x0,0,b.x0+34,0);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(.35,'rgba(255,255,255,.05)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(b.x0,b.y0,34,b.y1-b.y0);
    q=g.createLinearGradient(b.x1-26,0,b.x1,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(255,255,255,.22)');g.fillStyle=q;g.fillRect(b.x1-26,b.y0,26,b.y1-b.y0);
    g.fillStyle='rgba(255,255,255,.07)';g.beginPath();const m=b.x0+(b.x1-b.x0)*.2;g.moveTo(m,b.y0);g.lineTo(m+46,b.y0);g.lineTo(m-18,b.y1);g.lineTo(m-64,b.y1);g.fill();g.beginPath();g.moveTo(m+62,b.y0);g.lineTo(m+74,b.y0);g.lineTo(m+10,b.y1);g.lineTo(m-2,b.y1);g.fill();
    g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.4;g.strokeRect(b.x0+.7,b.y0,b.x1-b.x0-1.4,b.y1-b.y0);
    // 양쪽 기둥과 받침
    const top=this.side?14:34;pillar(g,0,top,f+4,H-top,T,R);pillar(g,W-f-4,top,f+4,H-top,T,R);
    g.fillStyle='rgba(0,0,0,.35)';g.fillRect(f+4,b.y0,2.5,b.y1-b.y0);g.fillRect(W-f-6.5,b.y0,2.5,b.y1-b.y0);
    slab(g,-2,b.y1,W+4,H-b.y1+2,T,R);slab(g,-3,top-9,f+13,13,T,R);slab(g,W-f-10,top-9,f+13,13,T,R);slab(g,-3,b.y1-7,f+12,10,T,R);slab(g,W-f-9,b.y1-7,f+12,10,T,R);
    if(T.st==='sand')for(const [x,s] of [[f*.6,1],[W-f*.7,-1]])for(const [d,h,w,a] of [[0,40,11,.05],[9,28,9,.3],[-8,25,8,-.28],[16,17,7,.55]]){g.save();g.translate(x+d*s,b.y1+3);g.rotate(a*s);
      q=g.createLinearGradient(-w/2,0,w/2,0);q.addColorStop(0,'#fff');q.addColorStop(.45,'#f0d8d2');q.addColorStop(.46,'#d9a9a6');q.addColorStop(1,'#a87f8c');g.fillStyle=q;g.beginPath();g.moveTo(-w/2,0);g.lineTo(-w/2,-h*.72);g.lineTo(0,-h);g.lineTo(w/2,-h*.72);g.lineTo(w/2,0);g.fill();g.restore()}
    if(T.st==='stone')for(let i=0;i<46;i++){const l=R()>.5,x=l?R()*(f+8):W-R()*(f+8),y=lerp(b.y1-46,b.y1+4,Math.sqrt(R()));g.fillStyle=['#4d6a34','#5f7f3c','#3c5529'][i%3];g.beginPath();g.ellipse(x,y,3+R()*3,2+R()*2,0,0,7);g.fill()}
    if(!this.side){ // 약품을 넣는 관
      const c=T.st==='brass'?'#b8813a':T.st==='gold'?'#d0a64a':T.st==='marble'?'#aeb9c2':'#9a7a4a';
      metal(g,-4,8,W+8,15,c,0);for(const x of [W*.08,W*.45,W*.79]){metal(g,x-4,5,9,21,c,0)}
      this.nz.forEach(x=>{metal(g,x-9,16,18,13,c,1);metal(g,x-6,24,12,b.y0-34,c,1);metal(g,x-9,b.y0-13,18,7,c,1)});
    }
  }
  gate(g,i){ // 합류 수문: 양쪽 수로와 나무문
    const b=this.b,l=i===0,x=l?b.x0:b.x1-34,y=b.y0+2,o=this.valve[i];
    g.fillStyle='#0d1a1e';g.fillRect(x,y,34,34);
    const c=i?[96,150,222]:[86,186,176];if(o>.03){const q=g.createLinearGradient(0,y+14,0,y+34);q.addColorStop(0,rgba(c,.9*o));q.addColorStop(1,rgba(c.map(v=>v*.7),.9*o));g.fillStyle=q;g.fillRect(x,y+15,34,19)}
    const gy=y-o*24;g.save();g.beginPath();g.rect(x-2,b.y0-22,38,60);g.clip();
    for(let k=0;k<4;k++){const q=g.createLinearGradient(x+k*8.5,0,x+k*8.5+8.5,0);q.addColorStop(0,'#5a3b22');q.addColorStop(.5,'#8a6038');q.addColorStop(1,'#4a2f1a');g.fillStyle=q;g.fillRect(x+k*8.5,gy,8,34)}
    metal(g,x,gy+5,34,4,'#7d858a',0);metal(g,x,gy+24,34,4,'#7d858a',0);g.restore();
    slab(g,x-3,y+34,40,8,this.T,LRND());slab(g,x-3,y-8,40,8,this.T,LRND());
  }
  wave(x){const a=1.1+this.wob*5;return Math.sin(x*.045+this.t*2.4)*a+Math.sin(x*.021-this.t*1.5)*a*.8}
  draw(){
    const {g,W,H,b,T,d,s}=this,S=RM.matches?0:1,top=this.sy(),C=this.col;
    g.setTransform(d,0,0,d,0,0);g.drawImage(this.bg,0,0,W,H);
    // 물줄기
    for(let i=0;i<2;i++){const o=this.valve[i];if(o<.04)continue;const x=this.nz[i],c=this.rgC?.[i]||[200,225,235];
      const y0=this.side?b.y0+18:b.y0-7,q=g.createLinearGradient(0,y0,0,top);q.addColorStop(0,rgba(c,.9));q.addColorStop(1,rgba(c.map(v=>v+(255-v)*.5),.62));g.strokeStyle=q;g.lineCap='round';
      if(this.side){const sg=i?-1:1;g.lineWidth=13*o;g.beginPath();g.moveTo(x-sg*10,y0+4);g.quadraticCurveTo(x+sg*22,y0+5,x+sg*30,top+4);g.stroke();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2.5*o;g.beginPath();g.moveTo(x-sg*10,y0);g.quadraticCurveTo(x+sg*25,y0,x+sg*34,top+3);g.stroke()}
      else{g.lineWidth=(8+Math.sin(this.t*31)*.9)*o;g.beginPath();g.moveTo(x,y0);g.lineTo(x+Math.sin(this.t*9)*1.4,top+5);g.stroke();g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=1.8*o;g.beginPath();g.moveTo(x-2,y0);g.lineTo(x-2,top+3);g.stroke()}
      this.wob=Math.max(this.wob,.55*o)}
    // 물
    g.save();g.beginPath();g.moveTo(b.x0+1,b.y1);for(let x=b.x0+1;x<=b.x1;x+=6)g.lineTo(x,top+this.wave(x));g.lineTo(b.x1-1,top+this.wave(b.x1));g.lineTo(b.x1-1,b.y1);g.closePath();
    let q=g.createLinearGradient(0,top,0,b.y1);q.addColorStop(0,rgba(C.map(v=>v+(255-v)*.36),.86));q.addColorStop(.3,rgba(C.map(v=>v+(255-v)*.1),.86));q.addColorStop(1,rgba(C.map(v=>v*.6),.95));g.fillStyle=q;g.fill();g.clip();
    // 햇살과 일렁임
    g.globalCompositeOperation='screen';
    for(let i=0;i<4;i++){const x=b.x0+(b.x1-b.x0)*(.12+i*.26)+Math.sin(this.t*.4+i*2)*14;q=g.createLinearGradient(0,top,0,b.y1);q.addColorStop(0,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(x,top);g.lineTo(x+26+i*5,top);g.lineTo(x-10+i*3,b.y1);g.lineTo(x-56,b.y1);g.fill()}
    if(this.glow>.02&&this.cfg.thermo){q=g.createRadialGradient(W*.45,(top+b.y1)/2,10,W*.45,(top+b.y1)/2,W*.42);q.addColorStop(0,`rgba(255,120,40,${.5*Math.min(1,this.glow)})`);q.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=q;g.fillRect(b.x0,top,b.x1-b.x0,b.y1-top)}
    g.globalCompositeOperation='source-over';
    // 넣은 자리에서 번지는 지시약 색
    for(const p of this.pl){const r=16+p.t*62,a=(1-p.t/1.5)*.62;q=g.createRadialGradient(p.x,p.y+p.t*34,2,p.x,p.y+p.t*34,r);q.addColorStop(0,rgba(p.c,a));q.addColorStop(1,rgba(p.c,0));g.fillStyle=q;g.fillRect(p.x-r,p.y+p.t*34-r,r*2,r*2)}
    for(const p of this.bb){g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.stroke()}
    g.restore();
    // 온도계는 물에 잠겨 있다
    if(this.cfg.thermo)this.therm(g);
    // 이온
    const spec=k=>k==='cl'||k==='na'||k==='ca';
    for(const p of [...this.P].sort((a,c)=>(spec(c.k)?1:0)-(spec(a.k)?1:0))){const q=ionSprite(p.k,s,d),k=1+p.pop*.34,z=q.S*k;g.globalAlpha=spec(p.k)?1-.8*this.fade:1;g.drawImage(q.c,p.x-z/2,p.y-z/2+Math.sin(this.t*1.7+p.a)*1.2*S,z,z)}
    g.globalAlpha=1;
    // 반응한 자리
    for(const p of this.fx){const k=p.t/.8,hot=this.cfg.thermo;g.strokeStyle=`rgba(${hot?'255,190,110':'255,255,255'},${(1-k)*.95})`;g.lineWidth=3.4*(1-k)+.6;g.beginPath();g.arc(p.x,p.y,14+k*36,0,7);g.stroke();
      g.strokeStyle=`rgba(255,250,225,${(1-k)*.9})`;g.lineWidth=2;for(let i=0;i<8;i++){const a=i*.785+.3,r0=18+k*20,r1=r0+9*(1-k);g.beginPath();g.moveTo(p.x+Math.cos(a)*r0,p.y+Math.sin(a)*r0);g.lineTo(p.x+Math.cos(a)*r1,p.y+Math.sin(a)*r1);g.stroke()}}
    for(const p of this.st){g.fillStyle=rgba(C.map(v=>v+(255-v)*.55),1-p.t/.7);g.beginPath();g.arc(p.x,p.y,2.2,0,7);g.fill()}
    // 수면
    g.strokeStyle='rgba(255,255,255,.72)';g.lineWidth=1.8;g.beginPath();for(let x=b.x0+1;x<=b.x1;x+=6)g[x>b.x0+1?'lineTo':'moveTo'](x,top+this.wave(x));g.stroke();
    // 김
    const hot=this.cfg.thermo?clamp((this.temp-22)/9,0,1):0;if(hot>.02)for(let i=0;i<7;i++){const k=(this.t*.32+i/7)%1,x=b.x0+30+(b.x1-b.x0-60)*((i*.37)%1)+Math.sin(this.t+i)*8,y=top-4-k*52,r=9+k*20;q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,`rgba(255,250,242,${.34*hot*Math.sin(k*3.14)})`);q.addColorStop(1,'rgba(255,250,242,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
    if(this.side){this.gate(g,0);this.gate(g,1)}
    g.drawImage(this.fg,0,0,W,H);
    if(!this.side)this.nz.forEach((x,i)=>{g.save();g.translate(x+17,22);g.rotate(this.valve[i]*2.6);g.strokeStyle='#8f2f28';g.lineWidth=3;g.beginPath();g.arc(0,0,8,0,7);g.moveTo(-8,0);g.lineTo(8,0);g.moveTo(0,-8);g.lineTo(0,8);g.stroke();g.strokeStyle='rgba(255,190,170,.6)';g.lineWidth=1;g.beginPath();g.arc(0,0,8.6,3.4,5.4);g.stroke();g.restore()});
    if(T.st==='brass')this.turbine(g);
    this.plates(g);
    if(this.win&&S){const k=(this.t-this.win)/1.6;if(k<1){g.strokeStyle=`rgba(255,226,150,${1-k})`;g.lineWidth=5*(1-k)+1;g.beginPath();g.ellipse(W/2,(top+b.y1)/2,W*.5*k+10,H*.42*k+8,0,0,7);g.stroke()}}
  }
  therm(g){
    const b=this.b,x=b.x1-27,y0=b.y0+9,y1=b.y1-24,lo=15,hi=15+this.cfg.span,Y=t=>y1-10-(y1-10-y0-6)*clamp((t-lo)/(hi-lo),0,1);
    g.fillStyle='rgba(240,248,250,.32)';g.beginPath();g.roundRect(x-7,y0-3,14,y1-y0,7);g.fill();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.4;g.stroke();
    g.fillStyle='rgba(255,255,255,.92)';for(let t=lo+1;t<hi;t++){const n=t%5?4:8;g.fillRect(x-9-n,Y(t)-.6,n,t%5?1:1.6)}
    g.fillStyle='#e04a34';g.beginPath();g.roundRect(x-2.6,Y(this.temp),5.2,y1-Y(this.temp),2.6);g.fill();ball2(g,x,y1,9,'#d8412c');
    g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-5,y0+3,1.6,y1-y0-16);
  }
  turbine(g){ // 중화열로 도는 터빈
    const m=this.W<430,x=this.W*(m?.9:.875),y=m?17:22,r=m?12:17;g.fillStyle='#1c1512';g.beginPath();g.arc(x,y,r+5,0,7);g.fill();g.strokeStyle='#c79a4e';g.lineWidth=4;g.beginPath();g.arc(x,y,r+4,0,7);g.stroke();g.strokeStyle='rgba(255,236,190,.6)';g.lineWidth=1;g.beginPath();g.arc(x,y,r+5.6,3.5,5.2);g.stroke();
    g.save();g.translate(x,y);g.rotate(this.spin);for(let i=0;i<8;i++){g.rotate(Math.PI/4);const q=g.createLinearGradient(0,0,6,0);q.addColorStop(0,'#e8c98c');q.addColorStop(1,'#8c6428');g.fillStyle=q;g.beginPath();g.moveTo(-1.5,0);g.quadraticCurveTo(7,-r*.55,3.6,-r);g.lineTo(-2,-r+1);g.quadraticCurveTo(1,-r*.5,-1.5,0);g.fill()}g.restore();ball2(g,x,y,4.4,'#d9b26a');
  }
  plates(g){
    g.font=`600 13px ${LFONT}`;g.textBaseline='middle';g.textAlign='center';
    if(this.cfg.thermo){const x=this.b.x1-76,y=this.b.y0+18;g.fillStyle='rgba(12,20,23,.86)';g.beginPath();g.roundRect(x-29,y-11,58,22,5);g.fill();g.fillStyle='#ffd9a0';g.fillText(this.temp.toFixed(1)+'°C',x,y+.5)}
    this.cfg.reag.forEach((r,i)=>{const t=r.label.split(' · ')[0].replace(' 열기',''),w=g.measureText(t).width+14,y=this.side?24:47;let x=this.side?(i?this.b.x1-w/2+2:this.b.x0+w/2-2):this.nz[i]+(i?1:-1)*(w/2+13);x=clamp(x,this.f+6+w/2,this.W-this.f-6-w/2);
      g.fillStyle='rgba(12,20,23,.86)';g.beginPath();g.roundRect(x-w/2,y-11,w,22,5);g.fill();g.strokeStyle=r.ion==='h'?GLINE.h:GLINE.oh;g.lineWidth=1.4;g.stroke();g.fillStyle='#f3ead7';g.fillText(t,x,y+.5)});
  }
}

/* =========================================================
   그래프: 넣은 이온 수에 따른 변화
   ========================================================= */
// pts: [{x, ...값}], keys: 그릴 값, mark: 중화점 위치, from: 새로 그릴 구간의 시작
function chart(el,o){
  const W=Math.max(240,el.clientWidth),one=o.keys.length===1,H=o.h||170,L=one?40:28,R=one?16:58,T=22,B=38,P=o.pts,last=P[o.cur??P.length-1];
  const xm=Math.max(o.xmin||6,Math.ceil(last.x)),vals=P.flatMap(p=>o.keys.map(k=>p[k])),lo=o.lo||0,hi0=Math.max(o.hi||6,...vals),stp=[1,2,5,10,20].find(s=>(hi0-lo)/s<=4)||50,hi=lo+Math.ceil((hi0-lo)/stp-1e-6)*stp;
  const X=v=>L+(W-L-R)*v/xm,Y=v=>H-B-(H-B-T)*(v-lo)/(hi-lo),xs=[1,2,5,10,20].find(s=>xm/s<=8)||50;let s='';
  for(let v=lo;v<=hi+.01;v+=stp)s+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" class="gl${v===lo?' ax':''}"/><text x="${L-7}" y="${Y(v)+4.5}" text-anchor="end">${v}</text>`;
  for(let v=0;v<=xm;v+=xs)s+=`<text x="${X(v)}" y="${H-B+17}" text-anchor="middle">${v}</text>`;
  s+=`<text x="${(L+W-R)/2}" y="${H-4}" text-anchor="middle" class="ti">${o.xl}</text>`;
  if(o.mark>0){const x=X(o.mark),t='중화점',e=x>W-R-52;s+=`<line x1="${x}" x2="${x}" y1="${T-6}" y2="${H-B}" class="ref"/><text x="${x+(e?-5:5)}" y="${T-9}" text-anchor="${e?'end':'middle'}" class="ti">${t} ${+o.mark.toFixed(1)}${o.xu||''}</text>`}
  const path=A=>A.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
  for(const k of o.keys){const A=P.map(p=>[p.x,p[k]]),old=A.filter(p=>p[0]<=o.from+1e-6),nw=A.filter(p=>p[0]>=o.from-1e-6),c=o.color?.[k]||GLINE[k];
    if(old.length>1)s+=`<path d="${path(old)}" stroke="${c}" class="ln"/>`;if(nw.length>1)s+=`<path d="${path(nw)}" stroke="${c}" class="ln grow" pathLength="1"/>`}
  if(o.dots)for(const p of P)s+=`<circle cx="${X(p.x)}" cy="${Y(p[o.keys[0]])}" r="3.500" fill="${o.color[o.keys[0]]}"/>`;
  // 끝 이름표: 값이 같으면 묶고, 겹치면 벌린다
  const E=[];for(const k of o.keys){const v=last[k],e=E.find(q=>Math.abs(q.v-v)<.05);e?e.k.push(k):E.push({v,k:[k],y:Y(v)})}
  E.sort((a,b)=>a.y-b.y);for(let i=1;i<E.length;i++)E[i].y=Math.max(E[i].y,E[i-1].y+16);const over=E.length?E[E.length-1].y-(H-B+3):0;if(over>0)for(let i=E.length-1;i>=0;i--)E[i].y=Math.min(E[i].y,(i<E.length-1?E[i+1].y-16:H-B+3));
  for(const k of o.keys)s+=`<circle cx="${X(last.x)}" cy="${Y(last[k])}" r="4.5" fill="${o.color?.[k]||GLINE[k]}" class="dot"/>`;
  if(!one)for(const e of E)s+=`<text x="${X(last.x)+10}" y="${e.y+4.5}" class="nm">${e.k.map(k=>LBL[k]).join(' ')}</text>`;
  else if(o.dots)s+=`<text x="${X(last.x)}" y="${Y(last[o.keys[0]])-12}" text-anchor="middle" class="nm">${last[o.keys[0]].toFixed(1)}${o.unit}</text>`;
  else{const e=E[0],end=X(last.x)>W-R-44;s+=`<text x="${X(last.x)+(end?-2:9)}" y="${Math.max(T+4,e.y-(end?11:-4))}" text-anchor="${end?'end':'start'}" class="nm">${last[o.keys[0]].toFixed(1)}${o.unit}</text>`}
  const row=P.filter(p=>Math.abs(p.x-Math.round(p.x))<1e-6);
  el.innerHTML=`<figcaption>${o.ttl}</figcaption><div class="gx"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.ttl}. 아래 표와 같은 값이다">${s}<line class="ch" y1="${T-4}" y2="${H-B}" hidden/></svg><div class="tip" hidden></div></div>
  <table class="vh"><tr><th>${o.xl}</th>${o.keys.map(k=>`<th>${o.name||LBL[k]}</th>`).join('')}</tr>${row.map(p=>`<tr><td>${Math.round(p.x)}</td>${o.keys.map(k=>`<td>${+p[k].toFixed(1)}</td>`).join('')}</tr>`).join('')}</table>`;
  const sv=el.querySelector('svg'),ch=el.querySelector('.ch'),tip=el.querySelector('.tip'),hide=()=>{ch.setAttribute('hidden','');tip.hidden=true};
  sv.onpointerleave=hide;sv.onpointermove=sv.onpointerdown=e=>{const b=sv.getBoundingClientRect(),x=(e.clientX-b.left-L)/(W-L-R)*xm;let p=row[0];for(const q of row)if(Math.abs(q.x-x)<Math.abs(p.x-x))p=q;
    ch.removeAttribute('hidden');ch.setAttribute('x1',X(p.x));ch.setAttribute('x2',X(p.x));tip.hidden=false;
    tip.innerHTML=`<b>${o.xt(Math.round(p.x))}</b>${o.keys.map(k=>`<span><i style="background:${o.color?.[k]||GLINE[k]}"></i>${o.name||LBL[k]} ${+p[k].toFixed(1)}${o.unit||'개'}</span>`).join('')}`;
    const tw=tip.offsetWidth;tip.style.left=clamp(X(p.x)+(X(p.x)>W*.5?-tw-12:12),0,W-tw)+'px'};
}

/* =========================================================
   시험관: 스포이트로 지시약을 떨어뜨리면 색이 번진다
   ========================================================= */
let tubeN=0;
function tubeSvg(k,r,hide){
  const id='tb'+(++tubeN),liq='M17.6 50V97a12.4 12.4 0 0 0 24.8 0V50Z',c=r&&r.sw[0];let mid='';
  if(r&&k==='lit'){ // 리트머스 종이 두 장: 젖은 부분만 색이 달라진다
    mid=[[20.5,'#4a72c4',r.sw[0]],[31.5,'#c9524a',r.sw[1]]].map(([x,a,b])=>`<rect x="${x}" y="16" width="8" height="78" rx="1" fill="${a}"/><rect class="wet" x="${x}" y="50" width="8" height="44" rx="1" fill="${b}"/>`).join('');
  }else if(r){
    const d=hide?'#cdd6d8':INDC[k];
    mid=`<g clip-path="url(#${id})">${c?`<circle class="dye" cx="30" cy="52" r="64" fill="${c}"/><circle class="dye d2" cx="26" cy="62" r="50" fill="${tone(c,.16)}"/><path d="M17 84h26v28h-26z" fill="${tone(c,-.4)}" opacity=".35"/>`:''}</g>
    <g class="pip"><path d="M26-34h8v26l-2 12h-4l-2-12z" fill="rgba(225,240,245,.55)" stroke="#dfeaee" stroke-width="1"/><path d="M27-14h6v8l-2 8h-2l-2-8z" fill="${d}"/><rect x="24" y="-50" width="12" height="18" rx="5" fill="#7d2f2a"/></g><path class="drop" d="M30 6c3 5 4.600 7.500 4.600 10a4.600 4.600 0 0 1-9.200 0c0-2.500 1.600-5 4.600-10z" fill="${d}"/>`;
  }
  return `<svg class="tb" viewBox="0 -4 60 118" width="60" height="118" aria-hidden="true"><defs><clipPath id="${id}"><path d="${liq}"/></clipPath></defs>
  <path d="${liq}" fill="rgba(196,224,234,.34)"/>${mid}<ellipse cx="30" cy="50" rx="12.4" ry="2.600" fill="rgba(255,255,255,.35)"/>
  <path d="M16 10V97a14 14 0 0 0 28 0V10" fill="rgba(255,255,255,.05)" stroke="#dbe7ea" stroke-width="1.700"/><path d="M12.500 9.500h35" stroke="#eef5f7" stroke-width="3" stroke-linecap="round"/><path d="M20.500 18v72" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".55"/></svg>`;
}
// 시험관대에 시험관 하나를 꽂는다
const tubeCell=(k,r,t,hide)=>`<div class="tc">${tubeSvg(k,r,hide)}<span>${t}</span></div>`;
const tubeTxt=(k,r)=>k==='lit'?`<b>리트머스 종이</b><br>푸른 종이: ${r.sw[0]==='#3f6fc4'?'변화 없음':'붉은색'}<br>붉은 종이: ${r.sw[1]==='#3f6fc4'?'푸른색':'변화 없음'}`:`<b>${ISH[k]}</b><br>${r.t.split('→ ')[1]}`;

/* ---------- 크로마의 강: 섞여 든 물질을 걷어 내면 원래 물빛이 드러난다 ---------- */
function riverArt(k){
  const base={mo:'#efc83c',phe:'#b9dfe8'}[k],R=LRND();let bad='',w='',top='',bot='';
  if(k==='mo')bad='<path d="M-20-20h680v160H-20z" fill="#dd5029"/><ellipse cx="150" cy="70" rx="130" ry="16" fill="#f07a3a"/><ellipse cx="470" cy="48" rx="150" ry="14" fill="#c23f20"/>';
  if(k==='phe')bad='<defs><linearGradient id="rvp"><stop offset=".3" stop-color="#e0407a" stop-opacity="0"/><stop offset=".72" stop-color="#e0407a"/></linearGradient></defs><path d="M-20 0h680v120H-20z" fill="url(#rvp)"/>';
  for(let i=0;i<9;i++){const y=30+i*7.2;let d=`M-160 ${y}`;for(let x=-160;x<800;x+=80)d+=`q20 ${-3-R()*3} 40 0t40 0`;w+=`<path d="${d}" stroke="#fff" stroke-opacity="${(.14+R()*.3).toFixed(2)}" stroke-width="${(1+R()*1.6).toFixed(1)}" stroke-dasharray="${40+R()*60} ${30+R()*70}" style="animation-duration:${(7+R()*7).toFixed(1)}s"/>`}
  const edge=(y,s)=>{let d=`M0 ${s<0?0:120}V${y}`;for(let x=0;x<640;x+=40)d+=`q${12+R()*8} ${(R()*9-2)*s} 40 ${((R()-.5)*5).toFixed(1)}`;return d+`V${s<0?0:120}z`};
  const mush=(x,y,z,c)=>`<g transform="translate(${x} ${y}) scale(${z})"><path d="M-4 0c1-8 1-13 0-18h8c-1 5-1 10 0 18z" fill="#e8ddc6"/><path d="M-15-16C-13-31 13-31 15-16c-8 4-22 4-30 0z" fill="${c}"/><circle cx="-5" cy="-22" r="2.200" fill="#fff" opacity=".8"/><circle cx="4" cy="-24" r="1.700" fill="#fff" opacity=".8"/></g>`;
  const cl=['#b04a8c','#7f56b8','#3f98a8','#c8693a'];
  for(let i=0;i<9;i++)top+=mush(26+i*74+R()*26,20+R()*6,.55+R()*.5,cl[i%4]);for(let i=0;i<6;i++)bot+=mush(60+i*108+R()*30,118,.8+R()*.5,cl[(i+2)%4]);
  return `<svg class="rv" viewBox="0 0 640 120" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${RIV[k].n}의 물빛"><path d="M0 0h640v120H0z" fill="${base}"/><g class="bad">${bad}</g><g class="rw" fill="none" stroke-linecap="round">${w}</g><path d="${edge(24,-1)}" fill="#33502f"/><path d="${edge(97,1)}" fill="#2a4429"/>${top}${bot}</svg>`;
}
