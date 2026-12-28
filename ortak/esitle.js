/* IST-004 · Statik sayfalarda (Ders Kitaplığı, Sınav Atölyesi, rehberler) otomatik şifreli eşitleme.
   Akademi → Ayarlar → «Otomatik eşitleme» bu cihazda bir kez açıldıysa IndexedDB «ab-esitle» içinde DIŞA AKTARILAMAYAN
   AES anahtarı + opak kimlik durur. Bu betik aynı anahtarla uygulamadaki notEsitle.ts'in akışını koşar:
   çek → birleştir (çekirdek: silinen geri gelmez, aynı kimlikli öğe çoğalmaz) → bulut farklıysa gönder. Parola burada hiç yoktur.
   Eşitleme kapalıysa hiçbir şey yapmaz. Uygulama sayfasında koşmaz (orada notEsitle var).
   Ne zaman eşitler: sayfa açılınca · sekmeye dönünce · bir çizim / not değişince birkaç saniye sonra · görünürken 5 dakikada bir. */
(function () {
  'use strict';
  var w = window;
  if (w.__abEsitle) return; w.__abEsitle = 1;
  if (document.querySelector('script[type="module"][src*="assets/index-"]')) return;
  if (!w.indexedDB || !w.crypto || !crypto.subtle || !w.fetch) return;
/* === EŞİTLEME ÇEKİRDEĞİ ec2 — TEK KAYNAK: forLM/_SILME-BALON/cekirdek/esitle-cekirdek.js (gom.py iki yere gömer:
   ortak/esitle.js ve uygulamanın src/t9klavye/esitleCekirdek.js dosyası; elle iki yerde ayrı ayrı DÜZENLENMEZ).
   Kural (not türü anahtarlar: çizim, yazı, vurgu, beyaz sayfa, çöp, klasör):
   1) Bir öğe ancak SİLİNDİĞİ KANITLIYSA düşer: silen cihaz, son eşitlemeden beri kaybolan öğenin izini «ab:silinen» içine yazar
      (iz buluta gider, bütün cihazlarda geçerlidir). İzi olan öğe hangi cihazdan, hangi eski kopyadan gelirse gelsin geri gelmez.
   2) Silinmiş bir öğe bu cihazda yeniden varsa (geri al) iz «duruyor» olur ve öğe her yere döner.
   3) Aynı kimlikli öğe (id / kimlik / i) tektir: iki cihazdaki hâli tek öğede birleşir, yan yana çoğalmaz.
   4) İki taraf aynı alanı değiştirdiyse: bu cihaz son eşitlemeden beri değişmediyse bulut, değiştiyse bu cihaz geçerlidir. === */
var AbEsitleCekirdek = (function () {
  'use strict';
  var NOT_ANAHTAR = /^(ak-not:|abk:|ab:vg$|ab:vg-kat$|ab:beyaz:|ab:cop$|ab:not-kat$)/;
  var DISLA = /anahtar|kilit|parola|sifre|şifre|oturum|token|^ab:esitle|^ab:son-yedek|^ab:foto:|^ab:kalem-|^ak-kalem-|^ak-om:|^yh_grid_|^CapacitorStorage\.itu-menu/i;
  /* yeniden indirilebilen önbellek (hava haritası, menü): eşitlenmez (cihazdan cihaza birikip depoyu dolduruyordu), yer gerekince ilk bu silinir */
  var ONBELLEK = /^(ak-om:|yh_grid_|CapacitorStorage\.itu-menu)/, ESIK = 3500000;
  var SILINEN = 'ab:silinen', TABAN = 'ab:esitle-taban', KUSAK = 2, IZ_SINIR = 6000;
  var ZAMAN = ['t', 'ts', 'zaman', 'guncel', 'updated', 'updatedAt', 'at', 'tarih'];

  function nesne(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function zamanOf(o) {
    if (!nesne(o)) return undefined;
    for (var i = 0; i < ZAMAN.length; i++) { var v = o[ZAMAN[i]]; if (typeof v === 'number') return v; if (typeof v === 'string') { var p = Date.parse(v); if (!isNaN(p)) return p; } }
    return undefined;
  }
  function kimlik(o) {
    if (!nesne(o)) return undefined;
    var v = o.id != null ? o.id : (o.kimlik != null ? o.kimlik : o.i);
    return typeof v === 'string' || typeof v === 'number' ? String(v) : undefined;
  }
  function yeniMi(a, b) { var x = zamanOf(a), y = zamanOf(b); return x !== undefined && y !== undefined && y > x; }
  /* yerel + yedek → tek değer. Diziler: aynı kimlikli öğeler tek öğede birleşir (yerelin kendi içindeki çoğalmış kopyalar da);
     kimliksiz öğeler içerik eşitliğiyle. Çakışan düz alanlarda yedekYeni ise yedek, değilse yerel. */
  function birlestir(yerel, yedek, yedekYeni) {
    if (Array.isArray(yerel) && Array.isArray(yedek)) {
      if (!yerel.concat(yedek).some(function (x) { return x && typeof x === 'object'; })) return JSON.stringify(yerel) === JSON.stringify(yedek) ? yerel : (yedekYeni ? yedek : yerel);
      var out = [], gor = new Set(), yer = new Map();
      var ekle = function (y, bulut) {
        var k = kimlik(y);
        if (k !== undefined && yer.has(k)) { var i = yer.get(k); out[i] = birlestir(out[i], y, (bulut && yedekYeni) || yeniMi(out[i], y)); return; }
        var s = JSON.stringify(y);
        if (bulut && gor.has(s)) return;
        gor.add(s); if (k !== undefined) yer.set(k, out.length); out.push(y);
      };
      yerel.forEach(function (y) { ekle(y, false); });
      yedek.forEach(function (y) { ekle(y, true); });
      return out;
    }
    if (nesne(yerel) && nesne(yedek)) {
      var yy = !!yedekYeni || yeniMi(yerel, yedek), o = Object.assign({}, yerel);
      Object.keys(yedek).forEach(function (k) { o[k] = k in o ? birlestir(o[k], yedek[k], yy) : yedek[k]; });
      return o;
    }
    if (JSON.stringify(yerel) === JSON.stringify(yedek)) return yerel;
    return yedekYeni ? yedek : yerel;
  }
  function ozet(s, tohum) { var h = tohum || 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
  function kim(x) { var A = ['id', 'kimlik', 'i']; for (var j = 0; j < A.length; j++) { var v = x[A[j]]; if (typeof v === 'string' || typeof v === 'number') return A[j] + ':' + v; } return 'h:' + ozet(JSON.stringify(x)); }
  /* değerdeki her nesne dizisi öğesinin yol + kimlik izi (taban ve silinen izleri bu izlerle tutulur) */
  function izler(v, yol, out) {
    if (Array.isArray(v)) v.forEach(function (x) { if (nesne(x)) { var f = ozet(yol + '|' + kim(x)); out.add(f); izler(x, f, out); } });
    else if (nesne(v)) Object.keys(v).forEach(function (k) { izler(v[k], yol + '.' + k, out); });
    return out;
  }
  function suz(v, yol, dus) {
    if (Array.isArray(v)) {
      if (!v.some(nesne)) return v;
      var o = []; v.forEach(function (x) { if (!nesne(x)) { o.push(x); return; } var f = ozet(yol + '|' + kim(x)); if (dus(f)) return; o.push(suz(x, f, dus)); });
      return o;
    }
    if (nesne(v)) { var r = {}; Object.keys(v).forEach(function (k) { r[k] = suz(v[k], yol + '.' + k, dus); }); return r; }
    return v;
  }
  function ayr(s) { if (s == null) return undefined; try { return JSON.parse(s); } catch (e) { return s; } }
  /* taban: son temasta iki tarafın ortak durumu (yalnız izler + değer özeti; içerik değil) */
  function tabanKur(ls) {
    var k = {}, h = {};
    Object.keys(ls).forEach(function (a) { if (NOT_ANAHTAR.test(a) && typeof ls[a] === 'string') { k[a] = Array.from(izler(ayr(ls[a]), '', new Set())); h[a] = ozet(ls[a]); } });
    return { v: 1, k: k, h: h };
  }
  function tabanAyr(s) { try { var t = JSON.parse(s || 'null'); return t && t.v === 1 && nesne(t.k) ? t : null; } catch (e) { return null; } }
  /* silinen izleri: { v:1, f:{ <iz kimliği>: saniye } } · artı = silindi, eksi = geri getirildi; büyük mutlak değer geçerli */
  function silKim(k, f) { return ozet(k + '\n' + f) + ozet(f + '\n' + k, 0x9747b28c); }
  function silOku(s) { var v = ayr(s); return nesne(v) && nesne(v.f) ? v.f : {}; }
  function silBirlestir(a, b) {
    var o = {};
    [a, b].forEach(function (m) { Object.keys(m).forEach(function (id) { var t = +m[id]; if (!t) return; var e = o[id]; if (e === undefined || Math.abs(t) > Math.abs(e) || (Math.abs(t) === Math.abs(e) && t < 0)) o[id] = t; }); });
    return o;
  }
  function silYaz(S) {
    var A = Object.keys(S);
    if (A.length > IZ_SINIR) { A.sort(function (x, y) { return Math.abs(S[y]) - Math.abs(S[x]); }); A = A.slice(0, IZ_SINIR); }
    A.sort(); var f = {}; A.forEach(function (id) { f[id] = S[id]; });
    return A.length ? JSON.stringify({ v: 1, f: f }) : undefined;
  }
  /* yerel + bulut → bu cihazın deposunda yapılacak değişiklikler. yerel / bulut: { anahtar: dize } · T: taban ya da null
     sec: { simdi (ms), kusak (bulut kopyasını yazan sürüm; 2'den küçükse eski sürüm yazmıştır) } · dönüş: { deg: { anahtar: dize | null } } */
  function birlesim(yerel, bulut, T, sec) {
    var sn = Math.floor(((sec && sec.simdi) || Date.now()) / 1000), kanit = ((sec && sec.kusak) || 0) >= KUSAK, deg = {};
    var S = silBirlestir(silOku(yerel[SILINEN]), silOku(bulut[SILINEN]));
    var olu = function (k, f) { return S[silKim(k, f)] > 0; };
    var isaret = function (k, f, sil) { var id = silKim(k, f), e = S[id] || 0; if (sil ? e > 0 : e <= 0) return; S[id] = (sil ? 1 : -1) * Math.max(sn, Math.abs(e) + 1); };
    var hepsi = Object.keys(yerel); Object.keys(bulut).forEach(function (k) { if (!(k in yerel)) hepsi.push(k); });
    if (T) Object.keys(T.k).forEach(function (k) { if (!(k in yerel) && !(k in bulut)) hepsi.push(k); }); // iki yanda da kalmamış sayfa: izleri yine yazılır
    hepsi.forEach(function (k) {
      if (k === SILINEN || DISLA.test(k)) return;
      var ys = typeof yerel[k] === 'string' ? yerel[k] : undefined, bs = typeof bulut[k] === 'string' ? bulut[k] : undefined;
      if (ys === bs && !NOT_ANAHTAR.test(k)) return;
      var a = ayr(ys), b = ayr(bs);
      var duz = (ys !== undefined && (a === null || typeof a !== 'object')) || (bs !== undefined && (b === null || typeof b !== 'object'));
      if (!NOT_ANAHTAR.test(k) || duz) { // ayarlar vb.: hiçbir şey silinmez, yerelde olan kalır
        if (bs === undefined) return;
        if (ys === undefined) { deg[k] = bs; return; }
        if (duz) return;
        var s0 = JSON.stringify(birlestir(a, b, false)); if (s0 !== ys) deg[k] = s0;
        return;
      }
      var B = T ? new Set(T.k[k] || []) : null;
      var L = ys === undefined ? new Set() : izler(a, '', new Set()), C = bs === undefined ? new Set() : izler(b, '', new Set());
      if (B) {
        B.forEach(function (f) { if (!L.has(f)) isaret(k, f, true); });               // son temastan beri burada silindi
        L.forEach(function (f) { if (!B.has(f) && olu(k, f)) isaret(k, f, false); }); // silinmişti, burada yeniden var (geri al)
      }
      var bulutKazanir = !!(T && T.h && ys !== undefined && T.h[k] === ozet(ys));
      var m = ys === undefined ? birlestir(b, b, false) : bs === undefined ? birlestir(a, a, false) : birlestir(a, b, bulutKazanir);
      var r = suz(m, '', function (f) {
        if (olu(k, f)) return true;
        return !kanit && !!B && B.has(f) && L.has(f) && !C.has(f); // bulutu eski sürüm yazmış: iz yazamaz, tabandan çıkarım (eski kural)
      });
      var bos = izler(r, '', new Set()).size === 0 && (L.size > 0 || C.size > 0);
      var s = bos ? undefined : JSON.stringify(r);
      if (s !== ys) deg[k] = s === undefined ? null : s;
    });
    var ss = silYaz(S);
    if (ss !== undefined && ss !== yerel[SILINEN]) deg[SILINEN] = ss;
    return { deg: deg };
  }
  /* önbelleği boşaltır; dolmadan: yalnız depo eşiği aşınca · dönüş: silinen anahtar sayısı */
  function yerAc(depo, dolmadan) {
    var L = [], boy = 0, n = 0;
    for (var i = 0; i < depo.length; i++) { var k = depo.key(i); if (!k) continue; if (ONBELLEK.test(k)) L.push(k); if (dolmadan) boy += k.length + (depo.getItem(k) || '').length; }
    if (dolmadan && boy < ESIK) return 0;
    L.forEach(function (k) { try { depo.removeItem(k); n++; } catch (e) { /* yok */ } });
    return n;
  }
  /* değişiklikleri yazar: önce silinenler ve küçülenler (yer açılsın), sonra ötekiler; sığmayan olursa önbellek boşaltılıp bir kez daha denenir */
  function yaz(depo, deg) {
    var fark = function (k) { return deg[k] === null ? -1e9 : deg[k].length - (depo.getItem(k) || '').length; };
    var L = Object.keys(deg).map(function (k) { return [fark(k), k]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    var yazilan = [], tur = function (A) {
      return A.filter(function (k) { try { if (deg[k] === null) depo.removeItem(k); else depo.setItem(k, deg[k]); yazilan.push(k); return false; } catch (e) { return true; } });
    };
    var kalan = tur(L);
    if (kalan.length && yerAc(depo)) kalan = tur(kalan);
    return { yazilan: yazilan, hata: kalan.length };
  }
  return { yerAc: yerAc, yaz: yaz, NOT_ANAHTAR: NOT_ANAHTAR, DISLA: DISLA, SILINEN: SILINEN, TABAN: TABAN, KUSAK: KUSAK, birlestir: birlestir, izler: izler, ozet: ozet, tabanKur: tabanKur, tabanAyr: tabanAyr, birlesim: birlesim };
})();
/* === ÇEKİRDEK SONU === */
  var EC = AbEsitleCekirdek;
  var UC = 'https://atmosfer-not.yolhava-fb1907.workers.dev/not/';
  var DURUM = 'ab:esitle-durum';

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
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (!k || EC.DISLA.test(k)) continue; var v = localStorage.getItem(k); if (v != null) o[k] = v; }
    return o;
  }
  function tabanOku() { try { return EC.tabanAyr(localStorage.getItem(EC.TABAN)); } catch (e) { return null; } }
  function tabanYaz(ls) { try { localStorage.setItem(EC.TABAN, JSON.stringify(EC.tabanKur(ls))); } catch (e) { /* dolu: eski taban kalır */ } }
  function duz(o) { return JSON.stringify(Object.keys(o).filter(function (k) { return !EC.DISLA.test(k); }).sort().reduce(function (a, k) { a[k] = o[k]; return a; }, {})); }
  function durumYaz(ok, neden) {
    try { localStorage.setItem(DURUM, JSON.stringify(neden ? { ok: ok, z: Date.now(), n: neden } : { ok: ok, z: Date.now() })); } catch (e) { /* dolu */ }
    try { w.dispatchEvent(new Event('ab-esitle')); } catch (e) { /* yok */ }
  }
  /* birleşimin sonucunu depoya yazar; değişen her anahtar için bu belgeye de «storage» olayı yollar (bellekteki kopyalar tazelensin) */
  var kendim = false;
  function uygula(deg) {
    var n = 0, hata = 0, yazilan = [];
    kendim = true;
    try {
      var r = EC.yaz(localStorage, deg); yazilan = r.yazilan; hata = r.hata;
      n = yazilan.filter(function (k) { return k !== EC.SILINEN; }).length;
    } finally { kendim = false; }
    yazilan.forEach(function (k) { try { w.dispatchEvent(new StorageEvent('storage', { key: k, newValue: localStorage.getItem(k), storageArea: localStorage, url: location.href })); } catch (e) { /* yok */ } });
    return { n: n, hata: hata };
  }
  /* çizim sürerken depoya dokunulmaz: son basılı hareketten kısa bir süre geçmesi beklenir (en çok 6 sn) */
  var sonCizim = 0;
  var cizimIz = function (e) { if (e.type === 'pointerdown' || e.buttons) sonCizim = Date.now(); };
  try { w.addEventListener('pointerdown', cizimIz, true); w.addEventListener('pointermove', cizimIz, { capture: true, passive: true }); } catch (e) { /* yok */ }
  function sakin() {
    return new Promise(function (ok) { var t0 = Date.now(); (function bak() { if (Date.now() - sonCizim > 450 || Date.now() - t0 > 6000) ok(); else setTimeout(bak, 150); })(); });
  }

  var K = null, surum = 0, sonDuz = '', calisan = null, sonBitis = 0;
  function cek() {
    return fetch(UC + K.id, { cache: 'no-store' }).then(function (r) {
      surum = Number(r.headers.get('x-surum') || 0);
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('ag');
      return r.json().then(function (d) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64c(d.iv) }, K.key, b64c(d.veri)).then(function (a) { var o = JSON.parse(new TextDecoder().decode(a)); return { ls: o.ls || {}, kusak: o.y || 0 }; });
      });
    });
  }
  function gonder(ls) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, K.key, new TextEncoder().encode(JSON.stringify({ v: 1, y: EC.KUSAK, ls: ls }))).then(function (sif) {
      return fetch(UC + K.id, { method: 'PUT', headers: { 'content-type': 'application/json', 'x-surum': String(surum) }, body: JSON.stringify({ v: 1, iv: b64(iv), veri: b64(new Uint8Array(sif)) }) });
    }).then(function (r) { if (r.ok) surum = Number(r.headers.get('x-surum') || surum + 1); return r.status; });
  }
  function esitle() {
    if (calisan) return calisan;
    calisan = (async function () {
      var gelen = 0;
      try { EC.yerAc(localStorage, true); } catch (e) { /* yok */ }
      try {
        var bitti = false;
        for (var i = 0; i < 3 && !bitti; i++) {
          var p = await cek();
          if (p) {
            await sakin();
            try { w.dispatchEvent(new CustomEvent('ab-esitle-once')); } catch (e) { /* yok */ } // bekleyen yazışlar depoya insin
            var r = uygula(EC.birlesim(veri(), p.ls, tabanOku(), { simdi: Date.now(), kusak: p.kusak }).deg);
            if (r.hata) throw new Error('dolu'); // yazılamayan öğe «burada silindi» sayılmasın: taban ilerlemez, gönderilmez
            gelen += r.n; tabanYaz(p.ls);
          }
          var yerel = veri(), d = duz(yerel);
          if (p && d === duz(p.ls)) { sonDuz = d; tabanYaz(yerel); bitti = true; break; }
          var st = await gonder(yerel);
          if (st === 409) continue;
          if (st >= 400) throw new Error('ag');
          sonDuz = d; tabanYaz(yerel); bitti = true;
        }
        if (!bitti) throw new Error('cakisma');
        durumYaz(true);
        if (gelen) w.dispatchEvent(new CustomEvent('ab-esitle-geldi', { detail: gelen }));
      } catch (e) { durumYaz(false, e && e.message); }
      sonBitis = Date.now();
      return gelen;
    })().finally(function () { calisan = null; });
    return calisan;
  }
  function tik() { if (K && duz(veri()) !== sonDuz) esitle(); }
  /* çizim / not değişince: son yazıştan 6 sn sonra, bir önceki eşitlemeden en az 20 sn sonra */
  var kirliZ = 0;
  function kirli() { if (!K) return; clearTimeout(kirliZ); kirliZ = setTimeout(tik, Math.max(6000, 20000 - (Date.now() - sonBitis))); }
  try {
    if (typeof Storage !== 'undefined' && !Storage.prototype.__abIz) {
      var P = Storage.prototype, s0 = P.setItem, r0 = P.removeItem;
      var haber = function (k) { try { if (w.__abDepoDegisti) w.__abDepoDegisti(String(k)); } catch (e) { /* yok */ } };
      P.setItem = function (k) { var r = s0.apply(this, arguments); haber(k); return r; };
      P.removeItem = function (k) { var r = r0.apply(this, arguments); haber(k); return r; };
      P.__abIz = 1;
    }
  } catch (e) { /* yok */ }
  w.__abDepoDegisti = function (k) { if (!kendim && EC.NOT_ANAHTAR.test(k)) kirli(); };
  w.AbEsitle = {
    simdi: function () { return K ? esitle() : Promise.resolve(0); },
    acik: function () { return !!K; },
    durum: function () { try { return JSON.parse(localStorage.getItem(DURUM) || 'null'); } catch (e) { return null; } }
  };

  kimlikOku().then(function (k) {
    if (!k || !k.key || !k.id) return;
    K = k;
    esitle();
    setInterval(tik, 60000);
    setInterval(function () { if (document.visibilityState === 'visible') esitle(); }, 300000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') tik(); else esitle(); });
    w.addEventListener('focus', function () { if (Date.now() - sonBitis > 30000) esitle(); });
    w.addEventListener('pagehide', tik);
  });
})();
