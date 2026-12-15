/* IST-004 · Statik sayfalarda (Ders Kitaplığı, Sınav Atölyesi, rehberler) otomatik şifreli eşitleme.
   Akademi → Ayarlar → «Otomatik eşitleme» bu cihazda bir kez açıldıysa IndexedDB «ab-esitle» içinde DIŞA AKTARILAMAYAN
   AES anahtarı + opak kimlik durur. Bu betik aynı anahtarla React notEsitle.ts'in akışını koşar:
   çek → birleştir (not anahtarlarında üç yollu: silinen geri gelmez) → bulut farklıysa gönder. Parola burada hiç yoktur.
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
    var n = 0, T = tabanOku(), deg = [];
    if (T) {
      var yk = []; for (var i = 0; i < localStorage.length; i++) { var kk = localStorage.key(i); if (kk && NOT_ANAHTAR.test(kk) && !(kk in ls)) yk.push(kk); }
      yk.forEach(function (k) { try { var r = ucYol(k, localStorage.getItem(k), undefined, T); if (r.tip === 'sil') { localStorage.removeItem(k); n++; deg.push(k); } else if (r.tip === 'yaz') { localStorage.setItem(k, r.deger); n++; deg.push(k); } } catch (e) { /* dolu */ } });
    }
    Object.keys(ls).forEach(function (k) {
      var v = ls[k]; if (DISLA.test(k) || typeof v !== 'string') return;
      if (T) {
        try {
          var m0 = localStorage.getItem(k), r = ucYol(k, m0 == null ? undefined : m0, v, T);
          if (r.tip === 'dokunma') return;
          if (r.tip === 'sil') { localStorage.removeItem(k); n++; deg.push(k); return; }
          if (r.tip === 'yaz') { localStorage.setItem(k, r.deger); n++; deg.push(k); return; }
        } catch (e) { return; }
      }
      try {
        var m = localStorage.getItem(k);
        if (m == null) { localStorage.setItem(k, v); n++; return; }
        if (m === v) return;
        var a, b; try { a = JSON.parse(m); b = JSON.parse(v); } catch (e) { return; }
        var s = JSON.stringify(birlestir(a, b));
        if (s !== m) { localStorage.setItem(k, s); n++; deg.push(k); }
      } catch (e) { /* depo dolu */ }
    });
    deg.forEach(function (k) { try { w.dispatchEvent(new StorageEvent('storage', { key: k, newValue: localStorage.getItem(k), storageArea: localStorage, url: location.href })); } catch (e) { /* yok */ } });
    return n;
  }
  // NOT DÜZENİ P1 (16 Ara 2026): not anahtarlarında üç yollu birleşim — silinen geri gelmez. React t9klavye/ucYol.ts ile BİREBİR aynı kural.
  var TABAN = 'ab:esitle-taban', NOT_ANAHTAR = /^(ak-not:|abk:|ab:vg$|ab:vg-kat$|ab:beyaz:|ab:cop$|ab:not-kat$)/;
  function ozet(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
  function kim(x) { var A = ['id', 'kimlik', 'i']; for (var j = 0; j < A.length; j++) { var v = x[A[j]]; if (typeof v === 'string' || typeof v === 'number') return A[j] + ':' + v; } return 'h:' + ozet(JSON.stringify(x)); }
  function izler(v, yol, out) {
    if (Array.isArray(v)) v.forEach(function (x) { if (nesne(x)) { var f = ozet(yol + '|' + kim(x)); out.add(f); izler(x, f, out); } });
    else if (nesne(v)) Object.keys(v).forEach(function (k) { izler(v[k], yol + '.' + k, out); });
    return out;
  }
  function suz(v, yol, B, L, C) {
    if (Array.isArray(v)) {
      if (!v.some(nesne)) return v;
      var o = []; v.forEach(function (x) { if (!nesne(x)) { o.push(x); return; } var f = ozet(yol + '|' + kim(x)); if (B.has(f) && (!L.has(f) || !C.has(f))) return; o.push(suz(x, f, B, L, C)); });
      return o;
    }
    if (nesne(v)) { var r = {}; Object.keys(v).forEach(function (k) { r[k] = suz(v[k], yol + '.' + k, B, L, C); }); return r; }
    return v;
  }
  function ayr(s) { if (s == null) return undefined; try { return JSON.parse(s); } catch (e) { return s; } }
  function tabanOku() { try { var t = JSON.parse(localStorage.getItem(TABAN) || 'null'); return t && t.v === 1 && nesne(t.k) ? t : null; } catch (e) { return null; } }
  function tabanYaz(ls) { var k = {}; Object.keys(ls).forEach(function (a) { if (NOT_ANAHTAR.test(a)) k[a] = Array.from(izler(ayr(ls[a]), '', new Set())); }); try { localStorage.setItem(TABAN, JSON.stringify({ v: 1, k: k })); } catch (e) { /* dolu */ } }
  function ucYol(k, ys, bs, T) { // → {tip:'yaz', deger} | {tip:'sil'} | {tip:'dokunma'} | {tip:'eski'}
    if (!T || !NOT_ANAHTAR.test(k) || !(k in T.k)) return { tip: 'eski' };
    var B = new Set(T.k[k]), a = ayr(ys), b = ayr(bs);
    var L = ys === undefined ? new Set() : izler(a, '', new Set()), C = bs === undefined ? new Set() : izler(b, '', new Set());
    var yeniVar = function (S) { return Array.from(S).some(function (f) { return !B.has(f); }); };
    if (ys === undefined && bs === undefined) return { tip: 'dokunma' };
    if (ys === undefined) return yeniVar(C) ? { tip: 'yaz', deger: JSON.stringify(suz(b, '', B, L, C)) } : { tip: 'dokunma' };
    if (bs === undefined) { if (!yeniVar(L)) return { tip: 'sil' }; var s0 = JSON.stringify(suz(a, '', B, L, C)); return s0 === ys ? { tip: 'dokunma' } : { tip: 'yaz', deger: s0 }; }
    if (typeof a === 'string' || typeof b === 'string') return { tip: 'eski' };
    var s = JSON.stringify(suz(birlestir(a, b), '', B, L, C));
    return s === ys ? { tip: 'dokunma' } : { tip: 'yaz', deger: s };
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
          if (bulut && d === duz(bulut)) { sonDuz = d; tabanYaz(yerel); break; }
          var st = await gonder(yerel);
          if (st === 409) continue;
          if (st >= 400) throw new Error('ag');
          sonDuz = d; tabanYaz(yerel); break;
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
