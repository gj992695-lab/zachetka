/* Сборка сайта. Запускает _src/build.sh.
   Полная версия режется на куски app1…app5 (.js) и app1…app3 (.css): после правки человек качает заново только изменившийся кусок.
     Куски выполняются по порядку номеров и делят одну область имён, поэтому порядок частей в _src/js важен.
   Лёгкая версия военки (vl.*.js, vl.*.css) собирается из тех же частей: _src/lite/pick.mjs берёт только нужные объявления и правила.
   Шапка всех HTML-страниц (шрифт, ранние запросы, список файлов) пишется отсюда — руками её не правим. */
import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';import {createHash} from 'crypto';import {pick,purge,touch} from './lite/pick.mjs';import {later,laterCss} from './later.mjs';import {dark} from './dark.mjs';
const T=process.env.LTB,BIN=T+'/node_modules/.bin/',rd=f=>fs.readFileSync(f,'utf8'),sha=b=>createHash('sha1').update(b).digest('hex').slice(0,6);
const jsF=fs.readdirSync('_src/js').sort(),cssF=fs.readdirSync('_src/css').sort(),num=f=>parseInt(f,10);
/* первая часть: app1…app3, вторая, отложенная: app5…app7 */const JS=[[0,8],[9,21],[22,99]],LT=[[0,13],[14,25],[26,99]],CSS=[[1,7],[8,18],[19,99]];
const run=(n,a)=>execFileSync(BIN+n,a,{stdio:['ignore','inherit','inherit']});
const live=new Set();
/* файл с хэшем: старые версии того же имени убираем */
function out(name,ext,buf){const f=`${name}.${sha(buf)}.${ext}`;fs.writeFileSync(f,buf);live.add(f);return '/'+f}
function js(name,src,o=[]){const a=`${T}/${name}.in.js`,b=`${T}/${name}.js`;fs.writeFileSync(a,src);run('terser',[a,'-c','passes=2,keep_fargs=true','-m','--ecma','2020',...o,'-o',b]);return rd(b)}
function css(name,src){const a=`${T}/${name}.in.css`,b=`${T}/${name}.css`;fs.writeFileSync(a,touch(src));run('lightningcss',['--minify',a,'-o',b]);return rd(b)}

/* игры: свой файл, качается только в разделе «Игры»; стили едут внутри */
const GMF=fs.readdirSync('_src/games').sort(),GM=out('games','js',js('games',`(()=>{${GMF.filter(f=>f.endsWith('.js')).map(f=>rd('_src/games/'+f)).join('\n')}
{const s=document.createElement('style');s.textContent=${JSON.stringify(css('games',rd('_src/games/games.css')))};document.head.append(s)}})()`));
const part=f=>rd('_src/js/'+f).replace('__GAMES__',GM);
const Z=later(jsF.map(f=>({n:f,t:part(f)})),JSON.parse(rd('_src/later.json'))),take=(L,a,b)=>L.filter(f=>num(f.n)>=a&&num(f.n)<=b).map(f=>f.t).join('');
Z.now[0].t=Z.now[0].t.replace("N:''",()=>`N:'${Z.names.join(' ')}'`);
const A=JS.map(([a,b],i)=>out('app'+(i+1),'js',js('app'+(i+1),take(Z.now,a,b))));
/* стили: первая часть в файлах, остальное — строками внутри app7.js */
const PG0=['index.html','subjects/index.html','teachers/index.html','account/index.html','events/index.html','login/index.html','register/index.html','pricing/index.html','rules/index.html','404.html'].filter(f=>fs.existsSync(f)).map(rd).join(''),TXT=A.map(f=>rd('.'+f)).join('')+PG0,CR=[];
const C=CSS.map(([a,b],i)=>{const x=laterCss(css('app'+(i+1),cssF.filter(f=>num(f)>=a&&num(f)<=b).map(f=>rd('_src/css/'+f)).join('')),TXT);CR.push(x.rest);return out('app'+(i+1),'css',x.core)});
/* тёмная тема: отдельный файл, качают только те, кто её включил */
const DK=out('dark','css',css('dark',dark([...cssF.map(f=>'_src/css/'+f),'_src/lite/lite.css','_src/games/games.css'].map(f=>css('dkp',rd(f))),rd('_src/dark.css'))));
const P=LT.map(([a,b],i)=>out('app'+(i+5),'js',js('app'+(i+5),take(Z.rest,a,b)+(i===LT.length-1?`LZ.css(${JSON.stringify(CR)});LZ.done();`:''))));

/* лёгкая военка */
const main=rd('_src/lite/main.js'),KEEP=JSON.parse(rd('_src/lite/keep.json')),liteSrc=pick(jsF.map(part).join(''),main,KEEP);
const LJ=js('vl',liteSrc,['--toplevel']),liteCss=purge(cssF.map(f=>rd('_src/css/'+f)).join('')+rd('_src/lite/lite.css'),LJ+rd('_src/lite/keep.json'));
const L=[out('vl','js',LJ),out('vl','css',css('vl',liteCss))];

const V=sha([...A,...P,...C,...L,DK].join('|'));
/* ---------- шапка страниц ---------- */
const FONT='/fonts/'+fs.readdirSync('fonts').find(f=>/^jost\.\w+\.woff2$/.test(f));
const EARLY=`<script>try{(function(){var g=function(k){try{return JSON.parse(localStorage.getItem("latisha_"+k)||"null")||""}catch(e){return ""}},B=g("apiBase")||"https://api.latisha.ru",L=g("apiTok"),T=g("apiSess")?"cookie":(/^[0-9a-f]{48}$/.test(L)?L:"");window.__EH=fetch(B+"/api/health").then(function(r){return r.ok?r.json().then(function(j){return{ok:1,j:j}}):{ok:0}}).catch(function(){return null});if(T)window.__EM=fetch(B+"/api/me",{credentials:"include",headers:T==="cookie"?{"x-lt":"1"}:{"x-lt":"1",authorization:"Bearer "+T}}).then(function(r){return r.json().then(function(j){return{s:r.status,j:j,t:T}},function(){return{s:r.status,t:T}})}).catch(function(){return null})})()}catch(e){}</script>`;
const TG=`<script>try{if(/tgWebAppData=/.test(location.hash)||/[?&]tgapp=1/.test(location.search)||sessionStorage.getItem("tgapp")){sessionStorage.setItem("tgapp","1");document.write('<script src="https://telegram.org/js/telegram-web-app.js?57"><\\/script>')}}catch(e){}</script>`;
/* тема: ставим до первой отрисовки, чтобы страница не мигала белым */const THEME=`<script>(function(){window.__D="${DK}";try{var t=JSON.parse(localStorage.getItem("latisha_theme")||'""');if(t==="dark"||t==="auto"&&matchMedia("(prefers-color-scheme:dark)").matches){document.documentElement.setAttribute("data-dark","");document.write('<link rel="stylesheet" id="dkCss" href="${DK}">')}}catch(e){}})()</script>`;
const link=f=>`<link rel="stylesheet" href="${f}">`,scr=f=>`<script src="${f}" defer></script>`;
/* закрывающий тег внутри строки оборвал бы скрипт */const J=t=>JSON.stringify(t).replace(/<\//g,'<\\/');
/* отложенные файлы: страницам, которым нужна вторая часть, пишем их сразу в шапку */
const LATE=`<script>window.__F=${JSON.stringify(P)}</script>`,FULL=[...C.map(link),LATE,...A.map(scr)].join('\n'),HEAVY=FULL+'\n'+P.map(f=>scr(f).replace(' defer',' data-lz defer')).join('\n'),heavy=p=>/^(admin|checkout|contrib|history|projects|forum|proto|thanks|chats|moodle)\//.test(p);
/* страницы, где по адресу может быть военка: вошедшему студенту — лёгкая версия, остальным (админ, правка, гость) — полная */
const PICK=`<script>(function(){var g=function(k){try{return JSON.parse(localStorage.getItem("latisha_"+k)||"null")}catch(e){return null}},p=location.pathname,q=location.search,l=/^\\/(vuc\\/?$|(subject|note)\\/vuc-)/.test(p)&&!/[?&](edit|full|tab|tgapp)=/.test(q)&&g("auth")&&(g("apiSess")||g("apiTok"))&&!/tgWebAppData=/.test(location.hash);try{if(sessionStorage.getItem("tgapp"))l=0}catch(e){}document.write(l?${J(link(L[1])+scr(L[0]))}:${J(FULL.replace(/\n/g,''))})})()</script>`;
/* большая картинка главной нужна только гостю: вошедшему студенту её не качаем */const HERO=`<script>try{if(localStorage.getItem("latisha_auth")!=="true"){var l=document.createElement("link");l.rel="preload";l.as="image";l.fetchPriority="high";l.href=innerWidth>720?"/img/hero.327b5b.webp":"/img/hero-m.7c836a.webp";document.head.append(l)}}catch(e){}</script>`;
const pages=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(/^[._]|^node_modules$|^tg$|^img$/.test(e.name))continue;const p=path.join(d,e.name);if(e.isDirectory())w(p);else if(e.name.endsWith('.html'))pages.push(p)}})('.');
for(const p of pages){let h=rd(p);const two=p==='404.html'||p==='vuc/index.html';
 const head=['<link rel="preconnect" href="https://api.latisha.ru" crossorigin>',`<script>window.__V="${V}"</script>`,...(p==='vuc/index.html'?[]:[EARLY]),`<link rel="preload" href="${FONT}" as="font" type="font/woff2" crossorigin>`,TG,...(p==='index.html'?[HERO]:[]),two?PICK:heavy(p)?HEAVY:FULL,THEME,'</head>'].join('\n');
 h=h.replace(/<link rel="preconnect" href="https:\/\/api\.latisha\.ru"[\s\S]*?<\/head>/,()=>head);
 const cut=h.indexOf('</head>');h=h.slice(0,cut)+h.slice(cut).replace(/\n?<script src="\/app[^"]*"[^>]*><\/script>/g,'');
 if(h!==rd(p))fs.writeFileSync(p,h)}
/* ---------- запрет чужого кода ----------
   Браузер выполняет только наши файлы, telegram.org и встроенные скрипты из этой сборки (по отпечаткам). Код, который кто-то подсунул в текст страницы, не запустится.
   'unsafe-eval' нужен отложенной загрузке (00-lazy.js); обработчики вида onerror="…" он не разрешает. */
const INL=h=>[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]),SH=t=>`'sha256-${createHash('sha256').update(t).digest('base64')}'`;
for(const p of [...pages,'tg/index.html'].filter(f=>fs.existsSync(f))){let h=rd(p).replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/g,'');const k=[...new Set([...INL(h),...INL(LATE)])].map(SH).join(' '),m=`<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'unsafe-eval' https://telegram.org ${k}; worker-src 'self' blob:; object-src 'none'; base-uri 'self'">\n`;
 const i=h.search(/<meta charset[^>]*>/i);if(i<0)throw new Error('нет charset: '+p);const e=h.indexOf('>',i)+1;h=h.slice(0,e)+'\n'+m.trimEnd()+h.slice(e);if(h!==rd(p))fs.writeFileSync(p,h)}
/* ---------- кэш и версия ---------- */
const APP_M=+rd('_src/js/33-core-updates-merge.js').match(/APP_M=(\d+)/)[1];
const sw=rd('_src/sw.js').replace('__V__',V).replace('__FULL__',JSON.stringify([...A,...C,...P])).replace('__DARK__',DK).replace('__LITE__',JSON.stringify([...L,FONT]));fs.writeFileSync('sw.js',sw);
fs.writeFileSync('version.json',JSON.stringify({v:V,m:APP_M})+'\n');
/* убрать старые сборки */
for(const f of fs.readdirSync('.'))if(/^(app\d?|scene|vl|games|dark)\.[0-9a-f]{6}\.(js|css)$/.test(f)&&!live.has(f))fs.rmSync(f);
const kb=f=>(execFileSync('gzip',['-9c','.'+f]).length/1024).toFixed(1);
console.log('версия',V,'| отложено имён:',Z.names.length,', страниц:',Z.routes.join(' '),', обработчиков:',Z.hs,'\nполная:',[...A,...C,...P].map(f=>f.slice(1,5)+f.slice(-3)+' '+kb(f)).join(', '),'\nлёгкая военка:',L.map(f=>f.slice(-3)+' '+kb(f)).join(', '),'КБ (gzip)');
