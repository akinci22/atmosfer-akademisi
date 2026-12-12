/* ortak/ara-kart.js — ESZ5 (ARA5): site geneli ARAMA MOTORU + CEVAP KARTI (Ctrl+Boşluk paleti, mavi balon paneli, Ders Kitaplığı).
   Kendi kendine yeter: iki kez yüklense de bir kez kurulur; veri yollarını kendi adresinden çözer (document.currentScript); iframe içinde de
   çalışır; ara-balon.js'e bağımlı değildir. Veri (tembel, ilk hazir() / sorgula() çağrısında):
     ortak/ara-dizin.json  — k[] tek kavram girdisi (aynı kavram TEK girdi: kanonik anahtar), q[] soru, o[] sayfa / içerik satırı (üretici
                             _ATMOSFER-AKADEMI/tools/ara_dizin.mjs) · ortak/ara-sayfa.json — sayfa / araç satırları, ders tablosu ·
     ortak/terim/_etki.json — «gerçek havada ↑ / ↓» (art, azal, en_art, en_azal, olay).
   Sıralama basamakları: (1) tam eşleşme (TR / EN / eş ad / sembol; aksansız, tire-boşluk-bitişik, tekil-çoğul) → (2) önek →
   (3) sözcük eşleşmesi → (4) bir harf hatası (≥ 5 harf; yer değiştirme de bir hata) → (5) içerikte geçme. Eşitlikte zengin girdi
   (tanım + EN + birim + etki) ve bulunulan dersin girdisi hafif öne. Ders süzgeci varsayılan YOK (kitaptan bağımsız).
   Soru niyeti: artarsa / azalırsa / ne olur / neden / nasıl / nedir / farkı / what / why / how / increase / decrease / difference →
   terim ayıklanır, kartta ilgili katman vurgulu (↑ ya da ↓), «X ile Y farkı» → iki kavram + karşılaştırma satırı.
   API (sözleşme; bozan değişiklik yok, ekleme serbest):
     hazir() → Promise · sorgula(q, {ders?, limit?}) → [{anahtar, tur, en, tr, ozet, ders[], yerler[], puan, kesin, url, …}] ·
     kart(el, q, {ders?, kaynak}) → bool · yerler(anahtar) → [{ad, url, tur, ders, kilit?}] · anahtarBul({kitap, kavram} | {terim}) → string|null
   Ek: grupla(q, {ders?, kapsam?}) → {kart, gruplar[{id, ad, satirlar[]}], niyet} (palet) · durum() (sınama) · git(yer, olay) */
(function () {
  'use strict';
  if (window.__abAraKart) return;
  const BETIK = document.currentScript || [...document.querySelectorAll('script[src*="ortak/ara-kart.js"]')].pop() || null;
  const SRC = (BETIK && BETIK.src) || '';
  const KOK = SRC ? new URL('../', SRC).href : new URL('/', location.href).href;
  const SV = (() => { try { return new URL(SRC).searchParams.get('v') || '8e'; } catch (e) { return '8e'; } })();
  const UST = (() => { try { return window.top === window; } catch (e) { return false; } })();
  // Tam ekran kabuğu (ortak/kabuk.js): kabuk çerçevesi («abkabuk») sayfanın ASIL belgesidir (kabuk açıkken üst belgenin gövdesi görünmez) → arayüz burada kurulur.
  // UST = tarayıcının gerçek üst belgesi · ANA = arayüzün sahibi belge (üst belge ya da kabuk çerçevesi) · asilW() = iç çerçevenin isteklerini devrettiği pencere
  // (kabuk açıksa kabuk çerçevesi, değilse üst belge; çağrı anında bakılır).
  let KABUKTA = false; try { KABUKTA = !UST && window.name === 'abkabuk' && window.parent === window.top; } catch (e) { KABUKTA = false; }
  const ANA = UST || KABUKTA;
  const asilW = () => { if (ANA) return window; const T = window.top; try { if (T.document.documentElement.classList.contains('ab-kabuk-acik')) { const k = T.frames.abkabuk; if (k && k !== window && k.document) return k; } } catch (e) { /* başka köken */ } return T; };
  const HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  const normal = (s) => String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => HARF[c]).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const semH = (s) => esc(s).replace(/_\{([^}]{1,8})\}|_([A-Za-z0-9*]{1,4})/g, (m, a, b) => `<sub>${a || b}</sub>`).replace(/\^\{([^}]{1,8})\}|\^([A-Za-z0-9*]{1,3})/g, (m, a, b) => `<sup>${a || b}</sup>`);
  const kokSoz = (t) => {
    if (t.length < 4) return t;
    let k = t;
    if (/ies$/.test(k)) k = k.slice(0, -3) + 'y';
    else if (/(sses|shes|ches|xes|ses)$/.test(k)) k = k.slice(0, -2);
    else if (/[^su]s$/.test(k)) k = k.slice(0, -1);
    k = k.replace(/(lari|leri|larim|lerim|lar|ler)$/, '');
    return k.length >= 3 ? k : t;
  };
  const eslesir = (t) => { const k = kokSoz(t); return k === t ? (w) => w.startsWith(t) : (w) => w.startsWith(t) || w.startsWith(k); };
  // en çok bir düzenleme (ekleme / silme / değiştirme / komşu yer değiştirme)
  function bir(a, b) {
    if (a === b) return true; const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
    let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  const DKOD = { mto316: 'MTO 351E', mto342e: 'MTO 342E', mto302e: 'MTO 302E', mto303e: 'MTO 303E', mto323: 'MTO 323', mto388: 'MTO 388', eko201e: 'EKO 201E' };
  const KILIT = /soru-cozum\/[^/]+\/(calis|sc2|hazirlik)\/|\.kilit/;
  // ---------------------------------------------------------------- veri
  let VERI = null, SOZ = null, T0 = 0, T1 = 0, BOYUT = 0;
  const al = (u, o) => fetch(u, o).then((r) => (r.ok ? r.text() : '')).then((t) => { BOYUT += t.length; return t ? JSON.parse(t) : null; }).catch(() => null);
  // aynı penceredeki ara-balon.js ile ortak söz (window.__abVeriPay): ara-sayfa.json tek istek; kim önce isterse o indirir, veri salt okunur
  // TAM5: ara-dizin.json (2 MB) da ortak sözde (ara-balon.js syIcYukle + Ders Kitaplığı «Sitede» aynı nesneyi okur; telefonda üç kez inmesin)
  const pay = (ad, u, o) => { const P = (window.__abVeriPay = window.__abVeriPay || {}); return P[ad] || (P[ad] = al(u, o).then((j) => { if (!j) delete P[ad]; return j; })); };
  function hazir() {
    if (VERI) return Promise.resolve();
    if (SOZ) return SOZ;
    T0 = performance.now();
    SOZ = Promise.all([pay('ara-dizin.json', KOK + 'ortak/ara-dizin.json', { cache: 'no-cache' }), pay('ara-sayfa.json', `${KOK}ortak/ara-sayfa.json?v=${SV}`), al(`${KOK}ortak/terim/_etki.json?v=${SV}`)])
      .then(([d, s, e]) => kur(d || {}, s || {}, e || {})).then(() => {
        T1 = performance.now();
        // birebir ad dizini (anahtarBul / ilkBirebir) ilk sorguda değil boşta kurulur (telefon 4×: ≈ 70 ms)
        const b = () => { try { if (VERI) abDizin(); } catch (x) { /* ilk çağrıda kurulur */ } };
        if (window.requestIdleCallback) requestIdleCallback(b, { timeout: 2000 }); else setTimeout(b, 50);
      })
      .catch(() => { SOZ = null; });
    return SOZ;
  }
  const adlar = (L, sem) => {
    const N = [], gor = new Set();
    for (const x of L) {
      const n = normal(x); if (!n || gor.has(n)) continue; gor.add(n);
      N.push({ n, b: n.replace(/ /g, ''), t: n.split(' '), k: n.split(' ').map(kokSoz).join(' ') });
    }
    if (sem) { const n = normal(sem); if (n && !gor.has(n)) N.push({ n, b: n.replace(/ /g, ''), t: [n], k: n, sem: true, asc: /^[\x20-\x7e]+$/.test(String(sem)) }); }
    return N;
  };
  // TAM5 düzeltme turu: kurulum dilim dilim (≈ 8 ms iş → olay döngüsüne dön): telefonda (CPU 4×) tek parça ≈ 520 ms'lik görev yazarken tuşu
  // bekletiyordu. VERI en sonda atanır; o ana dek sorgula() [] döner, hazir() sözü kurulum bitince çözülür (API aynı).
  // Bekleyen girdi (tuş / tık) yoksa ara verilmez: kart sonuçlarla aynı anda gelir, okunurken liste aşağı kaymaz (dk4_f4 satır tıkı);
  // isInputPending olmayan tarayıcıda her 8 ms'de ara verilir.
  const ver = () => new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = () => ok(); c.port2.postMessage(0); });
  const girdiVar = () => { try { const S = navigator.scheduling; return S && typeof S.isInputPending === 'function' ? S.isInputPending() : true; } catch (x) { return true; } };
  async function kur(d, s, e) {
    let tz = performance.now(); const dilim = async () => { if (performance.now() - tz > 8 && girdiVar()) { await ver(); tz = performance.now(); } };
    const KS = d.ks || [], O = d.o || [], DERS = {}; for (const x of s.dersler || []) DERS[x.g] = x.d;
    const kod = (g) => DERS[g] || DKOD[g] || '';
    const K = (d.k || []).map((r) => { const x = {}; KS.forEach((k, i) => { if (r[i] !== 0 && r[i] != null) x[k] = r[i]; }); return x; });
    const ES = {}, BIR = new Set(), KA = new Map(), KVA = new Map(), TMA = new Map();
    for (const r of K) {
      for (const y of r.y || []) {
        if (typeof y === 'number') BIR.add(y);
        else if (y[0] === 'kv') { const k = y[1] + '/' + y[2]; if (!KVA.has(k)) KVA.set(k, r.a); }
        else if (y[0] === 'tm') TMA.set(y[1] + '/' + y[2], r.a);
      }
    }
    for (const i of d.ob || []) BIR.add(i); // yer listesi dolu kavrama bağlı satırlar (ara_dizin.mjs ob[])
    for (const [k, v] of Object.entries(e)) if (k !== '_' && v && typeof v === 'object') ES[k] = v;
    const yerUrl = (y) => (typeof y === 'number' ? (O[y] ? O[y][3] : '') : y[0] === 'kv' ? `ders-kitapligi/#${y[1]}/k/${y[2]}` : y[0] === 'is' ? `ders-kitapligi/#${y[1]}/k/${y[2]}/ispat` : y[0] === 'tm' ? `ders-kitapligi/#${y[1]}/k/_terim/${y[2]}` : '');
    const I = [];
    for (const r of K) {
      await dilim();
      const et = ES[r.a];
      const zengin = (r.n ? 2 : 0) + (r.e ? 1 : 0) + (r.b ? 2 : 0) + (et ? 3 : 0) + (r.ne ? 0.5 : 0) + (r.f ? 0.5 : 0);
      const birinci = (r.y || []).find((y) => typeof y !== 'number') || (r.y || [])[0];
      const it = { anahtar: r.a, tur: r.tur || 'terim', en: r.e || '', tr: r.t || '', s: r.s || '', ozet: r.n || r.ne || '', ders: r.d || [], url: birinci != null ? yerUrl(birinci) : '', r, et, zengin, kavram: true };
      it.birimAd = /^\S+ per \S+$/i.test(it.en) || /(^|\s)(başına|bölü)(\s|$)/i.test(it.tr); // «Kelvin per kilometer» gibi birim adı girdisi: kavramın önüne geçmesin
      it.N = adlar([r.e, r.t, ...(r.es || [])], r.s);
      it.T = normal([r.n, r.ne].filter(Boolean).join(' '));
      I.push(it); KA.set(r.a, it);
    }
    for (let i = 0; i < O.length; i++) {
      await dilim();
      const x = O[i];
      if (BIR.has(i)) continue; // S6: kavrama bağlanan satır ayrıca görünmez (kartın «yerler»inde)
      const [tur, ad, kisa, u, en, g] = x;
      const tu = /formül/i.test(tur) ? 'formul' : /tanım|grafik/i.test(tur) ? 'terim' : /soru|sınav atölyesi/i.test(tur) ? 'soru' : 'sayfa';
      const it = { anahtar: 'o:' + i, tur: tu, en: en || '', tr: ad, ozet: kisa || '', ders: g ? [g] : [], url: u, etiket: tur, kilit: KILIT.test(u), zengin: 0 };
      it.N = adlar([ad, String(ad).replace(/^(?:MTO|EKO)\s?\d{3}E?(?:\s?·\s?\d{3}E?)?\s*[·:]?\s*/i, ''), en]);
      it.T = normal(kisa);
      I.push(it);
    }
    for (const q of d.q || []) {
      await dilim();
      const [g, id, ad, kisa, u, kv] = q;
      const it = { anahtar: `q:${g}/${id}`, tur: 'soru', en: '', tr: `${id} · ${ad}`, ozet: kisa || '', ders: [g], url: u, kavramlar: kv || [], zengin: 0 };
      it.N = adlar([ad, `${id} ${ad}`]); it.T = normal(kisa); I.push(it); KA.set(it.anahtar, it);
    }
    (s.s || []).forEach((o, i) => {
      const it = { anahtar: 's:' + i, tur: o.x || o.c ? 'arac' : 'sayfa', en: o.e || '', tr: o.a, ozet: o.t || '', ders: o.g ? [o.g] : [], url: o.u || '', komut: o.c || null, dkod: o.d || '', simge: o.i, zengin: 0, sayfa: o };
      it.N = adlar([o.a, o.e, ...(o.k ? String(o.k).split(/\s*[,;]\s*/) : [])]); it.T = normal(o.t); I.push(it);
    });
    // ilk harf dizini: 1–2 harfli tek sözcüklü sorgu yalnız adının bir sözcüğü o harfle başlayan öğelere bakar (telefon CPU'sunda ilk tuş hızlı)
    const ILK = new Map();
    for (const it of I) { await dilim(); const H = new Set(); for (const x of it.N) for (const w of x.t) if (w) H.add(w[0]); for (const h of H) (ILK.get(h) || ILK.set(h, []).get(h)).push(it); }
    VERI = { I, KA, KVA, TMA, O, K, ES, DERS, kod, yerUrl, KV: d.kv || {}, dersler: s.dersler || [], ILK };
  }
  // ---------------------------------------------------------------- niyet
  const NIYET_ART = /\b(artarsa|artinca|artiyorsa|artar|artmasi|yukselirse|yukselince|buyurse|buyuyunce|cogalirsa|increase[sd]?|increasing|rises?|higher|grows?)\b/;
  const NIYET_AZAL = /\b(azalirsa|azalinca|azaliyorsa|azalmasi|duserse|dusunce|kuculurse|kuculunce|decrease[sd]?|decreasing|falls?|drops?|lower)\b/;
  const NIYET_FARK = /\b(fark|farki|farklari|farkli|arasindaki|difference|differences|vs|versus|karsilastir|compare)\b/;
  const NIYET_NE = /\b(nedir|ne demek|nelerdir|what is|define|definition|tanimi)\b/;
  const NIYET_SOZ = /\b(artarsa|artinca|artiyorsa|artar|artmasi|yukselirse|yukselince|buyurse|buyuyunce|cogalirsa|azalirsa|azalinca|azaliyorsa|azalmasi|duserse|dusunce|kuculurse|kuculunce|ne|olur|neden|nicin|nasil|nedir|demek|nelerdir|fark|farki|farklari|farkli|arasindaki|what|why|how|happens|happen|is|are|does|do|if|when|increase[sd]?|increasing|decrease[sd]?|decreasing|rises?|falls?|drops?|grows?|higher|lower|difference|differences|between|vs|versus|karsilastir|compare|the|a|an|of|to|define|definition|tanimi|olursa|olunca|olacak|mi|mu|midir|mudur)\b/g;
  function parcala(q) {
    const n = normal(q); if (!n) return { q: '', niyet: '', ikinci: '' };
    let niyet = NIYET_FARK.test(n) ? 'fark' : NIYET_ART.test(n) ? 'art' : NIYET_AZAL.test(n) ? 'azal' : NIYET_NE.test(n) ? 'ne' : /\b(neden|nicin|why|nasil|how|ne olur|what happens)\b/.test(n) ? 'ne' : '';
    if (!niyet) return { q: n, niyet: '', ikinci: '' };
    let kalan = n.replace(NIYET_SOZ, ' ').replace(/\s+/g, ' ').trim();
    if (!kalan) return { q: n, niyet: '', ikinci: '' };
    let ikinci = '';
    if (niyet === 'fark') { const P = kalan.split(/\s+(?:ile|ve|and|veya|ya da|with)\s+/); if (P.length >= 2 && P[0] && P[1]) { kalan = P[0].trim(); ikinci = P.slice(1).join(' ').trim(); } }
    return { q: kalan, niyet, ikinci };
  }
  // ---------------------------------------------------------------- sıralama
  function adPuan(N, qn, qb, qk, QT) {
    let en = 0;
    for (const x of N) {
      let p = 0;
      if (x.sem) { if (x.n === qn && (!x.asc || qn.length >= 2)) p = 995; }
      else if (x.n === qn || x.b === qb) p = 1000;
      else if (x.k === qk && QT.length) p = 990;
      else if (qn.length >= 2 && (x.n.startsWith(qn) || (qb.length >= 4 && x.b.startsWith(qb)))) p = 800 - Math.min(150, (x.n.length - qn.length) * 4);
      else {
        let ok = 0; for (const t of QT) if (x.t.some(eslesir(t))) ok++;
        if (QT.length && ok === QT.length) p = 600 - Math.min(150, Math.max(0, x.t.length - QT.length) * 15);
        else if (qn.length >= 5 && bir(x.n, qn)) p = 450;
        else if (qn.length >= 5 && QT.length > 1 && QT.length === x.t.length && QT.every((t, i) => t === x.t[i] || (t.length >= 4 && bir(t, x.t[i])))) p = 430;
        else if (QT.length > 1 && ok >= 1 && QT.length - ok === 1 && QT.every((t) => x.t.some((w) => w.startsWith(t) || (t.length >= 5 && bir(t, w.slice(0, t.length + 1)) || (t.length >= 5 && bir(t, w)))))) p = 420;
      }
      if (p > en) en = p;
      if (en >= 1000) break;
    }
    return en;
  }
  let BELLEK = { k: '', R: null }; // son sıralama (kart + gruplar aynı tuşta iki kez sıralamasın)
  function sirala(q, o = {}) {
    if (!VERI) return [];
    const bk = `${q}|${o.ders && o.ders !== 'tum' ? o.ders : ''}|${o.suz && o.suz !== 'tum' ? o.suz : ''}`; if (BELLEK.k === bk && BELLEK.R) return BELLEK.R;
    const qn = normal(q); if (!qn) return [];
    const qb = qn.replace(/ /g, ''), QT = qn.split(' ').filter(Boolean), qk = QT.map(kokSoz).join(' ');
    const ders = o.ders && o.ders !== 'tum' ? o.ders : '', suz = o.suz && o.suz !== 'tum' ? o.suz : '';
    const R = [];
    const ADAY = QT.length === 1 && qn.length <= 2 ? VERI.ILK.get(qn[0]) || [] : VERI.I; // kısa sorguda içerik eşleşmesi zaten yok (≥ 3 harf)
    for (const it of ADAY) {
      if (suz && it.ders.length && !it.ders.includes(suz)) continue;
      let p = adPuan(it.N, qn, qb, qk, QT), kat = p;
      if (!p && qn.length >= 3 && it.T) { if (it.T.includes(qn) || (QT.length > 1 && QT.every((t) => it.T.includes(t)))) p = kat = 200; }
      if (!p) continue;
      if (it.birimAd && kat < 990) p -= 150;
      p += it.zengin * 2 + (ders && it.ders.includes(ders) ? 6 : 0) + (it.kavram ? 5 : 0) + (it.tur === 'arac' && p >= 990 ? 3 : 0);
      R.push({ it, p, kat });
    }
    R.sort((a, b) => b.p - a.p || a.it.tr.length - b.it.tr.length);
    BELLEK = { k: bk, R }; return R;
  }
  const trSade = (it) => { const t = String(it.tr || ''), e = String(it.en || ''); return e && t.endsWith(` (${e})`) ? t.slice(0, -e.length - 3) : t; };
  const disa = (x) => {
    const it = x.it;
    return { anahtar: it.anahtar, tur: it.tur, en: it.en, tr: trSade(it), ozet: it.ozet, ders: it.ders.slice(), yerler: it.kavram ? yerler(it.anahtar) : [], puan: Math.round(x.p), kesin: x.kat >= 990, url: it.url ? new URL(it.url, KOK).href : '', komut: it.komut || null, sembol: it.s || '', kilit: !!it.kilit, etiket: it.etiket || '', kod: it.dkod || (it.ders[0] ? VERI.kod(it.ders[0]) : ''), simge: it.simge || '' };
  };
  function sorgula(q, o = {}) {
    if (!VERI) { hazir(); return []; }
    const P = parcala(q); const R = sirala(P.q, o);
    return R.slice(0, o.limit || 40).map(disa);
  }
  // güçlü eşleşme: kart basılır mı
  // TAM5 (ARA5 bulgu 4): tek ASCII harf / rakam sorgusunda kart basılmaz (telefonda ilk tuş boyaması + KaTeX tembel yüklemesi
  // ilk tuşa düşmesin); tek Yunan harfi (ρ, θ …) simge olarak kart alabilir
  const kisaQ = (q) => String(q || '').length < 2 && /^[a-z0-9]$/i.test(String(q || ''));
  function guclu(R, q) {
    if (q != null && kisaQ(q)) return false;
    const a = R[0]; if (!a || !a.it.kavram) return false;
    const r = a.it.r; if (!(r.n || r.ne || a.it.et || r.b)) return false;
    const b = R.find((x) => x !== a && x.it.kavram);
    if (a.kat >= 990) return true;
    if (a.kat >= 650) return !b || b.kat < a.kat || a.p - b.p >= 25;
    if (a.kat >= 420) return !b || b.kat < a.kat || a.p - b.p >= 40;
    return false;
  }
  // ---------------------------------------------------------------- yerler
  const YER_IK = { kavram: 'kesfet', ispat: 'ispat', terim: 'terim', hafta: 'konu', formul: 'formul', grafik: 'grafik', lab: 'akis', kart: 'kitap', harita: 'harita', cfd: 'akis', not: 'not', soru: 'soru', sinav: 'kilit', sayfa: 'site' };
  function yerler(anahtar) {
    if (!VERI) return [];
    const it = VERI.KA.get(anahtar); if (!it || !it.r) return [];
    const L = [], gor = new Set();
    for (const y of it.r.y || []) {
      let x;
      if (typeof y === 'number') {
        const o = VERI.O[y]; if (!o) continue;
        const [tur, ad, , u, , g] = o, h = /\/h(\d+)$/.exec(u), kd = g ? VERI.kod(g) : '';
        const tu = /tanım/i.test(tur) ? 'hafta' : /formül/i.test(tur) ? 'formul' : /grafik/i.test(tur) ? 'grafik' : /ispat/i.test(tur) ? 'ispat' : /simülasyon|laboratuvar|Akademi · kavram/i.test(tur) ? 'lab' : /ders kartı/i.test(tur) ? 'kart' : /harita/i.test(tur) ? 'harita' : /cfd/i.test(tur) ? 'cfd' : /ders notu/i.test(tur) ? 'not' : /sınav atölyesi/i.test(tur) ? 'sinav' : /soru/i.test(tur) ? 'soru' : 'sayfa';
        const kilit = KILIT.test(u) || tu === 'sinav';
        const bas = h ? `${kd ? kd + ' · ' : ''}Hafta ${h[1]} · ${tu === 'hafta' ? 'tanım' : tu === 'formul' ? 'formül' : tu === 'grafik' ? 'grafik' : 'anlatım'}` : `${String(tur).replace(/^Akademi · /, 'Akademi · ')}${kd && !/MTO|EKO/.test(tur) ? ' · ' + kd : ''}`;
        x = { ad: kilit ? '' : bas, url: u, tur: tu, ders: g || '', kilit, alt: kilit ? '' : String(ad).slice(0, 80) };
      } else {
        const kd = VERI.kod(y[1]), kvAd = VERI.KV[y[1] + '/' + y[2]] || it.tr;
        x = y[0] === 'kv' ? { ad: `${kd} · ${kvAd}`, tur: 'kavram' } : y[0] === 'is' ? { ad: `${kd} · ${kvAd} · ispat`, tur: 'ispat' } : { ad: `${kd} · terim kartı`, tur: 'terim' };
        x.url = VERI.yerUrl(y); x.ders = y[1]; x.kilit = false;
      }
      if (!x.url || gor.has(x.url)) continue; gor.add(x.url);
      L.push(x);
    }
    return L.map((x) => ({ ...x, url: new URL(x.url, KOK).href }));
  }
  // TAM5 (ARA5 bulgu 4): anahtarBul kitaplıkta her sonuç satırı için çağrılır → (1) terim son eki tek seferlik dizinden (eskiden her
  // çağrıda TMA taraması), (2) tam ad eşleşmesi olabilecek kavram yoksa sıralamaya hiç girilmez (kat ≥ 990 = ad / bitişik / kök / simge
  // birebir; aday yoksa sonuç zaten null), (3) sıralama gerekirse son sıralama belleği (kart + gruplar) bozulmaz. Sonuçlar eskisiyle aynı.
  let ABD = null;
  function abDizin() {
    if (ABD && ABD.V === VERI) return ABD;
    const SON = new Map(), AD = new Map(), ek = (k, i) => { const L = AD.get(k); if (!L) AD.set(k, [i]); else if (L[L.length - 1] !== i) L.push(i); };
    for (const k of VERI.TMA.keys()) { let i = k.indexOf('/'); while (i >= 0) { const t = k.slice(i + 1); if (!SON.has(t)) SON.set(t, VERI.TMA.get(k)); i = k.indexOf('/', i + 1); } }
    // kat ≥ 990 yalnız birebir ad / bitişik yazım / kök / simge eşleşmesinden gelir (adPuan) → aday dizini (bütün öğeler, sıra = VERI.I)
    VERI.I.forEach((it, i) => { for (const x of it.N) { ek('n|' + x.n, i); if (!x.sem) { ek('b|' + x.b, i); ek('k|' + x.k, i); } } });
    return (ABD = { V: VERI, SON, AD });
  }
  // sirala(n)[0] ile AYNI ilk öğe, yalnız birebir adayları puanlayarak: kat ≥ 990 öğenin puanı ≥ 990, öbürlerininki ≤ 826 (800 + zengin 18 + 8)
  function ilkBirebir(n) {
    const D = abDizin(), qn = n, qb = qn.replace(/ /g, ''), QT = qn.split(' ').filter(Boolean), qk = QT.map(kokSoz).join(' ');
    const A = new Set([...(D.AD.get('n|' + qn) || []), ...(D.AD.get('b|' + qb) || []), ...(QT.length ? D.AD.get('k|' + qk) || [] : [])]);
    if (!A.size) return null;
    const R = [];
    for (const i of [...A].sort((x, y) => x - y)) {
      const it = VERI.I[i]; let p = adPuan(it.N, qn, qb, qk, QT); const kat = p; if (!p) continue;
      if (it.birimAd && kat < 990) p -= 150;
      p += it.zengin * 2 + (it.kavram ? 5 : 0) + (it.tur === 'arac' && p >= 990 ? 3 : 0);
      R.push({ it, p, kat });
    }
    R.sort((a, b) => b.p - a.p || a.it.tr.length - b.it.tr.length);
    return R[0] || null;
  }
  function anahtarBul(o = {}) {
    if (!VERI || !o) return null;
    if (o.kitap && o.kavram) return VERI.KVA.get(o.kitap + '/' + o.kavram) || null;
    if (o.terim) {
      if (o.kitap && VERI.TMA.has(o.kitap + '/' + o.terim)) return VERI.TMA.get(o.kitap + '/' + o.terim);
      const D = abDizin(), sv = D.SON.get(String(o.terim)); if (sv) return sv;
      const n = normal(normal(String(o.terim).replace(/-/g, ' '))); if (!n) return null; // sirala da bir kez daha normal() uygular
      const r0 = ilkBirebir(n);
      return r0 && r0.kat >= 990 && r0.it.kavram ? r0.it.anahtar : null;
    }
    return null;
  }
  // ---------------------------------------------------------------- gezinme (yer çipi / kart başlığı / satır)
  function ustPencere(url, baslik) {
    let u = new URL(url, KOK);
    if (u.href.startsWith(KOK + 'ders-kitapligi/') && /\/k\//.test(u.hash)) { u.searchParams.set('gomulu', '1'); u.searchParams.set('pn', '1'); }
    let W = window; try { W = asilW(); void W.document; } catch (e) { W = window; }
    const w = Math.min(980, W.innerWidth * 0.62), h = W.innerHeight * 0.8;
    try { if (W.AbCtrl && W.AbCtrl._pencere) { W.AbCtrl._pencere({ anahtar: 'ab7b:' + u.href, baslik, url: u.href, w, h }); return true; } } catch (e) { /* başka köken */ }
    try { if (W.AbPencere && W.AbPencere.ac) { W.AbPencere.ac({ anahtar: 'abak:' + u.href, baslik, url: u.href, w, h }); return true; } } catch (e) { /* yok */ }
    return false;
  }
  function git(yer, ev) {
    const url = typeof yer === 'string' ? yer : yer && yer.url; if (!url) return;
    if (ev && (ev.ctrlKey || ev.metaKey)) { if (ustPencere(url, (yer && yer.ad) || '')) return; }
    let W = window; try { W = asilW(); void W.location.href; } catch (e) { W = window; }
    const u = new URL(url, KOK);
    if (u.origin + u.pathname + u.search === W.location.origin + W.location.pathname + W.location.search && u.hash) W.location.hash = u.hash; else W.location.href = u.href;
  }
  // ---------------------------------------------------------------- karşılaştırma yuvası (Ders Kitaplığı «⇄», aynı köken depolama)
  const KY_AN = 'dk:kars-yuva';
  const kyAnah = (r) => (r ? `${r.k}|${r.t}|${r.id}||` : '');
  function kyOku() { try { const x = JSON.parse(localStorage.getItem(KY_AN) || 'null') || {}; return { A: x.A || null, B: x.B || null }; } catch (e) { return { A: null, B: null }; } }
  function kyEkle(ref) {
    if (!ref) return ''; const Y = kyOku(), a = kyAnah(ref);
    if (kyAnah(Y.A) === a) return 'A'; if (kyAnah(Y.B) === a) return 'B';
    let yer; if (!Y.A) { Y.A = ref; yer = 'A'; } else if (!Y.B) { Y.B = ref; yer = 'B'; } else { Y.A = Y.B; Y.B = ref; yer = 'B'; }
    try { localStorage.setItem(KY_AN, JSON.stringify({ A: Y.A, B: Y.B })); } catch (e) { return ''; }
    return yer;
  }
  const kyRef = (r) => { if (!r || !r.kr) return null; const [k, t, id] = String(r.kr).split('|'); return k && t && id ? { k, t, id } : null; };
  // ---------------------------------------------------------------- KaTeX (formül katmanı; sitenin öbür sayfalarıyla aynı sürüm)
  let ktSoz = null;
  function katex() {
    if (window.katex) return Promise.resolve(window.katex);
    if (ktSoz) return ktSoz;
    ktSoz = new Promise((coz) => {
      const H = document.head || document.documentElement;
      if (!document.querySelector('link[href*="katex"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css'; H.appendChild(l); }
      const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js'; s.async = true;
      s.onload = () => coz(window.katex || null); s.onerror = () => { ktSoz = null; coz(null); }; H.appendChild(s);
    });
    return ktSoz;
  }
  // ---------------------------------------------------------------- simgeler + stil
  const IK = {
    ne: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><path d="M12 7.6v.3"/>',
    hava: '<path d="M7 18h10a4 4 0 0 0 .6-8A5.5 5.5 0 0 0 7 9.5 4.3 4.3 0 0 0 7 18z"/><path d="m11 20-1.5 2.5M15 20l-1.5 2.5"/>',
    birim: '<path d="M4 17 17 4l3 3L7 20z"/><path d="m8 13 2 2M11 10l2 2M14 7l2 2"/>',
    derin: '<path d="M12 4v13"/><path d="m6.5 11.5 5.5 5.5 5.5-5.5"/><path d="M5 20.5h14"/>',
    dene: '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.4a2.4 2.4 0 1 1 3.3 2.2c-.7.3-1 .8-1 1.5v.5"/><path d="M12 16.6v.3"/>',
    fark: '<rect x="3.5" y="5" width="7" height="14" rx="1.5"/><rect x="13.5" y="5" width="7" height="14" rx="1.5"/>',
    kars: '<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>',
    pencere: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 9h17"/>',
    dil: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.8 2.6 14.2 0 17M12 3.5c-2.6 2.8-2.6 14.2 0 17"/>',
    evet: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', hayir: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    kesfet: '<circle cx="12" cy="12" r="8.5"/><path d="m9 15 1.8-4.2L15 9l-1.8 4.2z"/>', ispat: '<path d="M17.5 5.5c-1.7-1.5-4.7-1.2-6.2 1-1.7 2.4-1 6 .8 6.9"/><path d="M6.5 18.5c3 .3 6-1.4 6.5-4.5"/><path d="M5 9.5h7"/>',
    terim: '<path d="M14.5 4c-2 0-2.7 1.2-3.1 3.2L9.3 17c-.4 2-1 3-3 3"/><path d="M7.5 10h7"/>', konu: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    formul: '<path d="M17 4.5H7l5.4 7.5L7 19.5h10"/>', grafik: '<path d="M4 4v16h16"/><path d="m7.5 15 3.5-4.5 3 2.5 5-6.5"/>', akis: '<path d="M3 8c3-2 6 2 9 0s6-2 9 0M3 13c3-2 6 2 9 0s6-2 9 0M3 18c3-2 6 2 9 0s6-2 9 0"/>',
    kitap: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>', harita: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z"/><path d="M9 4v14M15 6v14"/>',
    not: '<path d="M5 4h14v11l-5 5H5Z"/><path d="M14 20v-5h5"/>', soru: '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.4a2.4 2.4 0 1 1 3.3 2.2c-.7.3-1 .8-1 1.5v.5"/><path d="M12 16.6v.3"/>',
    kilit: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', site: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9h17"/>',
    yukari: '<path d="M12 19V5M6 11l6-6 6 6"/>', asagi: '<path d="M12 5v14M6 13l6 6 6-6"/>', olay: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  };
  const ik = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IK[k] || IK.site}</svg>`;
  function stil() {
    if (document.getElementById('abk-kart-stil')) return;
    const s = document.createElement('style'); s.id = 'abk-kart-stil';
    s.textContent = `.abk-kart{--k-zem:#fff;--k-yz:#14203a;--k-sol:#5b6576;--k-cz:rgba(15,23,42,.1);--k-vur:#1d5fd6;--k-vz:rgba(29,95,214,.08);--k-art:#b4410f;--k-azal:#0f6e8c;--k-iyi:#127a3c;--k-kot:#b42318;
display:block;box-sizing:border-box;max-width:100%;margin:6px 8px 4px;padding:12px 14px 10px;border:1px solid var(--k-cz);border-radius:14px;background:var(--k-zem);color:var(--k-yz);font:17px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-wrap:anywhere;text-align:left}
.abk-kart *{box-sizing:border-box}
.abk-kart svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abk-bas{display:flex;align-items:flex-start;gap:8px}
.abk-bas-m{flex:1;min-width:0}
.abk-en{display:inline;margin:0;font-size:22px;line-height:1.25;font-weight:700;color:var(--k-yz);text-decoration:none}
a.abk-en:hover{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}
.abk-sem{display:inline-block;margin-left:8px;padding:0 7px;border-radius:7px;background:var(--k-vz);color:var(--k-vur);font:600 16px/1.6 "Cambria Math","STIX Two Math",Georgia,serif;vertical-align:2px}
.abk-tr{margin:2px 0 0;font-size:15px;color:var(--k-sol)}
.abk-dc{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.abk-dc span{padding:1px 8px;border:1px solid var(--k-cz);border-radius:999px;font-size:12.5px;font-weight:600;color:var(--k-sol)}
.abk-dg{display:flex;gap:4px;flex:none}
.abk-d{display:inline-grid;place-items:center;width:34px;height:34px;margin:0;padding:0;border:1px solid var(--k-cz);border-radius:10px;background:none;color:var(--k-vur);cursor:pointer;-webkit-tap-highlight-color:transparent}
.abk-d:hover{background:var(--k-vz)}.abk-d[aria-pressed=true]{background:var(--k-vur);border-color:var(--k-vur);color:#fff}
.abk-d:focus-visible,.abk-y:focus-visible,.abk-s:focus-visible,.abk-kart summary:focus-visible{outline:2px solid var(--k-vur);outline-offset:2px}
.abk-k{margin:10px 0 0;padding:8px 0 0;border-top:1px solid var(--k-cz)}
.abk-et{display:flex;align-items:center;gap:6px;margin:0 0 3px;font-size:12.5px;font-weight:700;letter-spacing:.04em;color:var(--k-sol);text-transform:uppercase}
.abk-et svg{width:14px;height:14px;color:var(--k-vur)}
.abk-etn{text-transform:none;letter-spacing:0;font-size:13.5px}
.abk-sem sub,.abk-sorq sub{font-size:.72em}.abk-sem sup,.abk-sorq sup{font-size:.72em}
.abk-k p{margin:2px 0}
.abk-enm{display:none}.abk-kart.abk-dil-en .abk-enm{display:block}.abk-kart.abk-dil-en .abk-trm{display:none}
.abk-yon{font-weight:700;margin-right:4px}.abk-ye{display:none}.abk-kart.abk-dil-en .abk-ye{display:inline}.abk-kart.abk-dil-en .abk-yt{display:none}
.abk-ok{display:flex;gap:8px;align-items:flex-start;padding:2px 6px;border-radius:8px}
.abk-ok svg{margin-top:5px}
.abk-ok.abk-art svg{color:var(--k-art)}.abk-ok.abk-azal svg{color:var(--k-azal)}
.abk-ok.abk-vurgu{background:var(--k-vz);box-shadow:inset 3px 0 0 var(--k-vur)}
.abk-olay{display:flex;gap:8px;align-items:flex-start;color:var(--k-sol);font-size:15.5px}
.abk-olay svg{margin-top:4px;color:#c98a00}
.abk-bt{display:flex;flex-wrap:wrap;gap:4px 14px}
.abk-bt b{font-weight:650}
.abk-f{max-width:100%;overflow-x:auto;overflow-y:hidden;margin-top:4px;padding:2px 0}
.abk-f .katex-display{margin:4px 0}
.abk-kart details>summary{display:flex;align-items:center;gap:6px;list-style:none;cursor:pointer;font-size:12.5px;font-weight:700;letter-spacing:.04em;color:var(--k-sol);text-transform:uppercase;min-height:30px}
.abk-kart details>summary::-webkit-details-marker{display:none}
.abk-kart details>summary::after{content:"";width:7px;height:7px;margin-left:2px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .15s}
.abk-kart details[open]>summary::after{transform:rotate(45deg)}
.abk-kart details>summary svg{width:14px;height:14px;color:var(--k-vur)}
.abk-sy{font-weight:600;color:var(--k-vur);text-transform:none;letter-spacing:0}
.abk-yl{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 2px}
.abk-y{display:inline-flex;align-items:center;gap:6px;min-height:32px;max-width:100%;padding:3px 10px 3px 8px;border:1px solid var(--k-cz);border-radius:999px;color:inherit;text-decoration:none;font-size:14px;line-height:1.25}
.abk-y span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.abk-y svg{color:var(--k-vur)}
.abk-y:hover{border-color:var(--k-vur);background:var(--k-vz)}
.abk-y.abk-kilit{padding:3px 8px}
.abk-sorq{margin:4px 0 6px;font-weight:600}
.abk-sl{display:flex;flex-direction:column;gap:6px}
.abk-s{display:flex;align-items:flex-start;gap:8px;width:100%;min-height:40px;margin:0;padding:7px 10px;border:1px solid var(--k-cz);border-radius:10px;background:none;color:inherit;font:inherit;font-size:15.5px;text-align:left;cursor:pointer}
.abk-s svg{margin-top:4px;color:var(--k-vur)}
.abk-s:hover{border-color:var(--k-vur)}
.abk-s.abk-dogru{border-color:var(--k-iyi);box-shadow:inset 3px 0 0 var(--k-iyi)}.abk-s.abk-dogru svg{color:var(--k-iyi)}
.abk-s.abk-yanlis{border-color:var(--k-kot);box-shadow:inset 3px 0 0 var(--k-kot)}.abk-s.abk-yanlis svg{color:var(--k-kot)}
.abk-ger{margin-top:6px;font-size:15.5px;color:var(--k-sol)}
.abk-fk{font-size:15.5px}
.abk-fk-ac{display:inline-flex;align-items:center;gap:6px;margin-top:4px;color:var(--k-vur);font-size:14.5px;font-weight:600;text-decoration:none}
@media (max-width:460px){.abk-kart{margin:6px 4px 4px;padding:10px 11px 8px}.abk-en{font-size:20px}}
@media (pointer:coarse){.abk-d{width:40px;height:40px}.abk-y{min-height:36px}.abk-s{min-height:44px}}
:root[data-theme=dark] .abk-kart,:root.dark .abk-kart,:root[data-tema=koyu] .abk-kart{--k-zem:#141b26;--k-yz:#e8edf4;--k-sol:#a6b1c2;--k-cz:rgba(255,255,255,.12);--k-vur:#8fb6ff;--k-vz:rgba(110,162,255,.14);--k-art:#ff9a6b;--k-azal:#6fd0ef;--k-iyi:#5fd08d;--k-kot:#ff8a80}
:root[data-theme=dark] .abk-d[aria-pressed=true],:root.dark .abk-d[aria-pressed=true],:root[data-tema=koyu] .abk-d[aria-pressed=true]{color:#0e131b}`;
    (document.head || document.documentElement).appendChild(s);
  }
  // ---------------------------------------------------------------- kart
  const karsila = (s) => String(s || '').trim();
  // «… → sonuç» ya da «X artarsa sonuç» cümlesinden yalnız sonucu (şık metni koşulu ele vermesin)
  // ŞIK-BAŞ (tools/_esz/_gecici/ara5d_sik_dene.cjs bu bloğu ayrıca sınar)
  // Önce _etki.json'daki koşulsuz kısa sonuç (s_art / s_azal); yoksa cümleden: parantez dengesi gözetilerek ilk koşul sözcüğü
  // («artarsa», «yükselirse», «küçükse», «ısınınca» …) ve ardındaki parantez / virgül atılır. Sonuç yine koşul taşıyorsa ya da
  // parantezi dengesizse '' döner: o kavramda «Kendini dene» basılmaz.
  const KOSUL = /^(?:\S+(?:ırsa|irse|ursa|ürse|arsa|erse|ysa|yse|ksa|kse|lsa|lse|nsa|nse|tsa|tse|ınca|ince|unca|ünce|yınca|yince)|ise|iken)$/i;
  const dengeli = (t) => { let d = 0; for (const c of t) { if (c === '(') d++; else if (c === ')' && --d < 0) return false; } return d === 0; };
  const sikMetin = (et, yon) => {
    const kisa = String((et && et['s_' + yon]) || '').trim(); if (kisa) return kisa;
    let s = String((et && et[yon]) || '').trim(); if (!s) return '';
    {
      let d = 0, i = 0, bul = -1; const W = s.split(/(\s+)/); // sözcük + boşluk sırası
      for (let k = 0, p = 0; k < W.length; p += W[k].length, k++) {
        const w = W[k]; if (/^\s+$/.test(w) || !w) continue;
        const ad = w.replace(/[()[\],;:.!?«»"]/g, '');
        if (d === 0 && KOSUL.test(ad) && p < s.length * 0.7) { bul = p + w.length; break; }
        for (const c of w) { if (c === '(') d++; else if (c === ')') d = Math.max(0, d - 1); }
      }
      if (bul >= 0) {
        i = bul; let t = s.slice(i).trimStart();
        if (t[0] === '(') { let dd = 0, j = 0; for (; j < t.length; j++) { if (t[j] === '(') dd++; else if (t[j] === ')' && --dd === 0) break; } t = t.slice(j + 1).trimStart(); }
        t = t.replace(/^[,;:—–-]\s*/, '');
        s = t;
      } else if (s.includes('→')) s = s.split('→').slice(1).join('→').trim();
    }
    if (/^\p{Ll}{2,}/u.test(s)) s = s.replace(/^./, (c) => c.toLocaleUpperCase('tr')); // «e = eₛ» gibi simgeyle başlayan büyütülmez
    const ilk = (s.split(/\s+/)[0] || '').replace(/[()[\],;:.!?«»"]/g, '');
    if (s.length < 10 || !dengeli(s) || KOSUL.test(ilk) || /\S+(ırsa|irse|ursa|ürse|arsa|erse)\b/i.test(s)) return '';
    return s;
  };
  // ŞIK-SON
  const sayi = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  function kartHTML(x, P, o) {
    const it = x.it, r = it.r, et = it.et, kod = (g) => VERI.kod(g), Y = yerler(it.anahtar);
    const ana = Y.find((y) => !y.kilit) || null, en = it.en || it.tr, tr = it.en && it.tr && normal(it.tr) !== normal(it.en) ? it.tr : '';
    let h = `<div class="abk-bas"><div class="abk-bas-m">${ana ? `<a class="abk-en" lang="en" href="${esc(ana.url)}" data-abk-yer="0">${esc(en)}</a>` : `<span class="abk-en" lang="en">${esc(en)}</span>`}${it.s ? `<span class="abk-sem" aria-label="sembol">${semH(it.s)}</span>` : ''}${tr ? `<p class="abk-tr">${esc(tr)}</p>` : ''}${it.ders.length ? `<div class="abk-dc" aria-label="Dersler">${it.ders.map((g) => `<span>${esc(kod(g) || g)}</span>`).join('')}</div>` : ''}</div><div class="abk-dg">`;
    const ref = kyRef(r);
    const dilVar = !!(r.ne || (et && (et.en_art || et.en_azal)));
    if (dilVar) h += `<button type="button" class="abk-d" data-abk="dil" aria-pressed="false" aria-label="İngilizce / Türkçe" title="İngilizce ⇄ Türkçe">${ik('dil')}</button>`;
    if (ref) h += `<button type="button" class="abk-d" data-abk="kars" aria-pressed="false" aria-label="Karşılaştırmaya ekle" title="⇄ Karşılaştırmaya ekle">${ik('kars')}</button>`;
    if (ana) h += `<button type="button" class="abk-d" data-abk="pn" aria-label="Pencerede aç" title="Pencerede aç">${ik('pencere')}</button>`;
    h += '</div></div>';
    // 2) NE?
    if (r.n || r.ne) h += `<div class="abk-k abk-ne${P.niyet === 'ne' ? ' abk-on' : ''}"><p class="abk-et">${ik('ne')}Ne?</p>${r.n ? `<p class="abk-trm">${esc(r.n)}</p>` : ''}${r.ne ? `<p class="abk-enm" lang="en">${esc(r.ne)}</p>` : ''}</div>`;
    // 3) GERÇEK HAVADA (↑ / ↓ + olay)
    const olay = (et && et.olay) || r.ol;
    if (et && (et.art || et.azal)) {
      // TAM5 (S2): yön sözcükle de yazılır («Artarsa / Azalırsa»; EN kipte «If it rises / falls») — yalnız ok simgesi yetmez
      const YON = { art: ['Artarsa:', 'If it rises:'], azal: ['Azalırsa:', 'If it falls:'] };
      const s1 = (k, ekK, cls, ikk) => (et[k] ? `<p class="abk-ok abk-${cls}${P.niyet === cls ? ' abk-vurgu' : ''}">${ik(ikk)}<span><b class="abk-yon"><span class="abk-yt">${YON[cls][0]}</span><span class="abk-ye" lang="en">${YON[cls][1]}</span></b><span class="abk-trm">${esc(et[k])}</span>${et[ekK] ? `<span class="abk-enm" lang="en">${esc(et[ekK])}</span>` : ''}</span></p>` : '');
      h += `<div class="abk-k abk-hava"><p class="abk-et">${ik('hava')}Gerçek havada</p>${s1('art', 'en_art', 'art', 'yukari')}${s1('azal', 'en_azal', 'azal', 'asagi')}${olay ? `<p class="abk-olay">${ik('olay')}<span>${esc(olay)}</span></p>` : ''}</div>`;
    } else if (olay) h += `<div class="abk-k abk-hava"><p class="abk-et">${ik('hava')}Gerçek havada</p><p class="abk-olay">${ik('olay')}<span>${esc(olay)}</span></p></div>`;
    // 4) BİRİM · FORMÜL
    if (r.b || r.ty || r.f) h += `<div class="abk-k abk-birim"><p class="abk-et">${ik('birim')}Birim · formül</p>${r.b || r.ty ? `<p class="abk-bt">${r.b ? `<span><b>Birim:</b> ${esc(r.b)}</span>` : ''}${r.ty ? `<span><b>Tipik:</b> ${esc(r.ty)}</span>` : ''}</p>` : ''}${r.f ? '<div class="abk-f" hidden></div>' : ''}</div>`;
    // FARK (niyet «X ile Y farkı» ya da girdinin kendi fark satırı)
    const fk = P.fark || (r.fk ? { b: VERI.KA.get(r.fk[0]), metin: r.fk[1] } : null);
    if (fk && fk.b) {
      const b = fk.b; const enB = b.en || b.tr;
      h += `<div class="abk-k abk-fk"><p class="abk-et">${ik('fark')}Farkı: <span class="abk-etn" lang="en">${esc(enB)}</span></p>${fk.metin ? `<p>${esc(fk.metin)}</p>` : `${r.n ? `<p><b>${esc(en)}:</b> ${esc(r.n)}</p>` : ''}${b.r && b.r.n ? `<p><b>${esc(enB)}:</b> ${esc(b.r.n)}</p>` : ''}`}${kyRef(r) && kyRef(b.r) ? `<a class="abk-fk-ac" href="${esc(KOK + 'ders-kitapligi/#' + kyRef(r).k + '/k/_kars')}" data-abk="kars2" data-b="${esc(b.anahtar)}">${ik('kars')}<span>Ders Kitaplığı'nda karşılaştır</span></a>` : ''}</div>`;
    }
    // 5) DERİNE İN (yerler, tek satır; kilitli yer yalnız simge)
    if (Y.length) h += `<details class="abk-k abk-derin"><summary>${ik('derin')}Derine in <span class="abk-sy">· ${Y.length} yer</span></summary><div class="abk-yl">${Y.map((y, i) => (y.kilit ? `<a class="abk-y abk-kilit" href="${esc(y.url)}" data-abk-yer="${i}" aria-label="Parolalı bölüm">${ik('kilit')}</a>` : `<a class="abk-y" href="${esc(y.url)}" data-abk-yer="${i}" title="${esc(y.alt || y.ad)}">${ik(YER_IK[y.tur] || 'site')}<span>${esc(y.ad)}</span></a>`)).join('')}</div></details>`;
    // 6) KENDİNİ DENE (açık veriden tek mini soru; veri yoksa basılmaz)
    const A = et && et.art && et.azal ? sikMetin(et, 'art') : '', B = A ? sikMetin(et, 'azal') : '';
    if (A && B && normal(A) !== normal(B)) {
      const ters = sayi(it.anahtar) % 2 === 1, S = ters ? [[B, 0], [A, 1]] : [[A, 1], [B, 0]];
      h += `<details class="abk-k abk-dene"><summary>${ik('dene')}Kendini dene</summary><p class="abk-sorq">${esc(en)}${it.s ? ` (${semH(it.s)})` : ''} artarsa ne olur?</p><div class="abk-sl" role="group" aria-label="Şıklar">${S.map(([m, d], i) => `<button type="button" class="abk-s" data-abk="sik" data-d="${d}" aria-label="Şık ${'AB'[i]}: ${esc(m)}">${ik('dene')}<span>${'AB'[i]}) ${esc(m)}</span></button>`).join('')}</div><p class="abk-ger" hidden>${ik('yukari')} ${esc(et.art)}</p></details>`;
    }
    return { h, Y, ana, ref };
  }
  function kart(el, q, o = {}) {
    if (!el || !VERI) { if (!VERI) hazir(); return false; }
    const P = parcala(q); if (!P.q) return false;
    const R = sirala(P.q, { ders: o.ders, suz: o.kapsam && o.kapsam !== 'tum' ? o.kapsam : '' });
    if (!guclu(R, P.q)) return false;
    const x = R[0];
    if (P.niyet === 'fark' && P.ikinci) { const R2 = sirala(P.ikinci, { ders: o.ders }); const b = R2.find((y) => y.it.kavram && y.it !== x.it); if (b && b.kat >= 420) P.fark = { b: b.it, metin: x.it.r.fk && x.it.r.fk[0] === b.it.anahtar ? x.it.r.fk[1] : '' }; }
    stil();
    const { h, Y, ana, ref } = kartHTML(x, P, o);
    el.innerHTML = `<section class="abk-kart" role="group" aria-label="Cevap: ${esc(x.it.en || x.it.tr)}" data-anahtar="${esc(x.it.anahtar)}" data-kaynak="${esc(o.kaynak || '')}">${h}</section>`;
    const K = el.firstElementChild; K.__abk = { x, Y, ana, P };
    if (ref) { const Yk = kyOku(), a = kyAnah(ref), d = K.querySelector('[data-abk="kars"]'); if (d && (kyAnah(Yk.A) === a || kyAnah(Yk.B) === a)) { d.setAttribute('aria-pressed', 'true'); d.title = 'Karşılaştırmada'; } }
    if (P.niyet === 'art' || P.niyet === 'azal') { const v = K.querySelector('.abk-vurgu'); if (!v) { /* etki yok: kart yine basılır */ } }
    if (x.it.r.f) {
      const f = K.querySelector('.abk-f');
      // TAM5 (ARA5 bulgu 4): KaTeX yüklemesi / çizimi kartın ilk boyamasından SONRA (boşta) başlar, tuşa düşmez
      const bos = (fn) => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 400 }) : setTimeout(fn, 60));
      bos(() => { if (f && f.isConnected) katex().then((KT) => {
        if (!KT || !f || !f.isConnected) return;
        try { KT.render(x.it.r.f, f, { throwOnError: true, displayMode: true, strict: 'ignore', output: 'html' }); f.hidden = false; } catch (e) { f.remove(); return; }
        try { const AT = window.AbTerim; if (AT && typeof AT.tara === 'function') AT.tara(f); } catch (e) { /* terim katmanı yok */ }
      }); });
    }
    return true;
  }
  // kart içi olaylar (tek yerden, belge düzeyinde: kart her basılışta yeniden kurulur)
  document.addEventListener('click', (e) => {
    const K = e.target.closest && e.target.closest('.abk-kart'); if (!K || !K.__abk) return;
    const S = K.__abk, a = e.target.closest('[data-abk], [data-abk-yer]'); if (!a) return;
    if (a.hasAttribute('data-abk-yer')) {
      if (e.button !== 0 || e.shiftKey || e.altKey) return; // orta tık / Shift: tarayıcının (yeni sekme / pencere)
      const y = a.classList.contains('abk-en') ? S.ana : S.Y[+a.dataset.abkYer]; if (!y) return;
      e.preventDefault(); e.stopPropagation();
      // barındıran (palet / panel) olayı iptal ederse yeri kendi içinde açar (gömülü kitaplık); etmezse sayfa gider / pencere açılır
      if (!K.dispatchEvent(new CustomEvent('abkart-git', { bubbles: true, cancelable: true, detail: { yer: y, pencere: e.ctrlKey || e.metaKey } }))) return;
      git(y, e); return;
    }
    const t = a.dataset.abk;
    if (t === 'dil') { e.preventDefault(); const on = K.classList.toggle('abk-dil-en'); a.setAttribute('aria-pressed', String(on)); }
    else if (t === 'kars') { e.preventDefault(); const yer = kyEkle(kyRef(S.x.it.r)); if (yer) { a.setAttribute('aria-pressed', 'true'); a.title = `Karşılaştırmada (${yer})`; a.setAttribute('aria-label', `Karşılaştırmada (${yer})`); } }
    else if (t === 'kars2') { const b = VERI.KA.get(a.dataset.b); kyEkle(kyRef(S.x.it.r)); if (b) kyEkle(kyRef(b.r)); if (e.ctrlKey || e.metaKey) { e.preventDefault(); ustPencere(a.href, 'Karşılaştır'); } }
    else if (t === 'pn') { e.preventDefault(); if (S.ana) ustPencere(S.ana.url, S.x.it.en || S.x.it.tr); }
    else if (t === 'sik') {
      e.preventDefault(); const L = K.querySelectorAll('.abk-s');
      L.forEach((b) => { b.classList.toggle('abk-dogru', b.dataset.d === '1'); b.classList.toggle('abk-yanlis', b === a && b.dataset.d !== '1'); b.setAttribute('aria-disabled', 'true'); });
      const g = K.querySelector('.abk-ger'); if (g) g.hidden = false;
    }
  }, true);
  // ---------------------------------------------------------------- palet yardımcısı: kart + en çok 3 grup
  const GRUP = [['kavram', 'Kavramlar ve terimler', 'terim'], ['soru', 'Sorular', 'soru'], ['sayfa', 'Sayfalar ve araçlar', 'site']];
  const grupOf = (it) => (it.kavram || it.tur === 'formul' || it.tur === 'terim' ? 'kavram' : it.tur === 'soru' ? 'soru' : 'sayfa');
  function grupla(q, o = {}) {
    if (!VERI) { hazir(); return { kart: null, gruplar: [], niyet: '' }; }
    const P = parcala(q); if (!P.q) return { kart: null, gruplar: [], niyet: '' };
    const R = sirala(P.q, { ders: o.ders, suz: o.kapsam });
    const kartVar = guclu(R, P.q) ? R[0] : null;
    const G = { kavram: [], soru: [], sayfa: [] }, TOP = { kavram: 0, soru: 0, sayfa: 0 }, gor = new Set();
    const adK = (it) => it._adK || (it._adK = [normal(trSade(it).split(' (')[0]), normal(String(it.en).split(' (')[0])].filter((k) => k && k.length > 2));
    const SINIR = 30; // grup başına en çok 30 satır dışa verilir (palet 20'sini gösterir); toplam ayrıca sayılır
    const adGor = new Set(kartVar ? adK(kartVar.it) : []);
    for (const x of R) {
      if (x === kartVar) continue; const u = x.it.url || x.it.anahtar; if (gor.has(u)) continue;
      const K = adK(x.it); if (K.some((k) => adGor.has(k))) continue; // aynı kavram / aynı başlık ikinci kez görünmez (S6)
      gor.add(u); K.forEach((k) => adGor.add(k)); const gid = grupOf(x.it); TOP[gid]++; if (G[gid].length < SINIR) G[gid].push(x);
    }
    // kartın kavramına bağlı sorular (sorgu metninde geçmese de): «bu kavramı kullanan sorular» — Sorular grubunda sona
    if (kartVar) {
      const k = kartVar.it.anahtar, so = String(kartVar.it.r.so || '').split(';').flatMap((p) => { const [g, L] = p.split(':'); return (L || '').split(',').filter(Boolean).map((id) => `q:${g}/${id}`); });
      for (const it of VERI.I) if (it.kavramlar && it.kavramlar.includes(k) && !so.includes(it.anahtar)) so.push(it.anahtar);
      for (const a of so) { const it = VERI.KA.get(a); if (!it || gor.has(it.url)) continue; if (o.kapsam && o.kapsam !== 'tum' && !it.ders.includes(o.kapsam)) continue; gor.add(it.url); G.soru.push({ it, p: 150, kat: 150, bagli: true }); }
    }
    const gruplar = GRUP.map(([id, ad, simge]) => ({ id, ad, simge, en: G[id][0] ? G[id][0].p : -1, satirlar: G[id].map(disa), toplam: Math.max(TOP[id], G[id].length) })).filter((g) => g.satirlar.length);
    gruplar.sort((a, b) => (b.en >= 990 && a.en < 990 ? 1 : a.en >= 990 && b.en < 990 ? -1 : 0)); // tam eşleşen grup önde; yoksa sabit sıra
    return { kart: kartVar ? disa(kartVar) : null, gruplar, niyet: P.niyet, q: P.q };
  }
  function durum() { return { hazir: !!VERI, oge: VERI ? VERI.I.length : 0, kavram: VERI ? VERI.K.length : 0, etki: VERI ? Object.keys(VERI.ES).length : 0, bayt: BOYUT, yukMs: T1 ? Math.round(T1 - T0) : null, surum: SV, kok: KOK }; }
  window.__abAraKart = { hazir, sorgula, kart, yerler, anahtarBul, grupla, durum, git, parcala, normal, pencere: ustPencere };
  try { document.dispatchEvent(new CustomEvent('abarakart-hazir')); } catch (e) { /* eski tarayıcı */ }
})();
