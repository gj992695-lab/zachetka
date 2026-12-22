/* ===================== военка: страница из разделов =====================
   Каждый раздел сворачивается, правится отдельно (правки студентов идут на проверку), админ может скрыть его и поменять порядок.
   На сервере, в данных subject:vuc:
   s_<раздел> {title, rows, add, body} — своё название, строки вместо исходных, текст под разделом;
   b_<id> {title, body, br, at} — раздел, который добавили сами;  hid [разделы] — скрытые;  ord [разделы] — порядок;
   sched, teachers, leads, disc — списки; у дня, преподавателя и руководителя поле br, без него считается РХБЗ. */
const VB_L=[['sch','Расписание','c_sched','vkSch'],['disc','Дисциплины','open','vk-disc'],['day','Учебный день','c_dl','vk-day0'],['tch','Преподаватели','c_prof','vk-tch'],['lead','Руководство','star','vk-lead'],['razv','Развод','horn','vk-razv'],['les','Порядок занятия','talk','vk-les'],['case','Если что-то пошло не так','warn','vk-case'],['look','Внешний вид','ok','vk-look'],['att','Учёт посещаемости','box','vk-att'],['roles','Кто за что отвечает','flag','vk-roles'],['ranks','Звания','mil','vk-ranks']];
const VB_ATT='<p>Отметки в журнале взвода: <b>н</b> — отсутствовал, <b>б</b> — болел, <b>у</b> — уважительная причина. Учёт ведут командиры отделений, взводный сводит его и передаёт преподавателю. По этим спискам подводят итоги семестра.</p><p>Если грозит академический отпуск, предупреди заранее. Иначе договор с ВУЦ могут расторгнуть.</p>';
const VB_FRI='Одно на три взвода: 114, 115 и 116.';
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
function vbAll(){const d=vucData(),own=Object.keys(d).filter(k=>/^b_/.test(k)&&d[k]).sort((a,b)=>(d[a].at||0)-(d[b].at||0)).map(k=>[k,d[k].title||'Без названия','pin','vk-'+k]),L=[...VB_L.map(b=>[b[0],vbS(b[0]).title||b[1],b[2],b[3]]),...own],o=d.ord||[];
 if(!o.length)return L;const at=new Map(o.map((x,i)=>[x,i]));return L.map((b,i)=>[b,at.has(b[0])?at.get(b[0]):1000+i]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
const vbAdm=()=>!!S.adminSess;
const vbOpen=()=>{const v=store.get('vkOpen',null);return Array.isArray(v)?v:[]};
const vbNo=t=>`<p class="vq-no">${t}</p>`;

/* ---------- содержимое разделов ---------- */
function vbDays(){const vks=vucBr()==='vks';return [...vucData().sched||[]].filter(x=>vks?vbTo(x)==='vks':vbTo(x)!=='vks').sort((a,b)=>a.d<b.d?-1:1)}
const vbNote=()=>{const d=vucData();return (vucBr()==='vks'?d.note_vks:d.note)||''};
const vbFull=h=>!!h&&(!!wText(h)||/<img/i.test(h));
/* у расписания кроме будущих дней есть прошедшие: они свёрнуты */
function vbSched(){const days=vbDays(),nx=days.find(x=>x.d>=T0),card=x=>`<article class="card pad vk-day ${nx&&x.d===nx.d?'next':x.d<T0?'past':''}"><div class="vk-dh"><b>${fmtD(x.d)}</b><span class="small muted">${WDN[parseD(x.d).getDay()]}</span>${nx&&x.d===nx.d?'<span class="tag live">ближайшая</span>':''}${x.room?`<span class="tag">ауд. ${esc(x.room)}</span>`:''}</div><ol class="vk-rows">${x.rows.map(r=>`<li><span class="vk-tm">${esc(r[0])}</span><span>${esc(r[1])}</span></li>`).join('')}</ol></article>`,old=days.filter(x=>x.d<T0).reverse(),up=days.filter(x=>x.d>=T0);
 return `${vbFull(vbNote())?`<div class="card pad vk-ann"><b>Объявление</b>${wShow(vbNote())}</div>`:''}${days.length&&vucBr()!=='vks'?`<p class="small muted vq-lead">${VB_FRI}</p>`:''}${up.length?`<div class="vk-days">${up.map(card).join('')}</div>`:vbNo(days.length?'Новых дней в расписании пока нет.':`Расписание ${VB_N[vucBr()]} пока не заполнено.`)}${old.length?`<details class="vq-old"><summary>Прошедшие дни: ${old.length}</summary><div class="vk-days">${old.map(card).join('')}</div></details>`:''}`}
function vbDisc(){const g={'':[],rhbz:[],vks:[]};VUC.disc.forEach(d=>g[vbOf(d)].push(d));let n=0;const card=d=>{const a=['rhbz','vks'].map(b=>`<img class="vk-px" loading="lazy" decoding="async" src="${VC[VC_CARD[b][n%VC_CARD[b].length]]}" alt="" width="82" height="114">`);n++;return `<a class="vk-card" href="/subject/vuc-${d.id}"><span class="vk-ch">${vbTwo(...a)}</span><b>${esc(d.name)}</b>${vbLv((typeof WLV==='object'&&WLV['vuc-'+d.id])||2)}<span class="small vk-cw">${vbH(d.what)}</span></a>`};
 return ['','rhbz','vks'].map(k=>`<div class="vk-grp"${k?` data-br="${k}"`:''}>${vbHead(k,g[k].length)}${g[k].length?`<div class="vk-deck">${g[k].map(card).join('')}</div>`:vbNo(k?`Своих дисциплин ${VB_N[k]} пока нет. Когда их добавят, они появятся здесь.`:'Общих дисциплин пока нет.')}</div>`).join('')}
const vbPair=(a,cl)=>`<div class="${cl}">${a.map(r=>`<div class="card pad"><b>${vbH(r[0])}</b><p>${vbH(r[1])}</p></div>`).join('')}</div>`;
const VB_R={
 sch:vbSched,disc:vbDisc,
 day:()=>VUC.facts.length?`<div class="vk-facts">${VUC.facts.map(f=>`<div class="card"><span class="w">${vbH(f[0])}</span><h3>${vbH(f[1])}</h3><p>${vbH(f[2])}</p></div>`).join('')}</div>`:vbNo('Пока пусто.'),
 tch:()=>{const a=vucTeachers().filter(vbMine);return a.length?`<div class="vk-tg">${a.map(vkTeachCard).join('')}</div>`:vbNo(`Преподаватели ${VB_N[vucBr()]} пока не добавлены.`)},
 lead:()=>{const a=vucLeads().filter(vbMine);return a.length?`<div class="vk-lead">${a.map(leadCard2).join('')}</div>`:vbNo(`Руководство ${VB_N[vucBr()]} пока не добавлено.`)},
 razv:()=>VUC.morning.length?`<ol class="vk-steps">${VUC.morning.map((m,i)=>`<li><span class="vk-n">${i+1}</span><div><b class="vk-r">${vbH(m[0])}</b><p>${vbH(m[1])}</p></div></li>`).join('')}</ol>`:vbNo('Пока пусто.'),
 les:()=>VUC.lesson.length?`<div class="card pad vk-lesson"><div class="vk-tabs" role="tablist">${VUC.lesson.map((l,i)=>`<button type="button" role="tab" data-vks="${i}" aria-selected="${!i}"><span>${i+1}</span>${vbH(l[0])}</button>`).join('')}</div><div id="vkS">${vbStep(0)}</div><div class="vk-nav"><button type="button" class="btn btn-oo btn-sm" data-vkmv="-1">Назад</button><button type="button" class="btn vk-btn btn-sm" data-vkmv="1">Дальше</button></div></div>`:vbNo('Пока пусто.'),
 case:()=>VUC.cases.length?vbPair(VUC.cases,'vk-cases'):vbNo('Пока пусто.'),
 look:()=>VUC.look.length?`<div class="card pad vk-look">${spr('ste_vk_kit','','vk-corner')}<ul>${VUC.look.map(x=>`<li>${I.check}<span>${vbH(x)}</span></li>`).join('')}</ul></div>`:vbNo('Пока пусто.'),
 att:()=>`<div class="card pad">${wShow(vbS('att').body==null?VB_ATT:vbS('att').body)||vbNo('Пока пусто.')}</div>`,
 roles:()=>VUC.roles.length?vbPair(VUC.roles,'vk-roles'):vbNo('Пока пусто.'),
 ranks:()=>`<div class="card pad vk-rank"><div class="vk-rk">${RANKS.map(r=>`<figure>${pogon(r[1])}<figcaption>${r[0]}</figcaption></figure>`).join('')}</div><p class="small muted vk-rl"><span><i class="vk-p1"></i>1 просвет — младшие офицеры</span><span><i class="vk-p2"></i>2 просвета — старшие</span></p></div>`};
/* строчка под названием: что внутри, не открывая */
const VB_M={
 sch:()=>{const a=vbDays(),x=a.find(y=>y.d>=T0);return x?`Ближайшая: ${fmtD(x.d)}${x.room?`, ауд. ${esc(x.room)}`:''}`:vbFull(vbNote())?'Есть объявление':a.length?'Новых дней пока нет':'Пока не заполнено'},
 disc:()=>{const n=k=>VUC.disc.filter(d=>vbOf(d)===k).length,b=vucBr();return `${plural(n(''),'общая','общие','общих')}, ${VB_N[b]}: ${n(b)}`},
 day:()=>VUC.facts[0]?vbH(VUC.facts[0][1]):'Пока пусто',
 tch:()=>{const n=vucTeachers().filter(vbMine).length;return n?plural(n,'человек','человека','человек'):'Пока не добавлены'},
 lead:()=>{const n=vucLeads().filter(vbMine).length;return n?plural(n,'человек','человека','человек'):'Пока не добавлено'},
 razv:()=>plural(VUC.morning.length,'шаг','шага','шагов'),les:()=>plural(VUC.lesson.length,'шаг','шага','шагов')+', кто что говорит',
 case:()=>plural(VUC.cases.length,'ситуация','ситуации','ситуаций'),look:()=>plural(VUC.look.length,'пункт','пункта','пунктов'),
 att:()=>'Отметки н, б и у',roles:()=>plural(VUC.roles.length,'роль','роли','ролей'),ranks:()=>'Погоны от лейтенанта до полковника'};
function vbStep(i){const l=VUC.lesson[i];return l?`<h3>${i+1}. ${vbH(l[0])}</h3>${l[1].map(r=>`<div class="vk-say"><span class="vk-who vk-${r[0]==='Преподаватель'?'p':r[0]==='Дежурный'?'d':'v'}">${vbH(r[0])}</span><span>${vbH(r[1])}</span></div>`).join('')}`:''}
const vbLv=n=>{const l=lvl(n);return `<span class="vk-lv" style="--c:${l.c2}">${l.name}</span>`};

/* ---------- страница ---------- */
function vbBlock(b,i,n){const [id,t,ic,dom]=b,d=vucData(),own=/^b_/.test(id),o=own?d[id]:null,hid=vbHid(id),op=vbOpen().includes(id),ed=wCanEdit(),A=vbAdm(),s=own?{}:vbS(id);
 const sub=own?esc(wText(o.body).slice(0,90)||'Пока пусто'):VB_M[id](),body=own?`<div class="card pad">${wShow(o.body)||vbNo('Пока пусто.')}</div>`:VB_R[id](),add=!own&&vbFull(s.add)?`<div class="card pad vq-add">${wShow(s.add)}</div>`:'';
 return `<section class="vq${op?' on':''}${hid?' hid':''}" id="${dom}" data-vb="${esc(id)}"${own&&vbKey(o.br)?` data-br="${vbKey(o.br)}"`:''}><h2 class="vq-h"><button type="button" class="vq-t" data-vbt aria-expanded="${op}" aria-controls="${dom}-b"><span class="vq-i">${pi(ic)}</span><span class="vq-n"><b>${esc(t)}</b><small>${sub}</small></span>${hid?'<span class="tag vq-hd">Скрыт</span>':''}<svg class="vq-v" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></h2>
 <div class="vq-w" id="${dom}-b"${op?'':' inert'}><div class="vq-c"><div class="vq-in">${body}${add}<div class="vq-f">${ed?`<a class="btn btn-oo btn-sm" href="/vuc?edit=1&sec=${encodeURIComponent(id)}">${PEN}<span>Править раздел</span></a>`:''}${A?`<button type="button" class="btn btn-oo btn-sm" data-vbh="${esc(id)}">${hid?'Показать студентам':'Скрыть'}</button><span class="vq-mv"><button type="button" class="ib" data-vbm="-1" aria-label="Поднять раздел" ${i?'':'disabled'}>↑</button><button type="button" class="ib" data-vbm="1" aria-label="Опустить раздел" ${i<n-1?'':'disabled'}>↓</button></span>`:''}<button type="button" class="link vq-x" data-vbt>Свернуть</button></div></div></div></div></section>`}
function vbHtml(){const L=vbAll().filter(b=>vbAdm()||!vbHid(b[0]));
 return `<div class="vqs">${L.map((b,i)=>vbBlock(b,i,L.length)).join('')}</div>${wCanEdit()?`<a class="vq-new" href="/vuc?edit=1&sec=new"><span aria-hidden="true">+</span>Добавить раздел</a><p class="small muted vq-hint">${vbAdm()?'Ты администратор: правки публикуются сразу, раздел можно скрыть или переставить.':'Править может каждый. Изменения появятся после проверки администратором.'}</p>`:''}`}
function vbDraw(){const b=$('#vbBox');if(b)b.innerHTML=vbHtml()}
/* открыть раздел и показать его */
function vbGo(id,keep){const s=$(`.vq[data-vb="${id}"]`);if(!s)return;if(!s.classList.contains('on'))vbTog(s,true);if(!keep)setTimeout(()=>s.scrollIntoView({behavior:noMotion?'auto':'smooth',block:'start'}),noMotion?0:60)}
function vbTog(s,on){s.classList.toggle('on',on);$('.vq-w',s).toggleAttribute('inert',!on);$('.vq-t',s).setAttribute('aria-expanded',String(on));const a=vbOpen().filter(x=>x!==s.dataset.vb);if(on)a.push(s.dataset.vb);store.set('vkOpen',a.slice(-40))}
R.vuc=p=>{p=p||{};vucSync();if(p.edit){if(!wCanEdit())return R.wall?R.wall({to:'/vuc'}):R.notfound();return vbEdit(String(p.sec||''))}
 return{title:`Военная кафедра (ВУЦ МГУ): уставы, тактика, порядок занятий — ${D.brand}`,html:`<section class="vk-hero"><div class="wrap">${vbSw()}<div class="vk-ht"><p class="kick">${vbTwo(vbH(VUC.kick),'Военный учебный центр МГУ · ВКС')}</p><h1 tabindex="-1">Военная кафедра без паники</h1><p class="sub">Расписание, конспекты по дисциплинам, что говорить на разводе и как докладывать преподавателю.</p><div class="cta"><button type="button" class="btn vk-btn btn-xl" data-vbgo="disc">Открыть дисциплины</button><button type="button" class="btn vk-btnw" data-vbgo="sch">Расписание</button></div></div><div class="vk-cats"></div></div></section>
<div class="wrap vk"><div id="vbBox">${vbHtml()}</div><p class="small muted vk-note">Страница собрана по опыту занятий роты и не является официальным документом ВУЦ МГУ. Звания и фамилии подставляй свои.</p></div>`,after:async()=>{vucVideo();if(p.b)vbGo(p.b);const J=()=>JSON.stringify([vbPick(vucData()),VUC.disc]),was=J();try{await wLoad(VUC_KEY);vucSync();const g=WPG[VUC_KEY];if(g&&g.data&&g.data.base)store.set('vucD',{base:g.data.base,disc:g.data.disc||null,x:vbPick(g.data)});if(J()!==was)vbDraw()}catch{}}}};
document.addEventListener('click',async e=>{const q=s=>e.target.closest(s);let b;
 if(b=q('[data-vbt]')){const s=b.closest('.vq'),on=!s.classList.contains('on');vbTog(s,on);if(!on&&b.classList.contains('vq-x')&&s.getBoundingClientRect().top<70)s.scrollIntoView({behavior:noMotion?'auto':'smooth',block:'start'});return}
 if(b=q('[data-vbgo]')){vbGo(b.dataset.vbgo);return}
 if(b=q('.vq [data-vks]')){vbSay(+b.dataset.vks);return}
 if(b=q('.vq [data-vkmv]')){const c=$$('.vq [data-vks]').findIndex(x=>x.getAttribute('aria-selected')==='true');vbSay(c+ +b.dataset.vkmv);return}
 if(b=q('[data-vbh]')){const id=b.dataset.vbh,h=vucData().hid||[],on=!h.includes(id);b.disabled=true;await vbSave({hid:on?[...h,id]:h.filter(x=>x!==id)},(on?'Скрыт раздел «':'Показан раздел «')+(vbAll().find(x=>x[0]===id)||[])[1]+'»',on?'Раздел скрыт: студенты его больше не видят':'Раздел снова виден всем');vbDraw();return}
 if(b=q('[data-vbm]')){const id=b.closest('.vq').dataset.vb,o=vbAll().map(x=>x[0]),i=o.indexOf(id),j=i+ +b.dataset.vbm;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];$$('[data-vbm]').forEach(x=>x.disabled=true);const y=b.closest('.vq').getBoundingClientRect().bottom;await vbSave({ord:o},'Порядок разделов','');vbDraw();const n=$(`.vq[data-vb="${id}"]`);if(n)scrollBy(0,n.getBoundingClientRect().bottom-y)}});
function vbSay(i){const n=VUC.lesson.length;i=Math.max(0,Math.min(n-1,i));$$('.vq [data-vks]').forEach(b=>{const on=+b.dataset.vks===i;b.setAttribute('aria-selected',on);if(on){const p=b.parentElement;p.scrollTo({left:b.offsetLeft-p.offsetLeft-20,behavior:noMotion?'auto':'smooth'})}});$('#vkS').innerHTML=vbStep(i)}
/* смена рода войск: у расписания и людей свои списки */
{const _s=vbSet;vbSet=function(){const was=document.body.classList.contains('vk-vks');_s();if(was!==document.body.classList.contains('vk-vks')&&$('#vbBox'))vbDraw()}}

/* ---------- сохранение: меняем только ключи раздела, остальное как на сервере ---------- */
async function vbSave(patch,sum,ok){try{if(!(WPG[VUC_KEY]&&WPG[VUC_KEY].data))await wLoad(VUC_KEY);const pg=WPG[VUC_KEY];if(!pg||!pg.data||!pg.data.base)throw new Error('Раздел ещё не загрузился. Попробуй через пару секунд.');const d={...pg.data,...patch};for(const k in patch)if(patch[k]===undefined)delete d[k];
  const r=await WB.save(VUC_KEY,pg.rev,d,sum,null);if(ok!=='')toast(r.status==='published'?ok||'Сохранено: раздел обновлён':'Правка отправлена на проверку');await wLoad(VUC_KEY);vucSync();const g=WPG[VUC_KEY].data;store.set('vucD',{base:g.base,disc:g.disc||null,x:vbPick(g)});return true}
 catch(x){if(x.status===409){await wLoad(VUC_KEY).catch(()=>{});toast('Этот раздел только что изменил кто-то другой. Нажми «Сохранить» ещё раз, чтобы оставить свой вариант')}else toast(x.message||'Не получилось сохранить');return false}}

/* ---------- правка одного раздела ---------- */
const vbRow=(inner,cl='')=>`<div class="vq-r ${cl}">${inner}<span class="vq-ra"><button type="button" class="ib" data-vbup aria-label="Поднять строку">↑</button><button type="button" class="ib" data-vbrm aria-label="Удалить строку">${I.x}</button></span></div>`;
const vbKeep=v=>vbTag(v)?` data-o="${esc(v)}" data-t="${vbV(v)}"`:'';
const vbIn=(n,v,ph,mx)=>`<input type="text" name="${n}" value="${vbV(v)}"${vbKeep(v)} placeholder="${ph}" aria-label="${ph}" maxlength="${mx}">`;
const vbTa=(n,v,ph)=>`<textarea name="${n}" rows="2"${vbKeep(v)} placeholder="${ph}" aria-label="${ph}" maxlength="1200">${vbV(v)}</textarea>`;
const VB_E={
 day:r=>vbRow(vbIn('a',r[0],'Подпись, например: Построение',60)+vbIn('b',r[1],'Главное, например: 8:20',60)+vbIn('c',r[2],'Пояснение',160)),
 razv:r=>vbRow(vbIn('a',r[0],'Шаг: что происходит',120)+vbTa('b',r[1],'Что делать и говорить')),
 case:r=>vbRow(vbIn('a',r[0],'Что случилось',120)+vbTa('b',r[1],'Что делать')),
 roles:r=>vbRow(vbIn('a',r[0],'Кто',120)+vbTa('b',r[1],'За что отвечает')),
 look:r=>vbRow(vbIn('a',typeof r==='string'?r:'','Требование к форме или внешнему виду',240)),
 les:r=>`<fieldset class="wk-tp vq-st">${vbRow(vbIn('a',r[0],'Название шага',120),'vq-sh')}<div class="vq-ls">${(r[1]||[['','']]).map(vbSayE).join('')}</div><button type="button" class="link" data-vbsay>+ Добавить реплику</button></fieldset>`};
function vbSayE(x){return vbRow(vbIn('w',x[0],'Кто говорит',40)+vbTa('s',x[1],'Что говорит или делает'),'vq-sy')}
const VB_AT={day:'+ Добавить карточку',razv:'+ Добавить шаг',case:'+ Добавить ситуацию',roles:'+ Добавить роль',look:'+ Добавить пункт',les:'+ Добавить шаг'};
function vbForm(id){const d=vucData(),B=VB_N[vucBr()];
 if(id==='sch')return `<div class="fl">Объявление над расписанием</div>${teHtml('vbn',vbNote(),'Например: 20 ноября строевой смотр, форма парадная')}<h2 class="vq-eh">Дни ${B}</h2><div id="vDays">${vbDays().map(vDayE).join('')}</div><button type="button" class="btn btn-oo btn-sm" data-vdadd>+ Добавить день</button>`;
 if(id==='disc')return `<p class="small muted">Порядок здесь — порядок карточек. Общие видят все, остальные — только свой род войск. Конспекты правятся на странице самой дисциплины.</p><div id="vDisc">${VUC.disc.map(vDiscE).join('')}</div><button type="button" class="btn btn-oo btn-sm" data-vdisc>+ Добавить дисциплину</button>`;
 if(id==='tch')return `<div id="vTch">${vucTeachers().filter(vbMine).map(vTchE).join('')}</div><button type="button" class="btn btn-oo btn-sm" data-vtadd>+ Добавить преподавателя</button>`;
 if(id==='lead')return `<div id="vLead">${vucLeads().filter(vbMine).map(vLeadE).join('')}</div><button type="button" class="btn btn-oo btn-sm" data-vladd>+ Добавить руководителя</button>`;
 if(id==='att')return teHtml('vbt',vbS('att').body==null?VB_ATT:vbS('att').body,'Текст раздела');
 if(VB_K[id])return `<div id="vbRows">${VUC[VB_K[id]].map(VB_E[id]).join('')}</div><button type="button" class="btn btn-oo btn-sm" data-vbadd="${id}">${VB_AT[id]}</button>`;
 return ''}
function vbEdit(sec){const id={vkEdD:'disc',vkEdL:'lead',vkEdT:'tch'}[sec]||sec,nw=id==='new',d=vucData(),own=/^b_/.test(id),b=vbAll().find(x=>x[0]===id);
 if(!nw&&!b)return{title:`Разделы военки — ${D.brand}`,html:`<div class="wrap"><nav class="crumbs small"><a href="/vuc">Военка</a> / Правка</nav><div class="phead"><h1 tabindex="-1">Что поправить?</h1><p class="d">Каждый раздел правится отдельно.</p></div><div class="vq-pick">${vbAll().filter(x=>vbAdm()||!vbHid(x[0])).map(x=>`<a class="card" href="/vuc?edit=1&sec=${encodeURIComponent(x[0])}"><span class="vq-i">${pi(x[2])}</span><b>${esc(x[1])}</b></a>`).join('')}<a class="card" href="/vuc?edit=1&sec=new"><span class="vq-i">+</span><b>Новый раздел</b></a></div></div>`};
 const o=own?d[id]:{},t=nw?'':b[1],br=nw||own,ext=!br&&!['sch','tch','lead','att'].includes(id),split=['sch','tch','lead'].includes(id);
 return{title:`${nw?'Новый раздел':t} — правка — ${D.brand}`,html:`<div class="wk-edit"><div class="wrap"><nav class="crumbs small"><a href="/vuc">Военка</a> / ${nw?'Новый раздел':esc(t)}</nav><div class="phead"><h1 tabindex="-1">${nw?'Новый раздел':esc(t)}</h1><p class="d">${vbAdm()?'Ты администратор: правка появится сразу.':'Правка появится на странице после проверки администратором.'}${split?` Сейчас открыт режим <b>${VB_N[vucBr()]}</b>, правишь его список.`:''}</p></div>
 <form class="wk-form wk-all" id="vbF" data-sec="${esc(id)}" novalidate><section class="card pad"><label class="fl">Название раздела<input type="text" name="title" value="${esc(t)}" maxlength="80" placeholder="Например, Стрельбы или Полезные файлы"></label>${br?`<label class="fl">Кто видит<select class="f" name="br">${vbOpts(vbKey(o.br))}</select></label><div class="fl">Содержимое</div>${teHtml('vbt',o.body||'','Текст, фото, файлы, ссылки, таблицы')}`:vbForm(id)}</section>
 ${ext?`<section class="card pad"><h2>Дополнительно</h2><p class="small muted">Любой текст под разделом: заметки, фото, файлы, ссылки, таблицы.</p>${teHtml('vba',vbS(id).add||'','Можно оставить пустым')}</section>`:''}
 <div class="wk-savebar"><input type="text" name="summary" maxlength="200" placeholder="Что изменил? Можно не писать" aria-label="Описание правки">${own?'<button type="button" class="btn btn-oo btn-sm au-bad" data-vbdel>Удалить</button>':''}<a class="btn btn-oo btn-sm" href="/vuc">Отмена</a><button class="btn btn-o btn-sm">Сохранить</button></div></form></div></div>`,after:async()=>{if(WPG[VUC_KEY])return;/* открыли по прямой ссылке: показать свежие данные, пока человек не начал писать */const f=$('#vbF');let hot=0;f.addEventListener('input',()=>hot=1);try{await wLoad(VUC_KEY);vucSync();if(!hot&&$('#vbF')===f)route()}catch{}}}}
/* значение поля; если текст не трогали, остаётся исходная строка с разметкой */
const vbG=(r,n)=>{const e=$(`[name=${n}]`,r);if(!e)return '';const v=e.value.trim();return e.dataset.o&&v===e.dataset.t.trim()?e.dataset.o:v};
function vbRead(f,id){const d=vucData(),P={},s={...vbS(id)},title=f.title.value.trim(),br=vucBr(),rest=(a,g)=>(a||[]).filter(x=>!g(x));
 if(id==='new'||/^b_/.test(id)){const body=teGet('vbt'),o=d[id]||{};if(!title){toast('Напиши название раздела');f.title.focus();return null}return{key:id==='new'?'b_'+Date.now().toString(36):id,val:{title,body,br:f.br.value,at:o.at||Date.now()}}}
 const def=VB_L.find(x=>x[0]===id)[1];if(title&&title!==def)s.title=title;else delete s.title;
 if(id==='sch'){const vks=br==='vks',n=teGet('vbn'),days=$$('.vk-de',f).map(x=>({d:$('[name=vd]',x).value,room:$('[name=vr]',x).value.trim(),rows:$$('.vk-re',x).map(r=>[$('[name=vt]',r).value.trim(),$('[name=vx]',r).value.trim()]).filter(r=>r[1]),...(vks?{br:'vks'}:{})})).filter(x=>x.d&&x.rows.length);P[vks?'note_vks':'note']=vbFull(n)?n:'';const mine=x=>vks?vbTo(x)==='vks':vbTo(x)!=='vks';P.sched=[...rest(d.sched,mine),...days].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}
 else if(id==='disc'){const used=new Set($$('.vk-dre [name=did]',f).map(x=>x.value).filter(Boolean));P.disc=$$('.vk-dre',f).map(x=>{const n=$('[name=dn]',x).value.trim();if(!n)return null;let i=$('[name=did]',x).value;if(!i){const o=VUC_DISC0.find(y=>y.name.toLowerCase()===n.toLowerCase()&&!used.has(y.id));if(o){used.add(o.id);i=o.id}else i=vSlug(n,used)}return{id:i,name:n,what:$('[name=dw]',x).value.trim(),br:$('[name=dbr]',x).value}}).filter(Boolean);if(!P.disc.length){toast('Должна остаться хотя бы одна дисциплина');return null}}
 else if(id==='tch'){const all=vucTeachers(),u=new Set(all.map(x=>x.id));P.teachers=[...rest(all,vbMine),...$$('.vk-tre',f).map(x=>({id:$('[name=tid]',x).value||vSlug($('[name=tnm]',x).value||'t',u),rank:$('[name=trk]',x).value.trim(),name:$('[name=tnm]',x).value.trim(),post:$('[name=tps]',x).value.trim(),subj:$$('[name=tsb]:checked',x).map(c=>c.value),note:$('[name=tnt]',x).value.trim(),br:$('[name=tbr]',x).value,...($('[name=tph]',x).value?{photo:$('[name=tph]',x).value}:{})})).filter(x=>x.name)]}
 else if(id==='lead'){const all=vucLeads(),u=new Set(all.map(x=>x.id));P.leads=[...rest(all,vbMine),...$$('.vk-lre',f).map(x=>({id:$('[name=lid]',x).value||('lead-'+vSlug($('[name=lnm]',x).value||'l',u)).slice(0,36),rank:$('[name=lrk]',x).value.trim(),name:$('[name=lnm]',x).value.trim(),post:$('[name=lps]',x).value.trim(),photo:$('[name=lph]',x).value,lv:$('[name=lhd]',x).checked?5:1,note:$('[name=lnt]',x).value.trim(),br:$('[name=lbr]',x).value})).filter(x=>x.name)]}
 else if(id==='att'){const b=teGet('vbt');if(wText(b)===wText(VB_ATT)&&!/<img/i.test(b)&&s.body==null){}else s.body=b}
 else if(VB_K[id]){const R=$$('#vbRows>*',f),rows=id==='les'?R.map(x=>[vbG($('.vq-sh',x),'a'),$$('.vq-sy',x).map(y=>[vbG(y,'w'),vbG(y,'s')]).filter(y=>y[1])]).filter(x=>x[0]):id==='look'?R.map(x=>vbG(x,'a')).filter(Boolean):R.map(x=>[vbG(x,'a'),vbG(x,'b'),...(id==='day'?[vbG(x,'c')]:[])]).filter(x=>x[0]||x[1]);if(JSON.stringify(rows)!==JSON.stringify(VUC[VB_K[id]]))s.rows=rows}
 const a=$('[data-teed="vba"]',f)?teGet('vba'):'';if(vbFull(a))s.add=a;else delete s.add;
 P['s_'+id]=Object.keys(s).length?s:undefined;return{patch:P}}
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='vbF')return;e.preventDefault();const id=f.dataset.sec,r=vbRead(f,id);if(!r)return;const P=r.patch||{[r.key]:r.val},d=vucData(),cur=k=>k==='disc'&&!d.disc?VUC.disc.map(x=>({id:x.id,name:x.name,what:x.what,br:vbOf(x)})):k==='teachers'?vucTeachers():k==='leads'?vucLeads():k==='note'||k==='note_vks'?d[k]||'':d[k],nm=(k,v)=>k==='disc'?(v||[]).map(x=>({id:x.id,name:x.name,what:x.what||'',br:vbOf(x)})):k==='teachers'||k==='leads'?(v||[]).map(x=>[x.id,x.rank||'',x.name,x.post||'',x.subj||[],x.note||'',x.photo||'',x.lv||0,vbTo(x)]).sort((a,b)=>a[0]<b[0]?-1:1):v;
 if(id!=='new'&&Object.keys(P).every(k=>JSON.stringify(nm(k,P[k]))===JSON.stringify(nm(k,cur(k))))){toast('Ничего не изменилось');LOC.hash='/vuc';return}
 const b=$('.wk-savebar .btn-o:not([type=button])',f),t=f.title.value.trim()||(vbAll().find(x=>x[0]===id)||[])[1]||'';b.disabled=true;if(await vbSave(P,f.summary.value.trim()||`Раздел: ${t}`)){const k=r.key||id,a=vbOpen();if(!a.includes(k))store.set('vkOpen',[...a,k]);LOC.hash='/vuc?b='+k}else b.disabled=false});
document.addEventListener('click',async e=>{const q=s=>e.target.closest(s);let b;
 if(b=q('[data-vbadd]')){const k=b.dataset.vbadd,x=$('#vbRows');x.insertAdjacentHTML('beforeend',VB_E[k](k==='look'?'':k==='les'?['',[['','']]]:[]));const i=$('input',x.lastElementChild);i&&i.focus();return}
 if(b=q('[data-vbsay]')){const x=b.previousElementSibling;x.insertAdjacentHTML('beforeend',vbSayE([]));$('input',x.lastElementChild).focus();return}
 if(b=q('[data-vbrm]')){const r=b.closest('.vq-r');(r.classList.contains('vq-sh')?r.closest('.vq-st'):r).remove();return}
 if(b=q('[data-vbup]')){let r=b.closest('.vq-r');if(r.classList.contains('vq-sh'))r=r.closest('.vq-st');const p=r.previousElementSibling;if(p)p.before(r);return}
 if(b=q('[data-vbdel]')){const id=b.closest('#vbF').dataset.sec;if(!await ask('Удалить раздел со всем содержимым?'))return;b.disabled=true;if(await vbSave({[id]:undefined},'Удалён раздел «'+(vucData()[id]||{}).title+'»','Раздел удалён'))LOC.hash='/vuc';else b.disabled=false}});

/* ---------- проверка правок: что поменяли в военке ---------- */
const VB_KN={sched:'расписание',note:'объявление РХБЗ',note_vks:'объявление ВКС',disc:'дисциплины',teachers:'преподаватели',leads:'руководство',hid:'скрытые разделы',ord:'порядок разделов'};
const vbName=(k,e)=>VB_KN[k]||(k[0]==='b'?`раздел «${((e.data||{})[k]||(e.old||{})[k]||{}).title||''}»`:`раздел «${(VB_L.find(b=>'s_'+b[0]===k)||[,k])[1]}»`);
const vbChg=e=>{const a=e.old||{},b=e.data||{};return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>(VB_KN[k]||/^(s_|b_)/.test(k))&&JSON.stringify(a[k]===undefined?null:a[k])!==JSON.stringify(b[k]===undefined?null:b[k]))};
/* любое значение — читаемым текстом */
function vbDump(k,v){if(v==null)return '';const p=x=>`<p>${esc(x)}</p>`,j=a=>a.filter(Boolean).join(' · ');
 if(typeof v==='string')return v;if(k==='sched')return v.map(x=>p(j([VB_N[vbTo(x)],x.d,x.room&&'ауд. '+x.room,...x.rows.map(r=>r.join(' '))]))).join('');
 if(k==='disc'||k==='teachers'||k==='leads')return v.map(x=>p(j([k==='disc'?VB_N[vbOf(x)]:VB_N[vbTo(x)],x.rank,x.name,x.post,x.what,x.note]))).join('');if(Array.isArray(v))return v.map(x=>p(k==='hid'||k==='ord'?vbName(/^b_/.test(x)?x:'s_'+x,{data:vucData()}):String(x))).join('');
 return (v.title?p('Название: '+v.title):'')+(Array.isArray(v.rows)?v.rows.map(r=>p(wText(Array.isArray(r)?r.map(x=>Array.isArray(x)?x.map(y=>y.join(': ')).join('; '):x).join(' — '):r))).join(''):'')+(v.body||'')+(v.add||'')+(v.br?p('Видит: '+VB_N[vbKey(v.br)]):'')}
{const _d=wDiffSum;wDiffSum=function(e){return e.key===VUC_KEY?vbChg(e).map(k=>vbName(k,e)):_d(e)};const _p=wEditPreview;wEditPreview=function(e){if(e.key!==VUC_KEY)return _p(e);const a=e.old||{},b=e.data||{};return vbChg(e).slice(0,6).map(k=>{const n=vbName(k,e),i=k.slice(2);let was=a[k];/* раньше раздел показывал исходное содержимое — его и показываем в «было» */if(k[0]==='s'&&k[1]==='_'){if((b[k]||{}).rows&&!(was&&was.rows)&&VB_K[i])was={...was,rows:(a.base||{})[VB_K[i]]};if(i==='att'&&!(was&&was.body))was={...was,body:VB_ATT}}return `<div class="bs"><div><span class="fl">${esc(n[0].toUpperCase()+n.slice(1))}: было</span>${wShow(vbDump(k,was))||'<p class="muted">пусто</p>'}</div><div><span class="fl">стало</span>${wShow(vbDump(k,b[k]))||'<p class="muted">пусто</p>'}</div></div>`}).join('')}}
VB_RDY=1;if(parse().name==='vuc')route();
