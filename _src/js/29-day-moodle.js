/* ===================== Moodle целиком: курсы, файлы, объявления, сроки, задания, оценки =====================
   Данные идут через сервер latisha.ru по личному ключу студента. Пароль на сайте не хранится. */
PX.c_md=['............','.....##.....','...######...','.##########.','############','.##########.','..#.####.#..','..#......#..','..#.####.#..','..##....##..','...######...','............'];
OW_BG.md='orange';OW_PX.md='c_md';OW_DESC.md='Курсы, файлы, задания и оценки';
CN_IC.md='<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>';
const MD={st:null,rt:0,busy:false,ans:null,seen:store.get('mdSeen',{news:0}),fl:{q:'',c:'',t:'',s:'new',n:150}};
const MDC={};MD.zid=0;
const mdRe=()=>{MD.force=1;rerender()};
/* сроки по ключу Moodle сразу попадают в «Ближайшие сроки», вкладку «Дедлайны» и карточки предметов */
const mdSync=()=>{if(typeof mdLoad==='function')setTimeout(()=>mdLoad().then(()=>{const s=$('#owSoon');if(s&&typeof owSoon==='function')s.outerHTML=owSoon()}).catch(()=>{}),300)};
const mdSite=()=>(MD.st&&MD.st.site)||'https://edu.mgubs.ru';
async function mdState(force){if(force||!MD.st){try{MD.st=await api('/api/md')}catch(e){if(e.status!==401)return{on:false,fail:e.message};MD.st={on:false,err:''}}}return MD.st}
const mdClear=()=>{for(const k in MDC)delete MDC[k]};
function mdOff(e){if(e&&e.status===412){MD.st={on:false,site:mdSite()};mdClear();toast(e.message||'Moodle отключён');mdRe();return true}return false}
async function mdCall(fn,args,fresh){const k=fn+JSON.stringify(args||{}),c=MDC[k];if(!fresh&&c&&Date.now()-c.t<90000)return c.v;const r=await api('/api/md/call',{fn,args:args||{},fresh:!!fresh});MDC[k]={t:Date.now(),v:r.data};return r.data}
async function mdBatch(calls,fresh){const need=calls.map((c,i)=>[c,i]).filter(([c])=>{const x=MDC[c.fn+JSON.stringify(c.args||{})];return fresh||!x||Date.now()-x.t>=90000});const out=calls.map(c=>{const x=MDC[c.fn+JSON.stringify(c.args||{})];return x?{data:x.v}:null});
 for(let i=0;i<need.length;i+=20){const part=need.slice(i,i+20),r=await api('/api/md/batch',{calls:part.map(x=>x[0]),fresh:!!fresh});r.results.forEach((x,j)=>{const [c,idx]=part[j];out[idx]=x;if(x.data!==undefined)MDC[c.fn+JSON.stringify(c.args||{})]={t:Date.now(),v:x.data}})}return out}
const mdW=(fn,args)=>api('/api/md/call',{fn,args:args||{}}).then(r=>r.data);
/* ---------- форматирование ---------- */
const MD_TZ={timeZone:'Europe/Moscow'};
const mdTxt=s=>{const t=document.createElement('textarea');t.innerHTML=String(s||'').replace(/<[^>]+>/g,'');return t.value.trim()};
const mdDT=ts=>ts?new Date(ts*1000).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',...MD_TZ}):'';
const mdDay=ts=>ts?new Date(ts*1000).toLocaleDateString('ru-RU',{day:'numeric',month:'long',...MD_TZ}):'';
const mdAgo=ts=>{const d=Date.now()/1000-ts;if(d<3600)return `${Math.max(1,Math.round(d/60))} мин назад`;if(d<86400)return `${Math.round(d/3600)} ч назад`;if(d<7*86400){const n=Math.round(d/86400);return `${n} ${pl(n,'день','дня','дней')} назад`}return mdDay(ts)};
const mdLeft=ts=>{const d=ts*1000-Date.now();if(d<0){const n=Math.floor(-d/864e5);return n?`просрочено на ${n} ${pl(n,'день','дня','дней')}`:'просрочено'}const h=Math.floor(d/36e5);if(h<1)return 'меньше часа';if(h<24)return `через ${h} ${pl(h,'час','часа','часов')}`;const n=Math.round(d/864e5);return `через ${n} ${pl(n,'день','дня','дней')}`};
const mdSize=b=>!b?'':b<1024?b+' Б':b<1048576?Math.round(b/1024)+' КБ':(b/1048576).toFixed(b<10485760?1:0).replace('.',',')+' МБ';
const MD_BG=['blue','teal','maroon','violet','mustard','orange'];const mdBg=id=>MD_BG[(+id||0)%6];
const mdName=c=>mdTxt(c&&(c.displayname||c.fullname)||'Курс');
function mdType(n,m){const e=(String(n||'').split('.').pop()||'').toLowerCase();if(e==='pdf'||/pdf/.test(m||''))return['pdf','PDF'];if(/^(docx?|odt|rtf)$/.test(e))return['doc','Word'];if(/^(pptx?|odp|key)$/.test(e))return['ppt','Презентации'];if(/^(xlsx?|ods|csv)$/.test(e))return['xls','Таблицы'];if(/^(zip|rar|7z|tar|gz)$/.test(e))return['zip','Архивы'];if(/^(png|jpe?g|gif|webp|svg|heic|bmp)$/.test(e))return['img','Картинки'];if(/^(mp4|mov|avi|mkv|webm|mp3|wav|m4a|ogg)$/.test(e))return['vid','Видео и аудио'];return['oth','Другое']}
const MD_FL={pdf:'PDF',doc:'DOC',ppt:'PPT',xls:'XLS',zip:'ZIP',img:'IMG',vid:'▶',oth:'•••'};
const mdFIc=(n,m)=>{const k=mdType(n,m)[0];return `<span class="mo-fi mo-fi-${k}" aria-hidden="true">${k==='oth'?esc(((String(n).split('.').pop()||'')+'').slice(0,4).toUpperCase()||'•••'):MD_FL[k]}</span>`};
const mdDlUrl=u=>u?u.replace(/\?forcedownload=1$/,'')+(u.includes('?')&&!/\?forcedownload=1$/.test(u)?'&':'?')+'dl=1':'';
const mdViewUrl=u=>String(u||'').replace(/\?forcedownload=1$/,'');
const DLI=SVG('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),EXT=SVG('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>');
const mdFile=(f,o={})=>{const u=f.fileurl||'';return `<div class="mo-file${o.cls?' '+o.cls:''}"><a class="mo-fa" href="${esc(mdViewUrl(u))}" target="_blank" rel="noopener"${o.view?` data-mdview="${o.view}"`:''}>${mdFIc(f.filename,f.mimetype)}<span class="mo-fn"><b>${esc(f.filename)}</b><small>${[mdSize(f.filesize),o.meta].filter(Boolean).map(esc).join(' · ')}</small></span></a>${o.tag?`<span class="mo-tag">${o.tag}</span>`:''}${u?`<a class="mo-ib" href="${esc(mdDlUrl(u))}" title="Скачать" aria-label="Скачать ${esc(f.filename)}"${o.view?` data-mdview="${o.view}"`:''}>${DLI}</a>`:''}${o.del?`<button type="button" class="mo-ib mo-del" ${o.del} title="Убрать из ответа" aria-label="Убрать ${esc(f.filename)}">${I.x}</button>`:''}</div>`};
/* ---------- безопасный HTML из Moodle ---------- */
const MD_OK=new Set(['P','BR','B','STRONG','I','EM','U','S','SUB','SUP','A','UL','OL','LI','H1','H2','H3','H4','H5','H6','BLOCKQUOTE','PRE','CODE','TABLE','THEAD','TBODY','TFOOT','TR','TD','TH','IMG','SPAN','DIV','HR','FIGURE','FIGCAPTION','VIDEO','AUDIO','SOURCE','CAPTION','DL','DT','DD','SMALL','MARK','CENTER','FONT']);
const MD_DROP=new Set(['SCRIPT','STYLE','OBJECT','EMBED','FORM','INPUT','BUTTON','SELECT','TEXTAREA','LINK','META','NOSCRIPT','TEMPLATE','SVG','MATH','HEAD','TITLE']);
function mdLnk(h){try{const s=new URL(mdSite()),u=new URL(h,s);if(u.host!==s.host)return '';const id=u.searchParams.get('id');if(/\/course\/view\.php$/.test(u.pathname)&&id)return `/moodle?c=${id}`;if(/\/mod\/\w+\/view\.php$/.test(u.pathname)&&id)return `/moodle?cm=${id}`;return ''}catch{return ''}}
function mdSan(html){if(!html)return '';const d=new DOMParser().parseFromString(`<div>${html}</div>`,'text/html'),root=d.body.firstElementChild||d.body;
 const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===8){c.remove();return}if(c.nodeType!==1)return;const t=c.tagName;
  if(t==='IFRAME'){const s=c.getAttribute('src')||'';if(/^https:\/\//.test(s)){const a=d.createElement('a');a.href=s;a.textContent=/youtu|rutube|vk\.com\/video|vimeo/.test(s)?'▶ Открыть видео':'Открыть встроенный материал';c.replaceWith(a);walk(n);}else c.remove();return}
  if(MD_DROP.has(t)){c.remove();return}walk(c);if(!MD_OK.has(t)){c.replaceWith(...c.childNodes);return}
  [...c.attributes].forEach(a=>{const nm=a.name.toLowerCase(),v=a.value.trim();const keep=(nm==='href'&&t==='A')||(nm==='src'&&/^(IMG|VIDEO|AUDIO|SOURCE)$/.test(t))||['alt','title','colspan','rowspan','controls'].includes(nm);if(!keep){c.removeAttribute(a.name);return}if((nm==='href'||nm==='src')&&!/^(https?:|mailto:)/i.test(v))c.removeAttribute(a.name)});
  if(t==='A'){const loc=mdLnk(c.getAttribute('href')||'');if(loc)c.setAttribute('href',loc);else{c.setAttribute('target','_blank');c.setAttribute('rel','noopener noreferrer')}}
  if(t==='IMG')c.setAttribute('loading','lazy')})};
 walk(root);return root.innerHTML}
const MD_MI={assign:'<path d="M6 3h9l4 4v14H6z"/><path d="M12 17v-6M9.5 13.5L12 11l2.5 2.5"/>',quiz:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.5 1.5L12 7M8 14l1.5 1.5L12 13M14 8h3M14 14h3"/>',resource:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>',folder:'<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',url:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',page:'<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',forum:'<path d="M4 5h16v11H10l-6 4z"/>',lesson:'<path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>',default:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12h6"/>'};
const mdMIc=m=>`<span class="mo-mi mo-mi-${MD_MI[m]?m:'default'}" aria-hidden="true">${SVG(MD_MI[m]||MD_MI.default)}</span>`;
const mdSkel=()=>`<div class="mo-sk"><i></i><i></i><i></i></div>`;
const mdErr=e=>`<section class="card pad mo-err"><b>Не получилось загрузить данные из Moodle</b><p class="muted">${esc(e&&e.message||'Ошибка')}</p><button type="button" class="btn btn-o btn-sm" data-mdretry>Повторить</button></section>`;
const mdTabs=(cur,base,list)=>`<nav class="mo-tabs" aria-label="Разделы">${list.map(([k,l,n])=>`<a href="${base}${k?(base.includes('?')?'&':'?')+'v='+k:''}" ${k===cur?'aria-current="page"':''}>${l}${n?`<em>${n}</em>`:''}</a>`).join('')}</nav>`;
/* ---------- страница ---------- */
R.moodle=p=>{p=p||{};const key=location.pathname+location.search,app=$('#mdApp');if(!MD.force&&app&&MD.key===key&&!app.querySelector('.mo-sk')&&$('#main')){return{title:document.title,html:$('#main').innerHTML}}MD.force=0;MD.key=key;const rt=++MD.rt;if(!S.auth)return R.login({});return{title:`Moodle: ${D.brand}`,html:`<div class="wrap cb mo-w">${cabNav('md','')}<div class="phead cb-h mo-h"><div><h1 tabindex="-1" id="mdH1">Moodle</h1><p class="d" id="mdSub">Курсы, файлы, объявления и задания с edu.mgubs.ru</p></div><div class="cb-ha" id="mdAct"></div></div><div id="mdApp">${mdSkel()}</div></div>`,after:()=>mdGo(p,rt)}};
async function mdGo(p,rt){const st=await mdState();if(rt!==MD.rt)return;const app=$('#mdApp');if(!app)return;
 if(st.fail){$('#mdAct').innerHTML='';app.innerHTML=mdErr({message:st.fail});return}
 if(!st.on){$('#mdAct').innerHTML='';app.innerHTML=mdConnect(st);return}
 $('#mdSub').innerHTML=`Вход в edu.mgubs.ru выполнен${st.name?`: <b>${esc(st.name)}</b>`:''}`;
 $('#mdAct').innerHTML=p.c||p.a||p.cm?'':`<a class="btn btn-oo btn-sm" href="${esc(mdSite())}/my/" target="_blank" rel="noopener">${EXT}edu.mgubs.ru</a><button type="button" class="btn btn-oo btn-sm" data-mdout>Отключить</button>`;
 try{if(p.cm)return await mdCm(p,rt);if(p.a)return await mdAssign(p,rt);if(p.c)return await mdCourse(p,rt);return await mdHome(p,rt)}
 catch(e){if(mdOff(e))return;if(rt===MD.rt&&$('#mdApp')){const ev=(S.moodle&&S.moodle.events||[]).find(x=>p.cm&&String(x.link||'').includes('id='+p.cm)||p.a&&+x.inst===+p.a),org=ev&&ev.link?ev.link:p.cm?`${mdSite()}/mod/assign/view.php?id=${encodeURIComponent(p.cm)}`:p.c?`${mdSite()}/course/view.php?id=${encodeURIComponent(p.c)}`:`${mdSite()}/my/`;$('#mdApp').innerHTML=mdErr(e)+`<p class="mo-pad"><a class="btn btn-oo btn-sm" href="${esc(org)}" target="_blank" rel="noopener">Открыть это в Moodle (edu.mgubs.ru)</a></p>`}}}
const mdLive=rt=>rt===MD.rt&&$('#mdApp');
function mdConnect(st){const what=[['Курсы и материалы','Файлы, папки, ссылки и страницы — открыть или скачать в один клик'],['Объявления','Новости всех курсов в одной ленте, с вложениями'],['Сроки','Что и когда сдавать, с напоминанием в Telegram за сутки'],['Сдача заданий','Перетащи файлы — и ответ уже в Moodle. Убрать или заменить файл тоже можно'],['Оценки','Баллы и отзывы преподавателей по каждому курсу'],['Все файлы разом','Поиск по файлам всех курсов, фильтры по типу и курсу']];
 return `<div class="mo-con"><section class="card pad mo-cf"><div class="mo-hero">${spr('lat_laptop',LN,'mo-cat')}<div><h2>Подключи Moodle</h2><p class="muted">Всё с edu.mgubs.ru — здесь. И сдавать задания тоже можно отсюда.</p></div></div>
 <form id="mdLogin" class="mo-form" novalidate><label class="fl" for="mdU">Логин от edu.mgubs.ru</label><input id="mdU" name="username" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="Как при входе на edu.mgubs.ru">
 <label class="fl" for="mdP">Пароль от edu.mgubs.ru</label><div class="mo-pw"><input id="mdP" name="password" type="password" autocomplete="current-password"><button type="button" class="link" data-mdeye>Показать</button></div>
 <label class="mo-ok"><input type="checkbox" name="agree"> <span>Разрешаю latisha.ru получить доступ к моему Moodle и обрабатывать эти данные</span></label>
 <button class="btn btn-o btn-full" type="submit">Войти в Moodle</button>
 <p class="small muted mo-note">${SVG('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>')}<span>Пароль один раз уходит в Moodle и нигде не сохраняется. Сайт хранит только зашифрованный ключ доступа. Отключить его можно в любой момент.</span></p></form>
 <details class="mo-key"><summary>Войти по ключу, без пароля</summary><ol class="mo-how"><li>Открой <a class="link" href="${esc(mdSite())}/user/managetoken.php" target="_blank" rel="noopener">edu.mgubs.ru → Настройки → Ключи безопасности</a></li><li>Скопируй ключ из строки «Moodle mobile web service»</li><li>Вставь его сюда</li></ol><form id="mdKey" class="wk-row" novalidate><input name="token" placeholder="32 символа" maxlength="40" autocomplete="off" spellcheck="false" aria-label="Ключ Moodle"><button class="btn btn-o" type="submit">Подключить</button></form></details></section>
 <section class="mo-what"><h3>Что будет здесь</h3><ul>${what.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul><p class="small muted">Тесты Moodle пока проходятся на edu.mgubs.ru — кнопка «Открыть в Moodle» будет рядом.</p></section></div>`}
/* ---------- главная Moodle: курсы, сроки, объявления, файлы, оценки, уведомления ---------- */
const mdEvTitle=e=>mdTxt(e.activityname||String(e.name||'').replace(/\s*(?:-|—)?\s*(?:срок сдачи|is due|должно быть выполнено|закрывается|opens|closes)\s*$/i,''));
const mdEvLink=e=>{const m=String(e.url||'').match(/\/mod\/\w+\/view\.php\?(?:[^#]*&)?id=(\d+)/);return m?`/moodle?cm=${m[1]}`:e.modulename==='assign'&&e.course?`/moodle?a=${e.instance}&c=${e.course.id}`:(mdLnk(e.url)||e.url||'#')};
async function mdCourses(fresh){const cs=await mdCall('core_enrol_get_users_courses',{},fresh);return (Array.isArray(cs)?cs:[]).filter(c=>!c.hidden)}
async function mdEvents(fresh){const j=await mdCall('core_calendar_get_action_events_by_timesort',{timesortfrom:Math.floor(Date.now()/1000)-30*86400,limitnum:50},fresh);return (j&&j.events||[]).sort((a,b)=>a.timesort-b.timesort)}
const mdKey=e=>`mdl${e.id}|${e.timesort*1000}`,mdNew=e=>!S.dlDone[mdKey(e)];
const mdAct=e=>{const k=esc('m|'+mdKey(e)),t=esc(mdEvTitle(e));return mdNew(e)?`<span class="dlr-a"><button type="button" class="y" data-dldn="${k}" data-v="1" aria-label="Сдал: ${t}">${I.check}Сдал</button><button type="button" data-dldn="${k}" data-v="x" aria-label="Не моё: ${t}" title="Убрать: меня это не касается">Не моё</button></span>`:`<span class="dlr-a"><button type="button" data-dldn="${k}" data-v="">Вернуть</button></span>`};
async function mdHome(p,rt){const v=p.v||'';$('#mdH1').textContent='Moodle';
 const [cs,ev0]=await Promise.all([mdCourses(p.fresh),mdEvents(p.fresh)]);if(!mdLive(rt))return;const ev=ev0.filter(mdNew);
 const soon=ev.filter(e=>e.timesort*1000>Date.now()&&e.timesort*1000-Date.now()<7*864e5).length;
 const head=mdTabs(v,'/moodle',[['','Курсы'],['dl','Сроки',ev.filter(e=>e.timesort*1000>Date.now()).length||''],['news','Объявления',''],['files','Все файлы'],['grades','Оценки'],['notif','Уведомления']]);
 const app=$('#mdApp');
 if(v==='dl'){const dr=()=>{const b=$('#mdDlL');if(b)b.innerHTML=mdDlList(ev0.filter(mdNew),cs)+mdDlGone(ev0.filter(e=>!mdNew(e)))};app.innerHTML=head+'<div id="mdDlL"></div>';MD.dlre=dr;dr();return}
 if(v==='files'){app.innerHTML=head+mdSkel();return mdFilesView(cs,rt,head)}
 if(v==='news'){app.innerHTML=head+mdSkel();return mdNewsView(cs,null,rt,head)}
 if(v==='grades'){app.innerHTML=head+mdSkel();return mdGradesView(cs,rt,head)}
 if(v==='notif'){app.innerHTML=head+mdSkel();return mdNotifView(rt,head)}
 const now=Date.now()/1000,cur=cs.filter(c=>!c.enddate||c.enddate>now),old=cs.filter(c=>c.enddate&&c.enddate<=now);
 const ord=a=>a.slice().sort((x,y)=>(y.isfavourite?1:0)-(x.isfavourite?1:0)||(y.lastaccess||0)-(x.lastaccess||0));
 const up=ev.filter(e=>e.timesort>now).slice(0,4),over=ev.filter(e=>e.timesort<=now);
 app.innerHTML=head+`${up.length||over.length?`<section class="mo-blk"><div class="mo-bh"><h2>Сдать скоро</h2><a class="link" href="/moodle?v=dl">Все сроки</a></div><div class="mo-strip">${up.map(mdDlCard).join('')}${over.length?`<a class="card mo-dc over" href="/moodle?v=dl"><span class="mo-dw">Просрочено: ${over.length}</span><b>${esc(mdEvTitle(over[0]))}${over.length>1?` и ещё ${over.length-1}`:''}</b><small>Нажми: сдай или отметь, что уже сдал или это не твоё</small></a>`:''}</div></section>`:''}
 <section class="mo-blk"><div class="mo-bh"><h2>Мои курсы <small class="muted">${cur.length}</small></h2><input type="search" class="mo-q" id="mdCq" placeholder="Найти курс" aria-label="Найти курс"></div>${cur.length?`<div class="mo-grid" id="mdCg">${ord(cur).map(c=>mdCard(c,ev)).join('')}</div>`:'<p class="muted">Активных курсов нет.</p>'}
 ${old.length?`<details class="mo-old"><summary>Прошлые курсы · ${old.length}</summary><div class="mo-grid">${ord(old).map(c=>mdCard(c,ev)).join('')}</div></details>`:''}</section>`;
 mdNewsBadge(cs,rt)}
const mdCard=(c,ev)=>{const img=(c.overviewfiles&&c.overviewfiles[0]&&c.overviewfiles[0].fileurl)||(c.courseimage&&!/^data:image\/svg/.test(c.courseimage)?c.courseimage:'');const n=ev.filter(e=>e.course&&e.course.id===c.id&&e.timesort*1000>Date.now()).length;
 return `<a class="card mo-cc" href="/moodle?c=${c.id}" data-q="${esc(mdName(c).toLowerCase()+' '+String(c.shortname||'').toLowerCase())}"><span class="mo-ca bg-${mdBg(c.id)}"${img?` style="background-image:url('${esc(img)}')"`:''}>${img?'':`<b>${esc(mdTxt(c.shortname||mdName(c)).slice(0,18))}</b>`}${c.isfavourite?`<i class="mo-star" title="Избранный курс">${pi('star')}</i>`:''}${n?`<em>${n} ${pl(n,'срок','срока','сроков')}</em>`:''}</span><span class="mo-cb"><b>${esc(mdName(c))}</b>${c.enablecompletion&&c.progress!=null?`<span class="mo-pr" aria-hidden="true"><i style="width:${Math.round(c.progress)}%"></i></span><small>Пройдено ${Math.round(c.progress)}%</small>`:`<small>${c.lastaccess?'Был ' +mdAgo(c.lastaccess):'Ещё не открывал'}</small>`}</span></a>`};
const mdDlCard=e=>{const h=(e.timesort*1000-Date.now())/36e5;return `<a class="card mo-dc ${h<48?'hot':''}" href="${esc(mdEvLink(e))}"${mdEvLink(e).startsWith('/')?'':' target="_blank" rel="noopener"'}><span class="mo-dw">${mdLeft(e.timesort)}</span><b>${esc(mdEvTitle(e))}</b><small>${esc(mdTxt(e.course&&e.course.fullname||''))} · ${mdDT(e.timesort)}</small></a>`};
function mdDlList(ev,cs){if(!ev.length)return `<section class="card pad mo-empty">${spr('lat_heart',LN,'mo-ecat')}<div><b>Сроков нет</b><p class="muted">Moodle не видит заданий и тестов, которые ждут ответа.</p></div></section>`;
 const now=Date.now()/1000,day=s=>new Date(s*1000).toLocaleDateString('ru-RU',MD_TZ),G=[['Просрочено',e=>e.timesort<=now],['Сегодня',e=>day(e.timesort)===day(now)],['Завтра',e=>day(e.timesort)===day(now+86400)],['На этой неделе',e=>e.timesort<now+7*86400],['Позже',()=>true]],used=new Set();
 return G.map(([l,f])=>{const g=ev.filter(e=>!used.has(e.id)&&f(e));g.forEach(e=>used.add(e.id));return g.length?`<section class="mo-blk"><h3 class="mo-gh${l==='Просрочено'?' over':''}">${l} <small>${g.length}</small></h3>${l==='Просрочено'?'<p class="small muted mo-evh">Moodle ждёт ответ по этим заданиям. Сдал по-другому, например на паре, или это не твоё? Отметь, и оно уйдёт из списка.</p>':''}<ul class="mo-evl">${g.map(e=>{const lk=mdEvLink(e),loc=lk.startsWith('/');return `<li class="card mo-ev ${e.timesort<=now?'over':e.timesort-now<172800?'hot':''}">${mdMIc(e.modulename)}<span class="mo-eb"><a href="${esc(lk)}"${loc?'':' target="_blank" rel="noopener"'}><b>${esc(mdEvTitle(e))}</b></a><small>${esc(mdTxt(e.course&&e.course.fullname||''))} · ${mdDT(e.timesort)}</small></span><span class="mo-ew">${mdLeft(e.timesort)}</span><a class="btn btn-sm ${e.modulename==='assign'&&e.timesort>now?'btn-o':'btn-oo'}" href="${esc(lk)}"${loc?'':' target="_blank" rel="noopener"'}>${e.timesort<=now?'Открыть':e.modulename==='assign'?'Сдать':e.modulename==='quiz'?'Пройти в Moodle':'Открыть'}</a>${mdAct(e)}</li>`}).join('')}</ul></section>`:''}).join('')}
const mdDlGone=L=>L.length?`<details class="mo-evx"><summary>Отмеченные: ${L.length}</summary><ul class="mo-evl">${L.map(e=>`<li><span class="mo-eb"><b>${esc(mdEvTitle(e))}</b><small>${dlNo(mdKey(e))?'не моё':'сдано'} · ${esc(mdTxt(e.course&&e.course.fullname||''))} · ${mdDT(e.timesort)}</small></span>${mdAct(e)}</li>`).join('')}</ul></details>`:'';
/* объявления: новостные форумы всех курсов одной лентой */
async function mdNewsLoad(cs,cid){const ids=cid?[cid]:cs.map(c=>c.id);if(!ids.length)return [];const fs=await mdCall('mod_forum_get_forums_by_courses',{courseids:ids});const news=(Array.isArray(fs)?fs:[]).filter(f=>f.type==='news'&&ids.includes(f.course));
 const nf=MD.st.can&&MD.st.can.discussions!==false,calls=news.map(f=>nf?{fn:'mod_forum_get_forum_discussions',args:{forumid:f.id,sortorder:-1,page:0,perpage:cid?25:8}}:{fn:'mod_forum_get_forum_discussions_paginated',args:{forumid:f.id,sortby:'timemodified',sortdirection:'DESC',page:0,perpage:cid?25:8}});
 const rs=await mdBatch(calls),cn=Object.fromEntries(cs.map(c=>[c.id,c])),out=[];
 rs.forEach((r,i)=>{((r&&r.data&&r.data.discussions)||[]).forEach(d=>out.push({...d,_c:cn[news[i].course]||{id:news[i].course,fullname:''},_f:news[i]}))});
 return out.sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||(b.created||b.timemodified)-(a.created||a.timemodified))}
const mdSeenT=()=>MD.seen.news||Math.floor(Date.now()/1000)-7*86400;
const mdPost=(d,showC)=>{const t=d.created||d.timemodified,nw=t>mdSeenT();return `<article class="card mo-post${nw?' new':''}">${showC?`<a class="mo-chip bg-${mdBg(d._c.id)}" href="/moodle?c=${d._c.id}&v=news">${esc(mdName(d._c))}</a>`:''}<h3>${d.pinned?`<span title="Закреплено">${pi('pin')}</span> `:''}${esc(mdTxt(d.subject||d.name))}${nw?'<span class="mo-new">новое</span>':''}</h3><p class="small muted">${esc(d.userfullname||'')} · ${mdAgo(t)}</p><div class="mo-body mo-clamp">${mdSan(d.message)}</div><button type="button" class="link mo-more" data-mdmore hidden>Читать полностью</button>${(d.attachments||[]).length?`<div class="mo-files">${d.attachments.map(f=>mdFile(f)).join('')}</div>`:''}</article>`};
async function mdNewsView(cs,cid,rt,head){const list=await mdNewsLoad(cs,cid);if(!mdLive(rt))return;const app=$('#mdApp');
 app.innerHTML=head+(list.length?`<div class="mo-feed">${list.map(d=>mdPost(d,!cid)).join('')}</div>`:`<section class="card pad mo-empty">${spr('lat_d_read',LN,'mo-ecat')}<div><b>Объявлений пока нет</b><p class="muted">Как только преподаватель что-то опубликует, оно появится здесь.</p></div></section>`);
 mdClampCheck();const mx=Math.max(0,...list.map(d=>d.created||d.timemodified||0));if(mx>(MD.seen.news||0)){MD.seen.news=mx;store.set('mdSeen',MD.seen)}}
function mdClampCheck(){requestAnimationFrame(()=>$$('.mo-clamp').forEach(b=>{const m=b.parentElement.querySelector('[data-mdmore]');if(m)m.hidden=b.scrollHeight<=b.clientHeight+4}))}
async function mdNewsBadge(cs,rt){try{const list=await mdNewsLoad(cs);if(!mdLive(rt))return;const n=list.filter(d=>(d.created||d.timemodified)>mdSeenT()).length;const a=$('.mo-tabs a[href="/moodle?v=news"]');if(a&&n&&!a.querySelector('em'))a.insertAdjacentHTML('beforeend',`<em>${n}</em>`)}catch{}}
/* все файлы всех курсов */
async function mdAllFiles(cs){const rs=await mdBatch(cs.map(c=>({fn:'core_course_get_contents',args:{courseid:c.id}}))),out=[];
 rs.forEach((r,i)=>{const c=cs[i];((r&&r.data)||[]).forEach(s=>(s.modules||[]).forEach(m=>{if(m.uservisible===false||!['resource','folder'].includes(m.modname))return;(m.contents||[]).filter(f=>f.type==='file').forEach(f=>out.push({f,c,s:mdTxt(s.name),m:mdTxt(m.name),mod:m.modname,inst:m.instance,cm:m.id}))}))});
 rs.forEach((r,i)=>{if(r&&r.error&&!r.data)out.err=(out.err||0)+1});return out}
async function mdFilesView(cs,rt,head){const all=await mdAllFiles(cs);if(!mdLive(rt))return;MD.files=all;const app=$('#mdApp'),cnt={};all.forEach(x=>{const k=mdType(x.f.filename,x.f.mimetype)[0];cnt[k]=(cnt[k]||0)+1});const F=MD.fl;
 const types=['pdf','doc','ppt','xls','zip','img','vid','oth'].filter(k=>cnt[k]);
 app.innerHTML=head+`<section class="mo-blk"><div class="mo-ftool"><input type="search" id="mdFq" class="mo-q" placeholder="Поиск по ${all.length} ${pl(all.length,'файлу','файлам','файлам')}" value="${esc(F.q)}" aria-label="Поиск по файлам"><select id="mdFc" aria-label="Курс"><option value="">Все курсы</option>${cs.filter(c=>all.some(x=>x.c.id===c.id)).map(c=>`<option value="${c.id}" ${String(F.c)===String(c.id)?'selected':''}>${esc(mdName(c))}</option>`).join('')}</select><select id="mdFs" aria-label="Сортировка"><option value="new" ${F.s==='new'?'selected':''}>Сначала новые</option><option value="name" ${F.s==='name'?'selected':''}>По имени</option><option value="size" ${F.s==='size'?'selected':''}>Сначала большие</option></select></div><div class="mo-chips" role="group" aria-label="Тип файла"><button type="button" class="mo-ch ${F.t?'':'on'}" data-mdft="">Все <small>${all.length}</small></button>${types.map(k=>`<button type="button" class="mo-ch ${F.t===k?'on':''}" data-mdft="${k}">${mdType('x.'+({pdf:'pdf',doc:'docx',ppt:'pptx',xls:'xlsx',zip:'zip',img:'png',vid:'mp4',oth:'zzz'})[k])[1]} <small>${cnt[k]}</small></button>`).join('')}</div><div class="card mo-fl" id="mdFl"></div>${all.err?`<p class="small muted">Не загрузились файлы ${all.err} ${pl(all.err,'курса','курсов','курсов')} — обнови страницу.</p>`:''}</section>`;
 mdFilesDraw()}
function mdFilesDraw(){const box=$('#mdFl');if(!box||!MD.files)return;const F=MD.fl,q=F.q.trim().toLowerCase(),wk=Date.now()/1000-7*86400;
 let l=MD.files.filter(x=>(!F.c||String(x.c.id)===String(F.c))&&(!F.t||mdType(x.f.filename,x.f.mimetype)[0]===F.t)&&(!q||(x.f.filename+' '+x.m+' '+x.s+' '+mdName(x.c)).toLowerCase().includes(q)));
 l.sort(F.s==='name'?(a,b)=>a.f.filename.localeCompare(b.f.filename,'ru'):F.s==='size'?(a,b)=>(b.f.filesize||0)-(a.f.filesize||0):(a,b)=>(b.f.timemodified||0)-(a.f.timemodified||0));
 const shown=l.slice(0,F.n),dup={};l.forEach(x=>{const k=x.c.id+'|'+x.f.filename.toLowerCase();dup[k]=(dup[k]||0)+1});box.innerHTML=l.length?shown.map(x=>{const dk=dup[x.c.id+'|'+x.f.filename.toLowerCase()]>1,tm=x.f.timemodified;return mdFile(x.f,{meta:`${mdName(x.c)} · ${dk&&x.s&&x.m&&x.s!==x.m?x.s+' · '+x.m:x.s||x.m}${tm?' · '+mdDay(tm)+(dk?' '+new Date(tm*1000).toTimeString().slice(0,5):''):''}`,tag:dk?'есть другая версия':tm>wk?'новое':'',view:x.mod==='resource'?'resource:'+x.inst:'folder:'+x.inst})}).join('')+(l.length>F.n?`<button type="button" class="btn btn-oo btn-full" data-mdfmore>Показать ещё ${Math.min(150,l.length-F.n)}</button>`:''):`<p class="muted mo-pad">Ничего не нашлось.</p>`}
/* оценки */
async function mdGradesView(cs,rt,head){const j=await mdCall('gradereport_overview_get_course_grades',{});if(!mdLive(rt))return;const g=(j&&j.grades)||[],cn=Object.fromEntries(cs.map(c=>[c.id,c]));
 $('#mdApp').innerHTML=head+`<section class="card mo-tbl"><table><thead><tr><th>Курс</th><th>Итоговая оценка</th></tr></thead><tbody>${g.filter(x=>cn[x.courseid]).map(x=>`<tr><td><a href="/moodle?c=${x.courseid}&v=grades">${esc(mdName(cn[x.courseid]))}</a></td><td><b>${esc(mdTxt(x.grade)||'—')}</b></td></tr>`).join('')||'<tr><td colspan="2" class="muted">Оценок пока нет</td></tr>'}</tbody></table></section><p class="small muted">Нажми на курс, чтобы увидеть оценки за каждое задание и отзывы.</p>`}
/* уведомления Moodle */
async function mdNotifView(rt,head){const j=await mdCall('message_popup_get_popup_notifications',{newestfirst:1,limit:40,offset:0},true);if(!mdLive(rt))return;const l=(j&&j.notifications)||[];
 $('#mdApp').innerHTML=head+(l.length?`<div class="mo-bh"><span class="muted">Непрочитанных: ${j.unreadcount||0}</span>${j.unreadcount?'<button type="button" class="link" data-mdreadall>Отметить всё прочитанным</button>':''}</div><ul class="mo-nl">${l.map(n=>{const lk=mdLnk(n.contexturl||'')||n.contexturl||'';return `<li class="card mo-n${n.read?'':' unread'}"><b>${esc(mdTxt(n.subject))}</b><p class="small">${esc(mdTxt(n.smallmessage||n.fullmessagehtml||'').slice(0,260))}</p><span class="small muted">${mdAgo(n.timecreated)}${lk?` · <a class="link" href="${esc(lk)}"${lk.startsWith('/')?'':' target="_blank" rel="noopener"'}>Открыть</a>`:''}</span></li>`}).join('')}</ul>`:`<section class="card pad mo-empty"><b>Уведомлений нет</b></section>`)}
/* ---------- курс ---------- */
async function mdCourse(p,rt){const cid=+p.c,v=p.v||'';const cs=await mdCourses();if(!mdLive(rt))return;const c=cs.find(x=>x.id===cid)||{id:cid,fullname:'Курс'};
 $('#mdH1').textContent=mdName(c);$('#mdSub').innerHTML=`<a class="link" href="/moodle">← Все курсы</a> · <a class="link" href="${esc(mdSite())}/course/view.php?id=${cid}" target="_blank" rel="noopener">Открыть в Moodle</a>`;
 const base=`/moodle?c=${cid}`,head=mdTabs(v,base,[['','Материалы'],['news','Объявления'],['tasks','Задания'],['grades','Оценки']]),app=$('#mdApp');app.innerHTML=head+mdSkel();
 if(v==='news')return mdNewsView(cs,cid,rt,head);
 if(v==='grades')return mdCGrades(cid,rt,head);
 if(v==='tasks')return mdCTasks(cid,rt,head);
 const secs=await mdCall('core_course_get_contents',{courseid:cid},p.fresh);if(!mdLive(rt))return;
 const fold=store.get('mdFold',{}),fk=k=>fold[cid+':'+k];
 const sec=(Array.isArray(secs)?secs:[]).filter(s=>(s.modules||[]).length||mdTxt(s.summary));
 app.innerHTML=head+`<div class="mo-ctool"><input type="search" class="mo-q" id="mdMq" placeholder="Найти в курсе" aria-label="Найти в курсе"><div class="mo-chips" role="group" aria-label="Что показать">${[['','Всё'],['file','Файлы'],['task','Задания'],['test','Тесты'],['link','Ссылки']].map(([k,l])=>`<button type="button" class="mo-ch ${k?'':'on'}" data-mdmk="${k}">${l}</button>`).join('')}</div>${sec.length>3?`<button type="button" class="link" data-mdfoldall>Свернуть всё</button>`:''}</div>
 ${sec.length>4?`<nav class="mo-secnav" aria-label="Разделы курса">${sec.map(s=>`<a href="#mds${s.section}" data-mdjump="${s.section}">${esc(mdTxt(s.name)||'Раздел '+s.section)}</a>`).join('')}</nav>`:''}
 ${sec.map(s=>`<section class="card mo-sec${fk(s.section)?' fold':''}" id="mds${s.section}" data-sec="${s.section}"><button type="button" class="mo-sh" data-mdfold="${s.section}" aria-expanded="${fk(s.section)?'false':'true'}"><b>${esc(mdTxt(s.name)||'Раздел '+s.section)}</b><small>${(s.modules||[]).filter(m=>m.modname!=='label').length||''}</small><i aria-hidden="true">⌄</i></button><div class="mo-sb">${mdTxt(s.summary)?`<div class="mo-sum mo-body">${mdSan(s.summary)}</div>`:''}${(s.modules||[]).map(m=>mdMod(m,cid)).join('')}</div></section>`).join('')||'<section class="card pad"><p class="muted">В курсе пока нет материалов.</p></section>'}`;
 mdAsgChips(cid,sec,rt);
 if(p.hl){const el=$('#mdm'+p.hl);if(el){const s=el.closest('.mo-sec');if(s)s.classList.remove('fold');el.classList.add('flash');setTimeout(()=>el.scrollIntoView({block:'center',behavior:'smooth'}),60)}}}
const mdKind=m=>({resource:'file',folder:'file',assign:'task',quiz:'test',url:'link'})[m.modname]||'other';
function mdMod(m,cid){const name=mdTxt(m.name),k=mdKind(m),vis=m.uservisible!==false,q=esc((name+' '+(m.contents||[]).map(f=>f.filename||'').join(' ')).toLowerCase());
 if(m.modname==='label')return m.description?`<div class="mo-m mo-lab mo-body" data-k="other" data-q="${esc(mdTxt(m.description).toLowerCase())}">${mdSan(m.description)}</div>`:'';
 const files=(m.contents||[]).filter(f=>f.type==='file'),dates=(m.dates||[]).map(d=>`${esc(mdTxt(d.label).replace(/:$/,''))} ${mdDT(d.timestamp)}`).join(' · ');
 const cmp=m.completion===1&&MD.st.can&&MD.st.can.completion&&vis?`<label class="mo-cp" title="Отметить выполненным"><input type="checkbox" data-mdcomp="${m.id}" ${m.completiondata&&m.completiondata.state?'checked':''} aria-label="Выполнено: ${esc(name)}"><span></span></label>`:(m.completiondata&&m.completiondata.state?'<span class="mo-cp done" title="Выполнено">'+pi('ok')+'</span>':'');
 const desc=m.description&&mdTxt(m.description)?`<div class="mo-desc mo-body">${mdSan(m.description)}</div>`:'';
 const avail=m.availabilityinfo?`<div class="mo-av">${mdSan(m.availabilityinfo)}</div>`:'';
 let title='',meta='',act='',more='';
 if(!vis){title=`<b>${esc(name)}</b>`;meta='Пока закрыто'}
 else if(m.modname==='resource'&&files.length){const f=files[0];title=`<a href="${esc(mdViewUrl(f.fileurl))}" target="_blank" rel="noopener" data-mdview="resource:${m.instance}"><b>${esc(name)}</b></a>`;meta=[mdType(f.filename,f.mimetype)[1].replace(/и\s.*/,'').trim(),mdSize(f.filesize),f.timemodified?'обновлён '+mdDay(f.timemodified):''].filter(Boolean).join(' · ');act=`<a class="mo-ib" href="${esc(mdDlUrl(f.fileurl))}" title="Скачать" aria-label="Скачать ${esc(name)}" data-mdview="resource:${m.instance}">${DLI}</a>`;if(files.length>1)more=`<div class="mo-files">${files.slice(1).map(x=>mdFile(x,{view:'resource:'+m.instance})).join('')}</div>`}
 else if(m.modname==='folder'){title=`<button type="button" class="mo-tl" data-mdopen="${m.id}" data-mdview="folder:${m.instance}" aria-expanded="false"><b>${esc(name)}</b></button>`;meta=`Папка · ${files.length} ${pl(files.length,'файл','файла','файлов')}`;more=`<div class="mo-files mo-x2" hidden>${files.map(f=>mdFile(f,{meta:f.filepath&&f.filepath!=='/'?f.filepath.replace(/^\/|\/$/g,''):''})).join('')}</div>`}
 else if(m.modname==='url'){const u=(m.contents||[])[0]&&m.contents[0].fileurl||m.url;let host='';try{host=new URL(u).host}catch{}title=`<a href="${esc(u)}" target="_blank" rel="noopener" data-mdview="url:${m.instance}"><b>${esc(name)}</b></a>`;meta=`Ссылка${host?' · '+esc(host):''}`;act=`<span class="mo-ib" aria-hidden="true">${EXT}</span>`}
 else if(m.modname==='page'){title=`<button type="button" class="mo-tl" data-mdpage="${m.id}" data-mdview="page:${m.instance}" aria-expanded="false"><b>${esc(name)}</b></button>`;meta='Страница · откроется здесь';more=`<div class="mo-pg mo-body" hidden></div>`}
 else if(m.modname==='assign'){title=`<a href="/moodle?a=${m.instance}&c=${cid}"><b>${esc(name)}</b></a>`;meta=dates||'Задание';act=`<span class="mo-st" data-mdas="${m.instance}"></span><a class="btn btn-o btn-sm" href="/moodle?a=${m.instance}&c=${cid}">Открыть</a>`}
 else if(m.modname==='forum'){const news=/объявл|новост|news/i.test(name);title=`<a href="${news?`/moodle?c=${cid}&v=news`:esc(m.url)}"${news?'':' target="_blank" rel="noopener"'}><b>${esc(name)}</b></a>`;meta=news?'Объявления курса':'Форум · в Moodle'}
 else{title=`<a href="${esc(m.url||'#')}" target="_blank" rel="noopener"><b>${esc(name)}</b></a>`;meta=[esc(mdTxt(m.modplural||'')||({quiz:'Тест',lesson:'Лекция',workshop:'Семинар',feedback:'Опрос',choice:'Голосование'}[m.modname]||'Элемент')),dates].filter(Boolean).join(' · ');act=`<a class="btn btn-oo btn-sm" href="${esc(m.url||'#')}" target="_blank" rel="noopener">${m.modname==='quiz'?'Пройти в Moodle':'В Moodle'}</a>`}
 const ic=m.modname==='resource'&&files.length?mdFIc(files[0].filename,files[0].mimetype):mdMIc(m.modname);
 return `<div class="mo-m${vis?'':' locked'}" id="mdm${m.id}" data-k="${k}" data-q="${q}">${ic}<div class="mo-mb">${title}<small>${meta}</small>${avail}${desc}</div><div class="mo-ma">${cmp}${act}</div>${more?`<div class="mo-mx">${more}</div>`:''}</div>`}
async function mdAsgChips(cid,sec,rt){const ids=[];sec.forEach(s=>(s.modules||[]).forEach(m=>{if(m.modname==='assign'&&m.uservisible!==false)ids.push(m.instance)}));if(!ids.length)return;
 const rs=await mdBatch(ids.slice(0,30).map(id=>({fn:'mod_assign_get_submission_status',args:{assignid:id}})));if(!mdLive(rt))return;rs.forEach((r,i)=>{const el=$(`[data-mdas="${ids[i]}"]`);if(el&&r&&r.data)el.outerHTML=mdStChip(r.data)})}
function mdStInfo(s){const la=s&&s.lastattempt||{},sb=la.submission||la.teamsubmission||{},g=la.gradingstatus==='graded'||la.gradingstatus==='released'||la.graded;
 if(g&&s.feedback)return['ok','Оценено'+(s.feedback.gradefordisplay?': '+mdTxt(s.feedback.gradefordisplay):'')];if(sb.status==='submitted')return['sent','Отправлено'];if(sb.status==='draft')return['draft','Черновик'];if(sb.status==='reopened')return['draft','Попытка открыта снова'];return['none','Не сдано']}
const mdStChip=s=>{const [k,l]=mdStInfo(s);return `<span class="mo-st mo-st-${k}">${esc(l)}</span>`};
async function mdCGrades(cid,rt,head){const j=await mdCall('gradereport_user_get_grade_items',{courseid:cid});if(!mdLive(rt))return;const it=((j&&j.usergrades&&j.usergrades[0]&&j.usergrades[0].gradeitems)||[]);
 const row=x=>`<tr class="${x.itemtype==='course'?'tot':''}"><td>${x.itemtype==='course'?'<b>Итог по курсу</b>':x.itemtype==='category'?`<b>${esc(mdTxt(x.itemname)||'Категория')}</b>`:esc(mdTxt(x.itemname)||'Элемент')}${x.feedback&&mdTxt(x.feedback)?`<div class="mo-fb mo-body">${mdSan(x.feedback)}</div>`:''}</td><td><b>${esc(mdTxt(x.gradeformatted)||'—')}</b></td><td class="muted">${esc(mdTxt(x.rangeformatted)||'')}</td><td class="muted">${esc(mdTxt(x.percentageformatted)||'')}</td></tr>`;
 $('#mdApp').innerHTML=head+`<section class="card mo-tbl"><table><thead><tr><th>Элемент</th><th>Оценка</th><th>Диапазон</th><th>Процент</th></tr></thead><tbody>${it.map(row).join('')||'<tr><td colspan="4" class="muted">Оценок пока нет</td></tr>'}</tbody></table></section>`}
async function mdCTasks(cid,rt,head){const j=await mdCall('mod_assign_get_assignments',{courseids:[cid]});if(!mdLive(rt))return;const as=((j&&j.courses&&j.courses[0]&&j.courses[0].assignments)||[]).slice().sort((a,b)=>(a.duedate||9e12)-(b.duedate||9e12));
 if(!as.length){$('#mdApp').innerHTML=head+`<section class="card pad"><p class="muted">В этом курсе нет заданий.</p></section>`;return}
 $('#mdApp').innerHTML=head+`<ul class="mo-evl">${as.map(a=>`<li class="card mo-ev ${a.duedate&&a.duedate*1000<Date.now()?'':a.duedate&&a.duedate*1000-Date.now()<1728e5?'hot':''}">${mdMIc('assign')}<span class="mo-eb"><a href="/moodle?a=${a.id}&c=${cid}"><b>${esc(mdTxt(a.name))}</b></a><small>${a.duedate?'Срок: '+mdDT(a.duedate):'Без срока'}</small></span><span class="mo-st" data-mdas="${a.id}"></span><a class="btn btn-o btn-sm" href="/moodle?a=${a.id}&c=${cid}">Открыть</a></li>`).join('')}</ul>`;
 const rs=await mdBatch(as.slice(0,30).map(a=>({fn:'mod_assign_get_submission_status',args:{assignid:a.id}})));if(!mdLive(rt))return;rs.forEach((r,i)=>{const el=$(`[data-mdas="${as[i].id}"]`);if(el&&r&&r.data)el.outerHTML=mdStChip(r.data)})}
async function mdCm(p,rt){const j=await mdCall('core_course_get_course_module',{cmid:+p.cm});if(!mdLive(rt))return;const cm=j&&j.cm;if(!cm){$('#mdApp').innerHTML=mdErr({message:'Элемент курса не найден'});return}
 if(cm.modname==='assign'){history.replaceState(null,'',`/moodle?a=${cm.instance}&c=${cm.course}`);LOC.cur=location.pathname+location.search;return mdAssign({a:cm.instance,c:cm.course},rt)}
 history.replaceState(null,'',`/moodle?c=${cm.course}&hl=${cm.id}`);LOC.cur=location.pathname+location.search;return mdCourse({c:cm.course,hl:cm.id},rt)}
/* ---------- задание: условие, мой ответ, сдача файлов, оценка и отзыв ---------- */
const mdCfg=(a,pl,n,sub='assignsubmission')=>{const x=(a.configs||[]).find(c=>c.plugin===pl&&c.name===n&&(c.subtype||sub)===sub);return x?String(x.value):''};
async function mdAssign(p,rt,fresh){const aid=+p.a;let cid=+p.c;
 if(!cid){const cs=await mdCourses(),j0=await mdCall('mod_assign_get_assignments',{courseids:cs.map(c=>c.id)});const cc=((j0&&j0.courses)||[]).find(c=>(c.assignments||[]).some(a=>a.id===aid));cid=cc?cc.id:0}
 const [ja,js]=await mdBatch([{fn:'mod_assign_get_assignments',args:{courseids:[cid]}},{fn:'mod_assign_get_submission_status',args:{assignid:aid}}],fresh);if(!mdLive(rt))return;
 if(js&&js.error&&!js.data)throw Object.assign(new Error(js.error),{status:js.code==='invalidtoken'?412:0});
 const crs=(ja&&ja.data&&ja.data.courses||[]).find(c=>c.id===cid)||{},a=(crs.assignments||[]).find(x=>x.id===aid);
 if(!a){$('#mdApp').innerHTML=mdErr({message:'Задание не найдено или закрыто в Moodle'});return}
 mdAsgDraw(a,js.data,cid,crs)}
function mdAsgDraw(a,s,cid,crs){const la=s.lastattempt||{},sb=la.submission||la.teamsubmission||{},plg=n=>(sb.plugins||[]).find(x=>x.type===n)||{};
 const files=((plg('file').fileareas||[])[0]||{}).files||[],text=((plg('onlinetext').editorfields||[])[0]||{}).text||'';
 const filesOn=mdCfg(a,'file','enabled')==='1',textOn=mdCfg(a,'onlinetext','enabled')==='1',maxF=+mdCfg(a,'file','maxfilesubmissions')||20,maxB=+mdCfg(a,'file','maxsubmissionsizebytes')||0,types=mdCfg(a,'file','filetypeslist').split(/[\s,;]+/).filter(x=>/^\.\w+$/.test(x)),wl=mdCfg(a,'onlinetext','wordlimitenabled')==='1'?+mdCfg(a,'onlinetext','wordlimit')||0:0;
 const due=la.extensionduedate||a.duedate,now=Date.now()/1000,canEdit=!!la.canedit,[sk,sl]=mdStInfo(s),fb=s.feedback;
 const prev=MD.ans&&MD.ans.aid===a.id&&MD.ans.dirty?MD.ans:null;
 MD.ans={aid:a.id,cid,filesOn,textOn,maxF,maxB,types,wl,keep:files.map(f=>f.filename),orig:files.map(f=>f.filename),files,pend:[],zip:[],text,otext:text,dirty:false,drafts:!!a.submissiondrafts,stmt:!!a.requiresubmissionstatement,status:sb.status||'new',canEdit,canSubmit:!!la.cansubmit};
 if(prev){const A=MD.ans;A.pend=prev.pend;A.zip=prev.zip||[];A.keep=prev.keep.filter(n=>A.orig.includes(n));A.text=prev.text;A.dirty=true}
 $('#mdH1').textContent=mdTxt(a.name);$('#mdSub').innerHTML=`<a class="link" href="/moodle?c=${cid}">← ${esc(mdTxt(crs.fullname||'Курс'))}</a> · <a class="link" href="${esc(mdSite())}/mod/assign/view.php?id=${a.cmid}" target="_blank" rel="noopener">Открыть в Moodle</a>`;
 const opens=a.allowsubmissionsfromdate&&a.allowsubmissionsfromdate>now,closed=a.cutoffdate&&a.cutoffdate<now;
 const fbText=fb&&(fb.plugins||[]).map(x=>((x.editorfields||[])[0]||{}).text||'').filter(t=>mdTxt(t)).join(''),fbFiles=fb?((((fb.plugins||[]).find(x=>x.type==='file')||{}).fileareas||[])[0]||{}).files||[]:[];
 $('#mdApp').innerHTML=`<div class="mo-asg"><div class="mo-am">
 <section class="card pad mo-ab"><h2 class="vh">Условие</h2><div class="mo-body">${mdSan(a.intro)||'<p class="muted">Без описания</p>'}</div>${(a.introattachments||[]).length?`<div class="mo-files">${a.introattachments.map(f=>mdFile(f)).join('')}</div>`:''}</section>
 ${fb?`<section class="card pad mo-fbk"><h2>Оценка и отзыв</h2><div class="mo-gr">${mdSan(fb.gradefordisplay)||esc(fb.grade&&fb.grade.grade||'')}</div>${fb.gradeddate?`<p class="small muted">Оценено ${mdDT(fb.gradeddate)}</p>`:''}${fbText?`<div class="mo-body">${mdSan(fbText)}</div>`:''}${fbFiles.length?`<div class="mo-files">${fbFiles.map(f=>mdFile(f)).join('')}</div>`:''}</section>`:''}
 <section class="card pad mo-ans" id="mdAns"></section></div>
 <aside class="mo-aside"><section class="card pad mo-sum2"><div class="mo-big mo-st-${sk}">${esc(sl)}</div>${(()=>{const sent=sb.status==='submitted'&&sb.timemodified;return `<dl>${due?`<dt>Срок сдачи</dt><dd>${mdDT(due)}${sent?'':`<small class="${due<now?'over':due-now<172800?'hot':''}">${mdLeft(due)}</small>`}</dd>`:'<dt>Срок сдачи</dt><dd>Без срока</dd>'}${sent?`<dt>Время сдачи</dt><dd>${mdDT(sb.timemodified)}${due&&sb.timemodified>due?'<small class="over">с опозданием</small>':''}</dd>`:''}${opens?`<dt>Приём откроется</dt><dd>${mdDT(a.allowsubmissionsfromdate)}</dd>`:''}`})()}${a.grade>0?`<dt>Максимум</dt><dd>${a.grade} ${pl(a.grade,'балл','балла','баллов')}</dd>`:''}</dl></section>
 <section class="card pad mo-tip"><b>Подсказка</b><p class="small muted">${a.submissiondrafts?'Сохранённый ответ — это черновик: преподаватель его не видит, пока ты не нажмёшь «Отправить на проверку».':'Сохранённый ответ сразу виден преподавателю.'}${closed?' Приём ответов закрыт.':''}</p></section></aside></div>`;
 mdAnsDraw()}
function mdAnsDraw(){const A=MD.ans,box=$('#mdAns');if(!A||!box)return;const files=A.files.filter(f=>A.keep.includes(f.filename)),n=files.length+A.pend.length+(A.zip||[]).length;
 const lockMsg=!A.canEdit?(A.status==='submitted'?'Ответ отправлен на проверку. Изменить его можно, только если преподаватель откроет попытку снова.':'Сейчас Moodle не принимает изменения в ответе.'):'';
 const acc=A.types.length?A.types.join(','):'';
 box.innerHTML=`<div class="mo-bh"><h2>Мой ответ</h2>${A.dirty?'<span class="mo-tag warn">Не сохранено</span>':''}</div>
 ${lockMsg?`<p class="mo-lock">${esc(lockMsg)}</p>`:''}
 ${A.filesOn?`<div class="mo-files" id="mdAf">${files.map(f=>mdFile(f,{del:A.canEdit?`data-mdrm="${esc(f.filename)}"`:''})).join('')}${A.pend.map((f,i)=>`<div class="mo-file pend"><span class="mo-fa">${mdFIc(f.name,f.type)}<span class="mo-fn"><b>${esc(f.name)}</b><small>${f._from?`сжат: ${mdSize(f._from)} → ${mdSize(f.size)}${f._raster?' · страницы стали картинками':''}`:mdSize(f.size)} · ещё не в Moodle</small><span class="mo-bar" hidden><i id="mdPb${i}"></i></span></span></span><span class="mo-tag">новый</span><button type="button" class="mo-ib mo-del" data-mdpx="${i}" title="Убрать" aria-label="Убрать ${esc(f.name)}">${I.x}</button></div>`).join('')}${(A.zip||[]).map(j=>`<div class="mo-file pend zip"><span class="mo-fa">${mdFIc(j.f.name,j.f.type)}<span class="mo-fn"><b>${esc(j.f.name)}</b><small>${mdSize(j.f.size)} — больше ${mdSize(mdLim())}, сжимаю…</small><span class="mo-bar"><i id="mdZb${j.id}" style="width:${Math.round(j.p*100)}%"></i></span></span></span><span class="mo-tag">сжатие</span></div>`).join('')}${!n?`<p class="muted mo-pad">Файлов в ответе нет.</p>`:''}</div>
  ${A.canEdit&&n<A.maxF?`<label class="mo-drop" id="mdDrop"><input type="file" id="mdFi" multiple ${acc?`accept="${esc(acc)}"`:''} class="vh"><b>${SVG('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>')}<span class="t-m">Перетащи файлы сюда</span><span class="t-t">Выбрать файлы</span></b><span><span class="t-m">или нажми, чтобы выбрать</span><span class="t-t">Фото, документы, архивы</span> · ещё ${A.maxF-n} ${pl(A.maxF-n,'файл','файла','файлов')}, до ${mdSize(mdLim())} каждый — тяжелее сожмём сами${acc?` · ${esc(A.types.join(' '))}`:''}</span></label>`:''}`:''}
 ${A.textOn?`<div class="mo-tx"><div class="mo-txh"><b>Текст ответа</b>${A.canEdit?`<span class="mo-tb"><button type="button" data-mdcmd="bold" title="Жирный"><b>Ж</b></button><button type="button" data-mdcmd="italic" title="Курсив"><i>К</i></button><button type="button" data-mdcmd="insertUnorderedList" title="Список">•</button></span>`:''}</div><div class="mo-ed mo-body" id="mdTxt" ${A.canEdit?'contenteditable="true" role="textbox" aria-multiline="true" aria-label="Текст ответа"':''}>${mdSan(A.text)}</div>${A.wl?`<small class="muted" id="mdWc"></small>`:''}</div>`:''}
 ${A.canEdit?`${A.stmt?`<label class="mo-ok mo-stm"><input type="checkbox" id="mdStm"> <span>Подтверждаю, что это моя собственная работа${A.drafts?' — нужно, чтобы отправить на проверку':''}</span></label>`:''}<div class="mo-btns">${A.drafts?`<button type="button" class="btn btn-oo" data-mdsave="0">Сохранить черновик</button>`:''}<button type="button" class="btn btn-o" data-mdsave="${A.drafts?1:0}">${A.drafts?'Отправить на проверку':'Сохранить ответ'}</button>${A.status!=='new'&&MD.st.can&&MD.st.can.remove?`<button type="button" class="link mo-rm" data-mdremove>Удалить ответ</button>`:''}</div>`:A.canSubmit?`${A.stmt?`<label class="mo-ok mo-stm"><input type="checkbox" id="mdStm"> <span>Подтверждаю, что это моя собственная работа</span></label>`:''}<div class="mo-btns"><button type="button" class="btn btn-o" data-mdsave="1">Отправить на проверку</button></div>`:''}`;
 mdWc()}
function mdWc(){const A=MD.ans,el=$('#mdWc'),t=$('#mdTxt');if(!A||!el||!t)return;const n=(t.innerText.trim().match(/\S+/g)||[]).length;el.textContent=`${n} из ${A.wl} ${pl(A.wl,'слова','слов','слов')}`;el.classList.toggle('over',n>A.wl)}
function mdAddFiles(list){const A=MD.ans;if(!A)return;const have=A.files.filter(f=>A.keep.includes(f.filename)).length+A.pend.length+A.zip.length,lim=mdLim();let room=A.maxF-have;const bad=[];
 for(const f of list){if(room<=0){bad.push(`«${f.name}»: больше ${A.maxF} ${pl(A.maxF,'файла','файлов','файлов')} нельзя`);continue}const ext='.'+(f.name.split('.').pop()||'').toLowerCase();if(A.types.length&&!A.types.includes(ext)){bad.push(`«${f.name}»: Moodle принимает только ${A.types.join(' ')}`);continue}if(f.size>lim){if(!mdZipKind(f)){bad.push(`«${f.name}» больше ${mdSize(lim)}, а такие файлы сжать нельзя — запакуй в PDF или раздели`);continue}if(f.size>200*1048576){bad.push(`«${f.name}» слишком большой даже для сжатия`);continue}const job={id:++MD.zid,f,p:0};A.zip.push(job);mdShrink(job);room--;continue}A.pend.push(f);room--}
 if(bad.length)toast(bad[0]+(bad.length>1?` (и ещё ${bad.length-1})`:''));if(A.pend.length){A.dirty=true}mdAnsTextKeep();mdAnsDraw()}
function mdAnsTextKeep(){const A=MD.ans,t=$('#mdTxt');if(A&&t&&A.canEdit)A.text=t.innerHTML}
const mdUp=(f,item,onp)=>new Promise((ok,bad)=>{const x=new XMLHttpRequest();x.open('POST',API+'/api/md/upload');xhrAuth(x);x.setRequestHeader('x-name',encodeURIComponent(f.name));if(item)x.setRequestHeader('x-item',String(item));x.setRequestHeader('content-type',f.type||'application/octet-stream');x.upload.onprogress=e=>{if(e.lengthComputable)onp(e.loaded/e.total)};x.onload=()=>{let j={};try{j=JSON.parse(x.responseText)}catch{}x.status<300?ok(j):bad(Object.assign(new Error(j.error||'Не удалось загрузить файл'),{status:x.status}))};x.onerror=()=>bad(new Error('Связь оборвалась при загрузке файла'));x.send(f)});

/* ---------- сжатие файлов перед отправкой в Moodle: всё в браузере, файл никуда больше не уходит ---------- */
const MD_LIM=5*1048576;
const mdLim=()=>Math.min((MD.ans&&MD.ans.maxB)||MD_LIM,MD_LIM);
const MD_LIBS={};
const mdLib=(src,g)=>window[g]?Promise.resolve(window[g]):MD_LIBS[src]||(MD_LIBS[src]=new Promise((ok,bad)=>{const s=document.createElement('script');s.src=src;s.onload=()=>window[g]?ok(window[g]):bad(new Error('Модуль сжатия не запустился'));s.onerror=()=>{delete MD_LIBS[src];bad(new Error('Не загрузился модуль сжатия — проверь интернет'))};document.head.appendChild(s)}));
const mdExt=n=>(String(n).match(/\.([a-z0-9]+)$/i)||[])[1]?.toLowerCase()||'';
const mdZipKind=f=>{const e=mdExt(f.name);if(/^(jpe?g|png|webp|bmp|gif|heic)$/.test(e)||/^image\//.test(f.type))return e==='gif'?'':'img';if(e==='pdf')return 'pdf';if(/^(docx|pptx|xlsx|docm|pptm|odt|odp|ods)$/.test(e))return 'zip';return ''};
async function mdCanvas(src,side,q,type){const bm=await createImageBitmap(src);let w=bm.width,h=bm.height;const k=Math.min(1,side/Math.max(w,h));w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(type==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,w,h)}x.imageSmoothingQuality='high';x.drawImage(bm,0,0,w,h);if(bm.close)bm.close();return new Promise((ok,bad)=>c.toBlob(b=>b?ok(b):bad(new Error('Браузер не смог пережать картинку')),type,q))}
const MD_STEPS=[[2560,.85],[2048,.8],[1600,.74],[1280,.68],[1024,.6],[800,.52]];
async function mdShrinkImg(f,lim,onp){const types=(MD.ans&&MD.ans.types)||[],e=mdExt(f.name),jpgOk=!types.length||types.includes('.jpg')||types.includes('.jpeg'),toJpg=jpgOk&&e!=='webp',type=toJpg?'image/jpeg':(e==='webp'?'image/webp':'image/png'),name=toJpg&&!/^jpe?g$/.test(e)?f.name.replace(/\.[^.]+$/,'')+'.jpg':f.name;
 for(let i=0;i<MD_STEPS.length;i++){onp(i/MD_STEPS.length);const b=await mdCanvas(f,MD_STEPS[i][0],MD_STEPS[i][1],type);if(b.size<=lim)return new File([b],name,{type})}throw new Error('даже после сжатия картинка больше лимита')}
async function mdShrinkZip(f,lim,onp){const JSZip=await mdLib('/vendor/jszip-3.10.1.min.js','JSZip'),src=await f.arrayBuffer();
 const tryOnce=async(step,pass,passes)=>{const z=await JSZip.loadAsync(src,{createFolders:false}),media=Object.keys(z.files).filter(n=>!z.files[n].dir&&/(^|\/)(media|Pictures)\/[^/]+\.(jpe?g|png)$/i.test(n));
  for(let i=0;i<media.length;i++){onp((pass+i/Math.max(1,media.length))/passes);const n=media[i],old=await z.file(n).async('blob');if(old.size<60000)continue;try{const png=/\.png$/i.test(n),b=await mdCanvas(old,step[0],step[1],png?'image/png':'image/jpeg');if(b.size<old.size)z.file(n,b,{createFolders:false})}catch{}}
  return z.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:9},mimeType:f.type||'application/octet-stream'})};
 const steps=[[2048,.8],[1600,.72],[1200,.62],[900,.5]];for(let i=0;i<steps.length;i++){const b=await tryOnce(steps[i],i,steps.length);if(b.size<=lim)return new File([b],f.name,{type:f.type})}
 throw new Error('в документе слишком много тяжёлого, кроме картинок — раздели его на части')}
async function mdShrinkPdf(f,lim,onp){const PDFLib=await mdLib('/vendor/pdf-lib-1.17.1.min.js','PDFLib'),buf=await f.arrayBuffer();
 try{const d=await PDFLib.PDFDocument.load(buf,{ignoreEncryption:true,updateMetadata:false}),b=await d.save({useObjectStreams:true});if(b.length<=lim)return new File([b],f.name,{type:'application/pdf'})}catch{}
 const pdfjs=await mdLib('/vendor/pdf-3.11.174.min.js','pdfjsLib');pdfjs.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker-3.11.174.min.js';
 const doc=await pdfjs.getDocument({data:new Uint8Array(buf)}).promise,steps=[[2,.78],[1.6,.72],[1.3,.64],[1.05,.56],[.85,.48]];
 for(let s=0;s<steps.length;s++){const out=await PDFLib.PDFDocument.create();for(let i=1;i<=doc.numPages;i++){onp((s+(i-1)/doc.numPages)/steps.length);const pg=await doc.getPage(i),v1=pg.getViewport({scale:1}),vp=pg.getViewport({scale:steps[s][0]}),c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;const jb=await new Promise(r=>c.toBlob(r,'image/jpeg',steps[s][1])),img=await out.embedJpg(await jb.arrayBuffer());out.addPage([v1.width,v1.height]).drawImage(img,{x:0,y:0,width:v1.width,height:v1.height});c.width=c.height=0}
  const b=await out.save();if(b.length<=lim){const r=new File([b],f.name,{type:'application/pdf'});r._raster=1;return r}}
 throw new Error('PDF слишком большой даже после сжатия — раздели его на части')}
async function mdShrink(job){const A=MD.ans,lim=mdLim()*0.97,k=mdZipKind(job.f),onp=v=>{job.p=v;const b=$('#mdZb'+job.id);if(b)b.style.width=Math.round(v*100)+'%'};
 try{const r=k==='img'?await mdShrinkImg(job.f,lim,onp):k==='pdf'?await mdShrinkPdf(job.f,lim,onp):await mdShrinkZip(job.f,lim,onp);r._from=job.f.size;if(MD.ans!==A)return;A.pend.push(r);A.dirty=true;toast(`«${r.name}» сжат: ${mdSize(job.f.size)} → ${mdSize(r.size)}`)}
 catch(e){if(MD.ans===A)toast(`«${job.f.name}»: ${e.message}`)}
 finally{if(MD.ans===A){A.zip=A.zip.filter(x=>x!==job);mdAnsTextKeep();mdAnsDraw()}}}
async function mdSave(submit){const A=MD.ans;if(!A||MD.busy)return;if(A.zip&&A.zip.length){toast('Подожди пару секунд: файлы ещё сжимаются');return}mdAnsTextKeep();
 if(submit&&A.stmt&&!($('#mdStm')||{}).checked){toast('Отметь, что это твоя собственная работа');const c=$('#mdStm');c&&c.focus();return}
 if(A.wl){const n=(mdTxt(A.text).match(/\S+/g)||[]).length;if(n>A.wl){toast(`В тексте ${n} слов, а можно не больше ${A.wl}`);return}}
 const btns=$$('#mdAns .mo-btns button');MD.busy=true;btns.forEach(b=>b.disabled=true);
 try{
  if(submit&&!A.dirty&&A.status==='draft'){await mdW('mod_assign_submit_for_grading',{assignmentid:A.aid,acceptsubmissionstatement:A.stmt?1:0});}
  else{let item=0;for(let i=0;i<A.pend.length;i++){const bar=$('#mdPb'+i);if(bar)bar.parentElement.hidden=false;const r=await mdUp(A.pend[i],item,v=>{const b=$('#mdPb'+i);if(b)b.style.width=Math.round(v*100)+'%'});item=r.itemid}
   const r=await api('/api/md/assign/save',{assign:A.aid,item,keep:A.filesOn?A.files.filter(f=>A.keep.includes(f.filename)).map(f=>f.fileurl):[],files:A.filesOn,textOn:A.textOn,text:A.textOn?mdSan(A.text):'',submit:!!submit,statement:!!($('#mdStm')||{}).checked});if(!r.ok)throw new Error('Moodle не сохранил ответ')}
  A.dirty=false;A.pend=[];mdClear();mdSync();toast(submit?'Ответ отправлен на проверку':A.drafts?'Черновик сохранён в Moodle':'Ответ сохранён в Moodle');MD.busy=false;mdRe()}
 catch(e){MD.busy=false;btns.forEach(b=>b.disabled=false);if(mdOff(e))return;toast(e.message||'Не удалось сохранить')}}
/* ---------- события ---------- */
document.addEventListener('submit',async e=>{const f=e.target;
 if(f.id==='mdLogin'){e.preventDefault();if(MD.busy)return;const u=f.username.value.trim(),pw=f.password.value;if(!u||!pw){toast('Введи логин и пароль от edu.mgubs.ru');(u?f.password:f.username).focus();return}if(!f.agree.checked){toast('Отметь разрешение на доступ к Moodle');return}
  const b=$('button[type=submit]',f);MD.busy=true;b.disabled=true;b.textContent='Вхожу в Moodle…';
  try{MD.st=await api('/api/md/login',{username:u,password:pw});f.password.value='';mdClear();mdSync();toast('Moodle подключён');MD.busy=false;mdRe()}catch(x){f.password.value='';toast(x.message);f.password.focus();MD.busy=false;b.disabled=false;b.textContent='Войти в Moodle'}}
 if(f.id==='mdKey'){e.preventDefault();const t=f.token.value.trim();if(!t){toast('Вставь ключ');return}try{MD.st=await api('/api/md/key',{token:t});f.token.value='';mdClear();mdSync();toast('Moodle подключён');mdRe()}catch(x){toast(x.message)}}});
document.addEventListener('click',async e=>{const t=e.target;
 if(t.closest('[data-mdeye]')){const i=$('#mdP'),b=t.closest('[data-mdeye]');i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'Показать':'Скрыть';return}
 if(t.closest('[data-mdretry]')){mdClear();mdRe();return}
 const out=t.closest('[data-mdout]');if(out){if(!out.dataset.sure){out.dataset.sure=1;out.textContent='Точно отключить?';setTimeout(()=>{if(out.isConnected){delete out.dataset.sure;out.textContent='Отключить'}},4000);return}try{MD.st=await api('/api/md/logout',{});mdClear();mdSync();toast('Moodle отключён. Ключ удалён с сайта.');mdRe()}catch(x){toast(x.message)}return}
 const v=t.closest('[data-mdview]');if(v){const [m,id]=v.dataset.mdview.split(':'),fn={resource:['mod_resource_view_resource','resourceid'],url:['mod_url_view_url','urlid'],page:['mod_page_view_page','pageid'],folder:['mod_folder_view_folder','folderid']}[m];if(fn&&!v.dataset.mdseen){v.dataset.mdseen=1;mdW(fn[0],{[fn[1]]:+id}).catch(()=>{})}}
 const op=t.closest('[data-mdopen]');if(op){const box=op.closest('.mo-m').querySelector('.mo-x2');if(box){box.hidden=!box.hidden;op.setAttribute('aria-expanded',String(!box.hidden))}return}
 const pg=t.closest('[data-mdpage]');if(pg){const m=pg.closest('.mo-m'),box=m.querySelector('.mo-pg');box.hidden=!box.hidden;pg.setAttribute('aria-expanded',String(!box.hidden));if(!box.hidden&&!box.dataset.ok){box.innerHTML='<p class="muted">Загружаю…</p>';try{const cid=+new URLSearchParams(location.search).get('c'),j=await mdCall('mod_page_get_pages_by_courses',{courseids:[cid]}),pgx=((j&&j.pages)||[]).find(x=>x.coursemodule===+pg.dataset.mdpage);box.innerHTML=pgx?mdSan(pgx.content)||'<p class="muted">Страница пустая</p>':'<p class="muted">Страницу не удалось открыть</p>';box.dataset.ok=1}catch(x){box.innerHTML=`<p class="muted">${esc(x.message)}</p>`}}return}
 const fo=t.closest('[data-mdfold]');if(fo){const s=fo.closest('.mo-sec'),cid=new URLSearchParams(location.search).get('c'),f=store.get('mdFold',{}),k=cid+':'+fo.dataset.mdfold;s.classList.toggle('fold');fo.setAttribute('aria-expanded',String(!s.classList.contains('fold')));if(s.classList.contains('fold'))f[k]=1;else delete f[k];store.set('mdFold',f);return}
 if(t.closest('[data-mdfoldall]')){const b=t.closest('[data-mdfoldall]'),fold=b.textContent.startsWith('Свернуть'),cid=new URLSearchParams(location.search).get('c'),f=store.get('mdFold',{});$$('.mo-sec').forEach(s=>{s.classList.toggle('fold',fold);$('.mo-sh',s).setAttribute('aria-expanded',String(!fold));const k=cid+':'+s.dataset.sec;if(fold)f[k]=1;else delete f[k]});store.set('mdFold',f);b.textContent=fold?'Развернуть всё':'Свернуть всё';return}
 const j=t.closest('[data-mdjump]');if(j){e.preventDefault();const s=$('#mds'+j.dataset.mdjump);if(s){s.classList.remove('fold');s.scrollIntoView({behavior:'smooth',block:'start'})}return}
 const mk=t.closest('[data-mdmk]');if(mk){$$('[data-mdmk]').forEach(b=>b.classList.toggle('on',b===mk));mdFilterMods();return}
 const ft=t.closest('[data-mdft]');if(ft){MD.fl.t=ft.dataset.mdft;MD.fl.n=150;$$('[data-mdft]').forEach(b=>b.classList.toggle('on',b===ft));mdFilesDraw();return}
 if(t.closest('[data-mdfmore]')){MD.fl.n+=150;mdFilesDraw();return}
 const mo=t.closest('[data-mdmore]');if(mo){const b=mo.parentElement.querySelector('.mo-clamp');b.classList.remove('mo-clamp');mo.remove();return}
 if(t.closest('[data-mdreadall]')){try{await mdW('core_message_mark_all_notifications_as_read',{});mdClear();mdRe()}catch(x){toast(x.message)}return}
 const rm=t.closest('[data-mdrm]');if(rm&&MD.ans){mdAnsTextKeep();MD.ans.keep=MD.ans.keep.filter(u=>u!==rm.dataset.mdrm);MD.ans.dirty=true;mdAnsDraw();return}
 const px=t.closest('[data-mdpx]');if(px&&MD.ans){mdAnsTextKeep();MD.ans.pend.splice(+px.dataset.mdpx,1);MD.ans.dirty=MD.ans.pend.length>0||MD.ans.keep.length!==MD.ans.orig.length||MD.ans.text!==MD.ans.otext;mdAnsDraw();return}
 const sv=t.closest('[data-mdsave]');if(sv){mdSave(sv.dataset.mdsave==='1');return}
 const cmd=t.closest('[data-mdcmd]');if(cmd){e.preventDefault();$('#mdTxt').focus();document.execCommand(cmd.dataset.mdcmd);return}
 const rmv=t.closest('[data-mdremove]');if(rmv&&MD.ans){if(!rmv.dataset.sure){rmv.dataset.sure=1;rmv.textContent='Точно удалить весь ответ из Moodle?';return}try{await mdW('mod_assign_remove_submission',{assignid:MD.ans.aid});MD.ans.dirty=false;mdClear();toast('Ответ удалён из Moodle');mdRe()}catch(x){if(!mdOff(x))toast(x.message)}return}});
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-mdcmd]'))e.preventDefault()});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='mdFi'){mdAddFiles([...t.files]);t.value='';return}
 if(t.dataset&&t.dataset.mdcomp){try{await mdW('core_completion_update_activity_completion_status_manually',{cmid:+t.dataset.mdcomp,completed:t.checked});mdClear();toast(t.checked?'Отмечено выполненным':'Отметка снята')}catch(x){t.checked=!t.checked;toast(x.message)}return}
 if(t.id==='mdFc'){MD.fl.c=t.value;MD.fl.n=150;mdFilesDraw();return}
 if(t.id==='mdFs'){MD.fl.s=t.value;mdFilesDraw();return}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='mdTxt'&&MD.ans){MD.ans.dirty=true;MD.ans.text=t.innerHTML;mdWc();const h=$('#mdAns .mo-bh');if(h&&!h.querySelector('.warn'))h.insertAdjacentHTML('beforeend','<span class="mo-tag warn">Не сохранено</span>');return}
 if(t.id==='mdFq'){MD.fl.q=t.value;MD.fl.n=150;mdFilesDraw();return}
 if(t.id==='mdMq'){mdFilterMods();return}
 if(t.id==='mdCq'){const q=t.value.trim().toLowerCase();$$('#mdCg .mo-cc').forEach(c=>c.hidden=!!q&&!c.dataset.q.includes(q));return}});
function mdFilterMods(){const q=(($('#mdMq')||{}).value||'').trim().toLowerCase(),k=(($('[data-mdmk].on')||{}).dataset||{}).mdmk||'';
 $$('.mo-sec').forEach(s=>{let any=false;$$('.mo-m',s).forEach(m=>{const ok=(!k||m.dataset.k===k)&&(!q||m.dataset.q.includes(q));m.hidden=!ok;if(ok)any=true});const sum=$('.mo-sum',s);if(sum)sum.hidden=!!(q||k);s.hidden=!any&&!!(q||k);if((q||k)&&any)s.classList.remove('fold')})}
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('#mdDrop');if(d){e.preventDefault();d.classList.add('over')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('#mdDrop');if(d)d.classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('#mdDrop');if(d){e.preventDefault();d.classList.remove('over');mdAddFiles([...(e.dataTransfer.files||[])])}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||!MD.ans||!MD.ans.dirty||a.target==='_blank'||a.closest('#mdAns')||!$('#mdAns'))return;if(!yes('Ответ ещё не сохранён в Moodle. Уйти со страницы?')){e.preventDefault();e.stopImmediatePropagation()}else MD.ans.dirty=false},true);
window.addEventListener('beforeunload',e=>{if(MD.ans&&MD.ans.dirty&&$('#mdAns')){e.preventDefault();e.returnValue=''}});
;/* ===================== Группы и расписание потока =====================
   Группа (BA28-1) выбирается в профиле. Расписание группы составляет её староста и публикует кнопкой «Опубликовать».
   Студенту пара попадает в календарь, когда предмет есть в «Моих предметах» (и выбрана подгруппа, если их несколько).
   Дальше это его календарь: любую пару можно передвинуть, поменять или убрать — правки видит только он (schOv). */
['schPick','schHide','schOv','schSg'].forEach(k=>PERSONAL.add(k));
var GRP={ay(){const d=new Date();return d.getMonth()>=8?d.getFullYear():d.getFullYear()-1},
 list(){const ay=this.ay(),o=[];[['BA',4,'Бакалавриат'],['MA',2,'Магистратура']].forEach(([lv,len,t])=>{for(let c=1;c<=len;c++){const st=lv+String((ay+len-c+1)%100).padStart(2,'0');[1,2].forEach(n=>o.push({id:`${st}-${n}`,st,c,lv,t}))}});return o}};
function grpOf(id){return GRP?GRP.list().find(g=>g.id===String(id||'').trim().toUpperCase())||null:null}
/* староста без группы в профиле учится в своей */
function myGrp(){return grpOf(S.prof&&S.prof.grp||S.star)}
const grpLabel=g=>g?`${g.id} · ${g.c} курс${g.lv==='MA'?' магистратуры':''}`:'';
const semNow=g=>{const m=new Date().getMonth();return g?(m>=8||m===0?g.c*2-1:g.c*2):0};
const semStart=()=>{const d=new Date(),y=d.getFullYear(),m=d.getMonth();return m>=8?y+'-09-01':m===0?(y-1)+'-09-01':y+'-02-01'};
function wkPar(ds){const d=parseD(ds),ay=d.getMonth()>=8?d.getFullYear():d.getFullYear()-1,s=new Date(ay,8,1,12);s.setDate(s.getDate()-((s.getDay()+6)%7));return Math.floor((d-s)/(7*864e5))%2===0?'odd':'even'}
S.star=store.get('myStar','');
const canStream=k=>S.admin||(S.star&&S.star===k);
const myStreams=()=>S.admin?GRP.list().map(g=>g.id):S.star&&grpOf(S.star)?[S.star]:[];
/* кэш расписаний потоков */
var GS={};
function gsGet(st){GS=GS||{};return GS[st]||(GS[st]=store.get('gs_'+st,null))}
async function gsLoad(k,force){if(!k||!API_ON||!apiTok())return gsGet(k);const c=gsGet(k);try{const r=await api(`/api/sched/${k}${c&&!force?'?rev='+c.rev:''}`);if(r.same)return c;GS[k]={key:k,rev:r.rev,at:r.at,by:r.by,items:r.items||[],can:!!r.can,draft:r.draft||null,t:Date.now()};store.set('gs_'+k,GS[k]);return GS[k]}catch{return c}}
function scGrpHas(){const g=myGrp(),d=g&&gsGet(g.id);return !!(d&&d.items&&d.items.length)}
/* какие пары группы человеку нужны: предмет в «Моих предметах», своя подгруппа, свой курс по выбору */
/* предмет пары: по sid, а у старых пар без sid — по названию из каталога */
var SC_SID={};const scSid=x=>x.sid||(x.title in SC_SID?SC_SID[x.title]:(SC_SID[x.title]=(SUBJECTS.find(s=>!s.vuc&&(norm(s.name)===norm(x.title)||norm(s._nm0||'')===norm(x.title)))||{}).id||''));
const scKey=x=>scSid(x)||x.title.toLowerCase();
function scWanted(x,fav,sgp,pick){const sid=scSid(x);return (!sid||fav.has(sid))&&(!x.sg||sgp[scKey(x)]===x.sg)&&(!x.el||sid||pick[x.el]===x.title)}
const SC_OVK=['title','time','end','room','kind','note','color','day','date'];
function scMissing(){const g=myGrp(),d=g&&gsGet(g.id);if(!d||!d.items)return [];const fav=new Set(S.fav||[]),m=new Map();d.items.forEach(x=>{const sid=scSid(x);if(sid&&!fav.has(sid)&&!m.has(sid))m.set(sid,(byId(sid)||{}).name||x.title)});return [...m].map(([sid,name])=>({sid,name}))}
function scSgNeed(){const g=myGrp(),d=g&&gsGet(g.id);if(!d||!d.items)return [];const fav=new Set(S.fav||[]),sgp=store.get('schSg',{}),m={};
 d.items.forEach(x=>{const sid=scSid(x);if(!x.sg||(sid&&!fav.has(sid)))return;const k=scKey(x);(m[k]=m[k]||{k,title:sid?((byId(sid)||{}).name||x.title):x.title,opts:{}});const o=m[k].opts[x.sg]=m[k].opts[x.sg]||new Set();if(x.who)o.add(x.who)});
 return Object.values(m).map(e=>({...e,opts:Object.entries(e.opts).map(([sg,w])=>({sg,who:[...w].join(', ')})).sort((a,b)=>a.sg.localeCompare(b.sg,'ru',{numeric:true})),cur:sgp[e.k]||''}))}
/* всё, что у человека в этот день: поток + свои пары */
function scItems(ds){const wd=parseD(ds).getDay();if(!wd)return [];const g=myGrp(),d=g?gsGet(g.id):null,hide=new Set(store.get('schHide',[])),pick=store.get('schPick',{}),sgp=store.get('schSg',{}),ov=store.get('schOv',{}),par=wkPar(ds),fav=new Set(S.fav||[]);
 const on=x=>x.date?x.date===ds:+x.day===wd&&(!x.from||x.from<=ds)&&(!x.until||ds<=x.until)&&(!x.wk||x.wk===par)&&!(x.skip||[]).includes(ds);
 const a=d&&d.items?d.items.filter(x=>scWanted(x,fav,sgp,pick)&&!hide.has(x.title.toLowerCase())).map(x=>{const o=ov[x.id]||{};if(o.hide)return null;const r={...x,grp:1,ovr:SC_OVK.some(k=>o[k]!==undefined&&k!=='note'&&k!=='color')?1:0};SC_OVK.forEach(k=>{if(o[k]!==undefined&&o[k]!=='')r[k]=o[k]});return r}).filter(x=>x&&on(x)):[];
 const b=(S.sched||[]).filter(on).map(x=>({...x,own:1}));
 return [...a,...b].sort((x,y)=>x.time<y.time?-1:x.time>y.time?1:0)}
function scElectives(){const g=myGrp(),d=g&&gsGet(g.id);if(!d||!d.items)return [];const m={};d.items.forEach(x=>{if(!x.el||scSid(x))return;(m[x.el]=m[x.el]||new Set()).add(x.title)});return Object.entries(m).map(([el,t])=>({el,opts:[...t]}))}
/* цвета */
var SC_COLORS=['#EF7E44','#E05A5A','#D6487E','#8E5CC2','#4F7FD9','#3FA2C4','#3C9D6B','#8AA33B','#D9A33A','#8A7F76'];
function scHash(s){let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)}
const scColor=x=>x.color||(schedVuc(x)?'#5E6B3A':SC_COLORS[scHash(x.title)%(SC_COLORS.length-1)]);
/* что считается сдачей: экзамен, зачёт, контрольная, тест, пересдача */
const SX_R=/^(экзамен|зач[её]т|контрольн|тест|пересдач)/i;
const SC_KINDS=['Лекция','Семинар','Практика','Английский','Курс по выбору','Консультация','Контрольная','Тест','Экзамен','Зачёт','Пересдача','Собрание','Другое'];
