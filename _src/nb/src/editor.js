// Редактор заметки: TipTap + свои блоки. mount(box, opts) → api.
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import { Details, DetailsSummary, DetailsContent } from '@tiptap/extension-details';
import { TaskList, TaskItem } from '@tiptap/extension-list';
import { Placeholder } from '@tiptap/extensions';
import BubbleMenu from '@tiptap/extension-bubble-menu';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCaret from '@tiptap/extension-collaboration-caret';
import { DOMSerializer } from '@tiptap/pm/model';
import { Spoiler, Callout, Chart, Gallery, Tags, tableData, chartSvg, TOTAL_RE } from './ext.js';
import { SlashMenu, WikiLinks, slashItems } from './menus.js';
import { toMd, mdToHtml, looksMd } from './md.js';
import { esc, num, fmtNum, plural, HL, CALLOUTS, shrink, download, safeName } from './util.js';
import { px } from './px.js';
const FMT = (t, c) => `<span class="nb-fmt nb-fmt-${c}">${t}</span>`;

const CH = '<svg class="nbi nb-chv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
const ICON = { b: '<b>Ж</b>', i: '<i>К</i>', u: '<u>Ч</u>', s: '<s>З</s>', code: '<span class="mono">&lt;/&gt;</span>', sp: '<span class="nb-spi">▒</span>', link: px('link'), q: px('quote') };
const ACTIVE = { b: 'bold', i: 'italic', u: 'underline', s: 'strike', code: 'code', sp: 'spoiler', hl: 'highlight', link: 'link', q: 'blockquote', quote: 'blockquote', ul: 'bulletList', ol: 'orderedList', task: 'taskList', det: 'details', cb: 'codeBlock', tbl: 'table' };

export function mount(box, o = {}) {
  const collab = o.collab || null; // {ydoc, provider, user, initDoc}
  const readOnly = !!o.readOnly;
  box.classList.add('nb-root');
  box.innerHTML = `
  <div class="nb-tools" role="toolbar" aria-label="Форматирование">
    <span class="nb-dd"><button type="button" data-dd="ins" class="nb-insb" title="Вставить блок (или набери / в тексте)" aria-haspopup="true" aria-expanded="false">${px('plus')}<span>Вставить</span></button><span class="nb-ddm nb-insm" data-ddm="ins" hidden></span></span>
    <span class="nb-sep"></span>
    <span class="nb-dd nb-hdd"><button type="button" data-dd="hd" title="Обычный текст или заголовок" aria-haspopup="true" aria-expanded="false"><span data-hdl>Текст</span>${CH}</button><span class="nb-ddm nb-hdm" data-ddm="hd" hidden><button type="button" data-c="h0">Обычный текст</button><button type="button" data-c="h1" class="nb-hd1">Заголовок 1<kbd>#</kbd></button><button type="button" data-c="h2" class="nb-hd2">Заголовок 2<kbd>##</kbd></button><button type="button" data-c="h3" class="nb-hd3">Заголовок 3<kbd>###</kbd></button></span></span>
    <span class="nb-sep"></span>
    <button type="button" data-c="b" title="Жирный (Ctrl+B)" aria-label="Жирный">${ICON.b}</button><button type="button" data-c="i" title="Курсив (Ctrl+I)" aria-label="Курсив">${ICON.i}</button><button type="button" data-c="hl:${HL[0][0]}" class="nb-hl1" title="Выделить маркером" aria-label="Выделить маркером"><mark style="background:${HL[0][0]}">А</mark></button><button type="button" data-c="link" title="Ссылка (Ctrl+K)" aria-label="Ссылка">${px('link')}</button>
    <span class="nb-sep"></span>
    <button type="button" data-c="ul" title="Список (- и пробел)" aria-label="Список">${px('list')}</button><button type="button" data-c="ol" title="Нумерованный список (1. и пробел)" aria-label="Нумерованный список">${px('olist')}</button><button type="button" data-c="task" title="Чек-лист ([ ] и пробел)" aria-label="Чек-лист">${px('check')}</button><button type="button" data-c="quote" class="nb-dsk" title="Цитата (> и пробел)" aria-label="Цитата">${px('quote')}</button>
    <span class="nb-sep"></span>
    <span class="nb-dd nb-dsk nb-codd"><button type="button" data-dd="co" title="Плашка: определение, важно, пример, вопрос" aria-haspopup="true" aria-expanded="false">${px('bulb')}<span>Плашка</span>${CH}</button><span class="nb-ddm" data-ddm="co" hidden>${Object.entries(CALLOUTS).map(([k, [ic, t]]) => `<button type="button" data-c="co:${k}"><span>${px(ic)}</span>${t}</button>`).join('')}</span></span>
    <span class="nb-sp-x"></span>
    <span class="nb-who" hidden></span>
    <span class="nb-dd"><button type="button" data-dd="more" title="Скачать: PDF, Word, Markdown" aria-haspopup="true" aria-expanded="false">${px('down')}<span class="nb-dsk">Скачать</span></button><span class="nb-ddm nb-ddr" data-ddm="more" hidden>
      <button type="button" data-c="pdf">${FMT('PDF', 'pdf')}PDF</button><button type="button" data-c="docx">${FMT('DOC', 'doc')}Word (.docx)</button><button type="button" data-c="md">${FMT('MD', 'md')}Markdown (.md) — для Obsidian и ИИ</button><button type="button" data-c="mdcopy"><span>${px('dup')}</span>Скопировать как Markdown</button><button type="button" data-c="print"><span>${px('print')}</span>Печать</button>${o.importMd ? '<hr><button type="button" data-c="mdin"><span>⤒</span>Вставить из .md файла</button>' : ''}
    </span></span>
    <button type="button" data-c="undo" title="Отменить (Ctrl+Z)" aria-label="Отменить">${px('undo')}</button><button type="button" data-c="redo" title="Повторить (Ctrl+Shift+Z)" aria-label="Повторить">${px('redo')}</button>
  </div>
  <div class="nb-ttools" role="toolbar" aria-label="Таблица" hidden>
    <span class="small">Таблица:</span><button type="button" data-c="row+">+ строка</button><button type="button" data-c="col+">+ столбец</button><button type="button" data-c="row-">− строка</button><button type="button" data-c="col-">− столбец</button><button type="button" data-c="sum">Σ Итог</button><button type="button" data-c="chart">${px('chart')} Диаграмма</button><button type="button" data-c="tbl-" class="nb-del">Удалить таблицу</button>
  </div>
  <div class="nb-bub" role="toolbar" aria-label="Текст">
    <button type="button" data-c="b" title="Жирный (Ctrl+B)">${ICON.b}</button><button type="button" data-c="i" title="Курсив (Ctrl+I)">${ICON.i}</button><button type="button" data-c="u" title="Подчёркнутый (Ctrl+U)">${ICON.u}</button><button type="button" data-c="s" title="Зачёркнутый">${ICON.s}</button><button type="button" data-c="code" title="Моноширинный">${ICON.code}</button><button type="button" data-c="sp" title="Спойлер (Ctrl+Shift+P)">${ICON.sp}</button>
    <span class="nb-bsep"></span>
    ${HL.map(([c, n]) => `<button type="button" data-c="hl:${c}" class="nb-hlc" style="--hl:${c}" title="Маркер: ${n}" aria-label="Маркер: ${n}"></button>`).join('')}<button type="button" data-c="hl-" title="Убрать маркер" aria-label="Убрать маркер">⌫</button>
    <span class="nb-bsep"></span>
    <button type="button" data-c="link" title="Ссылка (Ctrl+K)">${ICON.link}</button><button type="button" data-c="nlink" title="Ссылка на другую заметку" aria-label="Ссылка на другую заметку">${px('note2')}</button><button type="button" data-c="q" title="Цитата">${ICON.q}</button>
  </div>
  <div class="nb-ctxbg" hidden></div><div class="nb-ctx" hidden role="menu" aria-label="Меню"></div>
  <div class="nb-pick" hidden role="dialog" aria-label="Выбор заметки"><input type="search" placeholder="Найти заметку" aria-label="Найти заметку"><div class="nb-pl"></div></div>
  <div class="nb-ed"></div>
  <div class="mn-tb" role="toolbar" aria-label="Форматирование"><div class="mn-tbs"><button type="button" class="mn-plus" data-mnins aria-label="Вставить блок">${px('plus')}</button><button type="button" data-c="task" aria-label="Чек-лист">${px('check')}</button><button type="button" data-c="ul" aria-label="Список">${px('list')}</button><button type="button" data-c="h2" aria-label="Заголовок"><b>H</b></button><button type="button" data-c="b" aria-label="Жирный"><b>Ж</b></button><button type="button" data-c="i" aria-label="Курсив"><i>К</i></button><button type="button" data-c="hl" aria-label="Маркер"><mark>А</mark></button><button type="button" data-c="nlink" aria-label="Ссылка на заметку">${px('note2')}</button><button type="button" data-c="link" aria-label="Ссылка">${px('link')}</button><button type="button" data-c="img" aria-label="Фото">${px('image')}</button><button type="button" data-c="lift" aria-label="Уменьшить отступ">⇤</button><button type="button" data-c="sink" aria-label="Увеличить отступ">⇥</button><button type="button" data-c="undo" aria-label="Отменить">${px('undo')}</button><button type="button" data-c="redo" aria-label="Повторить">${px('redo')}</button></div><button type="button" class="mn-kb" data-mnkb aria-label="Убрать клавиатуру"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div>
  <p class="nb-foot" aria-live="polite"></p>
  <input type="file" accept="image/*" class="nb-file" hidden><input type="file" accept="image/*" multiple class="nb-files" hidden><input type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" class="nb-mdf" hidden>`;
  const $ = s => box.querySelector(s);
  const bubble = $('.nb-bub'), mq = window.matchMedia('(max-width:760px)');
  if (readOnly) box.classList.add('nb-ro');

  const insertImages = async (files, pos) => {
    files = [...files].filter(f => f.type.startsWith('image/')).slice(0, 10); if (!files.length) return;
    const srcs = [];
    for (const f of files) { try { let s = await shrink(f); if (o.upload) { try { s = (await o.upload(s, f)) || s; } catch {} } srcs.push(s); } catch {} }
    if (!srcs.length) return;
    const node = srcs.length === 1 ? ed.schema.nodes.image.create({ src: srcs[0] }) : ed.schema.nodes.gallery.create({ images: srcs });
    const tr = ed.state.tr; typeof pos === 'number' ? tr.insert(pos, node) : tr.replaceSelectionWith(node);
    ed.view.dispatch(tr.scrollIntoView()); ed.commands.focus();
  };
  const linkHref = r => r;
  const noteList = () => (o.notes ? o.notes() : []).map(n => ({ ...n, href: n.href || '/account?tab=nb&n=' + n.id }));

  const exts = [
    StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true, defaultProtocol: 'https' }, undoRedo: collab ? false : { depth: 200 } }),
    Highlight.configure({ multicolor: true }), Callout, Chart, Gallery, Spoiler,
    TableKit.configure({ table: { resizable: false } }),
    Details.configure({ persist: true, HTMLAttributes: { class: 'nb-det' } }), DetailsSummary, DetailsContent,
    TaskList, TaskItem.configure({ nested: true }), Image.configure({ allowBase64: true }),
    Tags.configure({ onTag: o.onTag || null }),
    Placeholder.configure({
      includeChildren: true, showOnlyCurrent: false,
      placeholder: ({ node, pos, editor }) => {
        const d = editor.state.doc, first = d.firstChild;
        if (node.type.name === 'detailsSummary') return 'Вопрос или заголовок блока';
        if (node.type.name === 'heading') return pos === 0 ? (o.titlePh || 'Заголовок') : '';
        return d.childCount <= 2 && first && pos === first.nodeSize ? 'Пиши здесь. «/» — вставить блок, «[[» — ссылка на заметку, «#» — тег' : '';
      },
    }),
    BubbleMenu.configure({
      element: bubble,
      shouldShow: ({ editor, state }) => !state.selection.empty && editor.isEditable && !state.selection.node && !editor.isActive('image') && !editor.isActive('gallery') && !editor.isActive('chart') && !mq.matches && $('.nb-ctx').hidden,
    }),
  ];
  if (!readOnly) {
    exts.push(SlashMenu(c => run(c), () => slashItems(o)));
    exts.push(WikiLinks({ notes: noteList, createNote: o.createNote }));
  }
  if (collab) {
    exts.push(Collaboration.configure({ document: collab.ydoc, field: 'default' }));
    if (collab.provider && collab.user) exts.push(CollaborationCaret.configure({ provider: collab.provider, user: collab.user, render: u => { const c = document.createElement('span'); c.classList.add('collaboration-carets__caret'); c.style.borderColor = u.color; const l = document.createElement('div'); l.classList.add('collaboration-carets__label'); l.style.backgroundColor = u.color; l.textContent = u.name; c.appendChild(l); return c; } }));
  }

  let ed = null; // во время создания TipTap уже шлёт транзакции (совместная правка), поэтому ed заполняется позже
  ed = new Editor({
    element: $('.nb-ed'),
    editable: !readOnly,
    extensions: exts,
    content: collab ? undefined : (o.doc || { type: 'doc', content: [{ type: 'heading', attrs: { level: 1 } }] }),
    editorProps: {
      attributes: { class: 'nb-doc', spellcheck: 'true' },
      handleKeyDown: (v, e) => {
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); o.onSave && o.onSave(); return true; }
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); run('link'); return true; }
        return false;
      },
      handleDrop: (v, e, slice, moved) => {
        if (moved || !e.dataTransfer || !e.dataTransfer.files.length) return false;
        const p = v.posAtCoords({ left: e.clientX, top: e.clientY }), fs = [...e.dataTransfer.files];
        e.preventDefault();
        const md = fs.find(f => /\.(md|markdown|txt)$/i.test(f.name));
        if (md) { md.text().then(t => insertMd(t, p && p.pos)); return true; }
        insertImages(fs, p ? p.pos : undefined); return true;
      },
      handlePaste: (v, e) => {
        const fs = e.clipboardData && [...e.clipboardData.files];
        if (fs && fs.length) { e.preventDefault(); insertImages(fs); return true; }
        const html = e.clipboardData && e.clipboardData.getData('text/html'), txt = e.clipboardData && e.clipboardData.getData('text/plain');
        if (!html && looksMd(txt) && !ed.isActive('codeBlock')) { e.preventDefault(); insertMd(txt); return true; }
        return false;
      },
      handleClickOn: (v, pos, node, npos, e) => { const s = e.target.closest && e.target.closest('.nb-sp'); if (s) s.classList.toggle('open'); return false; },
      handleClick: (v, pos, e) => {
        const a = e.target.closest && e.target.closest('a[href]'); if (!a) return false;
        const h = a.getAttribute('href');
        if ((/^\/account\?tab=nb/.test(h) || /^\/doc\//.test(h)) && o.openNote) { e.preventDefault(); o.openNote(h); return true; }
        if (e.ctrlKey || e.metaKey || readOnly) { window.open(h, '_blank', 'noopener'); return true; }
        return false;
      },
    },
    onUpdate: ({ editor }) => { if (ed) o.onChange && o.onChange(editor.getJSON(), title(), editor); },
    onSelectionUpdate: () => { if (ed) sync(); },
    onTransaction: () => { if (ed) sync(); },
  });
  const title = () => { const f = ed.state.doc.firstChild; return (f && f.textContent.trim()) || ''; };
  const headings = () => { const r = []; ed.state.doc.forEach((n, p) => { if (n.type.name === 'heading') r.push({ level: n.attrs.level, text: n.textContent, pos: p }); }); return r; };
  const insertMd = (t, pos) => {
    const html = mdToHtml(t, { link: name => { const n = noteList().find(x => (x.title || '').toLowerCase() === name.toLowerCase()); return n ? n.href : null; } });
    typeof pos === 'number' ? ed.chain().focus().insertContentAt(pos, html).run() : ed.chain().focus().insertContent(html).run();
  };
  if (collab && collab.initDoc) {
    const fill = () => { if (ed.isDestroyed) return; const f = collab.ydoc.getXmlFragment('default'); if (f.length === 0) ed.commands.setContent(collab.initDoc); };
    collab.provider ? collab.provider.on('synced', fill) : fill();
  }

  // ---------- команды ----------
  const run = c => {
    const ch = ed.chain().focus(); closeDd();
    if (c.startsWith('hl:')) return ch.setHighlight({ color: c.slice(3) }).run();
    if (c.startsWith('co:')) return ch.toggleCallout(c.slice(3)).run();
    switch (c) {
      case 'b': return ch.toggleBold().run(); case 'i': return ch.toggleItalic().run(); case 'u': return ch.toggleUnderline().run();
      case 's': return ch.toggleStrike().run(); case 'code': return ch.toggleCode().run(); case 'sp': return ch.toggleSpoiler().run();
      case 'hl': return ch.toggleHighlight().run(); case 'hl-': return ch.unsetHighlight().run();
      case 'det': return ed.isActive('details') ? ch.unsetDetails().run() : ch.setDetails().updateAttributes('details', { open: true }).run();
      case 'tbl': return ch.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
      case 'row+': return ch.addRowAfter().run(); case 'col+': return ch.addColumnAfter().run();
      case 'row-': return ch.deleteRow().run(); case 'col-': return ch.deleteColumn().run(); case 'tbl-': return ch.deleteTable().run();
      case 'cb': return ch.toggleCodeBlock().run(); case 'hr': return ch.setHorizontalRule().run();
      case 'h0': return ch.setParagraph().run();
      case 'h1': case 'h2': case 'h3': return ch.toggleHeading({ level: +c[1] }).run();
      case 'q': case 'quote': return ch.toggleBlockquote().run();
      case 'ul': return ch.toggleBulletList().run(); case 'ol': return ch.toggleOrderedList().run(); case 'task': return ch.toggleTaskList().run();
      case 'sink': return ed.isActive('taskItem') ? ch.sinkListItem('taskItem').run() : ch.sinkListItem('listItem').run(); case 'lift': return ed.isActive('taskItem') ? ch.liftListItem('taskItem').run() : ch.liftListItem('listItem').run();
      case 'undo': return ch.undo().run(); case 'redo': return ch.redo().run();
      case 'img': return $('.nb-file').click(); case 'gal': return $('.nb-files').click(); case 'mdin': return $('.nb-mdf').click();
      case 'md': return download(safeName(title()) + '.md', api.toMd(), 'text/markdown;charset=utf-8');
      case 'mdcopy': return navigator.clipboard.writeText(api.toMd()).then(() => o.toast && o.toast('Markdown скопирован — можно вставить в Obsidian или в чат с ИИ'), () => o.toast && o.toast('Не получилось скопировать'));
      case 'pdf': case 'docx': return o.exportDoc ? o.exportDoc(c, api) : null;
      case 'print': return printDoc();
      case 'nlink': return pick('link'); case 'copyto': return pick('copy'); case 'moveto': return pick('move');
      case 'site': return o.siteImport && o.siteImport(h => ed.chain().focus().insertContent(h).run());
      case 'mmap': return o.canvasFromNote && o.canvasFromNote(api);
      case 'sum': return tableSum(); case 'chart': return tableChart();
      case 'link': {
        const cur = ed.getAttributes('link').href || '', v = (window.latPrompt || window.prompt)('Ссылка (пусто — убрать)', cur);
        if (v === null) return; return v.trim() ? ch.extendMarkRange('link').setLink({ href: v.trim() }).run() : ch.extendMarkRange('link').unsetLink().run();
      }
    }
  };
  // меню «＋ Вставить» строится из того же списка, что и «/»
  $('.nb-insm').innerHTML = slashItems(o).map(it => it.sep ? `<p>${esc(it.sep)}</p>` : `<button type="button" data-c="${it.c}"><span>${it.icon}</span>${esc(it.title)}${it.kbd ? `<kbd>${esc(it.kbd)}</kbd>` : ''}</button>`).join('');
  box.addEventListener('mousedown', e => { const b = e.target.closest('button[data-c]'); if (b && box.contains(b)) e.preventDefault(); });
  box.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b && box.contains(b)) run(b.dataset.c); });
  $('.nb-file').addEventListener('change', e => { insertImages(e.target.files); e.target.value = ''; });
  $('.nb-files').addEventListener('change', e => { insertImages(e.target.files); e.target.value = ''; });
  $('.nb-mdf').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (f) insertMd(await f.text()); });

  const closeDd = () => box.querySelectorAll('[data-ddm]').forEach(m => { m.hidden = true; const b = box.querySelector(`[data-dd="${m.dataset.ddm}"]`); if (b) b.setAttribute('aria-expanded', 'false'); });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-dd]'); if (!b) return;
    const m = box.querySelector(`[data-ddm="${b.dataset.dd}"]`), open = m.hidden; closeDd(); m.hidden = !open; b.setAttribute('aria-expanded', String(open));
  });
  const onDocDown = e => {
    if (!e.target.closest || !e.target.closest('.nb-dd')) closeDd();
    if (ctx && !ctx.hidden && (!e.target.closest || !e.target.closest('.nb-ctx'))) { ctx.hidden = true; ctxbg.hidden = true; }
    if (!e.target.closest || (!e.target.closest('.nb-pick') && !e.target.closest('[data-c="nlink"],[data-c="copyto"],[data-c="moveto"]'))) pk.hidden = true;
  };
  document.addEventListener('mousedown', onDocDown);

  // ---------- выбор заметки: ссылка / копия / перенос выделенного ----------
  const pk = $('.nb-pick'), pkIn = pk.querySelector('input'), pkL = pk.querySelector('.nb-pl'); let pkMode = 'link';
  const pkDraw = () => {
    const q = pkIn.value.trim().toLowerCase(), list = noteList().filter(n => !q || (n.title || '').toLowerCase().includes(q)).slice(0, 12);
    pkL.innerHTML = (pkMode !== 'link' && o.appendTo ? '<button type="button" data-nl="__new" class="nb-plnew">＋ В новую заметку</button>' : '')
      + (list.length ? list.map(n => `<button type="button" data-nl="${esc(n.id)}" data-href="${esc(n.href)}">${n.kind === 'canvas' ? px('canvas') : px('note2')}${esc(n.title || 'Без названия')}</button>`).join('') : pkMode !== 'link' ? '' : '<p>Других заметок нет</p>');
  };
  function pick(mode) {
    pkMode = mode || 'link'; pkIn.placeholder = pkMode === 'link' ? 'Найти заметку для ссылки' : pkMode === 'move' ? 'Куда перенести выделенное' : 'Куда скопировать выделенное';
    const { from } = ed.state.selection, c = ed.view.coordsAtPos(from), r = box.getBoundingClientRect();
    pk.style.left = Math.max(0, Math.min(c.left - r.left, r.width - 300)) + 'px'; pk.style.top = (c.bottom - r.top + 8) + 'px';
    pkIn.value = ''; pkDraw(); pk.hidden = false; pkIn.focus();
  }
  pkIn.addEventListener('input', pkDraw);
  pkIn.addEventListener('keydown', e => { if (e.key === 'Escape') { pk.hidden = true; ed.commands.focus(); } if (e.key === 'Enter') { const b = pkL.querySelector('[data-nl]'); b && b.click(); } });
  pkL.addEventListener('mousedown', e => e.preventDefault());
  pkL.addEventListener('click', e => {
    const b = e.target.closest('[data-nl]'); if (!b) return; pk.hidden = true; const id = b.dataset.nl;
    if (pkMode === 'link') return ed.chain().focus().extendMarkRange('link').setLink({ href: b.dataset.href }).run();
    const { from, to } = ed.state.selection; if (from === to) return;
    const slice = ed.state.doc.slice(from, to), nodes = []; slice.content.forEach(n => nodes.push(n.toJSON()));
    const div = document.createElement('div'); div.appendChild(DOMSerializer.fromSchema(ed.schema).serializeFragment(slice.content));
    if (o.appendTo && o.appendTo(id === '__new' ? null : id, nodes, div.innerHTML, pkMode === 'move') !== false && pkMode === 'move') ed.chain().focus().deleteSelection().run();
  });

  // ---------- меню по правой кнопке ----------
  const ctx = $('.nb-ctx'), ctxbg = $('.nb-ctxbg');
  const mi = (c, t, k = '') => `<button type="button" data-c="${c}" role="menuitem">${t}${k ? `<kbd>${k}</kbd>` : ''}</button>`;
  function openCtx(x, y, sheet) {
    sheet = sheet || mq.matches; const sel = !ed.state.selection.empty, inT = ed.isActive('table');
    ctx.innerHTML = (sel ? `<p>Текст</p><div class="nb-ctxr">${mi('b', '<b>Ж</b>', 'Ctrl+B')}${mi('i', '<i>К</i>', 'Ctrl+I')}${mi('u', '<u>Ч</u>')}${mi('s', '<s>З</s>')}${mi('sp', '▒')}${HL.map(([c, n]) => `<button type="button" data-c="hl:${c}" class="nb-hlc" style="--hl:${c}" aria-label="Маркер: ${n}"></button>`).join('')}</div>${mi('link', px('link') + ' Ссылка', 'Ctrl+K')}${mi('nlink', px('note2') + ' Ссылка на заметку')}${o.appendTo ? mi('copyto', px('dup') + ' Скопировать в заметку…') + mi('moveto', px('open') + ' Перенести в заметку…') : ''}<hr>` : '')
      + `<p>Блок</p>${mi('h0', 'Обычный текст')}${mi('h1', 'Заголовок 1')}${mi('h2', 'Заголовок 2')}${mi('h3', 'Заголовок 3')}${mi('ul', px('list') + ' Список')}${mi('ol', px('olist') + ' Нумерованный')}${mi('task', px('check') + ' Чек-лист')}${mi('quote', px('quote') + ' Цитата')}`
      + (inT ? `<hr><p>Таблица</p>${mi('row+', '+ строка')}${mi('col+', '+ столбец')}${mi('sum', 'Σ Итог')}${mi('chart', px('chart') + ' Диаграмма из таблицы')}` : '')
      + `<hr><p>Вставить</p>${Object.entries(CALLOUTS).map(([k, [ic, t]]) => mi('co:' + k, `${px(ic)} ${t}`)).join('')}${mi('det', px('det') + ' Раскрывающийся блок')}${mi('tbl', px('table') + ' Таблица')}${mi('cb', px('code') + ' Код')}${mi('hr', px('hr') + ' Разделитель')}${mi('img', px('image') + ' Фото')}${mi('gal', px('gal') + ' Коллаж')}${o.siteImport ? mi('site', px('down') + ' С сайта: конспект или файл') : ''}`
      + (sheet ? `<hr><p>Скачать</p>${mi('pdf', FMT('PDF', 'pdf') + ' PDF')}${mi('docx', FMT('DOC', 'doc') + ' Word')}${mi('md', FMT('MD', 'md') + ' Markdown')}` : '');
    ctx.classList.toggle('sheet', !!sheet); ctxbg.hidden = !sheet; ctx.hidden = false;
    if (sheet) { ctx.style.left = ''; ctx.style.top = ''; ctx.scrollTop = 0; return; }
    const r = box.getBoundingClientRect(), w = ctx.offsetWidth, h = ctx.offsetHeight;
    ctx.style.left = Math.max(4, Math.min(x - r.left, r.width - w - 4)) + 'px';
    ctx.style.top = Math.max(4, Math.min(y - r.top, window.innerHeight - r.top - h - 8)) + 'px';
  }
  $('.nb-ed').addEventListener('contextmenu', e => {
    if (readOnly || mq.matches || e.ctrlKey || e.metaKey || e.target.closest('.nb-ch input')) return;
    e.preventDefault(); const p = ed.view.posAtCoords({ left: e.clientX, top: e.clientY }), { from, to } = ed.state.selection;
    if (p && (from === to || p.pos < from || p.pos > to)) ed.commands.setTextSelection(p.pos);
    openCtx(e.clientX, e.clientY);
  });
  ctx.addEventListener('mousedown', e => e.preventDefault());
  const ctxHide = () => { ctx.hidden = true; ctxbg.hidden = true; };
  ctx.addEventListener('click', e => { if (e.target.closest('button[data-c]')) setTimeout(ctxHide, 0); });
  ctxbg.addEventListener('click', ctxHide);
  const onKey = e => { if (e.key === 'Escape') ctxHide(); };
  document.addEventListener('keydown', onKey);

  // ---------- таблицы: итог и диаграмма ----------
  const curTable = () => { const $f = ed.state.selection.$from; for (let d = $f.depth; d > 0; d--) if ($f.node(d).type.name === 'table') return { node: $f.node(d), pos: $f.before(d) }; return null; };
  function tableSum() {
    // одна служебная строка «Итого»: старые итоги не входят в сумму и заменяются новой строкой
    const t = curTable(); if (!t) return; const all = []; t.node.forEach(r => all.push(r));
    const isTot = r => TOTAL_RE.test((r.firstChild ? r.firstChild.textContent : '').trim()), rows = [all[0], ...all.slice(1).filter(r => !isTot(r))], cols = rows[0].childCount, sums = [];
    for (let c = 1; c < cols; c++) { let s = 0, any = false; rows.slice(1).forEach(r => { const v = c < r.childCount ? num(r.child(c).textContent) : null; if (v !== null) { s += v; any = true; } }); sums.push(any ? fmtNum(s) : ''); }
    const S = ed.schema, bold = [S.marks.bold.create()];
    const row = S.nodes.tableRow.create(null, [S.nodes.tableCell.create(null, S.nodes.paragraph.create(null, S.text('Итого', bold))), ...sums.map(v => S.nodes.tableCell.create(null, v ? S.nodes.paragraph.create(null, S.text(v, bold)) : S.nodes.paragraph.create()))]);
    ed.view.dispatch(ed.state.tr.replaceWith(t.pos, t.pos + t.node.nodeSize, t.node.type.create(t.node.attrs, [...rows, row]))); ed.commands.focus();
  }
  function tableChart() {
    const t = curTable(); if (!t) return; const d = tableData(t.node);
    if (!d) { alert('В таблице нет чисел. Первая строка — названия, первый столбец — подписи, дальше числа.'); return; }
    ed.chain().insertContentAt(t.pos + t.node.nodeSize, { type: 'chart', attrs: { kind: 'bar', title: '', data: d } }).focus().run();
  }

  // ---------- экран телефона: клавиатура не перекрывает панель ----------
  const vv = () => { const v = window.visualViewport; if (!v) return; box.style.setProperty('--nb-kb', Math.max(0, window.innerHeight - v.height - v.offsetTop) + 'px'); };
  // телефон: панель видна, пока пишешь; строка с курсором не прячется под ней
  const see = () => { if (!mq.matches || !ed.isFocused) return; try { const v = window.visualViewport, bot = (v ? v.offsetTop + v.height : innerHeight) - 66, c = ed.view.coordsAtPos(ed.state.selection.head); if (c.bottom > bot) window.scrollBy(0, c.bottom - bot + 8); } catch {} };
  ed.on('focus', () => { box.classList.add('mn-on'); setTimeout(see, 350); }); ed.on('blur', () => setTimeout(() => { if (!ed.isDestroyed && !ed.isFocused) box.classList.remove('mn-on'); }, 60)); ed.on('selectionUpdate', () => requestAnimationFrame(see)); ed.on('update', () => requestAnimationFrame(see));
  $('.mn-tb').addEventListener('mousedown', e => e.preventDefault());
  $('[data-mnkb]').addEventListener('click', () => ed.commands.blur());
  $('[data-mnins]').addEventListener('click', () => { ed.commands.blur(); if (!o.sheet) return; const sh = o.sheet(`<div class="mn-ins">${slashItems(o).map(it => it.sep ? `<p>${esc(it.sep)}</p>` : `<button type="button" data-mi="${it.c}"><span>${it.icon}</span>${esc(it.title)}</button>`).join('')}</div>`); sh.addEventListener('click', e => { const b = e.target.closest('[data-mi]'); if (!b) return; const c = b.dataset.mi; sh.close(); run(c); }); });
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', vv); window.visualViewport.addEventListener('scroll', vv); } vv();

  // ---------- подвал: слова, время чтения, чек-лист ----------
  const foot = $('.nb-foot');
  const counts = () => {
    const t = ed.state.doc.textContent, w = (t.match(/[\p{L}\p{N}]+/gu) || []).length; let done = 0, all = 0;
    ed.state.doc.descendants(n => { if (n.type.name === 'taskItem') { all++; if (n.attrs.checked) done++; } });
    foot.innerHTML = `${w} ${plural(w, 'слово', 'слова', 'слов')} · ${Math.max(1, Math.round(w / 180))} мин чтения${all ? ` · чек-лист: ${done} из ${all}` : ''}${readOnly ? ' · только просмотр' : '<span class="nb-hint"> · «/» — блок · «[[» — ссылка · «#» — тег</span>'}`;
  };
  let ct = 0; ed.on('update', () => { clearTimeout(ct); ct = setTimeout(counts, 250); }); counts();

  function printDoc() {
    const w = window.open('', '_blank'); if (!w) return;
    const css = [...document.querySelectorAll('link[rel=stylesheet],style')].map(x => x.outerHTML).join('');
    w.document.write(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${esc(title() || 'Заметка')}</title>${css}<style>body{background:#fff;padding:24px}.nb-doc{max-width:760px;margin:0 auto}.nb-sp{background:none!important;color:inherit!important}.collaboration-carets__caret{display:none}</style></head><body><div class="nb-ed"><div class="nb-doc">${ed.getHTML()}</div></div></body></html>`);
    w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 400);
  }

  // ---------- состояние кнопок ----------
  function sync() {
    const hl = $('[data-hdl]'); if (hl) { const l = [1, 2, 3].find(x => ed.isActive('heading', { level: x })); hl.textContent = l ? 'Заголовок ' + l : 'Текст'; }
    const tt = $('.nb-ttools'); if (tt) tt.hidden = readOnly || !ed.isActive('table');
    box.querySelectorAll('button[data-c]').forEach(b => {
      const c = b.dataset.c; let on = false;
      if (ACTIVE[c]) on = ed.isActive(ACTIVE[c]); else if (/^h[123]$/.test(c)) on = ed.isActive('heading', { level: +c[1] });
      if (c.startsWith('co:')) on = ed.isActive('callout', { kind: c.slice(3) });
      if (c.startsWith('hl:')) on = ed.isActive('highlight', { color: c.slice(3) });
      b.classList.toggle('on', on);
      if (c === 'undo') b.disabled = readOnly || !ed.can().undo(); if (c === 'redo') b.disabled = readOnly || !ed.can().redo();
    });
  }
  sync();

  // кто ещё в документе (совместная правка)
  const who = $('.nb-who');
  const drawWho = () => {
    if (!collab || !collab.provider) return; const st = collab.provider.awareness.getStates(), me = collab.ydoc.clientID, seen = new Set(), list = [];
    st.forEach((s, id) => { if (id === me || !s.user || (collab.user && collab.user.login && s.user.login === collab.user.login)) return; const k = s.user.login || s.user.name; if (seen.has(k)) return; seen.add(k); list.push(s.user); });
    who.hidden = !list.length;
    who.innerHTML = list.slice(0, 5).map(u => `<i style="--c:${esc(u.color)}" title="${esc(u.name)} — сейчас в документе">${esc((u.name || '?').slice(0, 1).toUpperCase())}</i>`).join('') + (list.length > 5 ? `<b>+${list.length - 5}</b>` : '');
    o.onPeople && o.onPeople(list);
  };
  if (collab && collab.provider) { collab.provider.awareness.on('change', drawWho); drawWho(); }

  const api = {
    editor: ed, run, headings, title, insertImages, insertMd,
    setDoc: d => ed.commands.setContent(d, { emitUpdate: false }),
    setReadOnly: ro => { ed.setEditable(!ro); box.classList.toggle('nb-ro', !!ro); sync(); counts(); },
    focusPos: p => { ed.chain().focus().setTextSelection(p + 1).run(); const n = ed.view.domAtPos(p + 1).node; (n.nodeType === 1 ? n : n.parentElement).scrollIntoView({ block: 'center', behavior: 'smooth' }); },
    toMd: () => toMd(ed.getJSON(), { title: o.refTitle, img: o.mdImg }),
    getJSON: () => ed.getJSON(), getHTML: () => ed.getHTML(),
    destroy: () => {
      document.removeEventListener('mousedown', onDocDown); document.removeEventListener('keydown', onKey);
      if (window.visualViewport) { window.visualViewport.removeEventListener('resize', vv); window.visualViewport.removeEventListener('scroll', vv); }
      if (collab && collab.provider) collab.provider.awareness.off('change', drawWho);
      ed.destroy(); box.classList.remove('nb-root', 'nb-ro');
    },
  };
  return api;
}
export { chartSvg, toMd, mdToHtml };
