/* IST-004 · Statik sayfalarda (Ders Kitaplığı, Sınav Atölyesi, rehberler) otomatik şifreli eşitleme.
   Akademi → Ayarlar → «Otomatik eşitleme» bu cihazda bir kez açıldıysa IndexedDB «ab-esitle» içinde DIŞA AKTARILAMAYAN
   AES anahtarı + opak kimlik durur. Bu betik aynı anahtarla React notEsitle.ts'in akışını koşar:
   çek → birleştir (hiçbir şey silinmez) → bulut farklıysa gönder. Parola burada hiç yoktur.
   Eşitleme kapalıysa hiçbir şey yapmaz. React Akademi sayfasında koşmaz (orada notEsitle var). */
(function () {
  'use strict';
  var w = window;
  if (w.__abEsitle) return; w.__abEsitle = 1;
  if (document.querySelector('script[type="module"][src*="assets/index-"]')) return;
  if (!w.indexedDB || !w.crypto || !crypto.subtle || !w.fetch) return;
  var UC = 'https://atmosfer-not.yolhava-fb1907.workers.dev/not/';
  var DISLA = /anahtar|kilit|parola|sifre|şifre|oturum|token|^ab:esitle|^ab:son-yedek|^ab:foto:|^ab:kalem-|^ak-kalem-/i;
  var DURUM = 'ab:esitle-durum';
  var ZAMAN = ['t', 'ts', 'zaman', 'guncel', 'updated', 'updatedAt', 'at', 'tarih'];

  function b64(u) { var s = ''; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function b64c(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function kimlikOku() {
    return new Promise(function (ok) {
      var r; try { r = indexedDB.open('ab-esitle', 1); } catch (e) { return ok(null); }
      r.onupgradeneeded = function () { r.result.createObjectStore('k'); };
      r.onerror = function () { ok(null); };
      r.onsuccess = function () {
        try { var q = r.result.transaction('k', 'readonly').objectStore('k').get('k'); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }
        catch (e) { ok(null); }
      };
    });
  }
  function veri() {
    var o = {};
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (!k || DISLA.test(k)) continue; var v = localStorage.getItem(k); if (v != null) o[k] = v; }
    return o;
  }
  function nesne(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function zamanOf(o) {
    if (!nesne(o)) return undefined;
    for (var i = 0; i < ZAMAN.length; i++) { var v = o[ZAMAN[i]]; if (typeof v === 'number') return v; if (typeof v === 'string') { var p = Date.parse(v); if (!isNaN(p)) return p; } }
    return undefined;
  }
  function kimlik(o) { if (!nesne(o)) return undefined; var v = o.id != null ? o.id : o.kimlik; return typeof v === 'string' || typeof v === 'number' ? String(v) : undefined; }
  function yeniMi(a, b) { var x = zamanOf(a), y = zamanOf(b); return x !== undefined && y !== undefined && y > x; }
  // NotYedek.tsx birlestir ile birebir aynı kural
  function birlestir(yerel, yedek, yedekYeni) {
    if (Array.isArray(yerel) && Array.isArray(yedek)) {
      if (!yerel.concat(yedek).some(function (x) { return x && typeof x === 'object'; })) return JSON.stringify(yerel) === JSON.stringify(yedek) ? yerel : (yedekYeni ? yedek : yerel);
      var out = yerel.slice(), gor = new Set(out.map(function (x) { return JSON.stringify(x); })), yer = new Map();
      out.forEach(function (x, i) { var k = kimlik(x); if (k !== undefined) yer.set(k, i); });
      yedek.forEach(function (y) {
        var k = kimlik(y);
        if (k !== undefined && yer.has(k)) { var i = yer.get(k); out[i] = birlestir(out[i], y, yeniMi(out[i], y)); return; }
        var s = JSON.stringify(y); if (!gor.has(s)) { gor.add(s); out.push(y); }
      });
      return out;
    }
    if (nesne(yerel) && nesne(yedek)) {
      var yy = yedekYeni || yeniMi(yerel, yedek), o = Object.assign({}, yerel);
      Object.keys(yedek).forEach(function (k) { o[k] = k in o ? birlestir(o[k], yedek[k], yy) : yedek[k]; });
      return o;
    }
    if (JSON.stringify(yerel) === JSON.stringify(yedek)) return yerel;
    return yedekYeni ? yedek : yerel;
  }
  function geriYukle(ls) {
    var n = 0;
    Object.keys(ls).forEach(function (k) {
      var v = ls[k]; if (DISLA.test(k) || typeof v !== 'string') return;
      try {
        var m = localStorage.getItem(k);
        if (m == null) { localStorage.setItem(k, v); n++; return; }
        if (m === v) return;
        var a, b; try { a = JSON.parse(m); b = JSON.parse(v); } catch (e) { return; }
        var s = JSON.stringify(birlestir(a, b));
        if (s !== m) { localStorage.setItem(k, s); n++; }
      } catch (e) { /* depo dolu */ }
    });
    return n;
  }
  function duz(o) { return JSON.stringify(Object.keys(o).sort().reduce(function (a, k) { a[k] = o[k]; return a; }, {})); }
  function durumYaz(ok) { try { localStorage.setItem(DURUM, JSON.stringify({ ok: ok, z: Date.now() })); } catch (e) { /* dolu */ } }

  var K = null, surum = 0, sonDuz = '', calisan = null;
  function cek() {
    return fetch(UC + K.id, { cache: 'no-store' }).then(function (r) {
      surum = Number(r.headers.get('x-surum') || 0);
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('ag');
      return r.json().then(function (d) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64c(d.iv) }, K.key, b64c(d.veri)).then(function (a) { return JSON.parse(new TextDecoder().decode(a)).ls || {}; });
      });
    });
  }
  function gonder(ls) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, K.key, new TextEncoder().encode(JSON.stringify({ v: 1, ls: ls }))).then(function (sif) {
      return fetch(UC + K.id, { method: 'PUT', headers: { 'content-type': 'application/json', 'x-surum': String(surum) }, body: JSON.stringify({ v: 1, iv: b64(iv), veri: b64(new Uint8Array(sif)) }) });
    }).then(function (r) { if (r.ok) surum = Number(r.headers.get('x-surum') || surum + 1); return r.status; });
  }
  function esitle() {
    if (calisan) return calisan;
    calisan = (async function () {
      var gelen = 0;
      try {
        for (var i = 0; i < 3; i++) {
          var bulut = await cek();
          if (bulut) gelen += geriYukle(bulut);
          var yerel = veri(), d = duz(yerel);
          if (bulut && d === duz(bulut)) { sonDuz = d; break; }
          var st = await gonder(yerel);
          if (st === 409) continue;
          if (st >= 400) throw new Error('ag');
          sonDuz = d; break;
        }
        durumYaz(true);
        if (gelen) w.dispatchEvent(new CustomEvent('ab-esitle-geldi', { detail: gelen }));
      } catch (e) { durumYaz(false); }
      return gelen;
    })().finally(function () { calisan = null; });
    return calisan;
  }
  function tik() { if (K && duz(veri()) !== sonDuz) esitle(); }
  w.AbEsitle = { simdi: function () { return K ? esitle() : Promise.resolve(0); } };

  kimlikOku().then(function (k) {
    if (!k || !k.key || !k.id) return;
    K = k;
    esitle();
    setInterval(tik, 60000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') tik(); else esitle(); });
    w.addEventListener('pagehide', tik);
  });
})();
