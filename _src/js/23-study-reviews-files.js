/* ---------- отзыв: большая кнопка, форма во всплывающем окне ---------- */
let RV_FORM='';
const _loadRev12=loadRev;loadRev=async function(key){await _loadRev12(key);const box=$('#wkRev');if(!box)return;const f=$('form.wk-rf',box);if(!f)return;const mine=/Обновить/.test($('button',f).textContent);RV_FORM=f.outerHTML;
 f.outerHTML=`<div class="rv-cta"><button type="button" class="btn btn-o btn-xl" data-rvopen>${mine?'Изменить мой отзыв':'Оставить отзыв'}</button><span class="small muted">${mine?'Твой отзыв уже учтён в оценке.':'Несколько оценок от 1 до 5 и пара слов для тех, кто только начнёт.'}</span></div>`};
document.addEventListener('click',e=>{if(!e.target.closest('[data-rvopen]')||!RV_FORM)return;const o=wsOv(`<h2>Твой отзыв</h2>${RV_FORM}`);o.classList.add('rv-ov');const t=$('textarea',o);t&&t.blur()});
{const _rv=WB.review;WB.review=async function(...a){const r=await _rv.apply(WB,a);wsOvX();setTimeout(()=>{const b=$('#wkRev');if(b&&!curWk())loadRev(b.dataset.target)},400);return r}}

/* ===================== v13 ===================== */
/* мероприятия — для всех, без призывов к тарифу */
{const _REv13=R.events;R.events=(...a)=>{const v=_REv13(...a);const t=document.createElement('template');t.innerHTML=v.html;const h=t.content.querySelector('.phead');if(h)[...h.children].slice(1).forEach(x=>x.remove());const d=t.content.querySelector('.phead .d');if(d)d.textContent='Анонсы школы, студсовета и карьерного центра в одной ленте.';v.html=t.innerHTML;return v}}

/* 4-я карточка на главной: короткий рассказ о возможностях сайта, раз в 3 часа другой */
/* [картинка, надзаголовок, заголовок (до 22 знаков), текст (до 75 знаков), ссылка, кнопка, с тарифа, по тариф] */
const FEAT=[
 ['ste_coin','Правки за рубли','Степан платит за правки','Поправь конспект или разбалловку — после одобрения придут рубли.','/contrib','Мой вклад',0],
 ['ste_rich','Правки за рубли','Нашёл ошибку — заработай','За каждую принятую правку темы Степан начисляет рубли.','/subjects','К предметам',0],
 ['lat_vk_salute','Военка','Пятница без сюрпризов','Расписание ВУЦ, конспекты и что говорить на разводе.','/vuc','Открыть',0],
 ['lat_read','Преподаватели','Узнай препода заранее','Строгость и сложность сдачи по отзывам студентов.','/teachers','Смотреть',0],
 ['ste_strict','Преподаватели','Оставь честный отзыв','Можно анонимно: отзыв меняет очки сложности препода.','/teachers','К преподавателям',0],
 ['lat_wave','Сообщения','Напиши однокурснику','Сначала запрос, переписка — после согласия.','/chats','Сообщения',0],
 ['ste_peek','Профиль','Покажи, кто ты','Картинка и пара слов о себе — так тебя узнают в проектах.','/account?tab=prof','Профиль',0],
 ['lat_sit','Расписание','Пары от старосты','Укажи группу в профиле — пары появятся в календаре сами.','/account?tab=sched','Расписание',0],
 ['ste_sleep','Бот','Сроки напомнит бот','@BSMSU_bot пишет за сутки до дедлайна. /today — план дня.','/account?tab=dl','Сроки',0],
 ['lat_grad','Мои предметы','Собери свой семестр','Добавь предметы — главная покажет их сроки и прогресс.','/subjects','К предметам',0],
 ['ste_bow','Тариф «Базовый»','Все конспекты открыты','С «Базового» — темы по всем предметам и свой проект.','/pricing','Тарифы',0,0],
 ['lat_laptop','Проекты','Канбан и Гант','Задачи со сроками, ответственные и чат команды.','/projects','Проекты',350],
 ['ste_t3','Проекты','Документы команды','Пишите текст вместе: видно, кто сейчас правит.','/projects','Проекты',350],
 ['lat_heart','Конспекты','Отмечай прочитанное','Кнопка «Прочитал» — и прогресс виден в «Моих предметах».','/account?tab=subj','Мои предметы',350],
 ['ste_crown','Тариф «Сессия»','Билеты прошлых лет','Контрольные и экзамены прошлых потоков — с «Сессии».','/pricing','Тарифы',350,350],
 ['lat_vk_read','Тренажёры','Проверь себя по теме','Вопросы с разбором ошибок — то, что нужно повторить.','/subjects','К предметам',500],
 ['ste_vk_kit','Контрольные','Варианты прошлых лет','Открой вкладку «Контрольные» на странице предмета.','/subjects','К предметам',500],
 ['ste_heart','Тариф «Максимум»','Блокнот как Obsidian','Заметки, папки, холсты и экспорт в PDF и Word.','/pricing','Тарифы',500,500],
 ['lat_d_read','Блокнот','Заметки с папками','Конспект сайта в заметку в один клик, теги и связи.','/account?tab=nb','Блокнот',750],
 ['ste_sit','Холсты','Разложи всё по доске','Карточки, колонки и стрелки — как канбан для себя.','/account?tab=nb','Блокнот',750],
 ['lat_peek','Блокнот','Пишите вместе','«Поделиться» — и однокурсник правит заметку с тобой.','/account?tab=nb','Блокнот',750],
 ['ste_vk_salute','Блокнот','Скачай для ИИ','Заметка в .md целиком: таблицы, списки, ссылки.','/account?tab=nb','Блокнот',750]];
tierCard=function(){const list=FEAT.filter(f=>tipOk([0,0,f[6],f[7]])),f=list[(tipSlot()*5)%list.length];
 return `<a class="card tcard fcard" href="${f[4]}"><span class="tc-row"><span><span class="w">${esc(f[1])}</span><h3>${esc(f[2])}</h3></span>${spr(f[0],'','tc-ste')}</span><p>${esc(f[3])}</p><span class="more">${esc(f[5])}</span></a>`};

/* история правок: удаление (только администратор) */
document.addEventListener('click',async e=>{let b;
 if(b=e.target.closest('[data-hdel]')){const [key,n]=b.dataset.hdel.split('|');try{await api(`/api/wiki/${key}/rev/${n}/delete`,{});b.closest('.hs-r').remove();toast(`Версия ${n} удалена`)}catch(x){toast(x.message)}return}
 if(b=e.target.closest('[data-hclear]')){if(!yes('Удалить все старые версии? Останется только текущая.'))return;try{const r=await api(`/api/wiki/${b.dataset.hclear}/history/clear`,{});toast('История очищена');route()}catch(x){toast(x.message)}}});

/* мобильная главная: сразу поиск и переходы к предметам и преподавателям */
{const _RH13=R.home;R.home=(...a)=>{const v=_RH13(...a);if(!v.html)return v;const fav=S.auth?myFav().slice(0,6):[];
 const q=`<div class="m-quick"><form class="m-srch" id="mSrch" role="search"><input type="search" name="q" placeholder="Предмет или преподаватель" aria-label="Найти предмет или преподавателя" autocomplete="off"><button class="btn btn-o btn-sm">Найти</button></form><div class="m-q2"><a class="m-qb" href="/subjects">Предметы</a><a class="m-qb" href="/teachers">Преподаватели</a></div>${fav.length?`<div class="m-fav"><span class="small muted">Мои предметы</span><div>${fav.map(s=>`<a href="/subject/${s.id}">${esc(s.wTitle||s.name)}</a>`).join('')}</div></div>`:''}</div>`;
 if(!S.auth)return v;const t=document.createElement('template');t.innerHTML=v.html;const hero=t.content.querySelector('.hero');if(hero){hero.insertAdjacentHTML('afterend',q)}v.html=t.innerHTML;return v}}
let M_Q='';
document.addEventListener('submit',e=>{if(e.target.id!=='mSrch')return;e.preventDefault();const q=e.target.q.value.trim();if(!q)return;const n=norm(q),tch=TEACH.filter(t=>qHit(t.name,n)),sub=SUBJECTS.filter(s=>qHit(s.name+' '+(s.alias||''),n));M_Q=q;LOC.hash=tch.length&&!sub.length?'/teachers':'/subjects?q='+encodeURIComponent(q)});
{const _r=route;route=function(){_r();if(!M_Q)return;const q=M_Q;M_Q='';setTimeout(()=>{const i=$('#q');if(i){i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}))}},60)}}

/* страница предмета на телефоне: преподаватели сразу под заголовком */
{const _RS13=R.subject;R.subject=(p,id)=>{const v=_RS13(p,id);const af=v.after;v.after=async()=>{af&&await af();const put=()=>{if($('.m-tch'))return;const tc=$$('.wk-tg .wk-tc');const hero=$('.phero .cta');if(!tc.length||!hero)return;const cta=hero;(cta||hero).insertAdjacentHTML('beforebegin',`<div class="m-tch"><span>Ведут:</span>${tc.map(a=>`<a href="${a.getAttribute('href')}">${esc(($('b',a)||a).textContent.trim())}</a>`).join('')}</div>`)};put();setTimeout(put,900)};return v}}
/* чат проекта на телефоне: вкладки наверх, чат на весь экран */
{const _wd=wsDraw;let last='';wsDraw=function(){_wd();if(WS.tab==='chat'&&last!=='chat'){const t=$('.ws-tabs');if(t)setTimeout(()=>t.scrollIntoView({block:'start',behavior:'auto'}),30)}last=WS.tab}}

/* короткая подсказка в чате на телефоне */
{const _wc=wsChat;wsChat=function(){const h=_wc();return innerWidth<=700?h.replace('placeholder="Сообщение команде. Enter — отправить, Shift+Enter — новая строка"','placeholder="Сообщение команде"'):h}}

/* подсказки логинов при наборе (добавление в проект и другие поля с data-people) */
const PPL={t:0,i:-1,list:[]};
const ppBox=i=>i.parentElement.querySelector('.pp-sug');
const ppClose=i=>{const b=ppBox(i);if(b)b.hidden=true;i.setAttribute('aria-expanded','false');PPL.i=-1};
const ppDraw=i=>{const b=ppBox(i);if(!b)return;b.innerHTML=PPL.list.length?PPL.list.map((u,k)=>`<button type="button" role="option" class="dm-o ${k===PPL.i?'on':''}" data-pppick="${esc(u.login)}" aria-selected="${k===PPL.i}"><b>${esc(u.login)}</b>${u.badge?`<span class="ach sm">${esc(u.badge)}</span>`:''}${u.near?'<small class="muted">уже знакомы</small>':''}</button>`).join(''):`<p class="small muted dm-more">${i.value.trim()?'Никого не нашлось. Человек должен быть зарегистрирован на сайте.':'Пока некого добавить.'}</p>`;b.hidden=false;i.setAttribute('aria-expanded','true')};
function ppSug(i,now){if(WS&&WS.demo||!(API_H&&API_H.wiki>=10)||!wWho())return;clearTimeout(PPL.t);PPL.t=setTimeout(async()=>{const q=i.value.trim();if(!q){ppClose(i);return}try{const r=await api('/api/people?q='+encodeURIComponent(q));if(i.value.trim()!==q)return;const ex=new Set((i.dataset.people||'').split(',').map(x=>x.toLowerCase()));PPL.list=r.people.filter(u=>!ex.has(u.login.toLowerCase())).slice(0,8);PPL.i=-1;ppDraw(i)}catch{}},now?0:150)}
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('[data-people]'))ppSug(e.target,true)});
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-people]'))ppSug(e.target)});
document.addEventListener('focusout',e=>{const i=e.target;if(i.matches&&i.matches('[data-people]'))setTimeout(()=>{if(document.activeElement!==i)ppClose(i)},180)});
document.addEventListener('keydown',e=>{const i=e.target;if(!(i.matches&&i.matches('[data-people]')))return;const b=ppBox(i);if(e.key==='Escape'){ppClose(i);return}if(!b||b.hidden||!PPL.list.length)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();PPL.i=(PPL.i+(e.key==='ArrowDown'?1:-1)+PPL.list.length)%PPL.list.length;ppDraw(i)}else if(e.key==='Enter'&&PPL.i>=0){e.preventDefault();i.value=PPL.list[PPL.i].login;ppClose(i)}});
document.addEventListener('mousedown',e=>{const o=e.target.closest('[data-pppick]');if(!o)return;e.preventDefault();const i=o.closest('.pp-cb').querySelector('[data-people]');i.value=o.dataset.pppick;ppClose(i);i.focus()});

/* ---------- материалы проекта: удобная загрузка файлов ---------- */
const MAT_MAX=10*1048576;
const matKind=m=>{if(!m.url.startsWith('/api/'))return['link','WEB'];const e=(m.name.split('.').pop()||'').toLowerCase();
 return /^(pdf)$/.test(e)?['pdf','PDF']:/^(docx?|odt|rtf|txt)$/.test(e)?['doc',e.toUpperCase()]:/^(xlsx?|csv|ods)$/.test(e)?['xls',e.toUpperCase()]:/^(pptx?|odp|key)$/.test(e)?['ppt',e.toUpperCase()]:/^(png|jpe?g|gif|webp|heic|svg)$/.test(e)?['img',e.toUpperCase()]:/^(zip|rar|7z|tar|gz)$/.test(e)?['zip',e.toUpperCase()]:['file',e&&e.length<=5?e.toUpperCase():'Файл']};
const MATQ=[];
function wsMatsHtml(){const p=WS.p,me=wWho(),lead=wsLead(),ms=[...p.mats].sort((a,b)=>(b.at||0)-(a.at||0));
 return `<section class="card pad ws-mats"><div class="pg-h"><h2>Материалы${ms.length?` <span class="muted">· ${ms.length}</span>`:''}</h2></div>
 <label class="mt-drop" id="mtDrop"><input type="file" class="vh" id="wsMatFile" multiple><span class="mt-ic" aria-hidden="true">⤒</span><span class="mt-d"><b>Перетащи файлы сюда</b> или <u>выбери на устройстве</u></span><span class="mt-m"><b>Выбрать файлы</b></span><small class="muted">До 10 МБ за файл: PDF, Word, Excel, презентации, фото, архивы. Можно вставить из буфера: Ctrl+V.</small></label>
 <ul class="mt-q" id="mtQ">${MATQ.map(q=>`<li class="${q.err?'err':''}"><span class="mt-n">${esc(q.name)}</span>${q.err?`<small>${esc(q.err)}</small>`:`<span class="mt-bar"><i style="width:${q.pct}%"></i></span>`}</li>`).join('')}</ul>
 ${ms.length?`<ul class="mt-l">${ms.map(m=>{const k=matKind(m),mine=m.by===me||lead;return `<li><span class="mt-t ${k[0]}">${esc(k[1])}</span><span class="mt-i"><a href="${esc(wsFile(m.url))}" target="_blank" rel="noopener" ${m.url.startsWith('/api/')?'download':''}>${esc(m.name)}</a><small class="muted">${esc(wsName(m.by))}${m.size?' · '+fmtSize(m.size):''}${m.at?' · '+fmtD(iso(new Date(m.at))):''}</small></span><span class="mt-a">${mine?`<button type="button" class="ib" data-mtren="${m.id}" aria-label="Переименовать" title="Переименовать">${PEN}</button>`:''}<button type="button" class="ib" data-wsmatx="${m.id}" aria-label="Убрать «${esc(m.name)}»" title="Убрать">${I.x}</button></span></li>`}).join('')}</ul>`:'<p class="muted small mt-e">Пока пусто. Сюда кладут требования, шаблоны, данные и итоговые файлы.</p>'}
 <details class="mt-link"><summary>+ Добавить ссылку</summary><form class="wk-row ws-mf" id="wsMatF" novalidate><input type="url" name="url" placeholder="https://docs.google.com/…" aria-label="Ссылка" required><input type="text" name="name" maxlength="140" placeholder="Название, можно не писать" aria-label="Название"><button class="btn btn-o btn-sm">Добавить</button></form></details></section>`}
{const _wi=wsInfo;wsInfo=function(){const h=_wi(),a=h.indexOf('<section class="card pad"><h2>Материалы</h2>');if(a<0)return h;const b=h.indexOf('</section>',a)+10;return h.slice(0,a)+wsMatsHtml()+h.slice(b)}}
const mtQDraw=()=>{const q=$('#mtQ');if(q)q.innerHTML=MATQ.map(x=>`<li class="${x.err?'err':''}"><span class="mt-n">${esc(x.name)}</span>${x.err?`<small>${esc(x.err)}</small>`:`<span class="mt-bar"><i style="width:${x.pct}%"></i></span>`}</li>`).join('')};
const mtUp=f=>new Promise((ok,bad)=>{const x=new XMLHttpRequest();x.open('POST',API+'/api/files');x.setRequestHeader('content-type',f.type||'application/octet-stream');x.setRequestHeader('x-name',encodeURIComponent(f.name));xhrAuth(x);
 const q=MATQ.find(z=>z.f===f);x.upload.onprogress=e=>{if(q&&e.lengthComputable){q.pct=Math.round(e.loaded/e.total*100);mtQDraw()}};x.onload=()=>{let j={};try{j=JSON.parse(x.responseText)}catch{}x.status<300?ok(j):bad(new Error(j.error||'Не удалось загрузить'))};x.onerror=()=>bad(new Error('Нет связи с сервером'));x.send(f)});
async function mtFiles(files){if(WS.demo){wsOp();return}files=[...files];if(!files.length)return;
 for(const f of files)MATQ.push({f,name:f.name,pct:0,err:f.size>MAT_MAX?`Больше 10 МБ (${fmtSize(f.size)}). Загрузи на диск и добавь ссылку.`:''});mtQDraw();
 let n=0;for(const q of MATQ.filter(z=>files.includes(z.f)&&!z.err)){try{const r=await mtUp(q.f);q.pct=100;mtQDraw();if(await wsOp('mat_add',{name:r.name||q.name,url:r.url,size:r.size||q.f.size},true))n++;MATQ.splice(MATQ.indexOf(q),1)}catch(x){q.err=x.message;mtQDraw()}}
 if(n){toast(n>1?`Загружено файлов: ${n}`:'Файл загружен');wsDraw()}setTimeout(()=>{for(let i=MATQ.length-1;i>=0;i--)if(MATQ[i].err)MATQ.splice(i,1);mtQDraw()},9000)}
document.addEventListener('change',e=>{if(e.target.id!=='wsMatFile')return;e.stopImmediatePropagation();const fs=[...e.target.files];e.target.value='';mtFiles(fs)},true);
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('#mtDrop');if(d&&!WS.drag){e.preventDefault();d.classList.add('over')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('#mtDrop');if(d&&!d.contains(e.relatedTarget))d.classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('#mtDrop');if(!d||WS.drag)return;e.preventDefault();d.classList.remove('over');mtFiles(e.dataTransfer.files)});
document.addEventListener('paste',e=>{if(!$('#mtDrop')||WS.tab!=='info')return;const t=e.target;if(t&&(t.matches('input,textarea')||t.isContentEditable))return;const fs=[...(e.clipboardData&&e.clipboardData.files||[])];if(fs.length){e.preventDefault();mtFiles(fs)}});
document.addEventListener('submit',e=>{const f=e.target;if(f.id!=='wsMatF')return;e.preventDefault();e.stopImmediatePropagation();let url=f.url.value.trim();if(url&&!/^https?:\/\//.test(url))url='https://'+url;if(!/^https:\/\/[^\s]+\.[^\s]+/.test(url)){toast('Вставь ссылку, например https://docs.google.com/…');f.url.focus();return}let name=f.name.value.trim();if(!name){try{const u=new URL(url);name=u.hostname.replace(/^www\./,'')+(u.pathname.length>1?u.pathname.slice(0,40):'')}catch{name=url}}wsOp('mat_add',{name,url}).then(ok=>{if(ok)toast('Ссылка добавлена')})},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-mtren]');if(!b)return;const m=WS.p.mats.find(x=>x.id===b.dataset.mtren);if(!m)return;const nm=askIn('Новое название',m.name);if(nm&&nm.trim()&&nm.trim()!==m.name)wsOp('mat_ren',{id:m.id,name:nm.trim()})});
{const _cl=e=>{const b=e.target.closest('[data-wsmatx]');if(!b)return;const m=WS.p&&WS.p.mats.find(x=>x.id===b.dataset.wsmatx);if(m&&!yes(`Убрать «${m.name}» из материалов?`)){e.stopImmediatePropagation();e.preventDefault()}};document.addEventListener('click',_cl,true)}

