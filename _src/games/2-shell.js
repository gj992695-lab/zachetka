/* ===== общий экран игры: шапка, кот с репликами, поле, кнопки ===== */
const el=(h,p)=>{const t=document.createElement('template');t.innerHTML=h.trim();const n=t.content.firstElementChild;p&&p.append(n);return n};
/* картинка с колбэком: пока едет, рисуем без неё */
const SPR={},spr=(u,cb)=>{let q=SPR[u];if(!q){q=SPR[u]={im:new Image,cb:[],ok:0};q.im.onload=()=>{q.ok=1;q.cb.splice(0).forEach(f=>f())};q.im.onerror=()=>{delete SPR[u];q.cb.splice(0).forEach(f=>f())};q.im.src=u}if(cb)q.ok?cb():q.cb.push(cb);return q.ok?q.im:null};
/* большие коты: лист 3×3 */
const BIG=['win','loss','draw','void','back','face_down','chess','captain','referee'],bigSt=(w,n)=>{const i=BIG.indexOf(n);return`background-image:url(${BIGU[w]});background-size:300% 300%;background-position:${i%3*50}% ${Math.floor(i/3)*50}%`},bigCat=(w,n)=>`<i style="${bigSt(w,n)}"></i>`;
const BIGU={lat:'/img/gmb_lat.b7b8bb.webp',ste:'/img/gmb_ste.4be4be.webp'};
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,DPR=()=>Math.min(3,window.devicePixelRatio||1);
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const IC=(d,w=2.2)=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO={back:IC('<path d="M15 5l-7 7 7 7"/>'),hint:IC('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.600 10.800c.7.600 1.100 1.400 1.100 2.200h5c0-.8.4-1.600 1.100-2.200A6 6 0 0 0 12 3z"/>'),redo:IC('<path d="M4 12a8 8 0 1 1 2.500 5.800M4 12V7M4 12h5"/>'),pause:IC('<path d="M9 5v14M15 5v14"/>',3),play:IC('<path d="M8 5l11 7-11 7z"/>'),l:IC('<path d="M15 5l-7 7 7 7"/>',2.800),r:IC('<path d="M9 5l7 7-7 7"/>',2.800),rot:IC('<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v4.500h-4.500"/>',2.600),dn:IC('<path d="M5 9l7 7 7-7"/>',2.800),drop:IC('<path d="M6 5l6 6 6-6M6 12l6 6 6-6"/>',2.600),hold:IC('<path d="M7 4v12M7 4L3.500 7.500M7 4l3.500 3.500M17 20V8M17 20l3.500-3.500M17 20l-3.500-3.500"/>')};
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return `${n} ${m===1&&h!==11?a:m>1&&m<5&&(h<12||h>14)?b:c}`};
const esc0=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const word=(n,a,b,c)=>plural(n,a,b,c).replace(/^\d+ /,'');
const G={ui:null,g:'',game:null,api:null};
const save=f=>{const d=G.api.get()||{};f(d);G.api.set(d)};
const catOf=()=>(G.api.get()||{}).cat==='ste'?'ste':'lat';

/* ---------- кот ---------- */
function coach(root){const box=root.querySelector('.gm-coach'),cat=box.querySelector('.gm-cat'),bub=box.querySelector('.gm-say'),p=bub.querySelector('p');let who=catOf(),last=0,quiet=0,tw=0,idT=0,off=0,hd=0;const used={},C={who,h:''};
 const face=(e,cls)=>{const i=Math.max(0,EMO.indexOf(e));cat.style.backgroundPosition=`${i%6*20}% ${Math.floor(i/6)*50}%`;cat.classList.remove('up','no');if(cls){void cat.offsetWidth;cat.classList.add(cls)}};
 const dress=()=>{cat.style.backgroundImage=`url(${G.api.img[who]})`;cat.setAttribute('aria-label',who==='ste'?'Степан':'Латиша');const b=root.querySelector('.gm-swap i');b.style.backgroundImage=`url(${G.api.img[who==='ste'?'lat':'ste']})`;root.querySelector('.gm-swap').setAttribute('aria-label',who==='ste'?'Позвать Латишу':'Позвать Степана')};
 const LT={arrows:'a',blocks:'b',sudoku:'s',chess:'c',sea:'m'};
 /* реплика висит, пока её читают, потом облачко прячется */
 const show=(t,slow,stay)=>{const hh=bub.querySelector('b');hh.innerHTML=C.h||'';hh.hidden=!C.h;C.h='';p.hidden=!t;clearInterval(tw);clearTimeout(hd);if(!stay)hd=setTimeout(()=>box.classList.remove('on'),slow?14000:Math.max(5200,2600+t.length*75));bub.classList.toggle('void',!!slow);box.classList.add('on');if(!slow||RM()){p.textContent=t;bub.classList.remove('in');void bub.offsetWidth;bub.classList.add('in');return}let i=0;p.textContent='';tw=setInterval(()=>{p.textContent=t.slice(0,++i);if(i>=t.length)clearInterval(tw)},55)};
 /* реплика без повторов, пока не кончится список */
 const line=(k,L)=>{const u=used[k]=used[k]&&used[k].length<L.length?used[k]:[];const c=L.map((_,i)=>i).filter(i=>!u.includes(i)),i=pick(c);u.push(i);return L[i]};
 const BAD=/^(bad|hole|su_bad|ch_bl)$/;
 C.line=ev=>{const d=SAY[who][ev];return d?{t:line(who+ev,d[1]),e:pick(d[0].split(' '))}:null};C.tell=(t,e,cls,stay)=>{if(off)return;last=Date.now();poke();face(e||'smile',cls);show(t,0,stay)};C.since=()=>Date.now()-last;
 /* концовка, от которой пусто внутри: без повторов, пока не кончатся */
 C.fin=res=>{const g=G.api.get()||{},seen=g.e||[],A=END.map((v,i)=>[...v.slice(0,3),v[3]||'',i]).filter(v=>(!v[0]||v[0]===LT[G.g])&&v[1]===res&&(!v[3]||v[3]===who));let P=A.filter(v=>!seen.includes(v[4]));if(!P.length)P=A;const own=P.filter(v=>v[0]),v=pick(own.length&&Math.random()<.6?own:P);save(x=>{x.e=[...(P===A?seen.filter(i=>!A.some(a=>a[4]===i)):seen),v[4]]});return v[2]};
 C.say=(ev,o={})=>{const now=Date.now(),d=SAY[who][ev];if(!d||off)return;poke();if(now<quiet&&!o.top)return;if(!o.f&&now-last<(BAD.test(ev)?900:2200))return;
  if(BAD.test(ev)&&!o.f){const g=G.api.get()||{},n=(g.bad||0)+1;save(x=>{x.bad=n});const V=VOID.map((v,i)=>[...v,i]).filter(v=>!v[0]||v[0]===LT[G.g]),seen=g.v||[];
   if(C.force||n>6&&Math.random()<1/60&&now-(g.vAt||0)>36e5){C.force=0;let L=V.filter(v=>!seen.includes(v[2]));if(!L.length)L=V;const v=pick(L);save(x=>{x.v=[...(L===V?[]:seen),v[2]];x.vAt=now});last=now;quiet=now+14000;face(pick(['dejected','silent_tears','indifferent']));show(v[1],1);return}}
  last=now;face(o.e||pick(d[0].split(' ')),/^(bad|hole|lose|over|su_bad|su_lose|ch_bl|ch_capd|se_ouch|se_lost|se_mine)$/.test(ev)?'no':/^(combo|win|clean|cl2|cl4|record|brill|su_row|su_num|ch_good|se_sunk|se_hit)$/.test(ev)?'up':'');show(line(who+ev,d[1]).replace('{n}',o.n??'').replace('{s}',o.s??''))};
 C.face=face;C.hush=()=>{off=1;clearTimeout(idT);clearTimeout(hd);clearInterval(tw)};
 const poke=()=>{clearTimeout(idT);idT=setTimeout(()=>{if(!document.hidden&&G.game&&G.game.live&&G.game.live())C.say('idle',{f:1});else poke()},19000)};C.poke=poke;
 C.swap=()=>{who=C.who=who==='ste'?'lat':'ste';save(x=>{x.cat=who});dress();C.say('hello',{f:1,top:1})};dress();face('smile');return C}

/* ---------- экран ---------- */
function shell(g,o){const r=el(`<div class="gm" data-g="${g}"><header class="gm-top"><button type="button" class="gm-ib" data-gm="back" aria-label="К списку игр">${ICO.back}</button><h1 class="gm-t"></h1><button type="button" class="gm-swap" data-gm="swap"><i></i></button></header>
 <div class="gm-in"><div class="gm-col"><div class="gm-coach"><i class="gm-cat" role="img"></i><div class="gm-say" aria-live="polite"><b class="gm-sh" hidden></b><p></p></div></div><div class="gm-stage"><canvas class="gm-cv" tabindex="0" aria-label="${o.label}"></canvas>${o.stage||''}<div class="gm-over" hidden></div></div></div><aside class="gm-side">${o.side}</aside></div><div class="gm-page" hidden></div><div class="gm-res" hidden></div></div>`,document.body);
 document.body.classList.add('gm-on');const U={r,cv:r.querySelector('.gm-cv'),st:r.querySelector('.gm-stage'),q:s=>r.querySelector(s),title:t=>{r.querySelector('.gm-t').innerHTML=t}};U.x=U.cv.getContext('2d');
 U.fit=(w,h)=>{const d=DPR();U.cv.width=Math.round(w*d);U.cv.height=Math.round(h*d);U.cv.style.width=w+'px';U.cv.style.height=h+'px';U.x.setTransform(d,0,0,d,0,0)};
 /* сколько места есть под поле; на компьютере экран сжимается до поля и панели, чтобы они стояли рядом */
 U.room=()=>{const b=U.st.getBoundingClientRect(),d=innerWidth>=900,c=r.querySelector('.gm-col'),l=!d&&innerHeight<=500;return{w:d?Math.min(innerWidth,1240)-374:b.width,h:l?b.height:c.clientHeight-(c.querySelector('.gm-coach')||{offsetHeight:0}).offsetHeight,d,l}};U.wide=z=>r.style.setProperty('--iw',z+374+'px');
 U.over=(h)=>{const o=r.querySelector('.gm-over');if(!h){o.hidden=true;o.innerHTML='';return}o.innerHTML=`<div class="gm-card">${h}</div>`;o.hidden=false};
 U.page=h=>{const o=r.querySelector('.gm-page');o.hidden=!h;o.innerHTML=h||'';o.scrollTop=0;return o};
 /* итог партии. w — победа, l — поражение, d — ничья; p — как часто концовка опустошает */
 U.res=o=>{const b=r.querySelector('.gm-res');if(!o){b.hidden=true;b.innerHTML='';return}const w=U.cat.who,dk=o.k!=='d'&&(G.fin||Math.random()<(o.p??.16));G.fin=0;const L=dk?{t:U.cat.fin(o.k)}:U.cat.line(o.ev)||{t:''},pic=dk?pick(o.k==='w'||o.pic?['void','back']:['void','back','face_down']):o.pic?o.pic:{w:'win',l:'loss',d:'draw'}[o.k],tn=!dk?0:Math.random()<.4?2:1;
  b.className='gm-res t'+tn;b.innerHTML=`<div class="gm-rc" role="dialog" aria-label="${o.title}"><button type="button" class="gm-x" data-gm="resx" aria-label="Закрыть и посмотреть поле">×</button><h2>${o.title}</h2>${o.sub?`<p>${o.sub}</p>`:''}<div class="gm-rm"><i class="gm-rcat" role="img" aria-label="${w==='ste'?'Степан':'Латиша'}" style="${bigSt(w,pic)}"></i><div class="gm-rs">${esc0(L.t.replace('{n}',o.n??''))}</div></div>${o.st?`<ul class="gm-rt">${o.st.map(([v,l,k])=>`<li><b>${v}</b><span>${k?bdg(k):''}${l}</span></li>`).join('')}</ul>`:''}${o.x||''}<div class="gm-rg"><button type="button" class="gm-go" data-gm="${o.go[1]}">${o.go[0]}</button>${o.alt?`<button type="button" class="gm-g2" data-gm="${o.alt[1]}">${o.alt[0]}</button>`:''}</div></div>`;b.hidden=false};
 /* разбор партии: листаем ходы, кот объясняет каждый */
 U.rep=o=>{const sd=r.querySelector('.gm-side');let bx=sd.querySelector('.gm-rep');if(!o){bx&&bx.remove();sd.classList.remove('is-rep');U.rp=null;return}if(!bx)bx=el('<div class="gm-rep"></div>',sd);sd.classList.add('is-rep');let i=o.i||0;const C={};o.cls.forEach((c,k)=>{if(c&&(!o.mine||o.mine(k)))C[c]=(C[c]||0)+1});
  bx.innerHTML=`${o.gr||''}<div class="gm-rq">${o.acc!=null?`<b title="Точность">${o.acc}%</b>`:''}${Object.keys(CLS).filter(c=>C[c]).map(c=>`<button type="button" data-rk="${c}" aria-label="${CLS[c][2]}: ${C[c]}">${bdg(c)}${C[c]}</button>`).join('')}</div><div class="gm-rl">${o.cls.map((c,k)=>`<button type="button" data-ri="${k}">${o.lab?`<span>${o.lab(k)}</span>`:''}${c?bdg(c):o.lab?'':'·'}</button>`).join('')}</div><div class="gm-rn"><button type="button" class="gm-b" data-rs="-1" aria-label="Предыдущий ход">${ICO.l}</button><button type="button" class="gm-b" data-rs="1" aria-label="Следующий ход">${ICO.r}</button><button type="button" class="gm-b" data-gm="repx">Готово</button></div>`;
  const go=k=>{i=Math.max(0,Math.min(o.cls.length-1,k));bx.querySelectorAll('[data-ri]').forEach((b,j)=>b.classList.toggle('on',j===i));const b=bx.querySelector('.gm-rl .on');if(b){const w=b.parentNode;w.scrollTo({left:b.offsetLeft-w.clientWidth/2+b.offsetWidth/2,top:b.offsetTop-w.clientHeight/2,behavior:RM()?'auto':'smooth'})}o.go(i)};
  bx.onclick=e=>{const g=e.target.closest('.ch-gr');if(g){const q=g.getBoundingClientRect();go(Math.round((e.clientX-q.left)/q.width*(o.cls.length-1)));return}const b=e.target.closest('button');if(!b)return;if(b.dataset.ri)go(+b.dataset.ri);if(b.dataset.rs)go(i+ +b.dataset.rs);if(b.dataset.rk){const F=o.cls.map((c,j)=>c===b.dataset.rk&&(!o.mine||o.mine(j))?j:-1).filter(j=>j>=0);go(F.find(j=>j>i)??F[0])}};U.rp={go:d=>go(i+d)};go(i)};
 U.cat=coach(r);r.addEventListener('click',e=>{const b=e.target.closest('[data-gm]');if(!b)return;const k=b.dataset.gm;if(k==='back'){G.api.go('/games');return}if(k==='swap'){U.cat.swap();return}if(k==='resx'){U.res();return}G.game.act&&G.game.act(k,b)});
 return U}
function off(){if(!G.game)return;try{G.game.stop()}catch{}G.ui.cat.hush();G.ui.r.remove();G.off.forEach(f=>f());G.game=G.ui=null;G.g='';document.body.classList.remove('gm-on')}
const on=(t,e,f,o)=>{t.addEventListener(e,f,o);G.off.push(()=>t.removeEventListener(e,f,o))};
/* если по расписанию сейчас пара, кот об этом знает */
/* Enter нажимает главную кнопку окошка; пробел нельзя: им бросают фигуру */
const enter=e=>{if(!G.ui)return;if(G.ui.rp&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();G.ui.rp.go(e.key==='ArrowLeft'?-1:1);return}if(e.key!=='Enter')return;const b=G.ui.q('.gm-res:not([hidden]) .gm-go')||G.ui.q('.gm-over:not([hidden]) .gm-go')||G.ui.q('.gm-page:not([hidden]) .gm-go');if(b&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();b.click()}};
function greet(ev,o){const p=G.api.pair&&G.api.pair();if(p&&Math.random()<.5)G.ui.cat.say('pair',{f:1,s:p});else G.ui.cat.say(ev,{f:1,...o})}

/* итог уходит на сервер для доски почёта; без связи полежит в очереди */
const sent=(g,d)=>{try{G.api.res&&G.api.res(g,d)}catch{}};
