/* Тёмная тема. Собирается сама из всех стилей: каждое цветное свойство повторяется с приставкой [data-dark] и пересчитанным цветом.
   Руками пишем только исключения — _src/dark.css. Файл качают лишь те, у кого тема включена. */
import {createRequire} from 'module';
const T=process.env.LTB,ct=createRequire(T+'/node_modules/')('css-tree');
/* ---------- цвет: sRGB <-> OKLCH ---------- */
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,gam=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
function lch([r,g,b]){[r,g,b]=[r,g,b].map(v=>lin(v/255));const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b),A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;return [.2104542553*l+.793617785*m-.0040720468*s,Math.hypot(A,B),Math.atan2(B,A)]}
function rgb([L,C,h]){for(;;C*=.94){const a=C*Math.cos(h),b=C*Math.sin(h),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3,o=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];if(C<.002||o.every(v=>v>-.001&&v<1.001))return o.map(v=>Math.round(255*gam(Math.min(1,Math.max(0,v)))))}}
const hx=v=>v.toString(16).padStart(2,'0'),str=(c,a)=>a>=1?'#'+c.map(hx).join(''):`rgba(${c.join(',')},${+a.toFixed(3)})`;
function parse(n){if(n.type==='Hash'){let s=n.value;if(!/^([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(s))return null;if(s.length<5)s=[...s].map(x=>x+x).join('');return [[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)),s.length>6?parseInt(s.slice(6),16)/255:1]}
 if(n.type==='Identifier'&&/^(white|black)$/i.test(n.name))return [/white/i.test(n.name)?[255,255,255]:[0,0,0],1];
 if(n.type==='Function'&&/^rgba?$/i.test(n.name)){const k=ct.generate(n).replace(/^\w+\(|\)$/g,'').split(/[\s,/]+/).map(x=>/%$/.test(x)?parseFloat(x)/100:+x);if(k.length<3||k.some(isNaN))return null;return [k.slice(0,3),k[3]===undefined?1:k[3]]}return null}
/* роли: b — фон, t — текст и значки, l — линии и рамки */
const H0=.75;/* тёплый оттенок сайта */
export function turn(c,a,r){const [L,C,h]=lch(c),hue=C<.006?H0:h;
 if(r==='t'){if(L>.76)return str(c,a);const l=C>.055?Math.max(.78-(L<.4?0:.0),L):Math.min(.94,Math.max(.7,.945-(L-.3)*.95));return str(rgb([l,C>.055?Math.min(C,.13):Math.min(C,.012),hue]),a<1&&a<.75?Math.min(1,a*1.15):a)}
 if(r==='l'){if(a<1&&L<.5&&a<.45)return str([255,240,230],Math.min(.4,a*1.1));if(L>.985)return a<.6?str(c,a*.6):str(rgb([.255,.008,hue]),a);if(L>.78)return str(rgb([.36+(1-L)*.35,Math.min(C*.7+.004,.06),hue]),a);if(L<.45)return str(rgb([.8,Math.min(C,.06),hue]),a);return str(c,a)}
 if(a<1){if(L<.4&&a>=.26)return `rgba(0,0,0,${+Math.min(.85,a*1.1).toFixed(2)})`;if(L>.8&&a<.55)return str(c,a*(L>.95?.75:1));if(L<.55&&a<.26)return str([255,240,230],Math.min(.2,a*1.05))}
 if(L>.985)return str(rgb([.255,.009,H0]),a);
 if(L>.8)return str(rgb([Math.min(.43,.285+(1-L)*.55),Math.min(C*.75+.006,.062),hue]),a);
 if(L>.6&&C<.05)return str(rgb([.45,C,hue]),a);
 return str(c,a)}
const ROLE=p=>/^(color|fill|stroke|caret-color|-webkit-text-fill-color|text-decoration(-color)?|-webkit-text-stroke(-color)?)$/.test(p)?'t':/^(border|outline|column-rule|text-emphasis)/.test(p)&&!/radius|image|spacing|collapse|-width$|-style$|offset/.test(p)?'l':/^(background(-color|-image)?|box-shadow|accent-color|scrollbar-color|-webkit-tap-highlight-color|border-image(-source)?)$/.test(p)?'b':'';
const FIXED=/^--(hero|clip)$/;
/* SAME: пиксельная сцена военки нарисована цветами, их не пересчитываем */
let SAME=0;
export function dark(parts,hand){let out='';const css=parts.join('');const ast=ct.parse(css,{parseCustomProperty:true}),use={},col=new Set();
 /* какие переменные — цвета и где они чаще: в тексте, фоне или рамке */
 const has=v=>{let y=0;ct.walk(v,n=>{if(parse(n))y=1;if(n.type==='Function'&&n.name==='var'&&col.has(n.children.first.name))y=1});return y};
 for(let i=0;i<4;i++)ct.walk(ast,n=>{if(n.type==='Declaration'&&n.property.startsWith('--')&&!FIXED.test(n.property)&&n.value.type!=='Raw'&&has(n.value))col.add(n.property)});
 ct.walk(ast,n=>{if(n.type!=='Declaration')return;const r=ROLE(n.property);if(r)ct.walk(n.value,x=>{if(x.type==='Function'&&x.name==='var'){const k=x.children.first.name,u=use[k]=use[k]||{t:0,b:0,l:0};u[r]++}})});
 const main=k=>{const u=use[k]||{t:0,b:1,l:0};return u.t>=u.b&&u.t>=u.l?'t':u.b>=u.l?'b':'l'};
 const conv=(v,r,keep,shadow)=>{const c=ct.clone(v);ct.walk(c,{enter(n,it,list){const p=parse(n);if(p){const t=keep||SAME?str(...p):shadow&&lch(p[0])[0]<.5?str(...p):turn(p[0],p[1],shadow&&lch(p[0])[0]<.985?'l':r);if(it)list.replace(it,list.createItem({type:'Raw',value:t}));return this.skip}
   if(n.type==='Function'&&n.name==='var'){const a=n.children.first;if(col.has(a.name))a.name+='--'+r}
   if(n.type==='Url'&&n.value.startsWith('data:'))n.value=n.value.replace(/%237A5A48/gi,'%23D9B8A2').replace(/%23313135/gi,'%23EDE6E1')}});return ct.generate(c)};
 const sel=s=>{const x=ct.generate(s);if(/^html(?![\w-])/.test(x))return x.replace(/^html/,'html[data-dark]');if(/^:root/.test(x))return x.replace(/^:root/,':root[data-dark]');return '[data-dark] '+x};
 /* золотая плашка и подобные: переход через насыщенный цвет с тёмным текстом оставляем как есть целиком */
 const plate=B=>{let mid=0,ink=0;for(const d of B){if(/^background(-image)?$/.test(d.property)&&/gradient/.test(ct.generate(d.value)))ct.walk(d.value,n=>{const p=parse(n);if(p&&p[1]>.6){const l=lch(p[0]);if(l[0]>.55&&l[0]<.8&&l[1]>.07)mid=1}});if(d.property==='color')ct.walk(d.value,n=>{const p=parse(n);if(p&&lch(p[0])[0]<.45)ink=1})}return mid&&ink};
 function block(rule){const D=[];let bg=null,B=rule.block.children.toArray().filter(d=>d.type==='Declaration');
  const was=SAME;if(plate(B))SAME=1;
  for(const d of B)if(/^background(-color)?$/.test(d.property))ct.walk(d.value,n=>{const p=parse(n);if(p&&!bg&&p[1]>.6)bg=p[0]});
  /* цветная плашка остаётся цветной, значит и тёмный текст на ней тоже */const kept=bg&&(l=>l[0]<=.8&&l[0]>.6&&l[1]>=.05)(lch(bg));
  /* всплывающие окна и меню чуть светлее страницы, иначе их края не видно */const has=(k,x)=>B.some(d=>d.property===k&&x.test(ct.generate(d.value))),pop=!SAME&&has('box-shadow',/\d{2}px/)&&has('position',/absolute|fixed/),up=(p,v)=>pop&&/^background(-color)?$/.test(p)&&/^(#27211f|var\(--card--b\))$/i.test(v)?'#342A25':v;
  for(const d of B){const p=d.property,imp=d.important?'!important':'';if(p.startsWith('--')){if(col.has(p)){for(const r of 'tbl')D.push(`${p}--${r}:${conv(d.value,r)}`);D.push(`${p}:${conv(d.value,main(p))}`)}else if(p==='--chev')D.push(`${p}:${conv(d.value,'t')}`);continue}
   const r=ROLE(p);if(r)D.push(`${p}:${up(p,conv(d.value,r,kept&&r==='t',p==='box-shadow'))}${imp}`)}
  SAME=was;return D.length?`${rule.prelude.children.toArray().map(sel).join(',')}{${D.join(';')}}`:''}
 const go=L=>{let o='';L.forEach(n=>{if(n.type==='Rule'){SAME=/\.(pz-|vz-|vh-c)/.test(ct.generate(n.prelude));o+=block(n);SAME=0}else if(n.type==='Atrule'&&n.block){if(/keyframes$/.test(n.name)){const c=ct.clone(n);let y=0;ct.walk(c,d=>{if(d.type!=='Declaration')return;const r=ROLE(d.property);if(!r)return;y=1;d.value={type:'Raw',value:conv(d.value,r,0,d.property==='box-shadow')}});if(y)o+=ct.generate(c);return}if(/^(font-face|page|property)$/.test(n.name))return;const q=n.prelude?ct.generate(n.prelude):'';if(n.name==='media'&&/^print$/.test(q))return;const x=go(n.block.children);if(x)o+=`@${n.name} ${q}{${x}}`}});return o};
 for(const p of parts){out+=go(ct.parse(p,{parseCustomProperty:true}).children)}return out+hand}
