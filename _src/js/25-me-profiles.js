/* ===================== v16: работа параллельной сессии (блокнот, профили, расписание по датам) — перенесено из собранного сайта ===================== */

/* ---------- расписание: свой выпадающий список предметов (datalist на телефонах почти не работает) ---------- */
const SC={i:-1,list:[]};
function scMatch(q){q=norm(q.trim());let V=[];try{V=VSUBJ.filter(s=>!S.fav.includes(s.id))}catch{}const all=[...myFav(),...SUBJECTS.filter(s=>!S.fav.includes(s.id)),...V];if(!q)return myFav().slice(0,8);
 const hit=all.map(s=>{const n=norm(s.name),a=norm(s.alias||'');const w=n.split(/[\s()«»,.-]+/);const sc=n.startsWith(q)?0:w.some(x=>x.startsWith(q))?1:n.includes(q)?2:a.split(/\s+/).some(x=>x.startsWith(q))?3:-1;return[sc,s]}).filter(x=>x[0]>=0);
 return hit.sort((a,b)=>a[0]-b[0]).slice(0,8).map(x=>x[1])}
function scDraw(inp){const box=inp.parentElement.querySelector('.sc-sug');if(!box)return;SC.list=scMatch(inp.value);SC.i=-1;
 if(!SC.list.length||(SC.list.length===1&&norm(SC.list[0].name)===norm(inp.value.trim()))){box.hidden=true;inp.setAttribute('aria-expanded','false');return}
 const q=norm(inp.value.trim());box.innerHTML=SC.list.map((s,k)=>{const n=esc(s.name),j=q?norm(s.name).indexOf(q):-1;const lbl=j>=0?n.slice(0,j)+'<b>'+n.slice(j,j+q.length)+'</b>'+n.slice(j+q.length):n;return `<button type="button" class="sc-o" role="option" id="scO${k}" data-sco="${k}" tabindex="-1"><span>${lbl}</span>${S.fav.includes(s.id)?'<small>мой</small>':''}</button>`}).join('');
 box.hidden=false;inp.setAttribute('aria-expanded','true')}
function scClose(inp){const box=inp&&inp.parentElement.querySelector('.sc-sug');if(box)box.hidden=true;inp&&inp.setAttribute('aria-expanded','false');inp&&inp.removeAttribute('aria-activedescendant')}
function scPick(inp,k){const s=SC.list[k];if(!s)return;inp.value=s.name;scClose(inp);inp.dispatchEvent(new Event('change',{bubbles:true}))}
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-scsubj]'))scDraw(e.target)});
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('[data-scsubj]'))scDraw(e.target)});
document.addEventListener('focusout',e=>{if(e.target.matches&&e.target.matches('[data-scsubj]')){const t=e.target;setTimeout(()=>{if(document.activeElement!==t)scClose(t)},160)}});
document.addEventListener('pointerdown',e=>{const o=e.target.closest('[data-sco]');if(!o)return;e.preventDefault();const inp=o.closest('.sc-cb').querySelector('[data-scsubj]');scPick(inp,+o.dataset.sco)});
document.addEventListener('click',e=>{const o=e.target.closest('[data-sco]');if(!o||e.pointerType)return;const inp=o.closest('.sc-cb').querySelector('[data-scsubj]');scPick(inp,+o.dataset.sco)});
document.addEventListener('keydown',e=>{const inp=e.target;if(!inp.matches||!inp.matches('[data-scsubj]'))return;const box=inp.parentElement.querySelector('.sc-sug');if(!box||box.hidden)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();SC.i=(SC.i+(e.key==='ArrowDown'?1:-1)+SC.list.length)%SC.list.length;$$('.sc-o',box).forEach((b,k)=>b.classList.toggle('on',k===SC.i));inp.setAttribute('aria-activedescendant','scO'+SC.i);const b=$('#scO'+SC.i);b&&b.scrollIntoView({block:'nearest'})}
 else if(e.key==='Enter'&&SC.i>=0){e.preventDefault();scPick(inp,SC.i)}else if(e.key==='Escape'){scClose(inp)}});

/* ================= Публичные профили: другие студенты видят аватар, обложку, статус и «Обо мне» =================
   Профиль уже сохраняется на сервере вместе с личными данными (ключ profile в /api/me/data).
   Сервер отдаёт только публичные поля: GET /api/profiles?logins=a,b и GET /api/profile/:login.
   Пока сервер не обновлён (в /api/health нет profiles:true), сайт ничего не запрашивает и честно пишет об этом. */
const PF={c:{},q:null,no:new Set()};
const pfOn=()=>API_ON&&apiTok()&&window.API_H&&API_H.profiles;
const PF_KEYS=['nick','st','bio','grp','acc','fr','ban','banP','banY','av','chsh'];
const pfSafe=x=>{if(!x||typeof x!=='object')return null;const o={};PF_KEYS.forEach(k=>{if(x[k]!==undefined&&x[k]!==null)o[k]=x[k]});
 ['av','ban'].forEach(k=>{const u=String(o[k]||'');if(u&&!(u.startsWith(API+'/')||u.startsWith('/api/')))o[k]='';else if(u.startsWith('/api/'))o[k]=API+u});
 o.nick=String(o.nick||'').slice(0,32);o.st=String(o.st||'').slice(0,60);o.bio=String(o.bio||'').slice(0,190);o.grp=String(o.grp||'').slice(0,24);return o};
async function pfFetch(logins){logins=[...new Set((logins||[]).filter(l=>l&&!(l in PF.c)))];if(!logins.length)return;await API_READY;if(!pfOn()){logins.forEach(l=>PF.c[l]=null);return}
 try{const r=await api('/api/profiles?logins='+encodeURIComponent(logins.slice(0,50).join(',')));const m=r.profiles||{};logins.forEach(l=>{PF.c[l]=m[l]?pfSafe(m[l]):null});(r.gone||[]).forEach(l=>PF.no.add(l))}catch{logins.forEach(l=>PF.c[l]=null)}}
const pfOf=l=>l===S.myLogin?S.prof:(PF.c[l]||null);
const pfName=l=>{const p=pfOf(l);return p&&(p.nick||'').trim()||l};
const pfChip=(l,cl='')=>{const p=pfOf(l)||{};return `<a class="pf-chip ${cl}" href="/u/${encodeURIComponent(l)}" title="Профиль ${esc(l)}">${mpAva({...p,nick:pfName(l)},'t')}<span>${esc(pfName(l))}</span></a>`};
/* карточка чужого профиля: те же детали, что видит владелец */
function pfCard(l,p){const acc=mpAcc(p);return `<article class="mp-card" style="--acc:${acc}">${mpBanner(p)}<div class="mp-cb">${mpAva({...p,nick:pfName(l)})}${p.st?`<p class="mp-st"><span>${esc(p.st)}</span></p>`:''}<h3>${esc(pfName(l))}</h3><p class="mp-sub">@${esc(l)}${p.grp?' · '+esc(p.grp):''}</p>${p.bio?`<div class="mp-bio"><b>Обо мне</b><p>${esc(p.bio)}</p></div>`:''}</div></article>`}
R.u=(p,login)=>{login=decodeURIComponent(login||'').trim();if(!login)return R.notfound();
 const me=S.myLogin&&login===S.myLogin;
 const head=`<div class="phead cb-h"><div><h1 tabindex="-1">${me?'Мой профиль':'Профиль студента'}</h1><p class="d">${me?'Так тебя видят другие студенты':'@'+esc(login)}</p></div>${me?'<a class="btn btn-o btn-sm" href="/account?tab=prof">Оформить профиль</a>':`<a class="btn btn-o btn-sm" href="/chats?to=${encodeURIComponent(login)}">Написать</a>`}</div>`;
 return{title:`${me?mpName():login}: ${D.brand}`,html:`<div class="wrap pf-page">${head}<div class="pf-one" id="pfOne">${me?mpCard(S.prof):'<p class="muted">Загружаем профиль…</p>'}</div></div>`,
  after:async()=>{if(me)return;await pfFetch([login]);const b=$('#pfOne');if(!b)return;const x=PF.c[login];if(!x&&PF.no.has(login)){$('#main').innerHTML=nicePage('404','Такого студента нет','Возможно, в нике опечатка или аккаунт удалён.','<a class="btn btn-o" href="/chats">К сообщениям</a><a class="btn btn-oo" href="/">На главную</a>');return}
   b.innerHTML=x?pfCard(login,x):`<div class="card pad pf-none">${mpAva({nick:login})}<div><h3>@${esc(login)}</h3><p class="muted">${pfOn()?'Этот студент ещё не оформил профиль.':'Профили других студентов появятся, когда обновится сервер сайта.'}</p></div></div>`}}};
/* команда проекта: аватары участников */
const pfTeam=()=>{/* список «Сроки» оформлен так же (.ms-l), имён в нём нет */const ul=$('.ws-tl:not(.ms-l)');if(!ul||!WS||!WS.p)return;const ls=WS.p.members.map(m=>m.login);const draw=()=>$$('.ws-tl:not(.ms-l) li').forEach((li,k)=>{const l=ls[k],b=$('b',li);if(!l||!b||li.querySelector('.pf-chip'))return;b.outerHTML=`<b>${pfChip(l)}</b>`});draw();pfFetch(ls).then(draw)};
const _routePF=route;route=function(){_routePF();try{if(/^\/project\//.test(location.pathname))setTimeout(pfTeam,600)}catch{}};

/* ===== Военка во всём кабинете: «Мои предметы», расписание по пятницам, сроки, блокнот ===== */
PERSONAL.add('vucOn');
const vucOn=()=>{const v=store.get('vucOn',null);return v===null?S.fav.some(id=>String(id).startsWith('vuc-')):!!v};
/* у ВКС день позже: построение в 8:40, занятия примерно до 17:00 */
const vucT=()=>store.get('vucBr','rhbz')==='vks'?['08:40','17:00']:['08:20','15:30'],vucT8=()=>vucT()[0].slice(1);
/* пятница военки в личном расписании: тема и аудитория на ближайшую пятницу из расписания старшины */
function vucFri(fd){try{if(!S.auth||!vucOn())return [];const f=fd||nextFri(),r=(vsRows()||[]).find(x=>x[0]===f);
 return [{id:'vuc-fri',day:5,time:vucT()[0],end:vucT()[1],title:'Военная кафедра',href:'/vuc',kind:r?r[1]+(r[2]?' · '+r[2]:''):'Учебный день: построение '+vucT8(),room:'',ro:true,vuc:1}]}catch{return []}}
/* итоговые занятия и нормативы военки — в ближайших сроках */
const vucDl=()=>{try{if(!vucOn())return [];return (vsRows()||[]).filter(x=>/сдач|зач[её]т|экзамен|норматив|контрольн|итогов/i.test(x[1])).map(x=>({t:x[1],d:x[0],tm:vucT()[0],vuc:1,s:{id:null,name:'Военная кафедра'}}))}catch{return []}};
/* переключатель в «Расписании» */
const _schedHtmlV=schedHtml;schedHtml=function(){const h=_schedHtmlV.apply(this,arguments),on=vucOn();
 return h+`<section class="card pad sc-vuc"><label class="sc-vt"><input type="checkbox" data-vucon ${on?'checked':''}><span><b>Я учусь на военной кафедре</b><small class="muted">По пятницам в расписании появится учебный день ${vucT8()}–${vucT()[1]} с темой занятия и аудиторией, а итоговые занятия и нормативы — в сроках.</small></span></label>${on?`<a class="link small" href="/vuc">Расписание пятниц и чек-лист</a>`:''}</section>`};
document.addEventListener('change',e=>{if(!e.target.matches||!e.target.matches('[data-vucon]'))return;store.set('vucOn',e.target.checked);toast(e.target.checked?'Пятницы военки добавлены в расписание':'Пятницы военки убраны из расписания');rerender()});
/* ===== Кабинет на компьютере: рабочее пространство в духе Obsidian, в стилистике сайта (пиксельные значки на узорах). На телефоне всё как было ===== */
const OW_MQ=matchMedia('(min-width:1100px)'),NB_LVL=750,NB_JS='/nb.5e3742.js';
/* пиксельные значки разделов 12×12, как эмблемы на карточках предметов */
Object.assign(PX,{warn:['.....##.....','.....##.....','....####....','....#..#....','...##..##...','...##..##...','..###..###..','..########..','.####..####.','.####..####.','############','............'],no:['............','.##......##.','.###....###.','..###..###..','...######...','....####....','....####....','...######...','..###..###..','.###....###.','.##......##.','............'],excl:['.....##.....','....####....','....####....','....####....','....####....','.....##.....','.....##.....','............','.....##.....','....####....','.....##.....','............'],bulb:['....####....','...#....#...','..#......#..','..#......#..','..#......#..','...#....#...','....#..#....','....####....','............','....####....','.....##.....','............'],ylike:['............','......#.....','.....##.....','....###.....','##..######..','##.#######..','##.#######..','##.######...','##.######...','##..####....','............','............']});
Object.assign(PX,{anon:['............','...######...','...######...','..########..','############','............','.####..####.','.##########.','.####..####.','..##....##..','............','............'],star:['.....##.....','.....##.....','....####....','############','.##########.','..########..','...######...','..########..','..###..###..','.##......##.','............','............'],clip:['......###...','.....#...#..','....#..#..#.','...#..#.#.#.','..#..#..#.#.','.#..#..#..#.','.#.#..#..#..','.#.#.#..#...','.#..#..#....','..#...#.....','...###......','............'],box:['............','.##########.','.#........#.','.#........#.','.#......#.#.','.#.....##.#.','.#.#..##..#.','.#.####...#.','.#..##....#.','.#........#.','.##########.','............'],ok:['............','..........#.','.........##.','........##..','.......##...','.#....##....','.##..##.....','..####......','...##.......','............','............','............'],pin:['...######...','....####....','....####....','....####....','...######...','..########..','..########..','.....##.....','.....##.....','.....##.....','.....##.....','............'],mil:['............','....####....','...######...','..########..','.####..####.','.###.##.###.','############','############','..#......#..','..#......#..','...######...','............'],diam:['............','.....##.....','....####....','...######...','..########..','.##########.','.##########.','..########..','...######...','....####....','.....##.....','............'],quote:['............','.###...###..','.###...###..','.###...###..','.###...###..','..##....##..','..#.....#...','.#.....#....','............','............','............','............'],bell:['.....##.....','....####....','...######...','..########..','..########..','..########..','..########..','.##########.','############','............','....####....','.....##.....'],eraser:['............','......####..','.....#....#.','....#.....#.','...#.....#..','..###...#...','.#####.#....','.######.....','..####......','............','.##########.','............']});
Object.assign(PX,{
 c_over:['.....##.....','....####....','...######...','..########..','.##########.','############','.##########.','.##########.','.####..####.','.####..####.','.####..####.','.####..####.'],
 c_prof:['....####....','...######...','..########..','..##.##.##..','..########..','...##..##...','....####....','............','..########..','.##########.','############','############'],
 c_sched:['..#......#..','############','############','#..........#','#.##.##.##.#','#.##.##.##.#','#..........#','#.##.##.##.#','#.##.##.##.#','#..........#','############','............'],
 c_games:['............','............','..########..','.##########.','##.###..#.##','#...##.#.###','##.###..#.##','############','####....####','###......###','.#........#.','............'],c_study:['....####....','.....##.....','...######...','..########..','.####..####.','.####..####.','.####..####.','.####...###.','.#########..','..########..','...######...','............'],
 c_dl:['....####....','..########..','.####..####.','.####..####.','#####..#####','#####..#####','#####.....##','############','.##########.','.##########.','..########..','....####....'],
 c_proj:['.###.###.###','.###.###.###','.###.###.###','.###.###.###','.###.###.###','.###.###....','.###.###....','.###.###....','.###........','.###........','.###........','............'],
 c_nb:['.#########..','.#########..','##.......##.','.#########..','##.......##.','.#########..','##.....####.','.#########..','.#########..','##.......##.','.#########..','............'],
 c_cards:['....########','....########','########.###','########.###','##....##.###','##....##.###','##....##.###','########.###','########.###','########....','########....','............'],
 c_set:['.....##.....','.##.####.##.','.##########.','..###..###..','.###....###.','####....####','####....####','.###....###.','..###..###..','.##########.','.##.####.##.','.....##.....'],
 c_adm:['.##########.','############','############','############','#########.##','########..##','##.####..###','.##..#..###.','.###...####.','..###.####..','...######...','.....##.....']});
const OW_BG={help:'violet',games:'teal',study:'maroon',md:'orange',over:'orange',prof:'violet',subj:'blue',sched:'teal',dl:'maroon',chats:'violet',proj:'mustard',nb:'orange',cards:'blue',contrib:'mustard',set:'teal',adm:'maroon'};
const OW_PX={help:'talk',games:'c_games',study:'c_study',md:'c_md',over:'c_over',prof:'c_prof',subj:'open',sched:'c_sched',dl:'c_dl',chats:'talk',proj:'c_proj',nb:'c_nb',cards:'c_cards',contrib:'coin',set:'c_set',adm:'c_adm'};
const owIc=(k,cl='')=>`<span class="ow-ic bg-${OW_BG[k]||'orange'} ${cl}" aria-hidden="true">${emblem(OW_PX[k]||'c_over')}</span>`;
const OW_TABS=[['over','Обзор','/account'],['prof','Профиль','/account?tab=prof'],['subj','Мои предметы','/account?tab=subj'],['sched','Расписание','/account?tab=sched'],['study','Учёба','/account?tab=study'],['dl','Дедлайны','/account?tab=dl'],['md','Moodle','/moodle'],['chats','Сообщения','/chats'],['proj','Проекты','/projects'],['nb','Блокнот','/account?tab=nb'],['cards','Коллекция','/account?tab=cards'],['contrib','Мой вклад','/contrib'],['set','Настройки','/account?tab=set']];
/* недавние страницы — хранятся только в браузере */
/* свои проекты с сервера (без демо): для счётчика в кабинете и дерева слева */
let WS_LIST=null;
const myProj=()=>{if(!WS_LIST){const c=store.get('ws_list',null);if(c&&c.u===wScope()&&Array.isArray(c.l))WS_LIST=c.l}return WS_LIST&&WS_LIST.filter(x=>!x.ex&&!/^Экзамен: /.test(x.name))||(typeof visible==='function'?visible():[]).filter(x=>x.id!=='demo'&&!x.demo)};
API_READY.then(ok=>{if(!ok||!S.auth||!apiTok())return;api('/api/projects').then(r=>{pjKeep(r.projects);WS_LIST=(r.projects||[]).map(x=>({ex:x.exam,id:x.id,name:x.name,done:!!x.done,n:x.tasks||0,dn:x.tasksDone||0,at:x.deadline||0,lead:x.role==='lead'}));store.set('ws_list',{u:wScope(),l:WS_LIST})}).catch(()=>{})});
let OW_FOLD=store.get('ws_fold',{}),OW_REC=store.get('ws_recent',[]),owLastKey='',owMdT=0;
function owTrack(){const k=LOC.hash||'/';if(k===owLastKey)return;owLastKey=k;
 const p=location.pathname;if(/^\/(subject|teacher|project|vp)\//.test(p)){const t=(document.title||'').split(':')[0].trim();if(t&&!/—\s*latisha|^Проект$/i.test(t)){OW_REC=[{h:p,t,k:p.split('/')[1]},...OW_REC.filter(x=>x.h!==p)].slice(0,8);store.set('ws_recent',OW_REC)}}}
/* недавние: имя проекта подставляется после загрузки, удалённый или недоступный проект убирается */
function owRecSet(h,t){const i=OW_REC.findIndex(x=>x.h===h);if(t){const r={h,t,k:h.split('/')[1]};if(i>=0)OW_REC[i]=r;else OW_REC=[r,...OW_REC].slice(0,8)}else if(i>=0)OW_REC.splice(i,1);else return;store.set('ws_recent',OW_REC);if(WS_LIST&&!t){WS_LIST=WS_LIST.filter(x=>'/project/'+x.id!==h);store.set('ws_list',{u:wScope(),l:WS_LIST})}}
/* сроки: все события Moodle (даже по предметам не из избранного) + свои сроки */
/* отметка срока: дата — сдано, «x»+дата — не моё */
const dlNo=k=>String(S.dlDone[k]||'')[0]==='x';
function dlSet(k,v){if(v)S.dlDone[k]=(v==='x'?'x':'')+T0;else delete S.dlDone[k];for(const z in S.dlDone)if(String(S.dlDone[z]).replace('x','')<addD(T0,-120))delete S.dlDone[z];saveK('dlDone')}
const owDl=all=>{const md=(S.moodle&&S.moodle.events||[]).map(e=>{const l=mdLocal(e.at),s=mdSubj(e.course),key=`${e.id||e.title}|${e.at}`;return{t:e.title,at:e.at,d:l.d,tm:l.t,md:1,key,dn:!!S.dlDone[key],no:dlNo(key),href:mdEvHref(e),s:s||{id:null,name:e.course||'Moodle'}}});
 const own=Object.entries(S.dl||{}).flatMap(([sid,L])=>{const s=sid==='_'?{id:null,name:''}:byId(sid)||{id:null,name:''};return (Array.isArray(L)?L:[]).map((x,k)=>({...x,own:1,sid,k,s}))});return [...md,...own,...vucDl()].filter(x=>all||!x.dn).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.tm||'')<(b.tm||'')?-1:1)};
/* сроки проектов: держим последний список, чтобы главная знала их сразу */
const pjKeep=L=>store.set('pjDl',{u:wScope(),l:(L||[]).map(p=>({id:p.id,name:p.name,done:p.done,deadline:p.deadline,next:p.next,...(p.exam?{ex:1,xs:p.xs||''}:{})}))});
const pjDl=()=>(x=>x&&x.u===wScope()?x.l:[])(store.get('pjDl',null)).filter(p=>!p.done).flatMap(p=>[...(p.next&&p.next.at?[[p.next.t,p.next.at]]:[]),...(p.deadline?[[p.ex?'Экзамен':'Сдача проекта',p.deadline]]:[])].map(([t,at])=>{const l=mdLocal(at),key='p:'+p.id+'|'+at;return{src:'pj',key,dn:!!S.dlDone[key],no:dlNo(key),xs:t==='Экзамен'&&p.ex?p.xs:'',t,at,d:l.d,tm:l.t==='23:59'?'':l.t,s:{id:null,name:p.name},href:p.ex?'/account?tab=study&v=ses':'/project/'+p.id}}));
const owTier=()=>tierBy(S.tier);
const nbOpen=()=>!!S.admin||!!(S.auth&&(S.tier||0)>=NB_LVL); /* блокнот входит в тариф «Максимум» */
const pl=(n,a,b,c)=>{n=Math.abs(n)%100;const m=n%10;return n>10&&n<20?c:m>1&&m<5?b:m===1?a:c};

/* ================= Профиль: аватар (фото или GIF), украшение, обложка, цвет, статус ================= */
PERSONAL.add('profile');
S.prof=store.get('profile',null)||{};
const _wlpPF=wLoadPersonal;wLoadPersonal=function(){_wlpPF.apply(this,arguments);S.prof=store.get('profile',null)||{}};
const MP_ACC=['#EF7E44','#D9534F','#A84D55','#C99A1E','#3BA55C','#527874','#4FA3D6','#7C5CC4','#C2549B','#313135'];
const MP_FR=[['none','Без украшения'],['ring','Кольцо'],['pixel','Пиксельная рамка'],['lat','Латиша выглядывает'],['ste','Степан выглядывает'],['crown','Корона']];
const MP_BAN=[['mount','Горы на закате'],['orange','Оранжевый узор'],['blue','Синий узор'],['teal','Бирюзовый узор'],['maroon','Бордовый узор'],['mustard','Горчичный узор'],['violet','Фиолетовый узор'],['acc','Цвет профиля']];
const mpAcc=p=>/^#[0-9a-f]{6}$/i.test((p||S.prof).acc||'')?(p||S.prof).acc:'#EF7E44';
const mpName=()=>(S.prof.nick||'').trim()||whoAmI();
const mpSave=()=>{store.set('profile',S.prof);mpHeader()};
const mpUrl=u=>/^(https?:|data:image\/|\/)/.test(u||'')?String(u).replace(/["'()\\\s]/g,m=>encodeURIComponent(m)):'';
const OW_BANNER=`<svg class="mp-svg" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="owSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8D9C6"/><stop offset=".55" stop-color="#F2B39B"/><stop offset="1" stop-color="#D99AAE"/></linearGradient><linearGradient id="owMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF" stop-opacity="0"/><stop offset="1" stop-color="#FFF" stop-opacity=".55"/></linearGradient></defs><rect width="1200" height="220" fill="url(#owSky)"/><circle cx="864" cy="92" r="26" fill="#FFF1E4" opacity=".9"/><path d="M0 150 L120 112 L210 132 L330 84 L420 118 L520 96 L600 70 L640 82 L720 110 L820 92 L930 120 L1040 88 L1120 108 L1200 96 V220 H0Z" fill="#C88AA0" opacity=".75"/><rect y="120" width="1200" height="60" fill="url(#owMist)"/><path d="M0 172 L90 150 L190 162 L300 128 L380 150 L470 138 L560 160 L680 130 L790 156 L900 140 L1010 162 L1110 138 L1200 150 V220 H0Z" fill="#A76786"/><rect y="150" width="1200" height="50" fill="url(#owMist)" opacity=".7"/><path d="M0 196 L120 176 L240 190 L360 168 L480 188 L620 172 L760 194 L880 176 L1000 192 L1120 178 L1200 186 V220 H0Z" fill="#7F4C6C"/></svg>`;
function mpBanner(p,cl=''){p=p||S.prof;const u=mpUrl(p.ban),pos=Math.max(0,Math.min(100,+p.banY||50));
 if(u)return `<div class="mp-ban ${cl}" style="background-image:url(&quot;${esc(u)}&quot;);background-position:50% ${pos}%"></div>`;
 const k=p.banP||'mount';if(k==='mount')return `<div class="mp-ban ${cl}">${OW_BANNER}</div>`;
 if(k==='acc')return `<div class="mp-ban ${cl}" style="background:linear-gradient(135deg,${mpAcc(p)},color-mix(in srgb,${mpAcc(p)} 45%,#313135))"></div>`;
 return `<div class="mp-ban bg-${esc(k)} ${cl}"></div>`}
const MP_CROWN=(()=>{const g=['...#..#..#...','..###.##.###..','..###.##.###..','.############.','.##.#.##.#.##.','.############.'];let r='';g.forEach((l,y)=>[...l].forEach((c,x)=>{if(c==='#')r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`}));return `<svg class="mp-crown" viewBox="0 0 14 6" fill="#F2C14E" aria-hidden="true">${r}</svg>`})();
function mpAva(p,cl=''){p=p||S.prof;const u=mpUrl(p.av),fr=MP_FR.some(f=>f[0]===p.fr)?p.fr:'none',ini=esc(((p.nick||'').trim()||whoAmI()||'?').slice(0,1).toUpperCase());
 const deco=fr==='lat'?`<img loading="lazy" decoding="async" class="mp-peek" src="/img/lat_peek4.c4e382.webp" alt="">`:fr==='ste'?`<img loading="lazy" decoding="async" class="mp-peek" src="/img/ste_peek4.e4f52c.webp" alt="">`:fr==='crown'?MP_CROWN:'';
 return `<span class="mp-ava fr-${fr} ${cl}" style="--acc:${mpAcc(p)}"><span class="mp-in">${u?`<img loading="lazy" decoding="async" src="${esc(u)}" alt="">`:`<b>${ini}</b>`}</span>${deco}</span>`}
function mpCard(p,{edit}={}){p=p||S.prof;const t=owTier(),acc=mpAcc(p);
 return `<article class="mp-card" style="--acc:${acc}">${mpBanner(p)}<div class="mp-cb">${mpAva(p)}${p.st?`<p class="mp-st"><span>${esc(p.st)}</span></p>`:''}<h3>${esc((p.nick||'').trim()||whoAmI())}</h3><p class="mp-sub">${S.myLogin?'@'+esc(S.myLogin):''}${p.grp?`${S.myLogin?' · ':''}${esc(p.grp)}`:''}</p>
 <div class="mp-tags">${S.admin?'<span class="mp-tag">Администратор</span>':''}${t?`<span class="mp-tag">${esc(t.name)}</span>`:''}${(S.props||[]).filter(x=>x.status==='ok'||x.status==='approved').length?'<span class="mp-tag">Автор правок</span>':''}</div>
 ${p.bio?`<div class="mp-bio"><b>Обо мне</b><p>${esc(p.bio)}</p></div>`:''}${edit?`<a class="btn btn-o btn-sm mp-edit" href="/account?tab=prof">Оформить профиль</a>`:''}</div></article>`}
/* аватар в шапке и в углу кабинета */
function mpHeader(){const b=$('.hdr .cab-b');if(!b)return;const u=S.auth&&mpUrl(S.prof.av);b.classList.toggle('has-av',!!u);if(u)b.style.setProperty('--av',`url("${u}")`);else b.style.removeProperty('--av')}
/* загрузка картинок: фото сжимаем, GIF оставляем как есть, чтобы не пропала анимация */
async function mpShrink(file,maxW,maxH){const img=await createImageBitmap(file);const k=Math.min(1,maxW/img.width,maxH/img.height),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/webp',.86));return new File([b],(file.name.replace(/\.[^.]+$/,'')||'photo')+'.webp',{type:'image/webp'})}
async function mpUpload(file,kind){if(!file)return null;if(!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)){toast('Подойдёт PNG, JPG, WebP или GIF');return null}
 const gif=file.type==='image/gif';if(gif&&file.size>8*1048576){toast('GIF больше 8 МБ. Сожми его, например, на ezgif.com');return null}
 if(!gif&&file.size>25*1048576){toast('Фото больше 25 МБ');return null}
 try{const f=gif?file:await imgCrop(file,kind==='av'?{w:1,h:1,out:[512,512],title:'Аватар',hint:'Двигай фото и меняй масштаб, чтобы лицо было по центру.',round:true}:{w:16,h:7,out:[1600,700],title:'Обложка',hint:'Двигай фото и меняй масштаб — в рамке то, что будет на обложке.'});if(!f)return null;const r=await WB.upload(f);return r&&r.url}catch(e){toast(e.message||'Не получилось загрузить');return null}}
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset||t.dataset.mpup===undefined||!t.files||!t.files.length)return;const kind=t.dataset.mpup,f=t.files[0];t.value='';mpPut(f,kind,t.closest('label'))});
/* аватар и обложка: файл, перетаскивание или Ctrl+V → кадрирование → загрузка */
async function mpPut(f,kind,lab){
 lab&&lab.classList.add('busy');const u=await mpUpload(f,kind);lab&&lab.classList.remove('busy');if(!u)return;
 S.prof[kind]=u;if(mpOnPage()){toast((kind==='av'?'Аватар':'Обложка')+' загружен'+(kind==='av'?'':'а')+' — не забудь сохранить');mpRedraw();mpBar();return}mpSave();toast(kind==='av'?'Аватар обновлён':'Обложка обновлена');mpRedraw()}
const mpImg=dt=>[...((dt&&dt.files)||[])].find(f=>/^image\//.test(f.type));
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('[data-mpzone]');if(!z)return;e.preventDefault();z.classList.add('mp-over')});
document.addEventListener('dragleave',e=>{const z=e.target.closest&&e.target.closest('[data-mpzone]');if(z&&!z.contains(e.relatedTarget))z.classList.remove('mp-over')});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('[data-mpzone]');if(!z)return;e.preventDefault();z.classList.remove('mp-over');const f=mpImg(e.dataTransfer);if(!f){toast('Перетащи картинку: PNG, JPG, WebP или GIF');return}mpPut(f,z.dataset.mpzone)});
document.addEventListener('paste',e=>{if(!mpOnPage())return;const t=e.target;if(t&&(t.tagName==='INPUT'&&t.type!=='file'||t.tagName==='TEXTAREA'))return;const f=[...((e.clipboardData&&e.clipboardData.items)||[])].map(i=>i.kind==='file'&&i.getAsFile()).find(x=>x&&/^image\//.test(x.type));if(!f)return;e.preventDefault();
 const z=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('[data-mpzone]');if(z)return mpPut(f,z.dataset.mpzone);
 const bg=document.createElement('div');bg.className='nbs-bg';bg.innerHTML='<div class="nbs" role="dialog" aria-modal="true" aria-label="Куда поставить картинку"><h2>Куда поставить картинку?</h2><div class="row" style="gap:8px"><button type="button" class="btn btn-o" data-k="av">Аватар</button><button type="button" class="btn btn-o" data-k="ban">Обложка</button><button type="button" class="btn btn-oo" data-k="">Отмена</button></div></div>';document.body.append(bg);$('button',bg).focus();
 bg.addEventListener('click',ev=>{const b=ev.target.closest('[data-k]');if(ev.target!==bg&&!b)return;bg.remove();if(b&&b.dataset.k)mpPut(f,b.dataset.k)})});
function mpRedraw(){if(/^\/account\/?\?tab=prof/.test(LOC.hash)){const pv=$('#mpPrev');if(pv)pv.innerHTML=mpCard();/* форма: аватар, украшения и обложка тоже берут новую картинку, текст в полях не трогаем */const f=$('#mpF');if(f){const t=document.createElement('template');t.innerHTML=mpForm();const N=$$('.mp-s',t.content);$$('.mp-s',f).slice(0,2).forEach((x,i)=>x.replaceWith(N[i]));mpSync(f)}}else rerender()}

/* ---------- левая панель: дерево разделов ---------- */
function owTree(cur){const mc=myCut(),fav=mc.cur,dlN=owDl().filter(x=>x.d>=T0).length,un=typeof DM==='object'&&DM.unread||0,pr=myProj();
 const dot=s=>`<i class="ow-dot bg-${(KIND[kindOf(s)]||[])[1]||'orange'}"></i>`;
 const kid=(h,l,act,lead)=>`<a class="ow-k ${act?'on':''}" href="${h}">${lead}<span>${esc(l)}</span></a>`;
 const row=([k,l,h])=>{const on=k===cur;let badge='',kids='';
  if(k==='dl'&&dlN)badge=`<em>${dlN}</em>`;if(k==='study'){const n=srCount();if(n)badge=`<em>${n}</em>`}if(k==='mail'&&MLS.un)badge=`<em class="hot">${MLS.un>99?'99+':MLS.un}</em>`;if(k==='chats'&&un)badge=`<em class="hot">${un}</em>`;
  if(k==='nb'&&!nbOpen())badge=`<em class="soon" title="В тарифе «Максимум»">${prc('750 ₽','Максимум')}</em>`;
  if(k==='subj'){const at=mc.old.find(s=>location.pathname==='/subject/'+s.id);kids=[...fav.slice(0,12),...(at?[at]:[])].map(s=>kid(`/subject/${s.id}`,s.name,location.pathname==='/subject/'+s.id,dot(s))).join('')}
  if(k==='proj'&&pr.length)kids=pr.slice(0,8).map(x=>kid(`/project/${x.id}`,x.name||'Проект',location.pathname==='/project/'+x.id,'<i class="ow-dot bg-mustard"></i>')).join('');
  if(k==='nb'&&nbOpen()&&cur==='nb')kids=nbTreeKids();
  const head=`<a class="ow-i ${on?'on':''}" href="${h}" ${on?'aria-current="page"':''}>${owIc(k)}<span>${l}</span>${badge}</a>`;
  const open=OW_FOLD[k]!==undefined?OW_FOLD[k]:(on||kids.includes('ow-k on')||k==='subj'||k==='nb');
  return kids?`<div class="ow-f ${open?'open':''}"><button type="button" class="ow-tg" data-owfold="${k}" aria-expanded="${open}" aria-label="${open?'Свернуть':'Развернуть'}: ${l}"><span class="ow-chev" aria-hidden="true"></span></button>${head}<div class="ow-kids">${kids}</div></div>`:`<div class="ow-f">${head}</div>`};
 const adm=S.admin?`<p class="ow-cap">Модерация</p>${ADM_TABS.map(([k,l,h])=>`<div class="ow-f"><a class="ow-i" href="${h}">${owIc('adm')}<span>${l}</span><em data-cnt="${k}" hidden></em></a></div>`).join('')}`:'';
 const rec=OW_REC.length?`<div class="ow-rec"><p class="ow-cap">Недавнее</p>${OW_REC.slice(0,6).map(x=>`<a href="${x.h}"><span>${esc(x.t)}</span><small>${{subject:'предмет',teacher:'преподаватель',project:'проект',vp:'военка'}[x.k]||''}</small></a>`).join('')}</div>`:'';
 return `<aside class="ow-l" aria-label="Разделы кабинета"><div class="ow-bar"><b>Кабинет</b><a class="ow-ib" href="/subjects" title="Каталог предметов" aria-label="Каталог предметов"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></a>${nbOpen()?`<button type="button" class="ow-ib" data-nbnew title="Новая заметка" aria-label="Новая заметка"><b>+</b></button>`:''}</div>
 <nav class="ow-tree">${mlTab(OW_TABS).map(row).join('')}${adm}</nav>${rec}
 ${owMe()}</aside>`}
const owMe=()=>{const t=owTier();return `<a class="ow-me" href="/account?tab=prof" title="Оформить профиль">${mpAva(S.prof,'sm')}<span><b>${esc(mpName())}</b><small>${S.prof.st?esc(S.prof.st):t?esc(t.name):'Без подписки'}</small></span></a>`};

/* ---------- правая панель: профиль и ближайшие сроки ---------- */
function owSoon(){const a=dayDls().slice(0,6);return `<section class="ow-p" id="owSoon"><div class="ow-ph">${owIc('dl','xs')}<b>Ближайшие сроки</b><span class="sp"></span><a class="ow-ib" href="/account?tab=dl">Все</a></div>${a.length?`<ul class="ow-sl">${a.map(x=>{const h=x.href||(x.src==='own'?'/account?tab=dl':''),ext=h&&/^https?:/.test(h),inn=`<b>${esc(x.t)}</b><small>${x.s&&x.s.name?esc(x.s.name)+' · ':''}${fmtD(x.d)}${x.tm?', '+x.tm:''} · ${dlWhen(x.d)}</small>`;return `<li class="${dDiff(T0,x.d)<=2?'hot':''}${h?' lk':''}">${h?`<a href="${esc(h)}"${ext?' target="_blank" rel="noopener"':''}>${inn}</a>`:inn}</li>`}).join('')}</ul>`:`<p class="ow-empty">Впереди сроков нет.${S.moodle&&(S.moodle.on||S.moodle.ws)?'':' Сроки из Moodle появятся, если <a href="/moodle">подключить его</a>.'}</p>`}</section>`}
function owOutline(){if(!NB.api)return '';const hs=NB.api.headings().filter(h=>h.text.trim()),cl=!!store.get('nb_olc',false);return `<section class="ow-p ow-olp ${cl?'cl':''}"><div class="ow-ph"><b>Оглавление</b><span class="sp"></span><button type="button" class="ow-ib" data-olt aria-expanded="${!cl}" title="${cl?'Показать':'Скрыть'} оглавление">${cl?'Показать':'Скрыть'}</button></div>${cl?'':hs.length?`<div class="ow-ol">${hs.map(h=>`<button type="button" class="l${h.level}" data-nbgo="${h.pos}">${esc(h.text)}</button>`).join('')}</div>`:'<p class="ow-empty">Заголовки заметки появятся здесь.</p>'}</section>`}
const owRight=cur=>cur==='nb'?`<aside class="ow-r nb-rail" aria-label="Заметка: оглавление, связи и теги"><div id="nbRail">${nbRail()}</div></aside>`:`<aside class="ow-r" aria-label="Профиль и сроки">${cur!=='over'&&cur!=='prof'?`<div class="ow-p ow-pc">${mpCard(S.prof,{edit:1})}</div>`:''}${owSoon()}</aside>`;

/* ---------- центр «Обзора»: шапка профиля и плитки разделов ---------- */
const OW_DESC={help:'Вопрос, ошибка или идея: ответим здесь и в Telegram',games:'Шахматы, морской бой, судоку и другие',md:'Курсы, файлы, задания и оценки',prof:'Аватар, обложка, статус и цвет',subj:'Предметы, которые ты отметил',sched:'Пары по дням с началом и концом',study:'Карточки на повторение и таймер',dl:'Сроки из Moodle и свои',chats:'Переписка со студентами',proj:'Канбан, Гант, заметки команды',nb:'Свои заметки, фото и конспекты',cards:'Карточки предметов и преподавателей',contrib:'Правки, рубли и переводы',set:'Вход, Telegram, уведомления'};
function owMeta(k){try{if(k==='subj'){const n=myNow().length;return n?`${n} ${pl(n,'предмет','предмета','предметов')}`:''}
 if(k==='sched'){const w=schedWd(),n=w?schedDay(w).length:0;return n?`сегодня ${n} ${pl(n,'пара','пары','пар')}`:''}
 if(k==='dl'){const n=owDl().filter(x=>x.d>=T0).length;return n?`${n} ${pl(n,'срок','срока','сроков')}`:''}
 if(k==='study'){const n=srCount();return n?`повторить ${n}`:''}
 if(k==='chats'){const n=typeof DM==='object'?DM.unread:0;return n?`${n} новых`:''}
 if(k==='proj'){const L=myProj(),a=L.filter(x=>!x.done).length,d=L.length-a;return L.length?[a?`${a} ${pl(a,'активный','активных','активных')}`:'',d?`${d} ${pl(d,'завершён','завершены','завершены')}`:''].filter(Boolean).join(' · '):''}
 if(k==='nb'){if(!nbOpen())return 'в «Максимуме»';const n=NB.list.filter(x=>!nbBlank(x)).length;return `${n} ${pl(n,'заметка','заметки','заметок')}`}}catch{}return ''}
const owTiles=()=>`<div class="ow-tiles">${mlTab(OW_TABS).filter(t=>t[0]!=='over'&&t[0]!=='prof').map(([k,l,h])=>{const m=owMeta(k);return `<a class="ow-tile" href="${h}"><span class="ow-art bg-${OW_BG[k]}">${emblem(OW_PX[k])}${m?`<em>${m}</em>`:''}</span><span class="ow-tb"><b>${l}</b><span>${OW_DESC[k]}</span></span></a>`}).join('')}</div>`;
function owHero(){const t=owTier();return `<div class="mp-hero" style="--acc:${mpAcc()}">${mpBanner(S.prof,'big')}<div class="mp-hact"><label class="btn btn-sm mp-hb">Сменить обложку<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="vh" data-mpup="ban"></label></div><div class="mp-hrow"><label class="mp-hav" title="Сменить аватар">${mpAva(S.prof,'lg')}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="vh" data-mpup="av"><span class="mp-cam" aria-hidden="true">Сменить</span></label></div></div>`}

/* ---------- сборка страницы ---------- */
function owCur(){const a=$('#main .cabnav [aria-current="page"]');if(a){const h=a.getAttribute('href');const m=mlTab(OW_TABS).find(t=>t[2]===h);if(m)return m[0]}const p=LOC.hash||'';if(p.startsWith('/admin'))return 'adm';if(p.startsWith('/project'))return 'proj';return ''}
function owApply(){document.body.classList.remove('ow-on');if(!$('#nbBox')&&!$('#nbGraph')){nbUnmount();NB.docMeta=null;nbFocus(false)}if(!$('#nbBox .cv-root'))document.body.classList.remove('nb-cvpage');
 mpHeader();
 const n0=$('#main .cabnav')||$('#main .cn-grid'),w=n0&&n0.parentElement;if(!w||!w.matches('#main > .wrap')||!S.auth)return;
 if(!OW_MQ.matches){/* телефон и планшет: только шапка профиля на «Обзоре» */const ph=$('.phead',w);if(ph&&/^\/account\/?$/.test(location.pathname)&&!new URLSearchParams(location.search).get('tab')){ph.insertAdjacentHTML('beforebegin',owHero());ph.classList.add('ow-ttl','mp-m');const h=$('h1',ph);if(h)h.textContent=mpName();const d=$('p.d',ph);if(d&&S.prof.st)d.insertAdjacentHTML('afterbegin',`<span class="mp-st2">${esc(S.prof.st)}</span> `)}return}
 const tab=/^\/account\/?$/.test(location.pathname)?new URLSearchParams(location.search).get('tab'):null;
 const cur=tab==='nb'||tab==='prof'?tab:location.pathname.startsWith('/doc/')?'nb':owCur();
 document.body.classList.add('ow-on');w.classList.add('cb','ow');
 const c=document.createElement('div');c.className='ow-c';while(w.firstChild)c.appendChild(w.firstChild);
 const crumb=(mlTab(OW_TABS).find(t=>t[0]===cur)||[0,cur==='adm'?'Модерация':/^\/mail/.test(location.pathname)?'Почта':'Раздел'])[1];
 c.insertAdjacentHTML('afterbegin',`<div class="ow-tabs"><button type="button" class="ow-ib ow-side" data-owside="l" aria-pressed="${!document.body.classList.contains('ow-lc')}" title="Скрыть или показать разделы" aria-label="Скрыть или показать левую панель"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg></button><button type="button" class="ow-ib" data-owback title="Назад" aria-label="Назад">←</button><button type="button" class="ow-ib" data-owfwd ${window.navigation&&!window.navigation.canGoForward?'disabled':''} title="Вперёд" aria-label="Вперёд">→</button><span class="ow-crumb"><a href="/account">Кабинет</a> <span>/</span> <b>${esc(crumb)}</b></span><button type="button" class="ow-ib ow-side" data-owside="r" aria-pressed="${!document.body.classList.contains('ow-rc')}" title="Скрыть или показать правую панель" aria-label="Скрыть или показать правую панель"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/></svg></button></div>`);
 if(cur==='over'){const ph=$('.phead',c);if(ph){ph.insertAdjacentHTML('beforebegin',owHero());ph.classList.add('ow-ttl');const h=$('h1',ph);if(h)h.textContent=mpName();const t=owTier(),d=$('p.d',ph);
   if(d)d.innerHTML=`${S.prof.st?`<span class="mp-st2">${esc(S.prof.st)}</span>`:''}<span>${S.myLogin?'Логин '+esc(S.myLogin)+' · ':''}${S.prof.grp?'Группа '+esc(S.prof.grp)+' · ':''}${t?`Тариф «${esc(t.name)}»${prc(`, ${rub(t.level)} в месяц`)}`:'Без подписки'} · ${d.textContent[0]==='@'?'Telegram ':''}${esc(d.textContent)}</span>`}
  const g=$('#pmcBox',c)||$('.cb-g',c);if(g)g.insertAdjacentHTML('beforebegin','<hr class="ow-hr">'+owTiles())}
 w.insertAdjacentHTML('afterbegin',owTree(cur));w.appendChild(c);w.insertAdjacentHTML('beforeend',owRight(cur));
 if(typeof cabCounts==='function')cabCounts();
 /* Moodle: если ссылка подключена, обновляем сроки не чаще раза в 30 минут, на любой вкладке кабинета */
 const m=S.moodle||{},last=+new Date(m.at||0)||0;if(m.on&&Date.now()-last>30*6e4&&Date.now()-owMdT>30*6e4){owMdT=Date.now();mdLoad().then(()=>{const s=$('#owSoon');if(s)s.outerHTML=owSoon()})}}
/* Moodle: не дёргаем сервер на каждую перерисовку — не чаще раза в минуту, параллельные запросы склеиваем */
const _mdLoadOW=mdLoad;let owMdP=null,owMdAt=0;mdLoad=function(){if(owMdP)return owMdP;if(Date.now()-owMdAt<6e4)return Promise.resolve();owMdAt=Date.now();return owMdP=_mdLoadOW().finally(()=>{owMdP=null})};
const _routeOW=route;route=function(){_routeOW();try{owTrack();owApply()}catch(e){console.error(e)}};
const OW_SIDE=store.get('ow_side',{});document.body.classList.toggle('ow-lc',!!OW_SIDE.l);document.body.classList.toggle('ow-rc',!!OW_SIDE.r);
document.addEventListener('click',e=>{const b=e.target.closest('[data-owside]');if(!b)return;const k=b.dataset.owside,cl='ow-'+k+'c',on=!document.body.classList.contains(cl);document.body.classList.toggle(cl,on);OW_SIDE[k]=on;store.set('ow_side',OW_SIDE);b.setAttribute('aria-pressed',String(!on))});
let owWas=OW_MQ.matches;OW_MQ.addEventListener&&OW_MQ.addEventListener('change',()=>{if(OW_MQ.matches!==owWas){owWas=OW_MQ.matches;if(S.auth&&$('#main .cabnav, #main .ow-l'))rerender()}});
document.addEventListener('click',e=>{const f=e.target.closest('[data-owfold]');if(f){const w=f.parentElement,o=!w.classList.contains('open');w.classList.toggle('open',o);f.setAttribute('aria-expanded',o);OW_FOLD[f.dataset.owfold]=o;store.set('ws_fold',OW_FOLD);return}
 const b=e.target.closest('[data-owback],[data-owfwd]');if(!b)return;if(b.hasAttribute('data-owback'))history.back();else history.forward()});

/* ---------- страница «Профиль»: редактор с живым предпросмотром ---------- */
function mpForm(){const p=S.prof,acc=mpAcc(),fr=p.fr||'none',bp=p.ban?'':(p.banP||'mount');const up=(k,l)=>`<label class="btn btn-o btn-sm mp-up">${l}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="vh" data-mpup="${k}"></label>`;
 return `<form class="mp-f" id="mpF" novalidate autocomplete="off">
 <section class="card pad mp-s"><h2>Аватар</h2><div class="mp-row mp-dz" data-mpzone="av" tabindex="0" aria-label="Аватар: перетащи картинку или вставь Ctrl+V">${mpAva(p,'md')}<div class="mp-col">${up('av','Загрузить аватар')}${p.av?'<button type="button" class="link" data-mpdel="av">Убрать аватар</button>':''}<p class="small muted"><span class="t-m">Или перетащи картинку сюда либо вставь Ctrl+V. </span><span class="t-t"></span>PNG, JPG, WebP или GIF до 8 МБ: фото кадрируешь сам, GIF останется анимированным.</p></div></div>
 <h3>Украшение аватара</h3><div class="mp-frs" role="radiogroup" aria-label="Украшение аватара">${MP_FR.map(([k,l])=>`<label class="mp-fr ${fr===k?'on':''}"><input type="radio" name="fr" value="${k}" ${fr===k?'checked':''} class="vh">${mpAva({...p,fr:k},'xs')}<span>${l}</span></label>`).join('')}</div></section>
 <section class="card pad mp-s"><h2>Обложка</h2><div class="mp-row mp-dz" data-mpzone="ban" tabindex="0" aria-label="Обложка: перетащи картинку или вставь Ctrl+V">${up('ban','Загрузить обложку')}<span class="small muted"><span class="t-m">или перетащи сюда, Ctrl+V</span><span class="t-t"></span></span>${p.ban?'<button type="button" class="link" data-mpdel="ban">Убрать фото</button>':''}</div>
 ${p.ban?`<label class="mp-lb">Положение фото по высоте<input type="range" name="banY" min="0" max="100" value="${+p.banY||50}"></label>`:''}
 <p class="mp-lb">Или выбери готовую</p><div class="mp-bans" role="radiogroup" aria-label="Готовые обложки">${MP_BAN.map(([k,l])=>`<label class="mp-bp ${bp===k?'on':''}" title="${l}"><input type="radio" name="banP" value="${k}" ${bp===k?'checked':''} class="vh" aria-label="${l}">${mpBanner({acc,banP:k},'sm')}</label>`).join('')}</div></section>
 <section class="card pad mp-s"><h2>Цвет профиля</h2><div class="mp-accs" role="radiogroup" aria-label="Цвет профиля">${MP_ACC.map(c=>`<label class="mp-acc ${acc.toLowerCase()===c.toLowerCase()?'on':''}" style="--c:${c}"><input type="radio" name="acc" value="${c}" ${acc.toLowerCase()===c.toLowerCase()?'checked':''} class="vh" aria-label="Цвет ${c}"></label>`).join('')}<label class="mp-acc mp-own" title="Свой цвет"><input type="color" name="accOwn" value="${acc}" aria-label="Свой цвет"></label></div><p class="small muted">Им окрашены кольцо и рамка аватара и обложка «Цвет профиля».</p></section>
 <section class="card pad mp-s"><h2>О себе</h2>
 <label class="mp-lb">Имя на сайте<input name="nick" maxlength="32" value="${esc(p.nick||'')}" placeholder="${esc(whoAmI())}"></label>
 <label class="mp-lb">Статус<input name="st" maxlength="60" value="${esc(p.st||'')}" placeholder="Например: готовлюсь к сессии"></label>
 <label class="mp-lb">Группа или курс<input name="grp" maxlength="24" value="${esc(p.grp||'')}" placeholder="Например: BA28-1"></label>
 <label class="mp-lb">Обо мне <span class="mp-cnt" id="mpCnt">${(p.bio||'').length}/190</span><textarea name="bio" maxlength="190" rows="4" placeholder="Пара слов о себе: что изучаешь, чем увлекаешься">${esc(p.bio||'')}</textarea></label></section>
 <div class="mp-bar" id="mpBar"><span class="mp-bst" id="mpBst">${mpDirty()?'Не сохранено':'Всё сохранено'}</span><button type="button" class="btn btn-oo btn-sm" data-mpcancel ${mpDirty()?'':'disabled'}>Отменить</button><button type="button" class="btn btn-o btn-sm" data-mpsave ${mpDirty()?'':'disabled'}>Сохранить</button></div></form>`}
let mpOrig=null;const mpDirty=()=>!!mpOrig&&JSON.stringify(S.prof)!==mpOrig;
function mpBar(){const d=mpDirty(),b=$('#mpBar');if(!b)return;b.classList.toggle('dirty',d);$('#mpBst').textContent=d?'Не сохранено':'Всё сохранено';$$('button',b).forEach(x=>x.disabled=!d)}
function mpLeave(){if(mpDirty()){S.prof=JSON.parse(mpOrig);mpHeader();toast('Изменения профиля не сохранены')}mpOrig=null}
const mpOnPage=()=>!!$('#mpF');
function mpSync(f){const p=S.prof;$$('.mp-fr',f).forEach(l=>l.classList.toggle('on',$('input',l).checked));$$('.mp-bp',f).forEach(l=>l.classList.toggle('on',$('input',l).checked));$$('.mp-acc',f).forEach(l=>{const i=$('input[type=radio]',l);if(i)l.classList.toggle('on',i.checked)});const c=$('#mpCnt');if(c)c.textContent=(p.bio||'').length+'/190'}
const _RAccMP=R.account;R.account=p=>{p=p||{};if(!S.auth||p.tab!=='prof'){if(mpOrig)mpLeave();return _RAccMP(p)}if(!mpOrig)mpOrig=JSON.stringify(S.prof);
 return{title:`Профиль: ${D.brand}`,html:`<div class="wrap cb">${cabNav('prof','')}<div class="phead cb-h"><div><h1 tabindex="-1">Профиль</h1><p class="d">Аватар, обложка, статус и цвет. В блоке «Так видят другие» сразу видно, как будет выглядеть. Когда всё нравится — нажми «Сохранить».</p></div></div><div class="mp-ed">${mpForm()}<div class="mp-pv"><p class="mp-lb">Так видят другие</p><div id="mpPrev">${mpCard()}</div><p class="small muted">${S.myLogin?`Другие студенты видят его на странице <a class="link" href="/u/${encodeURIComponent(S.myLogin)}">latisha.ru/u/${esc(S.myLogin)}</a>, в сообщениях и в командах проектов.`:'Профиль синхронизируется между твоими устройствами.'}${S.myLogin&&!pfOn()?' Чужие профили станут видны после обновления сервера.':''}</p></div></div></div>`,after:cabCounts}};
let mpT=0;
document.addEventListener('input',e=>{const f=e.target.closest('#mpF');if(!f)return;const t=e.target,p=S.prof;
 if(t.name==='accOwn'){p.acc=t.value;$$('input[name=acc]',f).forEach(i=>i.checked=false)}else if(t.name==='acc')p.acc=t.value;
 else if(t.name==='fr')p.fr=t.value;else if(t.name==='banP'){p.banP=t.value;p.ban=''}else if(t.name==='banY')p.banY=+t.value;
 else if(['nick','st','grp','bio'].includes(t.name))p[t.name]=t.value.slice(0,+t.maxLength||190);else return;
 mpSync(f);const pv=$('#mpPrev');if(pv)pv.innerHTML=mpCard();clearTimeout(mpT);mpT=setTimeout(mpBar,120);
 if(t.name==='banP'&&$('[data-mpdel="ban"]',f))rerender()});
document.addEventListener('change',e=>{const f=e.target.closest('#mpF');if(f&&['fr','banP','acc','accOwn'].includes(e.target.name)){mpBar();if(e.target.name==='fr'||e.target.name==='acc'||e.target.name==='accOwn'){const a=$('.mp-row .mp-ava',f);if(a)a.outerHTML=mpAva(S.prof,'md')}}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-mpdel]');if(!b)return;S.prof[b.dataset.mpdel]='';if(mpOnPage()){rerender();return}mpSave();toast(b.dataset.mpdel==='av'?'Аватар убран':'Фото обложки убрано');rerender()});
document.addEventListener('click',e=>{if(e.target.closest('[data-mpsave]')){mpSave();mpOrig=JSON.stringify(S.prof);const me=$('.ow-me');if(me)me.outerHTML=owMe();mpBar();toast('Профиль сохранён');return}
 if(e.target.closest('[data-mpcancel]')){if(mpOrig){S.prof=JSON.parse(mpOrig);rerender();toast('Изменения отменены')}}});
window.addEventListener('beforeunload',e=>{if(mpDirty()){e.preventDefault();e.returnValue=''}});
{const chk=()=>setTimeout(()=>{if(mpOrig&&!mpOnPage())mpLeave()},350);document.addEventListener('click',e=>{if(e.target.closest('a[href]'))chk()},true);window.addEventListener('popstate',chk)}

