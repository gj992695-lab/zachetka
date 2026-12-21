// Свои блоки блокнота: плашки, спойлер, диаграмма, коллаж. Формат данных совпадает со старой версией редактора,
// поэтому все сохранённые заметки открываются как раньше.
import { Node, Mark, mergeAttributes, Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { esc, num, fmtNum, PALETTE, CALLOUTS, TAG_RE } from './util.js';

export const Spoiler = Mark.create({
  name: 'spoiler',
  parseHTML: () => [{ tag: 'span.nb-sp' }],
  renderHTML: ({ HTMLAttributes }) => ['span', mergeAttributes(HTMLAttributes, { class: 'nb-sp' }), 0],
  addCommands() { return { toggleSpoiler: () => ({ commands }) => commands.toggleMark(this.name) }; },
  addKeyboardShortcuts() { return { 'Mod-Shift-p': () => this.editor.commands.toggleSpoiler() }; },
});

export const Callout = Node.create({
  name: 'callout', group: 'block', content: 'block+', defining: true,
  addAttributes() { return { kind: { default: 'def', parseHTML: el => el.getAttribute('data-kind') || 'def' } }; },
  parseHTML: () => [{ tag: 'div[data-callout]' }],
  renderHTML: ({ node, HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-callout': '', 'data-kind': node.attrs.kind, class: 'nb-co nb-co-' + node.attrs.kind, 'data-label': (CALLOUTS[node.attrs.kind] || CALLOUTS.def)[1] }), 0],
  addCommands() {
    return {
      toggleCallout: kind => ({ editor, commands }) => editor.isActive('callout', { kind }) ? commands.lift('callout')
        : editor.isActive('callout') ? commands.updateAttributes('callout', { kind }) : commands.wrapIn('callout', { kind }),
    };
  },
});

// данные таблицы → ряды для диаграммы: первая строка — названия, первый столбец — подписи
export const TOTAL_RE = /^(итого|итог|всего|сумма|σ.*)$/i;
export function tableData(table) {
  const rows = []; table.forEach(r => { const c = []; r.forEach(cell => c.push(cell.textContent.trim())); rows.push(c); });
  if (rows.length < 2) return null;
  const head = rows[0], body = rows.slice(1).filter(r => r.some(x => x) && !TOTAL_RE.test((r[0] || '').trim()));
  const series = head.slice(1).map((n, i) => ({ name: n || `Ряд ${i + 1}`, vals: body.map(r => num(r[i + 1])) })).filter(s => s.vals.some(v => v !== null));
  return series.length ? { labels: body.map(r => r[0] || ''), series } : null;
}
const nice = t => { if (t <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(t))), n = t / e; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * e; };
export function chartSvg(kind, data, title) {
  if (!data || !data.series || !data.series.length) return '<p class="nb-chx">Нет чисел для диаграммы. Заполни таблицу: в первой строке названия, в первом столбце подписи, дальше числа.</p>';
  const W = 640, H = 300, L = 48, R = 16, T = 18, B = 46, cw = W - L - R, ch = H - T - B, n = data.labels.length;
  if (kind === 'pie') {
    const s = data.series[0], v = s.vals.map(x => Math.max(0, x || 0)), sum = v.reduce((a, b) => a + b, 0) || 1;
    let a0 = -Math.PI / 2, paths = ''; const cx = 150, cy = 150, r = 120, nz = v.filter(x => x > 0).length;
    v.forEach((x, i) => {
      const a1 = a0 + x / sum * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
      if (x > 0) paths += nz === 1 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${PALETTE[i % 8]}"><title>${esc(data.labels[i])}: ${fmtNum(x)}</title></circle>`
        : `<path d="M${cx},${cy} L${(cx + r * Math.cos(a0)).toFixed(1)},${(cy + r * Math.sin(a0)).toFixed(1)} A${r},${r} 0 ${big} 1 ${(cx + r * Math.cos(a1)).toFixed(1)},${(cy + r * Math.sin(a1)).toFixed(1)} Z" fill="${PALETTE[i % 8]}" stroke="#fff" stroke-width="2"><title>${esc(data.labels[i])}: ${fmtNum(x)}</title></path>`;
      a0 = a1;
    });
    const leg = data.labels.map((l, i) => `<g transform="translate(320,${40 + i * 26})"><rect width="14" height="14" rx="3" fill="${PALETTE[i % 8]}"/><text x="22" y="12">${esc(l)} — ${fmtNum(v[i])} (${Math.round(v[i] / sum * 100)}%)</text></g>`).join('');
    return `<svg viewBox="0 0 ${W} ${Math.max(300, 50 + n * 26)}" role="img" aria-label="${esc(title || 'Круговая диаграмма')}">${paths}${leg}</svg>`;
  }
  const all = data.series.flatMap(s => s.vals).filter(x => x !== null), top = nice(Math.max(0, ...all)), bot = Math.min(0, ...all) < 0 ? -nice(-Math.min(...all)) : 0;
  const y = v => T + ch - (v - bot) / (top - bot || 1) * ch, step = cw / Math.max(1, n);
  let grid = '';
  for (let i = 0; i <= 4; i++) { const v = bot + (top - bot) * i / 4; grid += `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="gl"/><text x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${fmtNum(v)}</text>`; }
  const labs = data.labels.map((l, i) => `<text x="${(L + step * i + step / 2).toFixed(1)}" y="${H - B + 18}" text-anchor="middle">${esc(l.length > 14 ? l.slice(0, 13) + '…' : l)}</text>`).join('');
  let body = '';
  if (kind === 'line') data.series.forEach((s, si) => {
    const pts = s.vals.map((v, i) => v === null ? null : [L + step * i + step / 2, y(v)]);
    body += `<path d="${pts.filter(Boolean).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${PALETTE[si % 8]}" stroke-width="3" stroke-linejoin="round"/>`
      + pts.map((p, i) => p ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="${PALETTE[si % 8]}"><title>${esc(s.name)}, ${esc(data.labels[i])}: ${fmtNum(s.vals[i])}</title></circle>` : '').join('');
  });
  else {
    const m = data.series.length, bw = Math.min(46, step * 0.78 / m);
    data.series.forEach((s, si) => s.vals.forEach((v, i) => {
      if (v === null) return; const x = L + step * i + step / 2 - bw * m / 2 + bw * si, yy = y(Math.max(0, v)), h = Math.abs(y(v) - y(0));
      body += `<rect x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${(bw - 3).toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="3" fill="${PALETTE[si % 8]}"><title>${esc(s.name)}, ${esc(data.labels[i])}: ${fmtNum(v)}</title></rect>`;
    }));
  }
  const leg = data.series.length > 1 ? data.series.map((s, i) => `<g transform="translate(${L + i * 130},${H - 12})"><rect width="12" height="12" rx="3" fill="${PALETTE[i % 8]}" y="-10"/><text x="18" y="0">${esc(s.name.slice(0, 16))}</text></g>`).join('') : '';
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title || 'Диаграмма')}">${grid}<line x1="${L}" x2="${W - R}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" class="ax"/>${body}${labs}${leg}</svg>`;
}

export const Chart = Node.create({
  name: 'chart', group: 'block', atom: true, draggable: true, selectable: true,
  addAttributes() { return { kind: { default: 'bar' }, title: { default: '' }, data: { default: null }, link: { default: true } }; },
  // диаграмма привязана к ближайшей таблице выше: правка чисел сразу меняет диаграмму и её экспорт
  addProseMirrorPlugins() {
    return [new Plugin({ key: new PluginKey('nbChartLink'), appendTransaction: (trs, _o, st) => {
      if (!trs.some(t => t.docChanged)) return null; let last = null, tr = null;
      st.doc.descendants((n, pos) => {
        if (n.type.name === 'table') { last = n; return false; }
        if (n.type.name === 'chart') { if (n.attrs.link !== false && last) { const d = tableData(last); if (d && JSON.stringify(d) !== JSON.stringify(n.attrs.data)) { tr = tr || st.tr; tr.setNodeMarkup(pos, undefined, { ...n.attrs, data: d }); } } return false; }
        return true;
      });
      if (tr) tr.setMeta('addToHistory', false);
      return tr;
    } })];
  },
  parseHTML: () => [{ tag: 'figure[data-chart]', getAttrs: el => { try { return JSON.parse(el.getAttribute('data-chart')); } catch { return false; } } }],
  renderHTML: ({ node }) => ['figure', { 'data-chart': JSON.stringify(node.attrs), class: 'nb-ch' }],
  addNodeView() {
    return ({ node, getPos, editor }) => {
      const dom = document.createElement('figure'); dom.className = 'nb-ch'; dom.contentEditable = 'false';
      const draw = n => {
        const a = n.attrs;
        dom.innerHTML = `<div class="nb-chb"><input class="nb-cht" value="${esc(a.title)}" placeholder="Название диаграммы" aria-label="Название диаграммы" ${editor.isEditable ? '' : 'disabled'}><span class="nb-chk">${[['bar', 'Столбцы'], ['line', 'Линия'], ['pie', 'Круговая']].map(([k, l]) => `<button type="button" data-k="${k}" class="${a.kind === k ? 'on' : ''}">${l}</button>`).join('')}</span><button type="button" data-up title="Взять данные из ближайшей таблицы выше">↻ Из таблицы</button><button type="button" data-rm title="Удалить диаграмму" aria-label="Удалить диаграмму">×</button></div><div class="nb-chs">${chartSvg(a.kind, a.data, a.title)}</div>`;
      };
      draw(node);
      const set = attrs => { const p = getPos(), cur = editor.state.doc.nodeAt(p); if (cur) editor.view.dispatch(editor.state.tr.setNodeMarkup(p, undefined, { ...cur.attrs, ...attrs })); };
      dom.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
      dom.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || !editor.isEditable) return;
        if (b.dataset.k) set({ kind: b.dataset.k });
        else if (b.hasAttribute('data-rm')) { const p = getPos(), cur = editor.state.doc.nodeAt(p); editor.view.dispatch(editor.state.tr.delete(p, p + cur.nodeSize)); }
        else if (b.hasAttribute('data-up')) { const p = getPos(); let t = null; editor.state.doc.nodesBetween(0, p, n => { if (n.type.name === 'table') t = n; }); const d = t && tableData(t); d ? set({ data: d }) : alert('Выше нет таблицы с числами'); }
      });
      dom.addEventListener('change', e => { if (e.target.classList.contains('nb-cht')) set({ title: e.target.value.slice(0, 80) }); });
      dom.addEventListener('keydown', e => e.stopPropagation());
      return {
        dom,
        update: n => n.type.name !== 'chart' ? false : (document.activeElement && dom.contains(document.activeElement) || draw(n), true),
        stopEvent: e => !!(e.target.closest && e.target.closest('input,button')),
        ignoreMutation: () => true,
      };
    };
  },
});

export const Gallery = Node.create({
  name: 'gallery', group: 'block', atom: true, draggable: true, selectable: true,
  addAttributes() { return { images: { default: [] } }; },
  parseHTML: () => [{ tag: 'div[data-gallery]', getAttrs: el => { try { return { images: JSON.parse(el.getAttribute('data-gallery')) }; } catch { return false; } } }],
  renderHTML: ({ node }) => ['div', { 'data-gallery': JSON.stringify(node.attrs.images), class: 'nb-gal g' + Math.min(node.attrs.images.length, 6) }],
  addNodeView() {
    return ({ node, getPos, editor }) => {
      const dom = document.createElement('div');
      const draw = n => { const im = n.attrs.images || []; dom.className = 'nb-gal g' + Math.min(im.length, 6); dom.innerHTML = im.map((s, i) => `<figure><img src="${esc(s)}" alt="" draggable="false" loading="lazy"><button type="button" class="nb-gx" data-i="${i}" aria-label="Убрать фото">×</button></figure>`).join(''); };
      draw(node);
      dom.addEventListener('mousedown', e => {
        const b = e.target.closest('.nb-gx'); if (!b || !editor.isEditable) return; e.preventDefault();
        const p = getPos(), cur = editor.state.doc.nodeAt(p); if (!cur) return;
        const rest = cur.attrs.images.filter((_, i) => i !== +b.dataset.i), tr = editor.state.tr;
        rest.length > 1 ? tr.setNodeMarkup(p, undefined, { images: rest }) : rest.length === 1 ? tr.replaceWith(p, p + cur.nodeSize, editor.schema.nodes.image.create({ src: rest[0] })) : tr.delete(p, p + cur.nodeSize);
        editor.view.dispatch(tr);
      });
      return { dom, update: n => n.type.name !== 'gallery' ? false : (draw(n), true) };
    };
  },
});

// #теги подсвечиваются (как в Obsidian) — это только оформление, в данных остаётся обычный текст
export const Tags = Extension.create({
  name: 'nbTags',
  addOptions() { return { onTag: null }; },
  addProseMirrorPlugins() {
    const onTag = this.options.onTag;
    const build = doc => {
      const decos = [];
      doc.descendants((n, pos) => {
        if (!n.isText || !n.text || n.text.indexOf('#') < 0) return;
        if (n.marks.some(m => m.type.name === 'code' || m.type.name === 'link')) return;
        for (const m of n.text.matchAll(TAG_RE)) { const s = pos + m.index + m[1].length; decos.push(Decoration.inline(s, s + 1 + m[2].length, { class: 'nb-tagd', 'data-tag': m[2].toLowerCase() })); }
      });
      return DecorationSet.create(doc, decos);
    };
    return [new Plugin({
      key: new PluginKey('nbTags'),
      state: { init: (_, s) => build(s.doc), apply: (tr, old) => tr.docChanged ? build(tr.doc) : old },
      props: {
        decorations(s) { return this.getState(s); },
        handleClick(view, pos, e) { const t = e.target.closest && e.target.closest('.nb-tagd'); if (t && onTag && (e.ctrlKey || e.metaKey || !view.editable)) { onTag(t.dataset.tag); return true; } return false; },
      },
    })];
  },
});
