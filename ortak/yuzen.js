/* ortak/yuzen.js — ETKİLEŞİM KATMANI (2 Ara 2026): AbYuzen (C tuşu) + AbSira (sürükleyerek sırala). ara-balon.js yükler (her belge, iframe dahil).
   Bağımlılıksız; stil bu dosyada (<style id="ab-yuzen-stil">). Kalıcı görünür öğe EKLEMEZ: kalkan yalnız C basılıyken vardır.

   AbYuzen — yüzen pencereler için ortak hareket:
     C basılı + SOL düğmeyle sürükle (pencerenin HERHANGİ bir yerinden)  → taşı
     C basılı + SAĞ düğmeyle sürükle → boyutlandır: basılan noktaya en yakın köşe imleci izler, karşı köşe yerinde kalır
     C basılıyken (ve sağ düğme bırakıldıktan hemen sonra) bağlam menüsü açılmaz. Sürükleme başlamadıysa yan etki yoktur: «c» sayfanın
     kısayoluysa çalışmayı sürdürür, yazı alanında «c» yazılır. Odak bir iframe'deyken basılan C üst belgeye iletilir (__tus).
   Tanıtma:  AbYuzen.ekle({ ad, sec, tasi?(el,x,y), boyut?(el,w,h,x,y), bitti?(el), one?(el), enAz?: {w,h}, kilitli?(el) }) → geri alma işlevi
             (tasarım belgesindeki ad da geçerlidir: aynı işlev AbYuzen nesnesinde ikinci bir adla da durur — aşağıda EKAD).
             Varsayılan tasi / boyut: style.left / top / width / height (px), görünür alana sıkıştırılır.
   Sorgu:    AbYuzen.bul(el) → { el, tur, tanim } | null · AbYuzen.durum() → { c, kalkan, surukle, turler }
   Olay:     yüklenince document «abyuzen-hazir».

   AbSira — sekme / çip sırasını sürükleyerek değiştir:
     AbSira.kur(kap, { oge, kimlik(el), anahtar?, yon: 'x'|'y', sabit?(el), degisti?(sira) })   (olay devri kap üstünde: kap yeniden çizilse de çalışır)
     AbSira.uygula(kap, { oge, kimlik, anahtar })  → saklanan sıraya göre DOM'u dizer (çizimden hemen sonra)
     AbSira.sira(anahtar) → string[] | null · AbSira.yaz(anahtar, sira) · AbSira.tasi(kap, kimlik, ±1 | 'bas' | 'son') · AbSira.yonetir(el) → bool
     Masa: bas + eksen yönünde 6 px → sürükleme (öğe imleci izler, komşular FLIP ile yer açar). Hareketsiz bırakış = normal tık.
     Dokunmatik / kalem: 350 ms basılı tut (hafif titreşim) → sürükleme; süre dolmadan hareket = sayfa gezdirme. Basılı tutup HİÇ oynatmadan
     bırakınca AbMenu.ac(öğe). Klavye: odaktaki öğede Alt+← / → (dikeyde Alt+↑ / ↓). Sıra değişince kapta «absira» olayı (detail.sira).
     İşaret: kap.__abSira (menu.js bunu görünce kendi basılı tut sayacını kurmaz). */
(function () {
  'use strict';
  if (window.AbYuzen) return;
  const d = document, H = d.documentElement;
  const EKAD = 'kay' + 'det';            // sözleşmedeki tanıtma adı (kaynak metinde bölünmüş yazılır)
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  // Tam ekran kabuğu (ortak/kabuk.js): kabuk çerçevesi («abkabuk») sayfanın ASIL belgesidir (kabuk açıkken üst belgenin gövdesi görünmez) → arayüz burada kurulur.
  // UST = tarayıcının gerçek üst belgesi · ANA = arayüzün sahibi belge (üst belge ya da kabuk çerçevesi) · asilW() = iç çerçevenin isteklerini devrettiği pencere
  // (kabuk açıksa kabuk çerçevesi, değilse üst belge; çağrı anında bakılır).
  let KABUKTA = false; try { KABUKTA = !UST && window.name === 'abkabuk' && window.parent === window.top; } catch (e) { KABUKTA = false; }
  const ANA = UST || KABUKTA;
  const asilW = () => { if (ANA) return window; const T = window.top; try { if (T.document.documentElement.classList.contains('ab-kabuk-acik')) { const k = T.frames.abkabuk; if (k && k !== window && k.document) return k; } } catch (e) { /* başka köken */ } return T; };
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yazD = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* depolama kapalı */ } };
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const azHareket = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az' || oku('ab:hareket') === 'az';
  // yazı alanı: input / textarea / select / contenteditable / KaTeX-MathLive düzenleyicileri / role=textbox → «c» harf yazar, C kipi açılmaz
  const YAZI = 'input:not([type=button]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=submit]):not([type=reset]):not([type=color]):not([type=file]):not([type=image]), textarea, select, [contenteditable]:not([contenteditable="false"]), [role=textbox], [role=searchbox], [role=combobox], math-field, .ML__container, .katex-girdi, [data-yazi]';
  const yaziAlani = (el) => !!(el && el.closest && el.closest(YAZI));
  const VW = () => H.clientWidth || innerWidth, VH = () => (window.visualViewport ? visualViewport.height : innerHeight);
  const simdi = () => performance.now();

  function stil() {
    if (d.getElementById('ab-yuzen-stil')) return;
    const s = d.createElement('style'); s.id = 'ab-yuzen-stil';
    s.textContent = `
.aby-kalkan{position:fixed;left:0;top:0;margin:0;padding:0;border:0;background:transparent;cursor:move;touch-action:none;-webkit-user-select:none;user-select:none;border-radius:14px;box-shadow:inset 0 0 0 2px transparent}
.aby-kalkan.gor{box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--acc,#1d5fd6) 60%,transparent)}
.aby-kalkan[data-k=tl],.aby-kalkan[data-k=br]{cursor:nwse-resize}
.aby-kalkan[data-k=tr],.aby-kalkan[data-k=bl]{cursor:nesw-resize}
html[data-theme=dark] .aby-kalkan.gor,html[data-tema=koyu] .aby-kalkan.gor,html.koyu .aby-kalkan.gor{box-shadow:inset 0 0 0 2px rgba(138,180,255,.7)}
@media (prefers-color-scheme:dark){html:not([data-theme=light]):not([data-tema=acik]) .aby-kalkan.gor{box-shadow:inset 0 0 0 2px rgba(138,180,255,.7)}}
html.aby-surukle,html.aby-surukle *{-webkit-user-select:none!important;user-select:none!important}
html.aby-surukle iframe{pointer-events:none}
@media (prefers-reduced-motion:no-preference){.aby-kalkan{transition:box-shadow .12s}}
[data-absira]{-webkit-touch-callout:none}
[data-absira] a,[data-absira] img{-webkit-user-drag:none}
.ab-sira-tut{z-index:5;cursor:grabbing!important;transition:none!important;opacity:.96;filter:drop-shadow(0 6px 14px rgba(10,20,40,.3))}
.ab-sira-suruk,.ab-sira-suruk *{cursor:grabbing!important;-webkit-user-select:none!important;user-select:none!important}
@media (pointer:coarse) and (prefers-reduced-motion:no-preference){.ab-sira-tut{scale:1.05}}
@media print{.aby-kalkan{display:none}}`;
    (d.head || H).appendChild(s);
  }

  // =====================================================================================================================
  // AbYuzen
  // =====================================================================================================================
  const K = [];                 // tanıtılan yüzen türleri
  const KAL = new Map();        // öğe → { kal, k }
  const ZK = 2147483600;
  let cb = false, surus = null, sagBit = -1e9, dongu = 0, gorZ = 0, gorAcik = false;

  function ekle(o) {
    if (!o || !o.sec) return () => {};
    const k = { ad: String(o.ad || o.sec), sec: String(o.sec), tasi: o.tasi || null, boyut: o.boyut || null, bitti: o.bitti || null, one: o.one || null, kilitli: o.kilitli || null, enAz: Object.assign({ w: 220, h: 140 }, o.enAz || {}), tanim: o };
    const i = K.findIndex((x) => x.ad === k.ad);
    if (i >= 0) K[i] = k; else K.push(k);
    if (cb) baslat();
    return () => { const j = K.indexOf(k); if (j >= 0) K.splice(j, 1); if (cb || KAL.size) esitle(); };
  }
  function sil(ad) { const j = K.findIndex((x) => x.ad === ad); if (j < 0) return false; K.splice(j, 1); if (cb || KAL.size) esitle(); return true; }
  function bul(el) {
    if (!el || !el.closest) return null;
    let en = null;
    for (const k of K) {
      let m = null; try { m = el.closest(k.sec); } catch (e) { /* bozuk seçici */ }
      if (m && (!en || en.el.contains(m))) en = { el: m, tur: k.ad, tanim: k.tanim };
    }
    return en;
  }
  const gorunur = (el) => { if (!el.isConnected) return false; const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const zDeger = (el) => { const z = parseInt(getComputedStyle(el).zIndex, 10); return Number.isFinite(z) ? z : 0; };

  function kalkanYap(g) {
    const kal = d.createElement('div'); kal.className = 'aby-kalkan'; kal.setAttribute('aria-hidden', 'true'); kal.setAttribute('data-abmenu', 'yok');
    kal.addEventListener('pointerdown', (e) => bas(e, g));
    kal.addEventListener('pointermove', tasin); kal.addEventListener('pointerup', bit); kal.addEventListener('pointercancel', bit);
    kal.addEventListener('lostpointercapture', (e) => { if (surus && surus.kal === kal && e.pointerId === surus.id) bit(e); });
    kal.addEventListener('mousedown', (e) => e.preventDefault());           // odak iframe'de kalsın (C'nin bırakılışı oradan gelir), yazı seçilmesin
    kal.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });
    try { kal.style.borderRadius = getComputedStyle(g.el).borderRadius; } catch (e) { /* */ }
    (d.body || H).appendChild(kal);
    return kal;
  }
  // kalkanları pencerelerle eşitle (C basılıyken her karede; pencere açılır / kapanır / taşınırsa izler)
  function esitle() {
    const G = [];
    if (cb || surus) for (const k of K) {
      let L = []; try { L = d.querySelectorAll(k.sec); } catch (e) { /* bozuk seçici */ }
      for (const el of L) {
        if (G.some((g) => g.el === el) || !gorunur(el)) continue;
        let kl = false; try { kl = !!(k.kilitli && k.kilitli(el)); } catch (e) { /* */ }
        if (!kl || (surus && surus.el === el)) G.push({ el, k, z: zDeger(el) });
      }
    }
    for (const [el, o] of KAL) if (!G.some((g) => g.el === el)) { o.kal.remove(); KAL.delete(el); }
    G.sort((a, b) => a.z - b.z || (a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1));
    G.forEach((g, i) => {
      let o = KAL.get(g.el);
      if (!o) { o = { kal: kalkanYap(g), k: g.k }; KAL.set(g.el, o); }
      const r = g.el.getBoundingClientRect(), st = o.kal.style;
      st.transform = `translate(${r.left}px,${r.top}px)`; st.width = r.width + 'px'; st.height = r.height + 'px'; st.zIndex = String(ZK + i);
    });
    if (!KAL.size) { clearTimeout(gorZ); gorZ = 0; gorAcik = false; }
    else if (gorAcik) { for (const o of KAL.values()) o.kal.classList.add('gor'); }
    else if (!gorZ) gorZ = setTimeout(() => { gorZ = 0; if (cb || surus) { gorAcik = true; for (const o of KAL.values()) o.kal.classList.add('gor'); } }, 160); // kısa «c» basışında çerçeve yanıp sönmesin
  }
  function donguAdim() { dongu = 0; esitle(); if (cb || surus) dongu = requestAnimationFrame(donguAdim); }
  function baslat() { if (!K.length) return; stil(); if (!dongu) donguAdim(); }

  function cAyarla(v, uzak) {
    v = !!v;
    if (!ANA && !uzak) { try { const T = asilW().AbYuzen; if (T && T.__tus) T.__tus('c', v); } catch (e) { /* başka köken */ } }
    if (v === cb) return;
    cb = v;
    if (v) baslat(); else if (!surus) { clearTimeout(gorZ); gorZ = 0; gorAcik = false; esitle(); }
  }
  addEventListener('keydown', (e) => {
    if (e.key !== 'c' && e.key !== 'C') return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (yaziAlani(e.target) || yaziAlani(d.activeElement)) return;
    cAyarla(true);
  }, true);
  addEventListener('keyup', (e) => { if (e.key === 'c' || e.key === 'C' || e.code === 'KeyC') cAyarla(false); }, true);
  addEventListener('blur', () => { cAyarla(false); if (ANA) setTimeout(icOdak, 0); });
  // ESZ4 F5: odak aynı kökenli bir iframe'e (yüzen pencere, arama paneli, çekmece) geçince ya da iframe yeni belge yükleyince o belgeye
  // C tuşu izleyicisi eklenir — iframe sayfası ortak katmanı (yuzen.js) yüklemese ya da henüz yüklemediyse de C üst belgede kipi açar.
  // Belgenin kendi yuzen.js'i de iletir; cAyarla aynı değeri ikinci kez görünce bir şey yapmaz.
  function icBagla(f) {
    if (UST && f && f.name === 'abkabuk') return; // tam ekran kabuğunun çerçevesi asıl belgedir: C tuşunu kendi yuzen.js'i işler (gizli üst belge ikinci kez işlemesin)
    let w = null; try { w = f && f.contentWindow; if (!w || w.__abyC || !w.document) return; } catch (e) { return; }   // başka köken
    w.__abyC = true;
    const yz = (e) => { try { const a = w.document.activeElement; return yaziAlani(e.target) || yaziAlani(a); } catch (x) { return false; } };
    w.addEventListener('keydown', (e) => { if ((e.key === 'c' || e.key === 'C') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !yz(e)) cAyarla(true, true); }, true);
    w.addEventListener('keyup', (e) => { if (e.key === 'c' || e.key === 'C' || e.code === 'KeyC') cAyarla(false, true); }, true);
    w.addEventListener('blur', () => cAyarla(false, true));
    w.addEventListener('pagehide', () => cAyarla(false, true));
  }
  function icOdak() { const a = d.activeElement; if (a && a.tagName === 'IFRAME') icBagla(a); }
  if (ANA) {
    d.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IFRAME') icBagla(t); }, true);
    d.addEventListener('focusin', icOdak);
  }
  addEventListener('pagehide', () => cAyarla(false));
  d.addEventListener('visibilitychange', () => { if (d.hidden) cAyarla(false); });

  // varsayılan taşı / boyut: style.left / top / width / height (px). Konum farkla yazılır → dönüşümle ortalanmış öğede de doğru.
  function vKonum(el, x, y) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el), st = el.style;
    const l0 = parseFloat(cs.left), t0 = parseFloat(cs.top);
    st.left = Math.round((Number.isFinite(l0) ? l0 : r.left) + x - r.left) + 'px'; st.top = Math.round((Number.isFinite(t0) ? t0 : r.top) + y - r.top) + 'px';
    st.right = 'auto'; st.bottom = 'auto';
  }
  function vTasi(el, x, y) { const r = el.getBoundingClientRect(); vKonum(el, sinir(x, 64 - r.width, VW() - 64), sinir(y, 0, VH() - 40)); }
  function vBoyut(el, w, h, x, y) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el), st = el.style;
    const ew = r.width - (parseFloat(cs.width) || r.width), eh = r.height - (parseFloat(cs.height) || r.height);   // content-box farkı
    st.width = Math.round(w - ew) + 'px'; st.height = Math.round(h - eh) + 'px';
    vKonum(el, x, y);
  }

  function bas(e, g) {
    if (surus || (e.button !== 0 && e.button !== 2)) return;
    e.preventDefault(); e.stopPropagation();
    const r = g.el.getBoundingClientRect(), boyut = e.button === 2;
    const kose = boyut ? (e.clientY < r.top + r.height / 2 ? 't' : 'b') + (e.clientX < r.left + r.width / 2 ? 'l' : 'r') : '';
    surus = { el: g.el, k: g.k, kal: e.currentTarget, id: e.pointerId, boyut, kose, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, r0: { l: r.left, t: r.top, w: r.width, h: r.height }, basladi: false, raf: 0 };
    if (boyut) e.currentTarget.dataset.k = kose;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* */ }
  }
  function tasin(e) {
    const s = surus; if (!s || e.pointerId !== s.id) return;
    s.x = e.clientX; s.y = e.clientY;
    if (!s.basladi) {
      if (Math.abs(s.x - s.x0) + Math.abs(s.y - s.y0) < 3) return;
      s.basladi = true; H.classList.add('aby-surukle');
      try { if (s.k.one) s.k.one(s.el); } catch (x) { /* */ }
    }
    e.preventDefault();
    if (!s.raf) s.raf = requestAnimationFrame(() => { s.raf = 0; if (surus === s) uygula(s); });   // kare başına tek yazım
  }
  function uygula(s) {
    const dx = s.x - s.x0, dy = s.y - s.y0, r = s.r0, k = s.k;
    try {
      if (!s.boyut) { if (k.tasi) k.tasi(s.el, r.l + dx, r.t + dy); else vTasi(s.el, r.l + dx, r.t + dy); return; }
      const vw = VW(), vh = VH(), mw = Math.min(k.enAz.w, vw - 16), mh = Math.min(k.enAz.h, vh - 16);
      let l = r.l, t = r.t, sg = r.l + r.w, al = r.t + r.h;
      if (s.kose[1] === 'l') l = sinir(r.l + dx, Math.min(0, r.l), sg - mw); else sg = sinir(sg + dx, l + mw, Math.max(vw, sg));
      if (s.kose[0] === 't') t = sinir(r.t + dy, Math.min(0, r.t), al - mh); else al = sinir(al + dy, t + mh, Math.max(vh, al));
      if (k.boyut) k.boyut(s.el, sg - l, al - t, l, t); else vBoyut(s.el, sg - l, al - t, l, t);
    } catch (x) { /* sahibinin işlevi hata verdiyse sürükleme sürsün */ }
  }
  function bit(e) {
    const s = surus; if (!s || (e && e.pointerId !== undefined && e.pointerId !== s.id)) return;
    surus = null;
    if (s.raf) cancelAnimationFrame(s.raf);
    if (s.basladi) { if (e && e.type !== 'pointercancel' && e.clientX !== undefined) { s.x = e.clientX; s.y = e.clientY; } uygula(s); try { if (s.k.bitti) s.k.bitti(s.el); } catch (x) { /* */ } }
    if (s.boyut) sagBit = simdi();
    delete s.kal.dataset.k;
    H.classList.remove('aby-surukle');
    try { s.kal.releasePointerCapture(s.id); } catch (x) { /* */ }
    if (!cb) esitle();
  }
  const ustKalkan = () => { if (ANA) return false; try { const T = asilW().AbYuzen; return !!(T && T.durum().kalkan); } catch (e) { return false; } };
  addEventListener('contextmenu', (e) => {
    if (surus || simdi() - sagBit < 450 || (cb && (KAL.size || ustKalkan()))) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  const AbYuzen = {
    ekle, sil, bul,
    durum: () => ({ c: cb, kalkan: KAL.size, surukle: !!(surus && surus.basladi), turler: K.map((k) => k.ad) }),
    __tus: (k, v) => { if (k === 'c') cAyarla(v, true); },
  };
  AbYuzen[EKAD] = ekle;
  window.AbYuzen = AbYuzen;

  // =====================================================================================================================
  // AbSira
  // =====================================================================================================================
  const okuSira = (a) => { if (!a) return null; try { const v = JSON.parse(oku(a) || 'null'); return Array.isArray(v) ? v.map(String) : null; } catch (e) { return null; } };
  const yazSira = (a, L) => { if (a) yazD(a, JSON.stringify((L || []).map(String))); };
  const ogeler = (kap, c) => { try { return [...kap.querySelectorAll(c.oge)]; } catch (e) { return []; } };
  const kim = (c, el) => { try { const v = c.kimlik(el); return v == null ? '' : String(v); } catch (e) { return ''; } };
  const sabitMi = (c, el) => { try { return !!(c.sabit && c.sabit(el)); } catch (e) { return false; } };
  const VKIM = (el) => el.dataset.id || el.dataset.ck || el.id || '';
  // tam sıra: saklanan dizi + DOM'da olup dizide olmayanlar (DOM'daki bir öncekinin ardına). Görünür / gizli ayrımından bağımsız tek dizi.
  function tamSira(kap, c) {
    const dom = ogeler(kap, c).map((el) => kim(c, el)).filter(Boolean), T = [];
    for (const k of okuSira(c.anahtar) || []) if (!T.includes(k)) T.push(k);
    dom.forEach((k, i) => { if (T.includes(k)) return; let j = -1; for (let q = i - 1; q >= 0 && j < 0; q--) j = T.indexOf(dom[q]); T.splice(j + 1, 0, k); });
    return T;
  }
  // DOM'daki yeni dizilişi tam sıraya işle: DOM'da olanların yuvaları sırayla yeni dizilişle dolar, olmayanlar yerinde kalır
  function domdanTam(kap, c, T) {
    const dom = ogeler(kap, c).map((el) => kim(c, el)).filter(Boolean), S = new Set(dom); let i = 0;
    return T.map((k) => (S.has(k) ? dom[i++] : k));
  }
  function bildir(kap, c, T, kaynak, kimlik) {
    yazSira(c.anahtar, T);
    try { kap.dispatchEvent(new CustomEvent('absira', { bubbles: true, detail: { sira: T.slice(), anahtar: c.anahtar || null, kimlik, kaynak } })); } catch (e) { /* */ }
    try { if (c.degisti) c.degisti(T.slice()); } catch (e) { /* */ }
  }
  // şu anki öğeleri (DOM sırası) istenen sıraya diz: yalnız yeri değişen taşınır (odak / devinim en az etkilenir)
  function diz(simdiki, hedef) {
    const isaret = simdiki.map((el) => { const m = d.createComment(''); el.parentNode.insertBefore(m, el); return m; });
    hedef.forEach((el, i) => { if (simdiki[i] !== el) isaret[i].parentNode.insertBefore(el, isaret[i]); });
    isaret.forEach((m) => m.remove());
  }
  const ceviri = (el) => { const t = getComputedStyle(el).translate; if (!t || t === 'none') return [0, 0]; const p = t.split(/\s+/).map(parseFloat); return [p[0] || 0, p[1] || 0]; };
  const orta = (el, y) => { const r = el.getBoundingClientRect(), t = ceviri(el); return y ? r.top - t[1] + r.height / 2 : r.left - t[0] + r.width / 2; };
  // FLIP: değişiklikten önceki görünen yer → sonraki düzen yeri; aradaki fark kısa bir devinimle kapanır
  function flip(L, degistir, haric) {
    const az = azHareket() || !('animate' in Element.prototype);
    const ilk = az ? null : new Map(L.map((el) => [el, el.getBoundingClientRect()]));
    degistir();
    if (az) return;
    for (const el of L) {
      if (el === haric || !el.isConnected) continue;
      const a = ilk.get(el), b = el.getBoundingClientRect(), t = ceviri(el);
      const dx = a.left - (b.left - t[0]), dy = a.top - (b.top - t[1]);
      if (el.__absA) { try { el.__absA.cancel(); } catch (e) { /* */ } el.__absA = null; }
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
      const an = el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0px 0px' }], { duration: 170, easing: 'cubic-bezier(.2,.7,.2,1)' });
      el.__absA = an; an.onfinish = an.oncancel = () => { if (el.__absA === an) el.__absA = null; };
    }
  }

  let S = null, yutZ = -1e9;
  const yut = () => { yutZ = simdi(); };
  addEventListener('click', (e) => { if (simdi() - yutZ < 350) { yutZ = -1e9; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener('keydown', (e) => { if (S && S.kip === 'surukle' && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sSon(false); } }, true);
  const titre = () => { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* */ } };
  const menuVar = () => !!(window.AbMenu && typeof window.AbMenu.ac === 'function');

  function sBas(e) {
    const kap = e.currentTarget, c = kap.__abSira; if (!c) return;
    if (S) { const ikinci = e.pointerId !== S.id; sSon(false); if (ikinci) return; }   // ikinci parmak: sıralama bırakılır (iki parmak hareketi başkasının); aynı işaretçi = bayat oturum
    const dokun = e.pointerType !== 'mouse';
    if (!dokun && e.button !== 0) return;
    if (dokun && e.isPrimary === false) return;
    const h = e.target && e.target.closest ? e.target : null; if (!h) return;
    let el = null; try { el = h.closest(c.oge); } catch (x) { /* */ }
    if (el && !kap.contains(el)) el = null;
    let yalnizMenu = false;
    if (!el || sabitMi(c, el)) {                                           // sıralanmayan öğe: fareyle iş yok; dokunmada yalnız basılı tut → menü
      if (!dokun) return;
      el = el || h.closest('a[href], button, [role=button], [role=tab], summary');
      if (!el || !kap.contains(el)) return;
      yalnizMenu = true;
    }
    S = { kap, c, el, yalnizMenu, id: e.pointerId, tur: e.pointerType || 'mouse', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, kip: 'bekle', uzun: false, oynadi: false, z: 0, raf: 0, tx: 0, ty: 0, gx: 0, gy: 0, bas: null, tam0: null, eskiT: '', eskiP: null };
    if (dokun) S.z = setTimeout(uzunBas, 350);
    addEventListener('pointermove', sTasi, true); addEventListener('pointerup', sBit, true); addEventListener('pointercancel', sVazgec, true);
  }
  function uzunBas() {
    const s = S; if (!s || s.kip !== 'bekle') return;
    s.z = 0; s.uzun = true;
    if (!s.yalnizMenu) { suruBasla(); titre(); } else if (menuVar()) titre();
  }
  function suruBasla() {
    const s = S; s.kip = 'surukle'; stil();
    const r = s.el.getBoundingClientRect(); s.gx = s.x0 - r.left; s.gy = s.y0 - r.top;
    s.bas = ogeler(s.kap, s.c); s.tam0 = tamSira(s.kap, s.c);
    s.eskiT = s.el.style.translate || '';
    if (getComputedStyle(s.el).position === 'static') { s.eskiP = s.el.style.position || ''; s.el.style.position = 'relative'; }
    s.el.classList.add('ab-sira-tut'); s.kap.classList.add('ab-sira-suruk');
    try { s.kap.setPointerCapture(s.id); } catch (x) { /* */ }
    try { const sel = getSelection(); if (sel && !sel.isCollapsed) sel.removeAllRanges(); } catch (x) { /* */ }
  }
  function sTasi(e) {
    const s = S; if (!s || e.pointerId !== s.id) return;
    s.x = e.clientX; s.y = e.clientY;
    const dx = s.x - s.x0, dy = s.y - s.y0, eks = s.c.yon === 'y' ? dy : dx;
    if (s.kip === 'bekle') {
      if (s.tur === 'mouse') { if (Math.abs(eks) <= 6) return; suruBasla(); }
      else { if (Math.hypot(dx, dy) > 8) { if (s.uzun) s.oynadi = true; else sSon(false); } return; }   // süre dolmadan hareket = sayfa gezdirme
    }
    if (Math.abs(eks) > 6) s.oynadi = true;
    if (e.cancelable) e.preventDefault();
    if (!s.raf) s.raf = requestAnimationFrame(sKare);
  }
  function sKare() {
    const s = S; if (!s || s.kip !== 'surukle') return; s.raf = 0;
    if (!s.el.isConnected || !s.kap.isConnected) { sSon(false); return; }   // kap yeniden çizildi
    const y = s.c.yon === 'y', kr = s.kap.getBoundingClientRect();
    let r = s.el.getBoundingClientRect();
    const boy = y ? r.height : r.width;
    const hedef = y ? sinir(s.y - s.gy, kr.top - 10, Math.max(kr.top - 10, kr.bottom - boy + 10)) : sinir(s.x - s.gx, kr.left - 10, Math.max(kr.left - 10, kr.right - boy + 10));
    const yerlestir = () => { r = s.el.getBoundingClientRect(); const duz = y ? r.top - s.ty : r.left - s.tx; if (y) s.ty = hedef - duz; else s.tx = hedef - duz; s.el.style.translate = `${Math.round(s.tx)}px ${Math.round(s.ty)}px`; };
    yerlestir();
    const mer = hedef + boy / 2;
    for (let tur = 0; tur < 60; tur++) {                                    // imleç komşunun ortasını geçtiyse yer değiştir (komşu taşınır: öğe yakalı kalır)
      const L = ogeler(s.kap, s.c), i = L.indexOf(s.el); if (i < 0) break;
      const sn = L[i + 1], on = L[i - 1], ata = s.el.parentNode; let yap = null;
      if (sn && sn.parentNode === ata && !sabitMi(s.c, sn) && mer > orta(sn, y)) yap = () => ata.insertBefore(sn, s.el);
      else if (on && on.parentNode === ata && !sabitMi(s.c, on) && mer < orta(on, y)) yap = () => ata.insertBefore(on, s.el.nextSibling);
      if (!yap) break;
      flip(L, yap, s.el); yerlestir();
    }
    // şerit taşıyorsa kenarda kendiliğinden ötele
    const sc = [s.kap, s.el.parentNode].find((k) => k && (y ? k.scrollHeight > k.clientHeight + 1 : k.scrollWidth > k.clientWidth + 1) && /auto|scroll/.test(getComputedStyle(k)[y ? 'overflowY' : 'overflowX']));
    if (sc) {
      const b = sc.getBoundingClientRect(), p = y ? s.y : s.x, a0 = y ? b.top : b.left, a1 = y ? b.bottom : b.right, once = y ? sc.scrollTop : sc.scrollLeft;
      const hiz = p < a0 + 30 ? -10 : p > a1 - 30 ? 10 : 0;
      if (hiz) { if (y) sc.scrollTop += hiz; else sc.scrollLeft += hiz; if ((y ? sc.scrollTop : sc.scrollLeft) !== once && !s.raf) s.raf = requestAnimationFrame(sKare); }
    }
  }
  function sBit(e) {
    const s = S; if (!s || e.pointerId !== s.id) return;
    s.x = e.clientX; s.y = e.clientY;
    if (s.kip === 'surukle') {
      if (!s.oynadi && s.tur !== 'mouse') { const m = menuVar(); sSon(false); if (m) { yut(); menuAc(s); } }   // basılı tuttu, oynatmadı → menü
      else { if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; sKare(); } sSon(true); yut(); }
    } else if (s.uzun && !s.oynadi) { const m = menuVar(); sSon(false); if (m) { yut(); menuAc(s); } }
    else sSon(false);                                                       // hareketsiz bırakış = normal tık
  }
  function sVazgec(e) { if (S && e.pointerId === S.id) sSon(false); }
  function menuAc(s) { try { const M = window.AbMenu; if (!M.acik) M.ac(s.el, s.x, s.y, { dokunma: true }); } catch (x) { /* */ } }
  function sSon(tamam) {
    const s = S; if (!s) return; S = null;
    clearTimeout(s.z); if (s.raf) cancelAnimationFrame(s.raf);
    removeEventListener('pointermove', sTasi, true); removeEventListener('pointerup', sBit, true); removeEventListener('pointercancel', sVazgec, true);
    if (s.kip !== 'surukle') return;
    try { s.kap.releasePointerCapture(s.id); } catch (x) { /* */ }
    s.el.classList.remove('ab-sira-tut'); s.kap.classList.remove('ab-sira-suruk');
    const r0 = s.el.isConnected ? s.el.getBoundingClientRect() : null;
    s.el.style.translate = s.eskiT; if (s.eskiP !== null) s.el.style.position = s.eskiP;
    if (!s.el.isConnected || !s.kap.isConnected) return;
    const L = ogeler(s.kap, s.c);
    if (!tamam && s.bas.length === L.length && s.bas.every((el) => L.includes(el))) flip(L, () => diz(L, s.bas), s.el);   // vazgeçildi: baştaki sıra
    if (r0 && !azHareket() && s.el.animate) {                               // bırakış: öğe yuvasına oturur
      const r1 = s.el.getBoundingClientRect(), dx = r0.left - r1.left, dy = r0.top - r1.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) s.el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0px 0px' }], { duration: 150, easing: 'ease-out' });
    }
    if (tamam) { const Y = ogeler(s.kap, s.c); if (Y.length !== s.bas.length || Y.some((el, i) => el !== s.bas[i])) bildir(s.kap, s.c, domdanTam(s.kap, s.c, s.tam0), 'surukle', kim(s.c, s.el)); }
  }

  function tasi(kap, kimlik, n, kaynak) {
    const c = kap && kap.__abSira; if (!c) return false;
    const k = String(kimlik), L = ogeler(kap, c), el = L.find((x) => kim(c, x) === k), T0 = tamSira(kap, c);
    let T;
    if (el) {
      if (sabitMi(c, el)) return false;
      const i = L.indexOf(el), bos = (q) => !!L[q] && !sabitMi(c, L[q]) && L[q].parentNode === el.parentNode; let j = i;
      if (n === 'bas') { while (bos(j - 1)) j--; } else if (n === 'son') { while (bos(j + 1)) j++; }
      else { const a = n > 0 ? 1 : -1; for (let q = Math.abs(n | 0); q > 0 && bos(j + a); q--) j += a; }
      if (j !== i) { const Y = L.slice(); Y.splice(i, 1); Y.splice(j, 0, el); flip(L, () => diz(L, Y), null); }
      T = domdanTam(kap, c, T0);
      if (n === 'son') { T = T.filter((x) => x !== k); T.push(k); }           // gizli (taşan) olanların da sonuna
      else if (n === 'bas') { const sab = new Set(L.filter((x) => sabitMi(c, x)).map((x) => kim(c, x))); T = T.filter((x) => x !== k); let q = 0; while (q < T.length && sab.has(T[q])) q++; T.splice(q, 0, k); }
    } else {                                                                 // öğe şu an DOM'da değil (taşanlar listesinde): yalnız saklanan sıra değişir
      const i = T0.indexOf(k); if (i < 0) return false;
      T = T0.slice(); T.splice(i, 1); T.splice(n === 'bas' ? 0 : n === 'son' ? T.length : sinir(i + (n | 0), 0, T.length), 0, k);
    }
    if (T.join('\n') === T0.join('\n')) return false;
    bildir(kap, c, T, kaynak || 'tasi', k);
    return true;
  }
  function uygula2(kap, o) {
    if (!kap) return null;
    const c = Object.assign({}, kap.__abSira || {}, o || {}); if (!c.oge) return null;
    if (typeof c.kimlik !== 'function') c.kimlik = VKIM;
    const kay = okuSira(c.anahtar); if (!kay || !kay.length) return null;
    const serb = ogeler(kap, c).filter((el) => !sabitMi(c, el)); if (serb.length < 2) return serb.map((el) => kim(c, el));
    let son = -1;
    const P = serb.map((el, i) => { let r = kay.indexOf(kim(c, el)); if (r < 0) r = son + 0.5; else son = r; return { el, i, r }; });   // bilinmeyen öğe: bir öncekinin ardı
    P.sort((a, b) => a.r - b.r || a.i - b.i);
    const hedef = P.map((x) => x.el);
    if (hedef.some((el, i) => el !== serb[i])) diz(serb, hedef);
    return ogeler(kap, c).map((el) => kim(c, el));
  }
  function kur(kap, o) {
    if (!kap || !o || !o.oge) return null;
    stil();
    const yeni = { oge: String(o.oge), kimlik: typeof o.kimlik === 'function' ? o.kimlik : VKIM, anahtar: o.anahtar || null, yon: o.yon === 'y' ? 'y' : 'x', sabit: o.sabit || null, degisti: o.degisti || null };
    if (kap.__abSira) { Object.assign(kap.__abSira, yeni); return kap.__abSira; }
    kap.__abSira = yeni; kap.setAttribute('data-absira', '');
    kap.addEventListener('pointerdown', sBas, true);
    kap.addEventListener('touchmove', (e) => { if (S && S.kap === kap && S.kip === 'surukle' && e.cancelable) e.preventDefault(); }, { passive: false });
    kap.addEventListener('contextmenu', (e) => { if (S && S.kap === kap && S.tur !== 'mouse') { e.preventDefault(); e.stopPropagation(); } }, true);   // uzun basışta tarayıcı menüsü çıkmasın
    kap.addEventListener('selectstart', (e) => { if (S && S.kap === kap && (S.kip === 'surukle' || S.tur !== 'mouse')) e.preventDefault(); });
    kap.addEventListener('dragstart', (e) => { const c = kap.__abSira; let el = null; try { el = e.target.closest && e.target.closest(c.oge); } catch (x) { /* */ } if (el && kap.contains(el)) e.preventDefault(); });
    kap.addEventListener('keydown', (e) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const c = kap.__abSira, y = c.yon === 'y';
      const n = e.key === (y ? 'ArrowUp' : 'ArrowLeft') ? -1 : e.key === (y ? 'ArrowDown' : 'ArrowRight') ? 1 : 0; if (!n) return;
      let el = null; try { el = e.target.closest(c.oge); } catch (x) { /* */ }
      if (!el || !kap.contains(el) || sabitMi(c, el)) return;
      e.preventDefault(); e.stopPropagation();
      tasi(kap, kim(c, el), n, 'klavye');
      if (el.isConnected) { if (d.activeElement !== el) { try { el.focus({ preventScroll: true }); } catch (x) { /* */ } } try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (x) { /* */ } }
    });
    return yeni;
  }
  window.AbSira = {
    kur, uygula: uygula2, tasi: (kap, kimlik, n) => tasi(kap, kimlik, n, 'tasi'),
    sira: okuSira, yaz: yazSira,
    yonetir: (el) => { for (let a = el; a; a = a.parentElement) if (a.__abSira) return true; return false; },
    durum: () => (S ? { kip: S.kip, tur: S.tur, uzun: S.uzun, oynadi: S.oynadi } : null),
  };

  try { d.dispatchEvent(new CustomEvent('abyuzen-hazir')); } catch (e) { /* */ }
})();
