// Atmosfer Akademisi · içkin medya + mini oynatıcı (ortak/medya-yerinde.js, sürüm 3).
// Ders sayfalarının İÇİNDE: ilgili başlığın altında o kısma ait podcast KONUSU (o saniyeden çalar), infografik, slayt sayfası.
// TEK mini oynatıcı (ders sayfaları ve Dinle kitaplığı aynı bileşeni kullanır), İÇ İÇE kalıp. Görünen satır: altı simge + hız değeri:
//   ⟲10 · ▶/❚❚ · 10⟳ · − [1,25×] + (yalnız iki hız tuşu, 0,25 adım; 0,5–3,0; saklanır) · ≡ (bölümler).
//   ⟲ / ⟳ basılı tut = önceki / sonraki bölüm. ≡ → bölüm listesi (çalan vurgulu, ad + süre, izle adımları varsa çapa) → ⋯ Seçenekler:
//   Görsel · Podcastler · Listeye ekle (Sayfam) · Yalnız yoğun (dizinde dolgu aralığı varsa) · Kapat.
// İlerleme çizgisi: dokun / sürükle = git, bölüm çentikleri, işaret noktaları; yanında bölüm adı + konum + tek küçük işaret düğmesi
// (ortak/isaret.js AbIsaret varsa). Çalan konuya özgü görsel oynatıcıyla BİRLİKTE (okunur boy: ekranın ~%45'i, genişliğe sığar),
// dokununca TAM EKRAN görüntüleyici (asıl çözünürlük, yakınlaştır / sürükle, çift dokun 1:1 ↔ sığdır, ‹ ›, Esc). Ses her durumda sürer.
// Klavye: ← / → 10 sn · Shift + ← / → bölüm · boşluk · [ ve ] hız.
// Arka plan: görünürlük / odak kaybında duraklatma YOK; gizli sekmede arayüz seyrek güncellenir, ses sürer; kilit ekranı denetimleri
// (Media Session: ±10 sn, önceki / sonraki bölüm, konuma git, konum çubuğu). Kaldığı yer saklanır; sayfa açılınca son çalan duraklatılmış hazır.
// ANA KURAL: yalnız parola girilmiş cihazda çalışır (ortak/gizli.js ya da Dinle sayfası yükler); anahtar yoksa hiçbir şey çizmez.
// Dış arayüz: window.AbMedya = { cal(podcast, parca), durum(), git(saniye), oynat(), duraklat(), atla(sn), hiz(v), konu(i), kapat(),
//   kuyruk(ogeler, i), sirayaEkle(podcast, parca, basa), dizin(ders), liste(sekme), pencere(oge), gorsel: { ekle(saglayici), ac(), kapat(), yenile() } }
//   belge olayları: abmedya:hazir · abmedya:konu {podcast, ders, parca, ad, t, son, k, toplam} · abmedya:zaman {podcast, parca, t, sure, caliyor, hiz}
//   (saniyede en çok 1) · abmedya:durum {acik, caliyor, …} · aksayfam:degisti. Yer ayırma: html.abmedya-acik + --abmedya-alt.
// Depo: ak-medya-konum:<dosya> · ak-medya-son · ak-medya-hiz · ak-medya-gorsel · ak-medya-yogun · ak-medya-gecmis (Sayfam geçmişi) · ak-sayfam-v1.
// Tam ekran kabuğu (ortak/kabuk.js, çerçeve «abkabuk»): ses üst belgede yaşar, sayfa değişse de çalmayı sürdürür; arayüz kabuktaki sayfada çizilir.
// Veri: ortak/medya/<ders>.json.kilit (şifreli dizin: ses + konular [+ dolgu, yogun, adim], görseller, slayt sayfaları); dosyalar şifreli (.kilit).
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
  W.akMedyaYerinde = 3;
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
  // ad ve açıklamalardaki kimyasal formül / düzey adları gerçek alt simgeyle görünür (CO2 → CO₂); eşleştirmede nrm geri çevirir
  var ALTR = '₀₁₂₃₄₅₆₇₈₉', FORMUL = /(^|[^A-Za-z0-9])(CO2|SO[23]|NO[23]|N2O|N2|O[23]|H2O2|H2O|H2SO4|H2S|HNO3|NH3|NH4|NH4NO3|NaNO3|KNO3|CH4|Cl2|CF2Cl2|ClONO2|HO2|RO2|C5H8|CaCO3|CS2|[TZV](?:850|700|500)|[TpPeEC]0)(?![A-Za-z0-9])/g;
  function altSimge(s) { return typeof s === 'string' ? s.replace(FORMUL, function (_, on, f) { return on + f.replace(/\d/g, function (r) { return ALTR.charAt(+r); }); }) : s; }
  function nrm(s) {
    return String(s || '').replace(/[₀-₉]/g, function (c) { return String(ALTR.indexOf(c)); }).replace(/ₓ/g, 'x').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ö/g, 'o').replace(/ç/g, 'c').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function tipBul(d0) { return /\.webp\./.test(d0) ? 'image/webp' : /\.png\./.test(d0) ? 'image/png' : /\.jpe?g\./.test(d0) ? 'image/jpeg' : /\.m4a\./.test(d0) ? 'audio/mp4' : 'application/octet-stream'; }
  var DUR = ' nedir neden nasil icin olan veya gibi daha kadar soru cozum ornek adim konu ozet ozeti giris bolum ders temel genel hizli tekrar kisa ikinci birinci ucuncu sonuc uzerine hakkinda ';
  // soru sözcükleri ve boş fiiller (5 harflik kök): «hangisine bakılır», «nereye gider» gibi başlıklar ilgisiz podcast parçasına bağlanmasın
  var DURK = ' hangi nerey nered gider gelir kadar bulun bakil yapil kalir girer cikar veril nasil neden ';
  function kokler(t) { return nrm(t).split(' ').filter(function (w) { return w.length >= 4 && DUR.indexOf(' ' + w + ' ') < 0; }).map(function (w) { return w.slice(0, 5); }).filter(function (k) { return DURK.indexOf(' ' + k + ' ') < 0; }); }

  // ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  // ÇEKİRDEK: ses öğesi, dizinler, şifre çözme, çalma durumu. Belgeye bağlı değildir; tam ekran kabuğunda üst belgedeki
  // çekirdek kullanılır (sayfa değişse de ses sürer), arayüz her sayfada yeniden çizilir.
  // ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  function cekirdekKur() {
    var HIZ = 'ak-medya-hiz', KONUM = 'ak-medya-konum:', SON = 'ak-medya-son', HIZ_EN_AZ = 0.5, HIZ_EN_COK = 3, HIZ_ADIM = 0.25;
    var SESSIZ = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    var C = { surum: 4, DZ: {}, simdi: null, acik: false, durumM: '', durumO: 0, sira: [], yeni: true };
    var au = C.au = new Audio(); au.preload = 'auto'; au.setAttribute('playsinline', '');
    var hedefT = null, bekleyenT = 0, yukleniyor = null, yukluSes = null, metaBek = false, kilitAcik = false, sonYaz = 0, aboneler = [];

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
    // çözülmüş dosyalar: object URL önbelleği (aynı dosya için süren istek paylaşılır; sesler en çok 2, görseller en çok 16 tutulur —
    // arka plandaki sekmenin belleği küçük kalsın, telefon onu atmasın —
    // eskiler bırakılır; şu an kullanılan bırakılmaz)
    var onb = {}, onbSira = [], suren = {};
    C.kullanilan = {};   // arayüzlerin o an gösterdiği görsel adresleri (bırakılmasın)
    function birakEski() {
      var sesler = onbSira.filter(function (x) { return /\.m4a\.kilit$/.test(x); }), gor = onbSira.filter(function (x) { return !/\.m4a\.kilit$/.test(x); });
      function at(L, enCok, korunan) {
        for (var i = 0; i < L.length && L.length - i > enCok; i++) {
          var u0 = L[i]; if (korunan(u0)) continue;
          try { URL.revokeObjectURL(onb[u0]); } catch (e) { /* yok */ }
          delete onb[u0]; onbSira = onbSira.filter(function (x) { return x !== u0; });
        }
      }
      at(sesler, 2, function (u0) { return !!(C.simdi && C.simdi.url === u0); });
      at(gor, 16, function (u0) { return !!C.kullanilan[u0]; });
    }
    C.cozUrl = function (url, tip, ilerle) {
      if (onb[url]) { onbSira = onbSira.filter(function (x) { return x !== url; }); onbSira.push(url); return Promise.resolve(onb[url]); }
      if (suren[url]) return suren[url];
      var p = suren[url] = cozBuf(url, ilerle).then(function (duz) {
        delete suren[url];
        var u = URL.createObjectURL(new Blob([duz], { type: tip }));
        onb[url] = u; onbSira.push(url); birakEski();
        return u;
      }, function (e) { delete suren[url]; throw e; });
      return p;
    };

    // dizin: ses (konulu), görseller, slaytlar → eşleştirilecek öğeler
    function hazirla(dz) {
      var tb = (dz.tb || []).map(function (b) { return new URL(b, KOK).href; });
      var df = {}, OGE = dz.OGE = [], SES = dz.SES = [];
      function say(an) { (an || []).forEach(function (k) { var n = nrm(k); if (n) df[n] = (df[n] || 0) + 1; }); }
      (dz.ses || []).forEach(function (s, si) {
        s.ad = altSimge(s.ad); s.oz = altSimge(s.oz); (s.bol || []).forEach(function (b) { b.ad = altSimge(b.ad); b.oz = altSimge(b.oz); });
        s.url = tb[s.b || 0] + s.d; s.i = si; s.ders = dz.ders; s.dz = dz; s.kim = dz.ders + '/' + s.d; s.P = [];
        if (!s.bol || !s.bol.length) s.bol = [{ t: 0, ad: s.ad, oz: s.oz || '', an: s.an || [], k: s.k || [] }];
        s.bol.forEach(function (b, bi, arr) {
          var o = { tur: 'parca', ses: s, bi: bi, t: b.t, son: bi + 1 < arr.length ? arr[bi + 1].t : s.sn, ad: b.ad, oz: b.oz || '', an: b.an || [], k: b.k || [] };
          o.metin = nrm(o.ad + ' ' + o.oz + ' ' + o.an.join(' '));
          OGE.push(o); s.P.push(o); say(o.an);
        });
        s.metin = nrm(s.ad + ' ' + (s.oz || '') + ' ' + (s.an || []).join(' '));
        // isteğe bağlı alanlar: dolgu / yoğun aralıkları ([[t0, t1, neden|ad]]) ve izle adımları ([[t, konu, adımNo | "g1".."g3"]])
        function aralik(L) { return (Array.isArray(L) ? L : []).filter(function (x) { return x && isFinite(+x[0]) && isFinite(+x[1]) && +x[1] > +x[0]; }).map(function (x) { return [+x[0], +x[1], x[2] == null ? '' : String(x[2])]; }).sort(function (a, b) { return a[0] - b[0]; }); }
        s.dolgu = aralik(s.dolgu); s.kirp = aralik(s.kirp); s.yogun = aralik(s.yogun);
        s.adim = (Array.isArray(s.adim) ? s.adim : []).filter(function (x) { return x && isFinite(+x[0]); }).map(function (x) { return { t: +x[0], konu: x[1] == null ? '' : String(x[1]), no: x[2] == null ? '' : String(x[2]) }; }).sort(function (a, b) { return a.t - b.t; });
        SES.push(s);
      });
      (dz.gor || []).forEach(function (g) {
        g.ad = altSimge(g.ad); g.url = tb[g.b || 0] + g.d;
        var o = { tur: 'gorsel', g: g, ad: g.ad, an: g.an || [], k: g.k || [], konu: g.konu, grup: g.g };
        o.metin = nrm(o.ad + ' ' + o.an.join(' '));
        OGE.push(o); say(o.an);
      });
      (dz.sl || []).forEach(function (sl) {
        (sl.s || []).forEach(function (p, pi) {
          p.ad = altSimge(p.ad); p.url = tb[sl.b || 0] + p.d;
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
    // konu + adım numarası → adım adım podcastin o adıma ait parçası («Adım 33 · …»); tam adım yoksa ondan önceki en yakın adım
    C.adimParca = function (dz, konu, no) {
      var en = null;
      if (konu && no) dz.SES.forEach(function (x) {
        var A = x.P.filter(function (p) { return /^Adım \d+/.test(p.ad) && (p.k.indexOf(konu) >= 0 || x.konu === konu); });
        if (A.length < 5) return;   // «Adım 1: …» adlı tek konu başlıkları adım adım podcast sayılmaz
        A.forEach(function (p) { var m = +/^Adım (\d+)/.exec(p.ad)[1]; if (m <= no && (!en || m > en.no)) en = { o: p, no: m }; });
      });
      return en;
    };
    // «dosya:parça no» ya da «dosya:parça no|kısa ad» → o parça (soru kartında elle verilmiş eşleme)
    C.parcaBul = function (dz, ms) {
      var m = /^(a_[0-9a-f]+):(\d+)(?:\|(.+))?$/.exec(String(ms || '')), o = null;
      if (m) dz.SES.forEach(function (x) { if (!o && x.d.indexOf(m[1]) === 0) o = x.P[+m[2]] || null; });
      return o ? { o: o, no: 0, ad: m[3] || o.ad.replace(/^(?:Adım|Giriş) \d+ · /, '') } : null;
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
    // çalan konuya özgü görseller: en iyi slayt sayfası + en iyi infografik. İLGİ ÖLÇÜLÜR: anahtar sözcük eşleşmesi tek başına yetmez
    // (slayt sözcükleri gürültülü; «yıllık maksimum» gibi genel terimler ilgisiz sayfaları da tutturur). Kabul için ya görselin başlığı
    // bölüm başlığıyla iki içerik kökü (ya da bir kök + sözcük eşleşmesi ≥ 2,5) paylaşır, ya da iki yönlü güçlü eşleşme (ileri ≥ 2 ve geri ≥ 2) açık farkla (ikinciden ≥ 0,6) öndedir.
    // Kabul edilen yoksa podcastin kendi konusunun infografiği (genel) aday olur; o da yoksa boş → arayüz sade sıralı kartı çizer.
    C.gorselBul = function (o) {
      if (o.gb) return o.gb;
      var dz = o.ses.dz, s = o.ses, bk = kokler(o.ad), en = {}, iki = {}, gen = { slayt: null, gorsel: null };
      dz.OGE.forEach(function (v) {
        if (v.tur === 'parca') return;
        var ort = 0; o.k.forEach(function (k) { if (v.k.indexOf(k) >= 0) ort++; });
        var f = skor(v, o.metin), g = skor(o, v.metin), ba = 0;
        bk.forEach(function (k) { if (v.adK[k]) ba++; });
        var p = f + 0.7 * g + 1.5 * Math.min(ort, 2) + 1.2 * Math.min(ba, 2);
        var x = { o: v, s: p, ba: ba, f: f, g: g }, t = v.tur;
        if (!en[t] || p > en[t].s) { iki[t] = en[t]; en[t] = x; } else if (!iki[t] || p > iki[t].s) iki[t] = x;
        if (t === 'gorsel' && s.konu && v.konu === s.konu) {
          var q = 0.6 * skor(v, s.metin) + 2 + 0.35 * p;
          if (!gen.gorsel || q > gen.gorsel.s) gen.gorsel = { o: v, s: q, genel: true };
        }
      });
      function kabul(t) {
        var x = en[t], y = iki[t]; if (!x || x.s < 3.5) return null;
        if ((x.ba >= 2 && (x.f > 0 || x.g > 0)) || (x.ba >= 1 && x.f + x.g >= 2.5)) return x;
        if (x.f >= 2 && x.g >= 2 && (!y || x.s - y.s >= 0.6)) return x;
        return null;
      }
      var L = [];
      ['slayt', 'gorsel'].forEach(function (t) { var x = kabul(t); if (x) L.push({ o: x.o, s: x.s, ba: x.ba, f: x.f, g: x.g }); });
      if (!L.length && gen.gorsel) L.push(gen.gorsel);
      L.sort(function (a, b) { return (a.genel ? 1 : 0) - (b.genel ? 1 : 0) || b.s - a.s; });
      o.gb = L; return L;
    };

    // çalar
    var MS = ('mediaSession' in navigator) ? navigator.mediaSession : null;
    C.hiz = function () { var v = parseFloat(al(HIZ, '1')); if (!isFinite(v)) v = 1; return sinir(Math.round(v / HIZ_ADIM) * HIZ_ADIM, HIZ_EN_AZ, HIZ_EN_COK); };
    C.hizKoy = function (v) { v = +v; if (!isFinite(v)) return C.hiz(); v = sinir(Math.round(v / HIZ_ADIM) * HIZ_ADIM, HIZ_EN_AZ, HIZ_EN_COK); koy(HIZ, String(v)); au.defaultPlaybackRate = v; au.playbackRate = v; herkes(); return v; };
    C.hizAdim = function (yon) { return C.hizKoy(C.hiz() + yon * HIZ_ADIM); };
    // yüklü ses şimdiki podcaste mi ait. metaBek: src atandı, başlangıç konumu (loadedmetadata) henüz uygulanmadı; o arada «yüklü» sayılmaz
    // (yoksa önceki sesin geç gelen 'pause' olayı yeni sesin 0. saniyesini «kaldığın yer» diye yazar; önbellekteki seste yarış)
    C.yuklu = function () { return !!C.simdi && yukluSes === C.simdi && !metaBek && /^blob:/.test(au.src || ''); };
    C.caliyor = function () { return C.yuklu() && !au.paused; };
    C.t = function () { return C.yuklu() ? (au.currentTime || 0) : bekleyenT; };
    C.sure = function () { var s = C.simdi; if (!s) return 0; return (C.yuklu() && isFinite(au.duration) && au.duration > 0 ? au.duration : s.sn) || 0; };
    C.bolumBul = function (s, t) { var b = s.bol || [], i = b.length - 1; while (i > 0 && b[i].t > t + 0.5) i--; return Math.max(0, i); };
    function sesKilidiAc() {   // iOS: ilk dokunuşta öğeyi aç ki şifre çözüldükten sonraki play() reddedilmesin
      if (kilitAcik || /^blob:/.test(au.src || '')) return;
      try { au.src = SESSIZ; var p = au.play(); if (p && p.then) p.then(function () { kilitAcik = true; if (au.src === SESSIZ) au.pause(); }, function () { /* yok */ }); } catch (e) { /* yok */ }
    }
    function konumYaz() { var s = C.simdi; if (s && C.yuklu()) koy(KONUM + s.d, String(au.currentTime | 0)); }
    function sonYaz2() {
      var s = C.simdi; if (!s) return;
      konumYaz();
      koy(SON, JSON.stringify({ p: s.kim, t: C.t() | 0, z: Date.now(), a: C.acik ? 1 : 0, c: C.caliyor() ? 1 : 0 }));
    }
    C.sonYaz = sonYaz2;
    C.sonOku = function () { try { return JSON.parse(al(SON, 'null')); } catch (e) { return null; } };
    C.konumAl = function (dosya) { return +al(KONUM + dosya, 0) || 0; };

    // geçmiş (Sayfam okur): 'ak-medya-gecmis' = [{ podcast, ders, ad, parca, parcaAd, t, sure, url, z }], en yeni başta, en çok 200;
    // podcast + parça başına tek girdi; konu değişince ve duraklatınca güncellenir
    var GECMIS = 'ak-medya-gecmis';
    // adres sözleşmesi (son-bak.js / sayfam.js ile aynı): site köküne göre, ?v= ve #abliste atılır; yalnız uygulama rotası (#/…) korunur
    C.adres = function (href) {
      if (!href) { try { href = W.top.location.href; } catch (e) { href = location.href; } }
      var h = String(href).split('#'), u = h[0].replace(/[?&]v=[^&#]*/, ''), hs = h.length > 1 ? '#' + h.slice(1).join('#') : '';
      if (u.indexOf(KOK) === 0) u = u.slice(KOK.length);
      return /^#\//.test(hs) ? u + hs : u;
    };
    function gecmisYaz() {
      var s = C.simdi; if (!s || !C.acik) return;
      var t = C.t(), i = C.bolumBul(s, t), L;
      try { L = JSON.parse(al(GECMIS, '[]')); if (!Array.isArray(L)) L = []; } catch (e) { L = []; }
      var o = { podcast: s.kim, ders: s.ders, ad: s.ad, parca: i, parcaAd: (s.bol[i] && s.bol[i].ad) || s.ad, t: Math.round(t), sure: Math.round(C.sure()), url: C.adres(), z: Date.now() };
      L = L.filter(function (x) { return !(x && x.podcast === o.podcast && x.parca === o.parca); });
      L.unshift(o); if (L.length > 200) L.length = 200;
      koy(GECMIS, JSON.stringify(L));
    }
    C.gecmisYaz = gecmisYaz;

    // kilit ekranı / bildirim denetimleri (Media Session): ±10 sn, önceki / sonraki = BÖLÜM, konuma git, konum çubuğu
    var msKurulu = false, msZ = 0;
    function msMeta() {
      var s = C.simdi; if (!MS || !s || !W.MediaMetadata) return;
      var b = s.bol[C.bolumBul(s, C.t())] || {};
      try {
        MS.metadata = new W.MediaMetadata({ title: s.bol.length > 1 ? (b.ad || s.ad) : s.ad, artist: s.ad, album: (s.dz.ad || s.ders || '') + ' · Atmosfer Akademisi',
          artwork: [{ src: KOK + 'akademi/icon-512.png', sizes: '512x512', type: 'image/png' }] });
      } catch (e) { /* yok */ }
    }
    function konumBildir() {
      if (!MS || !C.simdi) return;
      try { MS.playbackState = C.caliyor() ? 'playing' : 'paused'; } catch (e) { /* yok */ }
      var dur = C.sure();
      if (MS.setPositionState && dur > 0 && isFinite(dur)) { try { MS.setPositionState({ duration: dur, playbackRate: au.playbackRate || C.hiz(), position: sinir(C.t(), 0, dur) }); } catch (e) { /* yok */ } }
    }
    C.konumBildir = konumBildir;
    function msKur() {
      if (!MS || msKurulu) return; msKurulu = true;
      var h = function (a, f) { try { MS.setActionHandler(a, f); } catch (e) { /* desteklenmiyor */ } };
      h('play', function () { if (!C.caliyor()) C.oynatDur(); });
      h('pause', function () { if (C.caliyor()) au.pause(); });
      h('stop', function () { if (C.caliyor()) au.pause(); });
      h('seekbackward', function (x) { C.atla(-((x && x.seekOffset) || 10)); });
      h('seekforward', function (x) { C.atla((x && x.seekOffset) || 10); });
      h('previoustrack', function () { C.konuKomsu(-1); });
      h('nexttrack', function () { C.konuKomsu(1); });
      h('seekto', function (x) { if (!x || x.seekTime == null) return; if (x.fastSeek && C.yuklu() && au.fastSeek) { try { au.fastSeek(x.seekTime); herkes(); return; } catch (e) { /* yok */ } } C.git(x.seekTime); });
    }
    function medyaOturum() { msKur(); msMeta(); konumBildir(); }

    // «yalnız yoğun»: dizin girdisinde dolgu aralıkları varsa açıkken atlanır (aralık sonuna 80 ms'den az kaldıysa dokunulmaz)
    var YOGUN = 'ak-medya-yogun', atlaZ = 0;
    C.atlanan = 0;
    C.yogunVar = function (s) { s = s || C.simdi; return !!(s && s.dolgu && s.dolgu.length); };
    C.yogunMu = function () { return al(YOGUN, '0') === '1'; };
    C.yogunKoy = function (v) { koy(YOGUN, v ? '1' : '0'); atlaKur(); herkes(); };
    function atlaKur() {
      if (atlaZ) { clearTimeout(atlaZ); atlaZ = 0; }
      var s = C.simdi; if (!s || !C.caliyor()) return;
      // kirp: içerikten çıkarılmış aralıklar (gereksiz yabancı dil karşılıkları); «yalnız yoğun» kapalıyken de hep atlanır
      var L = (s.kirp || []).concat(C.yogunMu() && C.yogunVar(s) ? s.dolgu : []); if (!L.length) return;
      L.sort(function (a, b) { return a[0] - b[0]; });
      var t = au.currentTime, r = au.playbackRate || 1;
      for (var i = 0; i < L.length; i++) {
        var g = L[i];
        if (g[1] <= t + 0.08) continue;
        if (g[0] <= t + 0.08) { C.atlanan++; if (onT && onT.s === s) { onT.z = 1; yogunAt = true; } au.currentTime = Math.min(g[1], Math.max(0, C.sure() - 0.25)); return; }   // seeked olayı yeniden kurar
        atlaZ = setTimeout(atlaKur, Math.max(15, (g[0] - t) / r * 1000)); return;
      }
    }

    // oynatma listesi (Sayfam): ogeler = [{ tur: 'ses'|'sayfa'|'izle'|'kart', podcast, ders?, parca?, t?, ad }]; yalnız 'ses' öğeleri sırayla çalar
    C.kuyruk = null;
    function kuyrukOge(o) {
      var kim = String(o.podcast || ''), ders = o.ders || (kim.indexOf('/') > 0 ? kim.split('/')[0] : '');
      if (!ders) return Promise.reject(new Error('ders'));
      return C.dizin(ders).then(function (dz) { var s = C.sesBul(dz, kim.indexOf('/') > 0 ? kim : ders + '/' + kim); if (!s) throw new Error('podcast'); return s; });
    }
    function kuyrukSur(adim) {   // adim: 0 = şimdiki öğe, 1 = sonraki
      var Q = C.kuyruk; if (!Q) return Promise.resolve(false);
      var i = Q.i + adim;
      while (i < Q.L.length && !(Q.L[i] && Q.L[i].tur === 'ses' && Q.L[i].podcast)) i++;
      if (i >= Q.L.length) { C.kuyruk = null; herkes(); return Promise.resolve(false); }
      Q.i = i; var o = Q.L[i];
      return kuyrukOge(o).then(function (s) {
        if (C.kuyruk !== Q) return false;
        var t = o.t != null && isFinite(+o.t) ? +o.t : (o.parca != null && s.bol[o.parca | 0] ? s.bol[o.parca | 0].t : null);
        Q.s = s; C.cal(s, t); return true;
      }, function () { return C.kuyruk === Q ? kuyrukSur(1) : false; });
    }
    C.kuyrukCal = function (L, i) { C.kuyruk = { L: Array.isArray(L) ? L.slice() : [], i: Math.max(0, i | 0), s: null }; return kuyrukSur(0); };
    C.kuyrukSonraki = function () { return kuyrukSur(1); };

    // SIRA (sıradakiler): [{ ders, podcast, parca|null, ad, alt, sn }]; cihazda kalır. Çalan BÖLÜM bitince (parca null ise podcast bitince) baştan alınıp çalar;
    // sıra boşalınca kesilen podcast kaldığı bölümden sürer. Elle başka bir şey seçilirse dönüş yeri unutulur, sıra durur.
    var SIRA = 'ak-medya-sira', icten = false, onT = null, yogunAt = false;
    C.sonra = []; C.siradan = null; C.donus = null;
    try { var sr0 = JSON.parse(al(SIRA, '[]')); if (Array.isArray(sr0)) C.sonra = sr0.filter(function (o) { return o && o.podcast; }).slice(0, 80); } catch (e) { C.sonra = []; }
    C.ince = function (s) { return !!(s && s.bol && s.bol.length > 30 && (s.sn || 0) / s.bol.length < 30); };   // cümle cümle bölünmüş podcast: sıranın birimi bölüm değil bütün podcast
    C.sonraYaz = function () { koy(SIRA, JSON.stringify(C.sonra)); herkes(); };
    C.sonraEkle = function (o, basa) { if (basa) C.sonra.unshift(o); else C.sonra.push(o); C.sonraYaz(); return C.sonra.length; };
    function donusAl() {   // sıra araya girmeden önce nerede kalındı? (çalan bölümün sonrası)
      var s = C.simdi; if (!s || C.siradan) return C.donus;
      var i = C.bolumBul(s, Math.max(0, C.t() - 1)), b = s.bol[i + 1];
      if (b) return { s: s, t: b.t, Q: C.kuyruk };
      if (C.kuyruk) return { Q: C.kuyruk, bitti: true };
      var j = C.sira.indexOf(s); return j >= 0 && C.sira[j + 1] ? { s: C.sira[j + 1], t: 0 } : null;
    }
    C.sonraCal = function (i, elle) {   // i. öğe sıradan çıkar ve çalar
      var o = C.sonra[i | 0]; if (!o) return Promise.resolve(false);
      var dn = !elle || !au.paused ? donusAl() : C.siradan ? C.donus : null;   // duraklatılmış podcaste kendiliğinden dönülmez
      return kuyrukOge(o).then(function (s) {
        var k = C.sonra.indexOf(o); if (k >= 0) C.sonra.splice(k, 1);
        var p = o.parca != null && s.bol[o.parca | 0] ? s.bol[o.parca | 0] : null;
        icten = true; C.kuyruk = null; C.cal(s, p ? p.t : 0); icten = false;
        C.siradan = { tum: !p }; C.donus = dn; onT = null; C.sonraYaz(); return true;
      }, function () { var k = C.sonra.indexOf(o); if (k >= 0) C.sonra.splice(k, 1); C.sonraYaz(); return C.sonra.length ? C.sonraCal(0) : false; });
    };
    function siraBitti() {   // sıradan çalan son öğe bitti: kesilen yere dön, yoksa dur
      var x = C.donus; C.siradan = null; C.donus = null; onT = null;
      if (x && x.bitti) { C.kuyruk = x.Q; kuyrukSur(1); return; }
      if (x && x.s) { icten = true; C.kuyruk = x.Q || null; C.cal(x.s, x.t); icten = false; return; }
      try { au.pause(); } catch (e) { /* yok */ } herkes();
    }
    function sinirGecti(s, t) {   // doğal akışta bölüm sınırı aşıldı mı? (elle atlama sayılmaz)
      var o = onT; onT = { s: s, t: t };
      if (!o || o.s !== s || au.paused || t <= o.t || (t - o.t > 4 && !o.z)) return false;
      if (!(C.siradan ? !C.siradan.tum : C.sonra.length && !C.ince(s))) return false;
      if (!C.siradan && C.sonra[0].parca == null) return false;   // sırada BÜTÜN podcast var: çalan podcast yarıda kesilmez, bitince geçilir
      return s.bol.some(function (b, i) { return i > 0 && o.t < b.t && t >= b.t; });
    }
    au.addEventListener('seeking', function () { if (yogunAt) yogunAt = false; else onT = null; });   // «yalnız yoğun» atlaması doğal akış sayılır

    // yükleme hatası: üç kez kendiliğinden yeniden dener (2 · 5 · 12 sn), bağlantı gelince hemen; durum çizginin üstünde sade yazı
    var deneme = 0, denemeZ = 0;
    function yenidenDene() {
      if (denemeZ) { clearTimeout(denemeZ); denemeZ = 0; }
      var s = C.simdi; if (!s || C.durumO >= 0) return;
      C.cal(s, hedefT != null ? hedefT : (bekleyenT > 0 ? bekleyenT : null), true);
    }
    W.addEventListener('online', function () { if (C.simdi && C.durumO < 0 && C.acik) yenidenDene(); });

    C.cal = function (s, t, tekrar) {   // s: ses öğesi; t: başlangıç saniyesi ya da null (kaldığı yer)
      sesKilidiAc();
      if (!tekrar) deneme = 0;
      if (denemeZ) { clearTimeout(denemeZ); denemeZ = 0; }
      if (C.kuyruk && C.kuyruk.s && C.kuyruk.s !== s) C.kuyruk = null;   // listenin dışından başka podcast seçildi
      if (!icten && !tekrar) { C.siradan = null; C.donus = null; onT = null; }   // elle seçim: sıranın dönüş yeri unutulur
      C.acik = true;
      if (C.simdi === s && C.yuklu()) {
        if (t != null) au.currentTime = t;
        var p0 = au.play(); if (p0 && p0.catch) p0.catch(function () { herkes(); });
        herkes(); return;
      }
      if (C.simdi && C.yuklu()) konumYaz();   // önceki podcastin yeri
      C.simdi = s; yukluSes = null; metaBek = false; hedefT = t; bekleyenT = t != null ? t : C.konumAl(s.d);
      var benim = yukleniyor = {};
      try { au.pause(); } catch (e) { /* yok */ }
      durum('Açılıyor…', 0.02); medyaOturum();
      C.cozUrl(s.url, 'audio/mp4', function (p) { if (yukleniyor === benim) durum('Açılıyor… %' + Math.round(p * 100), p); }).then(function (u) {
        if (yukleniyor !== benim) return;
        deneme = 0;
        metaBek = true; au.src = u; yukluSes = s; au.defaultPlaybackRate = C.hiz(); au.playbackRate = C.hiz();
        durum('', 1);
        var p = au.play(); if (p && p.catch) p.catch(function () { herkes(); });
      }).catch(function (e) {
        if (yukleniyor !== benim) return;
        if (e && e.message === 'anahtar') { durum('Bu cihazda parola girilmemiş.', -1); return; }
        if (deneme < 3) {
          var bek = [2000, 5000, 12000][deneme]; deneme++;
          durum('Bağlantı yok · yeniden deneniyor', -1);
          denemeZ = setTimeout(yenidenDene, bek);
        } else durum('Açılamadı. ▶ ile yeniden dene.', -1);
      });
    };
    // başlangıç konumu: şifre çözüldükten sonra yüklenen sese bir kez uygulanır (tek dinleyici; eski yüklemenin dinleyicisi birikmez)
    au.addEventListener('loadedmetadata', function () {
      var s = yukluSes; if (!s || s !== C.simdi || !/^blob:/.test(au.src || '')) return;
      metaBek = false;
      var dur = isFinite(au.duration) ? au.duration : s.sn, kal = C.konumAl(s.d);
      if (hedefT != null) au.currentTime = Math.min(hedefT, Math.max(0, dur - 1));
      else if (kal > 5 && kal < dur - 10) au.currentTime = Math.max(0, kal - 3);
      hedefT = null;
      au.playbackRate = C.hiz(); konumBildir(); gecmisYaz();
    });
    au.addEventListener('error', function () {   // çözülmüş ses çalınamadı (bellek / bozuk adres): önbellekten at, ▶ yeniden açar
      var s = C.simdi; if (!s || yukluSes !== s || !/^blob:/.test(au.src || '')) return;
      var t = au.currentTime || bekleyenT;
      try { URL.revokeObjectURL(onb[s.url]); } catch (e) { /* yok */ }
      delete onb[s.url]; onbSira = onbSira.filter(function (x) { return x !== s.url; });
      yukluSes = null; metaBek = false; bekleyenT = t; hedefT = t;
      durum('Ses çalınamadı. ▶ ile yeniden dene.', -1);
    });
    // çalmadan hazır beklet (başka sayfadan gelince kaldığın yer): dosya ancak «oynat»a basınca iner
    C.beklet = function (s, t) {
      if (C.simdi) return;
      C.simdi = s; C.acik = true; bekleyenT = t || 0; hedefT = t || null; C.durumM = ''; C.durumO = 0; medyaOturum(); herkes();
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
      herkes(); konumBildir();
    };
    C.atla = function (x) { if (C.simdi) C.git(C.t() + x); };
    C.konuKomsu = function (yon) {
      var s = C.simdi; if (!s) return;
      if (yon > 0 && C.siradan && C.sonra.length) { C.sonraCal(0); return; }   // sıradan çalarken «sonraki» = sıradaki
      var t = C.t(), i = C.bolumBul(s, t), j = yon > 0 ? i + 1 : (t - s.bol[i].t > 4 ? i : i - 1);
      if (j < 0) j = 0;
      if (s.bol[j]) C.git(s.bol[j].t);
    };
    C.kapat = function () {
      try { au.pause(); } catch (e) { /* yok */ }
      if (denemeZ) { clearTimeout(denemeZ); denemeZ = 0; }
      yukleniyor = null; C.acik = false; C.kuyruk = null; C.siradan = null; C.donus = null; C.durumM = ''; if (C.durumO < 1) C.durumO = 0; sonYaz2(); herkes();
      if (MS) { try { MS.playbackState = 'none'; } catch (e) { /* yok */ } }
    };
    // zaman: konum 4 sn'de bir saklanır; arayüz görünür sekmede her olayda, gizli sekmede 5 sn'de bir güncellenir (ses sürer)
    var hzSon = 0, bolSon = { s: null, i: -1 };
    function gizliMi() { try { return !!W.document.hidden; } catch (e) { return false; } }
    au.addEventListener('timeupdate', function () {
      var s = C.simdi; if (!s || !C.yuklu()) return;
      if (sinirGecti(s, au.currentTime || 0)) { if (C.sonra.length) C.sonraCal(0); else siraBitti(); return; }
      var t2 = Date.now(), i = C.bolumBul(s, au.currentTime || 0);
      if (t2 - sonYaz > 4000) { sonYaz = t2; sonYaz2(); }
      if (bolSon.s !== s || bolSon.i !== i) { var ilk = bolSon.s !== s; bolSon = { s: s, i: i }; msMeta(); if (!ilk) gecmisYaz(); }
      if (t2 - msZ > 1000) { msZ = t2; konumBildir(); }
      if (gizliMi() && t2 - hzSon < 5000) return;
      hzSon = t2; herkes();
    });
    ['play', 'pause', 'ratechange', 'loadedmetadata', 'durationchange', 'seeked'].forEach(function (e) { au.addEventListener(e, function () { herkes(); konumBildir(); atlaKur(); }); });
    au.addEventListener('playing', atlaKur);
    au.addEventListener('pause', function () { if (C.simdi && C.yuklu()) { sonYaz2(); gecmisYaz(); } });
    try { W.document.addEventListener('visibilitychange', function () { if (gizliMi()) sonYaz2(); else herkes(); }); } catch (e) { /* yok */ }
    au.addEventListener('ended', function () {
      var s = C.simdi; if (!s) return;
      koy(KONUM + s.d, '0'); gecmisYaz();
      var x0 = C.sonOku(); if (x0 && x0.p === s.kim) { x0.t = 0; x0.c = 0; koy(SON, JSON.stringify(x0)); }   // bitti: «devam» baştan (son 1 sn'yi çalıp durmasın)
      if (C.sonra.length) { C.sonraCal(0); return; }
      if (C.siradan) { siraBitti(); return; }
      if (C.kuyruk) { kuyrukSur(1); return; }
      var i = C.sira.indexOf(s);
      if (i >= 0 && C.sira[i + 1]) C.cal(C.sira[i + 1], 0); else herkes();
    });
    return C;
  }

  var C = null;
  if (KABUKTA) { try { C = W.top.__abMedyaCekirdek || null; if (C && !(C.surum >= 4)) C = null; if (C) C.yeni = false; } catch (e) { C = null; } }   // eski sürüm çekirdek (önbellek) kullanılmaz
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
    tik: sv('<path d="M6 12.5l4 4 8-9"/>'),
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
    sag: sv('<path d="M9.5 6l6 6-6 6"/>'),
    asagi: sv('<path d="M6 9.5l6 6 6-6"/>'),
    yukari: sv('<path d="M6 14.5l6-6 6 6"/>'),
    isaret: sv('<path d="M7 3.8h10a1 1 0 0 1 1 1v15.4l-6-4-6 4V4.8a1 1 0 0 1 1-1z"/>'),
    ekle: sv('<path d="M4 7h10M4 12h10M4 17h6"/><path d="M17.5 13.5v7M14 17h7"/>'),
    yogun: sv('<path d="M13.2 3 5.5 13.4h5.6L10.2 21l8.3-10.6h-5.6z"/>'),
    sigdir: sv('<path d="M9 4.5H4.5V9M15 4.5h4.5V9M9 19.5H4.5V15M15 19.5h4.5V15"/>')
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
    '.cp{display:inline-flex;align-items:center;gap:7px;max-width:100%;border:1px solid var(--c);background:var(--zk);color:var(--y);border-radius:999px;padding:5px 12px 5px 6px;cursor:pointer;text-align:left;min-height:44px}',
    '.cp:hover{border-color:var(--v)}.cp b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '.cp i{font-style:normal;font-variant-numeric:tabular-nums;flex:none}',
    '.cp .ik,.sat .ik{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--v2);color:var(--v)}.ik svg{width:17px;height:17px}',
    '.cp.calan{border-color:var(--v);background:var(--v2)}.cp.daha{padding:5px 12px;min-height:44px;color:var(--v);font-weight:600}',
    '.ac{flex-basis:100%;display:grid;gap:2px;padding:4px 0}',
    '.sr.tek{flex-wrap:nowrap;margin:10px 0 2px}.sr.tek .cp{min-width:0}.sr.tek .cp.daha{flex:none}',
    '.ac.ust{position:absolute;left:-6px;right:-6px;top:calc(100% + 4px);z-index:2;box-sizing:border-box;padding:6px;background:var(--zk);border:1px solid var(--c);border-radius:16px;box-shadow:var(--g);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y}',
    // satırlar (konu listesi, öğe listesi)
    '.kn,.sat{display:flex;gap:10px;align-items:flex-start;width:100%;border:0;background:transparent;border-radius:12px;padding:9px 8px;cursor:pointer;text-align:left;color:var(--y);font:inherit;line-height:1.3}',
    '.kn:hover,.sat:hover{background:var(--z2)}.kn.calan,.sat.calan{background:var(--v2)}',
    '.kr{display:flex;align-items:center;gap:2px}.kr>.sat{flex:1;min-width:0}.kr>.ar{flex:0 0 44px;width:44px;height:44px;border-radius:12px;color:var(--s)}.kr>.ar:hover{background:var(--z2);color:var(--v)}.kr>.ar.ok{color:var(--v);background:var(--v2)}.kr>.ar svg{width:20px;height:20px}',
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
    '.fab:hover,.fab:focus-visible{opacity:1}.fab svg{width:18px;height:18px}.fab::before{content:"";position:absolute;left:0;top:0;bottom:0;width:44px}',   // görünüş ince, dokunma alanı 44 px
    // oynatıcı
    '.ca{position:fixed;z-index:801;left:0;right:0;bottom:var(--alt,0px);background:var(--z);color:var(--y);-webkit-backdrop-filter:saturate(170%) blur(18px);backdrop-filter:saturate(170%) blur(18px);border-top:1px solid var(--c);padding:0 4px calc(2px + var(--guv,1) * env(safe-area-inset-bottom,0px));user-select:none;-webkit-user-select:none}',
    '.or{display:flex;flex-direction:column;min-width:0}',
    '.cz{position:relative;height:20px;margin:-10px -4px -4px;cursor:pointer;touch-action:none;outline-offset:-2px}',
    '.ba{display:flex;align-items:center;gap:6px;min-height:26px;padding:4px 6px 0;font-size:17px;line-height:1.2;color:var(--s);min-width:0;position:relative;z-index:2}',
    '.ba .bn{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ba .bz{flex:none;font-variant-numeric:tabular-nums}',
    '.ba .b{flex:0 0 44px;width:44px;height:44px;min-width:44px;margin:-9px -6px -9px 0;border-radius:12px;color:var(--s)}.ba .b svg{width:18px;height:18px}',
    '.cz::before{content:"";position:absolute;left:0;right:0;top:-10px;bottom:-10px}',   // çizginin dokunma alanı 40 px (görünüş aynı)
    '.cz .nk{position:absolute;top:5px;width:10px;height:10px;margin-left:-5px;border-radius:50%;box-shadow:0 0 0 2px var(--zk);pointer-events:none;z-index:1}',
    '.cz .yol{position:absolute;left:0;right:0;top:8px;height:4px;background:var(--c)}.cz .dol{position:absolute;left:0;top:8px;height:4px;background:var(--v)}',
    '.cz .ck{position:absolute;top:5px;width:3px;height:10px;margin-left:-1.5px;border-radius:2px;background:var(--y);opacity:.6}',
    '.cz .bt{position:absolute;top:3px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:var(--v);box-shadow:0 0 0 2px var(--zk)}',
    '.bal{position:absolute;bottom:100%;margin-bottom:8px;transform:translateX(-50%);max-width:min(320px,88vw);padding:6px 11px;border-radius:10px;background:var(--y);color:var(--zk);font-size:17px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;box-shadow:var(--g);z-index:5}',
    '.ci{display:flex;align-items:center;justify-content:space-between;gap:4px;height:50px;padding:0 4px}',
    '.sol{display:flex;align-items:center;gap:2px;min-width:0}',
    '.hz{flex:0 0 auto;display:flex;align-items:center;border-radius:14px;background:var(--z2)}',
    '.hz .b{flex:0 0 44px;width:44px;height:44px}.hz .b:hover{background:var(--c)}',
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
    '.gt{position:absolute;left:0;right:0;top:-20px;height:40px;cursor:ns-resize;touch-action:none;display:grid;place-items:center;z-index:2}',
    '.gt::after{content:"";width:46px;height:5px;border-radius:3px;background:var(--s);opacity:.6}.gt:hover::after,.gt:focus-visible::after{opacity:1;background:var(--v)}',
    '.gk{display:none}',
    '.gb{flex:none;display:flex;align-items:center;gap:2px;padding:10px 4px 0 12px;min-height:48px}',
    '.gb b{flex:1;min-width:0;font-size:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.gb .b{flex:0 0 44px;width:44px;height:44px;position:relative;z-index:4}.gb .sy{flex:none;font-size:17px;font-variant-numeric:tabular-nums;padding:0 1px}',
    '.gs{flex:1;min-height:0;position:relative;overflow:hidden;container-type:size}',
    '.gs .gk2{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:flex;flex-direction:column;padding:4px 6px 6px}',
    '.gs .gk2 img{display:block;flex:none;width:100%;height:auto;margin:auto 0;cursor:zoom-in;background:#fff;border-radius:6px}',
    '.gs .gk2.sig{overflow:hidden;justify-content:center;align-items:center}.gs .gk2.sig img{width:auto;max-width:100%;max-height:100%;margin:auto}',
    '.kt ol{margin:14px 0 0;padding:0 0 0 1.4em;display:grid;gap:6px;font-size:17px;line-height:1.35}.kt ol li::marker{color:var(--v);font-weight:650}.kt .ks{font-size:17px;color:var(--s);margin:0 0 6px}',
    '.tv{position:fixed;inset:0;z-index:2147483200;background:#0b0f17;color:#f3f6fb;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.tvs{position:absolute;inset:0;overflow:hidden;cursor:grab}.tvs:active{cursor:grabbing}',
    '.tvs img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;max-height:none;background:#fff;-webkit-user-drag:none;will-change:transform;image-rendering:auto}',
    '.tvs .bi{position:absolute;inset:0;display:grid;place-items:center;font-size:17px;color:#cfd6e4}',
    '.tvu{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:4px;padding:calc(6px + env(safe-area-inset-top,0px)) 8px 6px 14px;background:linear-gradient(rgba(11,15,23,.82),rgba(11,15,23,0))}',
    '.tvu b{flex:1;min-width:0;font-size:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tvu .sy{flex:none;font-size:17px;font-variant-numeric:tabular-nums;opacity:.85}',
    '.tv .b{color:#f3f6fb}.tv .b:hover{background:rgba(255,255,255,.12)}',
    '.tvk{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:64px;border-radius:14px;background:rgba(11,15,23,.55)}.tvk.sl{left:8px}.tvk.sg{right:8px}.tvk:active{transform:translateY(-50%) scale(.93)}',
    '.tvi{position:absolute;left:50%;bottom:calc(66px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);padding:8px 14px;border-radius:12px;background:rgba(11,15,23,.8);color:#f3f6fb;font-size:17px;line-height:1.3;text-align:center;pointer-events:none;transition:opacity .35s}.tvi.git{opacity:0}',
    '.tva{position:absolute;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:2px;padding:3px;border-radius:14px;background:rgba(11,15,23,.62)}',
    '.tva .zm{min-width:58px;text-align:center;font-size:17px;font-variant-numeric:tabular-nums;padding:0 2px}',
    '.le{display:flex;gap:6px;align-items:center;padding:8px 8px 4px}.le input{flex:1;min-width:0;font:inherit;font-size:17px;color:var(--y);background:var(--z2);border:1px solid var(--c);border-radius:12px;padding:8px 12px}',
    '.le input:focus{outline:2px solid var(--v);outline-offset:0}',
    '.kn.adm{padding:4px 8px 4px 46px;color:var(--s)}.kn.adm .m b{font-size:17px;font-weight:600;color:var(--s)}.kn.adm .yn{padding-top:0}',
    '.kn .yn i{font-style:normal;color:var(--s)}',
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
    // telefon: çubuk görsel alanının ÜSTÜNDE (çizginin dokunma bandı gv'ye 18 px taşar; gv'nin alt 14 px'i boş pay), çizgi etiket satırının üstünde,
    // yalnız işaret düğmesi çizginin üstünde kalır. Bant: çizginin 10 px üstünden 20 px altına (yaklaşık 42 px)
    '@media (max-width:719px){',
    '.ca{z-index:803}.ba{z-index:auto}.cz{z-index:3}.ba .b{position:relative;z-index:4}.cz::before{top:-8px;bottom:-14px}.gv{padding-bottom:14px}',
    '.tvk{top:auto;bottom:calc(10px + env(safe-area-inset-bottom,0px));transform:none;width:44px;height:46px}.tvk:active{transform:scale(.93)}.tvk.sl{left:8px}.tvk.sg{right:auto;left:56px}',
    '}',
    '@media (min-width:720px){',
    '.ca{z-index:803;left:50%;right:auto;transform:translateX(-50%);width:min(680px,calc(100vw - 32px));bottom:calc(var(--alt,0px) + 12px);border:1px solid var(--c);border-radius:999px;box-shadow:var(--g);padding:4px 10px;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;column-gap:10px}',
    '.ci{display:contents}.sol{grid-column:1;grid-row:1}.or{grid-column:2;grid-row:1}.or .ba{order:-1;padding:0 4px;min-height:24px}.cz{margin:0 4px}.hz{grid-column:3;grid-row:1}.ci>.b{grid-column:4;grid-row:1}',
    '.cz .yol,.cz .dol{border-radius:4px}',
    '.b{flex:0 0 44px;width:44px;height:44px}.hz .b{flex:0 0 44px;width:44px;height:44px}',
    '.pn{left:auto;right:calc(50% - min(340px,50vw - 16px) - var(--pnx,0px));width:min(420px,calc(100vw - 32px));bottom:calc(var(--alt,0px) + var(--cah,0px) + var(--pnb,0px) + 20px);border-radius:18px;border-bottom:1px solid var(--c);max-height:min(64vh,calc(100vh - var(--alt,0px) - var(--cah,0px) - var(--pnb,0px) - 44px));padding-bottom:0}',
    '.gv{left:var(--gl,calc(50% - min(340px,50vw - 16px)));right:auto;width:var(--gw,430px);max-width:calc(100vw - 32px);bottom:calc(var(--alt,0px) + var(--cah,0px) + 20px);border:1px solid var(--c);border-radius:16px;box-shadow:var(--g)}',
    '.gs{border-radius:0 0 16px 16px}',
    '.gk{display:block;position:absolute;right:-14px;top:-14px;width:40px;height:40px;cursor:nesw-resize;touch-action:none;z-index:3;border-radius:8px}',
    '.gk::after{content:"";position:absolute;right:16px;top:16px;width:9px;height:9px;border-top:2.5px solid var(--s);border-right:2.5px solid var(--s);border-radius:0 4px 0 0;opacity:.7}.gk:hover::after,.gk:focus-visible::after{opacity:1;border-color:var(--v)}',
    '}',
    '@media (max-width:359px){.ci .b,.sol .b{flex-basis:40px;width:40px}.hz .b{flex-basis:40px;width:40px}.hv{min-width:42px}}',   // 320 px: tek satır sığsın (boy 44 kalır)
    '@media (prefers-reduced-motion:reduce){.b:active{transform:none}}'
  ].join('\n');
  var sayfaStil = null, HOSTLAR = [];
  function golge(host) {
    var r = host.attachShadow({ mode: 'open' });
    if (W.CSSStyleSheet && 'adoptedStyleSheets' in r) {
      try { if (!sayfaStil) { sayfaStil = new CSSStyleSheet(); sayfaStil.replaceSync(CSS); } r.adoptedStyleSheets = [sayfaStil]; }
      catch (e) { var s0 = d.createElement('style'); s0.textContent = CSS; r.appendChild(s0); }
    } else { var st = d.createElement('style'); st.textContent = CSS; r.appendChild(st); }
    host.setAttribute('data-abkisim', 'yok'); host.setAttribute('data-abmenu', 'yok'); host.setAttribute('data-ab-cark', 'yok');   // basılı tut çarkı / kısım menüsü oynatıcıda açılmaz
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
  function adimAd(a) { var g = /^g(\d)$/i.exec(a.no); return g ? 'Giriş ' + g[1] : a.no ? 'Adım ' + a.no : 'Adım'; }
  function konuAdimlari(o) { return (o.ses.adim || []).filter(function (a) { return a.t >= o.t - 0.5 && a.t < (o.son || 1e9) - 0.5; }); }
  function konuSatir(o) {   // bölüm satırı: sıra · ad (+ tek satır özet) · başlangıç ve süre; tek dokunuş o saniyeden
    var b = el('button', 'kn sat'), m = el('span', 'm'), yn = el('span', 'yn'); b.type = 'button';
    b.appendChild(el('span', 'no', String(o.bi + 1)));
    var A = konuAdimlari(o), bas0 = A.length && Math.abs(A[0].t - o.t) < 3 ? adimAd(A[0]) + ' · ' : '';
    m.appendChild(el('b', '', o.ad)); if (o.oz || bas0) m.appendChild(el('span', '', bas0 + (o.oz || '')));
    yn.appendChild(el('span', '', sn(o.t)));
    if (o.son > o.t) yn.appendChild(el('i', '', '· ' + sn(o.son - o.t)));
    b.appendChild(m); b.appendChild(yn);
    b.title = o.ad + (o.son > o.t ? ' · ' + sn(o.son - o.t) : '');
    b.onclick = function () { C.cal(o.ses, o.t); };
    b._o = o; return b;
  }
  // SIRA: bölüm satırının yanında ＋; dokununca sıranın sonuna, basılı tutunca / sağ tıkla başına («sıradaki»)
  function siraOge(s, bi) { var b = bi == null ? null : s.bol[bi], o = b && s.P[bi]; return { ders: s.ders, podcast: s.kim, parca: b ? bi : null, ad: b ? (b.ad || s.ad) : s.ad, alt: b && b.ad !== s.ad ? s.ad : '', sn: Math.round(b && o && o.son > o.t ? o.son - o.t : (s.sn || 0) - (b ? b.t : 0)) }; }
  function siraToplam() { var n = C.sonra.length, t = C.sonra.reduce(function (a, o) { return a + (+o.sn || 0); }, 0); return n ? n + ' öğe · ' + sn(t) : ''; }
  function artili(b, yap) {
    if (!C.sonraEkle) return b;
    var w = el('div', 'kr'), a = dug('b ar', IK.arti, ''), z = 0, uz = false;
    function yer() { var o = yap(); for (var i = 0; i < C.sonra.length; i++) if (C.sonra[i].podcast === o.podcast && C.sonra[i].parca === o.parca) return i; return -1; }
    function boya() { var v = yer() >= 0; a.classList.toggle('ok', v); a.innerHTML = v ? IK.tik : IK.arti; etiket(a, v ? 'Sırada · çıkarmak için dokun' : 'Sıraya ekle (basılı tut: sıradaki olsun)'); }
    function sec(basa) {
      var i = yer(); if (i >= 0) C.sonra.splice(i, 1);
      if (i >= 0 && !basa) C.sonraYaz(); else C.sonraEkle(yap(), basa);
      ipucu(i >= 0 && !basa ? 'Sıradan çıktı' : (basa ? 'Sıradaki oldu · ' : 'Sıraya eklendi · ') + C.sonra.length + ' öğe'); boya(); siraSatirTaze();
    }
    a.addEventListener('pointerdown', function (e) { uz = false; if (e.button) return; clearTimeout(z); z = setTimeout(function () { uz = true; sec(true); }, 550); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (x) { a.addEventListener(x, function () { clearTimeout(z); }); });
    a.addEventListener('contextmenu', function (e) { e.preventDefault(); if (uz) return; clearTimeout(z); uz = true; sec(true); });
    a.onclick = function (e) { e.stopPropagation(); if (uz) { uz = false; return; } sec(false); };
    boya(); w.appendChild(b); w.appendChild(a); return w;
  }
  var IK_INDIR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 20h14"/></svg>';
  function indirSatiri(s) {   // çözülmüş sesi podcastin kendi adıyla cihaza indirir
    var suru = false, b = katSatir(IK_INDIR, 'İndir', sn(s.sn) + ' · ses dosyası (m4a)', function () {
      if (suru) return; suru = true; var y = b.querySelector('.m span'); y.textContent = 'Hazırlanıyor…';
      C.cozUrl(s.url, 'audio/mp4').then(function (u) {
        var a = document.createElement('a'); a.href = u; a.download = ((s.dz && s.dz.ad ? s.dz.ad + ' - ' : '') + s.ad).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + '.m4a';
        a.style.display = 'none'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1500);
        y.textContent = 'İndirildi · İndirilenler klasöründe'; suru = false;
      }).catch(function () { y.textContent = 'İndirilemedi, yeniden dokun'; suru = false; });
    }, false);
    b.setAttribute('data-indir', ''); return b;
  }
  function siraSatirTaze() { var r = pg && pg.querySelector('[data-sira] .m span'); if (r) r.textContent = siraAlt(); }
  function siraAlt() { return C.sonra.length ? siraToplam() + ' · sırada: ' + C.sonra[0].ad : 'Boş · podcastin ya da bölümün yanındaki ＋ ile ekle'; }
  function siraSatiri() { var r = katSatir(IK.liste, 'Sıra', siraAlt(), function () { duzeyGit('sira'); }); r.setAttribute('data-sira', ''); return r; }
  function siraCiz() {
    pnB.textContent = 'Sıra'; pnZm = null; pnEk.appendChild(el('span', 'zm', siraToplam()));
    if (!C.sonra.length) { pg.appendChild(el('p', 'bos', 'Sıra boş. Podcastin ya da bölümün yanındaki ＋ düğmesine dokun. Podcast eklersen çalan podcast bitince, bölüm eklersen çalan bölüm bitince başlar.')); return; }
    C.sonra.forEach(function (o, i) {
      var b = el('button', 'kn sat'), m = el('span', 'm'), yn = el('span', 'yn'), w = el('div', 'kr'); b.type = 'button';
      b.appendChild(el('span', 'no', String(i + 1))); m.appendChild(el('b', '', o.ad)); if (o.alt) m.appendChild(el('span', '', o.alt));
      if (o.sn) yn.appendChild(el('span', '', sn(o.sn))); b.appendChild(m); b.appendChild(yn); b.title = 'Şimdi çal: ' + o.ad;
      b.onclick = function () { C.sonraCal(C.sonra.indexOf(o), true).then(function () { panelCiz(); }); };
      var u = dug('b ar', IK.yukari, 'Yukarı al'), k = dug('b ar', IK.kapat, 'Sıradan çıkar');
      u.disabled = !i; u.style.visibility = i ? '' : 'hidden';
      u.onclick = function () { var j = C.sonra.indexOf(o); if (j > 0) { C.sonra.splice(j, 1); C.sonra.splice(j - 1, 0, o); C.sonraYaz(); panelCiz(); } };
      k.onclick = function () { var j = C.sonra.indexOf(o); if (j >= 0) { C.sonra.splice(j, 1); C.sonraYaz(); panelCiz(); } };
      w.appendChild(b); w.appendChild(u); w.appendChild(k); pg.appendChild(w);
    });
    var f = el('form', 'le'), gi = el('input'), ok = dug('b mb', IK.ekle, 'Bu sırayı liste olarak sakla');
    gi.type = 'text'; gi.placeholder = 'Liste adı yaz, sırayı sakla'; gi.maxLength = 60; gi.setAttribute('aria-label', 'Liste adı'); gi.autocomplete = 'off'; ok.type = 'submit';
    f.appendChild(gi); f.appendChild(ok); pg.appendChild(f);
    gi.addEventListener('keydown', function (e) { e.stopPropagation(); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var ad = gi.value.replace(/\s+/g, ' ').trim(); if (!ad) { gi.focus(); return; }
      var y = sayfamOku(), L = { id: kimlik('l'), ad: ad, z: Date.now(), ogeler: C.sonra.map(function (o) { return { id: kimlik('o'), tur: 'ses', ad: o.ad + (o.alt ? ' · ' + o.alt : ''), url: C.adres(), ders: o.ders, podcast: o.podcast, parca: o.parca == null ? 0 : o.parca }; }) };
      y.listeler.push(L); sayfamYaz(y, { liste: L.id, eylem: 'yeni' }); gi.value = ''; ipucu('«' + ad + '» listesi saklandı · Sayfam');
    });
    pg.appendChild(katSatir(IK.kapat, 'Sırayı boşalt', '', function () { C.sonra.length = 0; C.sonraYaz(); panelCiz(); }, false));
  }
  function adimSatirlari(o) {   // dizinde izle adımları varsa bölümün içindeki adım başları (çapa)
    return konuAdimlari(o).filter(function (a) { return Math.abs(a.t - o.t) >= 3; }).map(function (a) {
      var b = el('button', 'kn sat adm'), m = el('span', 'm'), yn = el('span', 'yn'); b.type = 'button';
      m.appendChild(el('b', '', adimAd(a))); yn.appendChild(el('span', '', sn(a.t)));
      b.appendChild(m); b.appendChild(yn); b.title = adimAd(a) + ' · ' + sn(a.t);
      b.onclick = function () { C.cal(o.ses, a.t); };
      return b;
    });
  }
  function calanMi(o) { return !!(o && o.tur === 'parca' && C.acik && C.simdi === o.ses && C.bolumBul(o.ses, C.t()) === o.bi); }
  function boyaCalan(kok) {
    var q = kok.querySelectorAll('.sat,.cp');
    for (var i = 0; i < q.length; i++) { if (!q[i]._o) continue; var c = calanMi(q[i]._o); q[i].classList.toggle('calan', c); if (c) q[i].setAttribute('aria-current', 'true'); else q[i].removeAttribute('aria-current'); }
  }

  // ── başlık altı şeritler
  var SERITLER = [], kullanildi = {}, serSay = 0, SER_EN = 14;
  function seritKur(h, L, kartta, kisaAd) {
    var host = el('div'); host.setAttribute('data-myr', 'serit'); host.style.cssText = 'display:block;margin:0;width:100%;max-width:100%;min-width:0;contain:inline-size;box-sizing:border-box';
    var r = golge(host), sr = el('div', 'sr'), ek = null;
    var ilk = L[0].o, cp = el('button', 'cp'), ik = el('span', 'ik'); cp.type = 'button'; cp._o = ilk;
    ik.innerHTML = TUR_IK[ilk.tur]; cp.appendChild(ik);
    cp.appendChild(el('b', '', kisaAd || (ilk.tur === 'parca' && !kartta ? 'Dinle: ' + ilk.ad : ogeAdi(ilk))));   // kartta ▶ yeter: dar satırda konunun adı görünsün
    if (ilk.tur === 'parca' && !kartta) cp.appendChild(el('i', '', sn(ilk.t)));
    if (kartta) cp.setAttribute('aria-label', (ilk.tur === 'parca' ? 'Dinle: ' : 'Aç: ') + (kisaAd || ogeAdi(ilk)));
    cp.title = (kisaAd ? ilk.ad + '\n' : '') + ogeAlt(ilk) + (ilk.oz ? '\n' + ilk.oz : '');
    cp.onclick = function () { if (kartta && ilk.tur === 'parca' && ELLE !== ilk.ses.kim) TEK = ilk.ses.kim; ac(ilk); };   // kartta yalnız ses çubuğu: görsel pencere cevabı örtmesin
    sr.appendChild(cp);
    if (L.length > 1) {
      var dd = el('button', 'cp daha', '+' + (L.length - 1) + ' ilgili'), kutu = el('div', 'ac'); dd.type = 'button'; kutu.hidden = true;
      L.slice(1).forEach(function (x) { kutu.appendChild(satir(x.o)); });
      dd.onclick = function () { kutu.hidden = !kutu.hidden; dd.textContent = kutu.hidden ? '+' + (L.length - 1) + ' ilgili' : 'Gizle'; dd.setAttribute('aria-expanded', String(!kutu.hidden)); if (kartta) listeYer(host, kutu); };
      sr.appendChild(dd); if (kartta) ek = kutu; else sr.appendChild(kutu);   // kartta liste şeridin altında açılır
    }
    if (kartta) { sr.classList.add('tek'); if (ek) ek.classList.add('ust'); }
    r.appendChild(sr); if (ek) r.appendChild(ek);
    if (h.tagName === 'SUMMARY' && h.parentNode) h.parentNode.insertBefore(host, h.nextSibling);
    else h.insertAdjacentElement('afterend', host);
    SERITLER.push(r);
  }
  var BAS_SEC = 'h1,h2,h3,h4,summary,[role="heading"]';
  function konuSimdi() {
    try { if (W.CIK_API && typeof W.CIK_API.konu === 'function') { var k0 = W.CIK_API.konu(); if (k0) return String(k0); } } catch (e) { /* yok */ }
    var m2 = location.hash.match(/^#\/?([a-z0-9_-]+)(?:\/|$)/i); return m2 ? m2[1] : null;
  }
  // SORU KARTI (kart.js: data-mk = konu, data-ma = adım, data-ms = elle seçilmiş parça, «-» = ses yok): önce o adımın sesi, yanında yalnız aynı konunun öğeleri. Sayfa sınırı (SER_EN) burada
  // işlemez: her kart yeniden çizilir. Kartın öteki katmanlarına (okumalar, şıklı soru) şerit konmaz.
  function kartOlc() { try { if (W.KART_MOTOR && W.KART_MOTOR.sigdir) W.KART_MOTOR.sigdir(); } catch (e) { /* yok */ } }
  // kartta açılan liste: kartın (ve varsa ses çubuğu ile ‹ › hapının) üstünde biter, sığmazsa kendi içinde kayar; yüzen düğmelerin altında yazı bırakmaz
  function listeYer(host, kutu) {
    host.style.position = 'relative'; host.style.zIndex = kutu.hidden ? '' : '3';
    if (kutu.hidden) return;
    kutu.style.maxHeight = kutu.style.paddingRight = '';
    var k = host.closest('[data-mk]'), r = kutu.getBoundingClientRect(), alt = (k ? k.getBoundingClientRect().bottom : innerHeight) - 10, Y = [];
    if (!ca.hidden) alt = Math.min(alt, ca.getBoundingClientRect().top - 8);
    var h = d.querySelector('.abg:not([hidden])'), hr = h && h.getBoundingClientRect(); if (hr && hr.height && hr.top > r.top + 90) alt = Math.min(alt, hr.top - 6);
    kutu.style.maxHeight = Math.max(96, Math.round(alt - r.top)) + 'px';
    try { Y = W.KART_MOTOR.yuzenler(); } catch (e) { /* eski sayfa */ }
    var dip = Math.min(alt, r.top + kutu.offsetHeight), sag = 0;
    Y.forEach(function (f) { if (f.t < dip && f.b > r.top && f.l < r.right && f.r > r.right - 60) sag = Math.max(sag, r.right - f.l); });
    if (sag) kutu.style.paddingRight = Math.round(sag + 2) + 'px';
  }
  function taraKart() {
    var kp = DZS && d.querySelector('[data-mk]'), h = kp && kp.querySelector('h2:not([data-myr-b])');
    if (!h) return;
    h.setAttribute('data-myr-b', '');
    if (kp.getAttribute('data-ms') === '-') return;   // «bu soruyu anlatan ses yok»: konunun başka parçası da önerilmez
    var k = kp.getAttribute('data-mk'), a = C.parcaBul(DZS, kp.getAttribute('data-ms')) || C.adimParca(DZS, k, +kp.getAttribute('data-ma') || 0), t = (h.textContent || '').replace(/\s+/g, ' ').trim();
    var L = C.eslestir(DZS, t, 1.6, 40, true, k).filter(function (x) { var o = x.o; return !(a && o === a.o) && !(a && o.ses && o.ses === a.o.ses) && (o.k.indexOf(k) >= 0 || o.konu === k || !!(o.ses && o.ses.konu === k)); }).slice(0, 3);
    if (a) L.unshift({ o: a.o, s: 9 });
    if (!L.length) return;
    var bagli = function (r) { return (r.host || r).isConnected; };
    SERITLER = SERITLER.filter(bagli); HOSTLAR = HOSTLAR.filter(function (x) { return x.isConnected || x.getAttribute('data-myr') !== 'serit'; });   // önceki kartların şeritleri birikmesin
    seritKur(h, L, true, !a ? '' : a.no ? 'Dinle · adım ' + a.no : a.ad); kartOlc(); boya();
  }
  function taraBasliklar() {
    if (!DZS || KITAPLIK) return;
    taraKart();
    if (serSay >= SER_EN) return;
    var q = d.querySelectorAll(BAS_SEC), kz = konuSimdi(), kartli = !!d.querySelector('[data-mk]');
    for (var i = 0; i < q.length && serSay < SER_EN; i++) {
      var h = q[i];
      if (h.hasAttribute('data-myr-b') || h.closest('[data-myr]') || h.closest('nav,header,footer,[aria-hidden="true"],.abp')) continue;
      if (kartli && h.closest('.kt-oyun')) continue;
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
    function dizi(a0, b0) { var L = [], ad = b0 - a0 > 600 ? 34 : 26; for (var v = a0 + 6; v < b0 - 4; v += ad) L.push(v); L.push(b0 - 4); return L; }   // sık ızgara: yuvarlak / dar öğeler kaçmasın (çok geniş kutuda biraz seyrek)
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
      // ortak katmanın geçici yüzeyleri (işaret seçici .abis-sec, kement menüleri: hepsi .abi-ui; menü / iletişim kutusu) itilmez: kendi çapalarına göre yerleşirler
      if (!onc && (a.closest('.abp,.ab-pencere,.abm,.abe,.ab-kabuk,.ab-menu,.abi-ui,dialog,[aria-modal="true"],[role="menu"],[role="dialog"],[role="listbox"],[role="tooltip"]') || a.style.translate)) return;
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
  // çizginin yanında sade etiket satırı: bölüm adı · işaret düğmesi · konum
  var orta = el('div', 'or'), ba = el('div', 'ba'), baN = el('span', 'bn'), baZ = el('span', 'bz'), bIs = dug('b', IK.isaret, 'Bu dakikaya işaret koy');
  bIs.hidden = true; ba.appendChild(baN); ba.appendChild(bIs); ba.appendChild(baZ);
  var ci = el('div', 'ci');
  var bG = dug('b', IK.geri10, '10 saniye geri (←) · basılı tut: önceki bölüm'), bOy = dug('b ana', IK.oynat, 'Oynat (boşluk)'), bI = dug('b', IK.ileri10, '10 saniye ileri (→) · basılı tut: sonraki bölüm');
  var hz = el('div', 'hz'), bHe = dug('b', IK.eksi, 'Yavaşlat: 0,25 azalt ([)'), hv = el('output', 'hv'), bHa = dug('b', IK.arti, 'Hızlandır: 0,25 artır (])');
  hz.setAttribute('role', 'group'); hz.setAttribute('aria-label', 'Hız');
  hz.appendChild(bHe); hz.appendChild(hv); hz.appendChild(bHa);
  // görünen satır: altı simge + hız değeri (geri · oynat · ileri · − · değer · + · ≡ bölümler); gerisi ≡ içinde iç içe
  var sol = el('div', 'sol'), bD = dug('b', IK.liste, 'Bölümler ve seçenekler');
  bD.setAttribute('aria-haspopup', 'dialog'); bD.setAttribute('aria-expanded', 'false');
  [bG, bOy, bI].forEach(function (x) { sol.appendChild(x); });
  [sol, hz, bD].forEach(function (x) { ci.appendChild(x); });
  orta.appendChild(cz); orta.appendChild(ba);
  ca.appendChild(orta); ca.appendChild(bal); ca.appendChild(ci); AR.appendChild(ca);
  bOy.onclick = function () { C.oynatDur(); };
  // ⟲ / ⟳: dokun = 10 sn; basılı tut (0,5 sn) = önceki / sonraki bölüm
  function basiliKur(b, yon) {
    var z = 0, oldu = false, x0 = 0, y0 = 0;
    b.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      oldu = false; clearTimeout(z); x0 = e.clientX; y0 = e.clientY;
      try { b.setPointerCapture(e.pointerId); } catch (er) { /* yok */ }
      z = setTimeout(function () {
        oldu = true; var s = C.simdi; if (!s) return;
        C.konuKomsu(yon); var b2 = s.bol[C.bolumBul(s, C.t())];
        if (s.bol.length > 1 && b2) ipucu((yon > 0 ? 'Sonraki bölüm: ' : 'Bölüm başı: ') + b2.ad);
        try { if (navigator.vibrate) navigator.vibrate(12); } catch (er) { /* yok */ }
      }, 500);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { clearTimeout(z); }); });
    b.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - x0) > 24 || Math.abs(e.clientY - y0) > 24) clearTimeout(z); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    b.addEventListener('click', function (e) { if (oldu) { oldu = false; e.preventDefault(); return; } C.atla(yon * 10); });
  }
  basiliKur(bG, -1); basiliKur(bI, 1);
  var ipZ = 0;
  function ipucu(m) {   // çizginin üstünde kısa süreli sade bilgi (durum yazısı yokken)
    if (C.durumM) return;
    bal.className = 'bal'; bal.textContent = m; bal.hidden = false; bal.style.left = '50%'; bal.style.bottom = '';
    clearTimeout(ipZ); ipZ = setTimeout(function () { if (!C.durumM) bal.hidden = true; }, 1800);
  }
  bHe.onclick = function () { C.hizAdim(-1); }; bHa.onclick = function () { C.hizAdim(1); };
  bD.onclick = function () { panelAc(pn && !pn.hidden ? null : 'konu', true); };
  var ckSes = null, balDurum = false;
  function ckCiz() {
    var s = C.simdi; if (ckSes === s) return; ckSes = s;
    Array.prototype.slice.call(cz.querySelectorAll('.ck')).forEach(function (x) { x.remove(); });
    var dur = s.sn || C.sure() || 1;
    if (s.bol.length <= 40) s.bol.forEach(function (b, i) { if (!i) return; var k = el('div', 'ck'); k.style.left = (100 * b.t / dur) + '%'; cz.insertBefore(k, bt); });
    isaretCiz();
  }
  // ── işaretler (İŞARET SÖZLEŞMESİ v1, ortak/isaret.js → window.AbIsaret): çizgide renkli nokta; tek küçük düğme → sec() → koy()
  var ISARET_PENCERE = 10;   // sn: düğmeye basılan an bu kadar yakında bir işaret varsa o işaret hedeflenir (aç / kapa çalarken de çalışsın)
  var ISN = [];   // çizilen işaretlerin saniyeleri (dokununca o saniyeye yakalanır)
  function abIsaret() { var A = W.AbIsaret; return A && typeof A.bul === 'function' && typeof A.koy === 'function' && typeof A.sec === 'function' ? A : null; }
  function isaretT(k) { var t = +k.t; if (!isFinite(t)) { var m = /@(\d+(?:\.\d+)?)$/.exec(String(k.hedef || '')); t = m ? +m[1] : NaN; } return t; }
  function isaretCiz() {
    Array.prototype.slice.call(cz.querySelectorAll('.nk')).forEach(function (x) { x.remove(); });
    ISN = []; var A = abIsaret(), s = C.simdi;
    bIs.hidden = !A || !s;
    if (!A || !s) return;
    var L = []; try { L = A.bul({ tur: 'ses', hedefOnEk: s.kim + '@' }) || []; } catch (e) { L = []; }
    var dur = C.sure() || s.sn || 1;
    L.forEach(function (k) {
      var t = isaretT(k); if (!isFinite(t)) return;
      var renk = ''; try { var x = A.al(k.isaret); renk = (x && x.renk) || ''; } catch (e) { /* yok */ }
      var n = el('div', 'nk'); n.style.left = (100 * sinir(t / dur, 0, 1)) + '%'; n.style.background = renk || 'var(--v)';
      try { var x2 = A.al(k.isaret); n.title = ((x2 && (x2.emoji || x2.ad)) || '') + ' ' + sn(t); } catch (e) { /* yok */ }
      cz.insertBefore(n, bt); ISN.push(t);
    });
  }
  bIs.onclick = function () {
    var A = abIsaret(), s = C.simdi; if (!A || !s) return;
    var t = Math.round(C.t()), i = C.bolumBul(s, t), ad = String((s.bol[i] && s.bol[i].ad) || s.ad || '').slice(0, 80);
    // sayfa: AbIsaret kendi biçimiyle (kökten göreli yol) doldurur; böylece «bu sayfadaki işaretler» süzgeciyle aynı anahtar
    var g = { tur: 'ses', hedef: s.kim + '@' + t, t: t, baslik: ad, alinti: ad.slice(0, 120) };
    var yak = null, yakU = ISARET_PENCERE + 1;
    try { (A.bul({ tur: 'ses', hedefOnEk: s.kim + '@' }) || []).forEach(function (k) { var u = Math.abs(isaretT(k) - t); if (u <= ISARET_PENCERE && u < yakU) { yak = k; yakU = u; } }); } catch (e) { yak = null; }
    if (yak) { t = Math.round(isaretT(yak)); g.hedef = yak.hedef; g.t = isFinite(+yak.t) ? +yak.t : t; if (yak.sayfa != null) g.sayfa = yak.sayfa; }
    var is = typeof A.isaretle === 'function'
      ? Promise.resolve().then(function () { return A.isaretle(bIs, g); })   // sözleşme v1: seç + koy / kaldır tek adım
      : Promise.resolve().then(function () { return A.sec(bIs); }).then(function (id) {   // eski arayüz: sec() + koy()
        if (!id) return null; return { eylem: 'koy', girdi: A.koy(Object.assign({ isaret: id }, g)) };
      });
    is.then(function (r) {
      if (!r) return;
      isaretCiz(); ipucu((r.eylem === 'kaldir' ? 'İşaret kalktı · ' : 'İşaret kondu · ') + sn(t));
    }).catch(function () { /* seçim kapandı */ });
  };
  // olay ayrıntısı {girdi, eylem}: yalnız bu podcastin ses işaretleri yeniden çizdirir; yenilendi (başka sekme / eşitleme) her zaman
  d.addEventListener('abisaret:degisti', function (e) {
    var x = e && e.detail && e.detail.girdi, s = C.simdi;
    if (x && s && (x.tur !== 'ses' || String(x.hedef || '').indexOf(s.kim + '@') !== 0)) return;
    isaretCiz();
  });
  d.addEventListener('abisaret:yenilendi', function () { isaretCiz(); });
  d.addEventListener('abisaret:hazir', function () { isaretCiz(); });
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
    var bn = (cok ? (i + 1) + '/' + s.bol.length + ' · ' : '') + ad, bz = sn(t) + ' / ' + sn(dur);
    if (baN.textContent !== bn) { baN.textContent = bn; baN.title = bn; }
    if (baZ.textContent !== bz) baZ.textContent = bz;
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
        s.bol.map(function (b) { return b.t; }).concat(ISN).forEach(function (bt0) { var u = Math.abs(r.left + r.width * bt0 / (dur || 1) - e.clientX); if (u <= yak && u < en) { en = u; hedef = bt0; } });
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
    if (k === 'sira') return !!C.sonraEkle;
    if (k === 'konu' || k === 'gorsel' || k === 'liste') return calanVar();
    if (k === 'gorselHepsi') return gorselOgeleri(dzAktif()).length > 0;
    return !!dzAktif();
  }
  // ağaç: çalarken kök = bölüm listesi (≡) → Seçenekler (kok) → Görsel · Podcastler · Listeye ekle; çalmıyorken kök = kok (podcastler)
  function kokDuzey() { return calanVar() ? 'konu' : 'kok'; }
  function ustDuzey(k) {
    if (k === kokDuzey()) return null;
    if (calanVar()) return k === 'kok' ? 'konu' : k === 'gorselHepsi' ? 'gorsel' : 'kok';
    return 'kok';
  }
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
      pnGeri.onclick = function () { var u = ustDuzey(pnDuzey); if (u) duzeyGit(u); else panelKapat(); };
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
    pnGeri.hidden = !ustDuzey(pnDuzey); pn.setAttribute('data-duzey', pnDuzey);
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
        pg.appendChild(katSatir(IK.gorsel, 'Görsel', gorselAcikMi() ? (G.sec ? G.sec.adT : 'Açık') : 'Kapalı', function () { duzeyGit('gorsel'); }));
        if (dz) pg.appendChild(katSatir(IK.kulak, 'Podcastler', (dz.ad || dz.ders) + ' · ' + dz.SES.length, function () { duzeyGit('podcast'); }));
        if (C.sonraEkle) { pg.appendChild(siraSatiri()); pg.appendChild(artili(katSatir(IK.kulak, 'Bütün podcasti sıraya al', s.ad + ' · ' + sn(s.sn), function () { this.parentNode.querySelector('.ar').click(); }, false), function () { return siraOge(s, null); })); }
        pg.appendChild(indirSatiri(s));
        pg.appendChild(katSatir(IK.ekle, 'Listeye ekle', (s.bol[i] ? s.bol[i].ad + ' · ' : '') + sn(C.t()), function () { duzeyGit('liste'); }));
        if (C.yogunVar(s)) {   // dizinde dolgu aralıkları varsa: «yalnız yoğun» anahtarı
          var yg = katSatir(IK.yogun, 'Yalnız yoğun kısımlar', 'Dolgu kısımları atlanır', function () { C.yogunKoy(!C.yogunMu()); panelCiz(); }, false);
          yg.setAttribute('aria-pressed', String(C.yogunMu())); yg.appendChild(el('span', 'an')); pg.appendChild(yg);
        }
        pg.appendChild(katSatir(IK.kapat, 'Kapat', 'Kaldığın yerden devam edersin', function () { C.kapat(); }, false));
      } else {
        pnB.textContent = dz.ad || dz.ders;
        pg.appendChild(katSatir(IK.kulak, 'Podcastler', String(dz.SES.length), function () { duzeyGit('podcast'); }));
        if (C.sonra && C.sonra.length) pg.appendChild(siraSatiri());
        if (gN) pg.appendChild(katSatir(IK.gorsel, 'Görseller ve slaytlar', String(gN), function () { duzeyGit('gorselHepsi'); }));
      }
    } else if (pnDuzey === 'konu') {
      pnB.textContent = s.ad;
      pnKo = dug('b', IK.onceki, 'Önceki bölüm'); pnKs = dug('b', IK.sonraki, 'Sonraki bölüm');
      var pnDa = dug('b', IK.daha, 'Seçenekler: görsel, podcastler, listeye ekle, kapat');
      pnEk.appendChild(pnKo); pnEk.appendChild(pnKs); pnEk.appendChild(pnDa);
      pnKo.onclick = function () { C.konuKomsu(-1); }; pnKs.onclick = function () { C.konuKomsu(1); }; pnDa.onclick = function () { duzeyGit('kok'); };
      if (C.sonraEkle) pg.appendChild(siraSatiri());
      s.P.forEach(function (o) { pg.appendChild(C.ince && C.ince(s) ? konuSatir(o) : artili(konuSatir(o), function () { return siraOge(s, o.bi); })); adimSatirlari(o).forEach(function (x) { pg.appendChild(x); }); });
    } else if (pnDuzey === 'sira') {
      siraCiz();
    } else if (pnDuzey === 'liste') {
      listeCiz(s);
    } else if (pnDuzey === 'gorsel') {
      pnB.textContent = 'Görsel';
      var acik = gorselAcikMi(), o = s.P[C.bolumBul(s, C.t())], A = adaylar(o).slice(0, 7);
      var tg = katSatir(IK.gorsel, 'Oynatıcıyla birlikte göster', '', function () { if (gorselAcikMi()) gorselKapat(); else { gorselAcAyar(); gorselCiz(); panelCiz(); } }, false);
      tg.setAttribute('aria-pressed', String(acik)); tg.appendChild(el('span', 'an')); pg.appendChild(tg);
      var by = el('div', 'sat kat dz'), bik = el('span', 'ik'), bm = el('span', 'm'), be = dug('b mb', IK.eksi, 'Görseli küçült'), ba = dug('b mb', IK.arti, 'Görseli büyüt');
      bik.innerHTML = IK.boyut; bm.appendChild(el('b', '', 'Boyut')); bm.appendChild(el('span', '', 'Kenarından sürükle'));
      by.appendChild(bik); by.appendChild(bm); by.appendChild(be); by.appendChild(ba);
      be.onclick = function () { gorselBoyAdim(-1); }; ba.onclick = function () { gorselBoyAdim(1); };
      pg.appendChild(by);
      pg.appendChild(katSatir(IK.boyut, 'Büyük aç', 'Tam ekran · yakınlaştır, sürükle', function () { gorselPencere(o); }, false));
      if (A.length > 1) {
        pg.appendChild(el('div', 'bb', 'Bu konu için'));
        A.forEach(function (x) {
          var r = katSatir(x.simge || TUR_IK[x.tur] || IK.sahne, x.adT, x.tur === 'kart' ? '' : x.ad + (x.dizi && x.dizi.length > 1 ? ' · s. ' + ((x.i | 0) + 1) : ''), function () {
            GA.tur = x.tur; gorselAcAyar(); G.zorla = { tur: x.tur, ad: x.ad, i: x.i | 0 }; gorselCiz(); panelCiz();
          }, false);
          if (acik && G.sec && G.sec.tur === x.tur && G.sec.ad === x.ad && (G.sec.i | 0) === (x.i | 0)) { r.classList.add('calan'); r.setAttribute('aria-current', 'true'); }
          pg.appendChild(r);
        });
      }
      if (gorselOgeleri(dz).length) pg.appendChild(katSatir(IK.slayt, 'Dersin bütün görselleri', '', function () { duzeyGit('gorselHepsi'); }));
    } else if (pnDuzey === 'podcast') {
      pnB.textContent = (dz.ad || dz.ders) + ' · ' + dz.SES.length + ' podcast';
      if (C.sonraEkle) pg.appendChild(siraSatiri());
      if (DZS && !KITAPLIK) {
        var k = konuSimdi(), n = 0;
        if (k) n += bolum('Bu konu · ' + konuAdi(k), konuOgeleri(k).sort(function (a2, b2) { return (a2.tur === 'parca' ? 0 : 1) - (b2.tur === 'parca' ? 0 : 1); }).slice(0, 8));
        n += bolum('Bu sayfayla ilgili', C.eslestir(DZS, sayfaMetni(), 1.0, 8, false, k).map(function (x2) { return x2.o; }));
        if (n) pg.appendChild(el('div', 'bb', 'Bütün podcastler'));
      }
      if (C.sonraEkle && dz.SES.length > 1) pg.appendChild(katSatir(IK.arti, 'Hepsini sıraya ekle', dz.SES.length + ' podcast · ' + sn(dz.SES.reduce(function (a, x) { return a + (+x.sn || 0); }, 0)), function () {
        var var0 = {}, n0 = 0; C.sonra.forEach(function (o) { if (o.parca == null) var0[o.podcast] = 1; });
        dz.SES.forEach(function (x) { if (!var0[x.kim]) { C.sonraEkle(siraOge(x, null)); n0++; } });
        ipucu(n0 ? n0 + ' podcast sıraya eklendi' : 'Hepsi zaten sırada'); panelCiz();
      }, false));
      dz.SES.forEach(function (s2) {
        var ds = el('details', 'ds'), su = el('summary'), ic = el('div', 'ic');
        su.appendChild(el('b', '', s2.ad)); su.appendChild(el('span', '', sn(s2.sn) + (s2.bol.length > 1 ? ' · ' + s2.bol.length + ' konu' : '')));
        ds.appendChild(su); ds.appendChild(ic);
        ds.addEventListener('toggle', function () {
          if (!ds.open || ic.childNodes.length) return;
          var kal = C.konumAl(s2.d);
          if (kal > 5 && kal < (s2.sn || 1e9) - 10 && s2 !== s) ic.appendChild(katSatir(IK.oynat, 'Kaldığın yerden', sn(kal), function () { C.cal(s2, null); }, false));
          ic.appendChild(indirSatiri(s2));
          s2.P.forEach(function (o2) { ic.appendChild(C.ince && C.ince(s2) ? konuSatir(o2) : artili(konuSatir(o2), function () { return siraOge(s2, o2.bi); })); });
          boyaCalan(pg);
        });
        if (s2 === s) { ds.open = true; ds.classList.add('calan'); }
        if (C.sonraEkle) { var kr = artili(ds, function () { return siraOge(s2, null); }); kr.classList.add('tum'); kr.style.alignItems = 'flex-start'; ds.style.flex = '1 1 0'; ds.style.minWidth = '0'; pg.appendChild(kr); } else pg.appendChild(ds);
      });
      if (!dz.SES.length) pg.appendChild(el('div', 'bos', 'Bu ders için henüz podcast yok.'));
    } else {
      pnB.textContent = 'Görseller ve slaytlar';
      gorselOgeleri(dz).forEach(function (o3) { pg.appendChild(satir(o3)); });
    }
    boyaCalan(pg);
    var c = pg.querySelector('.calan'); if (c && c.scrollIntoView) { try { c.scrollIntoView({ block: 'nearest' }); } catch (e) { /* yok */ } }
  }

  // ── Sayfam (SAYFAM DEPO SÖZLEŞMESİ): 'ak-sayfam-v1' = { surum: 1, listeler: [{ id, ad, z, ogeler: [{ id, tur, ad, url, ders?, podcast?, parca?, t? }] }] }
  var SAYFAM = 'ak-sayfam-v1';
  function sayfamOku() {
    var x = null; try { x = JSON.parse(al(SAYFAM, 'null')); } catch (e) { x = null; }
    if (!x || typeof x !== 'object' || !Array.isArray(x.listeler)) x = { surum: 1, listeler: [] };
    x.listeler = x.listeler.filter(function (l) { return l && typeof l === 'object'; });
    x.listeler.forEach(function (l) { if (!Array.isArray(l.ogeler)) l.ogeler = []; });
    return x;
  }
  function sayfamYaz(x, ayrinti) {
    x.surum = 1; koy(SAYFAM, JSON.stringify(x));
    olay('aksayfam:degisti', ayrinti || {});
    try { if (W.top !== W && W.top.document) W.top.document.dispatchEvent(new CustomEvent('aksayfam:degisti', { detail: ayrinti || {} })); } catch (e) { /* başka köken */ }
  }
  function kimlik(on) { return on + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function listeOgesi(s) {
    var t = Math.round(C.t()), i = C.bolumBul(s, t), b = s.bol[i] || {};
    return { id: kimlik('o'), tur: 'ses', ad: (s.bol.length > 1 && b.ad ? b.ad + ' · ' : '') + s.ad, url: C.adres(), ders: s.ders, podcast: s.kim, parca: i, t: t };
  }
  function listeCiz(s) {   // «Listeye ekle»: var olan listeler (dokun → ekle) + menü içinde küçük ad alanıyla yeni liste
    pnB.textContent = 'Listeye ekle';
    var x = sayfamOku(), oge = listeOgesi(s);
    pg.appendChild(el('p', 'oz', oge.ad + ' · ' + sn(oge.t)));
    x.listeler.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); }).forEach(function (l) {
      var r = katSatir(IK.liste, l.ad || 'Liste', l.ogeler.length + ' öğe', function () {
        var y = sayfamOku(), L = y.listeler.filter(function (q) { return q.id === l.id; })[0]; if (!L) return;
        var yo = listeOgesi(s), var0 = L.ogeler.filter(function (q) { return q && q.tur === 'ses' && q.podcast === yo.podcast && q.parca === yo.parca; })[0];
        if (var0) { var0.t = yo.t; var0.ad = yo.ad; var0.url = yo.url; } else L.ogeler.push(yo);
        L.z = Date.now(); sayfamYaz(y, { liste: L.id, eylem: var0 ? 'guncelle' : 'ekle' });
        r.classList.add('calan'); r.querySelector('.m span').textContent = (var0 ? 'Zaten listede · konum güncellendi · ' : 'Eklendi · ') + L.ogeler.length + ' öğe';
      }, false);
      pg.appendChild(r);
    });
    if (!x.listeler.length) pg.appendChild(el('p', 'bos', 'Henüz liste yok. Aşağıya bir ad yaz.'));
    var f = el('form', 'le'), gi = el('input'), ok = dug('b mb', IK.arti, 'Yeni liste oluştur ve ekle');
    gi.type = 'text'; gi.placeholder = 'Yeni liste adı'; gi.maxLength = 60; gi.setAttribute('aria-label', 'Yeni liste adı'); gi.autocomplete = 'off';
    ok.type = 'submit'; f.appendChild(gi); f.appendChild(ok); pg.appendChild(f);
    gi.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); duzeyGit('kok'); } });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ad = gi.value.replace(/\s+/g, ' ').trim(); if (!ad) { gi.focus(); return; }
      var y = sayfamOku(), L = { id: kimlik('l'), ad: ad, z: Date.now(), ogeler: [listeOgesi(s)] };
      y.listeler.push(L); sayfamYaz(y, { liste: L.id, eylem: 'yeni' });
      panelCiz(); ipucu('«' + ad + '» listesine eklendi');
    });
  }
  // liste çalma: #abliste=<id> adresiyle gelinirse o liste baştan çalar
  function listeAdres() {
    var m = /(?:^#|&)abliste=([^&]+)/.exec(location.hash || ''); if (!m) return;
    if (UST && d.querySelector('iframe[name=abkabuk]')) return;   // kabuk açıkken listeyi kabuktaki sayfa başlatır
    var id = decodeURIComponent(m[1]), L = sayfamOku().listeler.filter(function (l) { return l.id === id; })[0];
    try {   // bir kez işlenir: adresten silinir
      var yeni = location.hash.replace(/(^#|&)abliste=[^&]*/, '$1').replace(/^#&/, '#').replace(/&$/, '');
      history.replaceState(history.state, '', location.pathname + location.search + (yeni === '#' ? '' : yeni));
    } catch (e) { /* yok */ }
    if (L && L.ogeler.length) { bizde = true; C.kuyrukCal(L.ogeler, 0); }
  }

  // ── görsel alanı: çalan konuya özgü görsel, oynatıcıyla birlikte; boyu sürüklenerek ayarlanır
  var AYAR_G = 'ak-medya-gorsel', GA = {};
  try { GA = JSON.parse(al(AYAR_G, 'null')) || {}; } catch (e) { GA = {}; }
  if (GA.v !== 3) { delete GA.h; delete GA.w; GA.v = 3; }   // eski küçük varsayılan boylar (infografiği şeride sıkıştırıyordu) bir kez bırakılır
  function ayarYaz() { koy(AYAR_G, JSON.stringify(GA)); }
  // TEK: AbMedya.cal(p, {gorsel:false}) ile o podcast için bu sefer kapalı (kullanıcı ayarı YAZILMAZ; elle açınca kalkar)
  var TEK = null, ELLE = null;   // ELLE: bu sayfada görseli elle açtığı podcast → sayfa yeniden gorsel:false dese de açık kalır
  function gorselAcikMi() { if (TEK && C.simdi && C.simdi.kim === TEK) return false; return GA.acik !== false && !kucukMu(); }
  function gorselAcAyar() { GA.acik = true; GA.kuc = false; if (yatayTel()) GA.kucY = false; TEK = null; ELLE = C.simdi ? C.simdi.kim : ELLE; ayarYaz(); }
  function gorselKapat() { if (yatayTel()) GA.kucY = true; else GA.acik = false; ayarYaz(); gorselCiz(); if (pn && !pn.hidden) panelCiz(); }   // 28 Ara: küçülünce çubuk KALMAZ, görsel bütünüyle kapanır (geri: ⋯ › Görsel)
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
    var ozel = L.some(function (x) { return x.oncelik >= 20; });   // konuya özgü görsel yoksa sade kart önde (podcastin genel infografiği seçilebilir kalır)
    L.push({ tur: 'kart', adT: TUR_AD.kart, ad: o.ad, oncelik: ozel ? 0 : 25 });
    L.sort(function (a, b2) { return b2.oncelik - a.oncelik; });
    return L;
  }
  var gv = el('div', 'gv'); gv.hidden = true; gv.setAttribute('role', 'region'); gv.setAttribute('aria-label', 'Konunun görseli');
  var gt = el('div', 'gt'), gk = el('div', 'gk'), gb = el('div', 'gb'), gbB = el('b'), gGeri = dug('b gz', IK.sol, 'Önceki sayfa'), gSy = el('span', 'sy'), gIleri = dug('b gz', IK.sag, 'Sonraki sayfa'), gPen = dug('b', IK.boyut, 'Büyük aç (tam ekran)'), gKuc = dug('b', IK.kapat, 'Görseli kapat'), gs = el('div', 'gs');
  gt.tabIndex = 0; gt.setAttribute('role', 'separator'); gt.setAttribute('aria-orientation', 'horizontal'); etiket(gt, 'Görsel alanının boyu: sürükle ya da ↑ ↓');
  gk.tabIndex = 0; gk.setAttribute('role', 'separator'); etiket(gk, 'Görsel alanının eni ve boyu: sürükle');
  [gbB, gGeri, gSy, gIleri, gPen, gKuc].forEach(function (x) { gb.appendChild(x); });
  gv.appendChild(gt); gv.appendChild(gk); gv.appendChild(gb); gv.appendChild(gs); AR.appendChild(gv);
  var G = { aday: [], sec: null, i: 0, tutucu: null, o: null, kap: null, zorla: null, ar: {} };   // ar: görsel adresi → en/boy oranı (alan görsele göre boylanır)
  function gorselBirak() {
    if (G.kul) { delete C.kullanilan[G.kul]; G.kul = null; }
    if (G.tutucu && typeof G.tutucu.dur === 'function') { try { G.tutucu.dur(); } catch (e) { /* yok */ } }
    G.tutucu = null; if (G.kap) { G.kap.remove(); G.kap = null; }
    gs.textContent = '';
  }
  // ── okunur varsayılan boy (onarım): YATAY görsel alanın içine BÜTÜNÜYLE sığar (kesik yok, iç sürme yok) ve alan görselin
  // boyuna göre küçülür (üstte / altta boş bant yok, sayfanın daha azı örtülür). Masada alan yüksekliği ekranın %50'si, telefonda %45'i;
  // eni masada en çok 1100 px. DİKEY görsel genişliğe sığar, alan içinde aşağı sürülür (masada eni en çok 720 px). Kart / çizim: masada
  // en çok 760 px, telefonda ekranın %34'ü. Yatay telefonda (kısa ekran) alan KAPALI gelir (⋯ › Görsel açar),
  // ⤢ tam ekran görüntüleyici yatay infografiği bütün ekranla gösterir. Elle verilen boy (tutamak) saklanır; kapalı / açık da saklanır.
  function yatayTel() { return innerHeight < 520 && innerWidth > innerHeight; }
  function kucukMu() { return yatayTel() ? GA.kucY !== false : GA.kuc === true; }
  gKuc.onclick = gorselKapat;
  function gorselBoyKoy() {
    var H = innerHeight, G2 = d.documentElement.clientWidth, cah = ca.hidden ? 0 : ca.offsetHeight, hdr = gb.offsetHeight || 48;
    var enCok = Math.max(150, H - S.alt - cah - (dar() ? 96 : 110)), pb = dar() ? 14 : 0;   // pb: telefonda gv'nin alt boş payı (çizginin dokunma bandı)
    // telefonda görsel + çubuk birlikte ekranın yarısını geçmesin (320×640 gibi kısa ekranda alan biraz küçülür; 390×844'te değişmez)
    var hVars = dar() ? Math.min(Math.round(H * 0.45), Math.round(H * 0.5) - cah - 14) : Math.round(H * 0.5);
    var hMax = Math.round(sinir(GA.h || hVars, 130, enCok));
    var wMax = Math.round(sinir(GA.w || Math.min(1100, G2 - 32), 280, Math.max(280, G2 - 32)));
    var a = G.sec, ar = a && a.dizi && a.dizi[G.i] ? (G.ar[a.dizi[G.i].url] || 0) : 0, h = hMax, w = wMax, sig = false;
    if (ar >= 1.05) {   // yatay: bütünü görünür
      var iw = Math.max(120, Math.min(wMax - 12, (hMax - hdr - 10 - pb) * ar));
      if (dar()) iw = Math.min(G2 - 12, (hMax - hdr - 10 - pb) * ar);
      h = Math.round(iw / ar + hdr + 10 + pb); w = Math.round(iw + 12); sig = true;
    } else if (ar > 0) { if (!GA.w) w = Math.min(wMax, 720); }
    else if (a && !a.dizi) { if (!GA.w) w = Math.min(wMax, 760); if (a.tur === 'kart' && dar() && !GA.h) h = Math.min(hMax, Math.max(200, Math.round(H * 0.34))); }
    var k2 = gs.querySelector('.gk2'); if (k2 && k2.classList.contains('sig') !== sig) k2.classList.toggle('sig', sig);
    ana.style.setProperty('--gh', h + 'px');
    ana.style.setProperty('--gw', w + 'px');
    if (!dar()) ana.style.setProperty('--gl', Math.round(Math.max(16, Math.min(G2 / 2 - Math.min(340, G2 / 2 - 16), G2 - 16 - w))) + 'px');
  }
  function resimKoy() {
    var a = G.sec; if (!a || !a.dizi) return;
    var o = a.dizi[G.i], img = gs.querySelector('img'), bi = gs.querySelector('.bi');
    if (!img) {   // genişliğe sığar; uzun (dikey) görsel alan içinde aşağı sürülür; dokununca tam ekran görüntüleyici
      var kay = el('div', 'gk2'); img = el('img'); img.alt = ''; img.draggable = false; img.decoding = 'async'; kay.appendChild(img); gs.appendChild(kay);
      bi = el('div', 'bi', 'Açılıyor…'); gs.appendChild(bi);
      img.onclick = function () { var a2 = G.sec; if (a2 && a2.dizi) bak({ ad: a2.ad, dizi: a2.dizi, i: G.i }); };
    }
    img.alt = o.ad; bi.hidden = false; bi.textContent = 'Açılıyor…';
    if (G.kul) delete C.kullanilan[G.kul]; G.kul = o.url; C.kullanilan[o.url] = 1;
    gSy.textContent = a.dizi.length > 1 ? (G.i + 1) + ' / ' + a.dizi.length : '';
    gGeri.hidden = gIleri.hidden = gSy.hidden = a.dizi.length < 2;
    C.cozUrl(o.url, tipBul(o.d)).then(function (u) {
      if (G.sec !== a || a.dizi[G.i] !== o) return;
      img.onload = function () { bi.hidden = true; if (img.naturalWidth && img.naturalHeight) { var r0 = img.naturalWidth / img.naturalHeight; if (G.ar[o.url] !== r0) { G.ar[o.url] = r0; gorselBoyKoy(); yerlesim(); } } }; img.src = u; try { img.parentNode.scrollTop = 0; } catch (e) { /* yok */ }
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
  function kartCiz(o) {   // eşleşen görsel yok: sade sıralı kart (bölüm sırası + adım · başlık · özet · anahtar terimler sırayla); alan boş kalmaz
    var k = el('div', 'kt'), A = konuAdimlari(o), ust = [];
    if (o.ses.bol.length > 1) ust.push('Bölüm ' + (o.bi + 1) + ' / ' + o.ses.bol.length);
    if (A.length) ust.push(A.map(adimAd).slice(0, 3).join(' · '));
    if (ust.length) k.appendChild(el('p', 'ks', ust.join(' · ')));
    k.appendChild(el('h3', '', o.ad));
    if (o.oz) k.appendChild(el('p', '', o.oz));
    var gor = {}, T = (o.an || []).filter(function (x) { var n = nrm(x); if (!n || gor[n] || n.length < 3) return false; gor[n] = 1; return true; }).slice(0, 5);
    if (T.length) { var ol = el('ol'); T.forEach(function (x) { ol.appendChild(el('li', '', x)); }); k.appendChild(ol); }
    else if (!o.oz) k.appendChild(el('p', 'ks', o.ses.ad));
    return k;
  }
  function gorselBoyAdim(yon) {
    if (gv.hidden) { gorselAcAyar(); gorselCiz(); }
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
    // yeni sayfada «hazır bekliyor» (henüz ▶'ya basılmadı) durumunda görsel açılmaz: sayfayı örtmesin; ▶ ile ses inince ya da elle açınca gelir
    var s = C.simdi, acik = !!(C.acik && s) && gorselAcikMi() && (C.yuklu() || ELLE === s.kim);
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
  var pnSoz = null;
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
  // ── TAM EKRAN GÖRÜNTÜLEYİCİ (infografik / slayt): asıl çözünürlük; tekerlek ya da iki parmakla yakınlaştır, sürükle,
  // çift dokun = 1:1 (bir görsel pikseli = bir ekran pikseli, devicePixelRatio hesaba katılır) ↔ sığdır; slaytlarda ‹ ›; Esc / × kapatır.
  // Ses sürer; görüntüleyici sesin hiçbir durumuna dokunmaz.
  var TV = null;
  function bak(n) {   // n: { ad, dizi: [{ url, ad, d }], i }
    if (!TV) TV = tvKur();
    TV.ac(n);
    return Promise.resolve();
  }
  function tvKur() {
    var k = el('div', 'tv'), sah = el('div', 'tvs'), img = el('img'), bilgi = el('div', 'bi', 'Açılıyor…');
    var ipu = el('div', 'tvi'); ipu.hidden = true; ipu.setAttribute('aria-live', 'polite'); var ipuZ = 0;
    var ust = el('div', 'tvu'), ad = el('b'), sy = el('span', 'sy'), kap = dug('b', IK.kapat, 'Kapat (Esc)');
    var sl = dug('b tvk sl', IK.sol, 'Önceki sayfa (←)'), sg = dug('b tvk sg', IK.sag, 'Sonraki sayfa (→)');
    var alt = el('div', 'tva'), eksi = dug('b', IK.eksi, 'Uzaklaştır (−)'), zm = el('span', 'zm'), arti = dug('b', IK.arti, 'Yakınlaştır (+)'), sig = dug('b', IK.sigdir, 'Sığdır (0) · 1:1 (1)');
    k.hidden = true; k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true'); k.setAttribute('aria-label', 'Görsel');
    img.alt = ''; img.draggable = false; img.decoding = 'async';
    sah.appendChild(img); sah.appendChild(bilgi);
    ust.appendChild(ad); ust.appendChild(sy); ust.appendChild(kap);
    [eksi, zm, arti, sig].forEach(function (x) { alt.appendChild(x); });
    [sah, ust, sl, sg, alt, ipu].forEach(function (x) { k.appendChild(x); });
    AR.appendChild(k);
    var dizi = [], i = 0, nw = 0, nh = 0, s = 1, x = 0, y = 0, onceOdak = null, kul = '';
    function dpr() { return W.devicePixelRatio || 1; }
    function alan() { return { w: sah.clientWidth || innerWidth, h: sah.clientHeight || innerHeight }; }
    function sFit() { var a = alan(); return nw && nh ? Math.min(a.w / nw, a.h / nh) : 1; }
    function s1() { return 1 / dpr(); }
    function sMin() { return Math.min(sFit(), s1()) * 0.8; }
    function sMax() { return Math.max(s1() * 4, sFit() * 6); }
    function sinirla() {
      var a = alan(), gw = nw * s, gh = nh * s;
      x = gw <= a.w ? (a.w - gw) / 2 : Math.min(0, Math.max(a.w - gw, x));
      y = gh <= a.h ? (a.h - gh) / 2 : Math.min(0, Math.max(a.h - gh, y));
    }
    function uygula() {
      sinirla();
      img.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + s.toFixed(5) + ')';
      var oran = s / s1();   // 1:1'e göre (100% = bir görsel pikseli bir ekran pikseli)
      zm.textContent = Math.abs(oran - 1) < 0.01 ? '1:1' : Math.round(oran * 100) + '%';
      eksi.disabled = s <= sMin() + 1e-6; arti.disabled = s >= sMax() - 1e-6;
    }
    function sigdir() { s = sFit(); x = 0; y = 0; uygula(); }
    // okunur başlangıç: sığdırılmış hâl yazıyı okutmayacak kadar küçükse (1:1'in %60'ından az; ör. telefonda yatay infografik %22)
    // 1:1 açılır, görselin sol üstünden başlar (okuma yönü); çift dokunuş sığdırır. Masada sığdır okunur, olduğu gibi kalır.
    var ILK_OKUNUR = 0.6, ilkKip = '';
    function ilkGorunum() {
      if (sFit() < s1() * ILK_OKUNUR) { s = s1(); x = 0; y = 0; ilkKip = 'okunur'; uygula(); }
      else { ilkKip = 'sigdir'; sigdir(); }
      ipucu2(ilkKip === 'okunur' && nw * s > alan().w + 4);
    }
    // 1:1 başlangıçta görselin bir kısmı ekran dışında: bunu söyleyen kısa ipucu (ilk dokunuşta ya da 4 sn sonra söner)
    function ipucu2(goster) {
      clearTimeout(ipuZ);
      if (!goster) { ipu.hidden = true; return; }
      ipu.textContent = nh * s > alan().h + 4 ? 'Sürükleyerek gez · çift dokun: tamamı' : 'Yana sürükleyerek gez · çift dokun: tamamı';
      ipu.classList.remove('git'); ipu.hidden = false;
      ipuZ = setTimeout(function () { ipu.classList.add('git'); ipuZ = setTimeout(function () { ipu.hidden = true; }, 400); }, 4000);
    }
    function zum(s2, px, py) {
      var a = sah.getBoundingClientRect(), cx = px == null ? a.width / 2 : px - a.left, cy = py == null ? a.height / 2 : py - a.top;
      s2 = sinir(s2, sMin(), sMax());
      x = cx - (cx - x) * s2 / s; y = cy - (cy - y) * s2 / s; s = s2; uygula();
    }
    function birim(px, py) {   // çift dokunuş: 1:1 ↔ sığdır (görsel ekrandan küçükse sığdır ↔ 2×)
      var f = sFit(), hedef = s1() > f * 1.05 ? s1() : f * 2;
      if (Math.abs(s - f) < f * 0.02) zum(hedef, px, py); else sigdir();
    }
    function goster() {
      var o = dizi[i]; if (!o) return;
      ad.textContent = o.ad || ''; ad.title = o.ad || '';
      var cok = dizi.length > 1;
      sy.textContent = cok ? (i + 1) + ' / ' + dizi.length : ''; sy.hidden = sl.hidden = sg.hidden = !cok;
      sl.disabled = i <= 0; sg.disabled = i >= dizi.length - 1;
      bilgi.hidden = false; bilgi.textContent = 'Açılıyor…'; img.style.visibility = 'hidden';
      if (kul) delete C.kullanilan[kul]; kul = o.url; C.kullanilan[kul] = 1;
      C.cozUrl(o.url, tipBul(o.d)).then(function (u) {
        if (dizi[i] !== o) return;
        img.onload = function () {
          if (dizi[i] !== o) return;
          nw = img.naturalWidth; nh = img.naturalHeight;
          img.style.width = nw + 'px'; img.style.height = nh + 'px';
          bilgi.hidden = true; img.style.visibility = ''; ilkGorunum();
        };
        img.onerror = function () { bilgi.hidden = false; bilgi.textContent = 'Görsel açılamadı.'; };
        if (img.src === u && img.complete && img.naturalWidth) img.onload(); else img.src = u;
        var j = dizi[i + 1]; if (j) C.cozUrl(j.url, tipBul(j.d)).catch(function () { /* yok */ });
      }).catch(function () { bilgi.hidden = false; bilgi.textContent = 'Görsel açılamadı.'; });
    }
    function git(adim) { var j = sinir(i + adim, 0, dizi.length - 1); if (j !== i) { i = j; goster(); } }
    // geçmiş girdisi: açılınca aynı adresle bir girdi eklenir; telefonda geri jesti / tarayıcı geri tuşu yalnız görüntüleyiciyi kapatır
    // (sayfadan çıkmaz, ses sürer). Esc / × / boş yere dokunuşla kapanınca kendi girdimiz geri alınır (geçmişte artık kalmaz).
    var gecmisVar = false;
    function gecmisEkle() {
      if (gecmisVar) return;
      try { var st = history.state; history.pushState({ abTv: 1, onceki: st && typeof st === 'object' ? st : null }, '', location.href); gecmisVar = true; } catch (e) { gecmisVar = false; }
    }
    W.addEventListener('popstate', function () {
      if (gecmisVar) { gecmisVar = false; kapat(true); return; }
      // geri ile kapandıktan sonra elle İleri: kendi (artık ölü) girdimize inildi, görüntüleyici kapalı → o girdiyi atla (boşa bir Geri basışı doğmasın)
      try { if (k.hidden && history.state && history.state.abTv) history.back(); } catch (e) { /* yok */ }
    });
    function kapat(gerisinden) {
      if (k.hidden) return;
      if (gecmisVar && gerisinden !== true) { gecmisVar = false; try { if (history.state && history.state.abTv) history.back(); } catch (e) { /* yok */ } }
      k.hidden = true; img.removeAttribute('src'); nw = nh = 0; ilkKip = ''; ipucu2(false);
      if (kul) { delete C.kullanilan[kul]; kul = ''; }
      try { if (onceOdak && onceOdak.focus) onceOdak.focus({ preventScroll: true }); } catch (e) { /* yok */ }
    }
    kap.onclick = function () { kapat(); }; sl.onclick = function () { git(-1); }; sg.onclick = function () { git(1); };
    arti.onclick = function () { zum(s * 1.5); }; eksi.onclick = function () { zum(s / 1.5); };
    sig.onclick = function () { if (Math.abs(s - sFit()) < sFit() * 0.02) zum(s1()); else sigdir(); };
    // dokunma / fare: bir parmak sürükler, iki parmak yakınlaştırır; sığdırılmışken yana sürükleme sayfa çevirir; boş yere tek dokunuş kapatır
    var pt = new Map(), b0 = null, sonDok = 0, tekZ = 0;
    function uzak() { var v = Array.from(pt.values()); return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) || 1; }
    function orta() { var v = Array.from(pt.values()); return { x: (v[0].x + v[1].x) / 2, y: (v[0].y + v[1].y) / 2 }; }
    function basla(px, py) { b0 = { s: s, x: x, y: y, d: pt.size === 2 ? uzak() : 0, px: px, py: py, t: Date.now(), sigik: Math.abs(s - sFit()) < sFit() * 0.02, coklu: pt.size > 1 || (b0 && b0.coklu) }; }
    sah.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { sah.setPointerCapture(e.pointerId); } catch (er) { /* yok */ }
      pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); basla(e.clientX, e.clientY); e.preventDefault();
      if (!ipu.hidden) ipucu2(false);
    });
    sah.addEventListener('pointermove', function (e) {
      if (!pt.has(e.pointerId) || !b0) return;
      pt.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pt.size === 2 && b0.d) { var m2 = orta(); zum(b0.s * uzak() / b0.d, m2.x, m2.y); b0.d = uzak(); b0.s = s; return; }
      if (pt.size === 1) { x = b0.x + (e.clientX - b0.px); y = b0.y + (e.clientY - b0.py); uygula(); }
    });
    function birak(e) {
      if (!pt.has(e.pointerId)) return; pt.delete(e.pointerId);
      if (b0 && pt.size === 0 && !b0.coklu && e.type === 'pointerup') {
        var dx = e.clientX - b0.px, dy = e.clientY - b0.py, dt = Date.now() - b0.t;
        if (b0.sigik && dizi.length > 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) git(dx < 0 ? 1 : -1);
        else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && dt < 300) {
          var t = Date.now(), px = e.clientX, py = e.clientY;
          if (t - sonDok < 320) { sonDok = 0; clearTimeout(tekZ); birim(px, py); }
          else {
            sonDok = t; clearTimeout(tekZ);
            var r = img.getBoundingClientRect(), disarda = !nw || px < r.left || px > r.right || py < r.top || py > r.bottom;
            if (disarda) tekZ = setTimeout(function () { kapat(); }, 330);
          }
        }
      }
      if (pt.size === 1) { var v = Array.from(pt.values())[0]; basla(v.x, v.y); b0.coklu = true; }
      if (pt.size === 0) b0 = null;
    }
    sah.addEventListener('pointerup', birak); sah.addEventListener('pointercancel', birak);
    sah.addEventListener('wheel', function (e) {
      e.preventDefault();
      var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zum(s * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY);
    }, { passive: false });
    W.addEventListener('resize', function () { if (!k.hidden && nw) { var f = Math.abs(s - sFit()) < sFit() * 0.05; if (f || (ilkKip === 'okunur' && Math.abs(s - s1()) < s1() * 0.02)) ilkGorunum(); else uygula(); } });   // döndürünce okunur başlangıç yeniden hesaplanır
    function tus(e) {
      var kk = e.key, yut = true;
      if (kk === 'Escape') kapat();   // (geri girdisini de alır)
      else if (kk === 'ArrowRight' || kk === 'PageDown') git(1);
      else if (kk === 'ArrowLeft' || kk === 'PageUp') git(-1);
      else if (kk === '+' || kk === '=') zum(s * 1.25);
      else if (kk === '-' || kk === '_') zum(s / 1.25);
      else if (kk === '0') sigdir();
      else if (kk === '1') zum(s1());
      else if (kk === ' ' || kk === 'Spacebar') { if (!e.repeat && C.simdi) C.oynatDur(); }
      else yut = false;
      if (yut) { e.preventDefault(); e.stopPropagation(); }
    }
    return {
      acik: function () { return !k.hidden; },
      tus: tus,
      ac: function (n) {
        dizi = (n && n.dizi) || []; i = sinir((n && n.i) | 0, 0, Math.max(0, dizi.length - 1));
        if (!dizi.length) return;
        if (k.hidden) { onceOdak = d.activeElement; k.hidden = false; temaKoy(); gecmisEkle(); }
        goster();
        try { kap.focus({ preventScroll: true }); } catch (e) { /* yok */ }
      },
      kapat: kapat,
      olc: function () { return { kip: ilkKip, gecmis: gecmisVar, acik: !k.hidden, nw: nw, nh: nh, s: s, s1: s1(), sFit: sFit(), x: x, y: y, w: alan().w, h: alan().h, dpr: dpr(), i: i, n: dizi.length } }
    };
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
    var yk = C.yuklu(); if (yk !== son.yuk) { son.yuk = yk; gorselCiz(); }
    var cal = C.caliyor();
    if (cal !== son.cal) { son.cal = cal; olay('abmedya:durum', durumAl()); }
    var im = s.kim + '#' + i + '#' + (cal ? 1 : 0);
    if (im !== son.imza) { son.imza = im; boya(); var c = pn && !pn.hidden && pnDuzey === 'konu' ? pg.querySelector('.calan') : null; if (c) { try { c.scrollIntoView({ block: 'nearest' }); } catch (e) { /* yok */ } } }
    zamanOlay();
  }

  // ── klavye: ← → 10 sn · boşluk · [ ] (ve < >) hız (rakam tuşları: kisa-tus.js). Oynatıcı açıkken; yazı alanında ve yüzen pencere odaktayken dokunmaz.
  var bizde = false;   // son etkileşim oynatıcıdaysa duraklatılmışken de oklar / boşluk oynatıcınındır
  function yaziAlani(t) { return !!(t && t.nodeType === 1 && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)); }
  function kalemde() { try { var A = W.AbKalem; return !!(A && (typeof A.acik === 'function' ? A.acik() : A.acik)); } catch (e) { return false; } }
  // rakam tuşları ortak/kisa-tus.js'te (Ayarlar'dan değişir); oynatıcı yalnız işleri verir
  var emoIs = null, EMO = ['onemli', 'soru', 'tekrar', 'anladi', 'tuzak', 'fikir', 'goz', 'bakti'];
  function emojiBirak() {   // ilk basış son kullanılan emojiyi koyar; tuş bırakılmadan yeniden basış = sıradaki emoji (aynı saniyede)
    var A = abIsaret(), s = C.simdi; if (!A || !s) return;
    var o = emoIs, id;
    if (!o) {
      var t = Math.round(C.t()), i = C.bolumBul(s, t), ad = String((s.bol[i] && s.bol[i].ad) || s.ad || '').slice(0, 80);
      id = al('ak-medya-emoji', EMO[0]); if (EMO.indexOf(id) < 0) id = EMO[0];
      o = emoIs = { t: t, g: { tur: 'ses', hedef: s.kim + '@' + t, t: t, baslik: ad, alinti: ad.slice(0, 120) } };
    } else { id = EMO[(EMO.indexOf(o.id) + 1) % EMO.length]; if (o.kim) A.kaldir(o.kim); }
    var k = A.koy(Object.assign({ isaret: id }, o.g)); o.id = id; o.kim = k && k.kim; koy('ak-medya-emoji', id);
    var x = A.al(id); isaretCiz(); ipucu(((x && x.emoji) || '') + ' ' + sn(o.t) + ' · yeniden bas: sıradaki');
  }
  function tusUygun(e) {
    if (!C.acik || !C.simdi) return false;
    // soru sayfasında rakam şık seçer: orada yalnız podcast çalarken ya da son dokunulan oynatıcıyken
    return C.caliyor() || bizde || (e && e.composedPath && e.composedPath().indexOf(ana) >= 0) || !d.querySelector('script[src*="ortak/sinav.js"]');
  }
  function tusKur() {
    var K = W.AbKisayol; if (!K || tusKur.ok) return; tusKur.ok = true;
    function ver(id, f, bitti) { K.kur(id, { uygun: tusUygun, yap: function () { bizde = true; f(); }, bitti: bitti }); }
    ver('p.oynat', function () { C.oynatDur(); }); ver('p.yavas', function () { C.hizAdim(-1); }); ver('p.hizli', function () { C.hizAdim(1); });
    ver('p.geri', function () { C.atla(-10); }); ver('p.ileri', function () { C.atla(10); }); ver('p.emoji', emojiBirak, function () { emoIs = null; });
  }
  tusKur(); d.addEventListener('abkisayol:hazir', tusKur);
  function tus(e) {
    if (e.defaultPrevented || e.isComposing || e.metaKey) return;
    if (W.AbKisayol && W.AbKisayol.isle(e)) return;
    if (TV && TV.acik()) { TV.tus(e); return; }   // tam ekran görüntüleyici açıkken tuşlar onundur
    if (e.key === 'Escape' && pn && !pn.hidden) {   // Esc: bir üst dal; kökte (ya da çalan yokken) kapatır
      var ud = ustDuzey(pnDuzey); if (ud) duzeyGit(ud); else panelKapat();
      e.preventDefault(); e.stopPropagation(); return;
    }
    if (!C.acik || !C.simdi) return;
    // kement (evrensel seçim aracı) açıkken oklar birimler arasında gezinir: oynatıcı almaz
    if (/^Arrow/.test(e.key) && d.documentElement.classList.contains('abi-kement')) return;
    var agr = e.getModifierState && e.getModifierState('AltGraph');
    if ((e.ctrlKey || e.altKey) && !agr) return;
    var yol0 = e.composedPath ? e.composedPath() : [e.target], t = yol0[0], a = d.activeElement;
    if (yaziAlani(t) || yaziAlani(a)) return;
    if (a && a.closest && a.closest('.abp,.ab-pencere,.abm')) return;
    var icte = yol0.indexOf(ana) >= 0, k = e.key, yut = false;
    if (k === '[' || k === '<') { C.hizAdim(-1); yut = true; }
    else if (k === ']' || k === '>') { C.hizAdim(1); yut = true; }
    else if (e.shiftKey && (k === 'ArrowLeft' || k === 'ArrowRight') && (C.caliyor() || bizde || icte)) { C.konuKomsu(k === 'ArrowLeft' ? -1 : 1); yut = true; }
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
    surum: 4,
    // podcast: 'ders/dosya' · dosya adı (bu sayfanın dersinde) · dizin(ders) içinden bir ses öğesi; parca: 0 tabanlı konu sırası (yoksa kaldığı yer)
    //   ya da { t, gorsel: false } → bu çalmada görsel pencere kapalı başlar (ayar yazılmaz)
    cal: function (podcast, parca) {
      return podcastBul(podcast).then(function (s) {
        var t = null;
        if (parca != null && typeof parca === 'object') t = +parca.t || 0;
        else if (parca != null) { var b = s.bol[sinir(parca | 0, 0, s.bol.length - 1)]; t = b ? b.t : 0; }
        if (parca != null && typeof parca === 'object' && parca.gorsel === false) { if (ELLE !== s.kim) TEK = s.kim; }
        else if (TEK && TEK !== s.kim) TEK = null; ELLE = C.simdi ? C.simdi.kim : ELLE;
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
    // Sayfam: ogeler = [{ tur: 'ses'|'sayfa'|'izle'|'kart', podcast, ders?, parca?, t?, ad, url }]; 'ses' öğeleri i'den başlayarak sırayla çalar
    kuyruk: function (ogeler, i) { bizde = true; return C.kuyrukCal(ogeler, i); },
    sirayaEkle: function (podcast, parca, basa) {   // başka betikler için (Dinle, odak, izle): söz → sıradaki öğe sayısı
      if (!C.sonraEkle) return Promise.reject(new Error('sira'));
      return C.dizin(String(podcast).split('/')[0]).then(function (dz) { var s = C.sesBul(dz, String(podcast)); if (!s) throw new Error('podcast'); return C.sonraEkle(siraOge(s, parca == null ? null : parca | 0), basa); });
    },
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
      ac: function () { gorselAcAyar(); gorselCiz(); },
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
  function sonYukle() {   // sayfa açıldı / başka sayfadan gelindi: oynatıcı açık bırakıldıysa kaldığı yerde DURAKLATILMIŞ hazır bekler; ses ancak ▶ ile iner
    // (kullanıcı hareketi olmadan play() zaten reddedilir; kendiliğinden indirmek boşa veri ve bellek harcardı)
    var x = C.sonOku();
    if (!x || !x.a || !x.p || C.simdi || Date.now() - x.z > 12 * 36e5) return;
    C.dizin(String(x.p).split('/')[0]).then(function (dz) {
      var s = C.sesBul(dz, x.p); if (!s || C.simdi) return;
      var t0 = +x.t || 0; if (s.sn && t0 >= s.sn - 5) t0 = 0;   // sona kadar dinlenmiş: baştan hazır bekle
      C.beklet(s, t0);
    }).catch(function () { /* dizin yok */ });
  }
  function baslat() {
    d.body.appendChild(ana);
    temaKoy();
    C.abone(guncelle, W);
    W.addEventListener('pagehide', function () { try { C.sonYaz(); } catch (e) { /* yok */ } C.birak(guncelle); itmeGeri(); });
    W.addEventListener('pageshow', function (e) { if (e.persisted) { C.birak(guncelle); C.abone(guncelle, W); guncelle(); yerlesim(); } });
    W.addEventListener('resize', function () { setTimeout(function () { if (gv.hidden === gorselAcikMi()) gorselCiz(); else yerlesim(); }, 150); });
    if (W.ResizeObserver) { try { new ResizeObserver(function () { yerlesim(); }).observe(ca); } catch (e) { /* yok */ } }
    try { new MutationObserver(function () { setTimeout(temaKoy, 30); }).observe(d.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] }); } catch (e) { /* yok */ }
    if (W.matchMedia) { try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', temaKoy); matchMedia('(min-width: 720px)').addEventListener('change', yerlesim); } catch (e) { /* eski tarayıcı */ } }
    var araImza = '', araZ = 0;
    setInterval(function () {
      if (d.hidden || !(!ca.hidden || !fab.hidden || (DZS && !KITAPLIK))) return;
      temaKoy();
      var b = d.body, im = [innerWidth, innerHeight, b ? b.childElementCount : 0, b ? b.scrollHeight : 0, Math.round(scrollY / 64), ca.hidden ? 0 : ca.offsetHeight, gv.hidden ? 0 : gv.offsetHeight + 'x' + gv.offsetWidth, d.documentElement.className].join('|');
      if (im === araImza && Date.now() - araZ < 15000) return;   // sayfada değişen yok: ızgara taraması atlanır (yavaş telefonda takılma yapmasın)
      araImza = im; araZ = Date.now(); yerlesim();
    }, 2500);
    if (C.yeni) sonYukle(); else guncelle();
    listeAdres(); W.addEventListener('hashchange', listeAdres);
    olay('abmedya:hazir', { surum: 4 });
    if (!DERS) return;
    C.dizin(DERS).then(function (dz) {
      DZS = dz;
      W.__myr = { DZ: dz, OGE: dz.OGE, SES: dz.SES, au: au, cal: C.cal, simdi: function () { return C.simdi; }, cekirdek: C,
        eslestir: function (m, e, n, b) { return C.eslestir(dz, m, e, n, b, konuSimdi()); }, gorselBul: C.gorselBul, panelAc: function (s) { panelAc(s || 'podcast'); } };
      if (!dz.SES.length && !dz.OGE.length) return;
      fabCiz(); taraBasliklar(); yerlesim();
      var bekle = null;
      new MutationObserver(function (ml) {
        var kk = d.getElementById('kt-kart'); if (kk && kk.hasAttribute('data-mk')) taraKart();   // soru kartı değişti: şerit aynı karede gelsin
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
