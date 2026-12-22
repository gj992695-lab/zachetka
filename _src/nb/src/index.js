// Блокнот latisha.ru: редактор, холсты, граф, совместная правка
import * as Y from 'yjs';
import { mount, chartSvg, toMd, mdToHtml } from './editor.js';
import { mountCanvas, mountBoard, hasColumns, canvasToY, yToCanvas, canvasTemplate, canvasFromDoc, canvasToMd, canvasText, toJsonCanvas, fromJsonCanvas, cleanHtml } from './canvas.js';
import { mountGraph } from './graph.js';
import { DocProvider, b64, unb64 } from './provider.js';
import { shrink, docText, docTags, docLinks, noteRef, download, safeName } from './util.js';

window.LatNB = {
  mount, shrink, toMd, mdToHtml, chartSvg,
  mountCanvas, mountBoard, hasColumns, canvasToY, yToCanvas, canvasTemplate, canvasFromDoc, canvasToMd, canvasText, toJsonCanvas, fromJsonCanvas, cleanHtml,
  mountGraph,
  Y, DocProvider, b64, unb64,
  docText, docTags, docLinks, noteRef, download, safeName,
  version: 3,
};
window.dispatchEvent(new Event('latnb-ready'));
