/* ===================== догрузка кода =====================
   Сайт собирается из двух частей. Первая рисует главную, предметы, преподавателей, кабинет и мероприятия; вторая (чаты, проекты, блокнот, правка,
   расписание, Moodle, админка, все обработчики нажатий) качается сразу после первого показа. Делит сборка (_src/later.mjs), в исходниках разницы нет.
   Пока вторая часть едет: нажатие не теряется — ждёт её и повторяется само; страница, которой она нужна, показывает «Загружаю…»;
   функция из неё, вызванная раньше времени, отменяет вызов, и после загрузки страница рисуется заново. */
const LZ={on:1,hit:0,h:[],F:self.__F||[],N:'',ok:null,job:null,held:new Set(),miss:[],
 p:i=>function(e){const f=LZ.h[i];if(f)return f.call(this,e)},
 load(){if(LZ.on)return Promise.resolve();return LZ.job=LZ.job||new Promise((ok,no)=>{LZ.ok=ok;const all=()=>document.querySelectorAll('script[data-lz]'),bad=()=>{LZ.job=null;all().forEach(x=>x.remove());no(new Error('Не догрузилась часть сайта. Проверь интернет и нажми ещё раз'))},add=()=>{for(const u of LZ.F){const s=document.createElement('script');s.src=u;s.async=false;s.dataset.lz=1;s.onerror=bad;document.head.append(s)}};
  /* файлы уже в шапке страницы: к DOMContentLoaded они выполнены; если нет — связь оборвалась, пробуем ещё раз */
  if(!all().length)add();else{const chk=()=>{if(LZ.on)return;all().forEach(x=>x.remove());add()};document.readyState==='complete'?chk():document.addEventListener('DOMContentLoaded',()=>setTimeout(chk,0),{once:true})}})},
 /* остальные стили встают на свои места в уже подключённых файлах */
 css(L){L.forEach((R,i)=>{const s=[...document.styleSheets].find(x=>x.href&&x.href.includes('/app'+(i+1)+'.'));if(!s)return;const at={};[...s.cssRules].forEach((r,k)=>{const m=/^#z(\d+)$/.exec(r.selectorText||'');if(m)at[m[1]]=k});for(let j=R.length;j--;){const[z,T]=R[j];let k=at[z];if(k===undefined)continue;for(const t of T)try{s.insertRule(t,++k)}catch{k--}}})},
 done(){LZ.on=1;LZ.held.clear();document.documentElement.classList.remove('lz');LZ.ok&&LZ.ok();/* сначала сработают отложенные нажатия */if(LZ.hit&&LZ.up){LZ.hit=0;setTimeout(()=>{if(!document.querySelector('.ws-ov,.ws-dlg'))rerender()},0)}},
 /* страницы, которые целиком рисует первая часть */
 need(){if(LZ.on)return false;const{name,p}=parse();return!/^(home|subjects|subject|teachers|teacher|account|events|login|register|pricing|rules|forgot|notfound|wall)$/.test(name)||!!p.tab&&name==='account'||!!(p.edit||p.b)},
 err:x=>toast(x.message)};
if(LZ.N){LZ.on=0;for(const n of LZ.N.split(' '))self[n]=function(){if(LZ.on)return(0,eval)(n).apply(this,arguments);LZ.miss.push(n);/* прокрутка, выделение и прочие события до загрузки просто пропускаем */if(self.event&&LZ.up){LZ.load().catch(()=>{});return}LZ.hit=1;LZ.load().catch(()=>{});throw new ReferenceError(n+': часть сайта ещё загружается')};
 const again=(e,go)=>{if(LZ.on||!e.isTrusted)return;const t=e.target;if(!t||!t.closest)return;e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();const k=e.type+(e.type==='input'?'':Math.random());for(const h of LZ.held)if(h.t===t&&h.k===k)return;LZ.held.add({t,k});document.documentElement.classList.add('lz');LZ.load().then(()=>{if(t.isConnected)go(t)},LZ.err)};
 addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const a=t.closest('a[href]');if(a&&!Object.keys(a.dataset).some(k=>k!=='nav')||t.closest('input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]),textarea,select')||e.ctrlKey||e.metaKey)return;const x=e.clientX,y=e.clientY;again(e,n=>n.click?n.click():n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y})))},true);
 addEventListener('submit',e=>{const s=e.submitter;again(e,f=>f.requestSubmit(s&&s.isConnected?s:undefined))},true);
 for(const k of['input','change'])addEventListener(k,e=>again(e,n=>n.dispatchEvent(new Event(k,{bubbles:true}))),true)}
