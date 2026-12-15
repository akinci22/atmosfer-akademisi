/* ortak/kalem-ek.js — HER YERDE çalışan iki sunum aracı (16 Ara 2026, not düzeni P4): LAZER (kaybolan kırmızı iz) · SPOT (ekranı karartır,
   imlecin / parmağın çevresini aydınlatır). Kalem motorundan bağımsızdır: kendi tam ekran yüzeyi işaretçiyi yakalar, hiçbir şey saklamaz.
   Açan: sayfalarda ortak/kalem.js şeridi (AbKalem.lazer / spot), Akademi uygulamasında React şeridi (aynı AbKalem köprüsüyle).
   Çıkış: aynı düğmeye yeniden dokun, Esc ya da üstteki «✕» düğmesi. */
(function () {
  'use strict';
  if (window.AbKalemEk) return;
  const d = document;
  let kip = '', kat = null, cv = null, x = null, cik = null, raf = 0, iz = [], sx = innerWidth / 2, sy = innerHeight / 2;
  const OMUR = 750;
  function stil() {
    if (d.getElementById('abke-stil')) return;
    const s = d.createElement('style'); s.id = 'abke-stil';
    s.textContent = '.abke-kat{position:fixed;inset:0;z-index:2147483200;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none}'
      + '.abke-kat canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}.abke-kat.abke-spot{cursor:none}'
      + '.abke-cik{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:2147483201;margin:0;padding:8px 16px;border:0;border-radius:999px;background:rgba(17,24,39,.9);color:#fff;font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25)}'
      + '@media print{.abke-kat,.abke-cik{display:none!important}}';
    (d.head || d.documentElement).appendChild(s);
  }
  function boyut() { if (!cv) return; const r = window.devicePixelRatio || 1; cv.width = Math.round(innerWidth * r); cv.height = Math.round(innerHeight * r); x.setTransform(r, 0, 0, r, 0, 0); iste(); }
  function ciz() {
    raf = 0; if (!x) return;
    const W = innerWidth, Hh = innerHeight;
    x.clearRect(0, 0, W, Hh);
    if (kip === 'spot') {
      x.fillStyle = 'rgba(0,0,0,.62)'; x.fillRect(0, 0, W, Hh);
      const R = Math.max(70, Math.min(W, Hh) * 0.16);
      x.save(); x.globalCompositeOperation = 'destination-out';
      const g = x.createRadialGradient(sx, sy, R * 0.72, sx, sy, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.beginPath(); x.arc(sx, sy, R, 0, Math.PI * 2); x.fill(); x.restore();
      return;
    }
    const t = performance.now(); iz = iz.filter((p) => t - p.t < OMUR);
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (let i = 1; i < iz.length; i++) {
      const a = iz[i - 1], b = iz[i]; if (b.yeni) continue;
      const o = Math.max(0, 1 - (t - b.t) / OMUR);
      x.strokeStyle = 'rgba(239,68,68,' + o.toFixed(3) + ')'; x.lineWidth = 1.5 + 6 * o;
      x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
    }
    const s = iz[iz.length - 1];
    if (s) { x.save(); x.fillStyle = 'rgba(239,68,68,.95)'; x.shadowColor = 'rgba(239,68,68,.9)'; x.shadowBlur = 14; x.beginPath(); x.arc(s.x, s.y, 6, 0, Math.PI * 2); x.fill(); x.restore(); }
    if (iz.length) iste();
  }
  function iste() { if (!raf) raf = requestAnimationFrame(ciz); }
  function hareket(e) {
    if (kip === 'spot') { sx = e.clientX; sy = e.clientY; iste(); return; }
    if (e.pointerType === 'touch' && e.type === 'pointermove' && !e.buttons) return;
    const t = performance.now(), L = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    (L && L.length ? L : [e]).forEach((c, i) => iz.push({ x: c.clientX, y: c.clientY, t, yeni: e.type === 'pointerdown' && i === 0 }));
    iste();
  }
  const esc = (e) => { if (e.key === 'Escape' && kip) { e.preventDefault(); e.stopPropagation(); kapat(); } };
  function ac(k) {
    if (kip === k) { kapat(); return false; }
    kapat(); kip = k; stil();
    kat = d.createElement('div'); kat.className = 'abke-kat abi-ui abv-ui' + (k === 'spot' ? ' abke-spot' : ''); kat.setAttribute('data-ab-ic', ''); kat.setAttribute('aria-hidden', 'true');
    cv = d.createElement('canvas'); kat.appendChild(cv); x = cv.getContext('2d');
    kat.addEventListener('pointerdown', (e) => { if (e.button > 0) return; try { kat.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } e.preventDefault(); hareket(e); });
    kat.addEventListener('pointermove', hareket);
    kat.addEventListener('contextmenu', (e) => e.preventDefault());
    cik = d.createElement('button'); cik.type = 'button'; cik.className = 'abke-cik abi-ui abv-ui'; cik.setAttribute('data-ab-ic', '');
    cik.textContent = (k === 'spot' ? 'Spot ışığı' : 'Lazer') + ' · ✕ kapat (Esc)';
    cik.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); kapat(); });
    d.body.appendChild(kat); d.body.appendChild(cik);
    addEventListener('resize', boyut); addEventListener('keydown', esc, true);
    boyut();
    duyur(); return true;
  }
  function kapat() {
    if (!kip) return;
    kip = ''; iz = []; if (raf) cancelAnimationFrame(raf); raf = 0;
    if (kat) kat.remove(); if (cik) cik.remove(); kat = cv = x = cik = null;
    removeEventListener('resize', boyut); removeEventListener('keydown', esc, true);
    duyur();
  }
  function duyur() { try { d.dispatchEvent(new CustomEvent('abkalemek', { detail: { kip } })); } catch (_) { /* yok */ } }
  window.AbKalemEk = { lazer: () => ac('lazer'), spot: () => ac('spot'), kapat, kip: () => kip };
})();
