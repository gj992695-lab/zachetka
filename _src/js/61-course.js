/* ===================== «Мои предметы» по курсу =====================
   Курс считается от года выпуска в названии группы: БА28 выпускается в 2028-м, значит в 2026/27 году это 3 курс.
   Предметы своего курса идут первыми, прошлых курсов уходят в архив, будущих ждут отдельно. Без группы ничего не прячем. */
const mcSem=g=>{const m=new Date().getMonth();return g?(m>=8||m===0?g.c*2-1:g.c*2):0};
function myCourse(){const g=myGrp();return g&&g.lv==='BA'?g.c:0}
/* 0 — свой курс, 1 — ещё впереди, 2 — уже прошёл */
const myAge=(s,c)=>!c||s.vuc||!(s.courses||[]).length||s.courses.includes(c)?0:Math.min(...s.courses)>c?1:2;
function myCut(L){const c=myCourse(),sm=mcSem(myGrp()),a=[[],[],[]];(L||S.fav.map(byId).filter(Boolean)).forEach(s=>a[myAge(s,c)].push(s));
 if(c)a[0].sort((x,y)=>(y.sems||[]).includes(sm)-(x.sems||[]).includes(sm));a[2].sort((x,y)=>Math.max(...y.courses)-Math.max(...x.courses));return{c,cur:a[0],next:a[1],old:a[2]}}
const myNow=()=>myCut().cur;
const mcRange=L=>{const a=[...new Set(L.flatMap(s=>s.courses))].sort();return a.length>1?`${a[0]}–${a[a.length-1]} курс`:`${a[0]} курс`};
const mcFold=(t,sub,n,h,open)=>`<details class="mc-f" ${open?'open':''}><summary><b>${t}</b><small>${sub}</small><em>${n}</em></summary>${h}</details>`;
const mcDeck=L=>`<div class="deck">${L.map(s=>gcard(s)).join('')}</div>`;
/* вкладка «Мои предметы» в кабинете */
function mySubjHtml(){const m=myCut(),n=m.cur.length+m.next.length+m.old.length;
 if(!n)return `<div class="card pad empty"><p>Здесь будут твои предметы. Открой любой предмет и нажми «В мои предметы».</p><a class="btn btn-o btn-sm" href="/subjects${m.c?'?course='+m.c:''}">Открыть каталог</a></div>`;
 if(!m.c)return mcDeck(m.cur)+`<p class="small muted mc-n">Укажи группу в <a href="/account?tab=prof">профиле</a>: предметы прошлых курсов сами уйдут в архив.</p>`;
 return `<div class="mc-h"><h2>${m.c} курс</h2><span class="small muted">${m.cur.length?plural(m.cur.length,'предмет','предмета','предметов'):'пока пусто'}</span><a class="more" href="/subjects?course=${m.c}">Добавить ещё</a></div>${m.cur.length?mcDeck(m.cur):`<div class="card pad empty"><p>На этом курсе пока ничего не добавлено.</p><a class="btn btn-o btn-sm" href="/subjects?course=${m.c}">Предметы ${m.c} курса</a></div>`}`
  +(m.next.length?mcFold('Впереди',mcRange(m.next),m.next.length,mcDeck(m.next)):'')+(m.old.length?mcFold('Архив',mcRange(m.old),m.old.length,mcDeck(m.old),!m.cur.length):'')}
/* порядок в каталоге: чем точнее предмет отвечает выбранному, тем он выше */
function catRank(){const c=myCourse(),sm=mcSem(myGrp()),q=norm(cat.q.trim()),pick=+cat.course||0,sem=+cat.sem||0,near=s=>{const a=myAge(s,c);return a===0?0:a===1?Math.min(...s.courses)-c:10+c-Math.max(...s.courses)};
 return s=>{const nm=norm(s.wTitle||s.name),cs=s.sems||[];return [q?(nm.startsWith(q)?0:nm.split(' ').some(w=>w.startsWith(q))?1:2):0,
  cat.ctrl&&sem?(ctlAt(s,sem)===cat.ctrl?0:1):0,sem?cs.length:0,!pick&&!sem&&c?near(s):0,!sem&&c&&(!pick||pick===c)&&cs.length&&myAge(s,c)===0?(cs.includes(sm)?0:1):0]}}
function catSort(L){const r=catRank(),m=new Map(L.map(s=>[s,r(s)]));return L.sort((a,b)=>{const x=m.get(a),y=m.get(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return (b.full-a.full)||(a.courses[0]-b.courses[0])||a.name.localeCompare(b.name,'ru')})}
