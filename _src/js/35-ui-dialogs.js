/* ===================== свои окна вместо системных confirm и prompt =====================
   yes(текст) и askIn(текст, значение) вызываются из обработчика нажатия: первый раз открывают окно и возвращают «нет»,
   а после подтверждения то же нажатие повторяется и они возвращают ответ. ask() — обычный вариант с await */
let ASK_R=null;
function askDlg(msg,o={}){return new Promise(done=>{const t=String(msg),q=t.indexOf('?'),head=q>0?t.slice(0,q+1):t,rest=q>0?t.slice(q+1).trim():'',inp=o.input!==undefined,bad=/^(Удалить|Убрать|Отключить|Заблокировать|Сбросить|Закрыть|Выйти)/.test(head),w=(head.match(/^(Удалить|Убрать|Отключить|Заблокировать|Сбросить|Закрыть|Выйти|Закончить|Вернуть|Заменить|Принять|Передать|Сделать|Уйти)/)||[])[1];
 const sel=getSelection(),rg=sel&&sel.rangeCount?sel.getRangeAt(0).cloneRange():null,f=document.activeElement,ov=document.createElement('div');ov.className='ask-ov';
 ov.innerHTML=`<form class="ask" role="${inp?'dialog':'alertdialog'}" aria-modal="true" aria-labelledby="askT"><b id="askT">${esc(head).replace(/\n/g,'<br>')}</b>${rest?`<p>${esc(rest).replace(/\n/g,'<br>')}</p>`:''}${inp?`<input type="text" class="ask-i" value="${esc(o.input||'')}" autocomplete="off">`:''}<div class="ask-b"><button type="button" class="btn btn-oo btn-sm" data-no>Отмена</button><button class="btn btn-sm ${bad&&!inp?'ask-bad':'btn-o'}">${w&&!inp?w:inp?'Готово':'Да'}</button></div></form>`;
 document.body.append(ov);const i=$('.ask-i',ov),b=$('.ask-b button:not([type=button])',ov);if(i){i.focus();i.select()}else b.focus();
 const end=v=>{ov.remove();removeEventListener('keydown',kd,true);if(f&&f.isConnected&&f.focus)f.focus({preventScroll:true});if(rg&&rg.startContainer.isConnected){try{sel.removeAllRanges();sel.addRange(rg)}catch{}}done(v)},kd=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end(null)}else if(e.key==='Tab'){const a=$$('input,button',ov),k=a.indexOf(document.activeElement);e.preventDefault();a[(k+(e.shiftKey?-1:1)+a.length)%a.length].focus()}else e.stopPropagation()};
 addEventListener('keydown',kd,true);['pointerdown','mousedown','click'].forEach(t=>ov.addEventListener(t,e=>{e.stopPropagation();if(t==='click'&&(e.target===ov||e.target.closest('[data-no]')))end(null)}));ov.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();end(i?i.value:true)})})}
const ask=async m=>!!(await askDlg(m));
function askReplay(msg,o){const ev=window.event,t=ev&&ev.target;if(ASK_R&&ASK_R.m===msg){const v=ASK_R.v;ASK_R=null;return v}
 if(!ev||!t)return null;askDlg(msg,o).then(v=>{if(v===null)return;/* меню или список, откуда нажали, мог уже закрыться: на миг возвращаем кнопку на страницу, иначе ответ потеряется */let box=null;if(!t.isConnected){let top=t;while(top.parentNode)top=top.parentNode;box=document.createElement('div');box.hidden=true;box.append(top);document.body.append(box)}ASK_R={m:msg,v};let e;try{e=new ev.constructor(ev.type,ev)}catch{e=new MouseEvent(ev.type,{bubbles:true,cancelable:true})}t.dispatchEvent(e);if(box)box.remove();setTimeout(()=>{ASK_R=null},0)});return null}
function yes(m){return askReplay(m)===true}
function askIn(m,d){return askReplay(m,{input:d||''})}
window.latPrompt=askIn;

