/* ===================== военка: живая сцена на первом экране =====================
   Небо и облака нарисованы мягко, техника пиксельная. Номера идут по одному: техника делает своё дело, кот рядом его комментирует.
   Координаты в CSS-пикселях, q — пикселей холста в одном CSS-пикселе, z — размер одного пикселя техники на экране. */
const VSI={"pil":"/img/vk_pil.fef894.webp","ozk":"/img/vk_ozk.0bcbfc.webp","jet":"/img/vk_jet.bbbbaa.webp","ger":"/img/vk_ger.83bbfd.webp","uav":"/img/vk_uav.c1c6c7.webp","toh":"/img/vk_toh.d4d806.webp","tol":"/img/vk_tol.a78c18.webp","rhm":"/img/vk_rhm.2e3ebf.webp","ars":"/img/vk_ars.7c340b.webp","sky_v":"/img/vk_sky_v.f3b626.webp","sky_r":"/img/vk_sky_r.32acc4.webp","cl_a":"/img/vk_cl_a.a5e537.webp","cl_b":"/img/vk_cl_b.e47ce4.webp","cl_c":"/img/vk_cl_c.1e3d7f.webp"};
const VSF={jet:[156,95],ger:[85,75],uav:[143,85],toh:[129,109],tol:[129,109],rhm:[139,71],ars:[139,71],pil:[38,55],ozk:[38,55]};
const VSN={vks:['sky_v','cl_a','cl_b','cl_c','jet','ger','uav','pil'],rhbz:['sky_r','toh','tol','rhm','ars','ozk']};
const vsM={};
function vsImg(k){let i=vsM[k];if(!i){i=vsM[k]=new Image();i.decoding='async';i.onload=()=>{i.ok=1;if(vsS.stop)vsStill()};i.src=VSI[k]}return i.ok?i:null}
function vsBg(br){VSN[br].forEach(vsImg)}
var vsS={cv:null,c:null,br:'',W:0,H:0,q:1,M:2,z:2,k:1,T:0,on:0,raf:0,last:0,act:null,t:0,gap:.4,i:{rhbz:0,vks:0},p:[],lay:{},vis:true,stop:false};
const vsE={out:x=>1-Math.pow(1-x,3),in:x=>x*x*x,io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,c:x=>x<0?0:x>1?1:x};
/* проход через экран: влетает быстро, у середины задерживается, улетает быстро */
function vsPass(t,T,A,pad){const S=vsS,u=t/T*2-1,p=u*Math.abs(u)**3.4;return S.cx+u*A/2+p*((u<0?S.cx:S.W-S.cx)+pad-A/2)}
function vsSize(){const S=vsS,cv=S.cv,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return false;const d=Math.max(1,window.devicePixelRatio||1),mob=innerWidth<=720;let q=d;if(d>=(mob?3:2))q=d/2;
 if(S.W===W&&S.H===H&&S.q===q&&S.lb===S.br)return true;
 Object.assign(S,{W,H,q,mob,lb:S.br,M:Math.max(1,Math.round((mob?1.32:2)*q)),k:Math.max(mob?.8:1,W/1920,H/340),cx:W*(mob?.42:W<900?.66:.62),lay:{}});S.z=S.M/q;cv.width=Math.round(W*q);cv.height=Math.round(H*q);S.c=cv.getContext('2d',{alpha:false});return true}
/* слой заранее приведён к размеру холста, чтобы в кадре только копировать */
function vsLay(n){const S=vsS;if(S.lay[n])return S.lay[n];const i=vsImg(n);if(!i)return null;const f=S.k*S.q,c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*f);c.height=Math.round(i.naturalHeight*f);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return S.lay[n]=c}
function vsSky(n,sx,at){const S=vsS,l=vsLay(n);if(!l){S.c.fillStyle=S.br==='vks'?'#1B2350':'#0D1126';S.c.fillRect(0,0,S.cv.width,S.cv.height);return}
 const x=Math.min(0,Math.max(S.cv.width-l.width,Math.round((at*S.W-sx*S.k)*S.q)));S.c.drawImage(l,x,S.cv.height-l.height)}
function vsCl(n,up,v){const S=vsS,l=vsLay(n);if(!l)return;const w=l.width,y=S.cv.height-Math.round(up*S.k*S.q);let x=-Math.round((S.T*v*S.k*S.q)%w);for(;x<S.cv.width;x+=w)S.c.drawImage(l,x,y)}
/* спрайт по центру; o: a — прозрачность, f — зеркально */
function vsSpr(n,fr,x,y,o){const S=vsS,i=vsImg(n);if(!i)return;const [w,h]=VSF[n],m=S.M,X=Math.round(x*S.q-w*m/2),Y=Math.round(y*S.q-h*m/2),c=S.c,a=(o&&o.a!=null?o.a:1)*S.a;if(a<=0)return;c.imageSmoothingEnabled=false;c.globalAlpha=a;if(o&&o.f){c.save();c.translate(X+w*m,Y);c.scale(-1,1);c.drawImage(i,fr*w,0,w,h,0,0,w*m,h*m);c.restore()}else c.drawImage(i,fr*w,0,w,h,X,Y,w*m,h*m);c.globalAlpha=1;c.imageSmoothingEnabled=true}
/* квадратики в сетке техники */
function vsPx(x,y,w,h,col,a){const S=vsS,c=S.c;c.globalAlpha=(a==null?1:a)*S.a;c.fillStyle=col;c.fillRect(Math.round(x*S.q),Math.round(y*S.q),Math.max(1,Math.round(w*S.M)),Math.max(1,Math.round(h*S.M)));c.globalAlpha=1}
const vsPuff={};
function vsGlow(x,y,r,col,a,add){const S=vsS,c=S.c;if(a<=0||r<=0)return;let p=vsPuff[col];if(!p){p=vsPuff[col]=document.createElement('canvas');p.width=p.height=64;const g=p.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,`rgba(${col},1)`);d.addColorStop(.45,`rgba(${col},.52)`);d.addColorStop(1,`rgba(${col},0)`);g.fillStyle=d;g.fillRect(0,0,64,64)}
 c.globalAlpha=Math.min(1,a)*S.a;if(add)c.globalCompositeOperation='lighter';c.drawImage(p,(x-r)*S.q,(y-r)*S.q,2*r*S.q,2*r*S.q);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
function vsAdd(o){if(vsS.p.length<420)vsS.p.push({vx:0,vy:0,g:0,dr:0,t:0,l:1,a:.5,r:4,...o})}
function vsParts(L,dt){const S=vsS;for(const p of S.p){if((p.L||0)!==L)continue;p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.px&&p.y>S.gy+3*S.z)p.t=p.l;const u=p.t/p.l;if(u>=1)continue;const a=p.a*(1-u)*Math.min(1,p.t*14),sa=S.a;S.a=1;if(p.px)vsPx(p.x,p.y,p.px,p.px,p.c,a);else vsGlow(p.x,p.y,p.r+p.dr*p.t,p.c,a,p.add);S.a=sa}}
const vsR=(a,b)=>a+Math.random()*(b-a);
function vsShadow(x,w,a){const S=vsS,c=S.c;c.globalAlpha=(a||.42)*S.a;c.fillStyle='#04060C';c.beginPath();c.ellipse(x*S.q,(S.gy+1)*S.q,w*S.z*.5*S.q,3.4*S.z*S.q,0,0,7);c.fill();c.globalAlpha=1}
function vsBeam(x,y,len){const S=vsS,c=S.c,g=c.createLinearGradient(x*S.q,0,(x+len)*S.q,0);g.addColorStop(0,'rgba(255,226,160,.34)');g.addColorStop(1,'rgba(255,226,160,0)');c.globalAlpha=S.a;c.globalCompositeOperation='lighter';c.fillStyle=g;c.beginPath();c.moveTo(x*S.q,(y-1)*S.q);c.lineTo((x+len)*S.q,(y-len*.09)*S.q);c.lineTo((x+len)*S.q,(S.gy+7*S.z)*S.q);c.lineTo(x*S.q,(y+2)*S.q);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';vsGlow(x,y,7*S.z,'255,232,176',.75,1)}
/* пыль из-под колёс */
function vsDust(x,v){if(Math.abs(v)>20&&Math.random()<.4)vsAdd({x:x+vsR(-6,6),y:vsS.gy-vsR(0,3),vx:-v*.12,vy:-vsR(4,12),r:4,dr:16,l:1.1,a:.20,c:'132,122,140',L:2})}

/* купол: рисуется один раз в сетке техники */
function vsDome(){const S=vsS;if(S.dome)return S.dome;const w=74,h=66,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),A=['#E8743B','#F4EEE4'];
 for(let x=0;x<w;x++){const u=(x+.5-w/2)/(w/2),top=Math.round(29*(1-Math.sqrt(Math.max(0,1-u*u)))),s=Math.min(5,Math.floor((Math.asin(u)/Math.PI+.5)*6)),bot=26+Math.round(3.5*Math.abs(Math.sin((Math.asin(u)/Math.PI+.5)*6*Math.PI)))*-1+2;for(let y=top;y<=bot;y++){const e=y===top||y===bot||x<1||x>w-2;g.fillStyle=e?'#6B2F2A':A[s%2];g.fillRect(x,y,1,1);if(!e){const sh=(y-top)/30*.30+(u<0?-u*.26:0);g.fillStyle=`rgba(70,30,80,${sh.toFixed(2)})`;g.fillRect(x,y,1,1)}}}
 g.fillStyle='rgba(244,238,228,.75)';[-34,-20,-7,7,20,34].forEach(a=>{const n=39;for(let i=0;i<n;i++)g.fillRect(Math.round(w/2+a+(Math.sign(a)*5-a)*i/n),27+i,1,1)});return S.dome=c}

const VSA={vks:[
 {T:7,cat:'ste_vks',who:'Степан, руководит полётами',say:'«Борт, бочку разрешаю!»',d(t,L,dt){const S=vsS;if(L!==1)return;const z=S.z,x=vsPass(t,7,190*z/2,95*z),u=t/7,y=(S.mob?110:92)+Math.sin(t*1.5)*7,r=vsE.io(vsE.c((u-.34)/.30)),f=(1+Math.round(r*24))%24;
   const tx=x-66*z;for(let i=0;i<2;i++)vsAdd({x:tx-i*9*z/2,y:y+vsR(-2,2),vx:-70,vy:vsR(-3,3),r:3.2*z,dr:9,l:1.5,a:.16,c:'255,226,214',L:1});
   const n=8+Math.round(Math.random()*4);for(let i=0;i<n;i++)vsPx(tx-(i+1)*z*1.6,y-(3-i*.24)*z*.5,1.8,Math.max(1,3-i*.24),i<3?'#FFF6D8':i<6?'#FFC15A':'#F2763A',1-i/(n+3));vsGlow(tx-4*z,y,11*z,'255,170,90',.42,1);
   vsSpr('jet',f,x,y);
   if(u>.69&&u<.90&&t>(S.fl||0)){S.fl=t+.13;for(const s of [-1,1])vsAdd({x:x-30*z,y:y+6*z,vx:vsR(40,120)-60,vy:s<0?vsR(10,40):vsR(50,90),g:95,r:6*z,dr:-1,l:1.7,a:1,c:'255,226,150',add:1,L:1,fl:1})}
   if(u<.1)S.fl=0;for(const p of S.p)if(p.fl&&Math.random()<.7){vsAdd({x:p.x,y:p.y,vx:-46,vy:-4,r:2.4*z,dr:7,l:1.1,a:.26,c:'255,236,224',L:1});const a=vsS.a;vsPx(p.x-z,p.y-z,2,2,'#FFFDF0',1-p.t/p.l);vsS.a=a}}},
 {T:8.6,cat:'lat_vks',who:'Латиша, слушает небо',say:'«Герань» жужжит, как мопед у общаги',d(t,L,dt){const S=vsS;if(L!==0)return;const z=S.z,T=8.6,x=vsPass(t,T,330*z/2,60*z),u=t/T,dip=vsE.io(vsE.c((u-.30)/.14))*(1-vsE.io(vsE.c((u-.52)/.16))),y0=S.mob?106:86,y1=S.H-46*S.k,y=y0+(y1-y0)*dip+Math.sin(t*23)*.7+Math.sin(t*2.1)*5,b=Math.max(0,Math.min(8,Math.round(3.5+3*Math.sin(t*1.25)+2*dip)));
   if(Math.random()<.5)vsAdd({x:x-40*z,y:y+vsR(-1,2),vx:-50,vy:-3,r:2*z,dr:6,l:.9,a:.20,c:'70,60,86',L:0});
   if(dip>.45&&dip<.8)for(let i=0;i<2;i++)vsAdd({x:x+vsR(-26,26)*z,y:S.H-84*S.k,vx:vsR(-40,30),vy:-vsR(12,44),g:34,r:5*z,dr:15,l:1.2,a:.34,c:'255,206,178',L:1});
   vsSpr('ger',b*2+(Math.floor(t*22)&1),x,y)}},
 {T:10.4,cat:'lat_fpv',who:'Латиша, оператор БПЛА',say:'Картинка чёткая, пишу видео',d(t,L,dt){const S=vsS;if(L!==1)return;const z=S.z,rx=62*z,ry=S.mob?13:17,t1=2.4,tc=4.8,w=6.2832/tc,v=rx*w,yc=S.mob?106:82;let x,y=yc-ry,f=0;
   if(t<t1){const k=t1-t;x=S.cx-v*k-(S.cx+75*z-v*t1)*Math.pow(k/t1,2.6)}else if(t<t1+tc){const p=(t-t1)*w;x=S.cx+rx*Math.sin(p);y=yc-ry*Math.cos(p);f=Math.round(p/6.2832*32)%32}else{const k=t-t1-tc,e=10.4-t1-tc;x=S.cx+v*k+(S.W-S.cx+75*z-v*e)*Math.pow(k/e,2.6)}
   const on=vsE.c((t-t1+.5)/.5)*vsE.c((t1+tc+.2-t)/.4);
   if(on>0){const c=S.c,q=S.q,gx=S.cx+Math.sin(t*1.1)*26*z,gy=S.H-62*S.k,w2=25*z,h2=9*z,sa=S.a;S.a=sa*on;const g=c.createLinearGradient(0,y*q,0,gy*q);g.addColorStop(0,'rgba(150,240,255,.05)');g.addColorStop(1,'rgba(150,240,255,.30)');c.globalAlpha=S.a;c.fillStyle=g;c.beginPath();c.moveTo(x*q,(y+4*z)*q);c.lineTo((gx+w2)*q,gy*q);c.lineTo((gx-w2)*q,gy*q);c.fill();c.globalAlpha=1;
    for(const s of [-1,1])for(const r of [-1,1]){vsPx(gx+s*w2-(s>0?6*z:0),gy+r*h2-(r>0?z:0),6,1,'#F4FCFF',.95);vsPx(gx+s*w2-(s>0?z:0),gy+r*h2-(r>0?4*z:0),1,4,'#F4FCFF',.95)}
    vsPx(gx-w2+((t*46)%(2*w2-z)),gy-h2+z,1,2*h2/z-2,'#9FF0FF',.5);if((t*2|0)%2)vsPx(gx+w2-5*z,gy-h2+3*z,2.4,2.4,'#FF4A3D',1);S.a=sa}
   vsSpr('uav',f,x,y)}},
 {T:9,cat:'ste_pil',who:'Степан, лётчик',say:'Это не я катапультировался, честно',d(t,L,dt){const S=vsS;if(L!==1)return;const z=S.z,H=66+50,y=-H*z+(S.H+H*z*.72)*t/9,s=Math.sin(t*1.7),x=S.cx+s*15*z,c=S.c,D=vsDome(),m=S.M;c.save();c.translate(x*S.q,(y+22*z)*S.q);c.rotate(-s*.09);c.globalAlpha=S.a;c.imageSmoothingEnabled=false;c.drawImage(D,Math.round(-37*m),Math.round(-22*m),74*m,66*m);const i=vsImg('pil');if(i)c.drawImage(i,0,0,38,55,Math.round(-19*m),Math.round(36*m),38*m,55*m);c.restore();c.globalAlpha=1;c.imageSmoothingEnabled=true}}],
rhbz:[
 {T:11.4,cat:'lat_rz',who:'Латиша, командир расчёта',say:'«Расчёт, уши закрыть!»',d(t,L,dt){const S=vsS;if(L!==2)return;const z=S.z,x0=-80*z,x1=S.cx-14*z,X=s=>s<2.6?x0+(x1-x0)*vsE.out(vsE.c(s/2.6)):s<7.9?x1:x1+(S.W+80*z-x1)*vsE.in(vsE.c((s-7.9)/3.4)),SH=[4.1,4.75,5.4],el=vsE.io(vsE.c((t-2.8)/.9))*(1-vsE.io(vsE.c((t-6.7)/.9)));
   let x=X(t),v=(X(t+.02)-X(t-.02))/.04;const since=SH.map(s=>t-s).filter(s=>s>=0),ls=since.length?since[since.length-1]:9,rec=ls<.35?Math.sin(ls/.35*Math.PI)*2.6*z:0,xx=x-rec*.6,y=S.gy-38*z,fr=Math.round(el*6),mx=xx+36*z,my=y+(-24+4*(1-el))*z;
   vsShadow(xx,112);vsBeam(xx+52*z,y+8*z,(S.mob?60:90)*z*.8);vsSpr('toh',((Math.floor(x/(2*z))%4)+4)%4,xx,y);vsSpr('tol',fr,xx-rec*.6,y);vsDust(xx-48*z,v);
   SH.forEach((s,i)=>{const k=t-s;if(k<0)return;if(k<.16){vsGlow(mx,my,(30+k*120)*z*.7,'255,190,110',1-k/.2,1);vsGlow(xx,y,70*z,'255,150,80',.5*(1-k/.2),1)}
    const d=60*k+640*k*k,a=.45,rx=mx+Math.cos(a)*d*z/1.6,ry=my-Math.sin(a)*d*z/1.6;
    if(rx<S.W+60&&ry>-80&&k<2){for(let j=0;j<3;j++)vsAdd({x:rx-j*7*z-6*z,y:ry+j*3.4*z+3*z+vsR(-2,2),vx:vsR(-8,8),vy:vsR(-6,3),r:3*z,dr:13,l:1.9,a:.30,c:'196,186,210',L:2});vsGlow(rx-7*z,ry+3.4*z,12*z,'255,176,86',.95,1);for(let j=0;j<6;j++)vsPx(rx+j*2.4*z,ry-j*1.16*z,3,3,j>4?'#C9483A':'#DfE4DA',1);for(let j=1;j<4;j++)vsPx(rx-j*2.4*z,ry+j*1.16*z,3,3,j<2?'#FFF4CF':'#FFB24A',1)}
    const g=k-1.35;if(g>0&&g<1.5){const gx=S.W*(S.mob?.70:.80)+(i-1)*52,gy=S.H-96*S.k,w=Math.pow(1-g/1.5,1.6)*Math.min(1,g*16);vsGlow(gx,gy,74*(.7+g*.4),'255,140,70',w*.85,1);vsGlow(gx,gy,26,'255,226,170',w,1)}});
   if(ls<.5&&Math.random()<.8)vsAdd({x:xx-34*z,y:S.gy-vsR(0,10),vx:-vsR(20,90),vy:-vsR(2,18),r:7*z,dr:26,l:1.5,a:.24,c:'168,156,176',L:2})}},
 {T:10.6,cat:'ste_rz',who:'Степан, старшина',say:'За жёлтые флажки не ходим',d(t,L,dt){const S=vsS;if(L!==2)return;const z=S.z,T=10.6,x=vsPass(t,T,290*z/2*1.15,75*z),v=(vsPass(t+.02,T,290*z/2*1.15,75*z)-vsPass(t-.02,T,290*z/2*1.15,75*z))/.04,y=S.gy-30*z,out=vsE.c((T-t)/.6);
   [-92,-46,0,46].forEach((o,i)=>{const fx=S.cx+(o-52)*z*.9;if(!S.fg)S.fg=[];if(x-58*z>fx&&S.fg[i]==null)S.fg[i]=t;if(S.fg[i]==null)return;const k=vsE.c((t-S.fg[i])/.3),h=20*(k<1?k*(1.35-.35*k):1),b=S.gy-2*z,w=Math.sin(t*5+i)>0?1:0;vsPx(fx,b-h*z,1,h,'#D9D6CE',out);for(let j=0;j<8;j++)vsPx(fx+(j+1)*z,b-h*z+(j*.5+(j>3?w:0))*z,1,Math.max(1,8-j),'#F5C62E',out)});
   if(t<.2)S.fg=[];
   vsShadow(x,124);vsBeam(x+61*z,y+1*z,(S.mob?60:90)*z*.8);vsSpr('rhm',((Math.floor(x/(4.3*z))%3)+3)%3,x,y);vsDust(x-52*z,v)}},
 {T:10,cat:'lat_ozk',who:'Латиша, химик-разведчик',say:'Прибор молчит. Значит, чисто',d(t,L,dt){const S=vsS;if(L!==2)return;const z=S.z,x0=-30*z,X=s=>s<3?x0+(S.cx-30*z-x0)*(1-Math.pow(1-s/3,1.7)):s<7.2?S.cx-30*z+60*z*vsE.io((s-3)/4.2):S.cx+30*z+(S.W+40*z-S.cx-30*z)*Math.pow((s-7.2)/2.8,1.5),x=X(t),run=t<2.8||t>7.2,y=S.gy-27*z-Math.abs(Math.sin(t*(run?11:5)))*(run?7:2)*z;
   vsShadow(x,34,.4);vsSpr('ozk',0,x,y,{f:1});const hx=x+13*z,hy=y+11*z;for(let i=0;i<7;i++)vsPx(hx+i*z,hy-i*.5*z,1,1,'#9AA2AE',1);vsPx(hx+6*z,hy-8*z,8,6,'#59616D',1);vsPx(hx+7*z,hy-7*z,6,3,'#7DF0A0',.75+.25*Math.sin(t*9));
   if(t>2.9&&t<7.4){const c=S.c;for(let i=0;i<3;i++){const k=((t*.9+i/3)%1),r=(8+k*30)*z;c.globalAlpha=(1-k)*.8*S.a;c.strokeStyle='#8DF5AE';c.lineWidth=Math.max(1,1.2*S.M);c.beginPath();c.arc((hx+12*z)*S.q,(hy-5*z)*S.q,r*S.q,-.75,.75);c.stroke()}c.globalAlpha=1}}},
 {T:10.4,cat:'ste_ozk',who:'Степан в ОЗК',say:'Мойка бесплатно и без записи',d(t,L,dt){const S=vsS;if(L!==2)return;const z=S.z,T=10.4,P=s=>vsPass(s,T,165*z,75*z),x=P(t),v=(P(t+.02)-P(t-.02))/.04,y=S.gy-28*z;
   const wx=Math.max(0,x-470*z/2-160),c=S.c,g=c.createLinearGradient(wx*S.q,0,(x-50*z)*S.q,0);g.addColorStop(0,'rgba(150,196,240,0)');g.addColorStop(1,'rgba(150,196,240,.30)');c.globalAlpha=S.a;c.fillStyle=g;c.beginPath();c.rect(wx*S.q,(S.gy+1*z)*S.q,Math.max(0,x-50*z-wx)*S.q,3*z*S.q);c.fill();c.globalAlpha=1;
   vsShadow(x,124);vsBeam(x+60*z,y+3*z,(S.mob?60:90)*z*.8);
   if(x>-20&&x<S.W+90*z)for(let i=0;i<9;i++){vsAdd({x:x-57*z,y:y-9*z+vsR(-2,2)*z,vx:v*.6-vsR(16,64)*z,vy:-vsR(6,46)*z,g:120*z,l:1.6,a:1,px:vsR(1,2),c:i%3?'#BFE3FF':'#7DBBF2',L:2})}
   if(Math.random()<.6)vsAdd({x:x-vsR(90,150)*z,y:S.gy-vsR(0,6),vx:v*.3,vy:-vsR(4,14),r:6*z,dr:16,l:1,a:.13,c:'190,220,250',L:2});
   vsSpr('ars',((Math.floor(x/(4.4*z))%3)+3)%3,x,y)}}]};

/* ---------- кадр ---------- */
function vsDraw(dt){const S=vsS;S.gy=S.H-42*S.k;const A=S.act;
 if(S.br==='vks'){vsSky('sky_v',1480,S.mob?.60:.76);vsCl('cl_a',138,7);if(A)A.d(S.t,0,dt);vsParts(0,dt);vsCl('cl_b',140,17);if(A)A.d(S.t,1,dt);vsParts(1,dt);vsCl('cl_c',88,38)}
 else{vsSky('sky_r',1330,S.mob?.89:S.W<900?.95:.74);vsParts(2,dt);if(A)A.d(S.t,2,dt)}
 if(S.p.length)S.p=S.p.filter(p=>p.t<p.l)}
function vsReady(){return !!vsS.br&&VSN[vsS.br].every(k=>vsM[k]&&vsM[k].ok)}
function vsTick(now){const S=vsS;S.raf=0;if(!S.on)return;S.raf=requestAnimationFrame(vsTick);const e=now-S.last;if(e<S.min-2)return;const dt=Math.min(.05,e/1000);S.last=now;if(!vsSize())return;S.T+=dt;
 if(S.act){S.t+=dt;S.a=S.skip?Math.max(0,S.a-dt*5):Math.min(1,S.a+dt*6);if(!S.bye&&S.t>S.act.T-.7){S.bye=1;vcBye()}if(S.t>=S.act.T||S.skip&&S.a<=0){S.act=null;S.gap=S.skip?.1:1.3;S.skip=0}}
 else if(vsReady()){S.gap-=dt;if(S.gap<=0)vsNext()}
 const t0=performance.now();vsDraw(dt);/* слабое устройство: реже кадры */S.cost=(S.cost||4)*.95+(performance.now()-t0)*.05;S.min=S.cost>9?32:15}
function vsNext(){const S=vsS,L=VSA[S.br];S.act=L[S.i[S.br]++%L.length];S.t=0;S.a=0;S.bye=0;S.skip=0;S.fg=[];S.fl=0;vcShow(S.act);const n=L[S.i[S.br]%L.length];new Image().src=VC[n.cat]}
/* без анимации: один спокойный кадр */
function vsStill(){const S=vsS;if(!S.cv||!S.cv.isConnected||!vsSize())return;S.a=1;S.act=VSA[S.br][0];S.t=S.br==='vks'?2.3:3.8;S.p=[];vsDraw(0);S.p=[]}
function vsPlay(){const S=vsS;if(!S)return;const go=!!(S.cv&&S.cv.isConnected&&S.vis&&!document.hidden&&!S.stop);if(go&&!S.on){S.on=1;S.last=performance.now()-16;S.min=15;S.raf=requestAnimationFrame(vsTick)}else if(!go&&S.on){S.on=0;cancelAnimationFrame(S.raf)}}
function vucVideo(){const h=$('.vk-hero');if(!h||!vsS)return;/* первая отрисовка может случиться раньше, чем загрузится эта часть: тогда запуск в конце файла */const S=vsS;h.classList.add('has-vid');
 if(!S.cv){S.cv=document.createElement('canvas');S.cv.className='vk-vid vk-cv';S.cv.setAttribute('aria-hidden','true')}
 S.stop=vucCalm();const nw=S.cv.parentNode!==h;if(nw)h.prepend(S.cv);
 if(S.br!==vucBr()||nw){S.br=vucBr();S.act=null;S.p=[];S.gap=.35;S.cv.dataset.br=S.br;const b=$('.vk-cats',h);if(b)b.replaceChildren();vsBg(S.br);if(vsSize()){S.a=1;vsDraw(0)}}
 if(S.stop){vsStill();vcShow(VSA[S.br][0]);return}
 if(S.io)S.io.disconnect();S.io=new IntersectionObserver(es=>{S.vis=es[es.length-1].isIntersecting;vsPlay()},{threshold:.01});S.io.observe(h);S.vis=true;vsPlay()}
document.addEventListener('visibilitychange',vsPlay);addEventListener('resize',()=>{if(vsS.stop&&vsS.cv&&vsS.cv.isConnected)vsStill()});
{const _r=route;route=function(){const v=_r.apply(this,arguments);vsPlay();return v}}

/* ---------- кот к номеру: выходит вместе с техникой, уходит вместе с ней; нажатие — следующий номер ---------- */
function vcShow(A){const b=$('.vk-hero .vk-cats');if(!b)return;const f=document.createElement('figure');f.className='vc '+A.cat.slice(0,3);f.innerHTML=`<div class="bub"><b>${A.who}</b>${A.say}</div><img class="vk-px" src="${VC[A.cat]}" alt="${A.who}" decoding="async">`;b.replaceChildren(f)}
function vcBye(){const f=$('.vk-cats .vc');if(f)f.classList.add('out')}
document.addEventListener('click',e=>{if(!e.target.closest('.vk-cats .vc')||vsS.stop||!vsS.act||vsS.skip)return;vsS.skip=1;vsS.bye=1;vcBye()});
if($('.vk-hero'))vucVideo();
