/* ===== дебюты: по каким ходам играют «по теории» и как это называется. До черты — ходы, после которых появляется название, дальше — продолжение ===== */
const BKL=`Открытый дебют:e2e4 e7e5|
Королевский гамбит:e2e4 e7e5 f2f4|e5f4 g1f3 g7g5
Королевский гамбит:e2e4 e7e5 f2f4|d7d5
Венская партия:e2e4 e7e5 b1c3|g8f6 f2f4 d7d5
Центральный дебют:e2e4 e7e5 d2d4|e5d4 d1d4 b8c6
Дебют слона:e2e4 e7e5 f1c4|g8f6 d2d3
Защита Филидора:e2e4 e7e5 g1f3 d7d6|d2d4 g8f6 b1c3
Русская партия:e2e4 e7e5 g1f3 g8f6|f3e5 d7d6 e5f3 f6e4 d2d4 d6d5 f1d3
Дебют Понциани:e2e4 e7e5 g1f3 b8c6 c2c3|g8f6 d2d4
Дебют четырёх коней:e2e4 e7e5 g1f3 b8c6 b1c3 g8f6|f1b5 f8b4
Шотландская партия:e2e4 e7e5 g1f3 b8c6 d2d4|e5d4 f3d4 g8f6 d4c6 b7c6
Шотландская партия:e2e4 e7e5 g1f3 b8c6 d2d4|e5d4 f3d4 f8c5 c1e3
Итальянская партия:e2e4 e7e5 g1f3 b8c6 f1c4|f8c5 c2c3 g8f6 d2d3 d7d6 e1g1
Итальянская партия:e2e4 e7e5 g1f3 b8c6 f1c4|f8c5 e1g1 g8f6 d2d3
Гамбит Эванса:e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4|c5b4 c2c3 b4a5
Защита двух коней:e2e4 e7e5 g1f3 b8c6 f1c4 g8f6|f3g5 d7d5 e4d5 c6a5
Защита двух коней:e2e4 e7e5 g1f3 b8c6 f1c4 g8f6|d2d3 f8c5
Испанская партия:e2e4 e7e5 g1f3 b8c6 f1b5|a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8
Испанская партия, разменный вариант:e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6|d7c6 e1g1
Берлинская защита:e2e4 e7e5 g1f3 b8c6 f1b5 g8f6|e1g1 f6e4 d2d4
Сицилианская защита:e2e4 c7c5|g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3
Сицилианская защита:e2e4 c7c5|g1f3 b8c6 d2d4 c5d4 f3d4 g8f6 b1c3
Вариант Найдорфа:e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6|c1g5 e7e6
Вариант дракона:e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 g7g6|c1e3 f8g7
Вариант Тайманова:e2e4 c7c5 g1f3 e7e6 d2d4 c5d4 f3d4 b8c6|b1c3
Вариант Алапина:e2e4 c7c5 c2c3|d7d5 e4d5 d8d5 d2d4
Вариант Алапина:e2e4 c7c5 c2c3|g8f6 e4e5 f6d5
Закрытая сицилианская защита:e2e4 c7c5 b1c3|b8c6 g2g3 g7g6 f1g2 f8g7
Французская защита:e2e4 e7e6|d2d4 d7d5 b1c3 g8f6 c1g5
Французская защита, закрытый вариант:e2e4 e7e6 d2d4 d7d5 e4e5|c7c5 c2c3 b8c6 g1f3 d8b6
Французская защита, разменный вариант:e2e4 e7e6 d2d4 d7d5 e4d5|e6d5 g1f3 g8f6
Вариант Винавера:e2e4 e7e6 d2d4 d7d5 b1c3 f8b4|e4e5 c7c5
Вариант Тарраша:e2e4 e7e6 d2d4 d7d5 b1d2|g8f6 e4e5
Защита Каро-Канн:e2e4 c7c6|d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6
Защита Каро-Канн, закрытый вариант:e2e4 c7c6 d2d4 d7d5 e4e5|c8f5 g1f3 e7e6
Защита Каро-Канн, разменный вариант:e2e4 c7c6 d2d4 d7d5 e4d5|c6d5 f1d3 b8c6
Скандинавская защита:e2e4 d7d5|e4d5 d8d5 b1c3 d5a5 d2d4 g8f6
Скандинавская защита:e2e4 d7d5|e4d5 g8f6 d2d4 f6d5
Защита Алехина:e2e4 g8f6|e4e5 f6d5 d2d4 d7d6
Защита Пирца:e2e4 d7d6|d2d4 g8f6 b1c3 g7g6
Современная защита:e2e4 g7g6|d2d4 f8g7 b1c3 d7d6
Закрытый дебют:d2d4 d7d5|g1f3 g8f6
Ферзевый гамбит:d2d4 d7d5 c2c4|
Отказанный ферзевый гамбит:d2d4 d7d5 c2c4 e7e6|b1c3 g8f6 c1g5 f8e7 e2e3 e8g8
Отказанный ферзевый гамбит:d2d4 d7d5 c2c4 e7e6|g1f3 g8f6 b1c3 f8e7
Принятый ферзевый гамбит:d2d4 d7d5 c2c4 d5c4|g1f3 g8f6 e2e3 e7e6 f1c4
Славянская защита:d2d4 d7d5 c2c4 c7c6|g1f3 g8f6 b1c3 d5c4 a2a4 c8f5
Славянская защита:d2d4 d7d5 c2c4 c7c6|g1f3 g8f6 b1c3 e7e6
Лондонская система:d2d4 d7d5 c1f4|g8f6 e2e3 c7c5 c2c3
Лондонская система:d2d4 d7d5 g1f3 g8f6 c1f4|e7e6 e2e3
Лондонская система:d2d4 g8f6 c1f4|d7d5 e2e3
Индийская защита:d2d4 g8f6|g1f3 e7e6
Староиндийская защита:d2d4 g8f6 c2c4 g7g6|b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5
Защита Грюнфельда:d2d4 g8f6 c2c4 g7g6 b1c3 d7d5|c4d5 f6d5 e2e4 d5c3 b2c3 f8g7
Защита Нимцовича:d2d4 g8f6 c2c4 e7e6 b1c3 f8b4|e2e3 e8g8
Защита Нимцовича:d2d4 g8f6 c2c4 e7e6 b1c3 f8b4|d1c2 e8g8
Новоиндийская защита:d2d4 g8f6 c2c4 e7e6 g1f3 b7b6|g2g3 c8b7 f1g2
Каталонское начало:d2d4 g8f6 c2c4 e7e6 g2g3|d7d5 f1g2 f8e7 g1f3
Защита Бенони:d2d4 g8f6 c2c4 c7c5|d4d5 e7e6 b1c3 e6d5 c4d5 d7d6
Голландская защита:d2d4 f7f5|g2g3 g8f6 f1g2 e7e6
Английское начало:c2c4|e7e5 b1c3 g8f6 g1f3 b8c6
Английское начало:c2c4|c7c5 g1f3 g8f6
Английское начало:c2c4|g8f6 b1c3 e7e6
Дебют Рети:g1f3|d7d5 c2c4 e7e6 g2g3
Дебют Рети:g1f3|g8f6 g2g3 g7g6
Дебют Бёрда:f2f4|d7d5 g1f3 g8f6
Дебют Ларсена:b2b3|e7e5 c1b2 b8c6`;
/* позиция → название (или пусто, если позиция книжная, но своего имени нет) */
let BKM=null;const bkKey=p=>p.a+'.'+p.z,book=()=>{if(BKM)return BKM;BKM=new Map;for(const l of BKL.split('\n')){const[nm,mv]=l.split(':'),[a,b]=mv.split('|'),p=CH.pos();a.trim().split(' ').forEach((u,i,A)=>{CH.make(p,CH.find(p,u));const k=bkKey(p);if(i===A.length-1)BKM.set(k,nm);else if(!BKM.has(k))BKM.set(k,'')});for(const u of b.trim().split(' ').filter(Boolean)){CH.make(p,CH.find(p,u));const k=bkKey(p);if(!BKM.has(k))BKM.set(k,'')}}return BKM};
/* дебют партии: последнее имя, которое встретилось */
const bkName=u=>{const p=CH.pos(),B=book();let n='';for(const x of u.slice(0,24)){CH.make(p,CH.find(p,x));n=B.get(bkKey(p))||n}return n};
/* книжные ответы в позиции: коты посильнее начинают партии по-разному, но грамотно */
const bkMoves=p=>CH.moves(p).filter(m=>{CH.make(p,m);const h=book().has(bkKey(p));CH.undo(p);return h});
