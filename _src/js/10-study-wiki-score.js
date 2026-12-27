/* ===================== сложность предметов и преподавателей в процентах =====================
   Одно место на весь сайт: из чего складывается процент, веса, уровни, разбор расчёта на странице.
   0% — проще не бывает, 100% — сложнее не бывает. Оценка 1 из 5 — это 0%, 5 из 5 — 100%, без притягивания к середине.
   1. Отзывы: средняя по каждому пункту → проценты → сумма с весами ниже. Пропущенный пункт не считается, его вес делят остальные.
   2. Опора, пока отзывов мало: форма контроля весит как четверть отзыва, разбалловка — как половина. Чем больше отзывов, тем она незаметнее.
   3. Преподаватель сдвигает предмет: мягкий (0%) убирает до 45% сложности, жёсткий (100%) добавляет до 45% от того, что осталось до ста.
      Сдвиг тем сильнее, чем больше у преподавателя отзывов. Сложность преподавателя считается только из отзывов о нём самом, поэтому круга в расчёте нет. */
/* пункт: ключ, название, шкала, вес, 1 — чем выше оценка, тем легче, 1 — можно пропустить */
const DF_D={subject:[
 ['grade','Насколько режут баллы','1 — ответил хорошо и получил максимум, 5 — «хорошо, но недостаточно», максимум почти не ставят',30],
 ['exam','Экзамен или зачёт','1 — формальность, 5 — валят',25],
 ['difficulty','Сложность материала','1 — всё просто, 5 — очень сложно',15],
 ['workload','Домашние задания и проекты','1 — почти не задают, 5 — завал',15],
 ['prep','Подготовка к экзамену или зачёту','1 — хватает одного вечера, 5 — больше двух недель',10,0,1],
 ['clarity','Понятность курса','1 — ничего не ясно, 5 — всё по полочкам',5,1]],
teacher:[
 ['difficulty','Сложность сдачи ему','1 — легко, 5 — очень сложно',30],
 ['strictness','Строгость','1 — мягкий, 5 — очень строгий',22],
 ['load','Сколько задаёт','1 — почти ничего, 5 — завал',15,0,1],
 ['loyal','Идёт навстречу','1 — никогда, 5 — всегда: пересдача, перенос срока',13,1,1],
 ['fair','Справедливость оценок','1 — как повезёт, 5 — всегда по делу',8,1,1],
 ['known','Известно, что спросит','1 — может спросить что угодно, 5 — вопросы известны заранее',7,1,1],
 ['clarity','Понятность объяснений','1 — ничего не ясно, 5 — всё понятно',5,1,1]]};
const DF_POW=.45,DF_CTL=.25,DF_BD=.5;
const dfP=v=>Math.max(0,Math.min(100,(v-1)*25));
/* уровни: ровно по 20% */
const DF_LV=[[80,5],[60,4],[40,3],[20,2],[0,1]];
function lvFromScore(x){return x==null?0:DF_LV.find(l=>Math.round(x)>=l[0])[1]}
/* средние оценки → проценты по пунктам и общий */
function dfAvg(avg,kind){const rows=[];let s=0,w=0;for(const [k,l,,wt,rev] of DF_D[kind]){if(!avg[k])continue;let p=dfP(avg[k]);if(rev)p=100-p;rows.push({k,l,p,w:wt});s+=p*wt;w+=wt}return w?{v:s/w,rows:rows.map(r=>({...r,w:r.w/w*100}))}:null}
/* звёзды предмета: насколько он хорош, со сложностью не связаны. Пропущенная часть не считается, её вес делят остальные */
const DF_ST=[['clarity','Понятность курса',45],['fair','Справедливо ли ставят баллы',35],['stars','Польза',20]];
function dfStars(avg){let s=0,w=0;for(const [k,,x] of DF_ST)if(avg&&avg[k]){s+=avg[k]*x;w+=x}return w?s/w:0}
/* разбалловка: доля экзамена 60%, порог сдачи 40%. Если студенты пишут, что экзамен — формальность, его доля почти не пугает: hard — насколько он страшный, 0…1 */
function bdScore(bd,pass,hard=1){bd=bd||[];const tot=bd.reduce((a,r)=>a+(+r.weight||0),0);if(!tot&&!pass)return null;const ex=bd.filter(r=>/экзам|зач[её]т|итог/i.test(r.name)).reduce((a,r)=>a+(+r.weight||0),0),E=tot?ex/tot:.5,P=pass?Math.max(0,Math.min(1,(pass-40)/40)):.5;return 100*(.6*E*hard+.4*P)}
const dfCtl=id=>{const s=SUBJECTS.find(x=>x.id===id),c=[...Object.values((s&&s.ctlSem)||{}),(s&&s.control)||''].join(' ');return /экзам/i.test(c)?50:/зач[её]т с оц|диф/i.test(c)?42:/зач[её]т/i.test(c)?35:45};
/* предмет сам по себе, без преподавателя */
function dfBase(id){const pg=WCAT.pages['subject:'+id]||{},rt=WCAT.ratings['subject:'+id],n=rt&&rt.n||0,R=n?dfAvg(rt.avg,'subject'):null,q=R&&R.rows.find(r=>r.k==='exam'),B=bdScore(pg.breakdown,pg.pass,q?q.p/100:1);if(!R&&B==null)return null;const C=dfCtl(id);let s=C*DF_CTL,w=DF_CTL;if(B!=null){s+=B*DF_BD;w+=DF_BD}if(R){s+=R.v*n;w+=n}return{v:s/w,n:R?n:0,R,B,C}}
/* преподаватель: только отзывы о нём. Опора — средняя сложность его предметов без учёта преподавателей */
function dfTeach(tid){if(tAdm(tid))return null;const rt=WCAT.ratings['teacher:'+tid],n=rt&&rt.n||0,R=n?dfAvg(rt.avg,'teacher'):null,a=teachSubjects(tid).map(s=>dfBase(s.id)).filter(x=>x&&(n||x.n)),C=a.length?a.reduce((x,y)=>x+y.v,0)/a.length:null;if(!R)return C==null?null:{v:C,n:0,R:null,C};return{v:(R.v*n+(C==null?50:C)*DF_CTL)/(n+DF_CTL),n,R,C}}
/* сдвиг предмета преподавателем */
function dfMove(v,T,n){const d=(T-50)/50*DF_POW*n/(n+.5);return d<0?v*(1+d):v+(100-v)*d}
/* процент появляется, только когда кто-то оценил предмет или того, кто его ведёт. Одна разбалловка — не оценка: раньше из-за неё цифра была и у предмета, и у преподавателя, а отзыва не было ни там, ни там */
function dfSubj(id){const b=dfBase(id)||{v:dfCtl(id),n:0,R:null,B:null,C:dfCtl(id)};const tch=subjTeachers(id).map(t=>({id:t,x:dfTeach(t)})).filter(t=>t.x&&t.x.n).map(t=>({id:t.id,v:t.x.v,n:t.x.n,s:dfMove(b.v,t.x.v,t.x.n)}));if(!tch.length)return b.n?{...b,base:b.v,tch}:null;/* преподавателей несколько: у кого отзывов больше, тот и весит больше */const W=tch.reduce((a,t)=>a+t.n/(t.n+.5),0);return{...b,base:b.v,tch,v:tch.reduce((a,t)=>a+t.s*t.n/(t.n+.5),0)/W}}
function subjScore(id){const x=dfSubj(id);return x?x.v:null}
function teachScore(tid){const x=dfTeach(tid);return x?x.v:null}

/* ---------- показ ---------- */
const dfPct=v=>Math.round(v)+'%';
const dfCol=v=>{const l=lvl(lvFromScore(v));return l?l.c2:'#6F6A64'};
const dfSure=n=>!n?'по отзывам о преподавателе, о предмете их нет':n<3?`${plural(n,'отзыв','отзыва','отзывов')}, предварительно`:`по ${n} ${pw(n,'отзыву','отзывам','отзывам')}`;
const dfGet=key=>{const [k,id]=key.split(':');return k==='teacher'?dfTeach(id):dfSubj(id)};
/* плашка вверху страницы: процент, уровень, насколько можно верить. Нажатие открывает расчёт */
function dfPill(key){const x=dfGet(key);if(!x)return `<button type="button" class="df none" data-df="${esc(key)}"><b class="df-r">?</b><span>Сложность не оценена<small>Отзывов нет. Оставь первый, и появится процент</small></span></button>`;const l=lvl(lvFromScore(x.v)),t=key[0]==='t'&&!x.n?'по отзывам о предметах, о нём самом их нет':dfSure(x.n);return `<button type="button" class="df" data-df="${esc(key)}" style="--p:${Math.round(x.v)};--c:${l.c1}" aria-label="Сложность ${dfPct(x.v)}, ${l.name}. Как посчитали"><b class="df-r">${dfPct(x.v)}</b><span>${l.name}<small>Сложность ${t[0]==='п'?'':'· '}${t}</small></span></button>`}
const dfRow=(l,p,sub,cls)=>`<div class="dfc-r ${cls||''}"><span>${l}${sub?`<small>${sub}</small>`:''}</span><i style="--w:${Math.round(p)}%;--c:${dfCol(p)}"></i><b>${dfPct(p)}</b></div>`;
/* полный расчёт: каждое число, из которого вышел итог */
function dfCalc(key){const x=dfGet(key),[kind,id]=key.split(':'),T=kind==='teacher';
 const scale=`<div class="dfc-s" aria-hidden="true">${[...DF_LV].reverse().map(l=>`<i style="background:${lvl(l[1]).c1}"></i>`).join('')}${x?`<b style="left:${Math.max(1,Math.min(99,x.v))}%"></b>`:''}</div><ul class="dfc-l">${[...DF_LV].reverse().map(([a,n])=>`<li><i style="background:${lvl(n).c1}"></i>${a}–${n===5?100:a+19}% ${lvl(n).name.toLowerCase()}</li>`).join('')}</ul>`;
 if(!x)return `${scale}<p class="muted">Процент появится после первого отзыва ${T?'о преподавателе или о предмете, который он ведёт':'о предмете или о преподавателе, который его ведёт'}.</p>`;
 const r=x.R?`<h3>Отзывы: ${dfPct(x.R.v)}</h3>${x.R.rows.map(q=>dfRow(q.l,q.p,`вес ${Math.round(q.w)}%`)).join('')}`:'';
 const sup=T?(x.C!=null&&x.n?dfRow('Его предметы',x.C,'весят как четверть отзыва'):x.C!=null?dfRow('Его предметы',x.C,'отзывов о нём ещё нет'):''):`${x.B!=null?dfRow('Разбалловка',x.B,x.n?'доля экзамена и порог, весит как пол-отзыва':'доля экзамена и порог сдачи'):''}${dfRow('Форма контроля',x.C,'весит как четверть отзыва')}`;
 const tch=!T&&x.tch.length?`<h3>Кто ведёт</h3>${dfRow('Предмет сам по себе',x.base,'до учёта преподавателя')}${x.tch.map(t=>dfRow(esc(tName(t.id)),t.s,`его сложность ${dfPct(t.v)}: предмет ${Math.round(t.s)===Math.round(x.base)?'не меняется':t.s<x.base?'легче на '+Math.max(1,Math.round(x.base-t.s)):'сложнее на '+Math.max(1,Math.round(t.s-x.base))}`)).join('')}`:'';
 const av=!T&&x.n?WCAT.ratings[key].avg:null,st=av?`<h3>Звёзды: ${fmt1(dfStars(av))} из 5</h3>${DF_ST.filter(q=>av[q[0]]).map((q,i,A)=>`<div class="dfc-r"><span>${q[1]}<small>вес ${Math.round(q[2]/A.reduce((x,y)=>x+y[2],0)*100)}%</small></span><i style="--w:${av[q[0]]*20}%;--c:#CF9A1E"></i><b>${fmt1(av[q[0]])}</b></div>`).join('')}`:'';
 return `${scale}${r}${sup?`<h3>Опора, пока отзывов мало</h3>${sup}`:''}${tch}<div class="dfc-t"><span>Итог<small>${lvl(lvFromScore(x.v)).name}</small></span><b>${dfPct(x.v)}</b></div><p class="small muted">Оценка 1 из 5 — это 0%, 5 из 5 — 100%.${T?' Общая оценка звёздами на процент не влияет.':' Польза и справедливость баллов на процент не влияют, из них складываются звёзды. Преподаватель сдвигает предмет в обе стороны, до 45%.'}</p>${st}`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-df]');if(!b)return;const k=b.dataset.df,x=dfGet(k);wsOv(`<h2>${x?`Сложность ${dfPct(x.v)}`:'Сложность не оценена'}</h2><div class="dfc">${dfCalc(k)}</div>`)});
