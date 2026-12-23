/* ---------- руководство и преподаватели военки: кликабельные карточки со страницей и отзывами ---------- */
const vpSlug=n=>vSlug(n,new Set());
const VUC_LEAD0=LEAD.map(l=>({id:'lead-'+vpSlug(l[0]).slice(0,30),rank:'Полковник',name:l[0],post:l[1],photo:l[2],lv:l[3],note:l[3]===5?'Спрашивает строго за всё: форму, доклады, дисциплину.':'Без повода не трогает, но за косяки спросит. Уважать обязательно.'}));
const vucLeads=()=>{const d=vucData();return Array.isArray(d.leads)?d.leads:VUC_LEAD0};
const vpList=()=>[...vucLeads().map(l=>({...l,lead:true,subj:[]})),...vucTeachers().map(t=>({...t,id:'t-'+String(t.id).slice(0,32)}))];
R.vp=(p,id)=>{const x=vpList().find(v=>v.id===id);if(!x)return R.notfound(p);const subs=(x.subj||[]).map(i=>VUC.disc.find(d=>d.id===i)).filter(Boolean),key='teacher:vuc-'+x.id.slice(0,36);
 return{title:`${x.name} — Военка — ${D.brand}`,after:()=>{if($('#wkRev'))loadRev(key)},html:`<div class="wrap vp"><nav class="crumbs small"><a href="/vuc">Военка</a> / ${x.lead?'Руководство':'Преподаватели'}</nav>${wCanEdit()?(wTrusted()?`<a class="wk-fab" href="/vuc?edit=1&sec=${x.lead?'lead':'tch'}">${PEN}<span>Править страницу</span></a>`:wLockFab()):''}
 <div class="vp-h card pad"><div class="vp-av ${x.photo&&okUrl(x.photo)?'ph':''}">${x.photo&&okUrl(x.photo)?`<img loading="lazy" decoding="async" src="${x.photo}" alt="${esc(x.name)}">`:spr(/^t-(volkov|safety)/.test(x.id)?'lat_vk_salute':'ste_vk_kit','')}</div><div class="vp-i">${x.rank?`<span class="vk-rank">${esc(x.rank)}</span>`:''}<h1 tabindex="-1">${esc(x.name)}</h1><p class="muted">${esc(x.post||'')}</p>${x.lv?`<span class="tag ${x.lv===5?'bad':''}">${x.lv===5?'Строгий':'Уважаемый'}</span>`:''}${subs.length?`<div class="vk-ts"><span class="small muted">Ведёт:</span>${subs.map(d=>`<a class="vk-chip" href="/subject/vuc-${d.id}">${esc(d.name)}</a>`).join('')}</div>`:''}${x.note?`<p class="vp-note">${esc(x.note)}</p>`:''}</div></div>
 <section class="card pad" id="wk-rev"><h2>Оценка и отзывы</h2><p class="small muted">Как спрашивает, что важно на занятиях, на что обращает внимание. Отзыв видят все студенты.</p><div id="wkRev" data-target="${key}"><p class="muted">Загружаю отзывы…</p></div></section></div>`}};
document.addEventListener('click',e=>{const c=e.target.closest('[data-vp]');if(!c||e.target.closest('a,button'))return;LOC.hash='/vp/'+c.dataset.vp});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const c=e.target.closest&&e.target.closest('[data-vp]');if(c&&e.target===c){e.preventDefault();LOC.hash='/vp/'+c.dataset.vp}});

const _RVp12=R.vp;R.vp=(p,id)=>{const v=_RVp12(p,id);if(!WPG[VUC_KEY])wLoad(VUC_KEY).then(()=>{vucSync();if(/^#?\/vp\//.test(LOC.hash))route()}).catch(()=>{});return v};

