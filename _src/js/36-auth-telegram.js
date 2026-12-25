/* ===================== вход одним нажатием через Telegram =====================
   сайт показывает число, бот просит выбрать такое же, и страница входит сама */
const TGL={};
document.addEventListener('click',e=>{if(!e.target.closest('[data-wsdnew]'))return;LOC.hash='/projects';setTimeout(()=>{const b=$('[data-wsnew]');if(b)b.click()},350)});
const TGIC='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M21.6 3.5 2.9 10.9c-1 .4-1 1.6.1 1.9l4.6 1.4 1.8 5.5c.3.8 1.2 1 1.8.4l2.6-2.5 4.8 3.5c.7.5 1.6.1 1.8-.7l3.1-15.2c.2-1.2-.8-2.1-1.9-1.7zM9.6 14.3l8.2-7.2-6.4 8.1-.3 3.1z"/></svg>';
async function tglInit(){const b=$('#tgl');if(!b)return;await API_READY;if(!b.isConnected||!API_ON||!window.API_H||!window.API_H.tgl||S.auth)return;clearTimeout(TGL.t);TGL.go=0;
 try{TGL.d=await api('/api/tglogin',{});TGL.end=Date.now()+TGL.d.ttl*1000-5000}catch{b.innerHTML='';return}
 if(!b.isConnected)return;b.innerHTML=`<a class="btn btn-o btn-full tgl-b" id="tglA" href="${esc(TGL.d.url)}" target="_blank" rel="noopener">${TGIC} Войти через Telegram</a><div class="tgl-or"><span>или по паролю</span></div>`}
function tglStop(msg){clearTimeout(TGL.t);TGL.go=0;const f=$('#admF');if(f)f.classList.remove('tgl-on');tglInit().then(()=>{if(msg){const er=$('#admE');if(er){er.hidden=false;er.textContent=msg}}})}
async function tglPoll(){clearTimeout(TGL.t);if(!TGL.go||!$('#tgl'))return;if(Date.now()>TGL.end)return tglStop('Время вышло. Нажми «Войти через Telegram» ещё раз.');if(TGL.busy)return;TGL.busy=1;let r;
 try{r=await api('/api/tglogin/poll',{id:TGL.d.id,sec:TGL.d.sec})}catch(x){TGL.busy=0;if(x.status===403)return tglStop(x.message);TGL.t=setTimeout(tglPoll,3000);return}TGL.busy=0;
 if(r.st==='ok'){TGL.go=0;apiApply(r.token,r.user,afterTo()||'/');return}
 if(r.st==='no')return tglStop('Вход отменён в Telegram: число не совпало или нажато «Это не я».');if(r.st==='old')return tglStop('Этот вход устарел. Нажми кнопку ещё раз.');
 if(r.st==='reg'){const h=$('.tgl-h');if(h)h.innerHTML='К этому Telegram ещё не привязан аккаунт. Бот поможет зарегистрироваться.'}
 TGL.t=setTimeout(tglPoll,document.hidden?3000:1300)}
document.addEventListener('click',e=>{if(e.target.closest('#tglA')){if(Date.now()>TGL.end){e.preventDefault();tglStop('Страница долго была открыта, я обновил вход. Нажми кнопку ещё раз.');return}TGL.go=1;setTimeout(()=>{const b=$('#tgl'),f=$('#admF');if(!b||!TGL.go)return;f.classList.add('tgl-on');const er=$('#admE');er.hidden=true;b.innerHTML=`<p class="tgl-h" role="status">Нажми в Telegram «Старт», потом это число:</p><p class="tgl-n" aria-label="Число для входа">${TGL.d.n}</p><p class="small muted">Страница войдёт сама. <a href="${esc(TGL.d.url)}" target="_blank" rel="noopener">Открыть бота ещё раз</a></p><button type="button" class="btn btn-oo btn-sm" data-tglx>Войти по паролю</button>`;tglPoll()},120)}
 if(e.target.closest('[data-tglx]'))tglStop()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&TGL.go)tglPoll()});
{const _rl=R.login;R.login=(...a)=>{const v=_rl(...a);if(!S.auth&&v){const af=v.after;v.after=()=>{af&&af();tglInit()}}return v}}

/* содержание конспекта: справа на компьютере, сверху свёрнутым списком на телефоне */
let TOC_O=null;
function noteToc(box){if(TOC_O){TOC_O.disconnect();TOC_O=null}const a=$('.note-toc',box),H=$$('.note-full h3,.note-full h4',box).filter(h=>h.textContent.trim());if(!a||H.length<3)return;
 H.forEach((h,i)=>{h.dataset.toc=i});a.hidden=false;a.innerHTML=`<details ${innerWidth>1000?'open':''}><summary>Содержание</summary><ol>${H.map((h,i)=>`<li class="${h.tagName==='H4'?'l2':''}"><button type="button" data-tocgo="${i}">${esc(h.textContent.trim())}</button></li>`).join('')}</ol></details>`;
 if(window.IntersectionObserver){const on=new Set();TOC_O=new IntersectionObserver(es=>{es.forEach(e=>on[e.isIntersecting?'add':'delete'](+e.target.dataset.toc));if(!on.size)return;const m=Math.min(...on);$$('[data-tocgo]',a).forEach(b=>b.classList.toggle('on',+b.dataset.tocgo===m))},{rootMargin:'-80px 0px -55% 0px'});H.forEach(h=>TOC_O.observe(h))}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tocgo]');if(!b)return;const h=$(`.note-full [data-toc="${b.dataset.tocgo}"]`);if(!h)return;if(innerWidth<=1000)b.closest('details').open=false;h.scrollIntoView({behavior:noMotion?'auto':'smooth',block:'start'})});

