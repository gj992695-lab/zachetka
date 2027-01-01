const store={get(k,d){try{const v=localStorage.getItem('latisha_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('latisha_'+k,JSON.stringify(v))}catch(e){}}};
const SVG=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={check:SVG('<path d="M4 12.5l5 5L20 6.5"/>'),x:SVG('<path d="M6 6l12 12M18 6L6 18"/>'),lock:SVG('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'),warn:SVG('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.5v.1"/>'),home:SVG('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),book:SVG('<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/>'),board:SVG('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>'),tag:SVG('<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1.3"/>'),menu:SVG('<path d="M4 7h16M4 12h16M4 17h16"/>'),search:SVG('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>')};
const EX='';
const spr=(n,alt,cl='')=>`<img loading="lazy" decoding="async" class="px ${cl}" src="${A.spr[n]}" alt="${alt||''}">`;
const LN='Пиксельная кошка Латиша',SN='Пиксельный кот Степан';
const rub=n=>n.toLocaleString('ru-RU')+' ₽';
/* цена тарифа: первое, когда цены показываем, второе, пока они скрыты */
const prc=(on,off='')=>D.noPrice?off:on;
const tfFrom=k=>`с тарифа «${tierBy(D.access[k]).name}»`;
const V='аеёиоуыэюя',C='бвгджзклмнпрстфхцчшщ';
const shy=w=>w.length<11?w:w.replace(new RegExp(`([${V}][${C}])(?=[${C}][${V}])`,'gi'),'$1­').replace(new RegExp(`([${V}])(?=[${C}][${V}])`,'gi'),'$1­').replace(/^(.)­/,'$1');
const hy=t=>t.split(' ').map(shy).join(' ');
const range=a=>{const u=[...new Set(a)].sort((x,y)=>x-y);return u.length>1&&u[u.length-1]-u[0]===u.length-1?`${u[0]}–${u[u.length-1]}`:u.join(', ')};
const cLabel=s=>s.vuc?'По пятницам':`${range(s.courses)} курс`,sLabel=s=>`${range(s.sems)} семестр`;
/* предмет, которого больше нет на сайте: старые записи о нём не ломают страницу */
const NOS={id:'',name:'предмет убран'};
const byId=id=>SUBJECTS.find(s=>s.id===id)||(String(id).startsWith('vuc-')?(()=>{try{return VSUBJ.find(s=>s.id===id)}catch{return undefined}})():undefined);
const nk=t=>norm(t).replace(/\(.*?\)/g,'').replace(/[^а-яa-z]+/g,' ').trim();
const byName=n=>{const k=nk(n);return SUBJECTS.find(s=>nk(s.name)===k)||SUBJECTS.find(s=>k.length>5&&(nk(s.name).startsWith(k)||k.startsWith(nk(s.name))))};
const sLink=n=>{const x=byName(n);return x?`<a class="link" href="/subject/${x.id}">${esc(n)}</a>`:esc(n)};
const plural=(n,a,b,c)=>{const x=n%100,y=n%10;return `${n} ${x>10&&x<20?c:y===1?a:y>=2&&y<=4?b:c}`};
const ALLN=SUBJECTS.length,MINP=D.tiers[0].level,HELP=D.cats.helper,TAR=D.cats.tariffs;
function goal(n){if(window.ym&&window.YM_ID)ym(YM_ID,'reachGoal',n);(window.goals=window.goals||[]).push(n)}
function toast(t){/* вторая часть сайта ещё едет: страница сама дорисуется, пугать человека незачем */if(/часть сайта ещё загружается/.test(t))return;let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');e.style.cssText='position:fixed;left:50%;bottom:78px;transform:translateX(-50%);background:#313135;color:#fff;padding:11px 17px;border-radius:12px;z-index:400;font-size:15.5px;max-width:calc(100% - 32px)';document.body.append(e)}e.textContent=t;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,3200)}

/* Состояние прототипа */
const S={auth:store.get('auth',false),tier:store.get('tier',0),course:store.get('course',{}),projects:store.get('projects2',null),fav:store.get('fav',[]),tEdit:store.get('tEdit',{}),sDiff:store.get('sDiff',{})};
const norm=t=>String(t).toLowerCase().replace(/ё/g,'е');
const favLabel=id=>S.fav.includes(id)?'В моих предметах':'В мои предметы';
const tierBy=l=>D.tiers.find(t=>t.level===l);
const has=k=>S.tier>=D.access[k];
const limit=()=>{const t=tierBy(S.tier);return t?t.projects:0};

/* Пиксельные эмблемы карточек */
const PX={c_md:['............','.....##.....','...######...','.##########.','############','.##########.','..#.####.#..','..#......#..','..#.####.#..','..##....##..','...######...','............'],coin:['....####....','..########..','.###....###.','.###.##..##.','####.##..###','####....####','####.#######','###....#####','.###.######.','.###.######.','..########..','....####....'],bars:['..........##','..........##','......##..##','......##..##','......##..##','..##..##..##','..##..##..##','..##..##..##','..##..##..##','############','############','............'],sigma:['############','############','###.......##','.###........','..###.......','...###......','...###......','..###.......','.###........','###.......##','############','############'],flag:['..##........','..########..','..##########','..##########','..########..','..##........','..##........','..##........','..##........','..##........','.####.......','######......'],horn:['..........##','.........###','.......#####','#####.######','############','############','############','#####.######','..##...#####','..##.....###','..###.....##','..###.......'],scale:['.....##.....','############','.#...##...#.','###..##..###','#.#..##..#.#','#.#..##..#.#','###..##..###','.....##.....','.....##.....','.....##.....','...######...','..########..'],talk:['.##########.','############','############','###..##..###','###..##..###','############','############','.##########.','...###......','...##.......','...#........','............'],open:['............','.####..####.','#####..#####','##..#..#..##','#####..#####','##..#..#..##','#####..#####','##..#..#..##','#####..#####','.###.##.###.','...##..##...','............'],case:['............','....####....','....#..#....','############','############','############','#####..#####','############','############','############','............','............']};
const emblem=n=>{let r='';PX[n].forEach((l,y)=>[...l].forEach((c,x)=>{if(c==='#')r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`}));return `<svg viewBox="0 0 12 12" fill="#fff" aria-hidden="true">${r}</svg>`};
const KIND={vuc:['Военная кафедра','vuc','#3F4D22','flag'],fin:['Финансы','blue','#4FA3D6','coin'],econ:['Экономика','teal','#527874','bars'],mgmt:['Менеджмент','orange','#EF7E44','flag'],mkt:['Маркетинг','maroon','#A84D55','horn'],quant:['Цифры и данные','violet','#7C6AAA','sigma'],law:['Право и общество','mustard','#DAA443','scale'],lang:['Языки','blue','#4FA3D6','talk'],hum:['Гуманитарные','mustard','#DAA443','open'],prac:['Практика','teal','#527874','case']};
const kindOf=s=>{if(s.vuc)return 'vuc';const n=s.name.toLowerCase();return /практик|физическая/.test(n)?'prac':/язык|переписк|коммуникац|речи|этика/.test(n)?'lang':/маркет|бренд|потребител/.test(n)?'mkt':/финанс|банк|налог|денежн|оценка бизнеса|инвест|учёт/.test(n)?'fin':/эконом/.test(n)?'econ':/математ|статист|данн|информат|цифров|информационн|программн|геоинф|эмпирич/.test(n)?'quant':/право|правов|государств|политолог|безопасн/.test(n)?'law':/истори|филос|культур|психолог|критич|межфак/.test(n)?'hum':'mgmt'};
/* Единый источник данных о преподавателях: все страницы читают только отсюда */
/* фото преподавателей: номер в FACULTY → хэш файла img/t/<номер>.<хэш>.webp; фото, загруженное на странице преподавателя, важнее */
const TPH={f4:'6c4b83',f5:'e24d04',f6:'c01ec6',f7:'eeacbc',f8:'f8245a',f9:'b8f904',f10:'a8c57f',f11:'3b7b45',f12:'8ca52f',f13:'9d7373',f14:'db8f9e',f15:'439177',f16:'3db7fe',f17:'a1909c',f18:'32c5a1',f19:'a98ff3',f20:'6844ad',f21:'870bba',f22:'84a54d',f23:'ef3a5e',f24:'f20bd9',f25:'0dfb3b',f26:'f8aa95',f27:'fcabfe',f28:'aaf1ae',f29:'48f86f',f30:'7a41e9',f31:'cc91fb',f32:'7bd016',f33:'409fe4',f34:'da7dc8',f35:'e77fb3',f36:'a6e0fb',f37:'ccaf6f',f38:'d99143',f39:'daa274',f40:'109fbd',f41:'a73746',f42:'6ea368',f43:'53d1b6',f44:'c5dfac',f45:'ef9910',f46:'3db5bb',f47:'f12f48',f48:'754f74',f49:'0d5ec4',f50:'7b2747',f51:'befb38',f52:'311ed3',f53:'4240e9',f54:'b8df7e',f55:'3fdca4',f56:'f35e5d',f57:'579fea',f58:'2fe980',f59:'8b62c6',f60:'790d13'};
const TPHOTO={'Гриценко Александр Анатольевич':'/img/tph1.5c1754.webp'};
const TTAG={'Гриценко Александр Анатольевич':'Босс маркетинга'};
const TEACH=(()=>{const a=FACULTY.map((f,i)=>({id:'f'+i,name:f[0],role:f[1],dept:f[2],disc:f[3],photo:TPHOTO[f[0]]||(TPH['f'+i]?`/img/t/f${i}.${TPH['f'+i]}.webp`:''),tag:TTAG[f[0]]||''}));FACULTY_X.forEach((f,i)=>a.splice(10,0,{id:'x'+i,name:f[0],role:f[1],dept:f[2],disc:f[3],...f[4]}));return a})();
const T=id=>({subs:[],photo:'',...TEACH.find(x=>x.id===id),...(S.tEdit[id]||{})});
const allT=()=>TEACH.map(x=>T(x.id));
const teachers=s=>allT().filter(t=>t.subs.includes(s.id));
const tCourses=t=>[...new Set(t.subs.flatMap(id=>(byId(id)||{courses:[]}).courses))].sort();
const tcLabel=t=>{const c=tCourses(t);return c.length?`${range(c)} курс`:'Курс не указан'};
const lvl=id=>LEVELS.find(l=>l.id===id);
const diffOf=s=>{const o=S.sDiff[s.id];if(o)return o.lv?o:null;return SUBJ_DIFF[s.id]||SUBJ_DIFF[s.name]||null};
const pw=(n,a,b,c)=>plural(n,a,b,c).replace(/^\d+ /,'');
const reviewsOf=s=>(S.reviews&&S.reviews[s.id])||[];
const shortN=n=>{const p=n.split(' ');return p[0]+' '+p.slice(1).map(x=>x[0]+'.').join(' ')};
const pips=n=>`<span class="pips" aria-label="${n} из 5">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
function gcard(s,flat){const k=KIND[kindOf(s)],t=has('teachers')?teachers(s):[],tag=flat?'div':'a',d=diffOf(s),l=d&&lvl(d.lv),col=l?l.c1:'#B9B2AA',dk=l?l.c2:'#6F6A64',rv=reviewsOf(s).length,nt=topicsOf(s).length;return `<${tag} class="gc lv${l?l.id:0} ${flat?'flat':''}" style="--k:${col};--kd:${dk}" ${flat?'':`href="/subject/${s.id}" data-goal="subject_card"`}><div class="gc-h"><h3>${hy(s.name)}</h3></div><div class="gc-art bg-${k[1]}">${emblem(k[3])}${l?`<span class="gc-dif">${l.name}${d.score?', '+d.score:''}</span>`:''}${s.full||s.ctlSem?`<span class="gc-ctl">${ctlShort(s)}</span>`:''}</div><div class="gc-b"><div class="gc-k"><span>${k[0]}</span><span>${cLabel(s)}</span></div>${has('teachers')?`<p class="gc-t${t.length?'':' no'}">${t.length?`<span>${esc(shortN(t[0].name))}</span>${t.length>1?'<i>и др.</i>':''}`:'<span>Без преподавателя</span>'}</p>`:''}${s.full?`<dl class="gc-st${nt||rv||l?'':' z'}"><div><b>${pips(s.load)}</b><span>нагрузка</span></div><div><b>${nt}</b><span>${pw(nt,'конспект','конспекта','конспектов')}</span></div><div><b>${rv}</b><span>${pw(rv,'отзыв','отзыва','отзывов')}</span></div></dl>`:'<p class="gc-off">Карточку собираем</p>'}</div></${tag}>`}
const mainTier=()=>S.tier<D.tiers[1].level?D.tiers[1].level:S.tier<D.tiers[2].level?D.tiers[2].level:0;
const myPlan=()=>S.auth&&!S.adminSess;
const maxThanks=()=>{const t=D.tiers[2],L=[['/subjects','Конспекты и темы','По всем предметам и семестрам'],['/subjects','Экзамены и тренажёры','Варианты прошлых лет с разбором'],['/projects','Проекты без лимита','Канбан, Гант, сроки и чат команды'],['/account?tab=nb','Блокнот','Папки, фото, таблицы и конспекты в один клик']];
 return `<section class="sec"><div class="sec-head"><h2 class="sec-t">Твой тариф</h2></div><div class="card mx-th"><div class="mx-h">${spr('ste_crown',SN,'mx-cat')}<div><span class="mx-tag">${t.name}${prc(` · ${rub(t.level)} ${D.period}`)}</span><h3>Спасибо, что ты с нами!</h3><p class="muted">У тебя самый полный тариф, на сайте открыто всё. Подписка помогает нам дописывать конспекты и добавлять новое.</p></div></div><div class="mx-g">${L.map(([h,a,b])=>`<a class="mx-i" href="${h}"><b>${a}</b><span class="small muted">${b}</span></a>`).join('')}</div></div></section>`};
const tariffCard=(t,main)=>{const cur=S.auth&&S.tier===t.level,hot=myPlan()?cur:!!t.hot,isMain=main&&t.level===mainTier(),href=S.auth?`/checkout?plan=${t.id}`:`/register?next=${t.id}`;return `<article class="card tf ${hot?'hot':''}${cur?' is-me':''}">${cur?'<span class="tf-me">Твой тариф</span>':''}${spr(STE_BY[t.level],SN,'tf-cat')}<h3>${t.name}</h3>${prc(`<div class="pr">${rub(t.level)} <small>${D.period}</small></div>`)}<p class="tf-w">${t.who}</p>${!D.noPrice&&t.projects?`<div class="lim">${t.projects===Infinity?'Свои проекты без лимита':t.projects===1?'1 свой проект':'До '+t.projects+' своих проектов'}</div>`:''}${!D.noPrice&&S.auth&&spendable()&&!cur?`<p class="bon">С балансом: ${rub(Math.max(0,t.level-spendable()))}</p>`:''}<ul>${t.items.map(i=>`<li>${I.check}<span>${i}</span></li>`).join('')}</ul>${cur?'<span class="btn btn-oo btn-full is-cur">Твой тариф</span>':`<a class="btn ${isMain?'btn-o cta1':'btn-oo'} btn-full" href="${href}" data-goal="tariff_select">Выбрать тариф</a>`}</article>`};
const freeCard=()=>`<article class="card tf${myPlan()&&!S.tier?' hot is-me':''}">${myPlan()&&!S.tier?'<span class="tf-me">Сейчас у тебя</span>':''}${spr('lat_wave',LN,'tf-cat')}<h3>Аккаунт</h3>${prc('<div class="pr">0\u00A0₽</div>')}<p class="tf-w">Бесплатно после регистрации</p><ul>${D.free.map(i=>`<li>${I.check}<span>${i}</span></li>`).join('')}</ul>${S.auth?(S.tier?'':'<span class="btn btn-oo btn-full is-cur">Твой аккаунт</span>'):`<a class="btn btn-oo btn-full" href="/register" data-goal="cta_register">Зарегистрироваться</a>`}</article>`;
const STE_BY={350:'ste_coin',500:'ste_rich',750:'ste_crown'};
const stepanSays=(t,n='ste_d_king')=>`<div class="who">${spr(n,SN)}<div class="say"><b>${TAR}, отвечает за тарифы</b>${t}</div></div>`;
const lockP=(need,what)=>{const t=tierBy(need);return `<section class="card lock">${spr(STE_BY[need],SN)}<div><h2>${what} открываются на тарифе «${t.name}»</h2><p>${prc(`${TAR}: «${rub(t.level)} ${D.period}${S.auth?'':', но сначала бесплатная регистрация'}».`,S.auth?t.who+'.':'Сначала бесплатная регистрация.')}</p><a class="btn btn-oo btn-sm" href="/pricing" data-goal="lock_pricing">Смотреть тарифы</a></div></section>`};
const latEmpty=(h,t,n='lat_sleep')=>`<div class="card empty">${spr(n,LN)}<h3>${h}</h3><p class="muted">${t}</p></div>`;

const mainCta=(cl='btn-o',here='')=>!S.auth?`<a class="btn ${cl} cta1" href="/register" data-goal="cta_register">Зарегистрироваться бесплатно</a>`:!S.tier?`<a class="btn ${cl} cta1" href="/pricing" data-goal="cta_pricing">Выбрать тариф</a>`:S.tier>=750?(here==='/subjects'?'':`<a class="btn ${cl} cta1" href="/subjects">Открыть предметы</a>`):`<a class="btn ${cl} cta1" href="/pricing">Улучшить тариф</a>`;
const FAQ=[
 ['Меня пригласили в проект. Надо платить?','Нет. Участвовать в чужих проектах можно с бесплатным аккаунтом. Подписка нужна, чтобы создавать свои.'],
 ['Что открывает каждый тариф?',`«${D.tiers[0].name}»: конспекты, файлы, преподаватели, коллекция и один свой проект. «${D.tiers[1].name}»: ещё контрольные и экзамены прошлых лет, тренажёры и до ${D.tiers[1].projects} проектов. «${D.tiers[2].name}»: ещё блокнот и проекты без лимита. Подробная таблица на странице «Тарифы».`],
 ['Можно пользоваться бесплатно?','Да. За принятые правки начисляем внутренние рубли, ими можно оплатить подписку частично или полностью или поделиться с другим пользователем. Вывести их нельзя.'],
 ['За что могут оштрафовать?','За передачу материалов людям без подписки, передачу аккаунта и оскорбления в отзывах. За повторные или пустые правки не штрафуют: администратор просто не начисляет за них рубли. Штраф назначается во внутренних рублях и виден в кабинете, его можно обжаловать.'],
 ['Откуда контрольные?','Варианты прошлых лет и прошлых потоков. Материалы текущего семестра мы не публикуем.'],
 ['Сколько людей можно добавить в проект?','Сколько нужно. Каждому участнику задаётся доступ: владелец, редактор или наблюдатель.'],
 ['Это официальный сайт ВШБ МГУ?','Нет. Это независимый студенческий проект, он не связан с МГУ и Высшей школой бизнеса МГУ.'],
];
/* Администрация: одно правило на весь сайт. Человек там, если в его странице выбрана кафедра «Администрация» или стоит плашка с этим словом.
   Карточка красная, сложности, оценок и отзывов нет. Берём из каталога напрямую: расчёт сложности идёт раньше, чем плашки попадают на карточки */
const TADM='Администрация';
const isTadm=x=>String(x||'').trim().toLowerCase()===TADM.toLowerCase();
const pgAdm=p=>!!p&&(p.dept==='a'||isTadm(p.tag));
const tAdm=id=>pgAdm(WCAT.pages['teacher:'+id]);
/* «Уважаемый преподаватель»: золотая карточка. Ставит админ на странице человека, хранится на сервере. Плашка «Уважаемый» тоже даёт золото */
const TRESP='Уважаемый';
const isTresp=x=>/^уважаем/i.test(String(x||'').trim());
const pgResp=p=>!!p&&!pgAdm(p)&&(!!p.resp||isTresp(p.tag));
/* Порядок на странице «Преподаватели»: по месту в школе, берём из должности. [группа, место внутри группы] */
const TRANK=[TADM,'Руководство кафедр','Профессора','Доценты','Старшие преподаватели','Преподаватели','Ассистенты','Эксперты и практики'];
const tRank=t=>{const r=String(t.role||'').toLowerCase(),zam=/заместител|(^|[ ,])зам\.?[ ]/.test(r);
 if(tAdm(t.id))return[0,/декан/.test(r)?zam?1:0:2];
 if(/декан/.test(r))return[1,zam?1:0];
 if(/кафедр/.test(r)&&/заведующ|(^|[ ,])зав\.?[ ]/.test(r))return[1,zam?3:2];
 if(/профессор/.test(r))return[2,0];if(/доцент/.test(r))return[3,0];if(/старш\S* преподавател/.test(r))return[4,0];
 if(/ассистент/.test(r))return[6,0];if(/преподавател/.test(r))return[5,0];return[7,0]};
const tSort=a=>{const own={m:0,e:0,l:0,u:1},K=new Map(a.map(t=>{const r=String(t.role||'').toLowerCase();return[t,[...tRank(t),own[t.dept]??2,/(^|[ ,])д\.\S*н\./.test(r)?0:/(^|[ ,])к\. ?\S/.test(r)?1:2]]}));
 return a.sort((x,y)=>{const p=K.get(x),q=K.get(y);for(let i=0;i<4;i++)if(p[i]!==q[i])return p[i]-q[i];return x.name.localeCompare(y.name,'ru')})};
/* Убрано с сайта: страница цела, отзывы и история на месте, но в списках, поиске и расчётах её нет. Админ может вернуть */
const tGone=id=>!!(WCAT.pages['teacher:'+id]||{}).gone;
/* Пустые предметы, которые убрали с сайта, а их страницы на сервере остались: в каталог их не возвращаем */
/* непрочитанное на форуме: пишет 44-forum.js, читает меню */
let FM_UN=0;
const SUBJ_DEL=['n-4tiak1q'];
