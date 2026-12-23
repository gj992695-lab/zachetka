/* ===================== мероприятия: одна лента из каналов ВШБ, сайта школы и того, что добавили сами =====================
   Студент добавляет через проверку, админ сразу. Админ закрепляет и скрывает любой анонс для всех, каждый может сохранить себе.
   Сервер: GET /api/events (для всех), /api/events/mine, /save, /act — части 08 и 20 сервера. */
const EVX={r:null,me:null,f:'',err:0};
const EV_KIND=['Карьера','Учёба','Конкурс','Лекция','Спорт','Отдых','Другое'];
const EV_CLR={bs_msu:'orange',vhsbcareer:'teal',msu_bs:'blue','Карьера':'teal','Учёба':'blue','Конкурс':'mustard','Олимпиада':'mustard','Лекция':'violet','Спорт':'maroon','Отдых':'orange','Онлайн':'orange'};
const evOn=()=>API_ON&&!!apiTok()&&!!(window.API_H&&API_H.ev),evAdm=()=>evOn()&&apiRole()==='admin';
const evSite=()=>evLive().map(e=>{const m=MON_G.indexOf(e.m),t=parseD(T0);let d='';if(m>=0&&e.d){const y=t.getFullYear()+(m<t.getMonth()?1:0);d=`${y}-${String(m+1).padStart(2,'0')}-${String(e.d).padStart(2,'0')}`}return{id:'site:'+(e.src||'').split('/').filter(Boolean).pop()?.slice(0,80)||'site:x',title:e.title,text:e.text,date:d,time:e.time||'',kind:e.kind,url:e.src||'',from:e.src?'mgubs.ru':''}});
/* порядок: закреплённые, потом по дате, без даты в конце */
function evAll(){const r=EVX.r||{},hid=r.hid||[],pin=r.pin||[],L=[...(r.own||[]),...(r.events||[]),...evSite()].filter(e=>!hid.includes(e.id)&&!(e.date&&(e.end||e.date)<T0)),k=e=>e.date?(e.date<T0?T0:e.date)+(e.time||'99'):'9';
 return L.map(e=>({...e,pin:pin.includes(e.id)})).sort((a,b)=>b.pin-a.pin||(a.pin?pin.indexOf(a.id)-pin.indexOf(b.id):0)||(k(a)<k(b)?-1:1))}
const EV_I={pin:'<path d="M9 4h6l-1 6 4 4H6l4-4z"/><path d="M12 14v7"/>',star:'<path d="M12 3.500l2.600 5.300 5.900.900-4.250 4.150 1 5.850L12 16.900l-5.250 2.800 1-5.850L3.500 9.700l5.900-.900z"/>'};
function evTile(e){const d=e.date&&parseD(e.date),z=e.end&&parseD(e.end),same=z&&z.getMonth()===d.getMonth();return `<div class="date bg-${EV_CLR[e.ch]||EV_CLR[e.kind]||'mustard'}">${d?`<b class="${z?'w':''}">${d.getDate()}${z?'–'+z.getDate():''}</b><span>${MON_G[d.getMonth()]}${z&&!same?' – '+MON_G[z.getMonth()]:''}</span>`:'<b class="w">скоро</b><span>дата уточняется</span>'}</div>`}
function evCardX(e,o={}){const n=e.date?dDiff(T0,e.date):null,soon=n===null?'':n<0?'идёт сейчас':n===0?'сегодня':n===1?'завтра':'',sv=EVX.me&&(EVX.me.saved||[]).includes(e.id),A=evAdm(),wait=e.status==='wait',b=(a,t,c='')=>`<button type="button" class="link ${c}" data-eva="${a}">${t}</button>`;
 const act=o.mod?b('ok','Опубликовать')+b('no','Отклонить')+b('edit','Править'):o.hid?b('show','Вернуть в ленту'):e.status?b('edit','Править')+b('del','Удалить','ev-d'):A?b(e.pin?'unpin':'pin',e.pin?'Открепить':'Закрепить')+(e.own?b('edit','Править')+b('del','Удалить','ev-d'):b('hide','Скрыть')):'';
 return `<article class="card ev ${e.pin?'ev-p':''}" data-ev="${esc(e.id)}">${evTile(e)}<div class="body"><div class="tags">${e.pin?`<span class="tag ev-pt">${SVG(EV_I.pin)}Закреплено</span>`:''}<span class="tag soon">${esc(e.chName||e.kind||'Мероприятие')}${e.time?', '+esc(e.time):''}</span>${soon?`<span class="tag live">${soon}</span>`:''}${wait&&!o.mod?'<span class="tag">на проверке</span>':e.status==='no'?'<span class="tag ev-no">не опубликовано</span>':''}</div>
 <h3>${esc(e.title)}</h3>${e.place?`<p class="ev-pl"><b>Где:</b> ${esc(e.place)}</p>`:''}${e.reason?`<p class="ev-pl"><b>Причина:</b> ${esc(e.reason)}</p>`:''}${e.text?`<p class="ev-tx">${esc(e.text)}${e.ch&&e.text.length>=420?'…':''}</p><button type="button" class="link ev-more" data-evmore hidden>Читать полностью</button>`:''}${(e.links||[]).length?`<p class="ev-ln small">${e.links.map(l=>{let h='';try{h=new URL(l).hostname.replace(/^www\./,'')}catch{}return h&&/^https:\/\//.test(l)?`<a class="tab" href="${esc(l)}" target="_blank" rel="noopener nofollow">${esc(h)} ↗</a>`:''}).join('')}</p>`:''}
 <div class="ev-b">${e.url&&/^https?:\/\//.test(e.url)?`<a class="link" href="${esc(e.url)}" target="_blank" rel="noopener nofollow">${e.ch?'Пост в Telegram':e.from?'Подробнее на mgubs.ru':'Подробнее'}</a>`:''}${o.mod?`<span class="muted small">от ${esc(e.byName||e.by)}</span>`:''}${act}${evOn()&&!o.mod&&!o.hid&&!e.status?`<button type="button" class="ib ev-s ${sv?'on':''}" data-eva="${sv?'unsave':'save'}" aria-pressed="${!!sv}" aria-label="${sv?'Убрать из сохранённых':'Сохранить себе'}" title="${sv?'Сохранено':'Сохранить себе'}">${SVG(EV_I.star)}</button>`:''}</div></div></article>`}
/* короткий список для главной */
const evTop=n=>evAll().slice(0,n).map(e=>evCardX(e)).join('')||'<div class="card pad"><p class="muted">Скоро здесь появятся новые анонсы.</p></div>';
const evTopDraw=()=>$$('[data-evtop]').forEach(b=>{b.innerHTML=evTop(+b.dataset.evtop);evClamp()});
let evP=null;
function evLoad(fresh){if(evP&&!fresh)return evP;return evP=(async()=>{await API_READY;if(!API_ON)return;try{const r=await api('/api/events'+(fresh?'?r='+Date.now():''));EVX.r=r}catch{EVX.err=1}
 if(evOn())try{EVX.me=await api('/api/events/mine'+(fresh?'?r='+Date.now():''))}catch{}})().finally(()=>setTimeout(()=>{evP=null},fresh?0:60e3))}
function evDraw(){const box=$('#evBox');if(!box){evTopDraw();return}const M=EVX.me||{},A=evAdm(),L=evAll(),sv=L.filter(e=>(M.saved||[]).includes(e.id)),wait=M.wait||[],hid=[...(M.hidden||[]),...evSite().filter(e=>((EVX.r||{}).hid||[]).includes(e.id))],mine=A?[]:(M.mine||[]);
 const T=[['','Все',L.length],...(evOn()?[['my','Сохранённые',sv.length]]:[]),...(A?[['wait','На проверке',wait.length],['hid','Скрытые',hid.length]]:[])];if(!T.some(t=>t[0]===EVX.f)&&EVX.me)EVX.f='';
 $('#evF').innerHTML=T.length>1?T.map(t=>`<button type="button" class="tab" data-evf="${t[0]}" aria-pressed="${t[0]===EVX.f}">${t[1]}${t[2]?` <small>${t[2]}</small>`:''}</button>`).join(''):'';$('#evAdd').hidden=!evOn();
 const none=t=>`<div class="card pad"><p class="muted">${t}</p></div>`,sec=(h,l)=>l.length?`<section class="ev-g">${h?`<h2>${h}</h2>`:''}<div class="evx">${l.join('')}</div></section>`:'';
 if(EVX.f==='my')box.innerHTML=sec('',sv.map(e=>evCardX(e)))||none('Нажми на звёздочку в карточке, и мероприятие появится здесь.');
 else if(EVX.f==='wait')box.innerHTML=sec('',wait.map(e=>evCardX(e,{mod:1})))||none('Новых мероприятий от студентов нет.');
 else if(EVX.f==='hid')box.innerHTML=sec('',hid.map(e=>evCardX(e,{hid:1})))||none('Скрытых анонсов нет.');
 else{const wk=iso(addD2(7)),p=L.filter(e=>e.pin),r=L.filter(e=>!e.pin),a=r.filter(e=>e.date&&e.date<=wk),b=r.filter(e=>e.date>wk),c=r.filter(e=>!e.date);
  box.innerHTML=sec('Ты предложил',mine.map(e=>evCardX(e)))+sec(p.length?'Закреплено':'',p.map(e=>evCardX(e)))+sec('Ближайшие 7 дней',a.map(e=>evCardX(e)))+sec(a.length||p.length?'Позже':'',b.map(e=>evCardX(e)))+sec('Дата уточняется',c.map(e=>evCardX(e)))||none('Сейчас нет анонсов с будущей датой.')}
 evClamp()}
function addD2(n){const d=parseD(T0);d.setDate(d.getDate()+n);return d}
R.events=p=>{EVX.f=(p&&p.f)||'';return{title:`Мероприятия для студентов ${D.uni}`,html:`<div class="wrap"><div class="phead ph-row"><div><h1 tabindex="-1">Мероприятия</h1><p class="d">Анонсы школы, студсовета, карьерного центра и самих студентов.</p></div><button type="button" class="btn btn-o" id="evAdd" ${evOn()?'':'hidden'}>+ Добавить</button></div><div class="cn-row ev-f" id="evF"></div><div id="evBox"></div></div>`,after:async()=>{evDraw();await evLoad();if($('#evBox'))evDraw()}}};
/* ---------- форма ---------- */
function evDlg(e){const A=evAdm(),x=e||{},v=k=>esc(x[k]||'');
 wsOv(`<form id="evForm" class="tf" data-id="${v('id')}" novalidate><h2 class="tf-h">${e?'Мероприятие':'Новое мероприятие'}</h2><textarea name="title" class="tf-t" rows="1" maxlength="140" placeholder="Как называется" aria-label="Название">${v('title')}</textarea>
 <div class="ev-r"><label class="fl">Дата<input type="date" name="date" value="${v('date')}" min="${T0}"></label><label class="fl">Начало<input type="time" name="time" value="${v('time')}"></label></div>
 <div class="ev-r"><label class="fl">Последний день<input type="date" name="end" value="${v('end')}" min="${T0}"></label><label class="fl">Тип<select name="kind">${EV_KIND.map(k=>`<option ${k===(x.kind||'Учёба')?'selected':''}>${k}</option>`).join('')}</select></label></div>
 <label class="fl">Где<input type="text" name="place" maxlength="120" value="${v('place')}" placeholder="Аудитория, адрес или «онлайн»"></label><label class="fl">Ссылка<input type="text" name="url" inputmode="url" maxlength="400" value="${v('url')}" placeholder="Регистрация или пост"></label>
 <textarea name="text" class="tf-n" rows="3" maxlength="2000" placeholder="Что будет и для кого" aria-label="Описание">${v('text')}</textarea>${A&&!e?'<label class="rd"><input type="checkbox" name="pin"><span>Закрепить наверху ленты</span></label>':''}
 <p class="ev-er" role="alert" hidden></p><div class="ws-df"><span class="muted small">${A?'':'Появится в ленте после проверки'}</span><button class="btn btn-o btn-sm">${A?(x.status==='wait'?'Сохранить и опубликовать':'Сохранить'):'Отправить'}</button></div></form>`)}
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='evForm')return;e.preventDefault();const o=f.closest('.ws-ov'),er=$('.ev-er',f),b={id:f.dataset.id};['title','date','time','end','kind','place','url','text'].forEach(k=>b[k]=f[k].value);if(o.classList.contains('saving'))return;er.hidden=true;o.classList.add('saving');
 try{const r=await api('/api/events/save',b);if(f.pin&&f.pin.checked)await api('/api/events/act',{id:r.event.id,act:'pin'});wsOvX();await evLoad(1);evDraw();toast(r.event.status==='ok'?'Мероприятие в ленте':'Отправлено на проверку')}
 catch(x){er.textContent=x.message||'Не получилось сохранить';er.hidden=false;er.scrollIntoView({block:'nearest'})}finally{o.classList.remove('saving')}});
document.addEventListener('click',async e=>{const t=e.target;if(t.closest('#evAdd')){evDlg();return}
 let b=t.closest('[data-evf]');if(b){EVX.f=b.dataset.evf;evDraw();return}
 b=t.closest('[data-eva]');if(!b||b.disabled)return;const act=b.dataset.eva,id=b.closest('[data-ev]').dataset.ev,M=EVX.me||{},x=[...(M.wait||[]),...(M.mine||[]),...((EVX.r||{}).own||[])].find(v=>v.id===id);
 if(act==='edit'){evDlg(x);return}let reason='';
 if(act==='no'){reason=await askDlg('Почему не публикуем?',{input:''});if(!reason||!reason.trim())return}
 if(act==='del'&&!await ask('Удалить мероприятие? Вернуть его не получится.'))return;
 b.disabled=true;try{await api('/api/events/act',{id,act,reason});await evLoad(1);evDraw();const T={pin:'Закреплено для всех',unpin:'Откреплено',hide:'Скрыто. Вернуть можно во вкладке «Скрытые»',show:'Снова в ленте',ok:'Опубликовано',no:'Отклонено, автор узнает причину',del:'Удалено',save:'Сохранено',unsave:'Убрано из сохранённых'};toast(T[act])}catch(q){b.disabled=false;toast(q.message||'Не получилось')}});
/* главная: лента подтягивается после загрузки страницы */
{const _h=R.home;R.home=(...a)=>{const v=_h(...a),af=v.after;v.after=(...z)=>{const r=af&&af(...z);if($('[data-evtop]'))evLoad().then(evTopDraw);return r};return v}}
