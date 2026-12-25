/* ===== общий экран игры: шапка, кот с репликами, поле, кнопки ===== */
const el=(h,p)=>{const t=document.createElement('template');t.innerHTML=h.trim();const n=t.content.firstElementChild;p&&p.append(n);return n};
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,DPR=()=>Math.min(3,window.devicePixelRatio||1);
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const IC=(d,w=2.2)=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO={back:IC('<path d="M15 5l-7 7 7 7"/>'),hint:IC('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.600 10.800c.7.600 1.100 1.400 1.100 2.200h5c0-.8.4-1.600 1.100-2.200A6 6 0 0 0 12 3z"/>'),redo:IC('<path d="M4 12a8 8 0 1 1 2.500 5.800M4 12V7M4 12h5"/>'),pause:IC('<path d="M9 5v14M15 5v14"/>',3),play:IC('<path d="M8 5l11 7-11 7z"/>'),l:IC('<path d="M15 5l-7 7 7 7"/>',2.800),r:IC('<path d="M9 5l7 7-7 7"/>',2.800),rot:IC('<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v4.500h-4.500"/>',2.600),dn:IC('<path d="M5 9l7 7 7-7"/>',2.800),drop:IC('<path d="M6 5l6 6 6-6M6 12l6 6 6-6"/>',2.600),hold:IC('<path d="M7 4v12M7 4L3.500 7.500M7 4l3.500 3.500M17 20V8M17 20l3.500-3.500M17 20l-3.500-3.500"/>')};
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return `${n} ${m===1&&h!==11?a:m>1&&m<5&&(h<12||h>14)?b:c}`};
const G={ui:null,g:'',game:null,api:null};
const save=f=>{const d=G.api.get()||{};f(d);G.api.set(d)};
const catOf=()=>(G.api.get()||{}).cat==='ste'?'ste':'lat';

/* ---------- кот ---------- */
function coach(root){const box=root.querySelector('.gm-coach'),cat=box.querySelector('.gm-cat'),bub=box.querySelector('.gm-say'),p=bub.querySelector('p');let who=catOf(),last=0,quiet=0,tw=0,idT=0,off=0;const used={},C={who};
 const face=(e,cls)=>{const i=Math.max(0,EMO.indexOf(e));cat.style.backgroundPosition=`${i%6*20}% ${Math.floor(i/6)*50}%`;cat.classList.remove('up','no');if(cls){void cat.offsetWidth;cat.classList.add(cls)}};
 const dress=()=>{cat.style.backgroundImage=`url(${G.api.img[who]})`;cat.setAttribute('aria-label',who==='ste'?'Степан':'Латиша');const b=root.querySelector('.gm-swap i');b.style.backgroundImage=`url(${G.api.img[who==='ste'?'lat':'ste']})`;root.querySelector('.gm-swap').setAttribute('aria-label',who==='ste'?'Позвать Латишу':'Позвать Степана')};
 const show=(t,slow)=>{clearInterval(tw);bub.classList.toggle('void',!!slow);box.classList.add('on');if(!slow||RM()){p.textContent=t;bub.classList.remove('in');void bub.offsetWidth;bub.classList.add('in');return}let i=0;p.textContent='';tw=setInterval(()=>{p.textContent=t.slice(0,++i);if(i>=t.length)clearInterval(tw)},55)};
 /* реплика без повторов, пока не кончится список */
 const line=(k,L)=>{const u=used[k]=used[k]&&used[k].length<L.length?used[k]:[];const c=L.map((_,i)=>i).filter(i=>!u.includes(i)),i=pick(c);u.push(i);return L[i]};
 const BAD=/^(bad|hole)$/;
 C.say=(ev,o={})=>{const now=Date.now(),d=SAY[who][ev];if(!d||off)return;poke();if(now<quiet&&!o.top)return;if(!o.f&&now-last<(BAD.test(ev)?900:2200))return;
  if(BAD.test(ev)&&!o.f){const g=G.api.get()||{},n=(g.bad||0)+1;save(x=>{x.bad=n});const V=VOID.map((v,i)=>[...v,i]).filter(v=>!v[0]||v[0]===(G.g==='arrows'?'a':'b')),seen=g.v||[];
   if(C.force||n>6&&Math.random()<1/45&&now-(g.vAt||0)>36e5){C.force=0;let L=V.filter(v=>!seen.includes(v[2]));if(!L.length)L=V;const v=pick(L);save(x=>{x.v=[...(L===V?[]:seen),v[2]];x.vAt=now});last=now;quiet=now+14000;face(pick(['dejected','silent_tears','indifferent']));show(v[1],1);return}}
  last=now;face(o.e||pick(d[0].split(' ')),/^(bad|hole|lose|over)$/.test(ev)?'no':/^(combo|win|clean|cl2|cl4|record)$/.test(ev)?'up':'');show(line(who+ev,d[1]).replace('{n}',o.n??'').replace('{s}',o.s??''))};
 C.face=face;C.hush=()=>{off=1;clearTimeout(idT);clearInterval(tw)};
 const poke=()=>{clearTimeout(idT);idT=setTimeout(()=>{if(!document.hidden&&G.game&&G.game.live&&G.game.live())C.say('idle',{f:1});else poke()},28000)};C.poke=poke;
 C.swap=()=>{who=C.who=who==='ste'?'lat':'ste';save(x=>{x.cat=who});dress();C.say('hello',{f:1,top:1})};dress();face('smile');return C}

/* ---------- экран ---------- */
function shell(g,o){const r=el(`<div class="gm" data-g="${g}"><header class="gm-top"><button type="button" class="gm-ib" data-gm="back" aria-label="К списку игр">${ICO.back}</button><h1 class="gm-t"></h1><button type="button" class="gm-swap" data-gm="swap"><i></i></button></header>
 <div class="gm-in"><div class="gm-col"><div class="gm-coach"><i class="gm-cat" role="img"></i><div class="gm-say" aria-live="polite"><p></p></div></div><div class="gm-stage"><canvas class="gm-cv" tabindex="0" aria-label="${o.label}"></canvas>${o.stage||''}<div class="gm-over" hidden></div></div></div><aside class="gm-side">${o.side}</aside></div></div>`,document.body);
 document.body.classList.add('gm-on');const U={r,cv:r.querySelector('.gm-cv'),st:r.querySelector('.gm-stage'),q:s=>r.querySelector(s),title:t=>{r.querySelector('.gm-t').innerHTML=t}};U.x=U.cv.getContext('2d');
 U.fit=(w,h)=>{const d=DPR();U.cv.width=Math.round(w*d);U.cv.height=Math.round(h*d);U.cv.style.width=w+'px';U.cv.style.height=h+'px';U.x.setTransform(d,0,0,d,0,0)};
 U.over=(h)=>{const o=r.querySelector('.gm-over');if(!h){o.hidden=true;o.innerHTML='';return}o.innerHTML=`<div class="gm-card">${h}</div>`;o.hidden=false};
 U.cat=coach(r);r.addEventListener('click',e=>{const b=e.target.closest('[data-gm]');if(!b)return;const k=b.dataset.gm;if(k==='back'){G.api.go('/games');return}if(k==='swap'){U.cat.swap();return}G.game.act&&G.game.act(k,b)});
 return U}
function off(){if(!G.game)return;try{G.game.stop()}catch{}G.ui.cat.hush();G.ui.r.remove();G.off.forEach(f=>f());G.game=G.ui=null;G.g='';document.body.classList.remove('gm-on')}
const on=(t,e,f,o)=>{t.addEventListener(e,f,o);G.off.push(()=>t.removeEventListener(e,f,o))};
/* если по расписанию сейчас пара, кот об этом знает */
/* Enter нажимает главную кнопку окошка; пробел нельзя: им бросают фигуру */
const enter=e=>{if(e.key!=='Enter'||!G.ui)return;const b=G.ui.q('.gm-over:not([hidden]) .gm-go');if(b&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();b.click()}};
function greet(ev,o){const p=G.api.pair&&G.api.pair();if(p&&Math.random()<.5)G.ui.cat.say('pair',{f:1,s:p});else G.ui.cat.say(ev,{f:1,...o})}
