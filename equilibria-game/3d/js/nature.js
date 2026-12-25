/* =========================================================
   자연 소품: 바위, 자갈, 고사리, 갈대, 낙엽, 버섯, 연잎, 산비탈의 나무
   칸마다 난수로 뿌려 건물 묶음(Kit)에 함께 합친다
   ========================================================= */
const dNear=(F,x,z)=>F[gi(clamp(Math.round((x+MG)*GR),0,GW-1),clamp(Math.round((z+MG)*GR),0,GH-1))];
// 미리 깎아 둔 바위 8가지를 돌려 쓴다
const RK={};
function rockGeo(i,d){const id=i+'_'+d;if(RK[id])return RK[id];const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,s=i*13+5;
  const cut=[...Array(7)].map((_,k)=>{const a=hash(k,s,701)*6.28,b=hash(k,s,702)*1.9-.7;return [Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b),.62+hash(k,s,703)*.25]});
  for(let k=0;k<p.count;k++){_v.fromBufferAttribute(p,k).normalize();let r=.86+(fbm(_v.x*1.8+s+9,_v.y*1.8+_v.z*1.4+s+9,s,3)-.5)*.5;for(const c of cut){const q=_v.x*c[0]+_v.y*c[1]+_v.z*c[2];if(q>.05)r=Math.min(r,c[3]/q)}_v.multiplyScalar(r);p.setXYZ(k,_v.x,_v.y*.82,_v.z)}
  d>1?smoothN(g):g.computeVertexNormals();g.userData.keep=1;return RK[id]=g}
const stone=(K,c,r,x,y,z,s,o={})=>K.put(rockGeo(Math.floor(hash(s,3,711)*8),o.d??(QL.det>1&&r>.42?2:1)),o.k||'crag',c,x,y,z,{ry:hash(s,1,711)*6.28,rx:(hash(s,2,711)-.5)*.5,s:[r,r*(o.fl||(.7+hash(s,4,711)*.4)),r*(.8+hash(s,5,711)*.4)],...o.p});
// 고사리: 휘어지는 잎줄기 여러 장
function fern(K,c,x,y,z,r,s){const n=QL.det>1?6:5;for(let i=0;i<n;i++){const a=s+i*6.283/n+(hash(i,s*9|0,721)-.5)*.5,l=r*(.75+hash(i,s*7|0,722)*.5),q=[];
    const X=Math.cos(a),Z=Math.sin(a),at=t=>[x+X*l*t,y+l*(.95*t-.98*t*t)+.01,z+Z*l*t],m=QL.det>1?5:3;const V=[],F=[];for(let j=0;j<=m;j++){const t=j/m,p=at(t),w=l*.24*Math.sin(Math.min(1,t*1.15+.12)*Math.PI*.96)*(j%2?.72:1.1);V.push([p[0]-Z*w,p[1]-.02*w,p[2]+X*w],[p[0],p[1]+w*.16,p[2]],[p[0]+Z*w,p[1]-.02*w,p[2]-X*w]);if(j){const b=j*3,e=b-3;F.push([e,e+1,b],[e+1,b+1,b],[e+1,e+2,b+1],[e+2,b+2,b+1])}}
    K.put(poly(V,F),'leafy',c[i%c.length])}}
// 갈대와 부들
function reeds(K,x,z,s,dead){const n=QL.det>1?9:5,y0=hAt(x,z);for(let i=0;i<n;i++){const a=hash(i,s,731)*6.28,d=hash(i,s,732)*.2,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,h=.45+hash(i,s,733)*.55,lx=Math.cos(a)*(.05+hash(i,s,734)*.16),lz=Math.sin(a)*(.05+hash(i,s,734)*.16),w=.014;
    const c=dead?['#a89a68','#8f7f52'][i%2]:['#6f8f42','#87a44c','#5d7d3a'][i%3],V=[],F=[];for(let j=0;j<=3;j++){const t=j/3,q=w*(1-t*.86);V.push([px+lx*t*t-q,y0+h*t,pz+lz*t*t],[px+lx*t*t+q,y0+h*t,pz+lz*t*t+q*.6]);if(j){const b=j*2;F.push([b-2,b-1,b],[b-1,b+1,b])}}K.put(poly(V,F),'leafy',c);
    if(i%4===1&&!dead)K.rod('leafy','#7c8f48',[px,y0,pz],[px+lx*.3,y0+h*1.12,pz+lz*.3],.008,.006,{n:4}).cyl('cloth','#6b4526',.022,.02,.13,px+lx*.27,y0+h*.94,pz+lz*.27,{n:6})}}
const lilyGeo=(()=>{const V=[[0,.012,0]],F=[];for(let i=0;i<=14;i++){const a=.22+i/14*5.84;V.push([Math.cos(a),.0+(i%2)*.02,Math.sin(a)]);if(i)F.push([0,i+1,i])}return poly(V,F)})();lilyGeo.userData.keep=1;
function lily(K,x,z,s){const n=2+Math.floor(hash(s,1,741)*3);for(let i=0;i<n;i++){const a=hash(i,s,742)*6.28,d=i?.2+hash(i,s,743)*.3:0,r=.11+hash(i,s,744)*.1,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(!NATURAL[bodyAt(px,pz)]&&bodyAt(px,pz)!=='nW')continue;
    K.put(lilyGeo,'leafy',['#4f8a48','#6aa054','#3f7a44'][i%3],px,WL+.045,pz,{ry:a,s:[r,1,r]});
    if(!i&&hash(s,5,741)<.5)K.at(px,WL+.05,pz,K=>{for(let k=0;k<(QL.det>1?12:7);k++){const b=k*2.4,u=k<6?.075:.045,e=k<6?.05:.075;K.put(poly([[0,.005,0],[Math.cos(b-.4)*u*.6,e*.55,Math.sin(b-.4)*u*.6],[Math.cos(b)*u,e,Math.sin(b)*u],[Math.cos(b+.4)*u*.6,e*.55,Math.sin(b+.4)*u*.6]],[[0,2,1],[0,3,2]]),'leafy',k%2?'#fbe3ee':'#f2a8c8')}K.ball('paint','#ffd24a',.014,0,.03,0,{n:6})})}}
function shroomlet(K,x,z,s){const cs=['#c8452f','#d98a3a','#8a6ac8','#e8d8b8','#4aa8a0'],n=2+Math.floor(hash(s,1,751)*3);for(let i=0;i<n;i++){const a=hash(i,s,752)*6.28,d=i*.055,r=.03+hash(i,s,753)*.035,h=.05+hash(i,s,754)*.07,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,y=hAt(px,pz);
    K.cyl('paint','#f2e8d4',r*.36,r*.26,h,px,y,pz,{n:6}).lathe('paint',cs[Math.floor(hash(s,2,751)*5)],[[r*1.04,-.004],[r*.96,r*.34],[r*.6,r*.72],[0,r*.86]],px,y+h,pz,{n:9})}}
// 떨어진 잎과 나뭇가지
function litter(K,x,z,s,cols,n){for(let i=0;i<n;i++){const px=x+(hash(i,s,761)-.5)*.95,pz=z+(hash(i,s,762)-.5)*.95,y=hAt(px,pz)+.014,r=.035+hash(i,s,763)*.03;K.put(leafG,'leafy',cols[Math.floor(hash(i,s,764)*cols.length)],px,y,pz,{ry:hash(i,s,765)*6.28,rx:(hash(i,s,766)-.5)*.5,s:r})}}
const leafG=poly([[-1,0,0],[-.3,.16,.5],[.5,.1,.4],[1,.22,0],[.5,.1,-.4],[-.3,.16,-.5],[.1,-.02,0]],[[0,1,6],[1,2,6],[2,3,6],[3,4,6],[4,5,6],[5,0,6]]);leafG.userData.keep=1;
function twig(K,x,z,s){const a=hash(s,1,771)*6.28,l=.16+hash(s,2,771)*.2,X=Math.cos(a)*l,Z=Math.sin(a)*l,y=hAt(x,z)+.02;K.rod('bark','#7a5a3c',[x-X,y,z-Z],[x+X,y+.02,z+Z],.014,.008,{n:5}).rod('bark','#7a5a3c',[x,y+.01,z],[x+X*.4-Z*.4,y+.03,z+Z*.4+X*.4],.009,.005,{n:4})}
// 산비탈에 서는 나무와 덤불
function hillTree(K,L,x,z,s,k){const y=hAt(x,z),h=.75+hash(s,1,781)*.7,b=(hash(s,2,781)-.5)*.3,pal=P=>(i,a,b)=>P[b>.35?1:i%3===0?2:0];
  if(k==='n'&&hash(s,3,781)<.6){K.cyl('bark','#6a4a34',.07,.03,h*1.5,x,y-.1,z,{n:7});for(let j=0;j<4;j++)L.blob(x,y+h*.45+j*.36,z,.46-j*.1,.24,16,.4-j*.04,pal(['#3f7048','#5a8f52','#2f5a3c']),s+j);return}
  K.tube('bark','#5c4030',[[x,y-.15,z],[x+b*.4,y+h*.5,z+b*.2],[x+b,y+h,z]],.075,{n:6,seg:4});const P=TREEPAL[k==='c'?Math.floor(hash(s,4,781)*4):0];L.blob(x+b,y+h+.35,z,.62,.5,34,.54,pal(P),s);L.blob(x+b+Math.cos(s)*.4,y+h+.1,z+Math.sin(s)*.4,.4,.34,16,.46,pal(P),s+1);L.blob(x+b-Math.cos(s)*.36,y+h+.62,z-Math.sin(s)*.36,.34,.3,12,.44,pal(P),s+2)}
const CRAG={n:['#a59c86','#938a76','#b3a992'],c:['#8a927c','#7b846e','#9aa38a'],a:['#c99a6e','#b8865c','#d8ab7e'],k:['#c6cecf','#b2bcc0','#d8dedf'],t:['#6f655f','#5c534f','#80756e']};
function scatter(K,L,c){
  if(!FX.foliage||!FX.noise)return;const D=QL.deco,E=9,x0=c.x?c.x:-E,y0=c.y?c.y:-E,x1=c.x+CH>=MW?MW+E:c.x+CH,y1=c.y+CH>=MH?MH+E:c.y+CH,R4=(x,y,s)=>hash(x+40,y+40,s);
  K.ao=.0;K.y0=-9;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
    const s=(x+40)*131+(y+40)*7,px=x+R4(x,y,791),pz=y+R4(x,y,792),t=tAt(x,y),z=zoneAt(x,y),r=R4(x,y,793),city=cityAt(x,y),cg=CRAG[z];K.wz=WZ[z]||1;
    if(t==='M'){const d=dNear(dMt,px,pz),so=dNear(dSo,px,pz);if(d<.12)continue;
      const e=hAt(px,pz);
      const out=!inB(x,y);if(r<(out?.24:.44)*D+.08){const q=.24+R4(x,y,794)**2*.62;K.y0=e-.1;K.ao=1;q>.42?stone(K,cg[s%3],q,px,e+q*.12,pz,s):K.quiet(K=>stone(K,cg[s%3],q,px,e+q*.12,pz,s));if(q>.4&&D>.5&&!out)K.quiet(K=>{for(let i=0;i<2;i++){const a=R4(x+i*9,y,795)*6.28,w=q*(1.05+R4(x,y+i*9,796)*.5),u=px+Math.cos(a)*w,v=pz+Math.sin(a)*w;stone(K,cg[(s+i)%3],.1+R4(x+i,y,797)*.12,u,hAt(u,v)+.03,v,s+i*31)}});K.ao=0;K.y0=-9}
      if((z==='c'||z==='n')&&(so>7||so<d+.6&&d>1.4)&&so>3&&r>.45&&r<.45+(z==='c'?.34:.2)*D&&e<6.4)hillTree(K,L,px,pz,s,z);
      else if((z==='c'||z==='n')&&r>.8&&d<2.6)L.blob(px,e+.16,pz,.4,.26,18,.34,(i,a,b)=>[['#4f8a48','#6aa054','#3f7544'],['#5f8f4a','#7fa858','#4d7a40']][z==='c'?0:1][b>.3?1:i%3?0:2],s);
      else if(z==='a'&&r>.9)K.at(px,e-.05,pz,K=>{K.ao=0;for(let i=0;i<7;i++){const a=i*.9+s,l=.2+R4(x,y+i,798)*.2;K.rod('bark','#8a6a48',[0,0,0],[Math.cos(a)*l,l*1.1,Math.sin(a)*l],.012,.004,{n:4})}});
      continue}
    if(t==='w'){if(bodyAt(px,pz)==='nW'&&r<.4*D)lily(K,px,pz,s);continue}
    if('WQbfF'.includes(t))continue;
    const b=dNear(dLa,px,pz),y2=hAt(px,pz);
    if(objAt(x,y)&&!['ctree','cbush'].includes(objAt(x,y).k)){continue}
    // 물가: 갈대와 자갈, 산성 호숫가에는 노란 황 결정
    if(b<.75&&b>.04&&!city){const nb=bodyAt(px+.7,pz)||bodyAt(px-.7,pz)||bodyAt(px,pz+.7)||bodyAt(px,pz-.7);
      if(z==='c'||z==='n'){if(r<.75*D)reeds(K,px,pz,s,nb==='nE'&&S.q.n<3);K.quiet(K=>{for(let i=0;i<4*D;i++){const u=px+(R4(x+i,y,801)-.5)*.8,v=pz+(R4(x,y+i,802)-.5)*.8;if(!bodyAt(u,v))stone(K,cg[i%3],.035+R4(x+i,y+i,803)*.06,u,hAt(u,v)+.012,v,s+i*17,{fl:.55,d:1})}})}
      else if(z==='a'){if(r<.5&&(nb==='alake'||nb==='amurk'))K.at(px,y2-.02,pz,K=>{for(let i=0;i<(QL.det>1?7:4);i++){const a=i*2.4+s,e=.015+R4(x+i,y,804)*.03;K.crystal('gem',['#f2dc4a','#e8c82e','#f8ec90'][i%3],e,e*(2+R4(x,y+i,805)*2),Math.cos(a)*i*.022,0,Math.sin(a)*i*.022,{rx:Math.sin(a)*.5,rz:-Math.cos(a)*.5})}});
        else if(r<.8*D)stone(K,cg[s%3],.06+R4(x,y,806)*.1,px,y2+.02,pz,s,{fl:.6})}
      continue}
    if(t==='g'&&!city){
      if(z==='c'){if(r<.24*D)fern(K,['#4f9048','#67a852','#3f7a44'],px,y2,pz,.3+R4(x,y,811)*.24,s);else if(r<.34*D+.02)K.quiet(K=>shroomlet(K,px,pz,s));else if(r>.93)stone(K,cg[s%3],.09+R4(x,y,812)*.14,px,y2+.03,pz,s)}
      else if(z==='n'){if(r<.1*D)fern(K,['#6a9a4c','#84ac58'],px,y2,pz,.24+R4(x,y,811)*.16,s);else if(r>.9)stone(K,cg[s%3],.08+R4(x,y,812)*.13,px,y2+.03,pz,s)}
      else if(z==='a'){if(r<.16)stone(K,cg[s%3],.07+R4(x,y,812)**2*.24,px,y2+.02,pz,s,{fl:.62});else if(r<.24)K.at(px,y2,pz,K=>{for(let i=0;i<9;i++){const a=i*.7+s,l=.1+R4(x,y+i,798)*.14;K.rod('leafy',['#b89a54','#a08844'][i%2],[0,0,0],[Math.cos(a)*l*.8,l*1.5,Math.sin(a)*l*.8],.007,.002,{n:3})}})}}
    if(!QL.det)continue;
    // 가까이에서만 보이는 부스러기
    K.fine(K=>{
      if(z==='c'){const near=objs.some(o=>o.k==='ctree'&&Math.abs(o.x-x)<2&&Math.abs(o.y-y)<2);if(near||t==='p')litter(K,x+.5,y+.5,s,['#6f9f4c','#b8a04a','#8a78c0','#c8803e'],Math.round((near?7:3)*D));if(r>.6&&r<.72)twig(K,px,pz,s)}
      if((t==='p'&&!city&&z!=='k')||z==='t'||(z==='a'&&r<.5))for(let i=0;i<(z==='t'?3:5)*D;i++){const u=x+R4(x+i*3,y,821),v=y+R4(x,y+i*3,822);stone(K,z==='t'&&i%2?'#2c2826':cg[i%3],.016+R4(x+i,y+i,823)*.03,u,hAt(u,v)+.006,v,s+i*13,{d:1,fl:.6})}
      if(z==='n'&&city&&r<.3)litter(K,x+.5,y+.5,s,['#a8b05a','#c89a4a','#d8b86a'],Math.round(3*D))})}
  K.ao=1;K.y0=0}
