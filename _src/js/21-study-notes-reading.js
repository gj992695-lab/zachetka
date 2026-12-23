/* ---------- длинный конспект: начало на странице предмета, целиком — отдельной страницей ---------- */
const NOTE_MAX=900;
function notePreview(html){const box=document.createElement('div');box.innerHTML=html;let len=0,imgs=0,cut=false;const keep=[];let root=box,wrap=[];
 while(root.children.length===1&&root.childNodes.length<=3&&root.firstElementChild.children.length>1){wrap.push(root.firstElementChild.cloneNode(false));root=root.firstElementChild}
 for(const n of [...root.childNodes]){const t=(n.textContent||'').length,im=n.querySelectorAll?n.querySelectorAll('img').length+(n.nodeName==='IMG'?1:0):0;
  if(keep.length&&(len+t>NOTE_MAX||imgs+im>1)){cut=true;break}keep.push(n);len+=t;imgs+=im}
 if(!cut)return null;const o=document.createElement('div');let tgt=o;wrap.forEach(w=>{tgt.appendChild(w);tgt=w});keep.forEach(n=>tgt.appendChild(n.cloneNode(true)));return{html:o.innerHTML,rest:Math.max(0,(box.textContent||'').length-len),imgs:box.querySelectorAll('img').length}}
const _topicView10=topicView;topicView=function(s,t,i,canNotes,canTr){let h=_topicView10(s,t,i,canNotes,canTr);if(!canNotes||!t.body)return h;const full=wShow(t.body),pv=notePreview(full);if(!pv)return h;
 const link=`<a class="btn btn-oo btn-sm note-more" href="/note/${s.id}?t=${encodeURIComponent(t.id)}">Читать конспект целиком →</a><span class="small muted">ещё ${plural(Math.ceil(pv.rest/1000)||1,'страница','страницы','страниц')} текста${pv.imgs?`, ${plural(pv.imgs,'фото','фото','фото')}`:''}</span>`;
 return h.replace(full,`<div class="note-pv">${pv.html}</div><div class="note-cta">${link}</div>`)};
/* название соседней темы: не длиннее 40 знаков, без обрыва слова */
function ntCut(t){return t.length<=40?t:t.slice(0,39).replace(/[\s,:;.]+\S*$/,'')+'…'}
async function noteData(s){const key='subject:'+s.id;if(WPG[key]&&WPG[key].data)return WPG[key].data;try{await wLoad(key);if(WPG[key]&&WPG[key].data)return WPG[key].data}catch{}if(s.vuc){await vucNotes();return{topics:VNOTES&&VNOTES[s.vid]||[]}}return subjDefault(s)}
R.note=(p,id)=>{const s=sById(id);if(!s)return R.notfound(p);const tid=p.t||'';
 const draw=async()=>{const box=$('#noteBox');if(!box)return;const d=await noteData(s),tops=d.topics||[],i=tops.findIndex(x=>String(x.id)===String(tid)),t=tops[i];
  const cn=s.vuc||has('notes');if(!t){box.innerHTML='<div class="card pad"><p class="muted">Такой темы нет: возможно, её переименовали. Вернись к списку тем.</p></div>';return}
  const pr=tops[i-1],nx=tops[i+1],rd=(S.read[s.id]||{})[t.id];document.title=`${t.title} — ${s.wTitle||s.name}`;$('#noteH').textContent=t.title;$('#noteN').textContent=`Тема ${i+1} из ${tops.length}${cn&&t.body?` · читать ${plural(Math.max(1,Math.round(wText(t.body).length/1100)),'минуту','минуты','минут')}`:''}`;
  box.innerHTML=`<div class="note-g"><aside class="note-toc" hidden></aside><article class="card pad note-full">${cn?(t.body?wShow(t.body):'<p class="muted">Конспект темы пока пустой.</p>'):lockNote('notes','Текст конспектов')}</article></div>
  <div class="note-foot">${cn&&S.auth?`<label class="rd"><input type="checkbox" data-wread="${s.id}|${t.id}" ${rd?'checked':''}><span>Прочитал</span></label>`:'<span></span>'}<span class="note-pn">${pr?`<a class="btn btn-oo btn-sm" href="/note/${s.id}?t=${encodeURIComponent(pr.id)}">← ${esc(ntCut(pr.title))}</a>`:''}${nx?`<a class="btn btn-o btn-sm" href="/note/${s.id}?t=${encodeURIComponent(nx.id)}">${esc(ntCut(nx.title))} →</a>`:''}</span></div>`;
  $$('.note-full img',box).forEach(im=>{im.loading='lazy'});noteToc(box)};
 return{title:`Конспект — ${s.wTitle||s.name}`,after:draw,html:`<div class="wrap note-pg"><nav class="crumbs small">${s.vuc?'<a href="/vuc">Военка</a>':'<a href="/subjects">Предметы</a>'} / <a href="/subject/${s.id}?tab=topics">${esc(s.wTitle||s.name)}</a></nav><div class="phead"><p class="small muted" id="noteN"></p><h1 tabindex="-1" id="noteH">Конспект</h1></div><div id="noteBox"><div class="card pad"><p class="muted">Загружаю конспект…</p></div></div></div>`}};
/* чек-лист к пятнице убран со страницы */

/* ---------- новая версия сайта: плашка «Обновить» вместо ожидания кеша ---------- */
(()=>{const V=window.__V||'';/* версия сборки: её пишет в страницу _src/pack.mjs */
 if(!V||location.hostname==='localhost'&&!/[?&]vtest/.test(location.search))return;let shown=false,busy=false,last=0;
 const show=()=>{if(shown)return;shown=true;const b=document.createElement('div');b.className='upd';b.setAttribute('role','status');b.innerHTML='<span>Сайт обновился</span><button type="button" class="btn btn-o btn-sm" id="updGo">Обновить</button><button type="button" class="ib" id="updX" aria-label="Позже">'+I.x+'</button>';document.body.appendChild(b)};
 const check=async()=>{if(busy||shown||document.visibilityState!=='visible'||Date.now()-last<55e3)return;busy=true;last=Date.now();try{const r=await fetch('/version.json?t='+Date.now(),{cache:'no-store'});if(r.ok){const j=await r.json();if(j&&j.v&&j.v!==V){if((+j.m||0)>(typeof APP_M!=='undefined'?APP_M:0))show();else verSoft()}}}catch{}busy=false};
 setInterval(check,60e3);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});setTimeout(check,8e3);
 document.addEventListener('click',async e=>{if(e.target.closest('#updX')){const b=$('.upd');b&&b.remove();return}if(!e.target.closest('#updGo'))return;e.target.closest('#updGo').disabled=true;try{await fetch(location.pathname+location.search,{cache:'reload'})}catch{}location.reload()})})();

/* ---------- доверие: всё менять можно после 5 принятых правок ---------- */
S.trust=store.get('trust',null);let TRUST_AT=0;
async function wTrustLoad(force){if(!wWho()||S.adminSess)return;if(!force&&Date.now()-TRUST_AT<60e3)return;TRUST_AT=Date.now();try{const r=await WB.myEdits();const t={t:!!r.trusted,n:r.approved||0,who:wWho()};const ch=JSON.stringify(t)!==JSON.stringify(S.trust);S.trust=t;store.set('trust',t);if(ch&&$('.wk-fab'))route()}catch{}}
function wTrusted(){return true} /* править может каждый: правки студентов идут на проверку администратору */
const wTrustN=()=>{const t=S.trust;return t&&t.who===wWho()?t.n:0};
const wLockFab=()=>`<button type="button" class="wk-fab lock" data-wlockfab>${I.lock}<span>Править всё · ${Math.min(wTrustN(),5)} из 5</span></button>`;
document.addEventListener('click',e=>{if(!e.target.closest('[data-wlockfab]'))return;const n=wTrustN();wsOv(`<h2>Править всю страницу можно после 5 принятых правок</h2><p>Сейчас принято: <b>${n} из 5</b>. Так страницы защищены от случайных и вредных правок: сначала администратор проверяет твои правки, потом ты меняешь всё сам.</p><p class="muted">Уже сейчас можно править темы конспекта: открой тему и нажми «Править тему». Каждая принятая правка приближает к полному доступу и приносит внутренние рубли.</p><a class="btn btn-o btn-sm" href="/contrib">Мои правки</a>`)});
R.needtrust=()=>({title:`Нужно 5 принятых правок — ${D.brand}`,html:`<div class="wrap" style="padding:40px 0 60px;max-width:720px"><h1 tabindex="-1">Сначала 5 принятых правок</h1><p>Добавлять предметы и преподавателей и менять страницы целиком можно после 5 правок, которые принял администратор. У тебя принято <b>${wTrustN()} из 5</b>.</p><p class="muted">Начни с конспектов: открой любую тему и нажми «Править тему».</p><p><a class="btn btn-o" href="/subjects">К предметам</a> <a class="btn btn-oo" href="/contrib">Мои правки</a></p></div>`});
{const _ns=R.newsubject,_nt=R.newteacher;R.newsubject=(...a)=>wCanEdit()&&!wTrusted()?R.needtrust():_ns(...a);R.newteacher=(...a)=>wCanEdit()&&!wTrusted()?R.needtrust():_nt(...a)}
document.addEventListener('click',e=>{if(e.target.closest('[data-weditall]')&&!wTrusted()){e.stopImmediatePropagation();e.preventDefault()}},true);
{const _r=route;route=function(){_r();wTrustLoad()}}
BOOT.then(()=>setTimeout(()=>wTrustLoad(true),1500));

/* ---------- правка одной темы прямо из конспекта ---------- */
const _topicView11=topicView;topicView=function(s,t,i,canNotes,canTr){const h=_topicView11(s,t,i,canNotes,canTr);if(!wCanEdit())return h;return h.replace('<div class="wk-tf">',`<div class="wk-tf"><a class="link note-ed" href="/note/${s.id}?t=${encodeURIComponent(t.id)}&edit=1">${PEN}<span>Править тему</span></a>`)};
const _RNote11=R.note;R.note=(p,id)=>{const v=_RNote11(p,id);const s=sById(id);if(!s||!v.after)return v;
 if(p.edit&&wCanEdit()){const tid=p.t||'';v.title=`Правка темы — ${s.wTitle||s.name}`;
  v.after=async()=>{const box=$('#noteBox');const key='subject:'+s.id;try{await wLoad(key)}catch{}const pg=WPG[key];if(s.vuc&&!VNOTES)await vucNotes();if(SNOTES[s.id])await snLoad(s.id);const orig=pg&&pg.data||subjDefault(s),tops=orig.topics||[],t=tops.find(x=>String(x.id)===String(tid));
   $('#noteN').textContent='Правка темы';$('#noteH').textContent=t?t.title:'Тема не найдена';if(!t){box.innerHTML='<div class="card pad"><p class="muted">Такой темы нет.</p></div>';return}
   box.innerHTML=`<form class="wk-form note-ef" id="noteF" novalidate><section class="card pad"><label class="fl">Название темы<input type="text" name="tt" value="${esc(t.title)}" maxlength="200"></label><span class="fl">Текст конспекта</span><p class="small muted">Меняй только нужный кусок: остальной текст останется как есть. <span class="t-m">Фото вставляется через Ctrl+V, перетаскиванием или скрепкой.</span><span class="t-t">Фото — скрепкой.</span></p>${teHtml('nbody',t.body||'','Текст темы')}</section><section class="card pad" id="noteQ"><h2>Задания тренажёра</h2><p class="small muted">Один ответ, несколько ответов, «соотнеси» или карточка как в Quizlet. Пустые задания не сохраняются.</p><div class="wk-qs"><div class="qRows">${(t.questions||[]).map(qR).join('')}</div><button type="button" class="btn btn-oo btn-sm" data-qadd>+ Добавить задание</button></div></section><div class="wk-savebar"><input type="text" name="summary" maxlength="200" placeholder="Что изменил? Можно не писать" aria-label="Описание правки"><a class="btn btn-oo btn-sm" href="/note/${s.id}?t=${encodeURIComponent(tid)}">Отмена</a><button class="btn btn-o btn-sm">Сохранить</button></div></form>`;
   const f=$('#noteF');if(!f)return;f.dataset.sid=s.id;f.dataset.tid=tid;if(p.q){const n=$('#noteQ');n&&n.scrollIntoView({block:'start'});if(!(t.questions||[]).length)$('#noteQ [data-qadd]').click()}};return v}
 const af=v.after;v.after=async()=>{await af();if(wCanEdit()&&$('#noteBox .note-full')&&!$('.note-edb')){$('#noteH').insertAdjacentHTML('afterend',`<a class="btn btn-oo btn-sm note-edb" href="/note/${s.id}?t=${encodeURIComponent(p.t||'')}&edit=1">${PEN}<span>Править конспект</span></a>`)}};return v};
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='noteF')return;e.preventDefault();const s=sById(f.dataset.sid),tid=f.dataset.tid,key='subject:'+s.id,pg=WPG[key],base=pg?pg.rev:0,orig=pg&&pg.data||subjDefault(s),d=JSON.parse(JSON.stringify(orig));
 const title=f.tt.value.trim(),body=teGet('nbody');if(!title){toast('Напиши название темы');f.tt.focus();return}const questions=trQRead($('#noteQ'),title);if(questions===null)return;
 d.topics=(d.topics||[]).map(t=>String(t.id)===String(tid)?{...t,title,body,questions}:t);if(JSON.stringify(d)===JSON.stringify(orig)){toast('Ничего не изменилось');LOC.hash=`/note/${s.id}?t=${encodeURIComponent(tid)}`;return}
 const btn=$('.wk-savebar .btn-o',f);btn.disabled=true;
 try{const r=await wSaveMerged(key,base,d,f.summary.value.trim()||`Тема «${title.slice(0,60)}»`,orig);if(!r){btn.disabled=false;return}toast(r.status==='published'?'Сохранено: правка уже в конспекте':'Правка отправлена администратору. Появится в конспекте после одобрения');await wLoad(key);await wRefreshCatalog();LOC.hash=`/note/${s.id}?t=${encodeURIComponent(tid)}`}catch(x){toast(x.message);btn.disabled=false}});

