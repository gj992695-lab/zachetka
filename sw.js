/* latisha.ru: кэш для быстрой загрузки. Исходник — _src/sw.js, версию и списки файлов подставляет сборка.
   Файлы с хэшем в имени не меняются, их берём из памяти сразу; после обновления сайта качаются только изменившиеся.
   Страница: военка открывается из памяти сразу; остальные — из сети, а если она молчит 0,9 с, то из памяти. */
const V='d84a70',ST='lt-static',PG='lt-pages',FULL=["/app1.8ec77c.js","/app2.e0236b.js","/app3.c5872c.js","/app1.3890a0.css","/app2.61a710.css","/app3.62d10a.css","/app5.5ad58f.js","/app6.8bf88e.js","/app7.b6b550.js"],LITE=["/vl.a9e07d.js","/vl.ceccc8.css","/fonts/jost.55a001.woff2"],SHELL='/404.html';
const slow=()=>{const c=navigator.connection||{};return !!(c.saveData||/2g|3g/.test(c.effectiveType||''))};
const put=async(c,u,o)=>{const r=await fetch(u,o);if(!r.ok)throw new Error(u);await c.put(u,r)};
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(ST);for(const u of slow()?LITE:[...LITE,...FULL])if(!await c.match(u))await put(c,u);
 await put(await caches.open(PG),SHELL,{cache:'reload'});await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==ST&&k!==PG)await caches.delete(k);
 const p=await caches.open(PG);for(const r of await p.keys())if(new URL(r.url).pathname!==SHELL)await p.delete(r);
 const c=await caches.open(ST);for(const r of await c.keys()){const u=new URL(r.url).pathname;if(/^\/(app\d?|vl)\.[0-9a-f]+\.(js|css)$/.test(u)&&!FULL.includes(u)&&!LITE.includes(u)||/^\/fonts\/jost-\d/.test(u))await c.delete(r)}
 await self.clients.claim()})())});
const HASHED=/^\/((app\d?|vl)\.[0-9a-f]+\.(js|css)|img\/.+\.[0-9a-f]{6}\.\w+|img\/(vuc|ooe|bzd)\/.+|fonts\/.+|data\/.+\.[0-9a-f]{6}\.json|media\/.+\.webp)$/;
const VUC=/^\/(vuc\/?$|(subject|note)\/vuc-)/;
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||u.pathname.startsWith('/tg/'))return;
 if(r.mode==='navigate'){e.respondWith((async()=>{const shell=await(await caches.open(PG)).match(SHELL);if(shell&&VUC.test(u.pathname))return shell;
  const net=fetch(r,{cache:'no-cache'});if(!shell)return net;
  try{return await Promise.race([net,new Promise(ok=>setTimeout(ok,900)).then(()=>shell)])}catch{return shell}})());return}
 if(HASHED.test(u.pathname)){e.respondWith(caches.open(ST).then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok)c.put(r,res.clone()).catch(()=>{});return res}))}
});
