/* ortak/kalem.js — ETK7 KALEM HER YERDE (30 Kas 2026): bütün sitede tek kalem (Ders Kitaplığı her görünüm, alt siteler, ayrı pencereler,
   simülasyon / tuval üstü). ara-balon.js boşta tembel yükler (yalnız üst pencere). Akademi uygulamasında kendi kalemi (t9kalem) çalışır:
   araç düğmesindeki «Kalem» onu açar. Ders Kitaplığı / soru çözümü tam ekran okuma kipinin kendi kalemi açıkken bu kalem karışmaz.
   Giriş: araç düğmesi (arama balonunun üstündeki küçük kalem simgesi) · N tuşu (yazı alanı dışı) · window.AbKalem.ac().
   Şerit: Kalem (yeniden dokun: renk) · Fosforlu · Silgi · Geri al (Ctrl+Z) · [eklenen kipler] · «⋯» (bu sayfayı temizle, gizle / göster,
   ayarlar) · Kapat (Esc). Tuşlar şerit açıkken: 1–3 renk, 4 fosforlu, E silgi, N / Esc kapat. Kalem kapalıyken hiçbir etkileşimi engellemez.
   Dokunmatik: tek parmak çizer, iki parmak sayfayı gezdirir / yakınlaştırır; kalem (stylus) görülünce parmak çizmez, sayfayı gezdirir.
   BAĞLAMA: her çizgi, çizgi başladığı yerdeki öğenin en yakın kimlikli atasına (yoksa sabit / yapışkan kabuğa — çekmece, arama paneli —
   ya da ayrı pencereye) göre saklanır; o öğe gezinse / sayfa değişse de yazının üstünde kalır. Rota (#…/…) başına ayrı. Sabit kabukların
   (üst çubuk, çekmece, pencere) altında kalan sayfa çizgileri kırpılır.
   Depo (localStorage, try/catch): abk:<yol> {v:1, o:[{i, a: seçici, h: rota, r: renk, w: kalınlık, f: fosforlu, p: [x,y,…] bağlı yerel]}]} ·
   ab:arac ('0' = araç düğmesi yok) · ab:kalemtus ('0' = N tuşu kapalı) · ab:krenk (son renk); sessionStorage abk:gizli ('1' = çizimler gizli).
   Öbür katmanlara kanca: window.AbKalem = { ac(kip), kapat(), acik(), kip(), kipEkle({id, ad, ik, sira, isle:{bas,tasi,bit,iptal}}),
   menuEkle({id, ad, sec}), capa:{bul, secici, rota, olc, sec}, yerles() }; 'abkalem' olayı {acik, kip}. */
(function () {
  'use strict';
  if (window.AbKalem) return;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  if (!UST) return;
  const d = document, H = d.documentElement, NS = 'http://www.w3.org/2000/svg';
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const okuJ = (k) => { try { return JSON.parse(oku(k) || 'null'); } catch (e) { return null; } };
  const okuS = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const yazS = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* yok */ } };
  const acikMi = (ad) => oku('ab:' + ad) !== '0';
  const azHareket = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az';
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = (v) => Math.round(v * 10) / 10;
  const yeniKimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const yaziAlani = (el) => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  const KENDI = '.abi-ui, .abi-yuzey, .abi-sayfa, .abi-kat';
  const kendi = (n) => !!(n && n.closest && n.closest(KENDI));
  const akademi = () => !!window.__akKomutTus;
  const dkMi = () => !!d.getElementById('cekmece') && !!d.getElementById('ck-ara');
  const digerKalem = () => !!d.querySelector('.t9kalem-yas, .t9kalem-ortu') || H.classList.contains('kalem-acik');
  const yol = () => location.pathname.replace(/index\.html?$/i, '');

  // ---------- bağlama motoru ----------
  function rota(el) {
    let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { /* bozuk */ }
    if (dkMi()) { // Ders Kitaplığı: ana akış = kitap/soru (adım çapası a3 / o2 / yol yok sayılır), çekmece = kitap/k/görünüm (hangi sorunun üstünde açıldığından bağımsız)
      const [on, k] = h.split('/k/'), P = on.split('/'), kid = P[0];
      if (el && el.closest && el.closest('#cekmece')) return `${kid}/k/${k || ''}`;
      if (['kavram', 'atlas', 'bol', 'akis'].includes(P[1])) return on;
      const sid = P[1] || oku('dk:son:' + kid) || '';
      return kid + (sid ? '/' + sid : '');
    }
    if (!h.includes('/')) return ''; // düz çapa (#bolum) sayfa içi atlama: çizgiler kalır
    return h;
  }
  const kimlikIyi = (id) => !!id && id.length < 64 && !/^(:|radix-|react-|headlessui-|mui-)/.test(id) && !/[0-9a-f]{10,}/i.test(id);
  const tekMi = (D, s) => { try { return D.querySelectorAll(s).length === 1; } catch (e) { return false; } };
  function secici(el) {
    if (!el) return 'body';
    const D = el.ownerDocument;
    if (el === D.body || el === D.documentElement) return 'body';
    const pn = el.closest && el.closest('.abp');
    const parca = [];
    for (let x = el; x && x !== D.body && x !== D.documentElement; x = x.parentElement) {
      if (pn && x === pn) { parca.unshift(`.abp[data-abp="${CSS.escape(pn.dataset.abp || '')}"]`); return parca.join(' > '); }
      if (!pn && x.id && kimlikIyi(x.id) && tekMi(D, '#' + CSS.escape(x.id))) { parca.unshift('#' + CSS.escape(x.id)); return parca.join(' > '); }
      const s = !pn && x.classList && x.classList[0];
      if (s && /^[a-z][\w-]*$/i.test(s) && tekMi(D, '.' + CSS.escape(s))) { parca.unshift('.' + CSS.escape(s)); return parca.join(' > '); }
      const p = x.parentElement; if (!p) break;
      parca.unshift(`:nth-child(${Array.prototype.indexOf.call(p.children, x) + 1})`);
    }
    parca.unshift('body'); return parca.join(' > ');
  }
  const bulSec = (s) => { if (s === 'body') return d.body; try { return d.querySelector(s); } catch (e) { return null; } };
  const konumu = (x) => getComputedStyle(x).position;
  function capaBul(el) {
    let x = el && (el.nodeType === 1 ? el : el.parentElement);
    if (!x) return d.body;
    const pn = x.closest('.abp'); if (pn) return pn.querySelector(':scope > .abp-ic') || pn;
    for (; x && x !== d.body && x !== H; x = x.parentElement) {
      if (x.id && kimlikIyi(x.id)) return x;
      const p = konumu(x); if (p === 'fixed' || p === 'sticky') return x;
    }
    return d.body;
  }
  let KONAK = new WeakMap(), KIRP = new WeakMap();
  function konakBul(a) {
    if (KONAK.has(a)) return KONAK.get(a);
    let k = null;
    for (let x = a; x && x !== d.body && x !== H; x = x.parentElement) { const p = konumu(x); if (p === 'fixed' || p === 'sticky') { k = x; break; } }
    KONAK.set(a, k); return k;
  }
  const tasarMi = (x) => { const s = getComputedStyle(x); return /(auto|scroll|hidden|clip)/.test(s.overflowX + ' ' + s.overflowY); };
  // kırpan kutu: yalnız GERÇEKTEN gezinen kutu (içerik onun dışına kayabilir); gezinmeyen overflow:hidden sarmalayıcılar kırpmaz
  const gezenMi = (x) => { const s = getComputedStyle(x); return (/(auto|scroll)/.test(s.overflowY) && x.scrollHeight > x.clientHeight + 1) || (/(auto|scroll)/.test(s.overflowX) && x.scrollWidth > x.clientWidth + 1); };
  function kirpBul(a, k) {
    if (KIRP.has(a)) return KIRP.get(a);
    let c = null;
    for (let x = a; x && x !== k && x !== d.body && x !== H; x = x.parentElement) if (gezenMi(x)) { c = x; break; }
    KIRP.set(a, c); return c;
  }
  const gezerMi = (a) => (a.scrollHeight > a.clientHeight + 1 || a.scrollWidth > a.clientWidth + 1) && tasarMi(a);
  // bağlantı noktasının (içerik başlangıcının) ekran koordinatı; öğenin kendisi gezinen kutuysa gezinme payı düşülür
  function olc(a) {
    const k = konakBul(a);
    if (a === d.body) { const se = d.scrollingElement || H; return { k, x: -se.scrollLeft, y: -se.scrollTop, c: null }; }
    const r = a.getBoundingClientRect(), g = gezerMi(a);
    return { k, x: r.left + a.clientLeft - (g ? a.scrollLeft : 0), y: r.top + a.clientTop - (g ? a.scrollTop : 0), c: kirpBul(a, k) };
  }
  const altindaki = (x, y) => { for (const n of d.elementsFromPoint(x, y)) { if (n === H || n === d.body || kendi(n)) continue; return n; } return d.body; };

  // ---------- katmanlar: sayfa (sabit, sabit kabukların altında kırpılır) + her sabit / yapışkan kabuğun kendi katmanı ----------
  const KAT = new Map(); let kSira = 0;
  function katman(k) {
    let K = KAT.get(k || 0);
    if (K && K.svg.isConnected && K.svg.parentNode === (k || d.body)) return K;
    const svg = d.createElementNS(NS, 'svg'); svg.setAttribute('class', k ? 'abi-kat' : 'abi-sayfa'); svg.setAttribute('aria-hidden', 'true');
    const defs = d.createElementNS(NS, 'defs'); svg.appendChild(defs);
    (k || d.body).appendChild(svg);
    K = { svg, defs, kr: new Map() }; KAT.set(k || 0, K); return K;
  }
  function kirpId(K, c, ko, tur) {
    let e = K.kr.get(c);
    if (!e || !e.cp.isConnected) { const cp = d.createElementNS(NS, 'clipPath'), r = d.createElementNS(NS, 'rect'); cp.id = 'abi-k' + (++kSira); cp.appendChild(r); K.defs.appendChild(cp); e = { cp, r, tur: -1 }; K.kr.set(c, e); }
    if (e.tur !== tur) { e.tur = tur; const b = c.getBoundingClientRect(); e.r.setAttribute('x', r1(b.left + c.clientLeft - ko.x)); e.r.setAttribute('y', r1(b.top + c.clientTop - ko.y)); e.r.setAttribute('width', Math.max(0, c.clientWidth)); e.r.setAttribute('height', Math.max(0, c.clientHeight)); }
    return e.cp.id;
  }
  let ORTU = [], ortuT = 0, ortuKirli = true;
  function ortuTara() {
    const L = [], yig = [...d.body.children];
    while (yig.length) {
      const n = yig.pop();
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|LINK|META|TEMPLATE|NOSCRIPT|BR)$/i.test(n.tagName) || n instanceof SVGElement || kendi(n)) continue;
      const s = getComputedStyle(n);
      if (s.display === 'none') continue;
      if (s.position === 'fixed') { if (!n.matches('.ab-balon, .ab-ipucu, .ab-kulak')) L.push({ n, y: false, ust: parseFloat(s.top) }); continue; } // yalnız sabit örtüler (çekmece, pencere, sabit üst çubuk); yapışkan kenar sütunu içeriği örtmez
      for (let i = 0; i < n.children.length; i++) yig.push(n.children[i]);
    }
    ORTU = L; ortuT = Date.now(); ortuKirli = false;
  }
  function ortuYol() {
    if (ortuKirli && Date.now() - ortuT > 1200) ortuTara();
    const W = innerWidth, Y = innerHeight; let p = `M0 0H${W}V${Y}H0Z`, n = 0;
    for (const o of ORTU) {
      if (!o.n.isConnected) { ortuKirli = true; continue; }
      const r = o.n.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || r.right <= 0 || r.bottom <= 0 || r.left >= W || r.top >= Y) continue;
      if (o.y && !(Number.isFinite(o.ust) ? r.top <= o.ust + 1.5 : r.bottom >= Y - 1.5)) continue; // yapışkan ama henüz yapışmamış: içerik gibi
      const s = getComputedStyle(o.n); if (s.visibility === 'hidden' || +s.opacity < 0.05) continue;
      if (r.width * r.height > W * Y * 0.92 && s.pointerEvents === 'none') continue;
      p += `M${r1(r.left)} ${r1(r.top)}h${r1(r.width)}v${r1(r.height)}h${r1(-r.width)}Z`; n++;
    }
    return n ? `path(evenodd, "${p}")` : 'none';
  }
  const OGE = new Map(); let planli = 0, tur = 0;
  const plan = () => { if (!planli) planli = requestAnimationFrame(yerles); };
  function yerles() {
    planli = 0; tur++;
    const S0 = KAT.get(0);
    if (!OGE.size) { if (S0) S0.svg.style.clipPath = 'none'; return; }
    const S = new Map(), M = new Map(), KO = new Map(); let sayfa = false;
    const kok = (K) => { let o = KO.get(K); if (!o) { const r = K.svg.getBoundingClientRect(); o = { x: r.left, y: r.top }; KO.set(K, o); } return o; };
    for (const it of OGE.values()) {
      const o = it.o;
      let a = S.get(o.a); if (a === undefined) { a = bulSec(o.a); S.set(o.a, a); }
      if (!a || (o.h || '') !== rota(a) || !a.getClientRects().length) { if (it.g.style.display !== 'none') it.g.style.display = 'none'; it.t = null; continue; }
      let m = M.get(a); if (!m) { m = olc(a); M.set(a, m); }
      const K = katman(m.k), ko = kok(K);
      if (it.g.parentNode !== K.svg) K.svg.appendChild(it.g);
      if (it.g.style.display) it.g.style.display = '';
      if (!m.k) sayfa = true;
      const cid = m.c ? kirpId(K, m.c, ko, tur) : '';
      const ca = cid ? `url(#${cid})` : '';
      if ((it.g.getAttribute('clip-path') || '') !== ca) { if (ca) it.g.setAttribute('clip-path', ca); else it.g.removeAttribute('clip-path'); }
      it.yerles(m, ko);
    }
    const P = KAT.get(0);
    if (P) { const cp = sayfa ? ortuYol() : 'none'; if (P.svg.style.clipPath !== cp) P.svg.style.clipPath = cp; }
  }
  let mo = null, moZ = 0, aralik = 0;
  function gozle() {
    if (mo || !OGE.size) return;
    mo = new MutationObserver(() => { clearTimeout(moZ); moZ = setTimeout(() => { ortuKirli = true; plan(); }, 160); });
    mo.observe(d.body, { childList: true, subtree: true });
    aralik = setInterval(() => { if (OGE.size && !d.hidden) plan(); }, 1000); // canlandırma / yerleşim kaymaları
  }
  addEventListener('scroll', () => { if (OGE.size) plan(); }, { capture: true, passive: true });
  addEventListener('resize', () => { KONAK = new WeakMap(); KIRP = new WeakMap(); ortuKirli = true; ortuT = 0; plan(); }, { passive: true });
  addEventListener('hashchange', () => { KONAK = new WeakMap(); KIRP = new WeakMap(); ortuKirli = true; plan(); });
  addEventListener('popstate', () => plan());
  d.addEventListener('abpencere', () => { ortuKirli = true; ortuT = 0; setTimeout(plan, 30); });
  addEventListener('pointermove', () => { if (OGE.size && H.classList.contains('abp-surukle')) plan(); }, { capture: true, passive: true });

  // ---------- kalem deposu ----------
  const KR = [['#111827', 'Siyah'], ['#1d4ed8', 'Mavi'], ['#dc2626', 'Kırmızı']];
  const FOSFOR = '#facc15';
  const KL = { acik: false, kip: 'kalem', renk: sinir(+(oku('ab:krenk') || 0) || 0, 0, 2), geri: [], yz: null, islak: null, sr: null, s: null, stylus: false };
  let DEPO = { v: 1, o: [] };
  const anahtar = () => 'abk:' + yol();
  function yolD(p) {
    if (p.length < 4) return `M${p[0]} ${p[1]}h0.01`;
    let s = `M${p[0]} ${p[1]}`;
    for (let i = 2; i < p.length - 2; i += 2) s += `Q${p[i]} ${p[i + 1]} ${r1((p[i] + p[i + 2]) / 2)} ${r1((p[i + 1] + p[i + 3]) / 2)}`;
    return s + `L${p[p.length - 2]} ${p[p.length - 1]}`;
  }
  function ogeKur(o) {
    const g = d.createElementNS(NS, 'g'), ic = d.createElementNS(NS, 'g'), p = d.createElementNS(NS, 'path');
    p.setAttribute('d', yolD(o.p)); p.setAttribute('stroke', o.r); p.setAttribute('stroke-width', o.w);
    if (o.f) { p.setAttribute('class', 'abi-f'); p.setAttribute('stroke-opacity', '0.42'); }
    ic.appendChild(p); g.appendChild(ic); g.setAttribute('class', 'abi-o');
    const it = { tur: 'k', o, g, ic, t: null, yerles(m, ko) { ic.setAttribute('transform', `translate(${r1(m.x - ko.x)} ${r1(m.y - ko.y)})`); it.t = [m.x, m.y]; } };
    OGE.set(o.i, it); return it;
  }
  function yukle() {
    const v = okuJ(anahtar());
    DEPO = v && Array.isArray(v.o) ? v : { v: 1, o: [] };
    DEPO.o.forEach(ogeKur);
    if (DEPO.o.length) { gozle(); plan(); }
  }
  function sakla() {
    let j = JSON.stringify(DEPO);
    while (j.length > 600000 && DEPO.o.length > 1) { const x = DEPO.o.shift(); const it = OGE.get(x.i); if (it) { it.g.remove(); OGE.delete(x.i); } j = JSON.stringify(DEPO); }
    if (!yaz(anahtar(), DEPO.o.length ? j : null) && DEPO.o.length) ipucu('Tarayıcı depolaması dolu ya da kapalı: çizim yalnız bu açılışta kalır.');
  }
  function cizgiEkle(P, f) {
    if (P.length === 2) P.push(P[0] + 0.1, P[1] + 0.1);
    // bağlanacak öğe: çizginin ortası (kenardan başlayıp içeriğe uzanan çizgi içeriğe bağlanır); ortada bir şey yoksa ilk nokta
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let j = 0; j < P.length; j += 2) { x0 = Math.min(x0, P[j]); x1 = Math.max(x1, P[j]); y0 = Math.min(y0, P[j + 1]); y1 = Math.max(y1, P[j + 1]); }
    let el = altindaki((x0 + x1) / 2, (y0 + y1) / 2); if (!el || el === d.body) el = altindaki(P[0], P[1]);
    const a = capaBul(el), m = olc(a);
    const o = { i: yeniKimlik(), a: secici(a), h: rota(a), r: f ? FOSFOR : KR[KL.renk][0], w: f ? 16 : 2.6, p: P.map((v, j) => r1(v - (j % 2 ? m.y : m.x))) };
    if (f) o.f = 1;
    DEPO.o.push(o); ogeKur(o); sakla(); KL.geri.push({ t: 'ek', o }); gozle(); plan();
  }
  function ogeSil(o, geriye) {
    const i = DEPO.o.indexOf(o); if (i >= 0) DEPO.o.splice(i, 1);
    const it = OGE.get(o.i); if (it) { it.g.remove(); OGE.delete(o.i); }
    if (geriye) KL.geri.push({ t: 'sil', o });
  }
  function geriAl() {
    const a = KL.geri.pop(); if (!a) { ipucu('Geri alınacak çizim yok.'); return; }
    if (a.t === 'ek') ogeSil(a.o, false);
    else if (a.t === 'sil') { DEPO.o.push(a.o); ogeKur(a.o); }
    else if (a.t === 'temiz') a.L.forEach((o) => { DEPO.o.push(o); ogeKur(o); });
    sakla(); gozle(); plan();
  }
  function temizle() {
    const L = [...OGE.values()].filter((it) => it.tur === 'k' && it.t).map((it) => it.o);
    if (!L.length) { ipucu('Bu görünümde çizim yok.'); return; }
    L.forEach((o) => ogeSil(o, false)); KL.geri.push({ t: 'temiz', L }); sakla(); plan();
    ipucu(`${L.length} çizim temizlendi.`, 'Geri al', geriAl);
  }
  const uzak = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; const t = L ? sinir(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  function silAt(x, y) {
    let n = 0;
    for (const it of [...OGE.values()]) {
      if (it.tur !== 'k' || !it.t) continue;
      const o = it.o, lx = x - it.t[0], ly = y - it.t[1], esik = Math.max(10, o.w / 2 + 5), p = o.p;
      for (let j = 0; j + 1 < p.length; j += 2) {
        const bx = j + 3 < p.length ? p[j + 2] : p[j], by = j + 3 < p.length ? p[j + 3] : p[j + 1];
        if (uzak(lx, ly, p[j], p[j + 1], bx, by) <= esik) { ogeSil(o, true); n++; break; }
      }
    }
    if (n) { sakla(); plan(); }
  }

  // ---------- çizim yüzeyi (kalem açıkken) ----------
  const DIS = new Map(); // dışarıdan eklenen kipler (vurgu, not …)
  const aktif = new Map();
  const olaylar = (e) => { const c = e.getCoalescedEvents ? e.getCoalescedEvents() : null; return c && c.length ? c : [e]; };
  function gezerAlt(x, y) {
    for (let n = altindaki(x, y); n && n !== d.body && n !== H; n = n.parentElement) { const s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return n; }
    return d.scrollingElement || H;
  }
  function yuzeyKur() {
    if (KL.yz) return;
    const yz = d.createElement('div'); yz.className = 'abi-yuzey'; yz.setAttribute('aria-hidden', 'true');
    yz.innerHTML = '<svg><path class="abi-islak"/></svg>';
    d.body.appendChild(yz); KL.yz = yz; KL.islak = yz.querySelector('path');
    yz.addEventListener('pointerdown', yzBas); yz.addEventListener('pointermove', yzTasi);
    yz.addEventListener('pointerup', yzBit); yz.addEventListener('pointercancel', yzIptal);
    yz.addEventListener('lostpointercapture', (e) => { if (KL.s && KL.s.id === e.pointerId && !KL.s.bitti) yzBit(e); });
    yz.addEventListener('contextmenu', (e) => e.preventDefault());
    yz.addEventListener('wheel', (e) => { // tekerlek alttaki gezinen kutuyu gezdirir
      if (e.ctrlKey) return; e.preventDefault();
      const g = gezerAlt(e.clientX, e.clientY), k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1;
      g.scrollBy({ left: e.deltaX * k, top: e.deltaY * k, behavior: 'auto' });
    }, { passive: false });
  }
  function islakYaz() {
    const s = KL.s; if (!s || !s.p) return;
    const k = s.kip, p = KL.islak, dis = DIS.get(k);
    const renk = k === 'fosfor' ? FOSFOR : dis ? (dis.renk || '#facc15') : KR[KL.renk][0];
    p.setAttribute('stroke', renk); p.setAttribute('stroke-width', k === 'fosfor' ? 16 : dis ? (dis.kalin || 16) : 2.6);
    p.setAttribute('stroke-opacity', k === 'kalem' ? '1' : '0.42');
    p.setAttribute('d', yolD(s.p.map(r1)));
  }
  function yzBas(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    aktif.set(e.pointerId, 1);
    if (e.pointerType === 'pen') KL.stylus = true;
    if (aktif.size > 1) { cizgiIptal(); return; } // iki parmak: tarayıcı gezdirir / yakınlaştırır (touch-action: pinch-zoom)
    if (e.pointerType === 'touch' && KL.stylus) { KL.s = { gez: true, id: e.pointerId, x: e.clientX, y: e.clientY, g: gezerAlt(e.clientX, e.clientY) }; return; }
    try { KL.yz.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
    e.preventDefault();
    const kip = KL.kip, dis = DIS.get(kip);
    if (kip === 'silgi') { KL.s = { silgi: true, id: e.pointerId }; silAt(e.clientX, e.clientY); return; }
    KL.s = { id: e.pointerId, kip, p: [e.clientX, e.clientY], x0: e.clientX, y0: e.clientY };
    if (dis && dis.isle && dis.isle.bas) { try { dis.isle.bas(e, KL.s); } catch (x) { /* kip hatası çizimi durdurmasın */ } }
    if (!dis || dis.iz !== false) islakYaz();
  }
  function yzTasi(e) {
    const s = KL.s; if (!s || e.pointerId !== s.id) return;
    if (s.gez) { const dx = e.clientX - s.x, dy = e.clientY - s.y; s.x = e.clientX; s.y = e.clientY; s.g.scrollBy(-dx, -dy); return; }
    if (s.silgi) { for (const c of olaylar(e)) silAt(c.clientX, c.clientY); return; }
    for (const c of olaylar(e)) { const n = s.p.length; if (Math.abs(c.clientX - s.p[n - 2]) + Math.abs(c.clientY - s.p[n - 1]) < 0.8) continue; s.p.push(c.clientX, c.clientY); }
    const dis = DIS.get(s.kip); if (dis && dis.isle && dis.isle.tasi) { try { dis.isle.tasi(e, s); } catch (x) { /* yok */ } }
    if (!dis || dis.iz !== false) islakYaz();
  }
  function yzBit(e) {
    aktif.delete(e.pointerId);
    const s = KL.s; if (!s || e.pointerId !== s.id) return;
    KL.s = null; s.bitti = true;
    if (s.gez || s.silgi) return;
    KL.islak.setAttribute('d', '');
    const dis = DIS.get(s.kip);
    if (dis) { if (dis.isle && dis.isle.bit) { const pe = KL.yz.style.pointerEvents; KL.yz.style.pointerEvents = 'none'; try { dis.isle.bit(e, s); } catch (x) { /* yok */ } finally { KL.yz.style.pointerEvents = pe; } } return; }
    cizgiEkle(s.p.map(r1), s.kip === 'fosfor');
  }
  function yzIptal(e) { aktif.delete(e.pointerId); if (KL.s && KL.s.id === e.pointerId) cizgiIptal(); }
  function cizgiIptal() { const s = KL.s; KL.s = null; if (KL.islak) KL.islak.setAttribute('d', ''); const dis = s && DIS.get(s.kip); if (dis && dis.isle && dis.isle.iptal) { try { dis.isle.iptal(s); } catch (x) { /* yok */ } } }

  // ---------- şerit + araç düğmesi ----------
  const S = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IK = {
    kalem: S('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    fosfor: S('<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>'),
    silgi: S('<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>'),
    geri: S('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    daha: S('<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>'),
    x: S('<path d="M6 6l12 12M18 6 6 18"/>'),
  };
  const CSS_ = `
.abi-sayfa{position:fixed;left:0;top:0;width:100vw;height:100vh;overflow:visible;pointer-events:none;z-index:2147481000}
.abi-kat{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:2147483000}
.abi-sayfa path,.abi-kat path,.abi-yuzey path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.abi-f{mix-blend-mode:multiply}
html.abi-gizle .abi-sayfa,html.abi-gizle .abi-kat{visibility:hidden}
.abi-yuzey{position:fixed;inset:0;z-index:2147482004;touch-action:pinch-zoom;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.abi-yuzey[data-k=silgi]{cursor:cell}
.abi-yuzey svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.abi-dug{position:fixed;left:0;top:0;z-index:2147481998;width:40px;height:40px;border-radius:50%;border:1px solid rgba(15,23,42,.16);margin:0;padding:0;display:grid;place-items:center;background:rgba(255,255,255,.95);color:#1d5fd6;box-shadow:0 3px 12px rgba(15,42,92,.2);cursor:pointer;opacity:.88;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.abi-dug:hover,.abi-dug:focus-visible{opacity:1}.abi-dug:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.abi-dug[aria-pressed=true]{background:#1d5fd6;color:#fff;opacity:1}
.abi-dug svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.abi-serit{position:fixed;z-index:2147482006;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;align-items:center;gap:2px;max-width:calc(100vw - 12px);padding:4px 6px;border:1px solid rgba(15,23,42,.14);border-radius:999px;background:rgba(250,251,253,.95);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(15,23,42,.2);color:#111827;font:14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif}
.abi-serit[hidden]{display:none}
.abi-serit button{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0;padding:0;border:1px solid transparent;border-radius:999px;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.abi-serit button:hover{border-color:rgba(15,23,42,.18)}
.abi-serit button:focus-visible{outline:3px solid #f59e0b;outline-offset:1px}
.abi-serit button[aria-pressed=true]{border-color:currentColor;background:rgba(17,24,39,.08)}
.abi-serit i{display:block;width:18px;height:18px;border-radius:50%;background:var(--r);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.abi-serit svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.abi-serit .abi-ay{flex:none;width:1px;height:22px;margin:0 3px;background:rgba(15,23,42,.14)}
@media (max-width:380px){.abi-serit{gap:0;padding:3px 4px}.abi-serit button{width:36px;height:38px}}
.abi-ip{position:fixed;z-index:2147482008;left:50%;bottom:calc(68px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);padding:8px 12px;border-radius:12px;background:rgba(17,24,39,.92);color:#fff;font:14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.abi-ip[hidden]{display:none}
.abi-ip button{margin:0;padding:4px 10px;border:1px solid rgba(255,255,255,.5);border-radius:8px;background:none;color:#fff;font:inherit;cursor:pointer}
.abi-ayar{display:grid;gap:10px;font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
.abi-ayar label{display:flex;gap:10px;align-items:flex-start;cursor:pointer}
.abi-ayar input{width:18px;height:18px;margin:2px 0 0;flex:none}
.abi-ayar small{display:block;color:#5b6472;font-size:13px}`;
  let stilVar = false;
  function stil() { if (stilVar) return; stilVar = true; const s = d.createElement('style'); s.id = 'abi-stil'; s.textContent = CSS_; d.head.appendChild(s); }

  let ipZ = 0, ipEl = null;
  function ipucu(metin, dugAd, dugIs) {
    stil();
    if (!ipEl) { ipEl = d.createElement('div'); ipEl.className = 'abi-ip abi-ui'; ipEl.setAttribute('role', 'status'); d.body.appendChild(ipEl); }
    ipEl.textContent = metin; ipEl.hidden = false;
    if (dugAd) { const b = d.createElement('button'); b.type = 'button'; b.textContent = dugAd; b.addEventListener('click', () => { ipEl.hidden = true; dugIs(); }); ipEl.appendChild(b); }
    clearTimeout(ipZ); ipZ = setTimeout(() => { if (ipEl) ipEl.hidden = true; }, dugAd ? 6000 : 2600);
  }

  let dug = null;
  function dugKur() {
    if (dug || !acikMi('arac')) return;
    stil();
    dug = d.createElement('button'); dug.type = 'button'; dug.className = 'abi-dug abi-ui'; dug.innerHTML = IK.kalem;
    dug.setAttribute('aria-label', 'Kalem ve işaret araçları (N)'); dug.title = 'Kalem ve işaret araçları (N)'; dug.setAttribute('aria-pressed', 'false');
    dug.addEventListener('click', (e) => { e.preventDefault(); if (KL.acik) kapat(); else if (akademi() && !DIS.size) akademiKalem(); else ac(); });
    dug.addEventListener('contextmenu', (e) => e.preventDefault());
    d.body.appendChild(dug); dugYerle();
    const b = d.querySelector('.ab-balon');
    if (b) new MutationObserver(dugYerle).observe(b, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    addEventListener('resize', dugYerle, { passive: true });
  }
  function dugYerle() {
    if (!dug) return;
    const W = d.documentElement.clientWidth || innerWidth, B = 40, b = d.querySelector('.ab-balon');
    let x = W - B - 16, y = Math.round(innerHeight * 0.74) - B - 12;
    if (b && !b.hidden && b.getClientRects().length) {
      const r = b.getBoundingClientRect();
      x = sinir(r.left + (r.width - B) / 2, 6, W - B - 6);
      y = r.top - B - 10; if (y < 60) y = r.bottom + 10;
    }
    dug.style.transform = `translate3d(${Math.round(x)}px,${Math.round(sinir(y, 6, innerHeight - B - 6))}px,0)`;
  }
  function dugYaz() { if (dug) dug.setAttribute('aria-pressed', String(KL.acik)); }

  const ad = (k) => ({ kalem: `Kalem (${KR[KL.renk][1].toLowerCase()}) · yeniden dokun: renk`, fosfor: 'Fosforlu kalem (4)', silgi: 'Silgi (E)', geri: 'Geri al (Ctrl+Z)', daha: 'Diğer', kapat: 'Kapat (Esc)' }[k] || k);
  function seritKur() {
    if (KL.sr) return;
    stil();
    const s = d.createElement('div'); s.className = 'abi-serit abi-ui'; s.setAttribute('role', 'toolbar'); s.setAttribute('aria-label', 'Kalem ve işaret araçları');
    d.body.appendChild(s); KL.sr = s;
    s.addEventListener('click', seritTik);
    s.addEventListener('contextmenu', (e) => e.preventDefault());
    seritYaz();
  }
  function seritYaz() {
    const s = KL.sr; if (!s) return;
    const AK = akademi(), L = [];
    L.push(`<button type="button" data-a="kalem" aria-pressed="false">${AK ? IK.kalem : `<i style="--r:${KR[KL.renk][0]}"></i>`}</button>`);
    if (!AK) L.push(`<button type="button" data-a="fosfor" aria-pressed="false">${IK.fosfor}</button>`, `<button type="button" data-a="silgi" aria-pressed="false">${IK.silgi}</button>`, `<button type="button" data-a="geri">${IK.geri}</button>`);
    const dis = [...DIS.values()].sort((a, b) => (a.sira || 50) - (b.sira || 50));
    if (dis.length) { L.push('<span class="abi-ay" aria-hidden="true"></span>'); dis.forEach((k) => L.push(`<button type="button" data-a="${k.id}" data-dis="1" aria-pressed="false">${k.ik || ''}</button>`)); }
    L.push('<span class="abi-ay" aria-hidden="true"></span>', `<button type="button" data-a="daha" aria-haspopup="menu">${IK.daha}</button>`, `<button type="button" data-a="kapat">${IK.x}</button>`);
    s.innerHTML = L.join('');
    s.querySelectorAll('button[data-a]').forEach((b) => { const k = b.dataset.a, dk = DIS.get(k), t = dk ? dk.ad : AK && k === 'kalem' ? 'Kalem (Akademi kalemi, N)' : ad(k); b.title = t; b.setAttribute('aria-label', t); });
    seritDurum();
  }
  function seritDurum() {
    const s = KL.sr; if (!s) return;
    s.querySelectorAll('button[aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.a === KL.kip)));
    const kb = s.querySelector('[data-a=kalem]'); if (kb && !akademi()) { const i = kb.querySelector('i'); if (i) i.style.setProperty('--r', KR[KL.renk][0]); kb.title = ad('kalem'); kb.setAttribute('aria-label', ad('kalem')); }
  }
  function seritTik(e) {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'kapat') { kapat(); return; }
    if (a === 'geri') { geriAl(); return; }
    if (a === 'daha') { dahaMenu(b, e.detail === 0); return; }
    if (a === 'kalem') {
      if (akademi()) { kapat(); akademiKalem(); return; }
      if (KL.kip === 'kalem') { KL.renk = (KL.renk + 1) % KR.length; yaz('ab:krenk', String(KL.renk)); }
      kipSec('kalem'); return;
    }
    kipSec(a);
  }
  const EK_MENU = [];
  function dahaMenu(btn, klavye) {
    const A = window.__abOrtak;
    const gizli = H.classList.contains('abi-gizle');
    const og = [];
    if (!akademi()) og.push({ id: 'temiz', ad: 'Bu görünümdeki çizimleri temizle', ik: '' }, { id: 'giz', ad: gizli ? 'Çizimleri göster' : 'Çizimleri gizle', ik: '' });
    EK_MENU.forEach((m) => og.push({ id: 'ek:' + m.id, ad: m.ad, ik: m.ik || '' }));
    og.push('-', { id: 'ayar', ad: 'Etkileşim ayarları', ik: '' }, { id: 'kapat', ad: 'Kalemi kapat', ik: (A && A.IK && A.IK.x) || '', kisa: 'Esc' });
    const sec = (id) => {
      if (A) A.menuKapat(false);
      if (id === 'temiz') temizle();
      else if (id === 'giz') { const g = !H.classList.contains('abi-gizle'); H.classList.toggle('abi-gizle', g); yazS('abk:gizli', g ? '1' : null); ipucu(g ? 'Çizimler gizlendi (yerinde duruyor).' : 'Çizimler görünüyor.'); }
      else if (id === 'ayar') ayarAc();
      else if (id === 'kapat') kapat();
      else if (id.startsWith('ek:')) { const m = EK_MENU.find((x) => 'ek:' + x.id === id); if (m) { try { m.sec(); } catch (x) { /* yok */ } } }
    };
    if (A && A.menu) { if (A.menuAcik()) { A.menuKapat(false); return; } A.menu(btn, og, sec, klavye, { ad: 'Kalem seçenekleri' }); return; }
    // ortak menü yoksa: en sık iş
    sec(akademi() ? 'ayar' : 'temiz');
  }
  // ayarlar (Akademi'de Ayarlar → Etkileşim'de de; anahtarlar ab:*)
  const AYARLAR = [
    ['arac', 'Araç düğmesi', 'Arama balonunun üstündeki küçük kalem simgesi'],
    ['kalemtus', 'N tuşu: kalemi aç / kapa', 'Yazı alanı dışında; Akademi uygulamasında kendi kalemi'],
    ['ctrltik', 'Ctrl+tık: bölümü ayrı pencerede aç', 'Simülasyon, şekil, formül, soru, bağ … sayfa içinde ayrı pencere'],
    ['ctrlbosluk', 'Ctrl+Boşluk: yeni arama paneli', 'Ayrı, bağımsız arama penceresi (en çok 3)'],
    ['tamekran', 'Telefonda otomatik tam ekran', 'İlk dokunuşta; çıkarsan o sayfa açıkken zorlanmaz'],
  ];
  const AYAR_EK = [];
  function ayarAc() {
    const ac2 = (AP) => {
      if (!AP) return;
      AP.ac({
        anahtar: 'ab7:ayar', baslik: 'Etkileşim ayarları', w: 440, h: 420,
        ciz: (kap) => {
          const L = AYARLAR.filter(([k]) => (!/^ctrl/.test(k) || window.AbCtrl) && (k !== 'tamekran' || window.__abTamEkran)).concat(AYAR_EK);
          kap.innerHTML = `<div class="abi-ayar">${L.map(([k, b, a]) => `<label><input type="checkbox" data-k="${k}"${acikMi(k) ? ' checked' : ''}><span>${b}<small>${a}</small></span></label>`).join('')}</div>`;
          kap.addEventListener('change', (e) => {
            const i = e.target.closest('input[data-k]'); if (!i) return;
            yaz('ab:' + i.dataset.k, i.checked ? null : '0');
            if (i.dataset.k === 'arac') { if (i.checked) dugKur(); else if (dug) { dug.remove(); dug = null; } }
            d.dispatchEvent(new CustomEvent('abayar', { detail: { k: i.dataset.k, acik: i.checked } }));
          });
          return null;
        },
      });
    };
    if (window.AbPencere) ac2(window.AbPencere);
    else { const s = d.createElement('script'); s.src = new URL('pencere.js?v=7a', BETIK_SRC).href; s.async = true; s.onload = () => ac2(window.AbPencere); d.head.appendChild(s); }
  }
  const BETIK_SRC = (d.currentScript && d.currentScript.src) || location.href;

  function kipSec(k) {
    if (!KL.acik) { ac(k); return; }
    KL.kip = k; yuzeyKur(); KL.yz.dataset.k = k; cizgiIptal(); seritDurum();
    d.dispatchEvent(new CustomEvent('abkalem', { detail: { acik: true, kip: k } }));
  }
  function ac(k) {
    if (digerKalem()) { ipucu('Bu görünümün kendi kalemi açık.'); return; }
    if (akademi() && (!k || k === 'kalem') && !DIS.size) { akademiKalem(); return; }
    if (KL.acik && k) { kipSec(k); return; }
    KL.acik = true; H.classList.add('abi-kalemde');
    seritKur(); KL.sr.hidden = false;
    KL.kip = k || (akademi() ? [...DIS.keys()][0] : 'kalem');
    yuzeyKur(); KL.yz.dataset.k = KL.kip; seritDurum(); dugYaz();
    d.dispatchEvent(new CustomEvent('abkalem', { detail: { acik: true, kip: KL.kip } }));
  }
  function kapat() {
    if (!KL.acik) return;
    cizgiIptal(); KL.acik = false; H.classList.remove('abi-kalemde');
    if (KL.yz) { KL.yz.remove(); KL.yz = null; KL.islak = null; }
    if (KL.sr) KL.sr.hidden = true;
    aktif.clear(); dugYaz();
    const A = window.__abOrtak; if (A && A.menuAcik && A.menuAcik()) A.menuKapat(false);
    d.dispatchEvent(new CustomEvent('abkalem', { detail: { acik: false, kip: KL.kip } }));
  }
  // Akademi uygulamasının kalemi (t9kalem; komut tuşu N)
  function akademiKalem() { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', code: 'KeyN', bubbles: true, cancelable: true })); }

  // ---------- tuşlar ----------
  addEventListener('keydown', (e) => {
    if (!KL.acik || e.isComposing || yaziAlani(d.activeElement)) return;
    const k = e.key, dur = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (k === 'Escape') { const A = window.__abOrtak; if (A && A.menuAcik && A.menuAcik()) return; dur(); kapat(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && /^z$/i.test(k)) { dur(); geriAl(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (akademi()) return;
    if (k === '1' || k === '2' || k === '3') { dur(); KL.renk = +k - 1; yaz('ab:krenk', String(KL.renk)); kipSec('kalem'); }
    else if (k === '4') { dur(); kipSec('fosfor'); }
    else if (/^e$/i.test(k)) { dur(); kipSec('silgi'); }
    else if (/^n$/i.test(k) && !e.shiftKey) { dur(); kapat(); }
  }, true);
  addEventListener('keydown', (e) => { // N: sayfa bu tuşu kendisi kullanmadıysa (kabarma evresi, en son)
    if (KL.acik || e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing) return;
    if (!/^n$/i.test(e.key) || yaziAlani(d.activeElement) || akademi() || !acikMi('kalemtus')) return;
    e.preventDefault(); ac('kalem');
  });

  // ---------- başlangıç ----------
  if (okuS('abk:gizli') === '1') H.classList.add('abi-gizle');
  stil(); yukle(); dugKur();
  window.AbKalem = {
    ac: (k) => ac(k), kapat, acik: () => KL.acik, kip: () => KL.kip, geriAl, temizle, yerles: plan,
    kipEkle(k) { if (!k || !k.id) return; DIS.set(k.id, k); seritYaz(); if (akademi() && dug) dug.title = 'Kalem ve işaret araçları'; },
    menuEkle(m) { if (m && m.id && !EK_MENU.find((x) => x.id === m.id)) EK_MENU.push(m); },
    ayarEkle(a) { if (Array.isArray(a) && a[0] && !AYAR_EK.find((x) => x[0] === a[0]) && !AYARLAR.find((x) => x[0] === a[0])) AYAR_EK.push(a); },
    ayarAc, ipucu,
    capa: { bul: capaBul, secici, rota, olc, sec: bulSec, altindaki },
    _durum: () => ({ acik: KL.acik, kip: KL.kip, n: DEPO.o.length, gorunur: [...OGE.values()].filter((it) => it.t).length, geri: KL.geri.length, dug: !!dug }),
  };
})();
