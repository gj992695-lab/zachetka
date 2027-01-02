/* latisha.ru: кэш для быстрой загрузки. Исходник — _src/sw.js, версию и списки файлов подставляет сборка.
   Файлы с хэшем в имени не меняются, их берём из памяти сразу; после обновления сайта качаются только изменившиеся.
   Страница: военка открывается из памяти сразу; остальные — из сети, а если она молчит 0,9 с, то из памяти. */
const V='aadd7a',ST='lt-static',PG='lt-pages',FULL=["/app1.985e0b.js","/app2.469688.js","/app3.3ce777.js","/app1.80775a.css","/app2.66291d.css","/app3.60fd59.css","/app5.746895.js","/app6.103392.js","/app7.e0d54f.js"],LITE=["/vl.130ac7.js","/vl.590650.css","/fonts/jost.55a001.woff2"],SHELL='/404.html';
const slow=()=>{const c=navigator.connection||{};return !!(c.saveData||/2g|3g/.test(c.effectiveType||''))};
const put=async(c,u,o)=>{const r=await fetch(u,o);if(!r.ok)throw new Error(u);await c.put(u,r)};
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(ST);for(const u of slow()?LITE:[...LITE,...FULL])if(!await c.match(u))await put(c,u);
 await put(await caches.open(PG),SHELL,{cache:'reload'});await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==ST&&k!==PG&&k!=='lt-off')await caches.delete(k);
 const p=await caches.open(PG);for(const r of await p.keys())if(new URL(r.url).pathname!==SHELL)await p.delete(r);
 const c=await caches.open(ST);for(const r of await c.keys()){const u=new URL(r.url).pathname;if(/^\/(app\d?|vl|dark)\.[0-9a-f]+\.(js|css)$/.test(u)&&!FULL.includes(u)&&!LITE.includes(u)&&u!=='/dark.8194a7.css'||/^\/fonts\/jost-\d/.test(u))await c.delete(r)}
 await self.clients.claim()})())});
const HASHED=/^\/((app\d?|vl|games|dark)\.[0-9a-f]+\.(js|css)|img\/.+\.[0-9a-f]{6}\.\w+|img\/(vuc|ooe|bzd)\/.+|fonts\/.+|data\/.+\.[0-9a-f]{6}\.json|media\/.+\.webp)$/;
const VUC=/^\/(vuc\/?$|(subject|note)\/vuc-)/;
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||/^\/(tg|live)(\/|$)/.test(u.pathname))return;
 if(r.mode==='navigate'){e.respondWith((async()=>{const shell=await(await caches.open(PG)).match(SHELL);if(shell&&VUC.test(u.pathname))return shell;
  const net=fetch(r,{cache:'no-cache'});if(!shell)return net;
  try{return await Promise.race([net,new Promise(ok=>setTimeout(ok,900)).then(()=>shell)])}catch{return shell}})());return}
 if(HASHED.test(u.pathname)){e.respondWith(caches.open(ST).then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok)c.put(r,res.clone()).catch(()=>{});return res}))}
});
