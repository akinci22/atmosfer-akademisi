/* ortak/akici.js — hafif momentumlu akıcı gezinme (ara-balon.js yükler, üst belge). Tekerlek hedefe üstel yaklaşır (rAF, ≤ 360 ms).
   Yerel: dokunma, kalem, Ctrl/Meta/Alt/Shift, yatay, gezen iç kap, [data-akici="yok"]. Ayar ab:akici ('0' kapalı). */
(function () {
  'use strict';
  if (window.AbAkici) return;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  // tam ekran kabuğunun çerçevesi («abkabuk») sayfanın asıl belgesidir: akıcı gezinme orada da çalışır
  let KABUKTA = false; try { KABUKTA = !UST && window.name === 'abkabuk' && window.parent === window.top; } catch (e) { KABUKTA = false; }
  if (!UST && !KABUKTA) return;
  const W = window, d = document, H = d.documentElement, EP = Element.prototype;
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /**/ } };
  const MM = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const az = () => !!(MM && MM.matches) || H.dataset.hareket === 'az';
  const TAU = 55, SON = 360, GEZ = /^(auto|scroll|overlay)$/;
  const YEREL = 'select,textarea,input,[contenteditable=""],[contenteditable="true"],[data-akici="yok"],.abp,.ab-pencere,.ab-ic,.abm,.abv-p,.abi-ui,#cekmece,[data-yan],#ders-yan,[role=dialog],dialog,[data-pencere]';
  const CIZ = /(^|\s)(abi|kalem|t9kalem)-ciziyor(\s|$)/;
  let AYAR = oku('ab:akici') !== '0', A = null;
  // HIZ (11 Ara 2026): yumuşatma her karede ana iş parçacığında çalışır. Sayfa ağırsa (sim çiziyor, yavaş cihaz) kareler düşer ve
  // gezinme takılır; o durumda bu sekmede tekerlek tarayıcının kendi kaydırmasına bırakılır (bileşimcide, ana işten bağımsız akar).
  let OTO = true, enAz = 0, yavas = 0;
  try { OTO = sessionStorage.getItem('ab:akici-oto') !== '0'; } catch (e) { OTO = true; }
  const birak = () => { OTO = false; dur(); try { sessionStorage.setItem('ab:akici-oto', '0'); } catch (e) { /**/ } W.removeEventListener('wheel', teker, { passive: false }); };
  const KS = { n: 0, top: 0, max: 0 }, wTo = W.scrollTo, eTo = EP.scrollTo, ON = new WeakMap();
  const kok = () => d.scrollingElement || H;
  const konum = (el) => (el === kok() ? W.scrollY : el.scrollTop);
  const enCok = (el) => Math.max(0, el.scrollHeight - el.clientHeight);
  const git = (el, y) => { try { if (el === kok()) wTo.call(W, { top: y, behavior: 'instant' }); else eTo.call(el, { top: y, behavior: 'instant' }); } catch (e) { el.scrollTop = y; } };
  const dur = () => { if (A) { if (A.raf) cancelAnimationFrame(A.raf); A = null; } };
  function kare(t) {
    const t0 = performance.now(), a = A; if (!a) return;
    a.raf = 0;
    if (!a.el.isConnected || Math.abs(konum(a.el) - a.yaz) > 2) { dur(); return; }
    a.h = Math.max(0, Math.min(enCok(a.el), a.h));
    const ham = t - a.t;
    if (ham > 3 && ham < 200 && a.n++ > 0) { enAz = enAz ? Math.min(enAz * 1.01, ham) : ham; if (ham > enAz * 1.7 + 2) { if (++yavas >= 7) { git(a.el, a.h); birak(); return; } } else if (yavas > 0) yavas -= 0.2; }
    const dt = Math.min(64, Math.max(1, ham)), f = a.h - a.y; a.t = t;
    a.y = Math.abs(f) < 0.5 || t0 - a.son > SON ? a.h : a.y + f * (1 - Math.exp(-dt / TAU));
    git(a.el, a.y); a.yaz = konum(a.el);
    const s = performance.now() - t0; KS.n++; KS.top += s; KS.max = Math.max(KS.max, s);
    if (a.y === a.h) A = null; else a.raf = requestAnimationFrame(kare);
  }
  function zincir(el) { // gezen atalar + kök
    if (el.closest(YEREL)) return null;
    const L = [], hs = getComputedStyle(H), R = kok();
    for (let n = el; n && n !== H; n = n.parentElement) {
      if (n === d.body && hs.overflowY === 'visible') break;
      const s = getComputedStyle(n);
      if (GEZ.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) { const r = n.getBoundingClientRect(); L.push({ n, b: r.width >= innerWidth * 0.6 && r.height >= innerHeight * 0.6 && s.scrollSnapType === 'none', c: s.overscrollBehaviorY !== 'auto' }); }
    }
    const kapali = /hidden|clip/.test(hs.overflowY) || (hs.overflowY === 'visible' && /hidden|clip/.test(getComputedStyle(d.body).overflowY));
    L.push({ n: R, b: !kapali && R.scrollWidth <= R.clientWidth + 1 && hs.scrollSnapType === 'none' });
    return L;
  }
  function kap(t, dy) { // bu yönde gezebilen ilk ata (büyükse yumuşar)
    const el = t && t.nodeType === 1 ? t : t && t.parentElement; if (!el) return null;
    let o = ON.get(el); const z = performance.now();
    if (!o || z - o.z > 300) { o = { z, L: zincir(el) }; ON.set(el, o); }
    if (!o.L) return null;
    for (const k of o.L) {
      const n = k.n, y = konum(n);
      if (k.n === kok() || (dy > 0 ? y < enCok(n) - 0.5 : y > 0.5)) return k.b ? n : null;
      if (k.c) return null;
    }
    return null;
  }
  function teker(e) {
    if (!AYAR || !OTO || e.defaultPrevented) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || az() || CIZ.test(H.className)) { dur(); return; }
    const dy0 = e.deltaY, dx = e.deltaX;
    if (!dy0 || Math.abs(dx) > Math.abs(dy0)) return;
    const dy = dy0 * (e.deltaMode === 1 ? 19 : e.deltaMode === 2 ? innerHeight * 0.875 : 1), el = kap(e.target, dy0); if (!el) return;
    const z = performance.now(), m = enCok(el), y = konum(el), fare = e.deltaMode !== 0 || (Math.abs(dx) < 0.5 && Math.abs(dy0) >= 40);
    if (A && (A.el !== el || Math.abs(y - A.yaz) > 2)) dur();
    if (!A) {
      if (!fare || (dy < 0 ? y <= 0 : y >= m - 0.5)) return;
      A = { el, y, h: y, yaz: y, t: z, son: z, raf: 0, n: 0 };
    }
    e.preventDefault();
    A.h = Math.max(0, Math.min(m, A.h + dy)); A.son = z;
    if (!fare) A.y = Math.max(0, Math.min(m, A.y + dy));
    if (!A.raf) { A.t = z; A.n = 0; A.raf = requestAnimationFrame(kare); }
  }
  if (OTO) W.addEventListener('wheel', teker, { passive: false });
  for (const o of ['keydown', 'pointerdown', 'touchstart', 'hashchange', 'resize', 'blur']) W.addEventListener(o, dur, { capture: !0, passive: !0 });
  d.addEventListener('visibilitychange', dur);
  W.addEventListener('storage', (e) => { if (e.key === 'ab:akici') { AYAR = e.newValue !== '0'; if (!AYAR) dur(); } });
  // programla öteleme yumuşatmayı bırakır
  const sar = (o, ad, hep) => {
    const f = o[ad]; if (typeof f !== 'function' || f.__ak) return;
    const g = function () { if (A && (hep || this === A.el || (A.el === kok() && (this === H || this === d.body)))) dur(); return f.apply(this == null ? W : this, arguments); };
    g.__ak = 1; try { o[ad] = g; } catch (e) { }
  };
  sar(EP, 'scrollIntoView', 1); for (const ad of ['scrollTo', 'scrollBy', 'scroll']) { sar(EP, ad, 0); sar(W, ad, 1); }
  const bildir = () => { try { d.dispatchEvent(new CustomEvent('abakici', { detail: { acik: AYAR } })); } catch (e) { } };
  W.AbAkici = {
    acik: () => AYAR, durdur: dur,
    ac: () => { AYAR = true; yaz('ab:akici', '1'); bildir(); return true; },
    kapat: () => { AYAR = false; dur(); yaz('ab:akici', '0'); bildir(); return false; },
    durum: () => ({ acik: AYAR, oto: OTO, etkin: AYAR && OTO && !az(), suruyor: !!A, hedef: A ? A.h : null, kap: A ? (A.el === kok() ? 'kok' : A.el.tagName) : null, kare: { n: KS.n, ort: KS.n ? KS.top / KS.n : 0, enCok: KS.max } }),
  };
})();
