/* ============================================================================================================================
   kement.js — AbKement: evrensel seçim aracının ÇEKİRDEĞİ (24.12.2026)
   ----------------------------------------------------------------------------------------------------------------------------
   Kement kipinde sayfadaki her şey seçilir: kısım (paragraf, başlık, madde, kutu, formül, şekil, tablo), yazı aralığı,
   tanınmayan her öğe («genel») ve uydu dosyaların tanıttığı türler (vurgu, not, çizgi, izle adımı, kart…).
   Bu dosya yalnız çekirdektir: yüzey + yol toplama + isabet + seçim modeli + tür / eylem defterleri + geri al + klavye.
   Menü arayüzü kement-menu.js, eylemler kement-eylem.js içindedir; ikisi de OLMADAN çalışır (seçim kurulur, olay atılır).

   GİRDİ (kip açıkken)
     Kalem / fare : sürükle = halka · dokun / tık = tek seç · Shift / Ctrl + tık = ekle / çıkar · Alt + sürükle = kutu
     Parmak       : yalnız gezdirir (varsayılan; kement kalemle) · «Parmakla da kement» açıkken (kalem ayarı kement.parmak ya da
                    ayar({parmak: true})): dokun = tek seç · 300 ms bekle + sürükle = halka · hızlı sürükleme sayfayı gezdirir ·
                    iki parmak gezdirir / yakınlaştırır
     Klavye       : S aç / kapat · Esc önce seçimi bırakır, sonra çıkar · ← → adaylar arasında · ↑ genişlet · ↓ içine in ·
                    Enter = menü iste · Ctrl+Z geri al
     İptal        : pointercancel / lostpointercapture → yarım halka kalmaz.

   BAŞARIM: adaylar basışta BİR kez toplanır ve tek toplu okumayla ölçülür; harekette yerleşim okunmaz (nokta eklenir,
     karede bir kez tuvale çizilir). Kesin sınama bırakışta yapılır. Önizleme içeriğe düğüm EKLEMEZ (tuval).

   ARAYÜZ (window.AbKement) — sözleşme §4
     ac(kip?) · kapat() · acik · kip(yeni?) → 'serbest' | 'kutu' | 'duzen'
     tur(id, tanim) · turBilgi(id) → {id, ad, simge, oncelik} | null
     eylem(id, tanim) · sira(turId | 'karisik' | 'genel' | 'cok', [eylemId…])
     bak(el) → {el, tur, kim}  (HİÇ null dönmez; tanınmayan → 'genel')
     secNokta(x, y, {ekle?, giris?}) → b | null · secYol(P, {kural?, ekle?, giris?}) → b | null · sec(ogeler, {giris?}) → b | null
     secim() → b | null · genislet() · daralt(turId) · temizle()
     eylemler(b?) → [{id, ad, simge, grup, etkin, altVar, ilk}] · alt(id, b?) → [{id, ad, simge, etkin?}] (altVar olan eylemin dalı)
     calistir(id, kaynak?, altId?) → Promise<sonuç> · geriAl() → boolean
     hazir(fn) · ayar(yeni?) → {kural: 'cogu' | 'degen', esik, bekle} · _olcum() → {aday, toplama_ms, birakis_ms, menu_ms, …}
     Çekirdekten önce yüklenen uydu:  (window.AbKementKuyruk = window.AbKementKuyruk || []).push(fn)

   OLAY: document «abkement» {tip: 'ac' | 'kapat' | 'kip' | 'secim' (b) | 'bos' (neden) | 'temiz' | 'eylem' (id, geriVar)}
   Kip bayrağı: html.abi-kement · yüzey: div.abkm-yuzey.abi-ui · kendi arayüzlerimiz (.abi-ui) aday olmaz.
   ============================================================================================================================ */
(function () {
  'use strict';
  if (window.AbKement) return;
  const d = document, H = d.documentElement, W = window, SURUM = '1';
  const BETIK = d.currentScript;
  const SRC = BETIK && BETIK.src ? BETIK.src : location.href;
  let KOK = ''; try { KOK = new URL('..', SRC).href; } catch (e) { KOK = ''; }
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* depo kapalı */ } };
  const simdi = () => performance.now();
  const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
  const reactKok = () => W.__t9sagtik === true || H.classList.contains('t9klavye') || H.getAttribute('data-ab-kalem') === 'uygulama' || !!W.__akKomutTus || !!d.querySelector('meta[name="atmosfer-akademisi"][content="tek-kok"]');
  const olay = (tip, ek) => { try { d.dispatchEvent(new CustomEvent('abkement', { detail: Object.assign({ tip }, ek || {}) })); } catch (e) { /* yok */ } };
  const SAYFA = (() => { let p = location.pathname; try { const k = new URL(KOK).pathname; if (p.indexOf(k) === 0) p = p.slice(k.length); } catch (e) { /* yok */ } return p.replace(/index\.html?$/, '').replace(/^\/+/, '') || '/'; })();
  const sayfa = () => { try { const I = W.AbIsaret; if (I && typeof I.sayfa === 'function') return I.sayfa() || SAYFA; } catch (e) { /* yok */ } return SAYFA; };

  // =====================================================================================================================
  // AYAR
  // =====================================================================================================================
  const AYAR_ANAHTAR = 'ab:kement-ayar';
  const AY = { kural: 'cogu', esik: 0.6, bekle: 300, parmak: false };
  (() => { try { const x = JSON.parse(oku(AYAR_ANAHTAR) || 'null'); if (x && typeof x === 'object') { if (x.kural === 'degen' || x.kural === 'cogu') AY.kural = x.kural; if (x.bekle >= 120 && x.bekle <= 900) AY.bekle = +x.bekle; if (typeof x.parmak === 'boolean') AY.parmak = x.parmak; } } catch (e) { /* yok */ } })();
  function ayar(yeni) {
    if (yeni && typeof yeni === 'object') {
      if (yeni.kural === 'degen' || yeni.kural === 'cogu') AY.kural = yeni.kural;
      if (yeni.bekle >= 120 && yeni.bekle <= 900) AY.bekle = +yeni.bekle;
      if (typeof yeni.parmak === 'boolean') { AY.parmak = yeni.parmak; try { const X = W.AbKalemX; if (X && typeof X.yaz === 'function') X.yaz('kement.parmak', yeni.parmak); } catch (e) { /* yok */ } }
      yaz(AYAR_ANAHTAR, JSON.stringify({ kural: AY.kural, bekle: AY.bekle, parmak: AY.parmak }));
    }
    return { kural: AY.kural, esik: AY.esik, bekle: AY.bekle, parmak: parmakAcik() };
  }
  // parmakla kement: kalem ayarlarındaki «Parmakla da kement» (kement.parmak) belirler; çekirdek yoksa kendi ayarı. Kapalıyken parmak yalnız gezdirir.
  function parmakAcik() { try { const X = W.AbKalemX; if (X && typeof X.al === 'function') { const v = X.al('kement.parmak'); if (typeof v === 'boolean') return v; } } catch (e) { /* yok */ } return !!AY.parmak; }
  function parmakBagla() { try { const X = W.AbKalemX; if (X && typeof X.bagla === 'function') X.bagla(['kement.parmak'], 'kement'); } catch (e) { /* yok */ } }
  const ESIK_YARI = 0.4, ESIK_YEDEK = 0.3;     // kapsayıcıya yükseltme alt sınırı · boş kalan halkada «en çok kapsanan» yedeği
  const ADIM = 3, DOKUN = 8, DOKUN_P = 10, CEVRE = 24;   // yol adımı · dokunuş eşiği (fare / kalem, parmak) · en küçük halka çevresi
  const SOZ_BLOK = 12, SOZ_SINIR = 1500, ADAY_SOZSUZ = 1500, DOGRULA_SINIR = 60;

  // =====================================================================================================================
  // DURUM
  // =====================================================================================================================
  let ACIK = false, KIP = 'serbest', SEC = null, SURUM_NO = 0;
  let YZ = null, TV = null, CX = null, VW = 0, VH = 0, DPR = 1;
  let G = null;                       // süren hareket
  let KOSE = null;                    // kutu kipinde ilk dokunuşun köşesi (belge koordinatı)
  let SX = 0, SY = 0;                 // pencere gezinme konumu: olaylarda güncellenir, harekette OKUNMAZ
  let KIRLI = false, cizIst = 0, acT = 0, sonKalem = 0, sonAlt = 0, ivmeZ = 0;
  let GECMIS = [];                    // ↑ genişlet adımları (↓ ile geri inilir)
  const GERI = [];                    // geri al yığını (≤ 30)
  const OLC = { aday: 0, toplama_ms: 0, birakis_ms: 0, menu_ms: 0, soz_ms: 0, soz_blok: 0, dokunan: 0, nokta: 0, hata: '' };
  const KIPLER = ['serbest', 'kutu', 'duzen'];

  // =====================================================================================================================
  // GEOMETRİ: sıfırdan farklı sarım · kenar kesişimi · 5 × 5 örnekle kapsama oranı
  // =====================================================================================================================
  function sarim(x, y, P) {
    let w = 0;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const ax = P[j][0], ay = P[j][1], bx = P[i][0], by = P[i][1];
      if (ay <= y) { if (by > y && (bx - ax) * (y - ay) - (x - ax) * (by - ay) > 0) w++; }
      else if (by <= y && (bx - ax) * (y - ay) - (x - ax) * (by - ay) < 0) w--;
    }
    return w;
  }
  const icte = (x, y, P) => sarim(x, y, P) !== 0;
  function kesisir(ax, ay, bx, by, cx, cy, ex, ey) {
    const d1 = (ex - cx) * (ay - cy) - (ey - cy) * (ax - cx), d2 = (ex - cx) * (by - cy) - (ey - cy) * (bx - cx);
    if (!((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0))) return false;
    const d3 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), d4 = (bx - ax) * (ey - ay) - (by - ay) * (ex - ax);
    return (d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0);
  }
  function sinirKutu(P) { let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity; for (const p of P) { if (p[0] < x1) x1 = p[0]; if (p[0] > x2) x2 = p[0]; if (p[1] < y1) y1 = p[1]; if (p[1] > y2) y2 = p[1]; } return { x1, y1, x2, y2 }; }
  // kutu yola değiyor mu: yol köşesi kutuda · (kapalı halkada) kutu köşesi / ortası halkada · kenar kesişimi
  function deger(r, P, kapali) {
    const x1 = r.x, y1 = r.y, x2 = r.x + r.w, y2 = r.y + r.h, n = P.length;
    for (let i = 0; i < n; i++) { const p = P[i]; if (p[0] >= x1 && p[0] <= x2 && p[1] >= y1 && p[1] <= y2) return true; }
    if (kapali && (icte(x1, y1, P) || icte(x2, y1, P) || icte(x2, y2, P) || icte(x1, y2, P) || icte((x1 + x2) / 2, (y1 + y2) / 2, P))) return true;
    for (let i = kapali ? 0 : 1, j = kapali ? n - 1 : 0; i < n; j = i++) {
      const ax = P[j][0], ay = P[j][1], bx = P[i][0], by = P[i][1];
      if ((ax < x1 && bx < x1) || (ax > x2 && bx > x2) || (ay < y1 && by < y1) || (ay > y2 && by > y2)) continue;
      if (kesisir(ax, ay, bx, by, x1, y1, x2, y1) || kesisir(ax, ay, bx, by, x2, y1, x2, y2) || kesisir(ax, ay, bx, by, x2, y2, x1, y2) || kesisir(ax, ay, bx, by, x1, y2, x1, y1)) return true;
    }
    return false;
  }
  function oran(r, P, pb) {
    let k = 0;
    for (let iy = 0; iy < 5; iy++) {
      const y = r.y + r.h * (iy + 0.5) / 5; if (y < pb.y1 || y > pb.y2) continue;
      for (let ix = 0; ix < 5; ix++) { const x = r.x + r.w * (ix + 0.5) / 5; if (x >= pb.x1 && x <= pb.x2 && icte(x, y, P)) k++; }
    }
    return k / 25;
  }
  function seyrelt(P, enCok) { if (P.length <= enCok) return P; const S = [], k = P.length / enCok; for (let i = 0; i < enCok; i++) S.push(P[Math.floor(i * k)]); S.push(P[P.length - 1]); return S; }
  function yolBoyu(P) { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; }
  const birlesik = (L) => { let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity; for (const r of L) { if (!r) continue; if (r.x < x1) x1 = r.x; if (r.y < y1) y1 = r.y; if (r.x + r.w > x2) x2 = r.x + r.w; if (r.y + r.h > y2) y2 = r.y + r.h; } return x2 < x1 ? { x: 0, y: 0, w: 0, h: 0 } : { x: x1, y: y1, w: x2 - x1, h: y2 - y1 }; };
  const kutuYap = (r) => ({ x: r.left, y: r.top, w: r.width, h: r.height });

  // =====================================================================================================================
  // TÜR VE EYLEM DEFTERLERİ
  // =====================================================================================================================
  const TUR = new Map(), EYLEM = new Map(), SIRA = Object.create(null);
  let eylemNo = 0;
  function turEkle(id, tanim) {       // yerleşik türde alanlar birleştirilir (ad, simge, ölçek… değişir; tarama kuralı kalır), ötekilerde yerine geçer
    if (!id || !tanim || typeof tanim !== 'object') return;
    const es = TUR.get(String(id));
    TUR.set(String(id), Object.assign({}, es && es.yerlesik ? es : null, tanim, { id: String(id) }));
  }
  function turBilgi(id) { const T = TUR.get(id); return T ? { id: T.id, ad: T.ad || T.id, simge: T.simge || '', oncelik: T.oncelik || 0 } : null; }
  const onc = (id) => { const T = TUR.get(id); return T ? (T.oncelik || 0) : 0; };
  function eylemEkle(id, tanim) { if (!id || !tanim || typeof tanim !== 'object') return; const es = EYLEM.get(String(id)); EYLEM.set(String(id), Object.assign({}, tanim, { id: String(id), no: es ? es.no : ++eylemNo })); }
  function sira(anahtar, liste) { if (Array.isArray(liste)) SIRA[anahtar] = liste.map(String); return (SIRA[anahtar] || []).slice(); }

  const COK_ILK = ['isaret', 'gizle', 'yenisayfa', 'not'], COK_IZIN = new Set(COK_ILK.concat(['sil', 'kopyala']));
  const TEK_KIMLIK = new Set(['ac', 'kisim:terimler', 'kisim:tex']);
  const deger2 = (v, b) => (typeof v === 'function' ? (() => { try { return v(b); } catch (e) { return ''; } })() : v);
  function eylemler(b) {
    b = b || secim(); if (!b || !b.sayi) return [];
    const cokTur = b.turler.length > 1;
    const tasan = b.sayi > 12 || b.kutu.h > VH * 1.02 || b.kutu.w > VW * 1.02;           // > 12 öğe ya da > 1 ekran
    const ekran = b.kutu.w * b.kutu.h > 0.8 * VW * VH;                                  // ekranın > %80'i
    let L = [];
    EYLEM.forEach((E) => { let ok = true; if (typeof E.kosul === 'function') { try { ok = !!E.kosul(b); } catch (e) { ok = false; } } if (ok) L.push(E); });
    if (tasan) L = L.filter((E) => COK_IZIN.has(E.id));
    else if (b.sayi > 1) L = L.filter((E) => !E.tek && !TEK_KIMLIK.has(E.id));
    if (b.sayi > 4) L = L.filter((E) => E.id !== 'pencere');
    if (ekran) L = L.filter((E) => E.id !== 'buyut');
    let S = tasan ? (SIRA.cok || COK_ILK) : cokTur ? (SIRA.karisik || SIRA.genel) : (SIRA[b.baskin] || null);
    const tabloVar = !!S; S = (S || SIRA.genel || []).slice();
    if (!tasan) {
      if (b.baskin === 'yazi' && !cokTur) { let n = 0; for (const o of b.ogeler) n += (o.veri && o.veri.sozcuk) || 0; if (n > 6) { const i = S.indexOf('ara'); if (i >= 0 && S.indexOf('yenisayfa') < 0) S[i] = 'yenisayfa'; } }
      if (!tabloVar || cokTur) {                                                         // türün kendi tablosu yoksa ölçek kuralı öne alır
        const one = (b.olcek === 'sozcuk' || b.olcek === 'cumle') ? ['vurgula', 'ara'] : (b.olcek === 'blok' || b.olcek === 'bolum') ? ['buyut', 'yenisayfa'] : [];
        if (one.length && !cokTur) S = one.concat(S.filter((x) => one.indexOf(x) < 0));
      }
      if (ekran) { const i = S.indexOf('buyut'), ek = ['kisim:yalniz', 'kisim:katla'].filter((x) => S.indexOf(x) < 0); if (i >= 0) S.splice(i, 1, ...ek); else S.splice(Math.min(S.length, 4), 0, ...ek); }
    }
    const konum = new Map(); S.forEach((id, i) => { if (!konum.has(id)) konum.set(id, i); });
    L.sort((a, c) => (konum.has(a.id) ? konum.get(a.id) : 1e4) - (konum.has(c.id) ? konum.get(c.id) : 1e4) || (c.oncelik || 0) - (a.oncelik || 0) || a.no - c.no);
    let ilk = 0; const tabloda = L.filter((E) => konum.has(E.id)).length;
    return L.map((E) => {
      let i = false;
      if (ilk < 5 && (konum.has(E.id) || (tabloda < 3 && !tasan && (E.grup === 'ana' || E.grup === 'isaret' || !E.grup)))) { i = true; ilk++; }
      let etkin = false; if (typeof E.etkin === 'function') { try { etkin = !!E.etkin(b); } catch (e) { etkin = false; } }
      return { id: E.id, ad: deger2(E.ad, b) || E.id, simge: deger2(E.simge, b) || '', grup: E.grup || 'diger', etkin, altVar: typeof E.alt === 'function', ilk: i };
    });
  }
  function calistir(id, kaynak, altId) {
    const E = EYLEM.get(String(id)), b = secim();
    if (!E || typeof E.calistir !== 'function') return Promise.resolve(undefined);
    let s;
    try { s = E.calistir(b, kaynak || { giris: b ? b.giris : 'program' }, altId); }
    catch (e) { OLC.hata = String(e && e.message || e).slice(0, 160); olay('eylem', { id: E.id, altId, geriVar: false, hata: OLC.hata }); return Promise.resolve(undefined); }
    const bitir = (r) => {
      const geriVar = !!(r && typeof r.geri === 'function');
      if (geriVar) { GERI.push({ id: E.id, ad: r.ad || deger2(E.ad, b) || E.id, geri: r.geri, t: simdi() }); if (GERI.length > 30) GERI.shift(); }
      if (E.kapat !== false && SEC && (!b || SEC.surum === b.surum)) temizle('eylem');
      olay('eylem', { id: E.id, altId, geriVar, ad: geriVar ? GERI[GERI.length - 1].ad : '' });
      return r;
    };
    if (s && typeof s.then === 'function') return s.then(bitir, (e) => { OLC.hata = String(e && e.message || e).slice(0, 160); olay('eylem', { id: E.id, altId, geriVar: false, hata: OLC.hata }); return undefined; });
    return Promise.resolve(bitir(s));
  }
  function altlar(id, b) {             // alt dalın çocukları (menü sorar): [{id, ad, simge, etkin?}]; dalı olmayan eylemde []
    const E = EYLEM.get(String(id)); b = b || secim();
    if (!E || typeof E.alt !== 'function' || !b) return [];
    try { const r = E.alt(b); return Array.isArray(r) ? r : []; } catch (e) { return []; }
  }
  function geriAl() {
    const g = GERI.pop(); if (!g) return false;
    let ok = true; try { g.geri(); } catch (e) { ok = false; OLC.hata = String(e && e.message || e).slice(0, 160); }
    olay('eylem', { id: 'geri', kaynakId: g.id, ad: g.ad, geriVar: false, geriAlindi: ok, kalan: GERI.length });
    return ok;
  }

  // =====================================================================================================================
  // ÖĞE TANIMA: tek yürüyüşle kısım türleri + «genel» (kisim.js tür listesiyle aynı kurallar; hesaplı stil OKUMADAN)
  // =====================================================================================================================
  const ATLA = new Set(['script', 'style', 'template', 'noscript', 'link', 'meta', 'title', 'head', 'base', 'br', 'wbr', 'source', 'track', 'param', 'colgroup', 'col', 'datalist', 'option', 'optgroup', 'slot']);
  const ARAYUZ = '.abi-ui, .abi-yuzey, .abi-kapi, .abi-sayfa, .abi-kat, .abm, .abe, .abks, .abks-liste, .abks-cip, .abks-tut, .abv-ui, .ab-menu, .ab-cip, .abm-bildir, .t9klavye-menu, .t9klavye-perde, [data-ab-cark], [class^="abkm-"], [class*=" abkm-"]';
  const ARAYUZ_RE = /(?:^|\s)(?:abi-ui|abi-yuzey|abi-kapi|abi-sayfa|abi-kat|abm|abe|abks|abks-liste|abks-cip|abks-tut|abv-ui|ab-menu|ab-cip|abm-bildir|t9klavye-menu|t9klavye-perde|abkm-[\w-]+)(?:\s|$)/;
  const KABUK_RE = /(?:^|\s)(?:ab-balon|ab-tut|ab-ust|ab-kulak|ab-boy|abg|kg-hud|od-kipm|abt-kart|abt-ip|ab-ic)(?:\s|$)/;   // gezinme kabuğu: halkaya girmez, dokunuşta «genel»
  const FORMUL_RE = /(?:^|\s)(?:katex-display|MathJax_Display|formul-kap)(?:\s|$)/, KATEX_RE = /(?:^|\s)(?:katex|MathJax)(?:\s|$)/, SEKILKAP_RE = /(?:^|\s)sekil-kap(?:\s|$)/;
  const KUTU_RE = /(?:^|[\s_-])(kutu|kart|card|adim|panel|uyari|ipucu|ozet|tanim|ornek|cozum|blok|box|callout|bilgi)(?:$|[\s_\d-])/i;
  const SATIR_ICI = new Set(['span', 'a', 'b', 'i', 'em', 'strong', 'small', 'code', 'kbd', 'label', 'mark', 'sub', 'sup', 'u', 's', 'abbr', 'time', 'cite', 'q', 'var', 'samp']);
  const KISIM_TURLER = ['paragraf', 'baslik', 'madde', 'kutu', 'formul', 'sekil', 'tablo'];
  const T_PARAGRAF = { tur: 'kisim.paragraf', soz: true }, T_BASLIK = { tur: 'kisim.baslik', soz: true }, T_MADDE = { tur: 'kisim.madde', soz: true };
  const T_KUTU = { tur: 'kisim.kutu', kutu: true }, T_FORMUL = { tur: 'kisim.formul', atom: true, sar: true }, T_SEKIL = { tur: 'kisim.sekil', atom: true, sar: true };
  const T_TABLO = { tur: 'kisim.tablo', sar: true }, T_GORSEL = { tur: 'kisim.sekil', atom: true, olc: true, sar: true };
  const T_PARCA = { tur: 'genel', atom: true }, T_YAZILI = { tur: 'genel', soz: true };
  const T_KISIM = { paragraf: T_PARAGRAF, baslik: T_BASLIK, madde: T_MADDE, kutu: T_KUTU, formul: T_FORMUL, sekil: T_SEKIL, tablo: T_TABLO };
  const sinifAl = (el) => { const c = el.className; return typeof c === 'string' ? c : (el.getAttribute('class') || ''); };
  function ciplak(el) { for (let n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.data.trim().length > 1) return true; return false; }
  const buyukMu = (r) => r.height > VH * 1.6 || r.width * r.height > VW * VH * 1.5;
  const kucukMu = (r) => (r.width <= 56 && r.height <= 56) || r.width * r.height < 2600;
  function sarmalEl(el) { for (let i = 0; i < 2; i++) { const a = el.parentElement; if (!a || a === d.body || !(a.tagName === 'DIV' || a.tagName === 'CENTER') || a.childElementCount !== 1 || ciplak(a) || a.hasAttribute('data-abkisim')) break; el = a; } return el; }
  function tani(c, tag, cn, metinIc) {
    const a = c.getAttribute('data-abkisim');
    if (a != null) return a === 'yok' ? T_PARCA : (T_KISIM[a] || T_KUTU);
    switch (tag) {
      case 'svg': return c.ownerSVGElement ? null : T_GORSEL;
      case 'img': case 'picture': return T_GORSEL;
      case 'figure': return T_SEKIL;
      case 'table': return T_TABLO;
      case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': return T_BASLIK;
      case 'li': return T_MADDE;
      case 'p': case 'blockquote': case 'pre': case 'dd': case 'dt': return T_PARAGRAF;
      case 'button': case 'input': case 'select': case 'textarea': case 'summary': case 'canvas': case 'video': case 'audio': case 'iframe': case 'object': case 'embed': return T_PARCA;
      case 'math': return T_PARCA;
      case 'mjx-container': return c.getAttribute('display') === 'true' ? T_FORMUL : T_PARCA;
      default: break;
    }
    if (cn) { if (FORMUL_RE.test(cn)) return T_FORMUL; if (KATEX_RE.test(cn)) return T_PARCA; if (SEKILKAP_RE.test(cn)) return T_SEKIL; }
    if (c.hasAttribute('data-tex')) return metinIc || SATIR_ICI.has(tag) ? T_PARCA : T_FORMUL;
    if (tag === 'a') { if (!metinIc && c.hasAttribute('href')) return T_PARCA; }
    else if (!metinIc && c.getAttribute('role') === 'button') return T_PARCA;
    if (tag === 'details' || tag === 'section' || tag === 'article' || tag === 'aside' || (cn && !SATIR_ICI.has(tag) && KUTU_RE.test(cn))) return T_KUTU;
    if (!metinIc && ciplak(c)) return (tag === 'div' || tag === 'center' || tag === 'address') ? T_PARAGRAF : T_YAZILI;
    return null;
  }
  const disinda = (r, g) => r.right < g.x || r.left > g.x + g.w || r.bottom < g.y || r.top > g.y + g.h;
  const gorunum = (pay) => ({ x: -pay, y: -pay, w: VW + 2 * pay, h: VH + 2 * pay });
  // Belgeyi bir kez yürür; yalnız aday olan öğeyi ölçer (okuma, araya yazma girmez). Görünümün dışındaki blok alt ağacıyla atlanır.
  function tara(kok, gor) {
    const S = [];
    const yuru = (ata, metinIc) => {
      for (let c = ata.firstElementChild; c; c = c.nextElementSibling) {
        const tag = c.localName; if (ATLA.has(tag)) continue;
        const cn = sinifAl(c);
        if (cn && (ARAYUZ_RE.test(cn) || KABUK_RE.test(cn))) continue;
        if (c.hasAttribute('data-ab-cark') || c.hidden) continue;
        const s = tani(c, tag, cn, metinIc);
        if (!s) { if (c.firstElementChild) yuru(c, metinIc); continue; }
        const el = s.sar ? sarmalEl(c) : c, r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) { if (!s.atom && c.firstElementChild && (typeof c.checkVisibility !== 'function' || c.checkVisibility())) yuru(c, metinIc); continue; }
        if (disinda(r, gor)) continue;                                              // görünümün dışı: alt ağaç da atlanır
        let tur = s.tur;
        if (s.olc) { if (r.width >= 40 && r.height >= 40) tur = 'kisim.sekil'; else if (r.width >= 12 && r.height >= 12) tur = 'genel'; else continue; }
        else if (r.width < 4 || r.height < 4) { if (!s.atom && c.firstElementChild) yuru(c, metinIc); continue; }
        if (s.kutu && buyukMu(r)) { if (c.firstElementChild) yuru(c, false); continue; }   // çok büyük kap aday olmaz, içine inilir
        S.push({ el, ic: c, tur, soz: !!s.soz, kucuk: kucukMu(r), satirIci: !!(metinIc && s.atom), r: kutuYap(r) });
        if (!s.atom && c.firstElementChild) yuru(c, s.soz ? true : (s.kutu ? false : metinIc));
      }
    };
    if (kok) yuru(kok, false);
    return S;
  }
  // tek öğe için aynı kurallar: gövdeden öğeye inen zincirde EN DERİN aday
  function bakAday(el) {
    const Z = []; for (let x = el; x && x.nodeType === 1 && x !== d.body && x !== H; x = x.parentElement) Z.push(x);
    let son = null, metinIc = false;
    for (let i = Z.length - 1; i >= 0; i--) {
      const c = Z[i], tag = c.localName; if (ATLA.has(tag)) break;
      const cn = sinifAl(c), s = tani(c, tag, cn, metinIc); if (!s) continue;
      const e2 = s.sar ? sarmalEl(c) : c, r = e2.getBoundingClientRect(); let tur = s.tur;
      if (s.olc) { if (r.width >= 40 && r.height >= 40) tur = 'kisim.sekil'; else if (r.width >= 12 && r.height >= 12) tur = 'genel'; else { if (s.atom) break; continue; } }
      else if (r.width < 4 || r.height < 4) { if (s.atom) break; continue; }
      if (s.kutu && buyukMu(r)) { metinIc = false; continue; }
      son = { el: e2, ic: c, tur, soz: !!s.soz, r: kutuYap(r) };
      if (s.atom) break;
      metinIc = s.soz ? true : (s.kutu ? false : metinIc);
    }
    if ((!son || son.el !== el) && (el.tagName === 'DIV' || el.tagName === 'CENTER')) {       // öğe, tek çocuklu sarmalayıcı olabilir (formül / tablo / şekil kabı)
      for (let x = el, i = 0; i < 2 && x.childElementCount === 1 && !ciplak(x); i++) {
        const ch = x.firstElementChild, s = tani(ch, ch.localName, sinifAl(ch), false);
        if (s && s.sar) {
          const e2 = sarmalEl(ch), r = e2.getBoundingClientRect(); let tur = s.tur;
          if (s.olc) tur = r.width >= 40 && r.height >= 40 ? 'kisim.sekil' : 'genel';
          if ((e2 === el || e2.contains(el)) && r.width >= 12 && r.height >= 12) son = { el: e2, ic: ch, tur, soz: false, r: kutuYap(r) };
          break;
        }
        if (s || !(ch.tagName === 'DIV' || ch.tagName === 'CENTER')) break;
        x = ch;
      }
    }
    const D = disAday(el);
    if (D && (!son || D.el === son.el ? (!son || onc(D.tur) >= onc(son.tur)) : son.el.contains(D.el))) son = D;
    return son;
  }
  // uydu türler (DOM öğesi türleri): öğeyi içeren en derin sonuç
  function disAday(el) {
    let en = null;
    TUR.forEach((T, id) => {
      if (T.yerlesik || typeof T.bul !== 'function') return;
      let L = null; try { const r = el.getBoundingClientRect(); L = T.bul(d, { x: r.left - 200, y: r.top - 200, w: r.width + 400, h: r.height + 400 }); } catch (e) { L = null; }
      if (!L) return;
      for (const x of L) {
        if (!x || x.nodeType !== 1 || !(x === el || x.contains(el))) continue;
        if (!en || (x !== en.el && en.el.contains(x)) || (x === en.el && (T.oncelik || 0) > onc(en.tur))) en = { el: x, tur: id, soz: T.isabet === 'sozcuk', r: kutuYap(x.getBoundingClientRect()) };
      }
    });
    return en;
  }
  // tanınmayan: en yakın anlamlı blok (çok küçük ya da boyutsuz öğeden yukarı çıkılır)
  function genelBul(el) {
    let x = el;
    for (let i = 0; x && x !== d.body && x !== H && i < 12; i++) { const r = x.getBoundingClientRect(); if (r.width >= 12 && r.height >= 12) break; if (!x.parentElement || x.parentElement === d.body) break; x = x.parentElement; }
    if (!x || x === H) x = d.body || H;
    return { el: x, tur: 'genel', soz: false, r: kutuYap(x.getBoundingClientRect()), yedek: true };
  }

  // ---- kimlik: içerik tabanlı (etiket ~ özet [~ sıra]); kısım olarak tanınanlarda AbKisim'in kimliği kullanılır ----
  function ilkMetin(el, n) { let s = ''; const w = d.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while (s.length < n * 3 && (t = w.nextNode())) s += t.data; return s.replace(/\s+/g, ' ').trim().slice(0, n); }
  function imza(el) {
    const tag = el.tagName.toLowerCase(); let m;
    if (tag === 'img') m = (el.getAttribute('src') || '').split(/[?#]/)[0].slice(-80) + '|' + (el.getAttribute('alt') || '');
    else if (tag === 'svg') m = (el.getAttribute('aria-label') || '') + '|' + (el.getAttribute('viewBox') || '') + '|' + el.childElementCount + '|' + ilkMetin(el, 80);
    else { m = ilkMetin(el, 160); if (!m) { const g = el.querySelector('img, svg'); if (g) m = imza(g); else m = (el.getAttribute('aria-label') || el.getAttribute('title') || el.id || sinifAl(el)); } }
    return tag + '~' + fnv(m || '');
  }
  function kimlikUret(el) {
    const ozel = el.getAttribute && el.getAttribute('data-abkisim-kim'); if (ozel) return '@' + ozel;
    if (el === d.body || el === H) return 'govde';
    const iz = imza(el), boy = (el.textContent || '').length, es = el.childElementCount; let n = 0;
    for (const x of d.getElementsByTagName(el.tagName)) { if (x === el) break; if (x.childElementCount !== es || (x.textContent || '').length !== boy) continue; if (imza(x) === iz) n++; }
    return iz + (n ? '~' + n : '');
  }
  const kisimVar = () => { const K = W.AbKisim; return !!(K && typeof K.bak === 'function'); };
  // kısım türü AbKisim ile uzlaştırılır: aynı öğeyi kısım sayıyorsa türü ve kimliği ondan; saymıyorsa «genel»
  function uzlas(k) {
    const kisimdi = k.tur.slice(0, 6) === 'kisim.';
    if (!kisimdi && k.tur !== 'genel') return k;
    let b = null; if (kisimVar()) { try { b = W.AbKisim.bak(k.ic || k.el); } catch (e) { b = null; } }
    if (b && b.el === k.el && b.tur && TUR.has('kisim.' + b.tur)) { k.tur = 'kisim.' + b.tur; k.kim = b.kim; }
    else if (kisimdi) { k.tur = 'genel'; k.kim = undefined; }
    return k;
  }
  function bak(el) {
    if (el && el.nodeType === 3) el = el.parentElement;
    if (!el || el.nodeType !== 1) el = d.body || H;
    let k = null; try { k = bakAday(el); } catch (e) { k = null; }
    if (!k) k = genelBul(el);
    k = uzlas({ el: k.el, ic: k.ic, tur: k.tur, kim: undefined });
    if (!TUR.has(k.tur)) k.tur = 'genel';
    return { el: k.el, tur: k.tur, kim: k.kim || kimlikUret(k.el) };
  }

  // ---- yerleşik türler ----
  const tembel = (o, ad, fn) => { Object.defineProperty(o, ad, { enumerable: true, configurable: true, get() { let v; try { v = fn(); } catch (e) { v = ''; } Object.defineProperty(o, ad, { value: v, enumerable: true, configurable: true, writable: true }); return v; } }); };
  const baslikAl = (el) => { let s = ''; try { s = ilkMetin(el, 80) || el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('title') || ''; } catch (e) { s = ''; } return String(s).slice(0, 80); };
  const ustBul = (el) => { const p = el && el.parentElement; if (!p || p === d.body || p === H) return null; let k = null; try { k = bakAday(p); } catch (e) { k = null; } return k && k.el !== el ? k.el : null; };
  const IK = {
    paragraf: '<path d="M5 7h14M5 12h14M5 17h9"/>', baslik: '<path d="M6 5v14M18 5v14M6 12h12"/>',
    madde: '<path d="M10 7h9M10 12h9M10 17h9"/><circle cx="5.5" cy="7" r="1.1"/><circle cx="5.5" cy="12" r="1.1"/><circle cx="5.5" cy="17" r="1.1"/>',
    kutu: '<rect x="4" y="5" width="16" height="14" rx="3"/>', formul: '<path d="M17 5H8l5 7-5 7h9"/>',
    sekil: '<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M4 16l5-5 4 4 3-3 4 4"/>', tablo: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14.5h16M10 5v14"/>',
    yazi: '<path d="M5 6h14M12 6v13M9 19h6"/>', genel: '<circle cx="12" cy="12" r="7.5"/>'
  };
  const KISIM_AD = { paragraf: 'Paragraf', baslik: 'Başlık', madde: 'Madde', kutu: 'Bölüm', formul: 'Formül', sekil: 'Şekil', tablo: 'Tablo' };
  const KISIM_SOZ = { paragraf: 1, baslik: 1, madde: 1 };
  const ksHedef = (o) => 'ks:' + sayfa() + '|' + o.kim;
  function kisimTurleriKur() {
    if (!kisimVar() || TUR.has('kisim.paragraf')) return;
    for (const t of KISIM_TURLER) {
      turEkle('kisim.' + t, {
        ad: KISIM_AD[t], simge: IK[t], oncelik: t === 'kutu' ? 30 : (t === 'formul' || t === 'sekil' || t === 'tablo') ? 45 : 40, yerlesik: true, isabet: KISIM_SOZ[t] ? 'sozcuk' : 'kutu', isaretTur: 'tik',
        bul: (kok, g) => tara(kok && kok.nodeType === 9 ? kok.body : (kok || d.body), g || gorunum(200)).filter((c) => c.tur === 'kisim.' + t).map((c) => c.el),
        kim: (el) => bak(el).kim,
        ust: ustBul, hedef: ksHedef, baslik: (o) => (o.el ? baslikAl(o.el) : '')
      });
    }
  }
  turEkle('yazi', {
    ad: 'Yazı', simge: IK.yazi, oncelik: 60, yerlesik: true, isabet: 'sozcuk', isaretTur: 'vurgu', bul: () => [],
    kim: (el) => kimlikUret(el), ust: (el) => el, hedef: (o) => 'yz:' + sayfa() + '|' + o.kim, baslik: (o) => String((o.veri && o.veri.metin) || '').slice(0, 80)
  });
  turEkle('genel', {
    ad: 'Öğe', simge: IK.genel, oncelik: 0, yerlesik: true, isabet: 'kutu', isaretTur: 'tik',
    bul: (kok, g) => tara(kok && kok.nodeType === 9 ? kok.body : (kok || d.body), g || gorunum(200)).filter((c) => c.tur === 'genel').map((c) => c.el),
    kim: (el) => kimlikUret(el), ust: ustBul, hedef: ksHedef, baslik: (o) => (o.el ? baslikAl(o.el) : '')
  });
  kisimTurleriKur();
  d.addEventListener('abkisim-hazir', kisimTurleriKur);

  // =====================================================================================================================
  // ADAY TOPLAMA (basışta bir kez)
  // =====================================================================================================================
  function topla(gor) {
    const t0 = simdi(); gor = gor || gorunum(200);
    kisimTurleriKur();
    const S = d.body ? tara(d.body, gor) : [], M = new Map();
    for (const c of S) if (!M.has(c.el)) M.set(c.el, c);
    let dis = false;
    TUR.forEach((T, id) => {
      if (T.yerlesik || typeof T.bul !== 'function') return;
      let L = null; try { L = T.bul(d, gor); } catch (e) { L = null; }
      if (!L) return;
      for (const el of L) {
        if (!el || el.nodeType !== 1) continue;
        const v = M.get(el);
        if (v) { if ((T.oncelik || 0) >= onc(v.tur)) { v.tur = id; v.soz = T.isabet === 'sozcuk'; } continue; }
        const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || disinda(r, gor)) continue;
        const c = { el, tur: id, soz: T.isabet === 'sozcuk', kucuk: kucukMu(r), satirIci: false, r: kutuYap(r) }; S.push(c); M.set(el, c); dis = true;
      }
    });
    if (dis) S.sort((a, b) => (a.el === b.el ? 0 : (a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1)));
    const kisimYok = !kisimVar();
    for (let i = 0; i < S.length; i++) { S[i].i = i; S[i].cocuk = null; if (kisimYok && S[i].tur.slice(0, 6) === 'kisim.') S[i].tur = 'genel'; }
    for (const c of S) {
      let u = -1; const T = TUR.get(c.tur);
      if (T && !T.yerlesik && typeof T.ust === 'function') { try { const x = T.ust(c.el), v = x && M.get(x); if (v && v !== c) u = v.i; } catch (e) { u = -1; } }
      if (u < 0) for (let p = c.el.parentElement, k = 0; p && k < 64; p = p.parentElement, k++) { const v = M.get(p); if (v && v !== c) { u = v.i; break; } }
      c.ust = u; if (u >= 0) (S[u].cocuk || (S[u].cocuk = [])).push(c.i);
    }
    OLC.aday = S.length; OLC.toplama_ms = Math.round((simdi() - t0) * 10) / 10;
    return { S, M, gor };
  }

  // =====================================================================================================================
  // GÖRÜNÜRLÜK: taşma kırpması (yalnız okuma) · gizli öğe · üstü örtülü öğe
  // =====================================================================================================================
  function kirpKutu(el, r, memo) {
    let x1 = r.x, y1 = r.y, x2 = r.x + r.w, y2 = r.y + r.h;
    for (let p = el.parentElement, k = 0; p && p !== d.body && p !== H && k < 48; p = p.parentElement, k++) {   // gövdenin taşması görünüme aktarılır: kırpmaz
      let c = memo.get(p);
      if (c === undefined) {
        c = null;
        try { const cs = getComputedStyle(p), ox = cs.overflowX !== 'visible', oy = cs.overflowY !== 'visible'; if (ox || oy) { const q = p.getBoundingClientRect(); c = { x1: ox ? q.left : -Infinity, x2: ox ? q.right : Infinity, y1: oy ? q.top : -Infinity, y2: oy ? q.bottom : Infinity }; } } catch (e) { c = null; }
        memo.set(p, c);
      }
      if (c) { if (c.x1 > x1) x1 = c.x1; if (c.x2 < x2) x2 = c.x2; if (c.y1 > y1) y1 = c.y1; if (c.y2 < y2) y2 = c.y2; }
    }
    return x2 - x1 < 2 || y2 - y1 < 2 ? null : { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  const gizliMi = (el) => { try { return typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true }); } catch (e) { return false; } };
  const arayuzMu = (el) => { const cn = sinifAl(el); return !!(cn && ARAYUZ_RE.test(cn)) || !!(el.closest && el.closest(ARAYUZ)); };
  const kabukMu = (el) => { for (let x = el, i = 0; x && x !== d.body && i < 8; x = x.parentElement, i++) { const cn = sinifAl(x); if (cn && KABUK_RE.test(cn)) return true; } return false; };
  function altEl(x, y, kabukAtla) {
    let L = []; try { L = d.elementsFromPoint(x, y) || []; } catch (e) { L = []; }
    for (const el of L) { if (arayuzMu(el)) continue; if (kabukAtla && kabukMu(el)) continue; return el; }
    return null;
  }
  function ortuluMu(el, r) {
    const x1 = Math.max(1, r.x), y1 = Math.max(1, r.y), x2 = Math.min(VW - 1, r.x + r.w), y2 = Math.min(VH - 1, r.y + r.h);
    if (x2 <= x1 || y2 <= y1) return false;
    for (const k of [[0.5, 0.5], [0.22, 0.3], [0.78, 0.7], [0.5, 0.12]]) {
      const t = altEl(x1 + (x2 - x1) * k[0], y1 + (y2 - y1) * k[1], true);
      if (!t || t === el || el.contains(t) || t.contains(el)) return false;
    }
    return true;
  }

  // =====================================================================================================================
  // SÖZCÜK İNCELTME: TreeWalker + Range kutuları → halkada kalan ardışık sözcükler tek Range
  // =====================================================================================================================
  const SOZ_DISI = new Set(['script', 'style', 'svg', 'math', 'mjx-container', 'template', 'noscript', 'canvas', 'button', 'select', 'textarea']);
  function sozcukSec(c, P, pb, kapali, M) {
    const el = c.el, L = [], rg = d.createRange(), vr = c.vr || c.r;
    const tw = d.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode(n) {
      if (n.nodeType === 3) return 1;
      if (n === el) return 3;
      if (SOZ_DISI.has(n.localName) || M.has(n)) return 2;
      const cn = sinifAl(n); if (cn && (KATEX_RE.test(cn) || ARAYUZ_RE.test(cn))) return 2;
      return n.getAttribute('aria-hidden') === 'true' ? 2 : 3;
    } });
    const re = /\S+/g;
    for (let n; (n = tw.nextNode()) && L.length < SOZ_SINIR;) {
      if (n.nodeType !== 3) continue;
      const t = n.data; re.lastIndex = 0;
      for (let m; (m = re.exec(t)) && L.length < SOZ_SINIR;) {
        rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        const q = rg.getBoundingClientRect(); if (q.width < 1 || q.height < 1) continue;
        L.push({ n, s: m.index, e: m.index + m[0].length, x: q.left, y: q.top, w: q.width, h: q.height });
      }
    }
    if (!L.length) return null;
    let ilk = -1, son = -1, gorunen = 0;
    for (let i = 0; i < L.length; i++) {
      const w = L[i], cx = w.x + w.w / 2, cy = w.y + w.h / 2;
      if (cx < vr.x || cx > vr.x + vr.w || cy < vr.y || cy > vr.y + vr.h) continue;          // taşmayla kırpılmış sözcük
      gorunen++;
      const ic = kapali ? (cx >= pb.x1 && cx <= pb.x2 && cy >= pb.y1 && cy <= pb.y2 && icte(cx, cy, P)) : deger({ x: w.x, y: w.y - 2, w: w.w, h: w.h + 4 }, P, false);
      if (ic) { if (ilk < 0) ilk = i; son = i; }
    }
    if (ilk < 0) return null;
    const say = son - ilk + 1;
    if (gorunen && say >= gorunen * 0.9 && gorunen >= 2) return 'tam';                         // neredeyse tamamı: bloğun kendisi
    const a = d.createRange(); a.setStart(L[ilk].n, L[ilk].s); a.setEnd(L[son].n, L[son].e);
    return yaziOge(el, a, say);
  }
  // aralıktaki yazının satır kutuları: öğe kutusu değil, yazının ekranda GÖRÜNEN yeri (km4: kapalı kutunun içi, «…» ile kesilen satır sonu gelmez;
  // tarayıcı seçiminde düğme yazısı da boyanmaz)
  const TUM_ALAN = { x1: -1e6, y1: -1e6, x2: 1e6, y2: 1e6 }, GOR = { checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true };
  function kirpan(e, kok, M, dogal) {           // e'yi köke kadar kırpan kutuların kesişimi · false = leke buraya binmez
    if (!e || !kok.contains(e)) return TUM_ALAN;
    let K = M.get(e); if (K !== undefined) return K;
    K = e === kok ? TUM_ALAN : kirpan(e.parentElement, kok, M, dogal);
    if (K && dogal && e !== kok && (/^(button|select)$/i.test(e.localName) || e.getAttribute('role') === 'button')) K = false;
    if (K) { const c = getComputedStyle(e); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const r = e.getBoundingClientRect(); K = { x1: Math.max(K.x1, r.left), y1: Math.max(K.y1, r.top), x2: Math.min(K.x2, r.right), y2: Math.min(K.y2, r.bottom) }; } }
    M.set(e, K); return K;
  }
  function satirKutu(a, sinir) {                // sinir: bundan çok yazı düğümü varsa null (dev seçim: çağıran kendi yoluna döner)
    const kok = a.commonAncestorContainer; if (!kok || kok.nodeType === 3) return a.getClientRects();
    const Q = [], M = new Map(), V = new Map(), kap = kok.nodeType === 1 ? kok : H; let gizli = false;
    const ekle = (q, K) => { const x1 = Math.max(q.left, K.x1), y1 = Math.max(q.top, K.y1), x2 = Math.min(q.right, K.x2), y2 = Math.min(q.bottom, K.y2); if (x2 - x1 >= 1 && y2 - y1 >= 1) Q.push({ left: x1, top: y1, right: x2, bottom: y2, width: x2 - x1, height: y2 - y1 }); };
    const yer = (e) => {                        // öğedeki yazının görünen alanı ya da false
      let K = V.get(e); if (K !== undefined) return K;
      try { K = (!e.checkVisibility || e.checkVisibility(GOR)) && !(sinir && getComputedStyle(e).userSelect === 'none') && kirpan(e, kap, M, !!sinir); } catch (x) { K = TUM_ALAN; }
      V.set(e, K); if (!K) gizli = true; return K;
    };
    const formul = (n, K) => {                  // formül: üs / payda ayrı ayrı değil, parça başına tek kutu (yarısı seçiliyse seçilen genişlik)
      const f = d.createRange(); f.selectNode(n); const tam = a.compareBoundaryPoints(0, f) <= 0 && a.compareBoundaryPoints(2, f) >= 0;
      for (const b of n.children) {
        if (!b.classList.contains('base') || !a.intersectsNode(b)) continue; const k = b.getBoundingClientRect(); if (tam) { ekle(k, K); continue; }
        let x1 = 1e6, x2 = -1e6, t; const g = d.createTreeWalker(b, 4);
        while ((t = g.nextNode())) { if (!a.intersectsNode(t)) continue; f.setStart(t, t === a.startContainer ? a.startOffset : 0); f.setEnd(t, t === a.endContainer ? a.endOffset : t.length); const q = f.getBoundingClientRect(); if (q.width) { x1 = Math.min(x1, q.left); x2 = Math.max(x2, q.right); } }
        if (x2 > x1) ekle({ left: x1, right: x2, top: k.top, bottom: k.bottom }, K);
      }
    };
    const w = d.createTreeWalker(kok, 5, { acceptNode: (n) => {
      if (!a.intersectsNode(n)) return 2;
      if (n.nodeType === 3) return n.data.trim() ? 1 : 2;
      if (/^(script|style|template|noscript)$/i.test(n.localName) || (n.classList && n.classList.contains('katex-mathml'))) return 2;
      if (n.classList && n.classList.contains('katex-html')) { const K = yer(n); if (K) formul(n, K); return 2; }
      if (!/^(img|svg|canvas|video)$/i.test(n.localName)) return 3;
      return sinir && n.localName !== 'img' && n.getBoundingClientRect().height > 48 ? 3 : 1;     // tarayıcı seçiminde büyük şekil boyanmaz (yalnız içindeki yazı)
    } });
    const r = d.createRange(); let n, say = 0;
    while ((n = w.nextNode())) {
      if (++say > (sinir || 700)) return sinir ? null : a.getClientRects();
      const K = yer(n.nodeType === 1 ? n : n.parentElement); if (!K) continue;
      if (n.nodeType === 1) { ekle(n.getBoundingClientRect(), K); continue; }
      r.setStart(n, n === a.startContainer ? a.startOffset : 0); r.setEnd(n, n === a.endContainer ? a.endOffset : n.length);
      for (const q of r.getClientRects()) ekle(q, K);
    }
    return Q.length || gizli ? Q : a.getClientRects();
  }
  function satirlar(a, sinir) {
    const S = []; let Q = []; try { Q = satirKutu(a, sinir) || []; } catch (e) { Q = []; }
    for (const q of Q) {
      if (q.width < 1 || q.height < 1) continue;
      let s = null;
      for (let i = S.length - 1; i >= 0 && i > S.length - 6 && !s; i--) { const z = S[i], u = Math.min(z.y + z.h, q.bottom) - Math.max(z.y, q.top); if (u > Math.min(z.h, q.height) * 0.5 && q.left <= z.x + z.w + Math.max(14, z.h * 0.8) && q.right >= z.x - Math.max(14, z.h * 0.8)) s = z; }
      if (s) { const x2 = Math.max(s.x + s.w, q.right), y2 = Math.max(s.y + s.h, q.bottom); s.x = Math.min(s.x, q.left); s.y = Math.min(s.y, q.top); s.w = x2 - s.x; s.h = y2 - s.y; }
      else S.push({ x: q.left, y: q.top, w: q.width, h: q.height });
    }
    return S;
  }
  function yaziOge(el, a, say) {
    const metin = String(a.toString()).replace(/\s+/g, ' ').trim().slice(0, 400);
    if (!say) say = metin ? metin.split(' ').length : 0;
    const o = { tur: 'yazi', el, aralik: a, kutu: kutuYap(a.getBoundingClientRect()), veri: { sozcuk: say, metin, satir: satirlar(a) } };
    tembel(o, 'kim', () => bak(el).kim + '|y' + fnv(metin));
    tembel(o, 'hedef', () => TUR.get('yazi').hedef(o));
    o.baslik = metin.slice(0, 80);
    return o;
  }

  // =====================================================================================================================
  // SEÇİM MODELİ
  // =====================================================================================================================
  function ogeYap(c) {                 // c: {el, tur}  → Oge (kısım türü AbKisim ile uzlaştırılır)
    const k = uzlas({ el: c.el, ic: c.ic, tur: c.tur, kim: undefined });
    if (!TUR.has(k.tur)) k.tur = 'genel';
    const o = { tur: k.tur, el: k.el, kutu: kutuYap(k.el.getBoundingClientRect()) };
    const T = TUR.get(k.tur);
    if (k.kim) o.kim = k.kim; else tembel(o, 'kim', () => (T && typeof T.kim === 'function' ? T.kim(k.el) : kimlikUret(k.el)));
    tembel(o, 'hedef', () => (T && typeof T.hedef === 'function' ? T.hedef(o) : ksHedef(o)));
    tembel(o, 'baslik', () => String((T && typeof T.baslik === 'function' ? T.baslik(o) : baslikAl(k.el)) || '').slice(0, 80));
    return o;
  }
  function ogeDuzelt(x) {              // dışarıdan gelen öğe (Element | Oge benzeri) → Oge
    if (!x) return null;
    if (x.nodeType === 1) return ogeYap(bakHam(x));
    if (typeof x !== 'object') return null;
    if (x.aralik && x.el && !x.tur) return yaziOge(x.el, x.aralik, 0);
    if (x.el && x.el.nodeType === 1 && (!x.tur || !TUR.has(x.tur))) return ogeYap(bakHam(x.el));
    const o = x; const T = TUR.get(o.tur);
    if (!o.kutu) { try { o.kutu = o.aralik ? kutuYap(o.aralik.getBoundingClientRect()) : o.el ? kutuYap(o.el.getBoundingClientRect()) : { x: 0, y: 0, w: 0, h: 0 }; } catch (e) { o.kutu = { x: 0, y: 0, w: 0, h: 0 }; } }
    if (o.kim == null && !Object.getOwnPropertyDescriptor(o, 'kim')) tembel(o, 'kim', () => (o.el && T && typeof T.kim === 'function' ? T.kim(o.el) : o.el ? kimlikUret(o.el) : ''));
    if (o.hedef == null && !Object.getOwnPropertyDescriptor(o, 'hedef') && T && typeof T.hedef === 'function') tembel(o, 'hedef', () => T.hedef(o));
    if (o.baslik == null && !Object.getOwnPropertyDescriptor(o, 'baslik') && T && typeof T.baslik === 'function') tembel(o, 'baslik', () => String(T.baslik(o) || '').slice(0, 80));
    return o;
  }
  function bakHam(el) { let k = null; try { k = bakAday(el); } catch (e) { k = null; } return k || genelBul(el); }
  const ayni = (a, b) => {
    if (a.aralik || b.aralik) return !!(a.aralik && b.aralik) && a.el === b.el && ((a.veri && a.veri.metin) === (b.veri && b.veri.metin));
    if (a.el && b.el) return a.el === b.el;
    return a.tur === b.tur && a.kim === b.kim;
  };
  function olcekBul(L, kutu) {
    let k = null;
    for (const o of L) {
      const T = TUR.get(o.tur); let s;
      if (o.tur === 'yazi') s = o.veri && o.veri.sozcuk > 4 ? 'cumle' : 'sozcuk';
      else if (T && T.olcek) s = typeof T.olcek === 'function' ? T.olcek(o) : T.olcek;
      else s = o.tur === 'kisim.kutu' ? 'bolum' : 'blok';
      k = k === null ? s : (k === s ? k : 'karisik');
    }
    if (k !== 'sozcuk' && k !== 'cumle' && kutu.w * kutu.h > 0.8 * VW * VH) return 'sayfa';
    return k || 'blok';
  }
  function modelKur(L, giris) {
    const say = Object.create(null); for (const o of L) say[o.tur] = (say[o.tur] || 0) + 1;
    const turler = Object.keys(say).sort((a, b) => say[b] - say[a] || onc(b) - onc(a));
    const k = birlesik(L.map((o) => o.kutu)), kutu = { x: k.x, y: k.y, w: k.w, h: k.h, sx: SX, sy: SY };
    return { ogeler: L, sayi: L.length, turler, turSayilari: Object.assign({}, say), baskin: turler[0], olcek: olcekBul(L, kutu), kutu, giris: giris || 'program', surum: ++SURUM_NO };
  }
  // yeni öğelerle seçimi kurar: ekle + tek → aç / kapa (Shift + tık) · ekle → birleşim · yoksa yerine geçer
  let GEZ = false;                     // ok tuşuyla gezme sürerken true (tus)
  function secKur(yeni, giris, ekle, tek, ek) {
    let L = yeni.filter(Boolean);
    { const T = []; for (const o of L) if (!T.some((x) => ayni(x, o))) T.push(o); L = T; }
    if (ekle && SEC) {
      const E = SEC.ogeler.slice();
      for (const o of L) { const i = E.findIndex((x) => ayni(x, o)); if (i >= 0) { if (tek) E.splice(i, 1); } else E.push(o); }
      L = E;
    }
    if (!L.length) { temizle('bos'); return null; }
    SEC = modelKur(L, giris); KIRLI = false; cizIste();
    const t = simdi(); olay('secim', Object.assign({ b: SEC }, GEZ ? { gez: true } : null, ek || {}));
    if (G_SON.t) { OLC.birakis_ms = Math.round((t - G_SON.t) * 10) / 10; OLC.menu_ms = Math.round((simdi() - G_SON.t) * 10) / 10; G_SON.t = 0; }
    return SEC;
  }
  const G_SON = { t: 0 };
  function secim() {
    if (!SEC) return null;
    if (SEC.ogeler.some((o) => o.el && !o.el.isConnected)) { const L = SEC.ogeler.filter((o) => !o.el || o.el.isConnected); if (!L.length) { temizle('icerik'); return null; } SEC = modelKur(L, SEC.giris); KIRLI = true; }
    if (KIRLI || SEC.kutu.sx !== (W.scrollX || W.pageXOffset || 0) || SEC.kutu.sy !== (W.scrollY || W.pageYOffset || 0)) olcSecim();
    return SEC;
  }
  function olcSecim() {                // seçilenlerin kutularını yeniden ölçer (gezinme / yeniden boyutlanma sonrası)
    if (!SEC) return;
    const sx = W.scrollX || W.pageXOffset || 0, sy = W.scrollY || W.pageYOffset || 0, dx = SEC.kutu.sx - sx, dy = SEC.kutu.sy - sy;
    SX = sx; SY = sy;
    for (const o of SEC.ogeler) {
      try {
        if (o.aralik) { o.kutu = kutuYap(o.aralik.getBoundingClientRect()); if (o.veri) o.veri.satir = satirlar(o.aralik); }
        else if (o.el) { if (o.el.isConnected) o.kutu = kutuYap(o.el.getBoundingClientRect()); }
        else { const T = TUR.get(o.tur); const k = T && typeof T.kutu === 'function' ? T.kutu(o) : null; if (k) o.kutu = { x: k.x, y: k.y, w: k.w, h: k.h }; else if (o.kutu) o.kutu = { x: o.kutu.x + dx, y: o.kutu.y + dy, w: o.kutu.w, h: o.kutu.h }; }
      } catch (e) { /* yok */ }
    }
    const k = birlesik(SEC.ogeler.map((o) => o.kutu)); SEC.kutu = { x: k.x, y: k.y, w: k.w, h: k.h, sx, sy }; KIRLI = false;
  }
  function temizle(neden) {
    GECMIS = []; KOSE = null; if (neden !== 'bos') IZ = null;
    if (!SEC) { cizIste(); return; }
    SEC = null; KIRLI = false; cizIste();
    olay('temiz', { neden: typeof neden === 'string' ? neden : 'program' });
  }
  function bosBildir(neden, onceVardi) { olay('bos', { neden, onceVardi: !!onceVardi }); if (G_SON.t) { OLC.birakis_ms = OLC.menu_ms = Math.round((simdi() - G_SON.t) * 10) / 10; G_SON.t = 0; } }

  // ---- tek dokunuş ----
  function noktaCoz(x, y) {
    const oz = ozelNokta(x, y); if (oz) return oz;
    const t = altEl(x, y, false); if (!t || t === d.body || t === H) return null;
    const k = bakHam(t);
    if (k.yedek) { const r = k.r; if (k.el === d.body || k.el === H || r.w * r.h > 0.5 * VW * VH) return null; }   // boş alan: büyük yapısal kap
    return ogeYap(k);
  }
  function ozelNokta(x, y) {
    const L = []; TUR.forEach((T) => { if (typeof T.nokta === 'function') L.push(T); }); L.sort((a, b) => (b.oncelik || 0) - (a.oncelik || 0));
    for (const T of L) { let o = null; try { o = T.nokta(x, y); } catch (e) { o = null; } if (o) { if (!o.tur) o.tur = T.id; return ogeDuzelt(o); } }
    return null;
  }
  function secNokta(x, y, s) {
    s = s || {}; olcuAl(); const vardi = !!SEC;
    const o = noktaCoz(+x, +y);
    if (!o) { if (!s.ekle) temizle('bos'); bosBildir('nokta', vardi); return null; }
    GECMIS = [];
    return secKur([o], s.giris || 'program', !!s.ekle, true);
  }

  // ---- halka / çizgi / kutu ----
  function yolCoz(P, A, kural) {
    const n = P.length, pb = sinirKutu(P), boy = yolBoyu(P), ucAra = Math.hypot(P[n - 1][0] - P[0][0], P[n - 1][1] - P[0][1]);
    const kapali = !(boy > 0 && ucAra / boy > 0.85);                      // neredeyse düz çizgi = «üstünü çiz» (yalnız değenler)
    if (!kapali) kural = 'degen';
    const S = A.S, memo = new Map(), dok = [];
    for (const c of S) {
      c.d = false; c.o = 0; c.vr = null; c.kismi = false;
      const r = c.r; if (r.x > pb.x2 || r.x + r.w < pb.x1 || r.y > pb.y2 || r.y + r.h < pb.y1) continue;      // kutu ön elemesi
      const vr = kirpKutu(c.el, r, memo); if (!vr || !deger(vr, P, kapali) || gizliMi(c.el)) continue;
      c.d = true; c.vr = vr; c.o = kapali ? oran(vr, P, pb) : 0; dok.push(c);
    }
    OLC.dokunan = dok.length;
    const sozAcik = S.length <= ADAY_SOZSUZ; let sozBlok = 0; const t0 = simdi();
    const tamIcinde = (c) => c.r.x >= A.gor.x && c.r.y >= A.gor.y && c.r.x + c.r.w <= A.gor.x + A.gor.w && c.r.y + c.r.h <= A.gor.y + A.gor.h;
    const coz = (c) => {
      if (!c.d) return [];
      if (kapali && c.o >= AY.esik) return [c];                           // çoğu içinde: en büyük kazanır
      const K = (c.cocuk || []).map((i) => S[i]);
      let R = [], tam = 0;
      for (const k of K) { const r = coz(k); if (r.length === 1 && r[0] === k) tam++; R = R.concat(r); }
      if (kapali && K.length >= 2 && tam / K.length >= AY.esik && c.o >= ESIK_YARI && tamIcinde(c)) return [c];   // «yalap şap»: çocukların çoğu → kapsayıcı
      if (c.soz && !c.kucuk && kural !== 'degen' || (c.soz && !kapali)) {
        if (sozAcik && sozBlok < SOZ_BLOK) {
          sozBlok++; let y = null; try { y = sozcukSec(c, P, pb, kapali, A.M); } catch (e) { y = null; }
          if (y === 'tam') return [c];
          if (y) return [y].concat(R.filter((x) => !x.satirIci));
        } else if (c.o >= ESIK_YEDEK) return [c];
        if (R.length) return R;
        c.kismi = true; return [];
      }
      if (R.length) return R;
      if (c.kucuk || kural === 'degen') return [c];                       // küçük nesne / «değmesi yeter»
      c.kismi = true; return [];
    };
    let R = [];
    for (const c of dok) if (c.ust < 0 || !S[c.ust].d) R = R.concat(coz(c));
    OLC.soz_blok = sozBlok; OLC.soz_ms = Math.round((simdi() - t0) * 10) / 10;
    if (!R.length && kapali) { let en = null; for (const c of dok) if (c.kismi && c.o >= ESIK_YEDEK && (!en || c.o > en.o)) en = c; if (en) R = [en]; }
    // öğeye çevir + üstü örtülü olanı ele
    let L = [];
    for (const x of R) {
      const el = x.el, r = x.aralik ? x.kutu : (x.vr || x.r);
      if (L.length < 40 && el && ortuluMu(el, r)) continue;
      L.push(x.aralik ? x : ogeYap(x));
    }
    // DOM dışı türler (çizgi, vurgu, not)
    const kutu = { x: pb.x1, y: pb.y1, w: pb.x2 - pb.x1, h: pb.y2 - pb.y1 };
    TUR.forEach((T) => {
      if (typeof T.halka !== 'function') return;
      let Q = null; try { Q = T.halka(P, kutu, kural); } catch (e) { Q = null; }
      if (Q && Q.length) for (const o of Q) { if (o && !o.tur) o.tur = T.id; const z = ogeDuzelt(o); if (z) L.push(z); }
    });
    return L;
  }
  function secYol(P, s) {
    s = s || {}; olcuAl();
    const Q = []; if (P && P.length) for (const p of P) { if (p && isFinite(p[0]) && isFinite(p[1])) Q.push([+p[0], +p[1]]); }
    const vardi = !!SEC;
    if (Q.length < 3) { if (Q.length) return secNokta(Q[0][0], Q[0][1], s); bosBildir('halka', vardi); return null; }
    const A = s._aday || topla();
    const L = yolCoz(seyrelt(Q, 220), A, s.kural === 'degen' || s.kural === 'cogu' ? s.kural : AY.kural);
    if (!L.length) { if (!s.ekle) temizle('bos'); bosBildir('halka', vardi); return null; }
    GECMIS = [];
    return secKur(L, s.giris || 'program', !!s.ekle, false);
  }
  function sec(ogeler, s) {
    s = s || {}; olcuAl();
    const L = (Array.isArray(ogeler) ? ogeler : ogeler ? [ogeler] : []).map(ogeDuzelt).filter(Boolean);
    if (!L.length) { temizle('program'); return null; }
    GECMIS = [];
    return secKur(L, s.giris || 'program', !!s.ekle, false, s.menu ? { menu: true } : null);
  }
  function genislet() {
    const b = secim(); if (!b) return null;
    let ust = null;
    if (b.sayi === 1) {
      const o = b.ogeler[0], T = TUR.get(o.tur);
      if (o.aralik) ust = o.el;
      else if (o.el) { if (T && typeof T.ust === 'function') { try { ust = T.ust(o.el); } catch (e) { ust = null; } } if (!ust) ust = ustBul(o.el); }
    } else {
      let a = null;
      for (const o of b.ogeler) { if (!o.el) continue; if (!a) a = o.el.parentElement; else while (a && !a.contains(o.el)) a = a.parentElement; }
      if (a && a !== d.body && a !== H) { const k = bakHam(a); if (!k.yedek) ust = k.el; else ust = ustBul(a); }
    }
    if (!ust || ust === d.body || ust === H) return b;
    const onceki = b.ogeler.slice(), yigin = GECMIS.concat([onceki]);
    const ku = bakHam(ust), y = secKur([ogeYap(ku.el === ust ? ku : { el: ust, tur: 'genel' })], b.giris, false, false);
    GECMIS = yigin.slice(-12);
    return y;
  }
  function icineIn() {                 // ↓ : genişletmeden geri, yoksa ilk alt aday
    const b = secim(); if (!b) return null;
    if (GECMIS.length) { const L = GECMIS[GECMIS.length - 1].filter((o) => !o.el || o.el.isConnected), kalan = GECMIS.slice(0, -1); if (L.length) { const y = secKur(L, 'klavye', false, false); GECMIS = kalan; return y; } GECMIS = kalan; }
    if (b.sayi !== 1 || !b.ogeler[0].el || b.ogeler[0].aralik) return b;
    const el = b.ogeler[0].el, A = topla(gorunum(VH));
    const c = A.S.find((x) => x.el !== el && el.contains(x.el));
    return c ? secKur([ogeYap(c)], 'klavye', false, false) : b;
  }
  function daralt(turId) {
    const b = secim(); if (!b) return null;
    const L = b.ogeler.filter((o) => o.tur === turId);
    if (!L.length || L.length === b.sayi) return b;
    return secKur(L, b.giris, false, false);
  }
  function yanaGec(yon) {              // ← → : belge sırasındaki önceki / sonraki aday
    olcuAl();
    const A = topla(gorunum(VH)), S = A.S; if (!S.length) return null;
    const b = secim(), su = b && b.sayi >= 1 && b.ogeler[b.sayi - 1].el ? b.ogeler[b.sayi - 1].el : null;
    let c = null;
    if (!su) { c = S.find((x) => x.r.y >= 0 && x.r.y < VH && x.ust < 0) || S.find((x) => x.r.y + x.r.h > 0 && x.r.y < VH) || S[0]; }
    else if (yon > 0) c = S.find((x) => x.el !== su && !su.contains(x.el) && !x.el.contains(su) && (su.compareDocumentPosition(x.el) & 4));
    else {
      for (let i = S.length - 1; i >= 0; i--) { const x = S[i]; if (x.el !== su && !su.contains(x.el) && !x.el.contains(su) && (su.compareDocumentPosition(x.el) & 2)) { c = x; break; } }
      while (c && c.ust >= 0 && !S[c.ust].el.contains(su)) c = S[c.ust];
    }
    if (!c) return b;
    GECMIS = [];
    try { c.el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* yok */ }
    return secKur([ogeYap(c)], 'klavye', false, false);
  }

  // =====================================================================================================================
  // YÜZEY + TUVAL
  // =====================================================================================================================
  function stil() {
    if (d.getElementById('abkm-stil')) return;
    const st = d.createElement('style'); st.id = 'abkm-stil';
    st.textContent = '.abkm-yuzey{position:fixed;inset:0;z-index:2147482003;margin:0;padding:0;border:0;background:transparent;cursor:crosshair;touch-action:pinch-zoom;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:0}' +
      '.abkm-yuzey[data-p=gez]{touch-action:pan-x pan-y pinch-zoom}.abkm-yuzey[hidden],.abkm-tuval[hidden]{display:none!important}' +
      '.abkm-tuval{position:fixed;left:0;top:0;z-index:2147482003;margin:0;padding:0;border:0;background:transparent;pointer-events:none}' +
      'html.abkm-dogal ::selection{background:transparent!important}@media print{.abkm-tuval{display:none!important}}';
    (d.head || H).appendChild(st);
  }
  function olcuAl() { VW = W.innerWidth || H.clientWidth || 0; VH = W.innerHeight || H.clientHeight || 0; }
  function tuvalKur() {
    if (TV) return; stil();
    TV = d.createElement('canvas'); TV.className = 'abkm-tuval abi-ui'; TV.setAttribute('aria-hidden', 'true'); TV.setAttribute('data-abkisim', 'yok'); TV.setAttribute('data-abmenu', 'yok'); TV.hidden = true;
    (d.body || H).appendChild(TV); CX = TV.getContext('2d'); boyutla();
  }
  function boyutla() {
    olcuAl(); if (!TV) return;
    DPR = Math.min(2, W.devicePixelRatio || 1);
    TV.width = Math.max(1, Math.round(VW * DPR)); TV.height = Math.max(1, Math.round(VH * DPR)); TV.style.width = VW + 'px'; TV.style.height = VH + 'px';
  }
  function yuzeyKur() {
    if (YZ) return; stil(); tuvalKur();
    YZ = d.createElement('div'); YZ.className = 'abkm-yuzey abi-ui'; YZ.setAttribute('data-abkisim', 'yok'); YZ.setAttribute('data-abmenu', 'yok');
    YZ.setAttribute('role', 'application'); YZ.setAttribute('aria-label', 'Kement: seçmek için dokun ya da çevresini çiz'); YZ.hidden = true;
    (d.body || H).insertBefore(YZ, TV);
    YZ.addEventListener('pointerdown', bas);
    YZ.addEventListener('pointermove', tasi);
    YZ.addEventListener('pointerup', birak);
    YZ.addEventListener('pointercancel', iptalOlay);
    YZ.addEventListener('lostpointercapture', (e) => { if (G && G.id === e.pointerId && !G.bitti) iptal(); });
    YZ.addEventListener('contextmenu', sagTik);
    YZ.addEventListener('wheel', teker, { passive: false });
    YZ.addEventListener('touchstart', dokunKoru, { passive: false });
    YZ.addEventListener('touchmove', dokunKoru, { passive: false });
    for (const t of ['mousedown', 'click', 'dblclick', 'auxclick', 'selectstart', 'dragstart']) YZ.addEventListener(t, (e) => { e.preventDefault(); });
  }
  const cizIste = () => { if (!cizIst) cizIst = requestAnimationFrame(ciz); };
  const RENK = '#98989f'; // Apple sistem grisi: keskin mavi yerine hafif aydınlatılmış, flu gri seçim
  // ---- görünüm (km3): keskin mavi dikdörtgen yok. Yazı satırları tek yumuşak lekede birleşir, köşeler sürekli eğridir,
  //      çerçeve ince ve saydamdır, parlama yalnız dışa taşar; seçim kısa bir belirmeyle gelir (hareket azaltılmışsa belirme yok).
  const MV = (a) => 'rgba(152,152,159,' + a + ')';
  const PAY = 5, YAR = 10, YAR_OGE = 14, BELIR = 240, NEFES = 620, SOLMA = 190;
  let ONCEKI = new Set(), ILK = new Map(), IZ = null;                      // önce çizilenler · belirme başlangıcı · sönen halka
  const durgun = () => { try { return H.dataset.hareket === 'az' || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const kes = (v, a, b) => Math.max(a, Math.min(b, v));
  // kapalı çokgeni yumuşak köşeli yola çevirir (dışbükey ve içbükey köşe aynı kural; kübik eğri: yay değil, sürekli köşe)
  function kose(P, N, r) {
    const n = N.length, u = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    for (let i = 0; i < n; i++) {
      const a = N[(i + n - 1) % n], b = N[i], c = N[(i + 1) % n], ab = u(a, b), bc = u(b, c), q = Math.min(r * 1.3, ab / 2, bc / 2);
      const ax = (a[0] - b[0]) / ab, ay = (a[1] - b[1]) / ab, cx = (c[0] - b[0]) / bc, cy = (c[1] - b[1]) / bc;
      if (i) P.lineTo(b[0] + ax * q, b[1] + ay * q); else P.moveTo(b[0] + ax * q, b[1] + ay * q);
      P.bezierCurveTo(b[0] + ax * q * 0.34, b[1] + ay * q * 0.34, b[0] + cx * q * 0.34, b[1] + cy * q * 0.34, b[0] + cx * q, b[1] + cy * q);
    }
    P.closePath();
  }
  function kutuYol(x, y, w, h, r) { const P = new Path2D(), y1 = Math.max(y, -60), y2 = Math.min(y + h, VH + 60), x1 = Math.max(x, -60), x2 = Math.min(x + w, VW + 60); if (y2 > y1 && x2 > x1) kose(P, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], r); return P; }
  // düz kutuların birleşimi → dış çizgiler (km4): üst üste binen satır / formül kutusu tek leke olur, içeride çizgi ya da çift boya kalmaz
  function birlesim(Z) {
    const kume = (V, u, y) => { const m = new Map(); let t = null; for (const v of [...new Set(V)].sort((a, b) => y * (a - b))) { if (t === null || Math.abs(v - t) > u) t = v; m.set(v, t); } return m; };   // birbirine çok yakın kenarlar hizalanır (hep dışa)
    const kl = kume(Z.map((q) => q.l), 6, 1), kr = kume(Z.map((q) => q.r), 6, -1), kt = kume(Z.map((q) => q.t), 3, 1), kb = kume(Z.map((q) => q.b), 3, -1);
    const R = Z.map((q) => ({ l: kl.get(q.l), r: kr.get(q.r), t: kt.get(q.t), b: kb.get(q.b) })), dizi = (f) => [...new Set(R.flatMap(f))].sort((a, b) => a - b);
    const X = dizi((q) => [q.l, q.r]), Y = dizi((q) => [q.t, q.b]), w = X.length - 1, h = Y.length - 1, D = new Uint8Array(w * h), xi = new Map(X.map((v, i) => [v, i])), yi = new Map(Y.map((v, i) => [v, i]));
    for (const q of R) for (let j = yi.get(q.t); j < yi.get(q.b); j++) D.fill(1, j * w + xi.get(q.l), j * w + xi.get(q.r));
    const dolu = (i, j) => i >= 0 && j >= 0 && i < w && j < h && D[j * w + i], K = new Map(), kenar = (i, j, y) => { const k = j * (w + 1) + i; if (!K.has(k)) K.set(k, []); K.get(k).push(y); };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (D[j * w + i]) {
      if (!dolu(i, j - 1)) kenar(i, j, 0); if (!dolu(i + 1, j)) kenar(i + 1, j, 1); if (!dolu(i, j + 1)) kenar(i + 1, j + 1, 2); if (!dolu(i - 1, j)) kenar(i, j + 1, 3);     // → ↓ ← ↑ (içi hep sağda)
    }
    const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], C = [];
    for (const [k0, E0] of K) while (E0.length) {
      const ilk = E0.pop(), N = []; let i = k0 % (w + 1), j = (k0 / (w + 1)) | 0, y = ilk, once = -1;
      for (let s = 0; s < 1e5; s++) {
        if (y !== once) N.push([X[i], Y[j]]);
        i += DX[y]; j += DY[y]; once = y;
        const k = j * (w + 1) + i, E = K.get(k) || [], sec = [(y + 1) % 4, y, (y + 3) % 4].find((z) => E.includes(z) || (k === k0 && z === ilk));     // köşe köşeye değen iki kutu ayrı kalır
        if (sec === undefined || (k === k0 && sec === ilk && !E.includes(sec))) break;
        E.splice(E.indexOf(sec), 1); y = sec;
      }
      if (once === ilk && N.length > 4) N.shift();
      if (N.length > 3) C.push(N);
    }
    return C;
  }
  // yazı satırları → leke: satır arası ortadan kapanır, küçük basamaklar hizalanır, ayrı sütunlar ayrı kalır
  function lekeYol(S) {
    const P = new Path2D(), B = [], Z = [], R = S.map((s) => ({ l: s.x - PAY, t: s.y - 2, r: s.x + s.w + PAY, b: s.y + s.h + 2 })).filter((q) => q.b > -80 && q.t < VH + 80).sort((a, b) => a.t - b.t || a.l - b.l);
    for (const q of R) {
      let L = null;
      for (let i = B.length - 1; i >= 0 && !L; i--) { const z = B[i][B[i].length - 1]; if (q.t > z.t + 3 && q.t - z.b < Math.min(q.b - q.t, z.b - z.t) * 0.9 && Math.min(q.r, z.r) - Math.max(q.l, z.l) > YAR * 2) L = B[i]; }
      if (L) L.push(q); else B.push([q]);
    }
    for (const L of B) {
      const n = L.length, sag = Math.max(...L.map((q) => q.r)), sol = Math.min(...L.map((q) => q.l)), g = sag - sol;
      L.forEach((q, i) => { if (i < n - 1 && sag - q.r < g * 0.12) q.r = sag; if (i && q.l - sol < g * 0.08) q.l = sol; });     // satır sonu ufak farkları düz kenar olur
      for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) { const a = L[i - 1], b = L[i]; if (Math.abs(a.l - b.l) < YAR) a.l = b.l = Math.min(a.l, b.l); if (Math.abs(a.r - b.r) < YAR) a.r = b.r = Math.max(a.r, b.r); }
      const T = L.map((q) => ({ l: q.l, r: q.r, t: q.t, b: q.b }));
      for (let i = 1; i < n; i++) { const a = L[i - 1], b = L[i], o = (a.b + b.t) / 2; if (b.b >= a.b && o > a.t && o < b.b) T[i - 1].b = T[i].t = o; }        // iç içe giren (uzun formül + kısa satır) kutular kendi boyunda kalır
      Z.push(...T);
    }
    if (Z.length) for (const N of birlesim(Z)) kose(P, N, YAR);
    return P;
  }
  // tek boya: dışa parlama (içi boyamaz) + saydam dolgu + ince halka
  function boya(P, o) {
    if (o.isik > 0.01) {
      const D = new Path2D(); D.rect(-90, -90, VW + 180, VH + 180); D.addPath(P);
      CX.save(); CX.clip(D, 'evenodd'); CX.shadowColor = MV(o.isik.toFixed(3)); CX.shadowBlur = (o.yay || 18) * DPR; CX.fillStyle = RENK; CX.fill(P); CX.restore();
    }
    if (o.dolgu) { CX.fillStyle = MV(o.dolgu); CX.fill(P); }
    if (o.halka) { CX.lineWidth = o.kal || 1.25; CX.strokeStyle = MV(o.halka); CX.stroke(P); }
  }
  // halka: noktalar arası orta noktadan geçen eğri (kırık çizgi görünmez)
  function izYol(P) {
    const Y = new Path2D(), n = P.length, x = (i) => P[i][0] - SX, y = (i) => P[i][1] - SY; Y.moveTo(x(0), y(0));
    for (let i = 1; i < n - 1; i++) Y.quadraticCurveTo(x(i), y(i), (x(i) + x(i + 1)) / 2, (y(i) + y(i + 1)) / 2);
    if (n > 1) Y.lineTo(x(n - 1), y(n - 1)); return Y;
  }
  function cizIz(P, kutu) {
    CX.lineJoin = CX.lineCap = 'round';
    if (kutu) {
      const a = P[0], b = P[P.length - 1], w = Math.abs(a[0] - b[0]), h = Math.abs(a[1] - b[1]);
      boya(kutuYol(Math.min(a[0], b[0]) - SX, Math.min(a[1], b[1]) - SY, w, h, Math.min(YAR_OGE, w / 3, h / 3)), { dolgu: 0.07, halka: 0.5, kal: 1.5, isik: 0.3 }); return;
    }
    const Y = izYol(P);
    if (P.length > 2) { CX.fillStyle = MV(0.05); CX.fill(Y); }
    CX.lineWidth = 11; CX.strokeStyle = MV(0.1); CX.stroke(Y); CX.lineWidth = 6; CX.strokeStyle = MV(0.14); CX.stroke(Y); CX.lineWidth = 2.5; CX.strokeStyle = MV(0.92); CX.stroke(Y);
    if (P.length > 2) {                                                    // kapanış: son → ilk, yumuşak noktalar
      const a = P[P.length - 1], b = P[0]; CX.save(); CX.setLineDash([0.1, 7]); CX.lineWidth = 2.5; CX.strokeStyle = MV(0.45); CX.beginPath(); CX.moveTo(a[0] - SX, a[1] - SY); CX.lineTo(b[0] - SX, b[1] - SY); CX.stroke(); CX.restore();
    }
  }
  // yer bekçisi (km3): sayfa gezinmeden yerleşim değişirse (üst çubuk gizlendi, kutu açıldı) leke yazısıyla birlikte kare kare gider
  let YB = 0, YB_K = 0, YB_T = 0, YB_IZ = '';
  function secYer() {
    const O = SEC.ogeler, r = (o) => { const n = o && (o.aralik || (o.el && o.el.isConnected ? o.el : null)); if (!n) return ''; const q = n.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(Math.round).join(); };
    try { return r(O[0]) + '|' + (O.length > 1 ? r(O[O.length - 1]) : ''); } catch (e) { return ''; }
  }
  function yerKare() {
    YB_K = 0; if (!SEC || G) return; const z = secYer(), t = simdi();
    if (z !== YB_IZ) { YB_IZ = z; YB_T = t; KIRLI = true; cizIste(); olay('yer', {}); }
    if (t - YB_T < 260) YB_K = requestAnimationFrame(yerKare);
  }
  function yerBekle() { YB_IZ = secYer(); if (!YB) YB = setInterval(() => { if (!SEC) { clearInterval(YB); YB = 0; return; } if (!G && !d.hidden && !YB_K && secYer() !== YB_IZ) yerKare(); }, 160); }
  function ciz() {
    cizIst = 0;
    const goster = !!(SEC || (G && G.ciz) || KOSE || IZ);
    if (!TV) { if (!goster) return; tuvalKur(); }
    if (TV.hidden === goster) TV.hidden = !goster;
    if (!CX) return;
    CX.setTransform(DPR, 0, 0, DPR, 0, 0); CX.clearRect(0, 0, VW, VH);
    if (!goster) { ONCEKI.clear(); ILK.clear(); return; }
    const t = simdi(), dur = durgun(); let surer = false;
    if (SEC) {
      if (KIRLI || SEC.kutu.sx !== SX || SEC.kutu.sy !== SY) { if (SEC.ogeler.some((o) => o.el && !o.el.isConnected)) { secim(); if (!SEC) return; } else olcSecim(); }
      const simdiki = new Set();
      for (const o of SEC.ogeler) {
        const ad = o.aralik ? o.el || o.aralik : o.el || o.hedef || o; simdiki.add(ad);
        if (!ONCEKI.has(ad) && !ILK.has(ad)) ILK.set(ad, t);
        const k = o.kutu; if (!k || k.x > VW || k.y > VH || k.x + k.w < 0 || k.y + k.h < 0) continue;
        const gec = ILK.has(ad) && !dur ? t - ILK.get(ad) : 1e4, p = kes(gec / BELIR, 0, 1), nef = Math.sin(Math.PI * kes(gec / NEFES, 0, 1)); if (gec < NEFES) surer = true;
        const e = 1 - Math.pow(1 - p, 3), yazi = o.aralik && o.veri && o.veri.satir && o.veri.satir.length;
        CX.globalAlpha = 0.3 + 0.7 * e;
        boya(yazi ? lekeYol(o.veri.satir) : kutuYol(k.x - PAY, k.y - PAY, k.w + PAY * 2, k.h + PAY * 2, YAR_OGE), yazi ? { dolgu: 0.17, halka: 0.2, kal: 1, isik: 0.3 + 0.24 * nef, yay: 14 } : { dolgu: 0.07, halka: 0.42, isik: 0.3 + 0.24 * nef });
        CX.globalAlpha = 1;
      }
      yerBekle(); ONCEKI = simdiki; for (const ad of ILK.keys()) if (!simdiki.has(ad) || t - ILK.get(ad) > NEFES) ILK.delete(ad);
    } else { ONCEKI.clear(); ILK.clear(); }
    if (G && G.ciz && G.P.length) { IZ = null; cizIz(G.P, G.kutu); }
    else if (IZ) { const a = 1 - (t - IZ.t) / SOLMA; if (a <= 0 || dur) IZ = null; else { CX.globalAlpha = a * a; cizIz(IZ.P, IZ.kutu); CX.globalAlpha = 1; } surer = true; }
    if (G && G.tip === 'touch' && G.hazir && !G.surukle) { const P = new Path2D(); P.arc(G.x0, G.y0, 22, 0, Math.PI * 2); boya(P, { dolgu: 0.12, halka: 0.4, isik: 0.35 }); }
    if (KOSE) { const x = KOSE.x - SX, y = KOSE.y - SY, P = new Path2D(); P.arc(x, y, 12, 0, Math.PI * 2); boya(P, { dolgu: 0.14, isik: 0.35 }); CX.fillStyle = MV(0.95); CX.beginPath(); CX.arc(x, y, 4.5, 0, Math.PI * 2); CX.fill(); }
    if (surer) cizIste();
  }

  // =====================================================================================================================
  // TARAYICI SEÇİMİ (km3): sürükleyerek ya da basılı tutarak seçilen yazı da aynı yumuşak leke. Seçimin kendisi tarayıcınındır
  // (kopyala, vurgula, ara değişmez); yalnız keskin mavi dikdörtgenlerin yerine leke çizilir. Gezinirken tarayıcının açık mavi zemini
  // görünür (yazıdan ayrılmaz), durunca leke döner. Yazı alanı, kendi arayüzümüz ve dev seçimlerde leke yok: zemin yeter.
  // =====================================================================================================================
  const DG = { tv: null, cx: null, kare: 0, gez: 0, saat: 0, iz: '' };
  function gorunurAlan(el) {            // öğenin gerçekten görünen yeri: gezinen / kırpan kutuların kesişimi
    const K = { x1: 0, y1: 0, x2: VW, y2: VH };
    for (let e = el; e && e !== d.body && e !== H; e = e.parentElement) {
      const c = getComputedStyle(e);
      if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const r = e.getBoundingClientRect(); K.x1 = Math.max(K.x1, r.left); K.y1 = Math.max(K.y1, r.top); K.x2 = Math.min(K.x2, r.right); K.y2 = Math.min(K.y2, r.bottom); }
      if (c.position === 'fixed') break;
    }
    return K;
  }
  function dogalSatir(s) {
    const a = s.getRangeAt(0), kok = a.commonAncestorContainer, el = kok.nodeType === 1 ? kok : kok.parentElement;
    if (!el || !el.isConnected || el.closest('input,textarea,[contenteditable=""],[contenteditable=true],.abi-ui')) return null;
    const L = satirlar(a, 420), K = gorunurAlan(el), S = []; if (!L.length || L.length > 160) return null;
    for (const q of L) {
      const x1 = Math.max(q.x, K.x1), x2 = Math.min(q.x + q.w, K.x2), y1 = Math.max(q.y, K.y1), y2 = Math.min(q.y + q.h, K.y2); if (x2 - x1 < 2 || y2 - y1 < 3) continue;
      const t = d.elementFromPoint((x1 + x2) / 2, (y1 + y2) / 2);
      if (t && t !== el && !el.contains(t) && !t.contains(el) && !t.closest('.abi-ui')) continue;                 // üst çubuk / pencere altında kalan satır
      S.push({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
    }
    return S;
  }
  const dogalYer = () => { try { const r = W.getSelection().getRangeAt(0).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); } catch (e) { return ''; } };
  function dogalKapat() { if (DG.tv && !DG.tv.hidden) { DG.tv.hidden = true; H.classList.remove('abkm-dogal'); } clearInterval(DG.saat); DG.saat = 0; }
  function dogalCiz() {
    DG.kare = 0; let S = null;
    if (!DG.gez && !ACIK) { try { const s = W.getSelection(); if (s && s.rangeCount && !s.isCollapsed) { olcuAl(); S = dogalSatir(s); } } catch (e) { S = null; } }
    if (!S || !S.length) { dogalKapat(); return; }
    if (!DG.tv) { stil(); const t = DG.tv = d.createElement('canvas'); t.className = 'abkm-tuval abkm-dt abi-ui'; t.hidden = true; for (const [k, v] of [['aria-hidden', 'true'], ['data-abkisim', 'yok'], ['data-abmenu', 'yok']]) t.setAttribute(k, v); (d.body || H).appendChild(t); DG.cx = t.getContext('2d'); }
    DPR = Math.min(2, W.devicePixelRatio || 1); const w = Math.max(1, Math.round(VW * DPR)), h = Math.max(1, Math.round(VH * DPR)), eski = CX;
    if (DG.tv.width !== w || DG.tv.height !== h) { DG.tv.width = w; DG.tv.height = h; DG.tv.style.width = VW + 'px'; DG.tv.style.height = VH + 'px'; }
    CX = DG.cx; try { CX.setTransform(DPR, 0, 0, DPR, 0, 0); CX.clearRect(0, 0, VW, VH); boya(lekeYol(S), { dolgu: 0.19, halka: 0.2, kal: 1, isik: 0.28, yay: 14 }); } finally { CX = eski; }
    if (DG.tv.hidden) { DG.tv.hidden = false; H.classList.add('abkm-dogal'); }
    DG.iz = dogalYer(); if (!DG.saat) DG.saat = setInterval(() => { if (dogalYer() !== DG.iz) dogalIste(); }, 180);     // yazı yer değiştirdiyse (kutu açıldı, pencere kaydı) leke de gider
  }
  const dogalIste = () => { if (!DG.kare) DG.kare = requestAnimationFrame(dogalCiz); };
  d.addEventListener('selectionchange', dogalIste);
  W.addEventListener('scroll', () => { if (!DG.gez && (!DG.tv || DG.tv.hidden)) return; clearTimeout(DG.gez); DG.gez = setTimeout(() => { DG.gez = 0; dogalIste(); }, 130); dogalKapat(); }, { capture: true, passive: true });
  W.addEventListener('resize', () => { if (DG.tv && !DG.tv.hidden) dogalIste(); }, { passive: true });

  // =====================================================================================================================
  // GEZİNME: parmak sayfayı gezdirir (tarayıcıyla; iç kutuda JS ile) · tekerlek alttaki kutuyu gezdirir
  // =====================================================================================================================
  const belgeGezer = () => d.scrollingElement || H;
  function gezerAlt(x, y) {
    for (let n = altEl(x, y, false); n && n !== d.body && n !== H; n = n.parentElement) {
      let s; try { s = getComputedStyle(n); } catch (e) { continue; }
      if ((/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) || (/(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1)) return n;
    }
    return belgeGezer();
  }
  let taYok = false; try { taYok = oku('ab:kalem-ta') === '0'; } catch (e) { taYok = false; }
  function gezAyarla() {               // belge geziniyorsa parmağı tarayıcı gezdirir (ivmeli); iç kutuda JS yolu
    if (!YZ) return; let gez = false;
    try { gez = !taYok && gezerAlt(VW / 2, VH / 2) === belgeGezer(); } catch (e) { gez = false; }
    if (gez) YZ.setAttribute('data-p', 'gez'); else YZ.removeAttribute('data-p');
  }
  function gezdir(g, dx, dy) { try { if (g === belgeGezer() || g === d.body || g === H) W.scrollBy(dx, dy); else g.scrollBy(dx, dy); } catch (e) { /* yok */ } }
  function ivmeDur() { if (ivmeZ) { cancelAnimationFrame(ivmeZ); ivmeZ = 0; } }
  function ivme(g, vx, vy) {
    ivmeDur(); let t = simdi();
    const adim = () => { const s = simdi(), dt = Math.min(40, s - t); t = s; gezdir(g, vx * dt, vy * dt); const k = Math.pow(0.95, dt / 16); vx *= k; vy *= k; ivmeZ = Math.abs(vx) + Math.abs(vy) > 0.04 ? requestAnimationFrame(adim) : 0; };
    ivmeZ = requestAnimationFrame(adim);
  }
  let tekerSon = null;
  function teker(e) {
    if (e.ctrlKey) return;
    const s = simdi(); let g = tekerSon && s - tekerSon.t < 400 && Math.abs(tekerSon.x - e.clientX) < 40 && Math.abs(tekerSon.y - e.clientY) < 40 ? tekerSon.g : null;
    if (!g) g = gezerAlt(e.clientX, e.clientY);
    tekerSon = { g, t: s, x: e.clientX, y: e.clientY };
    if (g === belgeGezer()) return;                                     // belgeyi tarayıcı gezdirir
    e.preventDefault(); const k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? VH : 1; gezdir(g, e.deltaX * k, e.deltaY * k);
  }
  // kalem dokunuşunda ve «bekle + sürükle» halkasında tarayıcının gezdirmesi önlenir; hızlı parmak sürüklemesine dokunulmaz
  function dokunKoru(e) {
    if (!e.cancelable) return;
    if (e.type === 'touchstart') { const T = e.changedTouches; if (T) for (let i = 0; i < T.length; i++) if (T[i] && T[i].touchType === 'stylus') { e.preventDefault(); return; } return; }
    if (!G || G.bitti) return;
    if (e.touches && e.touches.length > 1) return;
    if (G.tip === 'pen' || (G.tip === 'touch' && (G.hazir || G.gez))) e.preventDefault();
  }

  // =====================================================================================================================
  // HAREKET: basış → (harekette yalnız nokta) → bırakış
  // =====================================================================================================================
  function bas(e) {
    const tip = e.pointerType === 'pen' ? 'pen' : e.pointerType === 'touch' ? 'touch' : 'mouse';
    if (tip === 'mouse' && e.button !== 0) return;
    if (tip === 'pen' && e.button !== 0 && e.button !== -1 && e.button !== 5) return;              // namlu düğmesi: şimdilik işlevsiz
    ivmeDur();
    if (G && !G.bitti) {
      if (tip === 'touch' && G.tip === 'touch') { iptal(); return; }                               // ikinci parmak: tarayıcı gezdirir / yakınlaştırır
      if (tip === 'touch' && G.tip === 'pen') return;                                              // kalem çizerken el ayası
      if (tip === 'pen') iptal(); else return;
    }
    if (tip === 'touch' && simdi() - sonKalem < 500) return;                                       // kalem kalkar kalkmaz gelen el ayası
    if (tip === 'pen') sonKalem = simdi();
    olcuAl(); SX = W.scrollX || W.pageXOffset || 0; SY = W.scrollY || W.pageYOffset || 0;
    const x = e.clientX, y = e.clientY;
    G = { id: e.pointerId, tip, x0: x, y0: y, lx: x, ly: y, t0: simdi(), P: [[x + SX, y + SY]], enUzak: 0, cevre: 0, surukle: false, ciz: false, bitti: false, kirli: false,
      kutu: KIP === 'kutu' || (tip === 'mouse' && e.altKey), ekle: !!(e.shiftKey || e.ctrlKey || e.metaKey), hazir: tip !== 'touch', yalnizGez: tip === 'touch' && !parmakAcik(), gez: null, gezdi: false, vx: 0, vy: 0, lt: simdi(), A: null, zam: 0, kenar: 0 };
    if (e.altKey) sonAlt = simdi();
    try { YZ.setPointerCapture(e.pointerId); } catch (x2) { /* yok */ }
    if (tip !== 'touch') { e.preventDefault(); try { G.A = topla(); } catch (x2) { G.A = null; } }
    else {
      const g = gezerAlt(x, y), belge = g === belgeGezer();
      if (!(belge && YZ.getAttribute('data-p') === 'gez')) G.gez = g;                               // iç kutu ya da tarayıcının gezdiremediği durum: JS ile
      const h = G;
      if (!h.yalnizGez) h.zam = setTimeout(() => { h.zam = 0; if (G !== h || h.bitti || h.gezdi) return; h.hazir = true; h.gez = null; try { if (navigator.vibrate) navigator.vibrate(8); } catch (x2) { /* yok */ } try { h.A = topla(); } catch (x2) { h.A = null; } cizIste(); }, AY.bekle);
    }
  }
  function tasi(e) {
    const g = G; if (!g || g.bitti || e.pointerId !== g.id) return;
    let L = null; try { L = e.getCoalescedEvents ? e.getCoalescedEvents() : null; } catch (x) { L = null; }
    if (!L || !L.length) L = [e];
    if (g.tip === 'pen') sonKalem = simdi();
    for (const c of L) {
      const x = c.clientX, y = c.clientY, uz = Math.hypot(x - g.x0, y - g.y0); if (uz > g.enUzak) g.enUzak = uz;
      if (!g.hazir) {                                                     // parmak, beklemeden sürükledi: sayfa gezinir
        if (!g.gezdi && uz > DOKUN_P) { g.gezdi = true; if (g.zam) { clearTimeout(g.zam); g.zam = 0; } }
        if (g.gezdi && g.gez) { const s = simdi(), dt = Math.max(1, s - g.lt), dx = g.lx - x, dy = g.ly - y; gezdir(g.gez, dx, dy); g.vx = 0.7 * (dx / dt) + 0.3 * g.vx; g.vy = 0.7 * (dy / dt) + 0.3 * g.vy; g.lt = s; }
        g.lx = x; g.ly = y; continue;
      }
      const px = x + SX, py = y + SY, son = g.P[g.P.length - 1], adim = Math.hypot(px - son[0], py - son[1]);
      if (g.kutu) { if (g.P.length < 2) g.P.push([px, py]); else { g.P[1][0] = px; g.P[1][1] = py; } }
      else if (adim >= ADIM) { g.P.push([px, py]); g.cevre += adim; }
      g.lx = x; g.ly = y;
    }
    if (g.hazir && !g.surukle && g.enUzak >= (g.tip === 'touch' ? DOKUN_P : DOKUN)) { g.surukle = true; g.ciz = true; if (g.tip !== 'touch') e.preventDefault(); }
    if (g.ciz) { cizIste(); if (g.kutu && g.tip !== 'touch') kenarGez(g); }
  }
  function kenarGez(g) {               // kutu kipinde kenara yaklaşınca belge kendiliğinden gezinir
    if (g.kenar) return;
    const adim = () => { g.kenar = 0; if (G !== g || g.bitti) return; const dy = g.ly < 26 ? -14 : g.ly > VH - 26 ? 14 : 0; if (!dy) return; W.scrollBy(0, dy); if (g.P.length > 1) g.P[1][1] += dy; g.kenar = requestAnimationFrame(adim); };
    if (g.ly < 26 || g.ly > VH - 26) g.kenar = requestAnimationFrame(adim);
  }
  function hareketBitir(g) { g.bitti = true; if (g.zam) { clearTimeout(g.zam); g.zam = 0; } if (g.kenar) { cancelAnimationFrame(g.kenar); g.kenar = 0; } try { if (YZ && YZ.hasPointerCapture && YZ.hasPointerCapture(g.id)) YZ.releasePointerCapture(g.id); } catch (e) { /* yok */ } }
  function iptal() { const g = G; IZ = null; if (!g) return; hareketBitir(g); G = null; cizIste(); }
  function iptalOlay(e) {
    const g = G; if (!g || e.pointerId !== g.id) return;
    if (g.tip === 'pen' && YZ && YZ.getAttribute('data-p') === 'gez' && simdi() - g.t0 < 600) { taYok = true; gezAyarla(); }    // tarayıcı kalemi de gezdiriyor: bir daha denenmez
    iptal();
  }
  function birak(e) {
    const g = G; if (!g || g.bitti || e.pointerId !== g.id) return;
    const t0 = simdi(); if (g.ciz && g.P.length > 2) IZ = { P: g.P.slice(), kutu: g.kutu, t: t0 }; hareketBitir(g); G = null;
    if (g.tip === 'pen') sonKalem = t0;
    const x = e.clientX, y = e.clientY, giris = g.tip === 'pen' ? 'kalem' : g.tip === 'touch' ? 'parmak' : 'fare';
    const ekle = g.ekle || !!(e.shiftKey || e.ctrlKey || e.metaKey);
    if (g.yalnizGez && !g.gezdi) { cizIste(); return; }                    // parmakla kement kapalı: dokunuş seçmez
    if (g.tip === 'touch' && !g.hazir && g.gezdi) { if (g.gez && Math.abs(g.vx) + Math.abs(g.vy) > 0.15 && simdi() - g.lt < 120) ivme(g.gez, g.vx, g.vy); cizIste(); return; }   // sayfa gezdirildi: seçim yok
    SX = W.scrollX || W.pageXOffset || 0; SY = W.scrollY || W.pageYOffset || 0; G_SON.t = t0;
    const dokunus = !g.surukle || (!g.kutu && g.cevre < CEVRE);
    if (dokunus) {
      if (KIP === 'kutu' && !ekle) {                                       // kutu kipi, sürüklemesiz: iki dokunuş = iki köşe
        if (KOSE && simdi() - KOSE.t < 8000) { const a = KOSE; KOSE = null; kutuSec(a.x - SX, a.y - SY, x, y, giris, ekle, g); }
        else { KOSE = { x: x + SX, y: y + SY, t: simdi() }; G_SON.t = 0; cizIste(); }
        return;
      }
      secNokta(x, y, { ekle, giris }); cizIste(); return;
    }
    if (g.kutu) { const a = g.P[0], b = g.P[g.P.length - 1]; kutuSec(a[0] - SX, a[1] - SY, b[0] - SX, b[1] - SY, giris, ekle, g); return; }
    const P = g.P.map((p) => [p[0] - SX, p[1] - SY]);
    OLC.nokta = P.length;
    secYol(P, { ekle, giris, _aday: g.kirli || !g.A ? null : g.A }); cizIste();
  }
  function kutuSec(x1, y1, x2, y2, giris, ekle, g) {
    const a = Math.min(x1, x2), b = Math.min(y1, y2), c = Math.max(x1, x2), e2 = Math.max(y1, y2);
    if (c - a < 4 || e2 - b < 4) { secNokta(x2, y2, { ekle, giris }); cizIste(); return; }
    secYol([[a, b], [c, b], [c, e2], [a, e2]], { ekle, giris, _aday: g && !g.kirli && g.A ? g.A : null }); cizIste();
  }
  function sagTik(e) {
    e.preventDefault();
    if (G && !G.bitti) return;
    if (e.pointerType && e.pointerType !== 'mouse') return;                // parmakla basılı tut: «bekle + sürükle» ile aynı dokunuş
    G_SON.t = simdi(); secNokta(e.clientX, e.clientY, { giris: 'fare' });   // sağ tık = altındakini seç (menü seçimle gelir)
  }

  // =====================================================================================================================
  // AÇ / KAPAT · karşılıklı dışlama · kip
  // =====================================================================================================================
  function digerleriniKapat() {
    try { const K = W.AbKalem; if (K && typeof K.kapat === 'function' && H.classList.contains('abi-kalemde')) K.kapat(); } catch (e) { /* yok */ }
    try { const V = W.__abVurgu; if (V && typeof V.secKip === 'function' && V.secKip()) V.secKip(false); } catch (e) { /* yok */ }
    try { const C = W.AbCark; if (C) { if (typeof C.cizKip === 'function' && C.cizKip()) C.cizKip(false); if (C.secim && typeof C.secim.acik === 'function' && C.secim.acik() && typeof C.secim.kapat === 'function') C.secim.kapat(); } } catch (e) { /* yok */ }
    try { const k = d.querySelector('.abb-kirpo [data-k="vaz"]'); if (k) k.click(); } catch (e) { /* yok */ }
    try { const K = W.AbKisim; if (K && typeof K.kapat === 'function') K.kapat(); } catch (e) { /* yok */ }
  }
  function kipKoy(yeni, sessiz) {
    if (KIPLER.indexOf(yeni) < 0 || yeni === KIP) return KIP;
    if (yeni === 'duzen' && !TUR.has('sablon')) return KIP;                // düzen kipi: şablon türü tanıtılınca
    KIP = yeni; KOSE = null; if (G) iptal(); if (YZ) YZ.setAttribute('data-kip', KIP); cizIste();
    if (!sessiz) olay('kip', { kip: KIP });
    return KIP;
  }
  function ac(kip) {
    parmakBagla();
    if (!d.body) return false;
    if (kip) kipKoy(kip, !ACIK);
    if (ACIK) return true;
    digerleriniKapat();
    yuzeyKur(); boyutla(); YZ.hidden = false; YZ.setAttribute('data-kip', KIP);
    ACIK = true; acT = simdi(); H.classList.add('abi-kement');
    SX = W.scrollX || W.pageXOffset || 0; SY = W.scrollY || W.pageYOffset || 0;
    gezAyarla();
    olay('ac', { kip: KIP });
    return true;
  }
  function kapat() {
    if (!ACIK) { if (SEC) temizle('kapat'); return; }
    iptal(); ivmeDur(); ACIK = false; H.classList.remove('abi-kement'); if (YZ) YZ.hidden = true; KOSE = null;
    temizle('kapat');
    olay('kapat', {});
  }
  const disAcildi = () => { if (ACIK && simdi() - acT > 250) kapat(); };
  d.addEventListener('abkalem', (e) => { const x = e.detail; if (x && x.acik && !x.oto && !x.hap) disAcildi(); });
  d.addEventListener('abvurgukip', (e) => { if (e.detail && e.detail.acik) disAcildi(); });
  d.addEventListener('abcizkip', (e) => { if (e.detail && e.detail.acik) disAcildi(); });
  d.addEventListener('abcseckip', (e) => { if (e.detail && e.detail.acik) disAcildi(); });

  // ---- temizlenme: rota / adım / içerik değişince seçim bırakılır ----
  const rotaTemiz = () => { if (G) iptal(); if (SEC || KOSE) temizle('rota'); if (ACIK) setTimeout(() => { if (ACIK) { olcuAl(); gezAyarla(); } }, 60); };
  W.addEventListener('hashchange', rotaTemiz);
  W.addEventListener('popstate', rotaTemiz);
  d.addEventListener('ab:icerik', rotaTemiz);
  d.addEventListener('ci:adim', rotaTemiz);
  W.addEventListener('scroll', () => { if (!ACIK && !SEC) return; SX = W.scrollX || W.pageXOffset || 0; SY = W.scrollY || W.pageYOffset || 0; if (G) G.kirli = true; if (SEC) KIRLI = true; if (SEC || (G && G.ciz) || KOSE) cizIste(); }, { capture: true, passive: true });
  W.addEventListener('resize', () => { if (!TV) return; boyutla(); if (SEC) KIRLI = true; if (ACIK) gezAyarla(); cizIste(); }, { passive: true });
  W.addEventListener('blur', () => { if (G) iptal(); });
  d.addEventListener('visibilitychange', () => { if (d.hidden && G) iptal(); });

  // =====================================================================================================================
  // KLAVYE
  // =====================================================================================================================
  const yaziAlani = (t) => !!(t && t.nodeType === 1 && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
  const arayuzOdak = (t) => !!(t && t.nodeType === 1 && t !== d.body && t !== H && t.closest && t.closest(ARAYUZ));   // yalnız kendi arayüzlerimiz: sayfanın kendi kutuları içerik sayılır
  function tus(e) {
    if (e.defaultPrevented || e.isComposing) return;
    const t = e.target, k = e.key; if (yaziAlani(t)) return;
    if (k === 'Escape') { try { const E = W.__abEsc; if (E && E.A && typeof E.A.buyuk === 'function' && E.A.buyuk()) return; } catch (x) { /* yok */ } }   // büyük görünüm (kement-eylem.js) açıkken Esc onundur
    const degis = e.ctrlKey || e.metaKey || e.altKey;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (k === 'z' || k === 'Z')) {
      if (GERI.length && (ACIK || simdi() - GERI[GERI.length - 1].t < 8000)) { e.preventDefault(); e.stopPropagation(); geriAl(); }
      return;
    }
    if (!ACIK) {
      if ((k === 's' || k === 'S') && !degis && !e.shiftKey && !e.repeat && !reactKok() && oku('ab:kement') !== '0' && !arayuzOdak(t)) { e.preventDefault(); e.stopPropagation(); ac(); }
      return;
    }
    if (arayuzOdak(t)) return;                                             // menü / panel kendi tuşlarını yönetir
    if (degis) return;
    let ok = true;
    if (k === 'Escape') { if (G) iptal(); else if (SEC || KOSE) temizle('esc'); else kapat(); }
    else if ((k === 's' || k === 'S') && !e.shiftKey) { if (!e.repeat) kapat(); }
    else if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'ArrowUp' || k === 'ArrowDown') {
      GEZ = true;                                                          // ok tuşuyla aday gezme: 'secim' olayına `gez` düşer (menü odağı kapmaz; menüye Enter girer)
      try {
        if (k === 'ArrowRight') yanaGec(1);
        else if (k === 'ArrowLeft') yanaGec(-1);
        else if (k === 'ArrowUp') { if (SEC) genislet(); else yanaGec(-1); }
        else if (SEC) icineIn(); else yanaGec(1);
      } finally { GEZ = false; }
    }
    else if (k === 'Enter') { const b = secim(); if (b) olay('secim', { b, menu: true, klavye: true }); else ok = false; }
    else ok = false;
    if (ok) { e.preventDefault(); e.stopPropagation(); }
  }
  W.addEventListener('keydown', tus, true);
  W.addEventListener('keyup', (e) => { if (e.key === 'Alt' && ACIK && simdi() - sonAlt < 4000) e.preventDefault(); }, true);   // Alt + sürükleden sonra tarayıcı menüsü odaklanmasın

  // =====================================================================================================================
  // DIŞ ARAYÜZ
  // =====================================================================================================================
  const API = {
    surum: SURUM,
    ac, kapat, kip: (yeni) => (yeni === undefined ? KIP : kipKoy(yeni, false)),
    tur: turEkle, turBilgi, eylem: eylemEkle, sira,
    bak, secNokta, secYol, secim, sec, genislet, daralt, temizle: () => temizle('program'),
    eylemler, alt: altlar, calistir, geriAl, ayar,
    hazir: (fn) => { if (typeof fn === 'function') { try { fn(API); } catch (e) { OLC.hata = String(e && e.message || e).slice(0, 160); } } },
    _olcum: () => Object.assign({}, OLC, { acik: ACIK, kip: KIP, secili: SEC ? SEC.sayi : 0, geri: GERI.length, tur: TUR.size, eylem: EYLEM.size, gez: YZ ? YZ.getAttribute('data-p') || 'js' : '', hareket: !!G }),
    _aday: () => { olcuAl(); return topla().S.map((c) => ({ el: c.el, tur: c.tur, kutu: c.r, ust: c.ust })); }
  };
  Object.defineProperty(API, 'acik', { enumerable: true, get: () => ACIK });
  W.AbKement = API;
  olcuAl();
  { const K = Array.isArray(W.AbKementKuyruk) ? W.AbKementKuyruk.splice(0) : []; W.AbKementKuyruk = { push: (fn) => { API.hazir(fn); return 0; }, length: 0 }; for (const fn of K) API.hazir(fn); }
  try { d.dispatchEvent(new CustomEvent('abkement-hazir')); } catch (e) { /* yok */ }
})();

// ---------- dokunmatikte ileri geri: seçili aday varken ekranda ‹ › (klavye oku tuşunun dokunmatik karşılığı; yalnız dinler, kement.js'in içine dokunmaz) ----------
(function () {
  'use strict';
  var d = document, W = window;
  var dokun = function () { try { return !!(W.matchMedia && matchMedia('(pointer: coarse)').matches); } catch (e) { return false; } };
  var kutu = null;
  function sil() { if (kutu) { kutu.remove(); kutu = null; } }
  function tusGonder(yon) { try { W.dispatchEvent(new KeyboardEvent('keydown', { key: yon > 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true, cancelable: true })); } catch (e) { /* yok */ } }
  function stilKur() {
    if (d.getElementById('abkm-gez-stil')) return;
    var st = d.createElement('style'); st.id = 'abkm-gez-stil';
    st.textContent = '.abkm-gez{position:fixed;z-index:2147482004;display:flex;gap:6px;transform:translate(-50%,0)}' +
      '.abkm-gez button{width:34px;height:34px;border-radius:50%;border:1px solid rgba(120,120,128,.28);background:rgba(246,246,248,.92);backdrop-filter:blur(6px);font-size:17px;line-height:1;color:#3a3a3c;box-shadow:0 1px 3px rgba(0,0,0,.14);cursor:pointer;padding:0}' +
      ':root[data-theme=dark] .abkm-gez button,:root.dark .abkm-gez button,:root[data-tema=koyu] .abkm-gez button{background:rgba(44,44,46,.86);color:#f2f2f7;border-color:rgba(84,84,88,.5)}';
    (d.head || d.documentElement).appendChild(st);
  }
  function goster(b) {
    if (!dokun() || !b || !b.kutu) { sil(); return; }
    if (!kutu) {
      stilKur();
      kutu = d.createElement('div'); kutu.className = 'abkm-gez abi-ui'; kutu.setAttribute('data-abkisim', 'yok'); kutu.setAttribute('data-abmenu', 'yok');
      kutu.innerHTML = '<button type="button" data-y="-1" aria-label="Önceki aday">‹</button><button type="button" data-y="1" aria-label="Sonraki aday">›</button>';
      kutu.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      kutu.addEventListener('click', function (e) { var b2 = e.target.closest && e.target.closest('button'); if (b2) { e.preventDefault(); e.stopPropagation(); tusGonder(+b2.getAttribute('data-y')); } });
      (d.body || d.documentElement).appendChild(kutu);
    }
    var k = b.kutu, x = k.x + k.w / 2, y = k.y + k.h + 10;
    y = Math.min(Math.max(y, 44), (W.innerHeight || 800) - 44);
    kutu.style.left = Math.round(x) + 'px'; kutu.style.top = Math.round(y) + 'px';
  }
  d.addEventListener('abkement', function (e) {
    var det = e.detail || {};
    if (det.tip === 'secim' && det.b) goster(det.b);
    else if (det.tip === 'temiz' || det.tip === 'kapat') sil();
  });
})();
