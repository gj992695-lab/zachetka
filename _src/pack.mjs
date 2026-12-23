/* Сборка сайта. Запускает _src/build.sh.
   Полная версия режется на куски app1…app5 (.js) и app1…app3 (.css): после правки человек качает заново только изменившийся кусок.
     Куски выполняются по порядку номеров и делят одну область имён, поэтому порядок частей в _src/js важен.
   Сцена военки (_src/scene/vuc.js) — отдельный файл, его грузит сама страница военки.
   Лёгкая версия военки (vl.*.js, vl.*.css) собирается из тех же частей: _src/lite/pick.mjs берёт только нужные объявления и правила.
   Шапка всех HTML-страниц (шрифт, ранние запросы, список файлов) пишется отсюда — руками её не правим. */
import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';import {createHash} from 'crypto';import {pick,purge} from './lite/pick.mjs';
const T=process.env.LTB,BIN=T+'/node_modules/.bin/',rd=f=>fs.readFileSync(f,'utf8'),sha=b=>createHash('sha1').update(b).digest('hex').slice(0,6);
const jsF=fs.readdirSync('_src/js').sort(),cssF=fs.readdirSync('_src/css').sort(),num=f=>parseInt(f,10);
const JS=[[1,8],[9,17],[18,25],[26,30],[31,99]],CSS=[[1,7],[8,18],[19,99]];
const run=(n,a)=>execFileSync(BIN+n,a,{stdio:['ignore','inherit','inherit']});
const live=new Set();
/* файл с хэшем: старые версии того же имени убираем */
function out(name,ext,buf){const f=`${name}.${sha(buf)}.${ext}`;fs.writeFileSync(f,buf);live.add(f);return '/'+f}
function js(name,src,o=[]){const a=`${T}/${name}.in.js`,b=`${T}/${name}.js`;fs.writeFileSync(a,src);run('terser',[a,'-c','passes=2,keep_fargs=true','-m','--ecma','2020',...o,'-o',b]);return rd(b)}
function css(name,src){const a=`${T}/${name}.in.css`,b=`${T}/${name}.css`;fs.writeFileSync(a,src);run('lightningcss',['--minify',a,'-o',b]);return rd(b)}

/* сцена военки: её имя вписываем в код страницы */
const scene=out('scene','js',js('scene',rd('_src/scene/vuc.js'),['--toplevel']));
const part=f=>rd('_src/js/'+f).replace('/scene.000000.js',scene);
const A=JS.map(([a,b],i)=>out('app'+(i+1),'js',js('app'+(i+1),jsF.filter(f=>num(f)>=a&&num(f)<=b).map(part).join(''))));
const C=CSS.map(([a,b],i)=>out('app'+(i+1),'css',css('app'+(i+1),cssF.filter(f=>num(f)>=a&&num(f)<=b).map(f=>rd('_src/css/'+f)).join(''))));

/* лёгкая военка */
const main=rd('_src/lite/main.js'),KEEP=JSON.parse(rd('_src/lite/keep.json')),liteSrc=pick(jsF.map(part).join(''),main,KEEP);
const LJ=js('vl',liteSrc,['--toplevel']),liteCss=purge(cssF.map(f=>rd('_src/css/'+f)).join('')+rd('_src/lite/lite.css'),LJ+rd('_src/lite/keep.json')+rd('_src/scene/vuc.js'));
const L=[out('vl','js',LJ),out('vl','css',css('vl',liteCss))];

const V=sha([...A,...C,scene,...L].join('|'));
/* ---------- шапка страниц ---------- */
const FONT='/fonts/'+fs.readdirSync('fonts').find(f=>/^jost\.\w+\.woff2$/.test(f));
const EARLY=`<script>try{(function(){var g=function(k){try{return JSON.parse(localStorage.getItem("latisha_"+k)||"null")||""}catch(e){return ""}},B=g("apiBase")||"https://api.latisha.ru",L=g("apiTok"),T=g("apiSess")?"cookie":(/^[0-9a-f]{48}$/.test(L)?L:"");window.__EH=fetch(B+"/api/health").then(function(r){return r.ok?r.json().then(function(j){return{ok:1,j:j}}):{ok:0}}).catch(function(){return null});if(T)window.__EM=fetch(B+"/api/me",{credentials:"include",headers:T==="cookie"?{"x-lt":"1"}:{"x-lt":"1",authorization:"Bearer "+T}}).then(function(r){return r.json().then(function(j){return{s:r.status,j:j,t:T}},function(){return{s:r.status,t:T}})}).catch(function(){return null})})()}catch(e){}</script>`;
const TG=`<script>try{if(/tgWebAppData=/.test(location.hash)||/[?&]tgapp=1/.test(location.search)||sessionStorage.getItem("tgapp")){sessionStorage.setItem("tgapp","1");document.write('<script src="https://telegram.org/js/telegram-web-app.js?57"><\\/script>')}}catch(e){}</script>`;
const link=f=>`<link rel="stylesheet" href="${f}">`,scr=f=>`<script src="${f}" defer></script>`;
/* закрывающий тег внутри строки оборвал бы скрипт */const J=t=>JSON.stringify(t).replace(/<\//g,'<\\/');
const FULL=[...C.map(link),...A.map(scr)].join('\n');
/* страницы, где по адресу может быть военка: вошедшему студенту — лёгкая версия, остальным (админ, правка, гость) — полная */
const PICK=`<script>(function(){var g=function(k){try{return JSON.parse(localStorage.getItem("latisha_"+k)||"null")}catch(e){return null}},p=location.pathname,q=location.search,l=/^\\/(vuc\\/?$|(subject|note)\\/vuc-)/.test(p)&&!/[?&](edit|full|tab|tgapp)=/.test(q)&&g("auth")&&!g("adminSess")&&(g("apiSess")||g("apiTok"))&&!/tgWebAppData=/.test(location.hash);try{if(sessionStorage.getItem("tgapp"))l=0}catch(e){}document.write(l?${J(link(L[1])+scr(L[0]))}:${J(FULL.replace(/\n/g,''))})})()</script>`;
const HERO='<link rel="preload" href="/img/hero-m.7c836a.webp" as="image" media="(max-width:720px)" fetchpriority="high"><link rel="preload" href="/img/hero.327b5b.webp" as="image" media="(min-width:721px)" fetchpriority="high">';
const pages=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(/^[._]|^node_modules$|^tg$|^img$/.test(e.name))continue;const p=path.join(d,e.name);if(e.isDirectory())w(p);else if(e.name.endsWith('.html'))pages.push(p)}})('.');
for(const p of pages){let h=rd(p);const two=p==='404.html'||p==='vuc/index.html';
 const head=['<link rel="preconnect" href="https://api.latisha.ru" crossorigin>',`<script>window.__V="${V}"</script>`,...(p==='vuc/index.html'?[]:[EARLY]),`<link rel="preload" href="${FONT}" as="font" type="font/woff2" crossorigin>`,TG,...(p==='index.html'?[HERO]:[]),two?PICK:FULL,'</head>'].join('\n');
 h=h.replace(/<link rel="preconnect" href="https:\/\/api\.latisha\.ru"[\s\S]*?<\/head>/,()=>head);
 const cut=h.indexOf('</head>');h=h.slice(0,cut)+h.slice(cut).replace(/\n?<script src="\/app[^"]*" defer><\/script>/g,'');
 if(h!==rd(p))fs.writeFileSync(p,h)}
/* ---------- кэш и версия ---------- */
const APP_M=+rd('_src/js/33-core-updates-merge.js').match(/APP_M=(\d+)/)[1];
const sw=rd('_src/sw.js').replace('__V__',V).replace('__FULL__',JSON.stringify([...A,...C])).replace('__LITE__',JSON.stringify([...L,FONT]));fs.writeFileSync('sw.js',sw);
fs.writeFileSync('version.json',JSON.stringify({v:V,m:APP_M})+'\n');
/* убрать старые сборки */
for(const f of fs.readdirSync('.'))if(/^(app\d?|scene|vl)\.[0-9a-f]{6}\.(js|css)$/.test(f)&&!live.has(f))fs.rmSync(f);
const kb=f=>(execFileSync('gzip',['-9c','.'+f]).length/1024).toFixed(1);
console.log('версия',V,'\nполная:',[...A,...C].map(f=>f.slice(1,5)+f.slice(-3)+' '+kb(f)).join(', '),'\nсцена:',kb(scene),'\nлёгкая военка:',L.map(f=>f.slice(-3)+' '+kb(f)).join(', '),'КБ (gzip)');
