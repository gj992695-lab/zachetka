/* ===================== 404 и «скоро», мобильное меню ===================== */
const nicePage=(code,title,text,btns)=>`<div class="wrap nf"><div class="nf-c"><div class="nf-art">${spr('lat_sad',LN)}<span class="nf-n" aria-hidden="true">${code}</span>${spr('ste_grump','')}</div><h1 tabindex="-1">${title}</h1><p>${text}</p><div class="nf-b">${btns}</div></div></div>`;
R.notfound=()=>({title:`Страница не найдена: ${D.brand}`,html:nicePage('404','Такой страницы нет','Латиша обыскала весь сайт, Степан проверил под диваном. Возможно, в ссылке опечатка или страницу переименовали.',`<a class="btn btn-o" href="/">На главную</a><a class="btn btn-oo" href="/subjects">К предметам</a>`)});
R.checkout=p=>{if(!S.auth)return R.register({next:(p||{}).plan});const t=D.tiers.find(k=>k.id===(p||{}).plan);return{title:`Оплата скоро заработает: ${D.brand}`,html:nicePage('скоро',`Оплата${t?` тарифа «${t.name}»`:''} ещё не подключена`,'Тарифы будут оплачиваться внутренними рублями сайта. Пока оплату настраиваем, тариф включает администратор.',`<a class="btn btn-o" href="/pricing">Назад к тарифам</a><a class="btn btn-oo" href="/contrib">Как заработать рубли</a>`)}};
const _hdrM=hdr;hdr=function(){_hdrM.apply(this,arguments);const m=$('#menu'),bb=$('#bbar');if(!m)return;const t=tierBy(S.tier),MG={'🎓':'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>','▤':'<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/>','☺':'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>','✪':'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>','◷':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>','▦':'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M9 9v12M15 9v12"/>','⏱':'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>','★':'<path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9z"/>','❖':'<rect x="4" y="6" width="11" height="14" rx="2"/><path d="M9 3h9a2 2 0 012 2v11"/>','▥':'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M15 4v16"/>','✉':'<path d="M4 5h16v11H9l-5 4z"/>','₽':'<path d="M8 20V4h6a4 4 0 010 8H6M6 16h8"/>','⚙':'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>','✎':'<path d="M4 20h4L19 9l-4-4L4 16z"/>','☰':'<path d="M4 6h16M4 12h16M4 18h16"/>','✓':'<path d="M5 12l5 5 9-10"/>','▣':'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 15v-3M12 15V9M16 15v-5"/>','✍':'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>','☻':'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'},it=(h,g,l,x)=>`<a class="mm-i" href="${h}"><span class="mm-g" aria-hidden="true">${MG[g]?SVG(MG[g]):g}</span><b>${l}</b>${x?`<small>${x}</small>`:''}</a>`,grp=(n,a)=>`<section class="mm-s"><h2>${n}</h2><div class="mm-g2">${a.join('')}</div></section>`;
 const dmn=typeof DM==='object'&&DM.unread?`новых: ${DM.unread}`:'';
 m.innerHTML=`<div class="top"><span class="logo">${logo()}</span><button type="button" class="ib" id="closeM" aria-label="Закрыть меню">${I.x}</button></div>`+(S.auth?`<a class="mm-me" href="/account"><span><b>${esc(whoAmI())}</b><small>${S.adminSess?'Администратор':t?`Тариф «${t.name}»`:'Без подписки'}</small></span><span class="mm-bal">${rub(S.wallet.bal)}</span></a>`
  +grp('Учёба',[it('/subjects','▤','Предметы'),it('/teachers','☺','Преподаватели'),it('/vuc','✪','Военка'),it('/events','◷','Мероприятия')])
  +grp('Моё',[it('/account?tab=sched','▦','Расписание'),it('/account?tab=dl','⏱','Дедлайны'),it('/moodle','🎓','Moodle'),it('/account?tab=subj','★','Мои предметы',S.fav.length?String(S.fav.length):''),it('/account?tab=cards','❖','Коллекция'),it('/projects','▥','Проекты'),it('/chats','✉','Сообщения',dmn),it('/account?tab=nb','✍','Блокнот',S.tier>=750?'':rub(750)),it('/contrib','₽','Мой вклад'),it('/account?tab=prof','☻','Профиль'),it('/account?tab=set','⚙','Настройки')])
  +(S.admin?grp('Модерация',[it('/admin?tab=users','☰','Пользователи'),it('/admin?tab=apps','✓','Заявки'),it('/admin','✎','Правки'),it('/admin?tab=dash','▣','Сводка')]):'')
  +`<div class="mm-f"><a href="/pricing">Тарифы</a><a href="/rules">Правила</a><a href="/proto">О прототипе</a><button type="button" data-out>Выйти</button></div>`
  :`<div class="mm-auth"><a class="btn btn-o" href="/register">Регистрация</a><a class="btn btn-oo" href="/login">Войти</a></div>`+grp('Посмотреть',[it('/pricing','₽','Тарифы'),it('/vuc','✪','Военка')])+`<div class="mm-f"><a href="/rules">Правила</a><a href="/proto">О прототипе</a></div>`);
 if(bb&&S.auth){const a=bb.querySelector('[data-nav="pricing"]');if(a){a.href='/account';a.dataset.nav='account';a.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>Кабинет`;if(typeof DM==='object'&&DM.unread)a.classList.add('has-dm')}}};
hdr();

/* ===================== v10: советы на главной, кружки уровня, военка, длинные конспекты ===================== */

/* ---------- советы: меняются раз в 3 часа, подбираются по тарифу ---------- */
/* [тема, текст, минимальный тариф, максимальный тариф (подсказка про апгрейд видна только тем, у кого его ещё нет)] */
const TIPS=[
 ['sched','Впиши аудиторию к паре: в учебный день главная покажет, куда идти.',0],
 ['sched','Окно между парами больше часа — удобное время прочитать конспект ближайшей темы.',0],
 ['sched','Конец пары можно поправить: если семинар идёт 80 минут, окна посчитаются верно.',0],
 ['sched','Пятницу военки в расписание добавлять не нужно: она уже есть на странице «Военка».',0],
 ['sched','Любую пару в расписании можно перетащить мышкой на другое время или день.',0],
 ['sched','Выдели мышкой время в календаре и выбери предмет — пара готова за два клика.',0],
 ['sched','Пары от старосты можно менять под себя: твои правки видишь только ты.',0],
 ['sched','Убрал пару по ошибке? Внизу страницы расписания есть кнопка «Вернуть».',0],
 ['sched','Укажи подгруппу по английскому — в календаре останутся только твои пары.',0],
 ['sched','Свою пару можно сделать «по нечётным неделям»: в окне пары выбери повтор.',0],
 ['dl','Подключи календарь Moodle один раз: сроки с edu.mgubs.ru будут подтягиваться сами, пароль не нужен.',0],
 ['dl','Бот @BSMSU_bot напоминает о сроке накануне и за 4 часа. Настроить: кабинет → Настройки.',0],
 ['dl','Красная метка «через 2 дня» — пора садиться за работу, а не ждать вечера накануне.',0],
 ['dl','Свой срок без Moodle можно добавить на странице предмета, в блоке «Дедлайны».',0],
 ['dl','Команда /today в боте присылает пары и сроки на сегодня одним сообщением.',0],
 ['dl','Перед контрольной открой «Контрольные прошлых лет»: варианты и билеты прошлых потоков.',500],
 ['dl','Пройди тренажёр по теме перед контрольной: разбор ошибок покажет, что повторить.',500],
 ['dl','Тренажёр запоминает ошибки: на следующем проходе вопросы, где ты ошибся, идут первыми.',500],
 ['dl','За неделю до экзамена пройди билеты прошлых лет — увидишь, какие темы спрашивают чаще.',500],
 ['team','Поставь каждой задаче срок и ответственного, и Гант покажет, кто задерживает проект.',350],
 ['team','Перетаскивай карточки канбана: «В работе» в Ганте оранжевые, «Готово» зелёные.',350],
 ['team','Договорённости со встреч записывай в «Заметки» проекта: в чате они потеряются за день.',350],
 ['team','Ссылки и файлы складывай в «Материалы» проекта: отчёт соберётся быстрее.',350],
 ['team','Во вкладке «Документы» проекта команда пишет текст вместе, как в Google Docs.',350],
 ['team','Участвовать в чужом проекте можно бесплатно. Создавать свои — с тарифа «Базовый».',0,0],
 ['team','Однокурснику можно написать в «Сообщения»: сначала уходит запрос, переписка — после ответа.',0],
 ['team','На «Сессии» можно вести до трёх своих проектов — хватит на курсовую, кейс и олимпиаду.',350,350],
 ['gen','Нашёл ошибку в конспекте? Нажми «Править тему»: за принятую правку Степан начисляет рубли.',0],
 ['gen','Степан платит за правки: дополни разбалловку или конспект, и после одобрения на счёт придут рубли.',0],
 ['gen','Рублями из «Моего вклада» можно поделиться с другом.',0],
 ['gen','Отмечай темы «Прочитал»: прогресс по предмету виден в «Моих предметах».',350],
 ['gen','Добавь предмет в «Мои предметы», и главная будет показывать его сроки.',0],
 ['gen','Отзыв о преподавателе меняет его очки сложности. Оценивай строгость и сложность сдачи по делу.',0],
 ['gen','Отзыв можно оставить анонимно: имя увидит только администратор.',0],
 ['gen','Нажми на ник автора отзыва — откроется его профиль и кнопка «Написать».',0],
 ['gen','Анонсы школы собираются из трёх каналов, повторы склеены в одну карточку.',0],
 ['gen','Конспекты военки открыты на любом тарифе: загляни во вкладку «Темы» перед пятницей.',0],
 ['gen','Лупа в шапке ищет предметы и преподавателей по началу слова: «микро», «Иван».',0],
 ['gen','Поставь в профиле группу — и расписание от старосты появится само.',0],
 ['gen','В профиле можно поставить картинку и пару слов о себе: так тебя узнают в проектах.',0],
 ['gen','С «Базового» открыты конспекты всех предметов, а не только военки.',0,0],
 ['gen','Тариф «Сессия» открывает контрольные прошлых лет — за неделю до экзаменов это самая нужная вкладка.',0,350],
 ['gen','На «Сессии» есть тренажёр по каждой теме: десять минут в день вместо ночи перед экзаменом.',0,350],
 ['gen','На «Максимуме» есть блокнот как в Obsidian: заметки, папки, холсты и экспорт в PDF и Word.',0,500],
 ['gen','На «Максимуме» свои проекты без лимита: удобно, если ведёшь несколько команд.',350,500],
 ['gen','В блокноте набери «/» — откроется меню: таблица, чек-лист, плашка, фото.',750],
 ['gen','Набери «[[» в заметке, чтобы сослаться на другую: связи видны на графе заметок.',750],
 ['gen','Тег #экзамен в заметке собирает все такие заметки в один список справа.',750],
 ['gen','Заметку можно скачать в .md и отправить ИИ-ассистенту целиком — с таблицами и списками.',750],
 ['gen','Кнопка «Поделиться» даёт ссылку: однокурсник откроет заметку и будет править вместе с тобой.',750],
 ['gen','Холст — доска с карточками и колонками: удобно разложить план курсовой или канбан команды.',750],
 ['gen','Ctrl+Shift+F в блокноте убирает всё вокруг — остаются только заметка или холст.',750],
 ['gen','Ctrl+O в блокноте — быстрый переход к любой заметке по названию.',750]
];
/* меняются каждый час и при каждом новом заходе на сайт */
const TIP_V=(()=>{try{const v=(+localStorage.getItem('latisha_visit')||0)+1;localStorage.setItem('latisha_visit',v);return v}catch{return Math.floor(Math.random()*97)}})();
const tipSlot=()=>Math.floor(Date.now()/3600e3)+TIP_V;
const tipOk=x=>{const t=S.admin?750:S.tier||0;return t>=x[2]&&(x[3]==null||t<=x[3])};
function tipFor(kind,k=0){const a=TIPS.filter(x=>(x[0]===kind||x[0]==='gen')&&tipOk(x));if(!a.length)return '';return a[(tipSlot()*7+k*5)%a.length][1]}
const tipHtml=(kind,k)=>{const t=tipFor(kind,k);return t?`<span class="aud-tip"><b>Совет</b>${esc(t)}</span>`:''};

/* карточки под героем: короткий список дня + совет, чтобы не было пустоты */
const _RHome10=R.home;R.home=(...a)=>{const v=_RHome10(...a);if(!homePro()||!v.html)return v;const tpl=document.createElement('template');tpl.innerHTML=v.html;const aud=tpl.content.querySelector('.aud');if(!aud)return v;
 const nowM=schedNowMin(),wd=new Date().getDay(),td=wd>=1&&wd<=6?schedDay(wd).filter(x=>tMin(schedEnd(x))>nowM):[],now=Date.now();
 const dls=[...(S.moodle.events||[]).filter(e=>e.at>=now).map(e=>({at:e.at,t:e.title})),...dlSubjs().flatMap(s=>dlOf(s).filter(x=>!x.md&&x.d>=T0).map(x=>({at:parseD(x.d).getTime()+864e5-1,t:x.t})))].sort((x,y)=>x.at-y.at);
 aud.querySelectorAll('a.card').forEach((c,i)=>{const h=c.getAttribute('href')||'',p=c.querySelector('p'),more=c.querySelector('.more');if(!p||!more)return;let extra='',kind='gen';
  if(h.includes('tab=sched')){kind='sched';if(td.length>1)extra=`<ul class="aud-l">${td.slice(1,4).map(x=>`<li><b>${esc(x.time)}–${esc(schedEnd(x))}</b><span>${esc(x.title)}</span></li>`).join('')}</ul>`}
  else if(h.includes('tab=dl')){kind='dl';if(dls.length>1)extra=`<ul class="aud-l">${dls.slice(1,4).map(x=>`<li><b>${fmtD(iso(new Date(x.at)))}</b><span>${esc(x.t.slice(0,60))}</span></li>`).join('')}</ul>`}
  else if(h.includes('projects')||h.includes('chats'))kind='team';
  if(extra){p.insertAdjacentHTML('afterend',extra);p.classList.add('aud-p0')}
  });
 {const all=TIPS.filter(tipOk),n=tipSlot(),tip=all.length?all[(n*7)%all.length][1]:'',TS=['lat_wave','ste_wave','lat_read','ste_t3','lat_laptop','ste_coin','lat_heart','ste_heart','lat_grad','ste_crown'];if(tip)aud.insertAdjacentHTML('afterend',`<aside class="tipbar" aria-label="Совет">${spr(TS[n%TS.length],'')}<span class="tipbar-k">Совет</span><p>${esc(tip)}</p></aside>`)}
 v.html=tpl.innerHTML;return v};

/* ---------- кружок очков сложности: цвет уровня, ровный круг ---------- */
const lvColor=sc=>{const l=lvl(lvFromScore(sc));return l?l.c2:'#6F6A64'};
const _fcDraw10=fcDraw;fcDraw=function(){_fcDraw10();$$('#frows .tc[data-tinfo]').forEach(c=>{const b=$('.tc-pts',c);if(b)b.style.background=lvColor(teachScore(c.dataset.tinfo))})};
const _teachRead10=teachRead;teachRead=function(id,pg){const h=_teachRead10(id,pg),sc=teachScore(id);return sc?h.replace('<span class="pt-n ',`<span style="background:${lvColor(sc)}" class="pt-n `):h};

