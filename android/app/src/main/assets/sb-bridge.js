// SelfBike-App: stellt der Webseite navigator.usb (WebUSB) und navigator.hid (WebHID) bereit,
// weil die Android-WebView beides nicht kann. Die eigentliche USB-Arbeit macht die App (UsbBridge.kt).
// Nur die Teile, die SelfBike nutzt. Läuft nur auf bike.selfcoder.de (Origin-Regel in MainActivity).
(function () {
  'use strict';
  if (window.__sbBridge || typeof SBNative === 'undefined') return;
  window.__sbBridge = true;

  // ---------- Nachrichten an die App ----------
  let nextId = 1;
  const waiting = new Map();
  function call(op, args) {
    return new Promise((resolve, reject) => {
      const id = nextId++;
      waiting.set(id, { resolve, reject });
      SBNative.postMessage(JSON.stringify(Object.assign({ id, op }, args || {})));
    });
  }
  const b64 = {
    enc(bytes) {
      let s = '';
      for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(s);
    },
    dec(str) {
      const s = atob(str || ''); const u = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      return u;
    },
  };
  const toBytes = (d) => (d instanceof Uint8Array ? d : ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : new Uint8Array(d || []));
  const domErr = (msg, name) => { try { return new DOMException(msg, name || 'NetworkError'); } catch (_) { const e = new Error(msg); e.name = name || 'NetworkError'; return e; } };

  // ---------- WebUSB ----------
  const usbDevices = new Map(); // key → USBDevice (immer dasselbe Objekt, damit === funktioniert)
  class SBUSBDevice {
    constructor(info) { this._k = info.key; this._set(info); this.opened = false; this.configuration = null; }
    _set(i) {
      this.vendorId = i.vendorId; this.productId = i.productId;
      this.productName = i.productName || ''; this.manufacturerName = i.manufacturerName || ''; this.serialNumber = i.serialNumber || '';
      this.configurations = (i.configurations || []).map((c) => ({ configurationValue: c }));
    }
    async open() { const r = await call('usb.open', { key: this._k }); this.opened = true; this.configuration = r && r.configuration ? { configurationValue: r.configuration } : null; }
    async close() { try { await call('usb.close', { key: this._k }); } finally { this.opened = false; } }
    async selectConfiguration(v) { await call('usb.selectConfiguration', { key: this._k, value: v }); this.configuration = { configurationValue: v }; }
    claimInterface(n) { return call('usb.claimInterface', { key: this._k, iface: n }); }
    releaseInterface(n) { return call('usb.releaseInterface', { key: this._k, iface: n }); }
    async controlTransferIn(setup, length) {
      const r = await call('usb.controlIn', { key: this._k, setup, length });
      const u = b64.dec(r.data); return { status: r.status || 'ok', data: new DataView(u.buffer) };
    }
    async controlTransferOut(setup, data) {
      const r = await call('usb.controlOut', { key: this._k, setup, data: b64.enc(toBytes(data)) });
      return { status: r.status || 'ok', bytesWritten: r.bytesWritten };
    }
    async transferIn(ep, length) {
      const r = await call('usb.transferIn', { key: this._k, ep, length });
      const u = b64.dec(r.data); return { status: r.status || 'ok', data: new DataView(u.buffer) };
    }
    async transferOut(ep, data) {
      const r = await call('usb.transferOut', { key: this._k, ep, data: b64.enc(toBytes(data)) });
      return { status: r.status || 'ok', bytesWritten: r.bytesWritten };
    }
    async reset() { return undefined; }
    async clearHalt() { return undefined; }
  }
  const usbFor = (info) => { let d = usbDevices.get(info.key); if (!d) { d = new SBUSBDevice(info); usbDevices.set(info.key, d); } else d._set(info); return d; };

  class SBUSB extends EventTarget {
    async requestDevice(opts) {
      const info = await call('usb.request', { filters: (opts && opts.filters) || [] });
      if (!info) throw domErr('Kein passendes Gerät ausgewählt.', 'NotFoundError');
      return usbFor(info);
    }
    async getDevices() { const list = await call('usb.getDevices', {}); return (list || []).map(usbFor); }
  }

  // ---------- WebHID ----------
  const hidDevices = new Map();
  class SBHIDDevice extends EventTarget {
    constructor(info) { super(); this._k = info.key; this._set(info); this.opened = false; this.oninputreport = null; }
    _set(i) { this.vendorId = i.vendorId; this.productId = i.productId; this.productName = i.productName || ''; this.collections = []; }
    async open() { await call('hid.open', { key: this._k }); this.opened = true; }
    async close() { try { await call('hid.close', { key: this._k }); } finally { this.opened = false; } }
    async forget() { return this.close(); }
    sendReport(reportId, data) { return call('hid.send', { key: this._k, reportId: reportId | 0, data: b64.enc(toBytes(data)) }).then(() => undefined); }
    sendFeatureReport() { return Promise.reject(domErr('Nicht unterstützt', 'NotSupportedError')); }
    receiveFeatureReport() { return Promise.reject(domErr('Nicht unterstützt', 'NotSupportedError')); }
  }
  const hidFor = (info) => { let d = hidDevices.get(info.key); if (!d) { d = new SBHIDDevice(info); hidDevices.set(info.key, d); } else d._set(info); return d; };

  class SBHID extends EventTarget {
    async requestDevice(opts) { const list = await call('hid.request', { filters: (opts && opts.filters) || [] }); return (list || []).map(hidFor); }
    async getDevices() { const list = await call('hid.getDevices', {}); return (list || []).map(hidFor); }
  }

  const usb = new SBUSB();
  const hid = new SBHID();
  try { Object.defineProperty(navigator, 'usb', { value: usb, configurable: true }); } catch (_) { /* egal */ }
  try { Object.defineProperty(navigator, 'hid', { value: hid, configurable: true }); } catch (_) { /* egal */ }

  // ---------- Antworten und Ereignisse von der App ----------
  SBNative.onmessage = (ev) => {
    let m; try { m = JSON.parse(ev.data); } catch (_) { return; }
    if (m.id) {
      const w = waiting.get(m.id); if (!w) return; waiting.delete(m.id);
      if (m.ok) w.resolve(m.result); else w.reject(domErr(m.error || 'USB-Fehler', m.errorName));
      return;
    }
    if (m.event === 'hid-input') {
      const d = hidDevices.get(m.key); if (!d) return;
      const u = b64.dec(m.data);
      const e = new Event('inputreport'); e.device = d; e.reportId = m.reportId | 0; e.data = new DataView(u.buffer);
      d.dispatchEvent(e); if (typeof d.oninputreport === 'function') d.oninputreport(e);
    } else if (m.event === 'disconnect') {
      const u = usbDevices.get(m.key);
      if (u) { u.opened = false; const e = new Event('disconnect'); e.device = u; usb.dispatchEvent(e); }
      const h = hidDevices.get(m.key);
      if (h) { h.opened = false; const e = new Event('disconnect'); e.device = h; hid.dispatchEvent(e); }
    } else if (m.event === 'toast') {
      try { console.info('[SelfBike-App] ' + m.text); } catch (_) { /* egal */ }
    }
  };

  // ---------- „Als PDF speichern" ----------
  // Die WebView kann window.print() nicht – die App schreibt das HTML direkt als echte PDF
  // nach Downloads/SelfBike (ohne Druckdialog), damit die Datei auch nach dem Abstecken da ist.
  function printDoc(doc) {
    const html = '<!doctype html>' + doc.documentElement.outerHTML;
    const name = (window.top && window.top.document && window.top.document.title) || doc.title || 'SelfBike';
    call('pdf', { html, name }).catch(() => {});
  }
  window.print = () => printDoc(document);
  // Bericht läuft in einem iframe (blob:) → auch dessen print() umleiten
  document.addEventListener('load', (e) => {
    const f = e.target;
    if (!f || f.tagName !== 'IFRAME') return;
    try { const w = f.contentWindow; const d = f.contentDocument; if (w && d) w.print = () => printDoc(d); } catch (_) { /* fremde Seite */ }
  }, true);

  // ---------- Downloads (Backup, Support-Paket, Protokoll, CSV) ----------
  // Die Seite gibt Blob-Links oft sofort nach dem Klick wieder frei (revokeObjectURL) →
  // Blobs beim Erzeugen merken, damit sie danach noch gespeichert werden können.
  const blobs = new Map();
  const origCreate = URL.createObjectURL;
  URL.createObjectURL = function (obj) {
    const u = origCreate.call(URL, obj);
    if (obj instanceof Blob) { blobs.set(u, obj); if (blobs.size > 20) blobs.delete(blobs.keys().next().value); }
    return u;
  };
  async function saveHref(href, name) {
    const blob = blobs.get(href) || await (await fetch(href)).blob();
    blobs.delete(href);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    await call('save', { name: name || 'SelfBike-Datei', mime: blob.type || 'application/octet-stream', data: b64.enc(bytes) });
  }
  function handleAnchor(a, ev) {
    if (!a || !a.hasAttribute('download')) return false;
    const href = a.href || '';
    if (!/^(blob:|data:)/.test(href)) return false;
    if (ev) ev.preventDefault();
    saveHref(href, a.getAttribute('download')).catch((e) => { try { alert('Speichern fehlgeschlagen: ' + e.message); } catch (_) { /* egal */ } });
    return true;
  }
  document.addEventListener('click', (ev) => { const a = ev.target && ev.target.closest ? ev.target.closest('a[download]') : null; handleAnchor(a, ev); }, true);
  const origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (handleAnchor(this, null)) return; return origClick.call(this); };
})();
