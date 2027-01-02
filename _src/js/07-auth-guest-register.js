/* ===================== Доступ: гость по умолчанию, вход администратора ===================== */
/* хеш админ-пароля больше не хранится в коде сайта: вход админа только через сервер */
const ADM_H='';
S.adminSess=store.get('adminSess',false);
/* Один раз сбрасываем демо-доступ, оставшийся от старой версии с переключателем */
if(!store.get('accessV3',false)){if(!S.adminSess){S.auth=false;S.tier=0;S.admin=false;store.set('auth',false);store.set('tier',0);store.set('admin',false)}store.set('accessV3',true)}
if(!S.adminSess&&S.admin){S.admin=false;store.set('admin',false)}
const _setDemo=setDemo;setDemo=function(v){if(v==='admin'&&!S.adminSess)v='guest';_setDemo(v);topAccess()};
function topAccess(){const l=$('#demoL');if(l)l.hidden=!S.adminSess;const o=$('#admOut');if(o)o.hidden=!S.adminSess}
async function sha256(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
PUBLIC.add('login');
S.accs=store.get('accs',{});S.myLogin=store.get('myLogin','');
const saveAcc=()=>{store.set('accs',S.accs);store.set('myLogin',S.myLogin)};
const syncAcc=()=>{if(S.auth&&!S.adminSess&&S.myLogin&&S.accs[S.myLogin]){S.accs[S.myLogin].tier=S.tier;saveAcc()}};
const LOGIN_RE=/^[a-z0-9_.-]{3,24}$/;
R.login=()=>{if(S.adminSess)return{title:`Администратор: ${D.brand}`,html:`<div class="wrap narrow"><div class="card reg">${spr('lat_read',LN,'reg-cat')}<h1 tabindex="-1" class="h1">Ты вошёл как администратор</h1><p class="muted">Сверху есть переключатель «Доступ»: в нём можно посмотреть сайт глазами гостя или любого тарифа.</p><a class="btn btn-o btn-full cta1" href="/admin">Открыть модерацию</a><button class="btn btn-oo btn-full" id="admOut2" style="margin-top:10px">Выйти</button></div></div>`};
 if(S.auth)return R.account();
 return{title:`Вход: ${D.brand}`,html:`<div class="wrap narrow"><div class="phead"><h1 tabindex="-1">Вход</h1><p class="d">Нет аккаунта? <a href="/register">Зарегистрируйся</a>, это бесплатно.</p></div><form class="card reg tform" id="admF" novalidate>${spr('lat_wave',LN,'reg-cat')}<div id="tgl" class="tgl"></div><label>Логин или ник в Telegram<input type="text" name="u" autocomplete="username" autocapitalize="off" spellcheck="false" required></label><label>Пароль<input type="password" name="p" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" required></label><p class="small" id="admE" role="alert" style="color:#A81E1E" hidden></p><button class="btn btn-o btn-full cta1">Войти</button><p class="small muted"><a href="/forgot">Забыл пароль?</a> Новый пароль придёт в Telegram, к которому привязан аккаунт.</p></form></div>`}};
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='admF')return;e.preventDefault();const u=f.u.value.trim(),pw=f.p.value,er=$('#admE');
 const err=(t,el)=>{er.hidden=false;er.textContent=t;if(el)el.focus()};
 if(!u||!pw)return err('Введи логин и пароль',u?f.p:f.u);
 if(!(window.crypto&&crypto.subtle))return err('Вход работает только по защищённому адресу https://');
 /* на настоящем сайте вход только через сервер: локальный вход давал «пустую» сессию без доступа к Moodle, проектам и т. п. */
 if(PROD_SITE){await API_READY;if(!API_ON){try{const r=await fetch(API+'/api/health',{cache:'no-store'});if(r.ok){API_ON=true;try{sessionStorage.removeItem('apiDown')}catch{}}}catch{}}if(API_ON){f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return}return err('Сервер сайта сейчас не отвечает. Подожди минуту и попробуй ещё раз')}
 if(ADM_H&&await sha256(`${D.brand}|${u}|${pw}`)===ADM_H){S.adminSess=true;store.set('adminSess',true);setDemo('admin');shell();toast('Вход выполнен: режим администратора');LOC.hash='/';return}
 const l=u.toLowerCase().replace(/^@/,''),a=S.accs[l]||Object.values(S.accs).find(x=>x.tg&&x.tg.toLowerCase()==='@'+l);
 if(!a){const ap=appByLogin(l);if(ap&&ap.status==='pending')return err('Заявка ещё на проверке. Бот напишет в Telegram, когда администратор откроет доступ.');if(ap&&ap.status==='no')return err(`Заявку отклонили: ${ap.reason}. Подай новую через бота.`);return err('Такого логина нет. Зарегистрируйся через Telegram',f.u)}
 if(a.h!==await sha256(`${D.brand}|${a.login||l}|${pw}`)){f.p.value='';return err('Неверный пароль',f.p)}
 const lg=a.login||l;
 S.myLogin=lg;saveAcc();setDemo(a.tier?String(a.tier):'free');shell();goal('login');toast(`С возвращением, ${lg}`);LOC.hash='/'});
function admLogout(){S.adminSess=false;store.set('adminSess',false);setDemo('guest');shell();toast('Режим администратора выключен');LOC.hash='/'}
document.addEventListener('click',e=>{if(e.target.closest('#admOut,#admOut2')){admLogout();return}
 if(e.target.closest('#logout')){syncAcc();S.myLogin='';store.set('myLogin','');if(S.adminSess){S.adminSess=false;store.set('adminSess',false);topAccess()}}},true);

/* ===================== Тариф на главной кабинета: Степан по уровню подписки ===================== */
function tierCard(){const lv=S.admin?D.tiers[2].level:S.tier||0,T3=D.tiers;
 const box=(sp,kick,title,body,href,more,cls='')=>`<a class="card tcard ${cls}" href="${href}"><span class="tc-row"><span><span class="w">${kick}</span><h3>${title}</h3></span>${spr(sp,SN,'tc-ste')}</span>${body}<span class="more">${more}</span></a>`;
 const list=t=>`<ul class="tc-l">${t.items.slice(1).map(x=>`<li>${x}</li>`).join('')}</ul>`;
 if(lv>=T3[2].level)return box('ste_t3','Твоя подписка','Самая жирная','<p>Спасибо за такую покупку! У тебя открыто всё, что есть на сайте, а Степан счастлив как никогда.</p>','/pricing','Мой тариф','top');
 if(lv>=T3[1].level)return box('ste_t2',prc(`Ещё ${rub(T3[2].level-T3[1].level)} в месяц`,'Следующий тариф'),`«${T3[2].name}»${prc(` за ${rub(T3[2].level)}`)}`,`<p>Степан уже заинтересовался. Откроется:</p>${list(T3[2])}`,`/checkout?plan=${T3[2].id}`,'Перейти на «'+T3[2].name+'»');
 if(lv>=T3[0].level)return box('ste_t1',prc(`Ещё ${rub(T3[1].level-T3[0].level)} в месяц`,'Следующий тариф'),prc(`Подписка за ${rub(T3[1].level)}`,`«${T3[1].name}»`),`<p>Степан оглянулся. С подпиской «${T3[1].name}» откроется:</p>${list(T3[1])}`,`/checkout?plan=${T3[1].id}`,'Оформить подписку');
 return box('ste_t0',prc('Сколько стоит','Что откроет тариф'),prc(`От ${rub(MINP)} ${D.period}`,'Тарифы'),`<p>Степан пока отвернулся. Подключи тариф, и он обернётся: откроются конспекты, преподаватели и свой проект.</p>`,'/pricing','Выбрать тариф');}
topAccess();
const _RHome=R.home;R.home=(...a)=>{const v=_RHome(...a);if(!S.auth&&v)v.title='latisha.ru: конспекты, контрольные и проекты для студентов ВШБ МГУ';return v};


/* ===================== Регистрация через бота: заявки, проверка студента, восстановление пароля =====================
   Сайт хранит заявки и аккаунты. Бот потом будет присылать сюда те же поля: tg, login, хеш пароля, доказательство. */
S.apps=store.get('apps',null)||[
 {id:'a101',tg:'@masha_vshb',login:'masha',h:'',proof:{name:'studencheskiy.jpg'},at:addD(T0,-1),tm:'21:14',status:'pending',ex:1},
 {id:'a102',tg:'@den_kovalev',login:'denis_k',h:'',proof:{name:'lk_msu_screen.png'},at:T0,tm:'09:02',status:'pending',ex:1},
 {id:'a100',tg:'@ilya_p',login:'ilya',h:'',proof:{name:'propusk.jpg'},at:addD(T0,-3),tm:'15:40',status:'no',reason:'На фото пропуск в общежитие, а нужен студенческий или скрин из lk.msu.ru',ex:1}];
const saveApps=()=>store.set('apps',S.apps);
function appByLogin(l){return [...S.apps].reverse().find(a=>a.login===l||(a.tg||'').toLowerCase()==='@'+l)}
function appsPending(){return S.apps.filter(a=>a.status==='pending').length}
const nowTm=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const takenLogin=l=>!!(S.accs[l]||l==='redeyat'||S.apps.some(a=>a.login===l&&a.status!=='no'));
const takenTg=t=>Object.values(S.accs).some(a=>(a.tg||'').toLowerCase()===t.toLowerCase())||S.apps.some(a=>(a.tg||'').toLowerCase()===t.toLowerCase()&&a.status!=='no');

/* --- имитация диалога с ботом на странице регистрации --- */
let regS={step:0,log:[],err:''};
const BOTQ=[
 `Привет! Я ${HELP}, помогу с регистрацией на ${D.brand}. Пришли свой ник в Telegram, например @latisha_cat.`,
 'Придумай логин для входа на сайт: латиница, цифры, _ . -, от 3 до 24 символов.',
 'Теперь пароль: не короче 8 символов. Сообщение с паролем я сразу удалю из чата.',
 `Последний шаг: пришли доказательство, что ты студент ${D.uni}. Подойдёт фото студенческого билета или скрин из личного кабинета lk.msu.ru: видно ФИО, факультет и срок действия.`];
function regChat(){const msgs=[];regS.log.forEach(m=>msgs.push(m));if(regS.step<4)msgs.push({b:1,t:BOTQ[regS.step]});if(regS.err)msgs.push({b:1,t:regS.err,er:1});
 const inp=[`<input type="text" name="v" placeholder="@ник" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ник в Telegram">`,`<input type="text" name="v" placeholder="логин" autocomplete="username" autocapitalize="off" spellcheck="false" aria-label="Логин">`,`<input type="password" name="v" placeholder="пароль" autocomplete="new-password" aria-label="Пароль"><input type="password" name="v2" placeholder="ещё раз" autocomplete="new-password" aria-label="Пароль ещё раз">`,`<label class="btn btn-oo btn-sm rg-file">${I_CLIP} Выбрать файл<input type="file" name="f" accept="image/*,.pdf" class="vh"></label><span class="small muted" id="rgFn">Фото или PDF до 10 МБ</span>`][regS.step];
 return `<div class="rg-chat" id="rgChat"><div class="rg-top"><b>@${D.bot}</b><span class="small muted">бот ${D.brand}</span></div><div class="tgchat rg-msgs" aria-live="polite">${msgs.map(m=>m.b?`<div class="tgm ${m.er?'tge':''}"><p>${esc(m.t)}</p></div>`:`<div class="tgm tgu"><p>${m.img?`<img loading="lazy" decoding="async" src="${m.img}" alt="Доказательство" class="rg-img">`:''}${esc(m.t)}</p></div>`).join('')}</div>${regS.step<4?`<form id="regF" class="rg-in" novalidate>${inp}<button class="btn btn-o btn-sm" aria-label="Отправить">Отправить</button></form>`:''}</div>`}
const myApp=()=>{const id=store.get('myApp','');return id?S.apps.find(a=>a.id===id):null};
function regStatus(a){const st={pending:['На проверке','tag soon',`Заявка №${a.id.slice(1)} у администратора. Обычно проверяем в течение дня. Как только доступ откроется, ${HELP} напишет в Telegram ${a.tg}.`],ok:['Доступ открыт','tag live',`Аккаунт ${a.login} подтверждён. Входи по логину и паролю, которые ты задал в боте.`],no:['Заявку отклонили','tag bad',`Причина: ${a.reason}. Подай новую заявку с подходящим доказательством.`]}[a.status];
 return `<div class="card reg rg-st">${spr(a.status==='ok'?'lat_heart':a.status==='no'?'lat_sad':'lat_read',LN,'reg-cat')}<span class="${st[1]}">${st[0]}</span><h1 tabindex="-1" class="h1">${a.status==='ok'?'Можно входить':a.status==='no'?'Нужна другая справка':'Заявка отправлена'}</h1><p class="muted">${esc(st[2])}</p>${a.status==='ok'?`<a class="btn btn-o btn-full cta1" href="/login">Войти</a>`:a.status==='no'?`<button class="btn btn-o btn-full cta1" data-regnew="1">Подать новую заявку</button>`:`<a class="btn btn-oo btn-full" href="https://t.me/${D.bot}" target="_blank" rel="noopener">Открыть бота в Telegram</a>`}<p class="small muted">Логин: <b>${esc(a.login)}</b>, Telegram: <b>${esc(a.tg)}</b></p></div>`}
const _RReg=R.register;R.register=p=>{if(S.auth)return _RReg(p);const a=myApp();
 if(a)return{title:`Регистрация: ${D.brand}`,html:`<div class="wrap narrow">${regStatus(a)}</div>`};
 return{title:`Регистрация через Telegram: ${D.brand}`,html:`<div class="wrap narrow"><div class="phead"><h1 tabindex="-1">Регистрация</h1><p class="d">Через Telegram, бесплатно. Уже есть аккаунт? <a href="/login">Войти по логину и паролю</a></p></div><div class="card reg rg"><ol class="reg-s"><li>Открой бота @${D.bot} и пришли свой ник в Telegram</li><li>Придумай логин и пароль: по ним будешь входить на сайт</li><li>Пришли фото студенческого или скрин из lk.msu.ru</li><li>Администратор проверит заявку, бот напишет, когда доступ откроется</li></ol><a class="btn btn-o btn-full cta1" href="https://t.me/${D.bot}?start=register" target="_blank" rel="noopener" data-goal="register_bot">Зарегистрироваться через Telegram</a><p class="small muted">Пока бот в разработке, регистрацию можно пройти прямо здесь: вопросы те же, что задаст бот.</p>${regChat()}<p class="small muted">Регистрируясь, ты принимаешь <a href="/rules">правила сервиса</a>, в том числе запрет передавать материалы людям без подписки (раздел 7), и соглашаешься на обработку ника в Telegram и фото студенческого. Фото видит только администратор и удаляет после проверки.</p></div></div>`}};
function regRedraw(){const c=$('#rgChat');if(c){c.outerHTML=regChat();const i=$('#regF input:not([type=file])');if(i)i.focus();else{const l=$('.rg-file');l&&l.focus()}const m=$('.rg-msgs');if(m)m.scrollTop=m.scrollHeight}}
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='regF')return;e.preventDefault();regS.err='';const st=regS.step;
 if(st===0){let v=f.v.value.trim();if(v&&!v.startsWith('@'))v='@'+v;if(!/^@[A-Za-z0-9_]{5,32}$/.test(v))regS.err='Это не похоже на ник в Telegram. Нужен формат @username, от 5 символов.';else if(takenTg(v))regS.err=`К ${v} уже привязан аккаунт. Если это ты, восстанови пароль: latisha.ru/forgot.`;else{regS.tg=v;regS.log.push({b:1,t:BOTQ[0]},{t:v});regS.step=1}}
 else if(st===1){const v=f.v.value.trim().toLowerCase();if(!LOGIN_RE.test(v))regS.err='Логин: от 3 до 24 символов, латиница, цифры, _ . -';else if(takenLogin(v))regS.err=`Логин ${v} уже занят, придумай другой.`;else{regS.login=v;regS.log.push({b:1,t:BOTQ[1]},{t:v});regS.step=2}}
 else if(st===2){const v=f.v.value;if(v.length<8)regS.err='Пароль короче 8 символов. Придумай подлиннее.';else if(v!==f.v2.value)regS.err='Пароли не совпали. Пришли ещё раз.';else if(!(window.crypto&&crypto.subtle))regS.err='Регистрация работает только по адресу https://';else{regS.h=await sha256(`${D.brand}|${regS.login}|${v}`);regS.log.push({b:1,t:BOTQ[2]},{t:'••••••••  (сообщение удалено)'});regS.step=3}}
 else if(st===3){const file=f.f.files[0];if(!file)regS.err='Пришли файл: фото студенческого или скрин из lk.msu.ru.';else if(file.size>10*1048576)regS.err='Файл больше 10 МБ. Пришли сжатое фото.';else{
  const proof={name:file.name,size:file.size};
  if(file.type.startsWith('image/'))proof.img=await new Promise(res=>{const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,560/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72))};im.onerror=()=>res('');im.src=rd.result};rd.readAsDataURL(file)});
  const id='a'+(Date.now()%100000);const a={id,tg:regS.tg,login:regS.login,h:regS.h,proof,at:T0,tm:nowTm(),status:'pending'};S.apps.push(a);saveApps();store.set('myApp',id);goal('register_request');
  regS={step:0,log:[],err:''};toast('Заявка отправлена администратору');rerender();return}}
 regRedraw()});
document.addEventListener('change',e=>{if(e.target.name==='f'&&e.target.closest('#regF')){const n=$('#rgFn');if(n)n.textContent=e.target.files[0]?e.target.files[0].name:'Фото или PDF до 10 МБ'}});
document.addEventListener('click',e=>{if(e.target.closest('[data-regnew]')){store.set('myApp','');regS={step:0,log:[],err:''};rerender()}});

/* --- администратор: заявки --- */
function appsHtml(){const pend=S.apps.filter(a=>a.status==='pending').slice().reverse(),done=S.apps.filter(a=>a.status!=='pending').slice().reverse();
 const proof=a=>a.proof&&a.proof.img?`<button type="button" class="ap-img" data-apzoom aria-expanded="false" aria-label="Увеличить доказательство"><img loading="lazy" decoding="async" src="${a.proof.img}" alt="Доказательство от ${esc(a.tg)}"></button>`:`<div class="ap-img ap-noimg">${I_CLIP}<span>${esc(a.proof?a.proof.name:'нет файла')}</span>${a.ex?EX:''}</div>`;
 return `<section class="stack">${pend.length?pend.map(a=>`<article class="card pad ap" data-app="${a.id}">${proof(a)}<div class="ap-b"><div class="ap-h"><b>${esc(a.tg)}</b><span class="tag soon">На проверке</span>${a.ex?EX:''}</div><dl class="ap-d"><div><dt>Логин</dt><dd>${esc(a.login)}</dd></div><div><dt>Пришла</dt><dd>${fmtD(a.at)}, ${a.tm||''}</dd></div><div><dt>Файл</dt><dd>${esc(a.proof?a.proof.name:'нет')}</dd></div></dl><p class="small muted">Достаточно, чтобы было видно связь с ВШБ МГУ: студенческий, пропуск, личный кабинет, аудитория или кружок.</p><input type="text" class="reason" placeholder="Причина отказа, её увидит студент в боте" aria-label="Причина отказа для ${esc(a.tg)}"><div class="ap-a"><button class="btn btn-oo btn-sm" data-appno="${a.id}">Отклонить</button><button class="btn btn-o btn-sm" data-appok="${a.id}">Открыть доступ</button></div></div></article>`).join(''):`<div class="card pad empty">${spr('lat_sleep',LN)}<p>Новых заявок нет. Бот пришлёт уведомление, когда появятся.</p></div>`}</section>
 ${done.length?`<section class="sec"><div class="sec-head"><h2 class="sec-t">Решения по заявкам</h2></div><div class="card pad">${done.map(a=>`<div class="prow"><div><b>${esc(a.tg)}: ${esc(a.login)}</b><span class="muted small">${fmtD(a.at)}${a.reason?`. ${esc(a.reason)}`:''}</span></div><span class="tag ${a.status==='ok'?'live':'bad'}">${a.status==='ok'?'Доступ открыт':'Отклонена'}</span></div>`).join('')}</div></section>`:''}`}
document.addEventListener('click',e=>{const z=e.target.closest('[data-apzoom]');if(z){const big=z.closest('.ap').classList.toggle('big');z.setAttribute('aria-expanded',big);return}const b=e.target.closest('[data-appok],[data-appno]');if(!b)return;const id=b.dataset.appok||b.dataset.appno,a=S.apps.find(x=>x.id===id);if(!a)return;
 if(b.dataset.appok){a.status='ok';S.accs[a.login]={login:a.login,h:a.h,tier:0,tg:a.tg,at:T0};saveAcc();jlog(`Открыл доступ ${a.tg} (логин ${a.login})`);toast(`Доступ открыт. Бот напишет ${a.tg}`)}
 else{const r=b.closest('.ap').querySelector('.reason'),why=r.value.trim();if(!why){toast('Напиши причину отказа: её увидит студент');r.focus();return}a.status='no';a.reason=why;jlog(`Отклонил заявку ${a.tg}: ${why}`);toast('Заявка отклонена, бот сообщит причину')}
 saveApps();rerender()});

/* --- забыл пароль: новый пароль приходит в привязанный Telegram --- */
PUBLIC.add('forgot');
let fgMsg=null;
R.forgot=()=>({title:`Восстановление пароля: ${D.brand}`,html:`<div class="wrap narrow"><div class="phead"><h1 tabindex="-1">Новый пароль</h1><p class="d">Пришлём его в Telegram, к которому привязан аккаунт.</p></div><form class="card reg tform" id="fgF" novalidate><label>Логин или ник в Telegram<input type="text" name="u" autocomplete="username" autocapitalize="off" spellcheck="false"></label><p class="small" id="fgE" role="alert" style="color:#A81E1E" hidden></p><button class="btn btn-o btn-full cta1">Прислать новый пароль</button><p class="small muted">Сменился ник или не приходит сообщение? Открой бота <a href="https://t.me/${D.bot}" target="_blank" rel="noopener">@${D.bot}</a> и нажми «Написать модератору».</p></form>${fgMsg?`<div class="card pad fg-ok"><p><b>Готово.</b> ${HELP} написала в Telegram ${esc(fgMsg.tg)}.</p><div class="tgchat"><div class="tgm"><b>@${D.bot}</b><p>Новый пароль для ${D.brand}: <b class="pw">${esc(fgMsg.pw)}</b><br>Логин: ${esc(fgMsg.login)}. Войди и смени пароль командой /password.</p></div></div><p class="small muted">Пока бот в разработке, сообщение показываем здесь.</p><a class="btn btn-o btn-sm" href="/login">Войти</a></div>`:''}</div>`});
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='fgF')return;e.preventDefault();const er=$('#fgE'),u=f.u.value.trim().toLowerCase().replace(/^@/,'');fgMsg=null;
 const err=t=>{er.hidden=false;er.textContent=t;f.u.focus()};if(!u)return err('Введи логин или ник в Telegram');
 const a=S.accs[u]||Object.values(S.accs).find(x=>(x.tg||'').toLowerCase()==='@'+u);
 if(!a){const ap=appByLogin(u);return err(ap&&ap.status==='pending'?'Заявка ещё на проверке: пароль пока не нужен.':'Аккаунт не найден. Проверь логин или зарегистрируйся через Telegram.')}
 if(!a.tg)return err('К аккаунту не привязан Telegram. Напиши в поддержку: ссылка ниже.');
 const al='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint32Array(10));const pw=[...r].map(x=>al[x%al.length]).join('');
 const lg=a.login||Object.keys(S.accs).find(k=>S.accs[k]===a);a.h=await sha256(`${D.brand}|${lg}|${pw}`);saveAcc();fgMsg={tg:a.tg,pw,login:lg};goal('password_reset');rerender()});

/* --- кабинет: как входить --- */
const _RAcc3=R.account;R.account=(...a)=>{const v=_RAcc3(...a);syncAcc();const ac=S.myLogin&&S.accs[S.myLogin];if(S.auth&&!S.adminSess&&ac&&v.html.includes('Кабинет'))v.html=v.html.replace(/<\/div>$/,`<section class="sec"><div class="card pad acc-in"><h2>Вход на сайт</h2><dl class="ap-d"><div><dt>Логин</dt><dd>${esc(ac.login||S.myLogin)}</dd></div><div><dt>Telegram</dt><dd>${esc(ac.tg||'не привязан')}</dd></div></dl><p class="small muted">Сменить пароль: напиши боту @${D.bot} команду /password. Забыл пароль? <a href="/forgot">Пришлём новый в Telegram</a>.</p></div></section></div>`);return v};

