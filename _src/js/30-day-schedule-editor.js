/* ---------- состояние страницы ---------- */
const SCV={mode:'me',view:store.get('scView','week'),wk:new Date().getDay()===0?1:0,day:Math.max(1,Math.min(6,new Date().getDay()||1)),st:'',dirty:false,saving:0,doc:null,drag:null};
const scMob=()=>innerWidth<760;
const scWeekDates=()=>[1,2,3,4,5,6].map(d=>schedDate(d,SCV.wk));
const scEditItems=()=>SCV.mode==='ed'&&SCV.doc?SCV.doc.items:null;
function scDayItems(ds){if(SCV.mode!=='ed')return scItems(ds);const wd=parseD(ds).getDay(),par=wkPar(ds);return (SCV.doc?SCV.doc.items:[]).filter(x=>x.date?x.date===ds:+x.day===wd&&(!x.from||x.from<=ds)&&(!x.until||ds<=x.until)&&(!x.wk||x.wk===par)&&!(x.skip||[]).includes(ds)).slice().sort((a,b)=>a.time<b.time?-1:1)}
const _RAccSC=R.account;R.account=p=>{p=p||{};if(!S.auth||p.tab!=='sched')return _RAccSC(p);
 if(p.ed&&myStreams().length){SCV.mode='ed';SCV.st=myStreams().includes(String(p.ed).toUpperCase())?String(p.ed).toUpperCase():(SCV.st&&myStreams().includes(SCV.st)?SCV.st:myStreams()[0])}else SCV.mode='me';
 SCV.hl=/^\d{4}-\d\d-\d\d$/.test(p.d||'')?p.d:'';if(SCV.hl){const n=Math.round((parseD(SCV.hl)-schedMon(0))/864e5);SCV.wk=Math.max(-8,Math.min(30,Math.floor(n/7)));SCV.day=Math.min(6,((n%7)+7)%7+1)}
 const g=myGrp();
 return{title:`Расписание: ${D.brand}`,html:`<div class="wrap cb sc2">${cabNav('sched','')}<div class="phead cb-h"><div><h1 tabindex="-1">Расписание</h1><p class="d">${SCV.mode==='ed'?`Расписание группы <b>${SCV.st}</b>. Собирай пары спокойно — студенты увидят их после кнопки «Опубликовать».`:g?`${esc(grpLabel(g))}. Пары от старосты по твоим предметам — дальше календарь твой: двигай, меняй, добавляй.`:'Укажи группу — и пары от старосты появятся сами.'}</p></div><div class="cb-ha">${S.star||S.admin?`<span class="sc2-star">${pi('star')} ${S.admin?'Администратор':'Староста группы '+esc(S.star)}</span>`:''}${SCV.mode==='ed'?'':`<button type="button" class="btn btn-oo btn-sm" data-calx>${I_CAL} В календарь</button>`}</div></div>
 ${myStreams().length?`<nav class="sc2-mode" aria-label="Режим"><a href="/account?tab=sched" ${SCV.mode==='me'?'aria-current="page"':''}>Моё расписание</a>${myStreams().length===1?`<a href="/account?tab=sched&ed=${myStreams()[0]}" ${SCV.mode==='ed'?'aria-current="page"':''}>Расписание группы ${myStreams()[0]} (староста)</a>`:`<a href="/account?tab=sched&ed=${SCV.st||(g?g.id:myStreams()[0])}" ${SCV.mode==='ed'?'aria-current="page"':''}>Расписания групп</a>`}</nav>`:''}
 <div id="sc2">${scSkel()}</div></div>`,after:()=>{cabCounts();scBoot()}}};
const scSkel=()=>`<div class="mo-sk"><i></i><i></i></div>`;
/* черновик старосты: items — то, что он правит; pub — опубликованное, его видят студенты */
function scEdDoc(d){d=d||{rev:0,items:[]};const dr=d.draft;const r=JSON.parse(JSON.stringify({rev:d.rev||0,at:d.at||0,by:d.by||'',pub:d.items||[],items:dr?dr.items:(d.items||[]),drev:dr?dr.rev:0,dat:dr?dr.at:0}));r.items.forEach(x=>{if(!x.sid){const id=scSid(x);if(id)x.sid=id}});return r}
const scUnpub=()=>!!SCV.doc&&JSON.stringify(SCV.doc.items)!==JSON.stringify(SCV.doc.pub);
async function scBoot(){const box=$('#sc2');if(!box)return;
 if(SCV.mode==='ed'){const d=await gsLoad(SCV.st,true);SCV.doc=scEdDoc(d)}
 else{const g=myGrp();if(g)await gsLoad(g.id)}
 scvDraw();const h=SCV.hl&&$('.sc2-dls.hl');if(h){const r=h.getBoundingClientRect();if(r.bottom>innerHeight-90||r.top<70)h.scrollIntoView({block:'center'})}}
function scvDraw(){const box=$('#sc2');if(!box)return;const g=myGrp(),ed=SCV.mode==='ed';
 const dates=scWeekDates(),a0=dates[0],a1=dates[5],rng=parseD(a0).getMonth()===parseD(a1).getMonth()?`${parseD(a0).getDate()}–${dLong(a1)}`:`${dLong(a0)} – ${dLong(a1)}`;
 const els=ed?[]:scElectives(),pick=store.get('schPick',{}),need=els.filter(e=>!e.opts.includes(pick[e.el]));
 const hide=store.get('schHide',[]);
 box.innerHTML=`${!ed&&!g?`<section class="card pad sc2-ban"><div><b>Какая у тебя группа?</b><p class="small muted">По ней подтянется расписание потока. Поменять можно в профиле.</p></div><select id="scGrp" aria-label="Группа"><option value="">Выбрать группу</option>${scGrpOpts('')}</select></section>`:''}
 ${!ed?scBanners():''}
 ${need.map(e=>`<section class="card pad sc2-ban el"><div><b>Курс по выбору: ${esc(e.el)}</b><p class="small muted">Выбери, какой у тебя, — в расписании останется только он.</p></div><div class="sc2-opts">${e.opts.map(o=>`<button type="button" class="btn btn-oo btn-sm" data-scel="${esc(e.el)}" data-scv="${esc(o)}">${esc(o)}</button>`).join('')}</div></section>`).join('')}
 ${ed?scEdHead()+(SCV.doc&&!SCV.doc.items.length&&S.sched.length&&(!g||SCV.st===g.id)?`<section class="card pad sc2-ban"><div><b>У тебя уже есть своё расписание</b><p class="small muted">${plural(S.sched.length,'пара','пары','пар')}. Возьми их за основу, проверь и нажми «Опубликовать».</p></div><button type="button" class="btn btn-o btn-sm" data-scmine>Взять мои пары</button></section>`:'')+ymlCard():''}
 <div class="sc2-bar"><div class="sc2-wn"><button type="button" class="ib" data-scwk="-1" aria-label="Предыдущая неделя">‹</button><b>${SCV.wk===0?'Эта неделя':SCV.wk===1?'Следующая неделя':SCV.wk===-1?'Прошлая неделя':'Неделя'}<small>${rng}</small></b><button type="button" class="ib" data-scwk="1" aria-label="Следующая неделя">›</button>${SCV.wk?'<button type="button" class="link small" data-scwk="0">Сегодня</button>':''}</div>
 <div class="sc2-vw" role="group" aria-label="Вид"><button type="button" class="${SCV.view==='week'?'on':''}" data-scview="week">Календарь</button><button type="button" class="${SCV.view==='list'?'on':''}" data-scview="list">Список</button></div><button type="button" class="btn btn-o btn-sm" data-scnew>+ ${ed?'Пара потоку':'Своя пара'}</button></div>
 ${ed?'':scDlSun()+scNone(dates,g)}
 ${scPalette()}
 ${SCV.view==='week'?scGrid(dates):scList(dates)}${spUnder(dates)}
 ${!ed?scHiddenRow(hide):''}
 ${!ed&&els.length&&!need.length?`<p class="small muted sc2-elc">Курсы по выбору: ${els.map(e=>`${esc(e.el)} — <b>${esc(pick[e.el])}</b>`).join(', ')}. <button type="button" class="link" data-screpick>Изменить выбор</button></p>`:''}
 ${!ed?scVucCard():''}`;
 if(SCV.view==='week')scNowLine()}
/* пустая неделя: почему пусто и где ближайшие пары */
function scNone(dates,g){if(dates.some(ds=>scDayItems(ds).length))return '';const d=g&&gsGet(g.id),no=g&&d&&!(d.items||[]).length,ad=g&&myStreams().includes(g.id);let nx='';for(let i=1;i<=70&&!nx;i++){const ds=addD(dates[5],i);if(scItems(ds).length)nx=ds}
 return `<p class="sc2-none">${no?`<b>Староста ещё не опубликовал расписание ${esc(g.id)}.</b> ${ad?`<a href="/account?tab=sched&ed=${esc(g.id)}">Заполнить</a>`:'Свои пары можно добавить уже сейчас.'}`:`<b>На этой неделе пар нет.</b>${nx?` Ближайшие — <a href="/account?tab=sched&d=${nx}">${dLong(nx)}</a>.`:''}`}</p>`}
const scGrpOpts=v=>{const L=GRP.list(),out=[];let cur='';L.forEach(g=>{const k=`${g.t} · ${g.c} курс`;if(k!==cur){if(cur)out.push('</optgroup>');out.push(`<optgroup label="${k}">`);cur=k}out.push(`<option value="${g.id}" ${g.id===String(v).toUpperCase()?'selected':''}>${g.id}</option>`)});out.push('</optgroup>');if(v&&!grpOf(v))out.push(`<option value="${esc(v)}" selected>${esc(v)}</option>`);return out.join('')};
function scEdHead(){const st=SCV.st,d=SCV.doc||{},list=myStreams(),un=scUnpub(),when=t=>t?new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';
 return `<section class="card pad sc2-edh"><div class="sc2-edr">${list.length>1?`<label class="fl">Группа<select id="scSt">${list.map(x=>`<option ${x===st?'selected':''}>${x}</option>`).join('')}</select></label>`:`<b class="sc2-edg">Группа ${esc(st)}</b>`}
 <span class="sc2-save ${un?'un':''}" id="scSave">${SCV.saving?'Сохраняю черновик…':un?`Черновик: ${d.items.length} ${pl(d.items.length,'пара','пары','пар')} · ещё не опубликован`:d.rev?`Опубликовано ${when(d.at)}`:'Пока пусто: добавь пары и опубликуй'}</span><span class="sp"></span>
 ${un&&d.rev?'<button type="button" class="link small" data-scdrop>Вернуть опубликованное</button>':''}${sxSes()?`<button type="button" class="btn btn-oo btn-sm" data-sxgrp="${esc(st)}">Сессия и контрольные</button>`:''}<button type="button" class="btn btn-o btn-sm" data-scpublish ${un?'':'disabled'}>Опубликовать</button></div>
 <p class="small muted">Перетаскивай предметы в календарь, двигай и растягивай пары. Студент увидит пару, когда предмет есть у него в «Моих предметах». Для английского и других предметов с подгруппами укажи в паре подгруппу и преподавателя — студент выберет свою.</p></section>`}
/* студенту: что добавить и что выбрать, чтобы пары группы попали в календарь */
function scBanners(){const g=myGrp();if(!g)return '';const d=gsGet(g.id);if(!d||!d.items||!d.items.length)return d&&d.rev===0?'':'';
 const miss=scMissing(),sg=scSgNeed().filter(x=>!x.cur||!x.opts.some(o=>o.sg===x.cur));let h='';
 if(miss.length)h+=`<section class="card pad sc2-ban add"><div><b>${miss.length===1?`В расписании группы есть «${esc(miss[0].name)}», а в «Моих предметах» его нет`:`В расписании группы есть ${miss.length} ${pl(miss.length,'предмет','предмета','предметов')}, которых нет в «Моих предметах»`}</b><p class="small muted">Добавь свои — их пары появятся в календаре. Чужие курсы по выбору не добавляй.</p></div><div class="sc2-opts">${miss.slice(0,14).map(m=>`<button type="button" class="btn btn-oo btn-sm" data-scfav="${esc(m.sid)}">+ ${esc(m.name)}</button>`).join('')}${miss.length>1?'<button type="button" class="btn btn-o btn-sm" data-scfavall>Добавить все</button>':''}</div></section>`;
 h+=sg.map(e=>`<section class="card pad sc2-ban el"><div><b>${esc(e.title)}: в какой ты подгруппе?</b><p class="small muted">Староста поставил пары для нескольких подгрупп — останутся только твои.</p></div><div class="sc2-opts">${e.opts.map(o=>`<button type="button" class="btn btn-oo btn-sm sc2-sgb" data-scsg="${esc(e.k)}" data-scv="${esc(o.sg)}"><b>${esc(o.sg)}</b>${o.who?`<small>${esc(o.who)}</small>`:''}</button>`).join('')}</div></section>`).join('');
 const set=scSgNeed().filter(x=>x.cur&&x.opts.some(o=>o.sg===x.cur));
 if(set.length)h+=`<p class="small muted sc2-elc">Подгруппы: ${set.map(e=>`${esc(e.title)} — <b>${esc(e.cur)}</b>`).join(', ')}. <button type="button" class="link" data-scsgreset>Изменить</button></p>`;
 return h}
function scHiddenRow(hide){const g=myGrp(),d=g&&gsGet(g.id),ov=store.get('schOv',{}),hp=d&&d.items?d.items.filter(x=>ov[x.id]&&ov[x.id].hide):[];if(!hide.length&&!hp.length)return '';
 return `<section class="sc2-hid"><span class="small muted">Убрано из твоего расписания:</span>${hide.map(t=>`<button type="button" class="mo-ch" data-scunhide="${esc(t)}" title="Вернуть предмет">${esc(t)} ✕</button>`).join('')}${hp.map(x=>`<button type="button" class="mo-ch" data-scunhidepair="${x.id}" title="Вернуть пару">${esc(x.title)}, ${WD_S[+x.day]?WD_S[+x.day].toLowerCase():''} ${x.time} ✕</button>`).join('')}</section>`}
function scPalette(){const ed=SCV.mode==='ed',g=ed?grpOf(SCV.st):myGrp(),sem=semNow(g);let L;
 if(ed){L=SUBJECTS.filter(s=>!s.vuc&&g&&(s.sems||[]).includes(sem)).map(s=>({t:s.name,sid:s.id,v:s.req==='v'}))}else{L=myFav().filter(s=>!s.vuc).map(s=>({t:s.name,sid:s.id,v:s.req==='v'}))}
 const seen=new Set(),uniq=L.filter(x=>!seen.has(x.t)&&seen.add(x.t)).slice(0,40);
 return `<section class="sc2-pal" aria-label="Предметы"><span class="sc2-pl">${ed?`Предметы ${sem} семестра`:'Мои предметы'}<small>${scMob()?'нажми, чтобы добавить':'перетащи в календарь'}</small></span><div class="sc2-chips">${uniq.map(x=>`<button type="button" class="sc2-chip${x.v?' v':''}" data-scchip="${esc(x.t)}" data-sid="${x.sid||''}" style="--c:${SC_COLORS[scHash(x.t)%(SC_COLORS.length-1)]}">${esc(x.t)}${x.v?'<i>по выбору</i>':''}</button>`).join('')}${!uniq.length?`<span class="small muted">${ed?'Для этого семестра предметов в каталоге нет — добавь пару кнопкой «+ Пара потоку».':'Добавь предметы в «Мои предметы», и они появятся здесь.'}</span>`:''}</div></section>`}
/* сроки в календаре: свои, Moodle и военка — в шапке дня, воскресные отдельной строкой (в сетке пн–сб) */
const scDls=ds=>owDl().filter(x=>x.d===ds);
const scDlIn=ds=>{const L=scDls(ds);return L.length?`<div class="sc2-dls${ds===SCV.hl?' hl':''}">${L.map(x=>{const h=x.href||(x.s&&x.s.id?'/subject/'+x.s.id:x.vuc?'/vuc':'/account?tab=dl'),n=x.s?x.s.name:'';return `<a href="${esc(h)}" title="${esc((n?n+': ':'')+x.t)}"><b>${esc(x.t)}</b><small>${esc((x.tm?x.tm+(n?' · ':''):'')+n)}</small></a>`}).join('')}</div>`:''};
const scDlSun=()=>{const ds=addD(schedDate(6,SCV.wk),1),h=scDlIn(ds);return h?`<section class="card pad sc2-sun"><b>Воскресенье, ${dLong(ds)}</b>${h}</section>`:''};
/* сетка недели */
const SC_H=52;
function scRange(dates){let a=9*60,b=18*60;dates.forEach(ds=>scDayItems(ds).forEach(x=>{a=Math.min(a,tMin(x.time));b=Math.max(b,tMin(schedEnd(x)))}));if(spShow())dates.forEach(ds=>spBlk(ds).forEach(x=>{a=Math.min(a,x.s);b=Math.max(b,x.s+Math.max(x.m,45))}));return [Math.max(7*60,Math.floor(a/60)*60),Math.min(23*60,Math.ceil(b/60)*60)]}
function scLanes(list){const ev=list.map(x=>({x,s:tMin(x.time),e:tMin(schedEnd(x))})).sort((a,b)=>a.s-b.s||b.e-a.e),lanes=[];let grp=[],end=-1;const out=[];
 const flush=()=>{const n=Math.max(1,...grp.map(o=>o.l+1));grp.forEach(o=>{o.n=n;out.push(o)});grp=[]};
 for(const o of ev){if(o.s>=end&&grp.length){flush();lanes.length=0}let l=lanes.findIndex(z=>z<=o.s);if(l<0){l=lanes.length;lanes.push(o.e)}else lanes[l]=o.e;o.l=l;grp.push(o);end=Math.max(end,o.e)}if(grp.length)flush();return out}
function scGrid(dates){const [a,b]=scRange(dates),hrs=[];for(let h=a;h<b;h+=60)hrs.push(h);const ed=SCV.mode==='ed',mob=scMob(),show=mob?dates.filter((ds,i)=>i+1===SCV.day):dates;
 return `${mob?`<div class="sc2-days" role="tablist">${dates.map((ds,i)=>{const n=scDayItems(ds).length+(spShow()?spBlk(ds).length:0);return `<button type="button" role="tab" class="${i+1===SCV.day?'on':''} ${ds===T0?'td':''}" data-scday="${i+1}" aria-selected="${i+1===SCV.day}"><b>${WD_X[i+1]}</b><span>${parseD(ds).getDate()}</span>${!ed&&scDls(ds).length?'<i class="sdl"></i>':n?'<i></i>':''}</button>`}).join('')}</div>`:''}
 <div class="card sc2-cal${ed?' ed':''}" style="--h:${SC_H}px;--rows:${hrs.length};--cols:${show.length}" data-a="${a}"><div class="sc2-hd"><span></span>${show.map(ds=>{const d=parseD(ds).getDay(),fri=d===5&&!ed&&vucOn();return `<div class="sc2-dh ${ds===T0?'td':''}"><b>${WD_X[d]}</b><span>${parseD(ds).getDate()} ${MON_S[parseD(ds).getMonth()]}</span>${fri?`<a class="sc2-vq" href="/vuc" title="Военная кафедра: тема и аудитория">${pi('mil')} Военка</a>`:''}${ed?'':scDlIn(ds)}</div>`}).join('')}</div>
 <div class="sc2-bd"><div class="sc2-tm">${hrs.map(h=>`<span>${tStr(h)}</span>`).join('')}</div>${show.map(ds=>`<div class="sc2-col ${ds===T0?'td':''} ${ds<T0?'past':''}" data-ds="${ds}">${scLanes(scDayItems(ds)).map(o=>scBlock(o,a,ed)).join('')}${spBlkHtml(ds,a)}</div>`).join('')}</div></div>`}
function scBlock(o,a,ed){const x=o.x,top=(o.s-a)/60*SC_H,h=Math.max(18,(o.e-o.s)/60*SC_H-2),c=scColor(x),movable=ed||x.own||x.grp,w=100/o.n;
 return `<div class="sc2-ev${movable?' mv':''}${x.grp?' grp':''}${x.ovr?' ovr':''}${h<40?' sm':''}" data-scid="${x.id}" data-own="${x.own?1:0}" style="top:${top}px;height:${h}px;left:calc(${o.l*w}% + 2px);width:calc(${w}% - 4px);--c:${c}" tabindex="0" role="button" aria-label="${esc(x.time+'–'+schedEnd(x)+' '+x.title)}"><b>${esc(x.title)}</b><span>${x.time}–${schedEnd(x)}${x.room?' · '+esc(x.room):''}</span>${x.kind&&h>58?`<span>${esc(x.kind)}${x.sg?' · '+esc(x.sg):''}${x.el?' · '+esc(x.el):''}</span>`:''}${x.note&&h>74?`<em>${esc(x.note)}</em>`:''}${movable?'<i class="sc2-rs" aria-hidden="true"></i>':''}</div>`}
function scNowLine(){const col=$(`.sc2-col[data-ds="${T0}"]`),cal=$('.sc2-cal');if(!col||!cal)return;const a=+cal.dataset.a,m=schedNowMin();const t=(m-a)/60*SC_H;if(t<0||t>col.offsetHeight)return;col.insertAdjacentHTML('beforeend',`<i class="sc2-now" style="top:${t}px"></i>`)}
function scList(dates){const ed=SCV.mode==='ed',days=dates.map(ds=>({ds,a:scDayItems(ds)}));
 return `<div class="sc2-list">${days.map(({ds,a})=>{const d=parseD(ds).getDay(),fri=d===5&&!ed&&vucOn();return `<section class="card pad ${ds===T0?'today':''}"><div class="sc-dh"><h3>${WD_S[d]}<span class="sc-dd">${dLong(ds)}</span>${ds===T0?' <span class="tag soon">сегодня</span>':''}</h3><button type="button" class="link small" data-scnew="${ds}">+ пара</button></div>${ed?'':scDlIn(ds)}${a.length||spBlkLi(ds).length?`<ul class="sc2-ul">${[...a.map(x=>[x.time,`<li style="--c:${scColor(x)}" data-scid="${x.id}" data-own="${x.own?1:0}"><span class="sc-t"><b>${x.time}</b><i>${schedEnd(x)}</i></span><span class="sc2-lt"><b>${esc(x.title)}</b><small class="muted">${[x.kind,x.room?'ауд. '+x.room:'',x.who,x.sg||'',x.el?'выбор: '+x.el:'',x.wk==='odd'?'нечётные недели':x.wk==='even'?'чётные недели':'',x.date?'разово':'',x.grp?(x.ovr?'группа · изменено тобой':'группа'):x.own&&!ed?'своя':''].filter(Boolean).map(esc).join(' · ')}</small>${x.note?`<small class="sc2-note">${esc(x.note)}</small>`:''}</span><button type="button" class="ib" data-scopen="${x.id}" data-own="${x.own?1:0}" aria-label="Открыть пару">${msI('pen')}</button></li>`]),...spBlkLi(ds)].sort((x,y)=>x[0]<y[0]?-1:1).map(x=>x[1]).join('')}</ul>`:'<p class="small muted">Пар нет</p>'}${fri?`<a class="sc2-vrow" href="/vuc">${pi('mil')} <b>Военная кафедра</b><span>учебный день, построение ${vucT8()} — тема и аудитория</span></a>`:''}</section>`}).join('')}</div>`}
function scVucCard(){const on=vucOn();return `<section class="card pad sc-vuc"><label class="sc-vt"><input type="checkbox" data-vucon ${on?'checked':''}><span><b>Я учусь на военной кафедре</b><small class="muted">По пятницам в расписании появится отметка «Военка» со ссылкой на тему занятия и аудиторию. В пары она не добавляется.</small></span></label>${on?'<a class="link small" href="/vuc">Расписание пятниц и чек-лист</a>':''}</section>`}
/* ---------- окно пары ---------- */
function scFind(id,own){if(SCV.mode==='ed')return SCV.doc.items.find(x=>x.id===id);if(own)return (S.sched||[]).find(x=>x.id===id);const g=myGrp(),d=g&&gsGet(g.id);return d&&d.items.find(x=>x.id===id)}
/* пара группы с правками человека поверх */
function scMerged(x){const o=store.get('schOv',{})[x.id]||{},r={...x};SC_OVK.forEach(k=>{if(o[k]!==undefined&&o[k]!=='')r[k]=o[k]});return r}
function scModal(x,o={}){scvClose();const ed=SCV.mode==='ed',isGrp=!ed&&!o.own&&!o.isNew,ov=isGrp?store.get('schOv',{})[x.id]||{}:{},b=x;if(isGrp)x=scMerged(x);const one=!!x.date,hasOv=isGrp&&Object.keys(ov).length>0;
 const sgList=ed?[...new Set((SCV.doc.items||[]).filter(i=>i.sg&&norm(i.title)===norm(x.title||'')).map(i=>i.sg))]:[];
 const w=document.createElement('div');w.className='sc2-ov';w.innerHTML=`<form class="card sc2-dlg" id="scDlg" role="dialog" aria-modal="true" aria-label="Пара" novalidate data-id="${x.id||''}" data-own="${o.own?1:0}" data-new="${o.isNew?1:0}" data-grp="${isGrp?1:0}">
 <div class="sc2-dh2"><h2>${o.isNew?'Новая пара':isGrp?esc(b.title):'Пара'}</h2><button type="button" class="ib" data-scclose aria-label="Закрыть">${I.x}</button></div>
 ${isGrp?`<p class="sc2-info"><b>Пара из расписания группы.</b> Меняй как удобно — правки видишь только ты, у остальных всё как у старосты.<br><span class="muted">У старосты: ${WD_S[+b.day]||''}${b.date?' '+dLong(b.date):''}, ${b.time}–${schedEnd(b)}${b.room?', ауд. '+esc(b.room):''}${b.who?' · '+esc(b.who):''}${b.sg?' · '+esc(b.sg):''}${b.wk?' · '+(b.wk==='odd'?'нечётные недели':'чётные недели'):''}</span>${b.note?`<br><i>${esc(b.note)}</i>`:''}</p>`:''}
 <label class="fl">Предмет<input name="title" list="scSubj" maxlength="100" required value="${esc(x.title||'')}" placeholder="Начни вводить — появится список" autocomplete="off"></label><datalist id="scSubj">${[...new Set(SUBJECTS.filter(s=>!s.vuc).map(s=>s.name))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
 <div class="sc2-row"><label class="fl">Тип<select name="kind">${SC_KINDS.map(k=>`<option ${x.kind===k?'selected':''}>${k}</option>`).join('')}${x.kind&&!SC_KINDS.includes(x.kind)?`<option selected>${esc(x.kind)}</option>`:''}</select></label><label class="fl">Аудитория<input name="room" maxlength="20" value="${esc(x.room||'')}" placeholder="313"></label></div>
 <div class="sc2-row"><label class="fl" ${isGrp?'hidden':''}>Повтор<select name="rep"><option value="w" ${!one&&!x.wk?'selected':''}>Каждую неделю</option><option value="odd" ${x.wk==='odd'?'selected':''}>По нечётным неделям</option><option value="even" ${x.wk==='even'?'selected':''}>По чётным неделям</option><option value="1" ${one?'selected':''}>Один раз</option></select></label><label class="fl sc2-wd" ${one?'hidden':''}>День<select name="day">${[1,2,3,4,5,6].map(d=>`<option value="${d}" ${+x.day===d?'selected':''}>${WD_S[d]}</option>`).join('')}</select></label><label class="fl sc2-dt" ${one?'':'hidden'}>Дата<input type="date" name="date" value="${x.date||schedDate(+x.day||1,SCV.wk)}"></label></div>
 <div class="sc2-row"><label class="fl">Начало<input type="time" name="time" step="300" value="${x.time||'09:00'}"></label><label class="fl">Конец<input type="time" name="end" step="300" value="${x.end||schedEnd(x)||'10:30'}"></label></div>
 <div class="sc2-row sc2-per" ${one||isGrp?'hidden':''}><label class="fl">С<input type="date" name="from" value="${x.from||semStart()}"></label><label class="fl">По<input type="date" name="until" value="${x.until||semEnd(T0)}"></label></div>
 ${ed?`<div class="sc2-row"><label class="fl">Подгруппа<input name="sg" maxlength="40" value="${esc(x.sg||'')}" placeholder="Пусто — для всей группы" list="scSg"><datalist id="scSg">${(sgList.length?sgList:['Группа 1','Группа 2','Группа 3']).map(v=>`<option value="${esc(v)}">`).join('')}</datalist></label><label class="fl">Преподаватель<input name="who" maxlength="60" value="${esc(x.who||'')}" placeholder="Необязательно"></label></div>
 <small class="muted sc2-hint">Английский и другие предметы, где группа делится: поставь пару для каждой подгруппы и укажи преподавателя — студент выберет свою подгруппу, и останутся только его пары.</small>
 <label class="fl">Курс по выбору<input name="el" maxlength="60" value="${esc(x.el||'')}" placeholder="Пусто, если пара для всех" list="scEl"><datalist id="scEl">${[...new Set((SCV.doc.items||[]).map(i=>i.el).filter(Boolean))].map(e=>`<option value="${esc(e)}">`).join('')}</datalist><small class="muted">Нужно, только если предмета нет в каталоге: пары с одинаковым названием выбора студент выбирает одну.</small></label>`:''}
 <label class="fl">${isGrp?'Моя заметка':'Комментарий'}<textarea name="note" rows="2" maxlength="300" placeholder="${ed?'Например: принести распечатку, зал на 3 этаже':'Например: взять ноутбук'}">${esc(isGrp?(ov.note||''):(x.note||''))}</textarea></label>${scSw(x.color||'')}
 <div class="sc2-btns"><button class="btn btn-o btn-sm">${o.isNew?'Добавить':'Сохранить'}</button>${isGrp?`${hasOv?'<button type="button" class="btn btn-oo btn-sm" data-scovreset>Как у старосты</button>':''}<button type="button" class="link sc2-del" data-schidepair>Убрать эту пару</button><button type="button" class="link sc2-del" data-schide="${esc(b.title)}">Убрать весь предмет</button>`:o.isNew?'':'<button type="button" class="btn btn-oo btn-sm" data-scdup>Копия</button><button type="button" class="link sc2-del" data-scdel>Удалить</button>'}</div></form>`;
 document.body.appendChild(w);document.body.classList.add('sc2-lock');const f=$('#scDlg');(f.title||f).focus();SCV.mx=b}
/* правка пары группы для себя: храним только отличия от старосты */
function scOvSave(b,patch){const ov=store.get('schOv',{}),cur={...(ov[b.id]||{})};Object.entries(patch).forEach(([k,v])=>{const base=k==='note'?'':(b[k]===undefined?'':b[k]);if(v===undefined||v===''||String(v)===String(base))delete cur[k];else cur[k]=v});if(Object.keys(cur).length)ov[b.id]=cur;else delete ov[b.id];store.set('schOv',ov)}
const scSw=v=>`<div class="fl"><span>Цвет</span><div class="sc2-sw" role="radiogroup" aria-label="Цвет"><label title="Автоматически"><input type="radio" name="color" value="" ${!v?'checked':''}><i class="auto">A</i></label>${SC_COLORS.map(c=>`<label><input type="radio" name="color" value="${c}" ${v===c?'checked':''} aria-label="${c}"><i style="--c:${c}"></i></label>`).join('')}</div></div>`;
const scvClose=()=>{const o=$('.sc2-ov');if(o)o.remove();document.body.classList.remove('sc2-lock');SCV.mx=null};
/* сохранение */
let scT=0;
function scChanged(){if(SCV.mode==='ed'){SCV.dirty=true;const s=$('#scSave');if(s)s.textContent='Сохраняю черновик…';clearTimeout(scT);scT=setTimeout(()=>scPush(),700)}else store.set('sched',S.sched);scvDraw()}
async function scPush(publish,notify,msg){if(SCV.mode!=='ed'||!SCV.doc)return;clearTimeout(scT);SCV.saving=1;
 try{const r=await api(`/api/sched/${SCV.st}`,{items:SCV.doc.items,drev:SCV.doc.drev,...(publish?{publish:1}:{}),...(notify?{notify:1,msg}:{})});
  GS[SCV.st]={key:SCV.st,rev:r.rev,at:r.at,by:r.by,items:r.items||[],can:true,draft:r.draft||null,t:Date.now()};store.set('gs_'+SCV.st,GS[SCV.st]);
  const keepItems=publish?null:SCV.doc.items;SCV.doc=scEdDoc(GS[SCV.st]);if(keepItems&&r.draft)SCV.doc.items=keepItems;SCV.dirty=false;SCV.saving=0;
  if(publish)toast(notify?'Опубликовано. Группе ушло сообщение в Telegram':'Опубликовано: пары появились у группы');scvDraw()}
 catch(e){SCV.saving=0;if(e.status===409){toast(e.message);await scBoot()}else{toast(e.message||'Не удалось сохранить');const s=$('#scSave');if(s)s.textContent='Не сохранено — проверь связь'}}}
function scPublishDlg(){scvClose();const d=SCV.doc,add=d.items.filter(x=>!d.pub.some(y=>y.id===x.id)).length,del=d.pub.filter(x=>!d.items.some(y=>y.id===x.id)).length,chg=d.items.filter(x=>{const y=d.pub.find(z=>z.id===x.id);return y&&JSON.stringify(y)!==JSON.stringify(x)}).length;
 const w=document.createElement('div');w.className='sc2-ov';w.innerHTML=`<form class="card sc2-dlg" id="scPub" role="dialog" aria-modal="true" aria-label="Опубликовать расписание"><div class="sc2-dh2"><h2>Опубликовать для ${esc(SCV.st)}?</h2><button type="button" class="ib" data-scclose aria-label="Закрыть">${I.x}</button></div>
 <p class="sc2-info">${[add?`новых пар: <b>${add}</b>`:'',chg?`изменено: <b>${chg}</b>`:'',del?`убрано: <b>${del}</b>`:''].filter(Boolean).join(' · ')||'Изменений нет'}</p>
 <p class="small muted">Пары появятся в календаре у всех, кто указал группу ${esc(SCV.st)} и добавил эти предметы. Свои правки студентов сохранятся.</p>
 <label class="sc2-chk"><input type="checkbox" name="notify" checked> Написать группе в Telegram</label><label class="fl">Сообщение (необязательно)<textarea name="msg" rows="2" maxlength="300" placeholder="Например: с 3 марта английский переехал на вторник"></textarea></label>
 <div class="sc2-btns"><button class="btn btn-o btn-sm">Опубликовать</button><button type="button" class="btn btn-oo btn-sm" data-scclose>Отмена</button></div></form>`;document.body.appendChild(w);document.body.classList.add('sc2-lock')}
document.addEventListener('submit',async e=>{if(e.target.id!=='scPub')return;e.preventDefault();const f=e.target,n=f.notify.checked,m=f.msg.value.trim();scvClose();await scPush(true,n,m)});
function scFromForm(f,x){const rep=f.rep.value,one=rep==='1',t=f.time.value,e=f.end.value;
 if(!f.title.value.trim()){toast('Напиши предмет');f.title.focus();return null}if(!t||!e||tMin(e)<=tMin(t)){toast('Конец пары должен быть позже начала');f.end.focus();return null}
 const date=one?f.date.value:'',day=one?parseD(date).getDay():+f.day.value;if(one&&!date){toast('Выбери дату');return null}if(!day){toast('В воскресенье пар нет');return null}
 const r={id:x.id||wUid(),title:f.title.value.trim(),kind:f.kind.value,room:f.room.value.trim(),day,time:t,end:e,note:f.note.value.trim(),color:(f.querySelector('[name=color]:checked')||{}).value||'',sid:(SUBJECTS.find(s=>norm(s.name)===norm(f.title.value))||{}).id||''};
 if(one)r.date=date;else{r.from=f.from.value||'';r.until=f.until.value||'';r.wk=rep==='odd'||rep==='even'?rep:'';if(x.skip)r.skip=x.skip}
 if(SCV.mode==='ed'){r.who=f.who.value.trim();r.sg=f.sg.value.trim();r.el=f.el.value.trim()}
 return r}
document.addEventListener('submit',e=>{const f=e.target;if(f.id!=='scDlg')return;e.preventDefault();const x=SCV.mx||{};
 if(f.dataset.grp==='1'){const t=f.time.value,en=f.end.value;if(!f.title.value.trim()){toast('Напиши предмет');return}if(!t||!en||tMin(en)<=tMin(t)){toast('Конец пары должен быть позже начала');return}
  const one=!!x.date,patch={title:f.title.value.trim(),kind:f.kind.value,room:f.room.value.trim(),time:t,end:en,note:f.note.value.trim(),color:(f.querySelector('[name=color]:checked')||{}).value||''};if(one)patch.date=f.date.value;else patch.day=+f.day.value;
  scOvSave(x,patch);scvClose();scvDraw();toast('Сохранено в твоём календаре');return}
 const r=scFromForm(f,x);if(!r)return;const list=SCV.mode==='ed'?SCV.doc.items:(S.sched=S.sched||[]);const i=list.findIndex(y=>y.id===r.id);if(i>=0)list[i]=r;else{if(list.length>=(SCV.mode==='ed'?300:120)){toast('Слишком много пар');return}list.push(r)}
 scvClose();scChanged();toast(i>=0?'Пара сохранена':`Добавлено: ${r.title}, ${WD_S[r.day].toLowerCase()} ${r.time}`)});
document.addEventListener('change',e=>{const t=e.target;
 if(t.form&&t.form.id==='scDlg'&&t.name==='rep'){const one=t.value==='1',f=t.form;f.querySelector('.sc2-wd').hidden=one;f.querySelector('.sc2-dt').hidden=!one;f.querySelector('.sc2-per').hidden=one;return}
 if(t.form&&t.form.id==='scDlg'&&t.name==='time'){const f=t.form,x=SCV.mx||{},len=x.time&&x.end?tMin(x.end)-tMin(x.time):90;f.end.value=tStr(tMin(t.value)+(len>0?len:90));return}
 if(t.id==='scGrp'&&t.value){S.prof.grp=t.value;mpSave();toast(`Группа ${t.value} сохранена`);scBoot();return}
 if(t.id==='scSt'){LOC.hash='/account?tab=sched&ed='+t.value;return}
 if(t.name==='grp'&&t.closest&&t.closest('#mpF')){const g=grpOf(t.value);if(g)gsLoad(g.id,true)}});
document.addEventListener('click',async e=>{const t=e.target;let b;
 if(b=t.closest('[data-scwk]')){const v=+b.dataset.scwk;SCV.wk=v?Math.max(-8,Math.min(30,SCV.wk+v)):0;if(!v)SCV.day=Math.max(1,Math.min(6,new Date().getDay()||1));scvDraw();return}
 if(b=t.closest('[data-scview]')){SCV.view=b.dataset.scview;store.set('scView',SCV.view);scvDraw();return}
 if(b=t.closest('[data-scday]')){SCV.day=+b.dataset.scday;scvDraw();return}
 if(b=t.closest('[data-scnew]')){const ds=b.dataset.scnew||scWeekDates()[(scMob()?SCV.day:Math.max(1,Math.min(6,parseD(T0).getDay()||1)))-1];scModal({day:parseD(ds).getDay()||1,time:'09:00',end:'10:30',kind:SCV.mode==='ed'?'Семинар':'Другое'},{isNew:1,own:SCV.mode!=='ed'});return}
 if(b=t.closest('[data-scopen]')){const x=scFind(b.dataset.scopen,b.dataset.own==='1');if(x)scModal(x,{own:b.dataset.own==='1'});return}
 if(t.closest('[data-scclose]')||t.classList.contains('sc2-ov')){scvClose();return}
 if(t.closest('[data-scdel]')){const x=SCV.mx;if(!x)return;if(SCV.mode==='ed')SCV.doc.items=SCV.doc.items.filter(y=>y.id!==x.id);else S.sched=S.sched.filter(y=>y.id!==x.id);scvClose();scChanged();toast('Пара удалена');return}
 if(t.closest('[data-scdup]')){const f=$('#scDlg'),r=scFromForm(f,{});if(!r)return;r.id=wUid();(SCV.mode==='ed'?SCV.doc.items:S.sched).push(r);scvClose();scChanged();toast('Копия добавлена — перетащи её на нужный день');return}
 if(b=t.closest('[data-schide]')){const h=store.get('schHide',[]),k=b.dataset.schide.toLowerCase();if(!h.includes(k))h.push(k);store.set('schHide',h);scvClose();scvDraw();toast(`«${b.dataset.schide}» убран из твоего расписания. Вернуть можно внизу страницы.`);return}
 if(b=t.closest('[data-scunhide]')){store.set('schHide',store.get('schHide',[]).filter(x=>x!==b.dataset.scunhide));scvDraw();return}
 if(b=t.closest('[data-scel]')){const p=store.get('schPick',{});p[b.dataset.scel]=b.dataset.scv;store.set('schPick',p);scvDraw();toast(`Выбрано: ${b.dataset.scv}`);return}
 if(t.closest('[data-screpick]')){store.set('schPick',{});scvDraw();return}
 if(t.closest('[data-scpublish]')){if(SCV.saving){toast('Секунду, сохраняю черновик');return}scPublishDlg();return}
 if(t.closest('[data-scdrop]')){if(!yes('Убрать все неопубликованные правки и вернуть то, что сейчас видит группа?'))return;SCV.doc.items=JSON.parse(JSON.stringify(SCV.doc.pub));scChanged();return}
 if(b=t.closest('[data-scfav]')){const id=b.dataset.scfav;if(!S.fav.includes(id)){S.fav.push(id);store.set('fav',S.fav)}scvDraw();toast(`«${(byId(id)||{name:id}).name}» в «Моих предметах» — пары появились в календаре`);return}
 if(t.closest('[data-scfavall]')){const m=scMissing();m.forEach(x=>{if(!S.fav.includes(x.sid))S.fav.push(x.sid)});store.set('fav',S.fav);scvDraw();toast(`Добавлено предметов: ${m.length}`);return}
 if(b=t.closest('[data-scsg]')){const p=store.get('schSg',{});p[b.dataset.scsg]=b.dataset.scv;store.set('schSg',p);scvDraw();toast(`Подгруппа: ${b.dataset.scv}`);return}
 if(t.closest('[data-scsgreset]')){store.set('schSg',{});scvDraw();return}
 if(t.closest('[data-scovreset]')){const x=SCV.mx;if(!x)return;const ov=store.get('schOv',{});delete ov[x.id];store.set('schOv',ov);scvClose();scvDraw();toast('Вернули как у старосты');return}
 if(t.closest('[data-schidepair]')){const x=SCV.mx;if(!x)return;const ov=store.get('schOv',{});ov[x.id]={...(ov[x.id]||{}),hide:1};store.set('schOv',ov);scvClose();scvDraw();toast('Пара убрана из твоего календаря. Вернуть можно внизу страницы');return}
 if(b=t.closest('[data-scunhidepair]')){const ov=store.get('schOv',{}),o=ov[b.dataset.scunhidepair];if(o){delete o.hide;if(!Object.keys(o).length)delete ov[b.dataset.scunhidepair];store.set('schOv',ov)}scvDraw();return}
 if(b=t.closest('[data-scchip]')){if(SCV.dragJustEnded)return;const ds=scWeekDates()[(scMob()?SCV.day:Math.max(1,Math.min(6,parseD(T0).getDay()||1)))-1];scModal({title:b.dataset.scchip,day:parseD(ds).getDay()||1,time:'09:00',end:'10:30',kind:b.classList.contains('v')?'Курс по выбору':'Семинар'},{isNew:1,own:SCV.mode!=='ed'});return}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.sc2-ov'))scvClose();const ev=e.target.closest&&e.target.closest('.sc2-ev');if(ev&&(e.key==='Enter'||e.key===' ')){e.preventDefault();scOpenEv(ev)}});
function scOpenEv(el){const own=el.dataset.own==='1',x=scFind(el.dataset.scid,own);if(x)scModal(x,{own})}
/* ---------- перетаскивание: пары, растягивание, предметы из панели, создание по клику ---------- */
const scSnap=m=>Math.round(m/5)*5;
function scColAt(x,y){const cols=$$('.sc2-col');for(const c of cols){const r=c.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top-30&&y<=r.bottom+30)return c}return null}
const scMinAt=(col,y)=>{const a=+$('.sc2-cal').dataset.a,r=col.getBoundingClientRect();return a+(y-r.top)/SC_H*60};
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const ev=e.target.closest('.sc2-ev'),chip=e.target.closest('[data-scchip]'),col=!ev&&!e.target.closest('.sc2-sp')&&e.target.closest('.sc2-col');if(!ev&&!chip&&!col)return;
 const d={x0:e.clientX,y0:e.clientY,id:e.pointerId,touch:e.pointerType==='touch',on:false,ev,chip,col,rs:!!e.target.closest('.sc2-rs')};
 if(ev&&!ev.classList.contains('mv'))d.ro=1;
 if(d.touch){d.tm=setTimeout(()=>{if(SCV.drag===d&&!d.cancel){d.lp=1;scDragStart(d,e.clientX,e.clientY);if(navigator.vibrate)navigator.vibrate(15)}},380)}
 SCV.drag=d});
function scDragStart(d,x,y){if(d.col){scSelStart(d);return}if(d.ro){d.on='tap';return}d.on=true;document.body.classList.add('sc2-dragging');
 if(d.chip){const g=document.createElement('div');g.className='sc2-ghost';g.textContent=d.chip.dataset.scchip;g.style.setProperty('--c',d.chip.style.getPropertyValue('--c'));document.body.appendChild(g);d.ghost=g;scGhost(d,x,y);return}
 const own=d.ev.dataset.own==='1';d.item=scFind(d.ev.dataset.scid,own);if(!d.item){d.on=false;return}const mi=SCV.mode!=='ed'&&!own?scMerged(d.item):d.item;d.s0=tMin(mi.time);d.e0=tMin(schedEnd(mi));d.ev.classList.add('drag');d.r0=d.ev.getBoundingClientRect()}
function scGhost(d,x,y){d.ghost.style.transform=`translate(${x+8}px,${y+8}px)`;$$('.sc2-col.hl').forEach(c=>c.classList.remove('hl'));const c=scColAt(x,y);if(c)c.classList.add('hl')}
document.addEventListener('pointermove',e=>{const d=SCV.drag;if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x0,dy=e.clientY-d.y0,far=Math.abs(dx)+Math.abs(dy)>6;
 if(!d.on){if(d.touch){if(far&&!d.lp){d.cancel=1;clearTimeout(d.tm);SCV.drag=null}return}if(far)scDragStart(d,e.clientX,e.clientY);else return}
 if(d.on==='tap'){if(far)d.moved=1;return}
 if(d.on==='sel'){scSelMove(d,e.clientY);return}
 if(d.ghost){scGhost(d,e.clientX,e.clientY);return}
 if(!d.item)return;const el=d.ev,a=+$('.sc2-cal').dataset.a;
 if(d.rs){const ne=Math.max(d.s0+15,scSnap(d.e0+dy/SC_H*60));el.style.height=((ne-d.s0)/60*SC_H-2)+'px';el.querySelector('span').textContent=`${tStr(d.s0)}–${tStr(ne)}`;d.ne=ne;return}
 const c=scColAt(e.clientX,e.clientY),len=d.e0-d.s0;let ns=scSnap(d.s0+dy/SC_H*60);ns=Math.max(6*60,Math.min(23*60-len,ns));d.ns=ns;d.nc=c;
 el.style.transform=`translate(${c?c.getBoundingClientRect().left-d.r0.left:0}px,${(ns-d.s0)/60*SC_H}px)`;el.querySelector('span').textContent=`${tStr(ns)}–${tStr(ns+len)}`},{passive:true});
document.addEventListener('touchmove',e=>{if(SCV.drag&&(SCV.drag.on===true||SCV.drag.on==='sel'))e.preventDefault()},{passive:false});
document.addEventListener('pointerup',e=>{const d=SCV.drag;if(!d||e.pointerId!==d.id)return;clearTimeout(d.tm);SCV.drag=null;document.body.classList.remove('sc2-dragging');$$('.sc2-col.hl').forEach(c=>c.classList.remove('hl'));
 if(!d.on){if(d.ev)scOpenEv(d.ev);else if(d.col)scTapCol(d.col,e.clientY);return}
 if(d.on==='sel'){scSelEnd(d);return}
 if(d.on==='tap'){if(d.moved)return;if(d.ev)scOpenEv(d.ev);else if(d.col)scTapCol(d.col,e.clientY);return}
 SCV.dragJustEnded=1;setTimeout(()=>SCV.dragJustEnded=0,250);
 if(d.ghost){d.ghost.remove();const c=scColAt(e.clientX,e.clientY);if(!c)return;const s=Math.max(7*60,scSnap(scMinAt(c,e.clientY))),ds=c.dataset.ds,t=d.chip.dataset.scchip,ed=SCV.mode==='ed';
  const r={id:wUid(),title:t,sid:d.chip.dataset.sid||'',kind:d.chip.classList.contains('v')?'Курс по выбору':'Семинар',room:'',day:parseD(ds).getDay(),time:tStr(s),end:tStr(s+90),note:'',color:'',from:semStart(),until:semEnd(ds),wk:'',...(ed?{who:'',sg:'',el:''}:{})};
  (ed?SCV.doc.items:(S.sched=S.sched||[])).push(r);scChanged();toast(`${t}: ${WD_S[r.day].toLowerCase()} ${r.time}–${r.end}. Нажми на пару, чтобы поправить`);return}
 if(!d.item)return;const x=d.item,base=SCV.mode!=='ed'&&d.ev.dataset.own!=='1';
 if(base){const m=scMerged(x);if(d.rs){if(d.ne){scOvSave(x,{end:tStr(d.ne)});toast('Время поменяли только у тебя')}scvDraw();return}if(d.ns==null){scvDraw();return}const len=d.e0-d.s0,p={time:tStr(d.ns),end:tStr(d.ns+len)};if(d.nc){const ds=d.nc.dataset.ds;if(x.date)p.date=ds;else p.day=parseD(ds).getDay()}scOvSave(x,p);scvDraw();toast('Пару передвинули в твоём календаре. У группы всё как было');return}
 if(d.rs){if(d.ne){x.end=tStr(d.ne);scChanged()}else scvDraw();return}
 if(d.ns==null){scvDraw();return}const len=d.e0-d.s0;x.time=tStr(d.ns);x.end=tStr(d.ns+len);
 if(d.nc){const ds=d.nc.dataset.ds,wd=parseD(ds).getDay();if(x.date)x.date=ds;x.day=wd}
 scChanged()});
document.addEventListener('pointercancel',()=>{const d=SCV.drag;if(!d)return;if(d.on==='sel')scQClose();clearTimeout(d.tm);if(d.ghost)d.ghost.remove();SCV.drag=null;document.body.classList.remove('sc2-dragging');if(d.on===true)scvDraw()});
function scTapCol(col,y){const s=Math.max(7*60,Math.min(22*60,Math.floor(scMinAt(col,y)/30)*30));scQOpen(col,s,s+90);return}
function scTapColFull(col,y){const s=Math.max(7*60,Math.floor(scMinAt(col,y)/30)*30),ds=col.dataset.ds;scModal({day:parseD(ds).getDay(),time:tStr(s),end:tStr(s+90),kind:SCV.mode==='ed'?'Семинар':'Другое'},{isNew:1,own:SCV.mode!=='ed'})}
addEventListener('resize',()=>{if($('#sc2')&&!SCV.drag&&!$('.sc2-ov')){const m=scMob();if(m!==SCV.lastMob){SCV.lastMob=m;scvDraw()}}});
/* ---------- связи с остальным сайтом ---------- */
/* при загрузке — подтянуть расписание своего потока и роль старосты */
API_READY.then(async ok=>{if(!ok||!apiTok()||!S.auth)return;try{const u=(await api('/api/me')).user;S.star=u.star||'';store.set('myStar',S.star)}catch{}const g=myGrp();if(g){const before=JSON.stringify((gsGet(g.id)||{}).rev);await gsLoad(g.id);if(JSON.stringify((gsGet(g.id)||{}).rev)!==before&&(location.pathname==='/'||location.pathname.includes('account')))rerender()}});
/* главная: пятница — плашка военки */
{const _hs=homeSched;homeSched=function(){let h=_hs.apply(this,arguments);const wd=new Date().getDay();if(vucOn()&&(wd===5||wd===4)){h=h.replace(/<\/section>\s*$/,`<a class="sc2-vrow" href="/vuc">${pi('mil')} <b>${wd===5?'Сегодня':'Завтра'} военная кафедра</b><span>построение ${vucT8()} — тема и аудитория</span></a></section>`)}return h}}
/* профиль: группа из списка, значок старосты */
{const _mf=mpForm;mpForm=function(){return _mf.apply(this,arguments).replace(/<label class="mp-lb">Группа или курс<input name="grp"[^>]*><\/label>/,`<label class="mp-lb">Группа<select name="grp"><option value="">Не выбрана</option>${scGrpOpts((S.prof&&S.prof.grp)||'')}</select><small class="muted">От группы зависит расписание. Новые потоки появляются сами каждое 1 сентября.</small></label>`)}}
{const _mc=mpCard;mpCard=function(p,o){let h=_mc.apply(this,arguments);const pp=p||S.prof,g=grpOf(pp&&pp.grp);if(g)h=h.replace(`${esc(pp.grp)}</p>`,`${esc(grpLabel(g))}</p>`);if((!p||p===S.prof)&&S.star)h=h.replace('<div class="mp-tags">',`<div class="mp-tags"><span class="mp-tag star">${pi('star')} Староста ${esc(S.star)}</span>`);return h}}
/* администрирование: назначить старосту потока */
{const _uc=userCard;userCard=function(u){let h=_uc(u);h=h.replace('<div class="au-tags">',`<div class="au-tags">${u.star?`<span class="mp-tag star">${pi('star')} Староста ${esc(u.star)}</span>`:''}`);return h.replace('<label class="fl">Тариф<select class="f" data-autier>',`<label class="fl">Староста группы<select class="f" data-austar="${esc(u.login)}"><option value="">нет</option>${GRP.list().map(g=>`<option ${u.star===g.id?'selected':''}>${g.id}</option>`).join('')}${u.star&&!grpOf(u.star)?`<option selected>${esc(u.star)}</option>`:''}</select></label><label class="fl">Тариф<select class="f" data-autier>`)}}
document.addEventListener('change',async e=>{const s=e.target.closest&&e.target.closest('[data-austar]');if(!s)return;try{await api(`/api/admin/users/${s.dataset.austar}/star`,{group:s.value});toast(s.value?`${s.dataset.austar} — староста группы ${s.value}. Ему пришло сообщение в Telegram`:'Роль старосты снята')}catch(x){toast(x.message)}});
/* страницы, открытые до загрузки этого блока, перерисовываем с новым расписанием и профилем */

;/* ===================== Telegram Mini App: сайт внутри Telegram =====================
   Вход без пароля по подписи Telegram, цвета и кнопка «Назад» Telegram, внешние ссылки открываются через Telegram. */
const TGA=(()=>{try{const w=window.Telegram&&Telegram.WebApp;return w&&w.initData?w:null}catch{return null}})();
if(TGA){document.documentElement.classList.add('tgapp');
 try{TGA.ready();TGA.expand();if(TGA.setHeaderColor)TGA.setHeaderColor('#EF7E44');if(TGA.setBackgroundColor)TGA.setBackgroundColor('#FBF6F2');if(TGA.disableVerticalSwipes)TGA.disableVerticalSwipes()}catch{}
 if(/[?&]tgapp=1/.test(location.search)){const sp=new URLSearchParams(location.search);sp.delete('tgapp');history.replaceState(null,'',location.pathname+(sp.toString()?'?'+sp:''));LOC.cur=location.pathname+location.search}
 API_READY.then(async ok=>{if(!ok||(apiTok()&&S.auth))return;try{const r=await api('/api/tg/app',{init:TGA.initData});apiApply(r.token,r.user,location.pathname+location.search)}catch(e){toast(e.message||'Не удалось войти через Telegram')}});
 const back=()=>{try{location.pathname==='/'&&!location.search?TGA.BackButton.hide():TGA.BackButton.show()}catch{}};
 try{TGA.BackButton.onClick(()=>history.length>1?history.back():(LOC.hash='/'))}catch{}
 {const _r=route;route=function(){const v=_r.apply(this,arguments);back();return v}}back();
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const h=a.href;if(!/^https?:/.test(h)||new URL(h).origin===location.origin&&!a.hasAttribute('download')&&!/\/api\//.test(h))return;e.preventDefault();e.stopImmediatePropagation();try{/^https:\/\/t\.me\//.test(h)?TGA.openTelegramLink(h):TGA.openLink(h)}catch{open(h,'_blank')}},true);
}
/* срок из Moodle → сразу в нужное задание: в разделе Moodle на сайте, если Moodle подключён, иначе на edu.mgubs.ru */
function mdEvHref(e){if(!e)return '';const on=(S.moodle&&S.moodle.ws)||(()=>{try{return typeof MD==='object'&&MD&&MD.st&&MD.st.on}catch(x){return false}})();
 if(on){/* у события Moodle instance бывает не тем id задания — надёжнее модуль курса из ссылки */const m=String(e.link||'').match(/\/mod\/\w+\/view\.php\?(?:[^#]*&)?id=(\d+)/);if(m)return `/moodle?cm=${m[1]}`;if(e.mod==='assign'&&e.inst&&e.cid)return `/moodle?a=${e.inst}&c=${e.cid}`;if(e.cid)return `/moodle?c=${e.cid}`}
 if(e.link)return e.link;return on?'/moodle?v=dl':'/account?tab=dl'}
/* при загрузке сайта — свежие сроки по ключу Moodle, чтобы ссылки в «Ближайших сроках» вели прямо в задания */
API_READY.then(async ok=>{if(!ok||!apiTok()||!S.auth)return;try{const st=await mdState();if(st&&st.on&&!(S.moodle&&S.moodle.ws&&(S.moodle.events||[]).some(e=>e.cid))&&typeof mdLoad==='function'){await mdLoad();const b=$('#owSoon');if(b&&typeof owSoon==='function')b.outerHTML=owSoon();if(location.pathname==='/'||/tab=dl/.test(location.search))rerender()}}catch{}});
/* староста берёт за основу свои пары */
document.addEventListener('click',e=>{if(!e.target.closest('[data-scmine]')||!SCV.doc)return;SCV.doc.items=JSON.parse(JSON.stringify(S.sched)).map((x,i)=>({...x,id:Date.now().toString(36)+i}));scChanged();toast('Пары перенесены в черновик. Проверь и опубликуй')});
