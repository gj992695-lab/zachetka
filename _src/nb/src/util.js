// Общие мелочи блокнота
export const esc = t => String(t ?? '').replace(/[&<>"]/g, e => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[e]);
export const num = t => { const e = parseFloat(String(t).replace(/\s/g, '').replace(',', '.').replace(/[^0-9.\-]/g, '')); return isFinite(e) ? e : null; };
export const fmtNum = t => Math.abs(t) >= 1e3 ? Math.round(t).toLocaleString('ru-RU') : String(Math.round(t * 100) / 100).replace('.', ',');
export const plural = (t, one, few, many) => { t = Math.abs(t) % 100; const o = t % 10; return t > 10 && t < 20 ? many : o > 1 && o < 5 ? few : o === 1 ? one : many; };
export const PALETTE = ['#EF7E44', '#4FA3D6', '#3BA55C', '#C99A1E', '#7C5CC4', '#D24E8C', '#527874', '#A84D55'];
export const HL = [['#FFE7A3', 'жёлтый'], ['#C9F0C2', 'зелёный'], ['#CFE3FF', 'голубой'], ['#FAD1E3', 'розовый']];
export const CALLOUTS = { def: ['note2', 'Определение'], imp: ['warn', 'Важно'], ex: ['bulb', 'Пример'], q: ['help', 'Вопрос'] };
export const safeName = t => String(t || 'Заметка').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Заметка';
export function download(name, data, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
// фото: уменьшаем до 1600px и сжимаем в webp (jpeg, если браузер не умеет webp)
export async function shrink(file, max = 1600, q = 0.82) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new window.Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    let d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', q);
    return d;
  } finally { URL.revokeObjectURL(url); }
}
// текст документа TipTap (для поиска и счётчиков)
export function docText(d, cap = 1e9) {
  let t = ''; const w = n => { if (!n || t.length > cap) return; if (n.text) t += n.text + ' '; if (n.type === 'paragraph' || n.type === 'heading') t += ' '; (n.content || []).forEach(w); };
  if (d && typeof d === 'object') w(d); return t.replace(/\s+/g, ' ').trim();
}
// #теги в тексте: буквы, цифры, _, -, / (вложенные теги как в Obsidian)
export const TAG_RE = /(^|[\s(«"„])#([\p{L}\p{N}_][\p{L}\p{N}_\-/]{0,40})/gu;
export function docTags(d) { const s = new Set(); const t = docText(d); for (const m of t.matchAll(TAG_RE)) s.add(m[2].toLowerCase()); return [...s]; }
// ссылки из документа на другие заметки: href вида /account?tab=nb&n=ID или /doc/ID
export function noteRef(href) {
  if (!href) return null; let m = /[?&]n=([\w-]+)/.exec(href); if (m && /tab=nb/.test(href)) return m[1];
  m = /^\/doc\/([\w-]+)/.exec(href); return m ? 'doc:' + m[1] : null;
}
export function docLinks(d) {
  const s = new Set(); const w = n => { if (!n) return; (n.marks || []).forEach(m => { if (m.type === 'link') { const r = noteRef(m.attrs && m.attrs.href); if (r) s.add(r); } }); (n.content || []).forEach(w); };
  w(d); return [...s];
}
export const debounce = (f, ms) => { let t; const g = (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; g.flush = (...a) => { clearTimeout(t); f(...a); }; g.cancel = () => clearTimeout(t); return g; };
