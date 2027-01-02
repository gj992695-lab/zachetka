/* ===================== промокод прямо в кабинете =====================
   В тарифах карточка стоит наверху, в кабинете под плитками; с тарифом в кабинете это ссылка в карточке «Тариф». */
const pcForm=()=>`<form class="pmc-f" data-pcf novalidate><input type="text" name="code" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="LATISHA-…" aria-label="Промокод"><button class="btn btn-o">Активировать</button><p class="pmc-e" role="alert" hidden></p></form>`;
const pcCard=()=>`<section class="card pad pmc" id="pmcBox">${spr('ste_wave','')}<div><h2>Есть промокод?</h2><p class="muted">Введи его здесь, и материалы откроются сразу. Код дают староста или администратор.</p>${pcForm()}</div></section>`;
/* админу тариф не нужен: вместо поля показываем, где оно у студентов и где создать код */
const pcIsA=()=>S.admin||S.adminSess||apiRole()==='admin';
const pcAdm=()=>`<section class="card pad pmc pmc-a" id="pmcBox"><div><h2>Промокоды</h2><p class="muted">Студент без тарифа видит здесь поле для кода. У тебя открыто всё, поэтому поля нет.</p></div><div class="pmc-ab"><a class="btn btn-o btn-sm" href="/admin?tab=users">Создать промокод</a><button type="button" class="btn btn-oo btn-sm" data-pcv>Как видит студент</button></div></section>`;
document.addEventListener('click',e=>{if(e.target.closest('[data-pcv]'))mnSheet(`<div class="pmc-sh"><p class="muted">Так выглядит у студента, здесь поле не работает.</p><div inert>${pcCard()}</div></div>`)});
{const _rp=R.pricing;R.pricing=(...a)=>{const v=_rp(...a);if(!v||!v.html)return v;
 if(S.auth&&pcIsA())v.html=v.html.replace('</h1></div>',m=>m+pcAdm());
 else if(!S.auth)v.html=v.html.replace('тариф можно включить уже сейчас.','зарегистрируйся, и поле для него появится в кабинете.');
 else v.html=v.html.replace(/<form class="sp-promo"[\s\S]*?<\/form>/,'').replace('</h1></div>',m=>m+pcCard());return v}}
{const _ra=R.account;R.account=p=>{const v=_ra(p);if(!S.auth||(p||{}).tab||!v.html||!v.html.includes('cb-h'))return v;
 if(pcIsA()){v.html=v.html.replace('<div class="cb-g">',m=>pcAdm()+m);return v}
 if(!S.tier)v.html=v.html.replace('<div class="cb-g">',m=>pcCard()+m);
 else v.html=v.html.replace(/(<section class="card pad cb-c"><span class="fl">Тариф<\/span>.*?)(<\/section>)/s,(m,a,b)=>a+(S.sub?`<p class="small muted">Действует до ${subD(S.sub.until)}</p>`:'')+'<button type="button" class="link" data-pco>Ввести промокод</button>'+b);return v}}
document.addEventListener('click',e=>{if(e.target.closest('[data-pco]')){const sh=mnSheet(`<div class="pmc-sh"><h2>Промокод</h2><p class="muted">Если код на твой тариф, дни прибавятся к текущему сроку.</p>${pcForm()}</div>`);setTimeout(()=>{const i=$('.pmc-f input',sh);i&&i.focus()},60)}});
document.addEventListener('input',e=>{const f=e.target.closest&&e.target.closest('[data-pcf]');if(f)$('.pmc-e',f).hidden=true});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-pcf]');if(!f)return;e.preventDefault();const i=f.code,b=$('button',f),er=t=>{const x=$('.pmc-e',f);x.textContent=t;x.hidden=false;i.focus()};if(!i.value.trim())return er('Введи промокод');if(!subOn())return er('Нет связи с сервером. Обнови страницу и попробуй ещё раз');
 b.disabled=true;try{const r=await api('/api/sub/promo',{code:i.value});subApply(r.user)}catch(x){b.disabled=false;return er(x.message)}
 const t=tierBy(S.tier);rerender();
 mnSheet(`<div class="pmc-sh pmc-ok">${spr('lat_heart','')}<h2>Открыт тариф «${esc(t.name)}»</h2><p>До ${subD(S.sub.until)}. ${esc(t.who)}.</p><div><a class="btn btn-o" href="/subjects">К предметам</a><button type="button" class="btn btn-oo" data-pcx>Остаться в кабинете</button></div></div>`)});
document.addEventListener('click',e=>{const x=e.target.closest('.pmc-ok a,[data-pcx]');if(x){x.closest('.mn-sh').close()}});
