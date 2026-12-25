/* ---------- люди по нику в Telegram ----------
   Ник пишут как угодно: @ivan, t.me/ivan, https://t.me/ivan. Если человека на сайте нет, приглашение ждёт на сервере, а ссылку на бота студент отправляет сам: первым бот писать не может. */
const TN_RE=/^(?:(?:https?:\/\/)?(?:t|telegram)\.me\/|@)([a-z][a-z0-9_]{3,31})\/?$/i;
const tnOn=()=>!!(window.API_H&&window.API_H.study>=6);
/* 'https://t.me/Ivan' → 'ivan', обычный логин вернётся как есть */
const tnQ=v=>{v=v.trim();const m=v.match(TN_RE);return(m?m[1]:v.replace(/^@/,'')).toLowerCase()};
const tnFree=n=>({login:'@'+n,name:'@'+n,free:1,badge:'на сайте не нашёлся, можно пригласить'});
/* что ждёт человека: k — p проект, g группа, d сообщение */
function tnSheet(nick,k,name){const w={p:[`Как только он зарегистрируется, сразу окажется в проекте «${name}».`,`Зову тебя в проект «${name}» на Латише, это сайт студентов ВШБ. Зарегистрируйся через бота, и сразу попадёшь в команду:`],g:[`Как только он зарегистрируется, получит приглашение в группу «${name}».`,`Зову тебя в группу «${name}» на Латише, это сайт студентов ВШБ. Зарегистрируйся через бота, и увидишь приглашение:`],d:['Сообщение сохранил: он увидит его сразу после регистрации.','Написал тебе на Латише, это сайт студентов ВШБ. Зарегистрируйся через бота, и увидишь сообщение:']}[k],txt=`Привет! ${w[1]} https://t.me/${D.bot}?start=1`;
 const sh=mnSheet(`<div class="mg-1 tn-s"><h2>@${esc(nick)} не нашёлся на сайте</h2><p>${esc(w[0])}</p><p class="mg-hint">Бот не может написать первым, поэтому отправь приглашение сам. Текст уже готов, приглашение ждёт 60 дней.</p><a class="btn btn-o" href="https://t.me/${encodeURIComponent(nick)}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Написать в Telegram</a><button type="button" class="btn btn-oo" data-tncp>Скопировать приглашение</button></div>`);
 $('[data-tncp]',sh).addEventListener('click',async()=>{try{await navigator.clipboard.writeText(txt);toast('Приглашение скопировано')}catch{toast('Не получилось скопировать')}});return sh}
/* добавление в проект: по логину сразу, по нику — если человека ещё нет, предлагаем позвать */
async function tnAdd(v){const m=v.match(TN_RE);if(m&&tnOn()&&!WS.demo){let r;try{r=await api('/api/people?q='+encodeURIComponent('@'+m[1]))}catch(x){toast(x.message);return}
  if(r.free){if(await wsOp('member_inv',{login:'@'+r.free}))tnSheet(r.free,'p',WS.p.name);return}}
 if(await wsOp('member_add',{login:v}))toast('Участник добавлен')}
/* строки «ждёт регистрации» в команде проекта */
const tnRows=(p,lead)=>(p.tinv||[]).map(n=>`<li><span><b>@${esc(n)}</b><small class="muted">Ждёт регистрации</small></span>${lead?`<span><button type="button" class="link" data-tnre="${esc(n)}">Позвать</button><button type="button" class="ib" data-tnx="${esc(n)}" aria-label="Отменить приглашение @${esc(n)}">${I.x}</button></span>`:''}</li>`).join('');
document.addEventListener('click',e=>{const a=e.target.closest('[data-tnre],[data-tnx]');if(!a)return;if(a.dataset.tnre)tnSheet(a.dataset.tnre,'p',WS.p.name);else wsOp('member_invx',{login:'@'+a.dataset.tnx})});
