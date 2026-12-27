/* ===== «Стрелочки»: стрелка улетает по прямой, если перед ней никого ===== */
const DX=[0,1,0,-1],DY=[-1,0,1,0];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* фигуры: u, v от -1 до 1 */
const SH={box:()=>1,round:(u,v)=>u*u+v*v<=1.04,rhomb:(u,v)=>Math.abs(u)+Math.abs(v)<=1.1,
 heart:(u,v)=>{const x=u*1.16,y=-v*1.12+.12;return (x*x+y*y-.86)**3-x*x*y*y*y*1.25<=0},
 clover:(u,v)=>[[0,-.55],[-.55,.02],[.55,.02]].some(([a,b])=>(u-a)**2+(v-b)**2<=.21)||Math.abs(u)<.42&&Math.abs(v)<.4||Math.abs(u-.04)<.13&&v>.2,
 cat:(u,v)=>(u/.98)**2+((v-.22)/.78)**2<=1||v>-1.02&&v<0&&Math.abs(Math.abs(u)-.66+(v+1)*.1)<.13+(v+1.02)*.34,
 ring:(u,v)=>{const r=u*u+v*v;return r<=1.05&&r>=.11},cross:(u,v)=>Math.abs(u)<.42||Math.abs(v)<.42,
 star:(u,v)=>{const a=Math.atan2(u,-v),r=Math.hypot(u,v),k=Math.PI/5,m=Math.abs(((a%(2*k))+2*k)%(2*k)-k)/k;return r<=.52+.55*m**1.15&&r<=1.08},
 crown:(u,v)=>v>.45||v>-1&&v>=(-1+1.9*Math.abs(((u+1)*1.5+.5)%1-.5))-.02,
 cup:(u,v)=>v<.35&&Math.abs(u+.14)<.74-Math.max(0,v)*.35||v>=.35&&v<.62&&Math.abs(u+.14)<.2||v>=.62&&Math.abs(u+.14)<.56||v<.2&&v>-.75&&u>.5&&(u<1&&(v<-.45||v>-.1||u>.76))};
const ORD=['box','round','rhomb','heart','cross','clover','cat','ring','crown','star','cup'];
/* обычные уровни спокойные; каждый десятый сложный, каждый пятидесятый — жесть */
const kindOf=n=>n%50===0?2:n%10===0?1:0;
const lvl=n=>{const k=kindOf(n),s=k===2?'box':n<4?'box':ORD[(n-3)%ORD.length];if(k===2)return{c:22,r:31,s,max:19,n,k,dr:7};if(k===1){const c=17+Math.min(3,Math.floor(n/30));return{c,r:Math.round(c*(s==='box'?1.3:s==='crown'?.95:1.15)),s,max:22,n,k,dr:5+n/10%3}}
 const c=n<4?4+n*2:Math.min(16,8+Math.floor(n*.3));return{c,r:Math.round(c*(s==='box'?1.2:s==='crown'?.9:1.08)),s,max:Math.min(14,3+Math.floor(n*.6)),n,k,dr:3}};
/* Строим с конца: стрелка, которую поставили последней, улетает первой. Перед каждой новой путь наружу свободен,
   поэтому уровень всегда решается, и зайти в тупик нельзя: улетевшая стрелка только освобождает место. */
function build(L,R){const W=L.c,H=L.r,N=W*H,mask=new Uint8Array(N),oc=new Int16Array(N).fill(-1),A=[],f=SH[L.s];let tot=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(f((x+.5)/W*2-1,(y+.5)/H*2-1)){mask[y*W+x]=1;tot++}
 const free=i=>i>=0&&mask[i]&&oc[i]<0,at=(x,y)=>x<0||y<0||x>=W||y>=H?-1:y*W+x;
 const ray=(i,d)=>{let x=i%W,y=i/W|0,n=0;const r=[];for(;;){x+=DX[d];y+=DY[d];const j=at(x,y);if(j<0)return{r,n};if(oc[j]>=0)return null;r.push(j);if(mask[j])n++}};
 const nb=i=>{const x=i%W,y=i/W|0;return[0,1,2,3].map(d=>at(x+DX[d],y+DY[d]))};
 for(;;){let best=null,bs=-1;for(let i=0;i<N;i++){if(!free(i))continue;const x=i%W,y=i/W|0;for(let d=0;d<4;d++){const b=at(x-DX[d],y-DY[d]);if(!free(b))continue;const q=ray(i,d);if(!q)continue;const s=q.n+R()*(3+W*.45);if(s>bs){bs=s;best=[i,d,b,q.r]}}}
  if(!best)break;const[h,d,b,rr]=best,own=new Set([h,b,...rr]),P=[h,b],want=2+Math.floor((R()**1.5)*L.max+R()*3);let dir=d;
  while(P.length<want){const c=P[P.length-1],n=nb(c).map((j,k)=>[j,k]).filter(([j])=>free(j)&&!own.has(j));if(!n.length)break;n.forEach(o=>{const e=nb(o[0]).filter(j=>free(j)&&!own.has(j)).length;o[2]=e*1.1+R()*2.2-((o[1]+2)%4===dir?.8:0)});n.sort((a,b)=>a[2]-b[2]);const[j,k]=n[0];dir=(k+2)%4;P.push(j);own.add(j)}
  const id=A.length;P.forEach(j=>oc[j]=id);A.push({p:P.reverse(),d,ray:rr})}
 /* пустоты добираем хвостами, если они не перекроют путь тем, кто улетает раньше */
 for(let go=1;go;){go=0;for(let i=0;i<N;i++){if(!free(i))continue;for(const j of nb(i)){if(j<0||oc[j]<0)continue;const a=oc[j],q=A[a];if(q.p[0]!==j||q.ray.includes(i)||q.p.length>L.max+8)continue;if(A.some((z,k)=>k>a&&z.ray.includes(i)))continue;q.p.unshift(i);oc[i]=a;go=1;break}}}
 const used=A.reduce((s,a)=>s+a.p.length,0),open=A.filter(a=>a.ray.every(j=>oc[j]<0)).length;return{W,H,A,oc,fill:used/tot,open:open/A.length,L}}
function level(n){const L=lvl(n),G0=[];for(let t=0;t<(L.k===2?14:L.k?34:12);t++){const g=build(L,rng(n*7919+t*104729+11));G0.push([g.fill*3-g.open*(L.k?4:1.4),g])}G0.sort((a,b)=>b[0]-a[0]);if(!L.k)return G0[0][1];
 /* сложные: из лучших берём тот, где выбор на каждом ходу узкий, а ключевых стрелок больше */
 let b=null,bs=-99;for(const[f,g]of G0.slice(0,L.k===2?6:12)){const w=walk(g),v=f*1.6+Math.min(w.br,5)*1.1-w.op*.32+Math.min(g.A.length,90)*(L.k===2?.02:.035);if(v>bs){bs=v;b=g}}return b}
/* пройти уровень, каждый раз выбирая самую полезную стрелку */
function walk(g){const B={...g,oc:g.oc.slice(),A:g.A.map(a=>({...a,off:false}))};let br=0,op=0,n=0;for(let l=B.A.length;l;l--){const q=gains(B),K=Object.keys(q);let i=K[0];for(const k of K)if(q[k].length>q[i].length)i=k;op+=K.length;n++;if(q[i].length>2)br++;B.A[i].off=true;B.A[i].p.forEach(j=>B.oc[j]=-1)}return{br,op:op/n}}
/* что откроет каждая свободная стрелка: сколько новых станут свободны */
function gains(B){const A=B.A,fr=[],bl=A.map((a,i)=>{if(a.off)return null;const s=new Set;for(const j of a.ray)if(B.oc[j]>=0)s.add(B.oc[j]);if(!s.size)fr.push(i);return s}),g={};fr.forEach(i=>g[i]=[]);bl.forEach((s,k)=>{if(s&&s.size===1){const i=s.values().next().value;if(g[i])g[i].push(k)}});return g}
/* сколько клеток до препятствия; id — кто мешает, -1 — путь свободен */
function look(B,a){let k=0;for(const j of a.ray){if(B.oc[j]>=0)return{k,id:B.oc[j]};k++}return{k,id:-1}}

const DROP='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 2.500c3.800 4.700 6.500 8 6.500 11.700a6.500 6.500 0 0 1-13 0C5.500 10.500 8.200 7.200 12 2.500z"/></svg>';
function arrows(){const g0=G.api.get()||{},mx=Math.max(1,(g0.ar||{}).max||1);let n=Math.min(mx,Math.max(1,(g0.ar||{}).lv||mx)),B,drops,hints,streak,miss,left,over,log=[],rp=null,raf=0,s=20,ox=0,oy=0,w=0,h=0,sel=-1,hint=-1,hT=0,t00=0,few=0;const mv=new Map();
 const U=G.ui=shell('arrows',{label:'Поле со стрелками. Нажми на стрелку, перед которой пусто',side:`<div class="gm-hud"><span class="gm-dr" role="img"></span><span class="gm-lf"></span></div><div class="gm-bt"><button type="button" class="gm-b" data-gm="hint">${ICO.hint}<span>Подсказка</span><em></em></button><button type="button" class="gm-b" data-gm="again">${ICO.redo}<span>Заново</span></button></div><p class="gm-help">Нажми на стрелку, и она улетит туда, куда смотрит. Если на пути другая, потеряешь каплю. Каждый десятый уровень сложный, каждый пятидесятый жесть.</p>`});
 const hud=()=>{const d=U.q('.gm-dr');d.classList.toggle('many',B.L.dr>3);d.innerHTML=Array.from({length:B.L.dr},(_,i)=>`<i class="${i<drops?'':'out'}">${DROP}</i>`).join('');d.setAttribute('aria-label',`Капель: ${drops}`);U.q('.gm-lf').innerHTML=`<b>${left}</b> <span>${plural(left,'стрелка','стрелки','стрелок').replace(/^\d+ /,'')}</span>`;U.q('[data-gm=hint] em').textContent=hints;const M=(G.api.get().ar||{}).max||1;U.title(`<button type="button" class="gm-nv" data-gm="prev" aria-label="Предыдущий уровень" ${n<2?'disabled':''}>‹</button><span>Уровень ${n}${B.L.k?`<small class="gm-hk k${B.L.k}">${B.L.k===2?'жесть':'сложный'}</small>`:''}</span><button type="button" class="gm-nv" data-gm="next" aria-label="Следующий уровень" ${n>=M?'disabled':''}>›</button>`)};
 const keep=()=>{if(over||!B)return;G.api.loc('run_ar2',{n,drops,hints,miss,log,gone:B.A.map((a,i)=>a.off?i:-1).filter(i=>i>=0)})};
 function start(lv,run){n=lv;save(x=>{x.ar={...(x.ar||{}),lv:n,max:Math.max(n,(x.ar||{}).max||1)}});B=level(n);drops=B.L.dr;hints=3;log=[];rp=null;U.rep();U.res();streak=0;miss=0;few=0;over=false;sel=hint=-1;mv.clear();B.A.forEach(a=>{a.off=false;a.x=a.p.map(i=>i%B.W);a.y=a.p.map(i=>i/B.W|0)});if(run){drops=run.drops;hints=run.hints;miss=run.miss;log=run.log||[];run.gone.forEach(i=>rem(i))}left=B.A.filter(a=>!a.off).length;t00=performance.now();U.over('');hud();size();if(!run){if(B.L.k)U.cat.say(B.L.k===2?'hell_start':'hard_start',{f:1,top:1,n});else greet('ar_start',{n:left})}else U.cat.say('back',{f:1})}
 const rem=i=>{const a=B.A[i];a.off=true;a.p.forEach(j=>B.oc[j]=-1)};
 function size(){const r=U.st.getBoundingClientRect();w=Math.floor(r.width);h=Math.floor(r.height);if(!w||!h)return;U.fit(w,h);s=Math.min((w-18)/(B.W-.2),(h-18)/(B.H-.2),46);ox=(w-(B.W-1)*s)/2;oy=(h-(B.H-1)*s)/2;tick()}
 /* ломаная стрелки, сдвинутая на d клеток вперёд */
 function pts(a,d){const X=a.x,Y=a.y,L=X.length-1,o=[],get=t=>{if(t>=L)return[X[L]+DX[a.d]*(t-L),Y[L]+DY[a.d]*(t-L)];const i=Math.floor(t),f=t-i;return[X[i]+(X[i+1]-X[i])*f,Y[i]+(Y[i+1]-Y[i])*f]};o.push(get(d));for(let i=Math.floor(d)+1;i<=L&&i<d+L;i++)o.push([X[i],Y[i]]);o.push(get(d+L));return o}
 function draw(a,d,col,al,wd=1){const c=U.x,P=pts(a,d),lw=Math.max(2.1,s*.155)*wd,z=Math.max(4.6,s*.3)*Math.min(wd,1.25),e=P[P.length-1],ex=ox+e[0]*s,ey=oy+e[1]*s;c.globalAlpha=al;c.strokeStyle=c.fillStyle=col;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.beginPath();P.forEach((q,i)=>{const x=ox+q[0]*s,y=oy+q[1]*s;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
  const dx=DX[a.d],dy=DY[a.d];c.beginPath();c.moveTo(ex+dx*z*1.15,ey+dy*z*1.15);c.lineTo(ex-dx*z*.55-dy*z*.95,ey-dy*z*.55+dx*z*.95);c.lineTo(ex-dx*z*.55+dy*z*.95,ey-dy*z*.55-dx*z*.95);c.closePath();c.lineWidth=lw*.55;c.fill();c.stroke();c.globalAlpha=1}
 function frame(now){raf=0;const c=U.x;c.clearRect(0,0,w,h);if(rp){B.A.forEach((a,i)=>{if(rp.gone.has(i)||i===rp.i||rp.op.has(i)||i===rp.hit||i===rp.alt)return;draw(a,0,GD('#3A2118','#EADFD8'),.2)});rp.op.forEach(i=>draw(B.A[i],0,'#1C8F87',1,1.15));if(rp.hit>=0)draw(B.A[rp.hit],0,GD('#8F4A2A','#FFB48A'),1,1.2);if(rp.alt>=0)draw(B.A[rp.alt],0,'#4C8A3A',1,1.35);const a=B.A[rp.i],L=a.x.length-1,X=ox+a.x[L]*s,Y=oy+a.y[L]*s;c.strokeStyle=CLS[rp.c][1];c.globalAlpha=.35;c.lineWidth=2.5;c.setLineDash([5,6]);c.beginPath();c.moveTo(X,Y);const k=rp.hit>=0?look(B0(rp.gone),a).k+.6:60;c.lineTo(X+DX[a.d]*k*s,Y+DY[a.d]*k*s);c.stroke();c.setLineDash([]);c.globalAlpha=1;draw(a,0,CLS[rp.c][1],1,1.45);return}let more=false;const intro=RM()?1:(now-t00)/420;if(intro<1.6)more=true;
  B.A.forEach((a,i)=>{const m=mv.get(i);if(a.off&&!m)return;let d=0,col=GD('#3A2118','#EADFD8'),al=1,wd=1;
   if(!m&&intro<1.6){const q=Math.max(0,Math.min(1,intro-i/B.A.length*.6));al=q}
   if(m){const t=(now-m.t)/1000;if(m.k==='fly'){d=9*t+46*t*t;col='#E2662A';al=1;if(d>m.end){mv.delete(i);return}more=true}
    else if(m.k==='hit'){const T=.17+m.d*.012,q=t/T;if(q>=3.4){mv.delete(i)}else{more=true;d=q<1?m.d*q*q:q<2.4?m.d*(1-((q-1)/1.4))**2:0;col='#C8232C'}}
    else if(m.k==='shk'){const q=t/.34;if(q>=1)mv.delete(i);else{more=true;c.save();c.translate(Math.sin(q*22)*3*(1-q),0);draw(a,0,GD('#8F4A2A','#FFB48A'),1,1.15);c.restore();return}}}
   if(!m&&i===sel){col='#B84E1A';wd=1.4}if(!m&&i===hint){col='#23753A';wd=1.25+Math.sin(now/130)*.25;more=true}
   draw(a,d,col,al,wd)});
  if(more)tick()}
 /* занятость поля, когда улетели только gone */
 const B0=gone=>{const oc=new Int16Array(B.W*B.H).fill(-1);B.A.forEach((a,i)=>{if(!gone.has(i))a.p.forEach(j=>oc[j]=i)});return{...B,oc}};
 const tick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 /* ближайшая к пальцу стрелка: промах между линиями не страшен */
 function hit(e){const r=U.cv.getBoundingClientRect(),px=(e.clientX-r.left-ox)/s,py=(e.clientY-r.top-oy)/s;let b=-1,bd=Math.max(.75,24/s);B.A.forEach((a,i)=>{if(a.off)return;const L=a.x.length-1;for(let k=0;k<L;k++){const x=a.x[k],y=a.y[k],vx=a.x[k+1]-x,vy=a.y[k+1]-y,t=Math.max(0,Math.min(1,(px-x)*vx+(py-y)*vy)),d=Math.hypot(px-x-vx*t,py-y-vy*t);if(d<bd){bd=d;b=i}}const hd=Math.hypot(px-a.x[L]-DX[a.d]*.25,py-a.y[L]-DY[a.d]*.25)-.06;if(hd<bd){bd=hd;b=i}});return b}
 function shoot(i){if(over||i<0||B.A[i].off||(mv.get(i)||{}).k==='hit')return;const a=B.A[i],q=look(B,a);hint=-1;U.cat.poke();
  if(q.id<0){const gn=gains(B),my=gn[i]?gn[i].length:0,al=Object.keys(gn).reduce((b,k)=>gn[k].length>(b<0?-1:gn[b].length)?+k:b,-1),mx=al<0?0:gn[al].length,cl=my>=3?'br':my===2?'gr':my===mx&&mx?'be':mx-my>=3?'in':'ok';log.push([i,cl,my,mx,al]);rem(i);left--;streak++;const hd=[a.x[a.x.length-1],a.y[a.y.length-1]],lim=[hd[1]*s+oy,w-ox-hd[0]*s,h-oy-hd[1]*s,hd[0]*s+ox][a.d]/s;if(!RM())mv.set(i,{k:'fly',t:performance.now(),end:lim+a.x.length+1});hud();
   if(!left)return win();if(cl==='br'){pop(i);U.cat.say('brill',{n:my,f:B.L.k>0})}else if(streak&&streak%6===0)U.cat.say('combo',{n:streak});else if(left<=4&&!few&&B.A.length>10){few=1;U.cat.say('few')}else if(cl==='in'&&B.L.k&&Math.random()<.5)U.cat.say('miss');else if(Math.random()<(U.cat.since()>9000?.6:.2))U.cat.say('good');keep()}
  else{log.push([i,'bl',0,0,q.id]);drops--;miss++;streak=0;mv.set(i,{k:'hit',t:performance.now(),d:Math.max(.3,q.k+.5)});setTimeout(()=>{if(G.ui===U&&!B.A[q.id].off){mv.set(q.id,{k:'shk',t:performance.now()});tick()}},180);hud();const dr=U.q('.gm-dr');dr.classList.remove('no');void dr.offsetWidth;dr.classList.add('no');if(!drops)return lose();U.cat.say(drops===1&&Math.random()<.6?'last':'bad',drops===1?{f:1}:{});keep()}
  tick()}
 /* значок над стрелкой, которая открыла сразу несколько */
 function pop(i){const a=B.A[i],L=a.x.length-1,e=el(`<b class="gm-pop" style="left:${Math.max(24,Math.min(w-24,ox+a.x[L]*s))}px;top:${Math.max(30,oy+a.y[L]*s)}px">${bdg('br')}</b>`,U.st);setTimeout(()=>e.remove(),1100)}
 const cnt=k=>log.filter(x=>x[1]===k).length,acc=()=>{const V={br:1,gr:1,be:1,ok:.92,in:.6,bl:0};return log.length?Math.round(log.reduce((t,x)=>t+V[x[1]],0)/log.length*100):0};
 const stat=()=>B.L.k?[[cnt('br'),'Блестящие','br'],[cnt('gr')+cnt('be'),'Лучшие','be'],[cnt('bl'),'Зевки','bl']]:[[log.length-miss,'улетело'],[miss,word(miss,'промах','промаха','промахов')],[drops+'/'+B.L.dr,'капель']];
 function win(){over=true;G.api.loc('run_ar2',null);const last=n,k=B.L.k;save(x=>{const a=x.ar||{};x.ar={...a,lv:n+1,max:Math.max(n+1,a.max||1),st:{...(a.st||{}),[n]:Math.max(drops,(a.st||{})[n]||0)}}});sent('ar',{n,dr:drops,br:cnt('br'),t:Math.round((performance.now()-t00)/1000)});tick();if(!k)U.cat.say(miss?'win':'clean',{f:1,top:1});
  setTimeout(()=>{if(G.ui!==U||n!==last||!over)return;hud();U.res({k:'w',p:k===2?.75:k?.45:.16,ev:miss?'win':'clean',title:k===2?'Жесть пройдена':k?'Сложный пройден':`Уровень ${n} пройден`,sub:k?`Уровень ${n}, точность ${acc()}%`:miss?'':'Без единого промаха',st:stat(),go:k?['Разбор партии','rep']:['Дальше','nextgo'],alt:k?['Дальше','nextgo']:['Ещё раз','again']})},RM()?200:900)}
 function lose(){over=true;G.api.loc('run_ar2',null);tick();U.cat.say('lose',{f:1});const k=B.L.k;setTimeout(()=>{if(G.ui===U&&over&&!drops)U.res({k:'l',p:k===2?.75:k?.45:.18,ev:'lose',title:'Капли кончились',sub:`Осталось ${plural(left,'стрелка','стрелки','стрелок')}`,st:stat(),go:k?['Разбор партии','rep']:['Ещё раз','again'],alt:k?['Ещё раз','again']:null})},800)}
 function review(){U.res();mv.clear();const R=RPT[U.cat.who].a,fst=Math.max(0,log.findIndex(x=>/br|bl/.test(x[1])));U.rep({cls:log.map(x=>x[1]),acc:acc(),i:fst,go:k=>{const[i,c,g,m,al]=log[k],gone=new Set(log.slice(0,k).filter(x=>x[1]!=='bl').map(x=>x[0])),b=B0(gone);let op=new Set;if(c!=='bl'){const o={...b,A:b.A.map((a,j)=>({...a,off:gone.has(j)}))};op=new Set(gains(o)[i]||[])}rp={i,c,gone,op,hit:c==='bl'?al:-1,alt:c==='in'?al:-1};tick();U.cat.tell(pick(RPT[U.cat.who].a[c]).replace('{n}',g).replace('{m}',m),{br:'victory',gr:'love',be:'smile',ok:'indifferent',in:'thinking',bl:'disappointed'}[c],c==='bl'?'no':c==='br'?'up':'',1)}})}
 const M=()=>(G.api.get().ar||{}).max||1;
 G.game={act(k){if(k==='rep')review();if(k==='repx'){rp=null;U.rep();tick();left?start(n):start(Math.min(n+1,M()))}if(k==='again')start(n);if(k==='nextgo')start(n+1);if(k==='prev'&&n>1)start(n-1);if(k==='next'&&n<M())start(n+1);
   if(k==='hint'&&!over){if(!hints){U.cat.say('nohint',{f:1});return}const i=B.A.findIndex(a=>!a.off&&look(B,a).id<0);if(i<0)return;hints--;hint=i;clearTimeout(hT);hT=setTimeout(()=>{hint=-1;tick()},4500);hud();U.cat.say('hint',{f:1});tick();keep()}},
  live:()=>!over,win:()=>{while(!over){const i=B.A.findIndex(a=>!a.off&&look(B,a).id<0);mv.delete(i);shoot(i)}},stop(){cancelAnimationFrame(raf);clearTimeout(hT);keep()},_:()=>({B,shoot,look:i=>look(B,B.A[i]),hit,at:i=>{const a=B.A[i],L=a.x.length-1,r=U.cv.getBoundingClientRect();return[r.left+ox+a.x[L]*s,r.top+oy+a.y[L]*s]},s,left,drops})};
 let dn=0;on(U.cv,'pointerdown',e=>{if(over||rp||e.button)return;e.preventDefault();dn=1;try{U.cv.setPointerCapture(e.pointerId)}catch{}sel=hit(e);tick()});
 on(U.cv,'pointermove',e=>{if(over)return;if(!dn&&e.pointerType!=='mouse')return;const i=hit(e);if(i!==sel){sel=i;U.cv.style.cursor=i>=0?'pointer':'default';tick()}});
 on(U.cv,'pointerup',e=>{if(!dn)return;dn=0;const i=hit(e);sel=e.pointerType==='mouse'?i:-1;shoot(i);tick()});on(U.cv,'pointercancel',()=>{dn=0;sel=-1;tick()});on(U.cv,'pointerleave',()=>{if(!dn){sel=-1;tick()}});
 on(document,'visibilitychange',()=>{if(document.hidden)keep();else if(!over)U.cat.say('back')});on(window,'pagehide',keep);
 const ro=new ResizeObserver(()=>{if(B)size()});ro.observe(U.st);G.off.push(()=>ro.disconnect());
 const run=G.api.loc('run_ar2');start(run&&run.n===n?n:n,run&&run.n===n&&run.gone&&run.gone.length?run:null)}
