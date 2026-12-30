/* ortak/cark-secim.js — SEÇİM aracı (TASARIM §7; İ-1, İ-2). cark.js boşta yükler (yalnız üst belge).
 * Türler: yazı vurgusu (m), formül (f), şekil (s), not (n: iğne + bağlı yer), sayfa üstü kalem / fosforlu çizgi (abk:).
 *  - İsabet: __abVurgu.isabet / AbKalem.isabet (K2) varsa onlar; yoksa vurgu için __abVurgu.canli() + _kutu(id),
 *    not için .abv-pin. Çizgiler K2-k gelene dek seçilmez (katalogda «yakında»).
 *  - Silme: isaretle (K2: x:1 + t, eşitlemede dirilmez) varsa o; yoksa vurgunun kendi «Sil · Geri al» yolu (tek seçim).
 *  - Seçim kipi: dokun / tık = seç (Shift / Ctrl = ekle-çıkar), fare / kalem sürükle = dikdörtgen,
 *    parmakla 300 ms bekle + sürükle = dikdörtgen (yalın parmak sürüklemesi sayfayı gezdirir), Esc = bırak / çık.
 *  - Bağlamsal çark `baglam:secim`: ↑ Renk · → Kategori · ← Yerine git · ↓ Daha (kopyala, sil, çizim sayfasına taşı).
 * Bütün öğeler data-ab-cark="" taşır (vurgu sözleşmesi). */
(function () {
  'use strict';
  const w = window, d = document;
  if (w.__abCarkSecim) return;
  const C = w.AbCark;
  if (!C || (w.top !== w && !C._ana)) return; // kabuk çerçevesi asıl belge olabilir (üstte çark yok)
  w.__abCarkSecim = 1;
  const safe = (f, y) => { try { return f(); } catch (e) { return y; } };
  const V = () => w.__abVurgu || null;
  const K = () => w.AbKalem || null;
  const fn = (o, k) => !!(o && typeof o[k] === 'function');
  const tek = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const TUR_AD = { m: 'yazı vurgusu', f: 'formül', s: 'şekil', n: 'not', c: 'çizgi' };
  // vurgu.js RENK ile aynı sıra (renkVer dizinle çalışır)
  const VRENK = [['#ffd43b', 'Sarı'], ['#69db7c', 'Yeşil'], ['#74c0fc', 'Mavi'], ['#f783ac', 'Pembe'], ['#ffa94d', 'Turuncu']];
  const YUVA5 = ['up', 'left', 'right', 'upLeft', 'upRight'];

  // ── İSABET ───────────────────────────────────────────────────────────────
  const kutuYap = (L) => {
    if (!L || !L.length) return null;
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (const q of L) { l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom); }
    return { left: l, top: t, right: r, bottom: b };
  };
  const icinde = (q, x, y, p) => x >= q.left - p && x <= q.right + p && y >= q.top - p && y <= q.bottom + p;
  const kesisir = (a, q) => !(q.right < a.left || q.left > a.right || q.bottom < a.top || q.top > a.bottom);
  function vListe() { const v = V(); return v && fn(v, 'liste') ? safe(() => v.liste(), []) || [] : []; }
  function vBul(id) { return vListe().find((o) => o && o.id === id) || null; }
  // _kutu(id) → [[sol, üst, en, boy], …] (metin satırları ya da öğe kutusu)
  function vRectler(id) {
    const v = V(); if (!v || !fn(v, '_kutu')) return [];
    return (safe(() => v._kutu(id), []) || []).map((a) => ({ left: a[0], top: a[1], right: a[0] + a[2], bottom: a[1] + a[3] }));
  }
  function vCanli() { const v = V(); return v && fn(v, 'canli') ? (safe(() => v.canli(), []) || []).filter((c) => c && c.bagli) : []; }
  function vOge(id, t, kutu, ek) { return Object.assign({ kaynak: 'v', id, t: t || (vBul(id) || {}).t || 'm', kutu }, ek || {}); }
  // iğne → not kimliği: önce data-id (K2), yoksa aria-label «Not: <ilk 80 harf>» ile eşle; birden çoksa bağlı yere en yakın olan
  function pinId(pin) {
    if (pin.dataset && pin.dataset.id && vBul(pin.dataset.id)) return pin.dataset.id; // K2: iğne kimliği taşır
    const et = tek((pin.getAttribute('aria-label') || '').replace(/^Not:\s*/, ''));
    const pr = pin.getBoundingClientRect();
    const aday = vListe().filter((o) => o.t === 'n' && (tek(o.m).slice(0, 80) || 'boş') === et);
    if (aday.length <= 1) return aday[0] ? aday[0].id : null;
    let en = null, ed = Infinity;
    for (const o of aday) { const k = kutuYap(vRectler(o.id)); if (!k) continue; const dd = Math.hypot(k.left - pr.left, k.top - pr.top); if (dd < ed) { ed = dd; en = o.id; } }
    return en || aday[0].id;
  }
  function pinler() { return [...d.querySelectorAll('.abv-pin')].filter((p) => !p.hidden && p.getClientRects().length); }
  function vIsabet(x, y) {
    const v = V(); if (!v) return [];
    if (fn(v, 'isabet')) return (safe(() => v.isabet(x, y), []) || []).map((h) => vOge(h.id, h.t, h.kutu));
    const out = [];
    for (const c of vCanli()) { const R = vRectler(c.id); if (R.some((q) => icinde(q, x, y, c.t === 'm' ? 1 : 0))) out.push(vOge(c.id, c.t, kutuYap(R))); }
    return out;
  }
  function pinIsabet(x, y) {
    const out = [];
    for (const p of pinler()) { const r = p.getBoundingClientRect(); if (icinde(r, x, y, 8)) { const id = pinId(p); if (id) out.push(vOge(id, 'n', { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, { pin: 1 })); } }
    return out;
  }
  function kIsabet(x, y) {
    const k = K(); if (!fn(k, 'isabet')) return [];
    return (safe(() => k.isabet(x, y), []) || []).map((h) => ({ kaynak: 'k', id: 'k:' + h.i, i: h.i, g: h.g, katman: h.katman, t: 'c', kutu: h.kutu }));
  }
  const alan = (o) => (o.kutu ? Math.max(1, (o.kutu.right - o.kutu.left) * (o.kutu.bottom - o.kutu.top)) : 1e12);
  function isabet(x, y) {
    const tek1 = new Map();
    for (const o of [...pinIsabet(x, y), ...kIsabet(x, y), ...vIsabet(x, y)]) if (!tek1.has(o.id)) tek1.set(o.id, o);
    // önce iğne, sonra en küçük kutu (üst üste binende içteki)
    return [...tek1.values()].sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || alan(a) - alan(b));
  }
  function kutuIcinde(r) {
    const out = new Map(); const v = V(), k = K();
    if (v && fn(v, 'kutuIcinde')) for (const h of safe(() => v.kutuIcinde(r), []) || []) out.set(h.id, vOge(h.id, h.t, h.kutu));
    else for (const c of vCanli()) { const R = vRectler(c.id); if (R.some((q) => kesisir(r, q))) out.set(c.id, vOge(c.id, c.t, kutuYap(R))); }
    for (const p of pinler()) { const q = p.getBoundingClientRect(); if (kesisir(r, q)) { const id = pinId(p); if (id && !out.has(id)) out.set(id, vOge(id, 'n', { left: q.left, top: q.top, right: q.right, bottom: q.bottom }, { pin: 1 })); } }
    if (fn(k, 'kutuIcinde')) for (const h of safe(() => k.kutuIcinde(r), []) || []) out.set('k:' + h.i, { kaynak: 'k', id: 'k:' + h.i, i: h.i, g: h.g, katman: h.katman, t: 'c', kutu: h.kutu });
    return [...out.values()];
  }
  const turler = () => {
    const v = V(), k = K();
    return { yazi: !!(v && (fn(v, 'isabet') || fn(v, '_kutu'))), sekil: !!(v && (fn(v, 'isabet') || fn(v, '_kutu'))), not: !!v, cizgi: fn(k, 'isabet'), silme: !!(v && (fn(v, 'isaretle') || fn(v, 'sil'))) };
  };

  // ── SEÇİM DURUMU + ÇİZİM ──────────────────────────────────────────────────────
  let SEC = [];
  let KAT = null, CER = null, ROZ = null, kare = 0;
  const STIL = `
.abc-sec-kat{position:fixed;inset:0;z-index:2147483000;pointer-events:none;contain:strict}
.abc-sec-kutu{position:absolute;box-sizing:border-box;border-radius:12px;background:rgba(120,120,128,.15);box-shadow:0 0 13px 7px rgba(120,120,128,.15);pointer-events:none;animation:abcBelir .24s ease-out}
@keyframes abcBelir{from{opacity:.25}}
@media (prefers-reduced-motion:reduce){.abc-sec-kutu{animation:none}}
.abc-sec-cerceve{position:absolute;box-sizing:border-box;border:1px solid rgba(120,120,128,.42);background:rgba(120,120,128,.1);border-radius:12px;box-shadow:0 0 16px 3px rgba(120,120,128,.18);pointer-events:none}
:root[data-theme=dark] .abc-sec-kutu,:root.dark .abc-sec-kutu,:root[data-tema=koyu] .abc-sec-kutu{background:rgba(235,235,245,.13);box-shadow:0 0 14px 7px rgba(235,235,245,.11)}
:root[data-theme=dark] .abc-sec-cerceve,:root.dark .abc-sec-cerceve,:root[data-tema=koyu] .abc-sec-cerceve{border-color:rgba(235,235,245,.4);background:rgba(235,235,245,.09);box-shadow:0 0 16px 3px rgba(235,235,245,.14)}
.abc-sec-rozet{position:absolute;pointer-events:auto;display:flex;align-items:center;gap:4px;min-width:34px;height:30px;padding:0 10px;border:0;border-radius:15px;background:var(--acc,#2563eb);color:#fff;font:600 13px/1 "IBM Plex Sans",system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,.28);cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent}
.abc-sec-rozet:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media (pointer:coarse){.abc-sec-rozet{height:38px;min-width:44px;border-radius:19px}}
html.abc-seckip,html.abc-seckip body{cursor:crosshair}
html.abc-seckip body{-webkit-user-select:none;user-select:none}
@media print{.abc-sec-kat{display:none!important}}`;
  function katKur() {
    if (KAT && KAT.isConnected) return;
    if (!d.getElementById('abc-sec-stil')) { const s = d.createElement('style'); s.id = 'abc-sec-stil'; s.textContent = STIL; (d.head || d.documentElement).appendChild(s); }
    KAT = d.createElement('div'); KAT.className = 'abc-sec-kat abi-ui'; KAT.setAttribute('data-ab-cark', ''); KAT.setAttribute('aria-hidden', 'true');
    d.body.appendChild(KAT);
  }
  function rozetKur() {
    if (ROZ && ROZ.isConnected) return ROZ;
    ROZ = d.createElement('button'); ROZ.type = 'button'; ROZ.className = 'abc-sec-rozet abi-ui'; ROZ.setAttribute('data-ab-cark', '');
    ROZ.title = 'Seçimle ne yapılsın? (çark)';
    safe(() => C.baloncukBagla(ROZ, { kok: 'baglam:secim' }));
    d.body.appendChild(ROZ);
    return ROZ;
  }
  // güncel kutu: vurgu için her karede _kutu (yeniden akışa dayanıklı); öbürleri için seçildiği andaki gezinme farkı
  function guncelKutu(o) {
    if (o.kaynak === 'v' && !o.pin) { const k = kutuYap(vRectler(o.id)); if (k) return k; }
    if (o.pin) { const p = pinler().find((q) => pinId(q) === o.id); if (p) { const r = p.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; } }
    if (!o.kutu) return null;
    const dx = (o.sx || 0) - scrollX, dy = (o.sy || 0) - scrollY;
    return { left: o.kutu.left + dx, top: o.kutu.top + dy, right: o.kutu.right + dx, bottom: o.kutu.bottom + dy };
  }
  function ciz() {
    kare = 0;
    if (!SEC.length) { if (KAT) KAT.replaceChildren(); if (ROZ) ROZ.hidden = true; return; }
    katKur();
    const L = [];
    const kutular = SEC.map(guncelKutu).filter(Boolean);
    while (KAT.children.length < kutular.length) { const k = d.createElement('div'); k.className = 'abc-sec-kutu'; KAT.appendChild(k); }
    while (KAT.children.length > kutular.length) KAT.lastChild.remove();
    kutular.forEach((q, i) => {
      const el = KAT.children[i];
      Object.assign(el.style, { left: (q.left - 3) + 'px', top: (q.top - 3) + 'px', width: (q.right - q.left + 6) + 'px', height: (q.bottom - q.top + 6) + 'px' });
      L.push(q);
    });
    const B = kutuYap(L) || { left: innerWidth / 2, top: innerHeight / 2, right: innerWidth / 2, bottom: innerHeight / 2 };
    const r = rozetKur(); r.hidden = false;
    r.innerHTML = (safe(() => C.simgeHtml('i:secim'), '') || '') + '<span>' + SEC.length + '</span>';
    r.setAttribute('aria-label', SEC.length + ' öğe seçili; ne yapılacağını seçmek için çarkı aç');
    const rw = r.offsetWidth || 44, rh = r.offsetHeight || 30;
    let x = B.right + 6, y = B.top - rh - 6;
    if (y < 6) y = Math.min(innerHeight - rh - 6, B.bottom + 6);
    if (x + rw > innerWidth - 6) x = Math.max(6, B.left - rw - 6);
    Object.assign(r.style, { left: Math.max(6, x) + 'px', top: Math.max(6, y) + 'px' });
  }
  const cizSonra = () => { if (!kare) kare = requestAnimationFrame(ciz); };
  function duyur() { cizSonra(); safe(() => d.dispatchEvent(new CustomEvent('abcsecim', { detail: { n: SEC.length, liste: liste() } }))); }
  function sec(o, ekle) {
    if (!o) { if (!ekle) temizle(); return null; }
    const z = Object.assign({}, o, { sx: scrollX, sy: scrollY });
    const i = SEC.findIndex((q) => q.id === o.id);
    if (ekle) { if (i >= 0) SEC.splice(i, 1); else SEC.push(z); }
    else SEC = [z];
    duyur(); return z;
  }
  function secNokta(x, y, ekle) { const h = isabet(x, y)[0] || null; sec(h, ekle); return h; }
  function temizle() { if (!SEC.length) return; SEC = []; duyur(); }
  const liste = () => SEC.map((o) => ({ kaynak: o.kaynak, id: o.id, t: o.t, i: o.i, kutu: guncelKutu(o) }));
  addEventListener('scroll', () => { if (SEC.length || CER) cizSonra(); }, { capture: true, passive: true });
  addEventListener('resize', () => { if (SEC.length) cizSonra(); }, { passive: true });

  // ── SEÇİM KİPİ ───────────────────────────────────────────────────────────
  let KIP = false, BAS = null;
  const sinifAyarla = () => d.documentElement.classList.toggle('abc-seckip', KIP);
  function ac() {
    if (KIP) return true;
    safe(() => C.cizKip(false));
    KIP = true; sinifAyarla();
    const T = turler();
    C.ipucu(T.cizgi ? 'Seçim: işarete dokun ya da çevresine çerçeve çiz · Esc çıkar' : 'Seçim: vurgu, formül, şekil ve notlar seçilir (çizgiler yakında) · Esc çıkar', 2600);
    safe(() => d.dispatchEvent(new CustomEvent('abcseckip', { detail: { acik: true } })));
    return true;
  }
  function kapat() {
    if (!KIP) return;
    KIP = false; BAS = null; sinifAyarla(); cerceveKaldir();
    safe(() => d.dispatchEvent(new CustomEvent('abcseckip', { detail: { acik: false } })));
  }
  const arayuz = (t) => !!(t && t.closest && t.closest('[data-ab-cark], .abi-ui, .ab-balon, .ab-pencere, .ab-menu, .abv-ui:not(.abv-pin), .abv-p, .abm, .abe, input, textarea, select, [contenteditable="true"], [contenteditable=""]'));
  function cerceveKaldir() { if (CER) { CER.remove(); CER = null; } }
  function cerceveCiz(a, b) {
    katKur();
    if (!CER) { CER = d.createElement('div'); CER.className = 'abc-sec-cerceve'; KAT.appendChild(CER); }
    const l = Math.min(a.x, b.x), t = Math.min(a.y, b.y);
    Object.assign(CER.style, { left: l + 'px', top: t + 'px', width: Math.abs(b.x - a.x) + 'px', height: Math.abs(b.y - a.y) + 'px' });
  }
  function kBas(e) {
    if (!KIP || BAS) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (safe(() => C.acik(), false)) return;
    if (arayuz(e.target)) return;
    // kalem ucu: kalem.js seçim kipini tanıyana dek (K2-k) kalem kendi işini sürdürür
    if (e.pointerType === 'pen' && !(K() && K().secKipTanir)) return;
    BAS = { pid: e.pointerId, tur: e.pointerType, x: e.clientX, y: e.clientY, ekle: e.shiftKey || e.ctrlKey || e.metaKey, cer: false, t0: performance.now(), zm: 0 };
    if (e.pointerType !== 'touch') { e.preventDefault(); }
    else BAS.zm = setTimeout(() => { if (BAS && !BAS.gezdi) { BAS.cerHazir = true; safe(() => navigator.vibrate && navigator.vibrate(8)); } }, 300);
  }
  function kHareket(e) {
    if (!BAS || e.pointerId !== BAS.pid) return;
    const dx = e.clientX - BAS.x, dy = e.clientY - BAS.y, uz = Math.hypot(dx, dy);
    if (BAS.tur === 'touch' && !BAS.cerHazir) { if (uz > 10) { BAS.gezdi = true; clearTimeout(BAS.zm); } return; } // yalın parmak sürüklemesi: sayfa gezinir
    if (!BAS.cer && uz < 6) return;
    BAS.cer = true; e.preventDefault();
    cerceveCiz({ x: BAS.x, y: BAS.y }, { x: e.clientX, y: e.clientY });
  }
  function kBirak(e) {
    if (!BAS || e.pointerId !== BAS.pid) return;
    const B = BAS; BAS = null; clearTimeout(B.zm);
    if (B.gezdi) return;
    if (B.cer) {
      const r = { left: Math.min(B.x, e.clientX), top: Math.min(B.y, e.clientY), right: Math.max(B.x, e.clientX), bottom: Math.max(B.y, e.clientY) };
      cerceveKaldir();
      const L = kutuIcinde(r);
      if (!B.ekle) SEC = [];
      for (const o of L) if (!SEC.some((q) => q.id === o.id)) SEC.push(Object.assign({}, o, { sx: scrollX, sy: scrollY }));
      duyur(); tikYut(); e.preventDefault(); return;
    }
    const h = isabet(e.clientX, e.clientY)[0] || null;
    if (h) { sec(h, B.ekle); tikYut(); e.preventDefault(); }
    else if (!B.ekle) temizle();
  }
  function kIptal(e) { if (BAS && e.pointerId === BAS.pid) { clearTimeout(BAS.zm); BAS = null; cerceveKaldir(); } }
  let yutT = 0;
  const tikYut = () => { yutT = performance.now(); };
  addEventListener('pointerdown', kBas, true);
  addEventListener('pointermove', kHareket, { capture: true, passive: false });
  addEventListener('pointerup', kBirak, true);
  addEventListener('pointercancel', kIptal, true);
  addEventListener('click', (e) => { if (yutT && performance.now() - yutT < 450) { e.preventDefault(); e.stopPropagation(); yutT = 0; } }, true);
  // parmakla bekle-sürükle sırasında sayfa gezinmesin
  addEventListener('touchmove', (e) => { if (BAS && BAS.cerHazir) e.preventDefault(); }, { capture: true, passive: false });
  addEventListener('keydown', (e) => {
    if (safe(() => C.acik(), false)) return;
    const t = e.target; if (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) return;
    if (e.key === 'Escape' && (SEC.length || KIP)) { if (SEC.length) temizle(); else kapat(); e.preventDefault(); e.stopPropagation(); return; }
    if ((e.key === 'Delete' || e.key === 'Backspace') && SEC.length && KIP) { e.preventDefault(); e.stopPropagation(); silEylem(); }
  }, true);

  // ── EYLEMLER (bağlamsal çark) ───────────────────────────────────────────────────
  const vSecili = () => SEC.filter((o) => o.kaynak === 'v');
  const kSecili = () => SEC.filter((o) => o.kaynak === 'k');
  function renkUygun() { const v = V(), k = K(); return (vSecili().length && fn(v, 'renkVer')) || (kSecili().length && fn(k, 'renkVer')); }
  function renkEylem(i) {
    const v = V(), k = K(); let n = 0;
    for (const o of vSecili()) if (fn(v, 'renkVer')) { safe(() => v.renkVer(o.id, i)); n++; }
    for (const o of kSecili()) if (fn(k, 'renkVer')) { safe(() => k.renkVer(o.i, i)); n++; }
    cizSonra(); return n > 0;
  }
  function gitEylem() {
    if (SEC.length !== 1) return false;
    const o = SEC[0], v = V();
    if (o.kaynak === 'v' && fn(v, 'git')) { safe(() => v.git(o.id)); return true; }
    const q = guncelKutu(o); if (q) { safe(() => scrollBy({ top: q.top - innerHeight / 3, behavior: 'smooth' })); return true; }
    return false;
  }
  function metinAl(o) {
    const x = vBul(o.id); if (!x) return '';
    return tek((x.q && x.q[1]) || x.m || x.y || '');
  }
  function kopyalaEylem() {
    const m = vSecili().map(metinAl).filter(Boolean).join('\n');
    if (!m) { C.ipucu('Kopyalanacak yazı yok'); return false; }
    const bitti = () => C.ipucu('Kopyalandı');
    const yedek = () => { const t = d.createElement('textarea'); t.value = m; t.setAttribute('data-ab-cark', ''); Object.assign(t.style, { position: 'fixed', left: '-9999px' }); d.body.appendChild(t); t.select(); safe(() => d.execCommand('copy')); t.remove(); bitti(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(bitti, yedek); else yedek();
    return true;
  }
  const isaretVar = () => { const v = V(), k = K(); return { v: fn(v, 'isaretle'), k: fn(k, 'isaretle') }; };
  function silUygun() {
    const I = isaretVar(), v = V();
    if (!SEC.length) return false;
    if (kSecili().length && !I.k) return false;
    if (vSecili().length && !I.v && !(fn(v, 'sil') && vSecili().length === 1)) return false; // K2 öncesi: tek seçimde vurgunun kendi silmesi
    return true;
  }
  function silEylem() {
    if (!silUygun()) { C.ipucu(SEC.length > 1 ? 'Çoklu silme yakında; şimdilik tek tek sil' : 'Bu öğe için silme yakında'); return false; }
    const I = isaretVar(), v = V(), k = K();
    const geri = [];
    for (const o of vSecili()) {
      if (I.v) { safe(() => v.isaretle(o.id)); geri.push(() => v.isaretKaldir && v.isaretKaldir(o.id)); }
      else safe(() => v.sil(o.id)); // kendi «Silindi · Geri al» ipucunu gösterir
    }
    for (const o of kSecili()) { safe(() => k.isaretle(o.i)); geri.push(() => k.isaretKaldir && k.isaretKaldir(o.i)); }
    const n = SEC.length; SEC = []; duyur();
    if (geri.length) geriIpucu(n + (n > 1 ? ' öğe' : ' öğe') + ' silindi', () => geri.forEach((g) => safe(g)));
    return true;
  }
  // «Silindi · Geri al» (cark ipucu düğmesiz; kendi küçük şeridimiz)
  let GI = null;
  function geriIpucu(m, f) {
    if (GI) GI.remove();
    GI = d.createElement('div'); GI.className = 'abc-sec-geri abi-ui'; GI.setAttribute('data-ab-cark', ''); GI.setAttribute('role', 'status');
    Object.assign(GI.style, { position: 'fixed', left: '50%', bottom: '24px', transform: 'translateX(-50%)', zIndex: 2147483001, display: 'flex', gap: '12px', alignItems: 'center', padding: '10px 14px', borderRadius: '10px', background: '#111827', color: '#fff', font: '500 14px/1.3 "IBM Plex Sans",system-ui,sans-serif', boxShadow: '0 8px 24px rgba(15,23,42,.3)' });
    const s = d.createElement('span'); s.textContent = m;
    const b = d.createElement('button'); b.type = 'button'; b.textContent = 'Geri al';
    Object.assign(b.style, { border: '0', background: 'transparent', color: '#93c5fd', font: 'inherit', fontWeight: '700', cursor: 'pointer', padding: '4px 6px' });
    const el = GI;
    b.addEventListener('click', () => { safe(f); el.remove(); C.ipucu('Geri alındı'); });
    GI.append(s, b); d.body.appendChild(GI);
    setTimeout(() => { if (el.isConnected) el.remove(); }, 6000);
  }
  const katVar = () => fn(V(), 'katVer');
  function katEylem(ad) {
    const v = V(); let n = 0;
    for (const o of vSecili()) { safe(() => v.katVer(o.id, ad)); n++; }
    if (n) C.ipucu('Notlarım → ' + ad);
    return n > 0;
  }

  const E = (id, t) => C.eylem(id, Object.assign({ grup: 'secim' }, t));
  E('secim', {
    ad: 'Seçim', simge: 'i:secim', grup: 'isaret', tur: 'arac',
    uygun: () => true,
    calistir: () => { if (KIP) kapat(); else ac(); return true; },
  });
  E('sec-git', { ad: 'Yerine git', simge: 'i:ileri', uygun: () => SEC.length === 1, yokIpucu: 'Tek öğe seç', calistir: gitEylem });
  E('sec-kopyala', { ad: 'Kopyala', simge: 'i:notlarim', uygun: () => vSecili().length > 0, yokIpucu: 'Kopyalanacak yazı yok', calistir: kopyalaEylem });
  E('sec-sil', { ad: 'Sil', simge: 'i:silgi', tehlikeli: true, uygun: silUygun, yokIpucu: 'Bu seçim için silme yakında', calistir: silEylem });
  E('sec-temizle', { ad: 'Seçimi bırak', simge: 'i:geri', uygun: () => SEC.length > 0, calistir: () => { temizle(); return true; } });
  E('sec-tasi', { ad: 'Çizim sayfasına taşı', simge: 'i:beyaz', uygun: () => false, yokIpucu: 'Çizgiyi çizim sayfasına taşıma yakında', calistir: () => false });
  E('sec-kat-yeni', { ad: 'Yeni kategori', simge: 'i:arti', uygun: () => katVar() && vSecili().length > 0, yokIpucu: 'Kategori değiştirme yakında', calistir: () => { const a = tek(w.prompt ? w.prompt('Kategori adı') : ''); return a ? katEylem(a) : false; } });
  C.cozucu('sec-renk:', (id) => {
    const i = +id.slice(9); const r = VRENK[i]; if (!r) return null;
    return { ad: r[1], simge: 'r:' + r[0], grup: 'secim', tur: 'eylem', uygun: renkUygun, yokIpucu: 'Bu seçimin rengi değiştirilemiyor', calistir: () => renkEylem(i) };
  });
  C.cozucu('sec-kat:', (id) => {
    const ad = id.slice(8); if (!ad) return null;
    return { ad, simge: 'i:notlarim', grup: 'secim', tur: 'eylem', uygun: () => katVar() && vSecili().length > 0, yokIpucu: 'Kategori değiştirme yakında', calistir: () => katEylem(ad) };
  });

  C.kokUret('baglam:secim', () => {
    const v = V();
    const katlar = (v && fn(v, 'kategoriler') ? safe(() => v.kategoriler(), []) : []).slice(0, 3);
    const katAlt = katlar.map((ad, j) => ({ yuva: ['up', 'left', 'right'][j], eylem: 'sec-kat:' + ad }));
    katAlt.push({ yuva: 'down', eylem: 'sec-kat-yeni' });
    const tur = SEC.length === 1 ? (TUR_AD[SEC[0].t] || 'öğe') : SEC.length + ' öğe';
    return {
      ad: 'Seçim · ' + tur, simge: 'i:secim',
      alt: [
        { yuva: 'up', ad: 'Renk', simge: 'i:renk', alt: VRENK.map((_, i) => ({ yuva: YUVA5[i], eylem: 'sec-renk:' + i })) },
        { yuva: 'right', ad: 'Kategori', simge: 'i:notlarim', alt: katAlt },
        { yuva: 'left', eylem: 'sec-git' },
        { yuva: 'down', ad: 'Daha', simge: 'i:diger', alt: [{ yuva: 'up', eylem: 'sec-kopyala' }, { yuva: 'down', eylem: 'sec-sil' }, { yuva: 'right', eylem: 'sec-tasi' }, { yuva: 'left', eylem: 'sec-temizle' }] },
      ],
    };
  });

  C.secim = { ac, kapat, acik: () => KIP, sec, secNokta, liste, temizle, isabet, kutuIcinde, turler, surum: 's1' };
})();
