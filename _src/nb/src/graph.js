// Граф заметок как в Obsidian: точки — заметки и карты, линии — ссылки [[...]] между ними, по желанию — #теги.
import { esc } from './util.js';

export function mountGraph(box, o) {
  // o: {notes:[{id,title,kind,links:[id],tags:[t]}], current, onOpen(id), onTag(t)}
  box.classList.add('gr-root');
  box.innerHTML = `<div class="gr-bar"><label class="gr-q"><input type="search" placeholder="Найти на графе" aria-label="Найти на графе"></label><label class="gr-ck"><input type="checkbox" data-g="tags"> Теги</label><label class="gr-ck"><input type="checkbox" data-g="orph" checked> Без ссылок</label><span class="sp"></span><button type="button" data-g="fit" title="Показать всё">⤢</button></div><canvas class="gr-cv" aria-label="Граф заметок. Нажми на точку, чтобы открыть заметку"></canvas><p class="gr-tip" hidden></p><p class="nb-foot gr-foot"></p>`;
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), tip = box.querySelector('.gr-tip'), q = box.querySelector('.gr-q input'), foot = box.querySelector('.gr-foot');
  let showTags = false, showOrph = true, N = [], E = [], byId = {}, cam = { x: 0, y: 0, k: 1 }, hover = null, drag = null, alpha = 1, raf = 0, dpr = 1, W = 0, H = 0, filt = '';
  const css = getComputedStyle(document.documentElement);
  const dk = 'dark' in document.documentElement.dataset;
  const C = { note: '#EF7E44', map: '#7C5CC4', tag: '#3BA55C', cur: dk ? '#FFB48A' : '#B84E1A', line: dk ? 'rgba(255,240,230,.2)' : 'rgba(49,49,53,.16)', lineHi: 'rgba(184,78,26,.65)', text: dk ? '#EDE6E1' : '#313135' };
  function build() {
    const old = byId; N = []; E = []; byId = {};
    const deg = {};
    o.notes.forEach(n => (n.links || []).forEach(l => { if (o.notes.some(x => x.id === l)) { deg[n.id] = (deg[n.id] || 0) + 1; deg[l] = (deg[l] || 0) + 1; } }));
    o.notes.forEach(n => { if (!showOrph && !deg[n.id] && !(showTags && (n.tags || []).length)) return; const p = old[n.id]; const node = { id: n.id, label: n.title || 'Без названия', kind: n.kind || 'note', x: p ? p.x : (Math.random() - 0.5) * 400, y: p ? p.y : (Math.random() - 0.5) * 400, vx: 0, vy: 0, deg: deg[n.id] || 0 }; N.push(node); byId[n.id] = node; });
    o.notes.forEach(n => (n.links || []).forEach(l => { if (byId[n.id] && byId[l] && n.id !== l && !E.some(e => (e.a === byId[n.id] && e.b === byId[l]) || (e.a === byId[l] && e.b === byId[n.id]))) E.push({ a: byId[n.id], b: byId[l] }); }));
    if (showTags) { const tags = {}; o.notes.forEach(n => (n.tags || []).forEach(t => { if (!byId[n.id]) return; const id = '#' + t; if (!tags[id]) { const p = old[id]; tags[id] = { id, label: '#' + t, kind: 'tag', x: p ? p.x : (Math.random() - 0.5) * 400, y: p ? p.y : (Math.random() - 0.5) * 400, vx: 0, vy: 0, deg: 0 }; N.push(tags[id]); byId[id] = tags[id]; } tags[id].deg++; E.push({ a: byId[n.id], b: tags[id], tag: true }); })); }
    N.forEach(n => n.r = n.kind === 'tag' ? 4 + Math.min(6, n.deg) : 5 + Math.min(10, Math.sqrt(n.deg) * 3));
    foot.textContent = `${o.notes.length} ${o.notes.length % 10 === 1 && o.notes.length % 100 !== 11 ? 'заметка' : 'заметок'} · ${E.filter(e => !e.tag).length} связей. Связь появляется, когда в заметке есть ссылка [[на другую]].`;
    alpha = 1; kick();
  }
  function resize() { dpr = window.devicePixelRatio || 1; const cs = getComputedStyle(box), pv = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), ex = (box.querySelector('.gr-bar')?.offsetHeight || 40) + 8 + (foot ? foot.offsetHeight + 18 : 0); W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); H = Math.max(300, box.clientHeight - pv - ex); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; draw(); }
  function step() {
    const k = alpha;
    for (let i = 0; i < N.length; i++) { const a = N[i]; for (let j = i + 1; j < N.length; j++) { const b = N[j]; let dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy || 0.01; if (d2 > 160000) continue; const f = 900 / d2 * k; const d = Math.sqrt(d2); dx /= d; dy /= d; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f; } }
    E.forEach(e => { const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, L = e.tag ? 60 : 90, f = (d - L) * 0.02 * k; e.a.vx += dx / d * f; e.a.vy += dy / d * f; e.b.vx -= dx / d * f; e.b.vy -= dy / d * f; });
    N.forEach(n => { n.vx -= n.x * 0.004 * k; n.vy -= n.y * 0.004 * k; if (drag && drag.n === n) { n.vx = n.vy = 0; return; } n.vx *= 0.82; n.vy *= 0.82; n.x += Math.max(-30, Math.min(30, n.vx)); n.y += Math.max(-30, Math.min(30, n.vy)); });
    alpha *= 0.985;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  function tick() { raf = 0; if (alpha > 0.02 || drag) { step(); kick(); } draw(); }
  const near = n => hover && (n === hover || E.some(e => (e.a === hover && e.b === n) || (e.b === hover && e.a === n)));
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.translate(W / 2 + cam.x, H / 2 + cam.y); g.scale(cam.k, cam.k);
    const f = filt;
    E.forEach(e => { const hi = hover && (e.a === hover || e.b === hover); g.strokeStyle = hi ? C.lineHi : C.line; g.lineWidth = (hi ? 2 : 1) / cam.k; g.beginPath(); g.moveTo(e.a.x, e.a.y); g.lineTo(e.b.x, e.b.y); g.stroke(); });
    N.forEach(n => {
      const dim = (hover && !near(n)) || (f && !n.label.toLowerCase().includes(f));
      g.globalAlpha = dim ? 0.22 : 1; g.fillStyle = n.id === o.current ? C.cur : C[n.kind] || C.note;
      g.beginPath(); g.arc(n.x, n.y, n.r, 0, Math.PI * 2); g.fill();
      if (n.id === o.current) { g.strokeStyle = C.cur; g.lineWidth = 2 / cam.k; g.beginPath(); g.arc(n.x, n.y, n.r + 4, 0, Math.PI * 2); g.stroke(); }
      if (cam.k > 0.7 || near(n) || n.deg > 2 || n.id === o.current || (f && n.label.toLowerCase().includes(f))) { g.fillStyle = C.text; g.font = `${n === hover ? 600 : 500} ${12 / Math.min(1.4, cam.k) }px Jost, system-ui, sans-serif`; g.textAlign = 'center'; g.fillText(n.label.length > 32 ? n.label.slice(0, 31) + '…' : n.label, n.x, n.y + n.r + 13 / Math.min(1.4, cam.k)); }
      g.globalAlpha = 1;
    });
  }
  const at = (cx, cy) => { const r = cv.getBoundingClientRect(), x = (cx - r.left - W / 2 - cam.x) / cam.k, y = (cy - r.top - H / 2 - cam.y) / cam.k; let best = null, bd = 1e9; N.forEach(n => { const d = Math.hypot(n.x - x, n.y - y); if (d < n.r + 6 / cam.k && d < bd) { bd = d; best = n; } }); return { n: best, x, y }; };
  cv.addEventListener('pointerdown', e => { const h = at(e.clientX, e.clientY); drag = h.n ? { n: h.n, sx: e.clientX, sy: e.clientY, moved: false } : { pan: true, sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, moved: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (drag) { const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy; if (Math.hypot(dx, dy) > 4) drag.moved = true; if (drag.pan) { cam.x = drag.cx + dx; cam.y = drag.cy + dy; draw(); } else if (drag.moved) { const h = at(e.clientX, e.clientY); drag.n.x = h.x; drag.n.y = h.y; alpha = Math.max(alpha, 0.3); kick(); } return; }
    const h = at(e.clientX, e.clientY); if (h.n !== hover) { hover = h.n; cv.style.cursor = hover ? 'pointer' : 'grab'; draw(); }
    if (hover) { tip.hidden = false; tip.textContent = hover.label + (hover.kind === 'map' ? ' · карта мыслей' : hover.kind === 'tag' ? ' · тег' : ''); const r = box.getBoundingClientRect(); tip.style.left = (e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; } else tip.hidden = true;
  });
  cv.addEventListener('pointerup', () => { const d = drag; drag = null; if (d && !d.moved && d.n) { if (d.n.kind === 'tag') o.onTag && o.onTag(d.n.id.slice(1)); else o.onOpen && o.onOpen(d.n.id); } });
  cv.addEventListener('pointerleave', () => { hover = null; tip.hidden = true; draw(); });
  cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left - W / 2, my = e.clientY - r.top - H / 2, k = Math.max(0.2, Math.min(4, cam.k * Math.exp(-e.deltaY / 400))); cam.x = mx - (mx - cam.x) * k / cam.k; cam.y = my - (my - cam.y) * k / cam.k; cam.k = k; draw(); }, { passive: false });
  box.addEventListener('change', e => { const t = e.target.dataset.g; if (t === 'tags') { showTags = e.target.checked; build(); } if (t === 'orph') { showOrph = e.target.checked; build(); } });
  box.addEventListener('click', e => { if (e.target.closest('[data-g="fit"]')) fit(); });
  q.addEventListener('input', () => { filt = q.value.trim().toLowerCase(); draw(); });
  function fit() { if (!N.length) return; const xs = N.map(n => n.x), ys = N.map(n => n.y), w = Math.max(...xs) - Math.min(...xs) + 120, h = Math.max(...ys) - Math.min(...ys) + 120; cam.k = Math.max(0.2, Math.min(2, Math.min(W / w, H / h))); cam.x = -(Math.max(...xs) + Math.min(...xs)) / 2 * cam.k; cam.y = -(Math.max(...ys) + Math.min(...ys)) / 2 * cam.k; draw(); }
  const ro = new ResizeObserver(resize); ro.observe(box);
  build(); resize(); for (let i = 0; i < 120; i++) step(); setTimeout(fit, 30);
  return { update(notes, cur) { o.notes = notes; if (cur !== undefined) o.current = cur; build(); }, destroy() { cancelAnimationFrame(raf); ro.disconnect(); box.classList.remove('gr-root'); box.innerHTML = ''; } };
}
