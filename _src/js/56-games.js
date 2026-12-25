/* ===================== Игры: список и вход. Сами игры лежат в _src/games и качаются отдельным файлом =====================
   Пока это проба: в меню раздел видит только администратор, по ссылке /games он открыт всем, кто вошёл. */
const GM_JS='__GAMES__',GM_IMG={lat:'/img/gm_lat.fe2e5f.webp',ste:'/img/gm_ste.47bffd.webp'},GM_N={arrows:'Стрелочки',blocks:'Завал'};
let GM_LD=null;PERSONAL.add('games');
const gmLoad=()=>window.LTG?Promise.resolve():GM_LD=GM_LD||new Promise((ok,no)=>{const s=document.createElement('script');s.src=GM_JS;s.onload=ok;s.onerror=()=>{GM_LD=null;s.remove();no()};document.head.append(s)});
/* какая пара идёт прямо сейчас */
const gmPair=()=>{try{const n=schedNowMin(),x=scItems(T0).find(x=>tMin(x.time)<=n&&n<tMin(schedEnd(x)));return x?x.title:''}catch{return ''}};
const gmApi=()=>({img:GM_IMG,get:()=>store.get('games',{})||{},set:v=>store.set('games',v),loc:(k,v)=>v===undefined?store.get('gm_'+k,null):store.set('gm_'+k,v),go:u=>{LOC.hash=u},pair:gmPair});
async function gmGo(g){try{await gmLoad()}catch{const b=$('#gmBox');if(b)b.innerHTML='<section class="card pad"><b>Игра не загрузилась</b><p class="muted">Нет связи. После первого запуска игры открываются и без интернета.</p><button type="button" class="btn btn-o btn-sm" data-gmre>Повторить</button></section>';return}
 const r=parse();if(r.name!=='games')return;if(GM_N[r.p.g]){window.LTG.open(r.p.g,gmApi());const t=typeof TGA==='object'&&TGA;if(t&&t.disableVerticalSwipes)t.disableVerticalSwipes()}else window.LTG.thumbs(document)}
R.games=p=>{if(!S.auth)return R.login({});const g=(p||{}).g,d=store.get('games',{})||{},ar=d.ar||{},bl=d.bl||{};
 if(GM_N[g])return{title:`${GM_N[g]}: ${D.brand}`,html:'<div class="wrap"><div id="gmBox"><p class="muted" role="status">Загружаю игру…</p></div></div>',after:()=>gmGo(g)};
 return{title:`Игры: ${D.brand}`,html:`<div class="wrap"><div class="phead"><h1 tabindex="-1">Игры</h1><p class="d">Без звука и без интернета. Коты комментируют.</p></div><div id="gmBox" class="gmh">
 <a href="/games?g=arrows"><canvas data-th="arrows" aria-hidden="true"></canvas><div class="gmh-b"><h2>Стрелочки</h2><p>Убери все стрелки с поля. Улетает только та, перед которой пусто.</p><b>${ar.max>1?`Уровень ${ar.lv||ar.max}`:'Начать'}</b></div></a>
 <a href="/games?g=blocks"><canvas data-th="blocks" aria-hidden="true"></canvas><div class="gmh-b"><h2>Завал</h2><p>Фигуры падают, полные ряды исчезают. Тот самый тетрис, только с котом.</p><b>${bl.best?`Рекорд ${bl.best.toLocaleString('ru-RU')}`:'Начать'}</b></div></a></div></div>`,after:()=>gmGo('')}};
document.addEventListener('click',e=>{if(e.target.closest('[data-gmre]'))route()});
/* ушли со страницы игры — экран игры закрывается, партия сохранена */
{const _r=route;route=function(){const r=parse();if(window.LTG&&!(r.name==='games'&&GM_N[r.p.g]))window.LTG.off();return _r.apply(this,arguments)}}
