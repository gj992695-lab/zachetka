/* ---------- военка: данные страницы (дисциплины и преподаватели правятся) ---------- */
const VUC_DISC0=VUC.disc.map(d=>({...d}));
const VUC_TCH0=[];
const vucTeachers=()=>{const d=vucData();return Array.isArray(d.teachers)?d.teachers:VUC_TCH0};
function vucApplyDisc(list,persist){if(!Array.isArray(list)||!list.length)return false;const was=VUC.disc.map(d=>d.id+'|'+d.name+'|'+vbOf(d)).join(';');
 VUC.disc=list.filter(d=>d&&/^[a-z0-9_-]{2,30}$/.test(d.id)&&d.name).map(d=>{const b=VUC_DISC0.find(x=>x.id===d.id)||{lv:2,points:[],tasks:[]};return{...b,id:d.id,name:String(d.name).slice(0,120),what:String(d.what||b.what||'').slice(0,300),...(d.br==null?{}:{br:vbOf(d)})}});
 VSUBJ.splice(0,VSUBJ.length,...VUC.disc.map(d=>({id:'vuc-'+d.id,vid:d.id,vuc:true,name:d.name,courses:[],sems:null,req:'o',control:'',full:false,topics:[],wTitle:d.name,br:vbOf(d)})));
 if(persist)try{store.set('vucDisc',VUC.disc.map(d=>({id:d.id,name:d.name,what:d.what,br:d.br})))}catch{}
 return was!==VUC.disc.map(d=>d.id+'|'+d.name+'|'+vbOf(d)).join(';')}

const vucSync=()=>{const d=vucData();return Array.isArray(d.disc)?vucApplyDisc(d.disc,true):false};
/* страница незнакомой дисциплины военки: подгрузить список и перерисовать */
const _RSubj10=R.subject;R.subject=(p,id)=>{{const s0=sById(id);if(s0&&s0.vuc&&!VNOTES)vucNotes().then(()=>{if(curWk()==='subject:'+id&&!(WPG['subject:'+id]&&WPG['subject:'+id].data))wRerender()})}if(id&&/^vuc-/.test(id)&&!sById(id)&&API_ON!==false){wLoad(VUC_KEY).then(()=>{if(vucSync()&&sById(id))route()}).catch(()=>{})}return _RSubj10(p,id)};

const VK_SPR=['lat_vk_kit','ste_vk_salute','lat_vk_read','ste_vk_cross','lat_vk_salute','ste_vk_kit','lat_vk_cross','ste_vk_peekh','lat_vk_peekh'];
let vkTeachCard=(t,i)=>{const subs=(t.subj||[]).map(id=>VUC.disc.find(d=>d.id===id)).filter(Boolean),tbd=!t.rank&&/уточня/i.test(t.post||'');
 return `<article class="vk-tch ${tbd?'tbd':''}"><div class="vk-tav ${t.photo&&okUrl(t.photo)?'ph':''}">${t.photo&&okUrl(t.photo)?`<img loading="lazy" decoding="async" src="${t.photo}" alt="" loading="lazy">`:spr(i%2?'ste_vk_peekh':'lat_vk_peekh','')}</div><div class="vk-tin">${t.rank?`<span class="vk-rank">${esc(t.rank)}</span>`:''}<b>${esc(t.name)}</b><span class="small vk-tp">${esc(t.post||'')}</span>${subs.length?`<span class="vk-ts">${subs.map(d=>`<a class="vk-chip" href="/subject/vuc-${d.id}">${esc(d.name)}</a>`).join('')}</span>`:''}${t.note?`<span class="small vk-tnote">${esc(t.note)}</span>`:''}</div></article>`};
const vkTeachHtml=()=>{const a=vucTeachers();return `<section class="sec" id="vk-tch"><div class="sec-head"><h2 class="sec-t">Преподаватели</h2></div><p class="sec-sub">Кто ведёт дисциплины у роты. Нажми на дисциплину, чтобы открыть конспекты.</p>${a.length?`<div class="vk-tg">${a.map(vkTeachCard).join('')}</div>`:'<div class="card pad"><p class="muted">Преподаватели пока не добавлены.</p></div>'}${wCanEdit()&&wTrusted()?'<p class="small vk-editl"><a href="/vuc?edit=1&sec=vkEdT">Добавить или убрать преподавателя</a></p>':''}</section>`};
const VK_NAV=[['vkSch','Расписание'],['vk-disc','Дисциплины'],['vk-tch','Преподаватели'],['vk-lead','Руководство'],['vk-razv','Развод'],['vk-les','Порядок занятия'],['vk-case','Если что-то не так'],['vk-look','Внешний вид'],['vk-roles','Кто за что'],['vk-ranks','Звания']];
function vkTransform(html){const tpl=document.createElement('template');tpl.innerHTML=html;const r=tpl.content,q=s=>r.querySelector(s);
 [q('#vkQz'),q('#vk-fri')].forEach(x=>x&&x.remove());
 const fb=q('.vk-hero [data-scroll="vk-fri"]');if(fb){fb.dataset.scroll='vkSch';fb.textContent='Расписание пятниц'}
 const cats=q('.vk-cats');if(cats){const im=cats.querySelectorAll('img');if(im[0]){im[0].outerHTML=spr('lat_army','Латиша в форме ВКПО')}if(im[1]){im[1].outerHTML=spr('ste_army','Степан в форме ВКПО')}}
 r.querySelectorAll('.vk-card').forEach((c,i)=>{const ch=c.querySelector('.vk-ch');if(ch)ch.innerHTML=spr(VK_SPR[i%VK_SPR.length],'')});
 const look=q('.vk-look .vk-corner');if(look)look.outerHTML=spr('ste_vk_kit','','vk-corner');
 r.querySelectorAll('h2.sec-t,h2').forEach(h=>{const t=h.textContent.trim(),sec=h.closest('section');if(!sec||sec.id)return;const m={'Руководство':'vk-lead','Развод в 8:20':'vk-razv','Порядок занятия':'vk-les','Если что-то пошло не так':'vk-case','Кто за что отвечает во взводе':'vk-roles','Внешний вид':'vk-look'}[t];if(m)sec.id=m});
 const disc=q('#vk-disc');if(disc){disc.insertAdjacentHTML('afterend',vkTeachHtml());if(wCanEdit()&&wTrusted())disc.insertAdjacentHTML('beforeend','<p class="small vk-editl"><a href="/vuc?edit=1&sec=vkEdD">Добавить или убрать дисциплину</a></p>')}
 const facts=q('.vk-facts');if(facts)facts.insertAdjacentHTML('beforebegin',`<nav class="vk-jump" aria-label="Разделы страницы">${VK_NAV.map(n=>`<a href="#" data-vkj="${n[0]}">${n[1]}</a>`).join('')}</nav>`);
 return tpl.innerHTML}
const _RVuc10=R.vuc;R.vuc=p=>{p=p||{};vucSync();const v=_RVuc10(p);if(p.edit)return v;v.html=vkTransform(v.html);const af=v.after;v.after=async()=>{af&&af();
 const nav=$('.vk-jump');if(nav)VK_NAV.forEach(n=>{const a=$(`[data-vkj="${n[0]}"]`,nav);if(a&&!document.getElementById(n[0]))a.remove()});
 try{await wLoad(VUC_KEY);const ch=vucSync();const t=$('#vk-tch');if(t)t.outerHTML=vkTeachHtml();if(ch&&$('.vk-deck'))route()}catch{}};return v};
document.addEventListener('click',e=>{const a=e.target.closest('[data-vkj]');if(!a)return;e.preventDefault();const t=document.getElementById(a.dataset.vkj);if(t)t.scrollIntoView({behavior:noMotion?'auto':'smooth',block:'start'})});
/* тема военки и на страницах её дисциплин */
const _route10=route;route=function(){_route10();let n='',a='',pp={};try{const r=parse();n=r.name;a=String(r.arg||'');pp=r.p||{}}catch{}const vs=n==='vuc'||n==='vp'||((n==='subject'||n==='note')&&/^vuc-/.test(a));document.body.classList.toggle('th-vuc',vs);document.body.classList.remove('vk-dark');if(!document.body.style.getPropertyValue('--camo'))document.body.style.setProperty('--camo',`url('${A.spr.camo}')`)};

/* на странице дисциплины военки — кто её ведёт */
const _subjTab10=subjTab;subjTab=function(s,d,tab){const h=_subjTab10(s,d,tab);if(!s.vuc||(tab&&tab!=='over'))return h;
 const tt=vucTeachers().filter(t=>(t.subj||[]).includes(s.vid));
 return h+`<section class="card pad"><h2>Преподаватели</h2>${tt.length?`<div class="wk-tg">${tt.map((t,i)=>`<a class="wk-tc" href="/vuc"><span class="wk-ini vk-ini">${spr(i%2?'ste_vk_peekh':'lat_vk_peekh','')}</span><span><b>${esc(t.name)}</b><small class="muted">${esc([t.rank,t.post].filter(Boolean).join(', '))}</small></span></a>`).join('')}</div>`:`<p class="muted">Преподаватель не указан. Его добавляют на странице военки: «Править страницу» → «Преподаватели».</p>`}</section>`};

