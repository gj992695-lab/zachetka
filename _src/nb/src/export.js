// Тяжёлый экспорт (грузится только по нажатию): PDF с нормальным текстом и шрифтом Jost, Word .docx, архив .md
import pdfMake from 'pdfmake/build/pdfmake';
import * as D from 'docx';
import { zipSync, strToU8 } from 'fflate';
import jR from '@expo-google-fonts/jost/400Regular/Jost_400Regular.ttf';
import jI from '@expo-google-fonts/jost/400Regular_Italic/Jost_400Regular_Italic.ttf';
import jB from '@expo-google-fonts/jost/600SemiBold/Jost_600SemiBold.ttf';
import jBI from '@expo-google-fonts/jost/600SemiBold_Italic/Jost_600SemiBold_Italic.ttf';
import { chartSvg } from './ext.js';
import { CALLOUTS, download, safeName } from './util.js';

const SITE = 'https://latisha.ru';
const absUrl = h => !h ? '' : /^https?:|^mailto:/.test(h) ? h : h.startsWith('/') ? SITE + h : 'https://' + h;
const CO_FILL = { def: '#EAF2FB', imp: '#FDECEC', ex: '#FFF6DD', q: '#F1ECFB' }, CO_LINE = { def: '#4FA3D6', imp: '#D24E4E', ex: '#C99A1E', q: '#7C5CC4' };
const HL_DOCX = { '#FFE7A3': 'yellow', '#C9F0C2': 'green', '#CFE3FF': 'cyan', '#FAD1E3': 'magenta' };

// картинка → PNG/JPEG (Word и PDF не понимают webp), с размерами
const imgCache = new Map();
async function rasterImg(src, max = 1400) {
  if (imgCache.has(src)) return imgCache.get(src);
  const p = (async () => {
    const im = await new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', 0.9); return { url, w: c.width, h: c.height, bytes: Uint8Array.from(atob(url.split(',')[1]), x => x.charCodeAt(0)) };
  })();
  imgCache.set(src, p); return p;
}
async function chartPng(attrs) {
  const svg = chartSvg(attrs.kind, attrs.data, attrs.title); if (!svg.startsWith('<svg')) return null;
  const s = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" font-family="Arial, sans-serif" font-size="12" ').replace(/class="gl"/g, 'stroke="#E9DED7"').replace(/class="ax"/g, 'stroke="#9B8E86"');
  return rasterImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s), 1280).catch(() => null);
}
const txt = n => (n.content || []).map(x => x.text || (x.content ? txt(x) : '')).join('');
async function preload(doc) {
  const jobs = [];
  const w = n => { if (!n) return; if (n.type === 'image' && n.attrs.src) jobs.push(rasterImg(n.attrs.src).catch(() => null)); if (n.type === 'gallery') (n.attrs.images || []).forEach(s => jobs.push(rasterImg(s).catch(() => null))); if (n.type === 'chart') jobs.push(chartPng(n.attrs).then(r => { n._png = r; })); (n.content || []).forEach(w); };
  w(doc); await Promise.all(jobs);
}

// ================= PDF =================
let pdfReady = false;
function pdfInit() {
  if (pdfReady) return; pdfReady = true;
  pdfMake.vfs = { 'J-R.ttf': jR, 'J-I.ttf': jI, 'J-B.ttf': jB, 'J-BI.ttf': jBI };
  if (pdfMake.addVirtualFileSystem) pdfMake.addVirtualFileSystem(pdfMake.vfs);
  pdfMake.fonts = { Jost: { normal: 'J-R.ttf', bold: 'J-B.ttf', italics: 'J-I.ttf', bolditalics: 'J-BI.ttf' } };
}
async function pdfInline(arr) {
  const out = [];
  for (const n of arr || []) {
    if (n.type === 'hardBreak') { out.push({ text: '\n' }); continue; }
    if (n.type === 'image') { continue; }
    const ms = (n.marks || []).map(m => m.type), t = { text: n.text || '' };
    if (ms.includes('bold')) t.bold = true; if (ms.includes('italic')) t.italics = true;
    const dec = []; if (ms.includes('underline')) dec.push('underline'); if (ms.includes('strike')) dec.push('lineThrough'); if (dec.length) t.decoration = dec.length === 1 ? dec[0] : dec;
    const hl = (n.marks || []).find(m => m.type === 'highlight'); if (hl) t.background = (hl.attrs && hl.attrs.color) || '#FFE7A3';
    if (ms.includes('code')) { t.background = '#F1ECE8'; t.color = '#8A3B12'; }
    if (ms.includes('spoiler')) t.background = '#E9E2DC';
    const l = (n.marks || []).find(m => m.type === 'link'); if (l) { t.link = absUrl(l.attrs.href); t.color = '#B84E1A'; t.decoration = 'underline'; }
    out.push(t);
  }
  return out.length ? out : [{ text: '' }];
}
const box = (inner, fill, line) => ({ table: { widths: ['*'], body: [[{ stack: inner, fillColor: fill, margin: [10, 6, 10, 6] }]] }, layout: { hLineWidth: () => 0, vLineWidth: i => i === 0 ? 3 : 0, vLineColor: () => line, paddingLeft: () => 0, paddingRight: () => 0 }, margin: [0, 4, 0, 8] });
const checkbox = on => ({ canvas: [{ type: 'rect', x: 0, y: 3, w: 9, h: 9, r: 2, lineColor: on ? '#B84E1A' : '#9B8E86', lineWidth: 1, ...(on ? { color: '#B84E1A' } : {}) }, ...(on ? [{ type: 'polyline', lineWidth: 1.4, lineColor: '#fff', points: [{ x: 2, y: 7.5 }, { x: 4, y: 9.6 }, { x: 7.4, y: 5 }] }] : [])], width: 14 });
async function pdfBlock(n) {
  const c = n.content || [];
  switch (n.type) {
    case 'heading': return { text: await pdfInline(c), style: 'h' + n.attrs.level };
    case 'paragraph': return { text: await pdfInline(c), margin: [0, 0, 0, 6] };
    case 'bulletList': return { ul: await Promise.all(c.map(li => pdfLi(li))), margin: [0, 0, 0, 6] };
    case 'orderedList': return { ol: await Promise.all(c.map(li => pdfLi(li))), start: n.attrs.start || 1, margin: [0, 0, 0, 6] };
    case 'taskList': return { stack: await Promise.all(c.map(async li => { const [f, ...r] = li.content || []; return { stack: [{ columns: [checkbox(li.attrs.checked), { text: f ? await pdfInline(f.content) : '', decoration: li.attrs.checked ? 'lineThrough' : undefined, color: li.attrs.checked ? '#8a7d76' : undefined }], columnGap: 4 }, ...(await Promise.all(r.map(pdfBlock))).map(x => ({ ...x, margin: [18, 0, 0, 0] }))], margin: [0, 0, 0, 3] }; })), margin: [0, 0, 0, 6] };
    case 'blockquote': return box(await Promise.all(c.map(pdfBlock)), '#F8F4F1', '#C7B9B0');
    case 'callout': { const k = n.attrs.kind, [ic, lab] = CALLOUTS[k] || CALLOUTS.def; return box([{ text: lab, bold: true, color: CO_LINE[k] || '#4FA3D6', margin: [0, 0, 0, 3] }, ...(await Promise.all(c.map(pdfBlock)))], CO_FILL[k] || '#EAF2FB', CO_LINE[k] || '#4FA3D6'); }
    case 'codeBlock': return box([{ text: txt(n), fontSize: 9.5, color: '#3c3c40', preserveLeadingSpaces: true }], '#F4F1EE', '#D8CFC8');
    case 'horizontalRule': return { canvas: [{ type: 'line', x1: 0, y1: 4, x2: 495, y2: 4, lineWidth: 0.8, lineColor: '#D8CFC8' }], margin: [0, 6, 0, 10] };
    case 'image': { const r = await rasterImg(n.attrs.src).catch(() => null); return r ? { image: r.url, width: Math.min(495, r.w * 0.6), margin: [0, 4, 0, 8] } : null; }
    case 'gallery': { const rs = (await Promise.all((n.attrs.images || []).map(s => rasterImg(s).catch(() => null)))).filter(Boolean); if (!rs.length) return null; const cols = Math.min(3, rs.length), w = (495 - (cols - 1) * 8) / cols; const rows = []; for (let i = 0; i < rs.length; i += cols) rows.push({ columns: rs.slice(i, i + cols).map(r => ({ image: r.url, width: w })), columnGap: 8, margin: [0, 0, 0, 8] }); return { stack: rows }; }
    case 'chart': { const r = n._png || await chartPng(n.attrs); return r ? { stack: [n.attrs.title ? { text: n.attrs.title, bold: true, margin: [0, 0, 0, 4] } : '', { image: r.url, width: 460 }], margin: [0, 4, 0, 8] } : null; }
    case 'details': { const s = c.find(x => x.type === 'detailsSummary'), b = c.find(x => x.type === 'detailsContent'); return { stack: [{ columns: [{ canvas: [{ type: 'polyline', closePath: true, color: '#B84E1A', points: [{ x: 1, y: 4 }, { x: 8, y: 8 }, { x: 1, y: 12 }] }], width: 12 }, { text: s ? await pdfInline(s.content) : '', bold: true }] }, { stack: await Promise.all(((b && b.content) || []).map(pdfBlock)), margin: [12, 3, 0, 0] }], margin: [0, 2, 0, 8] }; }
    case 'table': {
      const rows = await Promise.all(c.map(async (r, ri) => Promise.all((r.content || []).map(async cell => ({ stack: await Promise.all((cell.content || []).map(pdfBlock)), fillColor: ri === 0 || cell.type === 'tableHeader' ? '#F6EDE7' : null, bold: ri === 0 })))));
      const cols = Math.max(...rows.map(r => r.length)); rows.forEach(r => { while (r.length < cols) r.push(''); });
      return { table: { headerRows: 1, widths: Array(cols).fill('*'), body: rows }, layout: { hLineColor: () => '#E2D7CF', vLineColor: () => '#E2D7CF', hLineWidth: () => 0.7, vLineWidth: () => 0.7, paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 4, paddingBottom: () => 2 }, margin: [0, 2, 0, 10] };
    }
    default: return c.length ? { stack: await Promise.all(c.map(pdfBlock)) } : null;
  }
}
async function pdfLi(li) { const st = (await Promise.all((li.content || []).map(pdfBlock))).filter(Boolean).map(x => ({ ...x, margin: [0, 0, 0, 2] })); return st.length === 1 ? st[0] : { stack: st }; }
export async function exportPdf(doc, name) {
  pdfInit(); await preload(doc);
  const content = (await Promise.all((doc.content || []).map(pdfBlock))).filter(Boolean);
  const dd = {
    info: { title: name, creator: 'latisha.ru' }, pageSize: 'A4', pageMargins: [50, 50, 50, 56], content,
    defaultStyle: { font: 'Jost', fontSize: 11, lineHeight: 1.3, color: '#313135' },
    styles: { h1: { fontSize: 22, bold: true, margin: [0, 0, 0, 10] }, h2: { fontSize: 16, bold: true, margin: [0, 12, 0, 6] }, h3: { fontSize: 13, bold: true, margin: [0, 10, 0, 4] } },
    footer: (cur, tot) => ({ text: `${name} · ${cur} из ${tot}`, alignment: 'center', fontSize: 8, color: '#9B8E86', margin: [0, 20, 0, 0] }),
  };
  const fn = safeName(name) + '.pdf';
  const p = pdfMake.createPdf(dd);
  if (p.getBlob) { const b = await new Promise((ok, no) => { try { const r = p.getBlob(ok); if (r && r.then) r.then(ok, no); } catch (e) { no(e); } }); download(fn, b, 'application/pdf'); }
  else await p.download(fn);
}

// ================= Word =================
let INST = 0;
async function dxRuns(arr, extra = {}) {
  const out = [];
  for (const n of arr || []) {
    if (n.type === 'hardBreak') { out.push(new D.TextRun({ break: 1 })); continue; }
    if (n.type === 'image') continue;
    const ms = (n.marks || []).map(m => m.type), hl = (n.marks || []).find(m => m.type === 'highlight');
    const o = { text: n.text || '', bold: ms.includes('bold') || extra.bold, italics: ms.includes('italic'), strike: ms.includes('strike'), ...(ms.includes('underline') ? { underline: {} } : {}), ...(extra.color ? { color: extra.color } : {}) };
    if (hl) o.highlight = HL_DOCX[(hl.attrs && hl.attrs.color) || '#FFE7A3'] || 'yellow';
    if (ms.includes('code')) { o.font = 'Consolas'; o.shading = { fill: 'F1ECE8', type: D.ShadingType.CLEAR, color: 'auto' }; }
    if (ms.includes('spoiler')) o.shading = { fill: 'E9E2DC', type: D.ShadingType.CLEAR, color: 'auto' };
    const l = (n.marks || []).find(m => m.type === 'link');
    if (l) out.push(new D.ExternalHyperlink({ link: absUrl(l.attrs.href), children: [new D.TextRun({ ...o, style: 'Hyperlink' })] }));
    else out.push(new D.TextRun(o));
  }
  return out;
}
async function dxImage(src, maxW = 600) {
  const r = await rasterImg(src).catch(() => null); if (!r) return null; const w = Math.min(maxW, r.w), h = Math.round(r.h * w / r.w);
  return new D.ImageRun({ type: 'jpg', data: r.bytes, transformation: { width: w, height: h } });
}
async function dxBlock(n, ctx = {}) {
  const c = n.content || [], ind = ctx.indent || 0, P = (o) => new D.Paragraph({ ...o, ...(ind ? { indent: { left: ind } } : {}), ...(ctx.shade ? { shading: { type: D.ShadingType.CLEAR, color: 'auto', fill: ctx.shade }, border: { left: { style: D.BorderStyle.SINGLE, size: 18, color: ctx.line, space: 8 } } } : {}) });
  switch (n.type) {
    case 'heading': return [new D.Paragraph({ heading: [D.HeadingLevel.HEADING_1, D.HeadingLevel.HEADING_2, D.HeadingLevel.HEADING_3][n.attrs.level - 1], children: await dxRuns(c) })];
    case 'paragraph': return [P({ children: await dxRuns(c), spacing: { after: 120 } })];
    case 'bulletList': case 'orderedList': {
      const out = []; const ref = n.type === 'bulletList' ? 'nb-ul' : 'nb-ol', lvl = ctx.level || 0, inst = n.type === 'orderedList' ? ++INST : 0;
      for (const li of c) { const [f, ...r] = li.content || []; out.push(new D.Paragraph({ numbering: { reference: ref, level: Math.min(lvl, 5), ...(inst ? { instance: inst } : {}) }, children: f ? await dxRuns(f.content) : [] })); for (const x of r) out.push(...await dxBlock(x, { ...ctx, level: lvl + 1 })); }
      return out;
    }
    case 'taskList': { const out = []; for (const li of c) { const [f, ...r] = li.content || []; out.push(P({ children: [new D.TextRun({ text: li.attrs.checked ? '☑  ' : '☐  ', font: 'Segoe UI Symbol' }), ...(f ? await dxRuns(f.content) : [])], spacing: { after: 60 } })); for (const x of r) out.push(...await dxBlock(x, { ...ctx, indent: ind + 360 })); } return out; }
    case 'blockquote': { const out = []; for (const x of c) out.push(...await dxBlock(x, { ...ctx, shade: 'F8F4F1', line: 'C7B9B0' })); return out; }
    case 'callout': { const k = n.attrs.kind, [, lab] = CALLOUTS[k] || CALLOUTS.def, sh = (CO_FILL[k] || '#EAF2FB').slice(1), ln = (CO_LINE[k] || '#4FA3D6').slice(1); const out = [new D.Paragraph({ children: [new D.TextRun({ text: lab, bold: true, color: ln })], shading: { type: D.ShadingType.CLEAR, color: 'auto', fill: sh }, border: { left: { style: D.BorderStyle.SINGLE, size: 18, color: ln, space: 8 } } })]; for (const x of c) out.push(...await dxBlock(x, { ...ctx, shade: sh, line: ln })); return out; }
    case 'codeBlock': return txt(n).split('\n').map(l => new D.Paragraph({ children: [new D.TextRun({ text: l || ' ', font: 'Consolas', size: 19 })], shading: { type: D.ShadingType.CLEAR, color: 'auto', fill: 'F4F1EE' }, spacing: { after: 0 } }));
    case 'horizontalRule': return [new D.Paragraph({ border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: 'D8CFC8', space: 1 } }, spacing: { after: 200 } })];
    case 'image': { const im = await dxImage(n.attrs.src); return im ? [new D.Paragraph({ children: [im], spacing: { after: 160 } })] : []; }
    case 'gallery': { const ims = (await Promise.all((n.attrs.images || []).map(s => dxImage(s, 290)))).filter(Boolean); return ims.length ? [new D.Paragraph({ children: ims.flatMap((im, i) => i ? [new D.TextRun('  '), im] : [im]), spacing: { after: 160 } })] : []; }
    case 'chart': { const r = n._png || await chartPng(n.attrs); if (!r) return []; const w = 560, h = Math.round(r.h * w / r.w); return [...(n.attrs.title ? [new D.Paragraph({ children: [new D.TextRun({ text: n.attrs.title, bold: true })] })] : []), new D.Paragraph({ children: [new D.ImageRun({ type: 'jpg', data: r.bytes, transformation: { width: w, height: h } })], spacing: { after: 160 } })]; }
    case 'details': { const s = c.find(x => x.type === 'detailsSummary'), b = c.find(x => x.type === 'detailsContent'); const out = [P({ children: [new D.TextRun({ text: '▸ ', color: 'B84E1A' }), ...(s ? await dxRuns(s.content, { bold: true }) : [])] })]; for (const x of (b && b.content) || []) out.push(...await dxBlock(x, { ...ctx, indent: ind + 360 })); return out; }
    case 'table': {
      const rows = []; let cols = 0;
      for (const [ri, r] of c.entries()) { const cells = []; for (const cell of r.content || []) { const kids = []; for (const x of cell.content || []) kids.push(...await dxBlock(x, {})); cells.push(new D.TableCell({ children: kids.length ? kids : [new D.Paragraph('')], ...(ri === 0 || cell.type === 'tableHeader' ? { shading: { fill: 'F6EDE7', type: D.ShadingType.CLEAR, color: 'auto' } } : {}), margins: { top: 60, bottom: 60, left: 100, right: 100 } })); } cols = Math.max(cols, cells.length); rows.push(cells); }
      rows.forEach(r => { while (r.length < cols) r.push(new D.TableCell({ children: [new D.Paragraph('')] })); });
      return [new D.Table({ width: { size: 100, type: D.WidthType.PERCENTAGE }, rows: rows.map((r, i) => new D.TableRow({ children: r, tableHeader: i === 0 })) }), new D.Paragraph({ spacing: { after: 120 } })];
    }
    default: { const out = []; for (const x of c) out.push(...await dxBlock(x, ctx)); return out; }
  }
}
export async function exportDocx(doc, name) {
  await preload(doc);
  const kids = []; for (const n of doc.content || []) kids.push(...await dxBlock(n));
  const lvls = fmt => Array.from({ length: 6 }, (_, i) => ({ level: i, format: fmt(i), text: fmt(i) === D.LevelFormat.BULLET ? ['•', '◦', '▪'][i % 3] : `%${i + 1}.`, alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 400 + i * 360, hanging: 260 } } } }));
  const d = new D.Document({
    creator: 'latisha.ru', title: name,
    styles: { default: { document: { run: { font: 'Calibri', size: 23, color: '313135' }, paragraph: { spacing: { line: 300 } } }, heading1: { run: { size: 40, bold: true, color: '313135' }, paragraph: { spacing: { after: 200 } } }, heading2: { run: { size: 30, bold: true, color: '313135' }, paragraph: { spacing: { before: 240, after: 120 } } }, heading3: { run: { size: 26, bold: true, color: '313135' }, paragraph: { spacing: { before: 200, after: 100 } } } }, characterStyles: [{ id: 'Hyperlink', name: 'Hyperlink', run: { color: 'B84E1A', underline: { type: D.UnderlineType.SINGLE } } }] },
    numbering: { config: [{ reference: 'nb-ul', levels: lvls(() => D.LevelFormat.BULLET) }, { reference: 'nb-ol', levels: lvls(i => [D.LevelFormat.DECIMAL, D.LevelFormat.LOWER_LETTER, D.LevelFormat.LOWER_ROMAN][i % 3]) }] },
    sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } }, children: kids.length ? kids : [new D.Paragraph('')] }],
  });
  const blob = await D.Packer.toBlob(d);
  download(safeName(name) + '.docx', blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

// ================= архив всего блокнота =================
// files: [{path:'Папка/Заметка.md', text}] → zip
export function exportZip(files, name) {
  const used = new Set(), z = {};
  files.forEach(f => { let p = f.path, i = 2; while (used.has(p.toLowerCase())) p = f.path.replace(/(\.\w+)$/, ` (${i++})$1`); used.add(p.toLowerCase()); z[p] = typeof f.text === 'string' ? strToU8(f.text) : f.b64 ? Uint8Array.from(atob(f.b64), ch => ch.charCodeAt(0)) : f.text; });
  download(safeName(name) + '.zip', new Blob([zipSync(z, { level: 6 })], { type: 'application/zip' }));
}
