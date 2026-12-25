/* ===================== военка: страница =====================
   Страница выглядит как обычные разделы сайта. Блоками она становится только в редакторе (42-vuc-edit.js): там видно, что в каждом блоке, и любой можно изменить.
   Этот файл общий для полной версии сайта и лёгкой (_src/lite): правка здесь меняет обе.
   На сервере, в данных subject:vuc:
   s_<блок> {title, sub, rows, add, body, br, w} — своё название, подпись, строки вместо исходных, текст под блоком, кто видит, ширина ('' как обычно, half, full);
   s_hero {kick, title, sub, rows [[lat|ste, фраза]]} — первый экран;
   b_<id> {title, sub, t, rows, body, add, br, w, at} — блок, который добавили сами: t — text, cards, steps, list;
   hid [блоки] — скрытые;  ord [блоки] — порядок;  sched, teachers, leads, disc — списки; у дня и человека поле br, без него считается РХБЗ. */
/* блок: код, название, иконка, id на странице, 1 — половина ширины */
const VB_L=[['day','Учебный день','c_dl','vk-day0'],['sch','Расписание пятниц','c_sched','vkSch'],['lead','Руководство','star','vk-lead'],['disc','Дисциплины','open','vk-disc'],['tch','Преподаватели','c_prof','vk-tch'],['razv','Развод в 8:20','horn','vk-razv'],['les','Порядок занятия','talk','vk-les'],['case','Если что-то пошло не так','warn','vk-case'],['look','Внешний вид','ok','vk-look',1],['att','Учёт посещаемости','box','vk-att',1],['roles','Кто за что отвечает во взводе','flag','vk-roles'],['ranks','Звания','mil','vk-ranks']];
/* подпись под заголовком, если не написали свою */
const VB_SUB={sch:'Одно на три взвода: 114, 115 и 116.',disc:'Открой дисциплину: внутри конспекты по темам, отзывы и правка страницы.',tch:'Кто ведёт дисциплины у роты. Нажми на дисциплину, чтобы открыть конспекты.',les:'Листай по шагам: кто что говорит.'};
/* короткие названия для строки быстрого перехода */
const VB_SH={sch:'Расписание',razv:'Развод',case:'Если что-то не так',roles:'Кто за что'};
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
function vbAll(){const d=vucData(),own=Object.keys(d).filter(k=>/^b_/.test(k)&&d[k]).sort((a,b)=>(d[a].at||0)-(d[b].at||0)).map(k=>[k,d[k].title||'Без названия',VB_TI[d[k].t]||'pin','vk-'+k,d[k].w==='half'?1:0]),L=[...VB_L.map(b=>{const x=vbS(b[0]);return [b[0],x.title||b[1],b[2],b[3],x.w?x.w==='half'?1:0:b[4]]}),...own],o=d.ord||[];
 if(!o.length)return L;const at=new Map(o.map((x,i)=>[x,i]));return L.map((b,i)=>[b,at.has(b[0])?at.get(b[0]):1000+i]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
const VB_TI={cards:'clip',steps:'flag',list:'ok'};
const vbAdm=()=>!!S.adminSess;
const vbNo=t=>`<p class="vq-no">${t}</p>`;

/* ---------- содержимое блоков ---------- */
function vbDays(){const vks=vucBr()==='vks';return [...vucData().sched||[]].filter(x=>vks?vbTo(x)==='vks':vbTo(x)!=='vks').sort((a,b)=>a.d<b.d?-1:1)}
const vbNote=()=>{const d=vucData();return (vucBr()==='vks'?d.note_vks:d.note)||''};
const vbFull=h=>!!h&&(!!wText(h)||/<img/i.test(h));
const vbNone=t=>`<div class="card pad"><p class="muted">${t}</p></div>`;
/* ближайший день выделен, из прошедших остаётся один последний, остальные свёрнуты */
function vbSched(){const days=vbDays(),nx=days.find(x=>x.d>=T0),card=x=>`<article class="card pad vk-day ${x===nx?'next':x.d<T0?'past':''}"><div class="vk-dh"><b>${fmtD(x.d)}</b><span class="small muted">${WDN[parseD(x.d).getDay()]}</span>${x===nx?'<span class="tag live">ближайшая</span>':''}${x.room?`<span class="tag">ауд. ${esc(x.room)}</span>`:''}</div><ol class="vk-rows">${x.rows.map(r=>`<li><span class="vk-tm">${esc(r[0])}</span><span>${esc(r[1])}</span></li>`).join('')}</ol></article>`,old=days.filter(x=>x.d<T0),up=days.filter(x=>x.d>=T0),show=[...old.slice(-1),...up],rest=old.slice(0,-1).reverse();
 return `${days.length?`<div class="vk-days">${show.map(card).join('')}</div>`:vbNone(`Расписание ${VB_N[vucBr()]} пока не заполнено.`)}${rest.length?`<details class="vk-old"><summary>Прошедшие пятницы: ${rest.length}</summary><div class="vk-days">${rest.map(card).join('')}</div></details>`:''}`}
/* пиксельные коты в форме для карточек */
const VC={lr:'/img/lat_c_rhbz.d787b2.webp',so:'/img/ste_c_ozk.de3f3e.webp',lo:'/img/lat_c_ozk.71e6f8.webp',sr:'/img/ste_c_rhbz.d1bc3f.webp',sp:'/img/ste_c_pilo.1fa90d.webp',lv:'/img/lat_c_vks.ea8b46.webp',lp:'/img/lat_c_pilo.b8c333.webp',sf:'/img/ste_c_fpv.01b100.webp'};
const VC_CARD={rhbz:['lr','so','lo','sr'],vks:['sp','lv','lp','sf']};
const vbPx=i=>`<img class="vk-px" loading="lazy" decoding="async" src="${VC[VC_CARD[vucBr()][i%4]]}" alt="" width="82" height="114">`;
function vbDisc(){const g={'':[],rhbz:[],vks:[]},b=vucBr();VUC.disc.forEach(d=>g[vbOf(d)].push(d));let n=0;
 const card=d=>`<a class="vk-card" href="/subject/vuc-${d.id}"><span class="vk-ch">${vbPx(n++)}</span><b>${esc(d.name)}</b>${d.what?`<span class="small">${vbH(d.what)}</span>`:''}<span class="small vk-more">Конспекты и правка →</span></a>`,grp=k=>`<div class="vk-deck">${g[k].map(card).join('')}</div>`;
 return `${g[''].length?`<div class="vk-grp">${g[b].length?vbHead('',g[''].length):''}${grp('')}</div>`:''}${g[b].length?`<div class="vk-grp">${g[''].length?vbHead(b,g[b].length):''}${grp(b)}</div>`:`<p class="small muted vk-ge">Своих дисциплин ${VB_N[b]} пока нет: эти общие для всех.</p>`}`}
/* руководство: фото, звание, чего ждать. Вся карточка открывает страницу с отзывами */
const vbGo2=(id,n)=>`<a class="vk-go" href="/vp/${esc(id)}" aria-label="${esc(n)}, отзывы и подробнее">Отзывы и подробнее →</a>`;
function vbLead(l){const hard=l.lv===5,ph=l.photo&&okUrl(l.photo)?l.photo:'',nm=esc(l.name),k=nm.indexOf(' ');
 return `<article class="vk-ld ${hard?'hard':''}"><div class="vk-ph">${ph?`<img loading="lazy" decoding="async" src="${ph}" alt="${nm}">`:`<div class="vk-noph">${vbPx(3)}</div>`}<span class="vk-lvc">${hard?'Строгий':'Уважаемый'}</span>${hard?'<img class="vk-strict" loading="lazy" decoding="async" src="/img/ste_strict.69954a.webp" alt="">':''}</div><div class="vk-li">${l.rank?`<span class="vk-rank">${esc(l.rank)}</span>`:''}<b>${k>0?nm.slice(0,k)+'<br>'+nm.slice(k+1):nm}</b><span class="small muted">${esc(l.post||'')}</span>${l.note?`<span class="vk-note2">${esc(l.note)}</span>`:''}${vbGo2(l.id,l.name)}</div></article>`}
function vbTch(t,i){const subs=(t.subj||[]).map(id=>VUC.disc.find(d=>d.id===id)).filter(Boolean),ph=t.photo&&okUrl(t.photo)?t.photo:'';
 return `<article class="vk-tch"><div class="vk-tav ${ph?'ph':''}">${ph?`<img loading="lazy" decoding="async" src="${ph}" alt="">`:vbPx(i)}</div><div class="vk-tin">${t.rank?`<span class="vk-rank">${esc(t.rank)}</span>`:''}<b>${esc(t.name)}</b><span class="small vk-tp">${esc(t.post||'')}</span>${subs.length?`<span class="vk-ts">${subs.map(d=>`<a class="vk-chip" href="/subject/vuc-${d.id}">${esc(d.name)}</a>`).join('')}</span>`:''}${t.note?`<span class="small vk-tnote">${esc(t.note)}</span>`:''}${vbGo2('t-'+String(t.id).slice(0,32),t.name)}</div></article>`}
/* человек строкой: в лёгкой версии на странице дисциплины */
const vbCat=i=>`<i class="vq-ct" style="--i:${i%4}" aria-hidden="true"></i>`;
function vbMan(x,i,id){const ph=x.photo&&okUrl(x.photo)?x.photo:'';return `<a class="vq-p" href="/vp/${esc(id)}">${ph?`<img loading="lazy" decoding="async" src="${ph}" alt="" width="60" height="60">`:vbCat(i)}<span>${x.rank?`<em>${esc(x.rank)}</em>`:''}<b>${esc(x.name)}</b><small>${esc(x.post||'')}</small></span></a>`}
const vbOr=(a,f)=>a.length?f(a):vbNone('Пока пусто.');
const vbCards=(a,c)=>`<div class="${c}">${a.map(r=>`<div class="card pad"><b>${vbH(r[0])}</b>${r[1]?`<p>${vbH(r[1])}</p>`:''}</div>`).join('')}</div>`;
const vbSteps=a=>`<ol class="vk-steps">${a.map((m,i)=>`<li><span class="vk-n">${i+1}</span><div><b class="vk-r">${vbH(m[0])}</b>${m[1]?`<p>${vbH(m[1])}</p>`:''}</div></li>`).join('')}</ol>`;
const vbOk=a=>`<ul class="vk-okl">${a.map(x=>`<li>${I.check}<span>${vbH(x)}</span></li>`).join('')}</ul>`;
/* порядок занятия: шаги листаются */
let vkStep=0;
const VK_WHO={'Преподаватель':'vk-p','Дежурный':'vk-d'};
function vkSay(i){const l=VUC.lesson[i];return l?`<h3>${i+1}. ${vbH(l[0])}</h3>${l[1].map(r=>`<div class="vk-say">${r[0]?`<span class="vk-who ${VK_WHO[wText(r[0])]||'vk-v'}">${vbH(r[0])}</span>`:''}<span>${vbH(r[1])}</span></div>`).join('')}`:''}
function vkGo(i){const n=VUC.lesson.length,b=$('.vk-lesson');if(!b||!n)return;vkStep=Math.max(0,Math.min(n-1,i));$$('[data-vks]',b).forEach(x=>x.setAttribute('aria-selected',String(+x.dataset.vks===vkStep)));$('#vkS').innerHTML=vkSay(vkStep);$$('[data-vkmv]',b).forEach(x=>{x.disabled=+x.dataset.vkmv<0?!vkStep:vkStep===n-1});const t=$('[aria-selected=true]',b),w=t.parentElement;w.scrollTo({left:t.offsetLeft-w.offsetLeft-20,behavior:vucCalm()?'auto':'smooth'})}
/*lite*/document.addEventListener('click',e=>{let b=e.target.closest('[data-vks]');if(b)return vkGo(+b.dataset.vks);b=e.target.closest('[data-vkmv]');if(b)vkGo(vkStep+ +b.dataset.vkmv)});
const vbLes=a=>{vkStep=Math.min(vkStep,a.length-1);return `<div class="card pad vk-lesson"><div class="vk-tabs" role="tablist">${a.map((l,i)=>`<button type="button" role="tab" data-vks="${i}" aria-selected="${i===vkStep}"><span>${i+1}</span>${vbH(l[0])}</button>`).join('')}</div><div id="vkS" aria-live="polite">${vkSay(vkStep)}</div><div class="vk-nav"><button type="button" class="btn btn-oo btn-sm" data-vkmv="-1"${vkStep?'':' disabled'}>Назад</button><button type="button" class="btn vk-btn btn-sm" data-vkmv="1"${vkStep<a.length-1?'':' disabled'}>Дальше</button></div></div>`};
const VB_R={
 sch:vbSched,disc:vbDisc,
 day:()=>vbOr(VUC.facts,a=>`<div class="vk-facts">${a.map(f=>`<div class="card"><span class="w">${vbH(f[0])}</span><h3>${vbH(f[1])}</h3>${f[2]?`<p>${vbH(f[2])}</p>`:''}</div>`).join('')}</div>`),
 tch:()=>{const a=vucTeachers().filter(vbMine);return a.length?`<div class="vk-tg">${a.map(vbTch).join('')}</div>`:vbNone(`Преподаватели ${VB_N[vucBr()]} пока не добавлены.`)},
 lead:()=>{const a=vucLeads().filter(vbMine);return a.length?`<div class="vk-lead">${a.map(vbLead).join('')}</div>`:vbNone(`Руководство ${VB_N[vucBr()]} пока не добавлено.`)},
 razv:()=>vbOr(VUC.morning,vbSteps),les:()=>vbOr(VUC.lesson,vbLes),case:()=>vbOr(VUC.cases,a=>vbCards(a,'vk-cases')),
 look:()=>vbOr(VUC.look,vbOk),att:()=>wShow(vbS('att').body==null?VB_ATT:vbS('att').body)||vbNo('Пока пусто.'),
 roles:()=>vbOr(VUC.roles,a=>vbCards(a,'vk-roles')),
 ranks:()=>`<div class="card pad vk-rnk"><div class="vk-rk">${RANKS.map(r=>`<figure>${pogon(r[1])}<figcaption>${r[0]}</figcaption></figure>`).join('')}</div><p class="small muted vk-rl"><span><i class="vk-p1"></i>1 просвет — младшие офицеры</span><span><i class="vk-p2"></i>2 просвета — старшие</span></p></div>`};
/* свой блок: текст, карточки, шаги или список */
const VB_OWN={cards:a=>vbCards(a,'vk-cases'),steps:vbSteps,list:a=>`<div class="card pad">${vbOk(a)}</div>`};
const vbOwn=o=>{const a=(o.rows||[]).map(r=>o.t==='list'&&Array.isArray(r)?r[0]:r);return VB_OWN[o.t]?vbOr(a,VB_OWN[o.t]):`<div class="card pad vk-txt">${wShow(o.body)||vbNo('Пока пусто.')}</div>`};

/* ---------- страница ---------- */
/* блок на странице: заголовок, подпись, содержимое, свой текст снизу. Узкие блоки — белые карточки с заголовком внутри */
function vbBlock(b,half){const [id,t,,dom]=b,own=/^b_/.test(id),s=own?vucData()[id]:vbS(id),sub=s.sub==null?VB_SUB[id]||'':s.sub,in1=id==='look'||id==='att',add=vbFull(s.add)?`<div class="${in1?'vk-add':'card pad vk-add2'}">${wShow(s.add)}</div>`:'',body=own?vbOwn(s):VB_R[id]();
 const hd=in1?'':`<div class="sec-head"${id==='day'&&!s.title?' hidden':''}><h2 class="sec-t">${esc(t)}</h2></div>${sub?`<p class="sec-sub">${esc(sub)}</p>`:''}`;
 return `<section class="sec vs${half?' half':''}" id="${dom}" data-vb="${esc(id)}">${id==='sch'&&vbFull(vbNote())?`<div class="card pad vk-ann"><b>Объявление</b>${wShow(vbNote())}</div>`:''}${in1?`<div class="card pad vk-look"><h2>${esc(t)}</h2>${sub?`<p class="muted">${esc(sub)}</p>`:''}${id==='look'?`<span class="vk-corner">${vbPx(3)}</span>`:''}${body}${add}</div>`:hd+body+add}</section>`}
/* что видно в этом режиме: не скрыто и подходит роду войск */
const vbBr=id=>vbKey(((/^b_/.test(id)?vucData()[id]:vbS(id))||{}).br);
/* расписания ещё нет — пустой блок не показываем, в редакторе он остаётся */
const vbShown=()=>vbAll().filter(b=>!vbHid(b[0])&&(b[0]!=='sch'||vucBr()!=='vks'||vbDays().length||vbFull(vbNote())||vbFull(vbS('sch').add))&&(!vbBr(b[0])||vbBr(b[0])===vucBr()));
function vbHtml(){const L=vbShown(),nav=L.filter(b=>b[0]!=='day'||vbS('day').title);let k=0;/* узкие блоки встают парами, одиночный растягивается */const H=L.map((b,i)=>{if(!b[4]){k=0;return 0}if(k){k=0;return 1}k=!!(L[i+1]&&L[i+1][4]);return k?1:0});
 return `<nav class="vk-jump" aria-label="Разделы страницы">${nav.map(b=>`<button type="button" data-vbgo="${esc(b[0])}">${esc(vbS(b[0]).title||VB_SH[b[0]]||b[1])}</button>`).join('')}</nav><div class="vk-page">${L.map((b,i)=>vbBlock(b,H[i])).join('')||vbNone('Все блоки скрыты.')}</div>`}
/* строка под заголовком: главное, за чем открывают страницу */
function vbNext(){const s=vbS('hero').sub;if(s)return esc(s);const x=vbDays().find(y=>y.d>=T0);if(!x)return `${VB_N[vucBr()]}: учебный день — <b>пятница</b>`;const t=((x.rows[0]||[])[0]||'').split(/[–-]/)[0].trim();return `${x.d===T0?'Сегодня':'Ближайшее'}: <b>${fmtD(x.d)}${x.room?`, ауд. ${esc(x.room)}`:''}${t?`, с ${esc(t)}`:''}</b>`}
const vbKick=()=>vbS('hero').kick||(vucBr()==='vks'?'Военный учебный центр МГУ · ВКС':VUC.kick||'Военный учебный центр МГУ');
const VB_H1='Военная кафедра без паники';
const vbHero=()=>{const h=vbS('hero');/* сразу нужный род войск: иначе браузер качает котов обоих */document.body.classList.toggle('vk-vks',vucBr()==='vks');return `<section class="vz"><div class="vz-v" id="vbSc" aria-hidden="true"></div><div class="wrap">${vbSw()}<div class="vz-c"><i class="vq-kl"></i><i class="vq-kr"></i><p class="vh-c" role="status"></p></div><div class="vz-t"><p class="kick">${esc(vbKick())}</p><h1 tabindex="-1"${(h.title||'').length>25?' class="long"':''}>${esc(h.title||VB_H1)}</h1><p class="sub" id="vbNx">${vbNext()}</p><div class="cta"><button type="button" class="btn vk-btn" data-vbgo="disc">Открыть дисциплины</button><button type="button" class="btn vk-btnw" data-vbgo="sch">${vbTwo('Расписание пятниц','Учебный день')}</button></div></div></div></section>`};
/* wait — текста ещё нет: первый экран показываем сразу, разделы встанут на место */
const vbPage=wait=>`${vbHero()}<div class="wrap vk"><div id="vbBox">${wait||vbHtml()}</div><p class="small muted vk-note">Страница собрана по опыту занятий роты и не является официальным документом ВУЦ МГУ. Звания и фамилии подставляй свои.</p></div>${wCanEdit()?`<a class="wk-fab" href="/vuc?edit=1">${PEN}<span>Править страницу</span></a>`:''}`;
function vbDraw(){const b=$('#vbBox');if(!b)return;b.innerHTML=vbHtml();$('#vbNx').innerHTML=vbNext();$('.vz .kick').textContent=vbKick();const h=vbS('hero').title||VB_H1;if($('.vz h1').textContent!==h)$('.vz h1').textContent=h}
/* показать блок */
function vbGo(id,soft){const s=$(`.vs[data-vb="${id}"]`)||id==='sch'&&$('.vs');if(s)s.scrollIntoView({behavior:soft?'smooth':'auto',block:'start'})}
/*lite*/document.addEventListener('click',e=>{const b=e.target.closest('[data-vbgo]');if(b)vbGo(b.dataset.vbgo,!vucCalm())});
