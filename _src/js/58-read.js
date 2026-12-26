/* /note/pm?n=4 — тема по номеру (в списке предметов известны только названия): узнаём её код и подменяем адрес */
{const _r=R.note;R.note=(p,id)=>{const s=sById(id),v=_r(p,id);if(!s||p.t||!p.n)return v;v.after=async()=>{const t=((await noteData(s)).topics||[])[p.n-1];history.replaceState(history.state,'',`/note/${s.id}?t=${encodeURIComponent(t?t.id:'-')}`);route()};return v}}
