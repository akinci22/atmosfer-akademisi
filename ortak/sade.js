/* ortak/sade.js — SADE (2 Ara 2026): site geneli iki davranış. ara-balon.js yükler (her belge; içindekiler yalnız üst belgede).
   1) ÇİFT TIK KORUMASI: bağ / düğme / sekme / <summary> üzerinde çift tık = TEK tık. İlk tık gezindiyse (adres değişti) ikinci tık yeni sayfada
      imlecin altına düşen başka bir öğeyi tetiklemez; açılır-kapanır öğe açılıp hemen kapanmaz; bağ yazısı seçilmez.
      Çift tıkı kendisi kullanan yüzeyler (tuval, svg, sürgü, yazı alanı, pencere başlığı «dblclick») etkilenmez — onlar `dblclick` olayını kullanır.
   2) ORTAK İÇİNDEKİLER: her sayfada aynı bileşen. En sağda ince çizgiler (h2 uzun, h3 kısa; bulunduğun yer koyu). İmleç çizgilere gelince
      (dokunmada sağ kenardan sola çekince ya da çizgilere dokununca) başlık listesi açılır. Kapalıyken çizgiler HİÇ tık almaz (pointer-events:none):
      açılma, belge düzeyinde imleç konumu + altında etkileşimli öğe OLMAMASI şartıyla verilir → hiçbir düğmenin tıkını engellemez. Çizgiler dikeyde
      altında en az düğme olan aralığa yerleşir (sayfa hareketinde / boyut değişiminde yeniden). Sayfanın kendi başlık şeridi (Akademi .ak-ic-serit) gizlenir.
   Ayar: localStorage ab:sade ('0' = ikisi de kapalı), ab:icindekiler ('0' = yalnız içindekiler kapalı). Sınama: window.__abSade. */
(function () {
  'use strict';
  if (window.__abSade) return;
  const d = document, H = d.documentElement;
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  if (oku('ab:sade') === '0') { window.__abSade = { kapali: true }; return; }
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }

  // ---------- 1) çift tık ----------
  const TEK = 'a[href], button, summary, [role=button], [role=tab], [role=menuitem], [role=link], label, input[type=checkbox], input[type=radio], input[type=button], input[type=submit]';
  const MUAF = 'canvas, svg:not(a svg):not(button svg), input[type=range], [role=slider], textarea, input[type=text], input[type=search], input[type=number], [contenteditable=""], [contenteditable="true"], .abp-bas, [data-ciftik]';
  let sonAdres = location.href, sonGezinti = -1e9, ilkTik = -1e9;
  const gezindi = () => { if (location.href !== sonAdres) { sonAdres = location.href; sonGezinti = performance.now(); } };
  addEventListener('hashchange', gezindi); addEventListener('popstate', gezindi);
  const sayac = { yutulan: 0 };
  function cift(e) {
    const t = e.target && e.target.closest ? e.target : null;
    if (!t || e.button !== 0) return false;
    if (t.closest(MUAF) && !t.closest('a[href], button, summary')) return false;
    gezindi();
    if (e.detail >= 2 && performance.now() - sonGezinti < 900) return true;      // ilk tık gezindi → ikinci tık yeni görünüme düşmesin
    return e.detail >= 2 && !!t.closest(TEK) && performance.now() - ilkTik < 700; // açılır öğe açılıp kapanmasın, bağ iki kez işlemesin
  }
  addEventListener('mousedown', (e) => { if (e.detail >= 2 && e.button === 0 && e.target.closest && e.target.closest(TEK) && !e.target.closest(MUAF)) e.preventDefault(); }, true);
  addEventListener('click', (e) => {
    if (cift(e)) { e.preventDefault(); e.stopImmediatePropagation(); sayac.yutulan++; return; }
    if (e.detail <= 1) { ilkTik = performance.now(); setTimeout(gezindi, 0); }
  }, true);

  window.__abSade = { cift: sayac };
  if (!UST || /^abpn:/.test(window.name || '') || oku('ab:icindekiler') === '0' || /[?&]gomulu=1/.test(location.search)) return;

  // ---------- 2) ortak içindekiler ----------
  const AD = 'ab-ic';
  const ETK = 'a[href], button, input, select, textarea, summary, label, [role=button], [role=tab], [role=slider], [role=switch], [role=checkbox], [role=menuitem], [tabindex]:not([tabindex="-1"]), [onclick], canvas, iframe, video, .ab-kulak';
  const css = `
.${AD}{position:fixed;right:0;top:0;z-index:2147480000;pointer-events:none;font:500 14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif}
.${AD}-cz{position:absolute;right:3px;display:flex;flex-direction:column;align-items:flex-end;gap:5px;pointer-events:none;transition:opacity .15s}
.${AD}-cz i{display:block;height:2px;width:12px;border-radius:2px;background:color-mix(in srgb,currentColor 32%,transparent);color:var(--ink,var(--yazi,#16181d))}
.${AD}-cz i.h3{width:7px}.${AD}-cz i.on{background:var(--acc,#1d5fd6);width:16px}.${AD}-cz i.h3.on{width:11px}
.${AD}-pn{position:fixed;right:6px;top:0;max-height:min(70vh,560px);width:min(300px,calc(100vw - 24px));overflow:auto;overscroll-behavior:contain;margin:0;padding:6px;list-style:none;
 background:var(--paper,var(--kagit,#fff));color:var(--ink,var(--yazi,#16181d));border:1px solid var(--cizgi,#d6dbe2);border-radius:12px;box-shadow:0 10px 30px rgba(15,25,40,.16);
 pointer-events:auto;opacity:0;visibility:hidden;transition:opacity .14s,visibility 0s linear .14s}
.${AD}.acik .${AD}-pn{opacity:1;transform:none;visibility:visible;transition:opacity .14s}
.${AD}.acik .${AD}-cz{opacity:0}
.${AD}-pn a{display:block;padding:7px 10px;border-radius:8px;color:inherit;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${AD}-pn a.h3{padding-left:22px;font-weight:400;opacity:.85}
.${AD}-pn a:hover,.${AD}-pn a:focus-visible{background:color-mix(in srgb,var(--acc,#1d5fd6) 10%,transparent);outline:none}
.${AD}-pn a.on{color:var(--acc,#1d5fd6);font-weight:600}
@media (pointer:coarse){.${AD}-pn a{padding:11px 12px}.${AD}-cz{gap:7px}}
@media print{.${AD}{display:none}}
@media (prefers-reduced-motion:reduce){.${AD}-pn,.${AD}-cz{transition:none!important}}
html.${AD}-var .ak-ic-serit{display:none!important}`;
  let kok = null, cz = null, pn = null, B = [], aktif = -1, acik = false, kapaZ = 0, olcZ = 0;
  const cw = () => H.clientWidth || innerWidth;
  const gorunur = (el) => { if (!el.isConnected) return false; const r = el.getBoundingClientRect(); return (r.width > 0 || r.height > 0) && getComputedStyle(el).visibility !== 'hidden'; };
  function topla() {
    if (!d.body) return [];
    return [...d.body.querySelectorAll('h2, h3')].filter((h) => !h.closest('.abp, .ab-pencere, .ab-balon, nav, aside, dialog, header, footer, [role=dialog], [hidden], .' + AD + ', [aria-hidden="true"]')
      && (h.textContent || '').trim().length > 1 && gorunur(h)).slice(0, 60);
  }
  function kur() {
    if (kok) return;
    const s = d.createElement('style'); s.id = AD + '-stil'; s.textContent = css; d.head.appendChild(s);
    kok = d.createElement('div'); kok.className = AD; kok.setAttribute('data-ab-ic', '');
    kok.innerHTML = `<div class="${AD}-cz" aria-hidden="true"></div><nav class="${AD}-pn" aria-label="İçindekiler"></nav>`;
    cz = kok.firstChild; pn = kok.lastChild;
    d.body.appendChild(kok);
    pn.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a) return; e.preventDefault();
      const h = B[+a.dataset.i]; if (h && h.isConnected) { h.scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' }); }
      if (e.pointerType !== 'mouse' || matchMedia('(pointer:coarse)').matches) kapat();
    });
    pn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(kapaZ); kapaZ = setTimeout(kapat, 260); } });
    pn.addEventListener('pointerenter', () => clearTimeout(kapaZ));
    pn.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } });
  }
  const azHareket = () => (matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az';
  function ciz() {
    const yeni = topla();
    if (yeni.length < 3) { if (kok) kok.hidden = true; H.classList.remove(AD + '-var'); B = []; return; }
    kur(); kok.hidden = false; H.classList.add(AD + '-var');
    const ayni = yeni.length === B.length && yeni.every((h, i) => h === B[i]);
    B = yeni;
    if (!ayni) {
      cz.innerHTML = B.map((h) => `<i class="${h.tagName === 'H3' ? 'h3' : ''}"></i>`).join('');
      pn.innerHTML = B.map((h, i) => { const a = d.createElement('a'); a.href = h.id ? '#' + h.id : '#'; a.dataset.i = i; a.className = h.tagName === 'H3' ? 'h3' : ''; a.textContent = h.textContent.trim().replace(/\s+/g, ' ').slice(0, 90); return a.outerHTML; }).join('');
    }
    yerlestir(); isaretle();
  }
  // çizgiler: altında en az etkileşimli öğe olan dikey aralık (kapalıyken tık almasa da görsel üst üste binme de olmasın)
  function engelSay(y0, y1) {
    let n = 0; const x0 = cw();
    for (let y = y0; y <= y1; y += 7) for (const dx of [3, 9, 15]) {
      const st = d.elementsFromPoint(x0 - dx, y); const ilk = st.find((el) => !kok.contains(el));
      if (ilk && ilk.closest && ilk.closest(ETK)) n++;
    }
    return n;
  }
  let yer = null;
  function yerlestir() {
    if (!kok || kok.hidden) return;
    const vh = innerHeight, boy = Math.min(B.length * 7, vh * 0.5), adaylar = [];
    for (const f of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82]) adaylar.push(Math.round(Math.max(56, Math.min(vh - boy - 56, vh * f - boy / 2))));
    let en = adaylar[0], enN = Infinity;
    for (const y of adaylar) { const n = engelSay(y, y + boy); if (n < enN) { en = y; enN = n; } if (!n) break; }
    yer = { y: en, boy, engel: enN };
    cz.style.top = en + 'px'; cz.style.height = boy + 'px'; cz.style.overflow = 'hidden';
    cz.style.opacity = enN ? '0' : ''; // boş aralık yoksa çizgiler görünmez (tık zaten almaz); kenardan çekme yine açar
  }
  function isaretle() {
    if (!B.length) return;
    let i = 0; const s = 90;
    B.forEach((h, j) => { if (h.getBoundingClientRect().top < s) i = j; });
    if (i === aktif) return; aktif = i;
    [...cz.children].forEach((x, j) => x.classList.toggle('on', j === i));
    [...pn.children].forEach((x, j) => x.classList.toggle('on', j === i));
  }
  function ac() {
    if (!kok || kok.hidden || acik) return;
    acik = true; kok.classList.add('acik');
    const r = pn.getBoundingClientRect(), vh = innerHeight;
    const y = Math.max(8, Math.min(vh - r.height - 8, (yer ? yer.y + yer.boy / 2 : vh / 2) - r.height / 2));
    pn.style.top = y + 'px';
    const on = pn.querySelector('a.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function kapat() { clearTimeout(kapaZ); if (!acik) return; acik = false; kok.classList.remove('acik'); }
  // açılma kuralı: imleç sağ kenar şeridinde VE altındaki öğe etkileşimli değil
  const serit = (x, y, kaba) => !!(kok && !kok.hidden && yer && x >= cw() - (kaba ? 22 : 16) && y >= yer.y - 12 && y <= yer.y + yer.boy + 12);
  const altEtk = (x, y) => { const st = d.elementsFromPoint(x, y).filter((el) => !kok.contains(el)); return !!(st[0] && st[0].closest && st[0].closest(ETK)); };
  let bekle = 0;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || acik) return;
    if (serit(e.clientX, e.clientY, false) && !altEtk(e.clientX, e.clientY)) { if (!bekle) bekle = setTimeout(() => { bekle = 0; ac(); }, 110); }
    else if (bekle) { clearTimeout(bekle); bekle = 0; }
  }, { passive: true });
  // dokunma: sağ kenardan sola çekme ya da çizgi şeridine (etkileşimli öğe olmayan yere) dokunma
  let tb = null;
  addEventListener('pointerdown', (e) => { if (acik && !kok.contains(e.target)) kapat(); }, { capture: true, passive: true });
  addEventListener('touchstart', (e) => {
    const t = e.touches[0]; if (e.touches.length !== 1 || acik) { tb = null; return; }
    tb = t.clientX >= cw() - 24 ? { x: t.clientX, y: t.clientY, t: performance.now(), etk: altEtk(t.clientX, t.clientY) } : null;
  }, { capture: true, passive: true });
  addEventListener('touchmove', (e) => { if (!tb) return; const t = e.touches[0]; if (tb.x - t.clientX > 28 && Math.abs(t.clientY - tb.y) < 60) { tb = null; ac(); } }, { capture: true, passive: true });
  addEventListener('touchend', (e) => {
    if (!tb) return; const t = e.changedTouches[0], b = tb; tb = null;
    const dx = b.x - t.clientX, dy = Math.abs(t.clientY - b.y);
    if (dx > 28 && dy < 60) ac();                                                   // kenardan çekme
    else if (!b.etk && Math.abs(dx) < 8 && dy < 8 && serit(b.x, b.y, true) && performance.now() - b.t < 400) ac(); // çizgilere dokunma
  }, { capture: true, passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && acik) kapat(); }, true);
  // yeniden çizim: DOM değişimi (SPA), adres, boyut; sayfa hareketinde etkin madde + yer
  const planla = () => { clearTimeout(olcZ); olcZ = setTimeout(ciz, 250); };
  let kayZ = 0;
  addEventListener('scroll', () => { isaretle(); if (!kayZ) kayZ = setTimeout(() => { kayZ = 0; yerlestir(); }, 300); }, { passive: true, capture: true });
  addEventListener('resize', planla); addEventListener('scrollend', () => yerlestir(), { capture: true }); addEventListener('hashchange', planla);
  const basla = () => { ciz(); new MutationObserver((m) => { if (m.some((x) => !kok || !kok.contains(x.target))) planla(); }).observe(d.body, { childList: true, subtree: true }); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', basla, { once: true }); else basla();
  Object.assign(window.__abSade, { ic: { ac, kapat, ciz, durum: () => ({ var: !!(kok && !kok.hidden), n: B.length, acik, yer, kutu: kok && cz.getBoundingClientRect().toJSON() }) } });
})();
