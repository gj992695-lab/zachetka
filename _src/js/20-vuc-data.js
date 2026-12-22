/* ---------- военка: данные страницы (дисциплины и преподаватели правятся) ---------- */
const VUC_DISC0=VUC.disc.map(d=>({...d}));
const VUC_TCH0=[];
const vucTeachers=()=>{const d=vucData();return Array.isArray(d.teachers)?d.teachers:VUC_TCH0};
function vucApplyDisc(list,persist){if(!Array.isArray(list)||!list.length)return false;const was=VUC.disc.map(d=>d.id+'|'+d.name+'|'+vbOf(d)).join(';');
 VUC.disc=list.filter(d=>d&&/^[a-z0-9_-]{2,30}$/.test(d.id)&&d.name).map(d=>{const b=VUC_DISC0.find(x=>x.id===d.id)||{lv:2,points:[],tasks:[]};return{...b,id:d.id,name:String(d.name).slice(0,120),what:String(d.what||b.what||'').slice(0,300),...(d.br==null?{}:{br:vbOf(d)})}});
 VSUBJ.splice(0,VSUBJ.length,...VUC.disc.map(d=>({id:'vuc-'+d.id,vid:d.id,vuc:true,name:d.name,courses:[],sems:null,req:'o',control:'',full:false,topics:[],wTitle:d.name,br:vbOf(d)})));
 if(persist)try{store.set('vucDisc',VUC.disc.map(d=>({id:d.id,name:d.name,what:d.what,br:d.br})))}catch{}
 return was!==VUC.disc.map(d=>d.id+'|'+d.name+'|'+vbOf(d)).join(';')}

const vucSync=()=>{const d=vucData();vbApply();return Array.isArray(d.disc)?vucApplyDisc(d.disc,true):false};
/* страница незнакомой дисциплины военки: подгрузить список и перерисовать */
const _RSubj10=R.subject;R.subject=(p,id)=>{{const s0=sById(id);if(s0&&s0.vuc&&!VNOTES)vucNotes().then(()=>{if(curWk()==='subject:'+id&&!(WPG['subject:'+id]&&WPG['subject:'+id].data))wRerender()})}if(id&&/^vuc-/.test(id)&&!sById(id)&&API_ON!==false){wLoad(VUC_KEY).then(()=>{if(vucSync()&&sById(id))route()}).catch(()=>{})}return _RSubj10(p,id)};

let vkTeachCard=(t,i)=>{const subs=(t.subj||[]).map(id=>VUC.disc.find(d=>d.id===id)).filter(Boolean),tbd=!t.rank&&/уточня/i.test(t.post||'');
 return `<article class="vk-tch ${tbd?'tbd':''}"><div class="vk-tav ${t.photo&&okUrl(t.photo)?'ph':''}">${t.photo&&okUrl(t.photo)?`<img loading="lazy" decoding="async" src="${t.photo}" alt="" loading="lazy">`:spr(i%2?'ste_vk_peekh':'lat_vk_peekh','')}</div><div class="vk-tin">${t.rank?`<span class="vk-rank">${esc(t.rank)}</span>`:''}<b>${esc(t.name)}</b><span class="small vk-tp">${esc(t.post||'')}</span>${subs.length?`<span class="vk-ts">${subs.map(d=>`<a class="vk-chip" href="/subject/vuc-${d.id}">${esc(d.name)}</a>`).join('')}</span>`:''}${t.note?`<span class="small vk-tnote">${esc(t.note)}</span>`:''}</div></article>`};
/* тема военки и на страницах её дисциплин */
const _route10=route;route=function(){_route10();let n='',a='',pp={};try{const r=parse();n=r.name;a=String(r.arg||'');pp=r.p||{}}catch{}const vs=n==='vuc'||n==='vp'||((n==='subject'||n==='note')&&/^vuc-/.test(a));document.body.classList.toggle('th-vuc',vs);document.body.classList.remove('vk-dark');if(!document.body.style.getPropertyValue('--camo'))document.body.style.setProperty('--camo',`url('${A.spr.camo}')`)};

/* на странице дисциплины военки — кто её ведёт */
const _subjTab10=subjTab;subjTab=function(s,d,tab){const h=_subjTab10(s,d,tab);if(!s.vuc||(tab&&tab!=='over'))return h;
 const tt=vucTeachers().filter(t=>(t.subj||[]).includes(s.vid));
 return h+`<section class="card pad"><h2>Преподаватели</h2>${tt.length?`<div class="wk-tg">${tt.map((t,i)=>`<a class="wk-tc" href="/vuc"><span class="wk-ini vk-ini">${spr(i%2?'ste_vk_peekh':'lat_vk_peekh','')}</span><span><b>${esc(t.name)}</b><small class="muted">${esc([t.rank,t.post].filter(Boolean).join(', '))}</small></span></a>`).join('')}</div>`:`<p class="muted">Преподаватель не указан. Его добавляют на странице военки: «Править страницу» → «Преподаватели».</p>`}</section>`};

