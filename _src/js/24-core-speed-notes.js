/* ===================== v14: скорость и мобильная версия ===================== */
/* один запрос /api/me и /api/catalog на загрузку: разные части сайта спрашивали одно и то же по 3 раза */
{const _apiM=api,MEMO={};api=function(p,b,m){if(b===undefined&&(!m||m==='GET')&&(p==='/api/me'||p==='/api/catalog'||/^\/api\/(wiki\/[\w:-]+|my\/edits|events|inbox|projects)$/.test(p))){/* остальное держим 1,5 с: ровно на время, пока разные части страницы открываются */const k=p+'|'+apiTok(),c=MEMO[k];if(c&&Date.now()-c.t<(/me$|catalog$/.test(p)?5000:1500))return c.p;const pr=_apiM(p).catch(x=>{delete MEMO[k];throw x});MEMO[k]={t:Date.now(),p:pr};return pr}if(b!==undefined)for(const k in MEMO)delete MEMO[k];return _apiM.apply(this,arguments)}}
/* кэш в телефоне: повторный заход открывается без загрузки скрипта и картинок заново */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1'))addEventListener('load',()=>{setTimeout(()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}),1500)});
/* шапка: «Войти» ведёт сразу на вход; на телефоне вместо кнопки «Кабинет» — кружок с буквой (кабинет есть в нижнем меню) */
{const _hdr14=hdr;hdr=function(){_hdr14.apply(this,arguments);const l=$('#hdr .hlog');if(l)l.setAttribute('href','/login');const b=$('#hdr .cab-b');if(b){const n=(whoAmI()||'?').trim();b.dataset.ini=(n[0]||'?').toUpperCase()}};}

/* ===================== v15: готовые конспекты для обычных предметов ===================== */
/* Пока на сервере нет своей версии страницы, предмет показывает конспект из файла. Первая же принятая правка сохраняет его на сервер целиком. */
/* конспекты ООЭ и ПМ лежат на сервере и отдаются по тарифу (раньше — открытым файлом на сайте) */
const SNOTES={s34:1,pm:1},SNOTE={},SNP={};
const snLoad=id=>SNP[id]||(SNP[id]=(async()=>{await API_READY;try{SNOTE[id]=await api('/api/snotes/'+id)}catch{SNOTE[id]={topics:[]};SNP[id]=null}})());
{const _sd15=subjDefault;subjDefault=function(s){const d=_sd15(s);const n=s&&SNOTE[s.id];if(n){if(!(d.topics||[]).length)d.topics=JSON.parse(JSON.stringify(n.topics));if(!d.about&&n.about)d.about=n.about}return d}}
{const _nd15=noteData;noteData=async function(s){if(s&&SNOTES[s.id])await snLoad(s.id);return _nd15(s)}}
{const _RS15=R.subject;R.subject=(p,id)=>{const s=sById(id);if(s&&SNOTES[id]&&!SNOTE[id])return{title:s.name,html:`<div class="wrap"><div class="phead"><h1 tabindex="-1">${esc(s.name)}</h1><p class="d">Загружаю конспект…</p></div></div>`,after:async()=>{await snLoad(id);if(!SNOTE[id])SNOTE[id]={topics:[]};if(parse().name==='subject')route()}};return _RS15(p,id)}}
/* мероприятия: длинный текст анонса свёрнут до 3 строк на телефоне и 5 на компьютере */
function evClamp(){$$('.ev .ev-tx').forEach(p=>{const b=p.nextElementSibling;if(!b||!b.matches('[data-evmore]'))return;if(p.classList.contains('open'))return;b.hidden=p.scrollHeight<=p.clientHeight+2})}
addEventListener('resize',()=>{clearTimeout(evClamp.t);evClamp.t=setTimeout(evClamp,200)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-evmore]');if(!b)return;const p=b.previousElementSibling,o=p.classList.toggle('open');b.textContent=o?'Свернуть':'Читать полностью'});

/* кабинет администратора: настоящие цифры с сервера вместо примера */
{const _dash15=dashHtml;dashHtml=function(){if(!(API_ON&&apiTok()))return _dash15();setTimeout(dashLoad,0);return '<div id="dashL"><div class="card pad"><p class="muted">Загружаю цифры с сервера…</p></div></div>'}}
async function dashLoad(){const box=$('#dashL');if(!box)return;try{const [U,E]=await Promise.all([api('/api/admin/users'),api('/api/admin/edits')]);const us=(U.users||[]),now=Date.now(),W7=7*864e5;
 const days=[...Array(7)].map((_,i)=>{const d=addD(T0,i-6);return{d,n:us.filter(u=>u.at&&mdLocal(u.at).d===d).length}}),rm=Math.max(1,...days.map(x=>x.n)),reg7=days.reduce((a,x)=>a+x.n,0);
 const act7=us.filter(u=>u.seen&&now-u.seen<W7).length,pend=(E.edits||[]).length,acc=us.reduce((a,u)=>a+(u.edits||0),0),rej=(E.done||[]).filter(e=>e.status==='no').length,wal=us.reduce((a,u)=>a+(u.wallet||0),0),fin=us.reduce((a,u)=>a+(u.fines||[]).filter(f=>!f.off).length,0),blk=us.filter(u=>u.blocked).length;
 const tiers=[0,350,500,750].map(t=>[t,us.filter(u=>(u.tier||0)===t).length]),tm=Math.max(1,...tiers.map(x=>x[1])),tn={0:'Бесплатный',350:'Базовый',500:'Сессия',750:'Максимум'};
 const last=[...us].filter(u=>u.at).sort((a,b)=>b.at-a.at).slice(0,6);
 const kpi=(l,v,s,href)=>`<${href?`a href="${href}"`:'div'} class="card kpi"><span class="w">${l}</span><b>${v}</b><small class="muted">${s}</small></${href?'a':'div'}>`;
 box.innerHTML=`<div class="kpis">${kpi('Студентов на сайте',us.length,`за 7 дней заходили ${act7}${blk?`, заблокировано ${blk}`:''}`,'/admin?tab=users')}${kpi('Регистраций за 7 дней',reg7,reg7?`сегодня ${days[6].n}`:'новых нет')}${kpi('Правок ждут проверки',pend,pend?'открыть очередь':'очередь пуста','/admin')}${kpi('Принято правок',acc,`отклонено из последних 50: ${rej}`)}${kpi('Рублей на счетах',rub(wal),'у всех студентов')}${kpi('Штрафы',fin,fin?'не отменены':'нет активных','/admin?tab=users')}</div>
 <div class="g2 dash2"><section class="card pad"><div class="pg-h"><h2>Регистрации по дням</h2></div><div class="vbars" role="img" aria-label="Регистрации за 7 дней: ${days.map(x=>x.n).join(', ')}">${days.map(x=>`<div class="vb"><span class="vb-n">${x.n}</span><i style="height:${x.n/rm*100}%"></i><small>${fmtD(x.d)}</small></div>`).join('')}</div></section>
 <section class="card pad"><div class="pg-h"><h2>Тарифы</h2></div>${tiers.map(([t,n])=>`<div class="hb"><span>${tn[t]}</span><span class="hb-b"><i style="width:${n/tm*100}%"></i></span><b>${n}</b></div>`).join('')}
 <h3 style="margin-top:16px">Последние регистрации</h3>${last.length?last.map(u=>`<div class="hb dl-u"><span>${esc(u.login)}${u.tg?` <small class="muted">@${esc(String(u.tg).replace(/^@/,''))}</small>`:''}</span><span class="small muted">${fmtD(mdLocal(u.at).d)}</span></div>`).join(''):'<p class="muted">Пока никого.</p>'}</section></div>`}
 catch(x){box.innerHTML=`<div class="card pad"><p class="muted">Не получилось загрузить цифры: ${esc(x.message||'сервер не отвечает')}.</p></div>`}}

/* нижнее меню на телефоне: прячется, пока открыта клавиатура (иначе оно поднимается над ней и закрывает поле ввода) */
{const kb=()=>{const a=document.activeElement,on=!!a&&a.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=submit]),textarea,select,[contenteditable=true],[contenteditable=""]');document.body.classList.toggle('kb-open',on&&innerWidth<=760)};
 document.addEventListener('focusin',kb);document.addEventListener('focusout',()=>setTimeout(kb,60))}

/* стена «Сначала зарегистрируйся»: у кого уже есть аккаунт — сразу ссылка на вход */
/* гость искал предмет: показываем, что нашлось, и помним, куда вернуть после входа */
const afterTo=()=>{const a=store.get('after_to',null);store.set('after_to',null);return a&&Date.now()-a.at<36e5&&/^\/[^/]/.test(a.to)?a.to:''};
{const _wall16=R.wall;R.wall=p=>{const v=_wall16(p);if(p.to)store.set('after_to',{to:p.to,at:Date.now()});const m=String(p.to||'').match(/^\/subjects\?q=([^&]+)/);if(m){const q=decodeURIComponent(m[1]),n=norm(q),a=SUBJECTS.filter(s=>qHit(s.name+' '+(s.alias||''),n));
 v.html=v.html.replace('<h1 tabindex="-1" class="h1">Сначала зарегистрируйся</h1><p class="muted">Этот раздел открывается после регистрации. Она бесплатная: пара минут в боте, доступ — после проверки, обычно в течение дня.</p>',`<h1 tabindex="-1" class="h1">${a.length?`По запросу «${esc(q)}» ${a.length===1?'есть предмет':'есть '+plural(a.length,'предмет','предмета','предметов')}`:`По запросу «${esc(q)}» ничего не нашлось`}</h1>${a.length?`<ul class="wall-l">${a.slice(0,5).map(s=>`<li><b>${esc(s.name)}</b><small class="muted">${(n=>n?`${plural(n,'тема','темы','тем')} с конспектами`:'страница предмета')((((typeof WCAT==='object'&&WCAT.pages&&WCAT.pages['subject:'+s.id])||{}).topics||s.topics||[]).length)}${(s.courses||[]).length?' · '+s.courses.join(', ')+' курс':''}</small></li>`).join('')}</ul>`:''}<p class="muted">Конспекты, темы и контрольные открываются после бесплатной регистрации. После входа вернём тебя к этому поиску.</p>`)}return v}}
{const _wall15=R.wall;R.wall=p=>{const v=_wall15(p);v.html=v.html.replace('<a class="link" href="/">На главную</a>','<p class="small muted wall-in">Уже есть аккаунт? <a class="link" href="/login">Войти</a></p><a class="link" href="/">На главную</a>');return v}}
/* кабинет на телефоне: в разделах вместо имени — название раздела, без кнопки «Выйти» */
{const CT={subj:'Мои предметы',dl:'Дедлайны',set:'Настройки',cards:'Коллекция'};const _ac15=R.account,TABS_OK=['subj','dl','set','cards','sched','nb','prof'];R.account=(p,...a)=>{/* незнакомая вкладка в старой ссылке — открываем обзор */if(p&&p.tab&&!TABS_OK.includes(p.tab)){p={...p};delete p.tab;history.replaceState(null,'','/account');LOC.cur='/account'}const v=_ac15(p,...a),t=p&&p.tab;if(!v||!CT[t])return v;const af=v.after;v.after=async()=>{af&&await af();const h=$('.cb-h');if(h){h.classList.add('cb-sub');const x=$('.cb-edit',h);x&&x.remove()}const h1=$('.cb-h h1');if(h1&&!h1.querySelector('.cb-st'))h1.insertAdjacentHTML('afterend',`<p class="cb-st h1">${CT[t]}</p>`)};return v}}
/* нижнее меню: при прокрутке вниз уезжает, при прокрутке вверх возвращается (как панель самого Safari) */
{let y0=scrollY,acc=0;addEventListener('scroll',()=>{if(innerWidth>760)return;const y=scrollY,d=y-y0;y0=y;const b=document.body;if(y<80||innerHeight+y>=document.documentElement.scrollHeight-40){b.classList.remove('bb-hide');acc=0;return}acc=(acc>0)===(d>0)?acc+d:d;if(acc>24)b.classList.add('bb-hide');else if(acc<-24)b.classList.remove('bb-hide')},{passive:true});
 const _r16=route;route=function(){document.body.classList.remove('bb-hide');return _r16.apply(this,arguments)}}
/* мягкая смена страниц: контент появляется с короткой анимацией; прокрутка наверх без анимации, чтобы не «ехала» */
{const _r17=route;route=function(){const h=document.documentElement,sb=h.style.scrollBehavior;h.style.scrollBehavior='auto';const r=_r17.apply(this,arguments);const m=$('#main');requestAnimationFrame(()=>{h.style.scrollBehavior=sb});return r}}
/* активная вкладка в прокручиваемой ленте сама подъезжает в видимую часть */
{const fix=()=>$$('.tabs,.cn-row,.wk-tabs,.ws-tabs').forEach(r=>{if(r.scrollWidth<=r.clientWidth)return;const a=r.querySelector('[aria-current="page"],[aria-selected="true"],.on,[aria-pressed="true"]');if(a)r.scrollLeft=Math.max(0,a.offsetLeft-r.clientWidth/2+a.offsetWidth/2)});const _r17b=route;route=function(){const v=_r17b.apply(this,arguments);setTimeout(fix,60);return v}}

