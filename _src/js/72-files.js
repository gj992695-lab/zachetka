/* ===================== выбор и загрузка файлов =====================
   Телефон на Android по обычному полю показывает «Камера / Диктофон / Файлы», галереи там нет. Поэтому спрашиваем сами:
   «Галерея» открывает системную галерею (поле только с картинками и видео), «Файлы» — сразу проводник (showOpenFilePicker), «Камера» — камеру.
   На iPhone системное меню уже содержит медиатеку, камеру и файлы, его не трогаем: только просим фото в JPEG вместо HEIC. */
const FL_A=/Android/i.test(navigator.userAgent),FL_I=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1;
const FL_TG=()=>!!(window.TelegramWebviewProxy||(window.Telegram&&Telegram.WebApp&&Telegram.WebApp.initData)),FL_JPG='image/jpeg,image/png,image/webp,image/gif';
const flParts=i=>(i.accept||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean),flMed=x=>/^(image|video)\//.test(x)||/^\.(jpe?g|png|webp|gif|heic|mp4|mov|webm)$/.test(x);
/* отдаём файлы исходному полю. Пока человек выбирал, страница могла перерисоваться: тогда находим такое же новое поле */
function flPut(inp,key,files){if(!files.length)return;let i=inp;if(!i.isConnected)i=$$('input[type=file]').find(x=>flKey(x)===key);if(!i){toast('Страница обновилась. Выбери файл ещё раз');return}
 const d=new DataTransfer();(i.multiple?files:files.slice(0,1)).forEach(f=>d.items.add(f));i.files=d.files;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}
const flKey=i=>[i.id,i.name,...Object.entries(i.dataset).flat()].join('|');
function flAsk(inp,accept,cam){const key=flKey(inp),t=document.createElement('input');t.type='file';t.accept=accept;t.multiple=inp.multiple&&!cam;if(cam)t.setAttribute('capture','environment');t.className='vh';t.dataset.flTmp='1';t.tabIndex=-1;
 t.addEventListener('change',e=>{e.stopPropagation();const f=[...t.files];t.remove();flPut(inp,key,f)});t.addEventListener('cancel',()=>t.remove());(inp.closest('dialog[open]')||document.body).append(t);t.click()}
let flNo=0;
async function flDisk(inp){if(flNo||!window.showOpenFilePicker||FL_TG())return flAsk(inp,'application/*,text/*');const key=flKey(inp);
 try{const h=await window.showOpenFilePicker({multiple:inp.multiple}),f=await Promise.all(h.map(x=>x.getFile()));flPut(inp,key,f)}catch(e){if(e&&e.name==='AbortError')return;flNo=1;if(navigator.userActivation&&navigator.userActivation.isActive)flAsk(inp,'application/*,text/*');else toast('Не получилось открыть файлы. Нажми ещё раз')}}
function flPick(inp,k){const p=flParts(inp);if(k==='g')flAsk(inp,p.length?p.filter(flMed).join(','):'image/*,video/*');else if(k==='c')flAsk(inp,'image/*',1);else if(k==='f')flDisk(inp)}
function flSheet(inp){const d=document.createElement('dialog');d.className='fl-sh';d.setAttribute('aria-label','Откуда взять файл');
 const ic=x=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x}</svg>`;
 d.innerHTML=`<div class="fl-b"><p>${inp.multiple?'Что прикрепить?':'Откуда взять файл?'}</p><div class="fl-g"><button type="button" data-fl="g"><i class="a">${ic('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.800"/><path d="M4 17l5-5 4 4 2.500-2.500L21 18"/>')}</i>Галерея</button><button type="button" data-fl="f"><i class="b">${ic('<path d="M3 7a2 2 0 012-2h4l2 2.500h8a2 2 0 012 2V17a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>')}</i>Файлы</button><button type="button" data-fl="c"><i class="c">${ic('<path d="M4 8h3l1.500-2.500h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.500"/>')}</i>Камера</button></div><button type="button" class="fl-x" data-fl="">Отмена</button></div>`;
 d.addEventListener('click',e=>{const b=e.target.closest('[data-fl]');if(e.target!==d&&!b)return;e.stopPropagation();const k=b?b.dataset.fl:'';d.close();if(k)flPick(inp,k)});
 d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal()}
document.addEventListener('click',e=>{const i=e.target;if(!i||i.type!=='file'||i.dataset.flTmp)return;const p=flParts(i);
 if(FL_I&&p.includes('image/*'))i.accept=p.map(x=>x==='image/*'?FL_JPG:x).join(',');
 if(!FL_A||!window.HTMLDialogElement||i.disabled)return;if(p.length&&(p.every(flMed)||!p.some(flMed)))return;e.preventDefault();e.stopPropagation();flSheet(i)},true);

/* фото перед отправкой: HEIC с iPhone превращаем в JPEG (его открывают все), огромные снимки уменьшаем до 2560 точек — текст на фото остаётся читаемым */
const flHeic=f=>/^image\/hei[cf]/.test(f.type)||/\.hei[cf]$/i.test(f.name||'');
async function flOpen(f){try{return await createImageBitmap(f)}catch{const u=URL.createObjectURL(f);try{const m=new Image();m.src=u;await m.decode();return m}finally{setTimeout(()=>URL.revokeObjectURL(u),2e4)}}}
async function flFix(f){const h=flHeic(f);if(!h&&!(f.type==='image/jpeg'&&f.size>2.5e6))return f;try{const b=await flOpen(f),W=b.naturalWidth||b.width,H=b.naturalHeight||b.height,k=Math.min(1,2560/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);const o=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));if(!o||!h&&o.size>=f.size)return f;return new File([o],(f.name||'photo').replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'})}catch{return f}}

/* одна отправка на весь сайт: с процентами и повтором, если связь моргнула */
function upGo(f,onp){let left=2;const go=()=>new Promise((ok,bad)=>{const x=new XMLHttpRequest();x.open('POST',API+'/api/files');x.setRequestHeader('content-type',f.type||'application/octet-stream');x.setRequestHeader('x-name',encodeURIComponent(f.name));xhrAuth(x);
  x.upload.onprogress=e=>{if(e.lengthComputable&&onp)onp(Math.round(e.loaded/e.total*100))};x.onload=()=>{let j={};try{j=JSON.parse(x.responseText)}catch{}x.status>199&&x.status<300?ok(j):bad(new Error(j.error||'Не удалось загрузить'))};x.onerror=()=>bad(Object.assign(new Error('Нет связи с сервером'),{net:1}));x.send(f)});
 const run=()=>go().catch(async e=>{if(!e.net||!left--)throw e;if(navigator.onLine===false)await new Promise(r=>{const t=setTimeout(r,2e4);addEventListener('online',()=>{clearTimeout(t);r()},{once:true})});else await new Promise(r=>setTimeout(r,1500));if(onp)onp(0);return run()});return run()}
/* полоска загрузки внизу: появляется, если файл едет дольше полсекунды */
let upN=0;function upBar(name){const id=++upN;let e=null,p=0;const draw=()=>{if(!e||id!==upN)return;$('b',e).textContent=p>=100?'Почти готово…':`${p}%`;$('i',e).style.width=p+'%'},t=setTimeout(()=>{e=$('#upBar');if(!e){e=document.createElement('div');e.id='upBar';e.setAttribute('role','status');document.body.append(e)}e.innerHTML=`<span></span><b></b><u><i></i></u>`;$('span',e).textContent=`Загружаю «${name}»`;draw()},500);
 return{set(v){p=v;draw()},end(){clearTimeout(t);if(e&&id===upN)e.remove()}}}
{const _u=WB.upload;WB.upload=async function(file){if(!(await useApi()&&apiTok()))return _u.call(this,file);const b=upBar(file.name||'файл');try{const j=await upGo(await flFix(file),v=>b.set(v));return{...j,url:API+j.url}}finally{b.end()}}}
