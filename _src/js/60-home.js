/* ===================== Главная вошедшего: одна на всех, но разная ===================== */
/* что на ней стоит, решают тариф и то, что подключено: группа, предметы, Moodle, почта. Герой с котами, проекты, правки, коты и вопросы остаются у всех */
const HM={st:null,ev:null,mail:null,mt:0,news:null,nt:0,cnt:null,key:''};
const hmPlan=()=>S.admin?'adm':({350:'base',500:'sess',750:'max'})[S.tier]||'free';
const hmMd=()=>!!(S.moodle&&(S.moodle.on||S.moodle.ws));
/* почта: true — подключена, false — нет, null — раздел закрыт или ещё не спрашивали */
const hmMl=()=>mlOn()?store.get('mlLink',null):null;
const hmPg=s=>WCAT.pages['subject:'+s.id]||{};
const hmNm=s=>esc(s.wTitle||s.name);
/* следующая тема там, где уже начато */
const hmNext=()=>myNow().filter(s=>!s.vuc).map(s=>{const T=hmPg(s).topics||[],o=S.read[s.id],r=o&&!Array.isArray(o)?Math.min(T.length,Object.keys(o).length):0,w=WPG['subject:'+s.id],L=w&&w.data&&w.data.topics||[],u=r&&L.length===T.length?L.findIndex(t=>!o[t.id]):-1;return{s,T,r,i:u<0?r:u}}).filter(x=>x.r<x.T.length).sort((a,b)=>(b.r>0)-(a.r>0)||b.r/b.T.length-a.r/a.T.length)[0];
const hmCard=(h,w,t,p,m)=>`<a class="card" href="${esc(h)}"><span class="w">${w}</span><h3>${t}</h3><p>${p}</p><span class="more">${m}</span></a>`;
const hmNotes=()=>NB.list.filter(n=>n.title||n.kind==='canvas').sort((a,b)=>(b.at||0)-(a.at||0));
const hmNoteN=n=>esc(n.title||'Холст без названия');
/* предметы для тренажёров и контрольных: свои, а если их нет, самые наполненные */
const hmTop=k=>{const f=myNow().filter(s=>hmPg(s)[k]>0),L=f.length?f:SUBJECTS.filter(s=>hmPg(s)[k]>0);return L.sort((a,b)=>hmPg(b)[k]-hmPg(a)[k]).slice(0,4)};

/* ---------- четыре карточки под героем ---------- */
function hmCards(){const G=HM.st.aud,pl=hmPlan(),dl=dayDls(),nx=hmNext(),pj=myProj().filter(x=>!x.done),L=[];
 if((myGrp()||schedAny())&&G.sched)L.push(G.sched);if((dl.length||hmMd())&&G.dl)L.push(G.dl);
 let own='';
 if(pl==='adm'){const n=HM.cnt?HM.cnt.apps+HM.cnt.props+HM.cnt.mod:0;own=hmCard(HM.cnt&&!HM.cnt.props&&HM.cnt.apps?'/admin?tab=apps':HM.cnt&&!HM.cnt.props&&HM.cnt.mod?'/account?tab=study&v=sets':'/admin','Модерация',!HM.cnt?'Правки и заявки':n?`Ждут решения: ${n}`:'Всё разобрано',HM.cnt&&n?[HM.cnt.props?`Правок: ${HM.cnt.props}`:'',HM.cnt.apps?`заявок: ${HM.cnt.apps}`:'',HM.cnt.mod?`наборов и ответов: ${HM.cnt.mod}`:''].filter(Boolean).join(', ')+'.':'Новых правок и заявок на вход нет.','Открыть')}
 else if(pl==='max'){const n=hmNotes()[0];own=n?hmCard('/account?tab=nb&n='+n.id,'Блокнот',hmNoteN(n),`Последняя правка: ${nbWhen(n.at)}. Всего ${plural(hmNotes().length,'заметка','заметки','заметок')}.`,'Продолжить'):hmCard('/account?tab=nb','Блокнот','Первая заметка','Папки, фото, таблицы и холсты. Конспект сайта добавляется в один клик.','Создать')}
 else if(pl==='sess'){const r=srCount(),s=hmTop('q')[0];own=r?hmCard('/account?tab=study','Повторение',`${plural(r,'карточка ждёт','карточки ждут','карточек ждут')}`,'Пять минут, и трудное не забудется.','Повторить'):s?hmCard(`/subject/${s.id}?tab=tr`,'Тренажёр',`Проверь себя: ${hmNm(s)}`,hmPg(s).qs?`${plural(hmPg(s).qs,'тренажёр','тренажёра','тренажёров')} с разбором ошибок.`:'Задания по темам, с разбором ошибок.','Начать'):''}
 const next=nx?hmCard(`/note/${nx.s.id}?n=${nx.i+1}`,nx.r?'Продолжить':'Начать читать',esc(nx.T[nx.i]),`${hmNm(nx.s)}: прочитано ${nx.r} из ${nx.T.length}.`,'Читать'):'';
 if(pl==='base')own=next||hmCard('/subjects','Конспекты','Все конспекты открыты','Выбери предмет и отмечай прочитанное.','К предметам');
 if(hmMl())L.push(hmCard('/mail','Почта',MLS.un?`Новых писем: ${MLS.un}`:'Новых писем нет',HM.mail&&HM.mail.find(x=>!x.seen)?esc((HM.mail.find(x=>!x.seen).subj||'Без темы').slice(0,70)):'Ящик подключён, отвечать можно прямо отсюда.','Открыть'));
 if(typeof DM==='object'&&DM.unread)L.push(hmCard('/chats','Сообщения',`Новых: ${DM.unread}`,'Личная переписка, группы и чаты проектов.','Открыть'));
 if(pj[0])L.push(hmCard('/project/'+pj[0].id,'Проект',esc(pj[0].name),`${pj[0].n?`Готово ${pj[0].dn} из ${pj[0].n}`:'Задач пока нет'}${pj[0].at?`, сдача ${dlWhen(mdLocal(pj[0].at).d)}`:''}.`,'На доску'));
 if(own!==next&&next&&pl!=='free')L.push(next);
 [G.feat,G.a1,G.proj,G.a2,hmCard('/teachers','Преподаватели','Узнай препода заранее','Строгость и сложность сдачи по отзывам студентов.','Смотреть'),hmCard('/forum','Форум','Спроси, если не понял','Вопросы по предметам и обо всём. Можно анонимно.','На форум')].forEach(x=>{if(x)L.push(x)});
 /* карточка тарифа стоит всегда, четвёртой */
 return own?[...L.filter(x=>x!==own).slice(0,3),own]:L.slice(0,4)}

/* ---------- «Настрой под себя»: только то, чего ещё нет ---------- */
function hmSetup(){if(store.get('hmHide',0))return '';const ml=hmMl(),A=[['sched',!!myGrp()||schedAny(),'Группа','Пары от старосты появятся сами','/account?tab=sched','Выбрать'],['subj',S.fav.length>0,'Предметы','Свои конспекты и прогресс на главной','/subjects','Добавить'],['md',hmMd(),'Moodle','Сроки, объявления и сдача заданий здесь','/moodle','Подключить'],...(ml===null?[]:[['mail',ml,'Почта','Учебные письма рядом с расписанием','/mail','Подключить']])],no=A.filter(x=>!x[1]);if(!no.length)return '';
 const ic={sched:'sched',subj:'subj',md:'md',mail:'chats'};
 return `<section class="card hm-set" aria-label="Настройка"><header><h2>Настрой под себя</h2><span>Готово ${A.length-no.length} из ${A.length}</span><button type="button" class="link" data-hmhide>Скрыть</button></header><div class="hm-st">${no.map(([k,,t,d,h,b])=>`<a href="${h}">${owIc(ic[k])}<span><b>${t}</b><small>${d}</small></span><em>${b}</em></a>`).join('')}</div></section>`}

/* ---------- день: слева пары и сроки, справа почта, Moodle и анонсы ---------- */
const hmBox=(t,l,b,c='')=>`<section class="card pad hm-b ${c}"><div class="pg-h"><h2>${t}</h2>${l?`<a class="link" href="${l[0]}">${l[1]}</a>`:''}</div>${b}</section>`;
const hmAgo=at=>{const m=(Date.now()-at)/6e4;return m<60?`${Math.max(1,Math.round(m))} мин`:nbWhen(at)};
function hmMail(){if(!hmMl())return '';const L=HM.mail;return hmBox(`Почта${MLS.un?` <em class="hm-n">${MLS.un}</em>`:''}`,['/mail','Все письма'],!L?'<div class="hm-sk"><i></i><i></i><i></i></div>':L.length?`<ul class="hm-l">${L.map(x=>`<li class="${x.seen?'':'nw'}"><a href="/mail?m=${+x.uid}"><span><b>${esc(x.from&&(x.from.n||x.from.a)||'Без отправителя')}</b><time>${hmAgo(x.at)}</time></span><small>${esc(x.subj||'Без темы')}</small></a></li>`).join('')}</ul>`:'<p class="muted">Ящик пуст.</p>')}
function hmNews(){const L=HM.news;return L&&L.length?hmBox('Объявления Moodle',['/moodle?v=news','Все'],`<ul class="hm-l">${L.map(x=>`<li class="${x.nw?'nw':''}"><a href="/moodle?c=${+x.c}&v=news"><span><b>${esc(x.t)}</b><time>${hmAgo(x.at)}</time></span><small>${esc(x.s)}</small></a></li>`).join('')}</ul>`):''}
function hmDay(){const l=[(myGrp()||schedAny())?homeSched():'',dayDls().length||hmMd()?homeDl():''].filter(Boolean),ev=hmBox('Анонсы школы',['/events','Все'],'<div id="homeEv" class="hp-ev"><p class="muted small">Загружаю…</p></div>'),r=[hmMail(),hmNews()].filter(Boolean);/* две ленты справа уже есть: анонсы уходят под сроки, колонки ровнее */(l.length&&r.length>1?l:r).push(ev);
 return l.length?`<section class="sec"><div class="hp-g hm-g"><div class="stack">${l.join('')}</div><aside class="stack">${r.join('')}</aside></div></section>`:`<section class="sec"><div class="hm-r n${r.length}">${r.join('')}</div></section>`}

/* ---------- предметы: один раз, обложкой и с готовностью ---------- */
/* своих предметов на этот курс нет: показываем предметы курса */
const hmPop=c=>{const L=c?SUBJECTS.filter(s=>!s.vuc&&s.courses.includes(c)):[];return (L.length?L:['im','fin','s35','pm'].map(byId).filter(Boolean)).slice(0,4)};
function hmSubj(){const m=myCut(),f=m.cur,pr=s=>(progOf(s)||{p:0}).p;if(!f.length)return `<section class="sec" id="mine"><div class="sec-head"><h2 class="sec-t">${m.c?`Предметы ${m.c} курса`:'Популярные предметы'}</h2><a class="more" href="/subjects">Все предметы</a></div><div class="deck">${hmPop(m.c).map(s=>gcard(s)).join('')}</div>${m.old.length?`<a class="btn btn-oo btn-sm hm-all" href="/account?tab=subj">Архив прошлых курсов: ${m.old.length}</a>`:''}</section>`;
 const L=f.map(s=>[s,pr(s)]).sort((a,b)=>(b[1]>0&&b[1]<100)-(a[1]>0&&a[1]<100)||b[1]-a[1]),avg=Math.round(L.reduce((a,x)=>a+x[1],0)/L.length);
 return `<section class="sec" id="mine"><div class="sec-head"><h2 class="sec-t">Мои предметы</h2>${avg?`<span class="hm-av">готово ${avg}%</span>`:""}<a class="more" href="/subjects">Добавить ещё</a></div><div class="deck hm-d">${L.slice(0,8).map(([s,p])=>`<div class="hm-s">${gcard(s)}<div class="hm-p"><i class="day-p"><u style="width:${p}%"></u></i><b>${p}%</b></div></div>`).join('')}</div>${L.length>4||m.old.length?`<a class="btn btn-oo btn-sm hm-all${L.length>8||m.old.length?'':' mob'}" href="/account?tab=subj">${m.old.length?`Все мои предметы и архив: ${L.length+m.next.length+m.old.length}`:`Все мои предметы: ${L.length}`}</a>`:''}</section>`}

/* ---------- свои проекты вместо рассказа о проектах ---------- */
function hmProj(){const L=myProj().filter(x=>!x.done);if(!L.length)return HM.st.dark;const o=L.slice(0,3);return `<section class="sec"><div class="sec-head"><h2 class="sec-t">Мои проекты</h2><a class="more" href="/projects">Все проекты</a></div><div class="hm-r n${Math.min(3,o.length+1)}">${o.map(x=>`<a class="card pad hm-pj" href="/project/${x.id}"><b>${esc(x.name)}</b><small>${x.at?`${/^Экзамен: /.test(x.name)?'Экзамен':'Сдача'} ${dlWhen(mdLocal(x.at).d)}`:'Срок не задан'}${x.lead?', ты лидер':''}</small><i class="day-p"><u style="width:${x.n?Math.round(x.dn/x.n*100):0}%"></u></i><small>${x.n?`Готово ${x.dn} из ${x.n}`:'Задач пока нет'}</small></a>`).join('')}${o.length<3?`<a class="card pad hm-pj hm-pn" href="/projects">${spr('lat_laptop','')}<b>Новый проект</b><small>Канбан, Гант, заметки и чат команды</small></a>`:''}</div></section>`}

/* ---------- блок тарифа: что открыто и чем пользоваться сейчас ---------- */
const hmRows=(L,k,tab,w)=>L.length?L.map(s=>`<a class="hm-w" href="/subject/${s.id}?tab=${tab}"><span>${hmNm(s)}</span><b>${hmPg(s)[k]?plural(hmPg(s)[k],...w):'Открыть'}</b></a>`).join(''):'<p class="muted">Материалы появятся, как только их добавят.</p>';
function hmTier(){const pl=hmPlan(),T=D.tiers,sb=S.sub,all=k=>SUBJECTS.reduce((a,s)=>a+(hmPg(s)[k]||0),0),up=(t,h,p)=>`<a class="card pad hm-up" href="/pricing">${spr('ste_rich','')}<b>${h}</b><p>${p}</p><span class="more">${prc(`${esc(t.name)}, ${rub(t.level)} в месяц`,`Тариф «${esc(t.name)}»`)}</span></a>`;
 if(pl==='free')return HM.st.tar;
 const tests=hmBox('Контрольные прошлых лет','',hmRows(hmTop('mats'),'mats','mat',['работа','работы','работ'])),tr=hmBox('Тренажёры',srCount()?['/account?tab=study',`Повторить: ${srCount()}`]:'',hmRows(hmTop('q').sort((a,b)=>(hmPg(b).qs||0)-(hmPg(a).qs||0)),'qs','tr',['тренажёр','тренажёра','тренажёров']));let b;
 if(pl==='base'){const f=myNow().filter(s=>(hmPg(s).topics||[]).length).slice(0,4),R=f.length?f:SUBJECTS.filter(s=>(hmPg(s).topics||[]).length).sort((a,b)=>hmPg(b).topics.length-hmPg(a).topics.length).slice(0,4);
  b=hmBox('Конспекты',['/subjects','Все'],R.map(s=>{const o=S.read[s.id],r=o&&!Array.isArray(o)?Object.keys(o).length:0;return `<a class="hm-w" href="/subject/${s.id}?tab=topics"><span>${hmNm(s)}</span><b>${r?`${r} из ${hmPg(s).topics.length}`:plural(hmPg(s).topics.length,'тема','темы','тем')}</b></a>`}).join(''))+hmBox('Коллекция',['/account?tab=cards','Открыть'],`<p class="muted">Карточки твоих предметов и преподавателей. Сейчас предметов: ${myFav().length}.</p>`)+up(T[1],'Скоро сессия?',`Контрольных прошлых лет: ${all('mats')}, тренажёров по темам: ${all('qs')||'есть'}.`)}
 else if(pl==='sess')b=tests+tr+up(T[2],'Нужен свой конспект?','Блокнот с папками, фото и холстами. Проекты без лимита.');
 else{const N=hmNotes().slice(0,4);b=hmBox('Блокнот',['/account?tab=nb','Все заметки'],(N.length?N.map(n=>`<a class="hm-w" href="/account?tab=nb&n=${n.id}"><span>${hmNoteN(n)}</span><b>${nbWhen(n.at)}</b></a>`).join(''):'<p class="muted">Здесь будут последние заметки.</p>')+'<button type="button" class="btn btn-oo btn-sm" data-nbnew>Новая заметка</button>')+tests+tr}
 return `<section class="sec"><div class="sec-head"><h2 class="sec-t">${pl==='adm'?'Инструменты':`Тариф «${esc((tierBy(S.tier)||{}).name||'')}»`}</h2>${pl!=='adm'&&sb&&sb.until?`<span class="hm-av">оплачен до ${subD(sb.until)}</span>`:''}${pl==='adm'?'':'<a class="more" href="/pricing">Управлять</a>'}</div><div class="hm-r n3">${b}</div></section>`}

/* коты в герое говорят по делу */
function hmSay(){const pl=hmPlan(),now=schedNowMin(),n=scItems(T0).find(x=>tMin(x.time)>now),d=dayDls()[0],sb=S.sub,cut=(t,k)=>t.length>k?t.slice(0,k-1).trim()+'…':t,u=sb&&sb.until?` до ${subD(sb.until).replace(/ \d{4}$/,'')}`:'';
 return[n?`В ${n.time} ${cut(n.title,34)}`:d&&dDiff(T0,d.d)<=3?`${dlWhen(d.d).replace(/^./,c=>c.toUpperCase())} сдавать: ${cut(dlT(d),40)}`:'Помогу со всем, кроме денег',
  pl==='free'?prc(`Деньги ко мне: тарифы от ${rub(MINP)}`,'За тарифы отвечаю я'):pl==='adm'?'Казна под присмотром. Правки сами себя не примут':pl==='base'?`«Базовый»${u}. Конспекты твои`:pl==='sess'?`«Сессия»${u}. Билеты открыты`:`«Максимум»${u}. Казна довольна`]}
/* староста без опубликованного расписания: группа не видит пар */
function hmStar(){const g=myGrp();if(!S.star||!g||String(S.star).toUpperCase()!==g.id||!GS[g.id]||(GS[g.id].items||[]).length)return'';return `<section class="card hm-sr"><div><b>Группа ${esc(g.id)} не видит расписания</b><small>${S.sched.length?`У тебя уже внесено: ${plural(S.sched.length,'пара','пары','пар')}. Их можно взять за основу.`:'Заполни его один раз, и пары появятся у всех.'}</small></div><a class="btn btn-o btn-sm" href="/account?tab=sched&ed=${esc(g.id)}">Заполнить</a></section>`}
const hmTopH=()=>`${hmStar()}<div class="aud">${hmCards().join('')}</div>${tnHtml()}${hmSetup()}${HM.st.tip}${hmDay()}${hmSubj()}${hmProj()}${hmTier()}`;

{const _h=R.home;R.home=(...a)=>{const v=_h(...a);if(!S.auth||!v.html)return v;const t=document.createElement('template');t.innerHTML=v.html;const c=t.content,aud=c.querySelector('.aud');if(!aud)return v;
 const w=aud.parentElement,card=q=>{const x=aud.querySelector(`a.card[href^="${q}"]`);return x?x.outerHTML:''},sec=n=>[...w.querySelectorAll('section.sec')].find(x=>{const h=x.querySelector('.sec-t');return h&&h.textContent===n}),out=x=>x?x.outerHTML:'',f=aud.querySelector('.fcard');
 HM.st={aud:{sched:card('/account?tab=sched'),dl:card('/account?tab=dl'),proj:card('/projects'),feat:out(f),a1:card('/subjects'),a2:card('/subject/')},tip:out(c.querySelector('.tipbar')),dark:out((c.querySelector('.dark')||{closest(){}}).closest('section')),tar:out(sec('Тарифы'))};
 const low=[(c.querySelector('.earnb')||{closest(){}}).closest('section'),sec('Кто здесь работает'),hmPlan()==='free'?sec('Что это даёт'):null,sec('Частые вопросы')].filter(Boolean).map(out).join('');
 HM.key=hmTopH();w.innerHTML=`<div id="hmA">${HM.key}</div>${low}`;const q=c.querySelector('.m-fav');if(q)q.remove();const[la,st]=hmSay();for(const[k,x]of[['l',la],['s',st]]){const b=c.querySelector(`.cat.${k} .bub`);if(b){const h=b.querySelector('b');b.textContent=x;h&&b.prepend(h)}}
 v.html=t.innerHTML;const af=v.after;v.after=(...z)=>{const r=af&&af(...z);hmLoad();hmEv();return r};return v}}
/* анонсы: один блок вместо двух, отдельного раздела «Мероприятия» на главной больше нет */
async function hmEv(){await evLoad();const b=$('#homeEv');if(!b)return;const L=evAll().filter(e=>e.date).slice(0,4);b.innerHTML=L.length?L.map(e=>{const d=parseD(e.date),w=/^https?:/.test(e.url||'')&&!e.own;return `<a class="hp-e" href="${w?esc(e.url):'/events'}" ${w?'target="_blank" rel="noopener"':''}><span class="hp-ed"><b>${d.getDate()}</b>${MON_G[d.getMonth()].slice(0,3)}</span><span><b>${esc(e.title.length>90?e.title.slice(0,88).trim()+'…':e.title)}</b><small class="muted">${esc(e.chName||e.kind||'')}${e.time?', '+esc(e.time):''}</small></span></a>`}).join(''):'<p class="muted small">Свежих анонсов нет.</p>'}
/* перерисовываем только то, что изменилось; анонсы уже загружены, их переносим */
function hmDraw(){const b=$('#hmA');if(!b||!S.auth||!HM.st)return;const k=hmTopH();if(k===HM.key)return;HM.key=k;const ev=$('#homeEv');b.innerHTML=k;const n=$('#homeEv');if(ev&&n)n.replaceWith(ev)}
async function hmLoad(){await API_READY;if(!API_ON||!apiTok()||!$('#hmA')){return}const g=myGrp(),W=[];hmDraw();
 if(g)W.push(gsLoad(g.id));if(toOn()&&!TN.at)W.push(LZ.load().then(exLoad));
 if(mlOn()&&Date.now()-HM.mt>12e4){HM.mt=Date.now();W.push(api('/api/mail').then(async s=>{store.set('mlLink',!!s.on);if(!s.on){HM.mail=null;return}MLS.st=s;MLS.at=Date.now();const i=(s.folders||[]).find(f=>f.kind==='inbox');if(!i){HM.mail=[];return}MLS.un=i.un||0;hmDraw();const r=await api('/api/mail/list',{f:i.id,q:'',un:0,st:0});HM.mail=(r.list||[]).slice(0,4)}).catch(()=>{HM.mail=HM.mail||[]}))}
 if(S.admin&&apiRole()==='admin')W.push(Promise.all([api('/api/admin/apps'),api('/api/admin/edits'),toOn()?api('/api/mod').catch(()=>null):null]).then(([a,e,m])=>{HM.cnt={mod:m?m.sets.length+m.exq.length:0,apps:(a.apps||[]).filter(x=>x.status==='pending').length,props:(e.edits||[]).length}}));
 /* объявления Moodle: вторая часть сайта догружается тихо, ответ держим полчаса */
 if(S.moodle&&S.moodle.ws&&Date.now()-HM.nt>18e5){HM.nt=Date.now();W.push(LZ.load().then(async()=>{const L=await mdNewsLoad(await mdCourses());HM.news=L.sort((a,b)=>(b.created||b.timemodified)-(a.created||a.timemodified)).slice(0,3).map(d=>({t:mdTxt(d.name||d.subject||'Объявление'),s:mdName(d._c),c:d._c.id,at:(d.created||d.timemodified)*1000,nw:(d.created||d.timemodified)>mdSeenT()}))}))}
 for(const p of W)p.then(hmDraw,()=>{})}
document.addEventListener('click',e=>{if(!e.target.closest('[data-hmhide]'))return;store.set('hmHide',1);hmDraw();toast('Скрыто. Подключить всё можно в кабинете')});
