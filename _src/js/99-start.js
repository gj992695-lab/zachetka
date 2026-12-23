/* ===================== запуск =====================
   Первая отрисовка — один раз и только когда загружены все нужные части. */
{const _r=route,fail=x=>{$('#main').innerHTML=`<section class="page"><div class="wrap"><h1>Страница не догрузилась</h1><p class="d">${esc(x.message)}</p><button class="btn btn-o" onclick="location.reload()">Загрузить ещё раз</button></div></section>`},
 wait=()=>{document.documentElement.classList.add('lz');return LZ.load()};
 /* страница споткнулась о функцию из второй части — дожидаемся её и рисуем заново */
 const draw=()=>{try{return _r()}catch(e){if(LZ.on||!LZ.hit)throw e;LZ.hit=0;wait().then(_r,fail)}};
 route=function(){if(!LZ.need())return draw();$('#main').innerHTML='<section class="page"><div class="wrap"><p class="muted" role="status">Загружаю…</p></div></section>';wait().then(route,fail)};
 const go=()=>{draw();LZ.up=1;document.body.classList.add('up');bootGo();if(LZ.on)return;
  /* вторая часть — когда данные страницы уже пришли, но не позже чем через 2,5 с */const ld=()=>LZ.load().catch(()=>{}),t=setTimeout(ld,2500);API_READY.then(()=>setTimeout(()=>{clearTimeout(t);ld()},350))};
 shell();LZ.need()?wait().then(go,fail):go()}
