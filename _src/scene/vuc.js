/* ===================== сцена военки =====================
   Отдельный файл: грузится после содержимого страницы и только на нормальном интернете (кто и когда — vsWant() в 39-vuc-branch.js).
   Фон рисуется кодом, картинки качаются под текущий номер. Запуск: VSC.play(блок, 'rhbz'|'vks'), стоп: VSC.stop().
   Координаты в CSS-пикселях, S.q — пикселей холста в одном CSS-пикселе, S.z — размер одного пикселя спрайта на экране.
   FR: [ширина кадра, высота, кадров, кадров в строке]; PT — точки кадра от его середины (фары, сопла), посчитаны по той же модели, что и спрайт. */
(function(){
const IM={ars:'/img/vk_ars.f797df.webp',tmh:'/img/vk_tmh.56a904.webp',tmt:'/img/vk_tmt.b0d766.webp',toh:'/img/vk_toh.3a23f4.webp',tol:'/img/vk_tol.65ec11.webp',jet:'/img/vk_jet1.e17ebf.webp',uav:'/img/vk_uav1.436ab1.webp'};
const FR={ars:[148,75,6,6],tmh:[160,88,6,6],tmt:[160,88,31,8],toh:[129,109,6,6],tol:[129,109,21,7],jet:[136,39,1,1],uav:[65,24,1,1]};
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
/* рисунок буквами: одна буква — один пиксель спрайта */
function art(rows,pal){const w=rows[0].length,[c,g]=mk(w,rows.length);rows.forEach((r,y)=>{for(let x=0;x<w;x++)if(pal[r[x]]){g.fillStyle=pal[r[x]];g.fillRect(x,y,1,1)}});return c}
function blit(c,x,y,rot,k){const g=S.c,m=S.M*(k||1);g.save();g.translate(Math.round(x*S.q),Math.round(y*S.q));g.rotate(rot||0);g.globalAlpha=S.a;g.imageSmoothingEnabled=false;g.drawImage(c,-c.width*m/2,-c.height*m,c.width*m,c.height*m);g.restore();g.globalAlpha=1;g.imageSmoothingEnabled=true}

/* ---------- залп: ракета вверх, круглый букет искр ---------- */
function burst(X,Y,R,g,col){if(g<0||g>2.2)return;const e=1-Math.exp(-g*5),fa=cl((2.2-g)/1.2);if(g<.25)glow(X,Y,R*(.5+g*4),'255,250,230',1-g*4,1);glow(X,Y,R*1.6,col[2],.30*fa*fa,1);glow(X,S.gy+4,R*3,col[2],.18*fa,1,8*S.z);
 [[1,26],[.62,16],[.3,8]].forEach(([k,n],h)=>{for(let i=0;i<n;i++){const a=i/n*2*Math.PI+h*.3,x=X+Math.cos(a)*R*k*e,y=Y+Math.sin(a)*R*k*e+g*g*7,tw=.65+.35*Math.sin(S.T*13+i*1.9);px(x-Math.cos(a)*3*S.z,y-Math.sin(a)*3*S.z,1,1,col[1],fa*.4);px(x,y,1.5,1.5,g<.3?'#FFFFFF':col[h%2],fa*tw)}})}

/* ---------- летающая миска ---------- */
function bowl(){if(S.bw)return S.bw;const w=96,h=56,[c,g]=mk(w,h),P=(x,y,q)=>{g.fillStyle=q;g.fillRect(x,y,1,1)},in2=(x,y,a,b,rx,ry)=>((x-a)/rx)**2+((y-b)/ry)**2<=1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+.5,Y=y+.5;let q=null;
  if(in2(X,Y,48,27,25,25)&&Y<30)q=in2(X,Y,48,27,23,23)?'rgba(150,235,255,.26)':'#BDEFFA';
  if(Y>=28&&Y<48){const u=(Y-28)/20,W=44-13*u;if(Math.abs(X-48)<W)q=Math.abs(X-48)>W-1.6||Y>46?'#4A1E2C':Y<31?'#F7A5A5':X<48-W*.55?'#A93347':X>48+W*.5?'#F0808A':'#D9505F'}
  if(in2(X,Y,48,29,46,4.6))q=in2(X,Y,48,28.4,43,3)?'#5B2434':Y<29?'#FFD9D2':'#C2606C';
  if(q)P(x,y,q)}
 /* рыбка на боку */['..XXXX...X','.XXXXXX.XX','XX.XXXXXXX','.XXXXXX.XX','..XXXX...X'].forEach((r,j)=>{for(let i=0;i<10;i++)if(r[i]==='X')P(43+i,37+j,'#FFF0E2')});
 return S.bw=c}
/* квадрокоптер: четыре винта, батарея, камера, антенна */
function quad(){return S.qd||(S.qd=art(['..............r........','..............k........','.....kkkkkkkkkkkkk.....','....kDDDDDDYYDDDDDk....','.kkkkGGGGGGYYGGGGGkkkk.','.kGGGGGGGGGGGGGGGGGGGk.','.kkkkkGGGGGGGGGGGkkkkk.','.....kkGGGGGGGGGkkCCk..','......kDDkkkkkDDkCBBCk.','......kk.......kkkCCk..'],{k:'#15161F',D:'#3B3F52',G:'#6B7188',Y:'#E8A13A',r:'#FF4A4A',C:'#2A2D3C',B:'#8FE3FF'}))}
/* увеличить вокруг точки */
function c0(x,y,k){const c=S.c,q=S.q;c.save();c.translate(x*q,y*q);c.scale(k,k);c.translate(-x*q,-y*q)}
/* x, y — середина; rot — наклон */
function fpv(x,y,rot,t){const c=S.c,q=S.q,z=S.z;c.save();c.translate(x*q,y*q);c.rotate(rot);c.translate(-x*q,-y*q);[-9,9].forEach((o,i)=>{const w=[9,5,8,3][(Math.floor(t*40)+i)%4];px(x+(o-.5)*z,y-4*z,1,3,'#15161F');px(x+(o-w)*z,y-5*z,2*w,1,'#DDE3F2',.75);px(x+(o-9)*z,y-5*z,18,1,'#DDE3F2',.22)});blit(quad(),x,y+6*z,0);if(Math.sin(t*10)>0)glow(x+3*z,y-4*z,4*z,'255,80,80',.9,1);c.restore()}

/* техника сама приезжает, делает своё дело и уезжает. Котов здесь нет: они сидят картинками перед сценой */
const ACT={rhbz:[
 {need:['toh','tol'],T:14.2,say:'ТОС на позиции. Сейчас громыхнёт',d(t,dt){const z=S.z,xm=S.W*(S.mob?.46:.36),X=s=>stay(s,-85*z,xm,S.W+90*z,2.9,11,14),x=X(t),v=vel(X,t),y=cy('toh'),el=st(t,2.9,1.2)*(1-st(t,8.9,1.2)),fr=Math.round(el*20),SH=[4.6,5.9,7.2],FL=.85,C=[['#FFE08A','#FFB347','255,190,96'],['#9BE7FF','#58B6FF','110,190,255'],['#FFB0C4','#FF5F86','255,110,146']],R=Math.min(S.H*.19,S.W*.105),BX=S.mob?[.24,.55,.84]:[.36,.62,.87];let kick=0;SH.forEach(s=>{const g=t-s;if(g>0&&g<.5)kick=Math.max(kick,Math.exp(-g*9)*Math.min(1,g*40))});
   SH.forEach((s,i)=>burst(S.W*BX[i],S.H*(.27+(i===1?.03:0)),R,t-s-FL,C[i]));
   shade(x,S.gy+.5*z,112,.46);lamps('toh',x,y);spr('toh',car(1.34,x),x-Math.round(kick)*z,y);spr('tol',fr,x-Math.round(kick*3)*z,y);dust('td',x-46*z,v,dt);
   SH.forEach((s,i)=>{const g=t-s;if(g<0)return;const[mx,my]=at('tol',20,i,xm,y);if(once('l'+i))for(let j=0;j<9;j++)smoke(mx,my,{vx:rnd(-40,30),vy:-rnd(-10,30),r:3*z,dr:14,l:rnd(.8,1.3),a:.30,up:14});if(g<.22)glow(mx,my,(12+g*70)*z,'255,214,150',1-g/.22,1);
    if(g<FL){const tx=S.W*BX[i],ty=S.H*(.25+(i===1?.03:0)),P=m=>{const u=out(m/FL),w=1-u,cx=mx+(tx-mx)*.35+14*z,yy=ty-8*z;return[w*w*mx+2*w*u*cx+u*u*tx,w*w*my+2*w*u*yy+u*u*ty]},[rx,ry]=P(g);for(let j=flow('r'+i,80,dt);j>0;j--){const[a,b]=P(Math.max(0,g-rnd(0,dt)));add({x:a,y:b,vx:rnd(-6,6),vy:rnd(0,14),px:1,c:C[i][j%2],l:rnd(.3,.6),a:.9,up:60})}glow(rx,ry,8*z,C[i][2],.9,1);px(rx-z,ry-z,2,2,'#FFFFFF',1)}})}},
 {need:['ars'],T:14.4,say:'АРС-14, моем плац',d(t,dt){const z=S.z,xm=S.W*(S.mob?.45:.40),X=s=>stay(s,-85*z,xm,S.W+95*z,2.8,11,14.2),x=X(t),v=vel(X,t),y=cy('ars'),on=st(t,3.4,.5)*(1-st(t,7.9,.6)),nx=x-15*z,ny=y-20*z,bx=S.W*(S.mob?.70:.62),bw=S.W*(S.mob?.27:.26);
   shade(x,S.gy+.5*z,122,.46);if(v>=0)lamps('ars',x,y);spr('ars',car(1.63,x),x,y);dust('ad',x-50*z*Math.sign(v||1),v,dt);px(nx-2*z,ny+z,4,7,'#4B5A40');px(nx-3*z,ny-z,7,3,'#7E8F70');px(nx+3*z,ny-3*z,5,2,'#A6B59B');
   if(on>.02)for(let i=flow('w',230*on,dt);i>0;i--){const T=1.15,tx=rnd(bx,bx+bw),vy=-(S.H*.50+rnd(-8,8)),g=2*((S.gy-ny)-vy*T)/(T*T);add({x:nx+5*z,y:ny-z,vx:(tx-nx)/T,vy,g,px:rnd(.9,1.7),c:i%3?'#CBE8FF':'#8CC4F6',l:T+.1,a:.95,fl:1,up:40})}
   if(on>.4)for(let i=flow('m',10,dt);i>0;i--)add({x:rnd(bx,bx+bw),y:S.gy,vy:-rnd(4,12),r:4*z,dr:12,l:.9,a:.12,c:'198,224,252',up:8})}},
 {need:['tmh','tmt'],T:13.6,say:'ТМС-65, реактивный душ. Не стой под струёй!',d(t,dt){const z=S.z,xm=S.W*.5+(S.mob?56:60)*z,X=s=>stay(s,-95*z,xm,S.W+95*z,3.1,9.8,13.1),x=X(t),v=vel(X,t),y=cy('tmh'),on=st(t,4.3,.7)*(1-st(t,8.3,.7)),hot=st(t,3.2,1.1)*(1-st(t,8.4,1.2)),fr=Math.round(15+15*Math.sin((t-4)*1.75)*st(t,3.8,.8)*(1-st(t,8.2,.8))),[nx,ny]=at('tmt',fr,0,x,y),[ex,ey]=at('tmt',fr,1,x,y),dl=Math.hypot(ex-nx,ey-ny)||1,ux=(ex-nx)/dl,uy=(ey-ny)/dl+.16,ln=dl/(82*z),k=S.mob?.62:z/2;
   shade(x,S.gy+.5*z,132,.46);lamps('tmh',x,y);spr('tmh',car(1.8,x),x,y);spr('tmt',fr,x+Math.round(on*Math.sin(t*90)*.6)*z,y);dust('md',x-60*z,v,dt);
   if(hot>.02){glow(nx-2*z,ny,13*z,'255,150,70',.75*hot,1);glow(nx,ny,6*z,'255,236,190',.8*hot,1);if(on<.6)for(let i=flow('sm',22*hot,dt);i>0;i--)smoke(nx-4*z,ny,{vx:ux*90,vy:-12,r:3*z,dr:12,a:.2,l:1.2})}
   if(on>.02){for(let i=flow('st',130*on,dt);i>0;i--){const s=rnd(430,560)*k*ln;add({x:nx+ux*rnd(2,12)*z,y:ny+rnd(-2,2)*z,vx:ux*s+rnd(-16,16),vy:uy*s+rnd(-26,26),k:1.2,r:3.4*z,dr:38*k,l:rnd(.8,1.25),a:.27,c:i%3?'214,232,255':'244,250,255',up:40})}
    for(let i=flow('sd',80*on,dt);i>0;i--){const s=rnd(400,560)*k*ln;add({x:nx+ux*10*z,y:ny,vx:ux*s,vy:uy*s+rnd(-46,46),g:150,k:.7,px:rnd(.8,1.6),c:i%2?'#DDF0FF':'#9CCBF5',l:rnd(.6,1.1),a:.9,fl:1})}
    for(let i=flow('sc',14*on,dt);i>0;i--)smoke(nx+ux*rnd(80,130)*z,S.gy-rnd(0,30)*z,{vx:-rnd(10,50),vy:-rnd(8,30),r:8*z,dr:22,l:2.1,a:.15,c:'206,222,248',up:4})}}}],
vks:[
 {need:['jet'],T:9.4,say:'Истребитель на взлёт!',d(t,dt){const z=S.z;
   /* сначала проход вдали, потом близко */
   const far=(t-.2)/3.4;if(far>0&&far<1){const x=S.W+30*z-(S.W+60*z)*far,y=S.H*(.30-.06*far);glow(x+9*z,y,3*z,'255,190,120',.9,1);px(x-6*z,y-z,13,1.6,'#59607E');px(x+2*z,y-3*z,4,2,'#59607E');if(t>.3)for(let i=flow('f',26,dt);i>0;i--)add({x:x+9*z,y,r:1.4*z,dr:1.6,l:2.6,a:.4,c:'255,240,232'})}
   const u=(t-3.6)/2.5;if(u>0&&u<1){const x=-80*z+(S.W+180*z)*u,Y=v=>S.H*(.60-.30*Math.pow(v,1.7)),y=Y(u)+Math.sin(t*7)*.7*z,an=Math.atan2(S.H*(Y(u+.01)-Y(u))/S.H,(S.W+180*z)*.01),nx=x-Math.cos(an)*63*z,ny=y-Math.sin(an)*63*z;
    shade(x,S.gy+2*z,90*(1-u*.5),.26*(1-u));for(let i=2;i>=0;i--)glow(nx-Math.cos(an)*i*7*z,ny-Math.sin(an)*i*7*z,(9-i*2)*z,i?'255,150,70':'255,240,205',.85-i*.2,1);glow(nx,S.gy+3*z,46*z,'255,170,90',.35*(1-u),1,7*z);
    for(let i=flow('j',95,dt);i>0;i--)add({x:nx-rnd(4,20)*z,y:ny+rnd(-1,1)*z,vx:-30,r:3*z,dr:5*z,l:2.6,a:.34,c:'255,244,238',up:10});spr('jet',0,x,y,an)}}},
 {need:['uav'],T:11,say:'БПЛА в воздухе, веду маршрут',d(t,dt){const z=S.z,x=-45*z+(S.W+100*z)*(t/10.2),y=S.H*.40+Math.sin(t*1.5)*4*z,an=Math.cos(t*1.5)*.05;shade(x,S.gy+2*z,40,.16);spr('uav',0,x,y,an||.0001);
   /* винт сзади, огни и луч камеры по полосе */const b=[7,4,6,2][Math.floor(t*36)%4];px(x-33*z,y-(b+1)*z,1,2*b,'#E6EAF6',.7);if(Math.sin(t*8)>.3)glow(x+28*z,y+4*z,5*z,'255,90,80',.85,1);glow(x-30*z,y-2*z,4*z,'235,240,255',.4,1);
   const g=x+Math.sin(t*1.1)*34*z,c=S.c,q=S.q;c.globalCompositeOperation='lighter';c.globalAlpha=.16;c.fillStyle='#9FE6FF';c.beginPath();c.moveTo((x+14*z)*q,(y+7*z)*q);c.lineTo((g+20*z)*q,(S.gy+3*z)*q);c.lineTo((g-8*z)*q,(S.gy+3*z)*q);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';glow(g+6*z,S.gy+3*z,18*z,'150,230,255',.45,1,4*z)}},
 {need:[],T:10.6,say:'FPV пошёл. Картинка есть, сигнал ровный',d(t,dt){const z=S.z,W=S.W,H=S.H,K=[[0,-.08,.34],[1.5,.42,.56],[2.6,.50,.44],[3.8,.62,.40],[4.8,.40,.62],[6,.38,.42],[7,.52,.46],[8.2,.60,.50],[10,1.12,.16]];
   const P=s=>{let i=0;while(i<K.length-2&&s>K[i+1][0])i++;const a=K[i],b=K[i+1],u=io(cl((s-a[0])/(b[0]-a[0])));return[W*(a[1]+(b[1]-a[1])*u),H*(a[2]+(b[2]-a[2])*u)+Math.sin(s*5)*1.2*z]};
   const[x,y]=P(t),[xn]=P(t+.05),[xp]=P(t-.05),v=(xn-xp)/.1,fl=st(t,6.05,.75)*2*Math.PI;shade(x,S.gy+2*z,24,.30*cl(y/H));
   if(y>H*.5)for(let i=flow('d',16,dt);i>0;i--)add({x:x+rnd(-10,10)*z,y:S.gy+z,vx:rnd(-50,50),vy:-rnd(1,6),r:2*z,dr:12,l:.8,a:.16,c:'226,216,230'});c0(x,y,1.5);fpv(x,y,Math.max(-.5,Math.min(.5,v/520))+fl||.0001,t);S.c.restore()}}]};
/* пасхалка: раз в три захода в ВКС прилетает неопознанная летающая миска */
const EGG={need:[],T:11.4,say:'Это ещё что за миска в небе?',d(t){const z=S.z,X0=S.W*.5,c=S.c,q=S.q,bx=t<3?S.W+80*z-(S.W+80*z-X0)*sp(cl(t/3)):t<8.4?X0+Math.sin((t-3)*.9)*S.W*.09:X0+Math.sin(5.4*.9)*S.W*.09-(S.W+90*z)*Math.pow((t-8.4)/1.8,3),by=S.H*.40+Math.sin(t*2.2)*1.6*z-(t>8.4?Math.pow(t-8.4,2)*14:0),on=st(t,3.3,.6)*(1-st(t,7.6,.6)),dk=st(t,.6,1.4)*(1-st(t,9,1.4));
   c.globalAlpha=.42*dk;c.fillStyle='#0B1030';c.fillRect(0,0,S.cv.width,S.cv.height);c.globalAlpha=1;
   if(on>.01){const g=c.createLinearGradient(0,by*q,0,S.gy*q);g.addColorStop(0,'rgba(170,255,190,.75)');g.addColorStop(1,'rgba(150,255,200,.16)');c.globalAlpha=on;c.fillStyle=g;c.globalCompositeOperation='lighter';c.beginPath();c.moveTo((bx-12*z)*q,(by+6*z)*q);c.lineTo((bx+12*z)*q,(by+6*z)*q);c.lineTo((bx+30*z)*q,(S.gy+4*z)*q);c.lineTo((bx-30*z)*q,(S.gy+4*z)*q);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';glow(bx,S.gy+3*z,42*z,'170,255,190',.5*on,1,8*z)}
   const tl=Math.sin(t*2.2)*.05+(t>8.4?-.16:t<2?.10*(1-t/2):0);c.save();c.translate(bx*q,by*q);c.rotate(tl);c.translate(-bx*q,-by*q);blit(bowl(),bx,by+23*z,0,.84);for(let i=0;i<7;i++)glow(bx+(i-3)*10*z,by+(4.4-Math.abs(i-3)*.5)*z,3.6*z,['255,220,120','130,230,255','255,150,190'][(i+Math.floor(t*5))%3],.9,1);c.restore()}};

/* ---------- ход представления ---------- */
function draw(dt){S.c.drawImage(S.bg,0,0);S.T+=dt;clouds();if(S.act)S.act.d(S.t,dt);parts(dt)}
const ready=A=>A.need.map(img).every(Boolean);
function next(){const L=S.list;const A=L[S.i%L.length];ready(L[(S.i+1)%L.length]);if(!ready(A)){if(A.need.some(k=>!img(k)&&M[k].n>=6)){/* этой картинки нет и не будет: следующий номер */S.i++;S.gap=.2}return false}S.i++;S.act=A;S.t=0;S.a=1;S.skip=0;S.ev={};S.v={};S.um=null;say(A.say);return true}
function say(t){const e=S.cap;if(!e)return;e.textContent=t;e.classList.toggle('r',S.i%2===0);e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}
/* рисуем на каждый кадр экрана: пропуски и делают движение рваным. Не успеваем — уменьшаем размер холста, а не частоту */
function tick(now){S.raf=0;if(!S.on)return;S.raf=requestAnimationFrame(tick);const dt=Math.min(.05,Math.max(0,(now-S.last)/1000));S.last=now;if(!size())return;
 if(S.act){S.t+=dt;if(S.skip)S.a=Math.max(0,S.a-dt*5);if(S.t>=S.act.T||S.skip&&S.a<=0){S.act=null;S.gap=S.skip?.2:2.2}}else{S.gap-=dt;if(S.gap<=0)next()}
 const t0=performance.now();draw(dt);S.cost=S.cost*.94+(performance.now()-t0)*.06;if(++S.n>90&&S.cost>7&&S.low>.5){S.low*=.72;S.n=0;S.cost=3}}
/* без анимации: один спокойный кадр */
function still(){if(!S.cv||!S.cv.isConnected||!size())return;const A=S.list[0];if(!ready(A))return;S.a=1;S.act=A;S.t=S.br==='vks'?4.6:3;S.p=[];S.ev={lv:1};S.v={};draw(0);S.p=[];S.cv.parentNode.classList.add('on')}
function run(){const go=!!(S.cv&&S.cv.isConnected&&S.vis&&!document.hidden&&!S.still);if(go&&!S.on){S.on=1;S.last=performance.now();S.raf=requestAnimationFrame(tick)}else if(!go&&S.on){S.on=0;cancelAnimationFrame(S.raf)}}
document.addEventListener('visibilitychange',run);addEventListener('resize',()=>{if(S.still)still()});
window.VSC={S,ACT,EGG,draw,size,ready,
 play(box,br,o={}){const calm=o.calm;if(S.off&&!o.off)for(const k in M)if(!M[k].im)delete M[k];S.off=!!o.off;if(!S.cv){S.cv=document.createElement('canvas');S.cv.setAttribute('aria-hidden','true');S.cv.addEventListener('click',()=>{if(S.act&&!S.skip)S.skip=1})}
  const nw=S.cv.parentNode!==box;if(nw)box.prepend(S.cv);S.cap=box.querySelector('.vh-c');if(S.br===br&&!nw){run();return}S.br=br;S.cv.dataset.br=br;S.act=null;S.p=[];S.gap=2.4;S.still=!!calm;S.i=0;S.list=ACT[br];
  if(br==='vks'){let n=0;try{n=(+localStorage.getItem('latisha_vksN')||0)+1;localStorage.setItem('latisha_vksN',n)}catch{}if(n%3===0)S.list=[EGG,...ACT.vks]}
  if(size())draw(0);box.classList.add('on');if(S.still){say(S.list[0].say);still();return}
  if(S.io)S.io.disconnect();S.io=new IntersectionObserver(e=>{S.vis=e[e.length-1].isIntersecting;run()},{threshold:.01});S.io.observe(box);S.vis=true;run()},
 stop(){S.on=0;cancelAnimationFrame(S.raf);if(S.io)S.io.disconnect();S.vis=false}}
})();
