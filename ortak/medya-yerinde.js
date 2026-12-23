// Atmosfer Akademisi · içkin medya (ortak/medya-yerinde.js, 24.12.2026).
// Ders sayfalarının İÇİNDE, ilgili başlığın hemen altında o kısma ait podcast PARÇASI (o saniyeden çalar), infografik ve
// slaytın ilgili sayfası. Sol altta 🎧 düğmesi: bu kısım / bu sayfa / bütün ders. Altta tek çalar (parça listesi, hız 0,5–2×).
// ANA KURAL: yalnız parola girilmiş cihazda yüklenir (ortak/gizli.js yükler) ve burada da anahtar yoksa hiçbir şey çizmez.
// Veri: ortak/medya/<ders>.json.kilit (şifreli dizin: ses + parçalar, görseller, slayt sayfaları); dosyalar şifreli (.kilit).
// Kaynak: ereader-studio/tools/sc_sinav/cikarim_izle/ickin/medya-yerinde.js
(function () {
  'use strict';
  if (window.akMedyaYerinde) return;
  window.akMedyaYerinde = 1;
  if (window.top !== window) return;
  var d = document, P = location.pathname;
  if (/\/soru-cozum\/dinle\//.test(P)) return;
  var ANAHTAR = 'ak-defter-anahtar', HIZ = 'ak-medya-hiz', KONUM = 'ak-medya-konum:';
  var HIZLAR = [0.5, 0.75, 0.85, 1, 1.15, 1.25, 1.5, 1.75, 2];
  var KOK = new URL('../', (d.currentScript && d.currentScript.src) || location.href).href;
  var DINLE_DERS = ['mto302e', 'mto342e'];   // Dinle sayfasında yer alan dersler
  var SESSIZ = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

  function anahtarVar() { try { var x = JSON.parse(localStorage.getItem(ANAHTAR) || 'null'); return !!(x && x.k); } catch (e) { return false; } }
  if (!anahtarVar()) return;

  // ── hangi ders? (adres → ders; ders sayfası değilse hiçbir şey yapılmaz)
  var KURAL = [
    [/\/soru-cozum\/(mto302e|mto342e|mto303e|mto316|mto323|mto388|eko201e)\//, 1],
    [/\/(harita-okulu|sinoptik-brifing|hava-analizi-proje-rehberi)\//, 'mto302e'],
    [/\/bulut-fizigi-rehberi\//, 'mto342e'],
    [/\/cfd-temelleri\//, 'mto303e'],
    [/\/(hec-hms|hidrometeoroloji-quiz)\//, 'mto316'],
    [/\/cbs\//, 'mto388'],
    [/\/arastirma\/ing201a\//, 'ing201a'],
    [/\/ders-notu\/(mto\d{3}e?)-/, 1]
  ];
  var DERS = null;
  for (var ki = 0; ki < KURAL.length && !DERS; ki++) {
    var m = P.toLowerCase().match(KURAL[ki][0]);
    if (m) DERS = KURAL[ki][1] === 1 ? m[1] : KURAL[ki][1];
  }
  if (!DERS) return;

  // ── küçük yardımcılar
  function al(k, v) { try { var x = localStorage.getItem(k); return x == null ? v : x; } catch (e) { return v; } }
  function koy(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* özel pencere */ } }
  function sn(t) { t = Math.max(0, t | 0); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function hizYaz(v) { return String(v).replace('.', ',') + '×'; }
  function nrm(s) {
    return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ö/g, 'o').replace(/ç/g, 'c').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // ── şifre çözme (anahtar: localStorage, ham 32 bayt, AES-GCM; dosya = 12 bayt IV + şifreli)
  var anahtarSoz = null;
  function anahtar() {
    if (anahtarSoz) return anahtarSoz;
    anahtarSoz = Promise.resolve().then(function () {
      var x = JSON.parse(localStorage.getItem(ANAHTAR) || 'null');
      if (!x || !x.k) throw new Error('anahtar');
      var b = Uint8Array.from(atob(x.k), function (c) { return c.charCodeAt(0); });
      return crypto.subtle.importKey('raw', b, 'AES-GCM', false, ['decrypt']);
    });
    return anahtarSoz;
  }
  function cozBuf(url, ilerle) {
    var anah;
    return anahtar().then(function (a) { anah = a; return fetch(url); }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      var tam = +(r.headers.get('content-length') || 0);
      if (!ilerle || !tam || !r.body || !r.body.getReader) return r.arrayBuffer();
      var ok = r.body.getReader(), parca = [], gelen = 0;
      function oku() {
        return ok.read().then(function (s) {
          if (s.done) { var b = new Uint8Array(gelen), i = 0; parca.forEach(function (p) { b.set(p, i); i += p.length; }); return b.buffer; }
          parca.push(s.value); gelen += s.value.length; ilerle(Math.min(0.97, gelen / tam)); return oku();
        });
      }
      return oku();
    }).then(function (buf) {
      var b = new Uint8Array(buf);
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, anah, b.slice(12));
    });
  }
  var onb = {}, onbSira = [];
  function cozUrl(url, tip, ilerle, ses) {
    if (onb[url]) return Promise.resolve(onb[url]);
    return cozBuf(url, ilerle).then(function (duz) {
      var u = URL.createObjectURL(new Blob([duz], { type: tip }));
      onb[url] = u; onbSira.push(url);
      var sesler = onbSira.filter(function (x) { return /\.m4a\.kilit$/.test(x); });
      while (ses && sesler.length > 3) {
        var at = sesler.shift();
        if (simdi && simdi.url === at) continue;
        try { URL.revokeObjectURL(onb[at]); } catch (e) { /* yok */ }
        delete onb[at]; onbSira = onbSira.filter(function (x) { return x !== at; });
      }
      return u;
    });
  }
  function tipBul(d0) { return /\.webp\./.test(d0) ? 'image/webp' : /\.png\./.test(d0) ? 'image/png' : /\.jpe?g\./.test(d0) ? 'image/jpeg' : /\.m4a\./.test(d0) ? 'audio/mp4' : 'application/octet-stream'; }

  // ── dizin: ses (parçalı), görseller, slaytlar → eşleştirilecek öğeler
  var DZ = null, SES = [], OGE = [];
  function hazirla(dz) {
    DZ = dz;
    var tb = (dz.tb || []).map(function (b) { return new URL(b, KOK).href; });
    var df = {};
    function say(an) { (an || []).forEach(function (k) { var n = nrm(k); if (n) df[n] = (df[n] || 0) + 1; }); }
    (dz.ses || []).forEach(function (s, si) {
      s.url = tb[s.b || 0] + s.d; s.i = si;
      (s.bol && s.bol.length ? s.bol : [{ t: 0, ad: s.ad, an: s.an, k: s.k }]).forEach(function (b, bi, arr) {
        var o = { tur: 'parca', ses: s, bi: bi, t: b.t, son: bi + 1 < arr.length ? arr[bi + 1].t : s.sn, ad: b.ad, oz: b.oz, an: (b.an || []).concat(bi === 0 ? [] : []), k: b.k || [] };
        OGE.push(o); say(o.an);
      });
      SES.push(s);
    });
    (dz.gor || []).forEach(function (g) {
      g.url = tb[g.b || 0] + g.d;
      var o = { tur: 'gorsel', g: g, ad: g.ad, an: g.an || [], k: g.k || [] };
      OGE.push(o); say(o.an);
    });
    (dz.sl || []).forEach(function (sl) {
      (sl.s || []).forEach(function (p, pi) {
        p.url = tb[sl.b || 0] + p.d;
        var o = { tur: 'slayt', sl: sl, pi: pi, ad: sl.ad, sad: p.ad, an: (p.an || []).slice(), k: (p.k || []).slice() };  // sayfa kendi sözcükleriyle eşleşir
        OGE.push(o); say(p.an);
      });
    });
    OGE.forEach(function (o) {
      o.re = [];
      var gor = {};
      o.an.forEach(function (k) {
        var n = nrm(k); if (!n || gor[n]) return; gor[n] = 1;
        var w = n.split(' '), son = w.pop(), kisa = son.length <= 3 && !w.length;
        var re = new RegExp('(?:^| )' + w.map(esc).concat(esc(son) + (kisa ? '' : '[a-z0-9]{0,6}')).join(' ') + '(?= |$)');
        var f = df[n] || 1, agir = (w.length ? (w.length > 1 ? 2.4 : 1.8) : 1) * (f <= 2 ? 1.3 : f <= 6 ? 1.1 : f <= 15 ? 0.9 : f <= 40 ? 0.75 : 0.6);
        o.re.push({ re: re, w: agir });
      });
      o.adK = {};
      kokler(o.tur === 'slayt' ? (o.sad || o.ad) : o.ad).forEach(function (k) { o.adK[k] = 1; });
    });
  }
  // başlıktaki içerik sözcükleri (ilk 5 harf) parçanın adında da geçiyorsa güçlü işaret
  var DUR = ' nedir neden nasil icin olan veya gibi daha kadar soru cozum ornek adim konu ozet ozeti giris bolum ders temel genel hizli tekrar kisa ikinci birinci ucuncu sonuc uzerine hakkinda ';
  function kokler(t) { return nrm(t).split(' ').filter(function (w) { return w.length >= 4 && DUR.indexOf(' ' + w + ' ') < 0; }).map(function (w) { return w.slice(0, 5); }); }
  function skor(o, metin) { var s = 0; for (var i = 0; i < o.re.length; i++) if (o.re[i].re.test(metin)) s += o.re[i].w; return s; }
  function eslestir(metin, esik, enCok, baslik) {
    var n = nrm(metin), L = [];
    if (n.length < 3) return L;
    var bk = baslik ? kokler(metin) : [], kz = baslik ? konuSimdi() : null;
    OGE.forEach(function (o) {
      var s = skor(o, n);
      if (kz && o.k.indexOf(kz) >= 0) s += 1;   // adım adım sayfasında o konuya ait parça öne çıkar
      if (bk.length) {
        var ortak = 0; bk.forEach(function (k) { if (o.adK[k]) ortak++; });
        if (ortak >= 2 || (ortak === 1 && bk.length === 1)) s += 1.5 * Math.min(ortak, 2);
      }
      if (s >= esik) L.push({ o: o, s: s });
    });
    L.sort(function (a, b) { return b.s - a.s; });
    // aynı podcastin bitişik parçaları ve aynı slaytın sayfaları tek sırada yığılmasın
    var gor = {}, out = [];
    L.forEach(function (x) {
      var key = x.o.tur === 'parca' ? 'p' + x.o.ses.i : x.o.tur === 'slayt' ? 's' + x.o.sl.ad : 'g' + x.o.g.d;
      gor[key] = (gor[key] || 0) + 1;
      if (gor[key] <= (x.o.tur === 'parca' ? 2 : 1)) out.push(x);
    });
    return out.slice(0, enCok || 6);
  }

  // ── çalar
  var au = new Audio(); au.preload = 'auto'; au.setAttribute('playsinline', '');
  var simdi = null, hedefT = null, yukleniyor = null, kilitAcik = false, sonYaz = 0, durumM = '', durumO = 0;
  function hiz() { var v = parseFloat(al(HIZ, '1')); return HIZLAR.indexOf(v) >= 0 ? v : 1; }
  function sesKilidiAc() {
    if (kilitAcik) return;
    try { au.src = SESSIZ; var p = au.play(); if (p && p.then) p.then(function () { kilitAcik = true; if (au.src === SESSIZ) au.pause(); }, function () { /* yok */ }); } catch (e) { /* yok */ }
  }
  var dinleyici = [];
  function herkes() { for (var i = 0; i < dinleyici.length; i++) dinleyici[i](); }
  function durum(mm, o) { durumM = mm; durumO = o; herkes(); }
  function bolumBul(s, t) { var b = s.bol || [], i = b.length - 1; while (i > 0 && b[i].t > t + 0.5) i--; return i; }
  function cal(s, t) {   // s: ses öğesi; t: başlangıç saniyesi (parça) ya da null (kaldığı yer)
    sesKilidiAc();
    if (simdi === s && /^blob:/.test(au.src || '')) {
      if (t != null) au.currentTime = t;
      var p0 = au.play(); if (p0 && p0.catch) p0.catch(function () { herkes(); });
      oynaticiAc(); return;
    }
    simdi = s; hedefT = t; var benim = yukleniyor = {};
    try { au.pause(); } catch (e) { /* yok */ }
    oynaticiAc(); durum('Açılıyor…', 0.02); medyaOturum(s);
    cozUrl(s.url, 'audio/mp4', function (p) { if (yukleniyor === benim) durum('Açılıyor… %' + Math.round(p * 100), p); }, true).then(function (u) {
      if (yukleniyor !== benim) return;
      au.src = u; au.defaultPlaybackRate = hiz(); au.playbackRate = hiz();
      au.addEventListener('loadedmetadata', function () {
        var dur = isFinite(au.duration) ? au.duration : s.sn, kal = +al(KONUM + s.d, 0) || 0;
        if (hedefT != null) au.currentTime = Math.min(hedefT, Math.max(0, dur - 1));
        else if (kal > 5 && kal < dur - 10) au.currentTime = kal - 3;
        au.playbackRate = hiz();
      }, { once: true });
      durum('', 1);
      var p = au.play(); if (p && p.catch) p.catch(function () { herkes(); });
    }).catch(function (e) {
      if (yukleniyor !== benim) return;
      durum(e && e.message === 'anahtar' ? '🔒 Bu cihazda parola girilmemiş.' : '⚠ Açılamadı. Bağlantını denetleyip yeniden dene.', -1);
    });
  }
  function oynatDur() {
    if (!simdi || (durumO > 0 && durumO < 1)) return;
    if (durumO < 0 || !/^blob:/.test(au.src || '')) return cal(simdi, null);
    if (au.paused) { var p = au.play(); if (p && p.catch) p.catch(function () { /* yok */ }); } else au.pause();
  }
  function atla(x) { if (!simdi || !isFinite(au.duration)) return; au.currentTime = Math.max(0, Math.min(au.duration - 0.5, au.currentTime + x)); }
  function hizKoy(v) { koy(HIZ, String(v)); au.defaultPlaybackRate = v; au.playbackRate = v; herkes(); }
  au.addEventListener('timeupdate', function () {
    if (!simdi) return;
    var t2 = Date.now();
    if (t2 - sonYaz > 4000) { sonYaz = t2; koy(KONUM + simdi.d, String(au.currentTime | 0)); }
    herkes();
  });
  ['play', 'pause', 'ratechange', 'loadedmetadata', 'durationchange', 'ended'].forEach(function (e) { au.addEventListener(e, herkes); });
  au.addEventListener('pause', function () { if (simdi) koy(KONUM + simdi.d, String(au.currentTime | 0)); });
  function medyaOturum(s) {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({ title: s.ad, artist: DZ.ad || '', album: 'Atmosfer Akademisi' });
      var ms = navigator.mediaSession, h = function (a, f) { try { ms.setActionHandler(a, f); } catch (e) { /* yok */ } };
      h('play', function () { au.play(); }); h('pause', function () { au.pause(); });
      h('seekbackward', function () { atla(-15); }); h('seekforward', function () { atla(15); });
      h('previoustrack', function () { if (!simdi) return; var i = bolumBul(simdi, au.currentTime); au.currentTime = (simdi.bol[Math.max(0, au.currentTime - simdi.bol[i].t > 4 ? i : i - 1)] || { t: 0 }).t; });
      h('nexttrack', function () { if (!simdi || !simdi.bol) return; var i = bolumBul(simdi, au.currentTime); if (simdi.bol[i + 1]) au.currentTime = simdi.bol[i + 1].t; });
      h('seekto', function (x) { if (x && x.seekTime != null) au.currentTime = x.seekTime; });
    } catch (e) { /* yok */ }
  }

  // ── geri tuşu katmanları (bakış, panel, parça listesi): geri basılınca en üstteki kapanır
  var katman = [], katId = Date.now();
  function katmanAc(kapat) { var k = { id: ++katId, kapat: kapat }; katman.push(k); try { history.pushState(Object.assign({}, history.state || {}, { myr: k.id }), '', location.href); k.uz = history.length; } catch (e) { /* yok */ } }
  function katmanKapat(kapat) {
    for (var i = katman.length - 1; i >= 0 && katman[i].kapat !== kapat; i--);
    if (i < 0) { kapat(); return; }
    var k = katman[i], ustte = i === katman.length - 1;
    katman.splice(i, 1); kapat();
    try { if (ustte && history.state && history.state.myr === k.id && history.length === k.uz) history.back(); } catch (e) { /* yok */ }
  }
  addEventListener('popstate', function (e) { var at = (e.state && e.state.myr) || 0; while (katman.length && katman[katman.length - 1].id > at) katman.pop().kapat(); });

  // ── görünüm (gölge DOM: sayfanın stilleri karışmaz)
  var CSS = [
    ':host{all:initial;font-family:inherit;color-scheme:light dark;--z:#fff;--z2:#f3f5f9;--y:#152033;--s:#5b6b82;--c:#dde3ec;--v:#2f5fd0;--v2:#e8efff;--yb:#0f172a}',
    '@media (prefers-color-scheme:dark){:host{--z:#151b26;--z2:#1d2533;--y:#e8edf5;--s:#9aa7bb;--c:#2a3446;--v:#7aa2ff;--v2:#1c2a4a;--yb:#0b1020}}',
    '*{box-sizing:border-box;font-family:inherit}button,select{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}[hidden]{display:none!important}',
    // başlık altı şerit
    '.sr{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px;font-size:13.5px;line-height:1.25}',
    '.cp{display:inline-flex;align-items:center;gap:6px;max-width:100%;border:1px solid var(--c);background:var(--z);color:var(--y);border-radius:999px;padding:6px 11px 6px 8px;cursor:pointer;text-align:left;min-height:36px}',
    '.cp:hover{border-color:var(--v)}.cp b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '.cp i{font-style:normal;color:var(--s);font-variant-numeric:tabular-nums;flex:none;font-size:12.5px}',
    '.cp .ik{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:var(--v2);color:var(--v);font-size:12px}',
    '.cp.calan{border-color:var(--v);background:var(--v2)}',
    '.cp.daha{padding:6px 12px;color:var(--v);font-weight:600}',
    '.ac{flex-basis:100%;display:grid;gap:4px;padding:4px 0}',
    '.sat{display:flex;gap:10px;align-items:flex-start;border:0;background:var(--z2);border-radius:12px;padding:9px 11px;cursor:pointer;text-align:left;color:var(--y);width:100%;font:inherit;line-height:1.3;box-sizing:border-box}',
    '.sat .ik{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--v2);color:var(--v);font-size:13px}',
    '.sat .m{flex:1;min-width:0}.sat .m b{display:block;font-weight:600;font-size:14px}.sat .m small{display:block;color:var(--s);font-size:12.5px;margin-top:2px}',
    '.sat.calan{outline:2px solid var(--v)}',
    // 🎧 düğmesi + panel
    '.fab{position:fixed;left:max(14px,env(safe-area-inset-left,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px) + var(--ust,0px) + var(--alt,0px));z-index:2147483000;border:0;border-radius:999px;height:48px;min-width:48px;padding:0 14px;background:var(--v);color:#fff;font-size:15px;font-weight:650;box-shadow:0 6px 20px rgba(15,23,42,.28);cursor:pointer;display:flex;align-items:center;gap:7px}',
    '.fab small{background:rgba(255,255,255,.22);border-radius:999px;padding:1px 7px;font-size:12.5px}',
    '.ort{position:fixed;inset:0;z-index:2147483001;background:rgba(10,14,25,.45)}',
    '.pn{position:fixed;left:0;right:0;bottom:0;z-index:2147483002;max-height:86vh;display:flex;flex-direction:column;background:var(--z);color:var(--y);border-radius:18px 18px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.25);padding-bottom:env(safe-area-inset-bottom,0px)}',
    '@media (min-width:900px){.pn{left:auto;right:20px;bottom:20px;width:460px;border-radius:18px;max-height:80vh}}',
    '.pu{display:flex;align-items:center;gap:8px;padding:12px 12px 8px 16px;border-bottom:1px solid var(--c)}.pu b{flex:1;font-size:16px}',
    '.x{border:0;background:var(--z2);border-radius:999px;width:40px;height:40px;cursor:pointer;font-size:15px}',
    '.pg{overflow:auto;-webkit-overflow-scrolling:touch;padding:6px 12px calc(14px + var(--ust,0px));display:grid;gap:4px}',
    '.bb{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--s);margin:12px 4px 2px;font-weight:650}',
    '.ds{border:1px solid var(--c);border-radius:12px;overflow:hidden}.ds>summary{list-style:none;cursor:pointer;padding:10px 12px;display:flex;gap:8px;align-items:center}',
    '.ds>summary::-webkit-details-marker{display:none}.ds>summary b{flex:1;font-weight:600;font-size:14px}.ds>summary small{color:var(--s);font-size:12px}',
    '.ds .ic{display:grid;gap:3px;padding:0 8px 8px}.ds .sat{background:transparent;padding:7px 8px}',
    '.bag{display:block;text-align:center;color:var(--v);font-weight:600;text-decoration:none;padding:12px;font-size:14px}',
    '.bos{color:var(--s);font-size:13.5px;padding:8px 4px}',
    // çalar
    '.ca{position:fixed;left:0;right:0;bottom:var(--alt,0px);z-index:2147483003;background:var(--yb);color:#fff;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 24px rgba(0,0,0,.25)}',
    '@media (min-width:900px){.ca{left:50%;transform:translateX(-50%);bottom:14px;width:min(760px,calc(100vw - 28px));border-radius:16px;padding:8px 12px}}',
    '.c1{display:flex;align-items:center;gap:8px}.c2{display:flex;align-items:center;gap:8px;margin-top:6px}',
    '.yb{flex:none;border:0;border-radius:50%;width:42px;height:42px;display:grid;place-items:center;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;font-size:14px}',
    '.yb.ana{width:46px;height:46px;background:#3b6fe0;font-size:17px}',
    '.ct{flex:1;min-width:0;line-height:1.25}.ct b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ct small{display:block;color:#aab4c8;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.cz{flex:1;position:relative;height:30px;cursor:pointer;touch-action:none}.cz .yol{position:absolute;left:0;right:0;top:13px;height:4px;border-radius:4px;background:rgba(255,255,255,.18)}',
    '.cz .dol{position:absolute;left:0;top:13px;height:4px;border-radius:4px;background:#7aa2ff}.cz .ck{position:absolute;top:9px;width:2px;height:12px;background:rgba(255,255,255,.55);border-radius:1px}',
    '.cz .bt{position:absolute;top:8px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#fff}',
    '.zm{flex:none;font-size:12px;color:#cbd5e1;font-variant-numeric:tabular-nums;min-width:78px;text-align:right}',
    '.ca select{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:10px;height:36px;padding:0 6px;font-size:13px}.ca select option{color:#111}',
    '.du{color:#fca5a5;font-size:12px}',
    '.bl{position:fixed;left:0;right:0;bottom:0;z-index:2147483004;max-height:70vh;display:flex;flex-direction:column;background:var(--z);color:var(--y);border-radius:18px 18px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.3);padding-bottom:env(safe-area-inset-bottom,0px)}',
    '@media (min-width:900px){.bl{left:50%;right:auto;transform:translateX(-50%);width:min(760px,calc(100vw - 28px));bottom:120px;border-radius:18px}}',
    // bakış (görsel / slayt)
    '.bk{position:fixed;inset:0;z-index:2147483005;background:#0b1020;color:#fff;display:flex;flex-direction:column}',
    '.bu{display:flex;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top,0px)) 8px 6px;background:rgba(0,0,0,.35);flex:none}',
    '.bu b{flex:1;min-width:0;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.bu button{border:0;background:rgba(255,255,255,.14);color:#fff;border-radius:999px;min-width:44px;height:44px;padding:0 12px;cursor:pointer;font-weight:650}',
    '.bs{flex:1;position:relative;overflow:hidden;touch-action:none}',
    '.bs img{position:absolute;left:50%;top:50%;max-width:100%;max-height:100%;transform-origin:center;background:#fff;user-select:none;-webkit-user-drag:none;will-change:transform}',
    '.bi{position:absolute;inset:0;display:grid;place-items:center;color:#cbd5e1;font-size:15px;text-align:center;padding:20px}',
    '.ba{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:#111827}',
    '.ba .ct small{color:#aab4c8}'
  ].join('\n');
  var sayfaStil = null;
  function golge(host) {
    var r = host.attachShadow({ mode: 'open' });
    if (window.CSSStyleSheet && 'adoptedStyleSheets' in r) {
      if (!sayfaStil) { sayfaStil = new CSSStyleSheet(); sayfaStil.replaceSync(CSS); }
      r.adoptedStyleSheets = [sayfaStil];
    } else { var st = d.createElement('style'); st.textContent = CSS; r.appendChild(st); }
    return r;
  }
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function dug(c, x, et) { var b = el('button', c, x); b.type = 'button'; if (et) b.setAttribute('aria-label', et); return b; }

  // gövdeye sabit katman (düğme, panel, çalar, bakış)
  var ana = el('div'); ana.setAttribute('data-myr', 'ust'); ana.style.cssText = 'position:static';
  var AR = golge(ana);

  // ── öğe satırları
  function ogeAdi(o) { return o.tur === 'parca' ? o.ad : o.tur === 'gorsel' ? o.ad : o.ad + ' · s. ' + (o.pi + 1) + (o.sad ? ' — ' + o.sad : ''); }
  function ogeAlt(o) {
    if (o.tur === 'parca') return (o.ses.ad || '') + ' · ' + sn(o.t) + (o.son ? '–' + sn(o.son) : '');
    if (o.tur === 'gorsel') return o.g.tur || 'İnfografik';
    return 'Slayt · ' + (o.pi + 1) + ' / ' + o.sl.s.length;
  }
  function ac(o) {
    if (o.tur === 'parca') cal(o.ses, o.t);
    else if (o.tur === 'gorsel') bak({ ad: o.g.ad, dizi: [{ url: o.g.url, ad: o.g.ad, d: o.g.d }], i: 0 });
    else bak({ ad: o.sl.ad, dizi: o.sl.s.map(function (p, i) { return { url: p.url, ad: o.sl.ad + ' · s. ' + (i + 1), d: p.d }; }), i: o.pi });
  }
  function ikon(o) { return o.tur === 'parca' ? '▶' : o.tur === 'gorsel' ? '🖼' : '📑'; }
  function satir(o) {
    var b = dug('sat'), ik = el('span', 'ik', ikon(o)), m = el('span', 'm'), bb = el('b', '', ogeAdi(o)), s = el('small', '', ogeAlt(o));
    m.appendChild(bb); m.appendChild(s); b.appendChild(ik); b.appendChild(m);
    if (o.tur === 'parca' && o.oz) b.title = o.oz;
    b.onclick = function () { ac(o); };
    b._o = o; return b;
  }
  function boyaCalan(kok) {
    var q = kok.querySelectorAll('.sat,.cp');
    for (var i = 0; i < q.length; i++) {
      var o = q[i]._o, c = !!(o && o.tur === 'parca' && simdi === o.ses && bolumBul(simdi, au.currentTime) === o.bi && !au.paused);
      q[i].classList.toggle('calan', c);
    }
  }

  // ── başlık altı şeritler
  var SERITLER = [], kullanildi = {}, serSay = 0, SER_EN = 14;
  function seritKur(h, L) {
    var host = el('div'); host.setAttribute('data-myr', 'serit'); host.style.cssText = 'display:block;margin:0;width:100%;max-width:100%;min-width:0;contain:inline-size;box-sizing:border-box';
    var r = golge(host), sr = el('div', 'sr');
    var ilk = L[0].o, cp = dug('cp'); cp._o = ilk;
    cp.appendChild(el('span', 'ik', ikon(ilk)));
    cp.appendChild(el('b', '', ilk.tur === 'parca' ? 'Dinle: ' + ilk.ad : ogeAdi(ilk)));
    if (ilk.tur === 'parca') cp.appendChild(el('i', '', sn(ilk.t)));
    cp.title = ogeAlt(ilk) + (ilk.oz ? '\n' + ilk.oz : '');
    cp.onclick = function () { ac(ilk); };
    sr.appendChild(cp);
    if (L.length > 1) {
      var dd = dug('cp daha', '+' + (L.length - 1) + ' ilgili'), kutu = el('div', 'ac'); kutu.hidden = true;
      L.slice(1).forEach(function (x) { kutu.appendChild(satir(x.o)); });
      dd.onclick = function () { kutu.hidden = !kutu.hidden; dd.textContent = kutu.hidden ? '+' + (L.length - 1) + ' ilgili' : 'Gizle'; };
      sr.appendChild(dd); sr.appendChild(kutu);
    }
    r.appendChild(sr);
    if (h.tagName === 'SUMMARY' && h.parentNode) h.parentNode.insertBefore(host, h.nextSibling);
    else h.insertAdjacentElement('afterend', host);
    SERITLER.push(r);
  }
  var BAS_SEC = 'h1,h2,h3,h4,summary,[role="heading"]';
  function taraBasliklar() {
    if (!DZ || serSay >= SER_EN) return;
    var q = d.querySelectorAll(BAS_SEC);
    for (var i = 0; i < q.length && serSay < SER_EN; i++) {
      var h = q[i];
      if (h.hasAttribute('data-myr-b') || h.closest('[data-myr]') || h.closest('nav,header,footer,[aria-hidden="true"]')) continue;
      h.setAttribute('data-myr-b', '');
      var t = (h.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length < 3 || t.length > 160 || !h.getClientRects().length) continue;
      var L = eslestir(t, 1.6, 5, true).filter(function (x) {
        var key = x.o.tur === 'parca' ? x.o.ses.d + '#' + x.o.bi : x.o.tur === 'slayt' ? x.o.sl.ad + '#' + x.o.pi : x.o.g.d;
        if (kullanildi[key]) return false; kullanildi[key] = 1; return true;
      });
      if (!L.length) continue;
      seritKur(h, L); serSay++;
    }
  }

  // ── bağlam: adım adım sayfasında konu kimliği (#/<konu>/<adım>), sayfa metni
  function konuSimdi() { var m2 = location.hash.match(/^#\/([a-z0-9]+)\//i); return m2 ? m2[1] : null; }
  function sayfaMetni() {
    var t = [d.title];
    var q = d.querySelectorAll(BAS_SEC);
    for (var i = 0; i < q.length && i < 60; i++) if (!q[i].closest('[data-myr]')) t.push(q[i].textContent || '');
    return t.join(' · ').replace(/\s+/g, ' ');
  }
  function konuAdi(k) { var L = (DZ && DZ.konular) || []; for (var i = 0; i < L.length; i++) if (L[i].id === k) return L[i].ad; return k; }
  function konuOgeleri(k) { return OGE.filter(function (o) { return o.k.indexOf(k) >= 0; }); }
  function sayac() {
    var k = konuSimdi(), n = k ? konuOgeleri(k).length : 0;
    if (!n) n = eslestir(sayfaMetni(), 1.0, 12).length;
    return n;
  }

  // ── 🎧 düğmesi + panel
  var fab = dug('fab', '🎧', 'Bu sayfanın podcast ve görselleri'), fabS = el('small');
  fab.appendChild(el('span', '', 'Dinle')); fab.appendChild(fabS);
  AR.appendChild(fab);
  // sayfanın kendi alt çubuğu (adım adım denetimleri vb.) varsa düğme ve çalar onun üstünde durur
  function altBul() {
    var H = innerHeight, en = 0;
    [30, 100, 170].forEach(function (x) {
      var L = d.elementsFromPoint ? d.elementsFromPoint(x, H - 20) : [];
      for (var i = 0; i < L.length; i++) {
        var e = L[i];
        if (e === d.documentElement || e === d.body || (e.closest && e.closest('[data-myr]'))) continue;
        for (var a = e; a && a !== d.body; a = a.parentElement) {
          var cs = getComputedStyle(a);
          if (cs.position === 'fixed' || cs.position === 'sticky') { var r = a.getBoundingClientRect(); if (r.top > H * 0.55) en = Math.max(en, H - r.top); break; }
        }
      }
    });
    return Math.round(Math.min(en, H * 0.4));
  }
  function altKoy() { ana.style.setProperty('--alt', altBul() + 'px'); }
  addEventListener('resize', function () { setTimeout(altKoy, 200); });
  function fabCiz() { var n = sayac(); fabS.textContent = n ? String(n) : ''; fabS.hidden = !n; altKoy(); }
  var panelAcik = null;
  fab.onclick = function () { panelAc(); };
  function panelAc() {
    if (panelAcik) return;
    var ort = el('div', 'ort'), pn = el('div', 'pn'), pu = el('div', 'pu'), x = dug('x', '✕', 'Kapat'), pg = el('div', 'pg');
    pu.appendChild(el('b', '', '🎧 ' + (DZ.ad || DERS))); pu.appendChild(x); pn.appendChild(pu); pn.appendChild(pg);
    var k = konuSimdi(), gor = {};
    function bolum(baslik, L) {
      L = L.filter(function (o) { var key = o.tur + (o.tur === 'parca' ? o.ses.d + o.bi : o.tur === 'slayt' ? o.sl.ad + o.pi : o.g.d); if (gor[key]) return false; gor[key] = 1; return true; });
      if (!L.length) return;
      pg.appendChild(el('div', 'bb', baslik));
      L.forEach(function (o) { pg.appendChild(satir(o)); });
    }
    if (k) bolum('Bu konu · ' + konuAdi(k), konuOgeleri(k).sort(function (a, b) { return (a.tur === 'parca' ? 0 : 1) - (b.tur === 'parca' ? 0 : 1); }).slice(0, 14));
    bolum('Bu sayfayla ilgili', eslestir(sayfaMetni(), 1.0, 14).map(function (x2) { return x2.o; }));
    if (SES.length) {
      pg.appendChild(el('div', 'bb', 'Bütün podcastler · ' + SES.length));
      SES.forEach(function (s) {
        var ds = el('details', 'ds'), su = el('summary'), ic = el('div', 'ic');
        su.appendChild(el('b', '', s.ad)); su.appendChild(el('small', '', (s.tur ? s.tur + ' · ' : '') + sn(s.sn) + (s.bol && s.bol.length > 1 ? ' · ' + s.bol.length + ' parça' : '')));
        ds.appendChild(su); ds.appendChild(ic);
        ds.addEventListener('toggle', function () {
          if (!ds.open || ic.childNodes.length) return;
          OGE.filter(function (o) { return o.tur === 'parca' && o.ses === s; }).forEach(function (o) { ic.appendChild(satir(o)); });
          boyaCalan(pg);
        });
        pg.appendChild(ds);
      });
    }
    var gorseller = OGE.filter(function (o) { return o.tur === 'gorsel' || (o.tur === 'slayt' && o.pi === 0); });
    if (gorseller.length) { pg.appendChild(el('div', 'bb', 'Görseller ve slaytlar · ' + gorseller.length)); gorseller.forEach(function (o) { pg.appendChild(satir(o)); }); }
    if (DINLE_DERS.indexOf(DERS) >= 0) { var a = el('a', 'bag', 'Hepsi tek sayfada: Dinle →'); a.href = KOK + 'soru-cozum/dinle/#d=' + DERS; pg.appendChild(a); }
    if (!SES.length && !gorseller.length) pg.appendChild(el('div', 'bos', 'Bu ders için henüz podcast ya da görsel yok.'));
    function kapat() { ort.remove(); pn.remove(); panelAcik = null; }
    ort.onclick = function () { katmanKapat(kapat); }; x.onclick = function () { katmanKapat(kapat); };
    AR.appendChild(ort); AR.appendChild(pn); panelAcik = pn; boyaCalan(pg);
    katmanAc(kapat);
  }

  // ── çalar çubuğu
  var ca = el('div', 'ca'); ca.hidden = true;
  var c1 = el('div', 'c1'), c2 = el('div', 'c2');
  var bOy = dug('yb ana', '▶', 'Oynat'), ct = el('div', 'ct'), ctb = el('b'), cts = el('small'), bBl = dug('yb', '☰', 'Parçalar'), bX = dug('yb', '✕', 'Kapat');
  ct.appendChild(ctb); ct.appendChild(cts); c1.appendChild(bOy); c1.appendChild(ct); c1.appendChild(bBl); c1.appendChild(bX);
  var bG = dug('yb', '−15', '15 saniye geri'), cz = el('div', 'cz'), yol = el('div', 'yol'), dol = el('div', 'dol'), bt = el('div', 'bt'), bI = dug('yb', '+15', '15 saniye ileri');
  var zm = el('div', 'zm'), hs = el('select'); hs.setAttribute('aria-label', 'Hız');
  HIZLAR.forEach(function (v) { var op = el('option', '', hizYaz(v)); op.value = String(v); hs.appendChild(op); });
  cz.appendChild(yol); cz.appendChild(dol); cz.appendChild(bt);
  c2.appendChild(bG); c2.appendChild(cz); c2.appendChild(bI); c2.appendChild(zm); c2.appendChild(hs);
  ca.appendChild(c1); ca.appendChild(c2); AR.appendChild(ca);
  bOy.onclick = oynatDur; bG.onclick = function () { atla(-15); }; bI.onclick = function () { atla(15); };
  hs.onchange = function () { hizKoy(parseFloat(hs.value)); };
  bX.onclick = function () { try { au.pause(); } catch (e) { /* yok */ } ca.hidden = true; ana.style.setProperty('--ust', '0px'); fab.style.removeProperty('--ust'); herkes(); };
  bBl.onclick = function () { bolumListesi(); };
  var ckSes = null;
  function ckCiz() {
    if (ckSes === simdi) return; ckSes = simdi;
    Array.prototype.slice.call(cz.querySelectorAll('.ck')).forEach(function (x) { x.remove(); });
    var dur = simdi.sn || 1;
    (simdi.bol || []).forEach(function (b, i) { if (!i) return; var k = el('div', 'ck'); k.style.left = (100 * b.t / dur) + '%'; cz.insertBefore(k, bt); });
  }
  function oynaticiAc() { ca.hidden = false; requestAnimationFrame(function () { ana.style.setProperty('--ust', (ca.offsetHeight + 8) + 'px'); }); herkes(); }
  function caCiz() {
    if (!simdi) return;
    ckCiz();
    var dur = isFinite(au.duration) ? au.duration : simdi.sn, t = au.currentTime || 0, oy = !au.paused && au.src && au.src !== SESSIZ;
    var i = bolumBul(simdi, t), b = (simdi.bol || [])[i];
    ctb.textContent = b && simdi.bol.length > 1 ? b.ad : simdi.ad;
    if (durumM) { cts.textContent = durumM; cts.className = durumO < 0 ? 'du' : ''; }
    else { cts.className = ''; cts.textContent = (b && simdi.bol.length > 1 ? simdi.ad + ' · parça ' + (i + 1) + '/' + simdi.bol.length : (simdi.tur || 'Podcast')); }
    bOy.textContent = oy ? '❚❚' : '▶'; bOy.setAttribute('aria-label', oy ? 'Duraklat' : 'Oynat');
    var o = dur ? Math.min(1, t / dur) : 0; dol.style.width = (o * 100) + '%'; bt.style.left = (o * 100) + '%';
    zm.textContent = sn(t) + ' / ' + sn(dur); hs.value = String(au.playbackRate || hiz());
  }
  dinleyici.push(caCiz);
  dinleyici.push(function () { SERITLER.forEach(boyaCalan); if (panelAcik) boyaCalan(panelAcik); });
  (function () {   // ilerleme çubuğunda sürükleyerek konum
    var basili = false;
    function konum(e) { var r = cz.getBoundingClientRect(), o = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); var dur = isFinite(au.duration) ? au.duration : (simdi && simdi.sn); if (dur) au.currentTime = o * dur; }
    cz.addEventListener('pointerdown', function (e) { if (!simdi) return; basili = true; try { cz.setPointerCapture(e.pointerId); } catch (er) { /* yok */ } konum(e); });
    cz.addEventListener('pointermove', function (e) { if (basili) konum(e); });
    cz.addEventListener('pointerup', function () { basili = false; }); cz.addEventListener('pointercancel', function () { basili = false; });
  })();
  function bolumListesi() {
    if (!simdi) return;
    var ort = el('div', 'ort'), bl = el('div', 'bl'), pu = el('div', 'pu'), x = dug('x', '✕', 'Kapat'), pg = el('div', 'pg');
    pu.appendChild(el('b', '', simdi.ad)); pu.appendChild(x); bl.appendChild(pu); bl.appendChild(pg);
    if (simdi.oz) pg.appendChild(el('div', 'bos', simdi.oz));
    OGE.filter(function (o) { return o.tur === 'parca' && o.ses === simdi; }).forEach(function (o) { pg.appendChild(satir(o)); });
    function kapat() { ort.remove(); bl.remove(); var j = dinleyici.indexOf(boya); if (j >= 0) dinleyici.splice(j, 1); }
    function boya() { boyaCalan(pg); }
    dinleyici.push(boya); boya();
    ort.onclick = function () { katmanKapat(kapat); }; x.onclick = function () { katmanKapat(kapat); };
    pg.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.sat')) setTimeout(function () { katmanKapat(kapat); }, 150); });
    AR.appendChild(ort); AR.appendChild(bl); katmanAc(kapat);
  }

  // ── bakış: infografik / slayt sayfaları (yakınlaştır, sürükle, yana sürükleyince sonraki sayfa). Ses çalmaya devam eder.
  function bak(n) {
    var k = el('div', 'bk'), ust = el('div', 'bu'), bas = el('b', '', n.ad), kap = dug('', '✕', 'Kapat'), sah = el('div', 'bs'), alt = el('div', 'ba');
    ust.appendChild(bas); k.appendChild(ust); k.appendChild(sah); k.appendChild(alt); AR.appendChild(k);
    var temizle = [], eskiT = d.documentElement.style.overflow; d.documentElement.style.overflow = 'hidden';
    function kapat() { temizle.forEach(function (f) { try { f(); } catch (e) { /* yok */ } }); k.remove(); d.documentElement.style.overflow = eskiT; }
    var dizi = n.dizi, i = n.i || 0, z = 1, zw = 1, x = 0, y = 0;
    var img = el('img'); img.draggable = false; img.alt = ''; sah.appendChild(img);
    var bilgi = el('div', 'bi', 'Açılıyor…'); sah.appendChild(bilgi);
    var eksi = dug('', '−', 'Uzaklaştır'), arti = dug('', '+', 'Yakınlaştır'), geri = dug('', '‹', 'Önceki'), ileri = dug('', '›', 'Sonraki');
    if (dizi.length > 1) { ust.appendChild(geri); ust.appendChild(ileri); }
    ust.appendChild(eksi); ust.appendChild(arti); ust.appendChild(kap);
    kap.onclick = function () { katmanKapat(kapat); };
    function uygula() { img.style.transform = 'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px)) scale(' + z + ')'; }
    function pay() { var r = sah.getBoundingClientRect(); return { x: Math.max(0, (img.offsetWidth * z - r.width) / 2), y: Math.max(0, (img.offsetHeight * z - r.height) / 2) }; }
    function sinirla() { var p = pay(); x = Math.min(p.x, Math.max(-p.x, x)); y = Math.min(p.y, Math.max(-p.y, y)); }
    function zum(v, px, py) {
      var r = sah.getBoundingClientRect(), eski = z;
      z = Math.min(Math.max(8, zw * 4), Math.max(1, v));
      var cx = px == null ? 0 : px - (r.left + r.width / 2), cy = py == null ? 0 : py - (r.top + r.height / 2);
      x = cx - (cx - x) * z / eski; y = cy - (cy - y) * z / eski;
      if (z === 1) { x = 0; y = 0; }
      sinirla(); uygula();
    }
    function genislige() { var r = sah.getBoundingClientRect(); zw = img.offsetWidth ? Math.max(1, r.width / img.offsetWidth) : 1; z = zw; x = 0; y = 1e9; sinirla(); uygula(); }
    function goster() {
      var o = dizi[i]; bas.textContent = o.ad + (dizi.length > 1 ? '  ·  ' + (i + 1) + ' / ' + dizi.length : '');
      z = 1; zw = 1; x = 0; y = 0; uygula(); img.removeAttribute('src'); bilgi.hidden = false; bilgi.textContent = 'Açılıyor…';
      cozUrl(o.url, tipBul(o.d)).then(function (u) {
        if (dizi[i] !== o) return;
        img.onload = function () { bilgi.hidden = true; genislige(); };
        img.src = u;
        var j = dizi[(i + 1) % dizi.length]; if (dizi.length > 1 && j !== o) cozUrl(j.url, tipBul(j.d)).catch(function () { /* yok */ });
      }).catch(function () { bilgi.textContent = '⚠ Açılamadı'; });
    }
    function git(s) { if (dizi.length < 2) return; i = (i + s + dizi.length) % dizi.length; goster(); }
    geri.onclick = function () { git(-1); }; ileri.onclick = function () { git(1); };
    arti.onclick = function () { zum(z * 1.5); }; eksi.onclick = function () { zum(z / 1.5); };
    var p = new Map(), b0 = null, son = 0;
    function uzak() { var v = Array.from(p.values()); return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) || 1; }
    function orta() { var v = Array.from(p.values()); return { x: (v[0].x + v[1].x) / 2, y: (v[0].y + v[1].y) / 2 }; }
    function basla(px, py) { b0 = { z: z, x: x, y: y, d: p.size === 2 ? uzak() : 0, px: px, py: py, t: Date.now(), yp: pay().x }; }
    sah.addEventListener('pointerdown', function (e) { try { sah.setPointerCapture(e.pointerId); } catch (er) { /* yok */ } p.set(e.pointerId, { x: e.clientX, y: e.clientY }); basla(e.clientX, e.clientY); });
    sah.addEventListener('pointermove', function (e) {
      if (!p.has(e.pointerId) || !b0) return;
      p.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (p.size === 2 && b0.d) { var m2 = orta(); zum(b0.z * uzak() / b0.d, m2.x, m2.y); b0.d = uzak(); b0.z = z; return; }
      if (p.size === 1) { x = b0.x + (e.clientX - b0.px); y = b0.y + (e.clientY - b0.py); sinirla(); uygula(); }
    });
    function birak(e) {
      if (!p.has(e.pointerId)) return; p.delete(e.pointerId);
      if (b0 && p.size === 0) {
        var dx = e.clientX - b0.px, dy = e.clientY - b0.py, dt = Date.now() - b0.t;
        if (b0.yp < 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) git(dx < 0 ? 1 : -1);
        else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && dt < 300) {
          var t = Date.now();
          if (t - son < 320) { son = 0; if (Math.abs(z - zw) < 0.02 && zw > 1.05) zum(1); else if (Math.abs(z - zw) < 0.02) zum(2.5, e.clientX, e.clientY); else genislige(); }
          else son = t;
        }
      }
      if (p.size === 1) { var v = Array.from(p.values())[0]; basla(v.x, v.y); }
    }
    sah.addEventListener('pointerup', birak); sah.addEventListener('pointercancel', birak);
    sah.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey || pay().y < 1) zum(z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
      else { x -= e.deltaX; y -= e.deltaY; sinirla(); uygula(); }
    }, { passive: false });
    function tus(e) {
      if (e.key === 'Escape') { katmanKapat(kapat); return; }
      if (e.key === 'ArrowRight') git(1); else if (e.key === 'ArrowLeft') git(-1);
      else if (e.key === 'ArrowDown') { y -= 120; sinirla(); uygula(); } else if (e.key === 'ArrowUp') { y += 120; sinirla(); uygula(); }
      else if (e.key === '+' || e.key === '=') zum(z * 1.25); else if (e.key === '-') zum(z / 1.25);
    }
    addEventListener('keydown', tus); temizle.push(function () { removeEventListener('keydown', tus); });
    // alttaki küçük çalar: bakarken de durdur / ileri-geri / hız
    var ag = dug('yb', '−15', '15 saniye geri'), ao = dug('yb ana', '▶', 'Oynat'), ai = dug('yb', '+15', '15 saniye ileri');
    var at = el('div', 'ct'), atb = el('b'), ats = el('small'); at.appendChild(atb); at.appendChild(ats);
    var hs2 = el('select'); hs2.setAttribute('aria-label', 'Hız');
    HIZLAR.forEach(function (v) { var op = el('option', '', hizYaz(v)); op.value = String(v); hs2.appendChild(op); });
    hs2.style.cssText = 'background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:10px;height:40px;padding:0 6px';
    hs2.onchange = function () { hizKoy(parseFloat(hs2.value)); };
    alt.appendChild(ag); alt.appendChild(ao); alt.appendChild(ai); alt.appendChild(at); alt.appendChild(hs2);
    ag.onclick = function () { atla(-15); }; ai.onclick = function () { atla(15); }; ao.onclick = oynatDur;
    function ab() {
      if (!simdi) { alt.hidden = true; return; }
      alt.hidden = false;
      var dur = isFinite(au.duration) ? au.duration : simdi.sn, t = au.currentTime || 0, oy = !au.paused && au.src && au.src !== SESSIZ;
      var bi = bolumBul(simdi, t), bb = (simdi.bol || [])[bi];
      atb.textContent = bb && simdi.bol.length > 1 ? bb.ad : simdi.ad; ats.textContent = sn(t) + ' / ' + sn(dur);
      ao.textContent = oy ? '❚❚' : '▶'; hs2.value = String(au.playbackRate || hiz());
    }
    dinleyici.push(ab); temizle.push(function () { var j = dinleyici.indexOf(ab); if (j >= 0) dinleyici.splice(j, 1); });
    ab(); goster(); katmanAc(kapat);
  }

  // ── başlat: dizini çöz, düğmeyi koy, başlıkları tara (içerik sonradan gelirse yeniden tara)
  function baslat() {
    cozBuf(KOK + 'ortak/medya/' + DERS + '.json.kilit').then(function (buf) {
      hazirla(JSON.parse(new TextDecoder().decode(buf)));
      if (!SES.length && !OGE.length) return;
      d.body.appendChild(ana);
      fabCiz(); taraBasliklar();
      var bekle = null;
      new MutationObserver(function (ml) {
        for (var i = 0; i < ml.length; i++) { var t = ml[i].target; if (t && t.closest && t.closest('[data-myr]')) continue; if (bekle) clearTimeout(bekle); bekle = setTimeout(function () { taraBasliklar(); fabCiz(); }, 450); return; }
      }).observe(d.body, { childList: true, subtree: true });
      addEventListener('hashchange', function () { setTimeout(function () { taraBasliklar(); fabCiz(); }, 300); });
      window.__myr = { DZ: DZ, OGE: OGE, SES: SES, au: au, cal: cal, simdi: function () { return simdi; }, eslestir: eslestir, panelAc: panelAc };
    }).catch(function () { /* dizin yok ya da anahtar uymuyor: hiçbir şey gösterme */ });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
