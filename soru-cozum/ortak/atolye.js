// Soru çözümleri giriş sayfası: ortak/atolye.json'daki derslere «Sınav atölyesi →» bağı ekler;
// kartı olmayan ders (ör. yeni yayımlanan) için kart oluşturur. Liste yoksa sayfa olduğu gibi kalır.
(() => {
  'use strict';
  const d = document, nav = d.getElementById('dersler');
  if (!nav) return;
  // ESZ2 · İZ B3 (3 Ara 2026; ANA-KURALLAR 19 · 27): ders kartı ve atölye bağı temsil eden simgeyle; «Atmosfer Akademisi» bağı ev simgesi
  // (yazı imleçle). Yardımcı: ../alt-ortak/cubuk.js (AbAltCubuk; sonradan eklenen kartları da doldurur).
  (window.__abAltOto = window.__abAltOto || []).push(['header.ust>.geri', 'simge', 'ev'], ['.dersler .ders>a:first-child', 'yanina'], ['.dersler a.atolye', 'yanina', 'hedef']);
  const me = d.currentScript && d.currentScript.src;
  if (me && !window.AbAltCubuk && !d.getElementById('ab-alt-cubuk')) { const s = d.createElement('script'); s.id = 'ab-alt-cubuk'; s.src = new URL('../../alt-ortak/cubuk.js?v=b3d', me).href; (d.head || d.documentElement).appendChild(s); }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  fetch('ortak/atolye.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j || !Array.isArray(j.dersler)) return;
    for (const r of j.dersler) {
      if (!r || !r.klasor || r.klasor[0] === '_' || !/^[a-z0-9-]+$/.test(r.klasor)) continue;
      let kart = nav.querySelector('.ders[data-k="' + r.klasor + '"]');
      if (!kart && (r.cozum || r.calis)) {
        kart = d.createElement('div'); kart.className = 'ders'; kart.dataset.k = r.klasor;
        const hedef = r.cozum ? r.klasor + '/' : r.klasor + '/calis/';
        const alt = r.cozum ? (r.ad || '') + (r.cozumSoru ? ' · ' + r.cozumSoru + ' soru' : '') : (r.ad || '') + ' · sınav atölyesi' + (r.soru ? ' · ' + r.soru + ' soru' : '');
        kart.innerHTML = '<a href="' + esc(hedef) + '"><b>' + esc(r.kod || r.klasor.toUpperCase()) + '</b><span>' + esc(alt) + '</span></a>';
        nav.appendChild(kart);
        if (!r.cozum) continue;
      }
      if (kart && r.calis && !kart.querySelector('.atolye')) {
        const a = d.createElement('a'); a.className = 'atolye'; a.href = r.klasor + '/calis/';
        a.textContent = 'Sınav atölyesi' + (r.soru ? ' · ' + r.soru + ' soru' : '') + ' →';
        kart.appendChild(a);
        if (r.klasor === 'mto316' || r.klasor === 'mto302e') { // 7 Ara: vizeye sorularla keşif (tek akış)
          const k = d.createElement('a'); k.className = 'atolye'; k.href = r.klasor + '/kesif/'; k.textContent = 'Sorularla keşif →'; kart.appendChild(k);
        }
      }
    }
  }).catch(() => {});
})();
