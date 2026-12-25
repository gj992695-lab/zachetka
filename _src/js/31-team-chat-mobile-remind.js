/* страховка: если первая отрисовка упала до загрузки всех модулей, рисуем страницу ещё раз */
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
/* настройки уведомлений бота: то же меню, что /notify в Telegram */
const NTF_L=[['msg','Непрочитанные сообщения','Одна сводка не чаще раза в 2 часа. Прочитал на сайте — в Telegram не придёт'],['task','Задачи и сроки проектов','Перед сроком и если срок прошёл, а карточка не в «Готово»'],['dl','Мои дедлайны','Накануне вечером и за 4 часа'],['mdl','Сроки Moodle','Накануне вечером и за 4 часа'],['sched','Расписание утром','В 7:30: пары на сегодня вместе со своими и что сдать'],['pre','За 30 минут до пары','Перед первой парой и после больших перерывов'],['forum','Форум и ответы на отзывы','Когда ответили в темах, за которыми ты следишь, упомянули тебя или ответили на твой отзыв']];
NTF_L.push(['game','Приглашения в игры','Когда зовут в шахматы или морской бой, а тебя нет на сайте']);
const NTF_P=['tgfind','Находить меня по нику в Telegram','Кто знает твой @ник целиком, сможет написать тебе и добавить в проект. Выключишь — останется только логин'];
let NTF_S=null;
function ntfBox(){const d=NTF_S;if(!d)api('/api/me/notify').then(r=>{NTF_S=r;const b=$('#ntfB');if(b)b.outerHTML=ntfBox()}).catch(()=>{const b=$('#ntfB p');if(b)b.textContent='Настройки сейчас недоступны. Попробуй через минуту или набери /notify в боте.'});
 return `<section class="card pad" id="ntfB"><div class="ntf-h"><h2>Уведомления в Telegram</h2>${d?`<label class="ntf-all"><span>${d.mute?'Выключены':'Включены'}</span><input type="checkbox" data-ntf="mute" ${d.mute?'':'checked'} aria-label="Все уведомления"></label>`:''}</div>
 ${!d?'<p class="muted">Загружаю…</p>':`${d.linked?'<p class="small muted">Пишет @'+D.bot+'. Ночью, с 23 до 8, бот молчит.</p>':`<p>Бот пока не знает, куда писать. <a href="https://t.me/${D.bot}?start=1" target="_blank" rel="noopener">Открой @${D.bot}</a> и нажми «Старт».</p>`}<div class="ntf-l${d.mute?' off':''}">${NTF_L.filter(([k])=>k in d.ntf).map(([k,t,h])=>`<label class="ntf-i"><span><b>${t}</b><small>${h}</small></span><input type="checkbox" data-ntf="${k}" ${d.ntf[k]?'checked':''}></label>`).join('')}</div>${'tgfind'in d.ntf?`<h3 class="tn-h">Кто меня найдёт</h3><div class="ntf-l"><label class="ntf-i"><span><b>${NTF_P[1]}</b><small>${NTF_P[2]}</small></span><input type="checkbox" data-ntf="tgfind" ${d.ntf.tgfind?'checked':''}></label></div>`:''}`}</section>`}
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset||!t.dataset.ntf)return;const k=t.dataset.ntf;try{NTF_S=await api('/api/me/notify',k==='mute'?{mute:!t.checked}:{ntf:{[k]:t.checked}});if(k==='mute')$('#ntfB').outerHTML=ntfBox();toast('Сохранено')}catch(x){t.checked=!t.checked;toast(x.message)}});
function wsUn(p){if(p.demo||WS.tab==='chat')return 0;const me=wWho(),rd=(p.read||{})[me]||0;return p.chat.filter(m=>m.by!==me&&m.at>rd).length}
