// Всплывающие меню: «/» — вставить блок, «[[» — ссылка на заметку. Общий список с клавиатурой.
import { Extension } from '@tiptap/core';
import Suggestion from '@tiptap/suggestion';
import { PluginKey } from '@tiptap/pm/state';
import { esc, CALLOUTS } from './util.js';
import { px } from './px.js';

function popup(cls) {
  const el = document.createElement('div'); el.className = 'nb-pop ' + cls; el.setAttribute('role', 'listbox'); el.hidden = true; document.body.appendChild(el);
  let items = [], idx = 0, pick = null;
  const draw = () => {
    el.innerHTML = items.length ? items.map((it, i) => it.sep ? `<p class="nb-popc">${esc(it.sep)}</p>` : `<button type="button" role="option" class="nb-popi${i === idx ? ' on' : ''}" data-i="${i}" aria-selected="${i === idx}">${it.icon ? `<i>${it.icon}</i>` : ''}<span><b>${esc(it.title)}</b>${it.hint ? `<small>${esc(it.hint)}</small>` : ''}</span>${it.kbd ? `<kbd>${esc(it.kbd)}</kbd>` : ''}</button>`).join('') : '<p class="nb-pope">Ничего не нашлось</p>';
    const on = el.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const move = d => { if (!items.some(x => !x.sep)) return; do { idx = (idx + d + items.length) % items.length; } while (items[idx].sep); draw(); };
  el.addEventListener('mousedown', e => e.preventDefault());
  el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && pick) pick(items[+b.dataset.i]); });
  return {
    el,
    show(list, rect, onPick) {
      items = list; idx = items.findIndex(x => !x.sep); if (idx < 0) idx = 0; pick = onPick; draw(); el.hidden = false;
      if (!rect) return; const w = el.offsetWidth, h = el.offsetHeight, vw = innerWidth, vh = innerHeight;
      let x = rect.left, y = rect.bottom + 6; if (x + w > vw - 8) x = vw - w - 8; if (y + h > vh - 8) y = Math.max(8, rect.top - h - 6);
      el.style.left = Math.max(8, x) + 'px'; el.style.top = y + 'px';
    },
    hide() { el.hidden = true; pick = null; },
    key(e) {
      if (el.hidden) return false;
      if (e.key === 'ArrowDown') { move(1); return true; } if (e.key === 'ArrowUp') { move(-1); return true; }
      if (e.key === 'Enter' || e.key === 'Tab') { const it = items[idx]; if (it && !it.sep && pick) { pick(it); return true; } return false; }
      if (e.key === 'Escape') { this.hide(); return true; }
      return false;
    },
    destroy() { el.remove(); },
  };
}

// команды «/» — тот же набор, что в меню «＋ Вставить»
export function slashItems(o) {
  const L = [
    { sep: 'Текст' },
    { c: 'h0', icon: px('para'), title: 'Обычный текст', k: 'текст параграф p text' },
    { c: 'h1', icon: 'H1', title: 'Заголовок 1', k: 'h1 заголовок большой heading', kbd: '#' },
    { c: 'h2', icon: 'H2', title: 'Заголовок 2', k: 'h2 заголовок средний heading', kbd: '##' },
    { c: 'h3', icon: 'H3', title: 'Заголовок 3', k: 'h3 заголовок маленький heading', kbd: '###' },
    { c: 'ul', icon: px('list'), title: 'Список', k: 'список маркированный bullet list ul', kbd: '-' },
    { c: 'ol', icon: px('olist'), title: 'Нумерованный список', k: 'нумерованный список ordered ol 1', kbd: '1.' },
    { c: 'task', icon: px('check'), title: 'Чек-лист', k: 'чеклист задачи todo task checkbox', kbd: '[ ]' },
    { c: 'quote', icon: px('quote'), title: 'Цитата', k: 'цитата quote blockquote', kbd: '>' },
    { sep: 'Блоки' },
    ...Object.entries(CALLOUTS).map(([k, [ic, t]]) => ({ c: 'co:' + k, icon: px(ic), title: 'Плашка: ' + t, k: 'плашка callout ' + t.toLowerCase() })),
    { c: 'det', icon: px('det'), title: 'Раскрывающийся блок', hint: 'вопрос сверху, ответ спрятан', k: 'раскрыть спойлер details toggle скрыть' },
    { c: 'tbl', icon: px('table'), title: 'Таблица', k: 'таблица table' },
    { c: 'cb', icon: px('code'), title: 'Код', k: 'код code block программа', kbd: '```' },
    { c: 'hr', icon: px('hr'), title: 'Разделитель', k: 'разделитель линия hr divider', kbd: '---' },
    { sep: 'Вставить' },
    { c: 'img', icon: px('image'), title: 'Фото', k: 'фото картинка изображение image photo' },
    { c: 'gal', icon: px('gal'), title: 'Коллаж из нескольких фото', k: 'коллаж галерея фото gallery' },
    { c: 'nlink', icon: px('note2'), title: 'Ссылка на заметку', hint: 'или набери [[', k: 'ссылка заметка link wiki' },
    { c: 'mmap', icon: px('canvas'), title: 'Холст из заголовков', hint: 'разделы станут карточками со стрелками', k: 'холст canvas карта мыслей mind map майндмап схема доска' },
  ];
  if (o.siteImport) L.push({ c: 'site', icon: px('down'), title: 'С сайта: конспект или файл', k: 'сайт конспект файл импорт' });
  if (!o.canvasFromNote) return L.filter(x => x.c !== 'mmap');
  return L;
}

export function SlashMenu(run, getItems) {
  const pop = popup('nb-slash');
  return Extension.create({
    name: 'nbSlash',
    addProseMirrorPlugins() {
      return [Suggestion({
        editor: this.editor, char: '/', pluginKey: new PluginKey('nbSlash'), allowSpaces: false, startOfLine: false,
        allow: ({ state, range }) => { const $p = state.doc.resolve(range.from); return !$p.parent.type.spec.code && $p.parent.type.name !== 'detailsSummary'; },
        items: ({ query }) => {
          const q = query.toLowerCase().trim(), all = getItems();
          if (!q) return all;
          const hit = all.filter(x => !x.sep && (x.title.toLowerCase().includes(q) || (x.k || '').split(' ').some(w => w.startsWith(q))));
          return hit;
        },
        command: ({ editor, range, props }) => { editor.chain().focus().deleteRange(range).run(); run(props.c); },
        render: () => ({
          onStart: p => pop.show(p.items, p.clientRect && p.clientRect(), it => p.command(it)),
          onUpdate: p => pop.show(p.items, p.clientRect && p.clientRect(), it => p.command(it)),
          onKeyDown: p => pop.key(p.event),
          onExit: () => pop.hide(),
        }),
      })];
    },
    onDestroy() { pop.destroy(); },
  });
}

// «[[» — ссылка на другую заметку (как в Obsidian). o.notes() → [{id,title,href,kind}], o.createNote(title) → {title,href}
export function WikiLinks(o) {
  const pop = popup('nb-wiki');
  return Extension.create({
    name: 'nbWiki',
    addProseMirrorPlugins() {
      return [Suggestion({
        editor: this.editor, char: '[[', pluginKey: new PluginKey('nbWiki'), allowSpaces: true, startOfLine: false,
        items: ({ query }) => {
          const q = query.replace(/\]+$/, '').toLowerCase().trim(), all = (o.notes ? o.notes() : []);
          const list = all.filter(n => !q || (n.title || '').toLowerCase().includes(q))
            .sort((a, b) => ((a.title || '').toLowerCase().startsWith(q) ? 0 : 1) - ((b.title || '').toLowerCase().startsWith(q) ? 0 : 1)).slice(0, 10)
            .map(n => ({ title: n.title || 'Без названия', href: n.href, icon: px(n.kind === 'canvas' ? 'canvas' : 'note2'), hint: n.hint || '' }));
          if (q && o.createNote && !all.some(n => (n.title || '').toLowerCase() === q)) list.push({ create: query.replace(/\]+$/, '').trim(), title: `Создать «${query.replace(/\]+$/, '').trim()}»`, icon: px('plus') });
          if (!list.length) return [{ sep: all.length ? 'Ничего не нашлось' : 'Других заметок пока нет' }];
          return list;
        },
        command: async ({ editor, range, props }) => {
          let it = props;
          if (it.create) { const n = await o.createNote(it.create); if (!n) return; it = { title: n.title || it.create, href: n.href }; }
          editor.chain().focus().deleteRange(range).insertContent([{ type: 'text', text: it.title, marks: [{ type: 'link', attrs: { href: it.href } }] }, { type: 'text', text: ' ' }]).run();
        },
        render: () => ({
          onStart: p => pop.show(p.items, p.clientRect && p.clientRect(), it => !it.sep && p.command(it)),
          onUpdate: p => pop.show(p.items, p.clientRect && p.clientRect(), it => !it.sep && p.command(it)),
          onKeyDown: p => pop.key(p.event),
          onExit: () => pop.hide(),
        }),
      })];
    },
    onDestroy() { pop.destroy(); },
  });
}
export { popup };
