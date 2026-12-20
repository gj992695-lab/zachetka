// Совместная правка документа: Yjs + свой простой протокол поверх WebSocket.
// Если WebSocket не проходит (прокси, плохая сеть) — тот же обмен идёт обычными запросами раз в ~1,5 с.
import * as Y from 'yjs';
import { Awareness, encodeAwarenessUpdate, applyAwarenessUpdate, removeAwarenessStates } from 'y-protocols/awareness';

export const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
export const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const CACHE = id => 'latisha_ydoc_' + id;

export class DocProvider {
  // o: {api, ws, token, docId, share, user:{name,color,login}, onStatus(s), onRole(r), onMeta(m), onError(e)}
  constructor(ydoc, o) {
    this.doc = ydoc; this.o = o; this.awareness = new Awareness(ydoc);
    this.status = 'connecting'; this.synced = false; this.role = null; this.seq = 0; this.queue = []; this.awq = null;
    this.ws = null; this.poll = null; this.retry = 0; this.dead = false; this.useWs = !!o.ws && typeof WebSocket !== 'undefined';
    this.listeners = {};
    // кэш на устройстве: документ открывается мгновенно и переживает обрыв сети
    try { const c = localStorage.getItem(CACHE(o.docId)); if (c) { Y.applyUpdate(ydoc, unb64(c), 'cache'); this.cached = true; } } catch {}
    this._onUpdate = (u, origin) => {
      if (origin === this) return; this.queue.push(u); this._flushSoon(); this._cacheSoon();
    };
    ydoc.on('update', this._onUpdate);
    this._onAw = ({ added, updated, removed }, origin) => {
      if (origin !== 'local') return; this.awq = (this.awq || new Set()); [...added, ...updated, ...removed].forEach(x => this.awq.add(x)); this._awSoon();
    };
    this.awareness.on('update', this._onAw);
    if (o.user) this.awareness.setLocalStateField('user', o.user);
    this._vis = () => { if (!document.hidden && this.poll) this._pollNow(); if (!document.hidden && this.useWs && (!this.ws || this.ws.readyState > 1)) this._connect(); };
    document.addEventListener('visibilitychange', this._vis);
    this._unload = () => { try { removeAwarenessStates(this.awareness, [ydoc.clientID], 'local'); } catch {} this._cacheNow(); };
    window.addEventListener('beforeunload', this._unload);
    this._connect();
  }
  on(ev, f) { (this.listeners[ev] = this.listeners[ev] || []).push(f); }
  emit(ev, ...a) { (this.listeners[ev] || []).forEach(f => { try { f(...a); } catch (e) { console.error(e); } }); }
  setStatus(s) { if (this.status === s) return; this.status = s; this.emit('status', s); this.o.onStatus && this.o.onStatus(s); }
  _cacheSoon() { clearTimeout(this._ct); this._ct = setTimeout(() => this._cacheNow(), 800); }
  _cacheNow() { clearTimeout(this._ct); try { const u = Y.encodeStateAsUpdate(this.doc); if (u.length < 3e6) localStorage.setItem(CACHE(this.o.docId), b64(u)); } catch {} }
  _flushSoon() { if (this._ft) return; this._ft = setTimeout(() => { this._ft = 0; this._flush(); }, 40); }
  _awSoon() { if (this._at) return; this._at = setTimeout(() => { this._at = 0; this._sendAw(); }, 80); }
  _flush() {
    if (!this.queue.length || !this.synced) return;
    if (this.role === 'view') { this.queue = []; return; }
    const u = this.queue.length === 1 ? this.queue[0] : Y.mergeUpdates(this.queue);
    if (this.ws && this.ws.readyState === 1) { this.queue = []; this.ws.send(JSON.stringify({ t: 'u', u: b64(u) })); }
    else if (this.poll) this._pollNow();
  }
  _sendAw() {
    if (!this.awq || !this.synced) return; const ids = [...this.awq]; this.awq = null;
    const a = b64(encodeAwarenessUpdate(this.awareness, ids));
    if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ t: 'aw', a })); else this._awPending = a;
  }
  // ответ сервера при подключении: все изменения документа и кто сейчас внутри
  _init(m) {
    this.role = m.role; this.o.onRole && this.o.onRole(m.role); if (m.meta) this.o.onMeta && this.o.onMeta(m.meta);
    const server = new Y.Doc();
    (m.ups || []).forEach(u => { try { Y.applyUpdate(server, unb64(u)); } catch {} });
    const sv = Y.encodeStateVector(server);
    Y.applyUpdate(this.doc, Y.encodeStateAsUpdate(server), this);
    server.destroy();
    this.seq = m.seq || 0;
    (m.aw || []).forEach(a => { try { applyAwarenessUpdate(this.awareness, unb64(a), this); } catch {} });
    // всё, что было сделано без сети (или есть только в кэше устройства), отправляем на сервер
    const mine = Y.encodeStateAsUpdate(this.doc, sv);
    this.queue = mine.length > 2 && m.role !== 'view' ? [mine] : [];
    const first = !this.synced; this.synced = true;
    this.awq = new Set([this.doc.clientID]);
    this._flush(); this._sendAw(); this._cacheNow();
    if (first) this.emit('synced', { empty: !this.doc.share.size || this._isEmpty(), cached: this.cached });
  }
  _isEmpty() { try { const f = this.doc.getXmlFragment('default'); return f.length === 0; } catch { return true; } }
  _msg(m) {
    if (m.t === 'init') { this.retry = 0; this.setStatus('online'); this._init(m); }
    else if (m.t === 'u') { try { Y.applyUpdate(this.doc, unb64(m.u), this); } catch (e) { console.error(e); } if (m.seq) this.seq = m.seq; this._cacheSoon(); }
    else if (m.t === 'aw') { try { applyAwarenessUpdate(this.awareness, unb64(m.a), this); } catch {} }
    else if (m.t === 'gone') { try { removeAwarenessStates(this.awareness, [m.cid], this); } catch {} }
    else if (m.t === 'compact') { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ t: 'snap', n: m.n, s: b64(Y.encodeStateAsUpdate(this.doc)) })); }
    else if (m.t === 'meta') { this.o.onMeta && this.o.onMeta(m.meta); this.emit('meta', m.meta); }
    else if (m.t === 'role') { this.role = m.role; this.o.onRole && this.o.onRole(m.role); }
    else if (m.t === 'err') { this.dead = m.fatal; this.o.onError && this.o.onError(m.e, m.code); this.emit('error', m.e, m.code); if (m.fatal) this.destroy(true); }
  }
  _connect() {
    if (this.dead) return;
    if (!this.useWs) return this._startPoll();
    try { if (this.ws && this.ws.readyState <= 1) return; } catch {}
    this.setStatus(this.synced ? 'reconnecting' : 'connecting');
    let ws, opened = false;
    try { ws = new WebSocket(this.o.ws); } catch { this.useWs = false; return this._startPoll(); }
    this.ws = ws;
    const giveUp = setTimeout(() => { if (!opened) { try { ws.close(); } catch {} this._wsFail(); } }, 6000);
    ws.onopen = () => { opened = true; clearTimeout(giveUp); ws.send(JSON.stringify({ t: 'auth', tok: this.o.token || '', doc: this.o.docId, share: this.o.share || '', cid: this.doc.clientID })); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } this._msg(m); };
    ws.onclose = () => {
      clearTimeout(giveUp); if (this.ws !== ws) return; this.ws = null;
      if (this.dead) return; if (!opened) return this._wsFail();
      this.setStatus('reconnecting'); try { removeAwarenessStates(this.awareness, [...this.awareness.getStates().keys()].filter(k => k !== this.doc.clientID), this); } catch {}
      const d = Math.min(15000, 500 * Math.pow(1.7, this.retry++)); setTimeout(() => this._connect(), d);
    };
    ws.onerror = () => {};
    clearInterval(this._ping); this._ping = setInterval(() => { if (this.ws && this.ws.readyState === 1) this.ws.send('{"t":"p"}'); }, 25000);
  }
  _wsFail() { this.wsFails = (this.wsFails || 0) + 1; if (this.wsFails >= 2) { this.useWs = false; this._startPoll(); } else setTimeout(() => this._connect(), 800); }
  // запасной путь без WebSocket
  _startPoll() {
    if (this.poll || this.dead) return; this.poll = true; this.setStatus(this.synced ? 'reconnecting' : 'connecting');
    const loop = async () => { if (this.dead || !this.poll) return; await this._pollNow(); this._pt = setTimeout(loop, document.hidden ? 6000 : 1500); };
    loop();
  }
  async _pollNow() {
    if (this._polling) return this._polling;
    const run = async () => {
      const q = this.synced && this.role !== 'view' ? this.queue.splice(0) : [];
      const body = { cid: this.doc.clientID, since: this.synced ? this.seq : -1, share: this.o.share || '', ups: q.length ? [b64(q.length === 1 ? q[0] : Y.mergeUpdates(q))] : [], aw: this._awPending || (this.synced ? null : b64(encodeAwarenessUpdate(this.awareness, [this.doc.clientID]))) };
      this._awPending = null;
      try {
        const r = await this.o.api('/api/docs/' + encodeURIComponent(this.o.docId) + '/sync', body);
        if (!this.synced || r.reset) { this.setStatus('online'); this._init({ ...r, ups: r.ups }); }
        else { (r.ups || []).forEach(u => { try { Y.applyUpdate(this.doc, unb64(u), this); } catch {} }); this.seq = r.seq; if (r.role && r.role !== this.role) { this.role = r.role; this.o.onRole && this.o.onRole(r.role); } this.setStatus('online'); if ((r.ups || []).length) this._cacheSoon(); }
        const keep = new Set([this.doc.clientID]);
        (r.aw || []).forEach(a => { try { applyAwarenessUpdate(this.awareness, unb64(a), this); } catch {} });
        if (r.present) { const gone = [...this.awareness.getStates().keys()].filter(k => !keep.has(k) && !r.present.includes(k)); if (gone.length) removeAwarenessStates(this.awareness, gone, this); }
        if (r.meta) this.o.onMeta && this.o.onMeta(r.meta);
      } catch (e) {
        if (q.length) this.queue.unshift(...q);
        if (e && (e.status === 403 || e.status === 404)) { this.dead = true; this.o.onError && this.o.onError(e.message, e.status); return; }
        this.setStatus('offline');
      }
    };
    this._polling = run().finally(() => { this._polling = null; });
    return this._polling;
  }
  destroy(keepDead) {
    this.dead = true; clearInterval(this._ping); clearTimeout(this._pt); this.poll = false;
    try { removeAwarenessStates(this.awareness, [this.doc.clientID], 'local'); this._sendAw(); } catch {}
    this._cacheNow();
    try { this.ws && this.ws.close(); } catch {}
    this.doc.off('update', this._onUpdate); this.awareness.off('update', this._onAw);
    document.removeEventListener('visibilitychange', this._vis); window.removeEventListener('beforeunload', this._unload);
    this.awareness.destroy();
  }
}
