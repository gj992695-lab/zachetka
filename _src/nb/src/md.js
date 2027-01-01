// Markdown: экспорт в формат Obsidian и импорт .md обратно в заметку
import { Marked } from 'marked';
let LINK = () => null, MK = null;
import { noteRef, esc, CALLOUTS } from './util.js';

const CO_MD = { def: 'note', imp: 'important', ex: 'example', q: 'question' };
const CO_IN = { note: 'def', info: 'def', abstract: 'def', summary: 'def', tldr: 'def', important: 'imp', warning: 'imp', caution: 'imp', danger: 'imp', attention: 'imp', error: 'imp', example: 'ex', tip: 'ex', hint: 'ex', success: 'ex', question: 'q', help: 'q', faq: 'q' };

// opts.title(ref) → название заметки для ссылки [[...]]; opts.img(src) → адрес картинки в .md
export function toMd(doc, opts = {}) {
  const img = s => { if (!s) return ''; if (opts.img) return opts.img(s); return s.startsWith('data:') ? '' : s; };
  const inline = arr => (arr || []).map(n => {
    if (n.type === 'hardBreak') return '  \n';
    if (n.type === 'image') { const s = img(n.attrs.src); return s ? `![](${s})` : ''; }
    let t = n.text || ''; const ms = (n.marks || []).map(m => m.type);
    if (ms.includes('code')) t = '`' + t + '`';
    else t = t.replace(/([*_`\[\]])/g, '\\$1').replace(/==/g, '\\=\\=').replace(/~~/g, '\\~\\~').replace(/%%/g, '\\%\\%');
    if (ms.includes('bold')) t = `**${t}**`;
    if (ms.includes('italic')) t = `*${t}*`;
    if (ms.includes('strike')) t = `~~${t}~~`;
    if (ms.includes('highlight')) t = `==${t}==`;
    if (ms.includes('underline')) t = `<u>${t}</u>`;
    if (ms.includes('spoiler')) t = `%%${t}%%`;
    const l = (n.marks || []).find(m => m.type === 'link');
    if (l) {
      const ref = noteRef(l.attrs.href), title = ref && opts.title ? opts.title(ref) : null;
      t = title ? (title === n.text ? `[[${title}]]` : `[[${title}|${n.text}]]`) : `[${t}](${l.attrs.href})`;
    }
    return t;
  }).join('');
  const block = (n, p = '') => {
    const c = n.content || [];
    switch (n.type) {
      case 'heading': return p + '#'.repeat(n.attrs.level) + ' ' + inline(c);
      case 'paragraph': return p + inline(c);
      case 'bulletList': return c.map(i => item(i, p, '- ')).join('\n');
      case 'orderedList': return c.map((i, k) => item(i, p, `${(n.attrs.start || 1) + k}. `)).join('\n');
      case 'taskList': return c.map(i => item(i, p, `- [${i.attrs.checked ? 'x' : ' '}] `)).join('\n');
      case 'blockquote': return c.map(x => block(x, p + '> ')).join('\n' + p + '>\n');
      case 'callout': { let cc = c, tt = ''; const f = c[0]; if (f && f.type === 'paragraph' && f.content && f.content.length && f.content.every(x => x.type === 'text' && (x.marks || []).some(m => m.type === 'bold')) && c.length > 1) { tt = ' ' + f.content.map(x => x.text).join('').replace(/\n/g, ' '); cc = c.slice(1); } else tt = ' ' + ((CALLOUTS[n.attrs.kind] || [])[1] || ''); return `${p}> [!${CO_MD[n.attrs.kind] || 'note'}]${tt.trimEnd()}\n` + cc.map(x => block(x, p + '> ')).join('\n' + p + '>\n'); }
      case 'codeBlock': return p + '```' + (n.attrs.language || '') + '\n' + (c.map(x => x.text || '').join('')).split('\n').map(l => p + l).join('\n') + '\n' + p + '```';
      case 'horizontalRule': return p + '---';
      case 'chart': {
        const d = n.attrs.data; if (!d) return '';
        const rows = [['', ...d.series.map(s => s.name)], ...d.labels.map((l, i) => [l, ...d.series.map(s => s.vals[i] == null ? '' : s.vals[i])])];
        return p + `> [!info] Диаграмма${n.attrs.title ? ': ' + n.attrs.title : ''}\n` + rows.map((r, i) => p + '> | ' + r.join(' | ') + ' |' + (i === 0 ? '\n' + p + '> |' + ' --- |'.repeat(r.length) : '')).join('\n');
      }
      case 'image': { const s = img(n.attrs.src); return s ? p + `![](${s})` : ''; }
      case 'gallery': return (n.attrs.images || []).map(img).filter(Boolean).map(s => p + `![](${s})`).join('\n');
      case 'details': {
        const sum = c.find(x => x.type === 'detailsSummary'), body = c.find(x => x.type === 'detailsContent');
        return `${p}> [!question]- ${inline(sum && sum.content)}\n` + ((body && body.content) || []).map(x => block(x, p + '> ')).join('\n' + p + '>\n');
      }
      case 'table': {
        const rows = c.map(r => '| ' + (r.content || []).map(cell => (cell.content || []).map(x => inline(x.content)).join(' ').replace(/\|/g, '\\|')).join(' | ') + ' |');
        if (rows.length) rows.splice(1, 0, '|' + ' --- |'.repeat((c[0].content || []).length));
        return rows.map(r => p + r).join('\n');
      }
      default: return c.map(x => block(x, p)).join('\n\n');
    }
  };
  const item = (n, p, mark) => {
    const [first, ...rest] = n.content || [];
    return p + mark + (first ? block(first).trimStart() : '') + rest.map(x => '\n' + block(x, p + '    ')).join('');
  };
  return (doc.content || []).map(x => block(x)).join('\n\n').replace(/\n(?:[ >]*\n){2,}/g, '\n\n').trim() + '\n';
}

function mk() {
  if (MK) return MK;
  MK = new Marked({ gfm: true, breaks: false });
  MK.use({ extensions: [
    { name: 'wiki', level: 'inline', start: s => s.indexOf('[['), tokenizer(s) { const m = /^\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/.exec(s); if (m) return { type: 'wiki', raw: m[0], target: m[1].trim(), text: (m[2] || m[1]).trim() }; }, renderer: t => { const h = LINK(t.target); return h ? `<a href="${esc(h)}">${esc(t.text)}</a>` : esc(t.text); } },
    { name: 'mark', level: 'inline', start: s => s.indexOf('=='), tokenizer(s) { const m = /^==([^=\n]+)==/.exec(s); if (m) return { type: 'mark', raw: m[0], text: m[1] }; }, renderer: t => `<mark>${esc(t.text)}</mark>` },
    { name: 'spoil', level: 'inline', start: s => s.indexOf('%%'), tokenizer(s) { const m = /^%%([^%\n]+)%%/.exec(s); if (m) return { type: 'spoil', raw: m[0], text: m[1] }; }, renderer: t => `<span class="nb-sp">${esc(t.text)}</span>` },
  ] });
  return MK;
}

// .md → HTML, который редактор сам разберёт в свои блоки (плашки, чек-листы, [[ссылки]], ==маркер==)
export function mdToHtml(md, opts = {}) {
  let src = String(md || '').replace(/\r\n?/g, '\n');
  src = src.replace(/^---\n[\s\S]*?\n---\n/, ''); // свойства (frontmatter) Obsidian
  // плашки Obsidian: > [!note] Заголовок
  const lines = src.split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^>\s*\[!(\w+)\]([+-]?)\s*(.*)$/.exec(lines[i]);
    if (!m) { out.push(lines[i]); continue; }
    const body = []; let j = i + 1;
    while (j < lines.length && /^>/.test(lines[j])) { body.push(lines[j].replace(/^>\s?/, '')); j++; }
    const kind = m[1].toLowerCase(), inner = mk().parse(body.join('\n'));
    if (m[2] === '-' || m[2] === '+') out.push(`<details${m[2] === '+' ? ' open' : ''}><summary>${esc(m[3] || 'Подробнее')}</summary>${inner}</details>`, '');
    else { const k2 = CO_IN[kind] || 'def', tt = (m[3] || '').trim(); out.push(`<div data-callout data-kind="${k2}">${tt && tt.toLowerCase() !== (CALLOUTS[k2] || ['', ''])[1].toLowerCase() ? `<p><strong>${esc(tt)}</strong></p>` : ''}${inner}</div>`, ''); }
    i = j - 1;
  }
  src = out.join('\n');
  LINK = opts.link || (() => null);
  let html = mk().parse(src);
  html = html.replace(/<li>(\s*)\[([ xX]?)\]\s*<\/li>/g, (_, s, x) => `<li><input type="checkbox"${/x/i.test(x) ? ' checked' : ''}><p></p></li>`);
  // чек-листы: <li><input type=checkbox> → TipTap taskList
  html = html.replace(/<ul>\s*(<li>\s*<input[^>]*type="checkbox"[\s\S]*?)<\/ul>/g, (all, inner) => '<ul data-type="taskList">' + inner.replace(/<li>\s*<input([^>]*)>\s*/g, (_, a) => `<li data-type="taskItem" data-checked="${/checked/.test(a)}">`) + '</ul>');
  return html;
}

// похоже ли вставленное из буфера на markdown (чтобы превратить его в оформленный текст)
export function looksMd(t) {
  if (!t || t.length < 3 || t.length > 200000) return false;
  const ls = t.split('\n'); let hit = 0;
  for (const l of ls.slice(0, 200)) if (/^(#{1,6}\s|\s*[-*+]\s|\s*\d+\.\s|>\s|```|\|.+\||- \[[ x]\])/.test(l) || /\*\*[^*]+\*\*|\[\[[^\]]+\]\]|\[[^\]]+\]\([^)]+\)/.test(l)) hit++;
  return hit >= 2 || (ls.length <= 3 && hit >= 1 && /^(#{1,6}\s|```)/.test(t));
}
