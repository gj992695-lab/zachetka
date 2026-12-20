import { exportPdf, exportDocx, exportZip } from './export.js';
window.LatNBX = { exportPdf, exportDocx, exportZip };
window.dispatchEvent(new Event('latnbx-ready'));
