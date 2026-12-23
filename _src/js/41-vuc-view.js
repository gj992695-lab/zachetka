/* ===================== военка: страница из разделов =====================
   Все разделы сразу открыты. Каждый правится отдельно (правки студентов идут на проверку), админ может скрыть его и поменять порядок.
   Этот файл общий для полной версии сайта и лёгкой (_src/lite): правка здесь меняет обе. Правка разделов — в 42-vuc-edit.js.
   На сервере, в данных subject:vuc:
   s_<раздел> {title, rows, add, body} — своё название, строки вместо исходных, текст под разделом;
   b_<id> {title, body, br, at} — раздел, который добавили сами;  hid [разделы] — скрытые;  ord [разделы] — порядок;
   sched, teachers, leads, disc — списки; у дня, преподавателя и руководителя поле br, без него считается РХБЗ. */
/* раздел: код, название, иконка, id на странице, 1 — во всю ширину */
const VB_L=[['sch','Расписание','c_sched','vkSch',1],['disc','Дисциплины','open','vk-disc',1],['day','Учебный день','c_dl','vk-day0'],['look','Внешний вид','ok','vk-look'],['razv','Развод','horn','vk-razv'],['les','Порядок занятия','talk','vk-les'],['case','Если что-то пошло не так','warn','vk-case'],['roles','Кто за что отвечает','flag','vk-roles'],['tch','Преподаватели','c_prof','vk-tch'],['lead','Руководство','star','vk-lead'],['att','Учёт посещаемости','box','vk-att'],['ranks','Звания','mil','vk-ranks']];
const VB_ATT='<p>Отметки в журнале взвода: <b>н</b> — отсутствовал, <b>б</b> — болел, <b>у</b> — уважительная причина. Учёт ведут командиры отделений, взводный сводит его и передаёт преподавателю. По этим спискам подводят итоги семестра.</p><p>Если грозит академический отпуск, предупреди заранее. Иначе договор с ВУЦ могут расторгнуть.</p>';

function vbTo(x){return !x||x.br==null?'rhbz':vbKey(x.br)}
const vbMine=x=>{const b=vbTo(x);return !b||b===vucBr()};
function vbPick(d){const o={};for(const k in d||{})if(/^(s_|b_)/.test(k)||['hid','ord','sched','teachers','leads','note','note_vks','disc'].includes(k))o[k]=d[k];o.sched=o.sched||[];return o}
const vbS=id=>vucData()['s_'+id]||{};
/* строки раздела: правленые или исходные */
function vbApply(){if(!VB_B)return;for(const k in VB_K){const r=(vucData()['s_'+k]||{}).rows;VUC[VB_K[k]]=Array.isArray(r)?r:VB_B[k]}}
/* исходные строки могут содержать разметку, правленые — обычный текст: показываем безопасно оба вида */
const vbTag=s=>/<\/?[a-z][^>]*>|&[a-z]+;|&#\d+;/i.test(s||'');
const vbH=s=>vbTag(s)?wClean(s):esc(s||'');
const vbV=s=>esc(vbTag(s)?wText(s):s||'');
const vbHid=id=>(vucData().hid||[]).includes(id);
function vbAll(){const d=vucData(),own=Object.keys(d).filter(k=>/^b_/.test(k)&&d[k]).sort((a,b)=>(d[a].at||0)-(d[b].at||0)).map(k=>[k,d[k].title||'Без названия','pin','vk-'+k]),L=[...VB_L.map(b=>[b[0],vbS(b[0]).title||b[1],b[2],b[3],b[4]]),...own],o=d.ord||[];
 if(!o.length)return L;const at=new Map(o.map((x,i)=>[x,i]));return L.map((b,i)=>[b,at.has(b[0])?at.get(b[0]):1000+i]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
const vbAdm=()=>!!S.adminSess;
const vbNo=t=>`<p class="vq-no">${t}</p>`;

/* ---------- содержимое разделов ---------- */
function vbDays(){const vks=vucBr()==='vks';return [...vucData().sched||[]].filter(x=>vks?vbTo(x)==='vks':vbTo(x)!=='vks').sort((a,b)=>a.d<b.d?-1:1)}
const vbNote=()=>{const d=vucData();return (vucBr()==='vks'?d.note_vks:d.note)||''};
const vbFull=h=>!!h&&(!!wText(h)||/<img/i.test(h));
const vbWhen=d=>{const n=Math.round((parseD(d)-parseD(T0))/864e5);return n<1?'сегодня':n<2?'завтра':'через '+plural(n,'день','дня','дней')};
/* ближайший день — крупно, прошедшие свёрнуты */
function vbSched(){const days=vbDays(),nx=days.find(x=>x.d>=T0),card=x=>`<article class="vq-d${x===nx?' next':x.d<T0?' past':''}"><p class="vq-dh"><b>${fmtD(x.d)}</b><span>${WDN[parseD(x.d).getDay()]}</span>${x.room?`<span class="tag">ауд. ${esc(x.room)}</span>`:''}${x===nx?`<span class="tag live">${vbWhen(x.d)}</span>`:''}</p><ol>${x.rows.map(r=>`<li><span>${esc(r[0])}</span>${esc(r[1])}</li>`).join('')}</ol></article>`,old=days.filter(x=>x.d<T0).reverse(),up=days.filter(x=>x.d>=T0);
 return `${vbFull(vbNote())?`<div class="vq-ann"><b>Объявление</b>${wShow(vbNote())}</div>`:''}${up.length?`<div class="vq-ds">${up.map(card).join('')}</div>`:vbNo(days.length?'Новых дней в расписании пока нет.':`Расписание ${VB_N[vucBr()]} пока не заполнено.`)}${old.length?`<details class="vq-old"><summary>Прошедшие дни: ${old.length}</summary><div class="vq-ds">${old.map(card).join('')}</div></details>`:''}`}
/* голова кота из полосы на четыре: одна картинка на род войск */
const vbCat=i=>`<i class="vq-ct" style="--i:${i%4}" aria-hidden="true"></i>`;
function vbDisc(){const g={'':[],rhbz:[],vks:[]},b=vucBr();VUC.disc.forEach(d=>g[vbOf(d)].push(d));let n=0;
 const card=d=>`<a class="vq-c" href="/subject/vuc-${d.id}">${vbCat(n++)}<span><b>${esc(d.name)}</b>${d.what?`<small>${vbH(d.what)}</small>`:''}</span></a>`,grp=k=>`<div class="vq-cs">${g[k].map(card).join('')}</div>`;
 return `${g[''].length?(g[b].length?vbHead('',g[''].length):'')+grp(''):''}${g[b].length?`<div class="vq-gr">${vbHead(b,g[b].length)}${grp(b)}</div>`:`<p class="small muted vq-lead">Своих дисциплин ${VB_N[b]} пока нет: эти общие для всех.</p>`}`}
/* пары «что — как»: ситуации, роли, шаги */
const vbPair=a=>`<dl class="vq-l">${a.map(r=>`<div><dt>${vbH(r[0])}</dt><dd>${vbH(r[1])}</dd></div>`).join('')}</dl>`;
/* человек: фото или голова кота, звание, имя, что ведёт. Нажатие открывает страницу с отзывами */
function vbMan(x,i,id,hard){const ph=x.photo&&okUrl(x.photo)?x.photo:'',subs=(x.subj||[]).map(k=>VUC.disc.find(d=>d.id===k)).filter(Boolean);return `<a class="vq-p" href="/vp/${esc(id)}">${ph?`<img loading="lazy" decoding="async" src="${ph}" alt="" width="60" height="60">`:vbCat(i)}<span>${x.rank?`<em>${esc(x.rank)}</em>`:''}<b>${esc(x.name)}</b><small>${esc(x.post||'')}${subs.length?`${x.post?' · ':''}${subs.map(d=>esc(d.name)).join(', ')}`:''}</small>${x.note?`<small class="vq-pn">${esc(x.note)}</small>`:''}</span>${hard?'<span class="tag bad">строгий</span>':''}</a>`}
const vbOr=(a,f)=>a.length?f(a):vbNo('Пока пусто.');
const VB_R={
 sch:vbSched,disc:vbDisc,
 day:()=>vbOr(VUC.facts,a=>`<dl class="vq-l vq-day">${a.map(f=>`<div><dt>${vbH(f[0])}</dt><dd><b>${vbH(f[1])}</b>${f[2]?`<small>${vbH(f[2])}</small>`:''}</dd></div>`).join('')}</dl>`),
 tch:()=>{const a=vucTeachers().filter(vbMine);return a.length?`<div class="vq-ps">${a.map((t,i)=>vbMan(t,i,'t-'+String(t.id).slice(0,32))).join('')}</div>`:vbNo(`Преподаватели ${VB_N[vucBr()]} пока не добавлены.`)},
 lead:()=>{const a=vucLeads().filter(vbMine);return a.length?`<div class="vq-ps">${a.map((t,i)=>vbMan(t,i+1,t.id,t.lv===5)).join('')}</div>`:vbNo(`Руководство ${VB_N[vucBr()]} пока не добавлено.`)},
 razv:()=>vbOr(VUC.morning,a=>`<ol class="vq-st">${a.map(m=>`<li><b>${vbH(m[0])}</b><p>${vbH(m[1])}</p></li>`).join('')}</ol>`),
 les:()=>vbOr(VUC.lesson,a=>`<ol class="vq-st">${a.map(l=>`<li><b>${vbH(l[0])}</b>${l[1].map(r=>`<p class="vq-say"><em>${vbH(r[0])}</em>${vbH(r[1])}</p>`).join('')}</li>`).join('')}</ol>`),
 case:()=>vbOr(VUC.cases,vbPair),
 look:()=>vbOr(VUC.look,a=>`<ul class="vq-ok">${a.map(x=>`<li>${I.check}<span>${vbH(x)}</span></li>`).join('')}</ul>`),
 att:()=>wShow(vbS('att').body==null?VB_ATT:vbS('att').body)||vbNo('Пока пусто.'),
 roles:()=>vbOr(VUC.roles,vbPair),
 ranks:()=>`<div class="vq-rk">${RANKS.map(r=>`<figure>${pogon(r[1])}<figcaption>${r[0]}</figcaption></figure>`).join('')}</div><p class="small muted vq-lead">Один просвет — младшие офицеры, два — старшие.</p>`};

/* ---------- страница ---------- */
function vbBlock(b,i,n){const [id,t,ic,dom,wide]=b,d=vucData(),own=/^b_/.test(id),o=own?d[id]:null,hid=vbHid(id),s=own?{}:vbS(id),A=vbAdm();
 return `<section class="vq${wide?' w':''}${hid?' hid':''}" id="${dom}" data-vb="${esc(id)}"${own&&vbKey(o.br)?` data-br="${vbKey(o.br)}"`:''}><div class="vq-h"><span class="vq-i">${pi(ic)}</span><h2>${esc(t)}</h2>${hid?'<span class="tag">Скрыт</span>':''}${wCanEdit()?`<a class="vq-e" href="/vuc?edit=1&sec=${encodeURIComponent(id)}" aria-label="Править раздел «${esc(t)}»" title="Править раздел">${PEN}</a>`:''}</div>
 <div class="vq-b">${own?wShow(o.body)||vbNo('Пока пусто.'):VB_R[id]()}${!own&&vbFull(s.add)?`<div class="vq-add">${wShow(s.add)}</div>`:''}</div>${A?`<div class="vq-f"><button type="button" class="link" data-vbh="${esc(id)}">${hid?'Показать студентам':'Скрыть'}</button><button type="button" class="ib" data-vbm="-1" aria-label="Поднять раздел" ${i?'':'disabled'}>↑</button><button type="button" class="ib" data-vbm="1" aria-label="Опустить раздел" ${i<n-1?'':'disabled'}>↓</button></div>`:''}</section>`}
const vbShown=()=>vbAll().filter(b=>vbAdm()||!vbHid(b[0]));
function vbHtml(){const L=vbShown();
 return `<nav class="vq-nav" aria-label="Разделы">${L.map(b=>`<button type="button" data-vbgo="${esc(b[0])}"${/^b_/.test(b[0])&&vbKey(vucData()[b[0]].br)?` data-br="${vbKey(vucData()[b[0]].br)}"`:''}>${esc(b[1])}</button>`).join('')}</nav><div class="vqs">${L.map((b,i)=>vbBlock(b,i,L.length)).join('')}</div>${wCanEdit()?`<a class="vq-new" href="/vuc?edit=1&sec=new"><span aria-hidden="true">+</span>Добавить раздел</a><p class="small muted vq-hint">${vbAdm()?'Ты администратор: правки публикуются сразу, раздел можно скрыть или переставить.':'Карандаш у раздела — предложить правку. Она появится после проверки администратором.'}</p>`:''}`}
/* строка под заголовком: главное, за чем открывают страницу */
function vbNext(){const x=vbDays().find(y=>y.d>=T0);if(!x)return `${VB_N[vucBr()]}: расписания пока нет`;const t=((x.rows[0]||[])[0]||'').split(/[–-]/)[0].trim();return `${x.d===T0?'Сегодня':'Ближайшее'}: <b>${fmtD(x.d)}${x.room?`, ауд. ${esc(x.room)}`:''}${t?`, с ${esc(t)}`:''}</b>`}
const vbLine=()=>vucBr()==='vks'?'Борт к вылету готов!':'Взвод, встать! Смирно!';
const vbHero=()=>`<section class="vq-hero"><div class="wrap"><div class="vq-ht">${vbSw()}<h1 tabindex="-1">Военная кафедра без паники</h1><p id="vbNx">${vbNext()}</p></div><div class="vq-sc" id="vbSc"><i class="vq-kl" aria-hidden="true"></i><i class="vq-kr" aria-hidden="true"></i><p class="vh-c">${vbLine()}</p></div></div></section>`;
const vbPage=()=>`${vbHero()}<div class="wrap vk"><div id="vbBox">${vbHtml()}</div><p class="small muted vk-note">Страница собрана по опыту занятий роты и не является официальным документом ВУЦ МГУ. Звания и фамилии подставляй свои.</p></div>`;
function vbDraw(){const b=$('#vbBox');if(!b)return;b.innerHTML=vbHtml();$('#vbNx').innerHTML=vbNext()}
/* показать раздел */
function vbGo(id,soft){const s=$(`.vq[data-vb="${id}"]`);if(s)s.scrollIntoView({behavior:soft?'smooth':'auto',block:'start'})}
/*lite*/document.addEventListener('click',e=>{const b=e.target.closest('[data-vbgo]');if(b)vbGo(b.dataset.vbgo,!vucCalm())});
