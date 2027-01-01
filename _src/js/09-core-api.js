/* ===================== Связь с сервером api.latisha.ru (если он доступен) =====================
   Сервер отвечает — вход, заявки и пароли идут через него и бота.
   Не отвечает — сайт работает в демо-режиме, как раньше. */
const API=store.get('apiBase','')||'https://api.latisha.ru';
let API_ON=false,API_APPS=null;
/* вход: ключ живёт в HttpOnly-cookie на api.latisha.ru — код страницы его не видит. apiTok() теперь лишь признак «вошёл»;
   настоящий токен (старый способ) хранится только до перехода на cookie */
const apiLegacy=()=>{const t=store.get('apiTok','');return /^[0-9a-f]{48}$/.test(t)?t:''};
const apiTok=()=>store.get('apiSess','')?'cookie':apiLegacy(),apiRole=()=>store.get('apiRole','');
/* сервер старой версии (до перезапуска) cookie не умеет — тогда работаем по-старому, через токен */
const CK=()=>!!(store.get('apiSess','')||(window.API_H&&window.API_H.auth==='cookie'));
const authHdr=()=>{const t=apiLegacy();if(!CK())return t?{authorization:'Bearer '+t}:{};return t?{'x-lt':'1',authorization:'Bearer '+t}:{'x-lt':'1'}};
const credMode=()=>CK()?'include':'same-origin';
const xhrAuth=x=>{x.withCredentials=CK();const h=authHdr();for(const k in h)x.setRequestHeader(k,h[k])};
const ckSet=t=>{try{document.cookie='lt_t='+(t||'')+';path=/;max-age='+(t?7776000:0)+';samesite=lax'+(location.protocol==='https:'?';secure':'')}catch{}};
const ckGet=()=>{try{return (document.cookie.match(/(?:^|; )lt_t=([0-9a-f]{20,})/)||[])[1]||''}catch{return ''}};
/* одинаковые запросы, которые страница просит одновременно из разных мест, уходят на сервер один раз */
const API_Q=new Map();
const apiGet=p=>{const k=p+'|'+apiTok();if(!API_Q.has(k)){const q=fetch(API+p,{credentials:credMode(),headers:{'content-type':'application/json',...authHdr()}}).finally(()=>setTimeout(()=>API_Q.delete(k),0));q.catch(()=>{});API_Q.set(k,q)}return API_Q.get(k).then(r=>r.clone())};
async function api(p,b,method){const t=apiTok();let r;try{r=await(!b&&!method?apiGet(p):fetch(API+p,{method:method||(b?'POST':'GET'),credentials:credMode(),headers:{'content-type':'application/json',...authHdr()},body:b?JSON.stringify(b):undefined}))}catch(e){throw Object.assign(new Error(navigator.onLine===false?'Нет интернета. Проверь подключение и попробуй ещё раз':'Сервер сайта не отвечает. Попробуй через минуту'),{status:0,net:1})}let j={};try{j=await r.json()}catch{}if(!r.ok)throw Object.assign(new Error(j.error||(r.status>=500?'На сервере сайта ошибка. Попробуй через минуту':r.status===429?'Слишком много запросов подряд. Подожди минуту':'Не получилось выполнить запрос')),{status:r.status,data:j});return j}
/* сервер ответил уже после таймаута: один раз перезагружаем страницу, чтобы всё (вход, оценки, данные) пришло с сервера */
function apiLate(j){try{sessionStorage.removeItem('apiDown');if(sessionStorage.getItem('apiLate'))return;sessionStorage.setItem('apiLate','1')}catch{}location.reload()}
/* если сервер недавно не ответил, ждём его меньше */
const apiDownAt=()=>{try{return +sessionStorage.getItem('apiDown')||0}catch{return 0}};
/* /api/health и /api/me запускаются ещё из <head> страницы (window.__EH/__EM), пока качается этот файл: экономим 1–2 круга до сервера */
const meFetch=async()=>{const em=window.__EM;window.__EM=null;if(em){const x=await em;if(x&&x.t===apiTok()){if(x.s===200&&x.j&&x.j.user)return x.j;if(x.s===401)throw Object.assign(new Error('401'),{status:401})}}return api('/api/me')};
/* Проверка связи. Раньше при медленном ответе (сервер дома, первое TLS-соединение) таймаут 700 мс сам себя продлевал:
   сайт навсегда уходил в режим «без сервера» и показывал пустые оценки. Теперь «сервер лежит» — только при настоящей
   сетевой ошибке, а не по таймауту, и ждём ответа до 8 с (страница рисуется сразу, ожидание её не тормозит). */
const PROD_SITE=/(^|\.)latisha\.ru$/.test(location.hostname);
/* сайт собран из нескольких файлов, они выполняются по очереди. Ответ сервера не должен обгонять последний из них: ждём старта (99-start.js) */
let bootGo;const BOOT=new Promise(r=>bootGo=r);
const API_READY=(async()=>{await BOOT;const down=Date.now()-apiDownAt()<60000,tmo=down?3000:8000,eh=window.__EH;window.__EH=null;let timedOut=false;
 if(eh){const x=await Promise.race([eh,new Promise(ok=>setTimeout(()=>ok('to'),tmo))]);timedOut=x==='to';API_ON=!!(x&&x.ok);if(x&&x.j)window.API_H=x.j;if(timedOut)eh.then(y=>{if(y&&y.ok&&!API_ON)apiLate(y.j)})}
 else try{const c=new AbortController(),tt=setTimeout(()=>{timedOut=true;c.abort()},tmo);const r=await fetch(API+'/api/health',{signal:c.signal});clearTimeout(tt);API_ON=r.ok;try{window.API_H=await r.json()}catch{}}catch{API_ON=false}
 try{API_ON?(sessionStorage.removeItem('apiDown'),sessionStorage.removeItem('apiLate')):timedOut?0:sessionStorage.setItem('apiDown',Date.now())}catch{}
 if(!API_ON)return false;
 {const sp=new URLSearchParams(location.search),qk=sp.get('k');if(qk&&qk.length>8){sp.delete('k');const pth=location.pathname,go=/account/.test(pth)?'/account':'/';history.replaceState(null,'',pth+(sp.toString()?'?'+sp:''));LOC.cur=location.pathname+location.search;
  if(/^[0-9a-f]{20,64}$/.test(qk)){try{const r=await api('/api/magic',{k:qk});apiApply(r.token,r.user,go);return API_ON}catch(e){if(!apiTok())setTimeout(()=>toast(e.message||'Ссылка для входа не сработала'),500)}}}}
 if(!apiTok()&&ckGet())store.set('apiTok',ckGet());
 /* старый токен из браузера → переводим в HttpOnly-cookie и стираем отовсюду */
 if(CK()&&!store.get('apiSess','')&&apiLegacy()){try{const r=await api('/api/session',{});store.set('apiSess','1');store.set('apiTok','');ckSet('');if(r.user)store.set('apiRole',r.user.role)}catch(e){if(e.status===401){store.set('apiTok','');ckSet('')}}}
 if(apiTok()){try{const {user}=await meFetch();if(user.role!=='admin'){S.sub=user.sub||null}if(user.role!=='admin'&&S.auth&&S.tier!==(user.tier||0)){S.tier=user.tier||0;store.set('tier',S.tier)}}catch(e){if(e.status===401){store.set('apiTok','');store.set('apiSess','');store.set('apiRole','');ckSet('');if(S.adminSess){S.adminSess=false;store.set('adminSess',false);setDemo('guest')}else if(S.auth){setDemo('guest')}}}}
 /* вход остался только в браузере (был сделан, пока сервер не отвечал) — на сервере такой сессии нет: просим войти заново */
 if(PROD_SITE&&!apiTok()&&(S.adminSess||S.auth)){S.adminSess=false;store.set('adminSess',false);setDemo('guest');shell();setTimeout(()=>toast('Войди ещё раз: прошлый вход не дошёл до сервера'),300);LOC.hash='/login'}
 if(['register','login','forgot','admin'].includes((LOC.hash.replace(/^#/,'').split('/')[1]||'').split('?')[0]))rerender();return API_ON})();
function apiErr(el,msg){if(!el)return toast(msg);el.hidden=false;el.textContent=msg}
/* вход */
/* вход держится и в cookie: если браузер (например, встроенный в Telegram) стёр localStorage, восстанавливаем */
function apiApply(token,user,go){if(/^[0-9a-f]{48}$/.test(token||'')){store.set('apiTok',token);store.set('apiSess','')}else{store.set('apiSess','1');store.set('apiTok','')}store.set('apiRole',user.role);ckSet('');
 if(user.role==='admin'){S.adminSess=true;store.set('adminSess',true);store.set('admName',user.login||'');store.set('admOwner',user.owner!==false);setDemo('admin');shell();toast('Вход выполнен: режим администратора');LOC.hash=go||'/';return}
 S.myLogin=user.login;store.set('myLogin',user.login);S.accs[user.login]={login:user.login,tg:user.tg,tier:user.tier||0,h:''};saveAcc();setDemo(user.tier?String(user.tier):'free');shell();goal('login');toast(`С возвращением, ${user.login}`);LOC.hash=go||'/'}
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='admF'||!API_ON)return;e.preventDefault();e.stopImmediatePropagation();const er=$('#admE'),u=f.u.value.trim(),pw=f.p.value;
 if(!u||!pw)return apiErr(er,'Введи логин и пароль');
 try{const {token,user}=await api('/api/login',{login:u,password:pw});apiApply(token,user,afterTo()||'/')}catch(x){f.p.value='';const fl=x.data&&x.data.field;if(fl==='login'){f.u.value='';f.u.focus()}else if(fl==='password'){f.p.focus()}const lf=x.data&&x.data.left;apiErr(er,x.message+(lf!=null&&lf<4?` Осталось попыток: ${lf}, потом вход с этого адреса закроется на сутки.`:''))}},true);
/* забыл пароль */
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='fgF'||!API_ON)return;e.preventDefault();e.stopImmediatePropagation();const er=$('#fgE'),u=f.u.value.trim();if(!u)return apiErr(er,'Введи логин или ник в Telegram');
 try{const r=await api('/api/forgot',{login:u});f.outerHTML=`<div class="card pad fg-ok"><p><b>Готово.</b> ${r.sent?(r.confirm?`${HELP} написала в Telegram ${esc(r.tg)}. Нажми там кнопку «Прислать новый пароль» — бот пришлёт его в чат.`:`${HELP} отправила новый пароль в Telegram ${esc(r.tg)}.`):'К аккаунту не привязан Telegram, поэтому пароль не отправить. Напиши в поддержку: @'+D.bot+'.'}</p><a class="btn btn-o btn-sm" href="/login">Войти</a></div>`}catch(x){apiErr(er,x.message)}},true);
/* выход */
document.addEventListener('click',e=>{if(e.target.closest('#logout,#admOut,#admOut2')&&apiTok()){api('/api/logout',{}).catch(()=>{});store.set('apiTok','');store.set('apiSess','');store.set('apiRole','');ckSet('')}},true);
/* регистрация: при живом сервере — только настоящий бот */
const _RReg2=R.register;R.register=p=>{if(!API_ON||S.auth)return _RReg2(p);return{title:`Регистрация через Telegram: ${D.brand}`,html:`<div class="wrap narrow"><div class="phead"><h1 tabindex="-1">Регистрация</h1><p class="d">Через Telegram, бесплатно. Уже есть аккаунт? <a href="/login">Войти по логину и паролю</a></p></div><div class="card reg rg">${spr('lat_wave',LN,'reg-cat')}<ol class="reg-s"><li>Открой бота @${D.bot} и нажми «Старт» — заполнение займёт пару минут</li><li>Придумай логин (3–24 символа: латиница, цифры, точка, дефис или _) и пароль от 8 символов: по ним будешь входить на сайт</li>${D.regPhoto?'<li>Пришли одно подтверждение, что учишься в ВШБ МГУ: фото студенческого, пропуска или зачётки, скрин из lk.msu.ru или Moodle, фото у здания ВШБ — или кружок в Telegram. Файлом подойдут картинка, PDF или видео до 20 МБ</li>':''}<li>Администратор проверит заявку, обычно в течение дня. Бот напишет, когда доступ откроется</li></ol><a class="btn btn-o btn-full cta1" href="https://t.me/${D.bot}?start=register" target="_blank" rel="noopener" data-goal="register_bot">Зарегистрироваться через Telegram</a><p class="small muted">Регистрируясь, ты принимаешь <a href="/rules">правила сервиса</a> и соглашаешься на обработку ника в Telegram и фото студенческого. Подтверждение видит только администратор, оно нужно только для проверки.</p></div></div>`}};
/* заявки в админке: с сервера */
const _appsHtml=appsHtml;appsHtml=function(){if(!(API_ON&&apiRole()==='admin'))return _appsHtml();setTimeout(loadApps,0);return `<section class="stack" id="apiApps"><div class="card pad"><p class="muted">Загружаю заявки с сервера…</p></div></section>`};
const _appsPending=appsPending;appsPending=function(){return API_ON&&apiRole()==='admin'&&API_APPS?API_APPS.filter(a=>a.status==='pending').length:_appsPending()};
async function loadApps(){const box=$('#apiApps');if(!box)return;try{const {apps}=await api('/api/admin/apps');API_APPS=apps;box.outerHTML=apiAppsHtml(apps)}catch(x){box.innerHTML=`<div class="card pad"><p>${esc(x.message)}</p></div>`}}
function apiAppsHtml(apps){const t=encodeURIComponent(apiTok()),pend=apps.filter(a=>a.status==='pending'),done=apps.filter(a=>a.status!=='pending');
 const proof=a=>a.proof&&a.proof.has&&/^video\//.test(a.proof.mime||'')?`<div class="ap-img ap-vid${a.proof.kind==='vnote'?' vnote':''}"><video controls playsinline preload="metadata" src="${API}/api/admin/apps/${a.id}/proof?t=${t}"></video><span class="small muted">${a.proof.kind==='vnote'?'Кружок':'Видео'}</span></div>`:a.proof&&a.proof.has&&(a.proof.mime||'').startsWith('image/')?`<button type="button" class="ap-img" data-apzoom aria-expanded="false" aria-label="Увеличить доказательство"><img loading="lazy" decoding="async" src="${API}/api/admin/apps/${a.id}/proof?t=${t}" alt="Доказательство от ${esc(a.tg)}"></button>`:a.proof&&a.proof.has?`<a class="ap-img ap-noimg" href="${API}/api/admin/apps/${a.id}/proof?t=${t}" target="_blank" rel="noopener">${I_CLIP}<span>${esc(a.proof.name)}</span></a>`:a.proof?`<div class="ap-img ap-noimg">${I_CLIP}<span>Файла нет</span></div>`:'';
 const d=ms=>{const x=new Date(ms);return fmtD(iso(x))+', '+String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0')};
 return `<section class="stack" id="apiApps">${pend.length?pend.map(a=>`<article class="card pad ap ${a.proof?'':'ap-0'}" data-app="${a.id}">${proof(a)}<div class="ap-b"><div class="ap-h"><b>${/^@\w+$/.test(a.tg)?`<a href="https://t.me/${a.tg.slice(1)}" target="_blank" rel="noopener">${esc(a.tg)}</a>`:esc(a.tg)}</b><span class="tag soon">На проверке</span></div><dl class="ap-d"><div><dt>Логин</dt><dd>${esc(a.login)}</dd></div><div><dt>Пришла</dt><dd>${d(a.at)}</dd></div><div><dt>Заявка</dt><dd>№${a.id}</dd></div></dl>${a.proof?'<p class="small muted">Достаточно, чтобы было видно связь с ВШБ МГУ: студенческий, пропуск, личный кабинет, аудитория или кружок.</p>':''}<input type="text" class="reason" placeholder="Причина отказа, её увидит студент в боте" aria-label="Причина отказа для ${esc(a.tg)}"><div class="ap-a"><button class="btn btn-oo btn-sm" data-sno="${a.id}">Отклонить</button><button class="btn btn-o btn-sm" data-sok="${a.id}">Открыть доступ</button></div></div></article>`).join(''):`<div class="card pad empty">${spr('lat_sleep',LN)}<p>Новых заявок нет. Бот пришлёт уведомление, когда появятся.</p></div>`}
 ${done.length?`<section class="sec"><div class="sec-head"><h2 class="sec-t">Решения по заявкам</h2></div><div class="card pad">${done.map(a=>`<div class="prow"><div><b>${esc(a.tg)}: ${esc(a.login)}</b><span class="muted small">${d(a.at)}${a.reason?`. ${esc(a.reason)}`:''}</span></div><span class="tag ${a.status==='ok'?'live':'bad'}">${a.status==='ok'?'Доступ открыт':'Отклонена'}</span></div>`).join('')}</div></section>`:''}</section>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sok],[data-sno]');if(!b)return;const id=b.dataset.sok||b.dataset.sno;
 try{if(b.dataset.sok){await api(`/api/admin/apps/${id}/approve`,{});jlog(`Открыл доступ по заявке №${id}`);toast('Доступ открыт, бот написал студенту')}
  else{const r=b.closest('.ap').querySelector('.reason'),why=r.value.trim();if(!why){toast('Напиши причину отказа: её увидит студент');r.focus();return}await api(`/api/admin/apps/${id}/reject`,{reason:why});jlog(`Отклонил заявку №${id}: ${why}`);toast('Заявка отклонена, бот сообщил причину')}
  rerender()}catch(x){toast(x.message)}});
/* тариф пользователя хранится на сервере */
let apiTierSent=null;const _route=route;route=function(){_route();if(API_ON&&apiTok()&&apiRole()==='user'&&S.auth&&apiTierSent!==S.tier){apiTierSent=S.tier;api('/api/tier',{tier:S.tier||0}).then(r=>{if(r&&r.user)S.sub=r.user.sub||null;if(r&&r.user&&(r.user.tier||0)!==S.tier){S.tier=r.user.tier||0;store.set('tier',S.tier);apiTierSent=S.tier;shell();rerender()}}).catch(()=>{})}};


