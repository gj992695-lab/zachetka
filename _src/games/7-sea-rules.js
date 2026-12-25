/* ===== правила морского боя. Тот же файл работает на сервере, поэтому внутри нет ничего снаружи =====
   Поле 10×10, клетки 0..99. Флот 4·3·3·2·2·2·1·1·1·1, корабли не касаются. До пяти игроков, каждый против каждого.
   x[клетка]: 1 мимо, 2 попал, 3 потоплен, 4 мина, 5 сундук */
function seaLib(){
 const FL=[4,3,3,2,2,2,1,1,1,1],COST={radar:2,rain:3,shield:3,torp:4,bomb:5},EM=8;
 const nb=c=>{const x=c%10,y=c/10|0,r=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<10&&Y<10)r.push(Y*10+X)}return r};
 const line=(c,n,v)=>{const x=c%10,y=c/10|0;if(v?y+n>10:x+n>10)return null;return Array.from({length:n},(_,i)=>c+i*(v?10:1))};
 const clear=(cs,ships)=>{const t=new Set(ships.flat());return cs.every(c=>nb(c).every(q=>!t.has(q)))};
 function random(R=Math.random){for(;;){const s=[];let bad=0;for(const n of FL){let k=0,q;do{q=line(Math.floor(R()*100),n,R()<.5);if(++k>300){bad=1;break}}while(!q||!clear(q,s));if(bad)break;s.push(q)}if(!bad)return s}}
 /* честная ли расстановка: состав, прямые линии, без касаний */
 function valid(s){if(!Array.isArray(s)||s.length!==FL.length)return false;const L=s.map(q=>Array.isArray(q)?q.length:0).sort((a,b)=>b-a);if(L.join()!==FL.join())return false;for(let i=0;i<s.length;i++){const q=s[i];if(!q.every(c=>Number.isInteger(c)&&c>=0&&c<100))return false;const h=line(q[0],q.length,false),v=line(q[0],q.length,true);if(q.join()!==(h||[]).join()&&q.join()!==(v||[]).join())return false;if(!clear(q,s.filter((_,j)=>j!==i)))return false}return true}
 function make(fleets,fun,R=Math.random){return{f:fun?1:0,t:Math.floor(R()*fleets.length),n:0,win:-1,log:[],p:fleets.map(s=>{const T=new Set(s.flat()),w=[];while(fun&&w.length<3){const c=Math.floor(R()*100);if(!T.has(c)&&!w.includes(c))w.push(c)}return{s,m:w.slice(0,2),g:w[2]??-1,x:{},e:fun?1:0,sh:0,sk:0,out:0,kn:[],a:0,h:0,k:0}})}}
 const alive=S=>S.p.map((q,i)=>q.out?-1:i).filter(i=>i>=0);
 function next(S){for(let k=0;k<12;k++){S.t=(S.t+1)%S.p.length;const q=S.p[S.t];if(q.out)continue;if(q.sk){q.sk--;continue}return}}
 const gain=(S,i,n)=>{if(S.f)S.p[i].e=Math.min(EM,S.p[i].e+n)};
 /* один снаряд в клетку: 0 — туда уже стреляли */
 function fire(S,i,to,c,ev){const q=S.p[to];if(q.x[c])return 0;const w=S.p[i],k=q.s.findIndex(s=>s.includes(c));w.a++;if(k<0){const r=q.m.includes(c)?4:q.g===c?5:1;q.x[c]=r;ev.R.push([c,r]);if(r===4)ev.mine=1;if(r===5){gain(S,i,3);ev.box=1}return r}
  if(q.sh){q.sh=0;ev.sh=1;w.a--;return-1}q.x[c]=2;w.h++;ev.R.push([c,2]);gain(S,i,1);gain(S,to,1);if(q.s[k].every(z=>q.x[z]===2)){q.s[k].forEach(z=>{q.x[z]=3});w.k++;(ev.sunk=ev.sunk||[]).push(q.s[k]);const W=new Set(q.s[k].flatMap(nb));for(const z of W)if(!q.x[z])q.x[z]=q.m.includes(z)?4:1;if(q.s.every(s=>q.x[s[0]]===3)){q.out=S.n+1;ev.out=to}return 3}return 2}
 function act(S,i,a){if(S.win>=0)return{err:'Бой уже закончен'};if(S.t!==i)return{err:'Сейчас не твой ход'};const me=S.p[i],k=String(a&&a.k||'shot'),to=+a.to,c=+a.c;if(k!=='shot'&&!S.f)return{err:'В этом бою без приколов'};if(COST[k]&&me.e<COST[k])return{err:'Не хватает заряда'};
  if(k!=='shield'){if(!(to>=0&&to<S.p.length)||to===i||S.p[to].out||!Number.isInteger(to))return{err:'Выбери другое поле'};if(k!=='rain'&&!(Number.isInteger(c)&&c>=0&&c<100))return{err:'Выбери клетку'}}
  const ev={n:++S.n,i,k,to:k==='shield'?i:to,R:[]};let go=true;
  if(k==='shield'){if(me.sh){S.n--;return{err:'Щит уже стоит'}}me.sh=1}
  else if(k==='radar'){const n=nb(c).filter(z=>S.p[to].s.some(s=>s.includes(z))&&S.p[to].x[z]!==3&&S.p[to].x[z]!==2).length;me.kn.push([to,c,n]);if(me.kn.length>12)me.kn.shift();ev.c=c}
  else if(k==='shot'){const r=fire(S,i,to,c,ev);if(!r){S.n--;return{err:'Сюда уже стреляли'}}go=r===2||r===3||r===5;ev.c=c}
  else if(k==='bomb'){const z=nb(c).filter(q=>!S.p[to].x[q]);if(!z.length){S.n--;return{err:'Тут всё уже открыто'}}ev.c=c;for(const q of z){if(fire(S,i,to,q,ev)<0)break}go=false}
  else if(k==='rain'){const F=[];for(let z=0;z<100;z++)if(!S.p[to].x[z])F.push(z);let h=0;for(let j=0;j<4&&F.length;j++){const z=F.splice(Math.floor(Math.random()*F.length),1)[0];if(S.p[to].x[z])continue;const r=fire(S,i,to,z,ev);if(r<0)break;if(r===2||r===3)h=1}go=!!h}
  else if(k==='torp'){const y=c/10|0,L=a.d?[9,8,7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7,8,9];ev.c=c;ev.d=a.d?1:0;let h=0;for(const x of L){const z=y*10+x,v=S.p[to].x[z];if(v===2||v===3){continue}if(v)continue;const r=fire(S,i,to,z,ev);if(r<0||r===4)break;if(r===2||r===3){h=1;break}}if(!ev.R.length&&!ev.sh){S.n--;return{err:'В этом ряду всё открыто'}}go=!!h}
  else{S.n--;return{err:'Неизвестное действие'}}
  if(COST[k])me.e-=COST[k];if(ev.mine){me.sk=1;go=false}const A=alive(S);if(A.length<2){S.win=A[0];ev.win=A[0]}else if(!go){next(S);ev.end=1}ev.t=S.t;S.log.push(ev);if(S.log.length>30)S.log.shift();return{ev}}
 /* что видит игрок i: чужие корабли, мины и щиты скрыты до конца боя */
 const view=(S,i)=>({f:S.f,t:S.t,n:S.n,win:S.win,me:i,kn:i>=0?S.p[i].kn:[],log:S.log.slice(-14),p:S.p.map((q,j)=>({x:q.x,e:q.e,out:q.out,sk:q.sk,a:q.a,h:q.h,k:q.k,l:q.s.filter(s=>q.x[s[0]]!==3).map(s=>s.length),...(j===i||S.win>=0?{s:q.s,m:q.m,g:q.g,sh:q.sh}:{})}))});
 function drop(S,i){if(S.win>=0||S.p[i].out)return;S.p[i].out=S.n+1;const A=alive(S);if(A.length<2)S.win=A[0];else if(S.t===i)next(S)}
 /* ход кота по тому, что видно игроку. who: ste — тратит всё сразу и бьёт богатых, lat — считает вероятности */
 function bot(V,i,who){const al=V.p.map((q,j)=>j).filter(j=>j!==i&&!V.p[j].out),hurt=al.filter(j=>Object.values(V.p[j].x).includes(2)),R=Math.random,pk=a=>a[Math.floor(R()*a.length)],me=V.p[i];let to=hurt.length?pk(hurt):who==='ste'?al.slice().sort((a,b)=>V.p[b].l.length-V.p[a].l.length+R()*.5-.25)[0]:pk(al);const q=V.p[to],W=Array(100).fill(0),H=Object.keys(q.x).filter(c=>q.x[c]===2).map(Number);
  for(const n of q.l)for(let c=0;c<100;c++)for(const v of n>1?[0,1]:[0]){const L=line(c,n,v);if(!L||L.some(z=>q.x[z]&&q.x[z]!==2))continue;const h=L.filter(z=>q.x[z]===2).length;if(H.length&&!h)continue;for(const z of L)if(!q.x[z])W[z]+=1+h*h*30}
  for(const[t,c,n]of V.kn)if(t===to&&!H.length)for(const z of nb(c))if(!q.x[z])W[z]=n?W[z]*(1+n*1.5):0;
  let F=W.map((w,c)=>w>0?c:-1).filter(c=>c>=0);if(!F.length)F=W.map((_,c)=>q.x[c]?-1:c).filter(c=>c>=0);
  if(V.f&&!H.length&&F.length>10){if(me.e>=5&&R()<(who==='ste'?.8:.45)){let b=F[0],bs=-1;for(const c of F){const s=nb(c).reduce((t,z)=>t+W[z],0)+R();if(s>bs){bs=s;b=c}}return{k:'bomb',to,c:b}}if(who==='lat'&&me.e>=3&&!me.sh&&R()<.3)return{k:'shield'};if(who==='ste'&&me.e>=3&&R()<.22)return{k:'rain',to};if(who==='lat'&&me.e>=4&&R()<.2){const y=[0,1,2,3,4,5,6,7,8,9].map(y=>[y,W.slice(y*10,y*10+10).filter(Boolean).length+R()]).sort((a,b)=>b[1]-a[1])[0][0];return{k:'torp',to,c:y*10,d:R()<.5?1:0}}}
  if(H.length||R()<(who==='lat'?.8:.55)){const mx=Math.max(...F.map(c=>W[c])),T=F.filter(c=>W[c]>=mx*.93);return{k:'shot',to,c:pk(T)}}return{k:'shot',to,c:pk(F)}}
 return{FL,COST,EM,nb,line,clear,random,valid,make,act,view,drop,bot,alive}}
const SEA=seaLib();
