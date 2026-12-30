/* ortak/kisim.js — AbKisim: SOL TIK = O KISMA ÖZGÜ ETKİLEŞİM. ara-balon.js her belgede (iframe dahil) hemen yükler.
   Etkileşimsiz bir kısma (paragraf, başlık, kutu, formül, şekil / SVG / görsel, tablo, kart, liste maddesi, adım paneli) tek sol tık /
   tek dokunuş → kısmın hemen DIŞINDA küçük bir hap açılır. İÇ İÇE KALIP: görünen satırda EN ÇOK 5 simge (yazısız; her düğmede aria-label):
     İşaretle → alt dal: göz attım · sonra bakacağım · tamam · kaldır (depo AbTik ile aynı: «ab:tik», anahtar ks:<sayfa>|<kimlik>)
     Gizle (temiz HUD): kısım katlanır, yerinde ince bir tutamaç kalır (tutamaca dokun = geri gelir); sayfada «N gizli» çipi hepsini geri getirir
     Pencere: kısmın kopyası yüzen pencerede (AbPencere; KaTeX / SVG dahil)
     Yazı → alt dal: A− · A+ · sıfırla (yalnız o kısım; dal açık kalır, art arda dokunulur)
     Daha → kategorili küçük liste: kısma özgü eylemler (sağlayıcılar; satırın alt dalı olabilir: ör. Terimler ›) · Seçim: çoklu seç
            (masada ayrıca Shift + tık) · Sayfa: gizlenenleri göster, sitenin tam menüsü (AbMenu)
     Alt dalda ilk düğme «‹» köke döner; Esc bir katman geri gider.
   İLERİ / GERİ (k7, görünen düğme yok): hap açıkken masada ↑ ↓, telefonda hapın üstünde yana kaydırma → seçim önceki / sonraki kısma geçer, hap
   yerinde kalır. Kutunun kendi ‹ › düğmesi varsa (izle: açılar «1 / 7») kutunun kenarında o çevrilir; adımın sonunda sayfanın adımı değişir.
   Seçili kısım mavi çerçeveyle değil, hafif gri, içi aydınlık, kenarı flu bir zeminle gösterilir (k7).
   Hepsi kalıcıdır: «ab:kisim-veri» = { <sayfa yolu>: { <kısım kimliği>: { g: gizli, b: boy adımı, k: bölüm katlı, t } } }.
   Kısım kimliği içerikten türetilir (etiket + ilk yazının özeti + sıra) → sayfa yeniden çizilse de (adım adım sayfalar, kitaplık) aynı kısım bulunur.

   Karışmadığı yerler: yazı seçimi varken ya da sürükleme / basılı tutma olduysa açılmaz (seçim → arama çipi önceliklidir); çift tık sözcük
   seçimini bozmaz (masada hap ~190 ms sonra görünür, ikinci basış iptal eder); bağlantı, düğme, girdi, summary, oynatıcı, tuval benzetimi,
   imleci «el» olan her şey, sabit / yapışkan çubuklar, yüzen pencereler, formül terimleri (AbTerim), kalem kipi, React Akademi kökü ve
   [data-abkisim="yok"] altı. Hap içeriği örtmez: önce kısmın üst-sağ dışı, doluysa en az örten yer (yazı / şekil yoklanır); küçük
   düğmelerin üstüne oturmaz («‹ 1 / 7 ›» gibi düğmeler hap açıkken de basılabilir kalır).
   Esc, boş yere tık, aynı kısma ikinci tık → kapanır. Depo «ab:kisim» = '0' → modül kapalı.

   API:  AbKisim.ekle(ad, (h) => [{ id, ad, simge, kategori?, yap(h), alt?, basili?, acik? }] | null) → sökme işlevi
           h = { el, tur, kim, hepsi: [el…], cok, x, y } · tur: paragraf | baslik | madde | kutu | formul | sekil | tablo
           simge: yol «d» dizgisi | svg içi | <svg…> · kategori: «Daha» listesindeki başlık (yoksa kısmın türü) ·
           alt: (h) => [{ ad, simge?, yap() }] → satırın alt dalı (yap yerine) · acik: true → eylemden sonra hap açık kalır
         AbKisim.ac(el) → bool · AbKisim.kapat() · AbKisim.acik · AbKisim.secili() → [el] · AbKisim.goster() (gizlenenlerin hepsi geri)
         AbKisim.gez(1 | -1) → bool (seçim sonraki / önceki kısma geçer) · AbKisim.bak(el) → { el, tur, kim } | null (sınama) · AbKisim.durum() · document olayı «abkisim» { tur: ac | kapat | isaret | gizle | goster | boy }
         AbKisim.eylemler(el) → [{ id, ad, simge, grup: ana | isaret | duzen | diger, etkin (basılı görünüm), kapali?, kategori?, alt?: [{ id, ad, simge, etkin, kapali? }] }]
           (hapın o kısım için gösterdikleri; yan etkisiz, hap açılmaz) · AbKisim.uygula(el, id, deger?) → { ad, geri() } | undefined
           (isaret + sözlük kimliği | null · d0–d3 · gizle · pencere · yazi + kucult | buyut | sifirla · özgü eylem kimliği [+ alt sırası])
   İşaretle: ortak/isaret.js (AbIsaret, sekiz işaret) yüklüyse onun seçicisi ve deposu; yoksa yukarıdaki üç kademe. Kement kipinde (html.abi-kement) tek tık hap açmaz.
   Bir bileşen kendi içinde kısım menüsü istemiyorsa kök öğesine data-abkisim="yok" koyar; kendi kısmını tanıtmak isterse
   data-abkisim="kutu" (ya da tur adı) ve isterse data-abkisim-kim="<sabit kimlik>".
   Yerleşik özgü eylemler: formül → terimler (alt dal), TeX kopyala · şekil / görsel → büyüt · tablo → büyük pencerede aç ·
   başlık → bu bölümü katla, yalnız bunu göster. */
(function () {
  'use strict';
  if (window.AbKisim) return;
  const d = document, H = d.documentElement, W = window, SURUM = '3';
  const BETIK = d.currentScript;
  const SRC = BETIK && BETIK.src ? BETIK.src : location.href;
  const KOK = new URL('..', SRC).href;
  let VS = SURUM; try { VS = new URL(SRC).searchParams.get('v') || SURUM; } catch (e) { VS = SURUM; }
  let UST = true; try { UST = W.self === W.top; } catch (e) { UST = false; }
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* depo kapalı */ } };
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const simdi = () => performance.now();
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const kapali = () => oku('ab:kisim') === '0';
  const reactKok = () => W.__t9sagtik === true || H.classList.contains('t9klavye') || H.getAttribute('data-ab-kalem') === 'uygulama' || !!W.__akKomutTus || !!d.querySelector('meta[name="atmosfer-akademisi"][content="tek-kok"]');
  const azHareket = () => !!(W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az' || oku('ab:hareket') === 'az';
  const kalemAcik = () => {
    const c = H.classList;
    if (c.contains('abi-kement')) return true;   // kement kipi: seçimi kement yapar, tek tık hapı susar
    if (c.contains('abi-ciziyor') || c.contains('kalem-ciziyor') || c.contains('t9kalem-ciziyor')) return true;
    if (c.contains('abi-kalemde') || c.contains('kalem-acik') || c.contains('t9kalem-tahta')) return true;
    if (c.contains('t9kalem-acik')) return !c.contains('t9kalem-oto');
    return !!d.querySelector('.abi-yuzey, .t9kalem-ortu');
  };
  function koyuMu() {
    const t = H.dataset.theme || H.dataset.tema || '';
    if (/^(dark|koyu)$/i.test(t) || H.classList.contains('dark')) return true;
    if (/^(light|acik)$/i.test(t)) return false;
    try {
      for (const el of [d.body, H]) {
        if (!el) continue;
        const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor || ''); if (!m) continue;
        const p = m[1].split(/[\s,/]+/).map(Number); if (p.length > 3 && p[3] < 0.5) continue;
        return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2] < 110;
      }
    } catch (e) { /* yok */ }
    return false;
  }
  let sonTur = 'mouse';
  const dokunur = () => sonTur === 'touch' || sonTur === 'pen' || (sonTur !== 'mouse' && !!(W.matchMedia && matchMedia('(pointer: coarse)').matches));
  const titret = () => { try { if (dokunur() && navigator.vibrate) navigator.vibrate(8); } catch (e) { /* yok */ } };
  const bildir = (m) => { try { const M = W.AbMenu; if (M && M.bildir) M.bildir(m); } catch (e) { /* yok */ } };
  const olay = (tur, ek) => { try { d.dispatchEvent(new CustomEvent('abkisim', { detail: Object.assign({ tur }, ek || {}) })); } catch (e) { /* yok */ } };

  // =====================================================================================================================
  // DEPO: sayfa yolu + kısım kimliği
  // =====================================================================================================================
  const DEPO = 'ab:kisim-veri', TIK = 'ab:tik';
  const SAYFA = (() => { let p = location.pathname; try { const k = new URL(KOK).pathname; if (p.indexOf(k) === 0) p = p.slice(k.length); } catch (e) { /* yok */ } return p.replace(/index\.html?$/, '').replace(/^\/+/, '') || '/'; })();
  let VERI = null;
  function veri() { if (VERI) return VERI; try { VERI = JSON.parse(oku(DEPO) || '{}') || {}; } catch (e) { VERI = {}; } if (typeof VERI !== 'object' || Array.isArray(VERI)) VERI = {}; return VERI; }
  const sayfaV = () => veri()[SAYFA] || {};
  const durumAl = (kim) => sayfaV()[kim] || null;
  function durumKoy(kim, alan, deger) {
    const V = veri(), S = V[SAYFA] || (V[SAYFA] = {}), x = S[kim] || (S[kim] = {});
    if (!deger) delete x[alan]; else x[alan] = deger;
    x.t = Date.now();
    if (!x.g && !x.b && !x.k) delete S[kim];
    if (!Object.keys(S).length) delete V[SAYFA];
    yaz(DEPO, JSON.stringify(V));
  }
  const tikOn = 'ks:' + SAYFA + '|';
  function tikHepsi() { try { const x = JSON.parse(oku(TIK) || '{}'); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch (e) { return {}; } }
  function isaretAl(kim) { const T = W.AbTik; if (T && T.al) { const v = T.al(tikOn + kim); return v > 0 && v < 4 ? v : 0; } const x = tikHepsi()[tikOn + kim]; return x && x.d > 0 && x.d < 4 ? x.d : 0; }
  function isaretKoy(kim, dz) { const T = W.AbTik; if (T && T.koy) { T.koy(tikOn + kim, dz); return; } const B = tikHepsi(); B[tikOn + kim] = { d: dz, t: Date.now() }; yaz(TIK, JSON.stringify(B)); }
  // TEK İŞARET SÖZLÜĞÜ (ortak/isaret.js → AbIsaret) varsa kısım işaretleri oradan gelir (sekiz işaret); yoksa eski üç kademe (ab:tik)
  const IS = () => { const I = W.AbIsaret; return I && typeof I.isaretle === 'function' && typeof I.hedefte === 'function' && typeof I.al === 'function' ? I : null; };
  const hedefAl = (kim) => tikOn + kim;
  const DZ_IS = ['', 'goz', 'bakti', 'anladi'];
  function isaretler(kim) { const I = IS(); if (!I) return []; try { return (I.hedefte('tik', hedefAl(kim), SAYFA) || []).filter((k) => k && k.isaret && !k.sil && I.al(k.isaret)); } catch (e) { return []; } }
  const bayrakMi = (k) => { const t = IS() && IS().al(k.isaret); return !!t && t.grup !== 'durum'; };
  let ISN = 0;   // bu sayfada AbIsaret'te kısım işareti var mı (gözlemci ucuz kalsın)
  function isSay() { const I = IS(); ISN = 0; if (!I || typeof I.bul !== 'function') return 0; try { ISN = (I.bul({ tur: 'tik', hedefOnEk: tikOn }) || []).length; } catch (e) { ISN = 0; } return ISN; }

  const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
  const BIZIM = '.abks, .abks-cip, .abks-liste, .abks-tut';
  const bizimMi = (el) => !!(el && el.closest && el.closest(BIZIM));
  function ilkMetin(el, n) {
    let s = ''; const w = d.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t;
    while (s.length < n * 3 && (t = w.nextNode())) s += t.data;
    return s.replace(/\s+/g, ' ').trim().slice(0, n);
  }
  function imza(el) {
    const tag = el.tagName.toLowerCase(); let m;
    if (tag === 'img') m = (el.getAttribute('src') || '').split(/[?#]/)[0].slice(-80) + '|' + (el.getAttribute('alt') || '');
    else if (tag === 'svg') m = (el.getAttribute('aria-label') || '') + '|' + (el.getAttribute('viewBox') || '') + '|' + el.childElementCount + '|' + ilkMetin(el, 80);
    else { m = ilkMetin(el, 160); if (!m) { const g = el.querySelector('img, svg'); if (g) m = imza(g); } }
    return tag + '~' + fnv(m || '');
  }
  function kimlik(el) {
    const ozel = el.getAttribute('data-abkisim-kim'); if (ozel) return '@' + ozel;
    const iz = imza(el); let n = 0;
    for (const x of d.getElementsByTagName(el.tagName)) { if (x === el) break; if (!x.closest('.abp, .ab-pencere') && imza(x) === iz) n++; }
    return iz + (n ? '~' + n : '');
  }
  function bulHepsi(kimler) { // Set<kim> → Map<kim, el> (belge sırası; aynı imzalılar sıra numarasıyla ayrılır)
    const M = new Map(), etiket = new Set();
    for (const k of kimler) { if (k[0] === '@') { let el = null; try { el = d.querySelector('[data-abkisim-kim="' + CSS.escape(k.slice(1)) + '"]'); } catch (e) { el = null; } if (el) M.set(k, el); } else etiket.add(k.split('~')[0]); }
    for (const tag of etiket) {
      const say = Object.create(null);
      for (const x of d.getElementsByTagName(tag)) {
        if (x.closest('.abp, .ab-pencere')) continue;
        const iz = imza(x), n = say[iz] || 0; say[iz] = n + 1;
        const k = iz + (n ? '~' + n : '');
        if (kimler.has(k)) M.set(k, x);
      }
    }
    return M;
  }

  // =====================================================================================================================
  // KISIM BULMA
  // =====================================================================================================================
  const FORMUL = '.katex-display, mjx-container[display="true"], .MathJax_Display, .formul-kap, [data-tex]';
  const ETK = 'a[href], button, input, textarea, select, option, label, summary, video, audio, canvas, iframe, object, embed, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], [role=button], [role=link], [role=tab], [role=tablist], [role=menu], [role=menuitem], [role=menuitemradio], [role=option], [role=listbox], [role=slider], [role=switch], [role=checkbox], [role=radio], [role=toolbar], [role=navigation], [role=dialog], [role=tooltip], [tabindex]:not([tabindex="-1"]), [onclick], [draggable="true"], [data-git], [data-ck], [data-abt]';
  const YUZEY = '[data-abkisim="yok"], nav, .abm, .abe, .ab-balon, .ab-tut, .ab-ust, .ab-kulak, .ab-boy, .ab-menu, .ab-cip, .abi-ui, .abi-yuzey, .abp, .ab-pencere, .abv-ui, .ab-ic, .kg-hud, .abt-kart, .abt-ip, [data-ab-cark], .t9klavye-menu, .t9klavye-perde, ' + BIZIM;
  const KUTU_RE = /(?:^|[\s_-])(kutu|kart|card|adim|panel|uyari|ipucu|ozet|tanim|ornek|cozum|blok|box|callout|bilgi)(?:$|[\s_\d-])/i;
  const IMLEC = /^(auto|default|text|vertical-text|)$/;
  const TURLER = ['paragraf', 'baslik', 'madde', 'kutu', 'formul', 'sekil', 'tablo'];
  const TUR_AD = { paragraf: 'Paragraf', baslik: 'Başlık', madde: 'Madde', kutu: 'Bölüm', formul: 'Formül', sekil: 'Şekil', tablo: 'Tablo' };
  const sinif = (el) => (typeof el.className === 'string' ? el.className : (el.getAttribute('class') || ''));
  const buyukMu = (r) => r.height > innerHeight * 1.6 || r.width * r.height > innerWidth * innerHeight * 1.5;
  function ciplak(el) { for (let n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.data.trim().length > 1) return true; return false; }
  function turBul(el) {
    const a = el.getAttribute('data-abkisim'); if (a != null) return a === 'yok' ? null : (TURLER.indexOf(a) >= 0 ? a : 'kutu');
    const tag = el.tagName.toLowerCase();
    if (el.matches(FORMUL)) { if (el.hasAttribute('data-tex') && !el.matches('.katex-display, .formul-kap') && /^inline/.test(getComputedStyle(el).display)) return null; return 'formul'; }
    if (tag === 'svg') { if (el.ownerSVGElement) return null; const r = el.getBoundingClientRect(); return r.width > 40 && r.height > 40 ? 'sekil' : null; }
    if (tag === 'img' || tag === 'picture') { const r = el.getBoundingClientRect(); return r.width > 40 && r.height > 40 ? 'sekil' : null; }
    if (tag === 'figure' || el.classList.contains('sekil-kap')) return 'sekil';
    if (tag === 'table') return 'tablo';
    if (/^h[1-6]$/.test(tag)) return 'baslik';
    if (tag === 'li') return 'madde';
    if (tag === 'p' || tag === 'blockquote' || tag === 'pre' || tag === 'dd' || tag === 'dt') return 'paragraf';
    if (tag === 'details' || tag === 'section' || tag === 'article' || tag === 'aside' || KUTU_RE.test(sinif(el))) return 'kutu';
    if ((tag === 'div' || tag === 'span' || tag === 'center' || tag === 'address') && ciplak(el)) { const g = getComputedStyle(el).display; return /^inline|^contents$/.test(g) ? null : 'paragraf'; }
    return null;
  }
  function sarmal(el, tur) {
    if (tur === 'sekil') { const f = el.closest('figure, .sekil-kap'); if (f && !buyukMu(f.getBoundingClientRect())) el = f; }
    if (tur === 'formul') { let f = el; while (f.parentElement && f.parentElement.closest(FORMUL)) f = f.parentElement.closest(FORMUL); el = f; }
    if (tur === 'formul' || tur === 'tablo' || tur === 'sekil') {
      for (let i = 0; i < 2; i++) { const a = el.parentElement; if (!a || a === d.body || !/^(DIV|CENTER)$/.test(a.tagName) || a.childElementCount !== 1 || ciplak(a) || a.hasAttribute('data-abkisim')) break; el = a; }
    }
    return el;
  }
  function boyUygun(el, tur) {
    const r = el.getBoundingClientRect(); if (r.width < 16 || r.height < 10) return false;
    if (tur === 'kutu' || (tur === 'paragraf' && !/^(P|PRE|BLOCKQUOTE|DD|DT)$/.test(el.tagName))) return !buyukMu(r);
    return true;
  }
  function yuzeyde(t, k) { // sabit / yapışkan çubuk ya da kendi hareketini yöneten yüzey (touch-action: none)
    const va = innerWidth * innerHeight;
    for (let x = t, i = 0, ust = false; x && x !== d.body && x !== H && i < 48; x = x.parentElement, i++) {
      const cs = getComputedStyle(x);
      if (cs.touchAction === 'none') return true;
      if (cs.position === 'fixed' || (ust && cs.position === 'sticky')) { const r = x.getBoundingClientRect(); if (r.width * r.height < va * 0.55) return true; }
      if (x === k) ust = true;
    }
    return false;
  }
  function kisimBul(t) {
    if (!t || t.nodeType !== 1 || !t.closest) return null;
    if (t.closest(YUZEY)) return null;
    { const e = t.closest(ETK); if (e && e !== d.body && e !== H) return null; }
    try { const T = W.AbTerim; if (T && T.bul && T.bul(t)) return null; } catch (e) { /* yok */ }
    let cs; try { cs = getComputedStyle(t); } catch (e) { return null; }
    if (!IMLEC.test(cs.cursor || '')) return null;
    if (t.shadowRoot) return null;                       // gölge köklü bileşen (yerinde oynatıcı vb.) kendi dokunuşunu yönetir
    for (let el = t, i = 0; el && el !== d.body && el !== H && i < 48; el = el.parentElement, i++) {
      const tur = turBul(el); if (!tur) continue;
      const k = sarmal(el, tur);
      if (!boyUygun(k, tur)) continue;
      if (yuzeyde(t, k)) return null;
      if (tur !== 'sekil' && tur !== 'tablo' && (cs.userSelect || cs.webkitUserSelect) === 'none') { const ks = getComputedStyle(k); if ((ks.userSelect || ks.webkitUserSelect) === 'none') return null; }
      return { el: k, tur };
    }
    return null;
  }
  const secYap = (k) => ({ el: k.el, tur: k.tur, kim: kimlik(k.el) });

  // =====================================================================================================================
  // DURUMU KISMA UYGULA (işaret izi · yazı boyu · gizli + tutamaç · katlı bölüm)
  // =====================================================================================================================
  const ISLI = new Set(); let GOZ = null;
  const kendi = (fn) => { try { fn(); } catch (e) { /* yok */ } if (GOZ) { try { GOZ.takeRecords(); } catch (e) { /* yok */ } } };
  const BOY = [0.8, 0.9, 1, 1.12, 1.25, 1.4, 1.6, 1.8, 2.1], B0 = 2, BMIN = -B0, BMAX = BOY.length - 1 - B0;
  const ZOOM = (() => { try { return !!(W.CSS && CSS.supports && CSS.supports('zoom', '1.2')); } catch (e) { return false; } })();
  const YAZI_TUR = { paragraf: 1, baslik: 1, madde: 1 };
  const turEl = (el) => el.__abksTur || turBul(el) || 'kutu';
  function yaziliMi(s) { if (s.tur !== 'sekil') return true; return !!s.el.querySelector('figcaption, text, foreignObject'); }
  function pxBoy(el, f) { el.style.removeProperty('font-size'); if (f === 1) return; const b = parseFloat(getComputedStyle(el).fontSize) || 16; el.style.setProperty('font-size', (Math.round(b * f * 10) / 10) + 'px', 'important'); }
  function boyUygula(el, b, tur) {
    const f = BOY[B0 + b] || 1;
    if (b) el.setAttribute('data-abks-b', b); else el.removeAttribute('data-abks-b');
    if (tur === 'sekil') {
      for (const c of el.querySelectorAll('figcaption')) pxBoy(c, f);
      for (const t of el.querySelectorAll('svg text')) {
        let b0 = parseFloat(t.getAttribute('data-abks-f0')); if (!b0) { b0 = parseFloat(getComputedStyle(t).fontSize) || 0; if (!b0) continue; t.setAttribute('data-abks-f0', b0); }
        if (f === 1) { t.style.removeProperty('font-size'); t.removeAttribute('data-abks-f0'); } else t.style.setProperty('font-size', (Math.round(b0 * f * 100) / 100) + 'px', 'important');
      }
    } else if (YAZI_TUR[tur] || !ZOOM) pxBoy(el, f);
    else if (f === 1) el.style.removeProperty('zoom'); else el.style.setProperty('zoom', String(f));
    // büyüyen kısım sayfayı yana taşırıyorsa taşma kısmın içinde kalır
    el.removeAttribute('data-abks-tas');
    if (f > 1 && H.scrollWidth > H.clientWidth + 2) el.setAttribute('data-abks-tas', '');
  }
  function icMi(el) { // iz kutunun içine mi çizilsin (dolgulu kutu ya da solunda yer yok)
    const cs = getComputedStyle(el); if (parseFloat(cs.paddingLeft) >= 8) return true;
    const r = el.getBoundingClientRect(); if (r.left < 4) return true;
    for (let x = el.parentElement, i = 0; x && x !== H && i < 8; x = x.parentElement, i++) { const o = getComputedStyle(x).overflowX; if (o && o !== 'visible') return r.left - x.getBoundingClientRect().left - x.clientLeft < 4; }
    return false;
  }
  function tutamacBul(el) { const t = el.previousElementSibling; return t && t.__abksEl === el ? t : null; }
  function tutamacKoy(el) {
    if (tutamacBul(el) || !el.parentNode) return;
    let sat = false; try { el.removeAttribute('data-abks-g'); sat = /^inline/.test(getComputedStyle(el).display); } catch (e) { sat = false; }
    const t = d.createElement(sat ? 'span' : 'div');
    t.className = 'abks-tut' + (sat ? ' abks-sat' : ''); t.__abksEl = el;
    t.setAttribute('role', 'button'); t.tabIndex = 0; t.setAttribute('data-abkisim', 'yok'); t.setAttribute('data-abmenu', 'yok');
    const m = ilkMetin(el, 44); t.setAttribute('aria-label', 'Gizli kısım' + (m ? ': ' + m : '') + ' · göster');
    el.parentNode.insertBefore(t, el);
  }
  function tutamacSil(el) { const t = tutamacBul(el); if (t) t.remove(); }
  function bolumOgeleri(h) { // başlığın bölümü: sonraki eş ya da daha üst düzey başlığa dek olan kardeşler
    const dz = +h.tagName[1] || 6, sec = Array.from({ length: dz }, (_, i) => 'h' + (i + 1)).join(',');
    let p = h, O = [];
    for (let i = 0; i < 3; i++) {
      O = [];
      for (let x = p.nextElementSibling; x; x = x.nextElementSibling) {
        if (x.matches(sec) || x.querySelector(sec)) break;
        if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(x.tagName) || x.matches('.abks, .abks-cip, .abks-liste, .abp, .abm')) continue;
        O.push(x);
      }
      if (O.length) break;
      const a = p.parentElement; if (!a || a === d.body || a.querySelectorAll('h1,h2,h3,h4,h5,h6').length !== 1) break;
      p = a;
    }
    return { tepe: p, L: O };
  }
  function katUygula(el, kim, ac) {
    const iz = fnv(kim);
    for (const x of d.querySelectorAll('[data-abks-kat="' + iz + '"]')) x.removeAttribute('data-abks-kat');
    if (ac && /^H[1-6]$/.test(el.tagName)) { el.setAttribute('data-abks-k', ''); for (const x of bolumOgeleri(el).L) x.setAttribute('data-abks-kat', iz); } else el.removeAttribute('data-abks-k');
  }
  function elUygula(el, kim, tur) {
    const s = durumAl(kim) || {}, dz = isaretAl(kim);
    const HEP = IS() ? isaretler(kim) : [], by = HEP.filter(bayrakMi)[0] || null, du = HEP.filter((k) => !bayrakMi(k))[0] || null, sdK = (k) => Math.max(1, Math.min(3, (k && k.sd) || 2)), br = by ? (IS().al(by.isaret) || {}).renk || '' : '';   // bayrak işareti (soru, tuzak…): sağ kenarda ince renk çizgisi
    if (tur) el.__abksTur = tur; el.__abksKim = kim;
    kendi(() => {
      if (br) { el.setAttribute('data-abks-e', by.isaret); el.style.setProperty('--abks-e', br); el.style.setProperty('--abks-ew', [0, 2, 4, 8][sdK(by)] + 'px'); } else if (el.hasAttribute('data-abks-e')) { el.removeAttribute('data-abks-e'); el.style.removeProperty('--abks-e'); el.style.removeProperty('--abks-ew'); }
      if (dz) el.style.setProperty('--abks-w', [0, 2, 5, 9][sdK(du)] + 'px'); else el.style.removeProperty('--abks-w');
      if (dz) { el.setAttribute('data-abks-d', dz); if (icMi(el)) el.setAttribute('data-abks-ic', ''); else el.removeAttribute('data-abks-ic'); } else { el.removeAttribute('data-abks-d'); el.removeAttribute('data-abks-ic'); }
      if ((s.b | 0) !== (+el.getAttribute('data-abks-b') || 0) || (s.b && turEl(el) === 'sekil')) boyUygula(el, s.b | 0, turEl(el));
      if (s.g) { tutamacKoy(el); el.setAttribute('data-abks-g', ''); } else if (el.hasAttribute('data-abks-g')) { el.removeAttribute('data-abks-g'); tutamacSil(el); }
      if (s.k) katUygula(el, kim, true); else if (el.hasAttribute('data-abks-k')) katUygula(el, kim, false);
    });
    if (dz || br || s.g || s.b || s.k) ISLI.add(el); else ISLI.delete(el);
  }
  function uygulaHepsi() {
    const S = sayfaV(), T = tikHepsi(), ist = new Set(Object.keys(S));
    for (const a in T) if (a.indexOf(tikOn) === 0 && T[a] && T[a].d > 0 && T[a].d < 4) ist.add(a.slice(tikOn.length));
    { const I = IS(); if (I && typeof I.bul === 'function') { try { const B = I.bul({ tur: 'tik', hedefOnEk: tikOn }) || []; ISN = B.length; B.forEach((k) => { if (k && k.hedef && !k.sil) ist.add(String(k.hedef).slice(tikOn.length)); }); } catch (e) { /* yok */ } } }
    const M = ist.size ? bulHepsi(ist) : new Map(), bulunan = new Set(M.values());
    for (const el of Array.from(ISLI)) { if (!el.isConnected) { ISLI.delete(el); continue; } if (!bulunan.has(el)) elUygula(el, el.__abksKim || kimlik(el)); }
    M.forEach((el, kim) => elUygula(el, kim));
    // sahipsiz tutamaç (kısmı yeniden çizilmiş) kalmasın
    kendi(() => { for (const t of d.querySelectorAll('.abks-tut')) if (!t.__abksEl || !t.__abksEl.isConnected || !t.__abksEl.hasAttribute('data-abks-g') || t.nextElementSibling !== t.__abksEl) t.remove(); });
    cipGuncelle(false);
  }
  let uyZ = 0, uySon = 0;
  function uygulaPlan(hemen) { if (uyZ) return; const bekle = hemen ? 0 : Math.max(320, 900 - (simdi() - uySon)); uyZ = setTimeout(() => { uyZ = 0; uySon = simdi(); uygulaHepsi(); }, bekle); }
  const isVar = () => ISLI.size > 0 || ISN > 0 || Object.keys(sayfaV()).length > 0 || oku(TIK) != null && (oku(TIK) || '').indexOf('"' + tikOn) >= 0;
  function gozKur() {
    if (GOZ || !d.body || !W.MutationObserver) return;
    GOZ = new MutationObserver((L) => {
      if (!isVar()) return;
      for (const m of L) {
        if (bizimMi(m.target)) continue;
        for (const n of m.addedNodes) if (n.nodeType === 1 && !bizimMi(n)) { uygulaPlan(); return; }
      }
    });
    GOZ.observe(d.body, { childList: true, subtree: true });
  }

  // ---- işaret / gizle / boy / katla / odak ----
  function isaretle(s, dz) { isaretKoy(s.kim, dz); elUygula(s.el, s.kim, s.tur); }
  function gizle(L) { L.forEach((s) => { durumKoy(s.kim, 'g', 1); elUygula(s.el, s.kim, s.tur); }); GERI = null; cipGuncelle(true); olay('gizle', { n: L.length }); }
  function gizliler() { return Array.from(ISLI).filter((el) => el.isConnected && el.hasAttribute('data-abks-g')); }
  function gosterBir(el) {
    const kim = el.__abksKim || kimlik(el); durumKoy(kim, 'g', 0); elUygula(el, kim); parlat(el); cipGuncelle(false); olay('goster', { n: 1 });
  }
  let GERI = null, ODAK = null;
  function hepsiniGoster() {
    const L = gizliler(); if (ODAK) odakla(null);
    if (!L.length) { cipGuncelle(false); return 0; }
    GERI = { L: L.map((el) => ({ el, kim: el.__abksKim || kimlik(el) })), t: simdi() };
    GERI.L.forEach((x) => { durumKoy(x.kim, 'g', 0); elUygula(x.el, x.kim); parlat(x.el); });
    cipGuncelle(true); olay('goster', { n: L.length });
    return L.length;
  }
  function geriAl() { const G = GERI; GERI = null; if (!G) return; G.L.forEach((x) => { if (!x.el.isConnected) return; durumKoy(x.kim, 'g', 1); elUygula(x.el, x.kim); }); cipGuncelle(true); }
  function parlat(el) { if (azHareket()) return; try { el.setAttribute('data-abks-yeni', ''); setTimeout(() => el.removeAttribute('data-abks-yeni'), 1100); } catch (e) { /* yok */ } }
  const boyAl = (s) => { const x = durumAl(s.kim); return x && x.b ? x.b | 0 : 0; };
  function boyDegis(s, yon) { const b = sinir(boyAl(s) + yon, BMIN, BMAX); durumKoy(s.kim, 'b', b); elUygula(s.el, s.kim, s.tur); olay('boy', { b }); }
  function katla(el, kim, ac) { durumKoy(kim, 'k', ac ? 1 : 0); elUygula(el, kim, 'baslik'); }
  function odakla(h) { // «yalnız bunu göster»: aynı düzeydeki öbür kısımlar bu oturum için gizlenir
    if (ODAK) { const E = ODAK.L; ODAK = null; kendi(() => E.forEach((x) => x.removeAttribute('data-abks-odak'))); }
    if (h) {
      const B = bolumOgeleri(h), L = [];
      let tut = new Set([B.tepe].concat(B.L)), a = B.tepe.parentElement;
      for (let i = 0; a && i < 5; i++) { // bölüm kendi kutusunda tek başınaysa (kart içi başlık) bir üst düzeye çıkılır: kutunun kardeşleri gizlenir
        for (let x = a.firstElementChild; x; x = x.nextElementSibling) {
          if (tut.has(x) || /^(SCRIPT|STYLE|LINK|TEMPLATE|NAV|HEADER|FOOTER)$/.test(x.tagName) || x.matches(YUZEY) || x.matches('.abm-bildir, [hidden]')) continue;
          const cs = getComputedStyle(x); if (cs.position === 'fixed' || cs.position === 'sticky' || cs.display === 'none') continue;
          L.push(x);
        }
        if (L.length || a === d.body || !a.parentElement || a.parentElement === H) break;
        tut = new Set([a]); a = a.parentElement;
      }
      if (L.length) { ODAK = { el: h, L }; kendi(() => L.forEach((x) => x.setAttribute('data-abks-odak', ''))); try { h.scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' }); } catch (e) { /* yok */ } }
    }
    cipGuncelle(!!ODAK);
  }

  // =====================================================================================================================
  // GÖRÜNÜM: stil · hap · liste · «N gizli» çipi
  // =====================================================================================================================
  const svg = (ic) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>`;
  const ikon = (x) => { x = String(x || ''); if (/^\s*<svg/i.test(x)) return x; return svg(x.indexOf('<') >= 0 ? x : `<path d="${esc(x)}"/>`); };
  const GOZ_YOL = 'M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12z';
  const IK = {
    goz: `<path d="${GOZ_YOL}"/><circle cx="12" cy="12" r="2.7"/>`,
    saat: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.1 2"/>',
    tamam: '<circle cx="12" cy="12" r="8.6"/><path d="M8.2 12.4l2.7 2.7 5-5.6"/>',
    gizle: `<path d="${GOZ_YOL}"/><circle cx="12" cy="12" r="2.7"/><path d="M4.5 4.5l15 15"/>`,
    pencere: '<rect x="3.4" y="8" width="12.6" height="11.4" rx="2.2"/><path d="M8 8V6.4a2 2 0 0 1 2-2h8.6a2 2 0 0 1 2 2v7.4a2 2 0 0 1-2 2H16"/>',
    aEksi: '<path d="M3.6 17.6 8 7l4.4 10.6M5.2 13.9h5.6M15.4 12.4h5"/>',
    aArti: '<path d="M3 18.4 8.2 5.6l5.2 12.8M4.9 13.9h6.6M17.8 9.4v6M14.8 12.4h6"/>',
    arti: '<path d="M12 5.4v13.2M5.4 12h13.2"/>',
    uc: '<circle cx="5.6" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="18.4" cy="12" r="1.35" fill="currentColor" stroke="none"/>',
    liste: '<path d="M9.4 7h10M9.4 12h10M9.4 17h10"/><circle cx="5" cy="7" r="1.1" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="5" cy="17" r="1.1" fill="currentColor" stroke="none"/>',
    kopya: '<rect x="8.6" y="8.6" width="11" height="11" rx="2.2"/><path d="M5.4 15.4V6.6a2 2 0 0 1 2-2h8"/>',
    buyut: '<path d="M14 4.4h5.6V10M19.6 4.4 13 11M10 19.6H4.4V14M4.4 19.6 11 13"/>',
    okAsagi: '<path d="M6 9.4l6 6 6-6"/>',
    okSag: '<path d="M9.4 6l6 6-6 6"/>',
    odak: '<circle cx="12" cy="12" r="2.9"/><path d="M4.4 9V6.4a2 2 0 0 1 2-2H9M15 4.4h2.6a2 2 0 0 1 2 2V9M19.6 15v2.6a2 2 0 0 1-2 2H15M9 19.6H6.4a2 2 0 0 1-2-2V15"/>',
    geri: '<path d="M8.6 6.4 4.4 10.6l4.2 4.2M4.8 10.6h9.4a5 5 0 0 1 0 10h-2.6"/>',
    isaret: '<path d="M7.4 4.4h9.2a1.3 1.3 0 0 1 1.3 1.3v13.9L12 15.6l-5.9 4V5.7a1.3 1.3 0 0 1 1.3-1.3z"/>',
    yazi: '<path d="M2.8 18.2 6.5 9l3.7 9.2M4.2 15h4.6M12.4 18.2 16.9 6l4.5 12.2M14 14.4h5.8"/>',
    sifirla: '<path d="M5.3 12.6a6.8 6.8 0 1 0 1.9-5.3"/><path d="M4.6 4.9v4.5h4.5"/>',
    kaldir: '<circle cx="12" cy="12" r="8.6"/><path d="M9.1 9.1l5.8 5.8M14.9 9.1l-5.8 5.8"/>',
    okSol: '<path d="M14.6 6l-6 6 6 6"/>',
    cokSec: '<rect x="4" y="4" width="16" height="16" rx="4.4" stroke-dasharray="3.2 2.7"/><path d="M12 8.7v6.6M8.7 12h6.6"/>',
    tik: '<path d="M5.4 12.6l4.2 4.2 9-9.6"/>',
  };
  const AD = ['', 'Göz attım', 'Sonra bakacağım', 'Tamam'];
  const Z = 2147482400;
  const HV = 'var(--abks-h,0 0 #0000)';   // seçili kısmın ışığı: işaret çizgisi olan kısımda çizginin yanına eklenir (miras kalmaz)
  function stil() {
    if (d.getElementById('abks-stil')) return;
    const s = d.createElement('style'); s.id = 'abks-stil';
    s.textContent = `
.abks,div.abks-cip button,.abks-liste{background:rgba(255,255,255,.84);color:#1d1d1f;-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);box-shadow:0 10px 30px rgba(15,23,42,.16),0 1px 4px rgba(15,23,42,.1),0 0 0 .5px rgba(15,23,42,.12);font:500 16px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
div.abks-cip button{font-size:14px;font-weight:600}
.abks-koyu.abks,div.abks-koyu.abks-cip button,.abks-koyu.abks-liste{background:rgba(44,44,46,.86);color:#f5f5f7;box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 .5px rgba(255,255,255,.16)}
.abks{position:fixed;left:0;top:0;z-index:${Z};box-sizing:border-box;display:flex;align-items:center;gap:1px;height:42px;max-width:calc(100vw - 16px);padding:0 4px;margin:0;border-radius:21px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:manipulation;opacity:0;transform:scale(.94);transform-origin:var(--abks-o,100% 100%);transition:opacity .13s ease,transform .18s cubic-bezier(.2,.9,.3,1.25)}
.abks::-webkit-scrollbar{display:none}
.abks[hidden],.abks-cip[hidden],.abks-liste[hidden]{display:none!important}
.abks.abks-acik{opacity:1;transform:none}
.abks button{all:unset;box-sizing:border-box;position:relative;flex:none;display:inline-grid;place-items:center;width:34px;height:34px;border-radius:17px;cursor:pointer;color:inherit;transition:background .12s,color .12s,transform .12s}
.abks button:hover{background:rgba(120,120,128,.16)}
.abks button:active{transform:scale(.9);background:rgba(120,120,128,.26)}
.abks button:focus-visible{outline:2px solid #0a84ff;outline-offset:-2px}
.abks button[aria-pressed=true]{background:#0a84ff;color:#fff}
.abks button[data-e=d1][aria-pressed=true]{background:#8e8e93}
.abks button[data-e=d2][aria-pressed=true]{background:#ff9f0a}
.abks button[data-e=d3][aria-pressed=true]{background:#30b455}
.abks button[data-d="1"]{background:#8e8e93;color:#fff}
.abks button[data-d="2"]{background:#ff9f0a;color:#fff}
.abks button[data-d="3"]{background:#30b455;color:#fff}
.abks button[aria-expanded=true]{background:rgba(120,120,128,.24)}
.abks button[data-e=geri]{width:28px;opacity:.6}
.abks button[data-e=geri]:hover{opacity:1}
.abks button[data-nokta]::before{content:"";position:absolute;right:4px;top:4px;width:6px;height:6px;border-radius:3px;background:#0a84ff}
.abks button[aria-disabled=true]{opacity:.28;pointer-events:none}
.abks button[data-rozet]:not([data-rozet=""])::after{content:attr(data-rozet);position:absolute;right:-1px;top:-1px;min-width:15px;height:15px;padding:0 3px;box-sizing:border-box;border-radius:8px;background:#ff3b30;color:#fff;font:700 10px/15px system-ui,sans-serif;text-align:center}
.abks svg,.abks-cip svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.abks i{flex:none;width:1px;height:18px;margin:0 3px;background:currentColor;opacity:.16}
.abks.abks-dok{height:48px;border-radius:24px}.abks.abks-dok button{width:42px;height:40px;border-radius:20px}.abks.abks-dok button[data-e=geri]{width:34px}
.abks.abks-sik button{width:32px}.abks.abks-sik i{margin:0}
.abks-liste{position:fixed;left:0;top:0;z-index:${Z + 1};box-sizing:border-box;display:flex;flex-direction:column;min-width:200px;max-width:min(300px,calc(100vw - 16px));max-height:min(60vh,420px);overflow:auto;overscroll-behavior:contain;padding:5px;border-radius:14px;animation:abksListe .14s ease-out}
@keyframes abksListe{0%{opacity:0;transform:translateY(-4px)}100%{opacity:1;transform:none}}
.abks-liste button{all:unset;box-sizing:border-box;flex:none;display:flex;align-items:center;gap:10px;min-height:40px;padding:0 10px;border-radius:9px;cursor:pointer;font-size:16px;line-height:1.25}
.abks-liste button span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.abks-liste svg{flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;opacity:.78;pointer-events:none}
.abks-liste button>svg.abks-uc{width:14px;height:14px;opacity:.42}
.abks-liste button:hover,.abks-liste button:focus-visible{background:rgba(120,120,128,.18)}
.abks-liste button[aria-checked=true]{color:#0a84ff}.abks-koyu.abks-liste button[aria-checked=true]{color:#64b5ff}
.abks-liste button[aria-checked=true]>svg.abks-uc{opacity:1}
.abks-kat{flex:none;padding:7px 10px 2px;font-size:12.5px;font-weight:600;letter-spacing:.02em;opacity:.5}
.abks-kat:not(:first-child){margin-top:4px;padding-top:9px;border-top:.5px solid rgba(120,120,128,.3)}
.abks-liste .abks-ust{font-weight:600}
.abks-cizgi{flex:none;height:.5px;margin:3px 6px;background:rgba(120,120,128,.34)}
.abks-cip{position:fixed;z-index:${Z - 60};left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;gap:6px}
.abks-cip:not(.abks-yeni):not(:hover):not(:focus-within) .abks-ek{display:none}
.abks-cip:not(.abks-yeni) button{height:30px;padding:0 10px 0 8px;border-radius:15px}
.abks-cip[data-yer=sag]{left:auto;right:14px;transform:none}.abks-cip[data-yer=sol]{left:14px;transform:none}
.abks-cip[data-yer=ust]{bottom:auto;top:calc(64px + env(safe-area-inset-top,0px))}
.abks-cip button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 13px 0 10px;border-radius:17px;cursor:pointer;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.abks-cip button:focus-visible{outline:2px solid #0a84ff;outline-offset:2px}
.abks-cip button:active{transform:scale(.95)}
.abks-tut{display:block;position:relative;box-sizing:border-box;flex:0 0 auto;width:auto;min-width:30px;height:18px;margin:1px 0;padding:0;border:0;background:none;color:#8e8e93;cursor:pointer;list-style:none;-webkit-tap-highlight-color:transparent}
.abks-tut::before{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:currentColor;opacity:.24}
.abks-tut::after{content:"";position:absolute;left:50%;top:50%;width:32px;height:4px;margin:-2px 0 0 -16px;border-radius:2px;background:currentColor;opacity:.62;transition:width .15s,margin .15s,background .15s,opacity .15s}
.abks-tut:hover::after,.abks-tut:focus-visible::after{width:48px;margin-left:-24px;background:#0a84ff;opacity:1}
.abks-tut:focus-visible{outline:2px solid #0a84ff;outline-offset:1px;border-radius:5px}
.abks-tut.abks-sat{display:inline-block;width:32px;vertical-align:middle}
@media (pointer:coarse){.abks-tut{height:24px}}
[data-abks-g],[data-abks-kat],[data-abks-odak]{display:none!important}
@property --abks-h{syntax:"*";inherits:false}
@property --abks-a{syntax:"<number>";inherits:false;initial-value:1}
[data-abks-sec],.abks-kay{--abks-h:0 0 13px 7px rgba(120,120,128,calc(.16*var(--abks-a,1)));box-shadow:var(--abks-h)!important}
[data-abks-sec]:not([data-abks-sec~=dolu]),.abks-kay{background-image:radial-gradient(70% 120% at 50% 42%,rgba(255,255,255,calc(.5*var(--abks-a,1))),rgba(255,255,255,0)),linear-gradient(rgba(120,120,128,calc(.16*var(--abks-a,1))),rgba(120,120,128,calc(.16*var(--abks-a,1))))!important}
[data-abks-sec~=buyuk]:not([data-abks-sec~=dolu]){background-image:linear-gradient(rgba(120,120,128,calc(.07*var(--abks-a,1))),rgba(120,120,128,calc(.07*var(--abks-a,1))))!important}
[data-abks-sec~=dolu]{--abks-h:0 0 15px 7px rgba(120,120,128,calc(.3*var(--abks-a,1)))}
[data-abks-sec~=koyu],.abks-kay.abks-koyu{--abks-h:0 0 14px 7px rgba(235,235,245,calc(.11*var(--abks-a,1)))}
[data-abks-sec~=koyu]:not([data-abks-sec~=dolu]),.abks-kay.abks-koyu{background-image:radial-gradient(70% 120% at 50% 42%,rgba(255,255,255,calc(.07*var(--abks-a,1))),rgba(255,255,255,0)),linear-gradient(rgba(235,235,245,calc(.13*var(--abks-a,1))),rgba(235,235,245,calc(.13*var(--abks-a,1))))!important}
[data-abks-sec~=koyu][data-abks-sec~=dolu]{--abks-h:0 0 15px 7px rgba(235,235,245,calc(.22*var(--abks-a,1)))}
[data-abks-sec~=y]{border-radius:12px!important}
.ci-bakislar .ci-acg{position:relative;z-index:1}
.abks-kay{position:fixed;left:0;top:0;z-index:${Z - 2};box-sizing:border-box;margin:0;pointer-events:none;border-radius:12px}
@media (forced-colors:active){[data-abks-sec]{outline:2px solid Highlight!important;outline-offset:2px!important}}
[data-abks-d="1"]{box-shadow:-3px 0 0 0 rgba(142,142,147,.75),${HV}!important}
[data-abks-d="2"]{box-shadow:-3px 0 0 0 #ff9f0a,${HV}!important}
[data-abks-d="3"]{box-shadow:-3px 0 0 0 #30b455,${HV}!important}
[data-abks-ic][data-abks-d="1"]{box-shadow:inset 3px 0 0 0 rgba(142,142,147,.75),${HV}!important}
[data-abks-ic][data-abks-d="2"]{box-shadow:inset 3px 0 0 0 #ff9f0a,${HV}!important}
[data-abks-ic][data-abks-d="3"]{box-shadow:inset 3px 0 0 0 #30b455,${HV}!important}
html.abt-kapali [data-abks-d]{box-shadow:var(--abks-h,none)!important}
[data-abks-tas]{max-width:100%;overflow-x:auto}
[data-abks-k]::after{content:"";display:inline-block;width:.42em;height:.42em;margin-left:.55em;border-right:.12em solid currentColor;border-bottom:.12em solid currentColor;transform:rotate(-45deg);opacity:.45;vertical-align:.12em}
[data-abks-yeni]{animation:abksYeni 1s ease-out}
@keyframes abksYeni{0%{outline:7px solid rgba(120,120,128,.34);outline-offset:0}100%{outline:7px solid rgba(120,120,128,0);outline-offset:7px}}
.abp-ic.abks-pn{padding:14px 18px}.abks-pn>*{max-width:100%;margin-top:0!important;margin-bottom:0!important}
.abks-pn img,.abks-pn canvas,.abks-pn video{max-width:100%;height:auto}
.abks-pn-sekil{display:grid;place-items:center}.abks-pn-sekil svg,.abks-pn-sekil img{width:100%;height:auto;max-height:100%}
.abks-pn-formul{display:grid;place-items:center;font-size:1.45em;overflow:auto}.abks-pn-formul>*{max-width:none}
.abks-pn-tablo{overflow:auto}
@media (prefers-reduced-motion:reduce){.abks,.abks button,.abks-cip,.abks-tut::after{transition:none}}
@media print{.abks,.abks-cip,.abks-liste,.abks-tut,.abks-kay{display:none!important}[data-abks-sec]{--abks-a:0;outline:0!important}}`;
    (d.head || H).appendChild(s);
  }
  // AbIsaret varken renkler sözlükten (göz attım · baktım · anladım her yerde aynı renk); bayrak işareti sağ kenarda ince çizgi
  function isStil() {
    const I = IS(); if (!I || d.getElementById('abks-stil-is')) return;
    stil();
    const rk = (n, y) => { let t = null; try { t = I.al(DZ_IS[n]); } catch (e) { t = null; } return String(t && t.renk ? t.renk : y).replace(/[^#\w(),.%\s-]/g, ''); };
    const C = ['', rk(1, '#8e8e93'), rk(2, '#0a84ff'), rk(3, '#34c759')], E = 'inset calc(-1*var(--abks-ew,4px)) 0 0 0 var(--abks-e)', SL = 'calc(-1*var(--abks-w,5px)) 0 0 0 ', SI = 'inset var(--abks-w,5px) 0 0 0 ';   // kalınlık = şiddet (1–3)
    let c = `[data-abks-e]{box-shadow:${E},${HV}!important}`;
    for (let n = 1; n < 4; n++) {
      c += `[data-abks-d="${n}"]{box-shadow:${SL}${C[n]},${HV}!important}[data-abks-ic][data-abks-d="${n}"]{box-shadow:${SI}${C[n]},${HV}!important}`
        + `[data-abks-e][data-abks-d="${n}"]{box-shadow:${SL}${C[n]},${E},${HV}!important}[data-abks-e][data-abks-ic][data-abks-d="${n}"]{box-shadow:${SI}${C[n]},${E},${HV}!important}`
        + `.abks button[data-d="${n}"],.abks button[data-e=d${n}][aria-pressed=true]{background:${C[n]}}`;
    }
    c += 'html.abt-kapali [data-abks-e],html.abt-kapali [data-abks-e][data-abks-d],html.abt-kapali [data-abks-e][data-abks-ic][data-abks-d]{box-shadow:var(--abks-h,none)!important}'
      + '.abks button .abks-rz{pointer-events:none}@media print{[data-abks-e]{box-shadow:none!important}}';
    const s = d.createElement('style'); s.id = 'abks-stil-is'; s.textContent = c; (d.head || H).appendChild(s);
  }

  // ---- hap ----
  const SAG = [];
  let HAP = null, LISTE = null, SEC = [], ACIK = false, COK = false, YER = '', NOKTA = null, OZGU = [], kapZ = 0, acZ = 0;
  let SABIT = null, GEZ_T = 0, GEZ_Y = 0, gezZ = 0;   // kısımdan kısma gezerken: hapın sabit yeri · süren kaydırmanın bitişi · yön · son yerleşim saati
  let DAL = '', LKOK = null, LYOL = [], LSAT = [];   // DAL: hapın açık alt dalı ('' kök | 'isaret' | 'yazi') · «Daha» listesi: kök bölümler, alt dal yığını, çizili satırlar
  const kat = () => { const f = d.fullscreenElement || d.webkitFullscreenElement; return f && f !== H && f !== d.body && f.tagName !== 'IFRAME' && f.tagName !== 'VIDEO' ? f : (d.body || H); };
  function hapEl() {
    if (HAP) return HAP;
    stil();
    HAP = d.createElement('div'); HAP.className = 'abks'; HAP.hidden = true;
    HAP.setAttribute('role', 'group');   // «toolbar» DEĞİL: kume.js araç satırlarına küçültme düğmesi ekler
    HAP.setAttribute('aria-label', 'Kısım eylemleri'); HAP.setAttribute('data-abkisim', 'yok'); HAP.setAttribute('data-abmenu', 'yok');
    HAP.addEventListener('mousedown', (e) => e.preventDefault());
    HAP.addEventListener('contextmenu', (e) => e.preventDefault());
    const calis = (b, kl) => { if (ACIK && b.getAttribute('aria-disabled') !== 'true') eylem(b.getAttribute('data-e'), b, kl); };
    HAP.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('button[data-e]') : null; if (!b) return;
      e.preventDefault(); e.stopPropagation();
      if (e.detail !== 0 && simdi() - dokSon < 600) return;   // dokunuşta eylem parmak kalkınca çalıştı
      calis(b, e.detail === 0);
    });
    dokunBagla(HAP, 'button[data-e]', calis);
    let kx = null;   // hapın üstünde yana kaydırma: sola = sonraki, sağa = önceki kısım (hap sığmayıp kendi içinde kayıyorsa yok)
    HAP.addEventListener('touchstart', (e) => { const p = e.touches.length === 1 ? e.touches[0] : null; kx = p && HAP.scrollWidth <= HAP.clientWidth + 1 ? { x: p.clientX, y: p.clientY } : null; }, { passive: true });
    HAP.addEventListener('touchcancel', () => { kx = null; }, { passive: true });
    HAP.addEventListener('touchend', (e) => { const k = kx, p = e.changedTouches[0]; kx = null; if (!k || !p || e.touches.length) return; const dx = p.clientX - k.x; if (Math.abs(dx) > 32 && Math.abs(dx) > 1.4 * Math.abs(p.clientY - k.y)) gez(dx < 0 ? 1 : -1, { parmak: true }); }, { passive: true });
    HAP.addEventListener('keydown', (e) => {
      const B = Array.from(HAP.querySelectorAll('button:not([aria-disabled=true])')), i = B.indexOf(d.activeElement);
      let j = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % B.length; else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + B.length) % B.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = B.length - 1;
      if (j >= 0 && B[j]) { e.preventDefault(); e.stopPropagation(); B[j].focus(); }
    });
    return HAP;
  }
  // Dokunuşta eylem parmak kalkınca çalışır: art arda hızlı dokunuşlar (A+ A+ A+) tarayıcının çift dokunuş beklemesine takılmaz; ardından gelecek tık doğmaz
  let dokSon = -1e9;
  function dokunBagla(kap, sec, calis) {
    let b0 = null;
    kap.addEventListener('touchstart', (e) => { const t = e.touches.length === 1 ? e.touches[0] : null, b = t && e.target.closest ? e.target.closest(sec) : null; b0 = b ? { b, x: t.clientX, y: t.clientY, t: simdi() } : null; }, { passive: true });
    kap.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (b0 && t && Math.hypot(t.clientX - b0.x, t.clientY - b0.y) > 12) b0 = null; }, { passive: true });
    kap.addEventListener('touchcancel', () => { b0 = null; }, { passive: true });
    kap.addEventListener('touchend', (e) => {
      const q = b0; b0 = null; if (!q || e.touches.length || simdi() - q.t > 700 || !q.b.isConnected) return;
      if (e.cancelable) e.preventDefault();
      sonTur = 'touch'; dokSon = simdi();
      calis(q.b, false);
    }, { passive: false });
  }
  const dug = (id, ad, ic, o) => { o = o || {}; return `<button type="button" tabindex="-1" data-e="${id}" aria-label="${esc(ad)}"${o.basili != null ? ` aria-pressed="${!!o.basili}"` : ''}${o.dal ? ' aria-haspopup="true" aria-expanded="false"' : ''}${o.durum ? ` data-d="${o.durum | 0}"` : ''}${o.nokta ? ' data-nokta=""' : ''}${o.kapali ? ' aria-disabled="true"' : ''}${o.rozet ? ` data-rozet="${esc(o.rozet)}"` : ''}>${ikon(ic)}</button>`; };
  function ozguTopla() {
    if (!SEC.length) return [];
    const hepsi = SEC.map((s) => s.el), cok = SEC.length > 1, r0 = SEC[SEC.length - 1].el.getBoundingClientRect();
    const P = SEC.map((s) => {
      const h = { el: s.el, tur: s.tur, kim: s.kim, hepsi, cok, x: NOKTA ? r0.left + NOKTA.dx : r0.left + r0.width / 2, y: NOKTA ? r0.top + NOKTA.dy : r0.top }, O = [];
      for (const g of SAG) { let R = null; try { R = g.fn(h); } catch (e) { R = null; } if (Array.isArray(R)) for (const o of R) if (o && o.id && o.ad && typeof o.yap === 'function' && !O.some((x) => x.id === o.id)) O.push({ o, h }); }
      return O;
    });
    return P[0].filter((a) => P.every((Q) => Q.some((x) => x.o.id === a.o.id))).slice(0, 12).map((a) => ({
      id: a.o.id, ad: a.o.ad, simge: a.o.simge, basili: a.o.basili, acik: !!a.o.acik, kategori: a.o.kategori ? String(a.o.kategori) : '',
      alt: a.o.alt && !cok ? () => (typeof a.o.alt === 'function' ? a.o.alt(a.h) : a.o.alt) : null,
      calis: () => { for (const Q of P) { const x = Q.find((y) => y.o.id === a.o.id); try { x.o.yap(x.h); } catch (e) { /* sağlayıcı hatası hapı bozmaz */ } } },
    }));
  }
  // İÇ İÇE KALIP: kökte en çok 5 simge (İşaretle · Gizle · Pencere · Yazı · Daha); İşaretle ve Yazı kendi alt dalına döner («‹» + seçenekler), Daha kategorili liste açar
  const DZ_IK = ['', IK.goz, IK.saat, IK.tamam];
  function hapCiz() {
    const cok = SEC.length > 1, AYR = '<i></i>';
    const D = SEC.map((s) => isaretAl(s.kim)), dz = D.every((x) => x === D[0]) ? D[0] : -1;
    const B = SEC.map(boyAl), yazili = SEC.some(yaziliMi);
    OZGU = ozguTopla();
    if (DAL === 'yazi' && !yazili) DAL = '';
    let h;
    if (DAL === 'isaret') {
      h = dug('geri', 'Geri', IK.okSol) + AYR + dug('d1', AD[1], IK.goz, { basili: dz === 1 }) + dug('d2', AD[2], IK.saat, { basili: dz === 2 }) + dug('d3', AD[3], IK.tamam, { basili: dz === 3 })
        + dug('d0', 'İşareti kaldır', IK.kaldir, { kapali: D.every((x) => !x) });
    } else if (DAL === 'yazi') {
      h = dug('geri', 'Geri', IK.okSol) + AYR + dug('kucult', 'Yazıyı küçült', IK.aEksi, { kapali: B.every((b) => b <= BMIN) }) + dug('buyut', 'Yazıyı büyüt', IK.aArti, { kapali: B.every((b) => b >= BMAX) })
        + dug('sifirla', 'Yazı boyunu sıfırla', IK.sifirla, { kapali: B.every((b) => !b) });
    } else {
      h = dug('isaret', dz > 0 ? 'İşaret: ' + AD[dz] : 'İşaretle', dz > 0 ? DZ_IK[dz] : IK.isaret, { dal: true, durum: dz > 0 ? dz : 0 })
        + dug('gizle', cok ? SEC.length + ' kısmı gizle' : 'Gizle', IK.gizle) + dug('pencere', cok ? 'Pencerelerde yan yana aç' : 'Ayrı pencerede aç', IK.pencere)
        + (yazili ? dug('yazi', 'Yazı boyu', IK.yazi, { dal: true, nokta: B.some((b) => b) }) : '')
        + dug('daha', cok ? 'Daha · ' + SEC.length + ' kısım seçili' : COK ? 'Daha · çoklu seçim açık' : 'Daha', IK.uc, { dal: true, rozet: cok ? String(SEC.length) : COK ? '+' : '' });
    }
    HAP.innerHTML = h;
    if (!DAL && IS()) isRozet();
    const ilk = HAP.querySelector('button'); if (ilk) ilk.tabIndex = 0;
    HAP.classList.toggle('abks-koyu', koyuMu()); HAP.classList.toggle('abks-dok', dokunur()); HAP.classList.remove('abks-sik');
    HAP.setAttribute('data-dal', DAL || 'kok');
  }
  // AbIsaret: seçili kısımların ORTAK işaretleri (yeni → eski)
  function ortakIsaret(L) { if (!L.length) return []; const A = L.map((s) => isaretler(s.kim)); return A[0].filter((k) => A.every((B) => B.some((x) => x.isaret === k.isaret))); }
  // hapın «İşaretle» düğmesi: işaret varsa simge yerine sözlüğün küçük rozeti (emoji yalnız seçim anında görünür; içerikte yalnız ince renk)
  function isaretAdlari(K) { const I = IS(); return K.map((k) => { const t = I && I.al(k.isaret); return t ? t.ad : ''; }).filter(Boolean); }
  function isRozet() {
    const I = IS(), b = HAP.querySelector('button[data-e=isaret]'); if (!I || !b) return;
    const K = ortakIsaret(SEC);
    b.removeAttribute('data-d');
    if (!K.length) { b.setAttribute('aria-label', 'İşaretle'); b.innerHTML = ikon(IK.isaret); return; }
    let r = null; try { r = typeof I.rozet === 'function' ? I.rozet(K[0].isaret, { boy: 20 }) : null; } catch (e) { r = null; }
    if (r && r.nodeType === 1) { r.classList.add('abks-rz'); r.setAttribute('aria-hidden', 'true'); b.textContent = ''; b.appendChild(r); }
    b.setAttribute('aria-label', 'İşaret: ' + isaretAdlari(K).join(', '));
  }
  // İşaretle (AbIsaret): sözlüğün kendi seçicisi (seç + koy / kaldır tek adım); çoklu seçimde tek seçici, hepsine uygulanır
  let ISBEK = 0;
  function isaretSec(L, capa) {
    const I = IS(), no = ++ISBEK; listeKapat(); titret();
    const bitti = (v) => { if (ISBEK === no) ISBEK = 0; if (v) kapat(); else if (ACIK) tazele('isaret'); };
    let p = null;
    try {
      const G = L.map((s) => ({ tur: 'tik', hedef: hedefAl(s.kim), sayfa: SAYFA, baslik: baslikYap(s).slice(0, 80), rota: location.hash || undefined, ic: I.anlik ? I.anlik(s.el) : undefined }));
      p = Promise.resolve(I.isaretle(capa, G.length === 1 ? G[0] : G)).then((r) => {
        L.forEach((s) => { if (s.el.isConnected) elUygula(s.el, s.kim, s.tur); });
        if (r) { const g = r.girdi; olay('isaret', { isaret: g ? g.isaret : '', eylem: r.eylem, n: L.length }); }
        return !!r;
      });
    } catch (e) { p = null; }
    if (!p) { bitti(false); return; }
    p.then(bitti, () => bitti(false));
  }
  // programla işaret (uygula · çoklu seçim): id = sözlük kimliği | null (hepsini kaldır). Hepsinde varsa kaldırır, yoksa koyar; durum işareti hedefte TEK
  function isUygula(L, id) {
    const I = IS(); if (!I || !L.length) return undefined;
    const t = id ? I.al(id) : null; if (id && !t) return undefined;
    const sil = [], kon = [], hepsinde = !!id && L.every((s) => isaretler(s.kim).some((k) => k.isaret === id));
    try {
      L.forEach((s) => {
        const K = isaretler(s.kim);
        const S = !id ? K : hepsinde ? K.filter((k) => k.isaret === id) : t.grup === 'durum' ? K.filter((k) => k.isaret !== id && !bayrakMi(k)) : [];
        if (S.length) { I.kaldir(S.map((k) => k.kim)); sil.push.apply(sil, S); }
        if (id && !hepsinde && !K.some((k) => k.isaret === id)) { const k = I.koy({ tur: 'tik', sayfa: SAYFA, hedef: hedefAl(s.kim), isaret: id, baslik: baslikYap(s).slice(0, 80), rota: location.hash || undefined, ic: I.anlik ? I.anlik(s.el) : undefined }); if (k) kon.push(k); }
        if (s.el.isConnected) elUygula(s.el, s.kim, s.tur);
      });
    } catch (e) { /* sözlük hatası hapı bozmaz */ }
    if (!sil.length && !kon.length) return undefined;
    olay('isaret', { isaret: id || '', eylem: kon.length ? 'koy' : 'kaldir', n: L.length });
    return {
      ad: kon.length ? 'İşaret: ' + t.ad : 'İşaret kaldırıldı',
      geri: () => {
        try { if (kon.length) I.kaldir(kon.map((k) => k.kim)); if (sil.length) I.koy(sil.map((k) => { const x = Object.assign({}, k); delete x.sil; return x; })); } catch (e) { /* yok */ }
        L.forEach((s) => { if (s.el.isConnected) elUygula(s.el, s.kim, s.tur); });
      },
    };
  }
  // «Daha» listesinin bölümleri: kısma özgü (sağlayıcıların kategorisiyle) · Seçim · Sayfa
  function dahaModel() {
    const Bl = [], cok = SEC.length > 1, son = SEC[SEC.length - 1], K = new Map();
    OZGU.forEach((o) => { const k = o.kategori || (cok ? 'Seçilenler' : TUR_AD[son.tur] || 'Kısım'); if (!K.has(k)) K.set(k, []); K.get(k).push({ ad: o.ad, simge: o.simge, basili: o.basili, acik: o.acik, alt: o.alt, yap: o.calis }); });
    K.forEach((L, ad) => Bl.push({ ad, L }));
    Bl.push({ ad: 'Seçim', L: [{ ad: cok ? 'Çoklu seç · ' + SEC.length + ' kısım' : 'Çoklu seç', simge: IK.cokSec, basili: COK || cok, acik: true, yap: () => { const L = SEC.slice(); COK = !(COK || L.length > 1); if (!COK && L.length > 1) SEC = [L[L.length - 1]]; if (COK && dokunur()) bildir('Öbür kısımlara dokun'); } }] });
    const S = [], n = gizliler().length + (ODAK ? ODAK.L.length : 0), M = W.AbMenu;
    if (n) S.push({ ad: 'Gizlenenleri göster · ' + n, simge: IK.goz, yap: () => hepsiniGoster() });
    if (M && M.ac && oku('ab:menu') !== '0') S.push({ ad: 'Tüm menü', simge: IK.uc, yap: () => { const q = HAP.getBoundingClientRect(), dk = dokunur(); kapat(); try { M.ac(son.el, q.left + q.width / 2, q.bottom + 4, { dokunma: dk }); } catch (e) { /* yok */ } } });
    if (S.length) Bl.push({ ad: 'Sayfa', L: S });
    return Bl;
  }
  // ---- yer: hap içeriği örtmez ----
  function yaziVar(x, y) {
    let n = null, o = 0;
    try {
      if (d.caretPositionFromPoint) { const p = d.caretPositionFromPoint(x, y); if (p) { n = p.offsetNode; o = p.offset; } }
      else if (d.caretRangeFromPoint) { const r = d.caretRangeFromPoint(x, y); if (r) { n = r.startContainer; o = r.startOffset; } }
      if (!n || n.nodeType !== 3) return false;
      const R = d.createRange(), L = n.data.length;
      for (const ab of [[Math.max(0, o - 1), o], [o, Math.min(L, o + 1)]]) {
        if (ab[0] === ab[1]) continue; R.setStart(n, ab[0]); R.setEnd(n, ab[1]);
        for (const q of R.getClientRects()) if (x >= q.left - 3 && x <= q.right + 3 && y >= q.top - 2 && y <= q.bottom + 2) return true;
      }
    } catch (e) { /* yok */ }
    return false;
  }
  function noktaDolu(x, y) {
    const el = d.elementFromPoint(x, y); if (!el || el === H || el === d.body) return 0;
    if (el.closest('.abks, .abks-liste')) return 0;
    if (el.shadowRoot) return 4;
    const b = el.closest('button, a[href], input, select, textarea, summary, label, [role=button], [role=tab], video, audio, iframe, canvas, .abks-cip, .abks-tut');
    if (b) { const q = b.getBoundingClientRect(); return q.width * q.height < 8000 ? 40 : 4; }   // küçük düğme örtülürse basılamaz: yazıdan çok daha pahalı
    const tag = el.tagName.toLowerCase();
    if (tag === 'img' || tag === 'picture' || (el.closest('svg') && tag !== 'svg')) return 2;
    return yaziVar(x, y) ? 2 : 0;
  }
  function murekkep(X, Y, w, h, vw, vh) {
    let n = 0; const ys = [Y + 6, Y + h / 2, Y + h - 6];
    for (let x = X + 8; x <= X + w - 8; x += 15) for (const y of ys) if (x >= 0 && y >= 0 && x < vw && y < vh) n += noktaDolu(x, y);
    return n;
  }
  function capa() { // hapın tutunduğu kutu: tek kısımda kendisi; çoklu seçimde seçililerin birleşik kutusu (hap seçililerin arasına düşmez). r0 = son seçilen
    const son = SEC[SEC.length - 1], r0 = son.el.getBoundingClientRect();
    if (SEC.length < 2) return { r: r0, r0 };
    let l = r0.left, t = r0.top, g = r0.right, b = r0.bottom;
    for (const s of SEC) { if (!s.el.isConnected) continue; const q = s.el.getBoundingClientRect(); if (!q.width && !q.height) continue; l = Math.min(l, q.left); t = Math.min(t, q.top); g = Math.max(g, q.right); b = Math.max(b, q.bottom); }
    return { r: { left: l, top: t, right: g, bottom: b, width: g - l, height: b - t }, r0 };
  }
  function adaylar(w, h, r, vw, vh, r0) { // [ad, x, y, taban puanı, açılış kökeni] — önce kısmın üstü (imlece yakın, sağa doğru), sonra yanlar / alt
    const A = 7, gt = Math.max(r.top, 0), gb = Math.min(r.bottom, vh); r0 = r0 || r;
    const n = NOKTA ? { x: r0.left + NOKTA.dx, y: r0.top + NOKTA.dy } : { x: r.right, y: gt };
    const ux = r.width <= w ? r.right - w : sinir(n.x - w * 0.3, r.left, r.right - w);
    const ny = sinir(n.y - h / 2, gt, Math.max(gt, gb - h));
    const L = [
      ['ust', ux, r.top - h - A, 0, '50% 100%'], ['sag', r.right + A, ny, 1, '0 50%'], ['ust-sag', r.right - w, r.top - h - A, 1.5, '100% 100%'],
      ['alt', ux, r.bottom + A, 2, '50% 0'], ['ust-sol', r.left, r.top - h - A, 2.5, '0 100%'], ['sol', r.left - w - A, ny, 3, '100% 50%'],
      ['alt-sag', r.right - w, r.bottom + A, 3.5, '100% 0'], ['n-ust', n.x - w / 2, n.y - h - 18, 6, '50% 100%'], ['n-alt', n.x - w / 2, n.y + 22, 6.5, '50% 0'],
    ];
    // büyük kısım (şekil, sahne, kutu): çevresi doluysa kendi içindeki boş köşe (yazı / çizim yoklanır; boş değilse seçilmez)
    if (gb - gt > h * 2.4 && r.width > w + 16) L.push(['ic', r.right - w - 6, gt + 6, 4, '100% 0'], ['ic-alt', r.right - w - 6, gb - h - 6, 4.4, '100% 100%'], ['ic-sol', r.left + 6, gt + 6, 4.8, '0 0']);
    return L.map((a) => {
      const x = sinir(a[1], 8, Math.max(8, vw - w - 8)), y = sinir(a[2], 8, Math.max(8, vh - h - 8));
      const dx = Math.max(x - n.x, 0, n.x - (x + w)), dy = Math.max(y - n.y, 0, n.y - (y + h));
      // gezerken hap gidilen yönün tersinde durur: aşağı inerken okunmuş satırın üstünde, sıradaki satır açık kalır
      const ters = GEZ_Y && (GEZ_Y > 0 ? /^(alt|n-alt|ic-alt)/ : /^(ust|n-ust|ic$|ic-sol)/).test(a[0]) ? 600 : 0;
      const ust = !/^ic/.test(a[0]) && x < r.right && x + w > r.left && y < r.bottom && y + h > r.top ? 700 : 0;   // seçilen kısmın kendisi okunur kalsın
      return { ad: a[0], x, y, o: a[4], taban: a[3] + ters + ust + Math.hypot(dx, dy) / 60 + (Math.abs(x - a[1]) + Math.abs(y - a[2]) > 2 ? 3 : 0) };
    });
  }
  function yerBul(w, h, r, vw, vh, r0) { // en az örten aday; eşitlikte tercih sırası + imlece yakınlık
    let en = null;
    for (const a of adaylar(w, h, r, vw, vh, r0)) {
      if (en && en.p <= a.taban) continue;               // mürekkep yoklamadan da geçemez
      const m = murekkep(a.x, a.y, w, h, vw, vh), p = m * 10 + a.taban;
      if (m > 0 && en && /^ic/.test(a.ad)) continue;      // iç köşe yalnız boşsa
      if (!en || p < en.p) en = { p, a, m };
    }
    if (en.m > 0 && !/^ic/.test(en.a.ad)) { // en iyi aday yine de bir şeyi örtüyor: kısımdan uzağa / yana küçük itmelerle boş yer ara (kısmın üstüne doğru itilmez)
      const a = en.a, yatay = /^(sag|sol)$/.test(a.ad), u = /^sol/.test(a.ad) ? -1 : /^(alt|n-alt)/.test(a.ad) ? 1 : yatay ? 1 : -1;
      const IT = [];
      for (const uz of [0, 12, 24, 38, 54, 72]) for (const yan of [0, 16, -16, 36, -36, 60, -60]) { if (!uz && !yan) continue; if (yatay && uz > 24) continue; IT.push(yatay ? [uz * u, yan] : [yan, uz * u]); }
      let iyi = en.m, ix = a.x, iy = a.y;
      for (const it of IT) {
        const x = sinir(a.x + it[0], 8, Math.max(8, vw - w - 8)), y = sinir(a.y + it[1], 8, Math.max(8, vh - h - 8));
        if (x < r.right && x + w > r.left && y < r.bottom && y + h > r.top) continue;
        const m = murekkep(x, y, w, h, vw, vh); if (m < iyi) { iyi = m; ix = x; iy = y; if (!m) break; }
      }
      if (iyi < en.m) return { ad: a.ad, x: ix, y: iy, o: a.o, taban: a.taban, it: [ix - a.x, iy - a.y] };
    }
    return en.a;
  }
  function yerlestir(yeniden) {
    const s = SEC[SEC.length - 1]; if (!s || !HAP || HAP.hidden) return;
    if (!s.el.isConnected) { kapat(); return; }
    const C = capa(), r = C.r, r0 = C.r0, vw = H.clientWidth || innerWidth, vh = W.visualViewport ? Math.round(visualViewport.height) : innerHeight;
    const disarda = simdi() > GEZ_T && (r.bottom < 6 || r.top > vh - 6 || r.right < 6 || r.left > vw - 6);   // GEZ_T: yeni kısma kayarken kapanmaz
    if ((!r.width && !r.height) || (disarda && !COK && SEC.length < 2)) { kapat(); return; }   // çoklu seçimde hap ekran kenarında bekler (öbür kısımlara gezinilirken kapanmaz)
    let w = HAP.offsetWidth; const h = HAP.offsetHeight;
    if (HAP.scrollWidth > HAP.clientWidth + 1 && !HAP.classList.contains('abks-sik')) { HAP.classList.add('abks-sik'); w = HAP.offsetWidth; }
    if (SABIT) {   // yana kaydırarak gezilirken hap parmağın altında kalır; yalnız seçilen kısmın üstüne düşerse yer değiştirir
      const X = sinir(SABIT.x, 8, Math.max(8, vw - w - 8)), Y = sinir(SABIT.y, 8, Math.max(8, vh - h - 8));
      if (!yeniden && (simdi() < GEZ_T || X > r.right + 3 || X + w < r.left - 3 || Y > r.bottom + 3 || Y + h < r.top - 3)) { HAP.style.left = Math.round(X) + 'px'; HAP.style.top = Math.round(Y) + 'px'; if (LISTE) listeYer(); return; }
      YER = '';
    }
    let a = null;
    if (!yeniden && YER) { a = adaylar(w, h, r, vw, vh, r0).find((x) => x.ad === YER) || null; if (a && ITME) { a.x = sinir(a.x + ITME[0], 8, Math.max(8, vw - w - 8)); a.y = sinir(a.y + ITME[1], 8, Math.max(8, vh - h - 8)); } }
    if (!a) { HAP.style.left = '-9999px'; a = yerBul(w, h, r, vw, vh, r0); YER = a.ad; ITME = a.it || null; }
    HAP.style.left = Math.round(a.x) + 'px'; HAP.style.top = Math.round(a.y) + 'px'; HAP.style.setProperty('--abks-o', a.o);
    if (SABIT) SABIT = { x: a.x, y: a.y };
    if (LISTE) listeYer();
  }
  let yerR = 0, ITME = null;
  const yerPlan = () => { if (!ACIK || yerR) return; yerR = requestAnimationFrame(() => { yerR = 0; if (ACIK) yerlestir(false); }); };
  // seçim zemini: y = köşesiz düz kısım yuvarlak dönsün · dolu = kendi desenli zemini var (yalnız dış ışık) · koyu · buyuk = büyük şekil (zemini daha açık)
  function secTon(el) {
    const L = []; if (kosesiz(el)) L.push('y'); if (koyuMu()) L.push('koyu');
    try { if (getComputedStyle(el).backgroundImage !== 'none') L.push('dolu'); const r = el.getBoundingClientRect(); if (r.width * r.height > innerWidth * innerHeight * 0.2) L.push('buyuk'); } catch (e) { /* yok */ }
    return L.join(' ');
  }
  function secIsaret(gec) {
    const S = new Set(ACIK ? SEC.map((s) => s.el) : []), Y = [];
    kendi(() => {
      for (const x of d.querySelectorAll('[data-abks-sec]')) if (!S.has(x)) x.removeAttribute('data-abks-sec');
      S.forEach((el) => { if (!el.hasAttribute('data-abks-sec')) { el.setAttribute('data-abks-sec', secTon(el)); Y.push(el); } });
    });
    if (azHareket()) return;
    for (const el of Y) { try { el.animate(gec ? [{ '--abks-a': 0 }, { '--abks-a': 0, offset: 0.5 }, { '--abks-a': 1 }] : [{ '--abks-a': 0 }, { '--abks-a': 1 }], { duration: gec ? 260 : 200, easing: 'ease-out' }); } catch (e) { /* belirme olmadan da görünür */ } }
  }
  // çerçevesi / zemini olmayan düz kısmın halkası da yuvarlak dönsün (kendi köşesi, çizgisi ya da zemini olan kısma dokunulmaz)
  function kosesiz(e) { try { const c = getComputedStyle(e); return parseFloat(c.borderTopLeftRadius) === 0 && !parseFloat(c.borderLeftWidth) && !parseFloat(c.borderTopWidth) && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor) && c.backgroundImage === 'none' && c.overflow === 'visible'; } catch (x) { return false; } }
  function goster(o) {
    o = o || {};
    clearTimeout(kapZ); listeKapat();
    const el = hapEl(), k = kat(); if (el.parentNode !== k) k.appendChild(el);
    ACIK = true; hapCiz(); el.hidden = false;
    if (!el.offsetWidth) { ACIK = false; COK = false; SEC = []; NOKTA = null; el.hidden = true; return; }   // sayfa hapı gizliyorsa (sunum) seçim de gösterilmez
    secIsaret();
    if (!o.ayniYer) YER = '';
    yerlestir(!o.ayniYer);
    if (!ACIK) return;
    void el.offsetWidth; el.classList.add('abks-acik');
    if (o.klavye) { const b = el.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  }
  function acKisim(k, o) {
    o = o || {}; gezBirak();
    const s = k.kim ? k : secYap(k);
    if (o.ekle && ACIK) { const i = SEC.findIndex((x) => x.el === s.el); if (i >= 0) SEC.splice(i, 1); else SEC.push(s); if (!SEC.length) { kapat(); return true; } }
    else { SEC = [s]; DAL = ''; }
    const son = SEC[SEC.length - 1], r = son.el.getBoundingClientRect();
    NOKTA = o.x != null && son === s ? { dx: o.x - r.left, dy: o.y - r.top } : null;
    const yeni = !ACIK; goster({ klavye: o.klavye });
    if (ACIK && yeni) olay('ac', { el: s.el, kisim: s.tur });
    return ACIK;
  }
  function kapat() {
    clearTimeout(acZ); acZ = 0; listeKapat();
    if (!ACIK) return false;
    ACIK = false; COK = false; SEC = []; YER = ''; NOKTA = null; DAL = ''; gezBirak(); secIsaret();
    if (HAP) { const odakta = HAP.contains(d.activeElement); HAP.classList.remove('abks-acik'); if (odakta) { try { d.activeElement.blur(); } catch (e) { /* yok */ } } clearTimeout(kapZ); kapZ = setTimeout(() => { if (!ACIK && HAP) HAP.hidden = true; }, azHareket() ? 0 : 150); }
    olay('kapat');
    return true;
  }
  function eylem(id, b, klavye) {
    const L = SEC.slice(); if (!L.length) return;
    if (id === 'isaret' && IS()) { isaretSec(L, b); return; }   // tek işaret sözlüğü: sekiz işaret, aynı emoji ve renk
    if (id === 'isaret' || id === 'yazi') { listeKapat(); DAL = id; const dz = isaretAl(L[L.length - 1].kim); tazele(id === 'isaret' ? 'd' + (dz || 1) : 'buyut'); titret(); return; }   // alt dala in
    if (id === 'geri') { const eski = DAL; DAL = ''; tazele(eski); return; }
    if (/^d[0-3]$/.test(id)) { let dz = +id[1]; if (dz && L.every((s) => isaretAl(s.kim) === dz)) dz = 0; L.forEach((s) => isaretle(s, dz)); titret(); olay('isaret', { d: dz, n: L.length }); kapat(); return; }   // etkin olana yine dokun = kaldır
    if (id === 'gizle') { kapat(); gizle(L); titret(); return; }
    if (id === 'pencere') { kapat(); pencereAc(L); return; }
    if (id === 'kucult' || id === 'buyut') { L.forEach((s) => boyDegis(s, id === 'buyut' ? 1 : -1)); tazele(id); return; }
    if (id === 'sifirla') { L.forEach((s) => boyDegis(s, -boyAl(s))); tazele('buyut'); return; }
    if (id === 'daha') { if (LISTE) listeKapat(); else dahaAc(!!klavye); }
  }
  function tazele(odakId, odakZorla) { // hap açık kalır: düğme durumları yenilenir; kısmın üstüne düşmediyse yerinden oynamaz
    if (!ACIK) return;
    const odakta = odakZorla || HAP.contains(d.activeElement);
    hapCiz(); secIsaret();
    const r = capa().r, q = HAP.getBoundingClientRect();
    const kesisir = q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top;
    yerlestir(kesisir && !/^ic/.test(YER));
    if (odakta) { const b = HAP.querySelector('button[data-e="' + odakId + '"]:not([aria-disabled=true])') || HAP.querySelector('button:not([data-e=geri]):not([aria-disabled=true])') || HAP.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  }
  // =====================================================================================================================
  // İLERİ / GERİ (k7): seçim belge sırasındaki önceki / sonraki kısma geçer. Aranan yer, oraya dokunulsa hangi kısım seçilirdi ise odur (kisimBul).
  // =====================================================================================================================
  const GEC_TAG = /^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT|META|IFRAME|OBJECT)$/i;
  function gecilir(n) { // içine girilmeyen öğe: görünmeyen, arayüz, etkileşimli
    if (GEC_TAG.test(n.tagName) || n.matches(YUZEY) || n.matches(ETK)) return true;
    if (n.checkVisibility ? n.checkVisibility({ visibilityProperty: true }) : n.getClientRects().length) return false;
    try { return getComputedStyle(n).display !== 'contents'; } catch (e) { return true; }
  }
  const resimMi = (n) => /^(svg|img|picture|table)$/i.test(n.tagName);
  function yaprakMi(n) { if (!resimMi(n) && !ciplak(n)) return false; const r = n.getBoundingClientRect(); return r.width >= 8 && r.height >= 8; }
  const sonDerin = (n) => { while (n.lastElementChild && !/^svg$/i.test(n.tagName) && !gecilir(n)) n = n.lastElementChild; return n; };
  function yuru(n, kok, yon, icine) { // belge sırasında bir sonraki / önceki öğe
    if (yon > 0) {
      if (icine && n.firstElementChild) return n.firstElementChild;
      for (; n && n !== kok; n = n.parentElement) if (n.nextElementSibling) return n.nextElementSibling;
      return null;
    }
    if (n === kok) return null;
    if (n.previousElementSibling) return sonDerin(n.previousElementSibling);
    return n.parentElement && n.parentElement !== kok ? n.parentElement : null;
  }
  // içinde başka kısımlar olan kutu (panel, kart) durak değildir; yalnız kendi düz yazısı varsa durulur
  function kapMi(k) {
    if (k.tur !== 'kutu') return false;
    let n = 0; for (const x of k.el.childNodes) if (x.nodeType === 3) n += x.data.trim().length;
    return n < 25 && !!tara(yuru(k.el, k.el, 1, true), k.el, 1);
  }
  function tara(bas, kok, yon, haric) {
    for (let n = bas, i = 0; n && i < 9000; i++) {
      const g = gecilir(n);
      if (!g && yaprakMi(n)) { const k = kisimBul(n); if (k && k.el !== kok && kok.contains(k.el) && !(haric && haric(k)) && !kapMi(k)) return k; }
      n = yuru(n, kok, yon, !g && !/^svg$/i.test(n.tagName));
    }
    return null;
  }
  const komsu = (el, yon) => tara(yuru(el, d.body, yon, true), d.body, yon, yon > 0 ? (k) => k.el === el || !(el.compareDocumentPosition(k.el) & 4) : (k) => k.el === el);
  const ucKisim = (kap, yon) => (yon > 0 ? tara(yuru(kap, kap, 1, true), kap, 1) : kap.lastElementChild ? tara(sonDerin(kap.lastElementChild), kap, -1) : null);
  function kutuCevir(el, yon) { // kutunun kendi ‹ › düğmesi (izle: farklı açılar «1 / 7»): kenarda o çevrilir, yeni yazının ilk / son kısmı seçilir
    const kap = el.closest('.ci-bakislar'); if (!kap) return null;
    const b = kap.querySelector('[data-aci="' + (yon > 0 ? 1 : -1) + '"]'), m = /(\d+)\s*\/\s*(\d+)/.exec((kap.querySelector('output') || {}).textContent || '');
    if (!b || !m || (yon > 0 ? +m[1] >= +m[2] : +m[1] <= 1)) return null;
    b.click();
    const y = d.querySelector('.ci-bakislar'); return y ? ucKisim(y, yon) : null;
  }
  function adimCevir(el, yon) { // izle sayfaları: adımın son kısmından sonra sıradaki adım, ilk kısmından önce önceki adım (başlığı seçilir)
    const A = W.CIK_API; if (!A || !A.ileri || !A.geri || !el.closest('#ci-kok')) return null;
    let o = false; try { o = yon > 0 ? A.ileri() : A.geri(); } catch (e) { o = false; }
    const P = o && d.getElementById('ci-panel'), h = P && P.querySelector('.ci-pbas'); return P ? (h && kisimBul(h)) || ucKisim(P, 1) : null;
  }
  function gorunurYap(el) { // kısım kaydırılan kutusunda ve ekranda görünecek kadar (en az) kaydırılır → kaydırma başladıysa true
    const vh = W.visualViewport ? visualViewport.height : innerHeight, D = azHareket() ? 'auto' : 'smooth'; let r = el.getBoundingClientRect(), ust = r.top, alt = r.bottom, oldu = false;
    const kay = (k, a, b) => { const boy = alt - ust, dy = boy > b - a || ust < a ? ust - a : alt > b ? alt - b : 0; if (Math.abs(dy) < 2) return; const e = k.scrollTop, en = k.scrollHeight - k.clientHeight, g = sinir(e + dy, 0, en) - e; if (Math.abs(g) < 1) return; k.scrollBy({ top: g, behavior: D }); ust -= g; alt -= g; oldu = true; };
    for (let x = el.parentElement; x && x !== d.body && x !== H; x = x.parentElement) {
      if (x.scrollHeight <= x.clientHeight + 4 || !/auto|scroll|overlay/.test(getComputedStyle(x).overflowY)) continue;
      const q = x.getBoundingClientRect(); kay(x, Math.max(q.top, 0) + 14, Math.min(q.bottom, vh) - 14);
    }
    const s = d.scrollingElement || H; if (s.scrollHeight > s.clientHeight + 4) kay(s, 76, vh - 92);
    return oldu;
  }
  function izKaydir(r0, el) { // zemin eski kısımdan yeniye kayar (kaydırma yoksa); hareket azaltılmışsa yok
    const r = el.getBoundingClientRect(); if (azHareket() || !r0.width || !r.width || Math.abs(r.top - r0.top) > 420) return;
    const e = d.createElement('div'); e.className = 'abks-kay' + (koyuMu() ? ' abks-koyu' : ''); e.setAttribute('aria-hidden', 'true'); kat().appendChild(e);
    const k = (q) => ({ transform: 'translate(' + q.left + 'px,' + q.top + 'px)', width: q.width + 'px', height: q.height + 'px' });
    try { const a = e.animate([Object.assign({ opacity: 1 }, k(r0)), Object.assign({ opacity: 1, offset: 0.72 }, k(r)), Object.assign({ opacity: 0 }, k(r))], { duration: 250, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }); a.onfinish = a.oncancel = () => e.remove(); } catch (x) { e.remove(); }
    setTimeout(() => e.remove(), 700);
  }
  function gezBirak() { SABIT = null; GEZ_T = 0; GEZ_Y = 0; clearTimeout(gezZ); if (HAP) HAP.style.minWidth = ''; }
  function gez(yon, o) {
    o = o || {}; const s = SEC[SEC.length - 1];
    if (!ACIK || !s || SEC.length > 1 || COK || !s.el.isConnected) return false;
    listeKapat(); DAL = '';
    const el = s.el, kutu = el.closest('.ci-bakislar'), r0 = el.getBoundingClientRect(), q = HAP.getBoundingClientRect();
    let k = yon < 0 && el.matches('#ci-panel .ci-pbas') ? adimCevir(el, -1) : null;   // adımın başlığından geri = önceki adım (tahtaya, başlık çiplerine girmez)
    if (!k) k = komsu(el, yon);
    if (kutu && (!k || !kutu.contains(k.el))) k = kutuCevir(el, yon) || (el.isConnected ? k : null);
    if (!k) k = adimCevir(el, yon);
    if (!k) return false;   // sayfanın ucu
    SEC = [secYap(k)]; NOKTA = null; GEZ_Y = yon; YER = '';
    SABIT = o.parmak ? { x: q.left, y: q.top } : null;
    HAP.style.minWidth = o.parmak ? Math.round(q.width) + 'px' : '';   // eylem sayısı değişse de hap parmağın altında aynı boyda kalır
    hapCiz();
    const kaydi = gorunurYap(k.el); clearTimeout(gezZ);
    GEZ_T = kaydi ? simdi() + 420 : 0;
    if (kaydi) gezZ = setTimeout(() => { GEZ_T = 0; if (ACIK) yerlestir(!SABIT); }, 440); else izKaydir(r0, k.el);
    secIsaret(!kaydi); yerlestir(!SABIT);
    if (o.parmak) titret();
    olay('gez', { el: k.el, kisim: k.tur, yon });
    return true;
  }
  // ---- «Daha» listesi: kategori → satır → alt dal (iç içe; her katmanda «‹ ad» geri satırı) ----
  function listeKapat() {
    if (!LISTE) return false;
    LISTE.remove(); LISTE = null; LKOK = null; LYOL = []; LSAT = [];
    const b = HAP && HAP.querySelector('button[data-e=daha]'); if (b) b.setAttribute('aria-expanded', 'false');
    return true;
  }
  function listeYer() { // hapın altı ya da üstü: sığan ve seçili kısmı daha az örten yan; sağ kenarlar hizalı («Daha» düğmesinin altı)
    if (!LISTE || !HAP) return;
    LISTE.style.maxHeight = '';
    const q = HAP.getBoundingClientRect(), vw = H.clientWidth || innerWidth, vh = W.visualViewport ? Math.round(visualViewport.height) : innerHeight, w = LISTE.offsetWidth, h = LISTE.offsetHeight;
    const s = SEC[SEC.length - 1], r = s && s.el.isConnected ? s.el.getBoundingClientRect() : null;
    const altYer = vh - 8 - (q.bottom + 6), ustYer = q.top - 6 - 8, kes = (y) => (r ? Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top)) : 0);
    let alt;
    if (h <= altYer && h <= ustYer) alt = kes(q.bottom + 6) <= kes(q.top - 6 - h); else if (h <= altYer) alt = true; else if (h <= ustYer) alt = false; else alt = altYer >= ustYer;
    const yer = Math.max(120, alt ? altYer : ustYer), hh = Math.min(h, yer);
    if (h > yer) LISTE.style.maxHeight = yer + 'px';
    LISTE.style.left = Math.round(sinir(q.right - w, 8, Math.max(8, vw - w - 8))) + 'px';
    LISTE.style.top = Math.round(Math.max(8, alt ? q.bottom + 6 : q.top - 6 - hh)) + 'px';
  }
  function listeCiz(odak) {
    if (!LISTE) return;
    const ust = LYOL.length ? LYOL[LYOL.length - 1] : null, Bl = ust ? [{ ad: '', L: ust.L }] : (LKOK || []);
    LSAT = []; let h = '';
    if (ust) h += `<button type="button" role="menuitem" class="abks-ust" data-i="geri" aria-label="Geri · ${esc(ust.ad)}">${svg(IK.okSol)}<span>${esc(ust.ad)}</span></button><div class="abks-cizgi" role="presentation"></div>`;
    for (const b of Bl) {
      if (!b.L || !b.L.length) continue;
      if (b.ad) h += `<div class="abks-kat" role="presentation">${esc(b.ad)}</div>`;
      for (const s of b.L) {
        if (!s || !s.ad) continue;
        const i = LSAT.push(s) - 1, sec = s.basili != null;
        h += `<button type="button" role="${sec ? 'menuitemcheckbox' : 'menuitem'}" data-i="${i}"${sec ? ` aria-checked="${!!s.basili}"` : ''}${s.alt ? ' aria-haspopup="true"' : ''}>${ikon(s.simge || '')}<span>${esc(s.ad)}</span>${s.alt ? svg(IK.okSag).replace('<svg', '<svg class="abks-uc"') : (s.basili ? svg(IK.tik).replace('<svg', '<svg class="abks-uc"') : '')}</button>`;
      }
    }
    LISTE.innerHTML = h; LISTE.scrollTop = 0; listeYer();
    if (odak) { const b = LISTE.querySelector('button[data-i]:not(.abks-ust)') || LISTE.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  }
  function listeAc(Bl, odak) { // [{ ad, L: [{ ad, simge?, yap?, alt?, basili?, acik? }] }]
    listeKapat(); if (!ACIK || !Bl || !Bl.some((b) => b.L && b.L.length)) return;
    const L = d.createElement('div'); L.className = 'abks-liste' + (koyuMu() ? ' abks-koyu' : '');
    L.setAttribute('role', 'menu'); L.setAttribute('aria-label', 'Daha'); L.setAttribute('data-abkisim', 'yok'); L.setAttribute('data-abmenu', 'yok');
    L.addEventListener('mousedown', (e) => e.preventDefault());
    L.addEventListener('contextmenu', (e) => e.preventDefault());
    const calis = (b, kl) => {
      if (!LISTE || !ACIK) return;
      const i = b.getAttribute('data-i');
      if (i === 'geri') { LYOL.pop(); listeCiz(kl); return; }
      const s = LSAT[+i]; if (!s) return;
      if (s.alt) { let A = null; try { A = typeof s.alt === 'function' ? s.alt() : s.alt; } catch (x) { A = null; } A = Array.isArray(A) ? A.filter((y) => y && y.ad) : []; if (A.length) { LYOL.push({ ad: s.ad, L: A }); listeCiz(kl); } else bildir('Burada bir şey yok'); return; }
      try { if (s.yap) s.yap(); } catch (x) { /* satır hatası hapı bozmaz */ }
      if (!s.acik) { kapat(); return; }
      if (ACIK) { listeKapat(); tazele('daha', kl); }
    };
    L.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('button[data-i]') : null; if (!b || !LISTE) return;
      e.preventDefault(); e.stopPropagation();
      if (e.detail !== 0 && simdi() - dokSon < 600) return;
      calis(b, e.detail === 0 && LISTE.contains(d.activeElement));
    });
    dokunBagla(L, 'button[data-i]', calis);
    L.addEventListener('keydown', (e) => {
      const Bn = Array.from(L.querySelectorAll('button')), i = Bn.indexOf(d.activeElement); let j = -1;
      if (e.key === 'ArrowDown') j = (i + 1) % Bn.length; else if (e.key === 'ArrowUp') j = (i - 1 + Bn.length) % Bn.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = Bn.length - 1;
      else if (e.key === 'ArrowLeft' && LYOL.length) { e.preventDefault(); e.stopPropagation(); LYOL.pop(); listeCiz(true); return; }
      else if (e.key === 'ArrowRight' && i >= 0 && Bn[i].hasAttribute('aria-haspopup')) { e.preventDefault(); e.stopPropagation(); Bn[i].click(); return; }
      if (j >= 0 && Bn[j]) { e.preventDefault(); e.stopPropagation(); Bn[j].focus(); }
    });
    kat().appendChild(L); LISTE = L; LKOK = Bl; LYOL = []; listeCiz(!!odak);
  }
  function dahaAc(odak) {
    listeAc(dahaModel(), odak);
    const b = HAP && HAP.querySelector('button[data-e=daha]'); if (b && LISTE) b.setAttribute('aria-expanded', 'true');
  }
  // ---- «N gizli» çipi ----
  let CIP = null, cipZ = 0;
  function cipYer() {
    if (!CIP) return;
    const dene = (yer) => { // -1: düğme / sabit çubuk üstünde · yoksa örttüğü yazı / şekil miktarı (0 = boş yer)
      CIP.setAttribute('data-yer', yer);
      const r = CIP.getBoundingClientRect(), P = [[r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + r.width / 2, r.top + r.height / 2], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4]];
      for (const p of P) for (const el of d.elementsFromPoint(p[0], p[1])) {
        if (CIP.contains(el) || el === H || el === d.body) continue;
        if (el.matches('button, a[href], input, [role=button], [role=tab], .abks')) return -1;
        const ps = getComputedStyle(el).position; if (ps === 'fixed' || ps === 'sticky') return -1;
      }
      CIP.style.visibility = 'hidden';
      const m = murekkep(r.left, r.top, r.width, r.height, H.clientWidth || innerWidth, innerHeight);
      CIP.style.visibility = '';
      return m;
    };
    let en = null;
    for (const y of ['orta', 'sag', 'sol', 'ust']) { const m = dene(y); if (m < 0) continue; if (!en || m < en.m) en = { y, m }; if (!m) break; }
    CIP.setAttribute('data-yer', en ? en.y : 'orta');
  }
  function cipGuncelle(yeni) {
    const n = gizliler().length + (ODAK ? ODAK.L.length : 0), geri = GERI && simdi() - GERI.t < 6500;
    if (!n && !geri) { if (CIP) CIP.hidden = true; return; }
    if (!CIP) {
      stil();
      CIP = d.createElement('div'); CIP.className = 'abks-cip'; CIP.setAttribute('data-abkisim', 'yok'); CIP.setAttribute('data-abmenu', 'yok');
      CIP.addEventListener('click', (e) => { const b = e.target.closest ? e.target.closest('button') : null; if (!b) return; e.preventDefault(); e.stopPropagation(); if (b.getAttribute('data-e') === 'geri') geriAl(); else hepsiniGoster(); });
    }
    const k = kat(); if (CIP.parentNode !== k) k.appendChild(CIP);
    CIP.classList.toggle('abks-koyu', koyuMu());
    CIP.innerHTML = n ? `<button type="button" data-e="goster" aria-label="${n} gizli kısım · göster">${svg(IK.gizle)}<span>${n}<span class="abks-ek"> gizli</span></span></button>`
      : `<button type="button" data-e="geri" aria-label="Geri al: yeniden gizle">${svg(IK.geri)}</button>`;
    CIP.hidden = false; cipYer();
    if (yeni) { CIP.classList.add('abks-yeni'); clearTimeout(cipZ); cipZ = setTimeout(() => { if (CIP) CIP.classList.remove('abks-yeni'); if (GERI && simdi() - GERI.t >= 6000) { GERI = null; cipGuncelle(false); } }, 6600); }
  }

  // =====================================================================================================================
  // AYRI PENCERE (AbPencere): kısmın kopyası; birden çok kısım yan yana
  // =====================================================================================================================
  let pnSoz = null, klonNo = 0;
  function pencereYukle() {
    if (W.AbPencere) return Promise.resolve(W.AbPencere);
    return pnSoz || (pnSoz = new Promise((coz) => { const s = d.createElement('script'); s.src = KOK + 'ortak/pencere.js?v=' + VS; s.async = true; s.onload = () => coz(W.AbPencere || null); s.onerror = () => { pnSoz = null; coz(null); }; (d.head || H).appendChild(s); }));
  }
  function zeminBul(el) { for (let x = el; x && x.nodeType === 1; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor, m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) continue; const p = m[1].split(/[\s,/]+/).map(Number); if (p.length < 4 || p[3] > 0.6) return c; } return ''; }
  function klonCiz(kap, s) {
    const el = s.el; let c = el.cloneNode(true);
    const A = el.tagName === 'CANVAS' ? [el] : Array.from(el.querySelectorAll('canvas')), B = c.tagName === 'CANVAS' ? [c] : Array.from(c.querySelectorAll('canvas'));
    A.forEach((a, i) => { const b = B[i]; if (!b) return; try { b.width = a.width; b.height = a.height; b.getContext('2d').drawImage(a, 0, 0); } catch (x) { /* kirli tuval */ } });
    for (const n of [c].concat(Array.from(c.querySelectorAll('*')))) {
      for (const a of Array.from(n.attributes)) if (/^data-abks-/.test(a.name)) n.removeAttribute(a.name);
      if (!n.closest('svg')) n.removeAttribute('id');
    }
    for (const n of c.querySelectorAll('.abks-tut, script, .pn-ac, .abi-ui')) n.remove();
    c.style.removeProperty('zoom'); c.style.removeProperty('font-size');
    // SVG iç başvuruları (url(#…), href="#…") kopyada kendi kimlikleriyle çalışır
    const ek = '-ks' + (++klonNo), M = new Map();
    for (const n of c.querySelectorAll('svg [id]')) { M.set(n.id, n.id + ek); n.id += ek; }
    if (M.size) for (const n of c.querySelectorAll('svg *')) for (const a of Array.from(n.attributes)) {
      const v = a.value; if (v.indexOf('#') < 0) continue;
      const y = v.replace(/url\((['"]?)#([^'")]+)\1\)/g, (m, t, id) => (M.has(id) ? 'url(#' + M.get(id) + ')' : m)).replace(/^#(.+)$/, (m, id) => (M.has(id) ? '#' + M.get(id) : m));
      if (y !== v) n.setAttribute(a.name, y);
    }
    if (el.tagName === 'LI' && el.parentElement) { const u = el.parentElement.cloneNode(false); u.removeAttribute('id'); if (u.tagName === 'OL') u.setAttribute('start', String(Array.prototype.indexOf.call(el.parentElement.children, el) + 1)); u.appendChild(c); c = u; }
    else if ((el.tagName === 'DD' || el.tagName === 'DT') && el.parentElement) { const u = d.createElement('dl'); u.appendChild(c); c = u; }
    try { const cs = getComputedStyle(el.parentElement || el); kap.style.fontFamily = cs.fontFamily; kap.style.fontSize = cs.fontSize; kap.style.lineHeight = cs.lineHeight; kap.style.color = getComputedStyle(el).color; const z = zeminBul(el); if (z) kap.style.background = z; } catch (e) { /* yok */ }
    kap.classList.add('abks-pn', 'abks-pn-' + s.tur); kap.appendChild(c);
    return null;
  }
  function baslikYap(s) {
    const el = s.el; let t = (el.getAttribute('aria-label') || el.getAttribute('alt') || '');
    if (!t) { const c = el.querySelector(s.tur === 'tablo' ? 'caption, th, td' : 'figcaption, caption, h1, h2, h3, h4, h5'); t = c ? (c.innerText || c.textContent) : s.tur === 'sekil' ? ((el.querySelector('svg > title') || {}).textContent || '') : ilkMetin(el, 60); }
    t = String(t || '').replace(/\s+/g, ' ').trim(); if (t.length > 52) t = t.slice(0, 51) + '…';
    const a = TUR_AD[s.tur] || 'Bölüm';
    return t && s.tur !== 'formul' ? a + ' · ' + t : a;
  }
  function pencereAc(L, o) {
    o = o || {};
    if (!UST) { const C = W.AbCtrl; if (C && C.ac) { let n = 0; L.forEach((s) => { try { if (C.ac(s.el)) n++; } catch (e) { /* yok */ } }); if (n) return; } }
    pencereYukle().then((P) => {
      if (!P || !P.ac) { bildir('Pencere açılamadı'); return; }
      stil();
      const n = Math.min(L.length, 4), vw = H.clientWidth || innerWidth, vh = innerHeight, tel = matchMedia('(max-width: 640px)').matches;
      L.slice(0, n).forEach((s, i) => {
        const anahtar = 'ks-' + fnv(SAYFA + '|' + s.kim);
        if (n > 1) {
          let g;
          if (tel) { const hh = Math.floor((vh - 16 - (n - 1) * 6) / n); g = { x: 8, y: 8 + i * (hh + 6), w: vw - 16, h: hh }; }
          else { const ww = Math.min(640, Math.floor((vw - 32 - (n - 1) * 10) / n)), x0 = Math.round((vw - (ww * n + 10 * (n - 1))) / 2); g = { x: x0 + i * (ww + 10), y: 56, w: ww, h: Math.min(Math.round(vh * 0.72), 620) }; }
          try { if (P.kapat) P.kapat(anahtar); localStorage.setItem('abp:' + anahtar, JSON.stringify(g)); } catch (e) { /* yok */ }
        }
        const r = s.el.getBoundingClientRect();
        try {
          P.ac({ anahtar, baslik: baslikYap(s), w: sinir(Math.round(r.width) + 44, 340, 920), h: sinir(Math.round(r.height) + 96, 220, Math.round(vh * 0.82)), ciz: (kap) => klonCiz(kap, s) });
          if (o.buyuk && n === 1 && P.buyut) P.buyut(anahtar);
        } catch (e) { /* yok */ }
      });
    });
  }

  // =====================================================================================================================
  // SAĞLAYICILAR (kısma özgü eylemler)
  // =====================================================================================================================
  function ekle(ad, fn) {
    if (!ad || typeof fn !== 'function') return () => {};
    const i = SAG.findIndex((s) => s.ad === ad), yeni = { ad, fn };
    if (i >= 0) SAG[i] = yeni; else SAG.push(yeni);
    return () => { const j = SAG.indexOf(yeni); if (j >= 0) SAG.splice(j, 1); };
  }
  function texAl(f) {
    try {
      const a = f.querySelector('annotation[encoding="application/x-tex"]'); if (a && a.textContent.trim()) return a.textContent.trim();
      const q = f.hasAttribute('data-tex') ? f : f.querySelector('[data-tex]'); if (q && q.getAttribute('data-tex')) return q.getAttribute('data-tex');
      const MJ = W.MathJax; if (MJ && MJ.startup && MJ.startup.document && MJ.startup.document.getMathItemsWithin) { const L = MJ.startup.document.getMathItemsWithin(f); if (L && L[0] && L[0].math) return String(L[0].math); }
    } catch (e) { /* yok */ }
    return '';
  }
  function kopyala(m) {
    if (!m) return;
    const tamam = () => bildir('TeX kopyalandı');
    const eski = () => { try { const t = d.createElement('textarea'); t.value = m; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; d.body.appendChild(t); t.select(); const ok = d.execCommand('copy'); t.remove(); if (ok) tamam(); } catch (e) { /* yok */ } };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(tamam, eski); else eski(); } catch (e) { eski(); }
  }
  ekle('_formul', (h) => {
    if (h.tur !== 'formul') return null;
    const L = [], T = W.AbTerim; let TL = [];
    if (!h.cok) { try { TL = T && T.liste && T.ac ? T.liste(h.el) || [] : []; } catch (e) { TL = []; } }
    if (TL.length) L.push({ id: 'terimler', ad: 'Terimler', simge: IK.liste, yap: () => {}, alt: () => TL.slice(0, 16).map((t) => ({ ad: t.ad || String(t.id), yap: () => { const r = t.el && t.el.getBoundingClientRect ? t.el.getBoundingClientRect() : null; T.ac(t.el || t.id, { x: r ? r.left + r.width / 2 : h.x, y: r ? r.bottom : h.y, ders: t.ders }); } })) });
    if (h.hepsi.some(texAl)) L.push({ id: 'tex', ad: 'TeX kopyala', simge: IK.kopya, yap: () => { if (h.el === h.hepsi[0]) kopyala(h.hepsi.map(texAl).filter(Boolean).join('\n\n')); } });
    return L;
  });
  ekle('_sekil', (h) => (h.tur === 'sekil' && !h.cok ? [{ id: 'buyut-pn', ad: 'Büyüt', simge: IK.buyut, yap: () => pencereAc([{ el: h.el, tur: h.tur, kim: h.kim }], { buyuk: true }) }] : null));
  ekle('_tablo', (h) => (h.tur === 'tablo' && !h.cok ? [{ id: 'tablo-pn', ad: 'Büyük pencerede aç', simge: IK.buyut, yap: () => pencereAc([{ el: h.el, tur: h.tur, kim: h.kim }], { buyuk: true }) }] : null));
  ekle('_baslik', (h) => {
    if (h.tur !== 'baslik' || !/^H[1-6]$/.test(h.el.tagName)) return null;
    const katli = h.el.hasAttribute('data-abks-k'); if (!katli && !bolumOgeleri(h.el).L.length) return null;
    const L = [{ id: 'katla', ad: katli ? 'Bu bölümü aç' : 'Bu bölümü katla', simge: katli ? IK.okSag : IK.okAsagi, basili: katli, yap: () => katla(h.el, h.kim, !katli) }];
    if (!h.cok) { const odak = !!(ODAK && ODAK.el === h.el); L.push({ id: 'yalniz', ad: odak ? 'Hepsini göster' : 'Yalnız bunu göster', simge: IK.odak, basili: odak, yap: () => odakla(odak ? null : h.el) }); }
    return L;
  });

  // =====================================================================================================================
  // OLAYLAR
  // =====================================================================================================================
  const secimVar = () => { try { const s = W.getSelection(); return !!(s && !s.isCollapsed && String(s).trim()); } catch (e) { return false; } };
  const ortuVar = () => { try { return !!((W.AbMenu && W.AbMenu.acik) || (W.AbTerim && W.AbTerim.acik)); } catch (e) { return false; } };
  let BAS = null;
  W.addEventListener('pointerdown', (e) => {
    sonTur = e.pointerType || 'mouse';
    const t = e.target instanceof Element ? e.target : null, icte = bizimMi(t);
    BAS = { x: e.clientX, y: e.clientY, t: simdi(), b: e.button, sec: secimVar(), ortu: ortuVar(), icte };
    if (acZ) { clearTimeout(acZ); acZ = 0; }             // ikinci basış (çift tık): bekleyen açılış iptal
    if (ACIK && !icte && (e.button !== 0 || !t || !kisimBul(t))) kapat();   // boş yer / etkileşimli öğe / sağ tık
  }, { capture: true, passive: true });
  W.addEventListener('mousedown', (e) => { // Shift + tık çoklu seçimdir: hap açıkken yazı seçimini uzatmasın
    if (e.button === 0 && e.shiftKey && ACIK && !kapali() && e.target instanceof Element && !bizimMi(e.target) && kisimBul(e.target)) e.preventDefault();
  }, true);
  W.addEventListener('click', (e) => {
    const t = e.target; if (!(t instanceof Element) || e.button !== 0) return;
    const tut = t.closest('.abks-tut'); if (tut) { e.preventDefault(); const el = tut.__abksEl; if (ACIK) kapat(); if (el) gosterBir(el); return; }
    if (bizimMi(t)) return;
    if (kapali() || reactKok()) { if (ACIK) kapat(); return; }
    if (e.defaultPrevented || e.detail === 0 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.detail > 1) { if (ACIK) kapat(); return; }      // çift / üçlü tık: sözcük ve paragraf seçimi
    const b = BAS;
    if (b && (b.icte || b.b !== 0 || Math.hypot(e.clientX - b.x, e.clientY - b.y) > 6 || simdi() - b.t > 500)) return;   // sürükleme / basılı tutma
    if (secimVar() || kalemAcik()) { if (ACIK) kapat(); return; }
    if (b && (b.sec || b.ortu)) return;                    // bu tık bir seçimi ya da açık menüyü / kartı kapattı
    if (ortuVar()) { if (ACIK) kapat(); return; }          // bu tık terim kartı açtı
    if (!t.isConnected) return;
    const k = kisimBul(t);
    if (!k) { if (ACIK) kapat(); return; }
    const ekleKip = ACIK && (e.shiftKey || COK), ayni = ACIK && !ekleKip && SEC.length === 1 && SEC[0].el === k.el;
    if (ayni) { kapat(); return; }                         // aynı kısma ikinci tık (çoklu seçimde tık seçimden çıkarır: aşağıda)
    const x = e.clientX, y = e.clientY;
    if (ekleKip) { acKisim(k, { ekle: true, x, y }); return; }
    if (ACIK) kapat();
    const ac = () => { acZ = 0; if (secimVar() || ortuVar() || !k.el.isConnected) return; acKisim(k, { x, y }); };
    if (sonTur === 'mouse') acZ = setTimeout(ac, 190); else ac();
  }, false);
  W.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ACIK && !ISBEK) { // bir katman geri: alt liste → liste → alt dal → kapat (işaret seçicisi açıkken Esc onundur)
      e.preventDefault(); e.stopPropagation();
      if (LISTE) { const o = LISTE.contains(d.activeElement); if (LYOL.length) { LYOL.pop(); listeCiz(o); } else { listeKapat(); if (o) { const b = HAP.querySelector('button[data-e=daha]'); if (b) b.focus({ preventScroll: true }); } } }
      else if (DAL) { const eski = DAL; DAL = ''; tazele(eski); }
      else kapat();
      return;
    }
    const t = e.target;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && ACIK && !LISTE && !DAL && !ISBEK && !COK && SEC.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && !e.defaultPrevented) {
      const o = d.activeElement;   // yazı alanı, sürgü, oynatıcı ve hapın kendisi okları kendi kullanır; açık hızlı işaret bildiriminde ↑ ↓ şiddettir
      if (!(HAP && HAP.contains(o)) && !(o && o !== d.body && o.matches && o.matches('input, textarea, select, [contenteditable=""], [contenteditable=true], canvas, video, audio, [role=slider], [role=application], [role=spinbutton]')) && !d.querySelector('.abis-hud')) {
        e.preventDefault(); e.stopImmediatePropagation(); gez(e.key === 'ArrowDown' ? 1 : -1); return;
      }
    }
    if ((e.key === 'Enter' || e.key === ' ') && t instanceof Element && t.classList.contains('abks-tut')) { e.preventDefault(); e.stopPropagation(); const el = t.__abksEl; if (el) { gosterBir(el); try { el.scrollIntoView({ block: 'nearest' }); } catch (x) { /* yok */ } } }
  }, true);
  W.addEventListener('scroll', yerPlan, { capture: true, passive: true });
  W.addEventListener('resize', () => { if (ACIK) { YER = ''; yerPlan(); } if (CIP && !CIP.hidden) cipYer(); });
  W.addEventListener('blur', () => { if (ACIK && !(HAP && HAP.contains(d.activeElement))) setTimeout(() => { if (ACIK && d.activeElement && d.activeElement.tagName === 'IFRAME') kapat(); }, 0); });
  d.addEventListener('selectionchange', () => { if (ACIK && secimVar()) kapat(); });
  d.addEventListener('fullscreenchange', () => { // ilk dokunuş hem tam ekrana sokar hem hapı açar: hap kapanmaz, yeni düzene göre yeniden yerleşir
    if (ACIK && HAP) { listeKapat(); const k = kat(); if (HAP.parentNode !== k) k.appendChild(HAP); YER = ''; setTimeout(() => { if (ACIK) yerlestir(true); }, 80); }
    if (CIP && !CIP.hidden) cipGuncelle(false);
  });
  W.addEventListener('storage', (e) => { if (e.key === DEPO || e.key === TIK || e.key === null) { VERI = null; uygulaPlan(); } });
  W.addEventListener('hashchange', () => uygulaPlan());
  W.addEventListener('pageshow', (e) => { if (e.persisted) { VERI = null; uygulaPlan(true); } });

  // sitenin bağlam menüsünde (sağ tık / basılı tut / Menü tuşu): klavye yolu + gizlenenleri geri getir
  let menuTamam = false;
  function menuBagla() {
    const M = W.AbMenu; if (menuTamam || !M || !M.ekle) return; menuTamam = true;
    M.ekle('kisim', (h) => {
      if (kapali() || reactKok() || !h || !h.el || h.secim) return null;
      const L = [], k = kisimBul(h.el), n = gizliler().length + (ODAK ? ODAK.L.length : 0);
      if (k) L.push({ id: 'kisim-eylem', ad: 'Kısım eylemleri', simge: IK.tamam, calistir: () => acKisim(k, { x: h.klavye ? null : h.x, y: h.y, klavye: !!h.klavye }) });
      if (n) L.push({ id: 'kisim-goster', ad: 'Gizlenenleri göster (' + n + ')', simge: IK.goz, calistir: () => hepsiniGoster() });
      return L.length ? { bolumler: [L] } : null;
    }, { oncelik: 30 });
  }
  menuBagla(); d.addEventListener('abmenu-hazir', menuBagla);
  try { if (W.AbTik && W.AbTik.dinle) W.AbTik.dinle((k) => { if (k == null || String(k).indexOf(tikOn) === 0) uygulaPlan(); }); } catch (e) { /* yok */ }

  // tek işaret sözlüğü değişince (bu sekme, başka sekme, eşitleme) kısım izleri ve açık hap yenilenir
  function isDegisti(e) {
    const k = e && e.detail ? e.detail.girdi : null, K = Array.isArray(k) ? k : k ? [k] : [];
    if (K.length && !K.some((x) => x && String(x.hedef || '').indexOf(tikOn) === 0)) return;
    isStil(); isSay(); uygulaPlan(true);
    if (ACIK && !LISTE) setTimeout(() => { if (ACIK && !LISTE) tazele(DAL || 'isaret'); }, 0);
  }
  d.addEventListener('abisaret:degisti', isDegisti); d.addEventListener('abisaret:yenilendi', isDegisti); d.addEventListener('abisaret:hazir', isDegisti);
  d.addEventListener('abkement', (e) => { if (ACIK && e.detail && e.detail.tip === 'ac') kapat(); });   // kement kipi açılınca açık hap kapanır

  // =====================================================================================================================
  // DIŞ EYLEM ARAYÜZÜ (kement ve öbür modüller): hapın gösterdiği eylemler, hapı açmadan; programla çalıştırma + geri al
  // =====================================================================================================================
  function kisimAl(el) {
    if (!el || el.nodeType !== 1 || !el.closest || kapali() || bizimMi(el)) return null;
    const k = kisimBul(el) || (el.closest(YUZEY) ? null : { el, tur: turBul(el) || 'kutu' });
    return k ? secYap(k) : null;
  }
  const NOKTA_IK = (renk) => `<circle cx="12" cy="12" r="5.6" fill="${esc(String(renk || 'currentColor').replace(/[^#\w(),.%\s-]/g, ''))}" stroke="none"/>`;
  function ozguBir(s) { // tek kısım için sağlayıcı eylemleri (kementin kendi sağlayıcısı köprüde ikilenmesin diye dışarıda)
    const r = s.el.getBoundingClientRect(), h = { el: s.el, tur: s.tur, kim: s.kim, hepsi: [s.el], cok: false, x: r.left + r.width / 2, y: r.top }, O = [];
    for (const g of SAG) {
      if (/^kement/.test(g.ad)) continue;
      let R = null; try { R = g.fn(h); } catch (e) { R = null; }
      if (Array.isArray(R)) for (const o of R) if (o && o.id && o.ad && typeof o.yap === 'function' && !O.some((x) => x.o.id === o.id) && !YERLESIK[o.id]) O.push({ o, h });
    }
    return O;
  }
  const YERLESIK = { isaret: 1, gizle: 1, pencere: 1, yazi: 1, kucult: 1, buyut: 1, sifirla: 1, d0: 1, d1: 1, d2: 1, d3: 1, daha: 1, geri: 1 };
  function ozguAlt(x) { if (!x.o.alt) return null; let A = null; try { A = typeof x.o.alt === 'function' ? x.o.alt(x.h) : x.o.alt; } catch (e) { A = null; } return Array.isArray(A) ? A.filter((y) => y && y.ad) : null; }
  function eylemListe(el) {
    const s = kisimAl(el); if (!s) return [];
    const I = IS(), dz = isaretAl(s.kim), b = boyAl(s), L = [];
    if (I) {
      const K = isaretler(s.kim); let T = []; try { T = I.liste() || []; } catch (e) { T = []; }
      L.push({ id: 'isaret', ad: K.length ? 'İşaret: ' + isaretAdlari(K).join(', ') : 'İşaretle', simge: IK.isaret, grup: 'isaret', etkin: K.length > 0,
        alt: T.map((t) => ({ id: t.id, ad: t.ad, simge: NOKTA_IK(t.renk), emoji: t.emoji, renk: t.renk, grup: t.grup, etkin: K.some((k) => k.isaret === t.id) })) });
    } else {
      L.push({ id: 'isaret', ad: dz ? 'İşaret: ' + AD[dz] : 'İşaretle', simge: dz ? DZ_IK[dz] : IK.isaret, grup: 'isaret', etkin: dz > 0,
        alt: [1, 2, 3].map((n) => ({ id: 'd' + n, ad: AD[n], simge: DZ_IK[n], etkin: dz === n })).concat(dz ? [{ id: 'd0', ad: 'İşareti kaldır', simge: IK.kaldir, etkin: false }] : []) });
    }
    L.push({ id: 'gizle', ad: 'Gizle', simge: IK.gizle, grup: 'duzen', etkin: false });
    L.push({ id: 'pencere', ad: 'Ayrı pencerede aç', simge: IK.pencere, grup: 'ana', etkin: false });
    if (yaziliMi(s)) L.push({ id: 'yazi', ad: 'Yazı boyu', simge: IK.yazi, grup: 'duzen', etkin: !!b, alt: [
      { id: 'kucult', ad: 'Yazıyı küçült', simge: IK.aEksi, etkin: false, kapali: b <= BMIN },
      { id: 'buyut', ad: 'Yazıyı büyüt', simge: IK.aArti, etkin: false, kapali: b >= BMAX },
      { id: 'sifirla', ad: 'Yazı boyunu sıfırla', simge: IK.sifirla, etkin: false, kapali: !b }] });
    ozguBir(s).forEach((x) => {
      const A = ozguAlt(x), o = { id: x.o.id, ad: x.o.ad, simge: x.o.simge, grup: 'diger', etkin: !!x.o.basili, kategori: x.o.kategori ? String(x.o.kategori) : (TUR_AD[s.tur] || 'Kısım') };
      if (A) o.alt = A.map((y, i) => ({ id: String(i), ad: y.ad, simge: y.simge, etkin: !!y.basili }));
      L.push(o);
    });
    return L;
  }
  function uygulaBir(el, id, deger) {
    const s = kisimAl(el); if (!s || id == null) return undefined;
    id = String(id);
    const yeni = () => { if (ACIK) setTimeout(() => { if (ACIK) tazele(DAL || 'isaret'); }, 0); };
    let R;
    if (id === 'isaret' || /^d[0-3]$/.test(id)) {
      let v = /^d[0-3]$/.test(id) ? id : deger;
      if (v === undefined) return undefined;
      if (typeof v === 'number') v = 'd' + v;
      v = v == null ? '' : String(v);
      const I = IS();
      if (I) { if (/^d[0-3]$/.test(v)) v = DZ_IS[+v[1]]; R = isUygula([s], v || null); }
      else {
        const n = /^d[0-3]$/.test(v) ? +v[1] : DZ_IS.indexOf(v), eski = isaretAl(s.kim);   // '' = kaldır; sözlüksüz yalnız üç durum
        if (n < 0) return undefined;
        let dz = n; if (dz && eski === dz) dz = 0;   // etkin olana yine = kaldır (hapla aynı)
        if (dz === eski) return undefined;
        isaretle(s, dz); olay('isaret', { d: dz, n: 1 });
        R = { ad: dz ? 'İşaret: ' + AD[dz] : 'İşaret kaldırıldı', geri: () => { if (s.el.isConnected) isaretle(s, eski); } };
      }
    } else if (id === 'gizle') {
      if (s.el.hasAttribute('data-abks-g')) return undefined;
      if (ACIK && SEC.some((x) => x.el === s.el)) kapat();
      gizle([s]); titret();
      R = { ad: 'Gizlendi', geri: () => { if (s.el.isConnected && s.el.hasAttribute('data-abks-g')) gosterBir(s.el); } };
    } else if (id === 'pencere') {
      pencereAc([s]);
      const anahtar = 'ks-' + fnv(SAYFA + '|' + s.kim);
      R = { ad: 'Pencerede açıldı', geri: () => { try { const P = W.AbPencere; if (P && P.kapat) P.kapat(anahtar); } catch (e) { /* yok */ } } };
    } else if (id === 'yazi' || id === 'kucult' || id === 'buyut' || id === 'sifirla') {
      const ne = id === 'yazi' ? String(deger || '') : id, b0 = boyAl(s);
      if (ne === 'kucult' || ne === 'buyut') boyDegis(s, ne === 'buyut' ? 1 : -1); else if (ne === 'sifirla') boyDegis(s, -b0); else return undefined;
      if (boyAl(s) === b0) return undefined;
      R = { ad: ne === 'sifirla' ? 'Yazı boyu sıfırlandı' : ne === 'buyut' ? 'Yazı büyüdü' : 'Yazı küçüldü', geri: () => { if (!s.el.isConnected) return; durumKoy(s.kim, 'b', b0); elUygula(s.el, s.kim, s.tur); } };
    } else {
      const x = ozguBir(s).find((y) => y.o.id === id); if (!x) return undefined;
      const katli = s.el.hasAttribute('data-abks-k'), odak0 = ODAK ? ODAK.el : null;
      try {
        if (deger != null && x.o.alt) { const A = ozguAlt(x) || [], y = A[+deger] || A.find((z) => z.id === deger || z.ad === deger); if (!y || typeof y.yap !== 'function') return undefined; y.yap(); }
        else x.o.yap(x.h);
      } catch (e) { return undefined; }
      if (id === 'katla') R = { ad: x.o.ad, geri: () => { if (s.el.isConnected) katla(s.el, s.kim, katli); } };
      else if (id === 'yalniz') R = { ad: x.o.ad, geri: () => odakla(odak0 && odak0.isConnected ? odak0 : null) };
    }
    yeni();
    return R;
  }

  function basla() { stil(); isStil(); isSay(); gozKur(); if (isVar()) uygulaPlan(true); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', basla, { once: true }); else basla();
  W.addEventListener('load', () => { if (isVar()) uygulaPlan(); }, { once: true });

  // İfadelerim (isaret.js): bu sayfadaki işaretli kısımların görüntüsünü tamamla · listeden «Yerine git» ile gelineni bulup göster
  function ifadeIsle() {
    const I = IS(); if (!I || !I.tamamla) return;
    let G = null; try { G = JSON.parse(sessionStorage.getItem('ab.isaret.git') || 'null'); } catch (e) { G = null; }
    const git = G && G.tur === 'tik' && String(G.hedef).indexOf(tikOn) === 0 && Date.now() - G.z < 30000 ? String(G.hedef).slice(tikOn.length) : '';
    const eksik = (I.bul({ tur: 'tik', hedefOnEk: tikOn }) || []).filter((o) => !o.ic).map((o) => o.hedef.slice(tikOn.length));
    if (!git && !eksik.length) return;
    const M = bulHepsi(new Set(git ? eksik.concat(git) : eksik));
    I.tamamla(eksik.filter((k) => M.has(k)).map((k) => { const el = M.get(k); return { hedef: hedefAl(k), sayfa: SAYFA, ic: I.anlik(el), baslik: baslikYap({ el, tur: turEl(el) }).slice(0, 80) }; }));
    if (git && M.has(git)) {
      try { sessionStorage.removeItem('ab.isaret.git'); } catch (e) { /* yok */ }
      const el = M.get(git); for (let p = el.parentElement; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
      el.scrollIntoView({ block: 'center' }); parlat(el);
    }
  }
  let IFZ = [];
  const ifadeSira = () => { IFZ.forEach(clearTimeout); IFZ = [350, 1400, 4000].map((ms) => setTimeout(() => { try { ifadeIsle(); } catch (e) { /* sayfa bozulmaz */ } }, ms)); };
  ifadeSira(); W.addEventListener('hashchange', ifadeSira); d.addEventListener('abisaret:git', ifadeSira); d.addEventListener('abisaret:hazir', ifadeSira);

  W.AbKisim = {
    surum: SURUM, ekle,
    eylemler: (el) => { try { return eylemListe(el); } catch (e) { return []; } },
    uygula: (el, id, deger) => { try { return uygulaBir(el, id, deger); } catch (e) { return undefined; } },
    ac: (el) => { if (!el || el.nodeType !== 1 || kapali() || reactKok()) return false; const k = kisimBul(el) || (el.closest(YUZEY) ? null : { el, tur: turBul(el) || 'kutu' }); return k ? !!acKisim(k, { klavye: false }) : false; },
    kapat: () => kapat(),
    gez: (yon) => { try { return gez(yon < 0 ? -1 : 1); } catch (e) { return false; } },
    get acik() { return ACIK; },
    secili: () => SEC.map((s) => s.el),
    goster: () => hepsiniGoster(),
    isaretBilgi: (el) => { if (kapali() || reactKok()) return null; const k = kisimBul(el); if (!k) return null; const s = secYap(k), I = IS(); return { el: s.el, tur: s.tur, g: { tur: 'tik', hedef: hedefAl(s.kim), sayfa: SAYFA, baslik: baslikYap(s).slice(0, 80), rota: location.hash || undefined, ic: I && I.anlik ? I.anlik(s.el) : undefined } }; },   // «x» hızlı işaret (isaret.js)
    bak: (el) => { const k = kisimBul(el); return k ? secYap(k) : null; },
    durum: () => ({ acik: ACIK, kapali: kapali(), react: reactKok(), sayfa: SAYFA, sec: SEC.map((s) => ({ tur: s.tur, kim: s.kim })), cok: COK, yer: YER, dal: DAL, liste: LISTE ? { yol: LYOL.map((x) => x.ad), kat: Array.from(LISTE.querySelectorAll('.abks-kat')).map((x) => x.textContent), satir: Array.from(LISTE.querySelectorAll('button')).map((x) => x.textContent) } : null, gizli: gizliler().length, odak: !!ODAK, islenen: ISLI.size, saglayici: SAG.map((s) => s.ad), hap: HAP && !HAP.hidden ? (() => { const r = HAP.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), dugme: Array.from(HAP.querySelectorAll('button')).map((b) => b.getAttribute('data-e')) }; })() : null }),
  };
  try { d.dispatchEvent(new CustomEvent('abkisim-hazir')); } catch (e) { /* yok */ }
})();
