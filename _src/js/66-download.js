/* ===== скачивание файлов на компьютере без новой вкладки =====
   Файл в новой вкладке открывает её на миг и закрывает: после этого Firefox иногда рисует страницу со сдвигом вниз на величину прокрутки. */
const dlIn=u=>{const f=document.createElement('iframe');f.hidden=true;f.title='Скачивание файла';f.src=u;
 /* load приходит, только если вместо файла открылась страница, то есть сервер ответил ошибкой */
 f.onload=()=>{let blank=false;try{blank=f.contentDocument&&f.contentDocument.URL==='about:blank'}catch{}if(!blank){f.remove();toast('Файл не скачался. Обнови страницу и попробуй ещё раз.')}};
 document.body.append(f);setTimeout(()=>f.remove(),6e5)};
document.addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const a=e.target.closest&&e.target.closest('a[href]');
 if(!a||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;let u;try{u=new URL(a.href)}catch{return}
 if(u.origin!==new URL(API,location.href).origin||!(/^\/api\/files\//.test(u.pathname)&&a.hasAttribute('download')||u.searchParams.get('dl')==='1'))return;
 if(a.matches('.ch-lbd')||/\.(jpe?g|png|gif|webp|avif|mp4|webm|mov)(\s|$)/i.test(a.textContent))return;
 e.preventDefault();dlIn(u.href)});
/* вернулись на вкладку или в окно: прокрутка на пиксель туда и обратно заставляет браузер заново собрать картинку */
{const re=()=>{if(document.hidden||scrollY<2)return;requestAnimationFrame(()=>{scrollBy({top:-1,behavior:'instant'});requestAnimationFrame(()=>scrollBy({top:1,behavior:'instant'}))})};
 document.addEventListener('visibilitychange',re);addEventListener('focus',re);addEventListener('pageshow',e=>{if(e.persisted)re()})}
