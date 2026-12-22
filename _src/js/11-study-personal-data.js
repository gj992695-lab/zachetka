/* ---------- личные данные: у каждого аккаунта свои ---------- */
const PERSONAL=new Set(['cards','sched','fav','course','projects2','read','quiz','dl','me','wallet','tg','vucChk','vucBest','views','props','edits','extra']);
const wScope=()=>S.adminSess?(admName()==='RedeYat'?'admin':'a_'+admName()):(S.auth&&S.myLogin)?'u_'+S.myLogin:S.auth?'demo':'guest';
const _sget=store.get.bind(store),_sset=store.set.bind(store);
store.get=(k,d)=>PERSONAL.has(k)?_sget(wScope()+'::'+k,d):_sget(k,d);
store.set=(k,v)=>{if(PERSONAL.has(k)){_sset(wScope()+'::'+k,v);wSyncLater()}else _sset(k,v)};
const SHOWCASE=()=>{const p=seed()[0];p.id='demo';p.own=false;p.name='Пример: исследование бренда';p.tasks.forEach((t,i)=>{if(i===5){t.rem=true;t.files=[{name:'анкета_v1.docx',size:48211,v:1,at:addD(T0,-4),by:'Аня'},{name:'анкета_v1.docx',size:51377,v:2,at:addD(T0,-2),by:ME}]}if(i===6)t.rem=true;if(i===8)t.files=[{name:'шаблон_отчёта.pptx',size:812044,v:1,at:addD(T0,-1),by:'Максим'}]});return p};
function wLoadPersonal(){S.fav=store.get('fav',[]);S.course=store.get('course',{});S.read=store.get('read',{});S.quiz=store.get('quiz',{});S.dl=store.get('dl',{});S.me=store.get('me',{sem:5});S.views=store.get('views',{});
 S.wallet=store.get('wallet',null)||{bal:0,log:[]};S.tg=store.get('tg',null)||{on:true,msgs:[]};S.props=store.get('props',null)||[];S.edits=store.get('edits',{});S.extra=store.get('extra',{});
 S.projects=store.get('projects2',null);if(!S.projects){S.projects=S.auth||S.adminSess?[SHOWCASE()]:[];if(S.auth||S.adminSess)_sset(wScope()+'::projects2',S.projects)}
 mk.n=Math.max(100,...S.projects.flatMap(x=>x.tasks.map(t=>t.id)),100);
 const v=store.get('vucChk',null);vucChk=v&&v.fri===nextFri()?v.c||{}:{}}
let wSyncT=null,wSyncing=false;
/* личные данные (заметки, сроки, профиль…) уходят на сервер через 1,5 с после правки. Пока не ушли — помечены «грязными»:
   при следующей загрузке сервер их не перезапишет, а при закрытии вкладки отправляем сразу */
const wDirtyK=()=>'wdirty:'+wScope();
const wPersonalData=()=>{const data={};PERSONAL.forEach(k=>{const v=_sget(wScope()+'::'+k,undefined);if(v!==undefined)data[k]=v});return data};
function wSyncNow(keep){clearTimeout(wSyncT);wSyncT=null;if(!(API_ON&&apiTok()))return;const data=wPersonalData(),body=JSON.stringify({data});
 if(keep&&body.length<60000){try{fetch(API+'/api/me/data',{method:'POST',keepalive:true,headers:{'content-type':'application/json',...authHdr()},credentials:credMode(),body}).then(r=>{if(r.ok)store.set(wDirtyK(),0)}).catch(()=>{})}catch{}return}
 api('/api/me/data',{data}).then(()=>store.set(wDirtyK(),0)).catch(()=>{})}
function wSyncLater(){if(wSyncing)return;if(apiTok())store.set(wDirtyK(),Date.now());if(!(API_ON&&apiTok()))return;clearTimeout(wSyncT);wSyncT=setTimeout(()=>wSyncNow(),1500)}
addEventListener('pagehide',()=>{if(wSyncT)wSyncNow(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&wSyncT)wSyncNow(true)});
/* применить серверную копию: заметки сливаются по одной, остальное берём с сервера, если здесь нет неотправленных правок */
function wApplyServer(data){const sc=wScope()+'::',dirty=+store.get(wDirtyK(),0)&&Date.now()-store.get(wDirtyK(),0)<7*864e5;let needPush=!!dirty,nbCh=false;
 if(!data){return {needPush:true,nbCh}}
 const ln=_sget(sc+'nb',null)||[],ld=_sget(sc+'nbdel',null)||{},mg=nbMerge(ln,data.nb,ld,data.nbdel);
 const sig=l=>JSON.stringify((l||[]).map(n=>[n.id,n.at||0]));nbCh=sig(mg.list)!==sig(ln);if(sig(mg.list)!==sig(data.nb)||JSON.stringify(mg.del)!==JSON.stringify(data.nbdel||{}))needPush=true;
 _sset(sc+'nb',mg.list);_sset(sc+'nbdel',mg.del);_sset(sc+'nbf',nbDirsMerge(_sget(sc+'nbf',null),data.nbf).filter(d=>!mg.del['d:'+d.id]));
 if(!dirty)for(const k in data)if(PERSONAL.has(k)&&!['nb','nbdel','nbf'].includes(k))_sset(sc+k,data[k]);
 return {needPush,nbCh}}
async function wPullPersonal(){if(!(await useApi())||!apiTok())return;try{const r=await api('/api/me/data');wSyncing=true;const st=wApplyServer(r.data);wSyncing=false;if(st.needPush)wSyncNow();wSyncing=true;wLoadPersonal();
  const u=(await api('/api/me')).user;if(u&&u.role!=='admin'){S.wallet.bal=u.wallet||0;if(u.wlog)S.wallet.log=u.wlog.map(x=>[x[0],x[1],iso(new Date(x[2]))]);S.myFines=u.fines||[];S.sub=u.sub||null;if(S.auth&&!S.admin&&(u.tier||0)!==S.tier){S.tier=u.tier||0;store.set('tier',S.tier);shell()}}rerender()}catch{}finally{wSyncing=false}}
/* пока сайт открыт, раз в 30 с и при возврате на вкладку забираем правки с других устройств */
async function wPollPersonal(){if(document.hidden||wSyncing||wSyncT||!API_ON||!apiTok())return;try{const r=await api('/api/me/data');if(wSyncT||wSyncing)return;
 const prevCur=NB.cur&&NB.list.find(x=>x.id===NB.cur),prevAt=prevCur&&prevCur.at,dirty=+store.get(wDirtyK(),0);wSyncing=true;const st=wApplyServer(r.data);
 const editing=!!(NB.t||Date.now()-(NB.le||0)<8000);
 if(!dirty)wLoadPersonal();else if(st.nbCh){NB.list=nbRead();NB.dirs=store.get('nbf',[])||[]}
 if(prevCur)NB.list=NB.list.map(n=>n.id===prevCur.id&&(editing||(prevCur.at||0)>=(n.at||0))?prevCur:n);NB.snap=new Map(NB.list.map(n=>[n.id,nbKey(n)]));wSyncing=false;
 if(st.nbCh&&/tab=nb|^\/account$/.test(location.pathname+location.search)){const cur=NB.cur&&NB.list.find(x=>x.id===NB.cur);if(!editing&&(!cur||cur.at!==prevAt))rerender();else try{nbTreeRedraw()}catch{}}
 if(st.needPush)wSyncNow()}catch{wSyncing=false}}
setInterval(wPollPersonal,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(wPollPersonal,400)});addEventListener('focus',()=>setTimeout(wPollPersonal,400));
const _setDemoW=setDemo;setDemo=function(v){_setDemoW(v);wLoadPersonal();wPullPersonal()};

/* ---------- один раз: убираем выдуманные демо-данные ---------- */
if(!_sget('wikiV1',false)){['props','edits','extra','reviews','fines','apps','jlog','tg','course','fav','projects2','wallet','sDiff','read','quiz','dl','views','remSeed','cEdit'].forEach(k=>{try{localStorage.removeItem('latisha_'+k)}catch{}});_sset('wikiV1',true)}
S.fines=_sget('fines',null)||[];S.apps=_sget('apps',null)||[];S.jlog=_sget('jlog',null)||[];
wLoadPersonal();

/* ---------- предметы и преподаватели: пустые, уровень считается ---------- */
SUBJECTS.forEach(s=>{s.topics=[];s.tasks=[];s.about='';s.cases=[];s.errors=[];s.review=''});
S.reviews={};
const W_DEF_TEACH={};TEACH.forEach(t=>(t.disc||[]).forEach(dn=>{const s=SUBJECTS.find(x=>norm(x.name)===norm(dn));if(s)(W_DEF_TEACH[s.id]=W_DEF_TEACH[s.id]||[]).push(t.id)}));
let WCAT={pages:{},ratings:{}},WLV={},WTLV={};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function lvFromScore(x){return x==null?0:x>=4.2?5:x>=3.4?4:x>=2.6?3:x>=1.8?2:1}
/* один отзыв не должен сразу давать крайний уровень: тянем к середине, пока отзывов мало */
const wShrink=(R,n)=>(n*R+2*3)/(n+2);
function bdScore(bd,pass){bd=bd||[];const tot=bd.reduce((a,r)=>a+(+r.weight||0),0);if(!tot&&!pass)return null;const ex=bd.filter(r=>/экзам|зач[её]т|итог/i.test(r.name)).reduce((a,r)=>a+(+r.weight||0),0),E=tot?ex/tot:0.5,P=pass?clamp((pass-40)/40,0,1):0.5;return 1+4*clamp(0.6*E+0.4*P,0,1)}
function subjScore(id){const pg=WCAT.pages['subject:'+id]||{},rt=WCAT.ratings['subject:'+id],B=bdScore(pg.breakdown,pg.pass),R=rt&&rt.n?wShrink(0.45*(rt.avg.difficulty||3)+0.25*(rt.avg.workload||3)+0.30*(rt.avg.exam||rt.avg.difficulty||3),rt.n):null;return R!=null&&B!=null?0.65*R+0.35*B:R!=null?R:B}
function teachScore(tid){const rt=WCAT.ratings['teacher:'+tid],R=rt&&rt.n?wShrink(rt.avg.fair?0.4*(rt.avg.strictness||3)+0.4*(rt.avg.difficulty||3)+0.2*(6-rt.avg.fair):((rt.avg.strictness||3)+(rt.avg.difficulty||3))/2,rt.n):null;const subs=teachSubjects(tid).map(s=>subjScore(s.id)).filter(x=>x!=null),C=subs.length?subs.reduce((a,b)=>a+b,0)/subs.length:null;return R!=null&&C!=null?0.7*R+0.3*C:R!=null?R:C}
function subjTeachers(id){const pg=WCAT.pages['subject:'+id];return pg&&pg.teachers?pg.teachers:(W_DEF_TEACH[id]||[])}
function teachSubjects(tid){return SUBJECTS.filter(s=>subjTeachers(s.id).includes(tid))}
S.sDiff=new Proxy({},{get:(o,id)=>typeof id!=='string'?undefined:{lv:WLV[id]||0,note:''},set:()=>true,has:()=>true});
function wApplyCatalog(){WLV={};SUBJECTS.forEach(s=>{const pg=WCAT.pages['subject:'+s.id];WLV[s.id]=lvFromScore(subjScore(s.id));s.topics=pg?(pg.topics||[]).map(t=>[t,'']):[];if(pg&&pg.title)s.wTitle=pg.title;const rt=WCAT.ratings['subject:'+s.id];S.reviews[s.id]=rt?Array(rt.n).fill({}):[]});
 TEACH.forEach(t=>{t.lv=lvFromScore(teachScore(t.id));const rt=WCAT.ratings['teacher:'+t.id];t.stars=rt&&rt.n?rt.avg.stars:0;t.nrev=rt?rt.n:0})}
/* каталог (оценки, темы) кешируется: пока сервер перезапускается, оценки не пропадают; при сбое — повтор */
{const c=store.get('wcat',null);if(c&&c.pages&&c.ratings){WCAT=c;queueMicrotask(()=>{try{wApplyCatalog()}catch{}})}}
let wCatTry=0;
async function wRefreshCatalog(){try{const c=await WB.catalog();if(c._local){const k=store.get('wcat',null);if(location.hostname.endsWith('latisha.ru')){if(k&&k.ratings&&Object.keys(k.ratings).length&&!Object.keys(c.ratings).length){WCAT=k;wApplyCatalog()}throw new Error('local')}}WCAT=c;if(!c._local){wCatTry=0;store.set('wcat',WCAT)}wApplyCatalog();const r=(LOC.hash.replace(/^#/,'').split('/')[1]||'').split('?')[0];if(['','subjects','teachers','home','subject','teacher'].includes(r)&&!document.querySelector('.te-ed'))rerender()}catch{if(wCatTry++<6)setTimeout(wRefreshCatalog,15000)}}
wApplyCatalog();wRefreshCatalog();
/* дедлайны — только свои, без выдуманных примеров */
dlSeed=function(){return []};


