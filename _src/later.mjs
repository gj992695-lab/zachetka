/* Делит полную версию на две части: «сразу» (всё, что выполняется при показе основных страниц) и «потом» (остальное).
   Список «потом» лежит в later.json: имена объявлений, которые при показе основных страниц ни разу не вызвались (снято покрытием в Chrome).
   Новое имя по умолчанию попадает в «сразу», поэтому забытая запись ничего не ломает, только чуть утяжеляет первую загрузку.
   Переносятся лишь объявления без побочных действий: функции, стрелки, R.страница, словари, которыми больше никто не пользуется.
   Обработчики click/submit/change/input остаются на своих местах по порядку, но их тело едет «потом»: до загрузки нажатия ждут (00-lazy.js). */
import {createRequire} from 'module';
const req=createRequire((process.env.LTB||'/tmp/ltbuild2')+'/node_modules/'),acorn=req('acorn'),scope=req('eslint-scope');
const FN=n=>n&&/^(ArrowFunctionExpression|FunctionExpression)$/.test(n.type);
export function later(files,list){const L=new Set(list),src=files.map(f=>f.t).join(''),ast=acorn.parse(src,{ecmaVersion:2023,ranges:true});
 const sm=scope.analyze(ast,{ecmaVersion:2023,sourceType:'script'}),inFn=new Set(),refs=new Map(),wr=new Set();
 (function w(sc,fn){const f=fn||sc.type==='function';for(const r of sc.references){const g=!r.resolved||r.resolved.scope.type==='global';if(!g)continue;const n=r.identifier.name;if(r.isWrite()&&!r.init)wr.add(n);if(!refs.has(n))refs.set(n,[]);refs.get(n).push([r.identifier.start,f])}sc.childScopes.forEach(c=>w(c,f))})(sm.globalScope,false);
 /* R.x: сколько раз присвоено и читается ли при запуске */
 const rx={};for(const m of src.matchAll(/\bR\.(\w+)(=(?!=))?/g))(rx[m[1]]=rx[m[1]]||[]).push(!!m[2]);
 const top=n=>(refs.get(n)||[]).some(r=>!r[1]);
 const pure=n=>{let ok=true;(function w(x){if(!x||typeof x!=='object'||!ok)return;if(Array.isArray(x)){x.forEach(w);return}if(!x.type)return;if(FN(x))return;if(/^(CallExpression|NewExpression|AssignmentExpression|UpdateExpression|AwaitExpression|TaggedTemplateExpression|ClassExpression)$/.test(x.type)){ok=false;return}for(const k in x)if(k!=='range')w(x[k])})(n);return ok};
 const cut=[],names=[],routes=[];let hs=0;const data=[],done=new Set();
 /* цепочки «const _x=x; x=function(){… _x() …}»: если x при показе не вызывается, уезжает вся цепочка, порядок обёрток тот же */
 const rr=new Map();(function w(x,f){if(!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(y=>w(y,f));return}if(!x.type)return;if(x.type==='MemberExpression'&&!x.computed&&x.object.type==='Identifier'&&x.object.name==='R'){const k='R.'+x.property.name;if(!rr.has(k))rr.set(k,[]);rr.get(k).push([x.start,f])}const g=f||FN(x)||x.type==='FunctionDeclaration';for(const k in x)if(k!=='range'&&k!=='type')w(x[k],g)})(ast.body,false);
 const chain=new Map(),keyOf=e=>e.type==='Identifier'?e.name:e.type==='MemberExpression'&&!e.computed&&e.object.name==='R'?'R.'+e.property.name:'';
 for(const n of ast.body){let k='',t='';if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'&&n.expression.operator==='='&&FN(n.expression.right)){k=keyOf(n.expression.left);t='set'}else if(n.type==='FunctionDeclaration'){k=n.id.name;t='decl'}else if(n.type==='VariableDeclaration'&&n.declarations.length===1&&n.declarations[0].id.type==='Identifier'){const d=n.declarations[0];if(d.init&&keyOf(d.init)){k=keyOf(d.init);t='save'}else if(FN(d.init)&&n.kind==='let'){k=d.id.name;t='decl'}}
  if(!k||!L.has(k))continue;if(!chain.has(k))chain.set(k,[]);chain.get(k).push([n,t])}
 for(const [k,C] of chain){if(C.length<2||!C.some(c=>c[1]==='set'))continue;const isR=k.startsWith('R.'),R0=isR?rr.get(k)||[]:refs.get(k)||[],inC=p=>C.some(c=>p>=c[0].start&&p<c[0].end);if(!isR&&!C.some(c=>c[1]==='decl'))continue;
  if(R0.some(r=>!r[1]&&!inC(r[0])))continue;/* сохранённое прежнее имя никто другой при запуске не читает */if(C.some(c=>c[1]==='save'&&(refs.get(c[0].declarations[0].id.name)||[]).some(r=>!r[1]&&!inC(r[0]))))continue;
  for(const [n,t] of C){cut.push([n.start,n.end,'']);done.add(n);if(t==='save')names.push(n.declarations[0].id.name)}isR?routes.push(k.slice(2)):names.push(k)}
 for(const n of ast.body){if(done.has(n))continue;
  if(n.type==='FunctionDeclaration'){const x=n.id.name;if(L.has(x)&&!wr.has(x)&&!top(x)){cut.push([n.start,n.end,'']);names.push(x)}}
  else if(n.type==='VariableDeclaration'&&n.kind==='const'){const D=n.declarations;/* одна строка const может держать несколько стрелок: переносим по одной */
   const go=D.map(d=>d.id.type==='Identifier'&&FN(d.init)&&L.has(d.id.name)&&!top(d.id.name));
   if(go.some(Boolean)){const stay=D.filter((d,i)=>!go[i]);cut.push([n.start,n.end,stay.length?'const '+stay.map(d=>src.slice(d.start,d.end)).join(',')+';':'',D.filter((d,i)=>go[i]).map(d=>'const '+src.slice(d.start,d.end)+';').join('')]);D.forEach((d,i)=>go[i]&&names.push(d.id.name))}
   else if(D.length===1&&D[0].id.type==='Identifier'&&n.end-n.start>160&&!FN(D[0].init)&&pure(D[0].init)&&!top(D[0].id.name))data.push(n)}
  else if(n.type==='ExpressionStatement'){const e=n.expression;
   if(e.type==='AssignmentExpression'&&FN(e.right)){const m=src.slice(e.left.start,e.left.end).match(/^R\.(\w+)$/);if(m&&L.has('R.'+m[1])&&rx[m[1]].length===1){cut.push([n.start,n.end,'']);routes.push(m[1])}}
   else if(e.type==='CallExpression'&&src.slice(e.callee.start,e.callee.end)==='document.addEventListener'&&/^'(click|submit|change|input)'$/.test(src.slice(e.arguments[0].start,e.arguments[0].end))&&FN(e.arguments[1])){const f=e.arguments[1],t=src.slice(f.start,f.end);
    const link=/click/.test(src.slice(e.arguments[0].start,e.arguments[0].end))&&(/href|location|LOC\b/.test(t.slice(0,220))||/closest\('a/.test(t));if(t.length>140&&!link){cut.push([f.start,f.end,`LZ.p(${hs})`,`LZ.h[${hs}]=${t};`]);hs++}}}}
 /* словари, которыми пользуется только «потом» */
 let more=true;const inCut=p=>cut.some(c=>p>=c[0]&&p<c[1]&&!(c[3]&&c[2]&&!c[2].startsWith('LZ')));
 while(more){more=false;for(const n of data){if(n.x)continue;const x=n.declarations[0].id.name;if((refs.get(x)||[]).filter(r=>r[0]!==n.declarations[0].id.start).every(r=>inCut(r[0]))){n.x=1;cut.push([n.start,n.end,'']);names.push(x);more=true}}}
 cut.sort((a,b)=>a[0]-b[0]);for(let i=1;i<cut.length;i++)if(cut[i][0]<cut[i-1][1])throw new Error('later.mjs: куски накладываются: '+src.slice(cut[i][0],cut[i][0]+80));
 const now=[],rest=[];let p=0,end=0;/* выражение может начинаться в одной части и кончаться в следующей */for(const f of files){let o='',r='';const a=end,b=end+=f.t.length;for(const c of cut){if(c[0]<a||c[0]>=b)continue;o+=src.slice(p,c[0])+c[2];r+=(c[3]||src.slice(c[0],c[1]))+'\n';p=c[1]}if(p<b){o+=src.slice(p,b);p=b}now.push({n:f.n,t:o});rest.push({n:f.n,t:r})}
 return{now,rest,names,routes,hs}}

/* Стили делятся так же: в файле остаются правила, чьи классы встречаются в коде первой части, остальные приезжают со второй и встают на СВОИ места.
   Место отмечает пустое правило #zN{} — порядок правил после вставки тот же, что в исходном файле, поэтому вид не меняется. */
export function laterCss(css,text){const ct=req('css-tree'),W=new Set(text.match(/[A-Za-z0-9_-]+/g)),PF=[...new Set([...text.matchAll(/([A-Za-z][\w-]*)(?=\$\{|['"`]\+)/g)].map(m=>m[1]).filter(x=>x.length>1))];
 const known=n=>W.has(n)||PF.some(p=>n.startsWith(p)&&(p.endsWith('-')||n.length-p.length<4));
 const ast=ct.parse(css,{positions:true}),cut=n=>css.slice(n.loc.start.offset,n.loc.end.offset);
 const need=r=>{let any=false;r.prelude.children.forEach(sel=>{let ok=true;ct.walk(sel,{enter(x){if(x.type==='PseudoClassSelector'&&x.children)return this.skip;if((x.type==='ClassSelector'||x.type==='IdSelector')&&!known(x.name))ok=false}});any=any||ok});return any};
 const items=[],anim=[];const add=(core,t)=>{const l=items[items.length-1];if(l&&l.core===core)l.t.push(t);else items.push({core,t:[t]})};
 ast.children.forEach(n=>{if(n.type==='Rule')add(need(n),cut(n));else if(n.type==='Atrule'&&/^(media|supports|container)$/.test(n.name)&&n.block&&!n.block.children.some(c=>c.type!=='Rule')){const h='@'+n.name+' '+ct.generate(n.prelude);let run=null;const fl=()=>{if(run)add(run.core,h+'{'+run.t.join('')+'}')};n.block.children.forEach(c=>{const k=need(c);if(!run||run.core!==k){fl();run={core:k,t:[]}}run.t.push(cut(c))});fl()}
  else if(n.type==='Atrule'&&/keyframes$/.test(n.name))anim.push([ct.generate(n.prelude),cut(n)]);else add(true,cut(n))});
 let core='',k=0;const rest=[];for(const i of items){if(i.core)core+=i.t.join('');else{core+=`#z${k}{}`;rest.push([k++,i.t])}}
 const kr=[];for(const [n,t] of anim)if(core.includes(n))core+=t;else kr.push(t);if(kr.length){core+=`#z${k}{}`;rest.push([k,kr])}
 return{core,rest}}
