/* ===================== сцена военки =====================
   Отдельный файл: грузится после содержимого страницы и только на нормальном интернете (кто и когда — vsWant() в 39-vuc-branch.js).
   Фон рисуется кодом, картинки качаются под текущий номер. Запуск: VSC.play(блок, 'rhbz'|'vks'), стоп: VSC.stop().
   Координаты в CSS-пикселях, S.q — пикселей холста в одном CSS-пикселе, S.z — размер одного пикселя спрайта на экране.
   FR: [ширина кадра, высота, кадров, кадров в строке]; PT — точки кадра от его середины (фары, сопла), посчитаны по той же модели, что и спрайт. */
(function(){
const IM={ars:'/img/vk_ars.f797df.webp',tmh:'/img/vk_tmh.56a904.webp',tmt:'/img/vk_tmt.b0d766.webp',toh:'/img/vk_toh.3a23f4.webp',tol:'/img/vk_tol.65ec11.webp',jet:'/img/vk_jet1.e17ebf.webp',uav:'/img/vk_uav1.436ab1.webp',ol:'/img/vk_c_ol.48127f.webp',os:'/img/vk_c_os.2dc325.webp',pl:'/img/vk_c_pl.732d5d.webp',ps:'/img/vk_c_ps.7a86ba.webp'};
const CT=[66,84,19,10],FR={ars:[148,75,6,6],tmh:[160,88,6,6],tmt:[160,88,31,8],toh:[129,109,6,6],tol:[129,109,21,7],jet:[136,39,1,1],uav:[65,24,1,1],ol:CT,os:CT,pl:CT,ps:CT};
const PT={"ars":[[51.5,11.3,60.3,11,-55.4,17.8,0,28.9]],"tmh":[[55.2,12.4,64.2,12.1,0,33.6]],"toh":[[37.8,21.2,50.7,20.5,0,38]],"tmt":[[-62,-2.8,-144.6,-2.8],[-62.5,-2.8,-145.2,-2.8],[-62.9,-2.8,-145.6,-2.8],[-63.2,-2.8,-145.8,-2.8],[-63.5,-2.8,-145.8,-2.8],[-63.8,-2.8,-145.6,-2.8],[-64,-2.8,-145.3,-2.8],[-64.1,-2.8,-144.8,-2.8],[-64.3,-2.8,-144.1,-2.7],[-64.3,-2.8,-143.2,-2.7],[-64.3,-2.8,-142.2,-2.7],[-64.3,-2.8,-141,-2.7],[-64.2,-2.7,-139.7,-2.7],[-64.1,-2.7,-138.2,-2.7],[-63.9,-2.7,-136.6,-2.7],[-63.7,-2.7,-134.8,-2.7],[-63.4,-2.7,-132.9,-2.6],[-63.1,-2.7,-130.8,-2.6],[-62.8,-2.7,-128.6,-2.6],[-62.4,-2.7,-126.3,-2.6],[-61.9,-2.7,-123.9,-2.6],[-61.4,-2.7,-121.3,-2.6],[-60.9,-2.7,-118.6,-2.6],[-60.3,-2.7,-115.9,-2.6],[-59.7,-2.7,-113,-2.6],[-59.1,-2.7,-110,-2.6],[-58.4,-2.7,-106.9,-2.6],[-57.7,-2.7,-103.8,-2.5],[-56.9,-2.7,-100.5,-2.5],[-56.1,-2.7,-97.2,-2.5],[-55.3,-2.7,-93.8,-2.5]],"tol":[[27.7,-11.9,33.2,-6.1,30.5,-0.4,-28.2,-5,103.6,-5.4],[27.2,-13.2,32.9,-7.4,30.2,-1.8,-28.5,-4.8,103.2,-8.6],[26.7,-14.5,32.5,-8.7,30,-3.1,-28.8,-4.6,102.8,-11.7],[26.2,-15.8,32.1,-9.9,29.7,-4.4,-29,-4.3,102.3,-14.8],[25.7,-17,31.7,-11.2,29.4,-5.6,-29.3,-4.1,101.7,-17.9],[25.1,-18.3,31.3,-12.5,29.1,-6.9,-29.6,-3.8,101.1,-21],[24.5,-19.5,30.8,-13.7,28.7,-8.2,-29.8,-3.5,100.4,-24],[23.9,-20.8,30.3,-14.9,28.4,-9.5,-30.1,-3.3,99.7,-27.1],[23.3,-22,29.8,-16.2,28,-10.7,-30.3,-3,98.9,-30.1],[22.7,-23.2,29.3,-17.4,27.5,-11.9,-30.5,-2.7,98,-33.1],[22,-24.3,28.7,-18.6,27.1,-13.2,-30.8,-2.4,97,-36],[21.3,-25.5,28.1,-19.7,26.6,-14.4,-31,-2.1,96,-39],[20.5,-26.6,27.5,-20.9,26.1,-15.6,-31.2,-1.8,95,-41.9],[19.8,-27.8,26.9,-22,25.6,-16.8,-31.4,-1.5,93.8,-44.7],[19,-28.8,26.2,-23.2,25,-17.9,-31.7,-1.2,92.6,-47.6],[18.2,-29.9,25.6,-24.3,24.5,-19.1,-31.9,-0.9,91.4,-50.4],[17.4,-31,24.9,-25.3,23.9,-20.2,-32.1,-0.6,90.1,-53.2],[16.6,-32,24.1,-26.4,23.2,-21.4,-32.3,-0.2,88.7,-55.9],[15.7,-33,23.4,-27.5,22.6,-22.5,-32.4,0.1,87.3,-58.6],[14.9,-34,22.6,-28.5,21.9,-23.6,-32.6,0.4,85.8,-61.3],[14,-35,21.8,-29.5,21.2,-24.7,-32.8,0.8,84.3,-63.9]]};
const M={};
/* на телефонах рисуем процессором: видеочипы части телефонов портят промежуточные картинки. Ширина кратна 16, чтобы строки в памяти не съезжали */
const OPT=matchMedia('(pointer:coarse)').matches?{willReadFrequently:true}:{};
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',OPT)]}
/* картинку держим раскодированной и проверяем, что в каждом кадре что-то нарисовано; битую качаем заново */
function img(k){const r=M[k]||(M[k]={im:null,n:0});if(!r.n)load(k,r);return r.im}
function full(k,b){const[w,h,n,C]=FR[k];if(b.width!==w*C)return false;const[c,g]=mk(C*8,Math.ceil(n/C)*8);g.drawImage(b,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height).data;for(let f=0;f<n;f++){let a=0;for(let y=0;y<8;y++)for(let x=0;x<8;x++)a+=d[((Math.floor(f/C)*8+y)*c.width+f%C*8+x)*4+3];if(!a)return false}return true}
async function load(k,r){r.n++;let b=null;try{let q=window.caches&&r.n<2?await caches.match(IM[k]).catch(()=>null):null;if(!q){if(S.off){r.n=9;throw 0}q=await fetch(IM[k],r.n>1?{cache:'reload'}:{})}if(!q.ok)throw 0;const f=await q.blob();if(window.createImageBitmap)b=await createImageBitmap(f);else{b=new Image();b.src=URL.createObjectURL(f);await b.decode()}if(!full(k,b))b=null}catch{b=null}
 if(b){r.im=b;if(S.still)still()}else if(r.n<6)setTimeout(()=>load(k,r),600*2**r.n)}
const S={cv:null,c:null,cap:null,br:'',W:0,H:0,q:1,M:2,z:2,T:0,on:0,raf:0,last:0,act:null,t:0,gap:.3,i:0,p:[],vis:true,still:false,low:1,cost:3,n:0,ev:{},v:{},a:1};
const cl=x=>x<0?0:x>1?1:x,out=x=>1-(1-x)*(1-x),io=x=>x*x*x*(x*(6*x-15)+10),st=(t,a,d)=>io(cl((t-a)/d)),
 /* пружина: выскочил, чуть качнулся и встал */sp=x=>x<=0?0:x>=1?1:1-Math.exp(-6*x)*Math.cos(9.5*x)*(1-x),
 rnd=(a,b)=>a+Math.random()*(b-a),once=k=>S.ev[k]?false:(S.ev[k]=1,true);
/* приехал, постоял, уехал */
const stay=(t,x0,x,x1,t1,t2,t3)=>t<t1?x0+(x-x0)*out(t/t1):t<t2?x:x+(x1-x)*Math.pow(cl((t-t2)/(t3-t2)),2);
/* сколько частиц выпустить за кадр при потоке n в секунду: не зависит от частоты экрана */
function flow(k,n,dt){const v=(S.v[k]||0)+n*dt,m=Math.floor(v);S.v[k]=v-m;return m}
const vel=(X,t)=>(X(t+.01)-X(t-.01))/.02;

/* ---------- размер и фон ---------- */
function size(){const cv=S.cv,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return false;const d=Math.max(1,window.devicePixelRatio||1),q=(d>=2.6?d*2/3:d)*S.low;if(S.W===W&&S.H===H&&S.q===q&&S.lb===S.br)return true;
 Object.assign(S,{W,H,q,lb:S.br,mob:W<520,M:Math.max(1,Math.min(Math.round(H/150*q),Math.floor(W/286*q)))});S.z=S.M/q;S.gy=H-Math.round(H*.13);cv.width=Math.ceil(W*q/16)*16;cv.height=Math.round(H*q);S.c=cv.getContext('2d',{alpha:false,...OPT});S.puff={};S.bg=back();return true}
function rng(s){return()=>(s=Math.imul(s^s>>>15,2246822519)+2654435769|0,((s^s>>>13)>>>0)/4294967296)}
function back(){const w=S.cv.width,h=S.cv.height,[c,g]=mk(w,h),q=S.q,gy=S.gy*q,r=rng(7),G=(st,y0,y1)=>{const l=g.createLinearGradient(0,y0,0,y1);st.forEach((x,i)=>l.addColorStop(i/(st.length-1),x));return l},V=S.br==='vks';
 g.fillStyle=G(V?['#2C3C82','#5A5CA8','#A779AE','#F2A98E','#FFD79C']:['#0E1230','#1D2148','#38315F','#6A4668'],0,gy);g.fillRect(0,0,w,h);
 const glow=(x,y,R,col,a)=>{const l=g.createRadialGradient(x,y,0,x,y,R);l.addColorStop(0,`rgba(${col},${a})`);l.addColorStop(1,`rgba(${col},0)`);g.fillStyle=l;g.fillRect(x-R,y-R,2*R,2*R)};
 const hill=(y,A,k,p,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=4)g.lineTo(x,y-A*(.5+.5*Math.sin(x/q*k+p))-A*.35*Math.sin(x/q*k*2.3+p*2));g.lineTo(w,h);g.fill()};
 if(V){glow(w*.80,gy-6*q,150*q,'255,226,160',.85);g.fillStyle='#FFF3CF';g.beginPath();g.arc(w*.80,gy-13*q,13*q,0,7);g.fill();hill(gy-8*q,16*q,.011,1,'#8B6A9C');hill(gy-2*q,9*q,.021,4,'#5E5288');
  /* вышка и ангар */const u=q*Math.max(1,S.H/190);g.fillStyle='#3A3A66';g.fillRect(w*.07,gy-46*u,9*u,46*u);g.beginPath();g.moveTo(w*.07-7*u,gy-60*u);g.lineTo(w*.07+16*u,gy-60*u);g.lineTo(w*.07+12*u,gy-45*u);g.lineTo(w*.07-3*u,gy-45*u);g.fill();g.fillStyle='#FFDF9A';g.fillRect(w*.07-3.4*u,gy-57*u,16*u,6*u);g.fillStyle='#3A3A66';g.beginPath();g.arc(w*.07+44*u,gy,23*u,Math.PI,0);g.fill();g.fillStyle='#524E80';g.fillRect(w*.07+30*u,gy-13*u,28*u,13*u);
  g.fillStyle=G(['#4B4A6E','#2B2C4A'],gy,h);g.fillRect(0,gy,w,h-gy);g.fillStyle='rgba(255,220,170,.35)';g.fillRect(0,gy,w,1.5*q);g.fillStyle='rgba(255,246,226,.55)';for(let x=8*q;x<w;x+=46*q)g.fillRect(x,gy+(h-gy)*.62,24*q,2*q);for(let x=20*q;x<w;x+=70*q){glow(x,gy+1*q,8*q,'120,200,255',.7);g.fillStyle='#CFEFFF';g.fillRect(x-q,gy,2*q,2*q)}}
 else{for(let i=0;i<70;i++){const x=r()*w,y=Math.pow(r(),1.3)*gy*.8,a=.25+.6*r(),z=r()>.88?2:1.1;g.fillStyle=`rgba(255,246,226,${a})`;g.fillRect(x,y,z*q,z*q)}
  const mx=w*.075,my=h*.36,R=12*q;glow(mx,my,60*q,'255,236,196',.35);g.fillStyle='#FFF0C9';g.beginPath();g.arc(mx,my,R,0,7);g.fill();g.fillStyle='#EAD6A6';[[-3,-3,3],[4,2,2.2],[-1,5,1.8]].forEach(k=>{g.beginPath();g.arc(mx+k[0]*q,my+k[1]*q,k[2]*q,0,7);g.fill()});
  hill(gy-14*q,20*q,.0095,2,'#352E57');hill(gy-4*q,12*q,.017,5,'#25233F');
  /* ёлки по краю */g.fillStyle='#1B1B31';for(let x=-6*q;x<w;x+=(9+r()*15)*q){const e=(9+r()*13)*q;g.beginPath();g.moveTo(x,gy);g.lineTo(x+e*.32,gy-e);g.lineTo(x+e*.64,gy);g.fill()}
  g.fillStyle=G(['#39394A','#23232F'],gy,h);g.fillRect(0,gy,w,h-gy);g.fillStyle='rgba(200,196,220,.22)';g.fillRect(0,gy,w,1.5*q);for(let i=0;i<46;i++){g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.16)';g.fillRect(r()*w,gy+(.15+.8*r())*(h-gy),(3+r()*14)*q,1.4*q)}}
 return c}
/* облака заката: полосы мягких пятен, медленно плывут */
function clouds(){if(S.br!=='vks')return;const W=S.W+260;[[.10,.17,5,.5],[.52,.30,8,.42],[.80,.10,4,.36],[.30,.42,10,.34]].forEach(([p,y,v,a],i)=>{const x=((p*W+S.T*v)%W)-130,Y=y*S.H;for(let j=0;j<9;j++){const u=(j-4)/4,b=1+i%3*.15;glow(x+u*56*b,Y-(1-u*u)*5*(j%2?1.5:.5),(30-15*u*u)*b,i%2?'255,214,196':'255,238,226',a*(1-.5*u*u),0,(11-5*u*u)*b)}})}

/* ---------- кисти ---------- */
/* кадр спрайта серединой в (x, y); rot — поворот, k — масштаб */
function spr(n,fr,x,y,rot,k){const i=img(n);if(!i||S.a<=0)return;const[w,h,,C]=FR[n],m=S.M*(k||1),c=S.c;c.imageSmoothingEnabled=!!rot;c.globalAlpha=S.a*(S.al==null?1:S.al);if(rot||k){c.save();c.translate(x*S.q,y*S.q);c.rotate(rot||0);c.drawImage(i,fr%C*w,Math.floor(fr/C)*h,w,h,-w*m/2,-h*m/2,w*m,h*m);c.restore()}else c.drawImage(i,fr%C*w,Math.floor(fr/C)*h,w,h,Math.round(x*S.q-w*m/2),Math.round(y*S.q-h*m/2),w*m,h*m);c.globalAlpha=1;c.imageSmoothingEnabled=true}
function at(n,fr,i,x,y){const p=PT[n][fr]||PT[n][0];return[x+p[2*i]*S.z,y+p[2*i+1]*S.z]}
function px(x,y,w,h,col,a){const c=S.c;c.globalAlpha=(a==null?1:a)*S.a;c.fillStyle=col;c.fillRect(Math.round(x*S.q),Math.round(y*S.q),Math.max(1,Math.round(w*S.M)),Math.max(1,Math.round(h*S.M)));c.globalAlpha=1}
function tex(col){let p=S.puff[col];if(!p){const[pc,g]=mk(64,64);p=S.puff[col]=pc;const d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,`rgba(${col},1)`);d.addColorStop(.3,`rgba(${col},.68)`);d.addColorStop(.62,`rgba(${col},.22)`);d.addColorStop(1,`rgba(${col},0)`);g.fillStyle=d;g.fillRect(0,0,64,64)}return p}
/* мягкое пятно; ry — если нужно сплющить (свет на земле) */
function glow(x,y,r,col,a,add,ry){const c=S.c;if(a<=.004||r<=0)return;ry=ry||r;c.globalAlpha=Math.min(1,a)*S.a;if(add)c.globalCompositeOperation='lighter';c.drawImage(tex(col),(x-r)*S.q,(y-ry)*S.q,2*r*S.q,2*ry*S.q);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
function add(o){if(S.p.length<420)S.p.push({vx:0,vy:0,g:0,k:0,dr:0,t:0,l:1,a:.5,r:4,...o})}
function parts(dt){const z3=S.gy+4*S.z,sa=S.a;S.a=1;for(const p of S.p){p.t+=dt;if(p.t<0)continue;if(p.k){const f=Math.exp(-p.k*dt);p.vx*=f;p.vy*=f}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.fl&&p.y>z3)p.t=p.l;
  /* капля стукнулась о зонтик и отскочила */if(p.um&&S.um){const u=S.um,dx=p.x-u[0],dy=p.y-u[1];if(dy<2&&dx*dx/(u[2]*u[2])+dy*dy/(u[3]*u[3])<1){p.um=0;p.vy=-rnd(20,60);p.vx=dx*2.2+rnd(-20,20);p.t=Math.max(p.t,p.l-.45)}}
  const u=p.t/p.l;if(u>=1)continue;const a=p.a*(1-u*u)*Math.min(1,p.t*(p.up||16));if(p.ht)heart(p.x+Math.sin(p.t*5+p.ph)*3,p.y,a);else if(p.px)px(p.x,p.y,p.px,p.px,p.c,a);else glow(p.x,p.y,p.r+p.dr*Math.sqrt(p.t),p.c,a*(1-u*.35),p.add)}S.a=sa;if(S.p.length)S.p=S.p.filter(p=>p.t<p.l)}
function heart(x,y,a){const z=S.z;['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'].forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='X')px(x+(i-3.5)*z,y+j*z,1,1,j<2&&i<3&&i>0?'#FFB3BE':'#F0506A',a)})}
const love=(x,y,n)=>{for(let i=0;i<n;i++)add({x:x+rnd(-12,12)*S.z,y:y-rnd(0,8)*S.z,vy:-rnd(16,26),l:rnd(1.3,1.9),t:-i*.18,a:1,ht:1,ph:i*2,up:8})};
function shade(x,y,w,a){const c=S.c;if(a<=0)return;c.globalAlpha=a*S.a;c.fillStyle='#04060C';c.beginPath();c.ellipse(x*S.q,y*S.q,w*S.z*.5*S.q,3*S.z*S.q,0,0,7);c.fill();c.globalAlpha=1}
/* луч фары: конус с мягкими краями, рисуется один раз */
function cone(){if(S.cone)return S.cone;const w=208,h=100,[c,g]=mk(w,h),d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=(y+.5-h/2)/(h/2),b=.07+.62*u,a=Math.exp(-Math.pow(v/b,2)*2.4)*Math.pow(1-u,1.4)*Math.min(1,.16/(.10+u)),i=(y*w+x)*4;d.data[i]=255;d.data[i+1]=228;d.data[i+2]=168;d.data[i+3]=255*Math.min(1,a)}g.putImageData(d,0,0);return S.cone=c}
function lamps(n,x,y){const c=S.c,z=S.z,L=74*z;for(let i=1;i>=0;i--){const[lx,ly]=at(n,0,i,x,y);c.save();c.globalAlpha=(i?.30:.52)*S.a;c.globalCompositeOperation='lighter';c.translate(lx*S.q,ly*S.q);c.rotate(.10);c.drawImage(cone(),0,-L*.27*S.q,L*S.q,L*.54*S.q);c.restore();glow(lx,ly,8*z,'255,232,176',.75,1)}}
function dust(k,x,v,dt){const m=Math.min(1,Math.abs(v)/260);for(let i=flow(k,24*m,dt);i>0;i--)add({x:x+rnd(-7,7),y:S.gy-rnd(0,3),vx:-v*.10,vy:-rnd(5,14),r:3,dr:14,l:1.2,a:.16*m,c:'170,166,186'})}
const smoke=(x,y,o)=>add({x,y,r:4,dr:14,l:1.6,a:.3,c:'206,200,222',k:1.1,...o});
/* машина: колёса крутятся ровно на столько, на сколько она проехала */
const car=(step,x)=>((Math.floor(x/(step*S.z))%6)+6)%6,cy=n=>S.gy-PT[n][0][{ars:7,toh:5,tmh:5}[n]]*S.z;
/* кот на земле: f — кадр, up — высота прыжка, d — на сколько ближе к зрителю */
function cat(n,x,f,up,d){const z=S.z,y=S.gy+(d||0)*z;shade(x,y,30,.34-(up||0)*.012);spr(n,f,x,y-35*z-(up||0)*z)}
/* шаг зависит от пройденного пути, поэтому лапы не скользят */
const step=(x,l)=>((Math.floor(x/((l||32)*S.z)*12)%12)+12)%12;
/* кадр кота, который следует за X: идёт или стоит */
const walk=(X,t,x)=>Math.abs(vel(X,t))>10?step(x):0;
const hop=(t,h,T)=>{const u=t/(T||.40);return u<0||u>1?0:h*4*u*(1-u)};
const hops=(t,a,n,h)=>{let u=0;for(let j=0;j<n;j++)u=Math.max(u,hop(t-a-j*.44,h||8,.38));return u};

/* купол: рисуется один раз в сетке спрайтов; k — цвет */
function dome(k){S.dm=S.dm||{};if(S.dm[k])return S.dm[k];const w=74,h=66,[c,g]=mk(80,h),A=[['#E8743B','#F4EEE4'],['#4F8FD6','#F4EEE4'],['#D8434E','#F8E6E2']][k];
 for(let x=0;x<w;x++){const u=(x+.5-w/2)/(w/2),q=Math.asin(u)/Math.PI+.5,top=Math.round(29*(1-Math.sqrt(Math.max(0,1-u*u)))),s=Math.min(5,Math.floor(q*6)),bot=28-Math.round(3.5*Math.abs(Math.sin(q*6*Math.PI)));for(let y=top;y<=bot;y++){const e=y===top||y===bot||x<1||x>w-2;g.fillStyle=e?['#6B2F2A','#26426B','#6B1F2C'][k]:A[s%2];g.fillRect(x,y,1,1);if(!e){const sh=(y-top)/30*.30+(u<0?-u*.26:0);g.fillStyle=`rgba(70,30,80,${sh.toFixed(2)})`;g.fillRect(x,y,1,1)}}}
 if(k<2){g.fillStyle='rgba(244,238,228,.75)';[-34,-20,-7,7,20,34].forEach(a=>{for(let i=0;i<39;i++)g.fillRect(Math.round(w/2+a+(Math.sign(a)*5-a)*i/39),27+i,1,1)})}return S.dm[k]=c}
function domeAt(k,x,y,sx,sy,ang,ln){const c=S.c,m=S.M,h=ln?66:30;c.save();c.translate(x*S.q,y*S.q);c.rotate(ang||0);c.globalAlpha=S.a;c.imageSmoothingEnabled=false;c.drawImage(dome(k),0,0,74,h,-37*m*sx,0,74*m*sx,h*m*sy);c.restore();c.globalAlpha=1;c.imageSmoothingEnabled=true}
function oval(x,y,rx,ry,col,a){const c=S.c;c.globalAlpha=cl(a)*S.a;c.fillStyle=col;c.beginPath();c.ellipse(x*S.q,y*S.q,Math.max(.1,rx*S.q),Math.max(.1,ry*S.q),0,0,7);c.fill();c.globalAlpha=1}
/* рисунок буквами: одна буква — один пиксель спрайта */
function art(rows,pal){const w=rows[0].length,[c,g]=mk(w,rows.length);rows.forEach((r,y)=>{for(let x=0;x<w;x++)if(pal[r[x]]){g.fillStyle=pal[r[x]];g.fillRect(x,y,1,1)}});return c}
function blit(c,x,y,rot,k){const g=S.c,m=S.M*(k||1);g.save();g.translate(Math.round(x*S.q),Math.round(y*S.q));g.rotate(rot||0);g.globalAlpha=S.a;g.imageSmoothingEnabled=false;g.drawImage(c,-c.width*m/2,-c.height*m,c.width*m,c.height*m);g.restore();g.globalAlpha=1;g.imageSmoothingEnabled=true}
const POT=()=>S.pot||(S.pot=art(['...rRr...pPp....','..rRRRr.pPPPp...','..RRwRR.PPwPP...','..rRRRrgpPPPp...','...rRr.g.pPp....','.gG..g.g..g.gGg.','gGGGg.gg.g.gGGGg','.gGGGGgggggGGGg.','..gGGGGGGGGGGg..','...gGgGGGGgGg...','..kkkkkkkkkkkk..','..kTTTTTTTTtsk..','..kkkkkkkkkkkk..','...kTTTTTTtsk...','...kTTTTTTtsk...','....kTTTTTsk....','....kTTTTTsk....','....kkkkkkkk....'],{r:'#D9365B',R:'#F2557A',w:'#FFE9A8',p:'#E88BB4',P:'#F9B4D2',g:'#2F6B34',G:'#4F9E47',k:'#5B2A1E',T:'#D9733F',t:'#B9592D',s:'#8E4022'}));

/* ---------- салют ---------- */
const SHP={paw:()=>{const a=[];for(let i=0;i<26;i++){const k=i/26*2*Math.PI;a.push([.50*Math.cos(k),.34+.40*Math.sin(k)*(Math.sin(k)<0?.9:1)])}for(let i=0;i<9;i++){const k=i*2.4,r=.30*Math.sqrt(i/9);a.push([r*Math.cos(k),.36+r*Math.sin(k)])}[[-.72,-.12,.17],[-.29,-.55,.19],[.29,-.55,.19],[.72,-.12,.17]].forEach(q=>{for(let i=0;i<8;i++){const k=i/8*2*Math.PI;a.push([q[0]+q[2]*Math.cos(k),q[1]+q[2]*1.25*Math.sin(k)])}a.push([q[0],q[1]])});return a},
 fish:()=>{const a=[];for(let i=0;i<34;i++){const k=i/34*2*Math.PI;a.push([-.18+.74*Math.cos(k),.46*Math.sin(k)])}for(let i=0;i<=6;i++){const u=i/6;a.push([.56+.42*u,-.42*u],[.56+.42*u,.42*u],[.98-.10*Math.sin(u*Math.PI),-.42+.84*u])}a.push([-.62,-.12],[-.58,-.08],[-.62,-.06]);for(let i=0;i<5;i++)a.push([-.30+.06*Math.sin(i*.8),-.26+i*.13]);return a},
 heart:()=>{const a=[];for(let i=0;i<46;i++){const k=i/46*2*Math.PI;a.push([Math.pow(Math.sin(k),3)*.92,-(13*Math.cos(k)-5*Math.cos(2*k)-2*Math.cos(3*k)-Math.cos(4*k))/17])}return a}};
function salute(name,X,Y,R,g,col){if(g<0||g>2.6)return;const P=S.sh=S.sh||{},a=P[name]||(P[name]=SHP[name]()),e=1-Math.exp(-g*6.5),fa=cl((2.6-g)/1.2);if(g<.25)glow(X,Y,R*(.5+g*4),'255,250,230',1-g*4,1);glow(X,Y,R*1.7,col[2],.34*fa*fa,1);glow(X,S.gy+4,R*3,col[2],.20*fa,1,9);
 a.forEach((p,i)=>{const x=X+p[0]*R*e,y=Y+p[1]*R*e+g*g*3.4,tw=.62+.38*Math.sin(S.T*13+i*1.9);if(i%2)glow(x,y,4.4*S.z,col[2],.42*fa,1);px(x,y,1.5,1.5,g<.35?'#FFFFFF':col[i%2],fa*tw)});
 /* искры от центра */for(let i=0;i<14;i++){const k=i/14*2*Math.PI+.2,d=R*1.45*(1-Math.exp(-g*4));px(X+Math.cos(k)*d,Y+Math.sin(k)*d+g*g*9,1,1,col[1],cl(1-g/1.1))}}

/* ---------- кот из дыма: замкнутая линия через точки ---------- */
const FACE=[[0,.80],[.50,.74],[.86,.42],[.98,-.02],[.90,-.46],[.86,-.98],[.72,-1.04],[.40,-.72],[0,-.64],[-.40,-.72],[-.72,-1.04],[-.86,-.98],[-.90,-.46],[-.98,-.02],[-.86,.42],[-.50,.74],[0,.80]];
function path(){const R=Math.min(S.H*.30,S.W*.17),X=S.W*.5,Y=S.H*.40,pts=[],key=S.W+'|'+S.H;if(S.pt&&S.pt.key===key)return S.pt;const F=FACE.map(p=>[X+p[0]*R,Y+p[1]*R]),A=[[-150,F[0][1]+4],[X*.35,F[0][1]+2],...F,[X+(S.W-X)*.55,F[0][1]-6],[S.W+170,F[0][1]-34]],n=A.length;
 for(let i=0;i<n-1;i++){const p0=A[Math.max(0,i-1)],p1=A[i],p2=A[i+1],p3=A[Math.min(n-1,i+2)];for(let j=0;j<16;j++){const u=j/16,f=k=>.5*(2*p1[k]+(p2[k]-p0[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u*u+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*u*u*u);pts.push([f(0),f(1),i])}}
 let L=0;const len=[0];for(let i=1;i<pts.length;i++){L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);len.push(L)}const s0=len[pts.findIndex(p=>p[2]===2)],s1=len[pts.findIndex(p=>p[2]===2+FACE.length-1)];
 const at=s=>{s=Math.max(0,Math.min(L,s));let a=0,b=len.length-1;while(b-a>1){const m=a+b>>1;len[m]<=s?a=m:b=m}const u=(s-len[a])/((len[b]-len[a])||1);return[pts[a][0]+(pts[b][0]-pts[a][0])*u,pts[a][1]+(pts[b][1]-pts[a][1])*u]};
 return S.pt={key,R,X,Y,L,s0,s1,at}}

/* ---------- летающая миска ---------- */
function bowl(){if(S.bw)return S.bw;const w=96,h=56,[c,g]=mk(w,h),P=(x,y,q)=>{g.fillStyle=q;g.fillRect(x,y,1,1)},in2=(x,y,a,b,rx,ry)=>((x-a)/rx)**2+((y-b)/ry)**2<=1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+.5,Y=y+.5;let q=null;
  if(in2(X,Y,48,27,25,25)&&Y<30)q=in2(X,Y,48,27,23,23)?'rgba(150,235,255,.26)':'#BDEFFA';
  if(Y>=28&&Y<48){const u=(Y-28)/20,W=44-13*u;if(Math.abs(X-48)<W)q=Math.abs(X-48)>W-1.6||Y>46?'#4A1E2C':Y<31?'#F7A5A5':X<48-W*.55?'#A93347':X>48+W*.5?'#F0808A':'#D9505F'}
  if(in2(X,Y,48,29,46,4.6))q=in2(X,Y,48,28.4,43,3)?'#5B2434':Y<29?'#FFD9D2':'#C2606C';
  if(q)P(x,y,q)}
 /* рыбка на боку */['..XXXX...X','.XXXXXX.XX','XX.XXXXXXX','.XXXXXX.XX','..XXXX...X'].forEach((r,j)=>{for(let i=0;i<10;i++)if(r[i]==='X')P(43+i,37+j,'#FFF0E2')});
 return S.bw=c}
function alien(){return S.al2||(S.al2=art(['kk..........kk','kGk........kGk','kGGk......kGGk','kGGGkkkkkkGGGk','kGGGGGGGGGGGGk','kGGGGGGGGGGGGk','kGWWkGGGGWWkGk','kGWkkGGGGWkkGk','kGkkkGGGGkkkGk','kGGkGGppGGkGGk','kGGGGkGGkGGGGk','.kGGGGkkGGGGk.','..kkGGGGGGkk..','.kGGkGGGGkGGk.','kGGGkGGGGkGGGk'],{k:'#1C3A28',G:'#7FDB6A',W:'#FFFFFF',p:'#F29AB8'}))}

const ACT={rhbz:[
 {need:['ol','os','tmh','tmt'],T:13.6,say:'ТМС-65, реактивный душ. Держите хвосты!',d(t,dt){const z=S.z,xm=S.W*.5+(S.mob?56:60)*z,X=s=>stay(s,-95*z,xm,S.W+95*z,3.1,9.8,13.1),x=X(t),v=vel(X,t),y=cy('tmh'),on=st(t,4.3,.7)*(1-st(t,8.3,.7)),hot=st(t,3.2,1.1)*(1-st(t,8.4,1.2)),fr=Math.round(15+15*Math.sin((t-4)*1.75)*st(t,3.8,.8)*(1-st(t,8.2,.8))),[nx,ny]=at('tmt',fr,0,x,y),[ex,ey]=at('tmt',fr,1,x,y),dl=Math.hypot(ex-nx,ey-ny)||1,ux=(ex-nx)/dl,uy=(ey-ny)/dl+.16,ln=dl/(82*z),k=S.mob?.62:z/2;
   /* коты под струёй: наклонились и держатся */
   [['ol',-126,.30,3],['os',-160,.50,-3]].forEach(([n,o,lag,d],i)=>{const cx=X(t-lag)+o*z;let f=walk(X,t-lag,cx),q=0;if(on>.3){f=16+Math.floor(t*13+i*1.7)%3;q=-Math.round(on*2+Math.sin(t*21+i)*.8)}cat(n,cx+q*z,f,hops(t,9-i*-.14,2),d);
    /* чистые: блестят */if(t>8.9&&t<10.3)for(let j=0;j<3;j++){const g=(t-8.9-j*.25-i*.1)/.7;if(g>0&&g<1){const a=Math.sin(g*Math.PI),X1=cx+[-15,14,2][j]*z,Y1=S.gy-[40,52,66][j]*z;px(X1-2*z*a,Y1,1+4*a,1,'#FFFFFF',a);px(X1,Y1-2*z*a,1,1+4*a,'#FFFFFF',a)}}});
   shade(x,S.gy+.5*z,132,.46);lamps('tmh',x,y);spr('tmh',car(1.8,x),x,y);spr('tmt',fr,x+Math.round(on*Math.sin(t*90)*.6)*z,y);dust('md',x-60*z,v,dt);
   if(hot>.02){glow(nx-2*z,ny,13*z,'255,150,70',.75*hot,1);glow(nx,ny,6*z,'255,236,190',.8*hot,1);if(on<.6)for(let i=flow('sm',22*hot,dt);i>0;i--)smoke(nx-4*z,ny,{vx:ux*90,vy:-12,r:3*z,dr:12,a:.2,l:1.2})}
   if(on>.02){for(let i=flow('st',130*on,dt);i>0;i--){const s=rnd(430,560)*k*ln;add({x:nx+ux*rnd(2,12)*z,y:ny+rnd(-2,2)*z,vx:ux*s+rnd(-16,16),vy:uy*s+rnd(-26,26),k:1.2,r:3.4*z,dr:38*k,l:rnd(.8,1.25),a:.27,c:i%3?'214,232,255':'244,250,255',up:40})}
    for(let i=flow('sd',80*on,dt);i>0;i--){const s=rnd(400,560)*k*ln;add({x:nx+ux*10*z,y:ny,vx:ux*s,vy:uy*s+rnd(-46,46),g:150,k:.7,px:rnd(.8,1.6),c:i%2?'#DDF0FF':'#9CCBF5',l:rnd(.6,1.1),a:.9,fl:1})}
    for(let i=flow('sc',14*on,dt);i>0;i--)smoke(nx+ux*rnd(80,130)*z,S.gy-rnd(0,30)*z,{vx:-rnd(10,50),vy:-rnd(8,30),r:8*z,dr:22,l:2.1,a:.15,c:'206,222,248',up:4})}}},
 {need:['ol','os','toh','tol'],T:14.2,say:'ТОС на параде: лапка, рыбка, сердечко',d(t,dt){const z=S.z,xm=S.W*(S.mob?.46:.36),X=s=>stay(s,-85*z,xm,S.W+90*z,2.9,11,14),x=X(t),v=vel(X,t),y=cy('toh'),el=st(t,2.9,1.2)*(1-st(t,9.6,1.2)),fr=Math.round(el*20),SH=[4.6,5.9,7.2],FL=.85,N=['paw','fish','heart'],C=[['#FFE08A','#FFB347','255,190,96'],['#9BE7FF','#58B6FF','110,190,255'],['#FFB0C4','#FF5F86','255,110,146']],R=Math.min(S.H*.19,S.W*.105),BX=S.mob?[.24,.55,.84]:[.36,.62,.87];let kick=0;SH.forEach(s=>{const g=t-s;if(g>0&&g<.5)kick=Math.max(kick,Math.exp(-g*9)*Math.min(1,g*40))});
   SH.forEach((s,i)=>salute(N[i],S.W*BX[i],S.H*(.25+(i===1?.03:0)),R,t-s-FL,C[i]));
   [['os',-78,.25,3],['ol',-112,.45,-2]].forEach(([n,o,lag,d],i)=>{const cx=X(t-lag)+o*z;let up=0;SH.forEach(s=>up=Math.max(up,hops(t,s+FL+.1+i*.12,1,9)));cat(n,cx,walk(X,t-lag,cx),up,d)});
   shade(x,S.gy+.5*z,112,.46);lamps('toh',x,y);spr('toh',car(1.34,x),x-Math.round(kick)*z,y);spr('tol',fr,x-Math.round(kick*3)*z,y);dust('td',x-46*z,v,dt);
   SH.forEach((s,i)=>{const g=t-s;if(g<0)return;const[mx,my]=at('tol',20,i,xm,y);if(once('l'+i))for(let j=0;j<9;j++)smoke(mx,my,{vx:rnd(-40,30),vy:-rnd(-10,30),r:3*z,dr:14,l:rnd(.8,1.3),a:.30,up:14});if(g<.22)glow(mx,my,(12+g*70)*z,'255,214,150',1-g/.22,1);
    if(g<FL){const tx=S.W*BX[i],ty=S.H*(.25+(i===1?.03:0)),P=m=>{const u=out(m/FL),w=1-u,cx=mx+(tx-mx)*.35+14*z,yy=ty-8*z;return[w*w*mx+2*w*u*cx+u*u*tx,w*w*my+2*w*u*yy+u*u*ty]},[rx,ry]=P(g);for(let j=flow('r'+i,80,dt);j>0;j--){const[a,b]=P(Math.max(0,g-rnd(0,dt)));add({x:a,y:b,vx:rnd(-6,6),vy:rnd(0,14),px:1,c:C[i][j%2],l:rnd(.3,.6),a:.9,up:60})}glow(rx,ry,8*z,C[i][2],.9,1);px(rx-z,ry-z,2,2,'#FFFFFF',1)}})}},
 {need:['ol','os','ars'],T:14.4,say:'АРС-14 поливает клумбу у казармы',d(t,dt){const z=S.z,xm=S.W*(S.mob?.27:.26),X=s=>stay(s,-85*z,xm,-95*z,2.8,11,14.2),x=X(t),v=vel(X,t),y=cy('ars'),on=st(t,3.4,.5)*(1-st(t,7.9,.6)),nx=x-15*z,ny=y-20*z,bx=S.W*(S.mob?.60:.52),bw=S.W*(S.mob?.36:.40),cx=bx+bw*.5;
   /* клумба: сначала земля, потом ростки */const vis=st(t,.2,.8)*(1-st(t,13.6,.6)),sa=S.a;S.a*=vis;px(bx,S.gy-1*z,bw/z,4,'#3A2A24');px(bx,S.gy-1*z,bw/z,1,'#6A4A36');const n=S.mob?7:11;
   for(let i=0;i<n;i++){const fx=bx+bw*(i+.5)/n,g=sp(cl((t-4.4-((i*5)%n)*.22)/1.3));if(g<=0)continue;const h=(13+((i*7)%5)*2.4)*g,sw=Math.sin(t*2+i)*1.1*g,col=[['#FF6F91','#FFD166'],['#FFD166','#F28C28'],['#B18CFF','#FFF0B3'],['#FFFFFF','#FFC83D'],['#FF8C69','#FFE3A3']][i%5];for(let j=0;j<h;j++)px(fx+sw*j/h*z,S.gy-(j+2)*z,1,1,'#58A84F');if(g>.5){px(fx-3*z,S.gy-5*z,3,1,'#6CC062');px(fx+z,S.gy-7*z,3,1,'#6CC062')}
    if(g>.62){const q=cl((g-.62)/.38),hx=fx+sw*z,hy=S.gy-(h+3)*z;[[0,-2],[-2,0],[2,0],[0,2]].forEach(p=>px(hx+(p[0]*q-.5)*z,hy+(p[1]*q-.5)*z,2,2,col[0]));px(hx,hy,1.4,1.4,col[1])}}S.a=sa;
   /* один нюхает цветы, второй пришёл с зонтиком */
   const C1=s=>stay(s,S.W+40*z,cx+(S.mob?4:26)*z,S.W+60*z,2.6,11.2,13.6),c1=C1(t),um=sp(cl((t-3.1)/.6))*(1-st(t,8.7,.4));cat('os',c1,walk(C1,t,-c1),hops(t,9.1,3),3);
   if(um>.03){const hx=c1,hy=S.gy-(64+5*um)*z;px(hx-.5*z,hy+2*z,1,18,'#E9E3D8');domeAt(2,hx,hy-18*z,.95*um,.80*um,Math.sin(t*3)*.04);S.um=[hx,hy+4*z,36*z*um,24*z*um]}else S.um=null;
   if(S.W/z>400){const C2=s=>stay(s,S.W+90*z,bx-14*z,S.W+90*z,3.2,11.4,14),c2=C2(t);cat('ol',c2,walk(C2,t,-c2),hops(t,9.3,2),-3)}
   if(t>9.2&&once('lv'))love(c1,S.gy-76*z,4);
   shade(x,S.gy+.5*z,122,.46);if(v>=0)lamps('ars',x,y);spr('ars',car(1.63,x),x,y);dust('ad',x-50*z*Math.sign(v||1),v,dt);px(nx-2*z,ny+z,4,7,'#4B5A40');px(nx-3*z,ny-z,7,3,'#7E8F70');px(nx+3*z,ny-3*z,5,2,'#A6B59B');
   if(on>.02)for(let i=flow('w',230*on,dt);i>0;i--){const T=1.15,tx=rnd(bx,bx+bw),vy=-(S.H*.50+rnd(-8,8)),g=2*((S.gy-ny)-vy*T)/(T*T);add({x:nx+5*z,y:ny-z,vx:(tx-nx)/T,vy,g,px:rnd(.9,1.7),c:i%3?'#CBE8FF':'#8CC4F6',l:T+.1,a:.95,fl:1,um:1,up:40})}
   if(on>.4)for(let i=flow('m',10,dt);i>0;i--)add({x:rnd(bx,bx+bw),y:S.gy,vy:-rnd(4,12),r:4*z,dr:12,l:.9,a:.12,c:'198,224,252',up:8})}}],
vks:[
 {need:['pl','ps','jet'],T:13.2,say:'Автопортрет на форсаже',d(t,dt){const z=S.z,P=path(),k=S.mob?.50:.58,T1=7.2,s=P.L*(t/T1),E=8.6;
   /* след: пятна вдоль линии, со временем расплываются */
   const e0=Math.min(s-20*z*k,P.s1),fd=1-st(t,11.4,1.6),dr=(t>E?(t-E)*3:0),stp=5.2*z*.75;if(e0>P.s0&&fd>0){for(let q=P.s0;q<=e0;q+=stp){const[x,y]=P.at(q),age=(s-q)/P.L*T1,w=(2.9+Math.min(2.4,age*.42))*z;glow(x+dr,y-dr*.3,w*1.55,'255,250,246',.80*fd)}}
   /* глаза, нос и усы — хлопками; потом подмигнул */
   const R=P.R,pop=(a,f)=>{const g=t-E-a;if(g>0){const q=sp(cl(g/.5));f(q*fd,q)}},wk=t>10.2&&t<10.75;pop(0,(a,q)=>{[-.38,.38].forEach((ex,i)=>{const x=P.X+ex*R+dr,y=P.Y-.02*R-dr*.3;if(i&&wk)for(let j=-3;j<=3;j++)px(x+j*z*1.4,y+(3-Math.abs(j))*-.5*z,1.6,1.6,'#FFFFFF',a);else{oval(x,y,R*.15*q,R*.19*q,'#FFFFFF',a*.92);oval(x+R*.02,y+R*.02,R*.085*q,R*.145*q,'#3A3870',a);oval(x+R*.05,y-R*.05,R*.03*q,R*.04*q,'#FFFFFF',a)}})});
   pop(.45,(a,q)=>{glow(P.X+dr,P.Y+.30*R-dr*.3,R*.13*q,'255,150,170',a,0,R*.09*q);for(let j=-6;j<=6;j++)glow(P.X+j*R*.035+dr,P.Y+.44*R+Math.abs(Math.sin(j/6*Math.PI))*R*.07-dr*.3,1.8*z,'255,255,255',a*.9)});
   pop(.8,a=>{[-1,1].forEach(m=>[-.10,.06,.22].forEach((yy,i)=>{for(let j=0;j<7;j++)glow(P.X+m*(.72+j*.105)*R+dr,P.Y+(yy+.12+(i-1)*j*.022)*R-dr*.3,1.5*z,'255,250,246',a*.8)}))});
   if(s<P.L){const[x,y]=P.at(s),[a,b]=P.at(s+4),[c,d]=P.at(s-4),an=Math.atan2(b-d,a-c),nx=x-Math.cos(an)*62*z*k,ny=y-Math.sin(an)*62*z*k;glow(nx,ny,11*z*k,'255,170,90',.8,1);glow(nx-Math.cos(an)*6*z,ny-Math.sin(an)*6*z,6*z*k,'255,240,200',.9,1);spr('jet',0,x,y,an||.0001,k)}
   const G=(o,l)=>s=>stay(s-l,S.W+(40+o)*z,S.W*(S.mob?.76:.74)+o*z,S.W+(60+o)*z,1.7,11.3,12.7),g=.76*S.W;[['ps',46,.15,-2],['pl',0,0,3]].forEach(([n,o,l,d],i)=>{const X=G(o,l),x=X(t);cat(n,x,walk(X,t,-x),hops(t,E+.4-i*.2,2)+(i?0:hops(t,10.9,1)),d)});if(t>10.4&&once('lv'))love(g+20*z,S.gy-78*z,3)}},
 {need:['pl','uav'],T:13.6,say:'«Просили “Герань”? Доставка!»',d(t,dt){const z=S.z,T=6.2,U=s=>-50*z+(S.W+110*z)*(s/T),x=U(t),yu=S.H*.20+Math.sin(t*1.9)*2,dx=S.W*.46,td=(dx+50*z)/(S.W+110*z)*T,fall=4.2,g=(t-td)/fall,py=S.gy+3*z,sway=Math.sin((t-td)*2.1)*.10*(1-cl(g)),gx=dx+S.W*.10*io(cl(g))+Math.sin((t-td)*2.1)*7*(1-cl(g)),Y0=yu+12*z,Y=Y0+(py-Y0)*(g<1?g*(.86+.14*g):1);
   if(t<T+.1){spr('uav',0,x,yu);if(Math.sin(t*9)>.3)glow(x+28*z,yu+4*z,5*z,'255,90,80',.8,1);glow(x-30*z,yu-2*z,5*z,'235,240,255',.35)}if(t<td+.1)blit(POT(),x-z,yu+24*z,0,.9);
   const C=s=>stay(s,S.W+40*z,dx+S.W*.10+(S.mob?44:52)*z,S.W+50*z,td+fall-.5,11.6,13.5),c1=C(t),L=td+fall;
   if(t>=td){const o=sp(cl((t-td)/.7)),cb=g<1?0:st(t,L,.9);if(cb<1){const top=Y-(18+66*.62)*z;domeAt(1,gx-Math.sin(sway)*-30*z+cb*-26*z,top+cb*40*z,(.35+.35*o)*(1+cb*.2),.70*(1-cb*.72),sway-cb*.5,cb<.1)}
    if(t<11)shade(gx,py,16,.3*cl(g*1.4-.4));const bn=g>=1?hop(t-L,5,.34):0;if(t<11)blit(POT(),gx,Y-bn*z,sway*.6,1.3);if(g>=1&&once('dst'))for(let j=0;j<8;j++)smoke(gx,py,{vx:rnd(-40,40),vy:-rnd(2,14),r:2*z,dr:10,l:.8,a:.3,c:'220,210,226'})}
   const ca=cl((t-11)/.45);cat('pl',c1,walk(C,t,-c1),hops(t,L+.5,2)+hop(t-11,5,.45),2);if(t>=11)/* забрал горшок с собой */blit(POT(),gx+(c1-3*z-gx)*ca,Y+(S.gy-9*z-Y)*ca-Math.sin(ca*Math.PI)*22*z,0,1.3);if(t>L+1&&once('lv'))love(c1-14*z,S.gy-74*z,5)}},
 {need:['pl','ps'],T:14,say:'Приземлился штатно. А где выход?',d(t,dt){const z=S.z,lx=S.W*.36,L=5.2,H=64*z,u=cl(t/L),w=Math.sin(t*1.6),q=1-u*u,x0=lx+w*15*z*q-(1-u)*S.W*.07,yy=S.gy-35*z-(S.gy+40*z)*(1-u*(.88+.12*u)),D=S.W*.80;
   /* второй кот машет, потом прыгает от удивления */const W2=s=>stay(s,S.W+40*z,S.W*.80,S.W+60*z,1.7,11.9,13.6);cat('pl',W2(t),walk(W2,t,-W2(t)),hops(t,L+.1,1)+hops(t,L+2.4,2,6),-3);
   if(t<L){const a=-w*.09*q,c=S.c;c.save();c.translate(x0*S.q,yy*S.q);c.rotate(a);c.translate(-x0*S.q,-yy*S.q);domeAt(0,x0,yy-81*z,1,1,0,1);spr('ps',0,x0,yy);c.restore();shade(x0,S.gy+2*z,26,.3*u*u)}
   else{/* купол накрыл его целиком: видно только лапы */const g=t-L,f=st(g,0,.8),go=s=>s<1.5?lx:s<4.6?lx+(D*.72-lx)*io((s-1.5)/3.1):s<5.2?D*.72:D*.72+(S.W*1.25-D*.72)*Math.pow((s-5.2)/3.4,1.5),x=go(g),v=Math.abs(go(g+.01)-go(g-.01))/.02,fr=v>8?step(x):0,b=v>8?Math.abs(Math.sin(fr/12*2*Math.PI))*2:0,bump=g>4.6&&g<5.2?hop(g-4.6,4,.4):0;shade(x,S.gy+2*z,36,.34);spr('ps',g<.2?14:fr,x,S.gy-33*z-bump*z);const top=S.gy-(81+81*(1-f)*(1-f)-12*f)*z;domeAt(0,x+(v>8?Math.sin(t*9)*.8*z:0),top-(b+bump)*z,1-.10*f,1+.86*f,v>8?.05:Math.sin(g*7)*.05*(1-cl(g/1.6)),f<.3);if(g>.1&&once('d'))for(let j=0;j<10;j++)smoke(x,S.gy+2*z,{vx:rnd(-60,60),vy:-rnd(2,14),r:3*z,dr:12,l:.9,a:.32,c:'224,212,226'});if(g>1&&g<1.5||g>4.7&&g<5.2)[0,1,2].forEach(i=>px(x+(26+i*4)*z,S.gy-(66+i*3)*z,1.6,1.6,'#FFFFFF',.9))}}}]};
/* пасхалка: раз в три захода в ВКС прилетает неопознанная летающая миска */
const EGG={need:['ps','pl'],T:14.6,say:'НЛО: неопознанная летающая миска',d(t,dt){const z=S.z,X0=S.W*(S.mob?.56:.58),bx=t<3.2?S.W+80*z-(S.W+80*z-X0)*sp(cl(t/3.2)):t<10.2?X0+Math.sin(t*1.3)*3*z:X0-(X0+240*z)*Math.pow((t-10.2)/1.5,3),by=Math.max(24*z,S.H*.21,40+25*z)+Math.sin(t*2.2)*1.6*z-(t>10.2?Math.pow(t-10.2,2)*40:0),on=st(t,3.9,.5)*(1-st(t,8.2,.5)),up=st(t,4.7,3.1),dk=st(t,1,1.4)*(1-st(t,10.6,1.2)),c=S.c,q=S.q;
   c.globalAlpha=.42*dk;c.fillStyle='#0B1030';c.fillRect(0,0,S.cv.width,S.cv.height);c.globalAlpha=1;
   const Q=s=>stay(s,-40*z,X0-(S.mob?74:86)*z,-60*z,1.8,12.4,14.2),C2=Q(t),Q2=s=>stay(s,-90*z,X0,X0,2.3,99,100),xs=Q2(t);cat('pl',C2,t>4.4&&t<8.4?12+Math.floor(t*3)%2:walk(Q,t,C2),hops(t,4.2,1),-3);
   /* луч */if(on>.01){const g=c.createLinearGradient(0,by*q,0,S.gy*q);g.addColorStop(0,'rgba(170,255,190,.75)');g.addColorStop(1,'rgba(150,255,200,.16)');c.globalAlpha=on;c.fillStyle=g;c.globalCompositeOperation='lighter';c.beginPath();c.moveTo((bx-12*z)*q,(by+6*z)*q);c.lineTo((bx+12*z)*q,(by+6*z)*q);c.lineTo((X0+34*z)*q,(S.gy+4*z)*q);c.lineTo((X0-34*z)*q,(S.gy+4*z)*q);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';glow(X0,S.gy+3*z,46*z,'170,255,190',.5*on,1,8*z);for(let i=flow('b',26*on,dt);i>0;i--)add({x:X0+rnd(-26,26)*z,y:S.gy,vy:-rnd(30,70),px:1.2,c:'#D8FFE0',l:1,a:.8})}
   /* Степана забирают вместе с дежурством */if(up<1){const y0=S.gy-35*z,k=1-.62*up*up,cx=xs+(bx-xs)*up;shade(cx,S.gy+2*z,30*(1-up),.34*(1-up));spr('ps',up>0&&up<1?12+Math.floor(t*6)%3:walk(Q2,t,xs),cx,y0-(y0-by-2*z)*up-hop(t-4.0,5,.4)*z,Math.sin(t*2.6)*.35*up||.0001,k)}
   const tl=Math.sin(t*2.2)*.05+(t>10.2?-.16:t<2?.10*(1-t/2):0);c.save();c.translate(bx*q,by*q);c.rotate(tl);c.translate(-bx*q,-by*q);blit(alien(),bx,by-3*z,0,.9);blit(bowl(),bx,by+23*z,0,.84);for(let i=0;i<7;i++)glow(bx+(i-3)*10*z,by+(4.4-Math.abs(i-3)*.5)*z,3.6*z,['255,220,120','130,230,255','255,150,190'][(i+Math.floor(t*5))%3],.9,1);c.restore();
   if(t>8.3&&once('lv'))love(bx,by-26*z,2);
   /* на память остаётся записка */if(t>10.6){const g=cl((t-10.6)/2.2),x=X0+Math.sin(g*9)*12*z*(1-g),y=by+(S.gy+2*z-by)*g;const Y=S.H*.42+(S.gy+1*z-S.H*.42)*g;px(x-6*z,Y-9*z,12,9,'#FFF6DC');px(x-4*z,Y-7*z,8,1,'#B79A6B');px(x-4*z,Y-5*z,6,1,'#B79A6B');px(x-4*z,Y-3*z,7,1,'#B79A6B');void y}
   if(t>12.6)hops(t,12.7,1)}};

/* ---------- ход представления ---------- */
function draw(dt){S.c.drawImage(S.bg,0,0);S.T+=dt;clouds();if(S.act)S.act.d(S.t,dt);parts(dt)}
const ready=A=>A.need.map(img).every(Boolean);
function next(){const L=S.list;const A=L[S.i%L.length];ready(L[(S.i+1)%L.length]);if(!ready(A)){if(A.need.some(k=>!img(k)&&M[k].n>=6)){/* этой картинки нет и не будет: следующий номер */S.i++;S.gap=.2}return false}S.i++;S.act=A;S.t=0;S.a=1;S.skip=0;S.ev={};S.v={};S.um=null;say(A.say);return true}
function say(t){const e=S.cap;if(!e)return;e.textContent=t;e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}
/* рисуем на каждый кадр экрана: пропуски и делают движение рваным. Не успеваем — уменьшаем размер холста, а не частоту */
function tick(now){S.raf=0;if(!S.on)return;S.raf=requestAnimationFrame(tick);const dt=Math.min(.05,Math.max(0,(now-S.last)/1000));S.last=now;if(!size())return;
 if(S.act){S.t+=dt;if(S.skip)S.a=Math.max(0,S.a-dt*5);if(S.t>=S.act.T||S.skip&&S.a<=0){S.act=null;S.p=[];S.gap=.35}}else{S.gap-=dt;if(S.gap<=0)next()}
 const t0=performance.now();draw(dt);S.cost=S.cost*.94+(performance.now()-t0)*.06;if(++S.n>90&&S.cost>7&&S.low>.5){S.low*=.72;S.n=0;S.cost=3}}
/* без анимации: один спокойный кадр */
function still(){if(!S.cv||!S.cv.isConnected||!size())return;const A=S.list[0];if(!ready(A))return;S.a=1;S.act=A;S.t=S.br==='vks'?10:3;S.p=[];S.ev={lv:1};S.v={};draw(0);S.p=[];S.cv.parentNode.classList.add('on')}
function run(){const go=!!(S.cv&&S.cv.isConnected&&S.vis&&!document.hidden&&!S.still);if(go&&!S.on){S.on=1;S.last=performance.now();S.raf=requestAnimationFrame(tick)}else if(!go&&S.on){S.on=0;cancelAnimationFrame(S.raf)}}
document.addEventListener('visibilitychange',run);addEventListener('resize',()=>{if(S.still)still()});
window.VSC={S,ACT,EGG,draw,size,ready,
 play(box,br,o={}){const calm=o.calm;if(S.off&&!o.off)for(const k in M)if(!M[k].im)delete M[k];S.off=!!o.off;if(!S.cv){S.cv=document.createElement('canvas');S.cv.setAttribute('aria-hidden','true');S.cv.addEventListener('click',()=>{if(S.act&&!S.skip)S.skip=1})}
  const nw=S.cv.parentNode!==box;if(nw)box.prepend(S.cv);S.cap=box.querySelector('.vh-c');if(S.br===br&&!nw){run();return}S.br=br;S.cv.dataset.br=br;S.act=null;S.p=[];S.gap=.1;S.still=!!calm;S.i=0;S.list=ACT[br];
  if(br==='vks'){let n=0;try{n=(+localStorage.getItem('latisha_vksN')||0)+1;localStorage.setItem('latisha_vksN',n)}catch{}if(n%3===0)S.list=[EGG,...ACT.vks]}
  if(size())draw(0);box.classList.add('on');if(S.still){say(S.list[0].say);still();return}
  if(S.io)S.io.disconnect();S.io=new IntersectionObserver(e=>{S.vis=e[e.length-1].isIntersecting;run()},{threshold:.01});S.io.observe(box);S.vis=true;run()},
 stop(){S.on=0;cancelAnimationFrame(S.raf);if(S.io)S.io.disconnect();S.vis=false}}
})();
