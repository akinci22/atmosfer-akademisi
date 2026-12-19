// Atmosfer Akademisi · «Son baktıkların» + «Son eklenenler» (20 Ara 2026, Akın: «yeni bir parça eklendiğinde ana sayfada,
// özellikle giriş yapılmışsa, en son eklenen ve bakılanlar çıkmalı»).
// 1) Her sayfada (statik sayfa, parolalı sayfa, uygulama rotası #/…) ziyaret ab:son-bak'a yazılır. Anahtar ortak eşitlemeyle
//    (ortak/esitle.js) giriş yapılan bütün cihazlara taşınır.
// 2) Ana sayfada (uygulama kökü, #/ ya da boş adres) başlığın hemen altına iki şerit eklenir: son eklenenler (ortak/yeni.json,
//    yayın sırasında üretilir) ve son baktıkların. Uygulama derlemesine dokunmaz; kalıcı gözlemci yok, rota değişince kısa süre yerini dener.
// Silme: şeritteki «Temizle» son baktıklarını boşaltır; tek öğe kartın ✕'i ile kalkar.
(() => {
  'use strict';
  if (window.__abSonBak) return; window.__abSonBak = 1;
  const d = document, A = 'ab:son-bak', EN_COK = 40;
  const bu = (d.currentScript && d.currentScript.src) || (d.querySelector('script[src*="ortak/son-bak.js"]') || {}).src || '';
  if (!bu) return;
  const KOK = new URL('../', bu).href;                         // site kökü (…/atmosfer-akademisi/)
  const oku = () => { try { const v = JSON.parse(localStorage.getItem(A) || 'null'); return v && Array.isArray(v.o) ? v : { v: 1, o: [] }; } catch (e) { return { v: 1, o: [] }; } };
  const yaz = (v) => { try { v.t = Date.now(); localStorage.setItem(A, JSON.stringify(v)); } catch (e) { /* yok */ } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const anaMi = () => { const y = location.href.split('#')[0].split('?')[0]; return (y === KOK || y === KOK + 'index.html') && /^(#\/?)?$/.test(location.hash); };
  const temizAd = (s) => String(s || '').replace(/\s*[·|–-]\s*Atmosfer Akademisi\s*$/i, '').replace(/^Atmosfer Akademisi\s*[·|–-]\s*/i, '').trim();

  // ---------- 1) ziyaret ----------
  function adBul() {
    let a = temizAd(d.title);
    if (!a || /^Atmosfer Akademisi$/i.test(a) || /^Parolalı/i.test(a)) { const h = d.querySelector('main h1, h1'); a = h ? h.textContent.trim().slice(0, 90) : a; }
    return a;
  }
  function isle() {
    if (/[?&]gom=1/.test(location.search) || /^abpn:/.test(window.name || '') || anaMi()) return;
    if (!location.href.startsWith(KOK)) return;
    let u = location.href.slice(KOK.length).replace(/[?&]v=[^&#]*/, '');
    if (!/^#\//.test(location.hash)) u = u.split('#')[0];
    if (/^(index\.html)?$/.test(u)) return;
    const a = adBul(); if (!a) return;
    const v = oku(); v.o = [{ u, a, t: Date.now() }].concat(v.o.filter((x) => x && x.u !== u)).slice(0, EN_COK); yaz(v);
  }
  let zz = 0;
  const sonra = () => { clearTimeout(zz); zz = setTimeout(isle, 1200); };
  sonra();
  addEventListener('hashchange', sonra);
  d.addEventListener('ab:icerik', sonra);

  // ---------- 2) ana sayfa şeritleri ----------
  let YENI = null;
  function yeniAl() {
    if (YENI) return Promise.resolve(YENI);
    return fetch(KOK + 'ortak/yeni.json?t=' + Math.floor(Date.now() / 6e5), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : { o: [] })).then((j) => (YENI = Array.isArray(j.o) ? j.o : [])).catch(() => (YENI = []));
  }
  const once = (t) => {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' dk önce';
    if (s < 86400) return Math.round(s / 3600) + ' sa önce';
    const g = Math.round(s / 86400); return g === 1 ? 'dün' : g + ' gün önce';
  };
  const href = (u) => (/^https?:/.test(u) ? u : KOK + u);
  function stil() {
    if (d.getElementById('ab-son-stil')) return;
    const s = d.createElement('style'); s.id = 'ab-son-stil';
    s.textContent = `.ab-son{margin:14px 0 6px;display:grid;gap:14px}
.ab-son-bl h2{display:flex;align-items:baseline;gap:10px;margin:0 0 8px;font-size:18px;line-height:1.3}
.ab-son-bl h2 small{font-weight:400;font-size:13.5px;color:#6b7480}
.ab-son-bl h2 button{margin-left:auto;font:inherit;font-size:13.5px;font-weight:400;color:#1f5fbf;background:none;border:0;cursor:pointer;padding:4px 6px;border-radius:8px}
.ab-son-serit{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 8px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}
.ab-son-k{position:relative;flex:0 0 auto;width:min(260px,72vw);scroll-snap-align:start;display:flex;flex-direction:column;gap:4px;padding:12px 14px;border:1px solid #e3e7ec;border-radius:14px;background:#fff;color:#1b1f24;text-decoration:none;box-shadow:0 1px 2px rgba(20,30,45,.05)}
.ab-son-k:hover{border-color:#b9c9e4}
.ab-son-k b{font-size:15.5px;font-weight:600;line-height:1.35;padding-right:18px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ab-son-k span{font-size:13px;color:#6b7480;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ab-son-k i{font-style:normal;font-size:12.5px;color:#8a929c;margin-top:auto}
.ab-son-k.yeni{background:#f6f9ff}
.ab-son-x{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;border:0;background:transparent;color:#8a929c;font-size:14px;cursor:pointer}
.ab-son-x:hover{background:#f6e8e7;color:#b3261e}
.ab-son-bos{font-size:14.5px;color:#6b7480;margin:0}
[data-theme=dark] .ab-son-k{background:#1b2026;border-color:#2c333c;color:#e8ebef}[data-theme=dark] .ab-son-k.yeni{background:#1c2633}`;
    (d.head || d.documentElement).appendChild(s);
  }
  function ciz(kap) {
    const giris = !!(window.AbEsitle && window.AbEsitle.acik && window.AbEsitle.acik());
    const son = oku().o.slice(0, 14);
    const yeni = (YENI || []).slice(0, 12);
    kap.innerHTML =
      (yeni.length ? `<div class="ab-son-bl"><h2>🆕 Son eklenenler <small>sitede yeni olanlar</small></h2><div class="ab-son-serit">${yeni.map((x) =>
        `<a class="ab-son-k yeni" href="${esc(href(x.u || ''))}"><b>${esc(x.a)}</b>${x.alt ? `<span>${esc(x.alt)}</span>` : ''}<i>${x.t ? esc(once(x.t)) : ''}</i></a>`).join('')}</div></div>` : '') +
      `<div class="ab-son-bl"><h2>🕘 Son baktıkların <small>${giris ? 'giriş yaptığın bütün cihazlarda' : 'bu cihazda'}</small>${son.length ? '<button type="button" data-son-temizle>Temizle</button>' : ''}</h2>` +
      (son.length ? `<div class="ab-son-serit">${son.map((x) => `<a class="ab-son-k" href="${esc(href(x.u))}" data-u="${esc(x.u)}"><b>${esc(x.a)}</b><i>${esc(once(x.t))}</i><button type="button" class="ab-son-x" data-son-sil="${esc(x.u)}" aria-label="Listeden kaldır" title="Listeden kaldır">✕</button></a>`).join('')}</div>`
        : '<p class="ab-son-bos">Henüz bir şeye bakmadın. Açtığın her sayfa burada en yeni başta görünür.</p>') + '</div>';
  }
  function kur() {
    if (!anaMi()) return true;
    const ana = d.querySelector('.kb-ana'); if (!ana) return false;
    let kap = d.getElementById('ab-son');
    if (kap && ana.contains(kap)) return true;
    stil();
    kap = d.createElement('section'); kap.id = 'ab-son'; kap.className = 'ab-son'; kap.setAttribute('aria-label', 'Son eklenenler ve son baktıkların');
    const bas = ana.querySelector('.kb-ana-bas');
    if (bas && bas.parentNode === ana) bas.after(kap); else ana.prepend(kap);
    ciz(kap);
    kap.addEventListener('click', (e) => {
      const s = e.target.closest('[data-son-sil]');
      if (s) { e.preventDefault(); e.stopPropagation(); const u = s.getAttribute('data-son-sil'); const v = oku(); v.o = v.o.filter((x) => x.u !== u); yaz(v); ciz(kap); return; }
      if (e.target.closest('[data-son-temizle]')) { e.preventDefault(); yaz({ v: 1, o: [] }); ciz(kap); }
    });
    yeniAl().then(() => { if (d.body.contains(kap)) ciz(kap); });
    return true;
  }
  let yz = 0;
  function dene() { clearInterval(yz); if (!anaMi()) return; let n = 0; if (kur()) { n = 20; } yz = setInterval(() => { n++; kur(); if (n > 30) clearInterval(yz); }, 300); }
  addEventListener('hashchange', dene);
  addEventListener('storage', (e) => { if (e.key === A) { const k = d.getElementById('ab-son'); if (k) ciz(k); } });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', dene); else dene();
})();
