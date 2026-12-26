/* ===================== Чтение конспекта: темы предмета сбоку, размер, тёмный фон, место чтения, выписки, самопроверка в конце ===================== */
PERSONAL.add('notePos');
const RD={k:'',t:0};
const rdPos=()=>store.get('notePos',{})||{};
function rdKeep(){const a=$('.note-full');if(!RD.k||!a)return;const r=a.getBoundingClientRect(),h=innerHeight,p=Math.max(0,Math.min(100,Math.round((h*.6-r.top)/Math.max(1,r.height)*100))),P=rdPos();if((P[RD.k]||0)===p)return;P[RD.k]=p;const K=Object.keys(P);if(K.length>60)delete P[K[0]];store.set('notePos',P);const [s,t]=RD.k.split('|');store.set('lastNote',{s,t,n:RD.n,p,at:Date.now()})}
addEventListener('scroll',()=>{if(!RD.k)return;clearTimeout(RD.t);RD.t=setTimeout(rdKeep,350)},{passive:true});
const rdLook=()=>{const f=store.get('noteFs',1),b=document.body;b.dataset.nfs=f;b.classList.toggle('note-dk',!!store.get('noteDk',false)&&!!$('.note-full'))};
{const _r=R.note;R.note=(p,id)=>{const v=_r(p,id),s=sById(id);if(!s||!v.after||p.edit)return v;const af=v.after,tid=p.t||'';
 v.after=async()=>{RD.k='';await af();const box=$('#noteBox'),art=box&&$('.note-full',box);if(!art||!$('.wtx',art))return;const d=await noteData(s),tops=d.topics||[],i=tops.findIndex(x=>String(x.id)===String(tid)),t=tops[i];if(!t||!art.isConnected)return;
  const u=x=>`/note/${s.id}?t=${encodeURIComponent(x.id)}`,rd=S.read[s.id]||{},cr=$('.note-pg .crumbs a:last-child');if(cr)cr.href=`/subject/${s.id}?tab=topics&tt=${encodeURIComponent(tid)}`;
  const a=$('.note-toc',box);if(a&&tops.length>1){a.hidden=false;a.insertAdjacentHTML('beforeend',`<details class="rd-tp" ${innerWidth>1000?'open':''}><summary>Темы предмета</summary><ol>${tops.map((x,k)=>`<li><a href="${u(x)}" class="${k===i?'on':''}" ${k===i?'aria-current="page"':''}><i>${k+1}</i><span>${esc(x.title)}</span>${rd[x.id]?`<b title="Прочитано">${I.check}</b>`:''}</a></li>`).join('')}</ol></details>`)}
  $('.note-pg .phead').insertAdjacentHTML('beforeend',`<div class="rd-bar" role="group" aria-label="Вид текста"><button type="button" data-rdfs="-1" aria-label="Текст мельче">А−</button><button type="button" data-rdfs="1" aria-label="Текст крупнее">А+</button><button type="button" data-rddk aria-pressed="${!!store.get('noteDk',false)}">Тёмный фон</button></div>`);
  const q=(t.questions||[]).length,nx=tops[i+1],ft=$('.note-foot',box);
  if(ft)ft.insertAdjacentHTML('beforebegin',`<section class="rd-end">${q?`<div class="rd-q"><b>Проверить себя</b>${has('trainer')||s.vuc?`<button type="button" class="btn btn-o btn-sm" data-rdq="${esc(s.id)}|${esc(t.id)}">${plural(q,'вопрос','вопроса','вопросов')} по теме</button>`:`<span class="small muted">${I.lock} Тренажёр по теме открывается на тарифе «${tierBy(D.access.trainer).name}»</span>`}</div>`:''}${S.auth&&nbOpen()?`<button type="button" class="btn btn-oo btn-sm" data-rdnb="${esc(s.id)}|${esc(t.id)}">Весь конспект в блокнот</button>`:''}<div class="wk-qz" id="qz-${esc(t.id)}"></div></section>`);
  RD.n=t.title;RD.k=s.id+'|'+t.id;rdLook();const was=rdPos()[RD.k]||0;
  if(was>8&&was<95&&scrollY<40){const r=art.getBoundingClientRect();requestAnimationFrame(()=>{window.scrollTo(0,Math.max(0,scrollY+r.top+r.height*was/100-innerHeight*.6));toast('Открыли там, где чтение прервалось')})}else rdKeep()};
 return v}}
{const _r=route;route=function(){RD.k='';document.body.classList.remove('note-dk');_r();const h=LOC.hash||'';if(/^\/subject\//.test(h))rdBack()}}
/* вернулись из полного конспекта: тема снова раскрыта и на экране */
function rdBack(){const q=new URLSearchParams(location.search);let tt=q.get('tt');try{const k=sessionStorage.getItem('rdT');if(!tt&&k&&k.split('|')[0]===location.pathname.split('/')[2])tt=k.slice(k.indexOf('|')+1);sessionStorage.removeItem('rdT')}catch{}if(!tt)return;let n=0;const f=()=>{const d=$$('.wk-topic').find(x=>x.dataset.topic===tt);if(!d){if(n++<20)setTimeout(f,150);return}d.open=true;const y=d.getBoundingClientRect().top+scrollY-140;window.scrollTo(0,y)};f()}
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
 if(b=q('.wk-topic a[href^="/note/"]')){try{sessionStorage.setItem('rdT',location.pathname.split('/')[2]+'|'+b.closest('.wk-topic').dataset.topic)}catch{}return}
 if(b=q('[data-rdfs]')){store.set('noteFs',Math.max(0,Math.min(3,store.get('noteFs',1)+ +b.dataset.rdfs)));rdLook();return}
 if(b=q('[data-rddk]')){const v=!store.get('noteDk',false);store.set('noteDk',v);b.setAttribute('aria-pressed',v);rdLook();return}
 if(b=q('[data-rdq]')){const[s,t]=b.dataset.rdq.split('|');b.hidden=true;trTopic(s,t,$('#qz-'+CSS.escape(t)));return}
 if(b=q('[data-rdnb]')){const[s,t]=b.dataset.rdnb.split('|'),w=$('.note-full .wtx');if(!w)return;const n=nbNew({title:RD.n,doc:w.innerHTML,f:s,src:{s,t}});toast('Конспект в блокноте');LOC.hash='/account?tab=nb&n='+n.id;return}
 if(b=q('.rd-sel')){const x=b._t,s=b._s;b.remove();rdClip(x,s)}});
/* выделил фрагмент — отправил в блокнот: выписки по предмету копятся в одной заметке */
function rdClip(x,sid){const s=sById(sid),name='Выписки: '+(s.wTitle||s.name),src=`«${RD.n}»`;let n=NB.list.find(y=>y.f===sid&&y.title===name&&!y.sid);if(!n)n=nbNew({title:name,f:sid});
 if(n.doc&&typeof n.doc==='object'&&Array.isArray(n.doc.content))n.doc={...n.doc,content:[...n.doc.content,{type:'blockquote',content:[{type:'paragraph',content:[{type:'text',text:x}]}]},{type:'paragraph',content:[{type:'text',text:src}]}]};else n.doc=(typeof n.doc==='string'?n.doc:'')+`<blockquote><p>${esc(x)}</p></blockquote><p>${esc(src)}</p>`;
 n.txt=nbText(n.doc);if(nbSave())toast('Фрагмент в заметке «'+name+'»');getSelection().removeAllRanges()}
document.addEventListener('selectionchange',()=>{clearTimeout(RD.s);RD.s=setTimeout(()=>{const o=$('.rd-sel'),g=getSelection(),x=g&&g.toString().trim();if(!x||x.length<3||!RD.k||!S.auth||!nbOpen()||!g.rangeCount||!(g.anchorNode&&g.anchorNode.parentElement&&g.anchorNode.parentElement.closest('.note-full .wtx'))){o&&o.remove();return}
 const r=g.getRangeAt(0).getBoundingClientRect(),b=o||document.createElement('button');b.type='button';b.className='rd-sel';b.textContent='В блокнот';b._t=x.slice(0,4000);b._s=RD.k.split('|')[0];b.style.left=Math.max(8,Math.min(innerWidth-130,r.left+r.width/2-60))+'px';b.style.top=(r.top>110&&!matchMedia('(pointer:coarse)').matches?r.top-52:Math.min(innerHeight-120,r.bottom+14))+'px';if(!o)document.body.append(b)},220)});
document.addEventListener('pointerdown',e=>{if(e.target.closest('.rd-sel'))e.preventDefault()});
addEventListener('scroll',()=>{const o=$('.rd-sel');o&&o.remove()},{passive:true});
/* /note/pm?n=4 — тема по номеру (в списке предметов известны только названия): узнаём её код и подменяем адрес */
{const _r=R.note;R.note=(p,id)=>{const s=sById(id),v=_r(p,id);if(!s||p.t||!p.n)return v;v.after=async()=>{const t=((await noteData(s)).topics||[])[p.n-1];history.replaceState(history.state,'',`/note/${s.id}?t=${encodeURIComponent(t?t.id:'-')}`);route()};return v}}
