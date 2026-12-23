/* Собирает лёгкую версию военки: берёт из частей _src/js только те объявления, которые нужны _src/lite/main.js, и всё, на что они ссылаются.
   Код не дублируется: правка в _src/js попадает и в полную, и в лёгкую версию.
   Имя, объявленное в main.js, перекрывает одноимённое из частей (так заменяются тяжёлые вещи: роутер, права, видео).
   KEEP — у больших словарей (картинки, иконки) оставляем только нужные ключи. Обработчики попадают в лёгкую версию, если перед ними стоит пометка lite. */
import {createRequire} from 'module';import fs from 'fs';
const req=createRequire((process.env.LTB||'/tmp/ltbuild2')+'/node_modules/');const acorn=req('acorn');
const parse=s=>acorn.parse(s,{ecmaVersion:2022,ranges:true});
const names=p=>!p?[]:p.type==='Identifier'?[p.name]:p.type==='ObjectPattern'?p.properties.flatMap(q=>names(q.value||q.argument)):p.type==='ArrayPattern'?p.elements.flatMap(names):p.type==='AssignmentPattern'?names(p.left):p.type==='RestElement'?names(p.argument):[];
/* имена, которые кусок кода берёт снаружи: разбор областей видимости, поэтому локальная T не тянет за собой глобальную T */
const scope=req('eslint-scope');
function outer(ast){const sm=scope.analyze(ast,{ecmaVersion:2022,sourceType:'script'}),R=[];(function w(sc){for(const r of sc.references)if(!r.resolved||r.resolved.scope.type==='global')R.push([r.identifier.start,r.identifier.name]);sc.childScopes.forEach(w)})(sm.globalScope);R.sort((x,y)=>x[0]-y[0]);
 return(n,out)=>{let a=0,b=R.length;while(a<b){const m=a+b>>1;R[m][0]<n.start?a=m+1:b=m}for(;a<R.length&&R[a][0]<n.end;a++)out.add(R[a][1])}}
export function pick(src,main,KEEP={},verbose){
 const ast=parse(src),m=parse(main),ids=outer(ast),idsM=outer(m),decl=new Map(),own=new Set();
 for(const n of m.body){if(n.type==='FunctionDeclaration')own.add(n.id.name);if(n.type==='VariableDeclaration')n.declarations.forEach(d=>names(d.id).forEach(x=>own.add(x)))}
 for(const n of ast.body){if(n.type==='FunctionDeclaration')decl.set(n.id.name,{n,t:src.slice(n.start,n.end),p:n.start});if(n.type==='VariableDeclaration')for(const d of n.declarations)for(const x of names(d.id))decl.set(x,{n:d,t:`${n.kind==='const'?'const':'let'} ${src.slice(d.start,d.end)};`,p:d.start,d})}
 const used=new Map(),q=[];const need=s=>{for(const x of s)if(!own.has(x)&&decl.has(x)&&!used.has(x)){used.set(x,decl.get(x));q.push(x)}};
 const r0=new Set();idsM(m,r0);need(r0);
 /* обработчики с пометкой */const ex=[];for(const n of ast.body)if(n.type==='ExpressionStatement'&&src.slice(Math.max(0,n.start-8),n.start)==='/*lite*/'){const z=new Set();ids(n,z);need(z);ex.push(n)}
 const cut=(o,k,s)=>{const ps=o.properties.filter(p=>k===true||(p.key.name||p.key.value) in k);return '{'+ps.map(p=>{const nm=p.key.name||p.key.value,kk=k===true||k[nm]===1?true:k[nm];if(kk!==true&&p.value.type==='ObjectExpression')return JSON.stringify(nm)+':'+cut(p.value,kk,s);ids(p.value,s);return src.slice(p.start,p.end)}).join(',')+'}'};
 while(q.length){const x=q.pop(),v=used.get(x),s=new Set();if(KEEP[x]&&v.d&&v.d.init.type==='ObjectExpression'){v.t=`const ${x}=${cut(v.d.init,KEEP[x],s)};`}else ids(v.n,s);need(s)}
 /* словари дописывают в разных частях: Object.assign(PX,{…}) */
 for(const n of ast.body){const c=n.type==='ExpressionStatement'&&n.expression;if(c&&c.type==='CallExpression'&&c.callee.type==='MemberExpression'&&c.callee.property.name==='assign'&&c.arguments[0].type==='Identifier'&&KEEP[c.arguments[0].name]&&used.has(c.arguments[0].name)&&c.arguments[1].type==='ObjectExpression'){const x=c.arguments[0].name,t=`Object.assign(${x},${cut(c.arguments[1],KEEP[x],new Set())});`;if(!t.includes(',{})'))used.set(x+'@'+n.start,{t,p:n.start})}}
 for(const n of ex)used.set('on@'+n.start,{t:src.slice(n.start,n.end),p:n.start});
 const seen=new Set(),out=[...used.entries()].sort((a,b)=>a[1].p-b[1].p).filter(([,v])=>!seen.has(v.t)&&seen.add(v.t));
 if(verbose)console.log(out.map(([k,v])=>[v.t.length,k]).sort((a,b)=>b[0]-a[0]).slice(0,verbose).map(x=>x.join(' ')).join('\n'),'\nвсего',out.length,out.reduce((s,x)=>s+x[1].t.length,0));
 return out.map(x=>x[1].t).join('\n')+'\n'+main}

/* Оставляет только те правила CSS, чьи классы и id встречаются в тексте (код лёгкой версии плюс её разметка) */
export function purge(css,text){const ct=req('css-tree');const W=new Set(text.match(/[A-Za-z0-9_-]+/g)),ast=ct.parse(css),anim=new Set();
 ct.walk(ast,{visit:'Rule',enter(n,item,list){if(this.atrule&&/keyframes$/.test(this.atrule.name))return;if(n.prelude.type!=='SelectorList')return;n.prelude.children=n.prelude.children.filter(sel=>{let ok=true;ct.walk(sel,x=>{if((x.type==='ClassSelector'||x.type==='IdSelector')&&!W.has(x.name)){/* внутри :not() и :is() отсутствие класса не мешает */ok=ok&&inNot(sel,x)}});return ok});if(n.prelude.children.isEmpty)list.remove(item)}});
 function inNot(sel,x){let r=false;ct.walk(sel,p=>{if(p.type==='PseudoClassSelector'&&(p.name==='not'||p.name==='is')&&p.children){let has=false;p.children.forEach(c=>ct.walk(c,y=>{if(y===x)has=true}));if(has)r=true}});return r}
 ct.walk(ast,{visit:'Declaration',enter(n){if(/^animation/.test(n.property))ct.generate(n.value).split(/[\s,()]+/).forEach(w=>anim.add(w))}});
 ct.walk(ast,{visit:'Atrule',enter(n,item,list){if(/keyframes$/.test(n.name)&&!anim.has(ct.generate(n.prelude)))list.remove(item);if(n.name==='font-face'&&!/'?Jost/.test(ct.generate(n.block)))list.remove(item)}});
 for(let k=0;k<3;k++)ct.walk(ast,{visit:'Atrule',enter(n,item,list){if(/^(media|supports|container)$/.test(n.name)&&n.block&&n.block.children.isEmpty)list.remove(item)}});
 return ct.generate(ast)}
/* на телефоне нет наведения: без этого кнопка после нажатия остаётся в цвете «наведено», пока не тронешь другое место.
   Правила, где наведение на блок показывает что-то внутри него, не трогаем. */
export function touch(css){const ct=req('css-tree'),ast=ct.parse(css);const own=sel=>{const t=ct.generate(sel);return /:hover/.test(t)&&!/:hover[^ >+~]*[ >+~]/.test(t)&&!/\([^)]*:hover/.test(t)};
 ct.walk(ast,{visit:'Rule',enter(n,it,list){if(!list||n.prelude.type!=='SelectorList'||this.atrule&&/hover|keyframes/.test(this.atrule.name+ct.generate(this.atrule.prelude||{type:'Raw',value:''})))return;
  const h=[],r=[];n.prelude.children.forEach(s=>(own(s)?h:r).push(s));if(!h.length)return;
  const m=ct.parse('@media(hover:hover){a{}}').children.first,k=ct.clone(n);k.prelude.children=new ct.List().fromArray(h.map(x=>ct.clone(x)));m.block.children=new ct.List().fromArray([k]);
  if(r.length){n.prelude.children=new ct.List().fromArray(r);list.insert(list.createItem(m),it)}else list.replace(it,list.createItem(m))}});
 return ct.generate(ast)}
