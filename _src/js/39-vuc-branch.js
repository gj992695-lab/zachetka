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
/* ---------- первый экран: пиксельное поле ----------
   Облака плывут, техника выезжает и пролетает строго по одной. Видео нет: вся техника рода войск лежит в одной картинке на 4–8 КБ, поле и облака зашиты в стили.
   Двигает её сам браузер (transform), поэтому на слабом телефоне не дёргается и не тратит трафик. Картинки собирает _src/pix/pix.py: он же печатает w,h,n,y — размер кадра, число кадров и строку в картинке.
   v — скорость в точках рисунка за секунду, b — высота полёта, t — кто и что говорит. */
const VS_C={
 tos:{w:114,h:79,n:6,y:0,v:46,t:[['lat','ТОС на позиции. Закрой уши'],['ste','Все ушли за горизонт. Красиво']]},
 ars:{w:125,h:46,n:6,y:79,v:52,t:[['ste','АРС-14 едет, отойди с дороги']]},
 tms:{w:132,h:57,n:6,y:125,v:50,t:[['lat','ТМС-65: горячая струя, и машина чистая']]},
 jet:{w:138,h:41,n:1,y:0,v:135,b:.62,t:[['ste','Истребитель! Держи фуражку']]},
 uav:{w:67,h:26,n:1,y:41,v:58,b:.8,t:[['lat','БПЛА на маршруте, видимость отличная']]},
 il:{w:168,h:48,n:1,y:67,v:72,b:.58,t:[['ste','Транспортник пошёл на посадку']]},
 fpv:{w:60,h:23,n:2,y:115,v:62,b:.16,t:[['lat','FPV идёт низко, картинка чистая']]},
 egg:{w:213,h:66,n:1,y:138,v:62,b:.6,t:[['lat','Неопознанный борт прямо по курсу'],['ste','Это же… звездолёт. Огромный']]}};
const VS_L={rhbz:['tos','ars','tms'],vks:['jet','uav','il','fpv']},VS_IM={rhbz:'/img/px_rz.082a00.webp',vks:'/img/px_vks.7b787b.webp'};
let VS_X=null;
/* слабый интернет: так сказал браузер (Android) или так вышло на деле: файл сайта качался медленно, сервер отвечал дольше двух секунд */
function vsSlow(){const c=navigator.connection||{};if(c.saveData||/2g|3g/.test(c.effectiveType||''))return true;try{return performance.getEntriesByType('resource').some(r=>r.initiatorType==='script'&&r.transferSize>9000&&r.encodedBodySize*8/Math.max(1,r.responseEnd-r.responseStart)<900||/\/api\/wiki\/subject:vuc$/.test(r.name)&&r.duration>2000)}catch{return false}}
/* реплика: облачко встаёт над тем, кто говорит */
function vsSay(x){const c=$('.vh-c');if(!c)return;c.classList.remove('in');if(!x){c.textContent='';return}void c.offsetWidth;c.className='vh-c in'+(x[0]==='ste'?' r':'');c.textContent=x[1]}
function vsStop(){const x=VS_X;VS_X=null;if(!x)return;x.io&&x.io.disconnect();x.a.forEach(a=>a.cancel());x.a.clear()}
/* что показывать: на каждый третий заход в ВКС первым пролетает звездолёт */
function vsList(){const b=vucBr(),L=[...VS_L[b]];if(b==='vks'){const n=(store.get('vksN',0)||0)+1;store.set('vksN',n);if(n%3===0)L.unshift('egg')}return L}
const vsSay2=(X,k,i)=>{const o=(vbS('hero').rows||[]).filter(r=>r&&r[1]&&(!r[2]||r[2]===vucBr())),a=o.length?o:VS_C[k].t;vsSay(a[(o.length?X.q++:i)%a.length])};
async function vsStart(){vsStop();const box=$('#vbSc');if(!box)return;const L=vsList(),X=VS_X={a:new Set(),q:0,on:1},live=()=>VS_X===X&&box.isConnected,im=new Image();
 box.innerHTML='<i class="pz-c"></i><i class="pz-c"></i><i class="pz-c"></i><i class="pz-c"></i><i class="pz-c"></i><i class="pz-f"></i>';vsSay2(X,L[0],0);
 im.src=VS_IM[vucBr()];try{await im.decode()}catch{return}if(!live())return;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches,el=(c,p,h='')=>{const e=document.createElement('i');e.className=c;e.innerHTML=h;p.append(e);return e};
 /* одно движение; пауза — тоже движение, только на месте: так всё вместе замирает, когда экран не видно */
 const go=(e,k,ms,o={})=>{const a=e.animate(k,{duration:ms,fill:'both',...o});X.a.add(a);if(!X.on)a.pause();return a.finished.then(()=>{X.a.delete(a)})},rest=ms=>go(box,[{},{}],ms),tr=(x,y=0,z='')=>({transform:`translate(${x}px,${y}px)${z}`});
 const mk=k=>{const c=VS_C[k],m=el('pz-m'+(c.b==null?' pz-g':''),box,'<i class="pz-s"></i>'),s=m.firstChild;m.dataset.k=k;m.style.setProperty('--w',c.w);m.style.setProperty('--h',c.h);if(c.b!=null)m.style.setProperty('--b',c.b);s.style.setProperty('--y',c.y);s.style.setProperty('--n',c.n);if(k==='jet'||k==='egg')el('pz-fl',m);if(c.b==null)el('pz-d',m);return m};
 /* залп: вспышка, ракета уходит по направлению пакета, сзади клуб дыма */
 const shot=(m,z)=>{const r=el('pz-r',m),R=Math.max(box.offsetWidth,700);go(r,[tr(0,0,' rotate(-27deg)'),tr(R*.89,-R*.454,' rotate(-27deg)')],1500,{easing:'cubic-bezier(.5,.1,.8,.6)'}).then(()=>r.remove(),()=>{});
  for(let i=0;i<9;i++){const f=i<3,p=el('pz-p'+(f?' pz-b':''),m),d=(6+i*5)*z,u=Math.random()*8*z;go(p,[{...tr(0,0,' scale(.6)'),opacity:1},{...tr((f?1:-1)*d*.9,(f?-.45:.3)*d-u,' scale(1.9)'),opacity:.9,offset:.55},{...tr((f?1:-1)*d*1.1,(f?-.5:.2)*d-u*2.4,' scale(2.6)'),opacity:0}],1300+i*130,{easing:'ease-out',delay:i*35}).then(()=>p.remove(),()=>{})}
  return go(m.firstChild,[tr(0),tr(-2*z,z*.5),tr(0)],260)};
 try{if(still){const m=mk(L[0]),c=VS_C[L[0]];m.style.transform=`translateX(${(box.offsetWidth-m.offsetWidth)*.5}px)`;m.classList.add('pz-st');return}
  X.io=new IntersectionObserver(e=>{X.vis=e[e.length-1].isIntersecting;X.see()});X.see=()=>{const on=X.vis!==false&&!document.hidden;if(on===X.on)return;X.on=on;box.classList.toggle('pz-off',!on);X.a.forEach(a=>on?a.play():a.pause())};X.io.observe(box);
  for(let i=0;live();i++){const k=L[i%L.length];if(k==='egg'&&i)continue;const c=VS_C[k],m=mk(k),W=box.offsetWidth,w=m.offsetWidth,z=w/c.w,back=c.b==null&&i%2===1,A=-w-12*z,B=W+16*z,V=c.v*z,t=k=>k?' scaleX(-1)':'';
   if(i||L.length===1)vsSay2(X,k,0);
   if(k==='tos'){/* выехал, встал, дал три выстрела, уехал */const M=W>720?W*.53-w*.4:(W-w)*.42,f=back?W-M-w:M,a=back?B:A,b=back?A:B;await go(m,[tr(a,0,t(back)),tr(f,0,t(back))],Math.abs(f-a)/V*1250,{easing:'cubic-bezier(.3,.3,.4,1)'});m.classList.add('pz-st');await rest(500);for(let q=0;q<3;q++){shot(m,z);await rest(q<2?1050:1700);if(q===1)vsSay2(X,k,1)}m.classList.remove('pz-st');await go(m,[tr(f,0,t(back)),tr(b,0,t(back))],Math.abs(b-f)/V*1200,{easing:'cubic-bezier(.6,0,.7,.7)'})}
   else await go(m,[tr(back?B:A,0,t(back)),tr(back?A:B,0,t(back))],(B-A)/V*1000,{easing:'linear'}).then(()=>{},x=>{throw x});
   if(k==='egg'&&live())vsSay2(X,k,1);m.remove();await rest(600)}}catch(e){if(e&&e.name!=='AbortError')throw e}}
/*lite*/document.addEventListener('visibilitychange',()=>{if(VS_X&&VS_X.see)VS_X.see()});
