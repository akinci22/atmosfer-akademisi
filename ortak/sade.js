/* ortak/sade.js — SADE (2 Ara 2026): site geneli iki davranış. ara-balon.js yükler (her belge; içindekiler yalnız üst belgede).
   1) ÇİFT TIK KORUMASI: bağ / düğme / sekme / <summary> üzerinde çift tık = TEK tık. İlk tık gezindiyse (adres değişti) ikinci tık yeni sayfada
      imlecin altına düşen başka bir öğeyi tetiklemez; açılır-kapanır öğe açılıp hemen kapanmaz; bağ yazısı seçilmez.
      Çift tıkı kendisi kullanan yüzeyler (tuval, svg, sürgü, yazı alanı, pencere başlığı «dblclick») etkilenmez — onlar `dblclick` olayını kullanır.
   2) ORTAK İÇİNDEKİLER: her sayfada aynı bileşen. En sağda ince çizgiler (h2 uzun, h3 kısa; bulunduğun yer koyu). İmleç çizgilere gelince
      (dokunmada sağ kenardan sola çekince ya da çizgilere dokununca) başlık listesi açılır. Kapalıyken çizgiler HİÇ tık almaz (pointer-events:none):
      açılma, belge düzeyinde imleç konumu + altında etkileşimli öğe OLMAMASI şartıyla verilir → hiçbir düğmenin tıkını engellemez. Çizgiler dikeyde
      altında en az düğme olan aralığa yerleşir (sayfa hareketinde / boyut değişiminde yeniden). Sayfanın kendi başlık şeridi (Akademi .ak-ic-serit) gizlenir.
      BAŞLIK KURALI (ETK8): h2 / h3; bölümün kendi <header>'ındaki başlık ve akıştaki (kalıcı sayfa içeriği olan) role=dialog içindeki başlık sayılır;
      kendi görünür başlığı olmayan adlı bölüm (section[aria-label | aria-labelledby]) adıyla girer; yine 3'ten azsa kart başlıkları
      ([data-ab-baslik], li / article / kart içindeki .ad · .baslik · h4) kısa çizgi olarak eklenir. Adda gizli öğe, açıklama satırı (small, p), sayaç rozeti, iç bağ yok;
      3+ kez yinelenen ad («Soru») çıkar; 60'tan çoksa yalnız bölümler (h2) kalır.
      PALET: liste ve çizgiler kendi açık / koyu renklerini kullanır; hangisi olacağına çizgilerin altındaki zemin rengi karar verir (tema değişimi izlenir).
      ÖZEL KAYNAK (ETK8): window.__abSade.kaynak(fn) — fn() → [{ ad, url? | el? | git?(), simdi?, uzun?, alt?: [aynı] }] (null → başlık taraması, [] → gizli).
      Çizgiler üst düzey öğelerdir; listede alt'ı olan satıra dokunmak altını İÇ İÇE açar (açıkken dokunuş hedefine gider; ok düğmesi yalnız açar / kapatır);
      `simdi` dalı açık gelir ve görünür alana alınır. Rota değişince site __abSade.yenile() çağırır. __abSade.ac({ odak? }) / .kapat() menüden / klavyeden.
      Sağda yana yerleşik panel varsa (html üstünde --ab-sag: <px>) çizgiler ve liste panelin SOL kenarına hizalanır.
   Yüklenince document «absade-hazir» olayı. Ayar: localStorage ab:sade ('0' = ikisi de kapalı), ab:icindekiler ('0' = yalnız içindekiler kapalı;
   o zaman __abSade.icEtkin = false ve kaynak / yenile / ac / kapat boş işlevdir). Sınama: window.__abSade. */
(function () {
  'use strict';
  if (window.__abSade) return;
  const d = document, H = d.documentElement;
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const hazir = () => { try { d.dispatchEvent(new CustomEvent('absade-hazir')); } catch (e) { /* */ } };
  const bos = () => false;
  if (oku('ab:sade') === '0') { window.__abSade = { kapali: true, icEtkin: false, kaynak: bos, yenile: bos, ac: bos, kapat: bos }; hazir(); return; }
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  // Tam ekran kabuğunun çerçevesi («abkabuk») sayfanın asıl belgesidir: ortak içindekiler orada da kurulur (ANA)
  let KABUKTA = false; try { KABUKTA = !UST && window.name === 'abkabuk' && window.parent === window.top; } catch (e) { KABUKTA = false; }
  const ANA = UST || KABUKTA;

  // ---------- 1) çift tık ----------
  const TEK = 'a[href], button, summary, [role=button], [role=tab], [role=menuitem], [role=link], label, input[type=checkbox], input[type=radio], input[type=button], input[type=submit]';
  const MUAF = 'canvas, svg:not(a svg):not(button svg), input[type=range], [role=slider], textarea, input[type=text], input[type=search], input[type=number], [contenteditable=""], [contenteditable="true"], .abp-bas, [data-ciftik]';
  let sonAdres = location.href, sonGezinti = -1e9, ilkTik = -1e9;
  const gezindi = () => { if (location.href !== sonAdres) { sonAdres = location.href; sonGezinti = performance.now(); } };
  addEventListener('hashchange', gezindi); addEventListener('popstate', gezindi);
  const sayac = { yutulan: 0 };
  function cift(e) {
    const t = e.target && e.target.closest ? e.target : null;
    if (!t || e.button !== 0) return false;
    if (t.closest(MUAF) && !t.closest('a[href], button, summary')) return false;
    gezindi();
    if (e.detail >= 2 && performance.now() - sonGezinti < 900) return true;      // ilk tık gezindi → ikinci tık yeni görünüme düşmesin
    return e.detail >= 2 && !!t.closest(TEK) && performance.now() - ilkTik < 700; // açılır öğe açılıp kapanmasın, bağ iki kez işlemesin
  }
  addEventListener('mousedown', (e) => { if (e.detail >= 2 && e.button === 0 && e.target.closest && e.target.closest(TEK) && !e.target.closest(MUAF)) e.preventDefault(); }, true);
  addEventListener('click', (e) => {
    if (cift(e)) { e.preventDefault(); e.stopImmediatePropagation(); sayac.yutulan++; return; }
    if (e.detail <= 1) { ilkTik = performance.now(); setTimeout(gezindi, 0); }
  }, true);

  let KAYNAK = null;
  window.__abSade = { cift: sayac, icEtkin: false, kaynak: (fn) => { KAYNAK = typeof fn === 'function' ? fn : null; return false; }, yenile: bos, ac: bos, kapat: bos };
  if (!ANA || /^abpn:/.test(window.name || '') || oku('ab:icindekiler') === '0' || /[?&]gomulu=1/.test(location.search)) { hazir(); return; }

  // ---------- 2) ortak içindekiler ----------
  const AD = 'ab-ic';
  const ETK = 'a[href], button, input, select, textarea, summary, label, [role=button], [role=tab], [role=slider], [role=switch], [role=checkbox], [role=menuitem], [tabindex]:not([tabindex="-1"]), [onclick], canvas, iframe, video, .ab-kulak';
  const css = `
.${AD}{position:fixed;right:var(--${AD}-sag,0px);top:0;z-index:2147480000;pointer-events:none;font:500 14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;
 --ic-z:#fff;--ic-y:#16181d;--ic-a:#1d5fd6;--ic-c:#d6dbe2;--ic-g:rgba(15,25,40,.16);--ic-cz:rgba(22,24,29,.34)}
.${AD}.koyu{--ic-z:#1b1f27;--ic-y:#e8ebf0;--ic-a:#8ab4ff;--ic-c:#3a414d;--ic-g:rgba(0,0,0,.55);--ic-cz:rgba(232,235,240,.42)}
.${AD}-cz{position:absolute;right:3px;display:flex;flex-direction:column;align-items:flex-end;gap:5px;pointer-events:none;transition:opacity .15s}
.${AD}-cz i{display:block;height:2px;width:12px;border-radius:2px;background:var(--ic-cz)}
.${AD}-cz i.h3{width:7px}.${AD}-cz i.on{background:var(--ic-a);width:16px}.${AD}-cz i.h3.on{width:11px}
.${AD}-pn{position:fixed;right:calc(var(--${AD}-sag,0px) + 6px);top:0;max-height:min(70vh,560px);width:min(300px,calc(100vw - var(--${AD}-sag,0px) - 24px));overflow:auto;overscroll-behavior:contain;margin:0;padding:6px;list-style:none;
 background:var(--ic-z);color:var(--ic-y);border:1px solid var(--ic-c);border-radius:12px;box-shadow:0 10px 30px var(--ic-g);color-scheme:light;
 pointer-events:auto;opacity:0;visibility:hidden;transition:opacity .14s,visibility 0s linear .14s}
.${AD}.koyu .${AD}-pn{color-scheme:dark}
.${AD}.acik .${AD}-pn{opacity:1;transform:none;visibility:visible;transition:opacity .14s}
.${AD}.acik .${AD}-cz{opacity:0}
.${AD}-pn a{display:block;padding:7px 10px;border-radius:8px;color:inherit;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${AD}-pn a.h3{padding-left:22px;font-weight:400;opacity:.85}
.${AD}-pn a:hover,.${AD}-pn a:focus-visible{background:color-mix(in srgb,var(--ic-a) 14%,transparent);outline:none}
.${AD}-pn a.on{color:var(--ic-a);font-weight:600}
.${AD}-sat{display:flex;align-items:stretch;gap:2px;padding-left:calc(var(--d,0) * 14px)}
.${AD}-pn .${AD}-ad{flex:1;min-width:0;display:block;margin:0;padding:7px 10px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;text-align:left;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}
.${AD}-alt .${AD}-ad{font-weight:400}
.${AD}-pn .${AD}-ad:hover,.${AD}-pn .${AD}-ad:focus-visible,.${AD}-ok:hover,.${AD}-ok:focus-visible{background:color-mix(in srgb,var(--ic-a) 14%,transparent);outline:none}
.${AD}-sat.yol>.${AD}-ad{font-weight:600}
.${AD}-pn .${AD}-sat.on>.${AD}-ad{color:var(--ic-a);font-weight:600}
.${AD}-ok{flex:none;display:inline-flex;align-items:center;justify-content:center;width:30px;margin:0;padding:0;border:0;border-radius:8px;background:transparent;color:inherit;opacity:.62;cursor:pointer}
.${AD}-ok svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transition:transform .14s}
.${AD}-ok[aria-expanded=true] svg{transform:rotate(90deg)}
.${AD}-alt[hidden]{display:none}
@media (pointer:coarse){.${AD}-pn a,.${AD}-pn .${AD}-ad{padding:11px 12px}.${AD}-ok{width:44px}.${AD}-cz{gap:7px}}
@media print{.${AD}{display:none}}
@media (prefers-reduced-motion:reduce){.${AD}-pn,.${AD}-cz,.${AD}-ok svg{transition:none!important}}
html.${AD}-var .ak-ic-serit{display:none!important}`;
  // B: çizgiler (üst düzey). Başlık kipinde { el, kisa, ad }; kaynak kipinde düğümün kendisi. N: kaynak kipinde bütün düğümler (düz dizi).
  let kok = null, cz = null, pn = null, B = [], N = [], MOD = 'baslik', imza = '', aktif = -1, acik = false, kapaZ = 0, olcZ = 0, sag = 0, sagDar = false, sonSimdi = '';
  const EL = new Map();   // kaynak kipi: kullanıcının açtığı / kapattığı dallar (anahtar → açık mı)
  // HIZ (14 Ara, PC): son okunan genişlik saklanır; fare hareketi ön süzgeci onu kullanır (her harekette düzen okunmaz). Yerleşim / boyut değişiminde tazelenir.
  let CW0 = 0;
  const cw = () => (CW0 = H.clientWidth || innerWidth);
  const kenar = () => cw() - sag;   // çizgilerin yaslandığı sağ kenar (yana yerleşik panel varsa onun sol kenarı)
  const gorunur = (el) => { if (!el.isConnected) return false; const r = el.getBoundingClientRect(); return (r.width > 0 || r.height > 0) && getComputedStyle(el).visibility !== 'hidden'; };
  const azHareket = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az';
  function sagOku() {
    let v = 0; try { v = parseFloat(getComputedStyle(H).getPropertyValue('--ab-sag')) || 0; } catch (e) { v = 0; }
    v = Math.max(0, Math.round(v));
    const dar = v > 0 && cw() - v < 160;      // yan panel ekranın neredeyse tamamı: çizgi için yer yok → çizgiler gizli, liste (ac ile) sağ kenarda
    if (dar) v = 0;
    const degisti = v !== sag || dar !== sagDar; sag = v; sagDar = dar;
    if (kok) kok.style.setProperty('--' + AD + '-sag', sag + 'px');
    return degisti;
  }

  // ----- başlık taraması -----
  const DIS = '.abp, .ab-pencere, .ab-balon, nav, aside, footer, [hidden], .' + AD + ', [aria-hidden="true"]';
  const akista = (el) => { if (el.tagName === 'DIALOG' || el.getAttribute('aria-modal') === 'true') return false; const p = getComputedStyle(el).position; return p === 'static' || p === 'relative'; };
  function sayilir(h) {
    if (h.closest(DIS)) return false;
    const hd = h.closest('header'); if (hd && !hd.closest('section, article')) return false;            // sayfanın üst başlığı değil, bölümün kendi başlığıysa sayılır
    const dg = h.closest('dialog, [role=dialog]'); if (dg && !akista(dg)) return false;                  // akıştaki «dialog» kalıcı sayfa içeriğidir
    return true;
  }
  // başlık adı: esnek (flex / grid) başlıkta çocuklar boşlukla ayrılır («Konu» + «Ek» → «Konu Ek»). Ada katılmayanlar: gizli öğe (hidden /
  // display:none — örn. «Şu an» işareti), açıklama satırı (small, p), yalnız sayı olan sayaç rozeti («Ders» + <i class="raf-sayi">13</i> → «Ders»),
  // başlığın içindeki bağ / düğme («#» bağlantı çapası, «Defterde s. 3 ↗»). Kademeli: bağ / düğme çıkınca bir şey kalmıyorsa (başlığın kendisi
  // düğmeyse) onlar geri alınır; yine boşsa tam metin.
  const ATLA = '[aria-hidden="true"], [hidden], script, style, annotation, .ab-kume-d';
  const ACIKLAMA = 'small, p, [class*="aciklama"], [class*="desc"]';
  const ROZET = '[class*="sayi"], [class*="count"], [class*="rozet"], [class*="badge"], [class*="adet"]';
  const ICETK = 'a[href], button';
  function adAl(h) {
    const al = (sev) => {   // sev 2: hepsi süzülür · 1: bağ / düğme kalır · 0: yalnız gizli öğeler süzülür
      let s = '';
      const yuru = (n) => {
        const esnek = n.nodeType === 1 && /flex|grid/.test(getComputedStyle(n).display);
        for (const c of n.childNodes) {
          if (c.nodeType === 3) { s += c.nodeValue; continue; }
          if (c.nodeType !== 1 || c.matches(ATLA) || getComputedStyle(c).display === 'none') continue;
          if (sev >= 1 && (c.matches(ACIKLAMA) || (c.matches(ROZET) && /^[\s\d.,/()+]*$/.test(c.textContent)))) continue;
          if (sev >= 2 && c.matches(ICETK)) continue;
          if (esnek) s += ' '; yuru(c); if (esnek) s += ' ';
        }
      };
      yuru(h);
      return s.replace(/\s+/g, ' ').trim();
    };
    let a = al(2); if (a.length < 2) a = al(1); if (a.length < 2) a = al(0);
    return a.slice(0, 90);
  }
  const BOLUM = 'section[aria-label], section[aria-labelledby], [role=region][aria-label], [role=region][aria-labelledby]';
  const KART = '[data-ab-baslik], :is(li, article, .kart, [class*="kart"], [class*="card"]) > :is(h4, h5, .ad, .baslik, .kart-ad)';
  function bolumAd(s) {
    let a = s.getAttribute('aria-label') || '';
    if (!a) { const id = s.getAttribute('aria-labelledby'), e = id && d.getElementById(id.split(/\s+/)[0]); if (e) a = adAl(e); }
    return a.replace(/\s+/g, ' ').trim().slice(0, 90);
  }
  function topla() {
    if (!d.body) return [];
    const L = [], var0 = new Set();
    for (const h of d.body.querySelectorAll('h2, h3')) {
      if (!sayilir(h) || !gorunur(h)) continue;
      const ad = adAl(h); if (ad.length < 2) continue;
      L.push({ el: h, kisa: h.tagName === 'H3', ad }); var0.add(h);
    }
    // kendi görünür başlığı olmayan adlı bölüm: adıyla girer
    for (const s of d.body.querySelectorAll(BOLUM)) {
      if (!sayilir(s) || !gorunur(s) || s.getBoundingClientRect().height < 60) continue;
      let var1 = false; for (const h of s.querySelectorAll('h2, h3')) if (var0.has(h)) { var1 = true; break; }
      if (var1) continue;
      const ad = bolumAd(s); if (ad.length < 2) continue;
      L.push({ el: s, kisa: !!(s.parentElement && s.parentElement.closest(BOLUM)), ad });
    }
    // aynı ad 3+ kez geçiyorsa (her kartın içindeki «Soru», «Çözüm» etiketi) yol göstermez → çıkar
    const tekil = (X) => { const say = new Map(); for (const b of X) say.set(b.ad, (say.get(b.ad) || 0) + 1); return X.filter((b) => say.get(b.ad) < 3); };
    let M = tekil(L);
    // hâlâ 3'ten azsa kart / madde başlıkları (kısa çizgi)
    if (M.length < 3) {
      let n = 0;
      for (const k of d.body.querySelectorAll(KART)) {
        if (n >= 40) break;
        if (var0.has(k) || !sayilir(k) || !gorunur(k)) continue;
        const ad = (k.getAttribute('data-ab-baslik') || adAl(k)); if (ad.length < 2) continue;
        M.push({ el: k, kisa: true, ad: ad.slice(0, 90) }); n++;
      }
      M = tekil(M);
    }
    M.sort((a, b) => (a.el === b.el ? 0 : a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1));
    // 60'tan çoksa sondaki bölümler kesilmesin: kısa (alt) çizgiler bırakılır, yalnız bölümler kalır (bölüm sayısı 3'ten azsa ilk 60)
    if (M.length > 60) { const U = M.filter((b) => !b.kisa); if (U.length >= 3) M = U; }
    return M.slice(0, 60);
  }

  function kur() {
    if (kok) return;
    const s = d.createElement('style'); s.id = AD + '-stil'; s.textContent = css; d.head.appendChild(s);
    kok = d.createElement('div'); kok.className = AD; kok.setAttribute('data-ab-ic', '');
    kok.innerHTML = `<div class="${AD}-cz" aria-hidden="true"></div><nav class="${AD}-pn" aria-label="İçindekiler"></nav>`;
    cz = kok.firstChild; pn = kok.lastChild;
    kok.style.setProperty('--' + AD + '-sag', sag + 'px');
    d.body.appendChild(kok);
    const dokunKapat = (e) => { if (e.pointerType !== 'mouse' || matchMedia('(pointer:coarse)').matches) kapat(); };
    pn.addEventListener('click', (e) => {
      const t = e.target.closest ? e.target : null; if (!t) return;
      const ok = t.closest('.' + AD + '-ok');
      if (ok) { e.preventDefault(); const n = N[+ok.dataset.n]; if (n) dalAyarla(n, !dalAcik(n)); return; }
      const a = t.closest('a, .' + AD + '-ad'); if (!a) return;
      if (a.dataset.n !== undefined) {                                   // kaynak kipi
        const n = N[+a.dataset.n]; if (!n) return;
        const hedefVar = !!(n.url || n.el || n.git);
        if (n.alt.length && (!hedefVar || !dalAcik(n))) { e.preventDefault(); dalAyarla(n, !dalAcik(n)); return; }   // alt'ı olan satır: önce iç içe açılır
        if (n.git) { e.preventDefault(); try { n.git(); } catch (x) { /* sitenin işlevi */ } }
        else if (n.el) { e.preventDefault(); const h = typeof n.el === 'string' ? d.querySelector(n.el) : n.el; if (h && h.isConnected) h.scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' }); }
        else if (!n.url || e.ctrlKey || e.metaKey || e.shiftKey) return;   // url: bağ kendi işini yapar
        dokunKapat(e);
        return;
      }
      e.preventDefault();
      const b = B[+a.dataset.i], h = b && b.el; if (h && h.isConnected) { h.scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' }); }
      dokunKapat(e);
    });
    pn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(kapaZ); kapaZ = setTimeout(kapat, 260); } });
    pn.addEventListener('pointerenter', () => clearTimeout(kapaZ));
    pn.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); return; }   // preventDefault: sayfa «Esc yalnız içindekileri kapattı»yı okur
      if (!/^Arrow(Up|Down|Left|Right)$/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
      const S = [...pn.querySelectorAll('a, .' + AD + '-ad')].filter((x) => x.offsetParent !== null), o = d.activeElement;
      const sat = o && o.closest ? o.closest('.' + AD + '-sat') : null, i = S.indexOf(sat ? sat.querySelector('.' + AD + '-ad') : o);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const y = S[Math.max(0, Math.min(S.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]; if (y) y.focus(); return; }
      const n = i >= 0 && S[i].dataset.n !== undefined ? N[+S[i].dataset.n] : null; if (!n) return;
      if (e.key === 'ArrowRight' && n.alt.length && !dalAcik(n)) { e.preventDefault(); dalAyarla(n, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (n.alt.length && dalAcik(n)) dalAyarla(n, false); else if (n.ust && n.ust.adEl) n.ust.adEl.focus(); }
    });
  }

  // ----- kaynak kipi (sitenin verdiği iç içe ağaç) -----
  const dalAcik = (n) => (EL.has(n.anahtar) ? EL.get(n.anahtar) : n.yolda);
  function dalAyarla(n, v) {
    EL.set(n.anahtar, !!v);
    if (!n.altEl) return;
    n.altEl.hidden = !v; n.okEl.setAttribute('aria-expanded', String(!!v)); n.okEl.setAttribute('aria-label', (v ? 'Kapat: ' : 'Aç: ') + n.ad);
    if (acik) pnYer();
  }
  function dugumler(L, der, ust, out) {
    const R = [];
    for (const x of Array.isArray(L) ? L : []) {
      if (!x || x.ad == null) continue;
      const ad = String(x.ad).replace(/\s+/g, ' ').trim().slice(0, 120); if (!ad) continue;
      const n = { ad, url: x.url ? String(x.url) : '', el: x.el || null, git: typeof x.git === 'function' ? x.git : null, simdi: !!x.simdi, uzun: x.uzun, der, ust, alt: [], yolda: false, i: out.length, anahtar: (ust ? ust.anahtar + '›' : '') + ad };
      out.push(n); R.push(n);
      n.alt = dugumler(x.alt, der + 1, n, out);
      n.yolda = n.simdi || n.alt.some((c) => c.yolda);
    }
    return R;
  }
  function agacCiz(kap, L) {
    for (const n of L) {
      const sat = d.createElement('div'); sat.className = AD + '-sat' + (n.simdi ? ' on' : n.yolda ? ' yol' : ''); sat.style.setProperty('--d', String(n.der));
      const a = d.createElement(n.url ? 'a' : 'button'); a.className = AD + '-ad'; if (n.url) a.href = n.url; else a.type = 'button';
      a.dataset.n = String(n.i); a.textContent = n.ad; a.title = n.ad; if (n.simdi) a.setAttribute('aria-current', 'true');
      sat.appendChild(a); n.satEl = sat; n.adEl = a; kap.appendChild(sat);
      if (!n.alt.length) continue;
      const v = dalAcik(n), ok = d.createElement('button'); ok.type = 'button'; ok.className = AD + '-ok'; ok.dataset.n = String(n.i);
      ok.setAttribute('aria-expanded', String(!!v)); ok.setAttribute('aria-label', (v ? 'Kapat: ' : 'Aç: ') + n.ad);
      ok.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
      sat.appendChild(ok);
      const alt = d.createElement('div'); alt.className = AD + '-alt'; alt.setAttribute('role', 'group'); alt.setAttribute('aria-label', n.ad); alt.hidden = !v;
      agacCiz(alt, n.alt); kap.appendChild(alt); n.okEl = ok; n.altEl = alt;
    }
  }
  function cizKaynak(agac) {
    const out = [], ust = dugumler(agac, 0, null, out).slice(0, 60);
    if (!ust.length) { if (kok) kok.hidden = true; H.classList.remove(AD + '-var'); B = []; N = []; MOD = 'kaynak'; imza = ''; if (acik) kapat(); return; }
    kur(); kok.hidden = false; H.classList.add(AD + '-var');
    const im = 'K' + out.map((n) => n.der + (n.simdi ? '*' : '') + (n.url || '') + '|' + n.ad).join('\n');
    const sm = out.filter((n) => n.simdi).map((n) => n.anahtar).join('\n');
    if (sm !== sonSimdi) { sonSimdi = sm; for (const n of out) if (n.yolda && EL.get(n.anahtar) === false) EL.delete(n.anahtar); }   // yeni bulunulan yer: dalı yeniden açık gelir
    if (im !== imza || MOD !== 'kaynak') {
      const odak = pn.contains(d.activeElement) ? d.activeElement.dataset.n : null, st = pn.scrollTop;
      MOD = 'kaynak'; imza = im; N = out; B = ust; aktif = -1;
      const hepKisa = !ust.some((n) => n.uzun !== undefined);
      cz.innerHTML = ust.map((n) => `<i class="${(hepKisa || n.uzun === true ? '' : 'h3') + (n.yolda ? ' on' : '')}"></i>`).join('');
      pn.textContent = ''; agacCiz(pn, ust); pn.scrollTop = st;
      if (odak != null && N[+odak] && N[+odak].adEl) { try { N[+odak].adEl.focus({ preventScroll: true }); } catch (e) { /* */ } }
      if (acik) { pnYer(); simdiGoster(); }
    } else { out.forEach((n, i) => { const e = N[i]; e.el = n.el; e.git = n.git; }); }   // aynı ağaç: yalnız hedefler tazelenir
    yerlestir(); isaretle();
  }
  function simdiGoster() {   // bulunulan satır listenin görünür alanına (yalnız liste içinde gezdirilir; belge oynamaz)
    const on = pn.querySelector('.' + AD + '-sat.on, a.on'); if (!on) return;
    const a = on.getBoundingClientRect(), b = pn.getBoundingClientRect();
    if (a.top < b.top + 4 || a.bottom > b.bottom - 4) pn.scrollTop += a.top - b.top - (pn.clientHeight - a.height) / 2;
  }

  function cizBaslik() {
    const yeni = topla();
    sonSimdi = '';
    if (yeni.length < 3) { if (kok) kok.hidden = true; H.classList.remove(AD + '-var'); B = []; N = []; MOD = 'baslik'; imza = ''; if (acik) kapat(); return; }
    kur(); kok.hidden = false; H.classList.add(AD + '-var');
    const im = 'B' + yeni.map((b) => (b.kisa ? 1 : 0) + b.ad).join('\n');
    const ayni = MOD === 'baslik' && im === imza && yeni.length === B.length && yeni.every((b, i) => b.el === B[i].el);
    MOD = 'baslik'; N = []; B = yeni;
    if (!ayni) {
      imza = im; aktif = -1;
      cz.innerHTML = B.map((b) => `<i class="${b.kisa ? 'h3' : ''}"></i>`).join('');
      pn.innerHTML = B.map((b, i) => { const a = d.createElement('a'); a.href = b.el.id ? '#' + b.el.id : '#'; a.dataset.i = i; a.className = b.kisa ? 'h3' : ''; a.textContent = b.ad; return a.outerHTML; }).join('');
    }
    yerlestir(); isaretle();
  }
  function ciz() {
    if (!d.body) return;
    sagOku();
    let agac = null;
    if (KAYNAK) { try { agac = KAYNAK(); } catch (e) { agac = null; } if (!Array.isArray(agac)) agac = null; }
    if (agac) cizKaynak(agac); else cizBaslik();
  }
  // çizgiler: altında en az etkileşimli öğe olan dikey aralık (kapalıyken tık almasa da görsel üst üste binme de olmasın)
  // Örnekleme çizgi kutusunun tamamını kapsar (en uzun «on» çizgisi 16 px + 3 px pay; dikeyde en çok 5 px aralık, son satır dahil) — kutunun kıyısına değen düğme de sayılır.
  // Ucuz yol (ağır sayfada sayfa hareketi akıcı kalsın): şeride değen etkileşimli öğelerin kutuları bir kez okunur (öğe listesi DOM değişince / 2 s'de
  // tazelenir); elementsFromPoint YALNIZ bir kutunun içine düşen noktada çağrılır (örtülme / kırpılma doğrulaması) ve sonucu yerleşim boyunca saklanır
  // (adaylar üst üste biner; satırlar 5 px ızgaraya hizalı). Sayı = engelli SATIR sayısı (satırda tek isabet yeter; en içteki sütun önce bakılır).
  // Aday, o ana dek en iyi adayın sayısına ulaşınca bırakılır; ilk adaydan sonra yerleşim 12 ms'yi aşarsa kalan adaylara bakılmaz.
  const KOLON = [22, 19, 15, 9, 3], PAY = 6;
  let etkL = null, etkT = 0;
  function engelHazirla() {
    const x0 = kenar(), sol = x0 - Math.max(...KOLON) - PAY, sg = x0 - Math.min(...KOLON) + PAY, vh = innerHeight, now = performance.now();
    if (!etkL || now - etkT > 2000) { etkL = d.querySelectorAll(ETK); etkT = now; }
    const K = [];
    for (const el of etkL) {
      if (!el.isConnected || kok.contains(el)) continue;
      let r = el.getBoundingClientRect();
      if (!r.width && !r.height) {   // kutusuz öğe (display:contents): çocuklarının kutularının birleşimi; gizli öğede hepsi boş → atlanır
        let l = Infinity, t = Infinity, s = -Infinity, a = -Infinity;
        for (const c of el.children) { const q = c.getBoundingClientRect(); if (!q.width && !q.height) continue; l = Math.min(l, q.left); t = Math.min(t, q.top); s = Math.max(s, q.right); a = Math.max(a, q.bottom); }
        if (l === Infinity) continue;
        r = { left: l, top: t, right: s, bottom: a, width: s - l, height: a - t };
      }
      if (r.right < sol || r.left > sg || r.bottom < -PAY || r.top > vh + PAY) continue;
      K.push(r.left - PAY, r.top - PAY, r.right + PAY, r.bottom + PAY);
    }
    return { x0, K, bel: new Map(), t0: now, ilk: true };
  }
  function noktaEngel(E, x, y) {
    const K = E.K; let ic = false;
    for (let i = 0; i < K.length; i += 4) if (x >= K[i] && x <= K[i + 2] && y >= K[i + 1] && y <= K[i + 3]) { ic = true; break; }
    if (!ic) return false;
    const ilk = d.elementsFromPoint(x, y).find((el) => !kok.contains(el));
    return !!(ilk && ilk.closest && ilk.closest(ETK));
  }
  function satirEngel(E, y) {
    let v = E.bel.get(y); if (v !== undefined) return v;
    v = 0; for (const dx of KOLON) if (noktaEngel(E, E.x0 - dx, y)) { v = 1; break; }
    E.bel.set(y, v); return v;
  }
  function engelSay(E, y0, y1, sinir) {
    if (!E.K.length) return 0;
    let n = 0;
    for (let y = y0; ; y = Math.min(y1, (Math.floor(y / 5) + 1) * 5)) {
      n += satirEngel(E, y); if (n >= sinir) return n;
      if (!E.ilk && performance.now() - E.t0 > 12) return Infinity;   // süre doldu: bu aday sayılmaz
      if (y >= y1) break;
    }
    return n;
  }
  // ara-balon kümesinin (balon + kalem düğmesi) o anki kutusu: ikinci geçiş yalnız küme yer değiştirdiyse yerleşimi yineler
  const kumeIm = () => { let s = ''; for (const el of d.querySelectorAll('.ab-balon, .abi-dug')) { const r = el.getBoundingClientRect(); s += Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + ',' + Math.round(r.height) + ';'; } return s; };
  let yer = null;
  function yerlestir() {
    if (!kok || kok.hidden) return;
    sagOku();
    const vh = innerHeight, boy = Math.min(B.length * 7, vh * 0.5), adaylar = [], t0 = performance.now();
    for (const f of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82]) adaylar.push(Math.round(Math.max(56, Math.min(vh - boy - 56, vh * f - boy / 2))));
    const E = engelHazirla();
    let en = adaylar[0], enN = Infinity;
    for (const y of adaylar) {
      const n = engelSay(E, y, y + boy, enN); E.ilk = false; if (n < enN) { en = y; enN = n; } if (!n) break;
      if (performance.now() - t0 > 12) break;
    }
    yer = { y: en, boy, engel: enN, kume: kumeIm() };
    cz.style.top = en + 'px'; cz.style.height = boy + 'px'; cz.style.overflow = 'hidden';
    cz.style.opacity = enN || sagDar ? '0' : ''; // boş aralık yoksa çizgiler görünmez (tık zaten almaz); kenardan çekme yine açar
    koyuAyarla();
  }
  // zemin koyu mu? Çizgilerin durduğu noktadaki öğeden yukarı doğru ilk dolu zemin rengine bakılır; hepsi saydamsa sayfanın color-scheme'i.
  // Liste ve çizgiler kendi açık / koyu paletini kullanır (sitenin yarım tanımlı değişkenleri — örn. yalnız --ink — okunmaz yazı üretmesin).
  const parlak = (r, g, b) => { const f = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  function renkKoyu(c) {   // true koyu · false açık · null saydam / okunamadı
    c = String(c || '').trim(); const n = (c.match(/-?[\d.]+(?:e-?\d+)?/g) || []).map(Number), a = n.length > 3 ? n[3] : 1;
    if (!(a >= 0.5)) return null;
    if (/^rgba?\(/i.test(c) && n.length >= 3) return parlak(n[0] / 255, n[1] / 255, n[2] / 255) < 0.25;
    if (/^color\(srgb\b/i.test(c) && n.length >= 3) return parlak(n[0], n[1], n[2]) < 0.25;
    if (/^ok(lch|lab)\(/i.test(c) && n.length) return n[0] < 0.6;
    if (/^(lch|lab)\(/i.test(c) && n.length) return n[0] < 60;
    return null;
  }
  function koyuAyarla() {
    if (!kok || !d.body) return;
    let v = null, el = null;
    try { const y = yer ? yer.y + yer.boy / 2 : innerHeight / 2; el = d.elementsFromPoint(Math.max(0, kenar() - 10), Math.round(y)).find((x) => !kok.contains(x)) || null; } catch (e) { el = null; }
    for (let e = el || d.body; e && v === null; e = e.parentElement) { try { v = renkKoyu(getComputedStyle(e).backgroundColor); } catch (x) { v = null; } }
    if (v === null) { try { const s = getComputedStyle(H).colorScheme || ''; v = /dark/.test(s) && (!/light/.test(s) || matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { v = false; } }
    if (kok.classList.contains('koyu') !== !!v) kok.classList.toggle('koyu', !!v);
  }
  function isaretle() {
    if (!B.length) return;
    if (MOD === 'kaynak') {
      if (sonSimdi) return;                                              // bulunulan yeri site söyledi
      const E = N.filter((n) => n.el && typeof n.el !== 'string' && n.el.isConnected); if (!E.length) return;
      let on = E[0]; for (const n of E) if (n.el.getBoundingClientRect().top < 90) on = n;
      if (on.i === aktif) return; aktif = on.i;
      let u = on; while (u.ust) u = u.ust;
      N.forEach((n) => { if (n.satEl) n.satEl.classList.toggle('on', n === on); });
      [...cz.children].forEach((x, j) => x.classList.toggle('on', B[j] === u));
      return;
    }
    let i = 0; const s = 90;
    B.forEach((b, j) => { if (b.el.getBoundingClientRect().top < s) i = j; });
    if (i === aktif) return; aktif = i;
    [...cz.children].forEach((x, j) => x.classList.toggle('on', j === i));
    [...pn.children].forEach((x, j) => x.classList.toggle('on', j === i));
  }
  // panel ara-balon kümesinin (balon + kalem düğmesi + kenar hapı; sağ altta ~110 px) dikey aralığına düşmez: önce kümenin üstüne / altına kayar,
  // ikisine de sığmazsa büyük boşlukta boyu kısalır (liste kendi içinde kayar). Küme panele yatayda değmiyorsa (sol kenarda) bir şey yapılmaz.
  function kumeAralik(r) {
    let ust = Infinity, alt = -Infinity;
    for (const el of d.querySelectorAll('.ab-balon, .abi-dug, .ab-kulak')) {
      if (el.hidden || !el.getClientRects().length) continue;
      const q = el.getBoundingClientRect(); if (!q.width || !q.height || q.right < r.left - 4 || q.left > r.right + 4) continue;
      ust = Math.min(ust, q.top); alt = Math.max(alt, q.bottom);
    }
    return ust === Infinity ? null : { ust: ust - 8, alt: alt + 8 };
  }
  function pnYer() {
    pn.style.maxHeight = '';
    const r = pn.getBoundingClientRect(), vh = innerHeight, h = r.height;
    let top = Math.max(8, Math.min(vh - h - 8, (yer ? yer.y + yer.boy / 2 : vh / 2) - h / 2));
    const K = kumeAralik(r);
    if (K && top < K.alt && top + h > K.ust) {
      const yukari = K.ust - h, asagi = K.alt, L = [];
      if (yukari >= 8) L.push(yukari);
      if (asagi + h <= vh - 8) L.push(asagi);
      if (L.length) top = L.reduce((a, b) => (Math.abs(b - top) < Math.abs(a - top) ? b : a));
      else {   // iki yana da sığmıyor: büyük boşlukta kısalır
        const ustBos = K.ust - 8, altBos = vh - 8 - K.alt;
        if (ustBos >= altBos) { top = 8; pn.style.maxHeight = Math.max(120, ustBos) + 'px'; }
        else { top = K.alt; pn.style.maxHeight = Math.max(120, altBos) + 'px'; }
      }
    }
    pn.style.top = Math.round(top) + 'px';
  }
  function ac(o) {
    if (!kok || kok.hidden) return false;
    if (!acik) { koyuAyarla(); acik = true; kok.classList.add('acik'); pnYer(); simdiGoster(); bildirAc(true); }
    if (o && o.odak) { const h = pn.querySelector('.' + AD + '-sat.on .' + AD + '-ad, a.on') || pn.querySelector('a, .' + AD + '-ad'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) { /* */ } } }
    return true;
  }
  function kapat() { clearTimeout(kapaZ); if (!acik) return false; acik = false; kok.classList.remove('acik'); if (pn.contains(d.activeElement)) { try { d.activeElement.blur(); } catch (e) { /* */ } } bildirAc(false); return true; }
  // açıldı / kapandı olayı: ara-balon kümesi panel üstüne düşüyorsa solar (ortak/ara-balon.js «abic»)
  function bildirAc(v) { try { d.dispatchEvent(new CustomEvent('abic', { detail: { acik: v } })); } catch (e) { /* yok */ } }
  // açılma kuralı: imleç sağ kenar şeridinde VE altındaki öğe etkileşimli değil
  const serit = (x, y, kaba) => { if (!(kok && !kok.hidden && yer) || sagDar) return false; const k = (CW0 || cw()) - sag; return x >= k - (kaba ? 22 : 16) && (!sag || x <= k + 2) && y >= yer.y - 12 && y <= yer.y + yer.boy + 12; };
  const altEtk = (x, y) => { const st = d.elementsFromPoint(x, y).filter((el) => !(kok && kok.contains(el))); return !!(st[0] && st[0].closest && st[0].closest(ETK)); };
  let bekle = 0;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || acik) return;
    if (e.clientX < (CW0 || innerWidth) - sag - 26) { if (bekle) { clearTimeout(bekle); bekle = 0; } return; } // şeritten uzak: hiçbir ölçüm yok
    if (serit(e.clientX, e.clientY, false) && !altEtk(e.clientX, e.clientY)) { if (!bekle) bekle = setTimeout(() => { bekle = 0; ac(); }, 110); }
    else if (bekle) { clearTimeout(bekle); bekle = 0; }
  }, { passive: true });
  // dokunma: sağ kenardan sola çekme ya da çizgi şeridine (etkileşimli öğe olmayan yere) dokunma
  let tb = null;
  addEventListener('pointerdown', (e) => { if (acik && !kok.contains(e.target)) kapat(); }, { capture: true, passive: true });
  addEventListener('touchstart', (e) => {
    const t = e.touches[0]; if (e.touches.length !== 1 || acik) { tb = null; return; }
    const k = kenar();
    tb = !sagDar && t.clientX >= k - 24 && (!sag || t.clientX <= k + 2) ? { x: t.clientX, y: t.clientY, t: performance.now(), etk: altEtk(t.clientX, t.clientY) } : null;
  }, { capture: true, passive: true });
  addEventListener('touchmove', (e) => { if (!tb) return; const t = e.touches[0]; if (tb.x - t.clientX > 28 && Math.abs(t.clientY - tb.y) < 60) { tb = null; ac(); } }, { capture: true, passive: true });
  addEventListener('touchend', (e) => {
    if (!tb) return; const t = e.changedTouches[0], b = tb; tb = null;
    const dx = b.x - t.clientX, dy = Math.abs(t.clientY - b.y);
    if (dx > 28 && dy < 60) ac();                                                   // kenardan çekme
    else if (!b.etk && Math.abs(dx) < 8 && dy < 8 && serit(b.x, b.y, true) && performance.now() - b.t < 400) ac(); // çizgilere dokunma
  }, { capture: true, passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && acik && kapat()) e.preventDefault(); }, true);
  // yeniden çizim: DOM değişimi (SPA), adres, boyut; sayfa hareketinde etkin madde + yer. Kaynak kipinde DOM değişimi yalnız yeri tazeler
  // (ağacı site verir: rota değişince __abSade.yenile()); adres değişimi her iki kipte de yeniden çizer.
  // İkinci geçiş: ara-balon'un yüzen kümesi (balon + kalem düğmesi) sayfa hareketinden 200 + 650 ms sonra (+ 0,24 s geçiş) yerine oturur →
  // 0,7 s ve 1,2 s sonra kümenin kutusuna bakılır; son yerleşimdekinden farklıysa çizgiler bir kez daha yerleşir (kümenin yeni yerinin üstüne binmesin).
  let yerZ2 = 0;
  const kumeOynadi = () => { if (yer && kok && !kok.hidden && kumeIm() !== yer.kume) yerlestir(); };
  const ikinci = () => { clearTimeout(yerZ2); yerZ2 = setTimeout(() => { kumeOynadi(); yerZ2 = setTimeout(kumeOynadi, 500); }, 700); };
  const planla = () => { clearTimeout(olcZ); olcZ = setTimeout(ciz, 250); ikinci(); };
  let kayZ = 0, yerZ = 0;
  const yerPlanla = () => { if (!yerZ) yerZ = setTimeout(() => { yerZ = 0; yerlestir(); }, 300); ikinci(); };
  // HIZ (14 Ara, PC): sayfa hareketi SÜRERKEN düzen ölçülmez. akici.js tekerleği her karede scrollTo ile yürütür, her adım bir «scrollend» doğurur;
  // eskiden her karede tam yerleşim (zorunlu düzen + elementsFromPoint) koşuyor, masaüstünde gezinme takılıyordu. Artık etkin madde kare başına en çok
  // bir kez, yerleşim hareket durduktan 220 ms sonra bir kez (çizgiler kapalıyken tık almaz; hareket sırasında kısa süre bir düğmenin yanında kalabilir).
  let isZ = 0;
  const gezSonu = () => { clearTimeout(kayZ); kayZ = setTimeout(() => { kayZ = 0; yerlestir(); ikinci(); }, 220); };
  addEventListener('scroll', () => { if (!isZ) isZ = requestAnimationFrame(() => { isZ = 0; isaretle(); }); gezSonu(); }, { passive: true, capture: true });
  addEventListener('resize', planla); addEventListener('scrollend', gezSonu, { capture: true, passive: true }); addEventListener('hashchange', planla); addEventListener('popstate', planla);
  const basla = () => {
    ciz();
    new MutationObserver((m) => { if (m.some((x) => !kok || !kok.contains(x.target))) { etkL = null; if (KAYNAK && MOD === 'kaynak') yerPlanla(); else planla(); } }).observe(d.body, { childList: true, subtree: true });
    // --ab-sag değişti (çekmece açıldı / kapandı) ya da tema değişti (html / body sınıfı, data-theme): yer ve palet tazelenir
    // HIZ (14 Ara): kök / gövde öznitelikleri art arda değişir (kipler, gezinme sınıfları) → kare başına en çok bir denetim
    let hZ = 0, hTema = false;
    const hPlan = (tema) => { hTema = hTema || tema; if (hZ) return; hZ = requestAnimationFrame(() => { hZ = 0; const t = hTema; hTema = false; if (sagOku()) yerlestir(); else koyuAyarla(); if (t) setTimeout(koyuAyarla, 400); }); };
    new MutationObserver((m) => hPlan(m.some((x) => x.attributeName === 'data-theme'))).observe(H, { attributes: true, attributeFilter: ['style', 'class', 'data-theme'] });
    new MutationObserver(() => hPlan(true)).observe(d.body, { attributes: true, attributeFilter: ['style', 'class', 'data-theme'] });
  };
  let basladi = false;
  const baslaBir = () => { if (basladi) return; basladi = true; basla(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', baslaBir, { once: true }); else baslaBir();
  const durum = () => ({ var: !!(kok && !kok.hidden), n: B.length, acik, yer, kutu: kok && cz.getBoundingClientRect().toJSON(), mod: MOD, sag, sagDar, koyu: !!(kok && kok.classList.contains('koyu')), dugum: N.length, adlar: B.map((b) => b.ad) });
  Object.assign(window.__abSade, {
    icEtkin: true,
    kaynak: (fn) => { KAYNAK = typeof fn === 'function' ? fn : null; imza = ''; if (basladi) ciz(); return true; },
    yenile: () => { if (!basladi) return false; clearTimeout(olcZ); ciz(); return true; },
    ac, kapat, durum,
    ic: { ac, kapat, ciz, durum },
  });
  hazir();
})();
