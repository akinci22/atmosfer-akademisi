// Atmosfer Akademisi · Notlarım / vurgularım satırlarında bağlam menüsü (20 Ara 2026, Akın: «silme, ekleme ya da klasik
// etkileşimler PC'de sağ tıkla, mobilde basılı tutup sürükleyerek ayarlanabilsin»).
// · Bilgisayar: satıra sağ tık → menü. · Dokunmatik: satırı basılı tut → menü parmağın yanında açılır; parmağı kaldırmadan bir
//   seçeneğin üstüne sürükleyip bırakmak onu seçer (bırakınca menü açık kalırsa dokunarak da seçilir).
// Menü satırdaki var olan düğmeleri çağırır (Yerine git, yüzen pencere, renk, klasör, sil; çöp kutusunda geri getir / kalıcı sil),
// böylece silinen çöp kutusuna gider ve eşitleme kuralları aynen geçerli kalır (ortak/vurgu.js'e dokunmaz).
(() => {
  'use strict';
  if (window.__abNotMenu) return; window.__abNotMenu = 1;
  const d = document, SATIR = '.abv-p li[data-id], .abv-p li[data-cop]';
  let M = null, hedef = null, sonUzun = 0;
  function stil() {
    if (d.getElementById('abnm-stil')) return;
    const s = d.createElement('style'); s.id = 'abnm-stil';
    s.textContent = `.abnm{position:fixed;z-index:2147483600;min-width:210px;max-width:min(300px,92vw);padding:6px;border-radius:14px;background:#fff;color:#1b1f24;border:1px solid #e3e7ec;box-shadow:0 12px 32px rgba(20,30,45,.22);font:15px/1.35 "IBM Plex Sans",system-ui,"Segoe UI",sans-serif;animation:abnmA .14s ease-out}
@keyframes abnmA{from{transform:scale(.96);opacity:.4}}
.abnm-bas{padding:6px 10px 8px;font-size:12.5px;color:#6b7480;border-bottom:1px solid #eef1f4;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.abnm button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 12px;border:0;border-radius:10px;background:transparent;font:inherit;color:inherit;cursor:pointer}
.abnm button:hover,.abnm button.on{background:#eef4fd}
.abnm button.tehlike{color:#b3261e}.abnm button.tehlike:hover,.abnm button.tehlike.on{background:#fbeceb}
.abnm button i{font-style:normal;width:20px;text-align:center}
.abnm small{margin-left:auto;font-size:12px;color:#8a929c}
.abv-p li[data-id],.abv-p li[data-cop]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.abv-p li.abnm-hedef{outline:2px solid #1f5fbf;outline-offset:-2px;border-radius:10px}
[data-theme=dark] .abnm{background:#1b2026;color:#e8ebef;border-color:#2c333c}[data-theme=dark] .abnm button:hover,[data-theme=dark] .abnm button.on{background:#1c2633}`;
    (d.head || d.documentElement).appendChild(s);
  }
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  // satır menü açıkken yeniden çizilebilir (panel tazelenir) → düğme, seçildiği anda kimlikle yeniden bulunur
  function bas(li, sel, ek) {
    const kim = li.hasAttribute('data-cop') ? '[data-cop="' + CSS.escape(li.getAttribute('data-cop')) + '"]' : '[data-id="' + CSS.escape(li.getAttribute('data-id')) + '"]';
    return () => {
      const l2 = (li.isConnected ? li : d.querySelector('.abv-p li' + kim)) || li, b = l2.querySelector(sel); if (!b) return;
      b.dispatchEvent(new MouseEvent('click', Object.assign({ bubbles: true, cancelable: true, view: window, detail: 1 }, ek || {})));
    };
  }
  function secenekler(li) {
    const L = [], var_ = (s) => !!li.querySelector(s);
    if (li.hasAttribute('data-cop')) {
      if (var_('[data-a="geri"]')) L.push(['geri', '↩', 'Yerine geri getir', bas(li, '[data-a="geri"]')]);
      if (var_('[data-a="kalici"]')) L.push(['kalici', '✕', 'Kalıcı olarak sil', bas(li, '[data-a="kalici"]'), true]);
      return L;
    }
    if (var_('.abv-p-git')) {
      L.push(['git', '↗', 'Yerine git', bas(li, '.abv-p-git')]);
      L.push(['pen', '🪟', 'Yüzen pencerede aç', bas(li, '.abv-p-git', { ctrlKey: !MAC, metaKey: MAC }), false, matchMedia('(pointer: coarse)').matches ? '' : MAC ? '⌘ + tık' : 'Ctrl + tık']);
    }
    if (var_('[data-a="renk"]')) L.push(['renk', '🎨', 'Rengi değiştir', bas(li, '[data-a="renk"]')]);
    if (var_('[data-a="kat"]')) L.push(['kat', '📁', 'Klasöre koy · kategori', bas(li, '[data-a="kat"]')]);
    const m = li.querySelector('.abv-p-git b'); if (m && navigator.clipboard) { const y = m.textContent.trim(); L.push(['kopya', '⧉', 'Yazısını kopyala', () => { try { navigator.clipboard.writeText(y); } catch (e) { /* yok */ } }]); }
    if (var_('[data-a="sil"]')) L.push(['sil', '🗑', 'Sil', bas(li, '[data-a="sil"]'), true, 'çöp kutusuna · geri getirilir']);
    return L;
  }
  function kapat() { if (M) { M.remove(); M = null; } if (hedef) { hedef.classList.remove('abnm-hedef'); hedef = null; } d.removeEventListener('pointerdown', disari, true); removeEventListener('keydown', tus, true); }
  function disari(e) { if (M && !M.contains(e.target)) kapat(); }
  function tus(e) {
    if (!M) return;
    const B = [...M.querySelectorAll('button')], i = B.findIndex((x) => x.classList.contains('on'));
    if (e.key === 'Escape') { kapat(); e.preventDefault(); e.stopPropagation(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { B.forEach((x) => x.classList.remove('on')); const j = (i + (e.key === 'ArrowDown' ? 1 : -1) + B.length) % B.length; B[j].classList.add('on'); B[j].focus(); e.preventDefault(); e.stopPropagation(); }
  }
  function ac(li, x, y) {
    kapat(); stil();
    const L = secenekler(li); if (!L.length) return false;
    hedef = li; li.classList.add('abnm-hedef');
    M = d.createElement('div'); M.className = 'abnm'; M.setAttribute('role', 'menu');
    const ad = (li.querySelector('.abv-p-git b') || li).textContent.trim().slice(0, 60);
    M.innerHTML = `<div class="abnm-bas">${ad.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</div>` +
      L.map(([id, ik, yazi, , teh, alt], i) => `<button type="button" role="menuitem" data-nm="${i}"${teh ? ' class="tehlike"' : ''}><i>${ik}</i>${yazi}${alt ? `<small>${alt}</small>` : ''}</button>`).join('');
    M.__L = L;
    // panelin içinde kalsın (panel tam ekran kabuğunda / kalem katmanının üstünde): belgeye eklenir, sabit konum
    d.body.appendChild(M);
    const w = M.offsetWidth, h = M.offsetHeight, W = innerWidth, Hh = innerHeight;
    M.style.left = Math.max(8, Math.min(W - w - 8, x + 4)) + 'px'; M.style.top = Math.max(8, Math.min(Hh - h - 8, y + 4)) + 'px';
    M.addEventListener('click', (e) => { const b = e.target.closest('[data-nm]'); if (!b) return; e.preventDefault(); e.stopPropagation(); sec(+b.dataset.nm, Date.now() - sonUzun < 1500 ? 520 : 0); });
    setTimeout(() => { d.addEventListener('pointerdown', disari, true); addEventListener('keydown', tus, true); }, 0);
    return true;
  }
  // gecikme: uzun basışın ardından site katmanları (vurgu, çark) ~450 ms boyunca gelen tıkı yutar → dokunmatik seçimde eylem ondan sonra
  function sec(i, gec) { const L = M && M.__L; const f = L && L[i] && L[i][3]; kapat(); if (f) setTimeout(f, gec || 0); }
  // ---- bilgisayar: sağ tık ----
  d.addEventListener('contextmenu', (e) => {
    const li = e.target.closest && e.target.closest(SATIR); if (!li) return;
    e.preventDefault(); e.stopPropagation();
    if (Date.now() - sonUzun < 900) return; // dokunmatikte uzun basış menüyü zaten açtı
    ac(li, e.clientX, e.clientY);
  }, true);
  // ---- dokunmatik: basılı tut → menü; kaldırmadan sürükle → bırakılan seçenek ----
  let T = null;
  d.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    const li = e.target.closest && e.target.closest(SATIR); if (!li || e.target.closest('.abv-p-tut, input, select, textarea, details > summary')) return;
    T = { x: e.clientX, y: e.clientY, li, id: e.pointerId, acik: false, z: setTimeout(() => {
      if (!T) return; T.acik = ac(T.li, T.x, T.y); if (T.acik) { sonUzun = Date.now(); try { navigator.vibrate && navigator.vibrate(12); } catch (x) { /* yok */ } }
    }, 480) };
  }, true);
  d.addEventListener('pointermove', (e) => {
    if (!T || e.pointerId !== T.id) return;
    if (!T.acik) { if (Math.abs(e.clientX - T.x) > 10 || Math.abs(e.clientY - T.y) > 10) { clearTimeout(T.z); T = null; } return; }
    if (!M) return;
    const el = d.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.abnm [data-nm]');
    M.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
  }, true);
  const bitir = (e, iptal) => {
    if (!T || e.pointerId !== T.id) return; const t = T; T = null; clearTimeout(t.z);
    if (!t.acik) return;
    // uzun basışın ardından gelen tık satırı açmasın
    const yut = (ev) => { if (!ev.isTrusted) return; ev.preventDefault(); ev.stopPropagation(); }; d.addEventListener('click', yut, true); setTimeout(() => d.removeEventListener('click', yut, true), 450);
    if (iptal || !M) return;
    const el = d.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.abnm [data-nm]');
    if (b && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 14) sec(+b.dataset.nm, 520);
  };
  d.addEventListener('pointerup', (e) => bitir(e, false), true);
  d.addEventListener('pointercancel', (e) => bitir(e, true), true);
  addEventListener('scroll', () => { if (M && !T) kapat(); }, true);
  window.AbNotMenu = { ac, kapat };
})();
