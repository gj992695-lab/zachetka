/* ===================== военка: живая сцена на первом экране =====================
   Небо и облака нарисованы мягко, техника и коты пиксельные. Номера идут по одному, кот справа их комментирует.
   Координаты в CSS-пикселях, q — пикселей холста в одном CSS-пикселе, z — размер одного пикселя спрайта на экране.
   VSF: [ширина кадра, высота, кадров, кадров в строке]; VSK — опорные точки кадра от его середины (фары, сопла, трубы), посчитаны по той же модели, что и спрайт. */
const VSI={"sky_v":"/img/vk_sky_v.f3b626.webp","sky_r":"/img/vk_sky_r.32acc4.webp","cl_a":"/img/vk_cl_a.a5e537.webp","cl_b":"/img/vk_cl_b.e47ce4.webp","cl_c":"/img/vk_cl_c.1e3d7f.webp","ars":"/img/vk_ars.f797df.webp","ger":"/img/vk_ger.be5a65.webp","jet":"/img/vk_jet.cfa57d.webp","tmh":"/img/vk_tmh.56a904.webp","tmt":"/img/vk_tmt.b0d766.webp","toh":"/img/vk_toh.3a23f4.webp","tol":"/img/vk_tol.65ec11.webp","uav":"/img/vk_uav.3035cd.webp","c_rl":"/img/vk_c_rl.d30c04.webp","c_rs":"/img/vk_c_rs.b5740a.webp","c_ol":"/img/vk_c_ol.48127f.webp","c_os":"/img/vk_c_os.2dc325.webp","c_pl":"/img/vk_c_pl.732d5d.webp","c_ps":"/img/vk_c_ps.7a86ba.webp"};
const VSF={"ars":[148,75,6,6],"ger":[85,75,42,14],"jet":[156,95,48,8],"tmh":[160,88,6,6],"tmt":[160,88,31,8],"toh":[129,109,6,6],"tol":[129,109,21,7],"uav":[143,85,72,9],"c_rl":[66,84,19,10],"c_rs":[66,84,19,10],"c_ol":[66,84,19,10],"c_os":[66,84,19,10],"c_pl":[66,84,19,10],"c_ps":[66,84,19,10]};
const VSK={"ars":[[51.5,11.3,60.3,11,-55.4,17.8,0,28.9]],"ger":[[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.3,0.4],[-39.2,0.4],[-39.2,0.4],[-39.2,0.4],[-39.2,0.4],[-39.2,0.4],[-39.2,0.4],[-39.2,0.4],[-39.2,0.4],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5],[-39.2,0.5]],"jet":[[-64.5,4.7,-62.3,10.6,-20.9,7.5,-39.3,-8.5,-21.3,19.3],[-64.6,3.5,-62.3,11.7,-21,7.3,-39.4,-13.5,-21.3,25.4],[-64.6,2.4,-62.3,12.8,-21.2,7,-39.3,-18.3,-21.6,30.9],[-64.7,1.3,-62.3,13.7,-21.3,6.7,-39,-22.8,-22,35.9],[-64.6,0.3,-62.4,14.4,-21.4,6.3,-38.7,-27,-22.6,40.1],[-64.6,-0.5,-62.4,15.1,-21.5,5.8,-38.2,-30.7,-23.4,43.6],[-64.6,-1.3,-62.5,15.6,-21.6,5.4,-37.6,-34,-24.2,46.3],[-64.5,-1.9,-62.6,15.9,-21.7,4.8,-36.9,-36.7,-25.2,48.2],[-64.4,-2.4,-62.7,16.1,-21.7,4.3,-36,-38.9,-26.2,49.2],[-64.4,-2.8,-62.8,16.1,-21.8,3.7,-35.1,-40.4,-27.3,49.4],[-64.2,-3,-63,15.9,-21.8,3.2,-34.1,-41.1,-28.5,48.8],[-64.1,-3,-63.1,15.6,-21.9,2.6,-33,-41.1,-29.6,47.5],[-64,-2.8,-63.3,15.1,-21.9,2.1,-31.8,-40.3,-30.8,45.6],[-63.8,-2.5,-63.4,14.5,-21.9,1.6,-30.5,-38.6,-31.9,43],[-63.7,-2.1,-63.6,13.8,-21.8,1.1,-29.3,-36.1,-33,39.8],[-63.5,-1.5,-63.7,12.9,-21.8,0.6,-28.1,-32.8,-34,36.2],[-63.4,-0.7,-63.9,11.9,-21.8,0.2,-26.8,-28.7,-35,32.1],[-63.2,0.2,-64,10.9,-21.7,-0.2,-25.7,-24,-35.8,27.7],[-63.1,1.2,-64.1,9.8,-21.6,-0.5,-24.6,-18.5,-36.6,23],[-62.9,2.3,-64.3,8.6,-21.5,-0.7,-23.7,-12.6,-37.4,18.1],[-62.8,3.5,-64.4,7.4,-21.4,-0.8,-22.8,-6.2,-38,12.9],[-62.7,4.7,-64.5,6.2,-21.3,-0.9,-22.2,0.3,-38.5,7.7],[-62.6,6,-64.5,5,-21.2,-1,-21.7,7,-38.9,2.5],[-62.5,7.2,-64.6,3.8,-21.1,-0.9,-21.4,13.6,-39.2,-2.8],[-62.4,8.5,-64.6,2.6,-20.9,-0.8,-21.3,20,-39.3,-7.9],[-62.3,9.7,-64.6,1.6,-20.8,-0.6,-21.4,26,-39.4,-13],[-62.3,10.9,-64.7,0.6,-20.7,-0.3,-21.6,31.5,-39.3,-17.8],[-62.3,12,-64.6,-0.3,-20.6,0,-22.1,36.4,-39.1,-22.3],[-62.3,13,-64.6,-1.1,-20.4,0.4,-22.7,40.5,-38.7,-26.5],[-62.3,13.9,-64.5,-1.8,-20.3,0.9,-23.5,44,-38.3,-30.3],[-62.4,14.6,-64.5,-2.3,-20.2,1.4,-24.3,46.5,-37.7,-33.7],[-62.4,15.2,-64.4,-2.7,-20.1,1.9,-25.3,48.3,-37,-36.5],[-62.5,15.7,-64.3,-2.9,-20.1,2.5,-26.4,49.2,-36.1,-38.7],[-62.6,15.9,-64.2,-3,-20,3,-27.5,49.4,-35.2,-40.2],[-62.8,16.1,-64,-2.9,-20,3.6,-28.6,48.7,-34.2,-41.1],[-62.9,16,-63.9,-2.6,-19.9,4.2,-29.7,47.4,-33.1,-41.1],[-63,15.8,-63.7,-2.2,-19.9,4.7,-30.9,45.3,-31.9,-40.4],[-63.2,15.5,-63.6,-1.6,-19.9,5.3,-32,42.7,-30.7,-38.8],[-63.3,15,-63.4,-0.9,-20,5.8,-33.1,39.5,-29.4,-36.4],[-63.5,14.3,-63.3,0,-20,6.2,-34.1,35.8,-28.2,-33.2],[-63.6,13.6,-63.1,0.9,-20.1,6.6,-35.1,31.7,-27,-29.2],[-63.8,12.7,-63,2,-20.1,7,-35.9,27.2,-25.8,-24.5],[-63.9,11.7,-62.8,3.2,-20.2,7.3,-36.7,22.5,-24.7,-19.1],[-64,10.6,-62.7,4.4,-20.3,7.5,-37.4,17.5,-23.8,-13.2],[-64.2,9.5,-62.6,5.6,-20.4,7.6,-38,12.4,-22.9,-6.9],[-64.3,8.3,-62.5,6.9,-20.5,7.7,-38.5,7.2,-22.2,-0.4],[-64.4,7.1,-62.4,8.2,-20.7,7.7,-38.9,1.9,-21.7,6.3],[-64.5,5.9,-62.4,9.4,-20.8,7.6,-39.2,-3.3,-21.4,12.9]],"tmh":[[55.2,12.4,64.2,12.1,0,33.6]],"tmt":[[-62,-2.8,-144.6,-2.8],[-62.5,-2.8,-145.2,-2.8],[-62.9,-2.8,-145.6,-2.8],[-63.2,-2.8,-145.8,-2.8],[-63.5,-2.8,-145.8,-2.8],[-63.8,-2.8,-145.6,-2.8],[-64,-2.8,-145.3,-2.8],[-64.1,-2.8,-144.8,-2.8],[-64.3,-2.8,-144.1,-2.7],[-64.3,-2.8,-143.2,-2.7],[-64.3,-2.8,-142.2,-2.7],[-64.3,-2.8,-141,-2.7],[-64.2,-2.7,-139.7,-2.7],[-64.1,-2.7,-138.2,-2.7],[-63.9,-2.7,-136.6,-2.7],[-63.7,-2.7,-134.8,-2.7],[-63.4,-2.7,-132.9,-2.6],[-63.1,-2.7,-130.8,-2.6],[-62.8,-2.7,-128.6,-2.6],[-62.4,-2.7,-126.3,-2.6],[-61.9,-2.7,-123.9,-2.6],[-61.4,-2.7,-121.3,-2.6],[-60.9,-2.7,-118.6,-2.6],[-60.3,-2.7,-115.9,-2.6],[-59.7,-2.7,-113,-2.6],[-59.1,-2.7,-110,-2.6],[-58.4,-2.7,-106.9,-2.6],[-57.7,-2.7,-103.8,-2.5],[-56.9,-2.7,-100.5,-2.5],[-56.1,-2.7,-97.2,-2.5],[-55.3,-2.7,-93.8,-2.5]],"toh":[[37.8,21.2,50.7,20.5,0,38]],"tol":[[27.7,-11.9,33.2,-6.1,30.5,-0.4,-28.2,-5,103.6,-5.4],[27.2,-13.2,32.9,-7.4,30.2,-1.8,-28.5,-4.8,103.2,-8.6],[26.7,-14.5,32.5,-8.7,30,-3.1,-28.8,-4.6,102.8,-11.7],[26.2,-15.8,32.1,-9.9,29.7,-4.4,-29,-4.3,102.3,-14.8],[25.7,-17,31.7,-11.2,29.4,-5.6,-29.3,-4.1,101.7,-17.9],[25.1,-18.3,31.3,-12.5,29.1,-6.9,-29.6,-3.8,101.1,-21],[24.5,-19.5,30.8,-13.7,28.7,-8.2,-29.8,-3.5,100.4,-24],[23.9,-20.8,30.3,-14.9,28.4,-9.5,-30.1,-3.3,99.7,-27.1],[23.3,-22,29.8,-16.2,28,-10.7,-30.3,-3,98.9,-30.1],[22.7,-23.2,29.3,-17.4,27.5,-11.9,-30.5,-2.7,98,-33.1],[22,-24.3,28.7,-18.6,27.1,-13.2,-30.8,-2.4,97,-36],[21.3,-25.5,28.1,-19.7,26.6,-14.4,-31,-2.1,96,-39],[20.5,-26.6,27.5,-20.9,26.1,-15.6,-31.2,-1.8,95,-41.9],[19.8,-27.8,26.9,-22,25.6,-16.8,-31.4,-1.5,93.8,-44.7],[19,-28.8,26.2,-23.2,25,-17.9,-31.7,-1.2,92.6,-47.6],[18.2,-29.9,25.6,-24.3,24.5,-19.1,-31.9,-0.9,91.4,-50.4],[17.4,-31,24.9,-25.3,23.9,-20.2,-32.1,-0.6,90.1,-53.2],[16.6,-32,24.1,-26.4,23.2,-21.4,-32.3,-0.2,88.7,-55.9],[15.7,-33,23.4,-27.5,22.6,-22.5,-32.4,0.1,87.3,-58.6],[14.9,-34,22.6,-28.5,21.9,-23.6,-32.6,0.4,85.8,-61.3],[14,-35,21.8,-29.5,21.2,-24.7,-32.8,0.8,84.3,-63.9]],"uav":[[23,7],[22,8],[22,8],[22,9],[21,9],[20,10],[19,10],[18,10],[16,11],[15,11],[13,12],[12,12],[10,12],[8,12],[6,12],[4,12],[2,12],[0,13],[-2,12],[-4,12],[-6,12],[-8,12],[-10,12],[-12,12],[-14,11],[-15,11],[-17,11],[-18,10],[-19,10],[-20,10],[-21,9],[-22,9],[-22,8],[-22,8],[-23,7],[-23,7],[-22,6],[-22,6],[-22,5],[-21,5],[-20,4],[-19,4],[-18,3],[-17,3],[-15,3],[-14,2],[-12,2],[-11,2],[-9,2],[-7,2],[-6,1],[-4,1],[-2,1],[0,1],[2,1],[4,1],[6,1],[8,2],[9,2],[11,2],[13,2],[14,2],[16,3],[17,3],[18,4],[19,4],[20,4],[21,5],[22,5],[22,6],[22,6],[23,7]]};
const VSN={vks:['sky_v','cl_a','cl_b','cl_c','jet','ger','uav','c_pl','c_ps'],rhbz:['sky_r','toh','tol','ars','tmh','tmt','c_rl','c_rs','c_ol','c_os']};
const vsM={};
/* на телефонах рисуем процессором: видеочипы части телефонов портят промежуточные картинки (облака полосами, пропавшая машина).
   Ширина кратна 16, чтобы строки в памяти не съезжали */
const vsSoft=matchMedia('(pointer:coarse)').matches,vsOpt=vsSoft?{willReadFrequently:true}:{};
function vsCv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',vsOpt)]}
/* картинку держим уже раскодированной (ImageBitmap): обычную <img> телефон может выгрузить из памяти, и тогда спрайт молча пропадает.
   Перед показом проверяем, что в каждом кадре что-то нарисовано; пустую или битую скачиваем заново мимо кэша */
function vsImg(k){const r=vsM[k]||(vsM[k]={ok:0,im:null,n:0});if(!r.n)vsLoad(k,r);return r.ok?r.im:null}
function vsFull(k,b){const F=VSF[k];if(!F)return b.width>0;const[w,h,n,C]=F;if(b.width!==w*C)return false;const c=document.createElement('canvas');c.width=C*8;c.height=Math.ceil(n/C)*8;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height).data;for(let f=0;f<n;f++){let a=0;for(let y=0;y<8;y++)for(let x=0;x<8;x++)a+=d[((Math.floor(f/C)*8+y)*c.width+f%C*8+x)*4+3];if(!a)return false}return true}
async function vsLoad(k,r){r.n++;let b=null;try{const q=await fetch(VSI[k],r.n>1?{cache:'reload'}:{});if(!q.ok)throw 0;const f=await q.blob();if(window.createImageBitmap)b=await createImageBitmap(f);else{b=new Image();b.src=URL.createObjectURL(f);await b.decode()}if(!vsFull(k,b))b=null}catch{b=null}
 if(b){r.im=b;r.ok=1;if(vsS.stop)vsStill()}else setTimeout(()=>vsLoad(k,r),Math.min(20000,600*2**r.n))}
function vsBg(br){VSN[br].forEach(vsImg)}
var vsS={cv:null,c:null,br:'',W:0,H:0,q:1,M:2,z:2,k:1,T:0,on:0,raf:0,last:0,act:null,t:0,gap:.4,i:{rhbz:0,vks:0},p:[],lay:{},vis:true,stop:false,low:1,cost:3,n:0,ev:{},v:{}};
const vsE={c:x=>x<0?0:x>1?1:x,out:x=>1-(1-x)*(1-x),in:x=>x*x,io:x=>x*x*x*(x*(6*x-15)+10),
 /* пружина: выскочил, чуть качнулся и встал */sp:x=>x<=0?0:x>=1?1:1-Math.exp(-6*x)*Math.cos(9.5*x)*(1-x)};
const vsR=(a,b)=>a+Math.random()*(b-a);
/* проход через весь экран: скорость меняется плавно, у середины техника притормаживает (a — насколько) */
function vsPass(t,T,x0,x1,a,c){const u=t/T,p=u+a*Math.sin(2*Math.PI*u)/(2*Math.PI);return x0+(x1-x0)*p+4*p*(1-p)*((c==null?vsS.cx:c)-(x0+x1)/2)}
/* приехал, постоял, уехал */
function vsStay(t,x0,x,x1,t1,t2,t3){return t<t1?x0+(x-x0)*vsE.out(t/t1):t<t2?x:x+(x1-x)*vsE.in(vsE.c((t-t2)/(t3-t2)))}
const vsOnce=k=>vsS.ev[k]?false:(vsS.ev[k]=1,true);
/* сколько частиц выпустить за этот кадр при потоке n в секунду: не зависит от частоты экрана */
function vsN(k,n,dt){const v=(vsS.v[k]||0)+n*dt,m=Math.floor(v);vsS.v[k]=v-m;return m}

function vsSize(){const S=vsS,cv=S.cv,W=cv.parentNode?cv.parentNode.clientWidth:0,H=cv.clientHeight;if(!W||!H)return false;const d=Math.max(1,window.devicePixelRatio||1),mob=innerWidth<=720;let q=(d>=(mob?3:2)?d/2:d)*S.low;
 if(S.W===W&&S.H===H&&S.q===q&&S.lb===S.br)return true;
 Object.assign(S,{W,H,q,mob,lb:S.br,M:Math.max(1,Math.round((mob?1.3:2)*q)),k:Math.max(mob?.8:1,W/1920,H/340),cx:W*(mob?.42:W<900?.66:.62),lay:{}});S.z=S.M/q;S.gy=H-42*S.k;S.hz=H-96*S.k;cv.width=Math.ceil(W*q/16)*16;cv.style.width=cv.width/q+'px';cv.height=Math.round(H*q);S.c=cv.getContext('2d',{alpha:false,...vsOpt});return true}
/* слой заранее приведён к размеру холста, чтобы в кадре только копировать */
function vsLay(n){const S=vsS;if(S.lay[n])return S.lay[n];const i=vsImg(n);if(!i)return null;const f=S.k*S.q,[c,g]=vsCv(Math.round(i.width*f/16)*16,Math.round(i.height*f));g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return S.lay[n]=c}
function vsSky(n,sx,at){const S=vsS,l=vsLay(n);if(!l){S.c.fillStyle=S.br==='vks'?'#1B2350':'#0D1126';S.c.fillRect(0,0,S.cv.width,S.cv.height);return}
 const x=Math.min(0,Math.max(S.cv.width-l.width,Math.round((at*S.W-sx*S.k)*S.q)));S.c.drawImage(l,x,S.cv.height-l.height)}
function vsCl(n,up,v){const S=vsS,l=vsLay(n);if(!l)return;const w=l.width,y=S.cv.height-Math.round(up*S.k*S.q);let x=-Math.round((S.T*v*S.k*S.q)%w);for(;x<S.cv.width;x+=w)S.c.drawImage(l,x,y)}
/* кадр спрайта серединой в (x, y) */
function vsSpr(n,fr,x,y){const S=vsS,i=vsImg(n);if(!i||S.a<=0)return;const [w,h,,C]=VSF[n],m=S.M,c=S.c;c.imageSmoothingEnabled=false;c.globalAlpha=S.a;c.drawImage(i,fr%C*w,Math.floor(fr/C)*h,w,h,Math.round(x*S.q-w*m/2),Math.round(y*S.q-h*m/2),w*m,h*m);c.globalAlpha=1;c.imageSmoothingEnabled=true}
/* опорная точка i кадра на экране */
function vsAt(n,fr,i,x,y){const a=VSK[n],p=a[fr]||a[0];return [x+p[2*i]*vsS.z,y+p[2*i+1]*vsS.z]}
function vsPx(x,y,w,h,col,a){const S=vsS,c=S.c;c.globalAlpha=(a==null?1:a)*S.a;c.fillStyle=col;c.fillRect(Math.round(x*S.q),Math.round(y*S.q),Math.max(1,Math.round(w*S.M)),Math.max(1,Math.round(h*S.M)));c.globalAlpha=1}
const vsPuff={};
function vsTex(col){let p=vsPuff[col];if(!p){const[pc,g]=vsCv(64,64);p=vsPuff[col]=pc;const d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,`rgba(${col},1)`);d.addColorStop(.3,`rgba(${col},.68)`);d.addColorStop(.62,`rgba(${col},.22)`);d.addColorStop(1,`rgba(${col},0)`);g.fillStyle=d;g.fillRect(0,0,64,64)}return p}
/* мягкое пятно; ry — если нужно сплющить (свет на земле) */
function vsGlow(x,y,r,col,a,add,ry){const S=vsS,c=S.c;if(a<=.004||r<=0)return;ry=ry||r;c.globalAlpha=Math.min(1,a)*S.a;if(add)c.globalCompositeOperation='lighter';c.drawImage(vsTex(col),(x-r)*S.q,(y-ry)*S.q,2*r*S.q,2*ry*S.q);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
function vsAdd(o){if(vsS.p.length<520)vsS.p.push({vx:0,vy:0,g:0,k:0,dr:0,t:0,l:1,a:.5,r:4,L:2,...o})}
function vsParts(L,dt){const S=vsS,z3=S.gy+4*S.z,sa=S.a;S.a=1;for(const p of S.p){if(p.L!==L)continue;p.t+=dt;if(p.t<0)continue;if(p.k){const f=Math.exp(-p.k*dt);p.vx=(p.vx-(p.wx||0))*f+(p.wx||0);p.vy*=f}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.fl&&p.y>z3)p.t=p.l;const u=p.t/p.l;if(u>=1)continue;const a=p.a*(1-u*u)*Math.min(1,p.t*(p.up||16));if(p.px)vsPx(p.x,p.y,p.px,p.px,p.c,a);else vsGlow(p.x,p.y,p.r+p.dr*Math.sqrt(p.t),p.c,a*(1-u*.35),p.add)}S.a=sa}
function vsShadow(x,w,a){const S=vsS,c=S.c;c.globalAlpha=(a||.46)*S.a;c.fillStyle='#04060C';c.beginPath();c.ellipse(x*S.q,(S.gy+.5*S.z)*S.q,w*S.z*.5*S.q,3.6*S.z*S.q,0,0,7);c.fill();c.globalAlpha=1}
/* луч фары: конус с мягкими краями, рисуется один раз */
function vsCone(){const S=vsS;if(S.cone)return S.cone;const w=208,h=100,[c,g]=vsCv(w,h),d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=(y+.5-h/2)/(h/2),b=.07+.62*u,a=Math.exp(-Math.pow(v/b,2)*2.4)*Math.pow(1-u,1.4)*Math.min(1,.16/(.10+u)),i=(y*w+x)*4;d.data[i]=255;d.data[i+1]=228;d.data[i+2]=168;d.data[i+3]=255*Math.min(1,a)}g.putImageData(d,0,0);return S.cone=c}
function vsLamps(n,x,y,on){const S=vsS,c=S.c,z=S.z,L=(S.mob?74:104)*z;if(on<=0)return;for(let i=1;i>=0;i--){const [lx,ly]=vsAt(n,0,i,x,y);c.save();c.globalAlpha=(i?.30:.52)*on*S.a;c.globalCompositeOperation='lighter';c.translate(lx*S.q,ly*S.q);c.rotate(.10);c.drawImage(vsCone(),0,-L*.27*S.q,L*S.q,L*.54*S.q);c.restore();vsGlow(lx,ly,8*z,'255,232,176',.75*on,1);if(!i)vsGlow(lx+L*.46,S.gy+3*z,L*.40,'255,222,160',.20*on,1,6*z)}}
function vsDust(k,x,v,dt){const m=Math.min(1,Math.abs(v)/260);for(let i=vsN(k,26*m,dt);i>0;i--)vsAdd({x:x+vsR(-7,7),y:vsS.gy-vsR(0,3),vx:-v*.10,vy:-vsR(5,14),r:3,dr:16,l:1.3,a:.17*m,c:'150,146,166'})}
/* машина: колёса крутятся ровно на столько, на сколько она проехала */
function vsCar(n,step,x){return ((Math.floor(x/(step*vsS.z))%6)+6)%6}
const vsY=n=>vsS.gy-VSK[n][0][5]*vsS.z;
/* кот на земле: n — кто, x, f — кадр, up — высота прыжка, d — на сколько ближе к зрителю */
function vsCat(n,x,f,up,d){const S=vsS,z=S.z,y=S.gy+(d||0)*z;vsG(x,y,30,.40-(up||0)*.012);vsSpr(n,f,x,y+1*z-36*z-(up||0)*z)}
function vsG(x,y,w,a){const S=vsS,c=S.c;if(a<=0)return;c.globalAlpha=a*S.a;c.fillStyle='#04060C';c.beginPath();c.ellipse(x*S.q,y*S.q,w*S.z*.5*S.q,2.6*S.z*S.q,0,0,7);c.fill();c.globalAlpha=1}
/* шаг зависит от пройденного пути, поэтому лапы не скользят */
const vsStep=(x,l)=>((Math.floor(x/((l||30)*vsS.z)*12)%12)+12)%12;
/* присел и встал: t от начала, T — сколько сидит */
const vsDuck=(t,T)=>{if(t<0||t>T)return 0;const k=Math.min(1,t/.09,(T-t)/.16);return k<.2?0:11+Math.min(4,Math.ceil(k*4))};
const vsHop=(t,h,T)=>{const u=t/(T||.42);return u<0||u>1?0:h*4*u*(1-u)};
/* взрыв: вспышка, огонь, искры, дым; s — размер */
function vsBoom(x,y,s){const S=vsS;for(let i=0;i<9;i++)vsAdd({x:x+vsR(-5,5)*s,y:y-vsR(0,6)*s,vx:vsR(-34,34)*s,vy:-vsR(8,58)*s,k:2.2,r:7*s,dr:19*s,l:vsR(.45,.8),a:.85,c:i%3?'255,150,64':'255,214,130',add:1,up:40});
 for(let i=0;i<9;i++)vsAdd({x:x+vsR(-9,9)*s,y:y-vsR(0,8)*s,vx:vsR(-15,15)*s,vy:-vsR(12,38)*s,k:.8,r:7*s,dr:19*s,l:vsR(1.7,2.7),t:-vsR(.10,.30),a:.58,c:i%2?'50,42,66':'92,74,92',up:5});
 for(let i=0;i<13;i++)vsAdd({x,y:y-3*s,vx:vsR(-110,110)*s,vy:-vsR(50,170)*s,g:230*s,px:i%3?1:1.6,c:i%2?'#FFD37A':'#FF9A45',l:vsR(.5,1),a:1})}
/* пар или дым одной струёй */
function vsSmoke(x,y,o){vsAdd({x,y,r:4,dr:14,l:1.6,a:.3,c:'196,190,214',k:1.1,...o})}

/* купол: рисуется один раз в сетке спрайтов */
function vsDome(k){const S=vsS;S.dome=S.dome||{};if(S.dome[k])return S.dome[k];const w=74,h=66,[c,g]=vsCv(80,h),A=k?['#4F8FD6','#F4EEE4']:['#E8743B','#F4EEE4'];
 for(let x=0;x<w;x++){const u=(x+.5-w/2)/(w/2),q=Math.asin(u)/Math.PI+.5,top=Math.round(29*(1-Math.sqrt(Math.max(0,1-u*u)))),s=Math.min(5,Math.floor(q*6)),bot=28-Math.round(3.5*Math.abs(Math.sin(q*6*Math.PI)));for(let y=top;y<=bot;y++){const e=y===top||y===bot||x<1||x>w-2;g.fillStyle=e?(k?'#26426B':'#6B2F2A'):A[s%2];g.fillRect(x,y,1,1);if(!e){const sh=(y-top)/30*.30+(u<0?-u*.26:0);g.fillStyle=`rgba(70,30,80,${sh.toFixed(2)})`;g.fillRect(x,y,1,1)}}}
 g.fillStyle='rgba(244,238,228,.75)';[-34,-20,-7,7,20,34].forEach(a=>{const n=39;for(let i=0;i<n;i++)g.fillRect(Math.round(w/2+a+(Math.sign(a)*5-a)*i/n),27+i,1,1)});return S.dome[k]=c}
/* парашютист: купол и кот качаются вместе */
function vsChute(n,k,x,y,ang){const S=vsS,c=S.c,m=S.M,i=vsImg(n);c.save();c.translate(Math.round(x*S.q),Math.round(y*S.q));c.rotate(ang);c.globalAlpha=S.a;c.imageSmoothingEnabled=false;c.drawImage(vsDome(k),0,0,74,66,-37*m,0,74*m,66*m);if(i)c.drawImage(i,0,0,66,84,-33*m,50*m,66*m,84*m);c.restore();c.globalAlpha=1;c.imageSmoothingEnabled=true}
/* флажок: полотнище колышется, k — рост от 0 до 1 */
function vsFlag(x,y,k,t,col,h0,L){/* L — длина знамени; без неё маленький треугольный флажок */const S=vsS,z=S.z;if(k<=0)return;const h=(h0||22)*k;for(let i=0;i<Math.ceil(h);i++)vsPx(x,y-(i+1)*z,1,1,'#D9D6CE',1);const l=L||11;if(k>.35)for(let j=0;j<l;j++){const s=Math.sin(t*5.5-j*(L?.42:.6)),w=Math.round(s*Math.min(1.6,j*.14)),H=L?12:Math.max(1,10-Math.round(j*.9));vsPx(x+(j+1)*z,y-(Math.ceil(h)-w-(L?0:j*.45))*z,1,H,Math.cos(t*5.5-j*(L?.42:.6))>-.1?col[0]:col[1],1)}}

const VSA={vks:[
 {T:6.4,cat:'ste_vks',who:'Степан, руководит полётами',say:'«Борт, бочку разрешаю!»',d(t,L,dt){const S=vsS;if(L!==1)return;const z=S.z,T=6.4,X=s=>vsPass(s,T,-95*z,S.W+110*z,.62),x=X(t),v=(X(t+.01)-X(t-.01))/.02,u=t/T,rl=vsE.io(vsE.c((u-.28)/.32)),y=(S.mob?112:96)-vsE.io(vsE.c((u-.70)/.30))*34*z/2+Math.sin(t*1.7)*3,f=(2+Math.round(rl*48))%48;
   const N=[0,1].map(i=>vsAt('jet',f,i,x,y));
   for(let i=vsN('js',70,dt);i>0;i--){const [nx,ny]=N[i&1],b=vsR(0,1)*v*dt;vsAdd({x:nx-6*z-b,y:ny,vx:v*.12-50,vy:vsR(-4,4),r:2*z,dr:7,l:1.3,a:.17,c:'255,230,220',L:1})}
   /* в развороте с концов крыла срывается пар */
   if(rl>.04&&rl<.96)for(let i=vsN('jw',90,dt);i>0;i--){const [wx,wy]=vsAt('jet',f,3+(i&1),x,y);vsAdd({x:wx-vsR(0,1)*v*dt,y:wy,vx:v*.05-46,r:1.4*z,dr:4,l:.8,a:.30,c:'255,246,240',L:1})}
   for(const [nx,ny] of N){const l=9+Math.sin(t*47+ny)*1.6+Math.sin(t*83)*1.2;vsGlow(nx-3*z,ny,9*z,'255,150,76',.42,1);for(let i=0;i<l;i++){const e=1-i/l,h=Math.max(1,Math.round(3.4*e));vsPx(nx-(i+1)*z,ny-h*z/2,1.1,h,i<l*.3?'#FFF8E0':i<l*.62?'#FFC868':'#F07B3C',.35+.65*e)}}
   for(const p of S.p)if(p.hot&&p.t<p.l*.9){vsPx(p.x-z,p.y-z,2,2,'#FFFDF2',1);if(Math.random()<dt*28)vsAdd({x:p.x,y:p.y,vx:-52,vy:vsR(-5,3),r:2*z,dr:8,l:1.2,a:.24,c:'255,236,226',L:1})}
   vsSpr('jet',f,x,y);
   /* тепловые ловушки: парами вниз и назад, тормозят о воздух и гаснут */
   for(let i=0;i<7;i++)if(u>.575+i*.020&&vsOnce('f'+i)){const [bx,by]=vsAt('jet',f,2,x,y);for(const s of [-1,1])vsAdd({x:bx,y:by,vx:v*.85+s*30-20,vy:46+s*16+vsR(-6,6),g:58,k:1.5,wx:-70,r:7*z,dr:-1.5*z,l:1.75,a:1,c:'255,222,150',add:1,L:1,hot:1,up:60})}}},
 {T:8.2,cat:'lat_vks',who:'Латиша, слушает небо',say:'«Герань» жужжит, как мопед у общаги',d(t,L,dt){const S=vsS;if(L)return;const z=S.z,T=8.2,X=s=>vsPass(s,T,-55*z,S.W+60*z,.42),x=X(t),v=(X(t+.01)-X(t-.01))/.02,u=t/T,D=q=>vsE.io(vsE.c((q-.30)/.17))*(1-vsE.io(vsE.c((q-.50)/.17))),dip=D(u),dd=(D(u+.01)-D(u-.01))*12,y0=S.mob?108:88,y1=S.H-44*S.k,y=y0+(y1-y0)*dip+Math.sin(t*2.3)*4+Math.sin(t*31)*.4,b=Math.max(0,Math.min(20,Math.round(8+6*Math.sin(t*1.15)+dd*3))),f=b*2+(Math.floor(t*24)&1),top=S.H-90*S.k;
   const [tx,ty]=vsAt('ger',f,0,x,y);for(let i=vsN('gs',34,dt);i>0;i--)vsAdd({x:tx-2*z-vsR(0,1)*v*dt,y:ty+vsR(-1,1),vx:-34,vy:-4,r:1.6*z,dr:7,l:1.1,a:.24,c:'74,62,88',L:0});
   /* нырнула и вынырнула: облако выплёскивается ровно там, где она его пробила */
   const y2=S.py==null?y:S.py;S.py=y;if((y2<top)!==(y<top))for(let i=0;i<16;i++)vsAdd({x:x+vsR(-26,26)*z,y:top+vsR(0,8),vx:v*.22+vsR(-46,46),vy:-vsR(16,62),g:46,k:.7,r:5*z,dr:15,l:vsR(1,1.7),a:.40,c:i%2?'255,206,178':'240,170,150',L:1,up:9});
   vsSpr('ger',f,x,y)}},
 {T:10.6,cat:'lat_fpv',who:'Латиша, оператор БПЛА',say:'Картинка чёткая, пишу видео',d(t,L,dt){const S=vsS;if(L!==1)return;const z=S.z,T=10.6,rx=62*z,ry=S.mob?13:17,t1=2.7,tc=5.2,w=2*Math.PI/tc,v=rx*w,yc=S.mob?108:86;let x,y=yc-ry,f=0;
   if(t<t1){const k=t1-t;x=S.cx-v*k-(S.cx+75*z-v*t1)*Math.pow(k/t1,2.6)}else if(t<t1+tc){const p=(t-t1)*w;x=S.cx+rx*Math.sin(p);y=yc-ry*Math.cos(p);f=Math.round(p/(2*Math.PI)*72)%72}else{const k=t-t1-tc,e=T-t1-tc;x=S.cx+v*k+(S.W-S.cx+75*z-v*e)*Math.pow(k/e,2.6)}
   y+=Math.sin(t*1.9)*2;const on=vsE.io(vsE.c((t-t1+.5)/.6))*vsE.io(vsE.c((t1+tc+.3-t)/.6));
   if(on>.01){const c=S.c,q=S.q,[ax,ay]=vsAt('uav',f,0,x,y),gx=S.cx+Math.sin(t*.9)*24*z,gy=S.H-62*S.k,w2=26*z*(.6+.4*on),h2=9*z,sa=S.a;S.a=sa*on;const g=c.createLinearGradient(0,ay*q,0,gy*q);g.addColorStop(0,'rgba(170,244,255,.34)');g.addColorStop(.5,'rgba(150,240,255,.12)');g.addColorStop(1,'rgba(150,240,255,.24)');c.globalAlpha=S.a;c.fillStyle=g;c.beginPath();c.moveTo(ax*q,ay*q);c.lineTo((gx+w2)*q,gy*q);c.lineTo((gx-w2)*q,gy*q);c.fill();c.globalAlpha=1;vsGlow(gx,gy,w2*1.2,'150,240,255',.22,1,h2*1.3);vsGlow(ax,ay,4*z,'190,248,255',.7,1);
    for(const s of [-1,1])for(const r of [-1,1]){vsPx(gx+s*w2-(s>0?6*z:0),gy+r*h2-(r>0?z:0),6,1,'#F4FCFF',.95);vsPx(gx+s*w2-(s>0?z:0),gy+r*h2-(r>0?4*z:0),1,4,'#F4FCFF',.95)}
    const sw=.5-.5*Math.cos(t*2.2);vsPx(gx-w2+sw*(2*w2-z),gy-h2+z,1,2*h2/z-2,'#9FF0FF',.55);vsPx(gx+w2-5*z,gy-h2+3*z,2.4,2.4,'#FF4A3D',.5+.5*Math.sin(t*6));S.a=sa}
   vsSpr('uav',f,x,y)}},
 {T:9.4,cat:'ste_pil',who:'Степан, лётчик',say:'Это не я катапультировался, честно',d(t,L){const S=vsS;if(L!==1)return;const z=S.z,H=134*z,one=(n,k,s,dx,p)=>{const u=(t-s)/6.9;if(u<=0||u>=1)return;const w=Math.sin(t*1.5+p);vsChute(n,k,S.cx+dx+w*13*z,-H+(S.H+H-6*z)*u,-w*.075)};one('c_pl',0,0,-(S.mob?26:44)*z,0);one('c_ps',1,2.1,(S.mob?34:46)*z,1.9)}}],
rhbz:[
 {T:13.2,cat:'lat_rz',who:'Латиша, командир расчёта',say:'«Расчёт, уши закрыть!»',d(t,L,dt){const S=vsS;if(L!==2)return;const z=S.z,xm=S.W*(S.mob?.36:S.W<900?.58:.56),X=s=>vsStay(s,-80*z,xm,S.W+90*z,3.1,9.4,12.7),x=X(t),v=(X(t+.01)-X(t-.01))/.02,SH=[4.5,5.25,6.0],FL=1.25,el=vsE.io(vsE.c((t-3.1)/1.1))*(1-vsE.io(vsE.c((t-7.9)/1.1))),fr=Math.round(el*20),y=vsY('toh'),B=[S.W*(S.mob?.70:.772),S.hz+1];
   let kick=0,li=0;SH.forEach(s=>{const k=t-s;if(k>0&&k<.5)kick=Math.max(kick,Math.exp(-k*9)*Math.min(1,k*40));if(k>=0&&k<.3)li=Math.max(li,1-k/.3)});const px=x-Math.round(kick*3)*z;
   /* расчёт бежит следом, на пуске приседает, потом радуется */
   [['c_rs',-90,.25,3],['c_rl',-127,.45,-2]].forEach(([n,o,lag,d],i)=>{if(S.mob&&i)return;const cx=X(t-lag)+o*z,mv=Math.abs(X(t-lag+.02)-X(t-lag-.02))/.04;let f=mv>12?vsStep(cx,34):0,up=0;SH.forEach(s=>{f=vsDuck(t-s+.10+i*.05,.55)||f});for(let j=0;j<3;j++)up=Math.max(up,vsHop(t-7.55-i*.16-j*.42,9,.36));vsCat(n,cx,f,up,d)});
   vsShadow(x,112);vsLamps('toh',x,y,1);vsSpr('toh',vsCar('toh',1.34,x),x-Math.round(kick)*z,y);vsSpr('tol',fr,px,y);vsDust('td',x-46*z,v,dt);
   if(li>0){vsGlow(px+20*z,y-14*z,84*z,'255,164,86',.40*li,1);vsGlow(px+30*z,S.gy,120*z,'255,170,96',.36*li,1,10*z)}
   SH.forEach((s,i)=>{const k=t-s;if(k<0)return;const [mx,my]=vsAt('tol',20,i,xm,y);
    if(vsOnce('l'+i)){vcHop();const [bx,by]=vsAt('tol',20,3,xm,y);for(let j=0;j<10;j++)vsSmoke(bx-6*z,by+vsR(-4,6)*z,{vx:-vsR(40,170),vy:vsR(-6,46),r:5*z,dr:20,l:vsR(1.1,1.9),a:.30,c:'186,176,200',k:1.8,up:12});for(let j=0;j<7;j++)vsSmoke(mx,my,{vx:vsR(-30,60),vy:-vsR(0,40),r:4*z,dr:17,l:vsR(.9,1.5),a:.32,c:'206,198,218',up:14})}
    if(k<.22)vsGlow(mx+3*z,my-2*z,(18+k*90)*z,'255,214,150',1-k/.22,1);
    if(k<FL){/* ракета летит по дуге и падает ровно туда, где потом взрыв */const tx=B[0]+(i-1)*(S.mob?17:34),ty=B[1],[ex,ey]=vsAt('tol',20,4,xm,y),[sx,sy]=vsAt('tol',20,3,xm,y),dl=Math.hypot(ex-sx,ey-sy),r=(S.mob?96:190),cx=mx+(ex-sx)/dl*r,cy=my+(ey-sy)/dl*r-(S.mob?10:24),P=m=>{const u=Math.pow(m/FL,1.25),w=1-u;return[w*w*mx+2*w*u*cx+u*u*tx,w*w*my+2*w*u*cy+u*u*ty,1-.62*u]},[rx,ry,rs]=P(k),[ox,oy]=P(Math.max(0,k-.02)),an=Math.atan2(ry-oy,rx-ox)||-.45,c=S.c;
     for(let j=vsN('r'+i,95,dt);j>0;j--){const m=Math.max(0,k-vsR(0,dt)),[a,b,e]=P(m);vsSmoke(a-Math.cos(an)*8*z*e,b-Math.sin(an)*8*z*e,{vx:vsR(-5,5),vy:vsR(-6,3),r:2.6*z*e,dr:9*e,l:1.7,a:.30,c:'206,198,220',up:30})}
     vsGlow(rx-Math.cos(an)*8*z*rs,ry-Math.sin(an)*8*z*rs,12*z*rs,'255,178,90',.95,1);c.save();c.translate(rx*S.q,ry*S.q);c.rotate(an);const m=S.M*rs,R=(a,b,w,h,q)=>{c.fillStyle=q;c.fillRect(a*m,b*m,w*m,h*m)};R(-8,-1.5,13,3,'#D6DBD0');R(5,-1.5,3,3,'#C2453A');R(-8,-3,3,6,'#8D9488');R(-12,-1,4,2,'#FFF1C4');R(-15,-.6,3,1.2,'#FFB04A');c.restore()}
    else{const g=k-FL,tx=B[0]+(i-1)*(S.mob?17:34),ty=B[1],s1=(S.mob?.62:1);if(vsOnce('b'+i)){vsBoom(tx,ty,s1);vcHop()}if(g<1.3){const w=Math.pow(1-g/1.3,2);vsGlow(tx,ty,74*s1,'255,150,74',.9*w,1);vsGlow(tx,ty+3,210*s1,'255,140,80',.42*w,1,15);if(g<.12)vsGlow(tx,ty-3,40*s1,'255,246,220',1,1)}}})}},
 {T:11.6,cat:'ste_rz',who:'Степан, старшина',say:'«Левой! Левой! Хвост не волочить!»',d(t,L,dt){const S=vsS;if(L!==2)return;const z=S.z,T=11.6,N=S.mob?5:7,G=33*z,W=['c_rl','c_rs','c_ol','c_os','c_rl','c_rs','c_ol'],X=vsPass(t,T,-20*z,S.W+N*G+30*z,.5,S.cx+(N-1)*G*.42),h=vsHop(t-T*.5,0);
   for(let i=N-1;i>=0;i--){const x=X-i*G;if(x<-40*z||x>S.W+40*z)continue;const f=vsStep(X,31);vsCat(W[i],x,f,h,i%2?-3:2);if(!i){const s=Math.sin(f/12*2*Math.PI);vsFlag(x+13*z,S.gy-14*z-Math.abs(s)*3*z,1,t,['#DB3B30','#B52C28'],56,21)}}
   const v=(vsPass(t+.01,T,-20*z,S.W+N*G+30*z,.5,S.cx+(N-1)*G*.42)-vsPass(t-.01,T,-20*z,S.W+N*G+30*z,.5,S.cx+(N-1)*G*.42))/.02;vsDust('md',X-vsR(0,N-1)*G,Math.min(v,150),dt)}},
 {T:14,cat:'ste_ozk',who:'Степан на ТМС-65',say:'Реактивный душ. Держите хвосты!',d(t,L,dt){const S=vsS;if(L!==2)return;const z=S.z,xm=S.W*(S.mob?.48:S.W<900?.74:.69),X=s=>vsStay(s,-95*z,xm,S.W+95*z,3.3,10,13.4),x=X(t),v=(X(t+.01)-X(t-.01))/.02,y=vsY('tmh'),on=vsE.io(vsE.c((t-4.5)/.7))*(1-vsE.io(vsE.c((t-8.5)/.7))),sp=vsE.io(vsE.c((t-3.4)/1.1))*(1-vsE.io(vsE.c((t-8.6)/1.2))),fr=Math.round(15+15*Math.sin((t-4.2)*1.75)*vsE.io(vsE.c((t-4)/.8))*(1-vsE.io(vsE.c((t-8.4)/.8)))),[nx,ny]=vsAt('tmt',fr,0,x,y),[ex,ey]=vsAt('tmt',fr,1,x,y),dl=Math.hypot(ex-nx,ey-ny)||1,ux=(ex-nx)/dl,uy=(ey-ny)/dl+.16,ln=dl/(82*z);
   /* коты под струёй: наклонились и держатся */
   [['c_ol',-134,.30,3],['c_os',-170,.50,-3],['c_rl',-206,.70,1]].forEach(([n,o,lag,d],i)=>{if(S.mob&&i>1)return;const cx=X(t-lag)+(S.mob?o+22:o)*z,mv=Math.abs(X(t-lag+.02)-X(t-lag-.02))/.04;let f=mv>12?vsStep(cx,34):0,up=0,q=0;if(on>.3){f=16+Math.floor(t*13+i*1.7)%3;q=-Math.round(on*2+Math.sin(t*21+i)*.8)}for(let j=0;j<2;j++)up=Math.max(up,vsHop(t-9.2-i*.14-j*.42,8,.36));vsCat(n,cx+q*z,f,up,d);if(t>9&&t<10.4)for(let j=0;j<3;j++){const g=(t-9-j*.25-i*.1)/.7;if(g>0&&g<1){const a=Math.sin(g*Math.PI),X1=cx+[-15,14,2][j]*z,Y1=S.gy-[40,52,66][j]*z;vsPx(X1-2*z*a,Y1,1+4*a,1,'#FFFFFF',a);vsPx(X1,Y1-2*z*a,1,1+4*a,'#FFFFFF',a)}}});
   vsShadow(x,132);vsLamps('tmh',x,y,1);vsSpr('tmh',vsCar('tmh',1.8,x),x,y);
   const sh=Math.round(on*Math.sin(t*90)*.6)*z;vsSpr('tmt',fr,x+sh,y);vsDust('md',x-60*z,v,dt);
   if(sp>.02){vsGlow(nx-2*z,ny,13*z,'255,150,70',.75*sp,1);vsGlow(nx,ny,6*z,'255,236,190',.8*sp,1);if(on<.6)for(let i=vsN('sm',22*sp,dt);i>0;i--)vsSmoke(nx-4*z,ny,{vx:ux*90,vy:-12,r:3*z,dr:12,a:.2,l:1.2})}
   if(on>.02){for(let i=vsN('st',150*on,dt);i>0;i--){const s=vsR(430,560)*(S.mob?.62:1)*ln;vsAdd({x:nx+ux*vsR(2,12)*z,y:ny+vsR(-2,2)*z,vx:ux*s+vsR(-16,16),vy:uy*s+vsR(-26,26),k:1.2,r:3.4*z,dr:(S.mob?22:38),l:vsR(.8,1.25),a:.27,c:i%3?'214,232,255':'244,250,255',up:40})}
    for(let i=vsN('sd',90*on,dt);i>0;i--){const s=vsR(400,560)*(S.mob?.62:1)*ln;vsAdd({x:nx+ux*10*z,y:ny,vx:ux*s,vy:uy*s+vsR(-46,46),g:150,k:.7,px:vsR(.8,1.6),c:i%2?'#DDF0FF':'#9CCBF5',l:vsR(.6,1.1),a:.9,fl:1})}
    for(let i=vsN('sc',16*on,dt);i>0;i--)vsSmoke(nx+ux*vsR(80,130)*z,S.gy-vsR(0,30)*z,{vx:-vsR(10,50),vy:-vsR(8,30),r:8*z,dr:24,l:2.2,a:.15,c:'206,222,248',up:4});vsGlow(nx+ux*50*z,ny+uy*40*z,60*z,'200,225,255',.12*on,1,22*z)}}},
 {T:14,cat:'lat_ozk',who:'Латиша, химик-разведчик',say:'Идём по приборам, за флажки не ходим',d(t,L,dt){const S=vsS;if(L!==2)return;const z=S.z,T=14,G=44*z,X=s=>vsPass(s,T,-24*z,S.W+3*G+20*z,.66,S.cx+G*.9),x=X(t),out=vsE.io(vsE.c((T-.15-t)/.5));
   /* последний кот ставит флажки: подпрыгнул — воткнул — полотнище развернулось */
   const F=S.mob?[.10,.34,.58]:[-.10,.02,.14,.26].map(o=>.5+o);let up=0;F.forEach((o,i)=>{const fx=S.W*o,k=S.ev['F'+i];if(k==null&&x-2*G-10*z>fx)S.ev['F'+i]=t;const a=S.ev['F'+i]==null?-1:t-S.ev['F'+i];if(a>=0){if(vsOnce('Fd'+i))for(let j=0;j<5;j++)vsSmoke(fx,S.gy+3*z,{vx:vsR(-26,26),vy:-vsR(4,16),r:2*z,dr:8,l:.7,a:.26,c:'150,146,160'});up=Math.max(up,vsHop(a+.16,7,.36));vsFlag(fx,S.gy+4*z,vsE.sp(vsE.c(a/.75))*out,t+i,['#FFD23C','#E3A91E'],24)}});
   vsCat('c_os',x-2*G,vsStep(x-2*G,30),up,3);vsCat('c_rl',x-G,vsStep(x-G+9*z,30),0,-3);const f=vsStep(x,30),b=Math.abs(Math.sin(f/12*2*Math.PI))*3;vsCat('c_ol',x,f,0,1);
   const hx=x+15*z,hy=S.gy-(20+b)*z;for(let i=0;i<8;i++)vsPx(hx+i*z,hy-Math.round(i*.4)*z,1,1,'#9AA2AE',1);vsPx(hx+7*z,hy-8*z,10,7,'#4B535F',1);vsPx(hx+8*z,hy-7*z,8,4,'#7DF0A0',.72+.28*Math.sin(t*8));vsPx(hx+(9+((t*5|0)%5))*z,hy-6*z,1,2,'#1E5B36',1);vsGlow(hx+12*z,hy-5*z,13*z,'125,240,160',.22+.08*Math.sin(t*8),1);
   const c=S.c;c.strokeStyle='#8DF5AE';c.lineWidth=Math.max(1,1.2*S.M);for(let i=0;i<3;i++){const k=(t*.75+i/3)%1;c.globalAlpha=Math.sin(Math.PI*k)*.62*S.a;c.beginPath();c.arc((hx+16*z)*S.q,(hy-5*z)*S.q,(5+k*30)*z*S.q,-.62,.62);c.stroke()}c.globalAlpha=1}},
 {T:12.4,cat:'lat_rz',who:'Латиша, дежурная по роте',say:'АРС-14 моет дорогу, коты моют лапы',d(t,L,dt){const S=vsS;if(L!==2)return;const z=S.z,T=12.4,X=s=>vsPass(s,T,-85*z,S.W+230*z,.60,S.cx+30*z),x=X(t),v=(X(t+.01)-X(t-.01))/.02,y=vsY('ars'),[nx,ny]=vsAt('ars',0,2,x,y),c=S.c;
   /* мокрый след тянется за машиной и сохнет */
   const wl=230*z,g=c.createLinearGradient((nx-wl)*S.q,0,nx*S.q,0);g.addColorStop(0,'rgba(140,186,236,0)');g.addColorStop(.75,'rgba(150,196,244,.26)');g.addColorStop(1,'rgba(170,212,255,.32)');c.globalAlpha=S.a;c.fillStyle=g;c.fillRect((nx-wl)*S.q,(S.gy-1*z)*S.q,wl*S.q,6*z*S.q);c.globalAlpha=1;
   /* коты прыгают по лужам */
   [['c_os',-64,2],['c_rs',-102,-2],['c_ol',-138,4]].forEach(([n,o,d],i)=>{const cx=nx+o*z,T1=.62,p=t+i*.21,u=(p%T1)/T1,h=u<.72?vsHop(u,10,.72):0,f=u<.72?0:vsDuck((u-.72)*T1,.28*T1);vsCat(n,cx,f,h,d);const k='w'+i+Math.floor(p/T1);if(u>.72&&cx>-20&&cx<S.W+20&&vsOnce(k))for(let j=0;j<9;j++)vsAdd({x:cx+vsR(-9,9)*z,y:S.gy+d*z,vx:v*.4+vsR(-70,70),vy:-vsR(40,120),g:330,px:vsR(.9,1.7),c:j%2?'#DDF0FF':'#93C6F4',l:.7,a:.95,fl:1})});
   vsShadow(x,122);vsLamps('ars',x,y,1);vsSpr('ars',vsCar('ars',1.63,x),x,y);
   if(nx>-60&&nx<S.W+90*z){for(let i=vsN('aw',300,dt);i>0;i--){const s=vsR(-1,1);vsAdd({x:nx-vsR(0,1)*v*dt+s*3*z,y:ny+vsR(-1,1)*z,vx:v*.45-vsR(20,64)*z,vy:-vsR(4,34)*z+Math.abs(s)*8*z,g:105*z,px:vsR(.9,1.9),c:i%3?'#CBE8FF':'#8CC4F6',l:1.3,a:.95,fl:1,up:40})}
    for(let i=vsN('am',26,dt);i>0;i--)vsAdd({x:nx-vsR(16,56)*z,y:S.gy-vsR(0,8),vx:v*.4,vy:-vsR(6,20),k:1,r:5*z,dr:15,l:1,a:.13,c:'198,224,252',up:8})}}}]};

/* ---------- кадр ---------- */
function vsDraw(dt){const S=vsS,A=S.act;
 if(S.br==='vks'){vsSky('sky_v',1480,S.mob?.60:.76);vsCl('cl_a',138,7);if(A)A.d(S.t,0,dt);vsParts(0,dt);vsCl('cl_b',140,17);vsParts(1,dt);if(A)A.d(S.t,1,dt);vsCl('cl_c',88,38)}
 else{vsSky('sky_r',1330,S.mob?.89:S.W<900?.95:.74);if(A)A.d(S.t,2,dt);vsParts(2,dt)}
 if(S.p.length)S.p=S.p.filter(p=>p.t<p.l)}
function vsReady(){return !!vsS.br&&VSN[vsS.br].every(k=>vsM[k]&&vsM[k].ok)}
/* рисуем на каждый кадр экрана: пропуски и делают движение рваным. Не успеваем — уменьшаем размер холста, а не частоту */
function vsTick(now){const S=vsS;S.raf=0;if(!S.on)return;S.raf=requestAnimationFrame(vsTick);const dt=Math.min(.05,Math.max(0,(now-S.last)/1000));S.last=now;if(!vsSize())return;S.T+=dt;
 if(S.act){S.t+=dt;if(S.skip)S.a=Math.max(0,S.a-dt*5);if(!S.bye&&S.t>S.act.T-.9){S.bye=1;vcBye()}if(S.t>=S.act.T||S.skip&&S.a<=0){S.act=null;S.gap=S.skip?.12:.7;S.skip=0}}
 else if(vsReady()){S.gap-=dt;if(S.gap<=0)vsNext()}
 const t0=performance.now();vsDraw(dt);S.cost=S.cost*.94+(performance.now()-t0)*.06;if(++S.n>90&&S.cost>7&&S.low>.5){S.low*=.72;S.n=0;S.cost=3}}
function vsNext(){const S=vsS,L=VSA[S.br];S.act=L[S.i[S.br]++%L.length];S.t=0;S.a=1;S.bye=0;S.skip=0;S.ev={};S.v={};S.py=null;vcShow(S.act);const n=L[S.i[S.br]%L.length];new Image().src=VC[n.cat]}
/* без анимации: один спокойный кадр */
function vsStill(){const S=vsS;if(!S.cv||!S.cv.isConnected||!vsSize())return;S.a=1;S.act=VSA[S.br][0];S.t=S.br==='vks'?2.4:4.2;S.p=[];S.ev={};S.v={};vsDraw(0);S.p=[]}
function vsPlay(){const S=vsS;if(!S)return;const go=!!(S.cv&&S.cv.isConnected&&S.vis&&!document.hidden&&!S.stop);if(go&&!S.on){S.on=1;S.last=performance.now();S.raf=requestAnimationFrame(vsTick)}else if(!go&&S.on){S.on=0;cancelAnimationFrame(S.raf)}}
function vucVideo(){const h=$('.vk-hero');if(!h||!vsS)return;/* первая отрисовка может случиться раньше, чем загрузится эта часть: тогда запуск в конце файла */const S=vsS;h.classList.add('has-vid');
 if(!S.cv){S.cv=document.createElement('canvas');S.cv.className='vk-vid vk-cv';S.cv.setAttribute('aria-hidden','true')}
 S.stop=vucCalm();const nw=S.cv.parentNode!==h;if(nw)h.prepend(S.cv);
 if(S.br!==vucBr()||nw){S.br=vucBr();S.act=null;S.p=[];S.gap=.35;S.cv.dataset.br=S.br;const b=$('.vk-cats',h);if(b)b.replaceChildren();vsBg(S.br);if(vsSize()){S.a=1;vsDraw(0)}}
 if(S.stop){vsStill();vcShow(VSA[S.br][0]);return}
 if(S.io)S.io.disconnect();S.io=new IntersectionObserver(es=>{S.vis=es[es.length-1].isIntersecting;vsPlay()},{threshold:.01});S.io.observe(h);S.vis=true;vsPlay()}
document.addEventListener('visibilitychange',vsPlay);addEventListener('resize',()=>{if(vsS.stop&&vsS.cv&&vsS.cv.isConnected)vsStill()});
{const _r=route;route=function(){const v=_r.apply(this,arguments);vsPlay();return v}}

/* ---------- кот к номеру: выглядывает снизу вместе с техникой, прячется, когда она уехала; нажатие — следующий номер ---------- */
function vcShow(A){const b=$('.vk-hero .vk-cats');if(!b)return;const im=new Image();im.className='vk-px';im.alt=A.who;im.src=VC[A.cat];const go=()=>{if(!b.isConnected||vsS.act!==A)return;const f=document.createElement('figure');f.className='vc '+A.cat.slice(0,3);f.innerHTML=`<div class="bub"><b>${A.who}</b>${A.say}</div><div class="vc-i"></div>`;$('.vc-i',f).append(im);b.replaceChildren(f)};im.decode?im.decode().then(go,go):im.onload=go}
function vcBye(){const f=$('.vk-cats .vc');if(f)f.classList.add('out')}
/* вздрогнул от пуска или взрыва */
function vcHop(){const f=$('.vk-cats .vc:not(.out) .vc-i');if(f&&f.animate&&!vsS.stop)f.animate([{transform:'none'},{transform:'translateY(-9px)',easing:'ease-in'},{transform:'none'}],{duration:300,easing:'ease-out'})}
document.addEventListener('click',e=>{if(!e.target.closest('.vk-cats .vc')||vsS.stop||!vsS.act||vsS.skip)return;vsS.skip=1;vsS.bye=1;vcBye()});
if($('.vk-hero'))vucVideo();
