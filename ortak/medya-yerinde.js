// Atmosfer Akademisi · içkin medya + mini oynatıcı (ortak/medya-yerinde.js, sürüm 2).
// Ders sayfalarının İÇİNDE: ilgili başlığın altında o kısma ait podcast KONUSU (o saniyeden çalar), infografik, slayt sayfası.
// TEK mini oynatıcı (ders sayfaları ve Dinle kitaplığı aynı bileşeni kullanır), İÇ İÇE kalıp. Görünen satırda YALNIZ yedi öğe:
//   10 sn geri · oynat / duraklat · 10 sn ileri · hız − [değer] hız + (0,25 adım; 0,5–3,0; tek dokunuş) · «daha».
//   «Daha» → kategoriler → alt dallar: Konular (okunur liste, önceki / sonraki) · Görsel (göster, boyut, yüzen pencere, seçenekler)
//   · Podcastler (bu sayfayla ilgili + dersin öbür podcastleri) · Kapat.
// İlerleme çizgisinde konu çentikleri (dokun → o konu; üzerine gel → konu adı). Çalan konuya özgü görsel oynatıcıyla BİRLİKTE
// görünür, konu değişince kendiliğinden değişir, boyu sürüklenerek ayarlanır (saklanır). İnfografik / slayt küçük yüzen pencerede
// açılır (ortak/pencere.js AbPencere; yeni sekme yok), ses sürer. Klavye: ← / → 10 sn · boşluk · [ ve ] hız.
// ANA KURAL: yalnız parola girilmiş cihazda çalışır (ortak/gizli.js ya da Dinle sayfası yükler); anahtar yoksa hiçbir şey çizmez.
// Dış arayüz: window.AbMedya = { cal(podcast, parca), durum(), git(saniye), oynat(), duraklat(), atla(sn), hiz(v), konu(i), kapat(),
//   dizin(ders), liste(sekme), pencere(oge), gorsel: { ekle(saglayici), ac(), kapat(), yenile() } }
//   belge olayları: abmedya:hazir · abmedya:konu {podcast, ders, parca, ad, t, son, k, toplam} · abmedya:zaman {podcast, parca, t, sure, caliyor, hiz}
//   (saniyede en çok 1) · abmedya:durum {acik, caliyor, …}. Yer ayırma: html.abmedya-acik + --abmedya-alt (oynatıcının kapladığı alt boy).
// Tam ekran kabuğu (ortak/kabuk.js, çerçeve «abkabuk»): ses üst belgede yaşar, sayfa değişse de çalmayı sürdürür; arayüz kabuktaki sayfada çizilir.
// Veri: ortak/medya/<ders>.json.kilit (şifreli dizin: ses + konular, görseller, slayt sayfaları); dosyalar şifreli (.kilit).
// Kaynak: ereader-studio/tools/sc_sinav/cikarim_izle/ickin/medya-yerinde.js
(function () {
  'use strict';
  if (window.akMedyaYerinde) return;
  var W = window, d = document, P = location.pathname;
  var UST = true; try { UST = W.top === W; } catch (e) { UST = false; }
  var KABUKTA = false; try { KABUKTA = !UST && W.name === 'abkabuk' && W.parent === W.top; } catch (e) { KABUKTA = false; }
  if (!UST && !KABUKTA) return;
  var ANAHTAR = 'ak-defter-anahtar';
  function anahtarVar() { try { var x = JSON.parse(localStorage.getItem(ANAHTAR) || 'null'); return !!(x && x.k); } catch (e) { return false; } }
  if (!anahtarVar()) return;
  W.akMedyaYerinde = 2;
  var BETIK = (d.currentScript && d.currentScript.src) || '';
  var KOK = new URL('../', BETIK || location.href).href;
  var KITAPLIK = /\/soru-cozum\/dinle\//.test(P);   // Dinle sayfası: kitaplık sayfanın kendisi; burada yalnız oynatıcı çizilir

  // ── hangi ders? (adres → ders; ders sayfası değilse başlık şeridi / düğme yok, yalnız süren oynatıcı)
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
  for (var ki = 0; ki < KURAL.length && !DERS && !KITAPLIK; ki++) {
    var km = P.toLowerCase().match(KURAL[ki][0]);
    if (km) DERS = KURAL[ki][1] === 1 ? km[1] : KURAL[ki][1];
  }

  // ── küçük yardımcılar
  function al(k, v) { try { var x = localStorage.getItem(k); return x == null ? v : x; } catch (e) { return v; } }
  function koy(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* özel pencere */ } }
  function sn(t) { t = Math.max(0, t | 0); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function hizYaz(v) { return v.toFixed(2).replace(/0$/, '').replace('.', ',') + '×'; }
  function sinir(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function nrm(s) {
    return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ö/g, 'o').replace(/ç/g, 'c').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function tipBul(d0) { return /\.webp\./.test(d0) ? 'image/webp' : /\.png\./.test(d0) ? 'image/png' : /\.jpe?g\./.test(d0) ? 'image/jpeg' : /\.m4a\./.test(d0) ? 'audio/mp4' : 'application/octet-stream'; }
  var DUR = ' nedir neden nasil icin olan veya gibi daha kadar soru cozum ornek adim konu ozet ozeti giris bolum ders temel genel hizli tekrar kisa ikinci birinci ucuncu sonuc uzerine hakkinda ';
  function kokler(t) { return nrm(t).split(' ').filter(function (w) { return w.length >= 4 && DUR.indexOf(' ' + w + ' ') < 0; }).map(function (w) { return w.slice(0, 5); }); }

  // ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  // ÇEKİRDEK: ses öğesi, dizinler, şifre çözme, çalma durumu. Belgeye bağlı değildir; tam ekran kabuğunda üst belgedeki
  // çekirdek kullanılır (sayfa değişse de ses sürer), arayüz her sayfada yeniden çizilir.
  // ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  function cekirdekKur() {
    var HIZ = 'ak-medya-hiz', KONUM = 'ak-medya-konum:', SON = 'ak-medya-son', HIZ_EN_AZ = 0.5, HIZ_EN_COK = 3, HIZ_ADIM = 0.25;
    var SESSIZ = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    var C = { surum: 2, DZ: {}, simdi: null, acik: false, durumM: '', durumO: 0, sira: [], yeni: true };
    var au = C.au = new Audio(); au.preload = 'auto'; au.setAttribute('playsinline', '');
    var hedefT = null, bekleyenT = 0, yukleniyor = null, yukluSes = null, kilitAcik = false, sonYaz = 0, aboneler = [];

    // aboneler: her arayüz kendi penceresiyle yazılır; sayfası değişmiş (ölü) abone kendiliğinden düşer
    C.abone = function (f, w) { aboneler.push({ f: f, w: w, b: w.document }); };
    C.birak = function (f) { aboneler = aboneler.filter(function (a) { return a.f !== f; }); };
    function herkes() {
      for (var i = aboneler.length - 1; i >= 0; i--) {
        var a = aboneler[i], canli = true;
        try { canli = a.w.document === a.b; } catch (e) { canli = false; }
        if (!canli) { aboneler.splice(i, 1); continue; }
        try { a.f(); } catch (e) { try { console.error('[AbMedya]', e); } catch (e2) { /* yok */ } }
      }
    }
    C.haber = herkes;
    function durum(mm, o) { C.durumM = mm; C.durumO = o; herkes(); }

    // şifre çözme (anahtar: localStorage, ham 32 bayt, AES-GCM; dosya = 12 bayt IV + şifreli)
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
    C.cozUrl = function (url, tip, ilerle, ses) {
      if (onb[url]) return Promise.resolve(onb[url]);
      return cozBuf(url, ilerle).then(function (duz) {
        var u = URL.createObjectURL(new Blob([duz], { type: tip }));
        onb[url] = u; onbSira.push(url);
        var sesler = onbSira.filter(function (x) { return /\.m4a\.kilit$/.test(x); });
        while (ses && sesler.length > 3) {
          var at = sesler.shift();
          if (C.simdi && C.simdi.url === at) continue;
          try { URL.revokeObjectURL(onb[at]); } catch (e) { /* yok */ }
          delete onb[at]; onbSira = onbSira.filter(function (x) { return x !== at; });
        }
        return u;
      });
    };

    // dizin: ses (konulu), görseller, slaytlar → eşleştirilecek öğeler
    function hazirla(dz) {
      var tb = (dz.tb || []).map(function (b) { return new URL(b, KOK).href; });
      var df = {}, OGE = dz.OGE = [], SES = dz.SES = [];
      function say(an) { (an || []).forEach(function (k) { var n = nrm(k); if (n) df[n] = (df[n] || 0) + 1; }); }
      (dz.ses || []).forEach(function (s, si) {
        s.url = tb[s.b || 0] + s.d; s.i = si; s.ders = dz.ders; s.dz = dz; s.kim = dz.ders + '/' + s.d; s.P = [];
        if (!s.bol || !s.bol.length) s.bol = [{ t: 0, ad: s.ad, oz: s.oz || '', an: s.an || [], k: s.k || [] }];
        s.bol.forEach(function (b, bi, arr) {
          var o = { tur: 'parca', ses: s, bi: bi, t: b.t, son: bi + 1 < arr.length ? arr[bi + 1].t : s.sn, ad: b.ad, oz: b.oz || '', an: b.an || [], k: b.k || [] };
          o.metin = nrm(o.ad + ' ' + o.oz + ' ' + o.an.join(' '));
          OGE.push(o); s.P.push(o); say(o.an);
        });
        s.metin = nrm(s.ad + ' ' + (s.oz || '') + ' ' + (s.an || []).join(' '));
        SES.push(s);
      });
      (dz.gor || []).forEach(function (g) {
        g.url = tb[g.b || 0] + g.d;
        var o = { tur: 'gorsel', g: g, ad: g.ad, an: g.an || [], k: g.k || [], konu: g.konu, grup: g.g };
        o.metin = nrm(o.ad + ' ' + o.an.join(' '));
        OGE.push(o); say(o.an);
      });
      (dz.sl || []).forEach(function (sl) {
        (sl.s || []).forEach(function (p, pi) {
          p.url = tb[sl.b || 0] + p.d;
          var o = { tur: 'slayt', sl: sl, pi: pi, ad: sl.ad, sad: p.ad, an: (p.an || []).slice(), k: (p.k || []).slice(), konu: sl.konu, grup: sl.g };  // sayfa kendi sözcükleriyle eşleşir
          o.metin = nrm((p.ad || '') + ' ' + o.an.join(' '));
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
      return dz;
    }
    C.dizin = function (ders) {
      if (!C.DZ[ders]) {
        C.DZ[ders] = cozBuf(KOK + 'ortak/medya/' + ders + '.json.kilit').then(function (buf) { return hazirla(JSON.parse(new TextDecoder().decode(buf))); });
        C.DZ[ders].catch(function () { delete C.DZ[ders]; });
      }
      return C.DZ[ders];
    };
    C.sesBul = function (dz, kim) {
      var dd = String(kim).split('/').pop();
      for (var i = 0; i < dz.SES.length; i++) { var s = dz.SES[i]; if (s.kim === kim || s.d === dd || s.d.indexOf(dd) === 0) return s; }
      return null;
    };
    function skor(o, metin) { var s = 0; for (var i = 0; i < o.re.length; i++) if (o.re[i].re.test(metin)) s += o.re[i].w; return s; }
    C.skor = skor;
    // başlık / sayfa metni → ilgili öğeler (başlıktaki içerik sözcükleri öğe adında da geçiyorsa güçlü işaret)
    C.eslestir = function (dz, metin, esik, enCok, baslik, kz) {
      var n = nrm(metin), L = [];
      if (n.length < 3) return L;
      var bk = baslik ? kokler(metin) : [];
      dz.OGE.forEach(function (o) {
        var s = skor(o, n);
        if (kz && o.k.indexOf(kz) >= 0) s += 1;   // adım adım sayfasında o konuya ait öğe öne çıkar
        if (bk.length) {
          var ortak = 0; bk.forEach(function (k) { if (o.adK[k]) ortak++; });
          if (ortak >= 2 || (ortak === 1 && bk.length === 1)) s += 1.5 * Math.min(ortak, 2);
        }
        if (s >= esik) L.push({ o: o, s: s });
      });
      L.sort(function (a, b) { return b.s - a.s; });
      var gor = {}, out = [];   // aynı podcastin bitişik konuları ve aynı slaytın sayfaları tek sırada yığılmasın
      L.forEach(function (x) {
        var key = x.o.tur === 'parca' ? 'p' + x.o.ses.i : x.o.tur === 'slayt' ? 's' + x.o.sl.ad : 'g' + x.o.g.d;
        gor[key] = (gor[key] || 0) + 1;
        if (gor[key] <= (x.o.tur === 'parca' ? 2 : 1)) out.push(x);
      });
      return out.slice(0, enCok || 6);
    };
    // çalan konuya özgü görseller: en iyi slayt sayfası + en iyi infografik (iki yönlü sözcük eşleşmesi + ortak konu kimliği).
    // Konuya özgü bir şey yoksa podcastin geneline uyan görsel (genel: true); o da yoksa boş (arayüz sade konu özetini gösterir).
    C.gorselBul = function (o) {
      if (o.gb) return o.gb;
      var dz = o.ses.dz, s = o.ses, en = { slayt: null, gorsel: null }, gen = { slayt: null, gorsel: null };
      dz.OGE.forEach(function (v) {
        if (v.tur === 'parca') return;
        var ort = 0; o.k.forEach(function (k) { if (v.k.indexOf(k) >= 0) ort++; });
        var p = skor(v, o.metin) + 0.7 * skor(o, v.metin) + 1.5 * Math.min(ort, 2);
        if (p >= 2.2 && (!en[v.tur] || p > en[v.tur].s)) en[v.tur] = { o: v, s: p };
        var ort2 = 0; (s.k || []).forEach(function (k) { if (v.k.indexOf(k) >= 0) ort2++; });
        var q = 0.6 * skor(v, s.metin) + 1.2 * Math.min(ort2, 2) + (s.konu && v.konu === s.konu ? 2 : 0) + 0.35 * p;
        if (q >= 2 && (!gen[v.tur] || q > gen[v.tur].s)) gen[v.tur] = { o: v, s: q, genel: true };
      });
      var L = [];
      ['slayt', 'gorsel'].forEach(function (t) { var x = en[t] || gen[t]; if (x) L.push(x); });
      L.sort(function (a, b) { return (a.genel ? 1 : 0) - (b.genel ? 1 : 0) || b.s - a.s; });
      o.gb = L; return L;
    };

    // çalar
    C.hiz = function () { var v = parseFloat(al(HIZ, '1')); if (!isFinite(v)) v = 1; return sinir(Math.round(v / HIZ_ADIM) * HIZ_ADIM, HIZ_EN_AZ, HIZ_EN_COK); };
    C.hizKoy = function (v) { v = sinir(Math.round(v / HIZ_ADIM) * HIZ_ADIM, HIZ_EN_AZ, HIZ_EN_COK); koy(HIZ, String(v)); au.defaultPlaybackRate = v; au.playbackRate = v; herkes(); return v; };
    C.hizAdim = function (yon) { return C.hizKoy(C.hiz() + yon * HIZ_ADIM); };
    C.yuklu = function () { return !!C.simdi && yukluSes === C.simdi && /^blob:/.test(au.src || ''); };   // yüklü ses şimdiki podcaste mi ait
    C.caliyor = function () { return C.yuklu() && !au.paused; };
    C.t = function () { return C.yuklu() ? (au.currentTime || 0) : bekleyenT; };
    C.sure = function () { var s = C.simdi; if (!s) return 0; return (C.yuklu() && isFinite(au.duration) && au.duration > 0 ? au.duration : s.sn) || 0; };
    C.bolumBul = function (s, t) { var b = s.bol || [], i = b.length - 1; while (i > 0 && b[i].t > t + 0.5) i--; return Math.max(0, i); };
    function sesKilidiAc() {   // iOS: ilk dokunuşta öğeyi aç ki şifre çözüldükten sonraki play() reddedilmesin
      if (kilitAcik || /^blob:/.test(au.src || '')) return;
      try { au.src = SESSIZ; var p = au.play(); if (p && p.then) p.then(function () { kilitAcik = true; if (au.src === SESSIZ) au.pause(); }, function () { /* yok */ }); } catch (e) { /* yok */ }
    }
    function sonYaz2() {
      var s = C.simdi; if (!s) return;
      koy(SON, JSON.stringify({ p: s.kim, t: C.t() | 0, z: Date.now(), a: C.acik ? 1 : 0, c: C.caliyor() ? 1 : 0 }));
    }
    C.sonYaz = sonYaz2;
    C.sonOku = function () { try { return JSON.parse(al(SON, 'null')); } catch (e) { return null; } };
    C.konumAl = function (dosya) { return +al(KONUM + dosya, 0) || 0; };
    C.cal = function (s, t) {   // s: ses öğesi; t: başlangıç saniyesi ya da null (kaldığı yer)
      sesKilidiAc();
      C.acik = true;
      if (C.simdi === s && C.yuklu()) {
        if (t != null) au.currentTime = t;
        var p0 = au.play(); if (p0 && p0.catch) p0.catch(function () { herkes(); });
        herkes(); return;
      }
      if (C.simdi && C.yuklu()) koy(KONUM + C.simdi.d, String(au.currentTime | 0));   // önceki podcastin yeri
      C.simdi = s; yukluSes = null; hedefT = t; bekleyenT = t != null ? t : C.konumAl(s.d);
      var benim = yukleniyor = {};
      try { au.pause(); } catch (e) { /* yok */ }
      durum('Açılıyor…', 0.02); medyaOturum(s);
      C.cozUrl(s.url, 'audio/mp4', function (p) { if (yukleniyor === benim) durum('Açılıyor… %' + Math.round(p * 100), p); }, true).then(function (u) {
        if (yukleniyor !== benim) return;
        au.src = u; yukluSes = s; au.defaultPlaybackRate = C.hiz(); au.playbackRate = C.hiz();
        au.addEventListener('loadedmetadata', function () {
          var dur = isFinite(au.duration) ? au.duration : s.sn, kal = C.konumAl(s.d);
          if (hedefT != null) au.currentTime = Math.min(hedefT, Math.max(0, dur - 1));
          else if (kal > 5 && kal < dur - 10) au.currentTime = Math.max(0, kal - 3);
          au.playbackRate = C.hiz();
        }, { once: true });
        durum('', 1);
        var p = au.play(); if (p && p.catch) p.catch(function () { herkes(); });
      }).catch(function (e) {
        if (yukleniyor !== benim) return;
        durum(e && e.message === 'anahtar' ? 'Bu cihazda parola girilmemiş.' : 'Açılamadı. Bağlantını denetleyip yeniden dene.', -1);
      });
    };
    // çalmadan hazır beklet (başka sayfadan gelince kaldığın yer): dosya ancak «oynat»a basınca iner
    C.beklet = function (s, t) {
      if (C.simdi) return;
      C.simdi = s; C.acik = true; bekleyenT = t || 0; hedefT = t || null; C.durumM = ''; C.durumO = 0; herkes();
    };
    C.oynatDur = function () {
      var s = C.simdi; if (!s || (C.durumO > 0 && C.durumO < 1)) return;
      if (C.durumO < 0 || !C.yuklu()) return C.cal(s, bekleyenT > 0 ? bekleyenT : null);
      if (au.paused) { var p = au.play(); if (p && p.catch) p.catch(function () { /* yok */ }); } else au.pause();
    };
    C.git = function (t) {
      var s = C.simdi; if (!s) return;
      t = sinir(+t || 0, 0, Math.max(0, C.sure() - 0.5));
      if (C.yuklu()) au.currentTime = t; else { bekleyenT = t; hedefT = t; }
      herkes();
    };
    C.atla = function (x) { if (C.simdi) C.git(C.t() + x); };
    C.konuKomsu = function (yon) {
      var s = C.simdi; if (!s) return;
      var t = C.t(), i = C.bolumBul(s, t), j = yon > 0 ? i + 1 : (t - s.bol[i].t > 4 ? i : i - 1);
      if (j < 0) j = 0;
      if (s.bol[j]) C.git(s.bol[j].t);
    };
    C.kapat = function () {
      try { au.pause(); } catch (e) { /* yok */ }
      yukleniyor = null; C.acik = false; C.durumM = ''; if (C.durumO < 1) C.durumO = 0; sonYaz2(); herkes();
    };
    au.addEventListener('timeupdate', function () {
      if (!C.simdi || !C.yuklu()) return;
      var t2 = Date.now();
      if (t2 - sonYaz > 4000) { sonYaz = t2; koy(KONUM + C.simdi.d, String(au.currentTime | 0)); sonYaz2(); }
      herkes();
    });
    ['play', 'pause', 'ratechange', 'loadedmetadata', 'durationchange', 'seeked'].forEach(function (e) { au.addEventListener(e, herkes); });
    au.addEventListener('pause', function () { if (C.simdi && C.yuklu()) { koy(KONUM + C.simdi.d, String(au.currentTime | 0)); sonYaz2(); } });
    au.addEventListener('ended', function () {
      var s = C.simdi; if (!s) return;
      koy(KONUM + s.d, '0');
      var i = C.sira.indexOf(s);
      if (i >= 0 && C.sira[i + 1]) C.cal(C.sira[i + 1], 0); else herkes();
    });
    function medyaOturum(s) {
      if (!('mediaSession' in navigator)) return;
      try {
        navigator.mediaSession.metadata = new W.MediaMetadata({ title: s.ad, artist: s.dz.ad || '', album: 'Atmosfer Akademisi' });
        var ms = navigator.mediaSession, h = function (a, f) { try { ms.setActionHandler(a, f); } catch (e) { /* yok */ } };
        h('play', function () { C.oynatDur(); }); h('pause', function () { au.pause(); });
        h('seekbackward', function () { C.atla(-10); }); h('seekforward', function () { C.atla(10); });
        h('previoustrack', function () { C.konuKomsu(-1); }); h('nexttrack', function () { C.konuKomsu(1); });
        h('seekto', function (x) { if (x && x.seekTime != null) C.git(x.seekTime); });
      } catch (e) { /* yok */ }
    }
    return C;
  }

  var C = null;
  if (KABUKTA) { try { C = W.top.__abMedyaCekirdek || null; if (C) C.yeni = false; } catch (e) { C = null; } }
  if (!C) C = cekirdekKur();
  if (UST) W.__abMedyaCekirdek = C;
  var au = C.au;

  // ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  // ARAYÜZ (gölge DOM: sayfanın stilleri karışmaz)
  // ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  function sv(ic) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg>'; }
  var YAZI10 = '<text x="12" y="16" text-anchor="middle" font-size="7.4" font-weight="700" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">10</text>';
  var IK = {
    kulak: sv('<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.2" y="13.6" width="4.6" height="7" rx="2.1"/><rect x="16.2" y="13.6" width="4.6" height="7" rx="2.1"/>'),
    oynat: sv('<path d="M8.5 5.6v12.8l10.2-6.4z" fill="currentColor"/>'),
    dur: sv('<rect x="6.6" y="5.2" width="3.9" height="13.6" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5.2" width="3.9" height="13.6" rx="1.2" fill="currentColor" stroke="none"/>'),
    geri10: sv('<path d="M9.3 6H12a7 7 0 1 1-6.06 3.5"/><path d="M12.2 3.1 9.3 6l2.9 2.9"/>' + YAZI10),
    ileri10: sv('<path d="M14.7 6H12a7 7 0 1 0 6.06 3.5"/><path d="M11.8 3.1 14.7 6l-2.9 2.9"/>' + YAZI10),
    eksi: sv('<path d="M6.5 12h11"/>'),
    arti: sv('<path d="M6.5 12h11M12 6.5v11"/>'),
    onceki: sv('<path d="M6.8 6v12"/><path d="M18 6.6v10.8L10 12z" fill="currentColor"/>'),
    sonraki: sv('<path d="M17.2 6v12"/><path d="M6 6.6v10.8l8-5.4z" fill="currentColor"/>'),
    liste: sv('<path d="M9 7h11M9 12h11M9 17h11"/><circle cx="4.6" cy="7" r="1.15" fill="currentColor"/><circle cx="4.6" cy="12" r="1.15" fill="currentColor"/><circle cx="4.6" cy="17" r="1.15" fill="currentColor"/>'),
    gorsel: sv('<rect x="3.5" y="5" width="17" height="14" rx="2.6"/><circle cx="9" cy="10" r="1.5"/><path d="m5 17 4.4-4 3.4 3 2.6-2.2L19 17"/>'),
    kapat: sv('<path d="M6.8 6.8l10.4 10.4M17.2 6.8 6.8 17.2"/>'),
    pencere: sv('<path d="M14 4.5h5.5V10"/><path d="M19.5 4.5 12 12"/><path d="M18 14v3.5a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2H10"/>'),
    slayt: sv('<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M12 16v3.5M8.5 19.5h7"/>'),
    cizelge: sv('<path d="M5 19.5v-8M10 19.5V5M15 19.5v-6M20 19.5V8.5"/>'),
    kart: sv('<rect x="4.5" y="4" width="15" height="16" rx="2.6"/><path d="M8 9h8M8 12.5h8M8 16h4.5"/>'),
    sayfa: sv('<path d="M7 3.5h7L18.5 8v12.5H7z"/><path d="M14 3.5V8h4.5"/>'),
    sahne: sv('<rect x="3.5" y="4.5" width="17" height="13" rx="2.4"/><path d="M10 8.6v4.8l4.4-2.4z" fill="currentColor"/><path d="M8 20.5h8"/>'),
    daha: sv('<circle cx="5.2" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="18.8" cy="12" r="1.7" fill="currentColor" stroke="none"/>'),
    boyut: sv('<path d="M14 4.5h5.5V10"/><path d="M10 19.5H4.5V14"/><path d="M19.5 4.5 13.5 10.5M4.5 19.5l6-6"/>'),
    sol: sv('<path d="M14.5 6 8.5 12l6 6"/>'),
    sag: sv('<path d="M9.5 6l6 6-6 6"/>')
  };
  var TUR_IK = { slayt: IK.slayt, gorsel: IK.cizelge, kart: IK.kart, parca: IK.oynat };
  var TUR_AD = { slayt: 'Slayt sayfası', gorsel: 'İnfografik', kart: 'Konu özeti' };

  var CSS = [
    ':host{all:initial;font-family:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:17px;line-height:1.35;--z:rgba(255,255,255,.95);--zk:#fff;--z2:#eef1f6;--y:#10151f;--s:#48536a;--c:rgba(15,23,42,.15);--v:#1d5fd6;--vy:#fff;--v2:#e4edff;--ht:#b42318;--g:0 10px 34px rgba(15,23,42,.18),0 1px 3px rgba(15,23,42,.1)}',
    ':host([data-tema=koyu]){--z:rgba(24,29,40,.95);--zk:#181d28;--z2:#272f40;--y:#eef2f8;--s:#b9c3d4;--c:rgba(255,255,255,.17);--v:#8fb6ff;--vy:#0b1220;--v2:#22335a;--ht:#ffb4a8;--g:0 10px 34px rgba(0,0,0,.5),0 1px 3px rgba(0,0,0,.4)}',
    '*{box-sizing:border-box;font-family:inherit}[hidden]{display:none!important}',
    'button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation;margin:0}',
    'svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}',
    'button:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--v);outline-offset:1px}',
    // ortak düğme
    '.b{flex:0 1 46px;min-width:36px;width:46px;height:46px;padding:0;border:0;background:transparent;color:var(--y);border-radius:12px;display:grid;place-items:center;cursor:pointer}',
    '.b:hover{background:var(--z2)}.b:active{transform:scale(.93)}.b[aria-pressed=true]{color:var(--v);background:var(--v2)}',
    '.b:disabled{opacity:.32;cursor:default;background:transparent;transform:none}',
    '.b.ana svg{width:38px;height:38px;padding:8px;border-radius:50%;background:var(--v);color:var(--vy)}.b.ana:hover{background:transparent}',
    // başlık altı şerit
    '.sr{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px;font-size:17px;line-height:1.25;color:var(--y)}',
    '.cp{display:inline-flex;align-items:center;gap:7px;max-width:100%;border:1px solid var(--c);background:var(--zk);color:var(--y);border-radius:999px;padding:5px 12px 5px 6px;cursor:pointer;text-align:left;min-height:38px}',
    '.cp:hover{border-color:var(--v)}.cp b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '.cp i{font-style:normal;font-variant-numeric:tabular-nums;flex:none}',
    '.cp .ik,.sat .ik{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--v2);color:var(--v)}.ik svg{width:17px;height:17px}',
    '.cp.calan{border-color:var(--v);background:var(--v2)}.cp.daha{padding:5px 12px;color:var(--v);font-weight:600}',
    '.ac{flex-basis:100%;display:grid;gap:2px;padding:4px 0}',
    // satırlar (konu listesi, öğe listesi)
    '.kn,.sat{display:flex;gap:10px;align-items:flex-start;width:100%;border:0;background:transparent;border-radius:12px;padding:9px 8px;cursor:pointer;text-align:left;color:var(--y);font:inherit;line-height:1.3}',
    '.kn:hover,.sat:hover{background:var(--z2)}.kn.calan,.sat.calan{background:var(--v2)}',
    '.no{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--z2);font-size:17px;font-weight:650;font-variant-numeric:tabular-nums}',
    '.calan .no{background:var(--v);color:var(--vy)}',
    '.m{flex:1;min-width:0}.m b{display:block;font-weight:600;font-size:17px}',
    '.m span{font-size:17px;color:var(--s);margin-top:2px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical}',
    '.kn.calan .m span{display:block;color:var(--y)}',
    '.yn{flex:none;display:flex;align-items:center;gap:6px;padding-top:4px;font-size:17px;font-variant-numeric:tabular-nums}.yn svg{width:17px;height:17px;color:var(--s)}',
    '.bb{font-size:17px;font-weight:650;margin:12px 6px 4px}.bos,.oz{font-size:17px;padding:6px 8px;margin:0}',
    '.ds{border:1px solid var(--c);border-radius:12px;overflow:hidden}.ds>summary{list-style:none;cursor:pointer;padding:10px 12px;display:flex;gap:10px;align-items:baseline}',
    '.ds>summary::-webkit-details-marker{display:none}.ds>summary b{flex:1;font-weight:600;font-size:17px}.ds>summary span{flex:none;font-size:17px;font-variant-numeric:tabular-nums}',
    '.ds .ic{display:grid;gap:2px;padding:0 4px 6px}',
    '.bag{display:block;text-align:center;color:var(--v);font-weight:600;text-decoration:none;padding:12px;font-size:17px}',
    // kulaklık düğmesi: yalnız simge, sol kenara yapışık küçük sekme
    '.fab{position:fixed;z-index:800;left:0;bottom:calc(var(--alt,0px) + var(--fb,14px) + env(safe-area-inset-bottom,0px));width:24px;height:46px;padding:0 2px 0 0;border:1px solid var(--c);border-left:0;border-radius:0 12px 12px 0;transition:bottom .2s;background:var(--z);color:var(--v);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 2px 10px rgba(15,23,42,.14);display:grid;place-items:center;cursor:pointer;opacity:.9}',
    '.fab:hover,.fab:focus-visible{opacity:1}.fab svg{width:18px;height:18px}',
    // oynatıcı
    '.ca{position:fixed;z-index:801;left:0;right:0;bottom:var(--alt,0px);background:var(--z);color:var(--y);-webkit-backdrop-filter:saturate(170%) blur(18px);backdrop-filter:saturate(170%) blur(18px);border-top:1px solid var(--c);padding:0 4px calc(2px + var(--guv,1) * env(safe-area-inset-bottom,0px));user-select:none;-webkit-user-select:none}',
    '.cz{position:relative;height:20px;margin:-10px -4px -4px;cursor:pointer;touch-action:none;outline-offset:-2px}',
    '.cz .yol{position:absolute;left:0;right:0;top:8px;height:4px;background:var(--c)}.cz .dol{position:absolute;left:0;top:8px;height:4px;background:var(--v)}',
    '.cz .ck{position:absolute;top:5px;width:3px;height:10px;margin-left:-1.5px;border-radius:2px;background:var(--y);opacity:.6}',
    '.cz .bt{position:absolute;top:3px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:var(--v);box-shadow:0 0 0 2px var(--zk)}',
    '.bal{position:absolute;bottom:100%;margin-bottom:8px;transform:translateX(-50%);max-width:min(320px,88vw);padding:6px 11px;border-radius:10px;background:var(--y);color:var(--zk);font-size:17px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;box-shadow:var(--g);z-index:5}',
    '.ci{display:flex;align-items:center;justify-content:space-between;gap:4px;height:50px;padding:0 4px}',
    '.sol{display:flex;align-items:center;gap:2px;min-width:0}',
    '.hz{flex:0 0 auto;display:flex;align-items:center;border-radius:14px;background:var(--z2)}',
    '.hz .b{flex:0 0 40px;width:40px;height:40px}.hz .b:hover{background:var(--c)}',
    '.hv{min-width:54px;text-align:center;font-size:17px;font-weight:650;font-variant-numeric:tabular-nums}',
    '.bal.du{background:var(--ht);color:var(--zk)}',
    // liste paneli
    '.pn{position:fixed;z-index:2147482005;left:0;right:0;bottom:calc(var(--alt,0px) + var(--cah,0px) + var(--pnb,0px));max-height:min(66vh,calc(100vh - var(--alt,0px) - var(--cah,0px) - var(--pnb,0px) - 28px));display:flex;flex-direction:column;background:var(--zk);color:var(--y);border-radius:18px 18px 0 0;border:1px solid var(--c);border-bottom:0;box-shadow:var(--g);padding-bottom:calc(var(--kpg,0) * env(safe-area-inset-bottom,0px))}',
    '.pu{flex:none;display:flex;align-items:center;gap:2px;min-height:52px;padding:6px 8px;border-bottom:1px solid var(--c)}',
    '.pu>b{flex:1;min-width:0;font-size:17px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 8px}',
    '.pu .b{flex:0 0 40px;width:40px;height:40px}.pe{flex:none;display:flex;align-items:center;gap:2px}',
    '.zm{font-size:17px;font-variant-numeric:tabular-nums;padding:0 8px}',
    '.kat{align-items:center;min-height:52px}.kat .yn{padding-top:0}.kat .yn svg{width:20px;height:20px}',
    '.sat.dz{cursor:default;align-items:center}.sat.dz:hover{background:transparent}',
    '.mb{flex:0 0 44px;width:44px;height:40px;border-radius:12px;background:var(--z2)}.mb:hover{background:var(--c)}',
    '.an{flex:none;position:relative;width:46px;height:28px;border-radius:14px;background:var(--c)}',
    '.an::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:left .15s}',
    '[aria-pressed=true]>.an{background:var(--v)}[aria-pressed=true]>.an::after{left:21px}',
    '.pg{overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:6px 8px 12px;display:grid;gap:2px;align-content:start}',
    // görsel alanı
    '.gv{position:fixed;z-index:802;left:0;right:0;bottom:calc(var(--alt,0px) + var(--cah,0px));height:var(--gh,230px);display:flex;flex-direction:column;background:var(--zk);color:var(--y);border-top:1px solid var(--c);box-shadow:0 -8px 24px rgba(15,23,42,.12)}',
    '.gt{position:absolute;left:0;right:0;top:-11px;height:24px;cursor:ns-resize;touch-action:none;display:grid;place-items:center;z-index:2}',
    '.gt::after{content:"";width:46px;height:5px;border-radius:3px;background:var(--s);opacity:.6}.gt:hover::after,.gt:focus-visible::after{opacity:1;background:var(--v)}',
    '.gk{display:none}',
    '.gb{flex:none;display:flex;align-items:center;gap:2px;padding:10px 4px 0 12px;min-height:48px}',
    '.gb b{flex:1;min-width:0;font-size:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.gb .b{flex:0 0 38px;width:38px;height:38px}.gb .sy{flex:none;font-size:17px;font-variant-numeric:tabular-nums;padding:0 1px}',
    '.gs{flex:1;min-height:0;position:relative;overflow:hidden;container-type:size}',
    '.gs img{position:absolute;inset:4px 6px 6px;margin:auto;max-width:calc(100% - 12px);max-height:calc(100% - 10px);cursor:zoom-in;background:#fff;border-radius:6px}',
    '.gs iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:var(--zk)}',
    '.gs slot{position:absolute;inset:0;display:block;overflow:auto}',
    '.gs .bi{position:absolute;inset:0;display:grid;place-items:center;font-size:17px;text-align:center;padding:14px}',
    '.kt{position:absolute;inset:0;overflow:auto;padding:6px 18px 16px;display:flex;flex-direction:column;justify-content:center}',
    '.kt h3{margin:0 0 10px;font-size:clamp(21px,3.2cqh + 14px,30px);line-height:1.2;font-weight:650;letter-spacing:-.01em}.kt p{margin:0;font-size:clamp(18px,1.6cqh + 14px,22px);line-height:1.5}',
    // yüzen penceredeki bakış
    '.bk{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--z2);color:var(--y)}',
    '.bs{flex:1;position:relative;overflow:hidden;touch-action:none}',
    '.bs img{position:absolute;left:50%;top:50%;max-width:100%;max-height:100%;transform-origin:center;background:#fff;user-select:none;-webkit-user-select:none;-webkit-user-drag:none;will-change:transform}',
    '.bs .bi{position:absolute;inset:0;display:grid;place-items:center;font-size:17px;text-align:center;padding:20px}',
    '.bu{flex:none;display:flex;align-items:center;justify-content:center;gap:2px;padding:2px 6px;background:var(--zk);border-top:1px solid var(--c)}',
    '.bu .b{flex:0 0 40px;width:40px;height:40px}.bu .sy{font-size:17px;font-variant-numeric:tabular-nums;min-width:64px;text-align:center}',
    '@media (min-width:720px){',
    '.ca{left:50%;right:auto;transform:translateX(-50%);width:min(680px,calc(100vw - 32px));bottom:calc(var(--alt,0px) + 12px);border:1px solid var(--c);border-radius:999px;box-shadow:var(--g);padding:4px 10px;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;column-gap:10px}',
    '.ci{display:contents}.sol{grid-column:1;grid-row:1}.cz{grid-column:2;grid-row:1;margin:0 4px}.hz{grid-column:3;grid-row:1}.ci>.b{grid-column:4;grid-row:1}',
    '.cz .yol,.cz .dol{border-radius:4px}',
    '.b{flex:0 0 42px;width:42px;height:42px}.hz .b{flex:0 0 38px;width:38px;height:38px}',
    '.pn{left:auto;right:calc(50% - min(340px,50vw - 16px) - var(--pnx,0px));width:min(420px,calc(100vw - 32px));bottom:calc(var(--alt,0px) + var(--cah,0px) + var(--pnb,0px) + 20px);border-radius:18px;border-bottom:1px solid var(--c);max-height:min(64vh,calc(100vh - var(--alt,0px) - var(--cah,0px) - var(--pnb,0px) - 44px));padding-bottom:0}',
    '.gv{left:calc(50% - min(340px,50vw - 16px));right:auto;width:var(--gw,430px);max-width:calc(100vw - 32px);bottom:calc(var(--alt,0px) + var(--cah,0px) + 20px);border:1px solid var(--c);border-radius:16px;box-shadow:var(--g)}',
    '.gs{border-radius:0 0 16px 16px}',
    '.gk{display:block;position:absolute;right:-7px;top:-7px;width:26px;height:26px;cursor:nesw-resize;touch-action:none;z-index:3;border-radius:8px}',
    '.gk::after{content:"";position:absolute;right:9px;top:9px;width:9px;height:9px;border-top:2.5px solid var(--s);border-right:2.5px solid var(--s);border-radius:0 4px 0 0;opacity:.7}.gk:hover::after,.gk:focus-visible::after{opacity:1;border-color:var(--v)}',
    '}',
    '@media (prefers-reduced-motion:reduce){.b:active{transform:none}}'
  ].join('\n');
  var sayfaStil = null, HOSTLAR = [];
  function golge(host) {
    var r = host.attachShadow({ mode: 'open' });
    if (W.CSSStyleSheet && 'adoptedStyleSheets' in r) {
      try { if (!sayfaStil) { sayfaStil = new CSSStyleSheet(); sayfaStil.replaceSync(CSS); } r.adoptedStyleSheets = [sayfaStil]; }
      catch (e) { var s0 = d.createElement('style'); s0.textContent = CSS; r.appendChild(s0); }
    } else { var st = d.createElement('style'); st.textContent = CSS; r.appendChild(st); }
    host.setAttribute('data-abkisim', 'yok'); host.setAttribute('data-abmenu', 'yok');
    HOSTLAR.push(host); if (temaSimdi) host.setAttribute('data-tema', temaSimdi);
    return r;
  }
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function dug(c, ikon, et) { var b = el('button', c); b.type = 'button'; if (ikon) b.innerHTML = ikon; if (et) { b.setAttribute('aria-label', et); b.title = et; } return b; }
  function etiket(b, et) { b.setAttribute('aria-label', et); b.title = et; }
  function dar() { return !(W.matchMedia && matchMedia('(min-width: 720px)').matches); }
  function olay(ad, ayrinti) { try { d.dispatchEvent(new CustomEvent(ad, { detail: ayrinti })); } catch (e) { /* yok */ } }

  // tema: sayfa data-theme veriyorsa o; vermiyorsa sayfanın zemin rengine bakılır (yalnız açık temalı sayfada koyu çubuk çıkmasın)
  var temaSimdi = '';
  function koyuMu() {
    var H = d.documentElement, t = H.getAttribute('data-theme');
    if (t === 'dark' || H.classList.contains('dark')) return true;
    if (t === 'light') return false;
    var L = [d.body, H];
    for (var i = 0; i < L.length; i++) {
      if (!L[i]) continue;
      var m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(L[i]).backgroundColor || '');
      if (!m) continue;
      var p = m[1].split(/[ ,\/]+/).map(parseFloat);
      if (p.length > 3 && p[3] < 0.5) continue;
      return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) < 110;
    }
    return /dark/.test(getComputedStyle(H).colorScheme || '') && !!(W.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function temaKoy() {
    var t = koyuMu() ? 'koyu' : 'acik';
    if (t === temaSimdi) return;
    temaSimdi = t; HOSTLAR.forEach(function (h) { h.setAttribute('data-tema', t); });
  }

  // gövdeye sabit katman (düğme, oynatıcı, liste, görsel alanı)
  var ana = el('div'); ana.setAttribute('data-myr', 'ust'); ana.style.cssText = 'position:static';
  var AR = golge(ana);
  var DZS = null;   // bu sayfanın dersinin dizini
  var S = { alt: 0 };

  // ── öğe satırları
  function ogeAdi(o) { return o.tur === 'parca' ? o.ad : o.tur === 'gorsel' ? o.ad : o.ad + ' · s. ' + (o.pi + 1) + (o.sad ? ' — ' + o.sad : ''); }
  function ogeAlt(o) {
    if (o.tur === 'parca') return (o.ses.ad || '') + ' · ' + sn(o.t) + (o.son ? '–' + sn(o.son) : '');
    if (o.tur === 'gorsel') return o.g.tur || 'İnfografik';
    return 'Slayt · ' + (o.pi + 1) + ' / ' + o.sl.s.length;
  }
  function slaytDizi(sl) { return sl.s.map(function (p, i) { return { url: p.url, ad: sl.ad + ' · s. ' + (i + 1), d: p.d }; }); }
  function ac(o) {
    if (o.tur === 'parca') C.cal(o.ses, o.t);
    else if (o.tur === 'gorsel') bak({ ad: o.g.ad, dizi: [{ url: o.g.url, ad: o.g.ad, d: o.g.d }], i: 0 });
    else bak({ ad: o.sl.ad, dizi: slaytDizi(o.sl), i: o.pi });
  }
  function satir(o) {
    var b = el('button', 'sat'), ik = el('span', 'ik'), m = el('span', 'm'); b.type = 'button';
    ik.innerHTML = TUR_IK[o.tur]; m.appendChild(el('b', '', ogeAdi(o))); m.appendChild(el('span', '', ogeAlt(o)));
    b.appendChild(ik); b.appendChild(m);
    if (o.tur === 'parca' && o.oz) b.title = o.oz;
    b.onclick = function () { ac(o); };
    b._o = o; return b;
  }
  function konuSatir(o) {
    var b = el('button', 'kn sat'), m = el('span', 'm'), yn = el('span', 'yn'); b.type = 'button';
    b.appendChild(el('span', 'no', String(o.bi + 1)));
    m.appendChild(el('b', '', o.ad)); if (o.oz) m.appendChild(el('span', '', o.oz));
    yn.appendChild(el('span', '', sn(o.t)));
    b.appendChild(m); b.appendChild(yn);
    b.onclick = function () { C.cal(o.ses, o.t); };
    b._o = o; return b;
  }
  function calanMi(o) { return !!(o && o.tur === 'parca' && C.acik && C.simdi === o.ses && C.bolumBul(o.ses, C.t()) === o.bi); }
  function boyaCalan(kok) {
    var q = kok.querySelectorAll('.sat,.cp');
    for (var i = 0; i < q.length; i++) { if (!q[i]._o) continue; var c = calanMi(q[i]._o); q[i].classList.toggle('calan', c); if (c) q[i].setAttribute('aria-current', 'true'); else q[i].removeAttribute('aria-current'); }
  }

  // ── başlık altı şeritler
  var SERITLER = [], kullanildi = {}, serSay = 0, SER_EN = 14;
  function seritKur(h, L) {
    var host = el('div'); host.setAttribute('data-myr', 'serit'); host.style.cssText = 'display:block;margin:0;width:100%;max-width:100%;min-width:0;contain:inline-size;box-sizing:border-box';
    var r = golge(host), sr = el('div', 'sr');
    var ilk = L[0].o, cp = el('button', 'cp'), ik = el('span', 'ik'); cp.type = 'button'; cp._o = ilk;
    ik.innerHTML = TUR_IK[ilk.tur]; cp.appendChild(ik);
    cp.appendChild(el('b', '', ilk.tur === 'parca' ? 'Dinle: ' + ilk.ad : ogeAdi(ilk)));
    if (ilk.tur === 'parca') cp.appendChild(el('i', '', sn(ilk.t)));
    cp.title = ogeAlt(ilk) + (ilk.oz ? '\n' + ilk.oz : '');
    cp.onclick = function () { ac(ilk); };
    sr.appendChild(cp);
    if (L.length > 1) {
      var dd = el('button', 'cp daha', '+' + (L.length - 1) + ' ilgili'), kutu = el('div', 'ac'); dd.type = 'button'; kutu.hidden = true;
      L.slice(1).forEach(function (x) { kutu.appendChild(satir(x.o)); });
      dd.onclick = function () { kutu.hidden = !kutu.hidden; dd.textContent = kutu.hidden ? '+' + (L.length - 1) + ' ilgili' : 'Gizle'; dd.setAttribute('aria-expanded', String(!kutu.hidden)); };
      sr.appendChild(dd); sr.appendChild(kutu);
    }
    r.appendChild(sr);
    if (h.tagName === 'SUMMARY' && h.parentNode) h.parentNode.insertBefore(host, h.nextSibling);
    else h.insertAdjacentElement('afterend', host);
    SERITLER.push(r);
  }
  var BAS_SEC = 'h1,h2,h3,h4,summary,[role="heading"]';
  function konuSimdi() {
    try { if (W.CIK_API && typeof W.CIK_API.konu === 'function') { var k0 = W.CIK_API.konu(); if (k0) return String(k0); } } catch (e) { /* yok */ }
    var m2 = location.hash.match(/^#\/?([a-z0-9_-]+)(?:\/|$)/i); return m2 ? m2[1] : null;
  }
  function taraBasliklar() {
    if (!DZS || KITAPLIK || serSay >= SER_EN) return;
    var q = d.querySelectorAll(BAS_SEC), kz = konuSimdi();
    for (var i = 0; i < q.length && serSay < SER_EN; i++) {
      var h = q[i];
      if (h.hasAttribute('data-myr-b') || h.closest('[data-myr]') || h.closest('nav,header,footer,[aria-hidden="true"],.abp')) continue;
      h.setAttribute('data-myr-b', '');
      var t = (h.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length < 3 || t.length > 160 || !h.getClientRects().length) continue;
      var L = C.eslestir(DZS, t, 1.6, 5, true, kz).filter(function (x) {
        var key = x.o.tur === 'parca' ? x.o.ses.d + '#' + x.o.bi : x.o.tur === 'slayt' ? x.o.sl.ad + '#' + x.o.pi : x.o.g.d;
        if (kullanildi[key]) return false; kullanildi[key] = 1; return true;
      });
      if (!L.length) continue;
      seritKur(h, L); serSay++;
    }
  }
  function sayfaMetni() {
    var t = [d.title], q = d.querySelectorAll(BAS_SEC);
    for (var i = 0; i < q.length && i < 60; i++) if (!q[i].closest('[data-myr]')) t.push(q[i].textContent || '');
    return t.join(' · ').replace(/\s+/g, ' ');
  }
  function konuAdi(k) { var L = (DZS && DZS.konular) || []; for (var i = 0; i < L.length; i++) if (L[i].id === k) return L[i].ad; return k; }
  function konuOgeleri(k) { return DZS.OGE.filter(function (o) { return o.k.indexOf(k) >= 0; }); }

  // ── sayfanın kendi sabit öğeleri: alt çubuğun üstünde dur; yüzen küçük düğmeleri oynatıcının üstüne al; düğme boş yere
  function benim(e) { return !!(e && e.closest && e.closest('[data-myr]')); }
  function sabitAta(e) {
    for (var a = e; a && a !== d.body && a !== d.documentElement; a = a.parentElement) { var p = getComputedStyle(a).position; if (p === 'fixed' || p === 'sticky') return a; }
    return null;
  }
  function altBul() {   // sayfanın alt kenara yapışık, enine uzanan çubuğu (adım denetimleri vb.) varsa boyu
    if (!d.elementsFromPoint) return 0;
    var H = innerHeight, G = d.documentElement.clientWidth, en = 0;
    [0.15, 0.5, 0.85].forEach(function (o) {
      var L = d.elementsFromPoint(G * o, H - 14);
      for (var i = 0; i < L.length; i++) {
        var e = L[i];
        if (e === d.documentElement || e === d.body || benim(e)) continue;
        var a = sabitAta(e); if (!a) continue;
        var r = a.getBoundingClientRect();
        if (r.top > H * 0.55 && r.width >= G * 0.7 && r.bottom >= H - 4) en = Math.max(en, H - r.top);
      }
    });
    return Math.round(Math.min(en, H * 0.4));
  }
  var itilen = [];
  function itmeGeri() { itilen.forEach(function (x) { try { x.el.style.translate = x.eski; } catch (e) { /* yok */ } }); itilen = []; }
  function it() {   // oynatıcının / görsel alanının altında kalan küçük yüzen öğeler (ev, sayfa numarası, balon) yukarı alınır
    if (!d.elementsFromPoint || !('translate' in d.documentElement.style)) return;
    var kutu = [];
    if (!ca.hidden) kutu.push(ca.getBoundingClientRect());
    if (!gv.hidden) kutu.push(gv.getBoundingClientRect());
    if (!kutu.length) { itmeGeri(); return; }
    var G = d.documentElement.clientWidth, H = innerHeight, onceki = itilen, gor = [];
    itilen = [];
    onceki.forEach(function (x) { if (x.el.isConnected) gor.push(x.el); });
    function dizi(a0, b0) { var L = []; for (var v = a0 + 6; v < b0 - 4; v += 26) L.push(v); L.push(b0 - 4); return L; }   // sık ızgara: yuvarlak / dar öğeler kaçmasın
    kutu.forEach(function (k) {
      var YL = dizi(k.top, k.bottom);
      dizi(k.left, k.right).forEach(function (x) {
        YL.forEach(function (y) {
          var L = d.elementsFromPoint(x, y);
          for (var i = 0; i < L.length; i++) {
            var e = L[i]; if (e === d.documentElement || e === d.body || benim(e)) continue;
            var a = sabitAta(e); if (a && gor.indexOf(a) < 0) gor.push(a);
            break;   // en üstteki yabancı öğe yeter (altındaki sayfa içeriği sabit değildir)
          }
        });
      });
    });
    gor.forEach(function (a) {
      var onc = null, i;
      for (i = 0; i < onceki.length; i++) if (onceki[i].el === a) onc = onceki[i];
      if (!onc && (a.closest('.abp,.ab-pencere,.abm,.abe,.ab-kabuk,.ab-menu,dialog,[aria-modal="true"]') || a.style.translate)) return;
      // doğal yer: kendi itmemiz geri alınmış ve geçiş (transition) kapalıyken ölçülür; yoksa süren geçiş yanlış ölçtürür
      var gecis = a.style.transition, simdi = a.style.translate, eski = onc ? onc.eski : simdi, yeni = '';
      a.style.transition = 'none'; a.style.translate = eski;
      if (getComputedStyle(a).position === 'fixed') {
        var r = a.getBoundingClientRect();
        if (!(r.width * r.height > G * H * 0.22 || r.width > G * 0.72 || r.height > H * 0.5)) {
          var kay = 0;
          for (var tur = 0; tur < 3; tur++) {
            kutu.forEach(function (k) { if (r.right > k.left && r.left < k.right && r.bottom - kay > k.top + 2 && r.top - kay < k.bottom - 2) kay = r.bottom - k.top + 8; });
          }
          if (kay > 0 && r.top - kay > 4) yeni = '0 ' + (-Math.round(kay)) + 'px';
        }
      }
      a.style.translate = simdi; void a.offsetWidth; a.style.transition = gecis;
      if (yeni) { a.style.translate = yeni; itilen.push({ el: a, eski: eski }); } else a.style.translate = eski;
    });
  }
  var ETK = 'a[href],button,input,select,textarea,summary,label,[role=button],[role=tab],[role=slider],[tabindex]:not([tabindex="-1"]),[onclick]';
  function metinKesisir(e, k) {   // e'nin kendi metni k kutusuna giriyor mu
    for (var n = e.firstChild; n; n = n.nextSibling) {
      if (n.nodeType !== 3 || !n.data.trim()) continue;
      var rg = d.createRange(); rg.selectNodeContents(n); var R = rg.getClientRects();
      for (var i = 0; i < R.length; i++) if (R[i].right > k.l + 1 && R[i].left < k.r - 1 && R[i].bottom > k.t + 1 && R[i].top < k.b - 1) return true;
    }
    return false;
  }
  function fabYer() {   // sol kenardaki ince sekme: altında düğme / bağ, yazı ya da şekil olmayan en alttaki yere oturur
    if (fab.hidden || !d.elementsFromPoint) return;
    var H = innerHeight, w = fab.offsetWidth || 22, yer = 14;
    for (var b = 14; b < H * 0.62; b += 12) {
      var y1 = H - S.alt - b - 46, k = { l: 0, r: w, t: y1, b: y1 + 46 }, dolu = false;
      [[4, y1 + 5], [w - 3, y1 + 5], [w / 2, y1 + 23], [w - 3, y1 + 23], [4, y1 + 41], [w - 3, y1 + 41]].forEach(function (p) {
        if (dolu) return;
        var L = d.elementsFromPoint(p[0], p[1]);
        for (var i = 0; i < L.length; i++) {
          var e = L[i]; if (benim(e)) continue;
          if (e !== d.documentElement && e !== d.body && (e.closest(ETK) || /^(IMG|CANVAS|VIDEO|IFRAME)$/.test(e.tagName) || e.closest('svg') || metinKesisir(e, k))) dolu = true;
          break;   // en üstteki yabancı öğe belirler
        }
      });
      if (!dolu) { yer = b; break; }
    }
    ana.style.setProperty('--fb', yer + 'px');
  }
  function modalAcik() {
    try {
      var f = d.fullscreenElement; if (f && f !== d.documentElement && f !== d.body) return true;
      var q = d.querySelectorAll('dialog[open],[aria-modal="true"]');
      for (var i = 0; i < q.length; i++) if (!benim(q[i]) && !q[i].closest('.abp') && q[i].getClientRects().length) return true;
    } catch (e) { /* yok */ }
    return false;
  }
  var payStil = null;
  function payKoy() {   // sayfaya alt boşluk: içerik oynatıcının altında kalmaz
    var H = d.documentElement, h = 0;
    if (!ca.hidden) { h = ca.offsetHeight + (dar() ? 0 : 24); if (!gv.hidden) h += gv.offsetHeight + (dar() ? 0 : 8); }
    if (!h) { H.classList.remove('abmedya-acik'); H.style.removeProperty('--abmedya-alt'); return; }
    if (!payStil) {
      var g0 = parseFloat(getComputedStyle(d.body).paddingBottom) || 0;
      payStil = d.createElement('style'); payStil.id = 'abmedya-pay';
      payStil.textContent = 'html.abmedya-acik{scroll-padding-bottom:var(--abmedya-alt,0px)}html.abmedya-acik body{padding-bottom:calc(' + g0 + 'px + var(--abmedya-alt,0px))!important}';
      (d.head || H).appendChild(payStil);
    }
    if (H.style.getPropertyValue('--abmedya-alt') !== h + 'px') H.style.setProperty('--abmedya-alt', h + 'px');
    H.classList.add('abmedya-acik');
  }
  var yerRaf = 0;
  function yerlesim() { if (yerRaf) return; yerRaf = requestAnimationFrame(function () { yerRaf = 0; yerKoy(); }); }
  function yerKoy() {
    S.alt = altBul();
    ana.style.setProperty('--alt', S.alt + 'px'); ana.style.setProperty('--guv', S.alt ? '0' : '1'); ana.style.setProperty('--kpg', !ca.hidden || S.alt ? '0' : '1');
    var cah = ca.hidden ? 0 : ca.offsetHeight, pnb = 0;
    ana.style.setProperty('--cah', cah + 'px');
    gorselBoyKoy();
    var pnx = 0;
    if (pn && !pn.hidden && !gv.hidden) {   // panel görsel alanını örtmesin: geniş ekranda yanına, olmuyorsa (ve yer varsa) üstüne açılır
      var gr = gv.getBoundingClientRect(), G0 = d.documentElement.clientWidth, cakis = dar();
      if (!cakis) {
        var hapSag = G0 / 2 + Math.min(340, G0 / 2 - 16), pw = pn.offsetWidth, ist = gr.right + 8 + pw;
        if (ist <= hapSag) cakis = false;
        else if (ist <= G0 - 16) pnx = Math.round(ist - hapSag);
        else cakis = true;
      }
      if (cakis && innerHeight - S.alt - cah - gr.height - 28 >= 290) pnb = Math.round(gr.height) + (dar() ? 0 : 8);
    }
    ana.style.setProperty('--pnb', pnb + 'px'); ana.style.setProperty('--pnx', pnx + 'px');
    payKoy(); fabCiz(); it();
  }

  // ── kulaklık düğmesi
  var fab = dug('fab', IK.kulak, 'Bu sayfanın podcast ve görselleri'); fab.hidden = true;
  AR.appendChild(fab);
  fab.onclick = function () { panelAc(pn && !pn.hidden ? null : 'podcast', true); };
  function fabCiz() {
    var gor = !!DZS && !KITAPLIK && (DZS.SES.length || DZS.OGE.length) && ca.hidden && !modalAcik();
    fab.hidden = !gor; if (gor) fabYer();
  }

  // ── oynatıcı çubuğu
  var ca = el('div', 'ca'); ca.hidden = true; ca.setAttribute('role', 'region'); ca.setAttribute('aria-label', 'Podcast oynatıcı');
  var cz = el('div', 'cz'), yol = el('div', 'yol'), dol = el('div', 'dol'), bt = el('div', 'bt'), bal = el('div', 'bal'); bal.hidden = true;
  cz.setAttribute('role', 'slider'); cz.tabIndex = 0; cz.setAttribute('aria-label', 'Konum'); cz.setAttribute('aria-valuemin', '0');
  cz.appendChild(yol); cz.appendChild(dol); cz.appendChild(bt);
  var ci = el('div', 'ci');
  var bG = dug('b', IK.geri10, '10 saniye geri (←)'), bOy = dug('b ana', IK.oynat, 'Oynat (boşluk)'), bI = dug('b', IK.ileri10, '10 saniye ileri (→)');
  var hz = el('div', 'hz'), bHe = dug('b', IK.eksi, 'Yavaşlat: 0,25 azalt ([)'), hv = el('output', 'hv'), bHa = dug('b', IK.arti, 'Hızlandır: 0,25 artır (])');
  hz.setAttribute('role', 'group'); hz.setAttribute('aria-label', 'Hız');
  hz.appendChild(bHe); hz.appendChild(hv); hz.appendChild(bHa);
  // görünen satır: yalnız yedi öğe (geri · oynat · ileri · − · değer · + · daha); gerisi «daha»nın altında iç içe
  var sol = el('div', 'sol'), bD = dug('b', IK.daha, 'Daha: konular, görsel, podcastler, kapat');
  bD.setAttribute('aria-haspopup', 'dialog'); bD.setAttribute('aria-expanded', 'false');
  [bG, bOy, bI].forEach(function (x) { sol.appendChild(x); });
  [sol, hz, bD].forEach(function (x) { ci.appendChild(x); });
  ca.appendChild(cz); ca.appendChild(bal); ca.appendChild(ci); AR.appendChild(ca);
  bOy.onclick = function () { C.oynatDur(); };
  bG.onclick = function () { C.atla(-10); }; bI.onclick = function () { C.atla(10); };
  bHe.onclick = function () { C.hizAdim(-1); }; bHa.onclick = function () { C.hizAdim(1); };
  bD.onclick = function () { panelAc(pn && !pn.hidden ? null : 'kok', true); };
  var ckSes = null, balDurum = false;
  function ckCiz() {
    var s = C.simdi; if (ckSes === s) return; ckSes = s;
    Array.prototype.slice.call(cz.querySelectorAll('.ck')).forEach(function (x) { x.remove(); });
    var dur = s.sn || C.sure() || 1;
    s.bol.forEach(function (b, i) { if (!i) return; var k = el('div', 'ck'); k.style.left = (100 * b.t / dur) + '%'; cz.insertBefore(k, bt); });
  }
  function caCiz() {
    var s = C.simdi; if (!s) return;
    ckCiz();
    var dur = C.sure(), t = C.t(), oy = C.caliyor(), i = C.bolumBul(s, t), b = s.bol[i], cok = s.bol.length > 1;
    var ad = cok ? b.ad : s.ad;
    if (C.durumM) {   // açılıyor / açılamadı: çizginin üstünde küçük balon (satıra yazı eklenmez)
      balDurum = true; bal.hidden = false; bal.className = 'bal' + (C.durumO < 0 ? ' du' : '');
      if (bal.textContent !== C.durumM) bal.textContent = C.durumM;
      bal.style.left = '50%'; bal.style.bottom = '';
    } else if (balDurum) { balDurum = false; bal.hidden = true; bal.className = 'bal'; }
    if (bOy._oy !== oy) { bOy._oy = oy; bOy.innerHTML = oy ? IK.dur : IK.oynat; etiket(bOy, oy ? 'Duraklat (boşluk)' : 'Oynat (boşluk)'); }
    var o = dur ? Math.min(1, t / dur) : 0; dol.style.width = (o * 100) + '%'; bt.style.left = (o * 100) + '%';
    cz.setAttribute('aria-valuemax', String(dur | 0)); cz.setAttribute('aria-valuenow', String(t | 0)); cz.setAttribute('aria-valuetext', sn(t) + ' · ' + ad);
    var h = C.hiz(), hy = hizYaz(h);
    if (hv.textContent !== hy) hv.textContent = hy;
    bHe.disabled = h <= 0.5; bHa.disabled = h >= 3;
    if (pn && !pn.hidden && pnDuzey === 'konu' && pnKo) { pnKo.disabled = !cok; pnKs.disabled = !cok || i >= s.bol.length - 1; }
    if (pn && !pn.hidden && pnDuzey === 'kok' && pnZm) { var z = sn(t) + ' / ' + sn(dur); if (pnZm.textContent !== z) pnZm.textContent = z; }
  }
  (function () {   // ilerleme çizgisi: dokun → çentiğe yakınsa o konu, değilse tam o yer; sürükle → gez; üzerine gel → konu adı
    var bas = null;
    function oran(e) { var r = cz.getBoundingClientRect(); return sinir((e.clientX - r.left) / r.width, 0, 1); }
    function balon(e) {
      var s = C.simdi; if (!s) return;
      var r = cz.getBoundingClientRect(), k = ca.getBoundingClientRect(), t = oran(e) * C.sure(), b = s.bol[C.bolumBul(s, t)];
      bal.textContent = (s.bol.length > 1 ? b.ad + ' · ' : '') + sn(t); bal.hidden = false;
      var w = bal.offsetWidth / 2 + 6;
      bal.style.left = sinir(e.clientX - k.left, w, k.width - w) + 'px';
      bal.style.bottom = (k.bottom - r.top) + 'px';
    }
    cz.addEventListener('pointerdown', function (e) {
      if (!C.simdi || (e.pointerType === 'mouse' && e.button !== 0)) return;
      bas = { x: e.clientX, gez: false }; try { cz.setPointerCapture(e.pointerId); } catch (er) { /* yok */ }
      balon(e); e.preventDefault();
    });
    cz.addEventListener('pointermove', function (e) {
      if (bas) { if (Math.abs(e.clientX - bas.x) > 5) bas.gez = true; if (bas.gez) C.git(oran(e) * C.sure()); }
      if (bas || e.pointerType === 'mouse') balon(e);
    });
    function birak(e) {
      if (!bas) return;
      var s = C.simdi, gez = bas.gez; bas = null;
      if (s && !gez && e.type === 'pointerup') {
        var r = cz.getBoundingClientRect(), dur = C.sure(), yak = e.pointerType === 'mouse' ? 9 : 18, hedef = oran(e) * dur, en = yak + 1;
        s.bol.forEach(function (b) { var u = Math.abs(r.left + r.width * b.t / (dur || 1) - e.clientX); if (u <= yak && u < en) { en = u; hedef = b.t; } });
        C.git(hedef);
      }
      if (e.pointerType !== 'mouse') bal.hidden = true;
    }
    cz.addEventListener('pointerup', birak); cz.addEventListener('pointercancel', birak);
    cz.addEventListener('pointerleave', function () { if (!bas) bal.hidden = true; });
  })();

  // ── «daha» paneli, iç içe: kök (kategoriler) → Konular · Görsel (→ dersin bütün görselleri) · Podcastler · Kapat
  var pn = null, pg = null, pnB = null, pnGeri = null, pnEk = null, pnKo = null, pnKs = null, pnZm = null, pnDuzey = 'kok';
  var ESKI_DUZEY = { sayfa: 'podcast', hepsi: 'podcast', gorseller: 'gorselHepsi' };
  function calanVar() { return !!(C.simdi && C.acik); }
  function dzAktif() { return (calanVar() && C.simdi.dz) || DZS; }
  function gorselOgeleri(dz) { return dz ? dz.OGE.filter(function (o) { return o.tur === 'gorsel' || (o.tur === 'slayt' && o.pi === 0); }) : []; }
  function duzeyVar(k) {
    if (k === 'konu' || k === 'gorsel') return calanVar();
    if (k === 'gorselHepsi') return gorselOgeleri(dzAktif()).length > 0;
    return !!dzAktif();
  }
  function ustDuzey(k) { return k === 'gorselHepsi' && calanVar() ? 'gorsel' : 'kok'; }
  function panelAc(duzey, odak) {
    if (duzey === null) { panelKapat(); return; }
    duzey = ESKI_DUZEY[duzey] || duzey || 'kok';
    if (!duzeyVar(duzey)) duzey = 'kok';
    if (!duzeyVar(duzey)) return;
    pnDuzey = duzey;
    if (!pn) {
      pn = el('div', 'pn'); pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Oynatıcı seçenekleri');
      var pu = el('div', 'pu');
      pnGeri = dug('b', IK.sol, 'Geri'); pnB = el('b'); pnEk = el('div', 'pe'); pg = el('div', 'pg'); pg.tabIndex = -1;
      pu.appendChild(pnGeri); pu.appendChild(pnB); pu.appendChild(pnEk); pn.appendChild(pu); pn.appendChild(pg);
      pnGeri.onclick = function () { duzeyGit(ustDuzey(pnDuzey)); };
      AR.appendChild(pn);
    }
    pn.hidden = false; panelCiz();
    bD.setAttribute('aria-expanded', 'true'); bD.setAttribute('aria-pressed', 'true');
    if (odak) { try { pg.focus({ preventScroll: true }); } catch (e) { /* yok */ } }
    yerlesim();
  }
  function panelKapat() { if (pn && !pn.hidden) { pn.hidden = true; yerlesim(); } bD.setAttribute('aria-expanded', 'false'); bD.setAttribute('aria-pressed', 'false'); }
  function duzeyGit(k) { pnDuzey = k; panelCiz(); try { pg.focus({ preventScroll: true }); } catch (e) { /* yok */ } yerlesim(); }
  function katSatir(ikon, ad, alt, f, ok) {   // kategori / eylem satırı: simge + kısa ad (+ tek satır durum) + alt dal oku
    var b = el('button', 'sat kat'), ik = el('span', 'ik'), m = el('span', 'm'); b.type = 'button';
    ik.innerHTML = ikon; m.appendChild(el('b', '', ad)); if (alt) m.appendChild(el('span', '', alt));
    b.appendChild(ik); b.appendChild(m);
    if (ok !== false) { var y = el('span', 'yn'); y.innerHTML = IK.sag; b.appendChild(y); }
    b.onclick = f; return b;
  }
  function panelCiz() {
    if (!pn || pn.hidden) return;
    if (!duzeyVar(pnDuzey)) { if (duzeyVar('kok')) pnDuzey = 'kok'; else { panelKapat(); return; } }
    var s = calanVar() ? C.simdi : null, dz = dzAktif(), gor = {};
    pg.textContent = ''; pg.scrollTop = 0; pnEk.textContent = ''; pnKo = pnKs = pnZm = null;
    pnGeri.hidden = pnDuzey === 'kok'; pn.setAttribute('data-duzey', pnDuzey);
    function bolum(baslik, L) {
      L = L.filter(function (o) { var key = o.tur + (o.tur === 'parca' ? o.ses.d + o.bi : o.tur === 'slayt' ? o.sl.ad + o.pi : o.g.d); if (gor[key]) return false; gor[key] = 1; return true; });
      if (!L.length) return 0;
      if (baslik) pg.appendChild(el('div', 'bb', baslik));
      L.forEach(function (o) { pg.appendChild(satir(o)); });
      return L.length;
    }
    if (pnDuzey === 'kok') {
      var gN = gorselOgeleri(dz).length;
      if (s) {
        var i = C.bolumBul(s, C.t()), cok = s.bol.length > 1;
        pnB.textContent = s.ad; pnZm = el('span', 'zm', sn(C.t()) + ' / ' + sn(C.sure())); pnEk.appendChild(pnZm);
        pg.appendChild(katSatir(IK.liste, 'Konular', cok ? (i + 1) + ' / ' + s.bol.length + ' · ' + s.bol[i].ad : 'Tek konu', function () { duzeyGit('konu'); }));
        pg.appendChild(katSatir(IK.gorsel, 'Görsel', gorselAcikMi() ? (G.sec ? G.sec.adT : 'Açık') : 'Kapalı', function () { duzeyGit('gorsel'); }));
        if (dz) pg.appendChild(katSatir(IK.kulak, 'Podcastler', (dz.ad || dz.ders) + ' · ' + dz.SES.length, function () { duzeyGit('podcast'); }));
        pg.appendChild(katSatir(IK.kapat, 'Kapat', 'Kaldığın yer saklanır', function () { C.kapat(); }, false));
      } else {
        pnB.textContent = dz.ad || dz.ders;
        pg.appendChild(katSatir(IK.kulak, 'Podcastler', String(dz.SES.length), function () { duzeyGit('podcast'); }));
        if (gN) pg.appendChild(katSatir(IK.gorsel, 'Görseller ve slaytlar', String(gN), function () { duzeyGit('gorselHepsi'); }));
      }
    } else if (pnDuzey === 'konu') {
      pnB.textContent = s.ad;
      pnKo = dug('b', IK.onceki, 'Önceki konu'); pnKs = dug('b', IK.sonraki, 'Sonraki konu'); pnEk.appendChild(pnKo); pnEk.appendChild(pnKs);
      pnKo.onclick = function () { C.konuKomsu(-1); }; pnKs.onclick = function () { C.konuKomsu(1); };
      s.P.forEach(function (o) { pg.appendChild(konuSatir(o)); });
    } else if (pnDuzey === 'gorsel') {
      pnB.textContent = 'Görsel';
      var acik = gorselAcikMi(), o = s.P[C.bolumBul(s, C.t())], A = adaylar(o).slice(0, 7);
      var tg = katSatir(IK.gorsel, 'Oynatıcıyla birlikte göster', '', function () { GA.acik = !gorselAcikMi(); ayarYaz(); gorselCiz(); panelCiz(); }, false);
      tg.setAttribute('aria-pressed', String(acik)); tg.appendChild(el('span', 'an')); pg.appendChild(tg);
      var by = el('div', 'sat kat dz'), bik = el('span', 'ik'), bm = el('span', 'm'), be = dug('b mb', IK.eksi, 'Görseli küçült'), ba = dug('b mb', IK.arti, 'Görseli büyüt');
      bik.innerHTML = IK.boyut; bm.appendChild(el('b', '', 'Boyut')); bm.appendChild(el('span', '', 'Kenarından sürükle'));
      by.appendChild(bik); by.appendChild(bm); by.appendChild(be); by.appendChild(ba);
      be.onclick = function () { gorselBoyAdim(-1); }; ba.onclick = function () { gorselBoyAdim(1); };
      pg.appendChild(by);
      pg.appendChild(katSatir(IK.pencere, 'Yüzen pencerede aç', '', function () { gorselPencere(o); }, false));
      if (A.length > 1) {
        pg.appendChild(el('div', 'bb', 'Bu konu için'));
        A.forEach(function (x) {
          var r = katSatir(x.simge || TUR_IK[x.tur] || IK.sahne, x.adT, x.tur === 'kart' ? '' : x.ad + (x.dizi && x.dizi.length > 1 ? ' · s. ' + ((x.i | 0) + 1) : ''), function () {
            GA.tur = x.tur; GA.acik = true; ayarYaz(); G.zorla = { tur: x.tur, ad: x.ad, i: x.i | 0 }; gorselCiz(); panelCiz();
          }, false);
          if (acik && G.sec && G.sec.tur === x.tur && G.sec.ad === x.ad && (G.sec.i | 0) === (x.i | 0)) { r.classList.add('calan'); r.setAttribute('aria-current', 'true'); }
          pg.appendChild(r);
        });
      }
      if (gorselOgeleri(dz).length) pg.appendChild(katSatir(IK.slayt, 'Dersin bütün görselleri', '', function () { duzeyGit('gorselHepsi'); }));
    } else if (pnDuzey === 'podcast') {
      pnB.textContent = (dz.ad || dz.ders) + ' · ' + dz.SES.length + ' podcast';
      if (DZS && !KITAPLIK) {
        var k = konuSimdi(), n = 0;
        if (k) n += bolum('Bu konu · ' + konuAdi(k), konuOgeleri(k).sort(function (a2, b2) { return (a2.tur === 'parca' ? 0 : 1) - (b2.tur === 'parca' ? 0 : 1); }).slice(0, 8));
        n += bolum('Bu sayfayla ilgili', C.eslestir(DZS, sayfaMetni(), 1.0, 8, false, k).map(function (x2) { return x2.o; }));
        if (n) pg.appendChild(el('div', 'bb', 'Bütün podcastler'));
      }
      dz.SES.forEach(function (s2) {
        var ds = el('details', 'ds'), su = el('summary'), ic = el('div', 'ic');
        su.appendChild(el('b', '', s2.ad)); su.appendChild(el('span', '', sn(s2.sn) + (s2.bol.length > 1 ? ' · ' + s2.bol.length + ' konu' : '')));
        ds.appendChild(su); ds.appendChild(ic);
        ds.addEventListener('toggle', function () {
          if (!ds.open || ic.childNodes.length) return;
          s2.P.forEach(function (o2) { ic.appendChild(konuSatir(o2)); });
          boyaCalan(pg);
        });
        if (s2 === s) { ds.open = true; ds.classList.add('calan'); }
        pg.appendChild(ds);
      });
      if (!dz.SES.length) pg.appendChild(el('div', 'bos', 'Bu ders için henüz podcast yok.'));
    } else {
      pnB.textContent = 'Görseller ve slaytlar';
      gorselOgeleri(dz).forEach(function (o3) { pg.appendChild(satir(o3)); });
    }
    boyaCalan(pg);
    var c = pg.querySelector('.calan'); if (c && c.scrollIntoView) { try { c.scrollIntoView({ block: 'nearest' }); } catch (e) { /* yok */ } }
  }

  // ── görsel alanı: çalan konuya özgü görsel, oynatıcıyla birlikte; boyu sürüklenerek ayarlanır
  var AYAR_G = 'ak-medya-gorsel', GA = {};
  try { GA = JSON.parse(al(AYAR_G, 'null')) || {}; } catch (e) { GA = {}; }
  function ayarYaz() { koy(AYAR_G, JSON.stringify(GA)); }
  function gorselAcikMi() { return GA.acik !== false; }
  var SAGLAYICI = [];
  function baglam(o) { return { podcast: o.ses.kim, ders: o.ses.ders, parca: o.bi, ad: o.ad, oz: o.oz, t: o.t, son: o.son, k: o.k.slice(), an: o.an.slice(), podcastAd: o.ses.ad, toplam: o.ses.bol.length }; }
  function adaylar(o) {
    var L = [], b = baglam(o);
    SAGLAYICI.forEach(function (f) {
      try {
        (f(b) || []).forEach(function (x) {
          if (x && x.tur && (x.url || typeof x.ciz === 'function')) L.push({ tur: String(x.tur), adT: x.ad || String(x.tur), ad: x.ad || String(x.tur), simge: x.simge ? sv(x.simge) : '', url: x.url, ciz: x.ciz, oncelik: x.oncelik == null ? 50 : +x.oncelik });
        });
      } catch (e) { /* sağlayıcı hatası oynatıcıyı durdurmaz */ }
    });
    C.gorselBul(o).forEach(function (x) {
      var v = x.o, p = (x.genel ? 10 : 20) + Math.min(9, x.s);
      if (v.tur === 'slayt') L.push({ tur: 'slayt', adT: TUR_AD.slayt, ad: v.sl.ad, oncelik: p, dizi: slaytDizi(v.sl), i: v.pi });
      else L.push({ tur: 'gorsel', adT: TUR_AD.gorsel, ad: v.g.ad, oncelik: p, dizi: [{ url: v.g.url, ad: v.g.ad, d: v.g.d }], i: 0 });
    });
    L.push({ tur: 'kart', adT: TUR_AD.kart, ad: o.ad, oncelik: 0 });
    L.sort(function (a, b2) { return b2.oncelik - a.oncelik; });
    return L;
  }
  var gv = el('div', 'gv'); gv.hidden = true; gv.setAttribute('role', 'region'); gv.setAttribute('aria-label', 'Konunun görseli');
  var gt = el('div', 'gt'), gk = el('div', 'gk'), gb = el('div', 'gb'), gbB = el('b'), gGeri = dug('b', IK.sol, 'Önceki sayfa'), gSy = el('span', 'sy'), gIleri = dug('b', IK.sag, 'Sonraki sayfa'), gPen = dug('b', IK.pencere, 'Yüzen pencerede aç'), gs = el('div', 'gs');
  gt.tabIndex = 0; gt.setAttribute('role', 'separator'); gt.setAttribute('aria-orientation', 'horizontal'); etiket(gt, 'Görsel alanının boyu: sürükle ya da ↑ ↓');
  gk.tabIndex = 0; gk.setAttribute('role', 'separator'); etiket(gk, 'Görsel alanının eni ve boyu: sürükle');
  [gbB, gGeri, gSy, gIleri, gPen].forEach(function (x) { gb.appendChild(x); });
  gv.appendChild(gt); gv.appendChild(gk); gv.appendChild(gb); gv.appendChild(gs); AR.appendChild(gv);
  var G = { aday: [], sec: null, i: 0, tutucu: null, o: null, kap: null, zorla: null };
  function gorselBirak() {
    if (G.tutucu && typeof G.tutucu.dur === 'function') { try { G.tutucu.dur(); } catch (e) { /* yok */ } }
    G.tutucu = null; if (G.kap) { G.kap.remove(); G.kap = null; }
    gs.textContent = '';
  }
  function gorselBoyKoy() {
    var H = innerHeight, G2 = d.documentElement.clientWidth, cah = ca.hidden ? 0 : ca.offsetHeight;
    var enCok = Math.max(150, H - S.alt - cah - (dar() ? 96 : 110)), ilk = dar() ? Math.round(Math.min(H * 0.34, G2 * 9 / 16 + 52)) : 300;
    ana.style.setProperty('--gh', Math.round(sinir(GA.h || ilk, 130, enCok)) + 'px');
    ana.style.setProperty('--gw', Math.round(sinir(GA.w || 430, 280, Math.max(280, G2 - 32))) + 'px');
  }
  function resimKoy() {
    var a = G.sec; if (!a || !a.dizi) return;
    var o = a.dizi[G.i], img = gs.querySelector('img'), bi = gs.querySelector('.bi');
    if (!img) { img = el('img'); img.alt = ''; img.draggable = false; gs.appendChild(img); bi = el('div', 'bi', 'Açılıyor…'); gs.appendChild(bi); img.onclick = function () { bak({ ad: a.ad, dizi: a.dizi, i: G.i }); }; }
    img.alt = o.ad; bi.hidden = false; bi.textContent = 'Açılıyor…';
    gSy.textContent = a.dizi.length > 1 ? (G.i + 1) + ' / ' + a.dizi.length : '';
    gGeri.hidden = gIleri.hidden = gSy.hidden = a.dizi.length < 2;
    C.cozUrl(o.url, tipBul(o.d)).then(function (u) {
      if (G.sec !== a || a.dizi[G.i] !== o) return;
      img.onload = function () { bi.hidden = true; }; img.src = u;
      var j = a.dizi[G.i + 1]; if (j) C.cozUrl(j.url, tipBul(j.d)).catch(function () { /* yok */ });
    }).catch(function () { if (G.sec === a) { bi.hidden = false; bi.textContent = 'Görsel açılamadı.'; } });
  }
  function gorselGoster(a) {
    gorselBirak(); G.sec = a; G.i = a.i || 0;
    gbB.textContent = a.ad; gbB.title = a.adT + ' · ' + a.ad;
    gGeri.hidden = gIleri.hidden = gSy.hidden = true; gPen.hidden = !!a.ciz;
    if (a.dizi) resimKoy();
    else if (a.url) { var f = el('iframe'); f.title = a.ad; f.src = a.url; gs.appendChild(f); }
    else if (a.ciz) {
      var yuva = el('slot'); yuva.name = 'gorsel'; gs.appendChild(yuva);
      G.kap = el('div'); G.kap.setAttribute('slot', 'gorsel'); G.kap.setAttribute('data-myr-gorsel', a.tur); G.kap.style.cssText = 'display:block;width:100%;min-height:100%;box-sizing:border-box';
      ana.appendChild(G.kap);
      try { G.tutucu = a.ciz(G.kap, baglam(G.o)) || null; } catch (e) { G.kap.textContent = 'Bu görsel çizilemedi.'; }
    } else {
      gbB.textContent = G.o.ses.ad; gs.appendChild(kartCiz(G.o));
    }
  }
  function kartCiz(o) {   // eşleşen görsel yok: konunun başlığı + özeti, büyük ve sade
    var k = el('div', 'kt'); k.appendChild(el('h3', '', o.ad)); if (o.oz) k.appendChild(el('p', '', o.oz)); return k;
  }
  function gorselBoyAdim(yon) {
    if (gv.hidden) { GA.acik = true; ayarYaz(); gorselCiz(); }
    GA.h = gv.offsetHeight + yon * 70; if (!dar()) GA.w = gv.offsetWidth + yon * 110;
    gorselBoyKoy(); GA.h = gv.offsetHeight; if (!dar()) GA.w = gv.offsetWidth; ayarYaz(); yerlesim();
  }
  function gorselPencere(o0) {   // çalan konunun görseli küçük yüzen pencerede (yeni sekme yok); ses sürer
    var a = G.sec, o = G.o || o0;
    if (!a && o) { var A = adaylar(o); a = A.filter(function (x) { return x.tur === GA.tur; })[0] || A[0]; }
    if (!a) return Promise.resolve();
    if (a.dizi) return bak({ ad: a.ad, dizi: a.dizi, i: G.sec === a ? G.i : (a.i | 0) });
    return pencereAl().then(function (AP) {
      if (a.url) { AP.ac({ anahtar: 'abmedya-sahne', baslik: a.ad, url: a.url }); return; }
      if (a.ciz || !o) return;
      AP.ac({ anahtar: 'abmedya-konu', baslik: o.ad, w: 440, h: 340, ciz: function (ic) {
        ic.style.padding = '0'; ic.style.position = 'relative';
        var host = el('div'); host.setAttribute('data-myr', 'konu'); host.style.cssText = 'position:absolute;inset:0;display:block';
        var r = golge(host), kap = el('div', 'gs'); kap.style.cssText = 'position:absolute;inset:0;background:var(--zk);color:var(--y)';
        kap.appendChild(kartCiz(o)); r.appendChild(kap); ic.appendChild(host);
      } });
    }).catch(function () { /* pencere modülü yok */ });
  }
  function gorselCiz() {
    var s = C.simdi, acik = !!(C.acik && s) && gorselAcikMi();
    if (!acik) { if (!gv.hidden) { gv.hidden = true; gorselBirak(); G.sec = null; G.o = null; } yerlesim(); return; }
    var o = s.P[C.bolumBul(s, C.t())];
    if (G.o !== o) G.zorla = null;
    G.o = o; G.aday = adaylar(o);
    var z = G.zorla, sec = (z && G.aday.filter(function (a) { return a.tur === z.tur && a.ad === z.ad && (a.i | 0) === z.i; })[0]) || G.aday.filter(function (a) { return a.tur === GA.tur; })[0] || G.aday[0];
    gv.hidden = false; gorselGoster(sec); yerlesim();
  }
  gGeri.onclick = function () { var a = G.sec; if (a && a.dizi && G.i > 0) { G.i--; resimKoy(); } };
  gIleri.onclick = function () { var a = G.sec; if (a && a.dizi && G.i < a.dizi.length - 1) { G.i++; resimKoy(); } };
  gPen.onclick = function () { gorselPencere(); };
  (function () {   // boy tutamağı (üst kenar) + geniş ekranda köşe tutamağı (en + boy)
    function kur(tut, enDe) {
      var b0 = null;
      tut.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        b0 = { x: e.clientX, y: e.clientY, h: gv.offsetHeight, w: gv.offsetWidth }; try { tut.setPointerCapture(e.pointerId); } catch (er) { /* yok */ }
        e.preventDefault();
      });
      tut.addEventListener('pointermove', function (e) {
        if (!b0) return;
        GA.h = b0.h + (b0.y - e.clientY); if (enDe) GA.w = b0.w + (e.clientX - b0.x);
        gorselBoyKoy();
      });
      function bitir() { if (!b0) return; b0 = null; GA.h = gv.offsetHeight; if (enDe) GA.w = gv.offsetWidth; ayarYaz(); yerlesim(); }
      tut.addEventListener('pointerup', bitir); tut.addEventListener('pointercancel', bitir);
      tut.addEventListener('keydown', function (e) {
        var dy = e.key === 'ArrowUp' ? 24 : e.key === 'ArrowDown' ? -24 : 0, dx = enDe ? (e.key === 'ArrowRight' ? 24 : e.key === 'ArrowLeft' ? -24 : 0) : 0;
        if (!dy && !dx) return;
        GA.h = gv.offsetHeight + dy; if (dx) GA.w = gv.offsetWidth + dx;
        gorselBoyKoy(); GA.h = gv.offsetHeight; if (enDe) GA.w = gv.offsetWidth; ayarYaz(); yerlesim();
        e.preventDefault(); e.stopPropagation();
      });
    }
    kur(gt, false); kur(gk, true);
  })();

  // ── yüzen pencere (ortak/pencere.js): infografik / slayt sayfaları; yakınlaştır, sürükle, sayfa çevir. Ses çalmaya devam eder.
  var pnSoz = null, BK = null;
  function pencereAl() {
    if (W.AbPencere) return Promise.resolve(W.AbPencere);
    pnSoz = pnSoz || new Promise(function (coz, red) {
      var s = d.createElement('script'); s.src = KOK + 'ortak/pencere.js';
      s.onload = function () { if (W.AbPencere) coz(W.AbPencere); else { pnSoz = null; red(new Error('pencere')); } };
      s.onerror = function () { pnSoz = null; red(new Error('pencere')); };
      (d.head || d.documentElement).appendChild(s);
    });
    return pnSoz;
  }
  function bak(n) {   // n: { ad, dizi: [{ url, ad, d }], i }
    return pencereAl().then(function (AP) {
      if (BK && BK.host.isConnected) { BK.goster(n); AP.odakla('abmedya-gorsel'); return; }
      var G2 = d.documentElement.clientWidth;
      AP.ac({ anahtar: 'abmedya-gorsel', baslik: n.ad, w: Math.round(Math.min(760, G2 * 0.5)), h: Math.round(Math.min(560, innerHeight * 0.66)), ciz: function (ic, p) { return bakCiz(ic, p, n); } });
    }).catch(function () {   // pencere modülü yüklenemedi: görsel alanında göster
      GA.acik = true; G.aday = [{ tur: 'gorsel', adT: TUR_AD.gorsel, ad: n.ad, dizi: n.dizi, i: n.i || 0, oncelik: 1 }];
      if (C.simdi && C.acik) { gv.hidden = false; G.o = C.simdi.P[C.bolumBul(C.simdi, C.t())]; gorselGoster(G.aday[0]); yerlesim(); }
    });
  }
  function bakCiz(ic, p, n0) {
    ic.style.padding = '0'; ic.style.overflow = 'hidden'; ic.style.position = 'relative';
    var host = el('div'); host.setAttribute('data-myr', 'bakis'); host.style.cssText = 'position:absolute;inset:0;display:block';
    var r = golge(host), k = el('div', 'bk'), sah = el('div', 'bs'), alt = el('div', 'bu');
    k.appendChild(sah); k.appendChild(alt); r.appendChild(k); ic.appendChild(host);
    var img = el('img'); img.draggable = false; img.alt = ''; sah.appendChild(img);
    var bilgi = el('div', 'bi', 'Açılıyor…'); sah.appendChild(bilgi);
    var geri = dug('b', IK.sol, 'Önceki sayfa'), sy = el('span', 'sy'), ileri = dug('b', IK.sag, 'Sonraki sayfa'), eksi = dug('b', IK.eksi, 'Uzaklaştır'), arti = dug('b', IK.arti, 'Yakınlaştır');
    [geri, sy, ileri, eksi, arti].forEach(function (x) { alt.appendChild(x); });
    var dizi = [], i = 0, z = 1, zw = 1, x = 0, y = 0;
    function uygula() { img.style.transform = 'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px)) scale(' + z + ')'; }
    function pay() { var q = sah.getBoundingClientRect(); return { x: Math.max(0, (img.offsetWidth * z - q.width) / 2), y: Math.max(0, (img.offsetHeight * z - q.height) / 2) }; }
    function sinirla() { var q = pay(); x = Math.min(q.x, Math.max(-q.x, x)); y = Math.min(q.y, Math.max(-q.y, y)); }
    function zum(v, px, py) {
      var q = sah.getBoundingClientRect(), eski = z;
      z = Math.min(Math.max(8, zw * 4), Math.max(1, v));
      var cx = px == null ? 0 : px - (q.left + q.width / 2), cy = py == null ? 0 : py - (q.top + q.height / 2);
      x = cx - (cx - x) * z / eski; y = cy - (cy - y) * z / eski;
      if (z === 1) { x = 0; y = 0; }
      sinirla(); uygula();
    }
    function sigdir() { z = 1; zw = 1; x = 0; y = 0; uygula(); }
    function goster() {
      var o = dizi[i];
      try { p.baslik = o.ad; p.el.querySelector('.abp-ad').textContent = o.ad; p.el.setAttribute('aria-label', o.ad); } catch (e) { /* yok */ }
      sy.textContent = dizi.length > 1 ? (i + 1) + ' / ' + dizi.length : ''; geri.hidden = ileri.hidden = sy.hidden = dizi.length < 2;
      geri.disabled = i <= 0; ileri.disabled = i >= dizi.length - 1;
      sigdir(); img.removeAttribute('src'); img.alt = o.ad; bilgi.hidden = false; bilgi.textContent = 'Açılıyor…';
      C.cozUrl(o.url, tipBul(o.d)).then(function (u) {
        if (dizi[i] !== o) return;
        img.onload = function () { bilgi.hidden = true; sigdir(); };
        img.src = u;
        var j = dizi[i + 1]; if (j) C.cozUrl(j.url, tipBul(j.d)).catch(function () { /* yok */ });
      }).catch(function () { bilgi.textContent = 'Görsel açılamadı.'; });
    }
    function git(s) { var j = sinir(i + s, 0, dizi.length - 1); if (j !== i) { i = j; goster(); } }
    geri.onclick = function () { git(-1); }; ileri.onclick = function () { git(1); };
    arti.onclick = function () { zum(z * 1.5); }; eksi.onclick = function () { zum(z / 1.5); };
    var pt = new Map(), b0 = null, son = 0;
    function uzak() { var v = Array.from(pt.values()); return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) || 1; }
    function orta() { var v = Array.from(pt.values()); return { x: (v[0].x + v[1].x) / 2, y: (v[0].y + v[1].y) / 2 }; }
    function basla(px, py) { b0 = { z: z, x: x, y: y, d: pt.size === 2 ? uzak() : 0, px: px, py: py, t: Date.now(), yp: pay().x }; }
    sah.addEventListener('pointerdown', function (e) { try { sah.setPointerCapture(e.pointerId); } catch (er) { /* yok */ } pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); basla(e.clientX, e.clientY); });
    sah.addEventListener('pointermove', function (e) {
      if (!pt.has(e.pointerId) || !b0) return;
      pt.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pt.size === 2 && b0.d) { var m2 = orta(); zum(b0.z * uzak() / b0.d, m2.x, m2.y); b0.d = uzak(); b0.z = z; return; }
      if (pt.size === 1) { x = b0.x + (e.clientX - b0.px); y = b0.y + (e.clientY - b0.py); sinirla(); uygula(); }
    });
    function birak(e) {
      if (!pt.has(e.pointerId)) return; pt.delete(e.pointerId);
      if (b0 && pt.size === 0) {
        var dx = e.clientX - b0.px, dy = e.clientY - b0.py, dt = Date.now() - b0.t;
        if (b0.yp < 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) git(dx < 0 ? 1 : -1);
        else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && dt < 300) {
          var t = Date.now();
          if (t - son < 320) { son = 0; if (z > 1.05) sigdir(); else zum(2.5, e.clientX, e.clientY); } else son = t;
        }
      }
      if (pt.size === 1) { var v = Array.from(pt.values())[0]; basla(v.x, v.y); }
    }
    sah.addEventListener('pointerup', birak); sah.addEventListener('pointercancel', birak);
    sah.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey || pay().y < 1) zum(z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
      else { x -= e.deltaX; y -= e.deltaY; sinirla(); uygula(); }
    }, { passive: false });
    function tus(e) {   // pencere odaktayken: ← → sayfa, + − yakınlık (oynatıcının 10 sn kısayolu burada çalışmaz)
      if (e.key === 'ArrowRight') git(1); else if (e.key === 'ArrowLeft') git(-1);
      else if (e.key === '+' || e.key === '=') zum(z * 1.25); else if (e.key === '-') zum(z / 1.25);
      else return;
      e.preventDefault(); e.stopPropagation();
    }
    p.el.addEventListener('keydown', tus);
    BK = { host: host, goster: function (n) { dizi = n.dizi; i = sinir(n.i || 0, 0, dizi.length - 1); goster(); } };
    BK.goster(n0);
    return { dur: function () { try { p.el.removeEventListener('keydown', tus); } catch (e) { /* yok */ } var j = HOSTLAR.indexOf(host); if (j >= 0) HOSTLAR.splice(j, 1); if (BK && BK.host === host) BK = null; } };
  }

  // ── çekirdek → arayüz
  var son = { ses: null, bol: -1, acik: false, cal: null, imza: '', zaman: 0, bekle: null };
  function durumAl() {
    var s = C.simdi;
    if (!s) return { acik: false, caliyor: false, podcast: null, ders: null, parca: -1, t: 0, sure: 0, hiz: C.hiz(), konular: [] };
    var t = C.t(), i = C.bolumBul(s, t);
    return { acik: !!C.acik, caliyor: C.caliyor(), podcast: s.kim, ders: s.ders, ad: s.ad, parca: i, parcaAd: s.bol[i].ad, t: t, sure: C.sure(), hiz: C.hiz(),
      konular: s.P.map(function (o) { return { t: o.t, son: o.son, ad: o.ad, oz: o.oz, k: o.k.slice() }; }), gorsel: !gv.hidden && G.sec ? { tur: G.sec.tur, ad: G.sec.ad, sayfa: G.i } : null };
  }
  function zamanOlay() {
    var n = Date.now(), s = C.simdi; if (!s || !C.acik) return;
    if (n - son.zaman >= 1000) {
      son.zaman = n; if (son.bekle) { clearTimeout(son.bekle); son.bekle = null; }
      olay('abmedya:zaman', { podcast: s.kim, ders: s.ders, parca: son.bol, t: C.t(), sure: C.sure(), caliyor: C.caliyor(), hiz: C.hiz() });
    } else if (!son.bekle) son.bekle = setTimeout(function () { son.bekle = null; zamanOlay(); }, 1010 - (n - son.zaman));
  }
  function boya() { SERITLER.forEach(boyaCalan); if (pn && !pn.hidden) boyaCalan(pg); }
  function guncelle() {
    var s = C.simdi, acik = !!(C.acik && s);
    if (acik !== son.acik) {
      son.acik = acik; ca.hidden = !acik;
      if (!acik) { son.ses = null; son.bol = -1; son.cal = null; panelKapat(); gorselCiz(); olay('abmedya:durum', durumAl()); }
      yerlesim();
    }
    if (!acik) { var im0 = 'kapali'; if (im0 !== son.imza) { son.imza = im0; boya(); } return; }
    caCiz();
    var i = C.bolumBul(s, C.t());
    if (s !== son.ses || i !== son.bol) {
      var sesYeni = s !== son.ses; son.ses = s; son.bol = i;
      gorselCiz();
      if (pn && !pn.hidden && (sesYeni || pnDuzey === 'kok' || pnDuzey === 'gorsel')) panelCiz();
      var b = s.bol[i], o = s.P[i];
      olay('abmedya:konu', { podcast: s.kim, ders: s.ders, parca: i, ad: b.ad, t: b.t, son: o.son, k: o.k.slice(), toplam: s.bol.length, podcastAd: s.ad });
    }
    var cal = C.caliyor();
    if (cal !== son.cal) { son.cal = cal; olay('abmedya:durum', durumAl()); }
    var im = s.kim + '#' + i + '#' + (cal ? 1 : 0);
    if (im !== son.imza) { son.imza = im; boya(); var c = pn && !pn.hidden && pnDuzey === 'konu' ? pg.querySelector('.calan') : null; if (c) { try { c.scrollIntoView({ block: 'nearest' }); } catch (e) { /* yok */ } } }
    zamanOlay();
  }

  // ── klavye: ← → 10 sn · boşluk · [ ] (ve < >) hız. Oynatıcı açıkken; yazı alanında ve yüzen pencere odaktayken dokunmaz.
  var bizde = false;   // son etkileşim oynatıcıdaysa duraklatılmışken de oklar / boşluk oynatıcınındır
  function yaziAlani(t) { return !!(t && t.nodeType === 1 && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)); }
  function tus(e) {
    if (e.defaultPrevented || e.isComposing || e.metaKey) return;
    if (e.key === 'Escape' && pn && !pn.hidden) {   // Esc: bir üst dal; kökte (ya da çalan yokken) kapatır
      if (pnDuzey !== 'kok' && calanVar()) duzeyGit(ustDuzey(pnDuzey)); else panelKapat();
      e.preventDefault(); e.stopPropagation(); return;
    }
    if (!C.acik || !C.simdi) return;
    var agr = e.getModifierState && e.getModifierState('AltGraph');
    if ((e.ctrlKey || e.altKey) && !agr) return;
    var yol0 = e.composedPath ? e.composedPath() : [e.target], t = yol0[0], a = d.activeElement;
    if (yaziAlani(t) || yaziAlani(a)) return;
    if (a && a.closest && a.closest('.abp,.ab-pencere,.abm')) return;
    var icte = yol0.indexOf(ana) >= 0, k = e.key, yut = false;
    if (k === '[' || k === '<') { C.hizAdim(-1); yut = true; }
    else if (k === ']' || k === '>') { C.hizAdim(1); yut = true; }
    else if (e.shiftKey && !icte) return;
    else if (C.caliyor() || bizde || icte) {
      if (k === 'ArrowLeft' || k === 'ArrowRight') {
        if (icte && (t === gt || t === gk)) return;   // tutamak odakta: oklar boyu ayarlar
        C.atla(k === 'ArrowLeft' ? -10 : 10); yut = true;
      } else if (k === ' ' || k === 'Spacebar') {
        if (t && t.closest && t.closest('button,a[href],summary,[role=button],[role=tab]') && !(icte && t === cz)) return;   // odaktaki düğme kendi işini yapar
        if (!e.repeat) C.oynatDur(); yut = true;
      }
    }
    if (yut) { bizde = true; e.preventDefault(); e.stopPropagation(); }
  }
  W.addEventListener('keydown', tus, true);
  d.addEventListener('pointerdown', function (e) {
    var yol0 = e.composedPath ? e.composedPath() : [e.target], icte = yol0.indexOf(ana) >= 0;
    bizde = icte;
    if (!icte && pn && !pn.hidden) { var t = e.target; if (!(t && t.closest && t.closest('[data-myr]'))) panelKapat(); }   // dışarı dokununca liste kapanır
  }, true);

  // ── dış arayüz
  function podcastBul(podcast) {
    if (podcast && typeof podcast === 'object' && podcast.dz && podcast.bol) return Promise.resolve(podcast);
    var kim = String(podcast || ''), ders = kim.indexOf('/') > 0 ? kim.split('/')[0] : (C.simdi && !DERS ? C.simdi.ders : DERS);
    if (!ders) return Promise.reject(new Error('ders'));
    return C.dizin(ders).then(function (dz) { var s = C.sesBul(dz, kim); if (!s) throw new Error('podcast'); return s; });
  }
  var API = {
    surum: 2,
    // podcast: 'ders/dosya' · dosya adı (bu sayfanın dersinde) · dizin(ders) içinden bir ses öğesi; parca: 0 tabanlı konu sırası (yoksa kaldığı yer)
    cal: function (podcast, parca) {
      return podcastBul(podcast).then(function (s) {
        var t = null;
        if (parca != null && typeof parca === 'object') t = +parca.t || 0;
        else if (parca != null) { var b = s.bol[sinir(parca | 0, 0, s.bol.length - 1)]; t = b ? b.t : 0; }
        bizde = true; C.cal(s, t); return durumAl();
      });
    },
    durum: durumAl,
    git: function (saniye) { C.git(+saniye || 0); },
    oynat: function () { if (C.simdi && !C.caliyor()) C.oynatDur(); },
    duraklat: function () { if (C.caliyor()) au.pause(); },
    atla: function (saniye) { C.atla(+saniye || 0); },
    hiz: function (v) { return v == null ? C.hiz() : C.hizKoy(+v); },
    konu: function (i) { var s = C.simdi; if (s && s.bol[i]) C.cal(s, s.bol[i].t); },
    kapat: function () { C.kapat(); },
    sira: function (L) { C.sira = Array.isArray(L) ? L.slice() : []; },
    dizin: function (ders) { return C.dizin(ders || DERS); },
    konum: function (dosya) { return C.konumAl(String(dosya).split('/').pop()); },
    liste: function (dal) { panelAc(dal || 'konu', true); },   // dal: 'kok' | 'konu' | 'gorsel' | 'podcast' | 'gorselHepsi'
    // oge: dizindeki bir görsel (gor[i]) ya da slayt destesi (sl[i]); sayfa: slaytta açılacak sayfa (0 tabanlı)
    pencere: function (oge, sayfa) {
      if (!oge) return Promise.resolve();
      if (oge.s) return bak({ ad: oge.ad, dizi: slaytDizi(oge), i: sayfa | 0 });
      if (oge.url) return bak({ ad: oge.ad, dizi: [{ url: oge.url, ad: oge.ad, d: oge.d }], i: 0 });
      return Promise.resolve();
    },
    gorsel: {
      // saglayici(baglam) → [{ tur, ad, simge? (24×24 SVG iç çizimi), oncelik? (varsayılan 50; slayt ≈ 20–39), url | ciz(kap, baglam) → { dur() }? }]
      // baglam: { podcast, ders, parca, ad, oz, t, son, k: [konu kimlikleri], an: [anahtar sözcükler], podcastAd, toplam }
      ekle: function (f) { if (typeof f === 'function' && SAGLAYICI.indexOf(f) < 0) { SAGLAYICI.push(f); API.gorsel.yenile(); } },
      ac: function () { GA.acik = true; ayarYaz(); gorselCiz(); },
      kapat: function () { GA.acik = false; ayarYaz(); gorselCiz(); },
      yenile: function () { if (pn && !pn.hidden) panelCiz(); gorselCiz(); }   // aday listesi her çizimde yeniden kurulur
    }
  };
  W.AbMedya = API;

  // ── tam ekran kabuğu: kabuk çerçevesindeki sayfaya bu betik üst belgeden eklenir (ses üst belgede sürer)
  function kabugaEkle(f) {
    try {
      var w = f.contentWindow, fd = f.contentDocument;
      if (!w || !fd || w.akMedyaYerinde || !fd.documentElement || fd.getElementById('abmedya-betik')) return;
      var s = fd.createElement('script'); s.id = 'abmedya-betik'; s.src = BETIK || (KOK + 'ortak/medya-yerinde.js');
      (fd.head || fd.documentElement).appendChild(s);
    } catch (e) { /* başka köken */ }
  }
  if (UST) {
    d.addEventListener('load', function (e) { var t = e.target; if (t && t.tagName === 'IFRAME' && t.name === 'abkabuk') kabugaEkle(t); }, true);
    setTimeout(function () { var f = d.querySelector('iframe[name=abkabuk]'); if (f) kabugaEkle(f); }, 0);
  }

  // ── başlat
  function sonYukle() {   // başka sayfadan gelindi: oynatıcı açık bırakıldıysa kaldığı yerde hazır bekler (az önce çalıyorduysa sürdürmeyi dener)
    var x = C.sonOku();
    if (!x || !x.a || !x.p || C.simdi || Date.now() - x.z > 12 * 36e5) return;
    C.dizin(String(x.p).split('/')[0]).then(function (dz) {
      var s = C.sesBul(dz, x.p); if (!s || C.simdi) return;
      if (x.c && Date.now() - x.z < 15000) C.cal(s, x.t || 0); else C.beklet(s, x.t || 0);
    }).catch(function () { /* dizin yok */ });
  }
  function baslat() {
    d.body.appendChild(ana);
    temaKoy();
    C.abone(guncelle, W);
    W.addEventListener('pagehide', function () { try { C.sonYaz(); } catch (e) { /* yok */ } C.birak(guncelle); itmeGeri(); });
    W.addEventListener('pageshow', function (e) { if (e.persisted) { C.birak(guncelle); C.abone(guncelle, W); guncelle(); yerlesim(); } });
    W.addEventListener('resize', function () { setTimeout(yerlesim, 150); });
    if (W.ResizeObserver) { try { new ResizeObserver(function () { yerlesim(); }).observe(ca); } catch (e) { /* yok */ } }
    try { new MutationObserver(function () { setTimeout(temaKoy, 30); }).observe(d.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] }); } catch (e) { /* yok */ }
    if (W.matchMedia) { try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', temaKoy); matchMedia('(min-width: 720px)').addEventListener('change', yerlesim); } catch (e) { /* eski tarayıcı */ } }
    setInterval(function () { if (!d.hidden && (!ca.hidden || !fab.hidden || (DZS && !KITAPLIK))) { temaKoy(); yerlesim(); } }, 2500);
    if (C.yeni) sonYukle(); else guncelle();
    olay('abmedya:hazir', { surum: 2 });
    if (!DERS) return;
    C.dizin(DERS).then(function (dz) {
      DZS = dz;
      W.__myr = { DZ: dz, OGE: dz.OGE, SES: dz.SES, au: au, cal: C.cal, simdi: function () { return C.simdi; }, cekirdek: C,
        eslestir: function (m, e, n, b) { return C.eslestir(dz, m, e, n, b, konuSimdi()); }, gorselBul: C.gorselBul, panelAc: function (s) { panelAc(s || 'podcast'); } };
      if (!dz.SES.length && !dz.OGE.length) return;
      fabCiz(); taraBasliklar(); yerlesim();
      var bekle = null;
      new MutationObserver(function (ml) {
        for (var i = 0; i < ml.length; i++) {
          var t = ml[i].target; if (t && t.closest && t.closest('[data-myr]')) continue;
          if (bekle) clearTimeout(bekle);
          bekle = setTimeout(function () { taraBasliklar(); yerlesim(); }, 450); return;
        }
      }).observe(d.body, { childList: true, subtree: true });
      W.addEventListener('hashchange', function () { setTimeout(function () { taraBasliklar(); yerlesim(); if (pn && !pn.hidden && pnDuzey === 'podcast') panelCiz(); }, 300); });
    }).catch(function () { /* dizin yok ya da anahtar uymuyor: hiçbir şey gösterme */ });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
