/* ===== правила шахмат. Тот же файл работает на сервере (проверка ходов) и в отдельном потоке (движок), поэтому внутри нет ничего снаружи. =====
   Доска 0x88: поле = ряд*16 + вертикаль, ряд 0 — первый. Фигуры 1..6 = пешка, конь, слон, ладья, ферзь, король; чёрные со знаком минус.
   Ход — число: откуда | куда<<7 | превращение<<14 | вид<<17 (1 взятие, 2 на проходе, 4 рокировка, 8 пешка на два поля) */
function chessLib(){
 const P=1,N=2,B=3,R=4,Q=5,K=6,ND=[31,33,14,18,-31,-33,-14,-18],BD=[15,17,-15,-17],RD=[16,1,-16,-1],KD=[...BD,...RD],START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
 const CR=new Uint8Array(128).fill(15);CR[0]=13;CR[4]=12;CR[7]=14;CR[112]=7;CR[116]=3;CR[119]=11;
 /* ключи позиции: два числа по 32 бита, одинаковые на всех устройствах */
 let sd=20261226;const r32=()=>{sd=Math.imul(sd^sd>>>15,2246822507)+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>13,3266489909);return(t^t>>>16)|0};
 const ZA=new Int32Array(13*128),ZB=new Int32Array(13*128),CA=new Int32Array(16),CB=new Int32Array(16),EA=new Int32Array(128),EB=new Int32Array(128);for(let i=0;i<13*128;i++){ZA[i]=r32();ZB[i]=r32()}for(let i=0;i<16;i++){CA[i]=r32();CB[i]=r32()}for(let i=0;i<128;i++){EA[i]=r32();EB[i]=r32()}const TA=r32(),TB=r32();
 const pc='?PNBRQK',nm=s=>'abcdefgh'[s&7]+((s>>4)+1),sq=t=>t.charCodeAt(0)-97+(t.charCodeAt(1)-49)*16;
 const from=m=>m&127,to=m=>m>>7&127,pr=m=>m>>14&7,fl=m=>m>>17;
 function pos(fen=START){const[b,t,c,e,h,n]=fen.split(' '),p={b:new Int8Array(128),t:t==='b'?-1:1,c:0,e:-1,h:+h||0,n:+n||1,k:[0,0],a:0,z:0,st:[]};b.split('/').forEach((r,y)=>{let x=0;for(const ch of r){if(ch>'0'&&ch<'9'){x+=+ch;continue}const i=pc.indexOf(ch.toUpperCase()),s=(7-y)*16+x++;p.b[s]=ch===ch.toUpperCase()?i:-i;if(i===K)p.k[p.b[s]>0?0:1]=s}});for(const ch of c||'')p.c|={K:1,Q:2,k:4,q:8}[ch]||0;if(e&&e!=='-')p.e=sq(e);key(p);return p}
 function key(p){p.a=p.z=0;for(let s=0;s<128;s++)if(!(s&136)&&p.b[s]){const i=(p.b[s]+6)*128+s;p.a^=ZA[i];p.z^=ZB[i]}p.a^=CA[p.c];p.z^=CB[p.c];if(p.e>=0){p.a^=EA[p.e];p.z^=EB[p.e]}if(p.t<0){p.a^=TA;p.z^=TB}}
 function fen(p){let o='';for(let y=7;y>=0;y--){let n=0;for(let x=0;x<8;x++){const v=p.b[y*16+x];if(!v){n++;continue}if(n){o+=n;n=0}o+=v>0?pc[v]:pc[-v].toLowerCase()}if(n)o+=n;if(y)o+='/'}const c=(p.c&1?'K':'')+(p.c&2?'Q':'')+(p.c&4?'k':'')+(p.c&8?'q':'');return`${o} ${p.t>0?'w':'b'} ${c||'-'} ${p.e<0?'-':nm(p.e)} ${p.h} ${p.n}`}
 /* бьёт ли сторона c поле s */
 function att(p,s,c){const b=p.b;let t=s-15*c;if(!(t&136)&&b[t]===P*c)return true;t=s-17*c;if(!(t&136)&&b[t]===P*c)return true;for(let i=0;i<8;i++){t=s+ND[i];if(!(t&136)&&b[t]===N*c)return true;t=s+KD[i];if(!(t&136)&&b[t]===K*c)return true}
  for(let i=0;i<4;i++){let d=BD[i];for(t=s+d;!(t&136);t+=d){const v=b[t];if(v){if(v===B*c||v===Q*c)return true;break}}d=RD[i];for(t=s+d;!(t&136);t+=d){const v=b[t];if(v){if(v===R*c||v===Q*c)return true;break}}}return false}
 const chk=(p,c=p.t)=>att(p,p.k[c>0?0:1],-c);
 function gen(p,o,cap){const b=p.b,c=p.t;let n=0;const pw=(f,t,g)=>{const y=t>>4;if(y===0||y===7){o[n++]=f|t<<7|Q<<14|g<<17;if(!cap||g){o[n++]=f|t<<7|N<<14|g<<17;o[n++]=f|t<<7|R<<14|g<<17;o[n++]=f|t<<7|B<<14|g<<17}}else o[n++]=f|t<<7|g<<17};
  for(let s=0;s<120;s++){if(s&136){s+=7;continue}const v=b[s]*c;if(v<=0)continue;
   if(v===P){let t=s+16*c;if(!b[t]){const y=t>>4;if(!cap||y===0||y===7)pw(s,t,0);if(!cap&&(s>>4)===(c>0?1:6)&&!b[t+16*c])o[n++]=s|t+16*c<<7|8<<17}for(const d of[15,17]){t=s+d*c;if(t&136)continue;if(b[t]*c<0)pw(s,t,1);else if(t===p.e)o[n++]=s|t<<7|3<<17}continue}
   if(v===N||v===K){const D=v===N?ND:KD;for(let i=0;i<8;i++){const t=s+D[i];if(t&136)continue;const x=b[t]*c;if(x<0)o[n++]=s|t<<7|1<<17;else if(!x&&!cap)o[n++]=s|t<<7}
    if(v===K&&!cap){const y=c>0?0:112,m=c>0?1:4;if(s===y+4){if(p.c&m&&!b[y+5]&&!b[y+6]&&b[y+7]===R*c&&!att(p,y+4,-c)&&!att(p,y+5,-c))o[n++]=s|y+6<<7|4<<17;if(p.c&m*2&&!b[y+3]&&!b[y+2]&&!b[y+1]&&b[y]===R*c&&!att(p,y+4,-c)&&!att(p,y+3,-c))o[n++]=s|y+2<<7|4<<17}}continue}
   const D=v===B?BD:v===R?RD:KD;for(let i=0;i<D.length;i++)for(let d=D[i],t=s+d;!(t&136);t+=d){const x=b[t]*c;if(x>0)break;if(x<0){o[n++]=s|t<<7|1<<17;break}if(!cap)o[n++]=s|t<<7}}
  return n}
 const put=(p,s,v)=>{const o=p.b[s];if(o){const i=(o+6)*128+s;p.a^=ZA[i];p.z^=ZB[i]}p.b[s]=v;if(v){const i=(v+6)*128+s;p.a^=ZA[i];p.z^=ZB[i]}};
 /* сделать ход; false — король остался под боем, ход уже отменён */
 function make(p,m){const f=m&127,t=m>>7&127,g=m>>17,c=p.t,v=p.b[f];let x=p.b[t];p.st.push([m,x,p.c,p.e,p.h,p.a,p.z]);if(p.e>=0){p.a^=EA[p.e];p.z^=EB[p.e]}p.a^=CA[p.c];p.z^=CB[p.c];put(p,f,0);put(p,t,m>>14&7?(m>>14&7)*c:v);
  if(g&2)put(p,t-16*c,0);if(g&4){const y=t&112;if((t&7)===6){put(p,y+7,0);put(p,y+5,R*c)}else{put(p,y,0);put(p,y+3,R*c)}}if(v===K*c)p.k[c>0?0:1]=t;p.c&=CR[f]&CR[t];p.e=g&8?f+16*c:-1;if(p.e>=0){/* поле взятия храним, только если взять есть кому */const a=t-1,d=t+1;if(!(!(a&136)&&p.b[a]===-P*c||!(d&136)&&p.b[d]===-P*c))p.e=-1}
  if(p.e>=0){p.a^=EA[p.e];p.z^=EB[p.e]}p.a^=CA[p.c]^TA;p.z^=CB[p.c]^TB;p.h=v===P*c||g&1?0:p.h+1;if(c<0)p.n++;p.t=-c;if(att(p,p.k[c>0?0:1],-c)){undo(p);return false}return true}
 function undo(p){const[m,x,c0,e,h,a,z]=p.st.pop(),f=m&127,t=m>>7&127,g=m>>17,c=-p.t;p.b[f]=m>>14&7?P*c:p.b[t];p.b[t]=g&2?0:x;if(g&2)p.b[t-16*c]=-P*c;if(g&4){const y=t&112;if((t&7)===6){p.b[y+5]=0;p.b[y+7]=R*c}else{p.b[y+3]=0;p.b[y]=R*c}}if(p.b[f]===K*c)p.k[c>0?0:1]=f;p.c=c0;p.e=e;p.h=h;p.a=a;p.z=z;p.t=c;if(c<0)p.n--}
 function moves(p){const o=[],n=gen(p,o),r=[];for(let i=0;i<n;i++)if(make(p,o[i])){undo(p);r.push(o[i])}return r}
 const uci=m=>nm(from(m))+nm(to(m))+(pr(m)?'  nbrq'[pr(m)]:'');
 const find=(p,u)=>moves(p).find(m=>uci(m)===u)||0;
 /* запись хода по-русски: Кf3, Фxg5+, 0-0 */
 const RU=['','','К','С','Л','Ф','Кр'];
 function san(p,m){const f=from(m),t=to(m),v=Math.abs(p.b[f]),g=fl(m);let s;if(g&4)s=(t&7)===6?'0-0':'0-0-0';else if(v===P)s=(g&1?'abcdefgh'[f&7]+'x':'')+nm(t)+(pr(m)?'='+RU[pr(m)]:'');else{const S=moves(p).filter(q=>q!==m&&to(q)===t&&Math.abs(p.b[from(q)])===v&&from(q)!==f);let d='';if(S.length)d=S.every(q=>(from(q)&7)!==(f&7))?'abcdefgh'[f&7]:S.every(q=>from(q)>>4!==f>>4)?''+((f>>4)+1):nm(f);s=RU[v]+d+(g&1?'x':'')+nm(t)}
  make(p,m);if(chk(p))s+=moves(p).length?'+':'#';undo(p);return s}
 const rep=p=>{let n=1;for(let i=p.st.length-2,k=p.h;i>=0&&k>1;i-=2,k-=2)if(p.st[i][5]===p.a&&p.st[i][6]===p.z)n++;return n};
 function dead(p){let n=0,b=[];for(let s=0;s<128;s++){if(s&136)continue;const v=Math.abs(p.b[s]);if(!v||v===K)continue;if(v!==N&&v!==B)return false;n++;if(v===B)b.push((s+(s>>4))&1);if(v===N)b.push(9)}return n<2||b.every(x=>x!==9&&x===b[0])}
 /* '' — игра идёт; mate, stale, fifty, three, dead */
 const over=p=>moves(p).length?p.h>=100?'fifty':rep(p)>=3?'three':dead(p)?'dead':'':chk(p)?'mate':'stale';
 function perft(p,d){if(!d)return 1;const o=[],n=gen(p,o);let r=0;for(let i=0;i<n;i++)if(make(p,o[i])){r+=perft(p,d-1);undo(p)}return r}
 return{START,pos,fen,gen,make,undo,moves,uci,find,san,chk,att,rep,dead,over,perft,from,to,pr,fl,nm,sq,key}}
const CH=chessLib();
