/* ortak/kement-eylem.js — KEMENT EYLEMLERİ ve DOM DIŞI TÜRLER (window.AbKement uydusu).
   Ne yapar:
   · Yerleşik eylemler (kimlikler sabit): isaret · buyut · yenisayfa · not · gizle · vurgula · ara · kopyala · pencere · tamekran ·
     sil · renk · tasi · ac · ust + kısım köprüsü 'kisim:<id>' (AbKisim.eylemler / uygula varsa).
   · Türler: vurgu · not (__abVurgu) · cizgi (AbKalem.halkaIcinde / noktada) · pencere (yüzen pencereler) · adim (izle adımı) · kart (kart sayfası).
   · Tür başına ilk satır sırası (AbKement.sira).
   · «Büyüt»: iz bırakmayan büyük görünüm katmanı (.abkm-buyuk): seçilenin kopyası ekranı kaplar; dışına dokun / Esc / geri = kapanır;
     hiçbir depoya yazmaz; belge tam ekranda değilse aynı dokunuşta tam ekranı da dener.
   · AbKisim.ekle('kement', …): «işaret · büyüt · yeni sayfada çiz» tek tık hapının «Daha» listesine de gelir.
   Bağlanma: AbKement.hazir(fn) ya da window.AbKementKuyruk. Bütün dış bağımlılıklar özellik denetimiyle; yoksa eylem / tür çıkmaz.
   Dış kanca: window.AbKementEylem = { surum, buyut(ogeler | Element[]), buyukAcik(), buyukKapat(), turKur(), _son() }. */
(function () {
  'use strict';
  if (window.AbKementEylem) return;
  const W = window, d = document, H = d.documentElement;
  const SURUM = 'ke1';
  const BETIK = d.currentScript;
  const KOK = (() => { try { return new URL('..', (BETIK && BETIK.src) || location.href).href; } catch (e) { return location.origin + '/'; } })();
  const SAYFA_K = (() => { let p = location.pathname; try { const k = new URL(KOK).pathname; if (p.indexOf(k) === 0) p = p.slice(k.length); } catch (e) { /* yok */ } return p.replace(/index\.html?$/, '').replace(/^\/+/, '') || '/'; })();
  const fn = (o, k) => !!(o && typeof o[k] === 'function');
  const K = () => W.AbKement || null;
  const V = () => W.__abVurgu || null;
  const KL = () => W.AbKalem || null;
  const IS = () => W.AbIsaret || null;
  const KS = () => W.AbKisim || null;
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const tek = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const kisalt = (s, n) => { s = tek(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const sayfa = () => { const A = IS(); if (fn(A, 'sayfa')) { try { const s = A.sayfa(); if (s) return s; } catch (e) { /* yok */ } } return SAYFA_K; };
  const vw = () => H.clientWidth || innerWidth, vh = () => innerHeight;
  const KENDI = '.abi-ui, .abi-yuzey, .abi-sayfa, .abi-kat, .abi-kapi, .abkm-buyuk, .abv-ui, .abm, .abks, .abks-liste';

  // ---------- simgeler (24 × 24, çizgi; kisim.js biçimi) ----------
  const IK = {
    isaret: '<path d="M5.5 21V4.5"/><path d="M5.5 4.5h11.8l-2.4 4.1 2.4 4.1H5.5"/>',
    buyut: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    yenisayfa: '<path d="M13.5 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z"/><path d="M13.5 3.5V9H19M9.2 16.8l.8-2.7 4.3-4.3 1.9 1.9-4.3 4.3z"/>',
    not: '<path d="M5 4.5h14V14l-5 5.5H5z"/><path d="M14 19.5V14h5M8.5 9h7M8.5 12h4"/>',
    gizle: '<path d="M2.8 12s3.3-6 9.2-6 9.2 6 9.2 6-3.3 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.7"/><path d="M4.5 4.5l15 15"/>',
    vurgula: '<path d="M4 20.5h7"/><path d="M14.6 4.2l5.2 5.2-8 8H6.6v-5.2z"/>',
    ara: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    kopyala: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M15.5 8.5V6.6a2.1 2.1 0 0 0-2.1-2.1H6.6a2.1 2.1 0 0 0-2.1 2.1v6.8a2.1 2.1 0 0 0 2.1 2.1h1.9"/>',
    pencere: '<rect x="3.4" y="8" width="12.6" height="11.4" rx="2.2"/><path d="M8 8V6.4a2 2 0 0 1 2-2h8.6a2 2 0 0 1 2 2v7.4a2 2 0 0 1-2 2H16"/>',
    tamekran: '<path d="M4 9V5.6A1.6 1.6 0 0 1 5.6 4H9M15 4h3.4A1.6 1.6 0 0 1 20 5.6V9M20 15v3.4a1.6 1.6 0 0 1-1.6 1.6H15M9 20H5.6A1.6 1.6 0 0 1 4 18.4V15"/>',
    sil: '<path d="M4.5 7h15M9.5 7V5h5v2M6.6 7l1 12.5h8.8l1-12.5M10 10.5v6M14 10.5v6"/>',
    renk: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-.8 1.9-1.7 0-1.3-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.8-1.6h2.1a3.9 3.9 0 0 0 3.9-3.9C20.5 6.6 16.7 3.5 12 3.5z"/><circle cx="7.8" cy="11.2" r="1.1"/><circle cx="10.4" cy="7.4" r="1.1"/><circle cx="14.8" cy="7.6" r="1.1"/>',
    tasi: '<path d="M12 3v18M3 12h18M12 3 9.6 5.4M12 3l2.4 2.4M12 21l-2.4-2.4M12 21l2.4-2.4M3 12l2.4-2.4M3 12l2.4 2.4M21 12l-2.4-2.4M21 12l-2.4 2.4"/>',
    ac: '<path d="M6.5 9.5 12 15l5.5-5.5"/>',
    ust: '<path d="M12 19.5v-15M6.5 10 12 4.5 17.5 10"/>',
  };
  const NOKTA = (renk) => `<circle cx="12" cy="12" r="7" fill="${renk}" stroke="none"/>`;
  const VRENK = [['#ffd43b', 'Sarı'], ['#69db7c', 'Yeşil'], ['#74c0fc', 'Mavi'], ['#f783ac', 'Pembe'], ['#ffa94d', 'Turuncu']]; // vurgu.js RENK ile aynı sıra
  const CRENK = [['#b45309', 'Sarı'], ['#15803d', 'Yeşil'], ['#1d4ed8', 'Mavi'], ['#be185d', 'Pembe'], ['#c2410c', 'Turuncu']]; // kalem.js SEC_RENK kalem tonu

  // ---------- geometri (görünüm koordinatı) ----------
  const capraz = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]);
  function icinde(P, x, y) { // sıfırdan farklı sarım; açık halka son → ilk noktayla kapanır
    let w = 0;
    for (let i = 0, n = P.length; i < n; i++) {
      const a = P[i], b = P[(i + 1) % n];
      if (a[1] <= y) { if (b[1] > y && capraz(a, b, x, y) > 0) w++; } else if (b[1] <= y && capraz(a, b, x, y) < 0) w--;
    }
    return w !== 0;
  }
  const kesisir = (p1, p2, p3, p4) => { const d1 = capraz(p3, p4, p1[0], p1[1]), d2 = capraz(p3, p4, p2[0], p2[1]), d3 = capraz(p1, p2, p3[0], p3[1]), d4 = capraz(p1, p2, p4[0], p4[1]); return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)); };
  function oran(P, r) { // 5 × 5 örnekle kapsama oranı
    let n = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (icinde(P, r.x + r.w * (i + 0.5) / 5, r.y + r.h * (j + 0.5) / 5)) n++;
    return n / 25;
  }
  function deger(P, r) { // halka kutuya değiyor mu
    if (oran(P, r) > 0) return true;
    for (const p of P) if (p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h) return true;
    const C = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
    for (let i = 0, n = P.length; i < n; i++) for (let j = 0; j < 4; j++) if (kesisir(P[i], P[(i + 1) % n], C[j], C[(j + 1) % 4])) return true;
    return false;
  }
  const xywh = (q) => (!q ? null : q.w != null ? { x: q.x, y: q.y, w: q.w, h: q.h } : q.left != null ? { x: q.left, y: q.top, w: (q.right != null ? q.right - q.left : q.width), h: (q.bottom != null ? q.bottom - q.top : q.height) } : null);
  const ltrb = (r) => ({ left: r.x, top: r.y, right: r.x + r.w, bottom: r.y + r.h });
  const birles = (L) => { L = L.filter(Boolean); if (!L.length) return null; let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity; for (const q of L) { l = Math.min(l, q.x); t = Math.min(t, q.y); r = Math.max(r, q.x + q.w); b = Math.max(b, q.y + q.h); } return { x: l, y: t, w: r - l, h: b - t }; };
  const rectOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const gorunur = (el) => { if (!el || !el.isConnected || (el.closest && el.closest(KENDI))) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  const kesis = (a, b) => !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);

  // seçimin kutuları ÇAĞRI ANINDAKİ görünüm koordinatına (seçimden sonra sayfa gezinmiş olabilir)
  function ogeKutu(o, b) {
    if (o.el && o.el.isConnected) { const r = rectOf(o.el); if (r.w || r.h) return r; }
    if (o.aralik) { try { const r = xywh(o.aralik.getBoundingClientRect()); if (r && (r.w || r.h)) return r; } catch (e) { /* yok */ } }
    const k = xywh(o.kutu); if (!k) return null;
    const bk = b && b.kutu; const dx = bk && bk.sx != null ? scrollX - bk.sx : 0, dy = bk && bk.sy != null ? scrollY - bk.sy : 0;
    return { x: k.x - dx, y: k.y - dy, w: k.w, h: k.h };
  }
  const birlesikKutu = (b) => birles(oz(b).map((o) => ogeKutu(o, b))) || (b && b.kutu ? ogeKutu({ kutu: b.kutu }, b) : null);

  // ---------- seçim yardımcıları ----------
  const oz = (b) => (b && Array.isArray(b.ogeler) ? b.ogeler : []);
  const say = (b) => oz(b).length;
  const KULL = { vurgu: 1, not: 1, cizgi: 1 }; // kullanıcının kendi işaretleri (silinebilir)
  const kisimMi = (o) => typeof o.tur === 'string' && o.tur.indexOf('kisim.') === 0;
  const kisimTur = (o) => (kisimMi(o) ? o.tur.slice(6) : '');
  const domMu = (o) => !!(o.el && o.el.nodeType === 1 && o.el.isConnected) && !KULL[o.tur];
  const yaziMi = (o) => !!o.aralik && (o.tur === 'yazi' || !o.el);
  const hepsi = (b, f) => say(b) > 0 && oz(b).every(f);
  const cokFazla = (b) => say(b) > 12 || (() => { const k = b && b.kutu; return !!(k && k.h > vh() * 1.02); })();
  const ekranBuyuk = (b) => { const k = b && b.kutu; return !!(k && k.w * k.h > 0.8 * vw() * vh()); };
  const sozcuk = (s) => (tek(s).match(/\S+/g) || []).length;
  function vurguBul(id) { const A = V(); if (!fn(A, 'liste')) return null; try { return A.liste().find((x) => x && x.id === id) || null; } catch (e) { return null; } }
  function metin(o) {
    try {
      if (o.aralik) return tek(o.aralik.toString());
      if (o.tur === 'vurgu' || o.tur === 'not') { const x = vurguBul(o.kim); return x ? tek((x.t === 'n' ? x.m : '') || (x.q && x.q[1]) || x.m || x.y || '') : ''; }
      if (o.el) {
        const tx = texAl(o.el); if (tx) return tx;
        return String(o.el.innerText || o.el.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
      }
    } catch (e) { /* yok */ }
    return '';
  }
  function texAl(el) {
    if (!el || el.nodeType !== 1) return '';
    const t = el.getAttribute('data-tex'); if (t) return t;
    const a = el.querySelector('annotation[encoding="application/x-tex"]'); if (a && el.matches('.katex-display, .katex, .formul-kap, mjx-container, [data-tex]')) return tek(a.textContent);
    return '';
  }
  function baslikAl(o) {
    if (o.baslik) return kisalt(o.baslik, 80);
    const T = TUR[o.tur]; if (T && T.baslik) { try { const s = T.baslik(o); if (s) return kisalt(s, 80); } catch (e) { /* yok */ } }
    if (o.el) { const h = o.el.matches('h1,h2,h3,h4,h5,h6') ? o.el : o.el.querySelector('h1,h2,h3,h4,h5,h6,summary,figcaption,caption'); if (h) return kisalt(h.textContent, 80); }
    return kisalt(metin(o), 80);
  }
  function hedefAl(o) {
    if (o.hedef) return String(o.hedef);
    const T = TUR[o.tur]; if (T && T.hedef) { try { const h = T.hedef(o); if (h) return String(h); } catch (e) { /* yok */ } }
    if (kisimMi(o) && o.kim) return 'ks:' + sayfa() + '|' + o.kim;
    return o.kim ? String(o.kim) : '';
  }
  function isaretTurAl(o) {
    const T = TUR[o.tur]; if (T && T.isaretTur) return T.isaretTur;
    return o.aralik ? 'vurgu' : 'tik';
  }
  // DOM'da o öğeyi temsil eden blok (büyüt / pencere / ↑ için)
  function blokEl(o) {
    if (o.el && o.el.nodeType === 1 && o.el.isConnected) return o.el;
    let n = null;
    if (o.aralik) { try { n = o.aralik.commonAncestorContainer; } catch (e) { n = null; } if (n && n.nodeType !== 1) n = n.parentElement; }
    if (!n) { const k = ogeKutu(o); if (k) n = altindaki(k.x + k.w / 2, k.y + Math.min(k.h / 2, 12)); }
    if (!n || n === d.body || n === H) return null;
    const S = KS(); if (fn(S, 'bak')) { try { const k = S.bak(n); if (k && k.el) return k.el; } catch (e) { /* yok */ } }
    for (let x = n; x && x !== d.body; x = x.parentElement) { const ds = getComputedStyle(x).display; if (ds !== 'inline' && ds !== 'contents' && !/^inline-/.test(ds)) return x; }
    return null;
  }
  function altindaki(x, y) {
    let L = []; try { L = d.elementsFromPoint(x, y); } catch (e) { L = []; }
    for (const el of L) { if (el === H || el === d.body) continue; if (el.closest && el.closest(KENDI)) continue; return el; }
    return null;
  }
  function capaAl(b, k) {
    if (k && k.capa) return k.capa;
    if (k && typeof k.x === 'number' && typeof k.y === 'number') return { x: k.x, y: k.y };
    const r = birlesikKutu(b); return r ? { x: r.x + r.w / 2, y: Math.max(8, r.y) } : { x: vw() / 2, y: vh() / 2 };
  }
  function geriBirles(ad, L) { L = L.filter((g) => typeof g === 'function'); return L.length ? { ad, geri: () => { for (let i = L.length - 1; i >= 0; i--) { try { L[i](); } catch (e) { /* yok */ } } } } : undefined; }
  function bildir(m) {
    try { if (W.AbMenu && fn(W.AbMenu, 'bildir')) { W.AbMenu.bildir(m); return; } } catch (e) { /* yok */ }
    try { const A = V(); if (fn(A, 'ipucu')) { A.ipucu(m); return; } } catch (e) { /* yok */ }
    stil();
    let t = d.querySelector('.abkm-bildir'); if (!t) { t = d.createElement('div'); t.className = 'abkm-bildir abi-ui'; t.setAttribute('role', 'status'); t.setAttribute('data-abkisim', 'yok'); t.setAttribute('data-abmenu', 'yok'); d.body.appendChild(t); }
    t.textContent = m; t.hidden = false; clearTimeout(t._z); t._z = setTimeout(() => { t.hidden = true; }, 1600);
  }

  // ---------- görünüş ----------
  function stil() {
    if (d.getElementById('abkm-eylem-stil')) return;
    const s = d.createElement('style'); s.id = 'abkm-eylem-stil';
    s.textContent = `
.abkm-buyuk{position:fixed;inset:0;z-index:2147483300;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:rgba(10,12,16,.46);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);touch-action:pan-x pan-y;animation:abkmBuyukZ .16s ease-out}
@media (min-width:600px){.abkm-buyuk{padding:28px}}
.abkm-buyuk-ic{position:relative;box-sizing:border-box;max-width:100%;max-height:100%;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:16px;border-radius:18px;background:#fff;color:#1d1d1f;box-shadow:0 24px 60px rgba(0,0,0,.34),0 0 0 .5px rgba(0,0,0,.14);animation:abkmBuyukA .2s cubic-bezier(.2,.9,.3,1.15)}
.abkm-buyuk-ic:focus{outline:none}
.abkm-buyuk-sah{box-sizing:border-box;margin:0 auto}
.abkm-buyuk-sah>.abkm-buyuk-par+.abkm-buyuk-par{margin-top:18px;padding-top:18px;border-top:.5px solid rgba(120,120,128,.35)}
.abkm-buyuk-sah img,.abkm-buyuk-sah canvas,.abkm-buyuk-sah video{max-width:100%;height:auto}
.abkm-buyuk-sah .katex-display,.abkm-buyuk-sah table,.abkm-buyuk-sah pre{max-width:100%;overflow-x:auto;overflow-y:hidden}
.abkm-buyuk-sah [data-abks-g],.abkm-buyuk-sah [data-abkm-gz]{display:revert!important}
.abkm-buyuk-ip{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);padding:7px 14px;border-radius:16px;background:rgba(255,255,255,.84);color:#1d1d1f;-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);box-shadow:0 6px 20px rgba(15,23,42,.16),0 0 0 .5px rgba(15,23,42,.12);font:500 14px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",system-ui,sans-serif;pointer-events:none;transition:opacity .4s ease;white-space:nowrap}
.abkm-buyuk-ip.abkm-sondu{opacity:0}
@keyframes abkmBuyukZ{0%{opacity:0}100%{opacity:1}}
@keyframes abkmBuyukA{0%{opacity:0;transform:scale(.96)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.abkm-buyuk,.abkm-buyuk-ic{animation:none}}
[data-abkm-gz]{display:none!important}
.abkm-gz-tut{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;min-height:28px;margin:4px 0;padding:0 12px;border-radius:14px;cursor:pointer;font:500 13px/1 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",system-ui,sans-serif;color:#636366;background:rgba(120,120,128,.12)}
.abkm-gz-tut:hover{background:rgba(120,120,128,.2)}
.abkm-gz-tut:focus-visible{outline:2px solid #0a84ff;outline-offset:2px}
.abkm-bildir{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483301;padding:9px 16px;border-radius:18px;background:rgba(255,255,255,.84);color:#1d1d1f;-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);box-shadow:0 10px 30px rgba(15,23,42,.16),0 0 0 .5px rgba(15,23,42,.12);font:500 15px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",system-ui,sans-serif;pointer-events:none}
.abkm-tasi{position:fixed;inset:0;z-index:2147483300;cursor:move;touch-action:none;background:rgba(10,132,255,.04)}
html[data-theme=dark] .abkm-buyuk-ip,html[data-theme=dark] .abkm-bildir{background:rgba(44,44,46,.86);color:#f5f5f7;box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 .5px rgba(255,255,255,.16)}
html[data-theme=dark] .abkm-buyuk-ic{background:#1c1c1e;color:#f5f5f7;box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 0 .5px rgba(255,255,255,.14)}
html[data-theme=dark] .abkm-gz-tut{color:#aeaeb2}
@media (prefers-color-scheme:dark){html[data-theme=dark] .abkm-buyuk-ip,html[data-theme=dark] .abkm-bildir{background:rgba(44,44,46,.86);color:#f5f5f7}}
`;
    (d.head || H).appendChild(s);
  }

  // =====================================================================================================================
  // BÜYÜK GÖRÜNÜM (iz bırakmaz: depoya yazmaz, yalnız bellek; kapanınca DOM eski hâli)
  // =====================================================================================================================
  const BU = { kok: null, ic: null, sah: null, els: [], cw: null, bizTam: false, onceki: null, dis: false, kip: '' };
  const tamMi = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const SEKIL_SEC = 'img, svg, canvas, video, picture, table, figure, .katex-display, mjx-container, .formul-kap, [data-tex], .sekil-kap';
  function klonla(el) {
    const c = el.cloneNode(true);
    const A = el.tagName === 'CANVAS' ? [el] : Array.from(el.querySelectorAll('canvas')), B = c.tagName === 'CANVAS' ? [c] : Array.from(c.querySelectorAll('canvas'));
    A.forEach((a, i) => { const q = B[i]; if (!q) return; try { q.width = a.width; q.height = a.height; q.style.width = a.getBoundingClientRect().width + 'px'; q.getContext('2d').drawImage(a, 0, 0); } catch (x) { /* kirli tuval */ } });
    for (const n of [c].concat(Array.from(c.querySelectorAll('*')))) {
      for (const a of Array.from(n.attributes)) if (/^data-(abks-|abkm-|abv)/.test(a.name)) n.removeAttribute(a.name);
    }
    for (const n of c.querySelectorAll('.abks-tut, .abkm-gz-tut, script, .abi-ui, button.abt, button[data-abt]')) n.remove();
    c.style.removeProperty('zoom'); c.style.removeProperty('font-size');
    if (c.tagName === 'DETAILS') c.open = true;
    c.querySelectorAll('details').forEach((x) => { x.open = true; });
    c.querySelectorAll('[hidden]').forEach((x) => { if (x.closest('details')) x.hidden = false; });
    return c;
  }
  // üst öğelerin sığ kopyaları: kapsamlı CSS (ör. «.kart h2») kopyada da tutsun; yerleşimleri yansızlanır
  const YANSIZ = [['display', 'block'], ['position', 'static'], ['inset', 'auto'], ['margin', '0'], ['padding', '0'], ['width', 'auto'], ['min-width', '0'], ['max-width', 'none'], ['height', 'auto'], ['min-height', '0'], ['max-height', 'none'], ['overflow', 'visible'], ['transform', 'none'], ['border', '0'], ['background', 'transparent'], ['box-shadow', 'none'], ['zoom', '1'], ['columns', 'auto'], ['grid-template-columns', 'none'], ['opacity', '1'], ['visibility', 'visible'], ['filter', 'none']];
  function zincir(el, ic) {
    let dis = ic, n = 0;
    for (let x = el.parentElement; x && x !== d.body && x !== H && n < 8; x = x.parentElement, n++) {
      const s = x.cloneNode(false);
      for (const a of Array.from(s.attributes)) if (/^data-(abks-|abkm-)/.test(a.name) || a.name === 'hidden' || a.name === 'inert') s.removeAttribute(a.name);
      if (s.tagName === 'DETAILS') s.open = true;
      for (const [k, v] of YANSIZ) s.style.setProperty(k, v, 'important');
      if (s.tagName === 'UL' || s.tagName === 'OL') s.style.setProperty('padding-left', '1.4em', 'important');
      if (s.tagName === 'OL' && el.parentElement === x) s.setAttribute('start', String(Array.prototype.indexOf.call(x.children, el) + 1));
      s.appendChild(dis); dis = s;
    }
    return dis;
  }
  function zeminBul(el) {
    for (let x = el; x && x.nodeType === 1; x = x.parentElement) {
      const c = getComputedStyle(x).backgroundColor, m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) continue;
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); if (p.length < 4 || p[3] > 0.6) return c;
    }
    return '';
  }
  function buyukYerles() {
    if (!BU.kok) return;
    const sah = BU.sah, ic = BU.ic, els = BU.els;
    const dar = vw() < 600, pad = dar ? 12 : 28;
    const avW = Math.max(200, vw() - 2 * pad - 32), avH = Math.max(160, vh() - 2 * pad - 32);
    sah.style.zoom = '1'; sah.style.width = '';
    const R = els.map(rectOf), origW = Math.max(40, ...R.map((r) => r.w)), origH = Math.max(20, R.reduce((t, r) => t + r.h, 0) + (els.length - 1) * 36);
    let f;
    if (BU.kip === 'sekil') {
      f = sinir(Math.min(avW / origW, avH / origH), 1, 4);
      sah.style.width = Math.ceil(origW) + 'px';
    } else {
      let fs = 16; try { fs = parseFloat(getComputedStyle(els[0]).fontSize) || 16; } catch (e) { /* yok */ }
      const hedef = dar ? 21 : 27;
      f = sinir(hedef / fs, 1.1, 3.2);
      let w = Math.min(avW / f, 760);
      if (w < origW && origW * f <= avW) w = origW; // kendi genişliği sığıyorsa satır kırılımı aynı kalsın
      sah.style.width = Math.floor(w) + 'px';
    }
    sah.style.zoom = String(Math.round(f * 1000) / 1000);
    BU.f = f;
    ic.style.width = ''; ic.scrollTop = 0;
  }
  function buyukAc(L, o) {
    o = o || {};
    const els = [];
    for (const el of L) { if (el && el.nodeType === 1 && el.isConnected && !els.includes(el)) els.push(el); }
    const sade = els.filter((e) => !els.some((x) => x !== e && x.contains(e)));
    sade.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    if (!sade.length) { bildir('Büyütülecek bir şey bulunamadı'); return false; }
    if (BU.kok) buyukKapat('yeni');
    stil();
    BU.els = sade; BU.onceki = d.activeElement; BU.dis = false;
    BU.kip = sade.length === 1 && (sade[0].matches(SEKIL_SEC) || /^kisim\.(sekil|tablo|formul)$/.test(o.tur || '')) ? 'sekil' : 'yazi';
    const kok = d.createElement('div');
    kok.className = 'abkm-buyuk abi-ui';
    for (const [k, v] of [['role', 'dialog'], ['aria-modal', 'true'], ['aria-label', 'Büyük görünüm'], ['data-abkisim', 'yok'], ['data-abmenu', 'yok'], ['data-kalem', 'yok'], ['data-t9menu', 'yok'], ['data-sur', 'yok'], ['data-ciftik', '']]) kok.setAttribute(k, v);
    const ic = d.createElement('div'); ic.className = 'abkm-buyuk-ic'; ic.tabIndex = -1;
    const sah = d.createElement('div'); sah.className = 'abkm-buyuk-sah';
    for (const el of sade) {
      const par = d.createElement('div'); par.className = 'abkm-buyuk-par';
      par.appendChild(zincir(el, klonla(el)));
      sah.appendChild(par);
    }
    try {
      const z = zeminBul(sade[0]); if (z) ic.style.background = z;
      const cs = getComputedStyle(sade[0]); ic.style.color = cs.color;
      const ps = getComputedStyle(sade[0].parentElement || sade[0]); sah.style.fontFamily = ps.fontFamily; sah.style.lineHeight = ps.lineHeight;
    } catch (e) { /* yok */ }
    ic.appendChild(sah); kok.appendChild(ic);
    const ip = d.createElement('div'); ip.className = 'abkm-buyuk-ip'; ip.setAttribute('aria-hidden', 'true');
    ip.textContent = (matchMedia && matchMedia('(pointer: coarse)').matches) ? 'Kapatmak için dışına dokun' : 'Dışına tıkla · Esc';
    kok.appendChild(ip);
    d.body.appendChild(kok);
    BU.kok = kok; BU.ic = ic; BU.sah = sah;
    buyukYerles();
    setTimeout(() => ip.classList.add('abkm-sondu'), 1700);
    try { ic.focus({ preventScroll: true }); } catch (e) { /* yok */ }
    // geri hareketi (Android geri / Esc): CloseWatcher varsa o; tarayıcı geri tuşu → popstate / hashchange
    if (typeof W.CloseWatcher === 'function') { try { BU.cw = new W.CloseWatcher(); BU.cw.onclose = () => { BU.cw = null; buyukKapat('geri'); }; } catch (e) { BU.cw = null; } }
    // tam ekran: aynı dokunuşta dene (öğe tam ekranı değil, belge)
    BU.bizTam = false;
    if (!tamMi() && o.tam !== false) {
      const T = W.__abTamEkran; let oldu = false;
      if (T && fn(T, 'dene')) { try { oldu = !!T.dene(); } catch (e) { oldu = false; } }
      if (!oldu) {
        const destek = !(T && fn(T, 'durum') && (() => { try { return T.durum().destek === false || T.durum().gomulu; } catch (e) { return false; } })());
        const ist = H.requestFullscreen ? () => H.requestFullscreen({ navigationUI: 'hide' }) : H.webkitRequestFullscreen ? () => H.webkitRequestFullscreen() : null;
        if (destek && ist && d.fullscreenEnabled !== false) { try { const p = ist(); BU.bizTam = true; if (p && p.catch) p.catch(() => { BU.bizTam = false; }); } catch (e) { BU.bizTam = false; } }
      }
    }
    return true;
  }
  function buyukKapat(neden) {
    if (!BU.kok) return false;
    const kok = BU.kok; BU.kok = BU.ic = BU.sah = null; BU.els = [];
    try { kok.remove(); } catch (e) { /* yok */ }
    if (BU.cw) { const cw = BU.cw; BU.cw = null; try { cw.destroy(); } catch (e) { /* yok */ } }
    if (BU.bizTam && neden !== 'tam' && tamMi()) { try { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); } catch (e) { /* yok */ } }
    BU.bizTam = false;
    const o = BU.onceki; BU.onceki = null;
    if (o && o.isConnected && o.focus && o !== d.body) { try { o.focus({ preventScroll: true }); } catch (e) { /* yok */ } }
    return true;
  }
  // katman içindeki dokunuşlar sayfanın dinleyicilerine (tik, kart geçişi, kısım hapı, izle kutu durumu) ULAŞMAZ: depo değişmez
  const ICERDE = (e) => !!(BU.kok && e.target && e.target.nodeType === 1 && BU.kok.contains(e.target));
  const bosYer = (e) => BU.ic && !BU.ic.contains(e.target);
  ['pointerdown', 'mousedown', 'touchstart'].forEach((t) => addEventListener(t, (e) => {
    if (!ICERDE(e)) return; e.stopPropagation();
    if (t === 'pointerdown') BU.dis = bosYer(e);
  }, { capture: true, passive: true }));
  ['pointerup', 'mouseup', 'touchend', 'dblclick', 'contextmenu', 'toggle', 'input', 'change', 'selectstart', 'auxclick'].forEach((t) => addEventListener(t, (e) => { if (ICERDE(e)) e.stopPropagation(); }, true));
  addEventListener('click', (e) => {
    if (!ICERDE(e)) return; e.stopPropagation();
    if (bosYer(e) && BU.dis) { e.preventDefault(); buyukKapat('dis'); }
    else if (e.target.closest('a[href], button, summary, [role=button]')) e.preventDefault(); // kopyadaki bağlar / düğmeler bir yere götürmez
  }, true);
  addEventListener('keydown', (e) => {
    if (!BU.kok || e.key !== 'Escape' || e.isComposing) return;
    e.preventDefault(); e.stopImmediatePropagation(); buyukKapat('esc');
  }, true);
  addEventListener('popstate', () => buyukKapat('geri'));
  addEventListener('hashchange', () => buyukKapat('geri'));
  addEventListener('resize', () => { if (BU.kok) buyukYerles(); });
  d.addEventListener('fullscreenchange', () => { if (BU.kok && BU.bizTam && !tamMi()) buyukKapat('tam'); });
  // Esc zinciri (ortak sözleşme window.__abEsc): büyük görünüm açıkken Esc önce onundur
  (function () { const E = (W.__abEsc = W.__abEsc || { S: ['balon', 'terim', 'kart', 'vurgu', 'pencere', 'yan'], A: {} }); if (Array.isArray(E.S) && E.S.indexOf('buyuk') < 0) E.S.unshift('buyuk'); if (E.A) E.A.buyuk = () => !!BU.kok; })();

  // =====================================================================================================================
  // TÜRLER (DOM dışı: vurgu · not · cizgi; DOM: pencere · adim · kart)
  // =====================================================================================================================
  const TUR = {};
  function vurguOge(r, tur) {
    const x = vurguBul(r.id);
    const k = xywh(r.kutu) || { x: 0, y: 0, w: 0, h: 0 };
    return { tur, kim: r.id, kutu: k, hedef: r.id, baslik: x ? kisalt((r.t === 'n' ? x.m : (x.q && x.q[1])) || x.m || '', 80) : '', veri: { t: r.t, c: x ? x.c : null } };
  }
  function vurguSatir(id, k) { // işaretin satır kutuları (yazı vurgusu çok satırlı olabilir)
    const A = V(); let L = [];
    if (fn(A, '_kutu')) { try { L = A._kutu(id).map((q) => ({ x: q[0], y: q[1], w: q[2], h: q[3] })); } catch (e) { L = []; } }
    return L.length ? L : (k ? [k] : []);
  }
  function vurguHalka(P, kutu, kural, notMu) {
    const A = V(); if (!fn(A, 'kutuIcinde') || !P || P.length < 3) return [];
    let R = []; try { R = A.kutuIcinde(ltrb(kutu)) || []; } catch (e) { R = []; }
    const out = [];
    for (const r of R) {
      if (!r || (r.t === 'n') !== notMu) continue;
      const k = xywh(r.kutu); if (!k) continue;
      const merkez = icinde(P, k.x + k.w / 2, k.y + k.h / 2);
      const S = vurguSatir(r.id, k);
      const ok = merkez || (kural === 'degen' ? S.some((q) => deger(P, q)) : (S.reduce((t, q) => t + oran(P, q) * q.w * q.h, 0) / Math.max(1, S.reduce((t, q) => t + q.w * q.h, 0))) >= 0.5);
      if (ok) out.push(vurguOge(r, notMu ? 'not' : 'vurgu'));
    }
    return out;
  }
  function vurguNokta(x, y, notMu) {
    const A = V(); if (!fn(A, 'isabet')) return null;
    let R = []; try { R = (A.isabet(x, y) || []).filter((r) => r && (r.t === 'n') === notMu); } catch (e) { R = []; }
    if (!R.length && fn(A, 'kutuIcinde')) { // ± 8 px pay: satır arası / kenar dokunuşu da tutsun
      const p = 8; let Q = []; try { Q = A.kutuIcinde({ left: x - p, top: y - p, right: x + p, bottom: y + p }) || []; } catch (e) { Q = []; }
      R = Q.filter((r) => r && (r.t === 'n') === notMu && vurguSatir(r.id, xywh(r.kutu)).some((q) => x >= q.x - p && x <= q.x + q.w + p && y >= q.y - p && y <= q.y + q.h + p));
    }
    if (!R.length) return null;
    R.sort((a, b) => { const ka = xywh(a.kutu), kb = xywh(b.kutu); return ka.w * ka.h - kb.w * kb.h; }); // iç içe ise en küçük kutu
    return vurguOge(R[0], notMu ? 'not' : 'vurgu');
  }
  TUR.vurgu = {
    ad: 'Vurgu', simge: IK.vurgula, oncelik: 90, isabet: 'ozel', isaretTur: 'vurgu',
    halka: (P, kutu, kural) => vurguHalka(P, kutu, kural, false),
    nokta: (x, y) => vurguNokta(x, y, false),
    hedef: (o) => String(o.kim), baslik: (o) => o.baslik || '',
    _gerek: () => fn(V(), 'kutuIcinde') && fn(V(), 'isabet'),
  };
  TUR.not = {
    ad: 'Not', simge: IK.not, oncelik: 92, isabet: 'ozel', isaretTur: 'not',
    halka: (P, kutu, kural) => vurguHalka(P, kutu, kural, true),
    nokta: (x, y) => vurguNokta(x, y, true),
    hedef: (o) => String(o.kim), baslik: (o) => o.baslik || '',
    _gerek: () => fn(V(), 'kutuIcinde') && fn(V(), 'isabet'),
  };
  const cizgiOge = (c) => (c ? { tur: 'cizgi', kim: String(c.i), kutu: xywh(c.kutu) || { x: 0, y: 0, w: 0, h: 0 }, hedef: String(c.i), baslik: 'Çizim', veri: { i: c.i, g: c.g, e: c.e || null } } : null);
  TUR.cizgi = {
    ad: 'Çizim', simge: '<path d="M4 17c3-6 5.5-9 7.5-9s1.2 5 3.2 5S18 9.5 20 7"/>', oncelik: 88, isabet: 'ozel', isaretTur: 'cizim',
    halka: (P, kutu, kural) => { const A = KL(); if (!fn(A, 'halkaIcinde')) return []; let R = []; try { R = A.halkaIcinde(P, { kural }) || []; } catch (e) { R = []; } return R.map(cizgiOge).filter(Boolean); },
    nokta: (x, y) => { const A = KL(); if (!fn(A, 'noktada')) return null; try { return cizgiOge(A.noktada(x, y, 8)); } catch (e) { return null; } },
    hedef: (o) => String(o.kim), baslik: () => 'Çizim',
    _gerek: () => fn(KL(), 'halkaIcinde') && fn(KL(), 'noktada'),
  };
  const pencereAnahtar = (el) => { const P = W.AbPencere; if (fn(P, 'bul')) { try { const p = P.bul(el); if (p && p.anahtar) return p.anahtar; } catch (e) { /* yok */ } } const k = el && el.closest && el.closest('.abp'); return k ? k.getAttribute('data-abp') || '' : ''; };
  TUR.pencere = {
    ad: 'Pencere', simge: IK.pencere, oncelik: 20, isabet: 'kutu', isaretTur: 'tik',
    bul: (kok, g) => Array.from((kok && kok.querySelectorAll ? kok : d).querySelectorAll('.abp[data-abp]')).filter((el) => gorunur(el) && (!g || kesis(rectOf(el), g))),
    kim: (el) => 'p:' + pencereAnahtar(el), ust: () => null,
    hedef: (o) => String(o.kim), baslik: (o) => { const a = o.el && o.el.querySelector('.abp-ad'); return a ? tek(a.textContent) : 'Pencere'; },
    _gerek: () => !!d.querySelector('.abp[data-abp]') || !!W.AbPencere,
  };
  const adimKim = (el) => { const b = el && el.querySelector('button.abt[data-abt^="i:"], [data-abt^="i:"]'); if (b) return b.getAttribute('data-abt'); const A = W.CIK_API; if (A) { try { return 'i:' + (typeof A.ders === 'function' ? A.ders() : A.ders) + ':' + A.konu() + ':' + A.adim(); } catch (e) { /* yok */ } } return ''; };
  TUR.adim = {
    ad: 'Adım', simge: '<path d="M5 6.5h9M5 12h14M5 17.5h7"/>', oncelik: 40, isabet: 'kutu', isaretTur: 'tik',
    bul: (kok, g) => { const el = d.getElementById('ci-panel'); return el && gorunur(el) && adimKim(el) && (!g || kesis(rectOf(el), g)) ? [el] : []; },
    kim: (el) => adimKim(el), ust: () => null,
    hedef: (o) => String(o.kim), baslik: (o) => { const h = o.el && o.el.querySelector('.ci-pbas'); const n = o.el && o.el.querySelector('.ci-pno'); return tek((n ? n.textContent + ' · ' : '') + (h ? h.textContent : '')); },
    _gerek: () => !!(W.CIK_API || d.getElementById('ci-panel')),
  };
  const kartKim = (el) => { const b = el && el.querySelector('[data-abt^="k:"]'); return b ? b.getAttribute('data-abt') : ''; };
  TUR.kart = {
    ad: 'Kart', simge: '<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M8 10h8M8 14h5"/>', oncelik: 40, isabet: 'kutu', isaretTur: 'tik',
    bul: (kok, g) => Array.from((kok && kok.querySelectorAll ? kok : d).querySelectorAll('.kt-kart, .kt-soru')).filter((el) => gorunur(el) && kartKim(el) && (!g || kesis(rectOf(el), g))),
    kim: (el) => kartKim(el), ust: () => null,
    hedef: (o) => String(o.kim), baslik: (o) => { const h = o.el && o.el.querySelector('.kt-k-soru, h2'); return h ? tek(h.textContent) : 'Kart'; },
    _gerek: () => !!(W.KART || d.querySelector('.kt-kart')),
  };

  // =====================================================================================================================
  // EYLEMLER
  // =====================================================================================================================
  const EYL = {};
  // ---- işaret ----
  function isaretUygun(o) {
    if (o.tur === 'cizgi' || o.tur === 'vurgu' || o.tur === 'not') return true;
    if (yaziMi(o)) return fn(V(), 'secimden');
    return !!hedefAl(o);
  }
  function girdiYap(o, id) {
    const r = { tur: isaretTurAl(o), hedef: hedefAl(o), sayfa: sayfa(), isaret: id };
    const bas = baslikAl(o); if (bas) r.baslik = bas;
    const al = o.tur === 'vurgu' || o.aralik ? kisalt(metin(o), 120) : ''; if (al) r.alinti = al;
    if (location.hash) r.rota = location.hash;
    return r;
  }
  function yaziyiVurgula(o) { // vurgusuz yazı parçası → önce vurgu, sonra işaret
    const A = V(); if (!fn(A, 'secimden') || !o.aralik) return null;
    let v = null; try { v = A.secimden(o.aralik, true); } catch (e) { v = null; }
    if (!v || !v.id) return null;
    return { oge: { tur: 'vurgu', kim: v.id, hedef: v.id, kutu: o.kutu, baslik: kisalt(metin(o), 80) }, geri: () => { try { if (fn(A, 'isaretle')) A.isaretle(v.id); else if (fn(A, 'sil')) A.sil(v.id, true); } catch (e) { /* yok */ } } };
  }
  function koprule(L, id) { // çizgi ve vurgu kendi depolarına da işaret kimliği yazar (K9: işaretli çizgi gizli katmanda da görünür)
    const G = [];
    const ciz = L.filter((o) => o.tur === 'cizgi').map((o) => (o.veri && o.veri.i != null ? o.veri.i : o.kim));
    const vur = L.filter((o) => o.tur === 'vurgu' || o.tur === 'not').map((o) => o.kim);
    if (ciz.length && fn(KL(), 'isaretVer')) { try { const r = KL().isaretVer(ciz, id); if (r && fn(r, 'geri')) G.push(() => r.geri()); } catch (e) { /* yok */ } }
    if (vur.length && fn(V(), 'isaretVer')) { try { const r = V().isaretVer(vur, id); if (r && fn(r, 'geri')) G.push(() => r.geri()); } catch (e) { /* yok */ } }
    return G;
  }
  EYL.isaret = {
    ad: 'İşaret', simge: IK.isaret, grup: 'isaret', oncelik: 100,
    kosul: (b) => { const A = IS(); if (!A || !fn(A, 'isaretle')) return false; if (say(b) > 1 || oz(b).some(yaziMi)) { if (!fn(A, 'sec') || !fn(A, 'koy') || !fn(A, 'kaldir')) return false; } return hepsi(b, isaretUygun); },
    etkin: (b) => { const A = IS(); if (!fn(A, 'hedefte')) return false; try { return hepsi(b, (o) => !yaziMi(o) && A.hedefte(isaretTurAl(o), hedefAl(o), sayfa()).length > 0); } catch (e) { return false; } },
    async calistir(b, k) {
      const A = IS(); if (!A) return undefined;
      const L = oz(b).slice(), capa = capaAl(b, k);
      if (L.length === 1 && !yaziMi(L[0])) { // tek hedef: seç + koy / kaldır tek adım
        const o = L[0], r0 = girdiYap(o, null); delete r0.isaret;
        let s = null; try { s = await A.isaretle(capa, r0); } catch (e) { s = null; }
        const gr = s && s.girdi; // isaret.js {eylem, girdi, girdiler} döndürür (sözleşme §3)
        if (!gr) return undefined;
        const GL = (Array.isArray(s.girdiler) && s.girdiler.length ? s.girdiler : [gr]).filter(Boolean);
        const G = koprule([o], s.eylem === 'koy' ? gr.isaret : null);
        if (s.eylem === 'koy') G.unshift(() => A.kaldir(GL.map((x) => x.kim)));
        else G.unshift(() => A.koy(GL.map((x) => Object.assign({}, x))));
        return geriBirles(s.eylem === 'koy' ? 'İşaret' : 'İşaret kaldırıldı', G);
      }
      // çoklu (ya da yazı parçası): tek seçici, hepsine uygulanır
      const ortak = (() => {
        if (!fn(A, 'hedefte')) return [];
        let S = null;
        for (const o of L) { if (yaziMi(o)) return []; let ids = []; try { ids = A.hedefte(isaretTurAl(o), hedefAl(o), sayfa()).map((x) => x.isaret); } catch (e) { ids = []; } S = S ? S.filter((x) => ids.includes(x)) : ids; }
        return S || [];
      })();
      let id = null; try { id = await A.sec(capa, ortak); } catch (e) { id = null; }
      if (!id) return undefined;
      const G = [];
      if (ortak.includes(id)) { // hepsinde var → hepsinden kaldır
        const giden = [];
        for (const o of L) { try { A.hedefte(isaretTurAl(o), hedefAl(o), sayfa()).filter((x) => x.isaret === id).forEach((x) => giden.push(x)); } catch (e) { /* yok */ } }
        if (giden.length) { try { A.kaldir(giden.map((x) => x.kim)); } catch (e) { /* yok */ } G.push(() => A.koy(giden.map((x) => Object.assign({}, x)))); }
        G.push(...koprule(L, null));
        return geriBirles('İşaret kaldırıldı', G);
      }
      const hedefler = [];
      for (const o of L) {
        if (yaziMi(o)) { const v = yaziyiVurgula(o); if (v) { hedefler.push(v.oge); G.push(v.geri); } }
        else hedefler.push(o);
      }
      if (!hedefler.length) return geriBirles('İşaret', G);
      let res = null; try { res = A.koy(hedefler.map((o) => girdiYap(o, id))); } catch (e) { res = null; }
      const kimler = (Array.isArray(res) ? res : res ? [res] : []).map((x) => x && x.kim).filter(Boolean);
      if (kimler.length) G.push(() => A.kaldir(kimler));
      G.push(...koprule(hedefler, id));
      return geriBirles('İşaret', G);
    },
  };
  // ---- büyüt ----
  EYL.buyut = {
    ad: 'Büyüt', simge: IK.buyut, grup: 'ana', oncelik: 95,
    kosul: (b) => {
      if (!say(b) || cokFazla(b) || ekranBuyuk(b)) return false;
      if (hepsi(b, (o) => o.tur === 'pencere')) return say(b) === 1 && fn(W.AbPencere, 'buyut');
      return hepsi(b, (o) => o.tur !== 'cizgi' && o.tur !== 'not' && o.tur !== 'pencere' && (o.el || o.aralik || o.tur === 'vurgu' || o.tur === 'genel'));
    },
    etkin: () => !!BU.kok,
    calistir(b) {
      const L = oz(b);
      if (L.length === 1 && L[0].tur === 'pencere') { const a = pencereAnahtar(L[0].el); if (!a) return undefined; W.AbPencere.buyut(a); return { ad: 'Büyüt', geri: () => W.AbPencere.buyut(a) }; }
      buyukAc(L.map(blokEl).filter(Boolean), { tur: L.length === 1 ? L[0].tur : '' });
      return undefined; // iz bırakmaz; kapanış dışına dokun / Esc / geri
    },
  };
  // ---- yeni sayfada çiz ----
  const beyazVar = () => fn(W.AbBeyaz, 'kirpBolge') || fn(W.AbBeyaz, 'kirpYeni') || fn(KL(), 'beyazYukle');
  EYL.yenisayfa = {
    ad: 'Yeni sayfada çiz', simge: IK.yenisayfa, grup: 'ana', oncelik: 90,
    kosul: (b) => {
      if (!say(b) || !beyazVar()) return false;
      if (oz(b).some((o) => o.tur === 'not')) return false;
      if (say(b) === 1 && yaziMi(oz(b)[0])) return sozcuk(metin(oz(b)[0])) > 6;
      return true;
    },
    async calistir(b) {
      const r = birlesikKutu(b); if (!r) return undefined;
      const pay = 6, kutu = { x: Math.max(0, r.x - pay), y: Math.max(0, r.y - pay), w: Math.min(vw(), r.w + 2 * pay), h: r.h + 2 * pay };
      const L = oz(b), ilk = L[0];
      const kaynak = { s: sayfa(), kim: L.map((o) => o.kim).filter(Boolean), b: baslikAl(ilk) || tek(d.title).slice(0, 80), rota: location.hash || '', tur: b.baskin || ilk.tur };
      await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); // menü ve seçim önizlemesi ekrandan kalksın
      const yap = (B) => {
        if (!B) { bildir('Beyaz sayfa açılamadı'); return undefined; }
        if (fn(B, 'kirpBolge')) return B.kirpBolge(kutu, { hedef: 'yeni', kaynak, kat: null });
        if (fn(B, 'kirpYeni')) return B.kirpYeni({});
        return undefined;
      };
      let sonuc;
      if (W.AbBeyaz) sonuc = yap(W.AbBeyaz);
      else sonuc = await new Promise((ok) => { try { KL().beyazYukle(() => ok(yap(W.AbBeyaz))); } catch (e) { ok(undefined); } setTimeout(() => ok(undefined), 8000); });
      try { sonuc = await sonuc; } catch (e) { sonuc = undefined; }
      return sonuc && fn(sonuc, 'geri') ? { ad: sonuc.ad || 'Yeni sayfa', geri: () => sonuc.geri() } : undefined;
    },
  };
  // ---- not ----
  EYL.not = {
    ad: 'Not', simge: IK.not, grup: 'ana', oncelik: 80,
    kosul: (b) => { const A = V(); if (!fn(A, 'notEkle') || !say(b)) return false; return hepsi(b, (o) => o.tur !== 'not' && o.tur !== 'cizgi' && o.tur !== 'pencere'); },
    calistir(b) {
      const A = V(), L = oz(b);
      if (L.length === 1 && L[0].tur === 'vurgu' && fn(A, 'vurguNotu')) { A.vurguNotu(L[0].kim); return undefined; }
      const r = birlesikKutu(b); if (!r) return undefined;
      const x = sinir(r.x + r.w - 8, 12, vw() - 12), y = sinir(r.y + 8, 12, vh() - 12);
      A.notEkle(x, y);
      return undefined;
    },
  };
  // ---- gizle ----
  function gizleYedek(el) { // kısım modülünün uygula'sı yoksa: yalnız bu açılış (depoya yazmaz) + «göster» tutamacı
    if (el.hasAttribute('data-abkm-gz')) return null;
    stil();
    const t = d.createElement('button'); t.type = 'button'; t.className = 'abkm-gz-tut abi-ui'; t.setAttribute('data-abkisim', 'yok'); t.setAttribute('data-abmenu', 'yok');
    t.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK.gizle}</svg><span>Gizli · göster</span>`;
    const goster = () => { el.removeAttribute('data-abkm-gz'); t.remove(); };
    t.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goster(); });
    el.setAttribute('data-abkm-gz', '1');
    if (el.parentNode) el.parentNode.insertBefore(t, el);
    return goster;
  }
  EYL.gizle = {
    ad: 'Gizle', simge: IK.gizle, grup: 'duzen', oncelik: 60,
    kosul: (b) => {
      if (!say(b)) return false;
      if (hepsi(b, (o) => o.tur === 'pencere')) return fn(W.AbPencere, 'gizle') && say(b) <= 4;
      return hepsi(b, (o) => kisimMi(o) && domMu(o));
    },
    calistir(b) {
      const L = oz(b), G = [];
      if (L[0].tur === 'pencere') {
        for (const o of L) { const a = pencereAnahtar(o.el); if (a && W.AbPencere.gizle(a, 'sag')) G.push(() => W.AbPencere.odakla(a)); }
        return geriBirles('Kenara gizlendi', G);
      }
      const S = KS();
      for (const o of L) {
        let r;
        if (fn(S, 'uygula')) { try { r = S.uygula(o.el, 'gizle'); } catch (e) { r = undefined; } }
        if (r && fn(r, 'geri')) { G.push(() => r.geri()); continue; }
        if (r) continue; // uygulandı ama geri vermedi
        const g = gizleYedek(o.el); if (g) G.push(g);
      }
      return geriBirles('Gizlendi', G);
    },
  };
  // ---- vurgula ----
  const vurgulanabilir = (o) => yaziMi(o) || (/^kisim\.(formul|sekil)$/.test(o.tur) && domMu(o));
  EYL.vurgula = {
    ad: 'Vurgula', simge: IK.vurgula, grup: 'isaret', oncelik: 85,
    kosul: (b) => { const A = V(); if (!A || !say(b) || say(b) > 12) return false; return hepsi(b, (o) => (yaziMi(o) ? fn(A, 'secimden') : vurgulanabilir(o) && fn(A, 'olustur'))); },
    calistir(b) {
      const A = V(), G = [];
      for (const o of oz(b)) {
        let v = null;
        try {
          if (yaziMi(o)) v = A.secimden(o.aralik, oz(b).length > 1);
          else { const r = rectOf(o.el), x = r.x + r.w / 2, y = r.y + r.h / 2; v = A.olustur([x, y, x + 0.1, y + 0.1]); }
        } catch (e) { v = null; }
        if (v && v.id) G.push(() => { try { A.isaretle(v.id); } catch (e) { /* yok */ } });
      }
      return geriBirles('Vurgulandı', G);
    },
  };
  // ---- ara ----
  EYL.ara = {
    ad: 'Ara', simge: IK.ara, grup: 'ana', oncelik: 70,
    kosul: (b) => {
      if (say(b) !== 1 || !(W.AraBalon && fn(W.AraBalon, 'ara'))) return false;
      const o = oz(b)[0]; if (!(yaziMi(o) || (o.tur === 'vurgu' && (!o.veri || o.veri.t === 'm' || o.veri.t == null)))) return false;
      const m = metin(o); return m.length >= 2 && m.length <= 80 && sozcuk(m) <= 6 && /\p{L}/u.test(m);
    },
    calistir(b) { W.AraBalon.ara(metin(oz(b)[0])); return undefined; },
  };
  // ---- çevir (Türkçe ↔ İngilizce; ortak/ceviri.js) ----
  const YAZI_KISIM = { paragraf: 1, baslik: 1, madde: 1 };
  EYL.cevir = {
    ad: 'Çevir', simge: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>', grup: 'ana', oncelik: 69,
    kosul: (b) => {
      if (say(b) !== 1 || !fn(W, '__abCevir')) return false;
      const o = oz(b)[0]; if (!(yaziMi(o) || YAZI_KISIM[kisimTur(o)] || (o.tur === 'vurgu' && (!o.veri || o.veri.t === 'm' || o.veri.t == null)))) return false;
      const m = metin(o); return m.length <= 1500 && /\p{L}{2}/u.test(m);
    },
    calistir(b) { const o = oz(b)[0]; if (o.aralik && o.aralik.cloneContents) W.__abCevir(o.aralik); else { const r = o.el ? rectOf(o.el) : null; if (o.el && YAZI_KISIM[kisimTur(o)]) { const a = d.createRange(); a.selectNodeContents(o.el); W.__abCevir(a); return undefined; } W.__abCevir(metin(o), r ? { left: r.x, top: r.y, right: r.x + r.w, bottom: r.y + r.h } : null); } return undefined; },
  };
  // ---- kopyala ----
  let SON_KOPYA = '';
  function panoya(t) {
    SON_KOPYA = t;
    const yedek = () => { const a = d.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.className = 'abi-ui'; a.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; d.body.appendChild(a); a.select(); let ok = false; try { ok = d.execCommand('copy'); } catch (e) { ok = false; } a.remove(); return ok; };
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(() => true, () => yedek()); } catch (e) { /* yok */ }
    return Promise.resolve(yedek());
  }
  EYL.kopyala = {
    ad: 'Kopyala', simge: IK.kopyala, grup: 'diger', oncelik: 40,
    kosul: (b) => say(b) > 0 && say(b) <= 40 && hepsi(b, (o) => o.tur !== 'cizgi' && o.tur !== 'pencere' && !!(o.el || o.aralik || o.tur === 'vurgu' || o.tur === 'not')),
    async calistir(b) {
      const t = oz(b).map(metin).filter(Boolean).join('\n\n');
      if (!t) { bildir('Kopyalanacak yazı yok'); return undefined; }
      const ok = await panoya(t); bildir(ok ? 'Kopyalandı' : 'Kopyalanamadı');
      return undefined;
    },
  };
  // ---- pencerede aç ----
  function pencereYedek(el, i) { // kısım köprüsü ve AbCtrl yoksa: AbPencere + kopya
    const P = W.AbPencere; if (!fn(P, 'ac')) return null;
    const r = rectOf(el), anahtar = 'abkm-' + Date.now().toString(36) + i;
    P.ac({ anahtar, baslik: kisalt(baslikAl({ el }) || 'Seçim', 60), w: sinir(Math.round(r.w) + 44, 340, 920), h: sinir(Math.round(r.h) + 96, 220, Math.round(vh() * 0.82)), ciz: (kap) => { kap.appendChild(klonla(el)); return null; } });
    return () => { try { P.kapat(anahtar); } catch (e) { /* yok */ } };
  }
  EYL.pencere = {
    ad: 'Pencerede aç', simge: IK.pencere, grup: 'duzen', oncelik: 50,
    kosul: (b) => { if (!say(b) || say(b) > 4) return false; const S = KS(); if (!fn(S, 'uygula') && !(W.AbCtrl && fn(W.AbCtrl, 'ac')) && !fn(W.AbPencere, 'ac')) return false; return hepsi(b, (o) => domMu(o) && o.tur !== 'pencere'); },
    calistir(b) {
      const S = KS(), G = [];
      oz(b).forEach((o, i) => {
        if (fn(S, 'uygula') && kisimMi(o)) { let r; try { r = S.uygula(o.el, 'pencere'); } catch (e) { r = undefined; } if (r !== undefined) { if (r && fn(r, 'geri')) G.push(() => r.geri()); return; } }
        if (W.AbCtrl && fn(W.AbCtrl, 'ac')) { try { if (W.AbCtrl.ac(o.el)) return; } catch (e) { /* yok */ } }
        const g = pencereYedek(o.el, i); if (g) G.push(g);
      });
      return geriBirles('Pencerede açıldı', G);
    },
  };
  // ---- tam ekran ----
  EYL.tamekran = {
    ad: 'Tam ekran', simge: IK.tamekran, grup: 'diger', oncelik: 10,
    kosul: (b) => { const T = W.__abTamEkran; if (!say(b) || !T || !fn(T, 'cevir')) return false; try { const s = fn(T, 'durum') ? T.durum() : null; return !(s && (s.destek === false || s.gomulu)); } catch (e) { return false; } },
    etkin: () => tamMi(),
    calistir() { W.__abTamEkran.cevir(); return undefined; },
  };
  // ---- sil (yalnız kullanıcının kendi işaretleri; site içeriği gizlenir) ----
  EYL.sil = {
    ad: 'Sil', simge: IK.sil, grup: 'duzen', oncelik: 30,
    kosul: (b) => {
      if (!say(b) || !hepsi(b, (o) => KULL[o.tur])) return false;
      if (oz(b).some((o) => o.tur !== 'cizgi') && !fn(V(), 'isaretle')) return false;
      if (oz(b).some((o) => o.tur === 'cizgi') && !fn(KL(), 'kaldir') && !fn(KL(), 'isaretle')) return false;
      return true;
    },
    calistir(b) {
      const G = [], L = oz(b);
      const vur = L.filter((o) => o.tur !== 'cizgi').map((o) => o.kim);
      const ciz = L.filter((o) => o.tur === 'cizgi').map((o) => (o.veri && o.veri.i != null ? o.veri.i : o.kim));
      if (vur.length) { const A = V(); for (const id of vur) { try { if (A.isaretle(id)) G.push(() => A.isaretKaldir(id)); } catch (e) { /* yok */ } } }
      if (ciz.length) {
        const A = KL();
        if (fn(A, 'kaldir')) { try { const r = A.kaldir(ciz); if (r && fn(r, 'geri')) G.push(() => r.geri()); } catch (e) { /* yok */ } }
        else for (const i of ciz) { try { if (A.isaretle(i) !== false) G.push(() => A.isaretKaldir(i)); } catch (e) { /* yok */ } }
      }
      return geriBirles('Silindi', G);
    },
  };
  // ---- renk (vurgu · çizgi) ----
  const renkTur = (b) => (hepsi(b, (o) => o.tur === 'vurgu' && (!o.veri || o.veri.t !== 'n')) ? 'vurgu' : hepsi(b, (o) => o.tur === 'cizgi') ? 'cizgi' : '');
  EYL.renk = {
    ad: 'Renk', simge: IK.renk, grup: 'isaret', oncelik: 55,
    kosul: (b) => { const t = renkTur(b); return t === 'vurgu' ? fn(V(), 'renkVer') : t === 'cizgi' ? fn(KL(), 'renkVer') : false; },
    alt: (b) => {
      const t = renkTur(b), P = t === 'cizgi' ? CRENK : VRENK;
      const simdi = t === 'vurgu' && say(b) === 1 ? (vurguBul(oz(b)[0].kim) || {}).c : null;
      return P.map((r, i) => ({ id: String(i), ad: r[1], simge: NOKTA(r[0]), etkin: simdi === i }));
    },
    calistir(b, k, altId) {
      const t = renkTur(b), i = sinir(parseInt(altId, 10) || 0, 0, 4), G = [];
      if (t === 'vurgu') {
        const A = V();
        for (const o of oz(b)) { const x = vurguBul(o.kim), eski = x ? x.c : null; try { A.renkVer(o.kim, i); } catch (e) { continue; } if (eski != null && eski !== i) G.push(() => A.renkVer(o.kim, eski)); }
      } else if (t === 'cizgi') {
        const A = KL(); let n = 0;
        for (const o of oz(b)) { try { if (A.renkVer(o.veri && o.veri.i != null ? o.veri.i : o.kim, i) !== false) n++; } catch (e) { /* yok */ } }
        if (n && fn(A, 'geriAl')) G.push(() => { for (let j = 0; j < n; j++) A.geriAl(); }); // kalem kendi geri yığınına «renk» girdisi yazar
      }
      return geriBirles('Renk', G);
    },
  };
  // ---- taşı (not iğnesi · çizgi): API varsa sürükle ----
  const tasiApi = (o) => (o.tur === 'cizgi' ? (fn(KL(), 'tasi') ? (dx, dy) => KL().tasi([o.veri && o.veri.i != null ? o.veri.i : o.kim], dx, dy) : null) : o.tur === 'not' ? (fn(V(), 'tasi') ? (dx, dy) => V().tasi(o.kim, dx, dy) : null) : null);
  EYL.tasi = {
    ad: 'Taşı', simge: IK.tasi, grup: 'duzen', oncelik: 45,
    kosul: (b) => say(b) > 0 && say(b) <= 12 && hepsi(b, (o) => !!tasiApi(o)),
    calistir(b) {
      stil();
      return new Promise((coz) => {
        const p = d.createElement('div'); p.className = 'abkm-tasi abi-ui'; p.setAttribute('data-abkisim', 'yok'); p.setAttribute('data-abmenu', 'yok'); p.setAttribute('data-kalem', 'yok');
        d.body.appendChild(p); bildir('Sürükle: taşı · Esc: vazgeç');
        let s = null;
        const bitir = (sonuc) => { p.remove(); removeEventListener('keydown', esc, true); coz(sonuc); };
        const esc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); bitir(undefined); } };
        addEventListener('keydown', esc, true);
        p.addEventListener('pointerdown', (e) => { s = { x: e.clientX, y: e.clientY }; try { p.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } });
        p.addEventListener('pointerup', (e) => {
          if (!s) { bitir(undefined); return; }
          const dx = e.clientX - s.x, dy = e.clientY - s.y; s = null;
          if (Math.abs(dx) + Math.abs(dy) < 3) { bitir(undefined); return; }
          const G = [];
          for (const o of oz(b)) { try { const r = tasiApi(o)(dx, dy); if (r && fn(r, 'geri')) G.push(() => r.geri()); } catch (x) { /* yok */ } }
          bitir(geriBirles('Taşındı', G));
        });
        p.addEventListener('pointercancel', () => bitir(undefined));
      });
    },
  };
  // ---- aç (not iğnesi · açılır kutu) ----
  const detay = (o) => (domMu(o) && o.el.tagName === 'DETAILS' ? o.el : null);
  EYL.ac = {
    ad: 'Aç', simge: IK.ac, grup: 'ana', oncelik: 75,
    kosul: (b) => say(b) === 1 && ((oz(b)[0].tur === 'not' && fn(V(), 'git')) || !!detay(oz(b)[0])),
    etkin: (b) => { const e = say(b) === 1 && detay(oz(b)[0]); return !!(e && e.open); },
    calistir(b) {
      const o = oz(b)[0];
      if (o.tur === 'not') { V().git(o.kim); return undefined; }
      const e = detay(o); if (!e) return undefined;
      const eski = e.open; e.open = !eski;
      return { ad: eski ? 'Kapatıldı' : 'Açıldı', geri: () => { e.open = eski; } };
    },
  };
  // ---- ↑ üst (kapsayıcıya genişlet) ----
  EYL.ust = {
    ad: 'Üst kısım', simge: IK.ust, grup: 'diger', oncelik: 20, kapat: false,
    kosul: (b) => { const A = K(); if (say(b) !== 1 || !A) return false; const o = oz(b)[0]; if (o.tur === 'pencere' || o.tur === 'adim' || o.tur === 'kart') return false; return domMu(o) ? fn(A, 'genislet') && !!o.el.parentElement && o.el.parentElement !== d.body : fn(A, 'sec') && fn(A, 'bak'); },
    calistir(b, k) {
      const A = K(), o = oz(b)[0];
      if (domMu(o)) { A.genislet(); return undefined; }
      const el = blokEl(o); if (!el) return undefined;
      let t = null; try { t = A.bak(el); } catch (e) { t = null; }
      if (!t || !t.el) return undefined;
      A.sec([{ tur: t.tur, kim: t.kim, el: t.el, kutu: rectOf(t.el) }], { giris: (k && k.giris) || (b && b.giris) || 'program' });
      return undefined;
    },
  };

  // ---- kısım köprüsü: 'kisim:<id>' (AbKisim.eylemler / uygula) ----
  const KISIM_DISI = /^(km-|isaret|isaretle|d[0-3]$|gizle|pencere|daha|cok|coklu|goster|menu|tam-?menu|geri|kapat|buyut-pn|tablo-pn|kisim-)/;
  const KCACHE = new WeakMap();
  function kisimEylemleri(b, el) {
    const S = KS(); if (!fn(S, 'eylemler') || !el) return [];
    let M = KCACHE.get(b); if (!M) { M = new Map(); KCACHE.set(b, M); }
    if (M.has(el)) return M.get(el);
    let L = []; try { L = (S.eylemler(el) || []).filter((x) => x && x.id && !KISIM_DISI.test(String(x.id))); } catch (e) { L = []; }
    M.set(el, L); return L;
  }
  const KOPRU = new Set();
  function kopruKur(b) {
    const A = K(); if (!A || !fn(A, 'eylem') || !b || !fn(KS(), 'eylemler') || !fn(KS(), 'uygula')) return;
    const els = oz(b).filter((o) => kisimMi(o) && domMu(o)).map((o) => o.el);
    if (!els.length || els.length !== say(b)) return;
    for (const x of kisimEylemleri(b, els[0])) {
      const id = 'kisim:' + x.id; if (KOPRU.has(id)) continue;
      KOPRU.add(id);
      const kid = x.id;
      const bul1 = (bb, el) => kisimEylemleri(bb, el).find((y) => y.id === kid);
      try {
        A.eylem(id, {
          ad: x.ad || kid, simge: x.simge || IK.ac, grup: ['ana', 'isaret', 'duzen', 'diger'].includes(x.grup) ? x.grup : 'diger', oncelik: 25,
          kosul: (bb) => say(bb) > 0 && !cokFazla(bb) && hepsi(bb, (o) => kisimMi(o) && domMu(o) && !!bul1(bb, o.el)),
          etkin: (bb) => hepsi(bb, (o) => { const y = bul1(bb, o.el); return !!(y && y.etkin); }),
          alt: x.alt ? (bb) => { const y = bul1(bb, oz(bb)[0].el); return (y && Array.isArray(y.alt) ? y.alt : []).map((z) => ({ id: String(z.id), ad: z.ad, simge: z.simge, etkin: !!z.etkin })); } : undefined,
          calistir: (bb, k, altId) => {
            const G = [];
            for (const o of oz(bb)) { let r; try { r = KS().uygula(o.el, kid, altId); } catch (e) { r = undefined; } if (r && fn(r, 'geri')) G.push(() => r.geri()); }
            return geriBirles(x.ad || 'Kısım', G);
          },
        });
      } catch (e) { KOPRU.delete(id); }
    }
  }

  // ---------- tür başına ilk satır (sentez §5) ----------
  const SIRA = {
    yazi: ['vurgula', 'isaret', 'ara', 'cevir', 'yenisayfa', 'not', 'buyut'],
    'kisim.paragraf': ['isaret', 'buyut', 'yenisayfa', 'not', 'gizle', 'cevir'],
    'kisim.baslik': ['isaret', 'buyut', 'yenisayfa', 'not', 'gizle', 'cevir'],
    'kisim.madde': ['isaret', 'buyut', 'yenisayfa', 'not', 'gizle', 'cevir'],
    'kisim.kutu': ['yenisayfa', 'isaret', 'buyut', 'not', 'gizle'],
    'kisim.formul': ['isaret', 'buyut', 'kisim:terimler', 'yenisayfa', 'not'],
    'kisim.sekil': ['buyut', 'isaret', 'yenisayfa', 'not', 'gizle'],
    'kisim.tablo': ['buyut', 'isaret', 'yenisayfa', 'not', 'gizle'],
    vurgu: ['isaret', 'not', 'sil', 'kopyala', 'buyut'],
    not: ['ac', 'isaret', 'tasi', 'sil', 'kopyala'],
    cizgi: ['isaret', 'renk', 'tasi', 'sil', 'yenisayfa'],
    adim: ['isaret', 'buyut', 'yenisayfa', 'not', 'kopyala'],
    kart: ['isaret', 'buyut', 'not', 'yenisayfa', 'kopyala'],
    pencere: ['buyut', 'gizle', 'yenisayfa', 'isaret', 'tamekran'],
    genel: ['buyut', 'yenisayfa', 'isaret', 'not', 'ust'],
    karisik: ['isaret', 'yenisayfa', 'buyut', 'not', 'gizle'],
    cok: ['isaret', 'gizle', 'yenisayfa', 'not'],
  };

  // ---------- çekirdeğe bağlan ----------
  const EKLI = new Set();
  function turKur() {
    const A = K(); if (!A || !fn(A, 'tur')) return;
    for (const id of Object.keys(TUR)) {
      if (EKLI.has(id)) continue;
      const T = TUR[id]; let var_ = false; try { var_ = T._gerek(); } catch (e) { var_ = false; }
      if (!var_) continue;
      const t = {}; for (const k of Object.keys(T)) if (k !== '_gerek') t[k] = T[k];
      try { A.tur(id, t); EKLI.add(id); } catch (e) { /* çekirdek reddetti */ }
    }
  }
  let BAGLI = false;
  function bagla() {
    const A = K(); if (!A || BAGLI) return; BAGLI = true;
    if (fn(A, 'eylem')) for (const id of Object.keys(EYL)) { try { A.eylem(id, EYL[id]); } catch (e) { /* yok */ } }
    if (fn(A, 'sira')) for (const id of Object.keys(SIRA)) { try { A.sira(id, SIRA[id]); } catch (e) { /* yok */ } }
    turKur();
    [1200, 2800, 4600, 8000].forEach((t) => setTimeout(turKur, t)); // vurgu.js / kalem.js boşta yüklenir
  }
  // çekirdek olayları: kip açılınca geç gelen türler; seçim olunca kısım köprüsü (pencere yakalamasında: menüden ÖNCE)
  addEventListener('abkement', (e) => {
    const x = e.detail || {};
    if (x.tip === 'ac') turKur();
    else if (x.tip === 'secim' && x.b) { try { kopruKur(x.b); } catch (er) { /* yok */ } }
  }, true);
  d.addEventListener('abkalem', turKur);
  d.addEventListener('abvurgu', turKur);
  if (K() && fn(K(), 'hazir')) K().hazir(bagla);
  else (W.AbKementKuyruk = W.AbKementKuyruk || []).push(bagla);

  // ---------- tek tık hapı (AbKisim.ekle): kementin sürüklemesiz hâli ----------
  function hapB(h) {
    const S = KS(), ogeler = (h.hepsi && h.hepsi.length ? h.hepsi : [h.el]).map((el) => {
      let k = null; try { k = fn(S, 'bak') ? S.bak(el) : null; } catch (e) { k = null; }
      const tur = 'kisim.' + ((k && k.tur) || h.tur || 'kutu'), kim = (k && k.kim) || h.kim;
      return { tur, kim, el, kutu: rectOf(el), hedef: 'ks:' + sayfa() + '|' + kim };
    });
    const kutu = birles(ogeler.map((o) => o.kutu));
    return { ogeler, sayi: ogeler.length, turler: [...new Set(ogeler.map((o) => o.tur))], turSayilari: {}, baskin: ogeler[0].tur, olcek: 'blok', kutu: Object.assign({ sx: scrollX, sy: scrollY }, kutu), giris: 'program', surum: 0 };
  }
  let HAP_KURULU = false;
  function hapKur() {
    const S = KS(); if (!fn(S, 'ekle') || HAP_KURULU) return;
    HAP_KURULU = true;
    S.ekle('kement', (h) => {
      if (!h || !h.el) return null;
      const ilk = !h.hepsi || h.el === h.hepsi[0];
      const kaynak = { giris: 'program', x: h.x, y: h.y, capa: h.x != null ? { x: h.x, y: h.y } : null };
      const L = [];
      const b0 = (() => { try { return hapB(h); } catch (e) { return null; } })(); if (!b0) return null;
      const ekle = (id, kid) => { const E = EYL[id]; let ok = false; try { ok = E.kosul(b0); } catch (e) { ok = false; } if (ok) L.push({ id: kid, ad: E.ad, simge: E.simge, kategori: 'Seçim', yap: () => { if (ilk) { try { const r = E.calistir(hapB(h), kaynak); if (r && r.catch) r.catch(() => {}); } catch (e) { /* yok */ } } } }); };
      ekle('isaret', 'km-isaret'); ekle('buyut', 'km-buyut'); ekle('yenisayfa', 'km-yenisayfa');
      return L.length ? L : null;
    });
  }
  hapKur(); if (!KS()) d.addEventListener('abkisim-hazir', hapKur, { once: true });

  W.AbKementEylem = {
    surum: SURUM,
    buyut: (L) => buyukAc((Array.isArray(L) ? L : [L]).map((x) => (x && x.nodeType === 1 ? x : x ? blokEl(x) : null)).filter(Boolean)),
    buyukAcik: () => !!BU.kok, buyukKapat: () => buyukKapat('dis'), turKur,
    _son: () => SON_KOPYA, _buyuk: () => (BU.kok ? { f: BU.f, kip: BU.kip, n: BU.els.length, bizTam: BU.bizTam } : null),
    EYL, TUR, SIRA,
  };
})();
