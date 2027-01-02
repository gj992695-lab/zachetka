/* ===== Военная кафедра. Содержимое хранится на сервере и приходит только вошедшим: vucFill() ===== */
const VUC={kick:'',facts:[],disc:[],lesson:[],morning:[],cases:[],look:[],roles:[],friday:[]};

/* Погоны: схема, без точных размеров по приказу. Звёзды и полосы по правилам ношения знаков различия. */
const RANKS=[['Лейтенант',{pr:1,st:[[13,80],[33,80]],r:4.5}],['Старший лейтенант',{pr:1,st:[[13,80],[33,80],[23,63]],r:4.5}],['Капитан',{pr:1,st:[[13,80],[33,80],[23,63],[23,46]],r:4.5}],['Майор',{pr:2,st:[[23,80]],r:6.5}],['Подполковник',{pr:2,st:[[14,80],[32,80]],r:6.5}],['Полковник',{pr:2,st:[[14,80],[32,80],[23,58]],r:6.5}]];
const starP=(cx,cy,r)=>{let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;p+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1)}return p+'Z'};
function pogon(o){const G='#D9B44A',F=o.gen?'#C9A43A':'#556535';let b=`<path d="M2 16 L23 3 L44 16 L44 116 Q44 120 40 120 L6 120 Q2 120 2 116 Z" fill="${F}" stroke="#2B3318" stroke-width="2"/>`;
 if(o.gen)for(let y=26;y<116;y+=8)b+=`<path d="M4 ${y} l5 -4 l5 4 l5 -4 l5 4 l5 -4 l5 4 l5 -4 l5 4 l3 -2" fill="none" stroke="#A8862A" stroke-width="1.2"/>`;
 if(o.pr===1)b+=`<rect x="21" y="18" width="4" height="100" fill="#B3262B"/>`;
 if(o.pr===2)b+=`<rect x="11" y="18" width="4" height="100" fill="#B3262B"/><rect x="31" y="18" width="4" height="100" fill="#B3262B"/>`;
 for(let i=0;i<(o.lat||0);i++)b+=`<rect x="3" y="${104-i*8}" width="40" height="4" fill="${G}"/>`;
 if(o.wide)b+=`<rect x="3" y="98" width="40" height="12" fill="${G}"/>`;
 if(o.lon)b+=`<rect x="17" y="18" width="12" height="100" fill="${G}"/>`;
 (o.st||[]).forEach(s=>b+=`<path d="${starP(s[0],s[1],o.r)}" fill="${o.gen?'#7A5A10':G}" stroke="${o.gen?'#5A420A':'#8C6F1E'}" stroke-width=".8"/>`);
 if(o.emb)b+=`<circle cx="23" cy="44" r="9" fill="none" stroke="#7A5A10" stroke-width="2"/><path d="${starP(23,44,5)}" fill="#B3262B"/>`;
 b+=`<circle cx="23" cy="12" r="4.5" fill="${o.gen?'#7A5A10':G}" stroke="#2B3318"/>`;
 return `<svg viewBox="0 0 46 122" width="46" height="122" aria-hidden="true">${b}</svg>`}


const LEAD=[];
R.proto=()=>({title:`О сайте: ${D.brand}`,html:`<div class="wrap"><div class="phead"><h1 tabindex="-1">О сайте</h1><p class="d">Независимая платформа студентов ВШБ МГУ. Это не официальный сайт школы.</p></div><div class="g2"><div class="card pad"><h3>Откуда данные</h3><p class="muted">Дисциплины, преподаватели и мероприятия взяты с сайта школы. Сложность предметов считается из отзывов студентов.</p></div><div class="card pad"><h3>Кто пишет конспекты</h3><p class="muted">Конспекты, темы, разбалловку и отзывы пишут сами студенты, как в Википедии. Каждую правку проверяет администратор.</p></div><div class="card pad"><h3>Где лежат твои записи</h3><p class="muted">Заметки, проекты и чаты хранятся на сервере сайта и открываются с любого твоего устройства. Подробнее в <a class="link" href="/rules">правилах сервиса</a>.</p></div><div class="card pad"><h3>Нашёл ошибку</h3><p class="muted">Напиши боту <a class="link" href="https://t.me/BSMSU_bot" target="_blank" rel="noopener">@BSMSU_bot</a> или нажми карандаш на странице и поправь сам.</p></div></div><section class="sec"><div class="sec-head"><h2 class="sec-t">Источники</h2></div><ul>${SOURCES.map(s=>`<li><a class="link" href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a></li>`).join('')}</ul></section></div>`});
R.notfound=()=>({title:`Страница не найдена: ${D.brand}`,html:`<div class="wrap"><div class="card done">${spr('lat_sad',LN)}<h1 tabindex="-1" class="h1">Такой страницы нет</h1><p class="muted">${HELP} поискала и не нашла. Проверь ссылку или открой каталог.</p><a class="btn btn-o cta1" href="/subjects">Перейти к предметам</a></div></div>`});

/* Каркас */
const NAV=[['subjects','Предметы'],['teachers','Преподаватели'],['forum','Форум'],['projects','Проекты'],['pricing','Тарифы'],['events','Мероприятия'],['vuc','Военка']];
const logo=()=>`<img loading="lazy" decoding="async" src="${A.logo}" alt="">${D.brand}`;
function hdr(){document.body.classList.toggle('guest',!S.auth);const fn=S.auth?unpaid().length:0;
 $('#hdr').innerHTML=`<div class="wrap"><a class="logo" href="/" aria-label="${D.brand}, на главную">${logo()}</a><nav class="nav" aria-label="Основное меню">${S.auth?NAV.map(n=>`<a href="/${n[0]}" data-nav="${n[0]}">${n[1]}</a>`).join(''):''}</nav><span class="hsp"></span>${S.auth?`<a class="bal-chip" href="/contrib" aria-label="На счёте ${S.wallet.bal} рублей, открыть мой вклад">${rub(S.wallet.bal)}</a><a class="ib srch" href="/subjects?focus=1" aria-label="Поиск по предметам">${I.search}</a><a class="btn btn-w btn-sm cab-b" href="/account" aria-label="Кабинет${fn?`, неоплаченных штрафов: ${fn}`:''}">Кабинет${fn?`<i class="cab-n" aria-hidden="true">${fn}</i>`:''}</a>`:`<a class="hlog" href="/login">Войти</a><a class="btn btn-w btn-sm" href="/register" data-goal="cta_register"><span class="s-lg">Зарегистрироваться бесплатно</span><span class="s-sm">Регистрация</span></a>`}</div>`;
 $('#menu').innerHTML=`<div class="top"><span class="logo">${logo()}</span><button type="button" class="ib" id="closeM" aria-label="Закрыть меню">${I.x}</button></div>${[...NAV,['contrib','Мой вклад'],['account','Кабинет'+(fn?` (штрафов: ${fn})`:'')],...(S.admin?[['admin','Модерация']]:[]),['rules','Правила сервиса'],['proto','О сайте']].map(n=>`<a class="it" href="/${n[0]}">${n[1]}</a>`).join('')}`;
 $('#ftr').innerHTML=`<div class="wrap top"><div><a class="logo" href="/">${logo()}</a><p class="small" style="color:#E6E2DF">${HELP} помогает с учёбой, ${TAR} отвечает за тарифы.</p></div>${S.auth?`<div><h3>Студентам</h3>${NAV.map(n=>`<a href="/${n[0]}">${n[1]}</a>`).join('')}</div><div><h3>Сервис</h3><a href="/contrib">Правки за рубли</a><a href="/account">Кабинет</a><a href="/account?tab=help">Поддержка</a><a href="/rules">Правила сервиса</a><a href="/proto">О сайте</a></div>`:`<div><h3>Сервис</h3><a href="/register">Регистрация</a><a href="/rules">Правила сервиса</a><a href="/login">Вход</a></div>`}<div><h3>Контакты</h3><a href="https://t.me/${D.bot}" target="_blank" rel="noopener">@${D.bot}</a>${S.auth?'':`<a href="https://t.me/${D.bot}?start=help" target="_blank" rel="noopener">Написать в поддержку</a>`}</div></div><div class="wrap"><p class="low">Независимый студенческий проект. Не связан с МГУ имени М.В. Ломоносова и Высшей школой бизнеса МГУ и не выступает от их имени.</p></div>`}
function shell(){
 $('#bbar').innerHTML=`<a href="/" data-nav="home">${I.home}Главная</a><a href="/subjects" data-nav="subjects">${I.book}Предметы</a><a href="/projects" data-nav="projects">${I.board}Проекты</a><a href="/pricing" data-nav="pricing">${I.tag}Тарифы</a><button type="button" id="moreBtn" aria-haspopup="dialog">${I.menu}Ещё</button>`;
 $('#demoTier').innerHTML=[['guest','гость'],['free','аккаунт без тарифа'],...D.tiers.map(t=>[t.level,`тариф ${t.level} ₽`]),['admin','администратор']].map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('');$('#demoTier').value=demoVal();
}
const noMotion=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const PUBLIC=new Set(['home','register','invite','rules','proto']);
const hist=[];const scrollMap={};
/* липкие панели кабинета пересчитываются заново после смены страницы */
function stickFix(){const L=$$('.ow-tabs,.ow-l,.ow-r');if(!L.length)return;L.forEach(e=>e.style.position='static');void document.body.offsetHeight;L.forEach(e=>e.style.position='')}
function rerender(){const y=window.scrollY,t=curS&&$('#tabC')?curT:null;LOC.keep=1;try{route()}finally{LOC.keep=0}if(t)tabSet(t);window.scrollTo(0,y);stickFix()}
function parse(){const h=LOC.hash.replace(/^#\/?/,'');const[pa,qs]=h.split('?');const seg=pa.split('/').filter(Boolean);return{name:seg[0]||'home',arg:seg[1],p:Object.fromEntries(new URLSearchParams(qs||''))}}
function route(){closeTask();const key=LOC.hash||'/';const back=hist.length>1&&hist[hist.length-2]===key;if(hist.length)scrollMap[hist[hist.length-1]]=window.scrollY;if(back)hist.pop();else if(hist[hist.length-1]!==key)hist.push(key);
 let{name,arg,p}=parse();if(!S.auth&&!PUBLIC.has(name)){p={to:LOC.hash};name='wall'}else if(vucNeed(name,arg))name='vucwait';const v=(R[name]&&name!=='notfound'?R[name]:R.notfound)(p,arg);const m=$('#main'),kY=back&&LOC.bk?scrollMap[key]||0:0;/* прокрутку убираем до замены страницы: иначе Safari и Chrome на Mac оставляют липкие панели на старом месте */if(hist.length&&!LOC.keep&&window.scrollY)window.scrollTo(0,0);m.innerHTML=v.html;document.title=v.title;$('#menu').hidden=true;hdr();
 $$('[data-nav]').forEach(a=>{a.dataset.nav===name||(name==='subject'&&a.dataset.nav==='subjects')||(name==='project'&&a.dataset.nav==='projects')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 v.after&&v.after();document.body.classList.toggle('lp',name==='home'&&!S.auth);document.body.classList.toggle('th-vuc',name==='vuc');if(!LOC.keep)window.scrollTo(0,kY);stickFix();const h=$('h1',m);if(h&&window.__nav)h.focus({preventScroll:true});window.__nav=true;
 if(p.focus&&$('#q'))$('#q').focus()}
function setDemo(v){S.admin=v==='admin';S.auth=v!=='guest';S.tier=/^\d+$/.test(v)?+v:S.admin?D.tiers[2].level:0;store.set('admin',S.admin);store.set('auth',S.auth);store.set('tier',S.tier);const sel=$('#demoTier');if(sel)sel.value=demoVal();}
const demoVal=()=>S.admin?'admin':!S.auth?'guest':S.tier?String(S.tier):'free';
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
 if(b=q('[data-goal]'))goal(b.dataset.goal);
 if(q('#moreBtn')){const mn=$('#menu');mn.hidden=!mn.hidden;q('#moreBtn').classList.toggle('on',!mn.hidden);q('#moreBtn').setAttribute('aria-expanded',String(!mn.hidden));if(!mn.hidden)$('#closeM').focus()}
 if(q('#closeM')||q('.mmenu a')){$('#menu').hidden=true;const mb=$('#moreBtn');if(mb){mb.classList.remove('on');mb.setAttribute('aria-expanded','false')}}
 if(q('#fltBtn')){const f=$('.filters');const o=f.classList.toggle('open');q('#fltBtn').textContent=o?'Скрыть фильтры':'Ещё фильтры'}
 if(b=q('.seg button[data-tc]')){fc.c=b.dataset.tc;fc.n=12;fcDraw()}
 if(b=q('.seg button[data-c]')){cat.course=b.dataset.c;cat.n=12;store.set('catCourse',cat.course);catDraw()}
 if(q('#more')){if($('#frows')){fc.n+=12;fcDraw()}else{cat.n+=12;catDraw()}}
 if(q('#reset')&&$('#frows')){fc.q=fc.d=fc.c='';fc.n=12;$('#q').value='';$('#fd').value='';fcDraw()}
 else if(q('#reset')){cat.q=cat.course=cat.sem=cat.ctrl=cat.diff=cat.ord='';cat.n=12;store.set('catCourse','');$('#q').value='';$('#fs').value='';$('#fc').value='';$('#fdf').value='';$('#fso').value='';catDraw()}
 if(b=q('[data-tab]'))tabSet(b.dataset.tab);
 if(b=q('[data-tabgo]'))tabSet(b.dataset.tabgo);
 if(b=q('[data-fav]')){const id=b.dataset.fav,i=S.fav.indexOf(id);if(i<0)S.fav.push(id);else S.fav.splice(i,1);store.set('fav',S.fav);b.textContent=favLabel(id);toast(i<0?'Добавлено в «Мои предметы»':'Убрано из «Моих предметов»')}
 if(b=q('[data-fl]')){const st=train[curS.id],a=b.dataset.fl;if(a==='show')st.show=true;if(a==='yes'||a==='no'){if(a==='yes')st.ok++;st.i++;st.show=false}if(a==='again'){st.i=0;st.ok=0;st.show=false}tabSet('trainer')}
 if(b=q('[data-pnew]')){const x=addProject(b.dataset.pnew,b.dataset.subj);if(x)LOC.hash='/project/'+x.id;else{toast(`${TAR}: лимит проектов на этом тарифе исчерпан`);LOC.hash='/projects'}}
 if(b=q('[data-pdel]')){if(b.dataset.arm){S.projects=S.projects.filter(x=>x.id!==b.dataset.pdel);save();route()}else{b.dataset.arm=1;b.textContent='Точно?'}}
 if(q('[data-accept]')){joinDemo();LOC.hash='/project/'+DEMO_INV.code}
 if(b=q('[data-pv]')){pv.view=b.dataset.pv;pDraw();if(!b.classList.contains('tab'))$('#pv').scrollIntoView({block:'start'})}
 if(b=q('[data-mv]')){const x=pById(pv.id),t=x.tasks.find(k=>k.id==b.closest('.tk').dataset.t);t.c=Math.min(3,Math.max(0,t.c+ +b.dataset.mv));save();pDraw()}
 if(b=q('[data-edit]')){if(!barMoved)openTask(b.dataset.edit)}
 if(q('#ovX')||e.target.id==='ov')closeTask();
 if(q('#tDel')){const x=pById(pv.id),id=$('#tEdit').dataset.t;x.tasks=x.tasks.filter(t=>t.id!=id);save();closeTask();pDraw();toast('Задача удалена')}
 if(b=q('[data-ndel]')){pById(pv.id).notes.splice(+b.dataset.ndel,1);save();pDraw()}
 if(b=q('[data-rm]')){const x=pById(pv.id),i=+b.dataset.rm;x.mem.splice(i,1);x.tasks.forEach(t=>{if(t.a===i)t.a=0;else if(t.a>i)t.a--});pv.as=meIdx(x);save();pDraw()}
 if(b=q('[data-prop]'))openProp(b.dataset.prop,b.dataset.i,b.dataset.type);
 if((b=q('[data-tinfo]'))&&!q('#ov'))openTeacher(b.dataset.tinfo);
 if(b=q('[data-tedit]'))openTeacherEdit(b.dataset.tedit);
 if(b=q('[data-diff]'))openDiff(b.dataset.diff);
 if(b=q('[data-tsrm]')){tcSubs=tcSubs.filter(x=>x!==b.dataset.tsrm);drawTcSubs()}
 if(b=q('#tcReset')){delete S.tEdit[b.dataset.id];store.set('tEdit',S.tEdit);closeOv();rerender();toast('Данные возвращены как на сайте школы')}
 if(b=q('[data-rdel]')){const a=S.reviews[b.dataset.sid];S.reviews[b.dataset.sid]=a.filter(x=>String(x.id)!==b.dataset.rdel);store.set('reviews',S.reviews);$('.tab[data-tab=rev]').textContent=revLabel(curS);tabSet('rev');toast('Отзыв удалён')}
 if(b=q('[data-flip]')){const w=$('#gFlash'),p=$('p',w),sh=p.hidden;p.hidden=!sh;b.textContent=sh?'Скрыть ответ':'Показать ответ'}
 if(b=q('[data-fpay]')){const f=S.fines.find(x=>x.id==b.dataset.fpay);S.wallet.bal-=f.amount;S.wallet.log.push([`Штраф: ${ftype(f.type)[1]}`,-f.amount,T0]);f.status='paid';saveC();saveF();goal('fine_pay');rerender();toast('Штраф оплачен')}
