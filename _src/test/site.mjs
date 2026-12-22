/* Проверка сайта в браузере.
   node _src/test/site.mjs                        — гость, без сервера (так же запускается на GitHub)
   LATISHA_SERVER=<папка сервера> node _src/test/site.mjs — ещё и вход, предметы, расписание, блокнот, проекты на тестовом сервере */
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const ROOT = path.resolve(import.meta.dirname, '../..'), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.png': 'image/png' };
const web = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT)) return r.writeHead(403).end(); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); let c = 200; if (!fs.existsSync(f)) { f = path.join(ROOT, '404.html'); c = 404; } r.writeHead(c, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => web.listen(0, '127.0.0.1', r)); const BASE = 'http://127.0.0.1:' + web.address().port;
let bad = 0; const ok = (n, v, i = '') => { if (!v) bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : '  → ' + String(i).slice(0, 300))); };
const b = await chromium.launch();
const open = async (mobile, api) => { const c = await b.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 860 }, isMobile: mobile, hasTouch: mobile, locale: 'ru-RU', serviceWorkers: 'block' }); await c.route(u => !u.href.startsWith(BASE) && !(api && u.href.startsWith(api)), r => r.abort()); if (api) await c.addInitScript(a => { try { localStorage.setItem('latisha_apiBase', JSON.stringify(a)); } catch {} }, api); const p = await c.newPage(), errs = []; p.on('pageerror', e => { if (!/appendChild/.test(e.message)) errs.push(e.message); }); return { c, p, errs }; };
const text = p => p.locator('#main').innerText(), wide = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2);
for (const mobile of [false, true]) {
  const { c, p, errs } = await open(mobile), k = mobile ? 'телефон' : 'компьютер';
  for (const u of ['/', '/register', '/login', '/rules']) { await p.goto(BASE + u); await p.waitForTimeout(700); const t = await text(p); ok(`гость ${k} ${u}`, t.length > 80 && !/undefined|\[object/.test(t) && !(await wide(p)), t); }
  for (const u of ['/subjects', '/vuc', '/account', '/projects', '/note/s35?t=ct4']) { await p.goto(BASE + u); await p.waitForTimeout(500); ok(`закрыто гостю ${k} ${u}`, /зарегистр/i.test(await text(p)), await text(p)); }
  ok(`без ошибок в коде, ${k}`, !errs.length, errs.join(' | ')); await c.close();
}
/* в публичном коде не должно быть закрытых данных */
const code = fs.readdirSync(ROOT).filter(f => /^app\.\w+\.js$/.test(f)).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('');
ok('в коде нет токенов и хешей', !/\d{8,10}:AA[\w-]{30}|["'][0-9a-f]{64}["']|PRIVATE KEY/.test(code)); ok('в коде нет данных военки', !/Товарищ \(звание\)|рота 11\d/.test(code)); ok('одна сборка на сайте', fs.readdirSync(ROOT).filter(f => /^app\.\w+\.(js|css)$/.test(f)).length === 2);
if (process.env.LATISHA_SERVER) {
  const { stand } = createRequire(import.meta.url)(path.join(path.resolve(process.env.LATISHA_SERVER), 'src/test/stand.js')), S = await stand(BASE);
  try { for (const mobile of [false, true]) {
    const { c, p, errs } = await open(mobile, S.base), k = mobile ? 'телефон' : 'компьютер';
    await p.goto(BASE + '/login'); await p.waitForTimeout(900); ok(`кнопка Telegram, ${k}`, await p.locator('#tglA').count() === 1);
    await p.fill('#admF input[name=u]', 'maxi'); await p.fill('#admF input[name=p]', S.PASS); await p.press('#admF input[name=p]', 'Enter'); await p.waitForFunction('!!S.auth', null, { timeout: 6000 }).catch(() => {}); ok(`вход по паролю, ${k}`, await p.evaluate('!!S.auth'), await text(p)); await p.reload(); await p.waitForTimeout(900); ok(`вход держится, ${k}`, await p.evaluate('!!S.auth'));
    for (const u of ['/', '/subjects', '/teachers', '/account', '/account?tab=subj', '/account?tab=dl', '/account?tab=sched', '/account?tab=nb', '/account?tab=set', '/account?tab=wallet', '/projects', '/project/demo', '/chats', '/moodle', '/events', '/pricing', '/contrib']) { const n = errs.length; await p.goto(BASE + u); await p.waitForTimeout(800); const t = await text(p); ok(`${k} ${u}`, t.length > 40 && !/undefined|\[object/.test(t) && !(await wide(p)) && errs.length === n, errs.slice(n).join(' | ') || t); }
    await p.goto(BASE + '/project/demo'); await p.waitForTimeout(700); await p.locator('.ws-demo a').first().click(); await p.waitForTimeout(500); ok(`выход из демо, ${k}`, /\/projects/.test(p.url()), p.url());
    await p.goto(BASE + '/account?tab=nb'); await p.waitForTimeout(1500); await p.evaluate("(()=>{const n=nbCreate('Проверка');LOC.hash=nbHref(n)})()"); await p.locator('.ProseMirror').first().click(); await p.keyboard.type('текст заметки'); await p.waitForTimeout(2500); await p.reload(); await p.waitForTimeout(1800); ok(`заметка сохранилась, ${k}`, await p.evaluate("NB.list.some(n=>(n.txt||'').includes('текст заметки'))"));
    if (!mobile) { const n = errs.length; await p.goto(BASE + '/account?tab=sched'); await p.waitForTimeout(1200); await p.evaluate("(()=>{const c=[...document.querySelectorAll('[data-ds]')].find(x=>typeof scTapCol==='function'&&x.offsetHeight>300);const r=c.getBoundingClientRect();scTapCol(c,r.top+200)})()"); await p.waitForTimeout(300); await p.fill('#scQs', 'Своя пара').catch(() => {}); await p.waitForTimeout(200); const foc = await p.evaluate("document.activeElement&&document.activeElement.id"); await p.locator('#scQl .sc2-qi').last().click().catch(() => {}); await p.waitForTimeout(700); ok('расписание: добавить пару', errs.length === n && foc === 'scQs' && /Своя пара/.test(await text(p)), errs.slice(n).join(' | ') || foc); }
    ok(`без ошибок в коде после входа, ${k}`, !errs.length, errs.join(' | ')); await c.close();
  } } finally { await S.stop(); }
}
await b.close(); web.closeAllConnections(); web.close(); console.log(bad ? `\nНе прошло: ${bad}` : '\nВсё прошло'); process.exit(bad ? 1 : 0);
