/* Правила игр: node _src/test/games.mjs. Браузер не нужен. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const D=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','games'),rd=f=>fs.readFileSync(path.join(D,f),'utf8'),ar=rd('3-arrows.js'),su=rd('6-sudoku.js');
(0,eval)(rd('5-chess-rules.js')+rd('7-sea-rules.js')+ar.slice(0,ar.indexOf('const DROP='))+su.slice(0,su.indexOf('function sudoku(){'))+';globalThis.X={CH,SEA,level,gains,look,kindOf,sudokuGen,suStep}');
let bad=0;const ok=(t,c)=>{console.log(c?'OK ':'НЕТ',t);if(!c)bad++},{CH,SEA}=X;
/* эталонные числа позиций с chessprogramming.org */
for(const[f,E]of[[CH.START,[20,400,8902]],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',[48,2039,97862]],['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',[14,191,2812,43238]],['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',[6,264,9467]],['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',[44,1486,62379]]])ok('шахматы '+f.slice(0,24),E.every((n,i)=>CH.perft(CH.pos(f),i+1)===n));
{let e=0;for(const n of[1,2,3,7,10,20,37,50,60,100,150]){const B=X.level(n);let l=B.A.length;while(l){const k=Object.keys(X.gains(B));if(!k.length){e++;break}const i=+k[k.length>>1];if(X.look(B,B.A[i]).id>=0)e++;B.A[i].off=true;B.A[i].p.forEach(j=>B.oc[j]=-1);l--}if(X.kindOf(n)&&!(B.L.dr>=5&&B.L.dr<=7))e++}ok('стрелочки: тупиков нет, на сложных 5–7 капель',!e)}
{let e=0;for(let n=1;n<=60;n++){const D=X.sudokuGen(n),b=D.p.slice();let q;while((q=X.suStep(b)))b[q[0]]=q[1];if(b.join()!==D.s.join())e++}ok('судоку решаются без угадывания',!e)}
{let e=0;for(let g=0;g<200;g++){const n=2+g%4,S=SEA.make(Array.from({length:n},()=>SEA.random()),g&1);let k=0;while(S.win<0&&k++<3000){const V=SEA.view(S,S.t);if(V.p.some((p,j)=>j!==S.t&&p.s))e++;if(SEA.act(S,S.t,SEA.bot(V,S.t,g&2?'ste':'lat')).err)e++}if(S.win<0)e++}ok('морской бой: 200 боёв до конца, чужих кораблей не видно',!e)}
console.log(bad?`Ошибок: ${bad}`:'Всё прошло');process.exit(bad?1:0);
