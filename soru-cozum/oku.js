// ESZ2 · İZ B3 (3 Ara 2026; ETKILESIM-TASARIM §7, ANA-KURALLAR 19 · 23 · 24 · 27): sol içindekiler sütunu yok → ortak sağ kenar
// çizgileri (sade.js; bölüm → soru ağacı); içindekiler · tam ekran · PDF · öbür siteler → üst satırdaki tek «⋯» listesi; giriş / atölye /
// kısım düğmelerinde temsil eden simge (yazı imleçle). Yardımcı: ../alt-ortak/cubuk.js (AbAltCubuk). Yoksa sayfa olduğu gibi çalışır.
(() => {
  'use strict';
  const d = document, h = d.documentElement, me = d.currentScript && d.currentScript.src;
  const ust = d.querySelector('header.ust'), ic = d.getElementById('ic');
  if (!ust || !me) return;
  const geri = ust.querySelector(':scope>.geri');
  (window.__abAltOto = window.__abAltOto || []).push(['header.ust>.geri', 'simge', ic ? 'geri' : 'ev'], ['.atolye-bag a', 'simge'], ['nav.kisimlar a', 'yanina', 'cozum']);
  const kur = (A) => {
    if (!A || !ic || ust.querySelector('.ab-dah')) return;
    const bls = [...ic.querySelectorAll('details.bl')];
    const tamAc = d.querySelector('.yan .tam-ac'), pdf = d.querySelector('.yan .araclar a[href]');
    const cekmeceAc = () => { h.classList.add('sc-ic-cekmece'); ic.open = true; const a = ic.querySelector('a[aria-current]') || ic.querySelector('a[href^="#"]'); if (a) a.focus({ preventScroll: true }); };
    const dah = A.dah([
      { ad: 'İçindekiler', sim: 'liste', tus: 'T', tik: () => A.icindekiler(cekmeceAc) },
      tamAc ? { el: tamAc, sim: 'tam' } : null,
      pdf ? { el: pdf, sim: 'pdf' } : null,
      '-',
      { ad: 'Öbür siteler', sim: 'siteler', alt: [
        { ad: 'Atmosfer Akademisi', sim: 'ev', href: '../../' },
        { ad: 'Soru çözümleri', sim: 'soru', href: '../' },
        { ad: 'Ders Kitaplığı', sim: 'kitap', href: '../../ders-kitapligi/' },
      ] },
    ], { ad: 'Öbür seçenekler: içindekiler, tam ekran, PDF, öbür siteler' });
    const sat = d.createElement('div'); sat.className = 'sc-ustsat';
    if (geri) { geri.before(sat); sat.appendChild(geri); } else ust.prepend(sat);
    sat.appendChild(dah);
    ic.addEventListener('toggle', () => { if (!ic.open) h.classList.remove('sc-ic-cekmece'); });
    ic.addEventListener('click', (e) => { if (h.classList.contains('sc-ic-cekmece') && e.target.closest('a[href^="#"]')) ic.open = false; });
    d.addEventListener('click', (e) => { if (h.classList.contains('sc-ic-cekmece') && ic.open && !ic.contains(e.target) && !e.target.closest('.ab-dah, .ab-dah-ic')) ic.open = false; });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && h.classList.contains('sc-ic-cekmece') && ic.open) { ic.open = false; } });
    // ortak sağ kenar çizgileri: bölüm → soru ağacı (bulunulan soru açık gelir)
    const kaynak = () => { const s = window.__abSade; if (!s || typeof s.kaynak !== 'function') return; s.kaynak(() => bls.map((b) => {
      const sm = b.querySelector('summary'), ad = sm ? (sm.firstChild && sm.firstChild.textContent || sm.textContent).trim() : '';
      return { ad, alt: [...b.querySelectorAll('a[href^="#s"]')].map((a) => ({ ad: a.textContent.replace(/\s+/g, ' ').trim(), url: a.getAttribute('href'), simdi: a.hasAttribute('aria-current') })) };
    })); if (typeof s.yenile === 'function') s.yenile(); };
    if (window.__abSade) kaynak(); else d.addEventListener('absade-hazir', kaynak, { once: true });
  };
  if (window.AbAltCubuk) kur(window.AbAltCubuk);
  else {
    d.addEventListener('abaltcubuk-hazir', () => kur(window.AbAltCubuk), { once: true });
    if (!d.getElementById('ab-alt-cubuk')) { const s = d.createElement('script'); s.id = 'ab-alt-cubuk'; s.src = new URL('../alt-ortak/cubuk.js?v=b3d', me).href; (d.head || h).appendChild(s); }
  }
})();
// Soru çözümleri: içindekiler durumunu hatırla + tam ekran okuma (sade HUD). Betik yoksa sayfa yine eksiksiz çalışır.
(() => {
  'use strict';
  const d = document, h = d.documentElement;
  const ic = d.getElementById('ic'), hud = d.getElementById('hud');
  if (!ic || !hud) return;
  const sorular = [...d.querySelectorAll('main article.soru')];
  const bls = [...ic.querySelectorAll('details.bl')];
  const linkler = [...ic.querySelectorAll('a[href^="#s"]')];
  const hudDers = hud.querySelector('.hud-ders'), hudKisa = hud.querySelector('.hud-kisa');
  const kod = ((d.querySelector('.ust .kod') || {}).textContent || '').trim();
  const dug = (k) => hud.querySelector(`[data-k="${k}"]`);
  const ANAH = 'sc-ic:' + location.pathname;
  let tam = false, hazir = false;

  // --- içindekiler: cihazda hatırla (çapayla gelişte kapalı kalır)
  const oku = () => { try { return JSON.parse(localStorage.getItem(ANAH) || 'null'); } catch (e) { return null; } };
  const yaz = () => { try { localStorage.setItem(ANAH, JSON.stringify({ a: ic.open, b: bls.flatMap((b, i) => (b.open ? [i] : [])) })); } catch (e) { /* depolama kapalı */ } };
  const v = oku();
  if (v && !location.hash) { ic.open = !!v.a; bls.forEach((b, i) => { b.open = (v.b || []).includes(i); }); }
  ic.addEventListener('toggle', (e) => {
    if (e.target === ic && ic.open) isaretle(true);
    if (hazir && !tam) yaz();
    if (tam) goster();
  }, true);
  hazir = true;

  // --- hangi sorudayız
  const ust = () => (tam ? 70 : 20);
  function simdiki() {
    let k = -1;
    for (let i = 0; i < sorular.length; i++) { if (sorular[i].getBoundingClientRect().top <= ust() + 40) k = i; else break; }
    return k;
  }
  function isaretle(bolumAc) {
    const k = Math.max(0, simdiki());
    const id = sorular[k] && sorular[k].id;
    for (const a of linkler) {
      if (a.getAttribute('href') === '#' + id) {
        a.setAttribute('aria-current', 'true');
        const b = a.closest('details.bl'); if (bolumAc && b) b.open = true;
      } else a.removeAttribute('aria-current');
    }
  }
  function hudYaz() {
    if (!tam) return;
    const k = simdiki(), q = sorular[Math.max(0, k)];
    if (q) {
      const no = q.querySelector('header .no'), t = q.querySelector('h2');
      const n = no ? no.textContent.replace(/^.*·\s*/, '').replace(/^Soru\s+/, 'S') : '';
      hudDers.textContent = kod ? kod + ' · ' : '';
      hudKisa.textContent = n + (t ? (n ? ' · ' : '') + t.textContent : '');
    }
    dug('once').disabled = k <= 0; dug('sonra').disabled = k >= sorular.length - 1;
  }
  function git(yon) {
    const k = simdiki();
    const i = Math.min(sorular.length - 1, Math.max(0, yon > 0 ? k + 1 : (k <= 0 ? 0 : k - 1)));
    const q = sorular[i]; if (!q) return;
    if (location.hash !== '#' + q.id) location.hash = q.id; else q.scrollIntoView();
  }

  // --- HUD: 3 sn sonra sade şerit (simgeler + kısa başlık); imleç üste gelince ya da dokununca açılır
  let zaman = 0;
  function sadele() {
    const fareUstte = matchMedia('(hover:hover)').matches && hud.matches(':hover');
    if (tam && !ic.open && !fareUstte && !hud.querySelector(':focus-visible')) hud.classList.add('sakin');
    else if (tam) zaman = setTimeout(sadele, 1500);
  }
  function goster() {
    if (!tam) return;
    hud.classList.remove('sakin');
    clearTimeout(zaman);
    zaman = setTimeout(sadele, 3000);
  }
  // kalem: tam ekranla birlikte görünür; düğme durumu
  const kalem = () => window.__kalem;
  window.__kalemKolon = () => d.querySelector('main') || d.body;
  d.addEventListener('kalem', (e) => { const b = dug('kalem'); if (b) b.setAttribute('aria-pressed', String(!!(e.detail && e.detail.acik))); });

  // --- tam ekran (Fullscreen API; yoksa sabit tam pencere katmanı)
  function konumAl() { const k = Math.max(0, simdiki()), q = sorular[k]; if (!q) return null; const r = q.getBoundingClientRect(); return { q, oran: r.height ? Math.min(1, Math.max(0, -r.top / r.height)) : 0 }; }
  function konumVer(p) { if (!p) return; const r = p.q.getBoundingClientRect(); scrollTo(0, scrollY + r.top + p.oran * r.height - (p.oran ? 0 : ust())); }
  function ac() {
    if (tam) return;
    const p = konumAl();
    tam = true; h.classList.add('tam'); hud.hidden = false;
    ic.open = false;
    if (h.requestFullscreen && !d.fullscreenElement) h.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    requestAnimationFrame(() => { konumVer(p); hudYaz(); goster(); if (kalem()) kalem().goster(true); });
    d.addEventListener('fullscreenchange', function bir() { d.removeEventListener('fullscreenchange', bir); if (tam) requestAnimationFrame(() => konumVer(p)); });
  }
  function kapat() {
    if (!tam) return;
    const p = konumAl();
    tam = false; h.classList.remove('tam'); hud.hidden = true; hud.classList.remove('sakin');
    clearTimeout(zaman);
    if (kalem()) kalem().goster(false);
    const v2 = oku(); ic.open = !!(v2 && v2.a);
    if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen().catch(() => {});
    requestAnimationFrame(() => konumVer(p));
  }
  d.addEventListener('fullscreenchange', () => { if (!d.fullscreenElement && tam) kapat(); });

  const tamAc = d.querySelector('.tam-ac');
  if (tamAc) { tamAc.hidden = false; tamAc.addEventListener('click', ac); }
  hud.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    const k = b.dataset.k;
    if (k === 'ic') ic.open = !ic.open;
    else if (k === 'once') git(-1);
    else if (k === 'sonra') git(1);
    else if (k === 'kapat') kapat();
    else if (k === 'kalem' && kalem()) kalem().cevir();
    goster();
  });
  // sade şeritte: imleç üstüne gelince / dokununca / klavyeyle odaklanınca açılır
  hud.addEventListener('pointerenter', goster);
  hud.addEventListener('pointerdown', goster);
  hud.addEventListener('focusin', goster);
  // tam ekranda içindekilerden seçince çekmece kapanır; çekmece dışına dokununca kapanır
  ic.addEventListener('click', (e) => { if (tam && e.target.closest('a[href^="#"]')) ic.open = false; });
  d.addEventListener('click', (e) => { if (tam && ic.open && !ic.contains(e.target) && !hud.contains(e.target)) ic.open = false; });

  // imleç ekranın üst kenarına yaklaşınca açılır; dokunmatikte içeriğe kısa dokunuş açar (çekme/çizim açmaz)
  addEventListener('mousemove', (e) => { if (tam && e.clientY < 72) goster(); }, { passive: true });
  let dokun = null;
  addEventListener('pointerdown', (e) => { dokun = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, t: Date.now() }; }, { passive: true });
  addEventListener('pointerup', (e) => {
    const b = dokun; dokun = null;
    if (!tam || !b || Date.now() - b.t > 350 || Math.abs(e.clientX - b.x) + Math.abs(e.clientY - b.y) > 12) return;
    if (e.target.closest && e.target.closest('a,button,summary,input,textarea,select,.kalem-katman,.kalem-panel')) return;
    goster();
  }, { passive: true });
  let bekle = false;
  addEventListener('scroll', () => { if (bekle) return; bekle = true; requestAnimationFrame(() => { bekle = false; hudYaz(); if (ic.open && !tam) isaretle(false); }); }, { passive: true });

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]')) return;
    const k = e.key;
    if (k === 'f' || k === 'F') { e.preventDefault(); if (tam) kapat(); else ac(); return; }
    if (!tam) return;
    if (k === 'Escape' || k === 't' || k === 'T' || k === 'ArrowRight' || k === 'ArrowLeft' || k === 'Tab') goster();
    if (k === 'Escape') { e.preventDefault(); if (ic.open) ic.open = false; else kapat(); }
    else if (k === 't' || k === 'T') { e.preventDefault(); ic.open = !ic.open; if (ic.open) { const a = ic.querySelector('a[aria-current]'); if (a) a.focus({ preventScroll: false }); } }
    else if ((k === 'ArrowRight' || k === 'ArrowLeft') && !(t.closest && t.closest('.fk,.tk,pre'))) { e.preventDefault(); git(k === 'ArrowRight' ? 1 : -1); }
  });
  // test ve gözlem kancası (tanımlayıcı nötr)
  window.__okuma = { ac, kapat, git, durum: () => ({ tam, hud: !hud.hidden && !hud.classList.contains('sakin'), ic: ic.open, k: simdiki() }) };
})();
