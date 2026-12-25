/* =========================================================
   절차적 텍스처: 무늬 함수 → 색(+거칠기) · 노멀(+높이)
   사진을 쓰지 않고 모든 무늬를 수식으로 만든다.
   여러 장을 웹 워커에 나눠 동시에 굽고, 워커를 쓸 수 없으면 차례로 굽는다.
   ========================================================= */
const brickAt=(u,v,cols,rows,m,s)=>{ // 벽돌·석재 줄눈 → [줄눈 0~1, 돌마다 다른 수, 모서리까지 거리]
  const y=v*rows,r=Math.floor(y),x=u*cols+(mod(r,2))*.5,c=Math.floor(x),fx=x-c,fy=y-r,ar=rows/cols;
  const ex=Math.min(fx,1-fx)*ar,ey=Math.min(fy,1-fy),e=Math.min(ex,ey);
  return [smooth(m*.3,m*1.35,e),hash(mod(c,cols),mod(r,rows),s),e,fx,fy];
};
// 각 무늬: (u,v) → [높이, r, g, b, 거칠기]
const PAT={
  block:(u,v)=>{const q=fbm(u*14,v*14,12,3,14)-.5,[e,id,d]=brickAt(u+q*.02,v+q*.026,2,4,.05,3),n=fbm(u*7,v*7,11,5,7),p=vn(u*70,v*70,13,70),pit=smooth(.27,.12,fbm(u*26,v*26,17,2,26));
    const rim=e*smooth(.17,.06,d),c=.7+id*.18+(n-.5)*.34+(p-.5)*.07+rim*.1-pit*.2,w=(hash(id*997|0,1,3)-.5)*.05;return [e*(.6+id*.14)+n*.2+p*.05-pit*.16,c*(.5+.5*e)*(1+w),c*(.49+.5*e),c*(.46+.5*e)*(1-w),.8+n*.18-rim*.12]},
  brick:(u,v)=>{const q=fbm(u*20,v*20,22,2,20)-.5,[e,id,d]=brickAt(u+q*.012,v+q*.014,4,8,.1,5),n=fbm(u*16,v*16,21,4,16),p=vn(u*90,v*90,23,90),burnt=id>.86?.22:0,rim=e*smooth(.3,.14,d);
    const c=.6+id*.26+(n-.5)*.3+(p-.5)*.1-burnt+rim*.07;return [e*(.66+id*.14)+n*.16+p*.06,lerp(.6,c*1.02,e),lerp(.585,c*(.93-burnt*.2),e),lerp(.555,c*(.9-burnt*.2),e),lerp(.96,.78+n*.16,e)]},
  roof:(u,v)=>{const rows=7,y=v*rows,r=Math.floor(y),x=u*7+(mod(r,2))*.5,fx=x-Math.floor(x)-.5,fy=y-r,arc=Math.sqrt(Math.max(0,.25-fx*fx))*1.1,h=smooth(0,.1,fy-(.34-arc)*.6)*(1-fy*.6),id=hash(mod(Math.floor(x),7),mod(r,rows),8),n=fbm(u*20,v*20,9,3,20);const c=.52+id*.26+h*.26+(n-.5)*.2;return [h*.9+n*.1,c,c,c,.55+id*.25]},
  wood:(u,v)=>{const x=u*4,p=Math.floor(x),f=x-p,e=smooth(.0,.05,Math.min(f,1-f)),kx=hash(p,3,34)*.6+.2,ky=hash(p,4,34),dy=Math.min(Math.abs(v-ky),1-Math.abs(v-ky)),kd=Math.hypot((f-kx)*.9,dy*5.2),kn=smooth(.34,.05,kd),w=fbm(f*3+p*9,v*4,31+p,3,0)*.0+vn(f*5+p*7,v*4,32,0)*.0+fbm(u*8,v*4,33,3,8),g=Math.sin((f*5.5+w*3.4+kn*3.6+p*1.7)*6.28)*.5+.5,s=vn(u*150,v*9,35,150);
    const c=.6+hash(p,0,33)*.2+g*.13+(s-.5)*.14-kn*.2;return [e*.72+g*.14+s*.14-kn*.1,c*(.45+.55*e),c*(.44+.54*e),c*(.41+.52*e),.7+g*.14+(s-.5)*.1]},
  plaster:(u,v)=>{const n=fbm(u*5,v*5,41,5,5),m=fbm(u*30,v*30,47,3,30),tr=Math.abs(vn(u*9+m*.9,v*5+n,44,0)*0+fbm(u*10,v*4,45,3,10)-.5)*2,ck=smooth(.035,.0,Math.abs(fbm(u*4,v*4,48,4,4)-.5))*smooth(.5,.62,n);const c=.87+(n-.5)*.2+(m-.5)*.07-ck*.26;return [n*.35+m*.4+tr*.2-ck*.3,c,c*.994,c*.982,.84+m*.13]},
  marble:(u,v)=>{const w=fbm(u*3,v*3,51,5,3),w2=fbm(u*6,v*6,52,4,6),t=Math.abs(Math.sin((u*2+v*2+w*3.1)*3.1416)),vein=Math.pow(1-t,9),t2=Math.abs(Math.sin((u*3-v*2+w2*2.6)*3.1416)),v2=Math.pow(1-t2,16)*.55,[e,id]=brickAt(u,v,1,2,.016,53);const q=(.95-vein*.36-v2*.2-(w-.5)*.13+(id-.5)*.05)*.8;return [e*.84+.08+w*.05,q*(.66+.34*e),q*(.67+.335*e),q*(.7+.325*e)+vein*.02,.17+vein*.25+(1-e)*.55+w2*.07]},
  quartz:(u,v)=>{const [d1,d2,id]=vor(u,v,6,61),e=smooth(0,.07,d2-d1),[b,bi,bd]=brickAt(u,v,2,4,.045,63),n=fbm(u*10,v*10,67,3,10),a=id*6.283,tl=(Math.cos(a)*(u*6-Math.floor(u*6)-.5)+Math.sin(a)*(v*6-Math.floor(v*6)-.5))*.35,rim=b*smooth(.15,.05,bd);const c=.77+id*.17+tl*.3+(n-.5)*.1+(bi-.5)*.07+rim*.09;return [b*.56+e*.16+tl*.4+.12+n*.06,c*(.68+.29*b),c*(.67+.285*b),c*(.7+.295*b),.17+(1-e)*.3+n*.14+(1-b)*.5]},
  metal:(u,v)=>{const s=vn(u*170,v*5,71,170),s2=vn(u*60,v*3,72,60),g=fbm(u*5,v*5,73,5,5),r=smooth(.62,.78,fbm(u*9,v*9,74,4,9)),sc=smooth(.985,.999,Math.sin((u*23+vn(u*3,v*3,75,3)*2.4+v*3)*6.283));const c=.72+(s-.5)*.16+(s2-.5)*.12+(g-.5)*.34-r*.16+sc*.14;return [s*.12+g*.5+r*.12,c*(1+r*.1),c*(1-r*.03),c*(1-r*.12),.26+g*.4+r*.4-sc*.1]},
  cobble:(u,v)=>{const q=(fbm(u*9,v*9,84,2,9)-.5)*.02,[d1,d2,id]=vor(u+q,v+q,7,81,.72),e=smooth(.02,.24,d2-d1),dm=Math.sqrt(Math.max(0,1-d1*d1*1.4)),n=fbm(u*22,v*22,83,4,22),p=vn(u*100,v*100,85,100);const c=.5+id*.34+(n-.5)*.3+(p-.5)*.08+dm*.12;return [e*.4+dm*.42+id*.05+n*.13+p*.04,lerp(.36,c,e),lerp(.35,c*.985,e),lerp(.32,c*.955,e),lerp(.98,.6+n*.26-dm*.08,e)]},
  bark:(u,v)=>{const w=fbm(u*5,v*3,91,3,5),x=u*9+w*1.9,r=Math.pow(Math.abs(Math.sin(x*3.1416)),.55),cr=smooth(.12,.0,Math.abs(fbm(u*7,v*7,92,3,7)-.5))*.7,n=fbm(u*36,v*14,93,3,36);const c=.42+r*.36+(n-.5)*.28-cr*.12;return [r*.72+n*.28-cr*.2,c*1.02,c*.965,c*.9,.96]},
  cloth:(u,v)=>{const a=Math.sin(u*6.283*40)*.5+.5,b=Math.sin(v*6.283*40)*.5+.5,k=(Math.floor(u*40)+Math.floor(v*40))%2,n=fbm(u*6,v*6,97,4,6);const c=.82+(k?a:b)*.12+(n-.5)*.17;return [(k?a:b)*.7+n*.3,c,c,c,.93]},
  plank:(u,v)=>{const x=u*5,p=Math.floor(x),f=x-p,e=smooth(.0,.09,Math.min(f,1-f)),g=fbm(u*34,v*3+p*5,36+p,4,0)*.0+fbm(u*30,v*3,37,4,30),s=vn(u*170,v*7,38,170),ny=Math.min(Math.abs(v-.1),Math.abs(v-.9)),nl=smooth(.017,.01,Math.hypot((f-.5)*.2,ny));const c=.58+hash(p,1,39)*.22+(g-.5)*.34+(s-.5)*.12-nl*.3;return [e*.8+(g-.5)*.2+.1+nl*.1,c*(.36+.64*e),c*(.35+.63*e),c*(.33+.61*e),.74+g*.12-nl*.3]},
  scale:(u,v)=>{const rows=9,y=v*rows,r=Math.floor(y),x=u*9+(mod(r,2))*.5,fx=x-Math.floor(x)-.5,fy=y-r,arc=Math.sqrt(Math.max(0,.25-fx*fx)),h=smooth(0,.09,fy-(.5-arc)*.75)*(1-fy*.62),id=hash(mod(Math.floor(x),9),mod(r,rows),143),n=fbm(u*18,v*18,144,3,18);const c=.6+id*.2+h*.2+(n-.5)*.1;return [h*.95,c,c,c,.26+id*.16+(1-h)*.24]},
  crag:(u,v)=>{const q=fbm(u*6,v*6,181,4,6),n=fbm(u*12+q*0,v*12,182,4,12),a=Math.abs(fbm(u*5,v*5,183,4,5)-.5),b2=Math.abs(fbm(u*9,v*9,184,3,9)-.5),ck=smooth(.032,0,a)*.8+smooth(.028,0,b2)*.4,m=vn(u*80,v*80,185,80),st=Math.sin((v*6+q*2.6)*6.283)*.5+.5,li=smooth(.63,.74,fbm(u*8,v*8,186,3,8));const c=.62+(q-.5)*.5+(n-.5)*.34+(m-.5)*.12+st*.07-ck*.3+li*.1;return [q*.4+n*.3+st*.1+m*.07-ck*.32+.1,c*(1-li*.03),c*(.985+li*.02),c*(.95-li*.05),.9-n*.1]},
  leather:(u,v)=>{const [d1,d2]=vor(u,v,22,145,1),n=fbm(u*6,v*6,147,4,6),e=smooth(0,.14,d2-d1);const c=.7+(n-.5)*.34+e*.12;return [e*.6+n*.4,c,c*.98,c*.95,.58+n*.24]},
  hair:(u,v)=>{const w=fbm(u*6,v*3,171,3,6)*.35,a=vn(u*26+w*3,v*3,172,0)*.0+vn(u*30,v*2,173,30),b=vn(u*78,v*4,174,78),g=fbm(u*8,v*2,175,3,8);const c=.62+a*.24+(b-.5)*.24+(g-.5)*.2;return [a*.6+b*.4,c,c,c,.5+b*.2]},
  // 땅 전용
  grass:(u,v)=>{const n=fbm(u*7,v*7,101,5,7),m=fbm(u*44,v*44,103,3,44),[d1,,id]=vor(u,v,26,104,1),lf=id>.55?smooth(.42,.1,d1):0;const c=.46+n*.42+(m-.5)*.42+lf*.13;return [n*.4+m*.4+lf*.2,c*(.97+id*.05),c,c*.82,.95]},
  dirt:(u,v)=>{const n=fbm(u*6,v*6,111,5,6),[d1,d2,id]=vor(u,v,15,113,1),p=id>.52?smooth(.36,.12,d1):0,[e1,,i2]=vor(u,v,38,114,1),g=i2>.45?smooth(.4,.14,e1):0,m=vn(u*120,v*120,115,120);const c=.55+n*.38+p*(id*.34-.13)+g*.06+(m-.5)*.12;return [n*.42+p*.44+g*.16+m*.05,c*(1+p*.0),c*(.965+p*.02),c*(.92+p*.06),.94-p*.24]},
  sand:(u,v)=>{const n=fbm(u*5,v*5,121,4,5),r0=(v*10+n*1.9+Math.sin(u*6.283)*.35)*6.283,r=Math.pow(Math.sin(r0)*.5+.5,1.4),r2=Math.sin(r0*3+n*9)*.5+.5,m=vn(u*230,v*230,123,230),g=vn(u*90,v*90,124,90);const c=.77+r*.11+r2*.03+(n-.5)*.13+(m-.5)*.13+(g>.9?-.08:0);return [r*.55+r2*.1+n*.22+m*.13,c,c*.984,c*.945,.86+m*.1]},
  slab:(u,v)=>{const q=fbm(u*12,v*12,132,3,12)-.5,[e,id,d]=brickAt(u+q*.014,v+q*.018,3,4,.04,131),n=fbm(u*9,v*9,133,5,9),p=vn(u*110,v*110,134,110),ck=id>.55?smooth(.022,.0,Math.abs(fbm(u*6,v*6,135,4,6)-.5)):0,rim=e*smooth(.15,.05,d),ms=(1-e)*.5;const c=.68+id*.22+(n-.5)*.32+(p-.5)*.08+rim*.06-ck*.22;return [e*(.64+id*.12)+n*.2+p*.05-ck*.25,c*(.4+.6*e)*(1-ms*.12),c*(.42+.57*e),c*(.35+.6*e)*(1-ms*.3),.6+n*.3+ck*.1]},
  tile:(u,v)=>{const x=u*4,y=v*4,fx=x-Math.floor(x),fy=y-Math.floor(y),d=Math.min(fx,1-fx,fy,1-fy),e=smooth(.008,.036,d),id=hash(mod(Math.floor(x),4),mod(Math.floor(y),4),141),w=fbm(u*4,v*4,143,5,4),dia=Math.abs(fx-.5)+Math.abs(fy-.5),k=(mod(Math.floor(x)+Math.floor(y),2)),in1=k?smooth(.012,.0,Math.abs(dia-.36)):0,vn1=Math.pow(1-Math.abs(Math.sin((u*3+v+w*3.2)*3.1416)),10);const c=.84+id*.1-vn1*.12-in1*.18+(w-.5)*.1;return [e*.92-in1*.12+w*.05,c*(.56+.44*e),c*(.57+.44*e),c*(.6+.44*e),.16+(1-e)*.65+w*.13+in1*.2]},
  rock:(u,v)=>{const n=fbm(u*4,v*4,151,6,4),[d1,d2,id]=vor(u,v,4,153,1),e=smooth(0,.11,d2-d1),s=Math.sin((v*8+n*3)*6.283)*.5+.5,m=vn(u*90,v*90,155,90),ck=smooth(.03,0,Math.abs(fbm(u*5,v*5,156,4,5)-.5));const c=.46+n*.44+s*.1+(id-.5)*.14+(m-.5)*.1-ck*.18;return [e*.28+n*.42+s*.18+m*.06+id*.06-ck*.12,c*(.62+.38*e),c*(.61+.38*e),c*(.59+.38*e),.9-n*.12]},
  salt:(u,v)=>{const [d1,d2,id]=vor(u,v,6,161,.95),e=smooth(0,.08,d2-d1),n=fbm(u*14,v*14,163,4,14),[g1,,gi2]=vor(u,v,44,164,1),g=gi2>.6?smooth(.35,.1,g1):0;const c=.8+id*.12+(n-.5)*.2+g*.12+(1-e)*.05;return [(1-e)*.46+n*.36+g*.2,c,c,c,.5+n*.32-g*.25]}
};
function bakePat(name,size,bump){ // → {a:색+거칠기, n:노멀+높이}
  const f=PAT[name],H=new Float32Array(size*size),A=new Uint8Array(size*size*4),N=new Uint8Array(size*size*4);
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const r=f((x+.5)/size,(y+.5)/size);H[i]=r[0];A[i*4]=clamp(r[1],0,1)*255;A[i*4+1]=clamp(r[2],0,1)*255;A[i*4+2]=clamp(r[3],0,1)*255;A[i*4+3]=clamp(r[4],0,1)*255}
  const k=bump*size/64;
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const x0=y*size+(x+size-1)%size,x1=y*size+(x+1)%size,y0=((y+size-1)%size)*size+x,y1=((y+1)%size)*size+x;
    const nx=(H[x0]-H[x1])*k,ny=(H[y0]-H[y1])*k,l=1/Math.hypot(nx,ny,1);N[i*4]=(nx*l*.5+.5)*255;N[i*4+1]=(ny*l*.5+.5)*255;N[i*4+2]=(l*.5+.5)*255;N[i*4+3]=clamp(H[i],0,1)*255}
  return {a:A,n:N,size};
}
// 모든 재질이 함께 쓰는 잡음 한 장: R 큰 얼룩, G 고운 얼룩, BA 고운 요철의 기울기
function bakeNoise(size){
  const d=new Uint8Array(size*size*4),H=new Float32Array(size*size);
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const u=(x+.5)/size,v=(y+.5)/size;d[i*4]=clamp((fbm(u*4,v*4,301,5,4)-.5)*1.7+.5,0,1)*255;d[i*4+1]=clamp((fbm(u*16,v*16,307,4,16)-.5)*1.6+.5,0,1)*255;H[i]=vn(u*64,v*64,311,64)*.6+vn(u*128,v*128,313,128)*.4}
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const a=H[y*size+(x+1)%size]-H[y*size+(x+size-1)%size],b=H[((y+1)%size)*size+x]-H[((y+size-1)%size)*size+x];d[i*4+2]=clamp(.5-a*.9,0,1)*255;d[i*4+3]=clamp(.5-b*.9,0,1)*255}
  return {a:d,n:null,size};
}

/* ---- 창문 속 실내: 커튼, 화분, 책장, 연구실 (색은 창문 빛깔을 곱해 쓴다) ---- */
function winArt(v,s){
  const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.scale(s/256,s/256);
  const bg=g.createRadialGradient(128,v===2?70:120,10,128,130,190);bg.addColorStop(0,'#fff6dc');bg.addColorStop(.4,'#e8c78e');bg.addColorStop(1,'#6b4526');
  if(v===3){bg.addColorStop(0,'#ffffff');bg.addColorStop(.45,'#b9cdd2');bg.addColorStop(1,'#4a6068')}
  g.fillStyle=bg;g.fillRect(0,0,256,256);
  const sil=(col,f)=>{g.fillStyle=col;g.beginPath();f();g.fill()};
  if(v===0||v===1){ // 뒷벽 액자와 선반
    g.fillStyle='rgba(90,52,24,.5)';g.fillRect(92,60,50,38);g.fillStyle='rgba(255,236,190,.55)';g.fillRect(97,65,40,28);
    g.fillStyle='rgba(70,40,18,.75)';g.fillRect(150,104,86,7);for(let i=0;i<6;i++){g.fillStyle=['#8a4a30','#5a6a48','#8a6a2a','#4a4a68'][i%4];g.fillRect(156+i*12,104-22-hash(i,1,401)*14,9,22+hash(i,1,401)*14)}
  }
  if(v===0){sil('rgba(58,34,18,.92)',()=>{g.ellipse(150,190,20,24,0,0,7);g.rect(118,206,66,60)});sil('rgba(58,34,18,.92)',()=>g.arc(150,166,17,0,7))} // 식탁 앞 사람
  if(v===1){sil('rgba(66,40,20,.95)',()=>{g.moveTo(96,256);g.lineTo(104,206);g.lineTo(150,206);g.lineTo(158,256)});for(let i=0;i<11;i++){const a=-1.57+(i-5)*.26;g.strokeStyle=i%2?'#3f5a2c':'#557038';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(127,208);g.quadraticCurveTo(127+Math.cos(a)*34,170+Math.sin(a)*20,127+Math.cos(a)*62,196+Math.sin(a)*70);g.stroke()}}
  if(v===2){for(let r=0;r<4;r++){g.fillStyle='rgba(62,36,18,.9)';g.fillRect(16,58+r*54,224,8);for(let i=0;i<17;i++){const h=22+hash(i,r,402)*20;if(hash(i,r,403)<.14)continue;g.fillStyle=['#7a3f2a','#3f5a62','#8a6a34','#5a4468','#4a6a46','#a8552e'][Math.floor(hash(i,r,404)*6)];g.fillRect(20+i*13,58+r*54-h,10,h);g.fillStyle='rgba(255,230,170,.35)';g.fillRect(22+i*13,58+r*54-h+5,6,2)}}g.fillStyle='#fff2c8';g.beginPath();g.arc(128,30,15,0,7);g.fill();g.fillStyle='rgba(50,30,16,.9)';g.fillRect(126,0,4,18)}
  if(v===3){g.fillStyle='rgba(40,60,68,.7)';g.fillRect(0,176,256,10);for(let i=0;i<9;i++){const x=16+i*27,h=26+hash(i,1,405)*40;g.fillStyle=i%3?'rgba(48,74,84,.85)':'rgba(120,190,200,.85)';if(i%2){g.beginPath();g.moveTo(x,176);g.lineTo(x+20,176);g.lineTo(x+13,176-h*.6);g.lineTo(x+13,176-h);g.lineTo(x+7,176-h);g.lineTo(x+7,176-h*.6);g.fill()}else g.fillRect(x,176-h,18,h)}
    g.fillStyle='rgba(230,250,255,.9)';for(const x of [40,150]){g.fillRect(x,26,66,7)}g.fillStyle='rgba(36,56,64,.55)';for(let y=0;y<5;y++)g.fillRect(0,46+y*9,256,3)}
  else{ // 커튼
    for(const s2 of [0,1])for(let i=0;i<5;i++){const w=v===2?26:46,x=s2?256-w+i*w/5:i*w/5,q=g.createLinearGradient(x,0,x+w/5,0);const a=v===1?['#7a2f38','#b2555a']:['#8a5a34','#d2a068'];q.addColorStop(0,a[0]);q.addColorStop(.5,a[1]);q.addColorStop(1,a[0]);g.fillStyle=q;g.beginPath();g.moveTo(x,0);g.lineTo(x+w/5+1,0);const b=v===1?(s2?14:-14):0;g.quadraticCurveTo(x+w/5+b,150,x+w/5+b*.4,256);g.lineTo(x+b*.4,256);g.quadraticCurveTo(x+b,150,x,0);g.fill()}
    g.fillStyle='rgba(90,48,26,.95)';g.fillRect(0,0,256,9)}
  const d=g.getImageData(0,0,s,s).data,a=new Uint8Array(s*s*4),n=new Uint8Array(s*s*4);
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){const i=(y*s+x)*4,j=((s-1-y)*s+x)*4;a[i]=d[j];a[i+1]=d[j+1];a[i+2]=d[j+2];a[i+3]=40;n[i]=n[i+1]=128;n[i+2]=255;n[i+3]=255}
  return {a,n,size:s};
}

/* ---- 굽기 관리 ---- */
const LAYERS=['grass','dirt','sand','slab','cobble','tile','rock','salt'];
const WTX=['block','brick','roof','wood','plaster','marble','quartz','metal','cobble','bark','cloth','plank','scale','leather','hair','crag','win0','win1','win2','win3'];
const PAT_N=LAYERS.length+WTX.filter(n=>PAT[n]).length;
const WTI=Object.fromEntries(WTX.map((n,i)=>[n,i]));
const BUMP={block:2.1,brick:1.9,roof:2.6,wood:1,plaster:.62,marble:.34,quartz:1,metal:.3,cobble:2.3,bark:3,cloth:.32,plank:1.3,scale:1.7,leather:.7,hair:.9,crag:2.6,grass:1.5,dirt:1.6,sand:1.2,slab:1.8,tile:.5,rock:2.5,salt:1.2};
// 벽 재질별 시차(깊이) 정도
const PARD=[.05,.03,.045,.014,0,0,.02,0,.055,.05,0,.016,.03,0,0,.03,0,0,0,0];
let TA=null,TN=null,WA=null,WN=null;               // 땅·벽 텍스처 배열
const NZ=new THREE.DataTexture(new Uint8Array([128,128,128,128]),1,1,THREE.RGBAFormat);NZ.needsUpdate=true;U.nz.value=NZ;
function workerSrc(){
  const fn={hash,clamp,smooth,lerp,mod,brickAt};
  return Object.entries(fn).map(([k,f])=>`const ${k}=${f.toString()};`).join('\n')+`\n${vn}\n${fbm}\n${vor}\nconst PAT={${Object.entries(PAT).map(([k,f])=>k+':'+f.toString()).join(',\n')}};\n${bakePat}\n${bakeNoise}\nonmessage=e=>{const [i,n,s,b]=e.data,r=n==='*'?bakeNoise(s):bakePat(n,s,b);postMessage([i,r],r.n?[r.a.buffer,r.n.buffer]:[r.a.buffer])};postMessage('ok');`;
}
async function runJobs(jobs,step){ // jobs: [이름, 크기, 요철]
  const out=Array(jobs.length);let left=jobs.length;const ws=[];
  const nW=Math.min(jobs.length,Math.max(2,Math.min(6,(navigator.hardwareConcurrency||4)-1)));
  try{
    const url=URL.createObjectURL(new Blob([workerSrc()],{type:'text/javascript'}));
    await new Promise((ok,no)=>{let next=0,ready=0;const t=setTimeout(()=>{if(!ready)no(new Error('worker timeout'))},2500);
      for(let w=0;w<nW;w++){const k=new Worker(url);ws.push(k);k.onerror=e=>{e.preventDefault?.();no(new Error('worker'))};
        k.onmessage=e=>{if(e.data!=='ok'){out[e.data[0]]=e.data[1];left--;step()}else{ready++;clearTimeout(t)}if(next<jobs.length){const i=next++;k.postMessage([i,...jobs[i]])}else if(!left)ok()}}});
    URL.revokeObjectURL(url);return out;
  }catch(e){return null}finally{ws.forEach(w=>w.terminate())}
}
async function makeTextures(step){
  const wall=WTX.filter(n=>PAT[n]),list=s=>[['*',256,0],...LAYERS.map(n=>[n,s,BUMP[n]]),...wall.map(n=>[n,s,BUMP[n]])];
  let s=QL.tex,R=await runJobs(list(s),step);
  if(!R){ // 워커를 못 쓰는 환경: 크기를 줄여 차례로 굽는다
    s=256;R=[];for(const [n,z,b] of list(s)){R.push(n==='*'?bakeNoise(z):bakePat(n,z,b));step();await new Promise(r=>setTimeout(r,0))}}
  const arr=(list,k)=>{const d=new Uint8Array(s*s*4*list.length);list.forEach((r,i)=>d.set(r[k],i*s*s*4));const t=new THREE.DataArrayTexture(d,s,s,list.length);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=QL.aniso;t.needsUpdate=true;return t};
  const nz=R[0],T0=R.slice(1,1+LAYERS.length),W0=R.slice(1+LAYERS.length).concat([0,1,2,3].map(v=>winArt(v,s)));
  TA=arr(T0,'a');TN=arr(T0,'n');WA=arr(W0,'a');WN=arr(W0,'n');
  NZ.dispose();NZ.image={data:nz.a,width:256,height:256};NZ.wrapS=NZ.wrapT=THREE.RepeatWrapping;NZ.magFilter=THREE.LinearFilter;NZ.minFilter=THREE.LinearMipmapLinearFilter;NZ.generateMipmaps=true;NZ.needsUpdate=true;
  U.wA.value=WA;U.wN.value=WN;
}
