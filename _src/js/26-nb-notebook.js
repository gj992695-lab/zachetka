/* ---------- Блокнот: в разработке, тариф «Максимум» (750 ₽). Админ видит рабочую версию ----------
   Заметки — личные данные аккаунта (ключ nb): синхронизируются между устройствами через /api/me/data.
   Фото при включённом сервере загружаются в /api/files, в заметке остаётся только ссылка. */
PERSONAL.add('nb');
const nbRead=()=>{let l=store.get('nb',null);if(!Array.isArray(l)){l=_sget('nb_notes',null);if(!Array.isArray(l))try{l=JSON.parse(localStorage.getItem('latisha_nb_notes')||'null')}catch{l=null}l=Array.isArray(l)?l:[];if(l.length)store.set('nb',l)}return l};
PERSONAL.add('nbf');
const NB={list:nbRead(),dirs:store.get('nbf',[])||[],cur:null,api:null,t:0,loading:null,q:''};
/* синхронизация заметок между устройствами — по каждой заметке отдельно: побеждает более свежая правка (at),
   удалённые помнятся в nbdel. Раньше весь блокнот перезаписывался целиком, и устройство со старой копией затирало чужие правки */
PERSONAL.add('nbdel');
const nbKey=n=>{const {at,...r}=n;return JSON.stringify(r)};
NB.snap=new Map(NB.list.map(n=>[n.id,nbKey(n)]));
function nbMerge(a,b,da,db){const del={...(da||{})};for(const k in (db||{}))del[k]=Math.max(del[k]||0,db[k]);const m=new Map();for(const n of [...(a||[]),...(b||[])]){if(!n||!n.id)continue;const o=m.get(n.id);if(!o||(n.at||0)>(o.at||0))m.set(n.id,n)}
 const cut=Date.now()-90*864e5;for(const k in del)if(del[k]<cut)delete del[k];return{list:[...m.values()].filter(n=>!(del[n.id]>=(n.at||0))).sort((x,y)=>(y.at||0)-(x.at||0)),del}}
const nbDirsMerge=(a,b)=>{const m=new Map();for(const d of [...(b||[]),...(a||[])])if(d&&d.id)m.set(d.id,d);return[...m.values()]};
const nbDirSave=()=>{const del=store.get('nbdel',{})||{},now=Date.now(),ids=new Set(NB.dirs.map(d=>d.id));let ch=false;for(const id of (NB.dsnap||[]))if(!ids.has(id)){del['d:'+id]=now;ch=true}NB.dsnap=[...ids];if(ch)store.set('nbdel',del);store.set('nbf',NB.dirs)};NB.dsnap=NB.dirs.map(d=>d.id);
const _wlpNB=wLoadPersonal;wLoadPersonal=function(){_wlpNB.apply(this,arguments);NB.list=nbRead();NB.dirs=store.get('nbf',[])||[];NB.snap=new Map(NB.list.map(n=>[n.id,nbKey(n)]));NB.dsnap=NB.dirs.map(d=>d.id)};
const nbSave=()=>{const now=Date.now(),seen=new Set();let delCh=false;const del=store.get('nbdel',{})||{};
 for(const n of NB.list){seen.add(n.id);const k=nbKey(n);if(NB.snap.get(n.id)!==k){n.at=Math.max(now,(n.at||0)+1);NB.snap.set(n.id,nbKey(n))}}
 for(const id of [...NB.snap.keys()])if(!seen.has(id)){del[id]=now;NB.snap.delete(id);delCh=true}
 const j=JSON.stringify(NB.list);if(j.length>4e6){toast('Заметки занимают слишком много места в браузере. Удали пару фото или включи сервер');return false}if(delCh)store.set('nbdel',del);store.set('nb',NB.list);return true};
/* заметка сохраняется с задержкой 0,5 с — при закрытии или перезагрузке вкладки дописываем сразу, чтобы последние буквы не терялись */
const nbFlush=()=>{try{if(NB&&NB.t){clearTimeout(NB.t);NB.t=0;nbSave()}}catch{}};addEventListener('pagehide',nbFlush);addEventListener('beforeunload',nbFlush);document.addEventListener('visibilitychange',()=>{if(document.hidden)nbFlush()});
const nbText=d=>{let t='';const w=n=>{if(!n||t.length>4000)return;if(n.text)t+=n.text+' ';(n.content||[]).forEach(w)};if(d&&typeof d==='object')w(d);else if(typeof d==='string')t=d.replace(/<[^>]+>/g,' ');return t.replace(/\s+/g,' ').trim().slice(0,4000)};
const nbNew=(o={})=>{const n={id:wUid(),title:o.title||'',doc:o.doc||null,at:Date.now(),f:o.f||'',src:o.src||null,txt:nbText(o.doc)};NB.list.unshift(n);nbSave();return n};
/* пустая заметка без названия: новая не плодит вторую такую же, а забытые пустые убираются сами */
const nbBlank=n=>!n.title&&!n.sid&&!n.src&&n.kind!=='canvas'&&!nbText(n.doc)&&!/image|img|table|"attrs":\{"src/i.test(typeof n.doc==='string'?n.doc:JSON.stringify(n.doc||''));
const nbFresh=f=>{const n=NB.list.find(x=>nbBlank(x));if(!n)return nbNew({f});n.f=f||'';NB.list=[n,...NB.list.filter(x=>x!==n)];nbSave();n.at=Date.now();return n};
const nbTidy=keep=>{const L=NB.list.filter(n=>n.id===keep||!nbBlank(n));if(L.length===NB.list.length||!L.length)return;NB.list=L;nbSave()};
PERSONAL.add('nbpin');const nbPins=()=>store.get('nbpin',[])||[];
const nbWhen=at=>{const d=new Date(at||0),n=new Date(),a=Math.round((new Date(n.toDateString())-new Date(d.toDateString()))/864e5);return !at?'':a<1?`${z2(d.getHours())}:${z2(d.getMinutes())}`:a<2?'вчера':`${d.getDate()} ${MON_G[d.getMonth()].slice(0,3)}${d.getFullYear()!==n.getFullYear()?' '+d.getFullYear():''}`};
/* начало текста заметки без повтора заголовка */
const nbPrev=n=>{let t=String(n.txt||'').trim();const h=nbName(n).replace(/…$/,'');if(t.startsWith(h))t=t.slice(h.length).trim();return t.slice(0,90)};
const nbDK=d=>d&&d.p&&nbDir(d.p)&&d.p!==d.id?d.p:'';
const nbSub=p=>NB.dirs.filter(d=>nbDK(d)===p).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
const nbUnder=(a,b)=>{let x=nbDir(a),g=0;while(x&&g++<60){if(x.id===b)return true;x=nbDir(nbDK(x))}return false};
const nbNK=n=>n.f&&(nbDir(n.f)||byId(n.f))?n.f:'';
const nbPath=k=>{const o=[];let x=nbDir(k),g=0;while(x&&g++<60){o.unshift(x.name);x=nbDir(nbDK(x))}return o.join(' / ')};
const nbDirFlat=(p='',dep=0,skip='')=>nbSub(p).filter(d=>d.id!==skip).flatMap(d=>[{d,dep},...nbDirFlat(d.id,dep+1,skip)]);
const nbFC=()=>store.get('nb_fc',[])||[];
const nbDir=k=>NB.dirs.find(d=>d.id===k);
const nbFName=k=>!k?'Без папки':nbDir(k)?nbDir(k).name:(byId(k)||{name:'Предмет'}).name;
const nbMatch=(n,q)=>!q||norm((n.title||'')+' '+(n.txt||'')).includes(q);
function nbTreeKids(){const q=norm(NB.q.trim()),fc=nbFC(),mob=isMob(),pins=nbPins(),byD=store.get('nbView','dir')==='date';
 const hit=f=>NB.list.some(n=>nbNK(n)===f&&nbMatch(n,q))||(nbDir(f)&&nbSub(f).some(d=>hit(d.id)));
 const note=(n,dep)=>`<a class="ow-k nb-k ${n.id===NB.cur?'on':''} ${n.kind==='canvas'?'nb-km':''}" href="/account?tab=nb&n=${n.id}" data-nid="${n.id}" draggable="${!mob}" title="${esc(nbName(n))} · ${nbWhen(n.at)}" style="--d:${dep}">${n.kind==='canvas'?pxi('nb_canvas','nb-ki'):''}<span>${esc(nbName(n))}</span>${mob||byD?`<small>${nbWhen(n.at)}${mob?` · ${esc(nbPrev(n)||(n.kind==='canvas'?'холст':'пусто'))}`:''}</small>`:''}${n.sid?`<i class="nb-ks" title="Общая: правят вместе" aria-label="общая">${pxi('nb_people')}</i>`:''}</a>`;
 const fold=(f,dep)=>{const own=!!nbDir(f);if(q&&!hit(f))return '';const ns=NB.list.filter(n=>nbNK(n)===f&&nbMatch(n,q)),sub=own?nbSub(f):[],cl=!q&&fc.includes(f),dot=f&&byId(f)?(KIND[kindOf(byId(f))]||[])[1]||'orange':'orange';
  return `<p class="nb-fd" data-drop="${esc(f)}" ${own?'draggable="true" data-dragd="'+f+'"':''} style="--d:${dep}"><button type="button" class="nb-tg" data-nbfc="${esc(f)}" aria-expanded="${!cl}" aria-label="${cl?'Развернуть':'Свернуть'} папку">${cl?'▸':'▾'}</button><i class="ow-dot bg-${dot}"></i><span class="nb-fn" title="${esc(own?nbPath(f):nbFName(f))}">${esc(nbFName(f))}</span>${own?`<button type="button" class="nb-fadd nb-fmb" data-nbfm="${f}" title="Действия с папкой" aria-label="Действия с папкой ${esc(nbFName(f))}">⋯</button>`:''}<button type="button" class="nb-fadd" data-nbnew="${esc(f)}" title="Новая заметка в папке" aria-label="Новая заметка: ${esc(nbFName(f))}">+</button></p>`+(cl?'':`<div class="nb-fk">${sub.map(d=>fold(d.id,dep+1)).join('')}${ns.map(n=>note(n,dep+1)).join('')}${!ns.length&&!sub.length?`<p class="nb-none nb-fe" data-drop="${esc(f)}" style="--d:${dep}">${f?'Перетащи сюда заметку':'Перетащи сюда, чтобы убрать из папки'}</p>`:''}</div>`)};
 const subj=[...new Set(NB.list.map(nbNK).filter(f=>f&&!nbDir(f)))].sort((a,b)=>nbFName(a).localeCompare(nbFName(b),'ru'));
 const loose=NB.list.some(n=>!nbNK(n));
 const pinned=NB.list.filter(n=>pins.includes(n.id)&&nbMatch(n,q)),grp=(l,L,c)=>L.length?`<p class="nb-fd nb-gd" style="--d:0"><span class="nb-fn">${l}</span></p><div class="nb-fk ${c||''}">${L.map(n=>note(n,0)).join('')}</div>`:'';
 const dated=()=>{const t0=new Date(new Date().toDateString()).getTime(),G=[['Сегодня',t0],['Вчера',t0-864e5],['За неделю',t0-6*864e5],['Раньше',-1]],o=G.map(()=>[]);NB.list.filter(n=>nbMatch(n,q)&&!pins.includes(n.id)).sort((a,b)=>(b.at||0)-(a.at||0)).forEach(n=>o[G.findIndex(g=>(n.at||0)>=g[1])].push(n));return G.map((g,i)=>grp(g[0],o[i])).join('')};
 const seg=NB.list.length>3?`<div class="nb-seg" role="group" aria-label="Как показать заметки">${[['dir','По папкам'],['date','По дате']].map(([k,l])=>`<button type="button" data-nbvw="${k}" aria-pressed="${byD===(k==='date')}">${l}</button>`).join('')}</div>`:'';
 const rows=grp('Закреплённые',pinned)+(byD?dated():[...nbSub('').map(d=>fold(d.id,0)),...subj.map(f=>fold(f,0)),(loose||NB.dirs.length)?fold('',0):''].join(''));
 const shd=(NB.shared||[]).filter(d=>!NB.list.some(x=>x.sid===d.id)&&(!q||norm(d.title||'').includes(q)));
 return `<label class="nb-q"><input type="search" id="nbQ" placeholder="Поиск по заметкам и #тегам" value="${esc(NB.q)}" aria-label="Поиск по заметкам"></label>${seg}<div class="nb-tree ${byD?'dt':''}">${rows||`<p class="nb-none">${q?'Ничего не нашлось':'Заметок пока нет'}</p>`}${shd.length?`<p class="nb-fd nb-fsh" style="--d:0"><i class="ow-dot bg-violet"></i><span class="nb-fn">Общие со мной</span></p><div class="nb-fk">${shd.map(d=>`<a class="ow-k nb-k ${NB.cur==='doc:'+d.id?'on':''}" href="/doc/${d.id}" style="--d:1">${d.kind==='canvas'?pxi('nb_canvas','nb-ki'):''}<span>${esc(d.title||'Без названия')}</span><i class="nb-ks" title="От ${esc(d.ownerName||d.owner)}">${pxi('nb_people')}</i></a>`).join('')}</div>`:''}</div><div class="nb-acts"><button type="button" class="ow-k ow-new" data-nbnew><i class="ow-plus">+</i><span>Заметка</span></button><button type="button" class="ow-k ow-new" data-nbdnew title="Заметки и папки можно перетаскивать мышью"><i class="ow-plus">+</i><span>Папка</span></button></div>${NB.list.length>1||NB.dirs.length?'<p class="nb-hint small muted">Заметки и папки можно перетаскивать мышью</p>':''}`}
function nbLoad(){if(window.LatNB)return Promise.resolve();if(NB.loading)return NB.loading;return NB.loading=new Promise((ok,no)=>{const s=document.createElement('script');s.src=NB_JS;s.onload=ok;s.onerror=()=>{NB.loading=null;no(new Error('Редактор не загрузился'))};document.head.appendChild(s)})}
/* фото из заметки: на сервер, если он доступен; иначе остаётся внутри заметки */
async function nbUpload(dataUrl){if(!(await useApi())||!apiTok())return dataUrl;const b=await (await fetch(dataUrl)).blob();const f=new File([b],'photo.'+(b.type.split('/')[1]||'webp'),{type:b.type});const r=await WB.upload(f);return r&&r.url||dataUrl}
const NB_FEAT=[['Заголовки, списки и чек-листы','как в Obsidian и Notion: Ctrl+B, Ctrl+I, «#» в начале строки — заголовок'],['Форматирование как в Telegram','выдели текст: жирный, курсив, зачёркнутый, моноширинный, спойлер, маркер, ссылка'],['Фото и коллажи','перетащи несколько фото — сложатся альбомом, как в Telegram. Сжимаем сами, место не кончится'],['Конспекты сайта у себя','забираешь конспект с сайта в блокнот и дописываешь, выделяешь, разбираешь'],['Синхронизация','заметки хранятся на сервере: начал на ноутбуке, продолжил с телефона'],['Папки и поиск','свои папки и папки по предметам, поиск по тексту всех заметок'],['Таблицы и диаграммы','таблица с итогами за один клик, по ней — столбцы, линия или круговая диаграмма']];
function nbPromo(){const t=S.tier||0,ok=t>=NB_LVL;
 const my=NB.list.filter(n=>!nbBlank(n)).length;
 return `${my?`<section class="card pad nb-kept"><b>${my===1?'Твоя заметка на месте':`Твои заметки на месте: ${my}`}</b><p class="muted">С тарифом «Максимум» они снова откроются. Скачать их можно и сейчас.</p><button type="button" class="btn btn-oo btn-sm" data-nbzip>Скачать все заметки</button></section>`:''}<section class="card pad nb-soon"><div class="nb-sh"><span class="nb-tag nb-tag-o">Тариф «Максимум» · ${rub(NB_LVL)} в месяц</span></div><h2>Блокнот: свои заметки прямо на сайте</h2><p class="muted">Редактор в духе Obsidian, только без установки и переносов файлов: всё живёт в кабинете и синхронизируется между твоими устройствами.</p>
 <ul class="nb-feat">${NB_FEAT.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>
 <div class="nb-mock" aria-hidden="true"><div class="nb-mt"><b>Финансовые рынки · лекция 3</b><span>Ж К Ч ▒</span></div><p class="nb-mh">Облигации</p><p>Доходность к погашению — <mark>ставка, при которой</mark> цена равна сумме дисконтированных платежей.</p><p class="nb-mc">[x] Перерешать задачи 2–4<br>[ ] Спросить про дюрацию</p><div class="nb-mg"><i></i><i></i><i></i></div></div>
 <div class="nb-cta"><a class="btn btn-o cta1" href="/pricing">Подключить «Максимум»</a><span class="small muted">Блокнот входит в тариф без доплаты</span></div></section>`}

const nbSelHtml=n=>{const fav=myFav(),cur=n.f||'';const o=([v,l])=>`<option value="${esc(v)}" ${v===cur?'selected':''}>${esc(l)}</option>`;const subj=[...fav.map(s=>[s.id,s.name]),...(cur&&!nbDir(cur)&&!fav.some(s=>s.id===cur)&&byId(cur)?[[cur,byId(cur).name]]:[])];return `<label class="nb-fsel"><span class="small muted">Папка</span><select id="nbF">${o(['','Без папки'])}${NB.dirs.length?`<optgroup label="Мои папки">${nbDirFlat().map(({d,dep})=>o([d.id,'\u00a0\u00a0'.repeat(dep)+(dep?'└ ':'')+d.name])).join('')}</optgroup>`:''}${subj.length?`<optgroup label="Предметы">${subj.map(o).join('')}</optgroup>`:''}<option value="__new">＋ Новая папка…</option></select></label>`};
/* ================= Блокнот 2.0: заметки, карты мыслей, граф, совместная правка =================
   Личная заметка живёт в личных данных (ключ nb). Кнопка «Поделиться» переносит её в общий документ на сервере
   (n.sid): дальше правки идут через Yjs в реальном времени, а в n.doc остаётся свежая копия для поиска и связей.
   Холст — заметка с kind:'canvas' (n.cv, формат как у Obsidian Canvas). Документы проектов и открытые по ссылке живут на /doc/<id>. */
Object.assign(PX,{"nb_full":["............", ".####..####.", ".##......##.", ".#........#.", ".#........#.", "............", "............", ".#........#.", ".#........#.", ".##......##.", ".####..####.", "............"],"nb_unfull":["............", "....#..#....", "....#..#....", ".####..####.", "............", "............", "............", "............", ".####..####.", "....#..#....", "....#..#....", "............"],"nb_more":["............","............","............","............","............",".##..##..##.",".##..##..##.","............","............","............","............","............"],"nb_folder":["............",".####.......","######......","############","############","##.........#","############","############","############","############","############","............"],"nb_canvas":["............","############","############","#...#...#..#","#.#.#.#.#..#","#.#.#...#.##","#...#.#.#..#","#.#.#...#..#","#...#...#..#","############","............","............"],"nb_people":["............","...##...##..","..####.####.","..####.####.","...##...##..","............",".######.###.","########.###","########.###","########.###","............","............"],"nb_up":["............",".##########.","............",".....##.....","....####....","...######...","..########..","..#..##..#..",".....##.....",".....##.....",".....##.....","............"],"nb_down":["............",".....##.....",".....##.....",".....##.....","..#..##..#..","..########..","...######...","....####....",".....##.....","............",".##########.","............"],"nb_trash":["............","....####....","############","############",".#.##.##.#..",".##.##.##.#.",".##.##.##.#.",".##.##.##.#.",".##.##.##.#.",".##.##.##.#.","..########..","............"],"nb_zoom":["............","..#####.....",".##...##....","##.....##...","##.....##...","##.....##...",".##...##....","..########..",".......###..","........###.",".........##.","............"],"nb_link":["............","............","............",".####..####.","##..#..#..##","#..######..#","##..#..#..##",".####..####.","............","............","............","............"],"nb_graph":["............",".##.........",".##....##...","..#....##...","..##..#.....","...####.....","...####..##.","...#...###..","..#.....##..",".##.........",".##.........","............"],"nb_note":["............",".######.....",".#.....#....",".#.....##...",".#.......#..",".#.###.###..",".#.......#..",".#.#####.#..",".#.......#..",".#.####..#..",".#########..","............"],"nb_back":["............","....#.......","...##.......","..########..",".#########..","..########..","...##.......","....#.......","............","............","............","............"]});
/* одноцветная пиксельная иконка (цвет текста) */
const pxi=(n,cl='')=>{const m=PX[n];if(!m)return '';let d='';m.forEach((l,y)=>{let x=0;while(x<12){if(l[x]==='#'){let e=x;while(e<12&&l[e]==='#')e++;d+=`M${x} ${y}h${e-x}v1h${x-e}z`;x=e}else x++}});return `<svg class="px ${cl}" viewBox="0 0 12 12" aria-hidden="true"><path d="${d}"/></svg>`};
/* полный экран: убираем всё вокруг блокнота одним кликом (и включаем полноэкранный режим браузера, где можно) */
const nbFocused=()=>document.body.classList.contains('nb-focus');
const nbFsBtn=()=>`<button type="button" class="ow-ib nb-fsb" data-nbfs aria-pressed="${nbFocused()}" title="${nbFocused()?'Выйти из полноэкранного режима (Esc)':'На весь экран (Ctrl+Shift+F)'}" aria-label="${nbFocused()?'Выйти из полноэкранного режима':'На весь экран'}">${pxi(nbFocused()?'nb_unfull':'nb_full')}</button>`;
function nbFocus(on){on=on===undefined?!nbFocused():!!on;if(on===nbFocused())return;document.body.classList.toggle('nb-focus',on);$$('[data-nbfs]').forEach(b=>{b.outerHTML=nbFsBtn()});
 const fs=document.fullscreenElement;try{if(on&&!fs&&OW_MQ.matches&&document.documentElement.requestFullscreen){NB.fsReq=1;document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{NB.fsReq=0})}else if(!on&&fs&&NB.fsReq){NB.fsReq=0;document.exitFullscreen().catch(()=>{})}}catch{}
 scrollTo(0,0);setTimeout(nbCvFill,80);setTimeout(nbCvFill,400)}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&NB.fsReq){NB.fsReq=0;nbFocus(false)}});
document.addEventListener('click',e=>{if(e.target.closest('[data-nbfs]')){e.preventDefault();nbFocus()}});
document.addEventListener('keydown',e=>{if(!$('#nbBox')&&!$('#nbGraph'))return;if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.code==='KeyF'){e.preventDefault();nbFocus();return}
 if(e.key==='Escape'&&nbFocused()&&!document.fullscreenElement&&!e.target.closest('.ProseMirror,.cv-view,input,textarea,select,.nbs-bg,.sc2-ov,[role=dialog]'))nbFocus(false)});
/* холст — отдельная страница без рамки: доска занимает всё место до низа экрана */
function nbCvFill(){const v=$('.nb-cvpage .cv-view');if(!v)return;const t=v.getBoundingClientRect().top+scrollY,bb=$('.bbar'),bh=bb&&getComputedStyle(bb).display!=='none'&&bb.getBoundingClientRect().top<innerHeight?bb.offsetHeight:0;v.style.height=Math.max(360,innerHeight-t-bh)+'px'}
addEventListener('resize',()=>{clearTimeout(NB.cvf);NB.cvf=setTimeout(nbCvFill,60)});
const NBX_JS='/nbx.69d215.js';
const nbKind=n=>n&&n.kind==='canvas'?'canvas':'note';
const NB_CLR=['#EF7E44','#4FA3D6','#3BA55C','#C99A1E','#7C5CC4','#D24E8C','#527874','#A84D55'];
const nbMe=()=>{const l=S.myLogin||store.get('admName','')||'я';let h=0;for(const c of String(l))h=(h*31+c.charCodeAt(0))>>>0;return{name:(S.prof&&S.prof.nick)||l,login:l,color:NB_CLR[h%NB_CLR.length]}};
const nbWsUrl=()=>API.replace(/^http/,'ws')+'/api/rt';
const nbDocsOn=()=>API_ON&&apiTok()&&window.API_H&&API_H.docs;
const nbHref=n=>'/account?tab=nb&n='+n.id;
NB.shared=[];NB.view='note';NB.prov=null;NB.ydoc=null;NB.mm=null;NB.gr=null;
function nbLoadX(){if(window.LatNBX)return Promise.resolve();if(NB.xl)return NB.xl;return NB.xl=new Promise((ok,no)=>{const s=document.createElement('script');s.src=NBX_JS;s.onload=ok;s.onerror=()=>{NB.xl=null;no(new Error('Не загрузился модуль экспорта. Проверь интернет'))};document.head.appendChild(s)})}
async function nbExport(kind,json,title){const t=toast(kind==='pdf'?'Готовим PDF…':'Готовим файл Word…');try{await nbLoadX();await (kind==='pdf'?LatNBX.exportPdf:LatNBX.exportDocx)(JSON.parse(JSON.stringify(json)),title||'Заметка')}catch(e){console.error(e);toast('Не получилось: '+(e.message||'ошибка'))}}
/* ссылки между заметками и общие документы */
/* без заголовка заметка называется по первой строке текста */
function nbName(n){if(n.title)return n.title;if(n.kind==='canvas')return 'Холст без названия';const d=n.doc&&typeof n.doc==='object'&&n.doc.content,l=(d?d.map(b=>nbText(b)).find(Boolean):'')||String(n.txt||'').trim();return l?(l.length>48?l.slice(0,47)+'…':l):'Без названия'}
function nbLinkList(curId){const own=NB.list.filter(x=>x.id!==curId).map(x=>({id:x.id,title:nbName(x),kind:nbKind(x),href:nbHref(x)}));
 const sh=NB.shared.filter(d=>!NB.list.some(x=>x.sid===d.id)&&'doc:'+d.id!==curId).map(d=>({id:'doc:'+d.id,title:d.title||'Без названия',kind:d.kind,href:'/doc/'+d.id,hint:'общий'}));return [...own,...sh]}
function nbRefTitle(ref){if(!ref)return null;if(ref.startsWith('doc:')){const id=ref.slice(4),n=NB.list.find(x=>x.sid===id);if(n)return n.title||null;const d=NB.shared.find(x=>x.id===id);return d?d.title:null}const n=NB.list.find(x=>x.id===ref);return n?(n.title||'Без названия'):null}
const nbRefOf=h=>window.LatNB?LatNB.noteRef(h):null;
function nbLinksOf(n){if(!n)return[];if(nbKind(n)==='canvas')return [...new Set(((n.cv&&n.cv.nodes)||[]).filter(x=>x.type==='file'&&x.file).map(x=>x.file))];return n.doc&&typeof n.doc==='object'&&window.LatNB?LatNB.docLinks(n.doc):[]}
const nbRefIs=(ref,n)=>ref===n.id||(n.sid&&ref==='doc:'+n.sid);
const nbBack=n=>NB.list.filter(x=>x.id!==n.id&&nbLinksOf(x).some(r=>nbRefIs(r,n)));
const NB_TAG=/(^|[\s(«"„])#([\p{L}\p{N}_][\p{L}\p{N}_\-/]{0,40})/gu;
const nbTagsOf=n=>{const s=new Set();for(const m of String(n.txt||'').matchAll(NB_TAG))s.add(m[2].toLowerCase());return [...s]};
function nbTagsAll(){const c={};NB.list.forEach(n=>nbTagsOf(n).forEach(t=>c[t]=(c[t]||0)+1));return Object.entries(c).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ru'))}
/* новая заметка или карта, не уходя со страницы (для «[[Создать…]]») */
function nbCreate(title,o={}){const cur=NB.list.find(x=>x.id===NB.cur);const n=nbNew({title,f:o.f!==undefined?o.f:(cur&&cur.f)||'',doc:o.doc||{type:'doc',content:[{type:'heading',attrs:{level:1},content:title?[{type:'text',text:title}]:[]}]}});if(o.kind==='canvas'){n.kind='canvas';n.cv=o.cv||(o.tpl&&window.LatNB?LatNB.canvasTemplate(o.tpl):{nodes:[],edges:[]});n.doc=null;n.txt=window.LatNB?LatNB.canvasText(n.cv).slice(0,4000):'';nbSave()}nbTreeRedraw();return n}
async function nbCanvasFromNote(api){const t=api.title()||'Заметка';const cv=LatNB.canvasFromDoc(api.getJSON(),t);const n=nbCreate(t+' — холст',{kind:'canvas',cv});toast('Холст собран из заголовков и списков заметки');LOC.hash=nbHref(n)}
const nbWikiHref=name=>{const x=NB.list.find(n=>norm(n.title||'')===norm(name));return x?nbHref(x):null};
const NB_PV=new Map();
function nbPreview(ref,node){if(!ref)return null;const lost=node&&node.label?{title:node.label,html:'<p class="cv-ph">Эта заметка есть только у того, кто её добавил</p>'}:null;
 if(ref.startsWith('doc:')){const id=ref.slice(4),m=NB.list.find(x=>x.sid===id);if(m)return nbPreview(m.id,node);const d=(NB.shared||[]).find(x=>x.id===id);return d?{title:d.title||'Без названия',html:d.txt?`<p>${esc(d.txt)}</p>`:''}:lost}
 const n=NB.list.find(x=>x.id===ref);if(!n)return lost;const k=n.id+':'+(n.at||0)+':'+(n.title||'');let v=NB_PV.get(k);if(v)return v;let html='';
 try{if(nbKind(n)==='canvas')html=`<p>Холст: ${esc((n.txt||'').slice(0,500))}</p>`;else if(n.doc&&typeof n.doc==='object')html=LatNB.mdToHtml(LatNB.toMd(n.doc).replace(/^#\s+.*\n+/,'').slice(0,5000));else if(typeof n.doc==='string')html=n.doc.slice(0,10000)}catch{html=`<p>${esc((n.txt||'').slice(0,600))}</p>`}
 v={title:n.title||'Без названия',html};if(NB_PV.size>300)NB_PV.clear();NB_PV.set(k,v);return v}
function nbNoteMd(ref){const n=NB.list.find(x=>x.id===ref||(ref&&ref.startsWith('doc:')&&x.sid===ref.slice(4)));if(!n)return '';if(nbKind(n)==='canvas')return LatNB.canvasToMd(n.cv||{nodes:[],edges:[]},n.title);if(n.doc&&typeof n.doc==='object')return LatNB.toMd(n.doc);return `# ${n.title||''}\n\n${n.txt||''}\n`}
const nbCvOpts=()=>({toast,shrink:(f,m,q)=>LatNB.shrink(f,m,q),notePreview:nbPreview,link:nbWikiHref,noteMd:nbNoteMd,
 openNote:ref=>{if(!ref)return;LOC.hash=ref.startsWith('doc:')?'/doc/'+ref.slice(4):'/account?tab=nb&n='+ref},openHref:h=>{LOC.hash=h},
 pickNote:cb=>nbPickNote('Заметка на холст',r=>cb(r&&nbRefOf(r.href)),{noOff:true}),
 textToNote:nbOpen()?t=>{const first=((t||'').split('\n').find(l=>l.trim())||'Заметка').replace(/^#+\s*/,'').slice(0,80);const html=LatNB.mdToHtml(t||'',{link:nbWikiHref});const x=nbNew({title:first,doc:(/^\s*#\s/.test(t||'')?'':`<h1>${esc(first)}</h1>`)+html,f:(NB.list.find(y=>y.id===NB.cur)||{}).f||''});x.txt=nbText(x.doc);nbSave();nbTreeRedraw();return x.id}:null,
 resolveFile:p=>{const t=String(p||'').split('/').pop().replace(/\.md$/i,'');const x=NB.list.find(n=>norm(n.title||'')===norm(t));return x?x.id:null},
 exportZip:async(files,name)=>{await nbLoadX();LatNBX.exportZip(files,name)}});
/* холст: название над доской живёт в Y.Doc (карта cvm), чтобы соавторы видели переименование сразу */
function nbCvMount(box,o){document.body.classList.add('nb-cvpage');box.innerHTML=`<div class="cv-head"><input class="cv-tt" maxlength="120" placeholder="Название холста" aria-label="Название холста" ${o.ro?'readonly':''}></div><div class="cv-host"></div>`;
 const M=o.ydoc.getMap('cvm'),inp=box.querySelector('.cv-tt'),cur=()=>M.get('t')||'';
 if(!o.prov&&!cur()&&o.title)M.set('t',o.title);inp.value=cur()||o.title||'';
 if(o.prov)o.prov.on('synced',()=>{if(!cur()&&o.title&&!inp.readOnly)M.set('t',o.title);else if(cur()&&document.activeElement!==inp){inp.value=cur();o.onTitle(cur())}});
 let t=0;inp.addEventListener('input',()=>{const v=inp.value.trim();o.onTitle(v);clearTimeout(t);t=setTimeout(()=>M.set('t',v),250)});
 inp.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();const v=box.querySelector('.cv-view');v&&v.focus()}});
 const obs=()=>{const v=cur();if(document.activeElement!==inp&&v!==inp.value.trim()){inp.value=v;o.onTitle(v)}};M.observe(obs);
 const asB=isMob()&&LatNB.hasColumns(o.ydoc)&&store.get('cvView','board')!=='free';document.body.classList.toggle('mn-bd',asB);
 /* общий документ открывается раньше, чем пришли его данные: появились колонки — на телефоне показываем доску */
 if(o.prov&&!asB&&isMob())o.prov.on('synced',()=>setTimeout(()=>{if(NB.mm===api&&isMob()&&LatNB.hasColumns(o.ydoc)&&store.get('cvView','board')!=='free'){api.destroy();NB.mm=nbCvMount(box,{...o,ro:inp.readOnly})}},0));
 const api=(asB?LatNB.mountBoard:LatNB.mountCanvas)(box.querySelector('.cv-host'),{sheet:mnSheet,drag:mbDrag,...nbCvOpts(),ydoc:o.ydoc,provider:o.prov,user:nbMe(),readOnly:o.ro,title:()=>inp.value.trim()||'Холст',onChange:o.onChange,camKey:o.camKey,...(o.toTask?{toTask:o.toTask}:{})});
 requestAnimationFrame(nbCvFill);setTimeout(nbCvFill,300);
 const d=api.destroy,sro=api.setReadOnly;api.destroy=()=>{M.unobserve(obs);document.body.classList.remove('nb-cvpage');d()};api.setReadOnly=v=>{inp.readOnly=v;sro(v)};return api}
async function nbSharedLoad(){if(!nbDocsOn())return;try{const r=await api('/api/docs');NB.shared=(r.docs||[]).filter(d=>!d.pid);nbTreeRedraw()}catch{}}

/* ---------- правая панель блокнота: оглавление, связи, теги ---------- */
function nbRail(){const n=NB.list.find(x=>x.id===NB.cur);if(!n&&!NB.docMeta)return '';
 const back=n?nbBack(n):[],out=n?[...new Set(nbLinksOf(n))].map(r=>({r,t:nbRefTitle(r)})).filter(x=>x.t):[],tags=nbTagsAll(),mine=n?nbTagsOf(n):[];
 const link=r=>r.startsWith('doc:')?'/doc/'+r.slice(4):'/account?tab=nb&n='+r;
 return `${NB.view==='note'&&NB.api&&nbKind(n)!=='canvas'?`<div id="nbOl">${owOutline()}</div>`:''}
 ${n?`<section class="ow-p nb-rp"><div class="ow-ph"><b>Связи</b></div>${back.length||out.length?`${back.length?`<p class="nb-rc">Ссылаются сюда · ${back.length}</p>${back.map(x=>`<a class="nb-rl" href="${nbHref(x)}">${pxi(nbKind(x)==='canvas'?'nb_canvas':'nb_back')}<span>${esc(x.title||'Без названия')}</span></a>`).join('')}`:''}${out.length?`<p class="nb-rc">Ссылки отсюда · ${out.length}</p>${out.map(x=>`<a class="nb-rl" href="${link(x.r)}">${pxi('nb_link')}<span>${esc(x.t)}</span></a>`).join('')}`:''}`:'<p class="ow-empty">Набери «[[» в тексте, чтобы сослаться на другую заметку. Связи появятся здесь и на графе.</p>'}<a class="nb-rg" href="/account?tab=nb&v=graph">${pxi('nb_graph')}Граф заметок</a></section>`:''}
 ${n&&srOfNote(n).length?`<section class="ow-p nb-rp"><div class="ow-ph"><b>Карточки</b></div><p class="ow-empty">В заметке есть термины с определениями: ${srOfNote(n).length}.</p><button type="button" class="nb-rg" data-stnb="${n.id}">${pxi('c_cards')}Учить по карточкам</button></section>`:''}
 ${tags.length?`<section class="ow-p nb-rp"><div class="ow-ph"><b>Теги</b></div><div class="nb-tgs">${tags.slice(0,30).map(([t,c])=>`<button type="button" class="nb-tgc ${mine.includes(t)?'on':''}" data-nbtag="${esc(t)}">#${esc(t)} <small>${c}</small></button>`).join('')}</div></section>`:''}`}
function nbRailDraw(){const r=$('.ow-r');if(!r)return;let s=$('#nbRail');if(!s){r.insertAdjacentHTML('afterbegin','<div id="nbRail"></div>');s=$('#nbRail')}s.innerHTML=nbRail()}
let nbRailT=0;const nbRailSoon=()=>{clearTimeout(nbRailT);nbRailT=setTimeout(nbRailDraw,400)};

/* ---------- страница блокнота ---------- */
const nbNewMenu=f=>`<span class="nb-dd2"><button type="button" class="btn btn-o btn-sm nb-newd" data-nbdd="new" aria-haspopup="true" aria-expanded="false">＋ Создать</button><span class="nb-ddm2 nb-newm" data-nbddm="new" hidden><button type="button" data-nbnew="${esc(f||'')}"><span class="ow-ic bg-orange">${emblem('c_nb')}</span><span><b>Заметка</b><small>текст, конспект, план</small></span></button><button type="button" data-nbdnew><span class="ow-ic bg-mustard">${emblem('nb_folder')}</span><span><b>Папка</b><small>чтобы разложить заметки</small></span></button><button type="button" data-nbnewmap="${esc(f||'')}" data-tpl="blank"><span class="ow-ic bg-teal">${emblem('nb_canvas')}</span><span><b>Холст</b><small>доска с карточками и колонками</small></span></button><hr><button type="button" data-nbimport class="nb-newi">${pxi('nb_up')}<span>Импорт .md и .canvas</span></button></span></span>`;
const nbMoreMenu=n=>`<span class="nb-dd2"><button type="button" class="ow-ib nb-more" data-nbdd="more" aria-haspopup="true" aria-expanded="false" title="Ещё" aria-label="Ещё действия">${pxi('nb_more')}</button><span class="nb-ddm2 nb-ddr" data-nbddm="more" hidden><a href="/account?tab=nb&v=graph">${pxi('nb_graph')}<span>Граф заметок</span></a><button type="button" data-nbswitch>${pxi('nb_zoom')}<span>Быстрый переход</span><kbd>Ctrl+O</kbd></button><button type="button" data-nbzip>${pxi('nb_down')}<span>Скачать весь блокнот (.zip)</span></button>${n&&n.kind!=='canvas'?`<button type="button" data-stnb="${n.id}">${pxi('c_cards')}<span>Карточки для повторения</span></button>`:''}${n?`<hr><button type="button" class="nb-delb" data-nbdel="${n.id}">${pxi('nb_trash')}<span>${n.sid&&!nbOwns(n)?'Убрать из моего блокнота':'Удалить'}</span></button>`:''}</span></span>`;
const nbOwns=n=>!n.sid||!n.so||n.so===S.myLogin;
function nbStatusHtml(n){if(!n.sid)return `<span class="nb-st" id="nbSt" aria-live="polite" title="Заметка сохраняется сама после каждой правки. Ctrl+S — сохранить сразу">${pi('ok')} Сохранено</span>`;return `<span class="nb-st nb-live" id="nbSt" aria-live="polite">Подключаемся…</span>`}
const _RAccNB2=R.account;R.account=p=>{p=p||{};if(!S.auth||p.tab!=='nb')return _RAccNB2(p);
 if(!nbOpen())return{title:`Блокнот: ${D.brand}`,html:`<div class="wrap cb">${cabNav('nb','')}<div class="phead cb-h"><div><h1 tabindex="-1">Блокнот</h1><p class="d">Заметки, холсты, канбан-доски, фото и конспекты в одном месте</p></div></div>${nbPromo()}</div>`,after:cabCounts};
 if(p.v==='graph'){NB.view='graph';NB.cur=null;return{title:`Граф заметок: ${D.brand}`,html:`<div class="wrap cb">${cabNav('nb','')}<div class="nb-bar"><h1 class="nb-h1" tabindex="-1">Граф заметок</h1><span class="sp"></span>${nbNewMenu('')}${nbFsBtn()}${nbMoreMenu(null)}</div><div class="nb-wrap nb-grw" id="nbGraph"><p class="muted">Загружаем граф…</p></div></div>`,after:()=>{cabCounts();nbGraphMount()}}}
 if(isMob()){const m=mnPage(p);if(m)return m}
 NB.view='note';let n=NB.list.find(x=>x.id===p.n)||NB.list[0];if(!n)n=nbNew();NB.cur=n.id;nbTidy(n.id);
 return{title:`${n.title||(nbKind(n)==='canvas'?'Холст':'Блокнот')}: ${D.brand}`,html:`<div class="wrap cb">${cabNav('nb','')}${API_ON&&apiTok()?'':'<p class="nb-off small">Сервер сейчас не отвечает: заметки сохраняются на этом устройстве и уйдут на сервер, когда он ответит.</p>'}
 <div class="nb-top"><details class="nb-mlist"><summary><span>${I.menu} Мои заметки</span><b>${NB.list.length}</b></summary><div class="nb-mk"><p class="nb-mkh">Мои заметки</p>${nbTreeKids()}</div></details><button type="button" class="nb-newm" data-nbnew="${esc(n.f||'')}" aria-label="Новая заметка">＋</button></div>
 <div class="nb-bar">${nbSelHtml(n)}${n.src?`<a class="small link nb-src" href="/subject/${esc(n.src.s)}">Конспект с сайта: ${esc((byId(n.src.s)||{name:''}).name)}</a>`:''}<span class="sp"></span>${nbStatusHtml(n)}<span class="nb-ppl" id="nbPpl"></span>${nbDocsOn()?`<button type="button" class="btn btn-oo btn-sm nb-shb" data-nbshare="${n.id}" title="Пригласить по ссылке и править вместе">${pxi(n.sid?'nb_people':'nb_link')}<span>${n.sid?'Доступ':'Поделиться'}</span></button>`:''}${nbNewMenu(n.f)}${nbFsBtn()}${nbMoreMenu(n)}</div>
 <div class="nb-wrap ${nbKind(n)==='canvas'?'nb-cvw':''}" id="nbBox"><p class="muted">Загружаем редактор…</p></div></div>`,
  after:()=>{cabCounts();nbHold();nbMount(n);if(nbDocsOn()&&!NB.sharedAt){NB.sharedAt=1;nbSharedLoad()}}}};
function nbUnmount(){if(NB.api){try{NB.api.destroy()}catch{}NB.api=null}if(NB.mm){try{NB.mm.destroy()}catch{}NB.mm=null}if(NB.prov){try{NB.prov.destroy()}catch{}NB.prov=null}if(NB.ydoc){try{NB.ydoc.destroy()}catch{}NB.ydoc=null}if(NB.gr){try{NB.gr.destroy()}catch{}NB.gr=null}clearTimeout(NB.metaT);const pp=$('#nbPpl');if(pp)pp.innerHTML=''}
function nbSt(t,cls){const st=$('#nbSt');if(st){if(t.startsWith('✓ '))st.innerHTML=pi('ok')+' '+esc(t.slice(2));else st.textContent=t;st.className='nb-st'+(cls?' '+cls:'')}}
const NB_STAT={online:['● Вместе: правки видят все сразу','on'],connecting:['Подключаемся…',''],reconnecting:['Переподключаемся… правки сохраняются','warn'],offline:['Нет связи: правки сохранятся и уйдут, когда сеть вернётся','warn']};
function nbPeople(list){const b=$('#nbPpl');if(!b)return;b.innerHTML=list.slice(0,6).map(u=>`<i style="--c:${esc(u.color)}" title="${esc(u.name)} — сейчас здесь">${esc((u.name||'?').slice(0,1).toUpperCase())}</i>`).join('')+(list.length?`<small>${list.length===1?esc(list[0].name)+' здесь':'ещё '+list.length+' здесь'}</small>`:'')}
/* общий документ: подключение к серверу */
function nbConnect(docId,share,cb={}){const ydoc=new LatNB.Y.Doc();const prov=new LatNB.DocProvider(ydoc,{api,ws:nbWsUrl(),token:apiLegacy(),docId,share:share||'',user:nbMe(),
  onStatus:s=>{const v=NB_STAT[s]||NB_STAT.connecting;nbSt(v[0],v[1]);cb.status&&cb.status(s)},onRole:r=>cb.role&&cb.role(r),onMeta:m=>cb.meta&&cb.meta(m),onError:(e,code)=>{nbSt(e,'bad');cb.error&&cb.error(e,code)}});
 return{ydoc,prov}}
async function nbMount(n){const box=$('#nbBox');if(!box)return;nbUnmount();
 try{await nbLoad()}catch(e){box.innerHTML=`<p class="muted">${esc(e.message)}. Обнови страницу.</p>`;return}
 if(!$('#nbBox')||NB.cur!==n.id)return;
 if(typeof n.doc==='string'&&!n.sid){/* старый формат (HTML) переводим в документ редактора */}
 const shared=!!n.sid&&nbDocsOn();
 if(n.sid&&!nbDocsOn())nbSt('Общая заметка: сервер не отвечает, показываем сохранённую копию','warn');
 let conn=null;if(shared){conn=nbConnect(n.sid,'',{error:(e,code)=>{if(code===404||code===403){toast(e);}},meta:m=>{if(m&&m.title&&m.title!==n.title){}},role:r=>{if(NB.api&&NB.api.setReadOnly)NB.api.setReadOnly(r==='view');if(NB.mm)NB.mm.setReadOnly(r==='view')}});NB.prov=conn.prov;NB.ydoc=conn.ydoc}
 const saveLocal=()=>{clearTimeout(NB.t);NB.le=Date.now();NB.t=setTimeout(()=>{NB.t=0;nbSave();if(!shared)nbSt('✓ Сохранено')},500);if(!shared)nbSt('Сохраняем…')};
 const pushMeta=()=>{if(!shared)return;clearTimeout(NB.metaT);NB.metaT=setTimeout(()=>{api('/api/docs/'+n.sid+'/meta',{title:n.title||'',txt:(n.txt||'').slice(0,400),links:nbLinksOf(n),tags:nbTagsOf(n)}).catch(()=>{})},2500)};
 if(nbKind(n)==='canvas'){
  let ydoc=conn&&conn.ydoc;if(!ydoc){ydoc=new LatNB.Y.Doc();LatNB.canvasToY(ydoc,n.cv||{nodes:[],edges:[]});NB.ydoc=ydoc}
  else if(n.shareInit)conn.prov.on('synced',()=>{if(!n.shareInit)return;if(!ydoc.getMap('cvn').size&&n.cv&&(n.cv.nodes||[]).length)LatNB.canvasToY(ydoc,n.cv);delete n.shareInit;nbSave()});
  NB.mm=nbCvMount(box,{ydoc,prov:conn&&conn.prov,ro:false,title:n.title||'',camKey:wScope()+':'+(n.sid?'d'+n.sid:'n'+n.id),
   onTitle:t=>{if(n.title===t)return;n.title=t;n.at=Date.now();saveLocal();pushMeta();$$(`a[data-nid="${n.id}"] span`).forEach(a=>a.textContent=t||'Холст без названия');document.title=(t||'Холст')+': '+D.brand},
   onChange:cv=>{n.cv=cv;n.at=Date.now();n.txt=LatNB.canvasText(cv).slice(0,4000);saveLocal();pushMeta();nbRailSoon()}});
  nbRailDraw();return}
 const opts={sheet:mnSheet,upload:nbUpload,notes:()=>nbLinkList(n.id),openNote:h=>{LOC.hash=h},siteImport:nbSiteImport,toast,importMd:true,refTitle:nbRefTitle,
  createNote:async t=>{const x=nbCreate(t);toast('Заметка «'+t+'» создана');return{title:t,href:nbHref(x)}},
  canvasFromNote:nbCanvasFromNote,exportDoc:(k,a)=>nbExport(k,a.getJSON(),a.title()||'Заметка'),onPeople:nbPeople,
  onTag:t=>{NB.q='#'+t;nbTreeRedraw();toast('Показаны заметки с тегом #'+t)},
  appendTo:(id,nodes,html,move)=>nbAppend(n,id,nodes,html,move),
  onSave:()=>{clearTimeout(NB.t);NB.t=0;nbSave();if(!shared){nbSt('✓ Сохранено');toast('Заметка сохранена')}else toast('Общая заметка сохраняется сама, как в Google Docs')},
  onChange:(doc,title)=>{n.doc=doc;n.at=Date.now();n.txt=nbText(doc);const ch=n.title!==title;n.title=title;saveLocal();pushMeta();
   $$(`a[data-nid="${n.id}"] span`).forEach(a=>a.textContent=nbName(n));const ol=$('#nbOl');if(ol)ol.innerHTML=owOutline();nbRailSoon()}};
 if(shared){opts.collab={ydoc:conn.ydoc,provider:conn.prov,user:nbMe(),initDoc:n.shareInit?(n.doc||null):null};if(n.shareInit)conn.prov.on('synced',()=>{delete n.shareInit;nbSave()})}else opts.doc=n.doc;
 NB.api=window.LatNB.mount(box,opts);
 if(typeof n.doc==='string'&&!shared){n.doc=NB.api.editor.getJSON();n.txt=nbText(n.doc);nbSave()}
 nbRailDraw();
 if(!n.title&&!shared)NB.api.editor.commands.focus('start',{scrollIntoView:false})}
/* граф */
async function nbGraphMount(){const box=$('#nbGraph');if(!box)return;nbUnmount();try{await nbLoad()}catch(e){box.innerHTML=`<p class="muted">${esc(e.message)}</p>`;return}if(!$('#nbGraph'))return;
 const notes=NB.list.map(n=>({id:n.id,title:n.title,kind:nbKind(n),links:nbLinksOf(n).map(r=>r.startsWith('doc:')?(NB.list.find(x=>x.sid===r.slice(4))||{}).id:r).filter(Boolean),tags:nbTagsOf(n)}));
 if(!notes.length){box.innerHTML='<p class="muted">Заметок пока нет.</p>';return}
 NB.gr=LatNB.mountGraph(box,{notes,current:null,onOpen:id=>{LOC.hash='/account?tab=nb&n='+id},onTag:t=>{NB.q='#'+t;LOC.hash='/account?tab=nb'}})}
/* выбор заметки (для карты мыслей) */
function nbPickNote(title,cb,po={}){const list=nbLinkList(NB.cur);const bg=document.createElement('div');bg.className='nbs-bg';bg.id='nbPk';
 bg.innerHTML=`<div class="nbs" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="nbs-h"><h2>${esc(title)}</h2><button type="button" class="nbs-x" data-pkx aria-label="Закрыть">×</button></div><input type="search" class="nbs-q" placeholder="Найти заметку" aria-label="Найти заметку"><div class="nbs-b"></div>${po.noOff?'':'<button type="button" class="link small" data-pkoff>Убрать связь</button>'}</div>`;
 document.body.append(bg);const q=bg.querySelector('input'),b=bg.querySelector('.nbs-b');const draw=()=>{const s=norm(q.value.trim());b.innerHTML=list.filter(x=>!s||norm(x.title).includes(s)).slice(0,40).map(x=>`<button type="button" class="nbs-i" data-pkh="${esc(x.href)}"><span>${pxi(x.kind==='canvas'?'nb_canvas':'nb_note')}${esc(x.title)}</span></button>`).join('')||(list.length?`<p class="muted">Ничего не нашлось по «${esc(q.value.trim())}»</p>`:'<p class="muted">В блокноте пока нет других заметок.</p>')+(po.noOff?`<button type="button" class="btn btn-o btn-sm" data-pknew style="margin-top:8px">+ Создать заметку${q.value.trim()?` «${esc(q.value.trim().slice(0,40))}»`:''}</button>`:'')};draw();q.focus();
 const close=()=>bg.remove();q.addEventListener('input',draw);
 bg.addEventListener('click',e=>{if(e.target===bg||e.target.closest('[data-pkx]'))return close();const x=e.target.closest('[data-pkh]');if(x){close();cb({href:x.dataset.pkh})}if(e.target.closest('[data-pkoff]')){close();cb(null)}if(e.target.closest('[data-pknew]')){const t=q.value.trim()||'Новая заметка',n=nbCreate(t);close();toast('Заметка «'+t+'» создана');cb({href:nbHref(n)})}});
 bg.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Enter'){const x=b.querySelector('[data-pkh]');x&&x.click()}})}
/* быстрый переход Ctrl+O, как в Obsidian */
function nbSwitcher(){if($('#nbSw'))return;const bg=document.createElement('div');bg.className='nbs-bg';bg.id='nbSw';
 bg.innerHTML=`<div class="nbs nb-sw" role="dialog" aria-modal="true" aria-label="Быстрый переход"><input type="search" class="nbs-q" placeholder="Название заметки или карты… Enter — открыть, нет такой — создать" aria-label="Найти заметку"><div class="nbs-b"></div><p class="small muted nb-swh">↑↓ — выбрать · Enter — открыть · Esc — закрыть</p></div>`;
 document.body.append(bg);const q=bg.querySelector('input'),b=bg.querySelector('.nbs-b');let i=0,rows=[];
 const draw=()=>{const s=norm(q.value.trim());rows=[...NB.list].sort((a,b)=>(b.at||0)-(a.at||0)).filter(x=>!s||norm((x.title||'')+' '+(x.txt||'').slice(0,300)).includes(s)).slice(0,30).map(x=>({h:nbHref(x),t:x.title||'Без названия',k:nbKind(x),f:nbFName(nbNK(x))}));if(s&&!NB.list.some(x=>norm(x.title||'')===s))rows.push({create:q.value.trim(),t:'＋ Создать заметку «'+q.value.trim()+'»'});i=Math.min(i,Math.max(0,rows.length-1));
  b.innerHTML=rows.map((r,k)=>`<button type="button" class="nbs-i ${k===i?'on':''}" data-sw="${k}"><span>${r.create?'':r.k==='canvas'?pxi('nb_canvas'):pxi('nb_note')}${esc(r.t)}</span>${r.f?`<small>${esc(r.f)}</small>`:''}</button>`).join('')||'<p class="muted">Заметок нет</p>'};
 const go=k=>{const r=rows[k];if(!r)return;bg.remove();if(r.create){const n=nbCreate(r.create);LOC.hash=nbHref(n)}else LOC.hash=r.h};
 draw();q.focus();q.addEventListener('input',()=>{i=0;draw()});
 bg.addEventListener('click',e=>{if(e.target===bg)return bg.remove();const x=e.target.closest('[data-sw]');if(x)go(+x.dataset.sw)});
 bg.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();bg.remove()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();i=(i+(e.key==='ArrowDown'?1:-1)+rows.length)%Math.max(1,rows.length);draw();const on=b.querySelector('.on');on&&on.scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();go(i)}})}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='o'&&S.auth&&nbOpen()&&(/tab=nb/.test(location.search)||location.pathname.startsWith('/doc/'))){e.preventDefault();nbSwitcher()}});
/* импорт .md и архив всего блокнота */
function nbImport(){const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='.md,.markdown,.txt,.canvas,text/markdown,text/plain,application/json';i.onchange=async()=>{const fs=[...i.files];if(!fs.length)return;try{await nbLoad()}catch(e){toast(e.message);return}let last=null;
  for(const f of fs.slice(0,200)){const t=await f.text();if(/\.canvas$/i.test(f.name)){let j;try{j=JSON.parse(t)}catch{toast(f.name+': не похоже на .canvas');continue}const cv=LatNB.fromJsonCanvas(j,{resolveFile:p=>{const tt=String(p||'').split('/').pop().replace(/\.md$/i,'');const x=NB.list.find(n=>norm(n.title||'')===norm(tt));return x?x.id:null}});last=nbCreate(f.name.replace(/\.canvas$/i,''),{kind:'canvas',cv,f:''});continue}const title=f.name.replace(/\.(md|markdown|txt)$/i,'');const html=LatNB.mdToHtml(t,{link:name=>{const x=NB.list.find(n=>norm(n.title||'')===norm(name));return x?nbHref(x):null}});const hasH1=/^\s*#\s/.test(t);last=nbNew({title,doc:(hasH1?'':`<h1>${esc(title)}</h1>`)+html,f:''})}
  toast(fs.length===1?'Заметка импортирована':'Импортировано заметок: '+Math.min(fs.length,200));if(last)LOC.hash=nbHref(last)};i.click()}
async function nbZip(){try{await nbLoad();await nbLoadX()}catch(e){toast(e.message);return}const files=[];
 const host=document.createElement('div');host.style.cssText='position:fixed;left:-9999px;top:0;width:800px';document.body.appendChild(host);
 for(const n of NB.list){const dir=nbNK(n)?(nbDir(n.f)?nbPath(n.f):nbFName(n.f)).split(' / ').map(s=>LatNB.safeName(s)).join('/')+'/':'';const name=LatNB.safeName(n.title||'Без названия');
  if(nbKind(n)==='canvas'){const cv=n.cv||{nodes:[],edges:[]};files.push({path:dir+name+'.canvas',text:JSON.stringify(LatNB.toJsonCanvas(cv,{fileTitle:r=>nbRefTitle(r)||'Заметка'}),null,'\t')});files.push({path:dir+name+' (текстом).md',text:LatNB.canvasToMd(cv,n.title)});continue}
  let doc=n.doc;if(typeof doc==='string'){const a=LatNB.mount(host,{doc,readOnly:true});doc=a.getJSON();a.destroy()}
  files.push({path:dir+name+'.md',text:doc?LatNB.toMd(doc,{title:nbRefTitle}):''})}
 host.remove();LatNBX.exportZip(files,'Блокнот latisha');toast('Архив готов: '+plural(files.length,'файл','файла','файлов')+' .md — открывается в Obsidian как хранилище')}

/* ---------- «Поделиться»: заметка становится общим документом ---------- */
async function nbShare(id){const n=NB.list.find(x=>x.id===id);if(!n)return;if(!nbDocsOn()){toast('Совместная правка работает, когда сервер сайта на связи');return}
 if(!n.sid){if(!await ask('Сделать заметку общей? Ты получишь ссылку: кто откроет её, сможет читать или править вместе с тобой в реальном времени. Заметка останется в твоём блокноте.'))return;
  try{const r=await api('/api/docs',{title:n.title||'',kind:nbKind(n)});n.sid=r.doc.id;n.so=S.myLogin;n.shareInit=true;nbSave();await api('/api/docs/'+n.sid+'/share',{mode:'edit'});NB.shared=NB.shared.filter(d=>d.id!==n.sid);nbTreeRedraw();nbMount(n);const b=$(`[data-nbshare="${n.id}"]`);if(b)b.innerHTML=pxi('nb_people')+'<span>Доступ</span>'}catch(e){toast(e.message);return}}
 nbShareDlg(n.sid,n.title)}
async function nbShareDlg(sid,title){let d;try{d=(await api('/api/docs/'+sid)).doc}catch(e){toast(e.message);return}
 const bg=document.createElement('div');bg.className='nbs-bg';bg.id='nbShD';document.body.append(bg);
 const draw=()=>{const url=d.share&&d.share.t?`${location.origin}/doc/${sid}?share=${d.share.t}`:'';const mode=d.share&&d.share.mode||'off',owner=d.owner===S.myLogin||S.admin;
  bg.innerHTML=`<div class="nbs nb-shd" role="dialog" aria-modal="true" aria-labelledby="nbShH"><div class="nbs-h"><h2 id="nbShH">Совместный доступ</h2><button type="button" class="nbs-x" data-shx aria-label="Закрыть">×</button></div>
  <p class="muted small">«${esc(d.title||title||'Без названия')}» — правки видны всем сразу, у каждого свой цветной курсор с именем. Открыть могут только студенты, вошедшие на сайт.</p>
  <label class="fl">Кто открывает по ссылке<select class="f" data-shmode><option value="edit" ${mode==='edit'?'selected':''}>Может редактировать</option><option value="view" ${mode==='view'?'selected':''}>Может только читать</option><option value="off" ${mode==='off'?'selected':''}>Ссылка выключена</option></select></label>
  ${url&&mode!=='off'?`<div class="nb-shl"><input class="f" readonly value="${esc(url)}" aria-label="Ссылка на документ"><button type="button" class="btn btn-o btn-sm" data-shcopy>Скопировать</button></div><p class="small muted">Можно отправить в Telegram или в чат проекта. <button type="button" class="link small" data-shregen>Сделать новую ссылку</button> — старая перестанет работать.</p>`:'<p class="small muted">Ссылка выключена: открыть могут только те, кто уже есть в списке.</p>'}
  <p class="nb-rc">Доступ есть · ${1+d.members.length}</p><div class="nb-shm"><div><b>${esc(d.ownerName||d.owner)}</b><small>автор</small></div>${d.members.map(m=>`<div><b>${esc(m.name)}</b><small>${m.role==='edit'?'редактирует':'читает'}${d.online.includes(m.login)?' · сейчас здесь':''}</small>${owner?`<button type="button" class="link small au-bad" data-shkick="${esc(m.login)}">Убрать</button>`:''}</div>`).join('')}</div></div>`};
 draw();const close=()=>bg.remove();
 bg.addEventListener('click',async e=>{if(e.target===bg||e.target.closest('[data-shx]'))return close();
  if(e.target.closest('[data-shcopy]')){const i=bg.querySelector('.nb-shl input');try{await navigator.clipboard.writeText(i.value);toast('Ссылка скопирована')}catch{i.select();document.execCommand('copy');toast('Ссылка скопирована')}return}
  if(e.target.closest('[data-shregen]')){if(!yes('Сделать новую ссылку? По старой больше никто не войдёт (кто уже вошёл — останется).'))return;try{d=(await api('/api/docs/'+sid+'/share',{mode:d.share&&d.share.mode||'edit',regen:1})).doc;draw();toast('Новая ссылка готова')}catch(x){toast(x.message)}return}
  const k=e.target.closest('[data-shkick]');if(k){if(!yes('Убрать доступ?'))return;try{d=(await api('/api/docs/'+sid+'/kick',{login:k.dataset.shkick})).doc;draw()}catch(x){toast(x.message)}}});
 bg.addEventListener('change',async e=>{if(!e.target.matches('[data-shmode]'))return;try{d=(await api('/api/docs/'+sid+'/share',{mode:e.target.value})).doc;draw();toast(e.target.value==='off'?'Ссылка выключена':e.target.value==='view'?'По ссылке — только чтение':'По ссылке можно править')}catch(x){toast(x.message)}});
 bg.addEventListener('keydown',e=>{if(e.key==='Escape')close()})}

/* ---------- меню «＋ Создать» и «⋯», события ---------- */
document.addEventListener('click',e=>{let b;
 if(b=e.target.closest('[data-nbdd]')){e.preventDefault();const m=document.querySelector(`[data-nbddm="${b.dataset.nbdd}"]`),open=m.hidden;$$('[data-nbddm]').forEach(x=>x.hidden=true);$$('[data-nbdd]').forEach(x=>x.setAttribute('aria-expanded','false'));m.hidden=!open;b.setAttribute('aria-expanded',String(open));return}
 if(!e.target.closest('.nb-dd2'))$$('[data-nbddm]').forEach(x=>x.hidden=true);
 if(b=e.target.closest('[data-nbnewmap]')){e.preventDefault();if(!nbOpen())return;const tpl=b.dataset.tpl||'blank';const n=nbCreate({kanban:'Канбан-доска',mind:'Карта идей'}[tpl]||'',{kind:'canvas',tpl:tpl==='blank'?'':tpl,f:b.dataset.nbnewmap||''});LOC.hash=nbHref(n);return}
 if(e.target.closest('[data-nbimport]')){e.preventDefault();$$('[data-nbddm]').forEach(x=>x.hidden=true);nbImport();return}
 if(e.target.closest('[data-nbzip]')){e.preventDefault();$$('[data-nbddm]').forEach(x=>x.hidden=true);nbZip();return}
 if(e.target.closest('[data-nbswitch]')){e.preventDefault();$$('[data-nbddm]').forEach(x=>x.hidden=true);nbSwitcher();return}
 if(b=e.target.closest('[data-nbshare]')){e.preventDefault();nbShare(b.dataset.nbshare);return}
 if(b=e.target.closest('[data-nbtag]')){e.preventDefault();NB.q='#'+b.dataset.nbtag;nbTreeRedraw();const i=$$('#nbQ').find(x=>x.closest('.ow-l'))||$('#nbQ');if(i){i.focus()}return}});

/* ---------- /doc/<id>: общий документ (проекта или по ссылке) ---------- */
R.doc=(p,id)=>{NB.view='note';NB.cur='doc:'+id;NB.docMeta={id};
 return{title:`Документ: ${D.brand}`,html:`<div class="wrap cb">${cabNav('nb','')}<div class="nb-bar"><a class="small link nb-back" id="docBack" href="/account?tab=nb">← Блокнот</a><span class="sp"></span><span class="nb-st" id="nbSt" aria-live="polite">Открываем…</span><span class="nb-ppl" id="nbPpl"></span><span class="nb-dact" id="docAct"></span>${nbFsBtn()}</div><div class="nb-wrap" id="nbBox"><p class="muted">Открываем документ…</p></div></div>`,after:()=>{cabCounts();docMount(id,p.share||'')}}};
async function docMount(id,share){const box=$('#nbBox');if(!box)return;const mt=NB.mt=(NB.mt||0)+1;nbUnmount();await API_READY;
 if(!nbDocsOn()){box.innerHTML='<div class="card pad"><p>Общие документы хранятся на сервере сайта, а он сейчас не отвечает. Попробуй через пару минут.</p></div>';nbSt('Сервер не отвечает','bad');return}
 let meta;try{meta=(await api('/api/docs/'+id+(share?'?share='+encodeURIComponent(share):''))).doc}catch(e){box.innerHTML=`<div class="card pad nb-deny"><h2>${e.status===403?'Нет доступа':'Документ не открылся'}</h2><p>${esc(e.message)}</p><a class="btn btn-oo btn-sm" href="/account?tab=nb">В блокнот</a></div>`;nbSt('');return}
 if(share)history.replaceState(null,'',location.pathname);
 NB.docMeta=meta;try{await nbLoad()}catch(e){box.innerHTML=`<p class="muted">${esc(e.message)}</p>`;return}if(!$('#nbBox')||NB.cur!=='doc:'+id||NB.mt!==mt)return;
 const pr=meta.pid&&(S.projects||[]).find(x=>x.id===meta.pid),back=$('#docBack');
 if(back){if(meta.pid){const pn=((myProj()||[]).find(x=>x.id===meta.pid)||(WS.p&&WS.p.id===meta.pid?WS.p:null)||{}).name;back.href='/project/'+meta.pid+'?v=docs';if(!isMob())back.innerHTML=`← ${pn?`Проект «${esc(pn)}»`:'Проект'} / Документы`;if(!$('.nb-ptag'))back.insertAdjacentHTML('afterend','<span class="tag nb-ptag" title="Файл проекта: правят все участники">Общий файл проекта</span>')}else{if(meta.from&&!$('.nb-ptag'))back.insertAdjacentHTML('afterend',`<span class="tag nb-ptag">из проекта «${esc(meta.from)}»</span>`);const own=NB.list.find(x=>x.sid===id);if(own){back.href=nbHref(own);if(!isMob())back.textContent='← В моём блокноте'}}}
 const mine=NB.list.find(x=>x.sid===id),act=$('#docAct');
 const drawAct=()=>{if(!act)return;act.innerHTML=`${meta.role==='edit'?`<button type="button" class="btn btn-oo btn-sm" data-docshare="${id}">${pxi('nb_people')}<span>Доступ</span></button>`:'<span class="tag">Только чтение</span>'}${!meta.pid&&!NB.list.find(x=>x.sid===id)&&nbOpen()?`<button type="button" class="btn btn-oo btn-sm" data-docadd="${id}" title="Документ появится в дереве заметок, на графе и в поиске">＋ В мой блокнот</button>`:''}${meta.owner===S.myLogin||S.admin?`<button type="button" class="link small au-bad" data-docdel="${id}">Удалить</button>`:''}`};drawAct();
 const conn=nbConnect(id,share,{role:r=>{meta.role=r;if(NB.api&&NB.api.setReadOnly)NB.api.setReadOnly(r==='view');if(NB.mm)NB.mm.setReadOnly(r==='view');drawAct()},error:(e,code)=>{if(code===404||code===403)box.insertAdjacentHTML('afterbegin',`<p class="nb-off">${esc(e)}</p>`)}});NB.prov=conn.prov;NB.ydoc=conn.ydoc;
 const setTitle=t=>{document.title=(t||'Без названия')+' — '+D.brand;meta.title=t;const m=NB.list.find(x=>x.sid===id);if(m&&m.title!==t){m.title=t;nbSave();$$(`a[data-nid="${m.id}"] span`).forEach(a=>a.textContent=t||'Без названия')}};
 setTitle(meta.title);
 const push=(t,txt,links,tags)=>{if(meta.role!=='edit')return;clearTimeout(NB.metaT);NB.metaT=setTimeout(()=>api('/api/docs/'+id+'/meta',{title:t,txt:(txt||'').slice(0,400),links,tags}).catch(()=>{}),2500)};
 if(meta.kind==='canvas'){let tpl=null;try{tpl=sessionStorage.getItem('latisha_cvtpl_'+id)}catch{}if(tpl&&meta.role==='edit')conn.prov.on('synced',()=>{try{if(!sessionStorage.getItem('latisha_cvtpl_'+id))return;sessionStorage.removeItem('latisha_cvtpl_'+id)}catch{}if(!conn.ydoc.getMap('cvn').size)LatNB.canvasToY(conn.ydoc,LatNB.canvasTemplate(tpl))});NB.mm=nbCvMount(box,{ydoc:conn.ydoc,prov:conn.prov,ro:meta.role==='view',title:meta.title||'',camKey:wScope()+':d'+id,...(meta.pid&&meta.role==='edit'?{toTask:async t=>{const lines=t.replace(/[#*_`>]/g,'').split('\n').map(x=>x.trim()).filter(Boolean);if(!lines.length){toast('В карточке нет текста');return}try{await api(`/api/projects/${meta.pid}/op`,{op:'task_save',task:{t:lines[0].slice(0,160),col:'todo',n:[lines.slice(1).join('\n'),`Из доски «${meta.title||'Доска идей'}»: ${location.origin}/doc/${id}`].filter(Boolean).join('\n\n').slice(0,2000)}});WS.docs=null;toast('Задача «'+lines[0].slice(0,40)+'» добавлена в канбан проекта')}catch(x){toast(x.message)}}}:{}),
   onTitle:t=>{if(t!==meta.title){setTitle(t);push(t,meta._txt||'',meta._links||[],[])}},
   onChange:cv=>{const m=NB.list.find(x=>x.sid===id);if(m){m.cv=cv;m.at=Date.now();nbSave()}meta._txt=LatNB.canvasText(cv);meta._links=[...new Set(cv.nodes.filter(x=>x.type==='file'&&x.file).map(x=>x.file))];push(meta.title,meta._txt,meta._links,[])}});nbRailDraw();return}
 /* новый документ пуст: сразу ставим строку названия, иначе открывался чистый лист без подсказки */const first=meta.role==='edit'?{type:'doc',content:[{type:'heading',attrs:{level:1},...(meta.title?{content:[{type:'text',text:meta.title}]}:{})},{type:'paragraph'}]}:null;
 NB.api=LatNB.mount(box,{collab:{ydoc:conn.ydoc,provider:conn.prov,user:nbMe(),initDoc:first},readOnly:meta.role==='view',upload:nbUpload,toast,notes:()=>nbLinkList('doc:'+id),openNote:h=>{LOC.hash=h},refTitle:nbRefTitle,importMd:true,titlePh:'Название документа',
  exportDoc:(k,a)=>nbExport(k,a.getJSON(),a.title()||meta.title||'Документ'),onPeople:nbPeople,canvasFromNote:nbOpen()?nbCanvasFromNote:null,
  createNote:nbOpen()?async t=>{const x=nbCreate(t);toast('Заметка «'+t+'» создана в твоём блокноте');return{title:t,href:nbHref(x)}}:null,
  onChange:(doc,t)=>{if(t!==meta.title)setTitle(t);const txt=nbText(doc),m=NB.list.find(x=>x.sid===id);if(m){m.doc=doc;m.txt=txt;m.at=Date.now();nbSave()}push(t,txt,LatNB.docLinks(doc),nbTagsOf({txt}));const ol=$('#nbOl');if(ol)ol.innerHTML=owOutline()}});
 nbRailDraw()}
document.addEventListener('click',async e=>{let b;
 if(b=e.target.closest('[data-docshare]')){e.preventDefault();nbShareDlg(b.dataset.docshare,NB.docMeta&&NB.docMeta.title);return}
 if(b=e.target.closest('[data-docadd]')){e.preventDefault();const id=b.dataset.docadd,m=NB.docMeta||{};const n=nbNew({title:m.title||'',doc:null,f:''});n.sid=id;n.so=m.owner;if(m.kind==='canvas'){n.kind='canvas';n.cv=NB.mm?NB.mm.getJSON():{nodes:[],edges:[]}}else if(NB.api){n.doc=NB.api.getJSON();n.txt=nbText(n.doc)}nbSave();nbTreeRedraw();b.remove();toast('Документ добавлен в твой блокнот: он в дереве заметок, на графе и в поиске');return}
 if(b=e.target.closest('[data-docdel]')){e.preventDefault();if(!yes('Удалить документ для всех? Его больше никто не откроет.'))return;try{await api('/api/docs/'+b.dataset.docdel+'/delete',{});const id=b.dataset.docdel;NB.list=NB.list.filter(x=>x.sid!==id);nbSave();toast('Документ удалён');const pid=NB.docMeta&&NB.docMeta.pid;LOC.hash=pid?'/project/'+pid+'?v=docs':'/account?tab=nb'}catch(x){toast(x.message)}}});

/* ---------- вкладка «Документы» в проекте ---------- */
function wsDocs(){if(WS.demo)return '<div class="card pad"><p class="muted">В демо-проекте документов нет. Создай свой проект — и пишите документы и рисуйте холсты вместе с командой.</p></div>';
 return `<div class="ws-nb ws-dnb"><button type="button" class="btn btn-o btn-sm" data-wsdocnew="note">＋ Документ</button><button type="button" class="btn btn-oo btn-sm" data-wsdocnew="canvas">＋ Холст</button><button type="button" class="btn btn-oo btn-sm" data-wsdocnew="canvas" data-tpl="kanban" title="Свободная доска для идей. Задачи со сроками и исполнителями — во вкладке «Канбан»">＋ Доска идей</button><span class="small muted">Пишите вместе в реальном времени. Карточку с доски можно сделать задачей проекта: правый клик → «Создать задачу проекта».</span></div><div id="wsDocsL">${WS.docs&&WS.docs.pid===WS.p.id?wsDocsList(WS.docs.list):'<p class="muted">Загружаем документы…</p>'}</div>`}
const wsDocsList=list=>list.length?`<div class="ws-docs">${list.map(d=>`<a class="ws-doc" href="/doc/${d.id}"><i class="ow-ic bg-${d.kind==='canvas'?'teal':'orange'}">${emblem(d.kind==='canvas'?'nb_canvas':'c_nb')}</i><b>${esc(d.title||'Без названия')}</b><span>${d.txt?esc(d.txt.slice(0,110)):d.kind==='canvas'?'Холст':'Пустой документ'}</span><small>${d.at?esc(fmtDT(d.at)):''}${d.by?' · '+esc(wsName(d.by)):''}${d.online&&d.online.length?` · <em>сейчас: ${d.online.map(l=>esc(wsName(l))).join(', ')}</em>`:''}</small></a>`).join('')}</div>`:'<div class="card pad ws-dempty"><p><b>Документов пока нет.</b> Здесь живут общие тексты проекта: план, протоколы встреч, черновик презентации, холсты и канбан-доски. Всё, что пишет один, сразу видят остальные.</p></div>';
async function wsDocsLoad(){if(WS.demo||!WS.p)return;if(!nbDocsOn()){const l=$('#wsDocsL');if(l)l.innerHTML='<p class="muted">Документы проекта хранятся на сервере, а он сейчас не отвечает.</p>';return}
 if(WS.docs&&WS.docs.pid===WS.p.id&&Date.now()-WS.docs.at<8000)return;
 try{const r=await api('/api/docs?pid='+encodeURIComponent(WS.p.id));WS.docs={pid:WS.p.id,list:r.docs||[],at:Date.now()};const l=$('#wsDocsL');if(l&&WS.tab==='docs')l.innerHTML=wsDocsList(WS.docs.list)}catch(e){const l=$('#wsDocsL');if(l)l.innerHTML=`<p class="muted">${esc(e.message)}</p>`}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-wsdocnew]');if(!b||!WS.p)return;e.preventDefault();if(!nbDocsOn()){toast('Сервер сайта сейчас не отвечает');return}b.disabled=true;
 try{const tpl=b.dataset.tpl||'';const r=await api('/api/docs',{title:tpl==='kanban'?'Доска идей':'',kind:b.dataset.wsdocnew,pid:WS.p.id});if(tpl)try{sessionStorage.setItem('latisha_cvtpl_'+r.doc.id,tpl)}catch{}WS.docs=null;LOC.hash='/doc/'+r.doc.id}catch(x){toast(x.message);b.disabled=false}});

document.addEventListener('click',e=>{let b;
 if(b=e.target.closest('[data-nbnew]')){e.preventDefault();if(!nbOpen())return;const n=nbFresh(b.dataset.nbnew||'');LOC.hash='/account?tab=nb&n='+n.id;return}
 if(b=e.target.closest('[data-nbgo]')){NB.api&&NB.api.focusPos(+b.dataset.nbgo);return}
 if(b=e.target.closest('[data-nbdel]')){const n=NB.list.find(x=>x.id===b.dataset.nbdel);if(!n)return;if(!b.dataset.arm){b.dataset.arm=1;b.lastChild.textContent=n.sid&&nbOwns(n)?'Удалить для всех?':'Точно удалить?';return}
  if(n.sid&&nbDocsOn()){if(nbOwns(n)){if(!yes('Это общая заметка. Удалить её для всех, кому ты давал ссылку?'))return;api('/api/docs/'+n.sid+'/delete',{}).catch(x=>toast(x.message))}else api('/api/docs/'+n.sid+'/leave',{}).catch(()=>{})}
  NB.list=NB.list.filter(x=>x.id!==n.id);nbSave();if(!NB.list.length)nbNew();if(isMob()&&NB.cur!==n.id){nbTreeRedraw();toast('Заметка удалена');return}LOC.hash=isMob()?'/account?tab=nb':'/account?tab=nb&n='+NB.list[0].id;return}
 if(b=e.target.closest('[data-nbtake]')){e.preventDefault();nbTake(b)}});
document.addEventListener('change',async e=>{if(e.target.id!=='nbF')return;const n=NB.list.find(x=>x.id===NB.cur);if(!n)return;if(e.target.value==='__new'){const d=await nbDirNew();if(!d){e.target.value=n.f||'';return}n.f=d.id;nbSave();rerender();toast('Папка «'+d.name+'» создана, заметка в ней');return}n.f=e.target.value;nbSave();$$('#nbQ').forEach(i=>{const k=i.closest('.ow-kids, .nb-mk');if(k)k.innerHTML=nbTreeKids()});toast('Заметка перенесена: '+nbFName(n.f))});
document.addEventListener('input',e=>{if(e.target.id!=='nbQ')return;NB.q=e.target.value;const pos=e.target.selectionStart;$$('#nbQ').forEach(i=>{const k=i.closest('.ow-kids, .nb-mk');if(k){k.innerHTML=nbTreeKids()}});const ni=$$('#nbQ').find(i=>i.closest('.ow-l'))||$('#nbQ');if(ni){ni.focus();try{ni.setSelectionRange(pos,pos)}catch{}}});

/* перенос или копия выделенного текста в другую заметку */
function nbAppend(cur,id,nodes,html,move){let t=id?NB.list.find(x=>x.id===id):null;if(t&&t.sid){toast('Это общая заметка: открой её и вставь текст там, чтобы правку увидели все');return false}if(id&&String(id).startsWith('doc:')){toast('Переносить можно только в свои заметки');return false}
 if(!t){t=nbNew({doc:html,f:cur.f||'',title:''});}
 else{if(t.doc&&typeof t.doc==='object'){t.doc.content=[...(t.doc.content||[]),...nodes]}else t.doc=(t.doc||'')+html;t.at=Date.now();t.txt=nbText(t.doc)}
 t.txt=nbText(t.doc);nbSave();
 toast(`${move?'Перенесено':'Скопировано'} в «${t.title||'новую заметку'}»`);
 const k=$$('#nbQ').map(i=>i.closest('.ow-kids, .nb-mk')).filter(Boolean);k.forEach(x=>x.innerHTML=nbTreeKids());return true}
/* «С сайта»: конспекты тем и файлы предметов прямо в заметку */
let NBS=null;
function nbSiteImport(insert){NBS={insert,sid:null};const fav=myFav(),rest=SUBJECTS.filter(s=>!S.fav.includes(s.id)&&!s.vuc);
 document.body.insertAdjacentHTML('beforeend',`<div class="nbs-bg" id="nbsBg"><div class="nbs" role="dialog" aria-modal="true" aria-labelledby="nbsH"><div class="nbs-h"><h2 id="nbsH">Вставить с сайта</h2><button type="button" class="ow-ib" data-nbsx aria-label="Закрыть">✕</button></div><input type="search" id="nbsQ" placeholder="Найти предмет" aria-label="Найти предмет"><div class="nbs-b" id="nbsB">${nbsSubj(fav,rest,'')}</div></div></div>`);
 $('#nbsQ').focus()}
const nbsSubj=(fav,rest,q)=>{q=norm(q);const f=s=>!q||qHit(s.name+' '+(s.alias||''),q);const row=s=>`<button type="button" class="nbs-i" data-nbss="${s.id}"><i class="ow-dot bg-${(KIND[kindOf(s)]||[])[1]||'orange'}"></i>${esc(s.name)}</button>`;const a=fav.filter(f),b=rest.filter(f).slice(0,40);
 let V=[];try{V=VSUBJ.filter(s=>!S.fav.includes(s.id)).filter(f)}catch{}return (a.length?`<p class="nbs-c">Мои предметы</p>${a.map(row).join('')}`:'')+(b.length?`<p class="nbs-c">Все предметы</p>${b.map(row).join('')}`:'')+(V.length?`<p class="nbs-c">Военная кафедра</p>${V.map(row).join('')}`:'')+(!a.length&&!b.length&&!V.length?'<p class="muted">Ничего не нашлось</p>':'')};
async function nbsOpen(sid){const s=byId(sid),B=$('#nbsB');if(!B)return;NBS.sid=sid;$('#nbsQ').hidden=true;B.innerHTML='<p class="muted">Загружаем…</p>';let d=null;try{const r=await wLoad(wKey('subject',sid));d=r&&r.data}catch{}
 if(!$('#nbsB'))return;d=d||{};const tops=(d.topics||[]).filter(t=>t.body),mats=d.materials||[],cn=has('notes')||S.admin,ct=has('tests')||S.admin;
 B.innerHTML=`<button type="button" class="link nbs-back" data-nbsback>← Все предметы</button><h3>${esc(s?s.name:'')}</h3>
 <p class="nbs-c">Конспекты тем</p>${!cn?lockNote('notes','Конспекты'):tops.length?tops.map((t,i)=>`<button type="button" class="nbs-i" data-nbst="${i}"><span>${i+1}. ${esc(t.title)}</span><em>Вставить</em></button>`).join('')+`<button type="button" class="nbs-i nbs-all" data-nbst="all"><span>Все конспекты предмета</span><em>Вставить</em></button>`:'<p class="muted small">Конспектов пока нет.</p>'}
 <p class="nbs-c">Файлы: контрольные и экзамены прошлых лет</p>${!ct?lockNote('tests','Файлы'):mats.some(m=>(m.files||[]).length)?mats.flatMap((m,mi)=>(m.files||[]).map((f,fi)=>`<button type="button" class="nbs-i" data-nbsf="${mi}|${fi}"><span>${pi('clip')} ${esc(f.name)}<small>${esc(m.title||m.kind||'')}${m.year?', '+m.year:''}</small></span><em>Вставить</em></button>`)).join(''):'<p class="muted small">Файлов пока нет.</p>'}`;
 NBS.d=d;NBS.s=s}
const nbsClose=()=>{const b=$('#nbsBg');if(b)b.remove();NBS=null};
document.addEventListener('click',e=>{if(!NBS)return;let b;
 if(e.target.id==='nbsBg'||e.target.closest('[data-nbsx]'))return nbsClose();
 if(b=e.target.closest('[data-nbss]'))return nbsOpen(b.dataset.nbss);
 if(e.target.closest('[data-nbsback]')){$('#nbsQ').hidden=false;$('#nbsB').innerHTML=nbsSubj(myFav(),SUBJECTS.filter(s=>!S.fav.includes(s.id)&&!s.vuc),$('#nbsQ').value);return}
 if(b=e.target.closest('[data-nbst]')){const tops=(NBS.d.topics||[]).filter(t=>t.body),list=b.dataset.nbst==='all'?tops:[tops[+b.dataset.nbst]];const html=list.map(t=>`<h2>${esc(t.title)}</h2><p><em>Конспект с сайта · ${esc(NBS.s.name)}</em></p>${wClean(t.body)}`).join('');NBS.insert(html);toast(list.length>1?`Вставлено конспектов: ${list.length}`:'Конспект вставлен');return nbsClose()}
 if(b=e.target.closest('[data-nbsf]')){const [mi,fi]=b.dataset.nbsf.split('|').map(Number),m=NBS.d.materials[mi],f=m.files[fi];const img=/^image\//.test(f.mime||'')||/\.(png|jpe?g|webp|gif)$/i.test(f.name||'');NBS.insert(img?`<p><img loading="lazy" decoding="async" src="${esc(f.url)}" alt="${esc(f.name)}"></p>`:`<p><a href="${esc(f.url)}">${esc(f.name)}</a> <em>(${esc(m.title||m.kind||'')}${m.year?', '+m.year:''})</em></p>`);toast('Файл вставлен в заметку');return nbsClose()}});
document.addEventListener('input',e=>{if(e.target.id==='nbsQ'&&NBS)$('#nbsB').innerHTML=nbsSubj(myFav(),SUBJECTS.filter(s=>!S.fav.includes(s.id)&&!s.vuc),e.target.value)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&NBS)nbsClose()});

/* свои папки блокнота */
async function nbDirNew(par=''){const name=((await askDlg(par?'Название папки внутри «'+nbFName(par)+'»':'Название папки',{input:''}))||'').trim().slice(0,40);if(!name)return null;const d={id:'d-'+wUid(),name};if(par&&nbDir(par))d.p=par;NB.dirs.push(d);nbDirSave();return d}
/* вид списка и действия с заметкой из списка: правая кнопка или удержание */
function nbRowMenu(a,x,y){const n=NB.list.find(z=>z.id===a.dataset.nid);if(!n)return;const pin=nbPins().includes(n.id);ctxMenu(`<button type="button" data-a="pin">${msI('pin')}${pin?'Открепить':'Закрепить наверху'}</button><button type="button" data-nbmv="n:${n.id}">${pxi('nb_folder')}В папку…</button>${nbDocsOn()&&!isMob()?`<button type="button" data-nbshare="${n.id}">${pxi('nb_people')}${n.sid?'Доступ':'Поделиться'}</button>`:''}<button type="button" class="bad" data-nbdel="${n.id}">${pxi('nb_trash')}${n.sid&&!nbOwns(n)?'Убрать из блокнота':'Удалить'}</button>`,x,y,(b,shut)=>{if(b.dataset.a==='pin'){store.set('nbpin',pin?nbPins().filter(z=>z!==n.id):[n.id,...nbPins()].slice(0,20));nbTreeRedraw();return}if(b.dataset.nbdel){setTimeout(()=>{if(!NB.list.includes(n))shut()},60);return true}},`<div class="mg-if sm"><b>${esc(nbName(n))}</b></div>`)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-nbvw]');if(b){store.set('nbView',b.dataset.nbvw);nbTreeRedraw()}});
const nbHold=()=>holdMenu(document.body,'.nb-tree a[data-nid]',nbRowMenu);
const nbTreeRedraw=()=>$$('#nbQ').forEach(i=>{const k=i.closest('.ow-kids, .nb-mk');if(k)k.innerHTML=nbTreeKids()});
document.addEventListener('click',async e=>{let b;
 if(b=e.target.closest('[data-nbdnew]')){e.preventDefault();$$('[data-nbddm]').forEach(x=>x.hidden=true);const d=await nbDirNew();if(!d)return;nbTreeRedraw();const s=$('#nbF');if(s){const n=NB.list.find(x=>x.id===NB.cur);if(n)s.closest('label').outerHTML=nbSelHtml(n)}toast('Папка «'+d.name+'» создана. Нажми «+» рядом с ней, чтобы добавить заметку');return}
 if(b=e.target.closest('[data-nbdren]')){e.preventDefault();const d=nbDir(b.dataset.nbdren);if(!d)return;const name=(askIn('Новое название папки',d.name)||'').trim().slice(0,40);if(!name)return;d.name=name;nbDirSave();nbTreeRedraw();return}
 if(b=e.target.closest('[data-nbddel]')){e.preventDefault();nbDirDel(b.dataset.nbddel);return}});

/* перенос заметок и папок: перетаскивание мышью, меню «⋯» и окно «Переместить в…» */
const nbSelSync=()=>{const s=$('#nbF'),n=NB.list.find(x=>x.id===NB.cur);if(s&&n)s.closest('label').outerHTML=nbSelHtml(n)};
const nbOpenF=f=>{if(!f)return;const c=nbFC();let x=f,g=0;const o=new Set(c);while(x&&g++<60){o.delete(x);x=nbDir(x)?nbDK(nbDir(x)):''}if(o.size!==c.length)store.set('nb_fc',[...o])};
function nbMoveNote(id,f){const n=NB.list.find(x=>x.id===id);if(!n)return;f=f||'';if(nbNK(n)===f)return;n.f=f;nbSave();nbOpenF(f);nbTreeRedraw();if(id===NB.cur)nbSelSync();toast('Заметка «'+(n.title||'Без названия')+'» → '+nbFName(f))}
function nbMoveDir(id,p){const d=nbDir(id);if(!d)return;p=p||'';if(p&&!nbDir(p)){toast('Папку можно положить только в свою папку, не в папку предмета');return}if(p&&nbUnder(p,id)){toast('Нельзя положить папку внутрь самой себя');return}if(nbDK(d)===p)return;if(p)d.p=p;else delete d.p;nbDirSave();nbOpenF(p);nbTreeRedraw();nbSelSync();toast('Папка «'+d.name+'» → '+(p?nbPath(p):'верхний уровень'))}
async function nbDirDel(id){const d=nbDir(id);if(!d)return;const par=nbDK(d),k=NB.list.filter(n=>n.f===d.id).length,sub=nbSub(d.id).length;
 const dst=par?'«'+nbFName(par)+'»':null;if(!await ask(`Удалить папку «${d.name}»?${k||sub?' Ничего не потеряется: '+[k?`заметки (${k}) перейдут в ${dst||'«Без папки»'}`:'',sub?`вложенные папки (${sub}) — ${dst?'в '+dst:'на верхний уровень'}`:''].filter(Boolean).join(', ')+'.':''}`))return;
 NB.list.forEach(n=>{if(n.f===d.id)n.f=par});NB.dirs.forEach(x=>{if(x.p===d.id){if(par)x.p=par;else delete x.p}});NB.dirs=NB.dirs.filter(x=>x.id!==d.id);nbDirSave();nbSave();rerender()}
const nbFmClose=()=>{const m=$('#nbFm');if(m)m.remove()};
function nbFmOpen(btn){nbFmClose();const f=btn.dataset.nbfm,d=nbDir(f);if(!d)return;const m=document.createElement('div');m.id='nbFm';m.className='nb-fm';m.setAttribute('role','menu');
 m.innerHTML=`<button type="button" role="menuitem" data-nbdsub="${f}">▣ Новая папка внутри</button><button type="button" role="menuitem" data-nbmv="d:${f}">⇄ Переместить в…</button><button type="button" role="menuitem" data-nbdren="${f}">Переименовать</button><button type="button" role="menuitem" class="nb-fm-del" data-nbddel="${f}">× Удалить папку</button>`;
 document.body.append(m);const r=btn.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;m.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';m.style.top=(r.bottom+h+8>innerHeight?Math.max(8,r.top-h-4):r.bottom+4)+'px';m.querySelector('button').focus()}
function nbMoveDlg(t,id){nbFmClose();nbsClose();const isD=t==='d',it=isD?nbDir(id):NB.list.find(x=>x.id===id);if(!it)return;const cur=isD?nbDK(it):nbNK(it);
 const row=(v,label,dep=0,sub='')=>`<button type="button" class="nbs-i ${v===cur?'on':''}" data-nbmvto="${esc(v)}" style="padding-left:${10+dep*18}px" ${v===cur?'aria-current="true"':''}><span>${esc(label)}${sub?`<small>${esc(sub)}</small>`:''}</span>${v===cur?'<em>сейчас здесь</em>':''}</button>`;
 const own=nbDirFlat('',0,isD?id:'');const fav=myFav().filter(s=>!nbDir(s.id));const subj=isD?[]:[...new Map([...fav.map(s=>[s.id,s.name]),...(cur&&!nbDir(cur)&&byId(cur)?[[cur,byId(cur).name]]:[])]).entries()];
 const bg=document.createElement('div');bg.id='nbsBg';bg.className='nbs-bg';bg.dataset.nbmvi=t+':'+id;
 bg.innerHTML=`<div class="nbs" role="dialog" aria-modal="true" aria-label="Переместить"><div class="nbs-h"><h2>Переместить ${isD?'папку':'заметку'}</h2><button type="button" class="btn btn-o btn-sm" data-nbsx>Закрыть</button></div><p class="small muted" style="margin:0 4px">«${esc(isD?it.name:(it.title||'Без названия'))}» — выбери, куда положить</p><div class="nbs-b">${row('',isD?'Верхний уровень':'Без папки',0,isD?'не внутри другой папки':'')}${own.length?`<p class="nbs-c">Мои папки</p>${own.map(({d,dep})=>row(d.id,d.name,dep)).join('')}`:''}${subj.length?`<p class="nbs-c">Предметы</p>${subj.map(([v,l])=>row(v,l)).join('')}`:''}<button type="button" class="nbs-i nbs-all" data-nbmvnew><span>＋ Новая папка и переместить туда</span></button></div></div>`;
 document.body.append(bg);NBS={mv:1};const f=bg.querySelector('.nbs-i.on')||bg.querySelector('.nbs-i');if(f)f.focus()}
document.addEventListener('click',async e=>{let b;
 if(b=e.target.closest('[data-nbfm]')){e.preventDefault();e.stopPropagation();if($('#nbFm')&&$('#nbFm')._f===b.dataset.nbfm){nbFmClose();return}nbFmOpen(b);$('#nbFm')._f=b.dataset.nbfm;return}
 if($('#nbFm')&&!e.target.closest('#nbFm'))nbFmClose();
 if(b=e.target.closest('[data-nbdsub]')){e.preventDefault();nbFmClose();const d=await nbDirNew(b.dataset.nbdsub);if(!d)return;nbOpenF(d.p||'');nbTreeRedraw();nbSelSync();toast('Папка «'+d.name+'» создана внутри «'+nbFName(d.p||'')+'»');return}
 if(e.target.closest('#nbFm [data-nbdren],#nbFm [data-nbddel]'))setTimeout(nbFmClose);
 if(b=e.target.closest('[data-nbmv]')){e.preventDefault();const [t,id]=b.dataset.nbmv.split(':');nbMoveDlg(t,id);return}
 if(b=e.target.closest('[data-nbmvto],[data-nbmvnew]')){const bg=b.closest('#nbsBg');if(!bg||!bg.dataset.nbmvi)return;const [t,id]=bg.dataset.nbmvi.split(':');let to=b.dataset.nbmvto||'';
  if(b.hasAttribute('data-nbmvnew')){const d=await nbDirNew();if(!d)return;to=d.id}nbsClose();t==='d'?nbMoveDir(id,to):nbMoveNote(id,to);return}
 if(b=e.target.closest('[data-nbfc]')){e.preventDefault();const f=b.dataset.nbfc,c=nbFC();store.set('nb_fc',c.includes(f)?c.filter(x=>x!==f):[...c,f]);nbTreeRedraw();return}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')nbFmClose()});
addEventListener('scroll',()=>{if($('#nbFm'))nbFmClose()},{passive:true,capture:true});
let NBDG=null;
const nbDropKey=el=>{const t=el&&el.closest('[data-drop],.nb-k[data-nid]');if(!t)return null;if(t.dataset.nid){const n=NB.list.find(x=>x.id===t.dataset.nid);return n?nbNK(n):null}return t.dataset.drop};
const nbDropOk=(k)=>NBDG&&k!==null&&(NBDG.t==='n'||(k===''||(nbDir(k)&&!nbUnder(k,NBDG.id))));
document.addEventListener('dragstart',e=>{const n=e.target.closest&&e.target.closest('.nb-tree .nb-k[data-nid], .nb-tree [data-dragd]');if(!n)return;NBDG=n.dataset.nid?{t:'n',id:n.dataset.nid}:{t:'d',id:n.dataset.dragd};try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',n.textContent.trim())}catch{}n.classList.add('nb-dragging');document.body.classList.add('nb-drag')});
document.addEventListener('dragover',e=>{if(!NBDG)return;const k=nbDropKey(e.target);$$('.nb-over').forEach(x=>x.classList.remove('nb-over'));if(!nbDropOk(k))return;e.preventDefault();try{e.dataTransfer.dropEffect='move'}catch{}const t=e.target.closest('[data-drop],.nb-k');const h=t.classList.contains('nb-k')?t.closest('.nb-fk')&&t.closest('.nb-fk').previousElementSibling:t;(h||t).classList.add('nb-over')});
document.addEventListener('drop',e=>{if(!NBDG)return;const k=nbDropKey(e.target);if(!nbDropOk(k))return;e.preventDefault();const g=NBDG;NBDG=null;g.t==='n'?nbMoveNote(g.id,k):nbMoveDir(g.id,k)});
document.addEventListener('dragend',()=>{NBDG=null;document.body.classList.remove('nb-drag');$$('.nb-over,.nb-dragging').forEach(x=>x.classList.remove('nb-over','nb-dragging'))});

/* оглавление сворачивается */
document.addEventListener('click',e=>{if(!e.target.closest('[data-olt]'))return;store.set('nb_olc',!store.get('nb_olc',false));const o=$('#nbOl');if(o)o.innerHTML=owOutline()});
/* при прокрутке заметки вниз шапка сайта уезжает, при прокрутке вверх возвращается */
let nbY=0;addEventListener('scroll',()=>{const y=scrollY,on=!!$('#nbBox')&&!isMob();if(!on){document.body.classList.remove('nb-hide');nbY=y;return}if(y>140&&y>nbY+6)document.body.classList.add('nb-hide');else if(y<nbY-6||y<80)document.body.classList.remove('nb-hide');nbY=y},{passive:true});
/* «В блокнот» под конспектом темы: копия конспекта становится твоей заметкой в папке предмета */
const _topicViewNB=topicView;topicView=function(s,t,i,canNotes,canTr){const h=_topicViewNB.apply(this,arguments);if(!(canNotes&&S.auth&&nbOpen()&&t.body))return h;return h.replace('<div class="wk-tf">',`<div class="wk-tf"><button type="button" class="btn btn-oo btn-sm" data-nbtake="${esc(s.id)}|${esc(t.id)}">В блокнот</button>`)};
function nbTake(b){const [sid,tid]=b.dataset.nbtake.split('|'),box=b.closest('.wk-tb'),det=b.closest('.wk-topic');if(!box)return;
 const ex=NB.list.find(n=>n.src&&n.src.s===sid&&n.src.t===tid);if(ex&&!b.dataset.arm){b.dataset.arm=1;b.textContent='Уже в блокноте. Ещё копию?';const a=document.createElement('a');a.className='link small';a.href='/account?tab=nb&n='+ex.id;a.textContent='Открыть';b.after(a);return}
 const c=box.cloneNode(true);$$('.wk-tf,.wk-qz,script,button,input,label',c).forEach(x=>x.remove());const title=det?($('.wk-tt',det)||{}).textContent||'Конспект':'Конспект',s=byId(sid);
 const html=`<h1>${esc(title)}</h1><p><em>Конспект с сайта · ${esc(s?s.name:'')}</em></p>${c.innerHTML}`;
 const n=nbNew({title,doc:html,f:sid,src:{s:sid,t:tid}});toast('Конспект в блокноте, можно дописывать');LOC.hash='/account?tab=nb&n='+n.id}
document.addEventListener('change',e=>{const i=e.target;if(i.name!=='rep'||!i.form||i.form.id!=='scF')return;const u=i.form.querySelector('.sc-unt');if(u)u.hidden=i.value!=='w';if(SC_CAL)scCalClose()});


