/* ===================== лёгкая версия военки =====================
   Открывается сразу по адресам /vuc, /subject/vuc-… и /note/vuc-… вместо полного сайта: в корпусе ВУЦ почти нет интернета.
   Только чтение. Правка, тренажёр, отзывы и остальные разделы — на полном сайте, туда ведут обычные ссылки.
   Всё, что здесь не объявлено, сборка берёт из _src/js (см. pick.mjs). Данные хранятся в телефоне и показываются сразу, свежие догружаются следом. */
const S={auth:true,adminSess:false,read:store.get('read',{})};
const D={brand:'latisha.ru'},WPG={},VSUBJ=[],VUC_LEAD0=[],VUC_TCH0=[];
const wCanEdit=()=>true;
/* пиксельные картинки котов здесь не нужны: вместо них полоса голов */
const spr=()=>'';
const API_L=store.get('apiBase','')||'https://api.latisha.ru',FULL_URL=()=>location.pathname+(location.search?location.search+'&':'?')+'full=1';
const api=async p=>{const t=store.get('apiTok',''),h={'x-lt':'1'};if(!store.get('apiSess','')&&/^[0-9a-f]{48}$/.test(t))h.authorization='Bearer '+t;let r;try{r=await fetch(API_L+p,{credentials:'include',headers:h})}catch{throw Object.assign(new Error('Нет связи с сервером'),{net:1})}
 if(!r.ok)throw Object.assign(new Error('Не получилось загрузить'),{status:r.status});return r.json()};
async function wLoad(k){const r=await api('/api/wiki/'+k);WPG[k]=r;return r}

/* ---------- память телефона: раздел и дисциплины ---------- */
const vlKey=id=>'vucP_'+id;
const vlGet=id=>{const x=store.get(vlKey(id),null);return x&&x.data?x:null};
function vlPut(id,r){try{localStorage.setItem('latisha_'+vlKey(id),JSON.stringify({rev:r.rev,data:{title:r.data.title,about:r.data.about,topics:r.data.topics||[],materials:r.data.materials||[]},at:Date.now()}))}catch{}}
/* на хорошем интернете заранее кладём все дисциплины в телефон: в корпусе они откроются без сети */
async function vlAhead(){if(vsSlow()||Date.now()-(store.get('vucA',0)||0)<6*36e5)return;for(const d of VUC.disc){try{const r=await api('/api/wiki/subject:vuc-'+d.id);if(r&&r.data)vlPut(d.id,r)}catch{return}await new Promise(r=>setTimeout(r,250))}store.set('vucA',Date.now())}

/* ---------- шапка, меню, подвал ---------- */
const NAVL=[['subjects','Предметы'],['teachers','Преподаватели'],['projects','Проекты'],['pricing','Тарифы'],['events','Мероприятия'],['vuc','Военка']];
function frame(){document.body.classList.add('th-vuc','vl');const lg=`<a class="logo" href="/" aria-label="latisha.ru, на главную"><img src="${A.logo}" alt="">latisha.ru</a>`;
 $('#hdr').innerHTML=`<div class="wrap">${lg}<nav class="nav" aria-label="Основное меню">${NAVL.map(n=>`<a href="/${n[0]}"${n[0]==='vuc'?' aria-current="page"':''}>${n[1]}</a>`).join('')}</nav><span class="hsp"></span><a class="ib srch" href="/subjects?focus=1" aria-label="Поиск по предметам">${I.search}</a><a class="btn btn-w btn-sm vl-cab" href="/account">Кабинет</a></div>`;
 $('#bbar').innerHTML=`<a href="/">${I.home}Главная</a><a href="/subjects">${I.book}Предметы</a><a href="/projects">${I.board}Проекты</a><a href="/account">${SVG('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>')}Кабинет</a><button type="button" data-vlm aria-expanded="false" aria-controls="vlM">${I.menu}Ещё</button>`;
 document.body.insertAdjacentHTML('beforeend',`<div class="vl-m" id="vlM" hidden><div class="vl-mb">${[['vuc','Военка'],['account?tab=sched','Расписание'],['chats','Сообщения'],['moodle','Moodle'],['account?tab=nb','Блокнот'],['teachers','Преподаватели'],['events','Мероприятия'],['pricing','Тарифы'],['contrib','Мой вклад'],['account?tab=set','Настройки']].map(n=>`<a href="/${n[0]}">${n[1]}</a>`).join('')}</div></div>`);
 $('#ftr').innerHTML=`<div class="wrap"><p class="low">Лёгкая версия: быстро открывается на слабом интернете. <a href="${FULL_URL()}" data-vlfull>Открыть полную</a></p><p class="low">Независимый студенческий проект. Не связан с МГУ имени М.В. Ломоносова и Высшей школой бизнеса МГУ и не выступает от их имени.</p></div>`}
const menu=on=>{const m=$('#vlM');m.hidden=!on;$('[data-vlm]').setAttribute('aria-expanded',String(on))};

/* ---------- плашка о связи ---------- */
const when=t=>{const d=new Date(t);return `${d.getDate()} ${MON[d.getMonth()]}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
function note(h){let n=$('#vlN');if(!h){if(n)n.remove();return}if(!n){n=document.createElement('p');n.id='vlN';n.setAttribute('role','status');$('#main').prepend(n)}n.innerHTML=h}
/* ошибка загрузки: есть сохранённое — показываем его и говорим, от какого числа */
function fail(e,at,box){if(e.status===401){store.set('after_to',{to:location.pathname+location.search,at:Date.now()});store.set('apiSess','');store.set('auth',false);location.href='/login';return}
 const t=e.net?'Нет связи.':'Сервер не ответил.';if(at){note(`${t} Показываю сохранённое ${when(at)}`);return}if(box)box.innerHTML=`<div class="wrap"><div class="vq vl-e"><p>${t} На этом телефоне раздел ещё не открывали, поэтому показать нечего.</p><button type="button" class="btn vk-btn" data-vlre>Повторить</button></div></div>`}

/* ---------- страницы ---------- */
const topicUrl=(id,t)=>`/note/vuc-${id}?t=${encodeURIComponent(t.id)}`;
function pgVuc(){document.title='Военная кафедра — latisha.ru';const c=store.get('vucD',null),m=$('#main');let at=0;if(!VUC_OK&&c&&vucFill(c.base)){VB_C=c.x;if(c.disc)vucApplyDisc(c.disc,false);vucSync();at=c.at||1}
 const J=()=>JSON.stringify([vbPick(vucData()),VUC.disc,VUC.facts,VUC.lesson]),show=()=>{m.innerHTML=vbPage();if(store.get('adminSess',0))$('#vbBox').insertAdjacentHTML('beforebegin','<p class="vl-ad"><a class="btn btn-oo btn-sm" href="/vuc?full=1">Скрыть или переставить разделы</a></p>');const b=new URLSearchParams(location.search).get('b');if(b)vbGo(b);vsStart()};if(VUC_OK)show();else m.innerHTML='<div class="wrap vl-w">Загружаю раздел…</div>';const was=VUC_OK?J():'';
 return vucFresh().then(r=>{if(!r.data||!vucFill(r.data.base))throw new Error();vucSync();vucKeep();note('');if(route.id!=='vuc')return;if(!was)show();else if(J()!==was)vbDraw();setTimeout(vlAhead,2500)}).catch(e=>{if(route.id==='vuc')fail(e,at||(VUC_OK?Date.now():0),m)})}
/* дисциплина и тема: сохранённая копия сразу, свежая — следом */
function pgDisc(id,draw){const c=vlGet(id),m=$('#main'),me=route.id;let shown='';const show=d=>{const k=JSON.stringify(d);if(k===shown)return;shown=k;draw(d)};if(!VUC_OK){const v=store.get('vucD',null);if(v&&vucFill(v.base)){VB_C=v.x;if(v.disc)vucApplyDisc(v.disc,false);vucSync()}}
 if(c)show(c.data);else m.innerHTML='<div class="wrap vl-w">Загружаю конспект…</div>';
 return api('/api/wiki/subject:vuc-'+id).then(r=>{const d=r.data||{topics:[]};if(r.data)vlPut(id,r);note('');if(route.id===me)show({title:d.title,about:d.about,topics:d.topics||[],materials:d.materials||[]})}).catch(e=>{if(route.id===me)fail(e,c&&c.at,m)})}
const discOf=id=>VUC.disc.find(d=>d.id===id)||{id,name:''};
function pgSubj(id){return pgDisc(id,d=>{const x=discOf(id),n=x.name||d.title||'Дисциплина',tt=vucTeachers().filter(t=>(t.subj||[]).includes(id)),T=d.topics;document.title=n+' — Военка';
 $('#main').innerHTML=`<section class="vq-hero vl-h"><div class="wrap"><div class="vq-ht"><a class="vl-b" href="/vuc">← Военка</a><h1 tabindex="-1">${esc(n)}</h1>${x.what?`<p>${vbH(x.what)}</p>`:''}</div></div></section><div class="wrap vk"><div class="vqs">
 <section class="vq w"><div class="vq-h"><h2>Темы и конспекты</h2><a class="vq-e" href="/subject/vuc-${id}?edit=1" aria-label="Править страницу" title="Править страницу">${PEN}</a></div><div class="vq-b">${T.length?vbTopics({vuc:1},T,(t,i)=>`<a class="vl-t" href="${topicUrl(id,t)}"><i>${i+1}</i><span>${esc(t.title)}</span>${t.body?`<small>${mins(t.body)} мин</small>`:'<small>пусто</small>'}</a>`):vbNo('Тем пока нет.')}</div></section>
 ${vbFull(d.about)?`<section class="vq"><div class="vq-h"><h2>О дисциплине</h2></div><div class="vq-b">${rich(d.about)}</div></section>`:''}
 ${d.materials.length?`<section class="vq"><div class="vq-h"><h2>Материалы</h2></div><div class="vq-b"><ul class="vl-f">${d.materials.map(m=>`<li><b>${esc(m.title||m.kind||'')}</b>${m.year?` <small>${esc(String(m.year))}</small>`:''}${(m.files||[]).filter(f=>okUrl(f.url)).map(f=>`<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.name)}${f.size?` · ${(f.size/1048576).toFixed(1).replace('.',',')} МБ`:''}</a>`).join('')}</li>`).join('')}</ul></div></section>`:''}
 ${tt.length?`<section class="vq"><div class="vq-h"><h2>Кто ведёт</h2></div><div class="vq-b"><div class="vq-ps">${tt.map((t,i)=>vbMan({...t,subj:[]},i,'t-'+String(t.id).slice(0,32))).join('')}</div></div></section>`:''}
 <section class="vq"><div class="vq-h"><h2>На полной странице</h2></div><div class="vq-b"><p class="vq-no">Тренажёр, отзывы, отметка «Прочитал» и разбалловка.</p><p><a class="btn vk-btn" href="/subject/vuc-${id}?full=1">Открыть</a></p></div></section></div></div>`})}
const mins=b=>Math.max(1,Math.round(wText(b).length/1100));
/* текст темы. На слабом интернете фото не качаем, пока человек сам не нажмёт */
function rich(b){const h=wShow(b);if(!vsSlow())return h;let n=0;return h.replace(/<img[^>]*src="([^"]*)"[^>]*>/g,(m,u)=>/^data:/.test(u)?m:`<button type="button" class="vl-i" data-vli="${u}">Фото ${++n}. Нажми, чтобы загрузить</button>`)}
function pgNote(id,tid){return pgDisc(id,d=>{const T=d.topics,i=T.findIndex(t=>String(t.id)===tid),t=T[i],n=discOf(id).name||d.title||'Дисциплина',lk=(x,s)=>x?`<a class="btn ${s?'vk-btn':'btn-oo'}" href="${topicUrl(id,x)}">${s?esc(x.title.slice(0,46))+' →':'← '+esc(x.title.slice(0,46))}</a>`:'<span></span>';document.title=(t?t.title:'Тема')+' — '+n;
 $('#main').innerHTML=`<div class="wrap vl-n"><nav class="crumbs small"><a href="/vuc">Военка</a> / <a href="/subject/vuc-${id}">${esc(n)}</a></nav>${t?`<h1 tabindex="-1">${esc(t.title)}</h1><p class="small muted">Тема ${i+1} из ${T.length}${t.body?` · читать ${plural(mins(t.body),'минуту','минуты','минут')}`:''} · <a href="/note/vuc-${id}?t=${encodeURIComponent(t.id)}&edit=1">править</a></p><article class="vq">${t.body?rich(t.body):vbNo('Конспект темы пока пустой.')}</article><div class="vl-pn">${lk(T[i-1])}${lk(T[i+1],1)}</div>`:'<h1>Такой темы нет</h1><p>Возможно, её переименовали. Вернись к списку тем.</p>'}</div>`})}

/* ---------- переходы внутри лёгкой версии: без перезагрузки ---------- */
const LITE_RE=/^\/(vuc\/?$|(?:subject|note)\/vuc-[a-z0-9_-]+\/?$)/,inLite=u=>u.origin===location.origin&&LITE_RE.test(u.pathname)&&!/[?&](edit|full|tab)=/.test(u.search);
const POS={};
function route(back){const p=location.pathname.replace(/\/$/,''),q=new URLSearchParams(location.search);menu(false);note('');let r;route.id=p==='/vuc'?'vuc':p+'?'+(q.get('t')||'');const m=p.match(/^\/(subject|note)\/vuc-(.+)$/);
 if(!m)r=pgVuc();else{if(window.VSC)VSC.stop();r=m[1]==='note'?pgNote(m[2],q.get('t')||''):pgSubj(m[2])}vbSet();const y=back?POS[location.href]||0:0;if(!q.get('b')||back)scrollTo(0,y);if(back&&y)r.then(()=>{if(Math.abs(scrollY-y)>4&&scrollY<y)scrollTo(0,y)});return r}
try{history.scrollRestoration='manual'}catch{}
let href=location.href;
addEventListener('scroll',()=>{POS[href]=scrollY},{passive:true});
addEventListener('popstate',()=>{href=location.href;route(true)});
/* шапка и нижнее меню прячутся при прокрутке вниз и возвращаются, как только листаешь вверх */
{let y0=0,acc=0,q=0;const b=document.body,go=()=>{q=0;const H=document.documentElement.scrollHeight-innerHeight,y=Math.max(0,Math.min(scrollY,H)),d=y-y0,f=document.activeElement;y0=y;if(innerWidth>760||y<72){b.classList.remove('hd-up','bb-hide');acc=0;return}acc=d>0===acc>0?acc+d:d;if(acc>24){if(!(f&&f.closest('.hdr')))b.classList.add('hd-up');b.classList.add('bb-hide')}else if(acc<-14)b.classList.remove('hd-up','bb-hide');if(y>H-40)b.classList.remove('bb-hide')};addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(go)},{passive:true})}
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
 if(q('[data-vlm]')){menu($('#vlM').hidden);return}if(!q('.vl-mb'))menu(false);
 if(q('[data-vlre]')){route();return}
 if(b=q('[data-vli]')){const im=new Image();im.alt='';im.src=b.dataset.vli;b.textContent='Загружаю фото…';im.onload=()=>b.replaceWith(im);im.onerror=()=>{b.textContent='Не загрузилось. Нажми ещё раз'};return}
 if(b=q('.spoiler')){b.classList.toggle('open');return}
 if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;b=q('a[href]');if(!b||b.target||b.hasAttribute('download'))return;const u=new URL(b.href);if(!inLite(u))return;e.preventDefault();if(u.href===location.href)return;history.pushState(null,'',u.pathname+u.search);href=location.href;route();const h=$('#main h1');if(h)h.focus({preventScroll:true})});
$('#demoL')&&$('.topbar').remove();
frame();route();
/* запомнить сайт в телефоне: следующий вход — без сети */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1'))addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}),1200));
