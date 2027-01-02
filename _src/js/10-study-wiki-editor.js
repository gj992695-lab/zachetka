/* ===================== ВИКИ: редактор, хранилище, личные данные, уровни сложности ===================== */

/* ---------- безопасный HTML: только разметка редактора ---------- */
const W_TAGS={SUP:'sup',SUB:'sub',B:'b',STRONG:'b',I:'i',EM:'i',U:'u',S:'s',STRIKE:'s',DEL:'s',CODE:'code',PRE:'pre',A:'a',SPAN:'span',BLOCKQUOTE:'blockquote',BR:'br',P:'p',DIV:'div',UL:'ul',OL:'ol',LI:'li',IMG:'img',H1:'h3',H2:'h3',H3:'h3',H4:'h4',H5:'h4',TABLE:'table',THEAD:'thead',TBODY:'tbody',TR:'tr',TD:'td',TH:'th'};
const okUrl=u=>/^(https:\/\/|http:\/\/127\.0\.0\.1|\/api\/files\/|\/img\/|mailto:)/i.test(u)||/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(u);
function wClean(html){const tpl=document.createElement('template');tpl.innerHTML=String(html||'');
 const walk=(n,out)=>{for(const c of [...n.childNodes]){if(c.nodeType===3){out.append(document.createTextNode(c.textContent));continue}if(c.nodeType!==1)continue;const t=W_TAGS[c.tagName];
  if(!t){walk(c,out);continue}
  const e=document.createElement(t);
  if(t==='a'){const h=c.getAttribute('href')||'';if(!okUrl(h)){walk(c,out);continue}e.setAttribute('href',h);e.setAttribute('target','_blank');e.setAttribute('rel','noopener nofollow');if(c.classList.contains('att')){e.className='att';e.setAttribute('download','')}}
  if(t==='img'){const sr=c.getAttribute('src')||'';if(!okUrl(sr))continue;e.setAttribute('src',sr);e.setAttribute('alt',(c.getAttribute('alt')||'').slice(0,120));e.setAttribute('loading','lazy')}
  if(t==='span'&&c.classList.contains('fx')&&c.dataset.f){const f=c.dataset.f.slice(0,2000);e.className='fx';e.setAttribute('data-f',f);if(c.dataset.b==='1')e.setAttribute('data-b','1');let p='';try{p=fxPlain(fxParse(f))}catch{p=f}e.textContent=p||f;out.append(e);continue}
  if(t==='span'){if(!c.classList.contains('spoiler')){walk(c,out);continue}e.className='spoiler'}
  if(t!=='br'&&t!=='img')walk(c,e);out.append(e)}};
 const box=document.createElement('div');walk(tpl.content,box);return box.innerHTML.replace(/(<br>\s*){3,}/g,'<br><br>').trim()}
const fxShow=h=>fxPut(fxAuto(h));
const wText=html=>{const d=document.createElement('div');d.innerHTML=html||'';return d.textContent.replace(/\s+/g,' ').trim()};
const wShow=html=>html?`<div class="wtx">${wTab(wEmo(fxShow(wClean(html))))}</div>`:'';
/* таблицы при показе: на всю ширину, подписи колонок для телефона, сетки по центру. Сам текст страницы не меняется */
function wTab(h){if(!/<table/i.test(h))return h;const b=document.createElement('div');b.innerHTML=h;b.querySelectorAll('table').forEach(t=>{if(t.parentElement.closest('table'))return;const R=[...t.rows],n=Math.max(0,...R.map(r=>r.cells.length)),hd=t.tHead&&t.tHead.rows[0],T=c=>c.textContent.replace(/\s+/g,' ').trim();
 if(hd&&[...hd.cells].every(c=>!T(c)))hd.remove();const H=hd&&t.tHead.rows[0]?[...hd.cells].map(T):[],B=R.filter(r=>r!==hd),C=B.flatMap(r=>[...r.cells].slice(1).map(T)),long=C.filter(x=>x.length>16).length;
 if(n>=3&&C.length&&C.every(x=>x.length<=6))t.classList.add('tb-mx');else if(n>=3&&H.length&&long>C.length*.3){t.classList.add('tb-st');B.forEach(r=>[...r.cells].forEach((c,i)=>{if(H[i])c.dataset.l=H[i];if(!T(c)&&!c.querySelector('img'))c.classList.add('emp')}))}
 if(B.length&&B.every(r=>r.cells[0]&&T(r.cells[0]).length<=24))t.classList.add('tb-f');const w=document.createElement('div');w.className='tw';t.replaceWith(w);w.append(t)});return b.innerHTML}
/* эмодзи в конспектах показываем пиксельными значками сайта; сам текст страницы не меняется */
const EMO={'📎':'','❗':'excl','‼':'excl','✅':'ok','✔':'ok','✓':'ok','☑':'box','❌':'no','✖':'no','⚠':'warn','📌':'pin','💡':'bulb','⭐':'star','★':'star','🔗':'nb_link','🔥':'star','👍':'ylike','📝':'nb_note','📅':'c_sched','⏰':'c_dl','🎖':'mil'};
const EMO_RE=/(<[^>]*>)|([\u{1F4CE}\u{1F4CC}\u{1F4A1}\u{1F517}\u{1F525}\u{1F44D}\u{1F4DD}\u{1F4C5}\u{1F396}\u2757\u203C\u2705\u2714\u2713\u2611\u274C\u2716\u26A0\u2B50\u2605\u23F0]\uFE0F? ?)/gu;
function wEmo(h){return String(h).replace(EMO_RE,(m,tag,e)=>{if(tag)return tag;const n=EMO[[...e][0]];return n===undefined?m:n?pi(n,'e-'+n)+' ':''})}

/* ---------- редактор как в Telegram: выделил текст — появилась панель ---------- */
/* пиксельная иконка в строке текста: вместо эмодзи */
function pi(n,cl=''){return pxi(n,'pi '+cl)}
/* кнопки редактора: сначала то, что нужно в конспекте, редкое — под «Ещё» */
const teI=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const TE_I={ul:teI('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),ol:teI('<path d="M10 6h10M10 12h10M10 18h10M4 4.5l1.5-.7V9M3.8 14.4c.3-1.3 2.6-1.2 2.4.2-.1.8-1.4 1.6-2.4 2.9h2.6"/>'),table:teI('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M9 5v14M15 5v14"/>'),link:teI('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'),img:teI('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M4 18l5-5 4 4 3-3 4 4"/>'),quote:teI('<path d="M5 5v14M10 8h9M10 12h9M10 16h6"/>'),undo:teI('<path d="M8 5L4 9l4 4M4 9h10a6 6 0 010 12h-3"/>'),redo:teI('<path d="M16 5l4 4-4 4M20 9H10a6 6 0 000 12h3"/>'),more:teI('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>')};
const TE_BTNS=[['b','<b>Ж</b>','Жирный','Ctrl+B'],['i','<i>К</i>','Курсив','Ctrl+I'],['u','<u>Ч</u>','Подчёркнутый','Ctrl+U'],['link',TE_I.link,'Ссылка','Ctrl+K']];
const TE_MORE=[['quote','Врезка'],['s','Зачеркнуть'],['fxall','Оформить формулы в тексте'],['code','Код'],['spoiler','Скрыть под спойлер'],['clear','Убрать оформление']];
const teB=(k,h,t,kk)=>`<button type="button" class="te-b" data-tef="${k}" title="${t}${kk?' ('+kk+')':''}" aria-label="${t}">${h}</button>`,TE_SP='<span class="te-sp" aria-hidden="true"></span>';
function teHtml(id,html,ph){return `<div class="te" data-te="${id}"><div class="te-bar" role="toolbar" aria-label="Форматирование"><span class="te-seg">${teB('h3','Заголовок','Заголовок раздела')}${teB('h4','Подзаголовок','Подзаголовок')}${teB('p','Текст','Обычный текст')}</span>${TE_SP}${TE_BTNS.map(b=>teB(...b)).join('')}${TE_SP}${teB('ul',TE_I.ul,'Список')}${teB('ol',TE_I.ol,'Нумерованный список')}${teB('table',TE_I.table,'Таблица')}${teB('fx','<i class="te-fx">ƒ</i><span class="te-fxt">Формула</span>','Формула')}<label class="te-b te-att" title="Вставить фото или файл">${TE_I.img}<input type="file" multiple class="vh" data-teatt="${id}" aria-label="Вставить фото или файл"></label>${TE_SP}${teB('undo',TE_I.undo,'Отменить','Ctrl+Z')}${teB('redo',TE_I.redo,'Вернуть','Ctrl+Y')}<details class="te-more"><summary class="te-b" title="Ещё" aria-label="Ещё">${TE_I.more}</summary><div>${TE_MORE.map(b=>`<button type="button" data-tef="${b[0]}">${b[1]}</button>`).join('')}</div></details></div><div class="te-tb" hidden><span>Таблица</span><button type="button" data-tef="r+">+ Строка</button><button type="button" data-tef="c+">+ Столбец</button><button type="button" data-tef="r-">− Строка</button><button type="button" data-tef="c-">− Столбец</button><button type="button" data-tef="t-" class="wk-del">Удалить</button></div><div class="te-ed" contenteditable="true" role="textbox" aria-multiline="true" data-teed="${id}" data-ph="${esc(ph||'Начни писать')}">${fxPut(wClean(html),1)}</div></div>`}
/* таблица, в которой стоит курсор */
const teCell=()=>{const n=getSelection().anchorNode,c=n&&(n.nodeType===1?n:n.parentElement).closest('td,th');return c&&c.closest('.te-ed')?c:null};
function teTable(f){const c=teCell();if(!c)return;const tr=c.parentElement,t=c.closest('table'),k=c.cellIndex,R=[...t.rows],cell=h=>{const x=document.createElement(h?'th':'td');x.innerHTML='<br>';return x};
 if(f==='r+'){const n=document.createElement('tr');for(let i=0;i<tr.cells.length;i++)n.append(cell());const h=t.tHead&&t.tHead.contains(tr);h?(t.tBodies[0]||t.createTBody()).prepend(n):tr.after(n)}
 else if(f==='c+')R.forEach(r=>{const a=r.cells[k]||r.lastElementChild;a.after(cell(a.tagName==='TH'))});
 else if(f==='r-'){if(R.length<2)t.remove();else tr.remove()}else if(f==='c-'){if(tr.cells.length<2)t.remove();else R.forEach(r=>r.cells[k]&&r.cells[k].remove())}else t.remove();teState()}
/* подсвечиваем, что включено под курсором, и показываем кнопки таблицы */
function teState(){const n=getSelection().anchorNode,el=n&&(n.nodeType===1?n:n.parentElement),ed=el&&el.closest('.te-ed');if(!ed)return;const box=ed.closest('.te'),on=k=>{try{return document.queryCommandState(k)}catch{return false}},h=el.closest('h3,h4'),inE=x=>x&&ed.contains(x);
 const st={b:on('bold')&&!inE(h),i:on('italic'),u:on('underline'),ul:on('insertUnorderedList'),ol:on('insertOrderedList'),h3:inE(h)&&h.tagName==='H3',h4:inE(h)&&h.tagName==='H4',p:!inE(h)};$$('.te-bar [data-tef]',box).forEach(b=>{if(b.dataset.tef in st)b.classList.toggle('on',!!st[b.dataset.tef])});$('.te-tb',box).hidden=!inE(el.closest('td,th'))}
document.addEventListener('selectionchange',()=>{clearTimeout(teState.t);teState.t=setTimeout(teState,70)});
document.addEventListener('mousedown',e=>{if(e.target.closest('.te-tb button,.te-more button,.te-more summary'))e.preventDefault();$$('.te-more[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
const teGet=id=>{const e=$(`[data-teed="${id}"]`,window.__teRoot||document);return e?wClean(e.innerHTML):''};
function teWrap(tag,cls){const sel=getSelection();if(!sel.rangeCount||sel.isCollapsed)return;const r=sel.getRangeAt(0);const w=document.createElement(tag);if(cls)w.className=cls;w.append(r.extractContents());r.insertNode(w);sel.removeAllRanges();const nr=document.createRange();nr.selectNodeContents(w);sel.addRange(nr)}
function teFmt(f,ed){if(f==='fx')return teFx(ed);ed.focus();if(f==='fxall')return teFxAll(ed);
 if(/^[rct][+-]$/.test(f))return teTable(f);if(f==='undo'||f==='redo')return document.execCommand(f);if(f==='ul'||f==='ol'){document.execCommand(f==='ul'?'insertUnorderedList':'insertOrderedList');return teState()}
 if(f==='h3'||f==='h4'||f==='p'){const c=getSelection().anchorNode,h=c&&(c.nodeType===1?c:c.parentElement).closest(f==='p'?'x':f);document.execCommand('formatBlock',false,h&&ed.contains(h)?'p':f);return teState()}
 if(f==='table'){if(teCell()){toast('Курсор уже в таблице: добавь строку или столбец');return}document.execCommand('insertHTML',false,'<table><thead><tr><th>Столбец 1</th><th>Столбец 2</th><th>Столбец 3</th></tr></thead><tbody>'+'<tr><td><br></td><td><br></td><td><br></td></tr>'.repeat(2)+'</tbody></table><p><br></p>');return}
 if(f==='b')document.execCommand('bold');else if(f==='i')document.execCommand('italic');else if(f==='u')document.execCommand('underline');else if(f==='s')document.execCommand('strikeThrough');
 else if(f==='code')teWrap('code');else if(f==='spoiler')teWrap('span','spoiler');else if(f==='quote')document.execCommand('formatBlock',false,'blockquote');
 else if(f==='link'){const u=askIn('Ссылка (https://…)','https://');if(u&&okUrl(u.trim()))document.execCommand('createLink',false,u.trim());else if(u)toast('Нужна ссылка, которая начинается с https://')}
 else if(f==='clear'){document.execCommand('removeFormat');const sel=getSelection();if(sel.rangeCount){const t=sel.toString();if(t)document.execCommand('insertText',false,t)}}}
let teFloat=null;
function teShowFloat(){const sel=getSelection();const ed=sel.anchorNode&&(sel.anchorNode.nodeType===1?sel.anchorNode:sel.anchorNode.parentElement)?.closest('.te-ed');
 if(!ed||sel.isCollapsed){if(teFloat){teFloat.hidden=true;teFloat.style.display='none'}return}
 if(!teFloat){teFloat=document.createElement('div');teFloat.className='te-float';teFloat.setAttribute('role','toolbar');teFloat.innerHTML=TE_BTNS.map(b=>`<button type="button" class="te-b" data-tef="${b[0]}" title="${b[2]}" aria-label="${b[2]}">${b[1]}</button>`).join('');document.body.append(teFloat);teFloat.addEventListener('mousedown',e=>e.preventDefault())}
 const r=sel.getRangeAt(0).getBoundingClientRect();teFloat.hidden=false;teFloat.dataset.for=ed.dataset.teed;teFloat.style.display='flex';teFloat.style.top=Math.max(8,(r.top<120?r.bottom+8:r.top-48)+scrollY)+'px';teFloat.style.left=Math.max(8,Math.min(innerWidth-190,r.left+scrollX+r.width/2-85))+'px'}
const teFloatSoon=()=>{clearTimeout(teShowFloat.t);teShowFloat.t=setTimeout(teShowFloat,60)};['selectionchange','mouseup','keyup','touchend'].forEach(ev=>document.addEventListener(ev,teFloatSoon));
document.addEventListener('mousedown',e=>{if(e.target.closest('.te-bar button.te-b'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-tef]');if(!b)return;const fl=b.closest('.te-float'),id=fl?fl.dataset.for:b.closest('.te').dataset.te,ed=$(`[data-teed="${id}"]`);const mo=b.closest('.te-more');if(mo)mo.open=false;if(ed)teFmt(b.dataset.tef,ed)});
document.addEventListener('keydown',e=>{const ed=e.target.closest&&e.target.closest('.te-ed');if(!ed||!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase(),sh=e.shiftKey;
 const m=!sh&&k==='b'?'b':!sh&&k==='i'?'i':!sh&&k==='u'?'u':sh&&(k==='x'||k==='ч')?'s':sh&&(k==='m'||k==='ь')?'code':sh&&(k==='p'||k==='з')?'spoiler':sh&&(k==='.'||k==='>'||k==='ю')?'quote':!sh&&(k==='k'||k==='л')?'link':'';
 if(m){e.preventDefault();teFmt(m,ed)}});
document.addEventListener('paste',e=>{const ed=e.target.closest&&e.target.closest('.te-ed');if(!ed)return;const files=[...(e.clipboardData.files||[])];e.preventDefault();
 if(files.length){teUpload(files,ed);return}const h=e.clipboardData.getData('text/html'),t=e.clipboardData.getData('text/plain');
 if(h)document.execCommand('insertHTML',false,wClean(h));else document.execCommand('insertText',false,t)});
document.addEventListener('drop',e=>{const ed=e.target.closest&&e.target.closest('.te-ed');if(!ed||!e.dataTransfer.files.length)return;e.preventDefault();teUpload([...e.dataTransfer.files],ed)});
document.addEventListener('change',e=>{const id=e.target.dataset&&e.target.dataset.teatt;if(!id)return;const ed=$(`[data-teed="${id}"]`);teUpload([...e.target.files],ed);e.target.value=''});
document.addEventListener('click',e=>{const sp=e.target.closest('.wtx .spoiler');if(sp)sp.classList.toggle('open')});
const fmtSize=b=>b>1048576?(b/1048576).toFixed(1).replace('.',',')+' МБ':Math.max(1,Math.round(b/1024))+' КБ';
async function teUpload(files,ed){for(const f of files){if(f.size>10*1048576){toast(`«${f.name}» больше 10 МБ`);continue}
 try{const r=await WB.upload(f);ed.focus();
  const html=r.mime.startsWith('image/')?`<img loading="lazy" decoding="async" src="${r.url}" alt="${esc(r.name)}"><br>`:`<a class="att" href="${r.url}">${esc(r.name)} · ${fmtSize(r.size)}</a>&nbsp;`;
  document.execCommand('insertHTML',false,html)}catch(x){toast(x.message||'Не удалось загрузить файл')}}}

/* ---------- кто я ---------- */
const admName=()=>store.get('admName','')||'RedeYat';
const wWho=()=>S.adminSess?admName():(S.auth&&S.myLogin)?S.myLogin:S.auth?'demo':'';
const wCanEdit=()=>!!wWho();

/* ---------- хранилище: сервер, а без него — браузер (демо) ---------- */
const LW={g:k=>store.get('w_'+k,null),s:(k,v)=>store.set('w_'+k,v)};
const lwPages=()=>LW.g('pages')||{},lwRevs=()=>LW.g('revs')||{},lwEdits=()=>LW.g('edits')||[],lwRev=()=>LW.g('reviews')||[],lwTrust=()=>LW.g('trust')||{};
function lwPublish(key,data,by,summary){const P=lwPages(),V=lwRevs(),cur=P[key],rev=(cur?cur.rev:0)+1,at=Date.now();P[key]={rev,data,at,by};(V[key]=V[key]||[]).push({rev,data,at,by,summary});LW.s('pages',P);LW.s('revs',V);return rev}
const lwTrusted=l=>l==='RedeYat';
function lwRatings(){const agg={};lwRev().forEach(r=>{const a=agg[r.target]||(agg[r.target]={n:0,sum:{},cnt:{}});a.n++;for(const k in r.r){a.sum[k]=(a.sum[k]||0)+r.r[k];a.cnt[k]=(a.cnt[k]||0)+1}});for(const t in agg){const a=agg[t];a.avg={};for(const k in a.sum)a.avg[k]=Math.round(a.sum[k]/a.cnt[k]*100)/100;delete a.sum;delete a.cnt}return agg}
const wSummary=(k,d)=>k.startsWith('subject:')?{title:d.title||'',...(typeof d.cover==='string'&&d.cover?{cover:d.cover}:{}),...(typeof d.control==='string'?{control:d.control}:{}),...(d.ctls&&typeof d.ctls==='object'?{ctls:d.ctls}:{}),sems:Array.isArray(d.sems)?d.sems:null,teachers:d.teachers||[],tnames:d.tnames||{},breakdown:d.breakdown||[],pass:d.pass||0,topics:(d.topics||[]).map(t=>t.title),q:(d.topics||[]).reduce((a,t)=>a+(t.questions||[]).length,0),mats:(d.materials||[]).length}:{name:d.name||'',role:d.role||'',newbie:!!d.newbie,...(d.tag?{tag:d.tag}:{}),...(d.resp?{resp:true}:{}),...(d.isNew?{isNew:true}:{}),...(d.dept?{dept:d.dept}:{}),...(typeof d.photo==='string'?{photo:d.photo}:{})};
const useApi=async()=>{await API_READY;return API_ON&&!!(window.API_H&&API_H.wiki)};
const wJ = x => JSON.stringify(x === undefined ? null : x);
function wMergeList(b, c, m) {
  b = b || []; c = c || []; m = m || [];
  const id = x => x && x.id, bm = new Map(b.map(x => [id(x), x])), mm = new Map(m.map(x => [id(x), x])), cm = new Map(c.map(x => [id(x), x]));
  let conflict = false; const out = [];
  for (const x of c) {
    const k = id(x), inB = bm.has(k), inM = mm.has(k);
    if (inB && !inM) { if (wJ(bm.get(k)) !== wJ(x)) conflict = true; continue; }          // автор удалил
    if (inB && inM && wJ(mm.get(k)) !== wJ(bm.get(k))) { if (wJ(x) !== wJ(bm.get(k)) && wJ(x) !== wJ(mm.get(k))) conflict = true; out.push(mm.get(k)); continue; }
    out.push(x);
  }
  for (const x of m) if (!bm.has(id(x)) && !cm.has(id(x))) { const i = m.indexOf(x); out.splice(Math.min(i, out.length), 0, x); } // новые от автора
  return { v: out, conflict };
}
function wMerge3(b, c, m) {
  b = b || {}; c = c || {}; m = m || {};
  const out = { ...c }; let conflict = false;
  for (const k of new Set([...Object.keys(m), ...Object.keys(b)])) {
    if (wJ(m[k]) === wJ(b[k])) continue;                       // автор не трогал
    if ((k === 'topics' || k === 'materials') && Array.isArray(m[k])) { const r = wMergeList(b[k], c[k], m[k]); out[k] = r.v; conflict = conflict || r.conflict; continue; }
    if (wJ(c[k]) !== wJ(b[k]) && wJ(c[k]) !== wJ(m[k])) conflict = true;
    out[k] = m[k];
  }
  return { data: out, conflict };
}

const lwRebase=(key,base,data,orig)=>{const cur=lwPages()[key];if(!cur||cur.rev===base)return{data,conflict:false};const r=(lwRevs()[key]||[]).find(x=>x.rev===base);return wMerge3(base?(r?r.data:null):orig||null,cur.data,data)};
const WB={
 async page(key){if(await useApi())return api('/api/wiki/'+key);const p=lwPages()[key],me=wWho();return p?{...p,minePending:lwEdits().filter(e=>e.key===key&&e.by===me&&e.status==='pending').length}:{rev:0,data:null,minePending:lwEdits().filter(e=>e.key===key&&e.by===me&&e.status==='pending').length}},
 async save(key,base,data,summary,orig){if(await useApi())return api('/api/wiki/'+key,{base,data,summary,orig:orig||null});const me=wWho();if(!me)throw new Error('Править могут только студенты с аккаунтом. Войди.');
  if(lwTrusted(me)){const r=lwRebase(key,base,data,orig);if(r.conflict)throw Object.assign(new Error('Пока ты правил, этот же раздел уже изменили. Обнови страницу и внеси правку ещё раз.'),{status:409});return{status:'published',rev:lwPublish(key,r.data,me,summary)}}const E=lwEdits();const e={id:String(Date.now()),key,base,data,orig:orig||null,by:me,at:Date.now(),summary,status:'pending'};E.push(e);LW.s('edits',E);return{status:'pending',id:e.id,left:5-(lwTrust()[me]||0)}},
 async history(key){if(await useApi())return api(`/api/wiki/${key}/history`);return{revs:(lwRevs()[key]||[]).map(r=>({rev:r.rev,at:r.at,by:r.by,summary:r.summary})).reverse(),pending:lwEdits().filter(e=>e.key===key&&e.status==='pending').length}},
 async rev(key,n){if(await useApi())return api(`/api/wiki/${key}/rev/${n}`);const r=(lwRevs()[key]||[]).find(x=>x.rev===+n);if(!r)throw new Error('Нет такой версии');return r},
 async revert(key,n){if(await useApi())return api(`/api/wiki/${key}/revert`,{rev:n});const r=(lwRevs()[key]||[]).find(x=>x.rev===+n);return{status:'published',rev:lwPublish(key,r.data,wWho(),`Откат к версии ${n}`)}},
 async catalog(){if(await useApi())return api('/api/catalog');/* сервер не успел ответить на проверку связи — всё равно пробуем взять оценки с него */try{const r=await Promise.race([api('/api/catalog'),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),10000))]);if(r&&r.ratings&&r.pages)return r}catch{}const P=lwPages(),pages={};for(const k in P)pages[k]={rev:P[k].rev,...wSummary(k,P[k].data)};return{pages,ratings:lwRatings(),_local:1}},
 async reviews(target){if(await useApi())return api('/api/reviews?target='+encodeURIComponent(target));const me=wWho();return{reviews:lwRev().filter(r=>r.target===target).map(r=>({...r,mine:r.by===me})).reverse()}},
 async review(target,r,text,anon){if(await useApi())return api('/api/reviews',{target,r,text,anon:!!anon});const me=wWho();if(!me)throw new Error('Отзывы пишут студенты с аккаунтом');const L=lwRev();let x=L.find(v=>v.target===target&&v.by===me);if(x)Object.assign(x,{r,text,at:Date.now()});else L.push({id:String(Date.now()),target,by:me,at:Date.now(),r,text});LW.s('reviews',L);return{ok:true}},
 async delReview(id){if(await useApi())return api(S.adminSess?`/api/admin/reviews/${id}/delete`:`/api/reviews/${id}/delete`,{});LW.s('reviews',lwRev().filter(r=>r.id!==id));return{ok:true}},
 async upload(file){if(await useApi()&&apiTok()){const r=await fetch(API+'/api/files',{method:'POST',headers:{'content-type':file.type||'application/octet-stream','x-name':encodeURIComponent(file.name),...authHdr()},credentials:credMode(),body:file});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Не удалось загрузить');return{...j,url:API+j.url}}
  if(file.size>1.5*1048576)throw new Error('Без сервера можно прикрепить файл до 1,5 МБ');const url=await new Promise(res=>{const rd=new FileReader();rd.onload=()=>res(rd.result);rd.readAsDataURL(file)});return{url:file.type.startsWith('image/')?url:url.replace(/^data:[^;]*/,'data:application/octet-stream'),name:file.name,mime:file.type||'application/octet-stream',size:file.size}},
 async myEdits(){if(await useApi()&&apiTok())return api('/api/my/edits');const me=wWho(),t=lwTrust()[me]||0;return{edits:lwEdits().filter(e=>e.by===me).reverse(),approved:t,trusted:lwTrusted(me),left:Math.max(0,5-t),wallet:S.wallet.bal}},
 async adminEdits(){if(await useApi()&&apiTok())return api('/api/admin/edits');const P=lwPages();return{edits:lwEdits().filter(e=>e.status==='pending').map(e=>({...e,cur:P[e.key]?P[e.key].data:null,curRev:P[e.key]?P[e.key].rev:0,old:e.base?((lwRevs()[e.key]||[]).find(r=>r.rev===e.base)||{}).data||null:e.orig||null,authorEdits:lwTrust()[e.by]||0})),done:lwEdits().filter(e=>e.status!=='pending').slice(-50).reverse()}},
 async decide(id,ok,x,force,week){if(await useApi()&&apiTok())return api(`/api/admin/edits/${id}/${ok?'approve':'reject'}`,ok?{amount:x,force:!!force,...(week?{week:1}:{})}:{reason:x});const E=lwEdits(),e=E.find(v=>v.id===id);if(ok){const rb=lwRebase(e.key,e.base,e.data,e.orig);if(rb.conflict&&!force)throw Object.assign(new Error('После этой правки тот же раздел уже изменили.'),{status:409,conflict:true});e.status='ok';e.amount=x||0;lwPublish(e.key,rb.conflict?e.data:rb.data,e.by,e.summary);const T=lwTrust();T[e.by]=(T[e.by]||0)+1;LW.s('trust',T)}else{e.status='no';e.reason=x}LW.s('edits',E);return{ok:true}},
};

