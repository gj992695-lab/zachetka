/* ===== мобильный чат: окно на весь экран между шапкой и нижним меню, поле ввода не уезжает под клавиатуру ===== */
function chFit(){const mob=innerWidth<=760,pc=mob&&typeof WS==='object'&&WS&&WS.tab==='chat'&&$('.ws-chat'),dm=mob&&$('.dm.open .dm-r'),box=pc||dm,b=document.body;
 b.classList.toggle('ch-full',!!box);b.classList.toggle('ch-pc',!!pc);if(!box){b.classList.remove('kb');return}
 const h=$('.hdr'),top=h?Math.max(0,Math.round(h.getBoundingClientRect().bottom)):0,vv=window.visualViewport,kbh=vv?Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop)):0,kb=kbh>80,bb=$('.bbar'),bbh=bb&&getComputedStyle(bb).display!=='none'?Math.round(bb.getBoundingClientRect().height):0;
 b.classList.toggle('kb',kb);b.style.setProperty('--cht',top+'px');b.style.setProperty('--chb',(kb?kbh:bbh)+'px');const t=pc&&$('.ws-tabs');b.style.setProperty('--chtb',(t?Math.round(t.offsetHeight):0)+'px');
 const l=box.querySelector('.ws-chl');if(l&&l.dataset.fit!=='1'){l.dataset.fit='1';l.scrollTop=l.scrollHeight}}
{let q=0;const go=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;chFit()})};new MutationObserver(go).observe(document.getElementById('main')||document.body,{childList:true,subtree:true});addEventListener('resize',go);if(window.visualViewport){visualViewport.addEventListener('resize',()=>{go();const l=$('.ch-full .ws-chl');if(l&&document.activeElement&&/TEXTAREA|INPUT/.test(document.activeElement.tagName))setTimeout(()=>{l.scrollTop=l.scrollHeight},60)});visualViewport.addEventListener('scroll',go)}document.addEventListener('focusin',go);document.addEventListener('focusout',()=>setTimeout(go,120))}
/* страховка: если первая отрисовка упала до загрузки всех модулей, рисуем страницу ещё раз */
try{if($('#main .hero-pre'))route()}catch(x){console.error(x)}
/* ===== напоминания в Telegram: настройки проекта ===== */
var WS_NT_L=[[168,'за 7 дней'],[72,'за 3 дня'],[24,'за сутки'],[3,'за 3 часа']];
function wsNtOf(p){const n=p.nt||{};return{on:n.on!==false,lead:Array.isArray(n.lead)&&n.lead.length?n.lead.map(Number):[24],who:n.who==='all'?'all':'own',chat:n.chat!==false}}
function wsNtHtml(){const p=WS.p;if(!p||p.demo)return '';const n=wsNtOf(p),lead=wsLead(),me=p.members.find(m=>m.login===wWho())||{},dis=lead?'':' disabled',dis2=lead&&n.on?'':' disabled';
 return `<section class="card pad ws-nt" id="wsNt"><div class="pg-h"><h2>Напоминания в Telegram</h2></div>
 <p class="small muted">Бот пишет участникам перед сроками задач, этапов и сдачи проекта, а о непрочитанном в чате — одной сводкой не чаще раза в 2 часа.${lead?'':' Общие настройки меняет лидер проекта.'}</p>
 <div class="nt-g"><label class="nt-sw"><input type="checkbox" data-nt="on"${n.on?' checked':''}${dis}> Напоминать о сроках</label>
 <div class="nt-ch" role="group" aria-label="Когда напоминать">${WS_NT_L.map(([h,l])=>`<label class="nt-pill"><input type="checkbox" data-ntl="${h}"${n.lead.includes(h)?' checked':''}${dis2}><span>${l}</span></label>`).join('')}</div>
 <label class="nt-row"><span>О задаче напоминать</span><select data-nt="who"${dis2}><option value="own"${n.who==='own'?' selected':''}>исполнителю, а без исполнителя — всем</option><option value="all"${n.who==='all'?' selected':''}>всей команде</option></select></label>
 <label class="nt-sw"><input type="checkbox" data-nt="chat"${n.chat?' checked':''}${dis}> Сообщать о новых сообщениях в чате</label></div>
 <div class="nt-me"><b>Лично мне</b><label class="nt-sw"><input type="checkbox" data-ntme="on"${!me.off?' checked':''}> Сроки этого проекта</label><label class="nt-sw"><input type="checkbox" data-ntme="chat"${!me.offChat?' checked':''}> Сообщения из чата проекта</label></div>
 <p class="small muted">Бот молчит — открой <a href="https://t.me/${D.bot}" target="_blank" rel="noopener">@${D.bot}</a> и нажми «Старт». Свои уведомления настраиваются в <a href="/account?tab=set">кабинете</a>.</p></section>`}
wsInfo=(f=>function(){return f.apply(this,arguments)+wsNtHtml()})(wsInfo);
document.addEventListener('change',async e=>{const t=e.target,box=t.closest&&t.closest('#wsNt');if(!box||!WS.p)return;
 if(t.dataset.ntme!==undefined){if(await wsOp('mynotify',{on:box.querySelector('[data-ntme="on"]').checked,chat:box.querySelector('[data-ntme="chat"]').checked},true))toast('Сохранено');return}
 const lead=[...box.querySelectorAll('[data-ntl]:checked')].map(x=>+x.dataset.ntl);
 if(!lead.length&&t.dataset.ntl){t.checked=true;toast('Оставь хотя бы одно напоминание или выключи их совсем');return}
 const nt={on:box.querySelector('[data-nt="on"]').checked,lead,who:box.querySelector('[data-nt="who"]').value,chat:box.querySelector('[data-nt="chat"]').checked};
 if(await wsOp('notify',{nt},true)){const b=$('#wsNt');if(b)b.outerHTML=wsNtHtml();toast(nt.on?'Напоминания сохранены':'Напоминания о сроках выключены')}});
/* чат проекта открыт — отмечаем прочитанным (для счётчика в Telegram) */
var WS_RD=0;/* настройки уведомлений бота: то же меню, что /notify в Telegram */
const NTF_L=[['msg','Непрочитанные сообщения','Одна сводка не чаще раза в 2 часа. Прочитал на сайте — в Telegram не придёт'],['task','Задачи и сроки проектов','Перед сроком и если срок прошёл, а карточка не в «Готово»'],['dl','Мои дедлайны','Накануне вечером и за 4 часа'],['mdl','Сроки Moodle','Накануне вечером и за 4 часа'],['sched','Расписание утром','В 7:30: пары на сегодня вместе со своими и что сдать'],['pre','За 30 минут до пары','Перед первой парой и после больших перерывов']];
let NTF_S=null;
function ntfBox(){const d=NTF_S;if(!d)api('/api/me/notify').then(r=>{NTF_S=r;const b=$('#ntfB');if(b)b.outerHTML=ntfBox()}).catch(()=>{const b=$('#ntfB p');if(b)b.textContent='Настройки сейчас недоступны. Попробуй через минуту или набери /notify в боте.'});
 return `<section class="card pad" id="ntfB"><div class="ntf-h"><h2>Уведомления в Telegram</h2>${d?`<label class="ntf-all"><span>${d.mute?'Выключены':'Включены'}</span><input type="checkbox" data-ntf="mute" ${d.mute?'':'checked'} aria-label="Все уведомления"></label>`:''}</div>
 ${!d?'<p class="muted">Загружаю…</p>':`${d.linked?'<p class="small muted">Пишет @'+D.bot+'. Ночью, с 23 до 8, бот молчит.</p>':`<p>Бот пока не знает, куда писать. <a href="https://t.me/${D.bot}?start=1" target="_blank" rel="noopener">Открой @${D.bot}</a> и нажми «Старт».</p>`}<div class="ntf-l${d.mute?' off':''}">${NTF_L.map(([k,t,h])=>`<label class="ntf-i"><span><b>${t}</b><small>${h}</small></span><input type="checkbox" data-ntf="${k}" ${d.ntf[k]?'checked':''}></label>`).join('')}</div>`}</section>`}
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset||!t.dataset.ntf)return;const k=t.dataset.ntf;try{NTF_S=await api('/api/me/notify',k==='mute'?{mute:!t.checked}:{ntf:{[k]:t.checked}});if(k==='mute')$('#ntfB').outerHTML=ntfBox();toast('Сохранено')}catch(x){t.checked=!t.checked;toast(x.message)}});
function wsUn(p){if(p.demo||WS.tab==='chat')return 0;const me=wWho(),rd=(p.read||{})[me]||0;return p.chat.filter(m=>m.by!==me&&m.at>rd).length}
function wsReadSoon(){const p=WS.p;if(document.hidden||!p||p.demo||!p.chat||!p.chat.length)return;const me=wWho(),rd=(p.read||{})[me]||0;if(!p.chat.some(m=>m.by!==me&&m.at>rd)||Date.now()-WS_RD<5000)return;WS_RD=Date.now();(p.read=p.read||{})[me]=Date.now();api(`/api/projects/${p.id}/op`,{op:'read'}).catch(()=>{})}
wsChat=(f=>function(){const h=f.apply(this,arguments);setTimeout(wsReadSoon,300);return h})(wsChat);
