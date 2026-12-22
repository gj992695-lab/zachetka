/* ===================== v20: тренажёр по темам — 4 вида заданий ===================== */
/* Виды: one — один правильный ответ; multi — несколько правильных; match — соотнести пары; card — карточка «вопрос → ответ» как в Quizlet.
   Старые вопросы без поля t считаются видом one. */
const TQ_T=[['one','Один ответ'],['multi','Несколько ответов'],['match','Соотнести'],['card','Карточка']];
const tqT=q=>q&&q.t&&TQ_T.some(x=>x[0]===q.t)?q.t:'one';
/* ---------- редактор ---------- */
let tqK=0;
function trQRow(q){q=q||{};const t=tqT(q),k=++tqK;let body='';
 if(t==='one'||t==='multi'){const o=(q.opts&&q.opts.length?q.opts:['','','','']).slice(0,8);while(o.length<2)o.push('');const A=t==='multi'?(Array.isArray(q.a)?q.a:[]):[+q.a];
  body=`<input type="text" name="qq" value="${esc(q.q||'')}" placeholder="Вопрос" aria-label="Вопрос"><p class="small muted tq-hint">${t==='multi'?'Отметь галочками все правильные варианты.':'Отметь кружком правильный вариант.'}</p><div class="wk-qo tq-opts">${o.map((x,i)=>tqOpt(t,k,i,x,q.q&&A.includes(i))).join('')}</div><button type="button" class="link" data-tqoadd>+ Вариант</button><input type="text" name="qw" value="${esc(q.why||'')}" placeholder="Почему так (разбор после ответа, можно не писать)" aria-label="Разбор">`}
 else if(t==='match'){const P=(q.pairs&&q.pairs.length?q.pairs:[['',''],['',''],['','']]).slice(0,10);
  body=`<input type="text" name="qq" value="${esc(q.q||'')}" placeholder="Задание, например: Соотнеси термин и определение" aria-label="Задание"><div class="tq-pairs">${P.map(p=>tqPair(p)).join('')}</div><button type="button" class="link" data-tqpadd>+ Пара</button>`}
 else body=`<label class="fl">Лицевая сторона<textarea name="qq" rows="2" placeholder="Термин или вопрос" aria-label="Лицевая сторона">${esc(q.q||'')}</textarea></label><label class="fl">Обратная сторона<textarea name="qb" rows="3" placeholder="Определение или ответ" aria-label="Обратная сторона">${esc(q.back||'')}</textarea></label>`;
 return `<div class="wk-q tq" data-qt="${t}" data-k="${k}"><div class="tq-h"><select class="f tq-sel" aria-label="Вид задания" data-tqtype>${TQ_T.map(([v,l])=>`<option value="${v}" ${v===t?'selected':''}>${l}</option>`).join('')}</select><button type="button" class="link wk-del" data-rmrow>Удалить</button></div>${body}</div>`}
const tqOpt=(t,k,i,x,on)=>`<label class="wk-opt"><input type="${t==='multi'?'checkbox':'radio'}" name="qa${k}" value="${i}" ${on?'checked':''} aria-label="Правильный ответ ${i+1}"><input type="text" name="qo" value="${esc(x||'')}" placeholder="Вариант ${i+1}" aria-label="Вариант ${i+1}"><button type="button" class="ib tq-ox" data-tqox aria-label="Убрать вариант">×</button></label>`;
const tqPair=p=>`<div class="tq-pair"><input type="text" name="pl" value="${esc(p[0]||'')}" placeholder="Слева: термин" aria-label="Левая часть"><span aria-hidden="true">↔</span><input type="text" name="pr" value="${esc(p[1]||'')}" placeholder="Справа: определение" aria-label="Правая часть"><button type="button" class="ib tq-ox" data-tqpx aria-label="Убрать пару">×</button></div>`;
/* читаем вопросы из формы; null — если нашли ошибку (уже показали тост) */
function trQRead(root,title){const out=[],bad=(r,msg)=>{if(window.__wSoft)return null;toast(msg);const d=r.closest('details');if(d)d.open=true;const i=r.querySelector('input[type=text],textarea');i&&i.focus();return null};
 for(const r of $$('.wk-q',root)){const t=r.dataset.qt||'one',q=($('[name=qq]',r)||{}).value||'';const qt=q.trim(),nm=`«${(qt||title||'без названия').slice(0,40)}»`;
  if(t==='one'||t==='multi'){const os=$$('.wk-opt',r).map(l=>({v:$('[name=qo]',l).value.trim(),c:$('input[name^=qa]',l).checked})).filter(o=>o.v||o.c),opts=os.map(o=>o.v),a=os.map((o,i)=>o.c?i:-1).filter(i=>i>=0),why=($('[name=qw]',r)||{}).value||'';
   if(!qt&&!opts.length)continue;if(!qt)return bad(r,'Напиши текст вопроса');if(opts.length<2||opts.some(x=>!x))return bad(r,`В вопросе ${nm} нужно минимум 2 варианта, пустых быть не должно`);
   if(!a.length)return bad(r,`Отметь правильный ответ в вопросе ${nm}`);if(t==='multi'){out.push({t:'multi',q:qt,opts,a,why:why.trim()})}else out.push({q:qt,opts,a:a[0],why:why.trim()});continue}
  if(t==='match'){const pairs=$$('.tq-pair',r).map(p=>[$('[name=pl]',p).value.trim(),$('[name=pr]',p).value.trim()]).filter(p=>p[0]||p[1]);if(!qt&&!pairs.length)continue;
   if(pairs.some(p=>!p[0]||!p[1]))return bad(r,`В задании ${nm} у каждой пары должны быть заполнены обе части`);if(pairs.length<2)return bad(r,`В задании ${nm} нужно минимум 2 пары`);
   out.push({t:'match',q:qt||'Соотнеси',pairs});continue}
  const back=(($('[name=qb]',r)||{}).value||'').trim();if(!qt&&!back)continue;if(!qt||!back)return bad(r,'У карточки должны быть заполнены обе стороны');out.push({t:'card',q:qt,back})}
 return out}
document.addEventListener('change',e=>{const s=e.target.closest('[data-tqtype]');if(!s)return;const r=s.closest('.wk-q'),q=(($('[name=qq]',r)||{}).value||'');r.outerHTML=trQRow({t:s.value,q});});
document.addEventListener('click',e=>{let b;
 if(b=e.target.closest('[data-tqoadd]')){const r=b.closest('.wk-q'),n=$$('.wk-opt',r).length;if(n>=8){toast('Не больше 8 вариантов');return}$('.tq-opts',r).insertAdjacentHTML('beforeend',tqOpt(r.dataset.qt,r.dataset.k,n,'',false));$$('.wk-opt',r)[n].querySelector('[name=qo]').focus();return}
 if(b=e.target.closest('[data-tqox]')){const r=b.closest('.wk-q');if($$('.wk-opt',r).length<=2){toast('Нужно минимум 2 варианта');return}b.closest('.wk-opt').remove();$$('.wk-opt',r).forEach((l,i)=>{$('input[name^=qa]',l).value=i});return}
 if(b=e.target.closest('[data-tqpadd]')){const r=b.closest('.wk-q');if($$('.tq-pair',r).length>=10){toast('Не больше 10 пар');return}$('.tq-pairs',r).insertAdjacentHTML('beforeend',tqPair(['','']));$$('.tq-pair',r).pop().querySelector('input').focus();return}
 if(b=e.target.closest('[data-tqpx]')){const r=b.closest('.wk-q');if($$('.tq-pair',r).length<=2){toast('Нужно минимум 2 пары');return}b.closest('.tq-pair').remove();return}
});
/* ---------- прохождение ---------- */
const TR={};
function trPrep(q){const t=tqT(q);if(t==='one'||t==='multi'){const o=q.opts.map((x,k)=>[x,k]).filter(x=>x[0]),sh=shuf(o),A=t==='multi'?q.a:[+q.a];return{t,q:q.q,opts:sh.map(x=>x[0]),a:sh.map((x,i)=>A.includes(x[1])?i:-1).filter(i=>i>=0),why:q.why||''}}
 if(t==='match'){const P=q.pairs.filter(p=>p[0]&&p[1]);return{t,q:q.q||'Соотнеси',L:P.map(p=>p[0]),R:shuf(P.map((p,i)=>[p[1],i]))}}
 return{t,q:q.q,back:q.back}}
function trStart(id,raw,done,title){const make=src=>shuf(src).map(trPrep);TR[id]={raw,make,qs:make(raw),i:0,ok:0,wrong:[],st:{},done,title};return trHtml(id)}
const trWrap=(id,h)=>`<div class="tr" data-tr="${id}">${h}</div>`;
function trHtml(id){const z=TR[id];if(!z)return '';const n=z.qs.length;
 if(z.i>=n){const p=n?Math.round(z.ok/n*100):0;return trWrap(id,`<div class="tr-res"><div class="tr-ring" style="--p:${p}"><b>${z.ok}</b><small>из ${n}</small></div><p class="tr-msg">${z.ok===n?'Без ошибок. Можно идти сдавать.':p>=70?'Хорошо. Повтори ошибки и пройди ещё раз.':'Стоит перечитать конспект и пройти ещё раз.'}</p>${z.wrong.length?`<div class="tr-wr"><b>Где ошибки</b>${z.wrong.map(w=>`<div class="tr-wi"><span>${esc(w.q.q)}</span><small>${trRight(w.q)}</small></div>`).join('')}</div>`:''}<div class="tr-btns">${z.wrong.length?'<button type="button" class="btn btn-o btn-sm" data-trgo="wrong">Повторить ошибки</button>':''}<button type="button" class="btn ${z.wrong.length?'btn-oo':'btn-o'} btn-sm" data-trgo="again">Пройти заново</button></div></div>`)}
 const q=z.qs[z.i],st=z.st,head=`<div class="tr-top"><span class="tag">${TQ_T.find(x=>x[0]===q.t)[1]}</span><span class="small muted">${z.i+1} из ${n} · верно ${z.ok}</span></div><div class="prog tr-p"><i style="width:${z.i/n*100}%"></i></div>`;
 let body='',foot='';
 if(q.t==='one'||q.t==='multi'){const multi=q.t==='multi',sel=st.sel||[];
  body=`<p class="tr-q">${esc(q.q)}</p>${multi?'<p class="small muted tr-sub">Выбери все правильные ответы</p>':''}<div class="tr-o" role="${multi?'group':'radiogroup'}">${q.opts.map((o,k)=>{const on=sel.includes(k),c=st.chk?(q.a.includes(k)?(on?'ok':'miss'):on?'bad':''):on?'sel':'';return `<button type="button" class="tr-b ${multi?'multi':''} ${c}" role="${multi?'checkbox':'radio'}" aria-checked="${on}" data-trpick="${k}" ${st.chk?'disabled':''}><i aria-hidden="true"></i><span>${esc(o)}</span></button>`}).join('')}</div>`;
  foot=st.chk?trVerdict(st.right,q.why):`<button type="button" class="btn btn-o btn-sm" data-trcheck ${sel.length?'':'disabled'}>Проверить</button>`}
 else if(q.t==='match'){const m=st.m||{},cols=['#E8743B','#3F8FD2','#4CA36B','#9B6BD3','#D4A21F','#D9547A','#2FA6A0','#8C6A4F','#5C6BC0','#7CB342'];const usedR=Object.values(m);
  body=`<p class="tr-q">${esc(q.q)}</p><p class="small muted tr-sub">Нажми слева, потом справа — получится пара. Нажми на пару ещё раз, чтобы разъединить.</p><div class="tr-m"><div class="tr-ml">${q.L.map((l,i)=>{const on=m[i]!=null,ok=st.chk&&on&&q.R[m[i]][1]===i;return `<button type="button" class="tr-mb ${st.selL===i?'sel':''} ${on?'on':''} ${st.chk?(ok?'ok':'bad'):''}" data-trl="${i}" ${on?`style="--c:${cols[i%10]}"`:''} ${st.chk?'disabled':''}>${on?`<em>${i+1}</em>`:''}<span>${esc(l)}</span></button>`}).join('')}</div><div class="tr-mr">${q.R.map((r,j)=>{const li=Object.keys(m).find(k=>m[k]===j);return `<button type="button" class="tr-mb ${li!=null?'on':''}" data-trr="${j}" ${li!=null?`style="--c:${cols[li%10]}"`:''} ${st.chk?'disabled':''}>${li!=null?`<em>${+li+1}</em>`:''}<span>${esc(r[0])}</span></button>`}).join('')}</div></div>${st.chk&&!st.right?`<div class="tr-fix"><b>Правильно:</b>${q.L.map((l,i)=>`<div>${esc(l)} — ${esc(q.R.find(r=>r[1]===i)[0])}</div>`).join('')}</div>`:''}`;
  foot=st.chk?trVerdict(st.right,''):`<button type="button" class="btn btn-o btn-sm" data-trcheck ${usedR.length===q.L.length?'':'disabled'}>Проверить</button>`}
 else{body=`<div class="tr-card ${st.flip?'flip':''}" data-trflip role="button" tabindex="0" aria-label="${st.flip?'Показать вопрос':'Перевернуть карточку'}"><div class="tr-cf"><small>Вопрос</small><p>${esc(q.q)}</p><span class="small muted">Нажми, чтобы перевернуть</span></div><div class="tr-cb"><small>Ответ</small><p>${esc(q.back).replace(/\n/g,'<br>')}</p></div></div>`;
  foot=st.flip?`<div class="tr-btns"><button type="button" class="btn btn-oo btn-sm" data-trknow="0">Ещё повторю</button><button type="button" class="btn btn-o btn-sm" data-trknow="1">Знаю</button></div>`:'<button type="button" class="btn btn-o btn-sm" data-trflip>Показать ответ</button>'}
 return trWrap(id,head+body+`<div class="tr-foot">${foot}</div>`)}
const trVerdict=(ok,why)=>`<div class="tr-why ${ok?'ok':'bad'}" role="status"><b>${ok?'Верно':'Неверно'}</b>${why?`<p>${esc(why)}</p>`:''}</div><button type="button" class="btn btn-o btn-sm" data-trnext>Дальше</button>`;
function trRight(q){if(q.t==='one'||q.t==='multi')return 'Правильно: '+q.a.map(i=>esc(q.opts[i])).join('; ');if(q.t==='match')return q.L.map((l,i)=>`${esc(l)} — ${esc(q.R.find(r=>r[1]===i)[0])}`).join('; ');return 'Ответ: '+esc(q.back)}
function trDraw(id,foc){const box=$(`[data-tr="${id}"]`);if(!box)return;box.outerHTML=trHtml(id);const nb=$(`[data-tr="${id}"]`);const f=nb&&nb.querySelector(foc||'[data-trnext],[data-trknow="1"],[data-trcheck]:not([disabled]),.tr-b,.tr-mb,[data-trflip]');f&&f.focus({preventScroll:true})}
function trNext(z,ok){if(ok)z.ok++;else z.wrong.push({q:z.qs[z.i]});z.i++;z.st={};if(z.i>=z.qs.length&&z.done)z.done(z)}
document.addEventListener('click',e=>{const box=e.target.closest('[data-tr]');if(!box)return;const id=box.dataset.tr,z=TR[id];if(!z)return;const q=z.qs[z.i],st=z.st;let b;
 if(b=e.target.closest('[data-trpick]')){const k=+b.dataset.trpick,sel=st.sel||[];st.sel=q.t==='multi'?(sel.includes(k)?sel.filter(x=>x!==k):[...sel,k]):[k];trDraw(id,`[data-trpick="${k}"]`);return}
 if(b=e.target.closest('[data-trl]')){const i=+b.dataset.trl;st.m=st.m||{};if(st.m[i]!=null){delete st.m[i];st.selL=null}else st.selL=st.selL===i?null:i;trDraw(id,`[data-trl="${i}"]`);return}
 if(b=e.target.closest('[data-trr]')){const j=+b.dataset.trr;st.m=st.m||{};const li=Object.keys(st.m).find(k=>st.m[k]===j);if(li!=null){delete st.m[li];trDraw(id,`[data-trr="${j}"]`);return}
  if(st.selL==null){const free=q.L.findIndex((_,i)=>st.m[i]==null);if(free<0)return;st.selL=free}st.m[st.selL]=j;st.selL=q.L.findIndex((_,i)=>st.m[i]==null);if(st.selL<0)st.selL=null;trDraw(id,`[data-trr="${j}"]`);return}
 if(e.target.closest('[data-trcheck]')){st.chk=true;if(q.t==='match')st.right=q.L.every((_,i)=>q.R[st.m[i]]&&q.R[st.m[i]][1]===i);else{const s=[...(st.sel||[])].sort(),a=[...q.a].sort();st.right=s.length===a.length&&s.every((x,i)=>x===a[i])}trDraw(id);return}
 if(e.target.closest('[data-trnext]')){trNext(z,st.right);trDraw(id);return}
 if(e.target.closest('[data-trflip]')){st.flip=!st.flip;trDraw(id,st.flip?'[data-trknow="1"]':'[data-trflip]');return}
 if(b=e.target.closest('[data-trknow]')){trNext(z,b.dataset.trknow==='1');trDraw(id);return}
 if(b=e.target.closest('[data-trgo]')){const src=b.dataset.trgo==='wrong'?z.wrong.map(w=>z.raw.find(r=>r.q===w.q.q)||null).filter(Boolean):z.raw;Object.assign(z,{qs:z.make(src),i:0,ok:0,wrong:[],st:{}});trDraw(id);return}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.tr-card[data-trflip]')){e.preventDefault();e.target.click()}});
/* ---------- запуск из темы и вкладка «Тренажёр» ---------- */
function trTopic(sid,tid,box){const pg=WPG[wKey('subject',sid)],d=(pg&&pg.data)||subjDefault(sById(sid)),t=(d.topics||[]).find(x=>x.id===tid);if(!t||!(t.questions||[]).length)return;
 box.innerHTML=trStart('w_'+sid+'_'+tid,t.questions,z=>{const Q=S.quiz[sid]||(S.quiz[sid]={});const o=Q[tid]||{best:0};Q[tid]={best:Math.max(o.best||0,z.ok),n:z.qs.length,last:z.ok,at:T0};saveK('quiz')},t.title);const f=box.querySelector('.tr-b,.tr-mb,[data-trflip]');f&&f.focus({preventScroll:true})}
function trTab(s,d){const tops=(d.topics||[]),withQ=tops.filter(t=>(t.questions||[]).length),all=withQ.reduce((a,t)=>a+t.questions.length,0),can=s.vuc||has('trainer');
 if(!can)return `<section class="card pad"><h2>Тренажёр</h2>${lockNote('trainer','Тренажёр по темам')}<p class="small muted">Вопросы с одним и несколькими ответами, задания «соотнеси» и карточки как в Quizlet.</p></section>`;
 const qz=S.quiz[s.id]||{};
 return `<section class="card pad"><div class="hh between"><h2>Тренажёр</h2>${spr('lat_read',LN,'corner')}</div>${withQ.length?`<p class="muted small">Выбери тему или пройди все вопросы курса подряд. Результат видишь только ты.</p><div class="tr-list">${withQ.map(t=>{const r=qz[t.id],kinds=[...new Set(t.questions.map(tqT))].map(k=>TQ_T.find(x=>x[0]===k)[1].toLowerCase());return `<div class="tr-li"><div><b>${esc(t.title)}</b><small class="muted">${plural(t.questions.length,'задание','задания','заданий')} · ${kinds.join(', ')}${r?` · лучший результат ${r.best} из ${r.n}`:''}</small></div><button type="button" class="btn btn-o btn-sm" data-trtopic="${s.id}|${t.id}">${r?'Ещё раз':'Начать'}</button><div class="tr-slot" id="trs-${t.id}"></div></div>`}).join('')}</div>${withQ.length>1?`<div class="tr-all"><button type="button" class="btn btn-oo btn-sm" data-trall="${s.id}">Все темы сразу · ${plural(all,'задание','задания','заданий')}</button><div class="tr-slot" id="trs-all"></div></div>`:''}`:`<p class="muted">Заданий пока нет.${wCanEdit()&&tops.length?' Добавь их к любой теме: вопрос с одним или несколькими ответами, «соотнеси» или карточку.':''}</p>`}
 ${wCanEdit()&&tops.length?`<details class="tr-add"><summary class="link">+ Добавить задания к теме</summary><div class="tr-addl">${tops.map(t=>`<a class="link" href="/note/${s.id}?t=${encodeURIComponent(t.id)}&edit=1&q=1">${esc(t.title)}</a>`).join('')}</div></details>`:''}</section>`}
document.addEventListener('click',e=>{let b;
 if(b=e.target.closest('[data-trtopic]')){const [sid,tid]=b.dataset.trtopic.split('|'),slot=$('#trs-'+tid);if(!slot)return;$$('.tr-slot').forEach(x=>{if(x!==slot)x.innerHTML=''});trTopic(sid,tid,slot);return}
 if(b=e.target.closest('[data-trall]')){const sid=b.dataset.trall,pg=WPG[wKey('subject',sid)],d=(pg&&pg.data)||subjDefault(sById(sid)),slot=$('#trs-all');$$('.tr-slot').forEach(x=>{if(x!==slot)x.innerHTML=''});slot.innerHTML=trStart('w_'+sid+'_all',(d.topics||[]).flatMap(t=>t.questions||[]),null);return}
});

window.addEventListener('popstate',LOC.pop);shell();route();

/* (см. CSS .dark-cat) */
/* Пиксель-арт читается, только если каждый пиксель спрайта = целое число экранных пикселей (1x, 2x, 3x) и не меньше 1x.
   Маленькие чиби (до 120px исходника) приводим к ближайшему целому масштабу. */
function pxSnap(){document.querySelectorAll('img.px').forEach(i=>{const go=()=>{if(!i.naturalHeight||i.naturalHeight>120)return;i.style.height='';i.style.width='';i.style.maxWidth='';i.style.maxHeight='';const h=i.getBoundingClientRect().height;if(!h)return;const r=h/i.naturalHeight;let k=Math.max(1,Math.floor(r)+(r%1>=.3?1:0));const box=i.closest('.tc-art');if(box){const bh=box.clientHeight-8,bw=box.clientWidth-8;k=Math.max(1,Math.min(k,Math.floor(bh/i.naturalHeight),Math.floor(bw/i.naturalWidth)))}i.style.height=i.naturalHeight*k+'px';i.style.width=i.naturalWidth*k+'px';i.style.maxWidth='none';i.style.maxHeight='none'};i.complete?go():i.addEventListener('load',go,{once:true})})}
(()=>{let t=0;const run=()=>{cancelAnimationFrame(t);t=requestAnimationFrame(pxSnap)};new MutationObserver(run).observe(document.body,{childList:true,subtree:true});addEventListener('resize',run);addEventListener('load',run)})();

document.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;const h=a.getAttribute('href');if(!h.startsWith('/')||h.startsWith('//')||/^\/(img|fonts)\//.test(h)||/\.[a-z0-9]{2,4}$/i.test(h.split('?')[0]))return;e.preventDefault();LOC.hash=h});
;
