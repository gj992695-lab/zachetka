// Холст в духе Obsidian Canvas: бесконечная доска, карточки (текст, заметка, ссылка, картинка), стрелки с подписями,
// группы, цвета, выделение рамкой, привязка к сетке и к соседним карточкам, масштаб, копирование, отмена,
// курсоры соавторов. Данные — Y.Doc (карты 'cvn' и 'cve'), поэтому один и тот же холст работает и лично, и по ссылке.
// Формат обмена — JSON Canvas 1.0 (.canvas из Obsidian открывается и сохраняется).
import * as Y from 'yjs';
import { esc, download, safeName } from './util.js';
import { mdToHtml } from './md.js';
import { px, tile } from './px.js';

const LOCAL = { local: true };
const uid = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
const GRID = 20, SNAP = 7;
// цвета: пресеты JSON Canvas «1»…«6» (как в Obsidian) + любой свой hex
export const CV_COLORS = { 1: '#E5484D', 2: '#EF7E44', 3: '#D9A21B', 4: '#3BA55C', 5: '#3E9FD6', 6: '#8A63D2' };
const COLOR_NAMES = { 1: 'красный', 2: 'оранжевый', 3: 'жёлтый', 4: 'зелёный', 5: 'голубой', 6: 'фиолетовый' };
const colOf = c => !c ? '' : CV_COLORS[c] || (/^#[0-9a-f]{6}$/i.test(c) ? c : '');
const SIDES = ['top', 'right', 'bottom', 'left'];
const MIN = { text: [120, 50], file: [200, 120], link: [220, 90], image: [80, 60], group: [160, 100] };
const DEF = { text: [260, 120], file: [400, 300], link: [400, 120], image: [360, 240], group: [560, 400] };
const NK = ['type', 'x', 'y', 'w', 'h', 'c', 'text', 'file', 'url', 'label', 'src', 'z'];
const EK = ['f', 'fs', 't', 'ts', 'c', 'label', 'fe', 'te'];

// ---------- безопасный HTML для карточек (у общего холста текст пишут другие люди) ----------
const OK_TAGS = new Set('P BR B STRONG I EM U S DEL MARK CODE PRE BLOCKQUOTE UL OL LI H1 H2 H3 H4 H5 H6 A HR TABLE THEAD TBODY TR TH TD SPAN DIV INPUT LABEL SUB SUP DETAILS SUMMARY'.split(' '));
export function cleanHtml(html) {
  const t = document.createElement('template'); t.innerHTML = html;
  const walk = el => [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) return; if (n.nodeType !== 1) { n.remove(); return; }
    if (!OK_TAGS.has(n.tagName)) { if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|MATH|IMG|VIDEO|AUDIO|FORM|TEXTAREA|SELECT|BUTTON|LINK|META)$/.test(n.tagName)) n.remove(); else { walk(n); n.replaceWith(...n.childNodes); } return; }
    [...n.attributes].forEach(a => {
      const k = a.name.toLowerCase(), v = a.value;
      const keep = (k === 'href' && n.tagName === 'A' && /^(https?:|mailto:|\/(?!\/)|#)/i.test(v.trim())) || (k === 'class' && /^[\w\s-]*$/.test(v)) || (n.tagName === 'INPUT' && (k === 'type' && v === 'checkbox' || k === 'checked' || k === 'disabled')) || k === 'data-kind' || k === 'data-callout' || k === 'open';
      if (!keep) n.removeAttribute(a.name);
    });
    if (n.tagName === 'INPUT') { if (n.getAttribute('type') !== 'checkbox') { n.remove(); return; } n.setAttribute('disabled', ''); }
    if (n.tagName === 'A') { n.setAttribute('rel', 'noopener noreferrer'); if (/^https?:/i.test(n.getAttribute('href') || '')) n.setAttribute('target', '_blank'); }
    walk(n);
  });
  walk(t.content); return t.innerHTML;
}
const mdCard = (md, link) => { try { return cleanHtml(mdToHtml(String(md || ''), { link })); } catch { return esc(md); } };
const plain = md => String(md || '').replace(/^#{1,6}\s+/gm, '').replace(/\*\*|__|==|%%|`/g, '').replace(/^>\s?(\[!\w+\][+-]?\s*)?/gm, '').replace(/\[\[([^\]|]+)(\|([^\]]+))?\]\]/g, (m, a, b, c) => c || a).replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^\s*[-*+]\s+\[( |x)\]\s+/gim, (m, x) => x.trim() ? '☑ ' : '☐ ').replace(/^\s*[-*+]\s+/gm, '• ');

// ---------- данные ----------
export function canvasToY(ydoc, json) {
  const N = ydoc.getMap('cvn'), E = ydoc.getMap('cve');
  ydoc.transact(() => {
    ((json && json.nodes) || []).forEach(n => { if (!n || !n.id) return; const m = new Y.Map(); NK.forEach(k => n[k] !== undefined && n[k] !== null && n[k] !== '' && m.set(k, n[k])); N.set(n.id, m); });
    ((json && json.edges) || []).forEach(e => { if (!e || !e.id) return; const m = new Y.Map(); EK.forEach(k => e[k] !== undefined && e[k] !== null && e[k] !== '' && m.set(k, e[k])); E.set(e.id, m); });
  });
}
export function yToCanvas(ydoc) {
  const N = ydoc.getMap('cvn'), E = ydoc.getMap('cve'), nodes = [], edges = [];
  N.forEach((m, id) => { const o = { id }; m.forEach((v, k) => { o[k] = v; }); nodes.push(o); });
  E.forEach((m, id) => { const o = { id }; m.forEach((v, k) => { o[k] = v; }); edges.push(o); });
  return { nodes, edges };
}
// JSON Canvas (Obsidian) ⇄ наш формат
export function toJsonCanvas(cv, o = {}) {
  const nodes = (cv.nodes || []).slice().sort((a, b) => (a.type === 'group' ? 0 : 1) - (b.type === 'group' ? 0 : 1)).map(n => {
    const b = { id: n.id, x: Math.round(n.x), y: Math.round(n.y), width: Math.round(n.w), height: Math.round(n.h) }; if (n.c) b.color = String(n.c);
    if (n.type === 'group') return { ...b, type: 'group', ...(n.label ? { label: n.label } : {}) };
    if (n.type === 'link') return { ...b, type: 'link', url: n.url || '' };
    if (n.type === 'file') { const f = o.filePath ? o.filePath(n.file) : null; return f ? { ...b, type: 'file', file: f } : { ...b, type: 'text', text: 'Заметка: ' + (o.fileTitle ? o.fileTitle(n.file) : 'без названия') }; }
    if (n.type === 'image') { const f = o.imagePath ? o.imagePath(n) : null; return f ? { ...b, type: 'file', file: f } : { ...b, type: 'text', text: 'Картинка' }; }
    return { ...b, type: 'text', text: n.text || '' };
  });
  const edges = (cv.edges || []).map(e => { const r = { id: e.id, fromNode: e.f, toNode: e.t }; if (e.fs) r.fromSide = e.fs; if (e.ts) r.toSide = e.ts; if (e.c) r.color = String(e.c); if (e.label) r.label = e.label; if (e.fe === 'arrow') r.fromEnd = 'arrow'; if (e.te === 'none') r.toEnd = 'none'; return r; });
  return { nodes, edges };
}
export function fromJsonCanvas(j, o = {}) {
  const nodes = [], edges = [];
  ((j && j.nodes) || []).forEach(n => {
    if (!n || !n.id) return; const b = { id: String(n.id), x: +n.x || 0, y: +n.y || 0, w: Math.max(40, +n.width || 250), h: Math.max(30, +n.height || 60) }; if (n.color) b.c = String(n.color);
    if (n.type === 'group') nodes.push({ ...b, type: 'group', label: n.label || '' });
    else if (n.type === 'link') nodes.push({ ...b, type: 'link', url: n.url || '' });
    else if (n.type === 'file') { const ref = o.resolveFile ? o.resolveFile(n.file) : null; if (ref) nodes.push({ ...b, type: 'file', file: ref }); else nodes.push({ ...b, type: 'text', text: (/\.(png|jpe?g|gif|webp|svg)$/i.test(n.file || '') ? 'Картинка: ' : 'Заметка: ') + String(n.file || '').split('/').pop() }); }
    else nodes.push({ ...b, type: 'text', text: String(n.text || '') });
  });
  const ids = new Set(nodes.map(n => n.id));
  ((j && j.edges) || []).forEach(e => { if (!e || !ids.has(String(e.fromNode)) || !ids.has(String(e.toNode))) return; edges.push({ id: String(e.id || uid()), f: String(e.fromNode), t: String(e.toNode), fs: SIDES.includes(e.fromSide) ? e.fromSide : '', ts: SIDES.includes(e.toSide) ? e.toSide : '', c: e.color ? String(e.color) : '', label: e.label || '', fe: e.fromEnd === 'arrow' ? 'arrow' : '', te: e.toEnd === 'none' ? 'none' : '' }); });
  return { nodes, edges };
}
// шаблоны нового холста
export function canvasTemplate(kind) {
  const n = (type, x, y, w, h, extra) => ({ id: uid(), type, x, y, w, h, ...extra });
  if (kind === 'kanban') {
    const cols = [['Нужно сделать', 5], ['В работе', 2], ['Готово', 4]];
    return { nodes: cols.map(([t, c], i) => n('group', i * 340, 0, 300, 480, { label: t, c: String(c) })), edges: [] };
  }
  if (kind === 'mind') {
    const c = n('text', 0, 0, 280, 90, { text: '# Центральная идея', c: '2' }), nodes = [c], edges = [];
    [['Идея 1', -420, -160, '5'], ['Идея 2', 420, -160, '4'], ['Идея 3', -420, 170, '6'], ['Идея 4', 420, 170, '3']].forEach(([t, x, y, col]) => { const k = n('text', x, y, 240, 80, { text: t, c: col }); nodes.push(k); edges.push({ id: uid(), f: c.id, t: k.id, fs: x < 0 ? 'left' : 'right', ts: x < 0 ? 'right' : 'left', c: col }); });
    return { nodes, edges };
  }
  if (kind === 'flow') {
    const st = [['Идея', '2'], ['Исследование', '5'], ['Прототип', '6'], ['Проверка', '3'], ['Запуск', '4']], nodes = [], edges = [];
    st.forEach(([t, c], i) => { const k = n('text', i * 320, 0, 240, 90, { text: '## ' + t, c }); nodes.push(k); if (i) edges.push({ id: uid(), f: nodes[i - 1].id, t: k.id, fs: 'right', ts: 'left' }); });
    nodes.push(n('text', 0, 160, 560, 110, { text: 'Под каждым шагом добавляй карточки с задачами и заметками. Двойной клик по пустому месту создаёт карточку.' }));
    return { nodes, edges };
  }
  return { nodes: [n('text', -150, -60, 300, 120, { text: '## Новый холст\nДвойной клик по пустому месту — новая карточка. Тяни за точку на краю карточки, чтобы провести стрелку.' })], edges: [] };
}
// холст из заметки: заголовок — в центре, разделы и пункты — карточки со стрелками
export function canvasFromDoc(doc, title) {
  const txt = n => (n.content || []).map(x => x.text || (x.content ? txt(x) : '')).join('').trim();
  const root = { t: title || 'Заметка', k: [] }, stack = [{ lvl: 1, n: root }];
  const list = (l, p) => (l.content || []).forEach(li => { const [first, ...rest] = li.content || []; const k = { t: first ? txt(first) : '', k: [] }; p.k.push(k); rest.forEach(x => { if (/List$/.test(x.type)) list(x, k); }); });
  ((doc && doc.content) || []).forEach((n, i) => {
    if (n.type === 'heading') { const t = txt(n); if (!t) return; if (i === 0 && n.attrs.level === 1) { root.t = t; return; } const lvl = n.attrs.level + (n.attrs.level === 1 ? 1 : 0); while (stack.length > 1 && stack[stack.length - 1].lvl >= lvl) stack.pop(); const k = { t, k: [] }; stack[stack.length - 1].n.k.push(k); stack.push({ lvl, n: k }); }
    else if (/List$/.test(n.type)) list(n, stack[stack.length - 1].n);
    else if (n.type === 'paragraph' && stack.length > 1) { const t = txt(n); if (t) { const top = stack[stack.length - 1].n; top.body = (top.body ? top.body + '\n' : '') + t; } }
  });
  const nodes = [], edges = [], COLS = ['5', '4', '6', '3', '1', '2']; let y = 0;
  const place = (k, d, col) => {
    const w = d === 0 ? 320 : 280, text = (d === 0 ? '# ' : d === 1 ? '## ' : '') + (k.t || '…') + (k.body ? '\n' + k.body.slice(0, 400) : ''), h = Math.min(320, 60 + Math.ceil((k.body || '').length / 34) * 22 + (d < 2 ? 20 : 0));
    const id = uid(), me = { id, type: 'text', x: d * 380, y: 0, w, h, text, ...(d === 0 ? { c: '2' } : d === 1 ? { c: col } : {}) }; nodes.push(me);
    if (!k.k.length) { me.y = y; y += h + 30; }
    else { const ids = k.k.map((c, i) => place(c, d + 1, d === 0 ? COLS[i % COLS.length] : col)); const f = nodes.find(x => x.id === ids[0]), l = nodes.find(x => x.id === ids[ids.length - 1]); me.y = (f.y + l.y + l.h) / 2 - h / 2; ids.forEach(c => edges.push({ id: uid(), f: id, t: c, fs: 'right', ts: 'left', ...(d === 0 ? {} : { c: col }) })); }
    return id;
  };
  place(root, 0, '2');
  const cy = nodes[0] ? nodes[0].y + nodes[0].h / 2 : 0; nodes.forEach(n => { n.y = Math.round(n.y - cy); });
  return { nodes, edges };
}
export function canvasToMd(cv, title) {
  const nodes = cv.nodes || [], groups = nodes.filter(n => n.type === 'group'), cards = nodes.filter(n => n.type !== 'group');
  const inG = (n, g) => n.x >= g.x && n.y >= g.y && n.x + n.w <= g.x + g.w && n.y + n.h <= g.y + g.h;
  const line = n => n.type === 'text' ? (n.text || '').trim() : n.type === 'link' ? `[${n.url}](${n.url})` : n.type === 'file' ? `Заметка: ${n._title || 'без названия'}` : 'Картинка';
  const byPos = (a, b) => a.y - b.y || a.x - b.x;
  let s = `# ${title || 'Холст'}\n\n`; const used = new Set();
  groups.sort(byPos).forEach(g => { const inside = cards.filter(c => !used.has(c.id) && inG(c, g)).sort(byPos); s += `## ${g.label || 'Группа'}\n\n`; inside.forEach(c => { used.add(c.id); s += line(c).split('\n').map((l, i) => (i ? '  ' : '- ') + l).join('\n') + '\n'; }); s += '\n'; });
  const rest = cards.filter(c => !used.has(c.id)).sort(byPos); if (rest.length) { if (groups.length) s += '## Без группы\n\n'; rest.forEach(c => { s += line(c) + '\n\n'; }); }
  const name = id => { const n = nodes.find(x => x.id === id); return n ? (n.type === 'group' ? n.label : plain(line(n)).split('\n')[0]).slice(0, 60) : '?'; };
  if ((cv.edges || []).length) { s += '## Связи\n\n'; cv.edges.forEach(e => { s += `- ${name(e.f)} → ${name(e.t)}${e.label ? ` (${e.label})` : ''}\n`; }); }
  return s.trim() + '\n';
}
export function canvasText(cv) { return (cv.nodes || []).map(n => n.type === 'group' ? n.label : n.type === 'text' ? plain(n.text) : n.type === 'link' ? n.url : '').filter(Boolean).join(' ').replace(/\s+/g, ' '); }

// ---------- геометрия ----------
const anchor = (n, side) => side === 'top' ? [n.x + n.w / 2, n.y] : side === 'bottom' ? [n.x + n.w / 2, n.y + n.h] : side === 'left' ? [n.x, n.y + n.h / 2] : [n.x + n.w, n.y + n.h / 2];
const NORM = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] };
function autoSides(a, b) {
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2, dx = bx - ax, dy = by - ay;
  if (Math.abs(dx) * (a.h + b.h) > Math.abs(dy) * (a.w + b.w)) return dx > 0 ? ['right', 'left'] : ['left', 'right'];
  return dy > 0 ? ['bottom', 'top'] : ['top', 'bottom'];
}
const nearSide = (n, x, y) => { const d = { top: Math.abs(y - n.y), bottom: Math.abs(y - n.y - n.h), left: Math.abs(x - n.x), right: Math.abs(x - n.x - n.w) }; return Object.keys(d).sort((a, b) => d[a] - d[b])[0]; };
function edgePath(p1, s1, p2, s2) {
  const d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), k = Math.max(40, Math.min(220, d * 0.45));
  const n1 = NORM[s1] || [0, 0], n2 = s2 ? NORM[s2] : [0, 0];
  const c1 = [p1[0] + n1[0] * k, p1[1] + n1[1] * k], c2 = [p2[0] + n2[0] * k, p2[1] + n2[1] * k];
  const mid = t => { const u = 1 - t; return [u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0], u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1]]; };
  return { d: `M${p1[0]},${p1[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`, mid: mid(0.5), c1, c2 };
}
const inside = (n, g) => n.id !== g.id && n.x >= g.x - 1 && n.y >= g.y - 1 && n.x + n.w <= g.x + g.w + 1 && n.y + n.h <= g.y + g.h + 1;
const ytId = u => { const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u || ''); return m ? m[1] : null; };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
const isUrl = s => /^https?:\/\/[^\s]+$/i.test(String(s || '').trim());

// ---------- редактор ----------
// o: {ydoc, provider?, user?, readOnly, onChange(cv), toast, notes()→[{id,title}], notePreview(ref)→{title,html}|null,
//     openNote(ref), pickNote(cb(ref)), noteToCard? , textToNote(text)→ref, link(target)→href, exportZip(files,name), title()}
export function mountCanvas(box, o) {
  const ydoc = o.ydoc, YN = ydoc.getMap('cvn'), YE = ydoc.getMap('cve');
  const undo = new Y.UndoManager([YN, YE], { trackedOrigins: new Set([LOCAL]), captureTimeout: 500 });
  const toast = o.toast || (() => {});
  box.classList.add('cv-root');
  box.innerHTML = `
  <div class="cv-view" tabindex="0" aria-label="Холст. Двойной клик — новая карточка, колесо — прокрутка, Ctrl + колесо — масштаб">
    <div class="cv-pane"><div class="cv-groups"></div><svg class="cv-edges" aria-hidden="true"><defs></defs><g class="cv-eg"></g><path class="cv-tmp" hidden/></svg><div class="cv-elabels"></div><div class="cv-cards"></div><div class="cv-guides"></div><div class="cv-peers"></div></div>
    <div class="cv-marq" hidden></div>
    <div class="cv-sel" hidden></div>
    <div class="cv-add" role="toolbar" aria-label="Добавить на холст">
      <button type="button" data-a="text" title="Карточка: первая строка — заголовок (или двойной клик по пустому месту)">${tile('text', 'orange')}<span>Карточка</span></button>
      <button type="button" data-a="group" title="Колонка для карточек, как в канбане. Ctrl+G — объединить выделенное">${tile('col', 'mustard')}<span>Колонка</span></button>
      <button type="button" data-a="file" title="Заметка из блокнота">${tile('note', 'violet')}<span>Заметка</span></button>
      <button type="button" data-a="image" title="Картинка с компьютера (или вставь Ctrl+V)">${tile('image', 'teal')}<span>Картинка</span></button>
      <button type="button" data-a="link" title="Ссылка или видео YouTube">${tile('link', 'blue')}<span>Ссылка</span></button>
    </div>
    <div class="cv-zoom" role="toolbar" aria-label="Вид">
      <span class="nb-who" hidden></span>
      <button type="button" data-z="undo" title="Отменить (Ctrl+Z)" aria-label="Отменить">${px('undo')}</button><button type="button" data-z="redo" title="Повторить (Ctrl+Shift+Z)" aria-label="Повторить">${px('redo')}</button>
      <span class="cv-zs"></span>
      <button type="button" data-z="out" title="Отдалить (Ctrl −)" aria-label="Отдалить">${px('minus')}</button><button type="button" data-z="pct" class="cv-pct" title="Показать всё (Shift+1)">100%</button><button type="button" data-z="in" title="Приблизить (Ctrl +)" aria-label="Приблизить">${px('plus')}</button>
      <span class="cv-zs"></span>
      <span class="nb-dd"><button type="button" data-z="menu" title="Скачать, импорт и настройки" aria-haspopup="true" aria-label="Ещё">${px('more')}</button><span class="nb-ddm nb-ddr cv-menu" hidden>
        <button type="button" data-z="fit">${px('fit')}<span>Показать всё</span><kbd>Shift+1</kbd></button>
        <button type="button" data-z="snap">${px('grid')}<span>Привязка к сетке</span><kbd class="cv-snapst"></kbd></button>
        <hr><button type="button" data-z="png">${px('image')}<span>Скачать картинкой (PNG)</span></button>
        <button type="button" data-z="canvas">${px('canvas')}<span>Скачать .canvas для Obsidian</span></button>
        <button type="button" data-z="md">${px('note')}<span>Скачать текстом (.md) для ИИ</span></button>
        ${o.readOnly ? '' : `<button type="button" data-z="import">${px('up')}<span>Открыть .canvas из Obsidian</span></button>`}
        <hr><button type="button" data-z="help">${px('help')}<span>Как пользоваться</span></button>
      </span></span>
    </div>
    <div class="cv-empty" hidden><b>Пустой холст</b><span>Дважды кликни по пустому месту — появится карточка. Или начни так:</span><div class="cv-tpls">
      <button type="button" data-a="text">${tile('text', 'orange')}<span><b>Карточка</b><small>мысль, задача, идея</small></span></button>
      <button type="button" data-tpl="kanban">${tile('col', 'mustard')}<span><b>Канбан</b><small>3 пустые колонки</small></span></button>
      <button type="button" data-a="file">${tile('note', 'violet')}<span><b>Заметка</b><small>из твоего блокнота</small></span></button>
    </div></div>
  </div>`;
  const $ = s => box.querySelector(s), view = $('.cv-view'), pane = $('.cv-pane'), Lg = $('.cv-groups'), Lc = $('.cv-cards'), Le = $('.cv-eg'), Ll = $('.cv-elabels'), Lgd = $('.cv-guides'), Lp = $('.cv-peers'), tmp = $('.cv-tmp'), marq = $('.cv-marq'), selBar = $('.cv-sel'), defs = $('.cv-edges defs');
  let ro = !!o.readOnly, cam = { x: 0, y: 0, k: 1 }, fitted = false, userCam = false, data = {}, edges = {}, sel = new Set(), selE = null, editing = null, live = null, snapOn = true, space = false, destroyed = false;
  try { snapOn = localStorage.getItem('latisha_cvsnap') !== '0'; } catch {}
  const els = {}, eEls = {}, lEls = {};
  if (ro) box.classList.add('nb-ro');

  // ---------- снимок данных ----------
  const read = () => {
    const d = {}; YN.forEach((m, id) => { const n = { id }; NK.forEach(k => { const v = m.get(k); if (v !== undefined) n[k] = v; }); n.type = n.type || 'text'; n.x = +n.x || 0; n.y = +n.y || 0; n.w = Math.max(40, +n.w || 250); n.h = Math.max(30, +n.h || 60); d[id] = n; });
    const e = {}; YE.forEach((m, id) => { const x = { id }; EK.forEach(k => { const v = m.get(k); if (v !== undefined) x[k] = v; }); if (d[x.f] && d[x.t]) e[id] = x; });
    if (live) Object.entries(live).forEach(([id, p]) => { if (d[id]) Object.assign(d[id], p); });
    data = d; edges = e;
  };
  const tx = f => ydoc.transact(f, LOCAL);
  const setN = (id, obj) => { const m = YN.get(id); if (!m) return; tx(() => Object.entries(obj).forEach(([k, v]) => v === '' || v === null || v === undefined ? m.delete(k) : m.set(k, typeof v === 'number' ? Math.round(v) : v))); };
  const addN = n => { const id = n.id || uid(); const m = new Y.Map(); tx(() => { NK.forEach(k => n[k] !== undefined && n[k] !== '' && n[k] !== null && m.set(k, typeof n[k] === 'number' ? Math.round(n[k]) : n[k])); YN.set(id, m); }); return id; };
  const addE = e => { const id = e.id || uid(); const m = new Y.Map(); tx(() => { EK.forEach(k => e[k] && m.set(k, e[k])); YE.set(id, m); }); return id; };
  const delSel = () => { if (ro) return; const ids = [...sel]; if (!ids.length && !selE) return; tx(() => { ids.forEach(id => { YN.delete(id); YE.forEach((m, eid) => { if (m.get('f') === id || m.get('t') === id) YE.delete(eid); }); }); if (selE) YE.delete(selE); }); sel.clear(); selE = null; undo.stopCapturing(); render(); };

  // ---------- камера ----------
  const applyCam = () => { pane.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.k})`; view.style.backgroundPosition = `${cam.x}px ${cam.y}px`; let gs = GRID * cam.k; while (gs < 14) gs *= 2; view.style.backgroundSize = `${gs}px ${gs}px`; $('.cv-pct').textContent = Math.round(cam.k * 100) + '%'; placeSelBar(); camSave(); };
  // масштаб и место на холсте запоминаются для этого пользователя и этого холста
  const CAMK = o.camKey ? 'latisha_cvcam_' + o.camKey : ''; let camT = 0;
  const camSave = () => { if (!CAMK || !userCam) return; clearTimeout(camT); camT = setTimeout(() => { try { localStorage.setItem(CAMK, JSON.stringify({ x: Math.round(cam.x), y: Math.round(cam.y), k: +cam.k.toFixed(3), w: view.clientWidth })); } catch {} }, 400); };
  const camLoad = () => { if (!CAMK) return false; try { const c = JSON.parse(localStorage.getItem(CAMK) || 'null'); if (!c || !(c.k > 0)) return false; const dx = (view.clientWidth - (c.w || view.clientWidth)) / 2; cam = { x: c.x + dx, y: c.y, k: c.k }; userCam = true; applyCam(); return true; } catch { return false; } };
  // узкий экран: вместо всей доски в 30% — первая колонка в читаемом масштабе, остальные листаются вбок
  const firstFit = ids => { if (!camLoad()) openFit(ids); };
  const openFit = ids => { const vw = view.clientWidth, b = bounds(ids); zoomTo(b, 1); if (vw > 700 || cam.k >= 0.6) return; const g = ids.map(i => data[i]).filter(n => n && n.type === 'group').sort((a, c) => a.x - c.x || a.y - c.y)[0];
    const t = g || ids.map(i => data[i]).filter(Boolean).sort((a, c) => a.y - c.y || a.x - c.x)[0]; if (!t) return; const pad = 14; cam.k = Math.max(0.6, Math.min(1, (vw - pad * 2) / t.w)); cam.x = pad - t.x * cam.k; cam.y = 70 - t.y * cam.k; applyCam(); };
  const toWorld = (cx, cy) => { const r = view.getBoundingClientRect(); return [(cx - r.left - cam.x) / cam.k, (cy - r.top - cam.y) / cam.k]; };
  const bounds = ids => { const a = (ids || Object.keys(data)).map(i => data[i]).filter(Boolean); if (!a.length) return null; return { x1: Math.min(...a.map(n => n.x)), y1: Math.min(...a.map(n => n.y)), x2: Math.max(...a.map(n => n.x + n.w)), y2: Math.max(...a.map(n => n.y + n.h)) }; };
  const zoomTo = (b, max = 1) => { const vw = view.clientWidth, vh = view.clientHeight; if (!b || !vw) { cam = { x: vw / 2, y: vh / 2, k: 1 }; applyCam(); return; } const pad = Math.min(80, vw * 0.06); cam.k = Math.max(0.1, Math.min(max, Math.min((vw - pad * 2) / Math.max(1, b.x2 - b.x1), (vh - pad * 2 - 90) / Math.max(1, b.y2 - b.y1)))); cam.x = vw / 2 - (b.x1 + b.x2) / 2 * cam.k; cam.y = (vh - 50) / 2 - (b.y1 + b.y2) / 2 * cam.k; applyCam(); };
  const fit = () => zoomTo(bounds());
  const zoom = (f, cx = view.clientWidth / 2, cy = view.clientHeight / 2) => { userCam = true; const k = Math.max(0.1, Math.min(3, cam.k * f)); cam.x = cx - (cx - cam.x) * k / cam.k; cam.y = cy - (cy - cam.y) * k / cam.k; cam.k = k; applyCam(); };
  const center = () => toWorld(view.getBoundingClientRect().left + view.clientWidth / 2, view.getBoundingClientRect().top + view.clientHeight / 2);
  // свободное место рядом с точкой, чтобы новая карточка не легла поверх другой
  const freeSpot = (x, y, w, h) => { const hit = (a, b) => !(a.x + a.w + 20 < b.x || b.x + b.w + 20 < a.x || a.y + a.h + 20 < b.y || b.y + b.h + 20 < a.y); let r = { x: Math.round(x / GRID) * GRID, y: Math.round(y / GRID) * GRID, w, h }; for (let i = 0; i < 80 && Object.values(data).some(n => hit(r, n)); i++) r = { ...r, x: r.x + 40, y: r.y + 40 }; return r; };

  // ---------- отрисовка ----------
  const linkFor = t => (o.link ? o.link(t) : null);
  // первая строка карточки — заголовок (как в канбан-досках), остальное — текст в Markdown
  const LIST_RE = /^\s*([-*+]\s|\d+[.)]\s|>|\||```)/;
  function splitTitle(t) { const lines = String(t || '').split('\n'); let i = 0; while (i < lines.length && !lines[i].trim()) i++; if (i >= lines.length) return ['', '']; const f = lines[i]; if (LIST_RE.test(f)) return ['', lines.slice(i).join('\n')]; return [f.replace(/^#{1,6}\s+/, '').trim(), lines.slice(i + 1).join('\n').trim()]; }
  const inl = t => mdCard(t, linkFor).replace(/^<p>([\s\S]*)<\/p>\s*$/, '$1');
  function cardHtml(n, cnt) {
    if (n.type === 'group') return `<div class="cv-ghead"><b class="cv-glabel" data-glabel="${n.id}">${esc(n.label || 'Колонка')}</b><span class="cv-gcount" title="Карточек в колонке">${cnt || 0}</span>${ro ? '' : `<button type="button" class="cv-gadd" data-gadd="${n.id}" title="Добавить карточку в колонку" aria-label="Добавить карточку">${px('plus')}</button>`}</div>${ro ? '' : `<button type="button" class="cv-gfoot" data-gadd="${n.id}">${px('plus')}<span>Добавить карточку</span></button>`}`;
    if (n.type === 'text') { const [ttl, body] = splitTitle(n.text); return `<div class="cv-tc">${!ttl && !body ? '<p class="cv-ph">Пустая карточка. Дважды кликни, чтобы написать</p>' : ''}${ttl ? `<div class="cv-ttl">${inl(ttl)}</div>` : ''}${body ? `<div class="cv-md nb-doc">${mdCard(body, linkFor)}</div>` : ''}</div>`; }
    if (n.type === 'file') { const p = o.notePreview ? o.notePreview(n.file, n) : null; return `<div class="cv-fh">${tile('note', 'violet', 'xs')}<b>${esc(p ? p.title || 'Без названия' : 'Заметка не найдена')}</b><button type="button" class="cv-open" data-open="${n.id}" title="Открыть заметку" aria-label="Открыть заметку">${px('open')}</button></div><div class="cv-tc cv-fb"><div class="cv-md nb-doc">${p ? cleanHtml(p.html || '') || '<p class="cv-ph">Пустая заметка</p>' : '<p class="cv-ph">Заметку удалили или к ней нет доступа</p>'}</div></div>`; }
    if (n.type === 'link') { const yt = ytId(n.url); return `<div class="cv-lh">${tile(yt ? 'image' : 'link', yt ? 'maroon' : 'blue', 'xs')}<span class="cv-lt"><b>${esc(yt ? 'YouTube' : host(n.url))}</b><small>${esc(n.url || '')}</small></span><a class="cv-open" href="${esc(isUrl(n.url) ? n.url : '#')}" target="_blank" rel="noopener noreferrer" title="Открыть в новой вкладке" aria-label="Открыть ссылку">${px('open')}</a></div>${yt ? `<div class="cv-yt" data-yt="${yt}" style="background-image:url('https://i.ytimg.com/vi/${yt}/hqdefault.jpg')"><span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 3h1v1h1v1h1v1h-1v1h-1v1h-1z" fill="#fff"/></svg></span></div>` : ''}`; }
    if (n.type === 'image') return n.src && /^data:image\/(png|jpe?g|webp|gif);base64,/.test(n.src) ? `<img class="cv-img" src="${n.src}" alt="" draggable="false">` : '<p class="cv-ph">Картинка не загрузилась</p>';
    return '';
  }
  const sig = (n, cnt) => [n.type, n.text, n.file, n.url, n.label, cnt, ro, n.src && n.src.length, n.type === 'file' && o.notePreview ? JSON.stringify(o.notePreview(n.file, n)) : ''].join('|');
  function render() {
    if (destroyed) return; read();
    const ids = Object.keys(data), cards = Object.values(data).filter(c => c.type !== 'group');
    Object.keys(els).forEach(id => { if (!data[id]) { els[id].remove(); delete els[id]; sel.delete(id); } });
    const order = ids.slice().sort((a, b) => (data[a].type === 'group' ? 0 : 1) - (data[b].type === 'group' ? 0 : 1) || (data[b].type === 'group' ? (data[b].w * data[b].h) - (data[a].w * data[a].h) : 0) || (data[a].z || 0) - (data[b].z || 0));
    order.forEach((id, zi) => {
      const n = data[id]; let el = els[id];
      if (!el || el.dataset.type !== n.type) { if (el) el.remove(); el = document.createElement('div'); el.dataset.id = id; el.dataset.type = n.type; el.className = 'cv-n cv-' + n.type; els[id] = el; el._sig = null; }
      const layer = n.type === 'group' ? Lg : Lc; if (el.parentNode !== layer) layer.appendChild(el);
      el.style.cssText = `transform:translate(${n.x}px,${n.y}px);width:${n.w}px;height:${n.h}px;z-index:${editing === id ? 100000 : zi + 1};${colOf(n.c) ? '--c:' + colOf(n.c) : ''}`;
      el.classList.toggle('cv-col', !!colOf(n.c)); el.classList.toggle('sel', sel.has(id)); el.classList.toggle('edit', editing === id);
      if (editing !== id) { const cnt = n.type === 'group' ? cards.filter(c => inside(c, n)).length : 0, s = sig(n, cnt); if (el._sig !== s) { el.innerHTML = cardHtml(n, cnt) + (ro ? '' : SIDES.map(sd => `<i class="cv-dot cv-d-${sd}" data-dot="${sd}"></i>`).join('') + '<i class="cv-rs" data-rs="se"></i><i class="cv-rse" data-rs="e"></i><i class="cv-rss" data-rs="s"></i>'); el._sig = s; } }
    });
    renderEdges(); drawPeers(); placeSelBar(); syncTools();
    $('.cv-empty').hidden = ids.length > 0 || ro;
    if (!fitted && view.clientWidth) { fitted = true; ids.length ? firstFit(ids) : (cam = { x: view.clientWidth / 2, y: view.clientHeight / 2 - 30, k: 1 }, applyCam()); }
  }
  function renderEdges() {
    const ids = Object.keys(edges), cols = new Set();
    Object.keys(eEls).forEach(id => { if (!edges[id]) { eEls[id].remove(); delete eEls[id]; } }); Object.keys(lEls).forEach(id => { if (!edges[id] || !edges[id].label) { lEls[id].remove(); delete lEls[id]; } });
    ids.forEach(id => {
      const e = edges[id], a = data[e.f], b = data[e.t]; if (!a || !b) return;
      const [as, bs] = autoSides(a, b), s1 = e.fs || as, s2 = e.ts || bs, p = edgePath(anchor(a, s1), s1, anchor(b, s2), s2), c = colOf(e.c) || '';
      const mk = c ? 'cvA' + c.slice(1) : 'cvA'; cols.add(c);
      let g = eEls[id]; if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.eid = id; g.innerHTML = '<path class="cv-eh"/><path class="cv-e"/>'; Le.appendChild(g); eEls[id] = g; }
      g.classList.toggle('sel', selE === id); g.style.setProperty('--c', c || 'var(--cv-edge)');
      g.firstChild.setAttribute('d', p.d); const pe = g.lastChild; pe.setAttribute('d', p.d);
      if (e.te === 'none') pe.removeAttribute('marker-end'); else pe.setAttribute('marker-end', `url(#${mk})`);
      if (e.fe === 'arrow') pe.setAttribute('marker-start', `url(#${mk}s)`); else pe.removeAttribute('marker-start');
      if (e.label) { let l = lEls[id]; if (!l) { l = document.createElement('div'); l.className = 'cv-el'; l.dataset.eid = id; Ll.appendChild(l); lEls[id] = l; } l.textContent = e.label; l.style.transform = `translate(${p.mid[0]}px,${p.mid[1]}px) translate(-50%,-50%)`; l.style.setProperty('--c', c || 'var(--cv-edge)'); l.classList.toggle('sel', selE === id); }
    });
    defs.innerHTML = [...cols].map(c => { const mk = c ? 'cvA' + c.slice(1) : 'cvA', f = c || 'var(--cv-edge)'; return `<marker id="${mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${f}"/></marker><marker id="${mk}s" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${f}"/></marker>`; }).join('');
  }
  // ---------- панель над выделением ----------
  function placeSelBar() {
    const ids = [...sel].filter(i => data[i]);
    if (ro || editing || (!ids.length && !selE) || drag) { selBar.hidden = true; return; }
    let b, html = '';
    if (selE && edges[selE]) {
      const e = edges[selE], a = data[e.f], c = data[e.t]; if (!a || !c) { selBar.hidden = true; return; }
      const [as, bs] = autoSides(a, c), p = edgePath(anchor(a, e.fs || as), e.fs || as, anchor(c, e.ts || bs), e.ts || bs); b = { x1: p.mid[0], y1: p.mid[1], x2: p.mid[0], y2: p.mid[1] };
      html = `${colorBtn(e.c)}<button type="button" data-s="label" title="Подпись (двойной клик по стрелке)" aria-label="Подпись">${px('text2')}</button><button type="button" data-s="dir" title="Развернуть направление" class="cv-st">⇄</button><button type="button" data-s="ends" title="Стрелки: одна, обе, без" class="cv-st">${e.fe === 'arrow' ? '↔' : e.te === 'none' ? '—' : '→'}</button><span class="cv-zs"></span><button type="button" data-s="del" class="cv-sdel" title="Удалить (Delete)" aria-label="Удалить">${px('trash')}</button>`;
    } else {
      b = bounds(ids); const one = ids.length === 1 ? data[ids[0]] : null;
      const cur = ids.map(i => data[i].c || '').reduce((p, c) => p === c ? p : null, ids.length ? data[ids[0]].c || '' : '');
      html = `${colorBtn(cur)}${one && (one.type === 'text' || one.type === 'group' || one.type === 'link') ? `<button type="button" data-s="edit" title="${one.type === 'group' ? 'Переименовать колонку' : 'Изменить'} (Enter)" aria-label="Изменить">${px('pen')}</button>` : ''}${one && one.type === 'group' ? `<button type="button" data-s="gadd" title="Добавить карточку в колонку" aria-label="Добавить карточку">${px('plus')}</button>` : ''}${one && one.type === 'file' ? `<button type="button" data-s="open" title="Открыть заметку" aria-label="Открыть заметку">${px('open')}</button>` : ''}${one && one.type === 'text' && o.textToNote ? `<button type="button" data-s="tonote" title="Сделать заметкой в блокноте" aria-label="Сделать заметкой">${px('note')}</button>` : ''}<button type="button" data-s="zoom" title="Приблизить (Shift+2)" aria-label="Приблизить к выделенному">${px('zoom')}</button>${ids.length > 1 ? `<span class="nb-dd"><button type="button" data-s="alg" title="Выровнять" aria-haspopup="true" aria-label="Выровнять">${px('align')}</button><span class="nb-ddm cv-algm" hidden><button type="button" data-al="l">По левому краю</button><button type="button" data-al="cx">По центру</button><button type="button" data-al="r">По правому краю</button><button type="button" data-al="t">По верху</button><button type="button" data-al="cy">По середине</button><button type="button" data-al="b">По низу</button><hr><button type="button" data-al="dx">Расставить по горизонтали</button><button type="button" data-al="dy">Расставить по вертикали</button></span></span><button type="button" data-s="group" title="Объединить в колонку (Ctrl+G)" aria-label="Объединить в колонку">${px('col')}</button>` : ''}<button type="button" data-s="dup" title="Дублировать (Ctrl+D)" aria-label="Дублировать">${px('dup')}</button><span class="cv-zs"></span><button type="button" data-s="del" class="cv-sdel" title="Удалить (Delete)" aria-label="Удалить">${px('trash')}</button>`;
    }
    if (selBar._h !== html) { selBar.innerHTML = html; selBar._h = html; }
    selBar.hidden = false;
    const r = view.getBoundingClientRect(), cx = ((b.x1 + b.x2) / 2) * cam.k + cam.x, top = b.y1 * cam.k + cam.y - 52;
    const w = selBar.offsetWidth; selBar.style.left = Math.max(8, Math.min(r.width - w - 8, cx - w / 2)) + 'px'; selBar.style.top = Math.max(8, top) + 'px';
  }
  const colorBtn = cur => `<span class="nb-dd"><button type="button" data-s="col" title="Цвет" aria-haspopup="true" aria-label="Цвет" class="cv-colb"><i style="--c:${colOf(cur) || 'transparent'}" class="${colOf(cur) ? '' : 'none'}"></i></button><span class="nb-ddm cv-cols" hidden>${Object.entries(CV_COLORS).map(([k, c]) => `<button type="button" data-col="${k}" style="--c:${c}" title="${COLOR_NAMES[k]}" aria-label="${COLOR_NAMES[k]}" class="${String(cur) === k ? 'on' : ''}"></button>`).join('')}<label class="cv-cust" title="Свой цвет"><input type="color" data-colc value="${/^#/.test(cur || '') ? cur : '#ef7e44'}"></label><button type="button" data-col="" class="cv-col0" title="Без цвета" aria-label="Без цвета">${px('close')}</button></span></span>`;
  const syncTools = () => { $('[data-z="undo"]').disabled = ro || !undo.canUndo(); $('[data-z="redo"]').disabled = ro || !undo.canRedo(); const s = $('.cv-snapst'); if (s) s.textContent = snapOn ? 'вкл' : 'выкл'; };

  // ---------- курсоры и выделение соавторов ----------
  const prov = o.provider; let lastPt = 0;
  function drawPeers() {
    Object.values(els).forEach(el => { el.classList.remove('peer'); el.style.removeProperty('--peer'); el.removeAttribute('data-peer'); });
    if (!prov) return; const me = ydoc.clientID, list = [], html = [];
    prov.awareness.getStates().forEach((s, cid) => {
      if (cid === me || !s || !s.user || (o.user && o.user.login && s.user.login === o.user.login)) return; list.push(s.user); const cv = s.cv; if (!cv) return;
      (cv.sel || []).forEach(id => { const el = els[id]; if (el) { el.classList.add('peer'); el.style.setProperty('--peer', s.user.color || '#7C5CC4'); el.dataset.peer = s.user.name || ''; } });
      if (cv.p && Date.now() - (cv.at || 0) < 30000) html.push(`<div class="cv-pc" style="transform:translate(${cv.p[0]}px,${cv.p[1]}px) scale(${1 / cam.k});--c:${esc(s.user.color || '#7C5CC4')}"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M2 1 L16 8 L9 10 L6 17 Z" fill="var(--c)" stroke="#fff" stroke-width="1.5"/></svg><span>${esc(s.user.name || 'Гость')}</span></div>`);
    });
    Lp.innerHTML = html.join('');
    const who = $('.nb-who'); const uniq = [...new Map(list.map(u => [u.name + u.color, u])).values()];
    who.hidden = !uniq.length; who.innerHTML = uniq.slice(0, 5).map(u => `<i style="--c:${esc(u.color)}" title="${esc(u.name)} — сейчас на холсте">${esc((u.name || '?').slice(0, 1).toUpperCase())}</i>`).join('') + (uniq.length > 5 ? `<i style="--c:#888">+${uniq.length - 5}</i>` : '');
  }
  const pushAw = pt => { if (!prov) return; const st = prov.awareness.getLocalState() || {}; prov.awareness.setLocalStateField('cv', { sel: [...sel], p: pt || (st.cv && st.cv.p) || null, at: Date.now() }); };
  if (prov) prov.awareness.on('change', drawPeers);

  // ---------- выделение ----------
  const select = (ids, add) => { if (!add) sel.clear(); ids.forEach(id => data[id] && sel.add(id)); selE = null; Object.entries(els).forEach(([k, e]) => e.classList.toggle('sel', sel.has(k))); Object.entries(eEls).forEach(([k, g]) => g.classList.remove('sel')); Object.values(lEls).forEach(l => l.classList.remove('sel')); pushAw(); placeSelBar(); };
  const selectEdge = id => { sel.clear(); selE = id; Object.values(els).forEach(e => e.classList.remove('sel')); Object.entries(eEls).forEach(([k, g]) => g.classList.toggle('sel', k === id)); Object.entries(lEls).forEach(([k, l]) => l.classList.toggle('sel', k === id)); pushAw(); placeSelBar(); };

  // ---------- правка текста ----------
  function edit(id) {
    if (ro) return; const n = data[id], el = els[id]; if (!n || !el) return;
    if (n.type === 'group') return renameGroup(id);
    if (n.type === 'link') return editLink(id);
    if (n.type !== 'text') return;
    finishEdit(); editing = id; el.classList.add('edit'); selBar.hidden = true;
    el.querySelector('.cv-tc').outerHTML = `<textarea class="cv-ta" spellcheck="true" placeholder="Первая строка — заголовок&#10;Ниже — текст: **жирный**, - список, - [ ] задача, [[заметка]]"></textarea>`;
    const ta = el.querySelector('.cv-ta'); ta.value = n.text || ''; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    let t = 0; const grow = () => { if (ta.scrollHeight > ta.clientHeight + 2) { const nh = Math.min(1600, data[id].h + ta.scrollHeight - ta.clientHeight + 8); el.style.height = nh + 'px'; live = { ...(live || {}), [id]: { ...(live && live[id]), h: nh } }; } };
    ta.addEventListener('input', () => { grow(); clearTimeout(t); t = setTimeout(() => { if (editing === id) setN(id, { text: ta.value, ...(live && live[id] ? { h: live[id].h } : {}) }); }, 300); });
    ta.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finishEdit(); view.focus({ preventScroll: true }); } e.stopPropagation(); });
    ta.addEventListener('blur', () => { setTimeout(() => { if (editing === id && document.activeElement !== ta) finishEdit(); }, 0); });
    grow(); ta._t = () => clearTimeout(t);
  }
  function finishEdit() {
    const id = editing; if (!id) return; const el = els[id]; editing = null; const ta = el && el.querySelector('.cv-ta');
    if (ta) { ta._t(); const v = ta.value, h = live && live[id] && live[id].h; if (live) { delete live[id]; if (!Object.keys(live).length) live = null; } if (data[id] && (v !== (data[id].text || '') || h)) setN(id, { text: v, ...(h ? { h } : {}) }); undo.stopCapturing(); }
    if (el) { el._sig = null; el.classList.remove('edit'); } render();
  }
  function renameGroup(id) {
    const el = els[id], lb = el && el.querySelector('.cv-glabel'); if (!lb) return; finishEdit();
    lb.innerHTML = `<input class="cv-gin" maxlength="80" value="${esc(data[id].label || '')}" placeholder="Название группы">`; const inp = lb.querySelector('input'); inp.focus(); inp.select();
    let fin = false; const done = ok => { if (fin || !inp.isConnected) return; fin = true; const v = inp.value.trim(); el._sig = null; if (ok && v !== (data[id].label || '')) setN(id, { label: v }); else render(); view.focus({ preventScroll: true }); };
    inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); done(true); } if (e.key === 'Escape') done(false); });
    inp.addEventListener('blur', () => done(true));
  }
  function editLink(id) {
    const u = (window.latPrompt || window.prompt)('Адрес ссылки (https://…)', data[id].url || ''); if (u === null) return; const v = u.trim();
    if (!isUrl(v)) { toast('Нужна ссылка, которая начинается с https://'); return; } setN(id, { url: v, ...(ytId(v) && data[id].h < 260 ? { h: 300 } : {}) });
  }
  function editEdgeLabel(id) {
    const e = edges[id]; if (!e || ro) return; const a = data[e.f], b = data[e.t]; const [as, bs] = autoSides(a, b), p = edgePath(anchor(a, e.fs || as), e.fs || as, anchor(b, e.ts || bs), e.ts || bs);
    const inp = document.createElement('input'); inp.className = 'cv-elin'; inp.maxLength = 80; inp.value = e.label || ''; inp.placeholder = 'Подпись'; inp.style.transform = `translate(${p.mid[0]}px,${p.mid[1]}px) translate(-50%,-50%)`; Ll.appendChild(inp); inp.focus(); inp.select();
    let fin = false; const done = ok => { if (fin || !inp.isConnected) return; fin = true; const v = inp.value.trim(); inp.remove(); if (ok && v !== (e.label || '')) { const m = YE.get(id); if (m) tx(() => v ? m.set('label', v) : m.delete('label')); } view.focus({ preventScroll: true }); };
    inp.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); done(true); } if (ev.key === 'Escape') done(false); });
    inp.addEventListener('blur', () => done(true));
  }

  // ---------- создание ----------
  function create(type, at, extra = {}, noEdit) {
    if (ro) return null; const [w, h] = DEF[type]; const [cx, cy] = at || center();
    const spot = at ? { x: Math.round((cx - (extra.w || w) / 2) / GRID) * GRID, y: Math.round((cy - (extra.h || h) / 2) / GRID) * GRID } : freeSpot(cx - (extra.w || w) / 2, cy - (extra.h || h) / 2, extra.w || w, extra.h || h);
    const id = addN({ type, x: spot.x, y: spot.y, w, h, ...extra }); undo.stopCapturing(); render(); select([id]);
    if (type === 'text' && !noEdit && !extra.text) edit(id);
    return id;
  }
  const addFile = at => o.pickNote && o.pickNote(ref => { if (!ref) return; const p = o.notePreview && o.notePreview(ref); create('file', at, { file: ref, ...(p && p.title ? { label: p.title } : {}) }); });
  const addLink = (at, url) => { const u = url || (window.latPrompt || window.prompt)('Вставь ссылку (https://…). Видео с YouTube покажется превью', 'https://'); if (!u) return; const v = u.trim(); if (!isUrl(v)) { toast('Нужна ссылка, которая начинается с https://'); return; } create('link', at, { url: v, ...(ytId(v) ? { h: 300 } : {}) }); };
  const addImages = async (files, at) => {
    const imgs = [...files].filter(f => /^image\/(png|jpe?g|webp|gif)$/.test(f.type)); if (!imgs.length) return false;
    let [x, y] = at || center(); for (const f of imgs.slice(0, 12)) {
      if (f.size > 15e6) { toast('Картинка больше 15 МБ — сожми её'); continue; }
      try { const src = await (o.shrink ? o.shrink(f, 1200, 0.8) : null); if (!src) continue; const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); const k = Math.min(1, 420 / Math.max(im.width, im.height)); create('image', [x, y], { src, w: Math.round(im.width * k), h: Math.round(im.height * k) }, true); x += 40; y += 40; } catch { toast('Не удалось открыть картинку'); }
    } return true;
  };
  const pickImages = at => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp,image/gif'; i.multiple = true; i.onchange = () => addImages(i.files, at); i.click(); };
  // карточка в колонку: под последней карточкой, по ширине колонки; колонка растёт сама
  const colKids = g => Object.values(data).filter(n => n.type !== 'group' && inside(n, g)).sort((a, b) => a.y - b.y);
  function addToGroup(gid, atY) {
    if (ro) return; const g = data[gid]; if (!g) return; finishEdit();
    const kids = colKids(g), w = Math.max(120, g.w - 40), h = 90, x = g.x + 20;
    let y = kids.length ? Math.max(...kids.map(n => n.y + n.h)) + 16 : g.y + 60;
    if (atY !== undefined && kids.length) { const before = kids.filter(n => n.y + n.h / 2 < atY); y = before.length ? Math.max(...before.map(n => n.y + n.h)) + 16 : g.y + 60; }
    const id = uid(), m = new Y.Map();
    tx(() => {
      if (atY !== undefined) kids.filter(n => n.y >= y - 1).forEach(n => { const k = YN.get(n.id); if (k) k.set('y', Math.round(n.y + h + 16)); });
      [['type', 'text'], ['x', x], ['y', y], ['w', w], ['h', h]].forEach(([k, v]) => m.set(k, typeof v === 'number' ? Math.round(v) : v)); YN.set(id, m);
      const bottom = Math.max(y + h, ...kids.map(n => n.y + n.h + (atY !== undefined && n.y >= y - 1 ? h + 16 : 0))) + 64;
      if (bottom > g.y + g.h) YN.get(gid).set('h', Math.round(bottom - g.y));
    });
    undo.stopCapturing(); render(); select([id]); edit(id);
  }
  // отпустили карточку над колонкой — выравниваем по колонке, колонка растёт, если не хватает места
  function snapToColumn(id) {
    const n = data[id]; if (!n || n.type === 'group' || n.type === 'image') return;
    const cx = n.x + n.w / 2, cy = n.y + 20, cols = Object.values(data).filter(g => g.type === 'group' && g.h > g.w * 0.9 && cx > g.x && cx < g.x + g.w && cy > g.y && cy < g.y + g.h).sort((a, b) => a.w * a.h - b.w * b.h), g = cols[0];
    if (!g) return; const upd = { x: g.x + 20, w: Math.max(120, g.w - 40), y: Math.max(n.y, g.y + 60) };
    tx(() => { const m = YN.get(id); Object.entries(upd).forEach(([k, v]) => m.set(k, Math.round(v))); if (upd.y + n.h + 64 > g.y + g.h) YN.get(g.id).set('h', Math.round(upd.y + n.h + 64 - g.y)); });
  }
  function groupSel() {
    const ids = [...sel].filter(i => data[i]); if (ids.length < 1) return; const b = bounds(ids), pad = 30;
    const id = addN({ type: 'group', x: b.x1 - pad, y: b.y1 - pad - 40, w: b.x2 - b.x1 + pad * 2, h: b.y2 - b.y1 + pad * 2 + 40, label: 'Колонка' }); undo.stopCapturing(); render(); select([id]); renameGroup(id);
  }
  // ---------- буфер обмена ----------
  let clip = null;
  const copySel = () => { const ids = new Set(); [...sel].forEach(id => { ids.add(id); if (data[id] && data[id].type === 'group') Object.values(data).forEach(n => inside(n, data[id]) && ids.add(n.id)); }); if (!ids.size) return null; const nodes = [...ids].map(id => ({ ...data[id] })), es = Object.values(edges).filter(e => ids.has(e.f) && ids.has(e.t)).map(e => ({ ...e })); clip = { nodes, edges: es }; try { navigator.clipboard && navigator.clipboard.writeText(nodes.filter(n => n.type === 'text').map(n => n.text).join('\n\n') || nodes.map(n => n.url || n.label || '').join('\n')).catch(() => {}); } catch {} return clip; };
  const pasteClip = (c, at, dx = 40) => {
    if (!c || ro) return; const b = { x: Math.min(...c.nodes.map(n => n.x)), y: Math.min(...c.nodes.map(n => n.y)) }; const map = {};
    const [px, py] = at || [b.x + dx, b.y + dx];
    tx(() => { c.nodes.forEach(n => { const id = uid(); map[n.id] = id; const m = new Y.Map(); NK.forEach(k => n[k] !== undefined && n[k] !== '' && m.set(k, k === 'x' ? Math.round(n.x - b.x + px) : k === 'y' ? Math.round(n.y - b.y + py) : n[k])); YN.set(id, m); }); c.edges.forEach(e => { const m = new Y.Map(); EK.forEach(k => e[k] && m.set(k, k === 'f' || k === 't' ? map[e[k]] : e[k])); YE.set(uid(), m); }); });
    undo.stopCapturing(); render(); select(Object.values(map));
  };
  // ---------- выравнивание ----------
  function align(how) {
    const a = [...sel].map(i => data[i]).filter(Boolean); if (a.length < 2) return; const b = bounds(a.map(n => n.id)); const upd = {};
    if (how === 'dx' || how === 'dy') { const ax = how === 'dx' ? 'x' : 'y', sz = how === 'dx' ? 'w' : 'h'; const s = a.slice().sort((p, q) => p[ax] - q[ax]); const total = s.reduce((t, n) => t + n[sz], 0), span = (how === 'dx' ? b.x2 - b.x1 : b.y2 - b.y1), gap = Math.max(20, (span - total) / (s.length - 1)); let c = s[0][ax]; s.forEach(n => { upd[n.id] = { [ax]: c }; c += n[sz] + gap; }); }
    else a.forEach(n => { upd[n.id] = how === 'l' ? { x: b.x1 } : how === 'r' ? { x: b.x2 - n.w } : how === 'cx' ? { x: (b.x1 + b.x2) / 2 - n.w / 2 } : how === 't' ? { y: b.y1 } : how === 'b' ? { y: b.y2 - n.h } : { y: (b.y1 + b.y2) / 2 - n.h / 2 }; });
    tx(() => Object.entries(upd).forEach(([id, p]) => { const m = YN.get(id); Object.entries(p).forEach(([k, v]) => m.set(k, Math.round(v))); })); undo.stopCapturing();
  }

  // ---------- указатель: перетаскивание, рамка, стрелки, размер, прокрутка ----------
  let drag = null; const ptrs = new Map();
  const snapMove = (ids, dx, dy, alt) => {
    const lead = data[ids[0]] && drag.start[ids[0]]; if (!lead) return [dx, dy]; Lgd.innerHTML = '';
    if (!snapOn || alt) return [dx, dy];
    const b0 = drag.box, bx = { x1: b0.x1 + dx, y1: b0.y1 + dy, x2: b0.x2 + dx, y2: b0.y2 + dy };
    let sx = Math.round(bx.x1 / GRID) * GRID - bx.x1, sy = Math.round(bx.y1 / GRID) * GRID - bx.y1, gx = null, gy = null; const th = SNAP / cam.k;
    const others = Object.values(data).filter(n => !drag.moving.has(n.id) && n.type !== 'group');
    let best = th; others.forEach(n => [[bx.x1, n.x], [bx.x1, n.x + n.w], [bx.x2, n.x], [bx.x2, n.x + n.w], [(bx.x1 + bx.x2) / 2, n.x + n.w / 2]].forEach(([a, c]) => { if (Math.abs(c - a) < best) { best = Math.abs(c - a); sx = c - a; gx = c; } }));
    best = th; others.forEach(n => [[bx.y1, n.y], [bx.y1, n.y + n.h], [bx.y2, n.y], [bx.y2, n.y + n.h], [(bx.y1 + bx.y2) / 2, n.y + n.h / 2]].forEach(([a, c]) => { if (Math.abs(c - a) < best) { best = Math.abs(c - a); sy = c - a; gy = c; } }));
    Lgd.innerHTML = (gx !== null ? `<i class="cv-gv" style="transform:translateX(${gx}px)"></i>` : '') + (gy !== null ? `<i class="cv-gh" style="transform:translateY(${gy}px)"></i>` : '');
    return [dx + sx, dy + sy];
  };
  const flushLive = (final) => { if (!live) return; const l = live; tx(() => Object.entries(l).forEach(([id, p]) => { const m = YN.get(id); if (m) Object.entries(p).forEach(([k, v]) => m.set(k, Math.round(v))); })); if (final) { live = null; undo.stopCapturing(); } };
  let flushT = 0; const liveSet = (patch) => { live = { ...(live || {}), ...patch }; render(); if (prov && Date.now() - flushT > 80) { flushT = Date.now(); flushLive(false); } };
  const hitCard = (x, y, skip) => { const a = Object.values(data).filter(n => n.id !== skip && x >= n.x && y >= n.y && x <= n.x + n.w && y <= n.y + n.h); const c = a.filter(n => n.type !== 'group'); return (c.length ? c : a.sort((p, q) => p.w * p.h - q.w * q.h))[c.length ? c.length - 1 : 0] || null; };

  view.addEventListener('pointerdown', e => {
    if (e.target.closest('.cv-add,.cv-zoom,.cv-sel,.cv-ta,.cv-gin,.cv-elin,a,.cv-open,.cv-yt,.cv-empty button,.cv-ctx,.cv-gadd,.cv-gfoot')) return;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; drag = { kind: 'pinch', d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: cam.k, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, cam: { ...cam } }; live = null; return; }
    if (editing && !e.target.closest('.cv-n.edit')) finishEdit();
    view.focus({ preventScroll: true }); closeMenus();
    const [wx, wy] = toWorld(e.clientX, e.clientY), card = e.target.closest('.cv-n'), id = card && card.dataset.id, touch = e.pointerType === 'touch';
    if (e.button === 1 || e.button === 2 || space || (touch && !card && !e.target.closest('[data-eid]')) || (ro && !e.target.closest('[data-eid]'))) { drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, cam: { ...cam }, moved: false, btn: e.button, wx, wy, id, tg: e.target }; view.setPointerCapture(e.pointerId); return; }
    if (e.button !== 0) return;
    const eg = e.target.closest('[data-eid]'); if (eg && !card) { selectEdge(eg.dataset.eid); return; }
    if (ro) return;
    const dot = e.target.dataset.dot, rs = e.target.dataset.rs;
    if (card && dot) { drag = { kind: 'edge', from: id, side: dot }; view.setPointerCapture(e.pointerId); return; }
    if (card && rs) { const n = data[id]; drag = { kind: 'resize', id, rs, sx: wx, sy: wy, w: n.w, h: n.h }; view.setPointerCapture(e.pointerId); return; }
    if (card) {
      if (card.classList.contains('edit')) return;
      const n = data[id]; if (n.type === 'group' && !e.target.closest('.cv-ghead') && !sel.has(id)) {
        // клик по пустому месту внутри группы — рамка выделения, как в Obsidian; по заголовку — перенос группы
        drag = { kind: 'marq', sx: wx, sy: wy, add: e.shiftKey, base: new Set(e.shiftKey ? sel : []), group: id }; view.setPointerCapture(e.pointerId); return;
      }
      if (e.shiftKey) { sel.has(id) ? sel.delete(id) : sel.add(id); select([...sel]); return; }
      if (!sel.has(id)) select([id]);
      const moving = new Set(sel); [...sel].forEach(s => { if (data[s] && data[s].type === 'group') Object.values(data).forEach(m => inside(m, data[s]) && moving.add(m.id)); });
      if (e.altKey) { const c = copySel(); pasteClip(c, null, 0); const m2 = new Set(sel); moving.clear(); m2.forEach(x => moving.add(x)); }
      const start = {}; moving.forEach(m => { start[m] = { x: data[m].x, y: data[m].y }; });
      drag = { kind: 'move', sx: wx, sy: wy, start, moving, box: bounds([...sel]), moved: false, id };
      view.setPointerCapture(e.pointerId); return;
    }
    drag = { kind: 'marq', sx: wx, sy: wy, add: e.shiftKey, base: new Set(e.shiftKey ? sel : []) }; view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', e => {
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    const [wx, wy] = toWorld(e.clientX, e.clientY);
    if (prov && Date.now() - lastPt > 60) { lastPt = Date.now(); pushAw([Math.round(wx), Math.round(wy)]); }
    if (!drag) return;
    if (drag.kind === 'pinch') { if (ptrs.size < 2) return; userCam = true; const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = view.getBoundingClientRect(); const k = Math.max(0.1, Math.min(3, drag.k * d / drag.d)), cx = (a[0] + b[0]) / 2 - r.left, cy = (a[1] + b[1]) / 2 - r.top, ox = drag.cx - r.left, oy = drag.cy - r.top; cam.k = k; cam.x = cx - (ox - drag.cam.x) * k / drag.k; cam.y = cy - (oy - drag.cam.y) * k / drag.k; applyCam(); return; }
    if (drag.kind === 'pan') { const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy; if (Math.abs(dx) + Math.abs(dy) > 3) { drag.moved = true; userCam = true; } cam.x = drag.cam.x + dx; cam.y = drag.cam.y + dy; applyCam(); return; }
    if (drag.kind === 'move') {
      let dx = wx - drag.sx, dy = wy - drag.sy; if (!drag.moved && Math.hypot(dx, dy) * cam.k < 3) return; drag.moved = true; selBar.hidden = true;
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      [dx, dy] = snapMove([...sel], dx, dy, e.altKey && false); const p = {}; drag.moving.forEach(m => { p[m] = { x: drag.start[m].x + dx, y: drag.start[m].y + dy }; }); liveSet(p); return;
    }
    if (drag.kind === 'resize') {
      const n = data[drag.id], [mw, mh] = MIN[n.type] || [60, 40]; let w = drag.w + (drag.rs !== 's' ? wx - drag.sx : 0), h = drag.h + (drag.rs !== 'e' ? wy - drag.sy : 0);
      if (n.type === 'image' && drag.rs === 'se' && !e.shiftKey) h = w * drag.h / drag.w;
      if (snapOn && !e.altKey) { w = Math.round((n.x + w) / GRID) * GRID - n.x; h = Math.round((n.y + h) / GRID) * GRID - n.y; }
      liveSet({ [drag.id]: { w: Math.max(mw, w), h: Math.max(mh, h) } }); return;
    }
    if (drag.kind === 'edge') {
      const a = data[drag.from], p1 = anchor(a, drag.side), t = hitCard(wx, wy, drag.from); drag.to = t && t.id; Object.values(els).forEach(el => el.classList.toggle('cv-target', !!t && el.dataset.id === t.id));
      const ts = t ? nearSide(t, wx, wy) : null, p2 = t ? anchor(t, ts) : [wx, wy]; drag.ts = ts; tmp.hidden = false; tmp.setAttribute('d', edgePath(p1, drag.side, p2, ts).d); return;
    }
    if (drag.kind === 'marq') {
      const x1 = Math.min(drag.sx, wx), y1 = Math.min(drag.sy, wy), x2 = Math.max(drag.sx, wx), y2 = Math.max(drag.sy, wy);
      if (!drag.moved && (x2 - x1 + y2 - y1) * cam.k < 4) return; drag.moved = true;
      marq.hidden = false; marq.style.cssText = `left:${x1 * cam.k + cam.x}px;top:${y1 * cam.k + cam.y}px;width:${(x2 - x1) * cam.k}px;height:${(y2 - y1) * cam.k}px`;
      const hit = Object.values(data).filter(n => n.id !== drag.group && n.x < x2 && n.x + n.w > x1 && n.y < y2 && n.y + n.h > y1 && (n.type !== 'group' || (n.x >= x1 && n.y >= y1 && n.x + n.w <= x2 && n.y + n.h <= y2))).map(n => n.id);
      sel = new Set([...drag.base, ...hit]); selE = null; Object.entries(els).forEach(([k, el]) => el.classList.toggle('sel', sel.has(k)));
    }
  });
  const endPtr = e => {
    ptrs.delete(e.pointerId); if (!drag) return; const d = drag; if (d.kind === 'pinch') { if (ptrs.size < 2) drag = null; return; }
    drag = null; Lgd.innerHTML = ''; const [wx, wy] = toWorld(e.clientX, e.clientY);
    if (d.kind === 'pan') { if (!d.moved && d.btn === 2) ctxMenu(e, d.id, d.tg); else if (!d.moved && e.pointerType === 'touch') { if (d.id) select([d.id]); else select([]); } return; }
    if (d.kind === 'move' || d.kind === 'resize') { if (live) flushLive(true); if (d.kind === 'move' && d.moved && sel.size === 1 && snapOn && !e.altKey) snapToColumn([...sel][0]); undo.stopCapturing(); render(); return; }
    if (d.kind === 'edge') {
      tmp.hidden = true; Object.values(els).forEach(el => el.classList.remove('cv-target'));
      if (d.to) { if (!Object.values(edges).some(x => x.f === d.from && x.t === d.to)) { addE({ f: d.from, t: d.to, fs: d.side, ts: d.ts || '' }); undo.stopCapturing(); } select([]); }
      else if (Math.hypot(wx - anchor(data[d.from], d.side)[0], wy - anchor(data[d.from], d.side)[1]) > 30) {
        // отпустили на пустом месте — новая карточка со стрелкой, как в Obsidian
        const [w, h] = DEF.text, ts = { right: 'left', left: 'right', top: 'bottom', bottom: 'top' }[d.side];
        const x = d.side === 'left' ? wx - w : d.side === 'right' ? wx : wx - w / 2, y = d.side === 'top' ? wy - h : d.side === 'bottom' ? wy : wy - h / 2;
        const nid = addN({ type: 'text', x: Math.round(x / GRID) * GRID, y: Math.round(y / GRID) * GRID, w, h, ...(data[d.from].c && data[d.from].type !== 'group' ? { c: data[d.from].c } : {}) });
        addE({ f: d.from, t: nid, fs: d.side, ts, ...(data[d.from].c ? { c: data[d.from].c } : {}) }); undo.stopCapturing(); render(); select([nid]); edit(nid);
      }
      return;
    }
    if (d.kind === 'marq') { marq.hidden = true; if (!d.moved) { if (d.group) select([d.group]); else if (!d.add) select([]); } else select([...sel]); }
  };
  view.addEventListener('pointerup', endPtr); view.addEventListener('pointercancel', endPtr);
  view.addEventListener('contextmenu', e => { if (!e.target.closest('.cv-ta,.cv-gin,.cv-elin')) e.preventDefault(); });
  view.addEventListener('dblclick', ev => {
    // после захвата указателя событие приходит на сам холст: настоящую цель берём по координатам
    let tg = document.elementFromPoint(ev.clientX, ev.clientY); if (!tg || !view.contains(tg)) tg = ev.target; const e = { target: tg, clientX: ev.clientX, clientY: ev.clientY };
    if (e.target.closest('.cv-add,.cv-zoom,.cv-sel,.cv-ta,.cv-gin,.cv-elin,.cv-open,.cv-empty,.cv-ctx,.cv-gadd,.cv-gfoot')) return;
    const eg = e.target.closest('[data-eid]'); if (eg) { editEdgeLabel(eg.dataset.eid); return; }
    const card = e.target.closest('.cv-n'), [wx, wy] = toWorld(e.clientX, e.clientY);
    if (card) { const n = data[card.dataset.id]; if (n.type === 'group' && !e.target.closest('.cv-ghead')) { addToGroup(n.id, wy); return; } if (n.type === 'file') { o.openNote && o.openNote(n.file); return; } edit(card.dataset.id); return; }
    if (!ro) create('text', [wx, wy]);
  });
  view.addEventListener('wheel', e => {
    if (e.target.closest('.cv-ta,.cv-menu,.cv-cols')) return;
    const sc = e.target.closest('.cv-md'); if (sc && sc.scrollHeight > sc.clientHeight + 2 && !e.ctrlKey && !e.metaKey && sel.has(sc.closest('.cv-n').dataset.id)) return;
    e.preventDefault(); const r = view.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey || space) zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0022)), e.clientX - r.left, e.clientY - r.top);
    else { userCam = true; const k = e.deltaMode ? 30 : 1; cam.x -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k; cam.y -= (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * k; applyCam(); }
  }, { passive: false });
  view.addEventListener('click', e => {
    const yt = e.target.closest('.cv-yt'); if (yt) { const id = yt.dataset.yt; yt.outerHTML = `<iframe class="cv-ytf" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" title="Видео"></iframe>`; return; }
    const op = e.target.closest('[data-open]'); if (op) { e.preventDefault(); const n = data[op.dataset.open]; if (n && o.openNote) o.openNote(n.file); return; }
    const a = e.target.closest('.cv-md a[href]'); if (a) { const h = a.getAttribute('href'); if (h && h.startsWith('/') && o.openHref) { e.preventDefault(); o.openHref(h); } return; }
    const b = e.target.closest('button,input[data-colc]'); if (!b) return;
    if (b.dataset.gadd) { addToGroup(b.dataset.gadd); return; }
    if (b.dataset.tpl) { if (ro) return; const t = canvasTemplate(b.dataset.tpl); canvasToY(ydoc, { nodes: [], edges: [] }); pasteClip(t, [Math.min(...t.nodes.map(n => n.x)), Math.min(...t.nodes.map(n => n.y))]); select([]); fit(); return; }
    if (b.dataset.a) { const t = b.dataset.a; t === 'text' ? create('text') : t === 'file' ? addFile() : t === 'image' ? pickImages() : t === 'link' ? addLink() : (sel.size ? groupSel() : (() => { const id = create('group', null, { label: 'Новая колонка', w: 300, h: 420 }); if (id) renameGroup(id); })()); return; }
    if (b.dataset.z) { zoomBtn(b.dataset.z, b); return; }
    if (b.dataset.s) { selBtn(b.dataset.s, b); return; }
    if (b.dataset.col !== undefined) { setColor(b.dataset.col); closeMenus(); return; }
    if (b.dataset.al) { align(b.dataset.al); closeMenus(); return; }
    if (b.dataset.cm) { ctxRun(b.dataset.cm); return; }
  });
  box.addEventListener('input', e => { if (e.target.matches('[data-colc]')) setColor(e.target.value); });
  const setColor = c => { if (ro) return; if (selE) { const m = YE.get(selE); if (m) tx(() => c ? m.set('c', c) : m.delete('c')); } else tx(() => [...sel].forEach(id => { const m = YN.get(id); if (m) c ? m.set('c', c) : m.delete('c'); })); undo.stopCapturing(); };
  const closeMenus = () => box.querySelectorAll('.nb-ddm').forEach(m => { m.hidden = true; }) || closeCtx();
  const toggleMenu = b => { const m = b.parentElement.querySelector('.nb-ddm'); const was = m.hidden; box.querySelectorAll('.nb-ddm').forEach(x => { x.hidden = true; }); m.hidden = !was; };
  function zoomBtn(z, b) {
    if (z === 'menu') return toggleMenu(b);
    closeMenus();
    if (z === 'in') zoom(1.25); else if (z === 'out') zoom(0.8); else if (z === 'pct' || z === 'fit') fit();
    else if (z === 'undo') undo.undo(); else if (z === 'redo') undo.redo();
    else if (z === 'snap') { snapOn = !snapOn; try { localStorage.setItem('latisha_cvsnap', snapOn ? '1' : '0'); } catch {} syncTools(); toast(snapOn ? 'Привязка к сетке включена' : 'Привязка выключена: карточки двигаются свободно'); }
    else if (z === 'png') exportPng(); else if (z === 'canvas') exportCanvas(); else if (z === 'md') download(safeName(title()) + '.md', canvasToMd(cvWithTitles(), title()), 'text/markdown;charset=utf-8');
    else if (z === 'import') importCanvas(); else if (z === 'help') help();
  }
  function selBtn(s, b) {
    const ids = [...sel];
    if (s === 'col' || s === 'alg') return toggleMenu(b);
    if (s === 'del') return delSel();
    if (s === 'edit') return edit(ids[0]);
    if (s === 'gadd') return addToGroup(ids[0]);
    if (s === 'open') return o.openNote && o.openNote(data[ids[0]].file);
    if (s === 'zoom') return zoomTo(bounds(ids), 1.5);
    if (s === 'group') return groupSel();
    if (s === 'dup') { pasteClip(copySel()); return; }
    if (s === 'tonote') { const n = data[ids[0]]; const ref = o.textToNote(n.text || ''); if (ref) { tx(() => { const m = YN.get(n.id); m.set('type', 'file'); m.set('file', ref); m.delete('text'); if (n.w < 300) m.set('w', 400); if (n.h < 220) m.set('h', 300); }); undo.stopCapturing(); toast('Готово: карточка стала заметкой в блокноте'); } return; }
    const e = selE && YE.get(selE); if (!e) return;
    if (s === 'label') return editEdgeLabel(selE);
    if (s === 'dir') { tx(() => { const f = e.get('f'), t = e.get('t'), fs = e.get('fs'), ts = e.get('ts'); e.set('f', t); e.set('t', f); fs ? e.set('ts', fs) : e.delete('ts'); ts ? e.set('fs', ts) : e.delete('fs'); }); return; }
    if (s === 'ends') { tx(() => { const fe = e.get('fe'), te = e.get('te'); if (!fe && !te) e.set('fe', 'arrow'); else if (fe === 'arrow') { e.delete('fe'); e.set('te', 'none'); } else { e.delete('fe'); e.delete('te'); } }); placeSelBar(); }
  }
  // ---------- контекстное меню ----------
  let ctxEl = null, ctxAt = null;
  const closeCtx = () => { if (ctxEl) { ctxEl.remove(); ctxEl = null; } };
  function ctxMenu(e, id, tg) {
    if (ro) return; closeCtx(); ctxAt = toWorld(e.clientX, e.clientY); const eg = tg && tg.closest && tg.closest('[data-eid]');
    let items;
    if (eg && !id) { selectEdge(eg.dataset.eid); items = [['elabel', 'text2', 'Подпись'], ['edir', 'redo', 'Развернуть направление'], ['eends', 'edge', 'Стрелки: одна, обе, без'], ['edel', 'trash', 'Удалить стрелку']]; }
    else if (id) { if (!sel.has(id)) select([id]); const n = data[id]; items = [...(n.type === 'text' || n.type === 'link' ? [['edit', 'pen', 'Изменить']] : []), ...(n.type === 'group' ? [['gadd', 'plus', 'Добавить карточку'], ['edit', 'pen', 'Переименовать']] : []), ...(n.type === 'file' ? [['open', 'open', 'Открыть заметку']] : []), ...(n.type === 'text' && o.textToNote ? [['tonote', 'note', 'Сделать заметкой в блокноте']] : []), ...(n.type === 'text' && o.toTask ? [['totask', 'check', 'Создать задачу проекта']] : []), ...(n.type !== 'group' ? [['group', 'col', 'Объединить в колонку']] : []), ['dup', 'dup', 'Дублировать'], ['copy', 'dup', 'Копировать'], ['front', 'up', 'На передний план'], ['del', 'trash', 'Удалить']]; }
    else items = [['ntext', 'text', 'Карточка'], ['ngroup', 'col', 'Колонка'], ['nfile', 'note', 'Заметка из блокнота'], ['nimg', 'image', 'Картинка'], ['nlink', 'link', 'Ссылка'], ...(clip ? [['paste', 'down', 'Вставить']] : []), ['all', 'grid', 'Выделить всё'], ['fit', 'fit', 'Показать всё']];
    ctxEl = document.createElement('div'); ctxEl.className = 'nb-ctx cv-ctx'; ctxEl.innerHTML = items.map(([k, ic, t]) => `<button type="button" data-cm="${k}" class="nbs-i${k === 'del' || k === 'edel' ? ' cv-cdel' : ''}">${px(ic, 'cv-ci')}<span>${t}</span></button>`).join('');
    view.appendChild(ctxEl); const r = view.getBoundingClientRect(); ctxEl.style.left = Math.min(e.clientX - r.left, r.width - 250) + 'px'; ctxEl.style.top = Math.min(e.clientY - r.top, r.height - ctxEl.offsetHeight - 8) + 'px';
  }
  function ctxRun(k) {
    closeCtx(); const at = ctxAt, ids = [...sel];
    ({ ntext: () => create('text', at), nfile: () => addFile(at), nimg: () => pickImages(at), nlink: () => addLink(at), ngroup: () => { const id = create('group', at, { label: 'Новая колонка', w: 300, h: 420 }); if (id) renameGroup(id); }, paste: () => pasteClip(clip, at), all: () => select(Object.keys(data)), fit,
      gadd: () => addToGroup(ids[0], ctxAt[1]), edit: () => edit(ids[0]), open: () => o.openNote && o.openNote(data[ids[0]].file), tonote: () => selBtn('tonote'), totask: () => { const n = data[ids[0]]; if (n && o.toTask) o.toTask(String(n.text || '').trim(), ids[0]); }, group: groupSel, dup: () => pasteClip(copySel()), copy: () => { copySel(); toast('Скопировано: вставь Ctrl+V'); }, del: delSel,
      front: () => { const z = Math.max(0, ...Object.values(data).map(n => n.z || 0)) + 1; tx(() => ids.forEach(id => YN.get(id) && YN.get(id).set('z', z))); },
      elabel: () => selBtn('label'), edir: () => selBtn('dir'), eends: () => selBtn('ends'), edel: delSel })[k]?.();
  }
  document.addEventListener('pointerdown', closeOut, true);
  function closeOut(e) { if (!box.contains(e.target)) { closeMenus(); return; } if (ctxEl && !ctxEl.contains(e.target)) closeCtx(); if (!e.target.closest('.nb-dd')) box.querySelectorAll('.nb-ddm').forEach(m => { m.hidden = true; }); }

  // ---------- клавиатура ----------
  view.addEventListener('keydown', e => {
    if (e.target.closest('.cv-ta,.cv-gin,.cv-elin,input')) return;
    const k = e.key, mod = e.ctrlKey || e.metaKey;
    if (k === ' ' && !space) { space = true; view.classList.add('cv-grab'); e.preventDefault(); return; }
    if (mod && k.toLowerCase() === 'z' || mod && k.toLowerCase() === 'я') { e.preventDefault(); e.shiftKey ? undo.redo() : undo.undo(); return; }
    if (mod && (k.toLowerCase() === 'y' || k.toLowerCase() === 'н')) { e.preventDefault(); undo.redo(); return; }
    if (mod && (k === '=' || k === '+')) { e.preventDefault(); zoom(1.25); return; } if (mod && k === '-') { e.preventDefault(); zoom(0.8); return; } if (mod && k === '0') { e.preventDefault(); cam.k = 1; fit(); return; }
    if (e.shiftKey && (e.code === 'Digit1')) { e.preventDefault(); fit(); return; } if (e.shiftKey && e.code === 'Digit2') { e.preventDefault(); if (sel.size) zoomTo(bounds([...sel]), 1.5); return; }
    if (mod && e.code === 'KeyA') { e.preventDefault(); select(Object.keys(data)); return; }
    if (k === 'Escape') { closeMenus(); select([]); return; }
    if (ro) return;
    if (mod && e.code === 'KeyC') { if (sel.size) { e.preventDefault(); copySel(); } return; }
    if (mod && e.code === 'KeyX') { if (sel.size) { e.preventDefault(); copySel(); delSel(); } return; }
    if (mod && e.code === 'KeyD') { e.preventDefault(); if (sel.size) pasteClip(copySel()); return; }
    if (mod && e.code === 'KeyG') { e.preventDefault(); groupSel(); return; }
    if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); delSel(); return; }
    if (k === 'Enter' || k === 'F2') { if (sel.size === 1) { e.preventDefault(); edit([...sel][0]); } return; }
    if (k.startsWith('Arrow') && sel.size) { e.preventDefault(); const st = e.shiftKey ? GRID * 5 : snapOn ? GRID : 2, dx = k === 'ArrowLeft' ? -st : k === 'ArrowRight' ? st : 0, dy = k === 'ArrowUp' ? -st : k === 'ArrowDown' ? st : 0; tx(() => [...sel].forEach(id => { const m = YN.get(id); if (m) { m.set('x', Math.round(data[id].x + dx)); m.set('y', Math.round(data[id].y + dy)); } })); }
  });
  view.addEventListener('keyup', e => { if (e.key === ' ') { space = false; view.classList.remove('cv-grab'); } });
  view.addEventListener('blur', () => { space = false; view.classList.remove('cv-grab'); });
  // вставка: внутренний буфер, картинки, ссылки, текст
  const onPaste = e => {
    if (ro || !box.isConnected || (document.activeElement !== view && !view.contains(document.activeElement)) || e.target.closest && e.target.closest('.cv-ta,.cv-gin,.cv-elin,input,textarea')) return;
    const dt = e.clipboardData; if (!dt) return; e.preventDefault();
    const files = [...(dt.files || [])]; if (files.length) { addImages(files); return; }
    const t = (dt.getData('text/plain') || '').trim();
    if (clip && t === (clip.nodes.filter(n => n.type === 'text').map(n => n.text).join('\n\n') || clip.nodes.map(n => n.url || n.label || '').join('\n')).trim()) { pasteClip(clip); return; }
    if (!t) { if (clip) pasteClip(clip); return; }
    if (isUrl(t)) addLink(null, t); else create('text', null, { text: t.slice(0, 20000), h: Math.min(600, 60 + Math.ceil(t.length / 34) * 22) });
  };
  document.addEventListener('paste', onPaste);
  view.addEventListener('dragover', e => { if (!ro && e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); view.classList.add('cv-drop'); } });
  view.addEventListener('dragleave', () => view.classList.remove('cv-drop'));
  view.addEventListener('drop', async e => {
    view.classList.remove('cv-drop'); if (ro || !e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); const at = toWorld(e.clientX, e.clientY); const fs = [...e.dataTransfer.files];
    const cvf = fs.find(f => /\.canvas$/i.test(f.name)); if (cvf) { importJson(await cvf.text(), at); return; }
    if (await addImages(fs, at)) return;
    let [x, y] = at; for (const f of fs.filter(f => /\.(md|txt)$/i.test(f.name)).slice(0, 10)) { const t = await f.text(); create('text', [x, y], { text: t.slice(0, 20000), w: 360, h: Math.min(600, 80 + Math.ceil(t.length / 40) * 22) }); x += 40; y += 40; }
  });

  // ---------- экспорт / импорт ----------
  const title = () => (o.title && o.title()) || 'Холст';
  const cvWithTitles = () => { read(); const cv = { nodes: Object.values(data).map(n => ({ ...n, ...(n.type === 'file' && o.notePreview ? { _title: (o.notePreview(n.file) || {}).title } : {}) })), edges: Object.values(edges) }; return cv; };
  async function exportCanvas() {
    const cv = cvWithTitles(), files = [], used = new Map();
    const json = toJsonCanvas(cv, {
      filePath: ref => { const p = o.notePreview && o.notePreview(ref); if (!p) return null; if (!used.has(ref)) { let nm = safeName(p.title || 'Заметка'), i = 2; while ([...used.values()].includes(nm + '.md')) nm = safeName(p.title || 'Заметка') + ' ' + i++; used.set(ref, nm + '.md'); files.push({ path: nm + '.md', text: o.noteMd ? o.noteMd(ref) : `# ${p.title}\n` }); } return used.get(ref); },
      fileTitle: ref => (o.notePreview && (o.notePreview(ref) || {}).title) || 'Заметка',
      imagePath: n => { const m = /^data:image\/(\w+);base64,(.*)$/.exec(n.src || ''); if (!m) return null; const nm = `Картинки/${n.id}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`; files.push({ path: nm, b64: m[2] }); return nm; }
    });
    const nm = safeName(title()), text = JSON.stringify(json, null, '\t');
    if (!files.length || !o.exportZip) { download(nm + '.canvas', text, 'application/json'); return; }
    try { await o.exportZip([{ path: nm + '.canvas', text }, ...files], nm); toast('Скачали архив: распакуй его в хранилище Obsidian'); } catch (er) { toast('Не получилось собрать архив: ' + (er && er.message || er)); }
  }
  function importJson(text, at) {
    let j; try { j = JSON.parse(text); } catch { toast('Это не похоже на файл .canvas'); return; }
    const cv = fromJsonCanvas(j, { resolveFile: o.resolveFile }); if (!cv.nodes.length) { toast('В файле нет карточек'); return; }
    const b = { x: Math.min(...cv.nodes.map(n => n.x)), y: Math.min(...cv.nodes.map(n => n.y)) }; const [px, py] = at || (Object.keys(data).length ? (() => { const bb = bounds(); return [bb.x1, bb.y2 + 120]; })() : [b.x, b.y]);
    pasteClip({ nodes: cv.nodes, edges: cv.edges }, [px, py]); zoomTo(bounds([...sel]));
    toast(`Добавили ${cv.nodes.length} ${cv.nodes.length % 10 === 1 && cv.nodes.length % 100 !== 11 ? 'карточку' : 'карточек'} из Obsidian`);
  }
  const importCanvas = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.canvas,application/json'; i.onchange = async () => { if (i.files[0]) importJson(await i.files[0].text()); }; i.click(); };
  async function exportPng() {
    read(); const all = Object.values(data); if (!all.length) { toast('Холст пустой'); return; }
    const b = bounds(), pad = 60, W = b.x2 - b.x1 + pad * 2, H = b.y2 - b.y1 + pad * 2, s = Math.min(2, 8000 / Math.max(W, H));
    const c = document.createElement('canvas'); c.width = Math.round(W * s); c.height = Math.round(H * s); const g = c.getContext('2d'); g.scale(s, s); g.translate(pad - b.x1, pad - b.y1);
    const css = getComputedStyle(view), bg = css.getPropertyValue('--cv-bg').trim() || '#FBF8F5', ink = css.getPropertyValue('--ink').trim() || '#313135', card = css.getPropertyValue('--card').trim() || '#fff', edgeC = css.getPropertyValue('--cv-edge').trim() || '#9A9AA2';
    g.fillStyle = bg; g.fillRect(b.x1 - pad, b.y1 - pad, W, H);
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const wrap = (t, x, y, w, maxY, font, lh) => { g.font = font; for (const para of String(t).split('\n')) { let line = ''; for (const word of para.split(/\s+/)) { const tt = line ? line + ' ' + word : word; if (g.measureText(tt).width > w && line) { if (y > maxY) return y; g.fillText(line, x, y); y += lh; line = word; } else line = tt; } if (y > maxY) return y; g.fillText(line, x, y); y += lh; } return y; };
    const imgs = {}; await Promise.all(all.filter(n => n.type === 'image' && n.src).map(n => new Promise(ok => { const i = new Image(); i.onload = () => { imgs[n.id] = i; ok(); }; i.onerror = ok; i.src = n.src; })));
    all.filter(n => n.type === 'group').sort((p, q) => q.w * q.h - p.w * p.h).forEach(n => { const col = colOf(n.c) || '#8E8E96'; rr(n.x, n.y, n.w, n.h, 14); g.fillStyle = col + '14'; g.fill(); g.strokeStyle = col + '88'; g.lineWidth = 2; g.stroke(); if (n.label) { g.font = '700 17px Jost, sans-serif'; g.fillStyle = col; g.fillText(n.label, n.x + 18, n.y + 32); } });
    Object.values(edges).forEach(e => { const a = data[e.f], d2 = data[e.t]; const [as, bs] = autoSides(a, d2), s1 = e.fs || as, s2 = e.ts || bs, p1 = anchor(a, s1), p2 = anchor(d2, s2), p = edgePath(p1, s1, p2, s2), col = colOf(e.c) || edgeC; g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(...p1); g.bezierCurveTo(...p.c1, ...p.c2, ...p2); g.stroke();
      const arrow = (tip, from) => { const an = Math.atan2(tip[1] - from[1], tip[0] - from[0]); g.fillStyle = col; g.beginPath(); g.moveTo(...tip); g.lineTo(tip[0] - 13 * Math.cos(an - 0.42), tip[1] - 13 * Math.sin(an - 0.42)); g.lineTo(tip[0] - 13 * Math.cos(an + 0.42), tip[1] - 13 * Math.sin(an + 0.42)); g.closePath(); g.fill(); };
      if (e.te !== 'none') arrow(p2, p.c2); if (e.fe === 'arrow') arrow(p1, p.c1);
      if (e.label) { g.font = '500 14px Jost, sans-serif'; const w = g.measureText(e.label).width + 16; g.fillStyle = card; rr(p.mid[0] - w / 2, p.mid[1] - 13, w, 26, 8); g.fill(); g.strokeStyle = col; g.lineWidth = 1; g.stroke(); g.fillStyle = ink; g.fillText(e.label, p.mid[0] - w / 2 + 8, p.mid[1] + 5); } });
    all.filter(n => n.type !== 'group').sort((p, q) => (p.z || 0) - (q.z || 0)).forEach(n => {
      const col = colOf(n.c); g.save(); g.shadowColor = 'rgba(0,0,0,.08)'; g.shadowBlur = 10; g.shadowOffsetY = 2; rr(n.x, n.y, n.w, n.h, 10); g.fillStyle = col ? col + '1A' : card; g.fill(); g.restore(); rr(n.x, n.y, n.w, n.h, 10); g.fillStyle = col ? col + '1A' : card; g.fill(); g.strokeStyle = col ? col + '66' : 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.stroke(); if (n.type !== 'image') { g.save(); rr(n.x, n.y, n.w, n.h, 10); g.clip(); g.fillStyle = col || '#C9C2BB'; g.fillRect(n.x, n.y, 5, n.h); g.restore(); }
      g.save(); rr(n.x, n.y, n.w, n.h, 10); g.clip(); g.fillStyle = ink;
      if (n.type === 'image' && imgs[n.id]) g.drawImage(imgs[n.id], n.x, n.y, n.w, n.h);
      else if (n.type === 'text') { const [ttl, body] = splitTitle(n.text); let y = n.y + 30; if (ttl) y = wrap(plain(ttl), n.x + 18, y, n.w - 34, n.y + n.h, '600 17px Jost, sans-serif', 23) + 4; wrap(plain(body), n.x + 18, y, n.w - 34, n.y + n.h, '400 15px Jost, sans-serif', 22); }
      else if (n.type === 'file') { const p = o.notePreview && o.notePreview(n.file); g.font = '600 16px Jost, sans-serif'; g.fillText((p && p.title) || 'Заметка', n.x + 16, n.y + 28); const tmpd = document.createElement('div'); tmpd.innerHTML = p ? cleanHtml(p.html || '') : ''; g.fillStyle = edgeC; wrap(tmpd.textContent.slice(0, 1500), n.x + 16, n.y + 56, n.w - 32, n.y + n.h, '400 14px Jost, sans-serif', 20); }
      else if (n.type === 'link') { g.font = '600 16px Jost, sans-serif'; g.fillText(host(n.url), n.x + 16, n.y + 30); g.fillStyle = edgeC; wrap(n.url || '', n.x + 16, n.y + 54, n.w - 32, n.y + n.h, '400 13px Jost, sans-serif', 18); }
      g.restore();
    });
    c.toBlob(bl => { if (bl) download(safeName(title()) + '.png', bl); else toast('Холст слишком большой для картинки'); }, 'image/png');
  }
  function help() {
    const rows = [['Двойной клик по пустому месту', 'новая карточка'], ['Двойной клик по карточке', 'изменить текст; первая строка — заголовок'], ['Двойной клик внутри колонки', 'новая карточка в этом месте колонки'], ['Тянуть точку на краю карточки', 'стрелка; отпусти на пустом месте — новая карточка'], ['Двойной клик по стрелке', 'подпись'], ['Колесо / Shift + колесо', 'прокрутка'], ['Ctrl + колесо, щипок', 'масштаб'], ['Пробел + тянуть, правая кнопка', 'двигать холст'], ['Тянуть по пустому месту', 'выделить рамкой'], ['Shift + клик', 'добавить к выделению'], ['Alt + тянуть', 'копия карточки'], ['Shift + тянуть', 'двигать по одной оси'], ['Ctrl + G', 'объединить выделенное в колонку'], ['Ctrl + C / V / X / D', 'копировать, вставить, вырезать, дублировать'], ['Delete', 'удалить'], ['Стрелки', 'сдвинуть выделенное'], ['Shift + 1 / Shift + 2', 'показать всё / выделенное'], ['Ctrl + Z / Ctrl + Shift + Z', 'отменить / повторить']];
    const bg = document.createElement('div'); bg.className = 'nbs-bg'; bg.innerHTML = `<div class="nbs cv-help" role="dialog" aria-label="Горячие клавиши холста"><h3>Как работать с холстом</h3><div class="cv-hl">${rows.map(([a, b]) => `<kbd>${esc(a)}</kbd><span>${esc(b)}</span>`).join('')}</div><p class="muted">Вставь картинку, ссылку или текст через Ctrl+V — появится карточка. Перетащи на холст картинки, .md или .canvas из Obsidian.</p><button type="button" class="btn btn-o">Понятно</button></div>`;
    document.body.appendChild(bg); bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('button')) bg.remove(); });
  }

  // ---------- жизненный цикл ----------
  let rt = 0; const onY = (evs, tr) => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { render(); o.onChange && o.onChange(yToCanvas(ydoc)); }); };
  YN.observeDeep(onY); YE.observeDeep(onY);
  undo.on('stack-item-added', syncTools); undo.on('stack-item-popped', syncTools);
  const ro2 = new ResizeObserver(() => { if (!fitted) render(); else if (!userCam && Object.keys(data).length) { openFit(Object.keys(data)); } else placeSelBar(); }); ro2.observe(view);
  if (prov) prov.on('synced', () => { fitted = false; render(); });
  render();
  return {
    fit, render, select: ids => select(ids), getJSON: () => yToCanvas(ydoc), toMd: () => canvasToMd(cvWithTitles(), title()), focus: () => view.focus({ preventScroll: true }),
    setReadOnly: v => { ro = !!v; box.classList.toggle('nb-ro', ro); if (ro) { finishEdit(); select([]); } Object.values(els).forEach(el => { el._sig = null; }); render(); },
    refresh: () => { Object.values(els).forEach(el => { if (el.dataset.type === 'file') el._sig = null; }); render(); },
    destroy: () => { destroyed = true; YN.unobserveDeep(onY); YE.unobserveDeep(onY); cancelAnimationFrame(rt); undo.destroy(); ro2.disconnect(); document.removeEventListener('pointerdown', closeOut, true); document.removeEventListener('paste', onPaste); if (prov) prov.awareness.off('change', drawPeers); box.classList.remove('cv-root', 'nb-ro'); box.innerHTML = ''; }
  };
}

// ---------- телефон: те же колонки холста, но в виде обычной доски ----------
// Данные общие с холстом: колонка — group, карточки внутри неё. После каждой правки координаты раскладываются заново, поэтому на компьютере доска выглядит так же.
export const hasColumns = ydoc => { let k = 0; ydoc.getMap('cvn').forEach(m => { if (m.get('type') === 'group') k++; }); return k > 0; };
export function mountBoard(box, o) {
  const ydoc = o.ydoc, YN = ydoc.getMap('cvn'), YE = ydoc.getMap('cve'), undo = new Y.UndoManager([YN, YE], { trackedOrigins: new Set([LOCAL]), captureTimeout: 300 });
  let ro = !!o.readOnly, dead = false, D = { cols: [], loose: [] }, adding = '', stopDrag = null;
  const tx = f => ydoc.transact(f, LOCAL), link = t => (o.link ? o.link(t) : null);
  const LIST = /^\s*([-*+]\s|\d+[.)]\s|>|\||```)/, split = t => { const L = String(t || '').split('\n'); let i = 0; while (i < L.length && !L[i].trim()) i++; if (i >= L.length) return ['', '']; return LIST.test(L[i]) ? ['', L.slice(i).join('\n')] : [L[i].replace(/^#{1,6}\s+/, '').trim(), L.slice(i + 1).join('\n').trim()]; };
  const read = () => {
    const a = []; YN.forEach((m, id) => { const n = { id }; NK.forEach(k => { const v = m.get(k); if (v !== undefined) n[k] = v; }); n.type = n.type || 'text'; n.x = +n.x || 0; n.y = +n.y || 0; n.w = Math.max(40, +n.w || 250); n.h = Math.max(30, +n.h || 60); a.push(n); });
    const G = a.filter(n => n.type === 'group').sort((p, q) => p.x - q.x || p.y - q.y).map(g => ({ g, cards: [] })), loose = [];
    a.filter(n => n.type !== 'group').forEach(n => { const cx = n.x + n.w / 2, cy = n.y + Math.min(20, n.h / 2), c = G.filter(({ g }) => cx > g.x && cx < g.x + g.w && cy > g.y && cy < g.y + g.h).sort((p, q) => p.g.w * p.g.h - q.g.w * q.g.h)[0]; (c ? c.cards : loose).push(n); });
    G.forEach(c => c.cards.sort((p, q) => p.y - q.y || p.x - q.x)); loose.sort((p, q) => p.y - q.y || p.x - q.x); D = { cols: G, loose };
  };
  const cardH = t => { const [ttl, b] = split(t), ln = s => s ? s.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 30)), 0) : 0; return Math.max(56, 34 + ln(ttl) * 24 + (b ? 8 + ln(b) * 23 : 0)); };
  const lay = (g, ids) => { let y = g.y + 60; ids.forEach(id => { const m = YN.get(id); if (!m) return; m.set('x', Math.round(g.x + 20)); m.set('w', Math.round(Math.max(120, g.w - 40))); m.set('y', Math.round(y)); y += Math.max(30, +m.get('h') || 60) + 16; }); const m = YN.get(g.id); if (m && y + 48 > g.y + g.h) m.set('h', Math.round(y + 48 - g.y)); };
  const col = id => D.cols.find(c => c.g.id === id), find = id => { for (const c of D.cols) { const n = c.cards.find(x => x.id === id); if (n) return [n, c]; } const n = D.loose.find(x => x.id === id); return n ? [n, null] : [null, null]; };
  const move = (id, to, before) => { const [n, from] = find(id), t = col(to); if (!n || !t) return; const ids = t.cards.map(x => x.id).filter(x => x !== id), i = before ? ids.indexOf(before) : -1; ids.splice(i < 0 ? ids.length : i, 0, id); tx(() => { lay(t.g, ids); if (from && from !== t) lay(from.g, from.cards.map(x => x.id).filter(x => x !== id)); }); undo.stopCapturing(); };
  const add = (gid, text) => { const c = col(gid); if (!c) return; const id = uid(), m = new Y.Map(); tx(() => { [['type', 'text'], ['text', text], ['x', c.g.x + 20], ['y', c.g.y + 60], ['w', c.g.w - 40], ['h', cardH(text)]].forEach(([k, v]) => m.set(k, typeof v === 'number' ? Math.round(v) : v)); YN.set(id, m); lay(c.g, [...c.cards.map(x => x.id), id]); }); undo.stopCapturing(); };
  const del = id => { const [n, c] = find(id); if (!n) return; tx(() => { YN.delete(id); YE.forEach((m, e) => { if (m.get('f') === id || m.get('t') === id) YE.delete(e); }); if (c) lay(c.g, c.cards.map(x => x.id).filter(x => x !== id)); }); undo.stopCapturing(); o.toast && o.toast('Карточка удалена'); };
  const inner = n => {
    if (n.type === 'text') { const [t, b] = split(n.text); return (t ? `<div class="mb-t">${mdCard(t, link).replace(/^<p>([\s\S]*)<\/p>\s*$/, '$1')}</div>` : '') + (b ? `<div class="mb-x nb-doc">${mdCard(b, link)}</div>` : '') || '<div class="mb-x mb-ph">Пустая карточка</div>'; }
    if (n.type === 'file') { const p = o.notePreview ? o.notePreview(n.file, n) : null; return `<div class="mb-t">${px('note2')} ${esc(p ? p.title || 'Без названия' : 'Заметка не найдена')}</div>`; }
    if (n.type === 'link') return `<div class="mb-t">${px('link')} ${esc(String(n.url || '').replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</div>`;
    if (n.type === 'image') return /^data:image\/(png|jpe?g|webp|gif);base64,/.test(n.src || '') ? `<img src="${n.src}" alt="">` : '<div class="mb-x mb-ph">Картинка</div>'; return '';
  };
  const cardHtml = n => `<article class="mb-card" data-id="${n.id}" tabindex="0" role="button"${colOf(n.c) ? ` style="--c:${colOf(n.c)}"` : ''}>${inner(n)}</article>`;
  const addHtml = id => ro ? '' : adding === id ? `<div class="mb-new"><textarea rows="2" placeholder="Текст карточки" aria-label="Текст новой карточки" enterkeyhint="done"></textarea></div>` : `<button type="button" class="mb-add" data-badd="${id}">${px('plus')} Карточка</button>`;
  function draw() {
    if (dead) return; read(); const root = box.querySelector('.mb'); if (!root) return; const keep = root.scrollLeft, ta = root.querySelector('.mb-new textarea'), txt = ta ? ta.value : '', foc = ta && document.activeElement === ta;
    const L = [...D.cols.map(c => [c.g.id, c.g.label || 'Колонка', c.cards, colOf(c.g.c)]), ...(D.loose.length ? [['', 'Без колонки', D.loose, '']] : [])];
    // колонки обновляем по месту: нетронутые карточки не перерисовываются, поле ввода и прокрутка не сбиваются
    [...root.querySelectorAll('.mb-col')].forEach(s => { if (!L.some(l => l[0] === s.dataset.col)) s.remove(); });
    let prev = null; L.forEach(([id, name, cards, c]) => {
      let s = [...root.querySelectorAll('.mb-col')].find(x => x.dataset.col === id);
      if (!s) { s = document.createElement('section'); s.className = 'mb-col'; s.dataset.col = id; s.innerHTML = '<header class="mb-h"></header><div class="mb-list"></div><footer class="mb-f"></footer>'; }
      const after = prev ? prev.nextSibling : root.firstChild; if (after !== s) root.insertBefore(s, after); prev = s; s.style.setProperty('--c', c || '#8A817A');
      const h = `<i></i><b>${esc(name)}</b><span>${cards.length}</span>${ro || !id ? '' : `<button type="button" data-bcol="${id}" aria-label="Действия с колонкой">${px('more')}</button>`}`, H = s.children[0]; if (H._h !== h) { H.innerHTML = h; H._h = h; }
      const list = s.children[1], old = new Map([...list.children].map(e => [e.dataset.id, e])); let at = null;
      cards.forEach(n => { const html = cardHtml(n); let e = old.get(n.id); if (!e || e._h !== html) { const t = document.createElement('template'); t.innerHTML = html; const x = t.content.firstChild; x._h = html; if (e) e.replaceWith(x); e = x; } old.delete(n.id); const nx = at ? at.nextSibling : list.firstChild; if (nx !== e) list.insertBefore(e, nx); at = e; }); old.forEach(e => e.remove());
      const f = id ? addHtml(id) : '', F = s.children[2]; if (F._h !== f) { F.innerHTML = f; F._h = f; }
    });
    if (!ro) { let e = root.querySelector('.mb-newcol'); if (!e) { e = document.createElement('button'); e.type = 'button'; e.className = 'mb-newcol'; e.innerHTML = px('plus') + ' Колонка'; } root.appendChild(e); }
    root.scrollLeft = keep; const t2 = root.querySelector('.mb-new textarea'); if (t2 && ta && t2 !== ta) { t2.value = txt; if (foc) t2.focus({ preventScroll: true }); }
    o.onUndo && o.onUndo(undo.canUndo());
  }
  const commit = again => { const ta = box.querySelector('.mb-new textarea'); if (!ta) return; const v = ta.value.trim(), id = adding; ta.value = ''; if (!again) adding = ''; if (v) add(id, v); draw(); if (again) { const l = box.querySelector(`.mb-col[data-col="${id}"] .mb-list`); if (l) requestAnimationFrame(() => { l.scrollTop = l.scrollHeight; }); } };
  const openCard = id => {
    const [n, c] = find(id); if (!n) return; const colors = ['', 1, 2, 3, 4, 5, 6];
    const sh = o.sheet(`<div class="mb-ed">${n.type === 'text' ? `<textarea class="mb-ta" placeholder="Первая строка — заголовок" aria-label="Текст карточки">${esc(n.text || '')}</textarea>` : `<div class="mb-card" style="cursor:default">${inner(n)}</div>${n.type === 'file' ? '<button type="button" class="btn btn-oo btn-sm" data-x="open">Открыть заметку</button>' : n.type === 'link' && isUrl(n.url) ? `<a class="btn btn-oo btn-sm" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">Открыть ссылку</a>` : ''}`}
      <div class="mb-chips" role="group" aria-label="Колонка">${D.cols.map(x => `<button type="button" data-to="${x.g.id}" aria-pressed="${c === x}">${esc(x.g.label || 'Колонка')}</button>`).join('')}</div>
      <div class="mb-cl" role="group" aria-label="Цвет">${colors.map(k => `<button type="button" data-clr="${k}" aria-label="${k ? COLOR_NAMES[k] : 'Без цвета'}" aria-pressed="${String(n.c || '') === String(k)}" style="--c:${colOf(k) || 'transparent'}"></button>`).join('')}<span></span><button type="button" class="mb-del" data-x="del" aria-label="Удалить карточку">${px('trash')}</button></div></div>`,
      () => { const t = sh.querySelector('.mb-ta'); if (!t || ro) return; const v = t.value.trim(); if (v === String(n.text || '').trim()) return; if (!v) return del(id); const [, cc] = find(id); tx(() => { const m = YN.get(id); if (!m) return; m.set('text', v); m.set('h', Math.round(cardH(v))); if (cc) lay(cc.g, cc.cards.map(x => x.id)); }); undo.stopCapturing(); });
    if (ro) { sh.querySelectorAll('.mb-chips,.mb-cl').forEach(e => e.remove()); const t = sh.querySelector('.mb-ta'); if (t) t.readOnly = true; return; }
    sh.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.to) { move(id, b.dataset.to); sh.querySelectorAll('[data-to]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }
      if (b.dataset.clr !== undefined) { tx(() => { const m = YN.get(id); if (m) b.dataset.clr ? m.set('c', b.dataset.clr) : m.delete('c'); }); sh.querySelectorAll('[data-clr]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }
      if (b.dataset.x === 'del') { const t = sh.querySelector('.mb-ta'); if (t) t.value = n.text || ''; sh.close(); del(id); } if (b.dataset.x === 'open') { sh.close(); o.openNote && o.openNote(n.file); } });
  };
  const colMenu = id => { const c = col(id); if (!c) return; const i = D.cols.indexOf(c);
    const sh = o.sheet(`<div class="mb-ed"><input class="mb-ci" value="${esc(c.g.label || '')}" maxlength="60" aria-label="Название колонки" placeholder="Название колонки"><div class="mb-cl">${['', 1, 2, 3, 4, 5, 6].map(k => `<button type="button" data-clr="${k}" aria-label="${k ? COLOR_NAMES[k] : 'Без цвета'}" aria-pressed="${String(c.g.c || '') === String(k)}" style="--c:${colOf(k) || 'transparent'}"></button>`).join('')}</div><div class="mn-ml">${i > 0 ? '<button type="button" data-x="l">Сдвинуть влево</button>' : ''}${i < D.cols.length - 1 ? '<button type="button" data-x="r">Сдвинуть вправо</button>' : ''}<button type="button" class="bad" data-x="del">Удалить колонку${c.cards.length ? ` и карточки (${c.cards.length})` : ''}</button></div></div>`,
      () => { const v = sh.querySelector('.mb-ci').value.trim(); if (v && v !== c.g.label && YN.get(id)) tx(() => YN.get(id).set('label', v)); });
    sh.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.clr !== undefined) { tx(() => { const m = YN.get(id); b.dataset.clr ? m.set('c', b.dataset.clr) : m.delete('c'); }); sh.querySelectorAll('[data-clr]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }
      const k = b.dataset.x; if (k === 'l' || k === 'r') { sh.close(); read(); const a = col(id), z = D.cols[D.cols.indexOf(a) + (k === 'l' ? -1 : 1)]; if (!z) return; const [ax, zx] = [a.g.x, z.g.x]; tx(() => { [[a, zx], [z, ax]].forEach(([q, x]) => { YN.get(q.g.id).set('x', x); q.cards.forEach(n => YN.get(n.id).set('x', Math.round(x + 20))); }); }); undo.stopCapturing(); }
      if (k === 'del') { sh.close(); read(); const a = col(id); tx(() => { a.cards.forEach(n => YN.delete(n.id)); YN.delete(id); YE.forEach((m, e2) => { if (!YN.has(m.get('f')) || !YN.has(m.get('t'))) YE.delete(e2); }); }); undo.stopCapturing(); o.toast && o.toast('Колонка удалена. Вернуть можно стрелкой вверху'); } }); };
  box.classList.add('mb-root'); box.innerHTML = '<div class="mb"></div>';
  const onClick = e => {
    if (e.target.closest('a[href]')) return; let b;
    if (b = e.target.closest('[data-badd]')) { adding = b.dataset.badd; draw(); const t = box.querySelector('.mb-new textarea'); if (t) { t.focus(); t.scrollIntoView({ block: 'nearest' }); } return; }
    if (b = e.target.closest('[data-bcol]')) return colMenu(b.dataset.bcol);
    if (e.target.closest('.mb-newcol')) { read(); const x = D.cols.length ? Math.max(...D.cols.map(c => c.g.x + c.g.w)) + 40 : 0, y = D.cols.length ? D.cols[0].g.y : 0, id = uid(), m = new Y.Map(); tx(() => { [['type', 'group'], ['x', x], ['y', y], ['w', 300], ['h', 480], ['label', 'Новая колонка']].forEach(([k, v]) => m.set(k, v)); YN.set(id, m); }); undo.stopCapturing(); draw(); const s = box.querySelector(`[data-col="${id}"]`); if (s) s.scrollIntoView({ inline: 'center', block: 'nearest' }); return colMenu(id); }
    if (b = e.target.closest('.mb-card')) openCard(b.dataset.id);
  };
  const onKey = e => { if (e.target.closest('.mb-new')) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); commit(true); } if (e.key === 'Escape') { e.target.value = ''; commit(false); } } else if (e.key === 'Enter' && e.target.classList.contains('mb-card')) openCard(e.target.dataset.id); };
  const onOut = e => { if (e.target.closest && e.target.closest('.mb-new')) setTimeout(() => { if (!dead && !box.querySelector('.mb-new textarea:focus')) commit(false); }, 120); };
  box.addEventListener('click', onClick); box.addEventListener('keydown', onKey); box.addEventListener('focusout', onOut);
  if (o.drag) stopDrag = o.drag(box.querySelector('.mb'), { card: '.mb-card', list: '.mb-list', col: '.mb-col', on: () => !ro, drop: (id, to, before) => { if (to) move(id, to, before); draw(); } });
  let rt = 0; const onY = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { if (dead) return; draw(); o.onChange && o.onChange(yToCanvas(ydoc)); }); }; YN.observeDeep(onY); YE.observeDeep(onY);
  if (o.provider) o.provider.on('synced', draw); draw();
  return {
    board: true, undo: () => { undo.undo(); }, render: draw, refresh: draw, fit() {}, select() {}, focus() {}, getJSON: () => yToCanvas(ydoc), toMd: () => canvasToMd(yToCanvas(ydoc), o.title ? o.title() : ''), setReadOnly: v => { ro = !!v; adding = ''; draw(); },
    destroy: () => { commit(false); dead = true; cancelAnimationFrame(rt); YN.unobserveDeep(onY); YE.unobserveDeep(onY); undo.destroy(); stopDrag && stopDrag(); box.removeEventListener('click', onClick); box.removeEventListener('keydown', onKey); box.removeEventListener('focusout', onOut); box.classList.remove('mb-root'); box.innerHTML = ''; }
  };
}
