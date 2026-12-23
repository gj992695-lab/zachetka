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
/* ---------- ролики на первом экране ----------
   Сначала текст и коты, потом неподвижный кадр, потом ролики по одному: пока идёт первый, второй не качается.
   На слабом интернете нет ни кадра, ни роликов — размытый кадр зашит в стили. Коты к роликам не привязаны, они просто сидят и говорят.
   Ролики нарисованы отдельно: 3D-модели в Blender, небо и дым своей программой; в репозитории лежит только готовое видео. s и m — размер для компьютера и телефона; say — кто и что говорит. */
const VS_C={
 tos:{s:'c3e65c',m:'ec5605',say:[['lat','ТОС на позиции. Закрой уши'],['ste','Ракета пошла, вторая готова'],['lat','Все три ушли за горизонт. Красиво']]},
 ars:{s:'dafaa2',m:'70223f',say:[['ste','АРС-14 едет, обрабатывает местность'],['lat','Держись с наветренной стороны']]},
 tms:{s:'210b37',m:'f7f01d',say:[['lat','ТМС-65 греет турбину'],['ste','Горячая струя, и машина чистая']]},
 jet:{s:'316959',m:'3747f6',say:[['lat','БПЛА на маршруте, видимость отличная'],['ste','Истребитель прошёл рядом, держи фуражку'],['lat','Борт к вылету готов']]},
 fpv:{s:'8a5362',m:'378a4d',say:[['ste','FPV пошёл низко, над самой дорогой'],['lat','Картинка чистая, веду']]},
 egg:{s:'57725f',m:'151f29',say:[['lat','Неопознанный борт прямо по курсу'],['ste','Это же… звездолёт. Огромный'],['lat','Истребителю сближаться. БПЛА, снимай всё']]}};
const VS_L={rhbz:['tos','ars','tms'],vks:['jet','fpv']};
let VS_N=0,VS_GO=0,VS_X=null;
/* слабый интернет: так сказал браузер (Android) или так вышло на деле: файл сайта качался медленно, сервер отвечал дольше двух секунд */
function vsSlow(){const c=navigator.connection||{};if(c.saveData||/2g|3g/.test(c.effectiveType||''))return true;try{return performance.getEntriesByType('resource').some(r=>r.initiatorType==='script'&&r.transferSize>9000&&r.encodedBodySize*8/Math.max(1,r.responseEnd-r.responseStart)<900||/\/api\/wiki\/subject:vuc$/.test(r.name)&&r.duration>2000)}catch{return false}}
const vsHas=u=>window.caches?caches.match(u).then(Boolean,()=>false):Promise.resolve(false);
const vsUrl=(k,e)=>{const m=innerWidth<=720;return `/media/vz-${k}${m?'-m':''}.${VS_C[k][m?'m':'s']}.${e}`};
/* реплика: облачко встаёт над тем, кто говорит */
function vsSay(x){const c=$('.vh-c');if(!c)return;c.classList.remove('in');if(!x){c.textContent='';return}void c.offsetWidth;c.className='vh-c in'+(x[0]==='ste'?' r':'');c.textContent=x[1]}
function vsStop(){if(!VS_X)return;const x=VS_X;VS_X=null;clearInterval(x.tm);x.io&&x.io.disconnect();x.v.forEach(v=>{v.pause();v.removeAttribute('src');v.load();v.remove()})}
/* что показывать: на каждый третий заход в ВКС первым показываем звездолёт */
function vsList(){const b=vucBr(),L=[...VS_L[b]];if(b==='vks'){const n=(store.get('vksN',0)||0)+1;store.set('vksN',n);if(n%3===0)L.unshift('egg')}return L}
async function vsStart(){const n=++VS_N,box=$('#vbSc');vsStop();if(!box)return;box.innerHTML='';const own=(vbS('hero').rows||[]).filter(r=>r&&r[1]&&(!r[2]||r[2]===vucBr())),L=vsList();let q=0;
 const say=(k,i)=>{const a=own.length?own:VS_C[k].say;vsSay(a[(own.length?q++:i)%a.length])};say(L[0],0);
 if(document.readyState!=='complete')await new Promise(r=>addEventListener('load',r,{once:true}));await new Promise(r=>(window.requestIdleCallback||setTimeout)(r,{timeout:1500}));if(n!==VS_N)return;
 const weak=!VS_GO&&vsSlow(),post=vsUrl(L[0],'webp');if(weak&&!await vsHas(post)){if(n===VS_N)$('.vh-c').innerHTML='Интернет слабый, ролик не гружу <button type="button" data-vsgo>Показать</button>';return}
 const im=new Image();im.alt='';im.className='vz-p';im.dataset.k=L[0];im.src=post;try{await im.decode()}catch{return}if(n!==VS_N||!box.isConnected)return;box.append(im);
 if(weak||vucCalm()&&!VS_GO){let i=1;VS_X={v:[],tm:setInterval(()=>{if(!box.isConnected)return vsStop();say(L[0],i++)},7000)};return}
 const X=VS_X={v:[],i:0,on:1,tm:0},mk=k=>{const v=document.createElement('video');v.muted=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.disablePictureInPicture=true;v._k=v.dataset.k=k;v.src=vsUrl(k,'mp4');box.append(v);X.v.push(v);return v};
 const go=v=>{v.currentTime=0;v._s=-1;const p=v.play();p&&p.then(()=>{if(VS_X===X)v.classList.add('on')},()=>{});X.c=v};
 let nx=null;go(mk(L[0]));
 X.tm=setInterval(()=>{if(!box.isConnected){vsStop();return}const v=X.c,d=v.duration;if(!X.on||v.paused&&!v.ended||!d)return;const t=v.currentTime,a=VS_C[v._k].say,s=Math.min(a.length-1,Math.floor(t/d*a.length));if(s!==v._s){v._s=s;say(v._k,s)}
  /* следующий ролик просим под конец текущего, меняем плавно */
  if(!nx&&t>d*.45){let i=(X.i+1)%L.length;if(L[i]==='egg')i=(i+1)%L.length;X.i=i;nx=X.v.find(w=>w._k===L[i]&&w!==v)||(L[i]===v._k?v:mk(L[i]))}
  if(nx&&t>d-.9&&nx.readyState>2){const w=nx;nx=null;if(w===v){if(v.ended||t>d-.12)go(v);else nx=v;return}box.append(w);go(w);setTimeout(()=>{v.classList.remove('on');v.pause()},1000)}},120);
 const see=()=>{const on=X.vis!==false&&!document.hidden;if(on===X.on)return;X.on=on;on?X.c.play().catch(()=>{}):X.c.pause()};
 X.io=new IntersectionObserver(e=>{X.vis=e[e.length-1].isIntersecting;see()});X.io.observe(box);X.see=see}
/*lite*/document.addEventListener('visibilitychange',()=>{if(VS_X&&VS_X.see)VS_X.see()});
/*lite*/document.addEventListener('click',e=>{if(!e.target.closest('[data-vsgo]'))return;VS_GO=1;$('.vh-c').textContent='Загружаю…';vsStart()});
