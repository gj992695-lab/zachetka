/* ===================== страховка прокрутки на телефоне =====================
   Бывает, что после перехода без перезагрузки браузер телефона перестаёт листать страницу. Замечаем это сами: палец провёл по странице
   больше 70 точек, а она не сдвинулась, хотя есть куда. Сначала сдвигаем вручную и просим браузер пересобрать прокрутку, если повторилось — обновляем страницу. */
{let s=null,miss=0,url='';
 const free=t=>{for(let e=t;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){const c=getComputedStyle(e);if(c.position==='fixed'||c.touchAction==='none'||/pan-x/.test(c.touchAction)||/(auto|scroll)/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+1)return false}return true};
 const typed=()=>$$('#main input:not([type=checkbox]):not([type=radio]):not([type=hidden]),#main textarea').some(i=>i.value&&i.value!==i.defaultValue)||!!$('#main [contenteditable=true]');
 document.addEventListener('touchstart',e=>{const t=e.touches[0];s=e.touches.length===1&&t&&e.target.closest&&!e.target.closest('input,textarea,select,canvas,video,[contenteditable=true]')?{x:t.clientX,y:t.clientY,Y:scrollY,t:e.target,mv:0,no:0,at:Date.now()}:null},{passive:true,capture:true});
 document.addEventListener('touchmove',e=>{if(!s)return;const t=e.touches[0];if(e.touches.length>1){s=null;return}s.dx=t.clientX-s.x;s.dy=t.clientY-s.y;if(scrollY!==s.Y)s.mv=1;if(e.defaultPrevented)s.no=1},{passive:true});
 const end=()=>{const q=s;s=null;if(!q||q.mv||q.no||!q.dy||Math.abs(q.dy)<70||Math.abs(q.dx)>Math.abs(q.dy)/2||Date.now()-q.at>1500||!q.t.isConnected||!free(q.t))return;const r=document.documentElement;
  if((window.visualViewport&&visualViewport.scale>1.02)||String(getSelection()))return;
  setTimeout(()=>{const Y=scrollY,max=r.scrollHeight-innerHeight,can=q.dy<0?Y<max-40:Y>40;if(Y!==q.Y){miss=0;return}if(!can||$('.mn-bg,.ws-ov,.dd-bg,dialog[open]'))return;
   if(url!==location.href){url=location.href;miss=0}miss++;
   if(miss>1&&!typed()){let last=0;try{last=+sessionStorage.getItem('scHeal')||0;sessionStorage.setItem('scHeal',Date.now())}catch{}if(Date.now()-last>6e4){location.reload();return}}
   r.style.overflow='hidden';void r.offsetHeight;r.style.overflow='';scrollTo({top:Math.max(0,Math.min(max,Y-q.dy*1.6)),behavior:noMotion?'auto':'smooth'})},260)};
 document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',end,{passive:true})}
