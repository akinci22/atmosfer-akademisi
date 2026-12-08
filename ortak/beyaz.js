/* ortak/beyaz.js — IST-009 (7 Ara 2026): BEYAZ YÜZEN SAYFA. Kalem şeridindeki «beyaz sayfa» düğmesiyle (AbKalem.beyaz) ilk kez yüklenir.
   · Soruyu kapatmadan yüzen boş sayfa (ortak/pencere.js, anahtar 'ab-beyaz'); ilk açılışta sayfanın sağındaki boş alana yerleşir.
   · Kalem, fosforlu kalem, silgi, renkler, kalınlık, katman ve son kullanılan araç kalem motoruyla (window.AbKalem) ortak.
   · Fare (sol tuş) ve kalem çizer; parmak kaydırır (kalem görülmemiş cihazda ya da «parmak da çizsin» açıkken parmak da çizer).
   · ✂ Kırp: sayfada bölge seç → html2canvas (cdnjs, ilk kırpışta yüklenir) → görsel sayfaya eklenir (⠿ taşı, × kaldır).
   · ◐ Temiz ekran: üst çubuk, gezinti, yan şeritler, yüzen düğmeler ve öbür pencereler saydamlaşır / küçülür / gizlenir; soru + beyaz sayfa + kalem şeridi kalır.
   · 📌 Notlarıma: sayfanın görüntüsü fotoğraflı not olur (window.__abVurgu.not(x, y, foto)).
   · Saklama: çizgiler localStorage ab:beyaz:<yol> (eşitlemeye girer, cevaplar gibi); görseller IndexedDB 'ab-beyaz' (yalnız bu cihaz). */
(() => {
  'use strict';
  if (window.AbBeyaz) return;
  const d = document, H = d.documentElement, NS = 'http://www.w3.org/2000/svg';
  const ME = (d.currentScript && d.currentScript.src) || '';
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const K = () => window.AbKalem || null;
  const ipucu = (m) => { const k = K(); if (k && k.ipucu) k.ipucu(m); };
  const r1 = (v) => Math.round(v * 10) / 10;
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const yol = () => location.pathname.replace(/index\.html?$/i, '') + (location.hash.startsWith('#/') ? location.hash : ''); // #/… rotası (PDF görüntüleyici: dosya başına ayrı)
  const ANAH = () => 'ab:beyaz:' + yol();
  const FOSFOR = '#facc15';
  const renkler = () => (K() && K().renkler ? K().renkler() : ['#111827', '#1d4ed8', '#dc2626']);
  const renkI = () => (K() && K().renk ? K().renk() : sinir(+(oku('ab:krenk') || 0) || 0, 0, 2));
  const katK = () => (K() && K().aktifKat ? K().aktifKat() : 'k1');
  const katG = (i) => !!(K() && K().katGizli && K().katGizli(i || 'k1'));
  // görseller: IndexedDB (localStorage dolmasın)
  const GDB = (() => {
    let p = null;
    const ac = () => p || (p = new Promise((ok, no) => { try { const r = indexedDB.open('ab-beyaz', 1); r.onupgradeneeded = () => r.result.createObjectStore('g'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
    const is = (m, f) => ac().then((db) => new Promise((ok, no) => { const tx = db.transaction('g', m), q = f(tx.objectStore('g')); tx.oncomplete = () => ok(q && q.result); tx.onerror = () => no(tx.error); }));
    return { al: (k) => is('readonly', (s) => s.get(k)), koy: (k, v) => is('readwrite', (s) => s.put(v, k)) };
  })();

  let V = { v: 1, o: [], g: [], h: 1400 };
  const geri = [];
  function yukle() { try { const v = JSON.parse(oku(ANAH()) || 'null'); V = v && Array.isArray(v.o) ? Object.assign({ g: [], h: 1400 }, v) : { v: 1, o: [], g: [], h: 1400 }; } catch (e) { V = { v: 1, o: [], g: [], h: 1400 }; } }
  function sakla() {
    const bos = !V.o.length && !V.g.length;
    if (!yaz(ANAH(), bos ? null : JSON.stringify(V)) && !bos) ipucu('Tarayıcı depolaması dolu: beyaz sayfa yalnız bu açılışta kalır.');
  }
  function yolD(p) {
    if (p.length < 4) return `M${p[0]} ${p[1]}h0.01`;
    let s = `M${p[0]} ${p[1]}`;
    for (let i = 2; i < p.length - 2; i += 2) s += `Q${p[i]} ${p[i + 1]} ${r1((p[i] + p[i + 2]) / 2)} ${r1((p[i + 1] + p[i + 3]) / 2)}`;
    return s + `L${p[p.length - 2]} ${p[p.length - 1]}`;
  }

  // ---------- araç ----------
  let arac = 'kalem';
  const aracIlk = () => { const t = K() && K().tercih ? K().tercih() : oku('ab:kalem-son'); return t === 'fosfor' || t === 'silgi' ? t : 'kalem'; };
  function aracSec(a) { arac = a; const k = K(); if (k && k.aracYaz) k.aracYaz(a); durumYaz(); }

  // ---------- görünüm ----------
  let P = null, kok = null, kag = null, sayfa = null, svg = null, gl = null;
  const S16 = (d0) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d0}</svg>`;
  const IK = {
    kalem: S16('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    fosfor: S16('<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>'),
    silgi: S16('<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21"/><path d="M22 21H7"/>'),
    geri: S16('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    kirp: S16('<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>'),
    not: S16('<path d="M12 17v5"/><path d="M9 10.8V5h6v5.8l2.4 3.2H6.6Z"/>'),
    sil: S16('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/>'),
    kat: S16('<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>'),
  };
  function stil() {
    if (d.getElementById('abb-stil')) return;
    const s = d.createElement('style'); s.id = 'abb-stil';
    s.textContent = `
.abp[data-abp="ab-beyaz"]{z-index:2147482005!important}
.abp[data-abp="ab-beyaz"] .abp-ic{padding:0;overflow:hidden;display:flex;flex-direction:column}
.abb-arac{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:4px 6px;border-bottom:1px solid var(--cizgi,#d6dbe1);background:var(--zemin,#fff)}
.abb-arac button{display:inline-grid;place-items:center;width:32px;height:32px;margin:0;padding:0;border:1px solid transparent;border-radius:8px;background:none;color:var(--yazi,#16181d);cursor:pointer}
.abb-arac button:hover{border-color:rgba(15,23,42,.18)}
.abb-arac button[aria-pressed=true]{border-color:currentColor;background:rgba(17,24,39,.08)}
.abb-arac button:focus-visible{outline:3px solid #f59e0b;outline-offset:1px}
.abb-arac svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abb-arac i{display:block;width:16px;height:16px;border-radius:50%;background:var(--r)}
.abb-arac button.abb-rk[aria-pressed=true] i{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--r)}
.abb-arac .abb-ay{width:1px;height:22px;margin:0 3px;background:var(--cizgi,#d6dbe1)}
.abb-arac select{height:30px;max-width:118px;border:1px solid var(--cizgi,#d6dbe1);border-radius:8px;background:var(--zemin,#fff);color:inherit;font:13px system-ui,sans-serif}
.abb-kag{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;background:#eef1f5}
.abb-sayfa{position:relative;margin:0;background:#fff;min-width:100%;box-shadow:0 0 0 1px rgba(0,0,0,.04)}
.abb-svg{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;z-index:2}
.abb-svg path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.abb-gl{position:absolute;inset:0;z-index:1}
.abb-g{position:absolute;border:1px solid rgba(15,23,42,.12);background:#fff}
.abb-g img{display:block;width:100%;height:100%;object-fit:contain;-webkit-user-drag:none;user-select:none}
.abb-g-d{position:absolute;top:-1px;right:-1px;z-index:3;display:flex;gap:2px;opacity:0;transition:opacity .15s}
.abb-g:hover .abb-g-d,.abb-g:focus-within .abb-g-d{opacity:1}
@media (pointer:coarse){.abb-g-d{opacity:.85}}
.abb-g-d button{width:26px;height:26px;padding:0;border:0;border-radius:7px;background:rgba(15,23,42,.72);color:#fff;font:14px system-ui,sans-serif;cursor:pointer;touch-action:none}
.abb-g-d button[data-g=tasi]{cursor:grab}
.abb-kirpo{position:fixed;inset:0;z-index:2147483100;cursor:crosshair;background:rgba(15,23,42,.08);touch-action:none}
.abb-kirpo-ip{position:fixed;left:50%;top:14px;transform:translateX(-50%);padding:8px 14px;border-radius:18px;background:#111827;color:#fff;font:600 13px system-ui,sans-serif;pointer-events:none}
.abb-kirpo-s{position:fixed;border:2px solid #1d5fd6;background:rgba(29,95,214,.08);box-shadow:0 0 0 9999px rgba(15,23,42,.28);pointer-events:none}
html[data-ab-temiz] [data-ab-tz]{transition:opacity .2s ease,scale .2s ease}
html[data-ab-temiz=saydam] [data-ab-tz]{opacity:.07!important}
html[data-ab-temiz=kucuk] [data-ab-tz]{opacity:.3!important;scale:.45;transform-origin:var(--ab-tz-o,left top)}
html[data-ab-temiz=gizle] [data-ab-tz]{visibility:hidden!important}
html[data-ab-temiz=saydam] [data-ab-tz]:hover,html[data-ab-temiz=kucuk] [data-ab-tz]:hover{opacity:1!important;scale:1}
@media (prefers-reduced-motion:reduce){html[data-ab-temiz] [data-ab-tz]{transition:none}}`;
    d.head.appendChild(s);
  }
  function durumYaz() {
    if (!kok) return;
    kok.querySelectorAll('[data-b]').forEach((b) => { const k = b.dataset.b; if (k === 'kalem' || k === 'fosfor' || k === 'silgi') b.setAttribute('aria-pressed', String(arac === k)); });
    kok.querySelectorAll('.abb-rk').forEach((b) => b.setAttribute('aria-pressed', String(arac === 'kalem' && +b.dataset.r === renkI())));
    const kn = kok.querySelector('.abb-kn'); if (kn && K() && K().katlar) { const L = K().katlar(); kn.textContent = String(Math.max(1, L.findIndex((x) => x.i === katK()) + 1)); }
    const tz = kok.querySelector('.abb-tz'); if (tz) tz.value = H.dataset.abTemiz || '';
  }
  function ciz(ic, p) {
    stil(); yukle(); arac = aracIlk(); geri.length = 0;
    ic.innerHTML = `<div class="abb-arac" data-ab-ic="" role="toolbar" aria-label="Beyaz sayfa araçları">
<button type="button" data-b="kalem" title="Kalem" aria-label="Kalem">${IK.kalem}</button>${renkler().map((r, i) => `<button type="button" class="abb-rk" data-b="renk" data-r="${i}" title="Renk ${i + 1}" aria-label="Renk ${i + 1}"><i style="--r:${r}"></i></button>`).join('')}
<button type="button" data-b="fosfor" title="Fosforlu kalem" aria-label="Fosforlu kalem">${IK.fosfor}</button><button type="button" data-b="silgi" title="Silgi (yazılan katmanda)" aria-label="Silgi">${IK.silgi}</button>
<button type="button" data-b="geri" title="Geri al (Ctrl+Z)" aria-label="Geri al">${IK.geri}</button><button type="button" data-b="kat" title="Katmanlar (kalemle ortak)" aria-label="Katmanlar" style="position:relative">${IK.kat}<b class="abb-kn" style="position:absolute;right:3px;bottom:2px;font:700 9px system-ui">1</b></button><span class="abb-ay"></span>
<button type="button" data-b="kirp" title="Kırp: sayfada bakmak istediğin bölgeyi seç, buraya gelsin" aria-label="Görsel kırp">${IK.kirp}</button>
<select class="abb-tz" title="Temiz ekran: yalnız soru, beyaz sayfa ve kalem kalsın" aria-label="Temiz ekran"><option value="">◐ Temiz ekran: kapalı</option><option value="saydam">◐ Saydam</option><option value="kucuk">◐ Küçült</option><option value="gizle">◐ Gizle</option></select>
<button type="button" data-b="not" title="Notlarıma kaydet (fotoğraflı not)" aria-label="Notlarıma kaydet">${IK.not}</button><button type="button" data-b="temizle" title="Yazılan katmanı ve görselleri temizle (geri alınabilir)" aria-label="Temizle">${IK.sil}</button>
</div><div class="abb-kag"><div class="abb-sayfa"><div class="abb-gl"></div><svg class="abb-svg" xmlns="${NS}"></svg></div></div>`;
    kok = ic; kag = ic.querySelector('.abb-kag'); sayfa = ic.querySelector('.abb-sayfa'); svg = ic.querySelector('.abb-svg'); gl = ic.querySelector('.abb-gl');
    hepsiniCiz(); durumYaz();
    ic.querySelector('.abb-arac').addEventListener('click', aracTik);
    ic.querySelector('.abb-tz').addEventListener('change', (e) => { temiz(e.target.value || null); });
    svg.addEventListener('pointerdown', bas); svg.addEventListener('pointermove', yur); svg.addEventListener('pointerup', bit); svg.addEventListener('pointercancel', bit);
    svg.addEventListener('contextmenu', (e) => e.preventDefault());
    gl.addEventListener('pointerdown', gBas); gl.addEventListener('pointermove', gYur); gl.addEventListener('pointerup', gBit); gl.addEventListener('pointercancel', gBit);
    gl.addEventListener('click', (e) => { const b = e.target.closest('button[data-g=sil]'); if (b) gSil(b.closest('.abb-g').dataset.i); });
    const tus = (e) => { if ((e.ctrlKey || e.metaKey) && /^z$/i.test(e.key) && P && P.el && P.el.contains(d.activeElement)) { e.preventDefault(); geriAl(); } };
    d.addEventListener('keydown', tus, true);
    const kat = () => { hepsiniCiz(); durumYaz(); }; const kal = () => { const k = K(); if (k && k.kip) { const t = k.kip(); if ((t === 'kalem' || t === 'fosfor' || t === 'silgi') && k.acik && k.acik()) arac = t; } durumYaz(); };
    d.addEventListener('abkat', kat); d.addEventListener('abkalem', kal);
    void p;
    return { dur() { d.removeEventListener('keydown', tus, true); d.removeEventListener('abkat', kat); d.removeEventListener('abkalem', kal); temiz(null); kok = null; P = null; } };
  }
  function aracTik(e) {
    const b = e.target.closest('button[data-b]'); if (!b) return;
    const a = b.dataset.b;
    if (a === 'kalem' || a === 'fosfor' || a === 'silgi') aracSec(a);
    else if (a === 'renk') { const k = K(); if (k && k.renkSec) k.renkSec(+b.dataset.r); else yaz('ab:krenk', b.dataset.r); aracSec('kalem'); }
    else if (a === 'geri') geriAl();
    else if (a === 'kat') { const k = K(); if (k && k.katMenu) k.katMenu(b); }
    else if (a === 'kirp') kirp();
    else if (a === 'not') notlara();
    else if (a === 'temizle') temizle();
  }
  function boyAyarla() {
    let my = 0, mx = 0;
    V.o.forEach((o) => { for (let j = 0; j < o.p.length; j += 2) { if (o.p[j] > mx) mx = o.p[j]; if (o.p[j + 1] > my) my = o.p[j + 1]; } });
    V.g.forEach((g) => { mx = Math.max(mx, g.x + g.w); my = Math.max(my, g.y + g.h); });
    V.h = Math.max(V.h || 1400, Math.ceil(my + 600));
    if (sayfa) { sayfa.style.height = V.h + 'px'; sayfa.style.width = mx + 24 > (kag ? kag.clientWidth : 0) ? Math.ceil(mx + 24) + 'px' : ''; }
  }
  function yolEl(o) {
    const e = d.createElementNS(NS, 'path'); e.setAttribute('d', yolD(o.p)); e.setAttribute('stroke', o.r); e.setAttribute('stroke-width', o.w);
    if (o.f) e.setAttribute('stroke-opacity', '0.42'); e.dataset.i = o.i; if (katG(o.k)) e.style.display = 'none'; return e;
  }
  function gEl(g) {
    const e = d.createElement('div'); e.className = 'abb-g'; e.dataset.i = g.i; e.style.cssText = `left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px`;
    e.innerHTML = '<img alt="Kırpılmış görsel"><div class="abb-g-d"><button type="button" data-g="tasi" title="Tut-sürükle: taşı" aria-label="Taşı">⠿</button><button type="button" data-g="sil" title="Kaldır (geri alınabilir)" aria-label="Kaldır">×</button></div>';
    GDB.al(g.i).then((u) => { if (u) e.querySelector('img').src = u; }).catch(() => {});
    return e;
  }
  function hepsiniCiz() {
    if (!svg) return;
    svg.textContent = ''; gl.textContent = '';
    V.g.forEach((g) => gl.appendChild(gEl(g)));
    V.o.forEach((o) => svg.appendChild(yolEl(o)));
    boyAyarla();
  }

  // ---------- çizim ----------
  let S = null;
  const kalemVar = () => oku('ab:kalem-gordu') === '1';
  function cizebilir(e) {
    if (e.pointerType === 'mouse') return e.button === 0;
    if (e.pointerType === 'pen') return true;
    const k = K(), ay = k && k.ayar ? k.ayar() : {};
    return !!ay.parmak || !kalemVar();
  }
  function nokta(e) { const r = sayfa.getBoundingClientRect(), k = r.width / (sayfa.offsetWidth || r.width) || 1; return { x: r1((e.clientX - r.left) / k), y: r1((e.clientY - r.top) / k) }; }
  function bas(e) {
    if (S) return;
    try { svg.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
    if (!cizebilir(e)) { if (e.pointerType === 'touch') S = { id: e.pointerId, kay: true, x: e.clientX, y: e.clientY }; return; }
    e.preventDefault();
    const q = nokta(e), sil = arac === 'silgi' || (e.buttons & 32) !== 0 || (e.pointerType === 'pen' && (e.buttons & 2) !== 0);
    S = { id: e.pointerId, sil, p: [q.x, q.y], bs: 0, bn: 0, f: arac === 'fosfor', n: 0, tip: e.pointerType };
    if (sil) { silAt(q.x, q.y); return; }
    const o0 = { r: S.f ? FOSFOR : renkler()[renkI()] || '#111827', w: S.f ? 14 : 2.6, p: S.p, f: S.f ? 1 : 0 };
    S.el = yolEl(o0); svg.appendChild(S.el);
  }
  function yur(e) {
    if (!S || e.pointerId !== S.id) return;
    if (S.kay) { kag.scrollTop -= e.clientY - S.y; kag.scrollLeft -= e.clientX - S.x; S.x = e.clientX; S.y = e.clientY; return; }
    const L = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    for (const ev of (L && L.length ? L : [e])) {
      const q = nokta(ev);
      if (S.sil) silAt(q.x, q.y);
      else { S.p.push(q.x, q.y); if (ev.pointerType === 'pen' && ev.pressure > 0 && ev.pressure !== 0.5) { S.bs += ev.pressure; S.bn++; } }
    }
    if (!S.sil) S.el.setAttribute('d', yolD(S.p));
    const q = nokta(e); if (q.y > V.h - 160) { V.h += 600; sayfa.style.height = V.h + 'px'; }
  }
  function bit(e) {
    if (!S || e.pointerId !== S.id) return;
    const s = S; S = null;
    if (s.kay) return;
    if (s.sil) { if (s.n) sakla(); return; }
    if (s.p.length === 2) s.p.push(s.p[0] + 0.1, s.p[1] + 0.1);
    const k = K(), ay = k && k.ayar ? k.ayar() : {};
    const w = s.f ? 14 : (k && k.kalinlik ? k.kalinlik({ bn: s.bn, bs: s.bs, ay }) : 2.6);
    const o = { i: yeniId(), r: s.f ? FOSFOR : renkler()[renkI()] || '#111827', w, p: s.p.map(r1) };
    if (s.f) o.f = 1;
    if (katK() !== 'k1') o.k = katK();
    s.el.remove(); V.o.push(o); svg.appendChild(yolEl(o)); geri.push({ t: 'ek', o }); sakla(); boyAyarla();
  }
  const uzak = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; const t = L ? sinir(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  function silAt(x, y) {
    const ak = katK();
    for (const o of V.o.slice()) {
      if ((o.k || 'k1') !== ak || katG(o.k)) continue;
      const p = o.p, esik = Math.max(10, o.w / 2 + 5);
      for (let j = 0; j + 1 < p.length; j += 2) {
        const bx = j + 3 < p.length ? p[j + 2] : p[j], by = j + 3 < p.length ? p[j + 3] : p[j + 1];
        if (uzak(x, y, p[j], p[j + 1], bx, by) <= esik) { V.o.splice(V.o.indexOf(o), 1); const el = svg.querySelector(`path[data-i="${o.i}"]`); if (el) el.remove(); geri.push({ t: 'sil', o }); if (S) S.n++; break; }
      }
    }
  }
  function geriAl() {
    const a = geri.pop(); if (!a) { ipucu('Geri alınacak bir şey yok.'); return; }
    if (a.t === 'ek') V.o.splice(V.o.indexOf(a.o), 1);
    else if (a.t === 'sil') V.o.push(a.o);
    else if (a.t === 'gek') V.g = V.g.filter((g) => g.i !== a.g.i);
    else if (a.t === 'gsil') V.g.push(a.g);
    else if (a.t === 'gtas') { const g = V.g.find((x) => x.i === a.i); if (g) { g.x = a.x; g.y = a.y; } }
    else if (a.t === 'temiz') { V.o.push(...a.o); V.g.push(...a.g); }
    sakla(); hepsiniCiz();
  }
  function temizle() {
    const ak = katK(), O = V.o.filter((o) => (o.k || 'k1') === ak), G = V.g.slice();
    if (!O.length && !G.length) { ipucu('Bu katmanda temizlenecek bir şey yok.'); return; }
    V.o = V.o.filter((o) => !O.includes(o)); V.g = []; geri.push({ t: 'temiz', o: O, g: G }); sakla(); hepsiniCiz();
    ipucu('Temizlendi · geri al (Ctrl+Z) ile döner.');
  }

  // ---------- görsel taşı / kaldır ----------
  let GT = null;
  function gBas(e) {
    const b = e.target.closest('button[data-g=tasi]'); if (!b) return;
    e.preventDefault(); const kut = b.closest('.abb-g'), g = V.g.find((x) => x.i === kut.dataset.i); if (!g) return;
    const q = nokta(e); GT = { id: e.pointerId, g, kut, dx: q.x - g.x, dy: q.y - g.y, x0: g.x, y0: g.y };
    try { b.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
  }
  function gYur(e) { if (!GT || e.pointerId !== GT.id) return; const q = nokta(e); GT.g.x = Math.max(0, r1(q.x - GT.dx)); GT.g.y = Math.max(0, r1(q.y - GT.dy)); GT.kut.style.left = GT.g.x + 'px'; GT.kut.style.top = GT.g.y + 'px'; }
  function gBit(e) { if (!GT || e.pointerId !== GT.id) return; const t = GT; GT = null; if (t.g.x !== t.x0 || t.g.y !== t.y0) { geri.push({ t: 'gtas', i: t.g.i, x: t.x0, y: t.y0 }); sakla(); boyAyarla(); } }
  function gSil(i) { const g = V.g.find((x) => x.i === i); if (!g) return; V.g = V.g.filter((x) => x !== g); geri.push({ t: 'gsil', g }); sakla(); hepsiniCiz(); }

  // ---------- kırp ----------
  let h2cP = null;
  const h2c = () => (window.html2canvas ? Promise.resolve(window.html2canvas) : h2cP || (h2cP = new Promise((ok, no) => {
    const s = d.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'; s.async = true;
    s.onload = () => (window.html2canvas ? ok(window.html2canvas) : no(new Error('yok'))); s.onerror = () => { h2cP = null; no(new Error('yüklenemedi')); }; d.head.appendChild(s);
  })));
  function kirp() {
    h2c().catch(() => {}); // seçerken yüklensin
    const pel = P && P.el; if (pel) pel.style.visibility = 'hidden';
    const ort = d.createElement('div'); ort.className = 'abb-kirpo abi-ui'; ort.innerHTML = '<div class="abb-kirpo-ip">Kırpılacak bölgeyi sürükleyerek seç · Esc: vazgeç</div><div class="abb-kirpo-s" hidden></div>';
    d.body.appendChild(ort);
    const sc = ort.querySelector('.abb-kirpo-s'); let b0 = null, R = null;
    const bitir = () => { ort.remove(); d.removeEventListener('keydown', esc, true); if (pel) pel.style.visibility = ''; };
    const esc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); bitir(); } };
    d.addEventListener('keydown', esc, true);
    ort.addEventListener('pointerdown', (e) => { e.preventDefault(); b0 = { x: e.clientX, y: e.clientY }; try { ort.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } });
    ort.addEventListener('pointermove', (e) => {
      if (!b0) return; const x = Math.min(b0.x, e.clientX), y = Math.min(b0.y, e.clientY), w = Math.abs(e.clientX - b0.x), h = Math.abs(e.clientY - b0.y);
      R = { left: x, top: y, width: w, height: h }; Object.assign(sc.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); sc.hidden = false;
    });
    ort.addEventListener('pointerup', () => {
      const r = R; b0 = null;
      if (!r || r.width < 12 || r.height < 12) { bitir(); ipucu('Bölge çok küçük; yeniden dene.'); return; }
      ort.style.background = 'transparent'; sc.hidden = true; ort.querySelector('.abb-kirpo-ip').textContent = 'Kırpılıyor…';
      yakala(r).then((uri) => { bitir(); gorselEkle(uri, r.width, r.height); }).catch(() => { bitir(); ipucu('Bu bölge kırpılamadı (bağlantı ya da tarayıcı engeli).'); });
    });
  }
  function yakala(r) {
    return h2c().then((h2) => h2(d.body, {
      x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height, scrollX: 0, scrollY: -scrollY,
      windowWidth: H.clientWidth, windowHeight: innerHeight, scale: Math.min(2, devicePixelRatio || 1), useCORS: true, logging: false, backgroundColor: '#ffffff',
      ignoreElements: (el) => !!(el.classList && (el.classList.contains('abp') || el.classList.contains('abb-kirpo') || el.classList.contains('abi-serit') || el.classList.contains('abi-dug'))),
    })).then((cv) => {
      const k = Math.min(1, 1400 / Math.max(cv.width, cv.height));
      let c2 = cv; if (k < 1) { c2 = d.createElement('canvas'); c2.width = Math.round(cv.width * k); c2.height = Math.round(cv.height * k); c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height); }
      return c2.toDataURL('image/jpeg', 0.9);
    });
  }
  function gorselEkle(uri, w0, h0) {
    if (!sayfa) return;
    const gen = Math.max(120, (kag.clientWidth || 400) - 24), k = Math.min(1, gen / w0);
    const g = { i: yeniId(), x: 10, y: r1(kag.scrollTop + 10), w: r1(w0 * k), h: r1(h0 * k) };
    GDB.koy(g.i, uri).then(() => { V.g.push(g); geri.push({ t: 'gek', g }); sakla(); gl.appendChild(gEl(g)); boyAyarla(); ipucu('Kırpılan bölge beyaz sayfada (⠿ ile taşı).'); }).catch(() => ipucu('Görsel saklanamadı.'));
  }

  // ---------- temiz ekran ----------
  const KORU = '.abp[data-abp="ab-beyaz"], .abi-serit, .abi-ip, .abb-kirpo, .abv-kirp, .abv-not, .abi-yuzey, .abi-kapi';
  function temiz(mod) {
    d.querySelectorAll('[data-ab-tz]').forEach((e) => { e.removeAttribute('data-ab-tz'); e.style.removeProperty('--ab-tz-o'); });
    if (!mod) { delete H.dataset.abTemiz; yaz('ab:temiz-son', null); durumYaz(); return; }
    stil(); H.dataset.abTemiz = mod; yaz('ab:temiz-son', mod);
    const ana = d.querySelector('main') || d.querySelector('[role=main]') || d.querySelector('#root');
    const W = H.clientWidth, Y = innerHeight, A = new Set();
    d.querySelectorAll('header, nav, footer, aside, [role=banner], [role=navigation], [role=complementary], [role=contentinfo], .abp').forEach((e) => A.add(e));
    const T = d.body.getElementsByTagName('*');
    for (let i = 0; i < T.length && i < 8000; i++) { const e = T[i]; const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') A.add(e); }
    A.forEach((e) => {
      if (e.closest(KORU) || e.querySelector(KORU) || (ana && (e.contains(ana) || e === ana))) return;
      if (e.parentElement && e.parentElement.closest('[data-ab-tz]')) return;
      const r = e.getBoundingClientRect(); if (!r.width && !r.height) return;
      e.setAttribute('data-ab-tz', '');
      if (mod === 'kucuk') e.style.setProperty('--ab-tz-o', `${r.left + r.width / 2 < W / 2 ? 'left' : 'right'} ${r.top + r.height / 2 < Y / 2 ? 'top' : 'bottom'}`);
    });
    // iç içe işaretlenenlerin içtekini bırak (dıştaki yeter)
    d.querySelectorAll('[data-ab-tz] [data-ab-tz]').forEach((e) => e.removeAttribute('data-ab-tz'));
    durumYaz();
    ipucu(mod === 'gizle' ? 'Temiz ekran: gerekmeyenler gizli (beyaz sayfadaki ◐ ile geri aç).' : 'Temiz ekran: gerekmeyenler küçük / saydam; üstüne gelince belirir.');
  }

  // ---------- Notlarıma ----------
  function notlara() {
    const v = window.__abVurgu; if (!v || !v.not) { ipucu('Notlar bu sayfada açık değil.'); return; }
    const O = V.o.filter((o) => !katG(o.k)); if (!O.length && !V.g.length) { ipucu('Sayfa boş: önce yaz ya da kırp.'); return; }
    let mx = 0, my = 0;
    O.forEach((o) => { for (let j = 0; j < o.p.length; j += 2) { mx = Math.max(mx, o.p[j]); my = Math.max(my, o.p[j + 1]); } });
    V.g.forEach((g) => { mx = Math.max(mx, g.x + g.w); my = Math.max(my, g.y + g.h); });
    const Wd = Math.ceil(mx + 20), Hd = Math.ceil(my + 20), k = Math.min(1.5, 1280 / Math.max(Wd, Hd));
    const cv = d.createElement('canvas'); cv.width = Math.max(1, Math.round(Wd * k)); cv.height = Math.max(1, Math.round(Hd * k));
    const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.scale(k, k);
    V.g.forEach((g) => { const im = gl.querySelector(`.abb-g[data-i="${g.i}"] img`); if (im && im.complete && im.naturalWidth) { try { c.drawImage(im, g.x, g.y, g.w, g.h); } catch (e) { /* yok */ } } });
    c.lineCap = 'round'; c.lineJoin = 'round';
    O.forEach((o) => { c.globalAlpha = o.f ? 0.42 : 1; c.strokeStyle = o.r; c.lineWidth = o.w; try { c.stroke(new Path2D(yolD(o.p))); } catch (e) { /* yok */ } });
    const uri = cv.toDataURL('image/jpeg', 0.85);
    const ana = d.querySelector('main') || d.body, r = ana.getBoundingClientRect();
    v.not(Math.max(24, r.left + 24), sinir(Math.max(r.top, 0) + 100, 60, innerHeight - 140), uri);
    ipucu('Beyaz sayfa Notlarım’a eklendi (fotoğraflı not; yazı da ekleyebilirsin).');
  }

  // ---------- pencere ----------
  function pencereIle(f) {
    if (window.AbPencere) { f(window.AbPencere); return; }
    const s = d.createElement('script'); s.src = new URL('pencere.js' + (/\?v=[\w.-]+/.exec(ME) || [''])[0], ME || location.href).href; s.async = true;
    s.onload = () => { if (window.AbPencere) f(window.AbPencere); }; d.head.appendChild(s);
  }
  function ilkYerYaz() { // ilk açılış: sorunun sağındaki görece boş alan (yoksa sağ %40)
    if (oku('abp:ab-beyaz')) return;
    const vw = H.clientWidth || innerWidth, vh = innerHeight; if (vw < 700) return;
    const ana = d.querySelector('main') || d.body; let sag = 0, n = 0;
    for (const e of ana.querySelectorAll('h1, h2, h3, p, li, figure, img, table, .sv-kart, pre')) { const r = e.getBoundingClientRect(); if (r.width > 40 && r.bottom > 0 && r.top < vh) { sag = Math.max(sag, r.right); if (++n > 80) break; } }
    let x, w;
    if (sag && vw - sag > 320) { x = Math.round(sag + 16); w = Math.round(vw - x - 18); } else { w = Math.round(Math.min(600, vw * 0.4)); x = vw - w - 18; }
    yaz('abp:ab-beyaz', JSON.stringify({ x, y: 64, w, h: Math.round(vh - 64 - 92) }));
  }
  function ac() {
    if (P && P.el && P.el.isConnected) { if (window.AbPencere && window.AbPencere.odakla) window.AbPencere.odakla('ab-beyaz'); return; }
    pencereIle((AP) => { stil(); ilkYerYaz(); P = AP.ac({ anahtar: 'ab-beyaz', baslik: 'Beyaz sayfa', sabit: true, ciz: (ic, p) => ciz(ic, p) }); });
  }
  window.AbBeyaz = { ac, acik: () => !!(P && P.el && P.el.isConnected), temiz, _veri: () => JSON.parse(JSON.stringify(V)), _ciz: hepsiniCiz };
})();
