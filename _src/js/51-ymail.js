/* ---------- почта учебной части в расписании группы ----------
   Староста подключает свой ящик через Яндекс, сервер забирает письма учебной части и разбирает расписание. Здесь: карточка в расписании группы, список писем и «что изменится».
   Ничего не публикуется само: письмо добавляется в черновик, дальше обычное «Опубликовать». */
const YML={d:null,at:0,busy:'',ret:null,all:0};
const ymlOn=()=>!!(window.API_H&&window.API_H.ymail&&S.auth);
/* возврат с Яндекса: /account?code=…&state=…  Код сразу убираем из адреса */
{const _ra=R.account;R.account=p=>{p=p||{};if(p.state&&(p.code||p.error)){YML.ret={code:p.code||'',state:p.state};if(Date.now()-store.get('mlBack',0)<9e5){store.set('mlBack',0);LOC.cur='/mail';history.replaceState(null,'','/mail');return R.mail({})}p={tab:'sched',ed:S.star||S.prof&&S.prof.grp||'1'};LOC.cur='/account?tab=sched&ed='+p.ed;history.replaceState(null,'',LOC.cur);if(!S.auth){YML.ret=null;toast('Войди на сайт и подключи почту ещё раз')}}
 /* старые кнопки бота «Открыть письма» вели в расписание */
 else if(p.mail&&p.tab==='sched'&&!p.ed){LOC.cur='/mail';history.replaceState(null,'','/mail');return R.mail({})}return _ra(p)}}
async function ymlLoad(){if(!ymlOn()||YML.busy)return;if(YML.ret){const r=YML.ret;YML.ret=null;if(!r.code){toast('Почта не подключена: доступ не выдан');return ymlGet()}return ymlDo('done',r,'link')}
 if(!YML.d||Date.now()-YML.at>60e3)return ymlGet()}
async function ymlGet(){try{YML.d=await api('/api/ymail');YML.at=Date.now()}catch{return}ymlDraw()}
async function ymlDo(op,b,busy){YML.busy=busy||'x';ymlDraw();let r=null;try{r=await api('/api/ymail/'+op,b||{});if(r.ready!==undefined){YML.d=r;YML.at=Date.now()}if(op==='done')toast(`Почта ${r.mail} подключена`)}catch(e){toast(e.message||'Не получилось')}YML.busy='';if(!YML.d)await ymlGet();ymlDraw();return r}
const ymlDay=t=>new Date(t).toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
const ymlRng=g=>g.from===g.to?dLong(g.from):`${dLong(g.from)} – ${dLong(g.to)}`;
const ymlMine=m=>m.g.find(g=>g.k===SCV.st);
/* письмо, в котором есть ещё не принятое расписание этой группы */
const ymlNew=m=>{const g=ymlMine(m);return g&&!g.done&&!g.old&&m.st!=='no'};
function ymlRow(m){const g=ymlMine(m),n=ymlNew(m);return `<li class="${n?'new':''}"><button type="button" data-yml="${m.id}"><b>${esc(m.subj||'Без темы')}</b><small>${ymlDay(m.at)}${g?` · ${g.n} ${pl(g.n,'пара','пары','пар')}, ${ymlRng(g)}`:m.img?' · расписание картинкой':''}${g&&g.done?' · в черновике':''}</small></button>${n?`<button type="button" class="btn btn-o btn-sm" data-yml="${m.id}">Посмотреть</button>`:''}</li>`}
function ymlHtml(){const d=YML.d;if(!ymlOn()||!d&&!YML.busy)return '';
 if(YML.busy==='link')return '<div class="yml-w"><b>Подключаю почту</b><p class="small muted">Читаю письма учебной части за три недели, это до полминуты.</p></div>';
 if(!d)return '';if(!d.ready)return '';
 if(!d.on)return `<div class="yml-w"><div><b>Расписание из почты</b><p class="small muted">Подключи ящик, куда пишет учебная часть. Пары, переносы и экзамены из писем придут сюда, останется проверить и опубликовать.</p></div><button type="button" class="btn btn-o btn-sm" data-ymlon>Подключить почту</button></div><p class="small muted">Войди под учебной почтой, не под личной. Читаются только письма учебной части, остальные сайт не открывает.</p>`;
 const L=d.list||[],nw=L.filter(ymlNew).reverse(),rest=L.filter(m=>!nw.includes(m));
 return `<div class="yml-w"><div><b>Письма учебной части</b><p class="small muted">${esc(d.mail)}${d.at?` · проверено ${ago(d.at).replace('сейчас на сайте','только что')}`:''}</p></div><div class="yml-a"><button type="button" class="btn btn-oo btn-sm" data-ymlsync ${YML.busy?'disabled':''}>${YML.busy==='sync'?'Проверяю…':'Проверить'}</button><button type="button" class="link small" data-ymloff>Отключить</button></div></div>
 ${d.err?`<p class="yml-e">${esc(d.err)}</p>`:''}
 ${nw.length?`<ul class="yml-l">${nw.map(ymlRow).join('')}</ul>`:`<p class="small muted">${L.length?'Новых изменений в расписании нет.':'За три недели писем от учебной части не было.'}</p>`}
 ${rest.length?`<details class="yml-o" ${YML.all?'open':''}><summary>Остальные письма: ${rest.length}</summary><ul class="yml-l">${rest.map(ymlRow).join('')}</ul></details>`:''}`}
const ymlCard=()=>{setTimeout(ymlLoad);const h=ymlHtml();return `<section class="card pad yml" id="yml" ${h?'':'hidden'}>${h}</section>`};
function ymlDraw(){const b=$('#yml');if(!b)return;const h=ymlHtml();b.hidden=!h;b.innerHTML=h}
const YML_K={add:'Добавится',chg:'Изменится',del:'Уберётся'};
function ymlDiff(ch){const by={};ch.forEach(x=>(by[x.d]=by[x.d]||[]).push(x));return Object.keys(by).sort().map(d=>`<h3>${WD_S[parseD(d).getDay()]}, ${dLong(d)}</h3><ul class="yml-d">${by[d].sort((a,b)=>a.time<b.time?-1:1).map(x=>`<li class="${x.k}"><span>${esc(x.time)}</span><div><b>${esc(x.t)}</b><small>${YML_K[x.k]}${x.k==='chg'?`: ${x.was?`${esc(x.was)} → `:''}${esc(x.now)}`:x.now?`: ${esc(x.now)}`:''}</small></div></li>`).join('')}</ul>`).join('')}
async function ymlOpen(id){const m=(YML.d.list||[]).find(x=>x.id===id);if(!m)return;const g=ymlMine(m),k=SCV.st;
 const sh=mnSheet(`<div class="yml-s"><h2>${esc(m.subj||'Без темы')}</h2><p class="small muted">${ymlDay(m.at)}${m.files.length?` · ${m.files.map(esc).join(', ')}`:''}</p>${m.text?`<p class="yml-t">${esc(m.text)}</p>`:''}<div id="ymlD">${g?'<div class="mo-sk"><i></i><i></i></div>':`<p class="sc2-info">${m.img?'Расписание в письме вставлено картинкой, прочитать его не получится. Открой письмо в почте и внеси пары руками.':m.g.length?`В письме нет расписания группы ${esc(k)}.`:'Таблицы с расписанием в письме нет.'}</p>`}</div></div>`);
 if(!g)return;let r;try{if(SCV.dirty)await scPush();r=await api('/api/ymail/diff',{id,key:k})}catch(e){$('#ymlD',sh).innerHTML=`<p class="sc2-info">${esc(e.message)}</p>`;return}
 const box=$('#ymlD',sh);if(!box)return;const n=r.ch.length;
 box.innerHTML=n?`${ymlDiff(r.ch)}<div class="yml-b"><button type="button" class="btn btn-o" data-ymlok>Добавить в черновик</button>${ymlNew(m)?'<button type="button" class="btn btn-oo" data-ymlno>Пропустить письмо</button>':''}</div><p class="small muted">Группа увидит изменения после «Опубликовать».</p>`:`<p class="sc2-info">${g.old?'Все даты из этого письма уже прошли.':'Всё из письма уже есть в расписании.'}</p>`;
 const ok=$('[data-ymlok]',box),no=$('[data-ymlno]',box);
 if(ok)ok.onclick=async()=>{ok.disabled=true;const a=await ymlDo('apply',{id,key:k});if(!a){ok.disabled=false;return}sh.close();const f=r.ch[0].d,w=Math.floor(Math.round((parseD(f)-schedMon(0))/864e5)/7);SCV.wk=Math.max(-8,Math.min(30,w));SCV.day=parseD(f).getDay()||1;await scBoot();toast('В черновике. Проверь и нажми «Опубликовать»')};
 if(no)no.onclick=()=>{sh.close();ymlDo('hide',{id})}}
document.addEventListener('click',async e=>{const t=e.target;let b;
 if(b=t.closest('[data-yml]')){ymlOpen(b.dataset.yml);return}
 if(b=t.closest('[data-ymlon]')){b.disabled=true;try{const r=await api('/api/ymail/start',{});store.set('mlBack',0);location.assign(r.url)}catch(x){b.disabled=false;toast(x.message)}return}
 if(t.closest('[data-ymlsync]')){ymlDo('sync',{},'sync');return}
 if(t.closest('[data-ymloff]')){if(yes('Отключить почту? Сайт забудет доступ и письма. Расписание останется.')){await ymlDo('off');toast('Почта отключена')}return}
 if(t.closest('.yml-o summary'))YML.all=!YML.all});
