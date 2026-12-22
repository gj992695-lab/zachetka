/* ===================== v19: чаты как в Telegram — вложения, удобное поле ввода, оформление ===================== */
const CH_MAX=50*1048576,CHA={ws:[],dm:[]};
const CHI={clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4l17.4-7.5a1 1 0 0 0 0-1.8L3.4 3.6a.9.9 0 0 0-1.2 1.1L4.6 11 13 12l-8.4 1-2.4 6.3a.9.9 0 0 0 1.2 1.1z"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
 file:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>'};
const chUrl=u=>u&&u.startsWith('/api/')?API+u:u;
const chKind=m=>/^image\/(png|jpe?g|gif|webp)$/.test(m||'')?'img':/^video\/(mp4|webm|quicktime)$/.test(m||'')?'vid':/^audio\//.test(m||'')?'aud':'file';
const chExt=n=>{const e=(String(n).split('.').pop()||'').toUpperCase();return e.length<=4&&e!==String(n).toUpperCase()?e:'ФАЙЛ'};
const chTxt=t=>esc(t||'').replace(/(https:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g,'<br>');
const chTime=at=>{const t=new Date(at);return `${z2(t.getHours())}:${z2(t.getMinutes())}`};
function chAttHtml(att){if(!att||!att.length)return '';const md=att.filter(a=>chKind(a.m)==='img'||chKind(a.m)==='vid'),rest=att.filter(a=>!md.includes(a));
 const one=a=>{const u=esc(chUrl(a.u)),ar=a.w&&a.h?` style="aspect-ratio:${a.w}/${a.h}"`:'';return chKind(a.m)==='img'?`<button type="button" class="ch-img" data-chview="${u}" aria-label="Открыть фото"${ar}><img loading="lazy" decoding="async" src="${u}" alt="" loading="lazy" decoding="async"></button>`:`<video class="ch-vid" src="${u}#t=0.1" controls playsinline preload="metadata"${ar}></video>`};
 return (md.length?`<div class="ch-media n${Math.min(md.length,4)}">${md.map(one).join('')}</div>`:'')+rest.map(a=>chKind(a.m)==='aud'?`<audio class="ch-aud" src="${esc(chUrl(a.u))}" controls preload="none"></audio>`:`<a class="ch-file" href="${esc(chUrl(a.u))}" target="_blank" rel="noopener" download><span class="ch-fi">${esc(chExt(a.n))}</span><span class="ch-fn"><b>${esc(a.n)}</b><small>${fmtSize(a.s||0)}</small></span></a>`).join('')}
/* список сообщений: подряд идущие сообщения одного автора склеиваются, имя только у первого */
function chList(msgs,opt){const me=wWho(),o=opt||{};let day=o.day||'',prev=o.prev||null;return msgs.map(m=>{const d=fmtD(iso(new Date(m.at))),sep=d!==day?`<div class="ws-day">${d}</div>`:'';if(sep)prev=null;day=d;
 const cont=prev&&prev.by===m.by&&m.at-prev.at<5*60e3;prev=m;const mine=m.by===me,att=m.att||[],media=att.some(a=>/img|vid/.test(chKind(a.m))),bare=media&&!m.text&&att.every(a=>/img|vid/.test(chKind(a.m)));
 return `${sep}<div class="ws-m ${mine?'me':''} ${cont?'cont':''}"><div class="ws-mb ${media?'has-md':''} ${bare?'bare':''}" data-at="${m.at}" data-by="${esc(m.by)}" data-sh="${chShOf(m.by)}">${!mine&&o.names&&!cont?`<b class="ch-by">${esc(o.name?o.name(m.by):m.by)}</b>`:''}${chAttHtml(att)}${m.text?`<p>${chTxt(m.text)}</p>`:''}<small>${chTime(m.at)}</small></div></div>`}).join('')}
/* меню сообщения: ответить с цитатой, скопировать, в проекте — сделать задачей (сообщение остаётся источником) */
function chMenu(ev,mb){const inWs=!!mb.closest('#wsChatL'),list=inWs?(WS.p&&WS.p.chat||[]):(DM.cur&&DM.cur.msgs||[]),m=list.find(x=>String(x.at)===mb.dataset.at&&x.by===mb.dataset.by);if(!m)return;
 $$('.ch-menu').forEach(x=>x.remove());const who=inWs?wsName(m.by):m.by,txt=String(m.text||'').trim(),menu=document.createElement('div');menu.className='ch-menu';menu.setAttribute('role','menu');
 menu.innerHTML=`<button type="button" role="menuitem" data-cm="reply">Ответить</button>${txt?'<button type="button" role="menuitem" data-cm="copy">Копировать текст</button>':''}${inWs&&!WS.demo&&!(WS.p&&WS.p.done)&&(txt||(m.att||[]).length)?'<button type="button" role="menuitem" data-cm="task">Создать задачу</button>':''}`;
 document.body.append(menu);const r=mb.getBoundingClientRect(),x=ev.type==='contextmenu'?ev.clientX:r.left+12,y=ev.type==='contextmenu'?ev.clientY:r.bottom+4;menu.style.left=Math.max(8,Math.min(x,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(8,Math.min(y,innerHeight-menu.offsetHeight-8))+'px';$('button',menu).focus();
 const close=()=>{menu.remove();document.removeEventListener('pointerdown',out,true);document.removeEventListener('keydown',kd,true)},out=e=>{if(!menu.contains(e.target))close()},kd=e=>{if(e.key==='Escape')close()};
 setTimeout(()=>{document.addEventListener('pointerdown',out,true);document.addEventListener('keydown',kd,true)},0);
 menu.addEventListener('click',async e=>{const b=e.target.closest('[data-cm]');if(!b)return;close();const k=b.dataset.cm;
  if(k==='copy'){try{await navigator.clipboard.writeText(txt);toast('Текст скопирован')}catch{toast('Не получилось скопировать')}}
  else if(k==='reply'){const ta=$(inWs?'#wsMsg':'#dmMsg')||$(`form[data-chk="${inWs?'ws':'dm'}"] textarea`);if(!ta)return;const q=(txt||'вложение').split('\n').slice(0,3).map(l=>'> '+l.slice(0,140)).join('\n');ta.value=`> ${who}, ${chTime(m.at)}:\n${q}\n\n`+ta.value;ta.dispatchEvent(new Event('input',{bubbles:true}));try{chGrow(ta)}catch{}ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)}
  else if(k==='task'){const t=(txt.split('\n').find(Boolean)||'Задача из чата').slice(0,160);const ok=await wsOp('task_save',{task:{t,col:'todo',n:`Из чата команды — ${who}, ${fmtD(iso(new Date(m.at)))} ${chTime(m.at)}:\n${txt}`.slice(0,2000)}},true);if(ok)toast('Задача «'+t.slice(0,40)+'» добавлена в канбан')}})}
document.addEventListener('contextmenu',e=>{const mb=e.target.closest&&e.target.closest('#wsChatL .ws-mb,#dmL .ws-mb');if(!mb||e.target.closest('a,video,audio'))return;e.preventDefault();chMenu(e,mb)});
document.addEventListener('click',e=>{const mb=e.target.closest&&e.target.closest('#wsChatL .ws-mb,#dmL .ws-mb');if(!mb||e.target.closest('a,button,video,audio,.ch-media'))return;if(String(getSelection()||''))return;chMenu(e,mb)});
/* обновить ленту без перерисовки старых сообщений (не сбивает видео и прокрутку) */
function chSync(l,msgs,opt){if(!l)return;const n=+(l.dataset.n||0),bottom=l.scrollHeight-l.scrollTop-l.clientHeight<80;
 if(n&&msgs.length>n&&l.dataset.first===String(msgs[0]&&msgs[0].at)){const prev=msgs[n-1];l.insertAdjacentHTML('beforeend',chList(msgs.slice(n),{...opt,prev,day:fmtD(iso(new Date(prev.at)))}))}
 else if(msgs.length!==n||l.dataset.first!==String(msgs[0]&&msgs[0].at)){l.innerHTML=msgs.length?chList(msgs,opt):`<p class="muted small ws-e">${opt&&opt.empty||'Сообщений пока нет. Напиши первым.'}</p>`}
 else return;chShapes(l);l.dataset.n=msgs.length;l.dataset.first=String(msgs[0]&&msgs[0].at);if(bottom||(opt&&opt.force))l.scrollTop=l.scrollHeight}
/* поле ввода */
function chComposer(k,id,fid){const a=CHA[k];return `<form class="ch-f" id="${fid}" data-chk="${k}" novalidate><div class="ch-pv" ${a.length?'':'hidden'}>${chPvHtml(k)}</div><div class="ch-row"><label class="ch-at" title="Фото, видео или файл"><span class="vh">Прикрепить фото, видео или файл</span>${CHI.clip}<input type="file" class="vh" data-chfile="${k}" multiple></label><textarea id="${id}" rows="1" maxlength="2000" placeholder="Сообщение" aria-label="Сообщение" enterkeyhint="${matchMedia('(hover:none)').matches?'enter':'send'}"></textarea><button class="ch-send" aria-label="Отправить">${CHI.send}</button></div></form>`}
function chPvHtml(k){return CHA[k].map((x,i)=>`<div class="ch-pi ${x.err?'err':''}" title="${esc(x.err||x.name)}">${x.prev?`<img loading="lazy" decoding="async" src="${x.prev}" alt="">`:x.vid?`<span class="ch-pvv">▶</span>`:`<span class="ch-fi">${esc(chExt(x.name))}</span>`}${x.url||x.err?'':`<i class="ch-pg" style="--p:${x.pct||0}"></i>`}${x.err?'<i class="ch-pe">!</i>':''}<button type="button" class="ch-px" data-chx="${k}:${i}" aria-label="Убрать ${esc(x.name)}">×</button><small>${esc(x.name)}</small></div>`).join('')}
function chPvDraw(k){$$(`form[data-chk="${k}"] .ch-pv`).forEach(p=>{p.innerHTML=chPvHtml(k);p.hidden=!CHA[k].length});chBtn(k)}
function chBtn(k){const f=$(`form[data-chk="${k}"]`);if(!f)return;const t=f.querySelector('textarea'),b=f.querySelector('.ch-send'),busy=CHA[k].some(x=>!x.url&&!x.err);b.classList.toggle('on',!!(t.value.trim()||CHA[k].some(x=>x.url)));b.classList.toggle('busy',busy)}
/* фото перед отправкой уменьшаем, как Telegram: быстрее грузится и меньше места */
async function chShrink(f){if(!/^image\/(jpeg|png|webp)$/.test(f.type))return {f};try{const bm=await createImageBitmap(f),M=1920,s=Math.min(1,M/Math.max(bm.width,bm.height));if(s===1&&f.size<1.5e6)return {f,w:bm.width,h:bm.height};
 const c=document.createElement('canvas');c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));if(!b||b.size>=f.size)return {f,w:bm.width,h:bm.height};
 return {f:new File([b],f.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}),w:c.width,h:c.height}}catch{return {f}}}
const chUp=(f,x,k)=>new Promise((ok,bad)=>{const r=new XMLHttpRequest();r.open('POST',API+'/api/files');r.setRequestHeader('content-type',f.type||'application/octet-stream');r.setRequestHeader('x-name',encodeURIComponent(f.name));xhrAuth(r);
 r.upload.onprogress=e=>{if(e.lengthComputable){x.pct=Math.round(e.loaded/e.total*100);const g=$$(`form[data-chk="${k}"] .ch-pi`)[CHA[k].indexOf(x)];const i=g&&g.querySelector('.ch-pg');if(i)i.style.setProperty('--p',x.pct)}};
 r.onload=()=>{let j={};try{j=JSON.parse(r.responseText)}catch{}r.status<300?ok(j):bad(new Error(j.error||'Не удалось загрузить'))};r.onerror=()=>bad(new Error('Нет связи с сервером'));r.send(f)});
async function chAdd(k,files){files=[...files];if(!files.length)return;if(!apiTok()){toast('Вложения работают, когда ты вошёл на сайт');return}
 const room=10-CHA[k].length;if(files.length>room){toast('Не больше 10 вложений в одном сообщении');files=files.slice(0,Math.max(0,room))}
 for(const f0 of files){const x={name:f0.name,size:f0.size,mime:f0.type,pct:0,vid:/^video\//.test(f0.type)};if(/^image\//.test(f0.type))x.prev=URL.createObjectURL(f0);if(f0.size>CH_MAX&&!/^image\/(jpeg|png|webp)$/.test(f0.type))x.err=`Больше 50 МБ (${fmtSize(f0.size)})`;CHA[k].push(x)}
 chPvDraw(k);
 for(const x of CHA[k].filter(z=>!z.url&&!z.err&&!z.go)){x.go=1;const f0=files.find(f=>f.name===x.name&&f.size===x.size)||null;if(!f0)continue;
  try{const s=await chShrink(f0);if(s.f.size>CH_MAX)throw new Error(`Больше 50 МБ (${fmtSize(s.f.size)})`);x.w=s.w;x.h=s.h;if(x.vid){const d=await chVidSize(f0);x.w=d.w;x.h=d.h}const r=await chUp(s.f,x,k);if(!CHA[k].includes(x))continue;x.url=r.url;x.mime=r.mime||s.f.type;x.size=r.size||s.f.size;x.name=r.name||s.f.name}
  catch(e){x.err=e.message}chPvDraw(k)}}
const chVidSize=f=>new Promise(ok=>{const v=document.createElement('video'),u=URL.createObjectURL(f);v.preload='metadata';v.onloadedmetadata=()=>{ok({w:v.videoWidth,h:v.videoHeight});URL.revokeObjectURL(u)};v.onerror=()=>ok({});v.src=u;setTimeout(()=>ok({}),4000)});
function chGrow(t){t.style.height='auto';t.style.height=Math.min(t.scrollHeight+2,160)+'px'}
async function chSend(k){const f=$(`form[data-chk="${k}"]`);if(!f)return;const t=f.querySelector('textarea'),text=t.value.trim();
 if(CHA[k].some(x=>!x.url&&!x.err)){toast('Подожди, файлы ещё загружаются');return}
 const att=CHA[k].filter(x=>x.url).map(x=>({u:x.url,...(x.w&&x.h?{w:x.w,h:x.h}:{})}));if(!text&&!att.length)return;
 const keep=CHA[k];CHA[k]=[];t.value='';chGrow(t);chPvDraw(k);
 let ok=false;try{if(k==='ws'){ok=await wsOp('chat',{text,att},true);if(ok)chSync($('#wsChatL'),WS.p.chat,{names:1,name:wsName,force:1})}
  else{dmDrSet(DM.cur.id,'');DM.cur=(await api('/api/dm/'+DM.cur.id,{op:'msg',text,att})).thread;ok=true;chSync($('#dmL'),DM.cur.msgs,{force:1})}}catch(x){toast(x.message)}
 if(!ok){t.value=text;chGrow(t);CHA[k]=keep;chPvDraw(k)}else keep.forEach(x=>x.prev&&URL.revokeObjectURL(x.prev));t.focus({preventScroll:true});chBtn(k)}
/* события */
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-chk]');if(!f)return;e.preventDefault();e.stopImmediatePropagation();chSend(f.dataset.chk)},true);
document.addEventListener('keydown',e=>{const t=e.target;if(!t.closest||!t.closest('form[data-chk]')||t.tagName!=='TEXTAREA')return;
 /* компьютер: Enter — отправить, Shift+Enter — новая строка. Телефон: Enter — новая строка, отправка кнопкой (как в Telegram) */
 if(e.key!=='Enter')return;e.stopImmediatePropagation();if(!e.shiftKey&&!e.isComposing&&!matchMedia('(hover:none)').matches){e.preventDefault();chSend(t.closest('form').dataset.chk)}},true);
document.addEventListener('input',e=>{const t=e.target;if(t.tagName==='TEXTAREA'&&t.closest('form[data-chk]')){chGrow(t);chBtn(t.closest('form').dataset.chk)}});
document.addEventListener('change',e=>{const i=e.target.closest('[data-chfile]');if(!i)return;chAdd(i.dataset.chfile,i.files);i.value=''});
document.addEventListener('paste',e=>{const t=e.target.closest&&e.target.closest('form[data-chk]');if(!t)return;const fs=[...(e.clipboardData||{}).files||[]];if(fs.length){e.preventDefault();chAdd(t.dataset.chk,fs)}});
document.addEventListener('click',e=>{const x=e.target.closest('[data-chx]');if(x){const [k,i]=x.dataset.chx.split(':'),it=CHA[k][+i];if(it&&it.prev)URL.revokeObjectURL(it.prev);CHA[k].splice(+i,1);chPvDraw(k);return}
 const v=e.target.closest('[data-chview]');if(v){chView(v.dataset.chview);return}
 if(e.target.closest('[data-chset]')){chSetOpen();return}});
/* перетащить файлы прямо в чат */
['dragover','drop'].forEach(n=>document.addEventListener(n,e=>{const c=e.target.closest&&e.target.closest('.ws-chat,.dm-r');if(!c||!(e.dataTransfer&&[...e.dataTransfer.types].includes('Files')))return;e.preventDefault();const f=c.querySelector('form[data-chk]');if(!f)return;c.classList.toggle('ch-drop',n==='dragover');if(n==='drop')chAdd(f.dataset.chk,e.dataTransfer.files)}));
document.addEventListener('dragleave',e=>{const c=e.target.closest&&e.target.closest('.ws-chat,.dm-r');if(c&&!c.contains(e.relatedTarget))c.classList.remove('ch-drop')});
/* просмотр фото на весь экран */
function chView(u){const l=$('.ws-chl:hover,#wsChatL,#dmL'),all=$$('[data-chview]',l||document).map(b=>b.dataset.chview);let i=Math.max(0,all.indexOf(u));
 const ov=document.createElement('div');ov.className='ch-lb';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Фото');
 const draw=()=>{ov.innerHTML=`<img loading="lazy" decoding="async" src="${esc(all[i])}" alt=""><button type="button" class="ch-lbx" aria-label="Закрыть">×</button>${all.length>1?`<button type="button" class="ch-lbn p" aria-label="Предыдущее">‹</button><button type="button" class="ch-lbn n" aria-label="Следующее">›</button><span class="ch-lbc">${i+1} из ${all.length}</span>`:''}<a class="ch-lbd" href="${esc(all[i])}" target="_blank" rel="noopener" download>Скачать</a>`};
 const close=()=>{ov.remove();document.removeEventListener('keydown',key)},key=e=>{if(e.key==='Escape')close();if(e.key==='ArrowRight'&&all.length>1){i=(i+1)%all.length;draw()}if(e.key==='ArrowLeft'&&all.length>1){i=(i-1+all.length)%all.length;draw()}};
 ov.addEventListener('click',e=>{if(e.target.closest('.ch-lbn')){i=(i+(e.target.closest('.n')?1:-1)+all.length)%all.length;draw();return}if(e.target.closest('.ch-lbd'))return;close()});
 let sx=null;ov.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});ov.addEventListener('touchend',e=>{if(sx===null||all.length<2)return;const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50){i=(i+(d<0?1:-1)+all.length)%all.length;draw()}sx=null});
 draw();document.body.appendChild(ov);document.addEventListener('keydown',key);ov.querySelector('.ch-lbx').focus()}

/* ===== оформление чатов ===== */
const CH_BG=[['peach','Персик'],['white','Белый'],['paper','В клетку'],['pixel','Пиксели'],['mint','Мята'],['sky','Небо'],['night','Ночь'],['camo','Военка']];
const CH_MY=[['peach','Персик'],['orange','Оранжевый'],['mint','Мята'],['blue','Голубой'],['lilac','Лаванда'],['gray','Серый']];
const CH_THEY=[['white','Белый'],['gray','Серый'],['cream','Кремовый']];
const CH_FS=[['s','Мелкий'],['m','Обычный'],['l','Крупный']];
const CH_SH=[['std','Обычная'],['square','Квадрат'],['pill','Капсула'],['banana','Банан'],['cat','Кот'],['cloud','Облако'],['pixel','Пиксель'],['ticket','Билетик']];
const CH_DEF={bg:'peach',my:'peach',they:'white',fs:'m',sh:'std',time:1};
const chPro=()=>!!(S.admin||(S.tier||0)>=750);
/* форму сообщений выбирает сам автор (на «Максимуме»), и её видят все участники чата */
function chShOf(by){if(by===wWho())return chPro()&&CH_SH.some(x=>x[0]===(S.prof||{}).chsh)?S.prof.chsh:'std';const p=typeof pfOf==='function'&&pfOf(by);return p&&CH_SH.some(x=>x[0]===p.chsh)?p.chsh:'std'}
async function chShapes(l){if(!l||typeof pfFetch!=='function')return;const me=wWho(),who=[...new Set($$('.ws-mb[data-by]',l).map(b=>b.dataset.by))].filter(x=>x&&x!==me);try{await pfFetch(who)}catch{}$$('.ws-mb[data-by]',l).forEach(b=>{b.dataset.sh=chShOf(b.dataset.by)})}
const chSt=()=>{const s={...CH_DEF,...(store.get('chatSt',{})||{})};s.sh=chShOf(wWho());return s};
function chApply(){const s=chSt(),r=document.documentElement;r.dataset.chbg=s.bg;r.dataset.chmy=s.my;r.dataset.chthey=s.they;r.dataset.chfs=s.fs;r.dataset.chtime=s.time?'1':'0'}
chApply();
const chOpts=(k,list,cur,lock)=>`<div class="ch-opts" role="radiogroup">${list.map(([v,l])=>`<label class="ch-o ${lock&&v!=='std'?'lock':''}"><input type="radio" name="${k}" value="${v}" ${cur===v?'checked':''} ${lock&&v!=='std'?'disabled':''}><span class="ch-sw ${k}-${v}"></span><small>${l}</small></label>`).join('')}</div>`;
function chSetOpen(){const s=chSt(),pro=chPro();const ov=document.createElement('div');ov.className='ws-ov ch-set-ov';ov.innerHTML=`<div class="ws-dlg ch-set" role="dialog" aria-modal="true" aria-labelledby="chSetH"><div class="pg-h"><h2 id="chSetH">Оформление чатов</h2><button type="button" class="ib" data-chsx aria-label="Закрыть">${I.x}</button></div>
 <div class="ch-demo ws-chl"><div class="ws-day">Пример</div><div class="ws-m"><div class="ws-mb" data-sh="cat"><b class="ch-by">Латиша</b><p>Конспект по ООЭ уже на сайте</p><small>09:41</small></div></div><div class="ws-m me"><div class="ws-mb" data-sh="${chShOf(wWho())}"><p>Спасибо! Завтра повторю перед тестом</p><small>09:42</small></div></div><div class="ws-m me cont"><div class="ws-mb" data-sh="${chShOf(wWho())}"><p>А Степан правда платит за правки?</p><small>09:42</small></div></div></div>
 <form id="chSetF"><h3>Фон</h3>${chOpts('bg',CH_BG,s.bg)}<h3>Мои сообщения</h3>${chOpts('my',CH_MY,s.my)}<h3>Сообщения собеседников</h3>${chOpts('they',CH_THEY,s.they)}<h3>Размер текста</h3>${chOpts('fs',CH_FS,s.fs)}
 <h3>Форма твоих сообщений ${pro?'':'<span class="tag soon">Максимум</span>'}</h3><p class="small muted ch-shn">Форму видят все, с кем ты переписываешься.</p>${chOpts('sh',CH_SH,s.sh,!pro)}${pro?'':'<p class="small muted">Квадрат, банан, кот и другие формы доступны на тарифе «Максимум». <a class="link" href="/pricing">Тарифы</a></p>'}
 <label class="ch-ck"><input type="checkbox" name="time" ${s.time?'checked':''}> Показывать время у сообщений</label>
 <div class="ch-set-b"><button type="button" class="btn btn-oo btn-sm" data-chreset>Как было</button><button type="button" class="btn btn-o btn-sm" data-chsx>Готово</button></div></form></div>`;
 document.body.appendChild(ov);const f=ov.querySelector('#chSetF'),save=()=>{const n={bg:f.bg.value,my:f.my.value,they:f.they.value,fs:f.fs.value,time:f.time.checked?1:0};store.set('chatSt',n);if(pro&&f.sh.value!==chShOf(wWho())){S.prof=S.prof||{};S.prof.chsh=f.sh.value==='std'?'':f.sh.value;if(typeof mpSave==='function')mpSave();else store.set('profile',S.prof)}const me=wWho();$$('.ws-mb[data-by]').forEach(b=>{if(b.dataset.by===me)b.dataset.sh=chShOf(me)});$$('.ch-demo .ws-m.me .ws-mb').forEach(b=>b.dataset.sh=chShOf(me))};
 f.addEventListener('change',save);const close=()=>{ov.remove();document.removeEventListener('keydown',key)},key=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',key);
 ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-chsx]')){close();return}if(e.target.closest('[data-chreset]')){store.set('chatSt',{});if(pro&&S.prof&&S.prof.chsh){S.prof.chsh='';typeof mpSave==='function'&&mpSave()}$$('.ws-mb[data-by]').forEach(b=>b.dataset.sh=chShOf(b.dataset.by));chApply();close();chSetOpen()}});
 const fi=ov.querySelector('input:checked');if(fi)fi.focus()}
/* после перерисовки проекта или переписки — вернуть высоту поля и состояние кнопки */
{const _wd19=wsDraw;wsDraw=function(){_wd19.apply(this,arguments);chShapes($('#wsChatL'));const t=$('#wsMsg');if(t){chGrow(t);chBtn('ws')}}}
{const _dd19=dmDraw;dmDraw=function(){_dd19.apply(this,arguments);chShapes($('#dmL'));const t=$('#dmMsg');if(t){chGrow(t);chBtn('dm')}}}

