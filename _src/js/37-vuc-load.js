/* ===================== военка: содержимое приходит с сервера =====================
   копия хранится в браузере вошедшего, чтобы раздел открывался сразу, и стирается при выходе */
var VUC_OK=0,VUC_P=null;
function vucFill(b){if(!b||!Array.isArray(b.disc))return false;const set=(a,x)=>a.splice(0,a.length,...(Array.isArray(x)?x:[]));VUC.kick=b.kick||'';['facts','lesson','morning','cases','look','roles','friday'].forEach(k=>{VUC[k]=Array.isArray(b[k])?b[k]:[]});
 set(VUC_DISC0,b.disc.map(d=>({...d})));VUC_OK=1;VB_B=Object.fromEntries(Object.entries(VB_K).map(([k,v])=>[k,VUC[v].slice()]));vbApply();vucApplyDisc(b.disc,false);set(VUC_S0,b.s0);set(VUC_QS,b.qs);set(VUC_TCH0,b.tch0);set(VUC_LEAD0,b.lead0);VUC_PAGE0.sched=b.sched0||[];return true}
function vucNeed(name,arg){return !VUC_OK&&(name==='vuc'||name==='vp'||/^vuc-/.test(arg||''))}
/* данные раздела с сервера: один запрос на всех, повторно — не раньше чем через 20 секунд */
let VUC_F=null,VUC_FT=0;
function vucFresh(){if(VUC_F&&Date.now()-VUC_FT<20000)return VUC_F;VUC_FT=Date.now();return VUC_F=wLoad(VUC_KEY).catch(e=>{VUC_F=null;throw e})}
/* копия в браузере: раздел открывается сразу и без сети */
function vucKeep(){const g=WPG[VUC_KEY];if(g&&g.data&&g.data.base)store.set('vucD',{base:g.data.base,disc:g.data.disc||null,x:vbPick(g.data),at:Date.now()})}
function vucLoad(){return VUC_P||(VUC_P=(async()=>{try{await API_READY;if(!S.auth)throw new Error('Войди на сайт, чтобы открыть раздел.');if(!API_ON)throw new Error('Сервер сейчас недоступен. Попробуй через минуту.');const r=await vucFresh(),d=r&&r.data;if(!d||!vucFill(d.base))throw new Error('Раздел пока не загрузился. Попробуй ещё раз.');vucSync();vucKeep();return true}finally{VUC_P=null}})())}
R.vucwait=()=>({title:`Военка — ${D.brand}`,html:'<div class="wrap"><section class="sec"><div class="card pad" id="vucW"><p class="muted">Загружаю раздел…</p></div></section></div>',after:async()=>{try{await vucLoad();if($('#vucW'))route()}catch(e){const b=$('#vucW');if(!b)return;if(e.status===401||!S.auth||!apiTok()){store.set('after_to',{to:location.pathname+location.search,at:Date.now()});b.innerHTML='<p>Вход на сайт закончился. Войди ещё раз, и раздел откроется.</p><a class="btn btn-o btn-sm" href="/login">Войти</a>';return}b.innerHTML=`<p>${esc(e.message)}</p><button type="button" class="btn btn-o btn-sm" data-vucre>Повторить</button>`}}});
document.addEventListener('click',e=>{if(e.target.closest('[data-vucre]'))route()});
try{store.set('vucDisc',null);const c=store.get('vucD',null);if(S.auth&&c&&c.x)VB_C=c.x;if(S.auth&&c&&vucFill(c.base)&&c.disc)vucApplyDisc(c.disc,false)}catch{}
/* предметы военки нужны и в поиске, и в расписании — подгружаем в фоне после входа */
{const bg=()=>{if(S.auth&&!VUC_OK)vucLoad().catch(()=>{})};API_READY.then(()=>setTimeout(bg,1200));addEventListener('hashchange',()=>setTimeout(bg,1500));const _sh=shell;shell=function(){const r=_sh.apply(this,arguments);if(S.auth)setTimeout(bg,300);return r}}
document.addEventListener('click',e=>{if(e.target.closest('#logout,#admOut,#admOut2')){store.set('vucD',null);VUC_OK=0;VB_C=null;VUC.disc=[];VSUBJ.length=0}},true);
