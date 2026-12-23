/* ===================== военка: РХБЗ или ВКС =====================
   Общие разделы одни на всех. Расписание, руководство и преподаватели записаны для РХБЗ, поэтому в режиме ВКС их не показываем. */
const VB_I={rhbz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.300-1.500-7.500-4.900-7.500-9.500V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/></svg>',vks:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.800c.7 0 1.150 1.500 1.250 3.700l.1 3.200 8.150 5.300v2l-8.200-2.200-.35 4.300 2.550 1.900v1.500L12 20.700l-3.500.8V20l2.550-1.900-.35-4.300L2.500 16v-2l8.150-5.300.1-3.200c.1-2.200.55-3.700 1.250-3.700z"/></svg>'};
const vbSw=()=>`<button type="button" class="vk-sw" role="switch" aria-checked="${vucBr()==='vks'}" aria-label="Род войск: РХБЗ или ВКС"><i class="vk-swt"></i><span>${VB_I.rhbz}РХБЗ</span><span>${VB_I.vks}ВКС</span></button>`;
/* для кого дисциплина или тема: '' — общее, rhbz, vks */
function vbKey(b){return b==='rhbz'||b==='vks'?b:''}
function vbOf(d){return d&&d.br!=null?vbKey(d.br):/^\s*рхб/i.test((d&&d.name)||'')?'rhbz':''}
const VB_N={'':'Общие',rhbz:'РХБЗ',vks:'ВКС'};
function vbOpts(v){return [['','Общее для всех'],['rhbz','Только РХБЗ'],['vks','Только ВКС']].map(o=>`<option value="${o[0]}" ${o[0]===v?'selected':''}>${o[1]}</option>`).join('')}
const vbHead=(k,n)=>`<h3 class="vk-gh" data-g="${k||'all'}">${k?VB_I[k]:''}<span>${VB_N[k]}</span><small>${n}</small></h3>`;
/* темы дисциплины военки: общие, потом свой род войск, потом соседний. Пока всё общее, лишних заголовков нет */
function vbTopics(s,tops,draw){const n={'':0,rhbz:0,vks:0},split=s.vuc&&tops.some(t=>vbKey(t.br)),all=tops.map((t,i)=>{const k=vbKey(t.br);return[k,draw(t,split?n[k]++:i)]});if(!split)return all.map(x=>x[1]).join('');
 const me=vucBr();return ['',me,me==='vks'?'rhbz':'vks'].map(k=>{const a=all.filter(x=>x[0]===k);return a.length?`<div class="vk-tgr">${vbHead(k,a.length)}${a.map(x=>x[1]).join('')}</div>`:''}).join('')}
const vbTwo=(a,b)=>`<span data-br="rhbz">${a}</span><span data-br="vks">${b}</span>`;
/* тема страницы по роду войск; у расписания, людей и дисциплин свои списки — перерисовываем, когда он сменился */
function vbSet(){const c=document.body.classList,on=c.contains('th-vuc')&&vucBr()==='vks',was=c.contains('vk-vks');c.toggle('vk-vks',on);if(was!==on)vbDraw()}
{const _r=route;route=function(){const v=_r.apply(this,arguments);vbSet();return v}}
/* переключение: новая тема раскрывается кругом от кнопки, как смена светлой и тёмной */
/*lite*/document.addEventListener('click',e=>{const b=e.target.closest('.vk-sw');if(!b||b.dataset.w)return;const r=b.getBoundingClientRect(),x=e.clientX||r.left+r.width/2,y=e.clientY||r.top+r.height/2,go=()=>{if(b._go)return;b._go=1;store.set('vucBr',vucBr()==='vks'?'rhbz':'vks');b.setAttribute('aria-checked',String(vucBr()==='vks'));vbSet();vsStart()};b._go=0;
 if(noMotion||!document.startViewTransition){go();return}b.dataset.w=1;const h=document.documentElement;h.classList.add('vb-go');const t=document.startViewTransition(go);/* кадры не рисуются (вкладка в фоне) — меняем без анимации */setTimeout(()=>{if(!b._go){go();t.skipTransition();h.classList.remove('vb-go');delete b.dataset.w}},500);t.ready.then(()=>{const R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));h.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:620,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})}).catch(()=>{});t.finished.finally(()=>{h.classList.remove('vb-go');delete b.dataset.w})});
/* ---------- сцена на первом экране: отдельный файл, грузится последним ----------
   На слабом интернете её не качаем: рисуем спокойную картинку из того, что уже есть. Если сцена уже лежит в памяти телефона — играем без сети. */
const VS_JS='/scene.000000.js';
let VS_P=null,VS_N=0,VS_GO=0;
/* слабый интернет: так сказал браузер (Android) или так вышло на деле: файл сайта качался медленно, сервер отвечал дольше двух секунд */
function vsSlow(){const c=navigator.connection||{};if(c.saveData||/2g|3g/.test(c.effectiveType||''))return true;try{return performance.getEntriesByType('resource').some(r=>r.initiatorType==='script'&&r.transferSize>9000&&r.encodedBodySize*8/Math.max(1,r.responseEnd-r.responseStart)<900||/\/api\/wiki\/subject:vuc$/.test(r.name)&&r.duration>2000)}catch{return false}}
const vsHas=u=>window.caches?caches.match(u).then(Boolean,()=>false):Promise.resolve(false);
async function vsStart(){const n=++VS_N,box=$('#vbSc');if(!box){if(window.VSC)VSC.stop();return}const calm=vucCalm()&&!VS_GO,cap=$('.vh-c',box);cap.className='vh-c';cap.textContent=vbLine();
 if(document.readyState!=='complete')await new Promise(r=>addEventListener('load',r,{once:true}));await new Promise(r=>(window.requestIdleCallback||setTimeout)(r,{timeout:1500}));if(n!==VS_N)return;
 const off=!VS_GO&&vsSlow();if(off&&!await vsHas(VS_JS)){if(n===VS_N)cap.innerHTML='Интернет слабый, технику не гружу <button type="button" data-vsgo>Показать</button>';return}
 if(!window.VSC)await(VS_P=VS_P||new Promise(r=>{const s=document.createElement('script');s.src=VS_JS;s.onload=r;s.onerror=()=>{VS_P=null;r()};document.head.appendChild(s)}));
 if(n===VS_N&&window.VSC&&box.isConnected)VSC.play(box,vucBr(),{calm,off})}
/*lite*/document.addEventListener('click',e=>{if(!e.target.closest('[data-vsgo]'))return;VS_GO=1;$('.vh-c').textContent='Загружаю…';vsStart()});
