/* ===== обновления сайта: мелкие подхватываются тихо при следующем переходе, плашка — только для крупных ===== */
var APP_M=2,VER_STALE=false;
function verSoft(){if(VER_STALE)return;VER_STALE=true;
 document.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname.startsWith('/api/')||(u.pathname===location.pathname&&u.search===location.search&&u.hash))return;if(document.querySelector('[contenteditable="true"]:focus,textarea:focus'))return;e.preventDefault();e.stopImmediatePropagation();location.assign(u.href)},true);
 addEventListener('popstate',()=>{location.reload()})}
/* админка: других администраторов меняет только главный, обычный админ видит их карточки без кнопок */
{const _ucA=userCard;userCard=function(u){let h=_ucA(u);if(!u.admin||admOwner())return h;
 h=h.replace(/<(button|input|select)(?![^>]*data-aunote)(?![^>]*class="au-note)/g,'<$1 disabled').replace('<article class="card pad au ','<article class="card pad au au-locked ');
 return h.replace('<dl class="ap-d au-d">','<p class="small muted au-lockp">Это администратор: тариф, деньги, блокировку и права меняет только главный администратор. Заметку оставить можно.</p><dl class="ap-d au-d">')}}
/* админка: удаление аккаунта — только главный администратор */
{const _ucD=userCard;userCard=function(u){const h=_ucD(u);if(!admOwner())return h;return h.replace('<button type="button" class="btn btn-oo btn-sm au-bad" data-aublock',`<button type="button" class="btn btn-oo btn-sm au-del" data-audel="${esc(u.login)}">Удалить аккаунт</button><button type="button" class="btn btn-oo btn-sm au-bad" data-aublock`)}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-audel]');if(!b)return;const L=b.dataset.audel;
 const v=askIn(`Удалить аккаунт ${L} навсегда?\n\nУдалятся: аккаунт, баланс, личные данные, переписки, подключение Moodle. Из общих проектов человек выйдет, проекты, где он один, удалятся. Вернуть будет нельзя.\n\nЧтобы подтвердить, введи логин: ${L}`);
 if(v===null)return;if(v.trim().toLowerCase()!==L.toLowerCase()){toast('Логин не совпал, аккаунт не удалён');return}
 b.disabled=true;try{const r=await api(`/api/admin/users/${encodeURIComponent(L)}/delete`,{confirm:v});ADM_U=(ADM_U||[]).filter(x=>x.login!==L);drawUsers();toast(`Аккаунт ${L} удалён${r.projects?`, проектов удалено: ${r.projects}`:''}`)}catch(x){toast(x.message);b.disabled=false}});


;/* ===================== расписание: выделение времени мышкой и быстрый выбор пары ===================== */
const SCQ={};
const scDur=m=>{const h=Math.floor(m/60),mm=m%60;return (h?h+' ч':'')+(h&&mm?' ':'')+(mm?mm+' мин':'')};
function scSelBox(col,s,e){let b=col.querySelector('.sc2-sel');if(!b){b=document.createElement('div');b.className='sc2-sel';b.innerHTML='<b></b><span></span>';col.appendChild(b)}const a=+$('.sc2-cal').dataset.a;b.style.top=((s-a)/60*SC_H)+'px';b.style.height=Math.max(14,(e-s)/60*SC_H-2)+'px';b.querySelector('b').textContent=`${tStr(s)}–${tStr(e)}`;b.querySelector('span').textContent=scDur(e-s);return b}
function scSelStart(d){scQClose();d.on='sel';d.st=Math.max(7*60,Math.min(22*60+45,Math.floor(scMinAt(d.col,d.y0)/15)*15));document.body.classList.add('sc2-selecting');scSelMove(d,d.y0)}
function scSelMove(d,y){const cur=Math.max(7*60,Math.min(23*60,Math.round(scMinAt(d.col,y)/15)*15));let a=Math.min(d.st,cur),b=Math.max(d.st,cur);if(b===d.st&&cur<=d.st)b=d.st+15;if(b-a<30){if(cur<d.st)a=b-30;else b=a+30}a=Math.max(7*60,a);b=Math.min(23*60,b);d.s=a;d.e=b;scSelBox(d.col,a,b)}
function scSelEnd(d){document.body.classList.remove('sc2-selecting');SCV.dragJustEnded=1;setTimeout(()=>SCV.dragJustEnded=0,250);scQOpen(d.col,d.s,d.e)}
function scQList(q){const ed=SCV.mode==='ed',g=ed?grpOf(SCV.st):myGrp(),sem=semNow(g),seen=new Set(),out=[];
 const add=(sub,top)=>{if(!sub||sub.vuc||seen.has(sub.name))return;seen.add(sub.name);out.push({t:sub.name,sid:sub.id,v:sub.req==='v',top})};
 (ed?SUBJECTS.filter(x=>(x.sems||[]).includes(sem)):myFav()).forEach(x=>add(x,1));
 const n=norm(q||'');if(n)SUBJECTS.forEach(x=>{if(qHit(x.name+' '+(x.alias||''),n))add(x,0)});
 return (n?out.filter(x=>qHit(x.t,n)):out).slice(0,12)}
function scQDraw(){const box=$('.sc2-qp');if(!box)return;const q=$('#scQs').value.trim(),L=scQList(q);
 $('#scQl').innerHTML=L.map(x=>`<button type="button" class="sc2-qi" data-scq="${esc(x.t)}" data-sid="${x.sid||''}" style="--c:${SC_COLORS[scHash(x.t)%(SC_COLORS.length-1)]}"><i></i><span>${esc(x.t)}</span>${x.v?'<em>по выбору</em>':''}</button>`).join('')
  +(q&&!L.some(x=>norm(x.t)===norm(q))?`<button type="button" class="sc2-qi own" data-scq="${esc(q)}" data-sid="" style="--c:${SC_COLORS[scHash(q)%(SC_COLORS.length-1)]}"><i></i><span>+ «${esc(q)}»</span><em>своя пара</em></button>`:'')
  +(!L.length&&!q?`<p class="small muted">${SCV.mode==='ed'?'Для этого семестра предметов нет — напиши название.':'В «Моих предметах» пусто — начни писать название.'}</p>`:'')}
function scQOpen(col,s,e){scQClose();const ds=col.dataset.ds,d=parseD(ds),sel=scSelBox(col,s,e);SCQ.col=col;SCQ.ds=ds;
 const box=document.createElement('div');box.className='sc2-qp';box.setAttribute('role','dialog');box.setAttribute('aria-label','Новая пара');
 box.innerHTML=`<div class="sc2-qh"><b>${WD_S[d.getDay()]}, ${d.getDate()} ${MON_S[d.getMonth()]}</b><button type="button" class="sc2-qx" data-scqx aria-label="Закрыть">×</button></div>
 <div class="sc2-qt"><input type="time" id="scQa" value="${tStr(s)}" step="300" aria-label="Начало"><span>—</span><input type="time" id="scQb" value="${tStr(e)}" step="300" aria-label="Конец"></div>
 <div class="sc2-qk" role="radiogroup" aria-label="Тип">${['Семинар','Лекция','Другое'].map((k,i)=>`<label><input type="radio" name="scqk" value="${k}" ${i===0?'checked':''}><span>${k}</span></label>`).join('')}</div>
 <div class="sc2-qr"><input id="scQroom" placeholder="Аудитория" maxlength="40" autocomplete="off"><label class="sc2-qw"><input type="checkbox" id="scQrep" checked><span>каждую неделю</span></label></div>
 <input id="scQs" class="sc2-qs" placeholder="Найти предмет или написать своё" autocomplete="off" maxlength="80">
 <div class="sc2-ql" id="scQl"></div>
 <button type="button" class="sc2-qm" data-scqmore>Подробнее: повтор, заметка, цвет →</button>`;
 document.body.appendChild(box);scQDraw();
 if(scMob())box.classList.add('mob');else scQPos();
 const t=()=>{const a=tMin($('#scQa').value),b=tMin($('#scQb').value);if(a&&b&&b>a){scSelBox(col,a,b);scQPos()}};$('#scQa').addEventListener('input',t);$('#scQb').addEventListener('input',t);
 $('#scQs').addEventListener('input',scQDraw);$('#scQs').addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();const f=$('#scQl .sc2-qi');if(f)f.click()}});
 if(!scMob())setTimeout(()=>{const i=$("#scQs");if(i)i.focus({preventScroll:true})},30)}
function scQClose(){const b=$('.sc2-qp');if(b)b.remove();$$('.sc2-sel').forEach(x=>x.remove());document.body.classList.remove('sc2-selecting')}
function scQVals(){const a=$('#scQa').value,b=$('#scQb').value;if(!a||!b||tMin(b)<=tMin(a)){toast('Конец пары должен быть позже начала');return null}return{a,b,kind:($('[name=scqk]:checked')||{}).value||'Семинар',room:$('#scQroom').value.trim(),rep:$('#scQrep').checked}}
document.addEventListener('click',e=>{
 const it=e.target.closest('[data-scq]');
 if(it){const v=scQVals();if(!v)return;const ds=SCQ.ds,ed=SCV.mode==='ed',t=it.dataset.scq,kind=it.querySelector('em')&&it.querySelector('em').textContent==='по выбору'?'Курс по выбору':v.kind;
  const r={id:wUid(),title:t,sid:it.dataset.sid||'',kind,room:v.room,day:parseD(ds).getDay(),time:v.a,end:v.b,note:'',color:'',...(v.rep?{from:semStart(),until:semEnd(ds),wk:''}:{date:ds}),...(ed?{who:'',sg:'',el:''}:{})};
  (ed?SCV.doc.items:(S.sched=S.sched||[])).push(r);scQClose();scChanged();toast(`${t}: ${v.rep?WD_S[r.day].toLowerCase()+' каждую неделю':parseD(ds).getDate()+' '+MON_S[parseD(ds).getMonth()]}, ${r.time}–${r.end}`);return}
 if(e.target.closest('[data-scqx]')){scQClose();return}
 if(e.target.closest('[data-scqmore]')){const v=scQVals();if(!v)return;const ds=SCQ.ds,q=$('#scQs').value.trim();scQClose();
  scModal({day:parseD(ds).getDay(),time:v.a,end:v.b,kind:SCV.mode==='ed'?v.kind:(v.kind==='Другое'?'Другое':v.kind),title:q,room:v.room,...(v.rep?{}:{date:ds})},{isNew:1,own:SCV.mode!=='ed'});return}
 const qp=$('.sc2-qp');if(qp&&!qp.contains(e.target)&&!SCV.dragJustEnded&&!e.target.closest('.sc2-col'))scQClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.sc2-qp'))scQClose()});
{const _d=scvDraw;scvDraw=function(){const b=$('.sc2-qp');if(b)b.remove();return _d.apply(this,arguments)}}

/* окошко пары держится рядом с выделением: при прокрутке и изменении окна едет вместе с ним */
function scQPos(){const box=$('.sc2-qp'),sel=$('.sc2-sel');if(!box||!sel||box.classList.contains('mob'))return;
 const r=sel.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight,W=document.documentElement.clientWidth,H=innerHeight,m=12;
 let x=r.right+m,side='r';if(x+w>W-m){x=r.left-w-m;side='l'}if(x<m){x=Math.min(Math.max(m,r.left),W-w-m);side='b'}
 let y=side==='b'?r.bottom+m:r.top;if(side==='b'&&y+h>H-m)y=r.top-h-m;y=Math.max(m,Math.min(y,H-h-m));
 box.style.left=Math.round(x)+'px';box.style.top=Math.round(y)+'px';box.dataset.side=side}
{let raf=0;const f=()=>{if(!$('.sc2-qp'))return;cancelAnimationFrame(raf);raf=requestAnimationFrame(scQPos)};addEventListener('scroll',f,{passive:true,capture:true});addEventListener('resize',f)}

;/* ===================== отзывы: автор — ник и аватар, клик открывает мини-профиль; анонимные отзывы ===================== */
function rvWho(r){if(r.anon)return `<span class="rv-anon"><i class="rv-ani" aria-hidden="true">${pi('anon')}</i>Аноним</span>${r.by?`<span class="small muted">${r.mine?'это ты, имя скрыто от других':'автор: @'+esc(r.by)+' (видно только админу)'}</span>`:''}`;
 const l=r.by,p=pfOf(l)||{};return `<button type="button" class="rv-who" data-pfpop="${esc(l)}" title="Профиль ${esc(pfName(l))}">${mpAva({...p,nick:pfName(l)},'t')}<b>${esc(pfName(l))}</b></button>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pfpop]');if(!b)return;e.preventDefault();const l=b.dataset.pfpop;
 if(!S.auth){toast('Войди на сайт, чтобы смотреть профили студентов');return}
 try{await pfFetch([l])}catch{}const p=pfOf(l);
 const me=S.myLogin&&l===S.myLogin,card=me?mpCard(S.prof):p?pfCard(l,p):`<div class="card pad pf-none">${mpAva({nick:l})}<div><h3>${esc(l)}</h3><p class="mp-sub">@${esc(l)}</p><p class="muted">Студент ещё не оформил профиль.</p></div></div>`;
 const o=wsOv(`${card}<div class="rv-popa">${me?`<a class="btn btn-o" href="/account?tab=prof" data-wsx>Оформить мой профиль</a>`:`<a class="btn btn-o" href="/chats?to=${encodeURIComponent(l)}" data-wsx>✉ Написать сообщение</a><a class="btn btn-g" href="/u/${encodeURIComponent(l)}" data-wsx>Открыть профиль</a>`}</div>`);o.classList.add('rv-pop')});

;/* добавление преподавателя в предмет: поиск по существующим вместо длинного списка */
function tAddDraw(){const i=$('#tAddQ'),L=$('#tAddL');if(!i||!L)return;const q=i.value.trim();if(!q){L.hidden=true;i.setAttribute('aria-expanded','false');return}
 const have=new Set($$('#tchips [data-tid]').map(x=>x.dataset.tid)),list=TEACH.filter(t=>qHit(t.name,q)).sort((a,b)=>a.name.localeCompare(b.name,'ru')).slice(0,8);
 L.innerHTML=list.length?list.map((t,k)=>`<button type="button" role="option" class="tsel-i${k?'':' on'}" data-tpick="${esc(t.id)}" ${have.has(String(t.id))?'disabled':''}><b>${esc(t.name)}</b>${have.has(String(t.id))?'<small>уже добавлен</small>':''}</button>`).join(''):`<p class="small muted tsel-e">Такого нет в списке — впиши ФИО в поле ниже</p>`;
 L.hidden=false;i.setAttribute('aria-expanded','true')}
function tAddPick(id){if(!$(`#tchips [data-tid="${id}"]`))$('#tchips').insertAdjacentHTML('beforeend',tChip(id));const i=$('#tAddQ');if(i){i.value='';i.focus()}tAddDraw()}
document.addEventListener('input',e=>{if(e.target.id==='tAddQ'){const n=$('#tNew');if(n&&!n.value)n.dataset.hint='';tAddDraw()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-tpick]');if(b){e.preventDefault();tAddPick(b.dataset.tpick);return}const L=$('#tAddL');if(L&&!L.hidden&&!e.target.closest('.tsel'))L.hidden=true});
document.addEventListener('keydown',e=>{if(e.target.id!=='tAddQ')return;const L=$('#tAddL');if(!L||L.hidden)return;const it=$$('.tsel-i:not([disabled])',L);if(!it.length)return;let k=it.findIndex(x=>x.classList.contains('on'));
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();k=(k+(e.key==='ArrowDown'?1:-1)+it.length)%it.length;it.forEach((x,j)=>x.classList.toggle('on',j===k));it[k].scrollIntoView({block:'nearest'})}
 else if(e.key==='Enter'){e.preventDefault();tAddPick((it[k]||it[0]).dataset.tpick)}else if(e.key==='Escape'){L.hidden=true}});

;/* разбалловка: зачёт — порог и (по желанию) минимум за зачётную работу; экзамен — баллы на каждую оценку */
function subjKind(s,d){const L=(d&&d.ctls&&typeof d.ctls==='object'&&Object.values(d.ctls).some(Boolean)?Object.values(d.ctls).join(' '):d&&typeof d.control==='string'&&d.control?d.control:(s?ctlAll(s):[]).join(' ')).toLowerCase();const exam=/экзам|дифф/.test(L),zach=/зач/.test(L.replace(/дифф[^,;]*зач[её]т/g,''));return{exam,zach}}
const bdN=v=>{const n=Math.round(+v);return n>=1&&n<=100?n:0};
function bdPassEd(s,d){return `<div id="bdPass" data-sid="${esc(s.id)}">${bdPassEd0(s,d)}</div>`}
function bdPassEd0(s,d){const k=subjKind(s,d),g=d.grades||{},num=(n,v,ph)=>`<input type="number" name="${n}" min="0" max="100" value="${v||''}" placeholder="${ph}">`;let h='';
 if(k.zach)h+=`<div class="bd-pe"><p class="fl-t"><b>Зачёт</b></p><div class="bd-pg"><label class="fl">Сколько баллов из 100 нужно для зачёта${num('pass',d.pass,'например, 50')}</label><label class="fl">Минимум за саму зачётную работу <small class="muted">можно не заполнять — тогда на странице не покажем</small>${num('minz',d.minZ,'например, 20')}</label></div></div>`;
 if(k.exam)h+=`<div class="bd-pe"><p class="fl-t"><b>Экзамен — сколько баллов из 100 на оценку</b></p><div class="bd-pg g3">${[['g5','Отлично (5) — от','например, 85'],['g4','Хорошо (4) — от','например, 70'],['g3','Удовлетворительно (3) — от','например, 50']].map(([n,l,ph])=>`<label class="fl">${l}${num(n,g[n.slice(1)]||(n==='g3'&&!k.zach?d.pass:''),ph)}</label>`).join('')}</div><label class="fl" style="max-width:340px">Минимум за сам экзамен <small class="muted">необязательно</small>${num('mine',d.minE,'например, 20')}</label></div>`;
 if(!k.exam&&!k.zach)h=`<label class="fl" style="max-width:300px">Порог: сколько баллов из 100 нужно, чтобы сдать${num('pass',d.pass,'например, 50')}</label>`;
 return h}
function bdPassSave(f,d){const v=n=>f[n]?bdN(f[n].value):0;
 if(f.pass)d.pass=v('pass');
 if(f.minz){const m=v('minz');if(m)d.minZ=m;else delete d.minZ}
 if(f.g3){const g={5:v('g5'),4:v('g4'),3:v('g3')};if(g[5]&&g[4]&&g[5]<=g[4]||g[4]&&g[3]&&g[4]<=g[3]||g[5]&&g[3]&&g[5]<=g[3]){d._err='Баллы на оценки должны расти: 3 < 4 < 5';return}
  if(g[5]||g[4]||g[3])d.grades=Object.fromEntries(Object.entries(g).filter(([,x])=>x));else delete d.grades;if(!f.pass&&g[3])d.pass=g[3];
  const m=v('mine');if(m)d.minE=m;else delete d.minE}}
function bdPassView(s,d){const k=subjKind(s,d),g=d.grades||{},out=[];
 if(k.exam&&(g[5]||g[4]||g[3]))out.push(`<div class="bd-gr"><span class="small muted">Оценка за экзамен по баллам</span><div>${[[5,'отлично'],[4,'хорошо'],[3,'удовл.']].filter(([n])=>g[n]).map(([n,l])=>`<span class="bd-g g${n}"><b>${n}</b>${l} — от ${g[n]}</span>`).join('')}</div>${d.minE?`<p class="small">За сам экзамен нужно минимум <b>${d.minE} баллов</b></p>`:''}</div>`);
 if(d.pass&&(k.zach||!k.exam||!(g[3])))out.push(`<p class="small" style="margin-top:8px">${k.zach?'Для зачёта':'Чтобы сдать,'} нужно набрать <b>${d.pass} из 100</b></p>`);
 if(k.zach&&d.minZ)out.push(`<p class="small">За саму зачётную работу — минимум <b>${d.minZ} баллов</b></p>`);
 return out.join('')}

document.addEventListener('change',e=>{const t=e.target;if(!(t.name==='control'||(t.name||'').startsWith('ctl_')||(t.name==='sem'&&t.closest('.wk-sems')))||!t.closest('form'))return;const box=$('#bdPass',t.closest('form'));if(!box)return;const s=byId(box.dataset.sid)||{id:box.dataset.sid},f=t.closest('form'),v=n=>f[n]?f[n].value:'';
 const all=$$('select[name^="ctl_"]',f).map(x=>x.value).filter(Boolean).join(' ');const d={control:f.control?f.control.value:all,pass:v('pass')||v('g3'),minZ:v('minz'),minE:v('mine'),grades:{5:v('g5'),4:v('g4'),3:v('g3')}};if(!d.control)d.control=(s.control||'');setTimeout(()=>{if(!f.control)d.control=$$('select[name^="ctl_"]',f).map(x=>x.value).filter(Boolean).join(' ')||s.control||'';box.innerHTML=bdPassEd0(s,d)},0)});

