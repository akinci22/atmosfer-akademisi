/* ortak/pencere.js — ETK6 AYRI PENCERE (28 Kas 2026): küçük, ayrı yüzen pencereler (masa + telefon).
   window.AbPencere.ac({ anahtar, baslik, ciz(kap) → { dur() }? | url (+ cerceveAd: iframe adı), w, h, sabit? (çok pencerede ilk kapanan o olmaz) }) → pencere; .buyut(anahtar) (ETK7: başlıkta «Büyüt» düğmesi); .liste() · .odakla(anahtar) · .kapat(anahtar) · .hepsiniKapat()
   F3 (aşama 4): başlıkta «•••»nin solunda mini ‹ Geri (pencere içi gezinti; .geri(anahtar) · .geriVar(anahtar) · .gezinti(anahtar)); Alt+← aynı işi yapar.
   En temiz HUD: ince yarı saydam başlık şeridi (sürükle) · «⋯» (ortak menü: kenara gizle sağ / sol, boyu sıfırla, hepsini kapat) · ×;
   kenar ve köşe boyut tutamakları; en çok 4 pencere (beşincide en eski kapanır); odaklanan öne gelir; konum / boy anahtar başına hatırlanır
   (localStorage abp:<anahtar>); Esc odaktaki pencereyi kapatır. Ortak menü ve kenar hapı ara-balon.js'in window.__abOrtak'ından (yoksa yalnız ×).
   ETK8 (2 Ara): C + sol sürükle = pencerenin her yerinden taşı, C + sağ sürükle = boyut (ortak/yuzen.js — AbYuzen'e «abp» türüyle tanıtılır; yuzen.js sonradan
   yüklenirse «abyuzen-hazir» olayıyla). Boyut değişince «Aa» içerik ölçeği de güncellenir. Dış kancalar: .gizle(anahtar, 'sag'|'sol') · .sifirla(anahtar) · .bul(el). */
(function () {
  'use strict';
  if (window.AbPencere) return;
  const ENCOK = 8, Z0 = 2147481950, KISA = 32;
  const L = []; let Z = Z0, sira = 0;
  const AO = () => window.__abOrtak || null;
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch (e) { return null; } };
  const yaz = (a, v) => { try { localStorage.setItem(a, JSON.stringify(v)); } catch (e) { /* depolama kapalı */ } };
  const tel = () => matchMedia('(max-width: 640px)').matches;
  const W = () => document.documentElement.clientWidth || innerWidth, H = () => (window.visualViewport ? visualViewport.height : innerHeight);
  const IK = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  function stil() {
    if (document.getElementById('abp-stil')) return;
    const s = document.createElement('style'); s.id = 'abp-stil';
    s.textContent = `
.abp{position:fixed;left:0;top:0;display:flex;flex-direction:column;min-width:200px;min-height:140px;background:var(--zemin,#fff);color:var(--yazi,#16181d);border:1px solid var(--cizgi,#d6dbe1);border-radius:14px;box-shadow:0 18px 48px rgba(10,20,40,.22),0 2px 8px rgba(10,20,40,.08);overflow:hidden;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;contain:layout;outline:none}
.abp.abp-on{box-shadow:0 22px 60px rgba(10,20,40,.28),0 2px 10px rgba(10,20,40,.1);border-color:color-mix(in srgb,var(--acc,#1d5fd6) 45%,var(--cizgi,#d6dbe1))}
.abp-bas{flex:none;display:flex;align-items:center;gap:2px;height:${KISA}px;padding:0 2px 0 12px;background:color-mix(in srgb,var(--zemin,#fff) 72%,transparent);border-bottom:1px solid color-mix(in srgb,var(--cizgi,#d6dbe1) 70%,transparent);cursor:move;touch-action:none;user-select:none;-webkit-user-select:none;backdrop-filter:blur(6px)}
.abp-ad{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:600;color:var(--ikincil,#5b6472)}
.abp-dug{flex:none;display:inline-flex;align-items:center;justify-content:center;width:30px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--ikincil,#5b6472);cursor:pointer}
.abp-dug:hover,.abp-dug:focus-visible{background:color-mix(in srgb,var(--acc,#1d5fd6) 12%,transparent);color:var(--yazi,#16181d)}
.abp-dug[aria-pressed=true]{background:color-mix(in srgb,var(--acc,#1d5fd6) 14%,transparent);color:var(--yazi,#16181d)}
.abp-dug svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.abp-dug.abp-geri{width:24px}.abp-dug.abp-geri svg{width:15px;height:15px;stroke-width:2.4}
.abp-dug:disabled{opacity:.32;cursor:default;background:transparent!important;color:var(--ikincil,#5b6472)!important}
.abp-kad{position:absolute;z-index:5;top:${KISA + 2}px;right:30px;display:flex;flex-direction:column;gap:2px;padding:3px;border:1px solid var(--cizgi,#d6dbe1);border-radius:10px;background:var(--zemin,#fff);box-shadow:0 6px 18px rgba(10,20,40,.2)}.abp-kad .abp-dug{font:700 18px/1 system-ui,sans-serif}
.abp.abp-bol{border-radius:0}
html.abp-bolunmus body{padding-right:50vw;box-sizing:border-box}
.abp-ic{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:10px 12px}
.abp-ic.abp-cerceve{padding:0;overflow:hidden}
.abp-ic iframe{display:block;width:100%;height:100%;border:0;background:var(--zemin,#fff)}
.abp-t{position:absolute;z-index:2;touch-action:none}
.abp-t[data-k=l]{left:0;top:${KISA}px;bottom:14px;width:8px;cursor:ew-resize}.abp-t[data-k=r]{right:0;top:${KISA}px;bottom:14px;width:8px;cursor:ew-resize}
.abp-t[data-k=b]{left:14px;right:14px;bottom:0;height:8px;cursor:ns-resize}
.abp-t[data-k=bl]{left:0;bottom:0;width:18px;height:18px;cursor:nesw-resize}.abp-t[data-k=br]{right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize}
.abp-t[data-k=br]::after{content:"";position:absolute;right:4px;bottom:4px;width:8px;height:8px;border-right:2px solid var(--cizgi,#c3c9d1);border-bottom:2px solid var(--cizgi,#c3c9d1);border-radius:0 0 3px 0}
.abp-olc-p{position:absolute;right:6px;top:${KISA+4}px;z-index:3;display:flex;flex-wrap:wrap;gap:4px;max-width:calc(100% - 12px);padding:6px;border:1px solid var(--cizgi,#d6dbe1);border-radius:10px;background:var(--zemin,#fff);box-shadow:0 8px 24px rgba(10,20,40,.18);font:600 13px/1 system-ui,sans-serif}
.abp-olc-p button{font:inherit;border:1px solid var(--cizgi,#d6dbe1);background:transparent;color:inherit;border-radius:999px;padding:6px 10px;cursor:pointer}
.abp-olc-p button[aria-pressed=true]{background:color-mix(in srgb,var(--acc,#1d5fd6) 14%,transparent);border-color:var(--acc,#1d5fd6)}
.abp-surukle,.abp-surukle *{user-select:none!important;-webkit-user-select:none!important}
.abp-surukle iframe{pointer-events:none}
@media (pointer:coarse){.abp-bas{height:40px}.abp-dug{width:40px;height:38px}.abp-dug.abp-geri{width:34px}.abp-t[data-k=l],.abp-t[data-k=r]{width:14px}.abp-t[data-k=b]{height:14px}.abp-t[data-k=bl],.abp-t[data-k=br]{width:26px;height:26px}}
@media (prefers-reduced-motion:no-preference){.abp{transition:box-shadow .15s,border-color .15s}}`;
    document.head.appendChild(s);
  }
  // SADE (2 Ara): SON AÇILAN EN ÜSTTE — yeni pencere açıldıktan sonraki 1,5 sn'de eski pencerelerin iframe'i yüklenip odak alırsa (focusin) öne
  // gelmez; öne yalnız kullanıcının tıkı / dokunuşu / klavyesi getirir. Açılışta üst belgenin konumu korunur (gömülü sayfa scrollIntoView
  // ile üst belgeyi oynatmasın — Ctrl+Boşluk arama paneli «sayfa zıplıyor» kusuru).
  // kul = kullanıcının KENDİ öteleme niyeti (tekerlek, parmak sürüklemesi, öteleme tuşu, sürgü çubuğuna basma). Açılıştan sonra bu görülürse
  // koruma biter: akıcı gezinmenin kuyruğu (~360 ms) ya da uzun sürgü sürüklemesi «programın ötelemesi» sanılıp geri alınmasın (ESZ2 A-ortak).
  let sonAcilan = null, sonAcilis = -1e9, elle = -1e9, kul = -1e9;
  const OTUS = /^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown|ArrowLeft|ArrowRight| |Spacebar)$/;
  addEventListener('pointerdown', (e) => { elle = performance.now(); const d = document.documentElement; if (e.clientX >= d.clientWidth || e.clientY >= d.clientHeight) kul = elle; }, true);
  addEventListener('keydown', (e) => { elle = performance.now(); const h = e.target; if (OTUS.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !(h && (h.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(h.tagName || '')))) kul = elle; }, true);
  addEventListener('wheel', () => { elle = kul = performance.now(); }, { capture: true, passive: true });
  addEventListener('touchmove', () => { elle = kul = performance.now(); }, { capture: true, passive: true });
  function odakOne(p) { const t = performance.now(); if (sonAcilan && p !== sonAcilan && t - sonAcilis < 1500 && t - elle > 250) return; oneGetir(p); }
  function konumKoru() {
    const x = scrollX, y = scrollY, t0 = performance.now();
    const k = () => { if (kul > t0 || performance.now() - t0 > 1800) { removeEventListener('scroll', k, true); return; } if (performance.now() - elle > 300 && (scrollX !== x || scrollY !== y)) scrollTo(x, y); };
    addEventListener('scroll', k, true); setTimeout(() => removeEventListener('scroll', k, true), 1900);
  }
  function oneGetir(p) { if (p.el.style.zIndex !== String(Z)) p.el.style.zIndex = String(++Z); L.forEach((x) => x.el.classList.toggle('abp-on', x === p)); }
  function yerlestir(p, x, y, w, h, kalici) {
    const vw = W(), vh = H(), kb = matchMedia('(pointer:coarse)').matches ? 40 : KISA;
    w = sinir(w, Math.min(200, vw - 16), vw - 8); h = sinir(h, Math.min(140, vh - 16), vh - 8);
    x = sinir(x, 64 - w, vw - 64); y = sinir(y, 0, vh - kb); // başlık şeridi ekranda kalır
    Object.assign(p.g, { x, y, w, h });
    Object.assign(p.el.style, { left: `${Math.round(x)}px`, top: `${Math.round(y)}px`, width: `${Math.round(w)}px`, height: `${Math.round(h)}px` });
    if (kalici) yaz(`abp:${p.anahtar}`, p.g);
    olcUygula(p);
  }
  function ilkYer(o) {
    // telTam (N1-1, 19 Ara): telefonda liste paneli gibi pencereler neredeyse tam boy açılır (saklı eski boy yok sayılır; üst %45 kuralı onlara uymaz)
    if (o.telTam && tel()) { const vw0 = W(), vh0 = H(); return { x: 4, y: 8, w: vw0 - 8, h: Math.round(vh0 * 0.86) }; }
    const k = oku(`abp:${o.anahtar}`); if (k && k.w) return k;
    const vw = W(), vh = H(), n = L.length;
    if (tel()) { const y = 8 + n * 30; return { x: 8, y, w: vw - 16, h: Math.max(200, Math.round(vh * 0.45) - y - 8) }; } // telefonda üstte, ekranın üst %45'inde (alttaki panel ve araç satırı açık kalır)
    const w = o.w || Math.round(Math.min(920, vw * 0.6)), h = o.h || Math.round(Math.min(780, vh * 0.82)); /* v5.3: varsayılan büyük */
    return { x: o.yer === 'sol' ? 24 + n * 30 : Math.max(16, vw - w - 40 - n * 30), y: Math.max(12, Math.min(80, vh - h - 16)) + n * 30, w, h }; // yer: 'sol' → yan paneli örtmez
  }
  function kapat(p) {
    const i = L.indexOf(p); if (i < 0) return;
    L.splice(i, 1);
    if (p.bol) { p.bol = null; if (!L.some((x) => x.bol)) document.documentElement.classList.remove('abp-bolunmus'); }
    if (!L.length) document.documentElement.classList.remove('abp-surukle');
    if (p.gzZ) { clearInterval(p.gzZ); p.gzZ = 0; }
    try { if (p.tutucu && p.tutucu.dur) p.tutucu.dur(); } catch (e) { /* */ }
    if (p.kb) { try { p.kb.getir(true); const k = p.kb.hap(); if (k) k.remove(); } catch (e) { /* */ } }
    p.el.remove();
    const s = L[L.length - 1]; if (s) oneGetir(s);
    document.dispatchEvent(new CustomEvent('abpencere', { detail: { tur: 'kapat', anahtar: p.anahtar } }));
  }
  function kenarKur(p) {
    const A = AO(); if (!A || !A.kenar || p.kb) return p.kb;
    p.kb = A.kenar({ el: () => p.el, tx: (y) => (y === 'sag' ? W() - p.g.x + 12 : -(p.g.x + p.g.w) - 12), yer: () => ({ top: p.g.y, h: p.g.h }), getir: () => { p.kb.getir(false); p.gizli = null; oneGetir(p); }, ad: `Pencereyi geri getir: ${p.baslik}`, title: `${p.baslik} · dokun ya da içeri sürükle` });
    return p.kb;
  }
  function menuAc(p, btn, klavye) {
    const A = AO(); if (!A) return;
    if (A.menuAcik()) { A.menuKapat(false); return; }
    const I = A.IK || {};
    const og = [{ id: 'gizSag', ad: 'Sağa gizle', ik: I.gizSag || '' }, { id: 'gizSol', ad: 'Sola gizle', ik: I.gizSol || '' }, '-', { id: 'sifir', ad: 'Boyu ve yeri sıfırla', ik: '' }];
    if (L.length > 1) og.push({ id: 'hepsi', ad: `Bütün pencereleri kapat (${L.length})`, ik: '' });
    og.splice(og.indexOf('-'), 0, { id: 'buyut', ad: p.buyuk ? 'Eski boyuna' : 'Büyüt', ik: '' });
    if (!tel()) og.splice(og.indexOf('-'), 0, { id: 'bol', ad: p.bol ? 'Bölmeyi bırak' : 'Sağa ikiye böl', ik: '' });
    og.push('-', { id: 'kapat', ad: 'Kapat', ik: I.x || '', kisa: 'Esc' });
    A.menu(btn, og, (id) => {
      A.menuKapat(false);
      if (id === 'kapat') kapat(p);
      else if (id === 'hepsi') [...L].forEach(kapat);
      else if (id === 'buyut') buyut(p);
      else if (id === 'bol') { if (p.bol) bolBirak(p, true); else sagaBol(p); }
      else if (id === 'sifir') sifirla(p);
      else if (id === 'gizSag' || id === 'gizSol') gizle(p, id === 'gizSag' ? 'sag' : 'sol');
    }, klavye, { ad: 'Pencere seçenekleri' });
  }
  function sifirla(p) { try { localStorage.removeItem(`abp:${p.anahtar}`); } catch (e) { /* */ } buyukBirak(p); const g = ilkYer({ anahtar: '' }); yerlestir(p, g.x, g.y, g.w, g.h, false); }
  function gizle(p, yan) { const kb = kenarKur(p); if (!kb) return false; p.gizli = yan === 'sol' ? 'sol' : 'sag'; kb.gizle(p.gizli); return true; }
  function buyukBirak(p) { if (!p.buyuk) return; p.buyuk = null; p.el.classList.remove('abp-buyuk'); const b = p.el.querySelector('.abp-buy'); if (b) { b.setAttribute('aria-pressed', 'false'); b.title = 'Büyüt'; b.setAttribute('aria-label', 'Büyüt'); } }
  function buyut(p) { // ETK7: pencereyi ekrana yay / eski boyuna
    if (p.buyuk) { const g = p.buyuk; p.buyuk = null; yerlestir(p, g.x, g.y, g.w, g.h, true); }
    else { p.buyuk = { ...p.g }; if (p.kb && p.gizli) { p.kb.getir(false); p.gizli = null; } const m = tel() ? 4 : 8; yerlestir(p, m, m, W() - 2 * m, H() - 2 * m, false); }
    p.el.classList.toggle('abp-buyuk', !!p.buyuk);
    const b = p.el.querySelector('.abp-buy'); if (b) { b.setAttribute('aria-pressed', String(!!p.buyuk)); b.title = p.buyuk ? 'Eski boyuna' : 'Büyüt'; b.setAttribute('aria-label', b.title); }
    oneGetir(p); document.dispatchEvent(new CustomEvent('abpencere', { detail: { tur: 'boy', anahtar: p.anahtar } }));
  }
  // v5.5: sağa ikiye bölme (ekranın sağ yarısına kenetlenir; sayfa sol yarıda sürer) ve kademeli boy
  function bolBirak(p, geri) { if (!p.bol) return; const g = p.bol; p.bol = null; p.el.classList.remove('abp-bol'); if (!L.some((x) => x.bol)) document.documentElement.classList.remove('abp-bolunmus'); if (geri) yerlestir(p, g.x, g.y, g.w, g.h, true); }
  function sagaBol(p) { if (tel()) return; buyukBirak(p); L.forEach((x) => { if (x !== p) bolBirak(x, true); }); if (!p.bol) p.bol = { ...p.g }; const vw = W(), w = Math.round(vw / 2); p.el.classList.add('abp-bol'); yerlestir(p, vw - w, 0, w, H(), false); document.documentElement.classList.add('abp-bolunmus'); oneGetir(p); }
  addEventListener('resize', () => L.forEach((x) => { if (x.bol) { const vw = W(), w = Math.round(vw / 2); yerlestir(x, vw - w, 0, w, H(), false); } }));
  function kademe(p, y) { buyukBirak(p); bolBirak(p, false); const k = y > 0 ? 1.12 : 1 / 1.12, g = p.g, vw = W(), vh = H(); const w = sinir(g.w * k, Math.min(260, vw - 16), vw - 8), h = sinir(g.h * k, Math.min(200, vh - 16), vh - 8); yerlestir(p, sinir(g.x - (w - g.w) / 2, 4, Math.max(4, vw - w - 4)), sinir(g.y - (h - g.h) / 2, 4, Math.max(4, vh - h - 4)), w, h, true); }
  function kadAc(p) {
    let k = p.el.querySelector('.abp-kad'); const b = p.el.querySelector('.abp-buy');
    if (k) { k.remove(); b.setAttribute('aria-expanded', 'false'); return; }
    k = document.createElement('div'); k.className = 'abp-kad'; k.setAttribute('role', 'group'); k.setAttribute('aria-label', 'Pencere boyu');
    k.innerHTML = '<button type="button" class="abp-dug" data-k="1" aria-label="Büyüt (+)" title="Büyüt (+)">+</button><button type="button" class="abp-dug" data-k="0" aria-label="Ekrana yay / eski boyuna" title="Ekrana yay / eski boyuna">⤢</button><button type="button" class="abp-dug" data-k="-1" aria-label="Küçült (−)" title="Küçült (−)">−</button>';
    k.addEventListener('click', (e) => { const d = e.target.closest('button'); if (!d) return; const v = +d.dataset.k; if (v) kademe(p, v); else buyut(p); });
    k.addEventListener('pointerdown', (e) => e.stopPropagation());
    p.el.appendChild(k); b.setAttribute('aria-expanded', 'true');
  }
  // v5.5: Esc — odak pencerenin içinde olmasa da en üstteki pencere kapanır (başka katman Esc'i tüketmediyse)
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !L.length || (AO() && AO().menuAcik()) || escUst('pencere')) return;
    const h = e.target; if (h && h.closest && h.closest('.abp')) return;
    const ust = L.filter((x) => !x.gizli).sort((a, b) => (+b.el.style.zIndex || 0) - (+a.el.style.zIndex || 0))[0]; if (ust) { e.preventDefault(); kapat(ust); }
  });
  // v5.7 — Esc zinciri (ortak sözleşme window.__abEsc): Esc her basışta yalnız en üstteki katmanı kapatır
  function escK() { return (window.__abEsc = window.__abEsc || { S: ['balon', 'terim', 'kart', 'vurgu', 'pencere', 'yan'], A: {} }); }
  function escUst(ad) { const E = escK(); for (const k of E.S) { if (k === ad) return false; try { if (E.A[k] && E.A[k]()) return true; } catch (x) { /* yok */ } } return false; }
  escK().A.pencere = () => L.some((x) => !x.gizli);   // kenara gizlenmiş pencere zincire girmez
  function surukleKur(p) {
    let s = null;
    const bas = (e, k) => {
      if (e.button) return;
      buyukBirak(p);
      if (p.bol && k === 'tasi') { const g0 = p.bol; bolBirak(p, false); yerlestir(p, e.clientX - g0.w / 2, p.g.y, g0.w, g0.h, false); }
      s = { k, x0: e.clientX, y0: e.clientY, g: { ...p.g }, id: e.pointerId };
      e.currentTarget.setPointerCapture(e.pointerId); document.documentElement.classList.add('abp-surukle'); e.preventDefault();
    };
    const tasi = (e) => {
      if (!s || e.pointerId !== s.id) return;
      const dx = e.clientX - s.x0, dy = e.clientY - s.y0, g = s.g; let { x, y, w, h } = g;
      if (s.k === 'tasi') { x += dx; y += dy; }
      else { if (s.k.includes('r')) w += dx; if (s.k.includes('l')) { w -= dx; x += dx; } if (s.k.includes('b')) h += dy; if (s.k === 'l' || s.k === 'bl') { const mw = Math.min(200, W() - 16); if (w < mw) { x -= mw - w; w = mw; } } }
      yerlestir(p, x, y, w, h, false);
    };
    const bit = (e) => { if (!s || (e.pointerId !== undefined && e.pointerId !== s.id)) return; const sk = s.k; s = null; document.documentElement.classList.remove('abp-surukle'); if (sk === 'tasi' && e.clientX !== undefined && e.clientX >= W() - 10 && !tel()) { sagaBol(p); return; } if (!p.bol) yaz(`abp:${p.anahtar}`, p.g); };
    const bs = p.el.querySelector('.abp-bas');
    bs.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) bas(e, 'tasi'); });
    bs.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) { try { localStorage.removeItem(`abp:${p.anahtar}`); } catch (x) { /* */ } const g = ilkYer({ anahtar: '' }); yerlestir(p, g.x, g.y, g.w, g.h, false); } });
    p.el.querySelectorAll('.abp-t').forEach((t) => t.addEventListener('pointerdown', (e) => bas(e, t.dataset.k)));
    [bs, ...p.el.querySelectorAll('.abp-t')].forEach((t) => { t.addEventListener('pointermove', tasi); t.addEventListener('pointerup', bit); t.addEventListener('pointercancel', bit); });
  }
  // F (2 Ara): PENCERE BÜYÜYÜNCE İÇERİK DE BÜYÜR. Ölçek = genişlik / açılış genişliği (0,6–2,5). Ne büyüyeceği seçilir
  // (başlıktaki «Aa»): yazı · buton · şablon (bütün yerleşim, zoom) · pencere (başlık şeridi) · formül. Varsayılan hepsi; seçim
  // localStorage abp:olcek (bütün pencereler). iframe'li pencerede aynı kurallar aynı kökenli belgeye enjekte edilir.
  const OLC = [['yazi', 'Yazı'], ['buton', 'Buton'], ['sablon', 'Şablon'], ['pencere', 'Pencere'], ['formul', 'Formül']];
  const olcSec = () => { const v = oku('abp:olcek'); return Array.isArray(v) ? v : OLC.map((x) => x[0]); };
  const METIN = 'p,li,td,th,h1,h2,h3,h4,h5,h6,small,label,summary,dt,dd,figcaption,blockquote,pre';
  function olcCss(k, s, S) {
    const on = (x) => S.includes(x), R = [];
    if (on('sablon')) R.push(`${k} > body, ${k} > :not(head):not(style){zoom:${s}}`);
    else {
      const metinDisi = on('yazi') ? `:not(:is(${METIN}) *)` : '';
      if (on('yazi')) R.push(`${k} :is(${METIN}):not(:is(${METIN}) *){zoom:${s}}`);
      if (on('buton')) R.push(`${k} :is(button,input,select,[role=tab],[role=button])${metinDisi}{zoom:${s}}`);
      if (on('formul')) R.push(`${k} :is(.katex,mjx-container,.formul)${metinDisi}{zoom:${s}}`);
    }
    return R.join('\n');
  }
  function olcUygula(p) {
    if (!p.w0) return;
    const s = Math.round(sinir(p.g.w / p.w0, 0.6, 2.5) * 20) / 20, S = olcSec();
    if (s === p.s && S.join() === (p.S || []).join()) return;
    p.s = s; p.S = S;
    p.el.style.setProperty('--abp-s', String(s));
    const bas = p.el.querySelector('.abp-bas'); if (bas) bas.style.zoom = S.includes('pencere') ? String(Math.min(s, 1.6)) : '';
    const css = s === 1 ? '' : olcCss(`.abp[data-abp="${CSS.escape(p.anahtar)}"] .abp-ic`, s, S);
    let st = p.el.querySelector('style.abp-olc-st'); if (!st) { st = document.createElement('style'); st.className = 'abp-olc-st'; p.el.appendChild(st); }
    st.textContent = css;
    const f = p.el.querySelector('.abp-ic iframe');
    if (f) { try { const d = f.contentDocument; if (d && d.head) { let t = d.getElementById('abp-olc-ic'); if (!t) { t = d.createElement('style'); t.id = 'abp-olc-ic'; d.head.appendChild(t); } t.textContent = s === 1 ? '' : olcCss('html', s, S); } } catch (e) { /* başka köken */ } }
  }
  function olcPanel(p, btn) {
    let pn = p.el.querySelector('.abp-olc-p');
    if (pn) { pn.remove(); btn.setAttribute('aria-expanded', 'false'); return; }
    pn = document.createElement('div'); pn.className = 'abp-olc-p'; pn.setAttribute('role', 'group'); pn.setAttribute('aria-label', 'Pencere büyüyünce neler büyüsün');
    const ciz = () => { const S = olcSec(); pn.innerHTML = OLC.map(([k, a]) => `<button type="button" data-o="${k}" aria-pressed="${S.includes(k)}">${a}</button>`).join('') + `<button type="button" data-o="*" aria-pressed="${S.length === OLC.length}">Tümü</button>`; };
    pn.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-o]'); if (!b) return;
      let S = olcSec(); const k = b.dataset.o;
      if (k === '*') S = S.length === OLC.length ? [] : OLC.map((x) => x[0]); else S = S.includes(k) ? S.filter((x) => x !== k) : S.concat(k);
      yaz('abp:olcek', S); ciz(); L.forEach((x) => { x.S = null; olcUygula(x); });
    });
    ciz(); p.el.appendChild(pn); btn.setAttribute('aria-expanded', 'true');
  }
  // F3 (3 Ara, aşama 4): PENCERE İÇİ GERİ. Başlıkta «•••»nin hemen solunda mini ‹ (Alt+←; sağ tık menüsündeki «Geri» de bunu çağırır: menu.js).
  // Pencere kendi gezinti yığınını tutar: iframe load + hashchange + popstate + pushState / replaceState + tık sonrası bakış (aynı köken; başka
  // kökende düğme kapalı kalır). Yeni giriş mi, yerinde değişim mi: iframe history.length arttıysa yeni giriş (location.replace / replaceState → yerinde).
  // Geri = yığındaki önceki adrese location.replace; history.back() KULLANILMAZ: iframe'in geçmişi üst sayfanınkiyle ortaktır (birleşik oturum
  // geçmişi) — üst sayfa ya da başka bir pencere sonradan gezindiyse history.back() onu geri alırdı. Belge değişen dönüşte sürgü konumu geri gelir.
  const gzCerceve = (p) => p.el.querySelector('.abp-ic iframe');
  let GN = 0; const gnBak = () => { try { GN = history.length; } catch (e) { /* */ } };
  gnBak(); addEventListener('hashchange', gnBak); addEventListener('popstate', gnBak);
  const geriTusu = (e) => e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'Left');
  function gzDugme(p) {
    const b = p.el.querySelector('.abp-geri'); if (!b) return;
    const v = p.gz.i > 0; if (b.disabled !== !v) b.disabled = !v;
    document.dispatchEvent(new CustomEvent('abpencere', { detail: { tur: 'gezinti', anahtar: p.anahtar, geri: v } }));
  }
  // Bekçiler iframe'in load olayını BEKLEMEZ: ağır sayfada görseller inmeden (readyState loading / interactive) kullanıcı bir çapaya ya da
  // bağa gidebilir. ac() sonrasında ve her belge ayrılışında (pagehide) 25 ms'lik kısa yoklama yeni belgeyi görür görmez bekçileri takar
  // (belge başına bir kez: w.__abpGz); load yalnız konumu karşılaştırır + sürgü konumunu geri getirir. Yoklama en çok 20 sn, başka kökende durur.
  function gzYokla(p, eski) {
    if (p.gzZ) clearInterval(p.gzZ);
    const t0 = performance.now();
    const dur = () => { clearInterval(p.gzZ); p.gzZ = 0; };
    p.gzZ = setInterval(() => {
      const f = gzCerceve(p); let d = null;
      if (!f || !L.includes(p) || performance.now() - t0 > 20000) { dur(); return; }
      try { d = f.contentWindow.document; } catch (e) { dur(); return; }   // başka köken
      if (!d || d === eski) return;                                       // ayrılan belge hâlâ yerinde
      if (gzTak(p, f)) dur();
    }, 25);
  }
  // Tarayıcı, adresi (# dışında) üstündeki İKİ belgeyle aynı olan çerçeveyi yüklemez (öz yineleme koruması; biri serbest). Tam ekran kabuğunda
  // üst belgenin adresi de çerçevedeki sayfanınkidir → aynı sayfayı pencerede açmak boş kalırdı. O durumda adrese etkisiz «abpn=1» eklenir.
  function ozAdres(url) {
    try {
      const u = new URL(url, location.href), duz = (x) => String(x).split('#')[0];
      if (!/^https?:$/.test(u.protocol)) return url;
      let n = 0;
      for (let w = window, i = 0; w && i < 12; i++) { try { if (duz(w.location.href) === duz(u.href)) n++; } catch (e) { /* başka köken */ } if (w === w.parent) break; w = w.parent; }
      if (n < 2) return url;
      u.searchParams.set('abpn', '1');
      return u.href;
    } catch (e) { return url; }
  }
  // bekçileri bu belgeye tak (yoksa) + konumu gör · → true: gerçek belge (about:blank değil, aynı köken)
  function gzTak(p, f) {
    let w = null, u = '';
    try { w = f.contentWindow; u = w.location.href; } catch (e) { w = null; }   // başka köken: gezinti izlenmez
    if (!w || !u || u === 'about:blank') return false;
    if (w.__abpGz) { gzGor(p, f, ''); return true; }
    w.__abpGz = true;
    const d0 = w.document;
    const izle = (ip) => () => { try { gzGor(p, f, ip); } catch (e) { /* */ } };
    w.addEventListener('hashchange', izle(''));
    w.addEventListener('popstate', () => setTimeout(izle(''), 0));
    w.addEventListener('click', () => setTimeout(izle(''), 150), true);   // kancaların görmediği gezinti (önceden saklanmış pushState başvurusu)
    try {
      const Hs = w.history;
      ['pushState', 'replaceState'].forEach((m) => { const o = Hs[m]; if (typeof o !== 'function') return; Hs[m] = function () { const r = o.apply(this, arguments); izle(m === 'pushState' ? 'y' : 'r')(); return r; }; });
    } catch (e) { /* salt okunur */ }
    w.addEventListener('pagehide', () => {
      const G = p.gz;
      if (!G.bekle && G.i >= 0 && G.S[G.i]) { try { G.S[G.i].x = w.scrollX; G.S[G.i].y = w.scrollY; } catch (e) { /* */ } }
      gzYokla(p, d0);   // sıradaki belge load'dan önce izlensin
    });
    w.addEventListener('keydown', (e) => { if (geriTusu(e) && p.gz.i > 0 && L.includes(p)) { e.preventDefault(); e.stopPropagation(); geri(p); } }, true);
    gzGor(p, f, 'yuk');
    return true;
  }
  function gzYuk(p, f) {
    if (!gzTak(p, f)) return;
    if (p.gzZ) { clearInterval(p.gzZ); p.gzZ = 0; }
    const G = p.gz, s = G.kay; G.kay = null;   // geri dönülen belgenin sürgü konumu: görseller inince (load) yerine
    if (s && s === G.S[G.i] && s.y) setTimeout(() => { try { f.contentWindow.scrollTo(s.x || 0, s.y); } catch (e) { /* */ } }, 60);
  }
  function gzGor(p, f, ip) {
    const G = p.gz; let w = null, u = '', n = 0, d = null;
    try { w = f.contentWindow; u = w.location.href; n = w.history.length; d = w.document; } catch (e) { return; }
    if (!u || u === 'about:blank') return;
    const B = G.bekle;
    if (B) {
      if (B.u === u) { G.bekle = null; GN = n; const s = G.S[G.i]; if (ip === 'yuk' && s && s.y) G.kay = s; gzDugme(p); return; }
      // kendi geri isteğimiz yolda: AYRILAN belgenin kuyruk olaylarını (ör. replaceState ile çapa izleme) sayma. Yeni belge başka bir adres
      // gösteriyorsa olay atılmaz: hedef yerinde düzeltildi (aynı uzunluk) ya da varıştan sonra yeni giriş açıldı (uzunluk arttı).
      if (d === B.d && !B.ayni && performance.now() - B.t < 15000) return;
      G.bekle = null;
      if (n <= GN) { G.S[G.i] = { u }; GN = n; gzDugme(p); return; }
    }
    if (G.i >= 0 && G.S[G.i] && G.S[G.i].u === u) { GN = n; return; }
    // history.length üst sekmenin birleşik geçmişidir: taban (GN) bütün pencereler + üst belge için ortak tutulur. Arttıysa yeni giriş —
    // replaceState bile olsa (yönlendirici, çapa değişiminin hemen içinde adresi yerinde düzeltebilir)
    const komsu = (G.i > 0 && G.S[G.i - 1].u === u) || (G.i < G.S.length - 1 && G.S[G.i + 1].u === u);
    const yeni = n > GN || (ip === 'yuk' && !komsu);   // yeni belge yüklendi (bağ): geçmiş budanınca uzunluk artmayabilir
    if (G.i < 0) {
      // ilk belge: çerçevenin kendi oturum geçmişi (Navigation API, aynı köken) bekçiler takılmadan önceki girişleri de verir
      let S = [{ u }];
      try {
        const N = w.navigation, E = N && N.entries(), k = N && N.currentEntry ? N.currentEntry.index : -1;
        if (E && k > 0 && E[k] && E[k].url === u && E.slice(0, k + 1).every((e) => e && e.url)) S = E.slice(Math.max(0, k - 59), k + 1).map((e) => ({ u: e.url }));
      } catch (e) { /* desteklenmiyor */ }
      G.S = S; G.i = S.length - 1;
    }
    else if (ip === 'y' || yeni) { G.S = G.S.slice(0, G.i + 1); G.S.push({ u }); G.i++; if (G.S.length > 60) { G.S.shift(); G.i--; } }
    else if (ip === 'r') G.S[G.i] = { u };
    else if (G.i > 0 && G.S[G.i - 1].u === u) G.i--;                                             // tarayıcının kendi geri hareketi
    else if (G.i < G.S.length - 1 && G.S[G.i + 1].u === u) G.i++;                               // ileri
    else if (n >= 50) { G.S = G.S.slice(0, G.i + 1); G.S.push({ u }); G.i++; }                 // tavanda uzunluk artmaz: yeni say
    else G.S[G.i] = { u };                                                                       // location.replace (ör. kitaplık araması sorguyu yerinde yazar)
    GN = n; gzDugme(p);
  }
  function geri(p) {
    const G = p.gz; if (G.i <= 0) return false;
    const f = gzCerceve(p); let w = null; try { w = f && f.contentWindow; void w.location.href; } catch (e) { w = null; }
    if (!w) return false;
    const h = G.S[G.i - 1];
    try { const s = G.S[G.i]; s.x = w.scrollX; s.y = w.scrollY; } catch (e) { /* */ }
    let d = null, ayni = false; try { d = w.document; ayni = w.location.href.split('#')[0] === h.u.split('#')[0] && h.u.includes('#'); } catch (e) { /* */ }
    G.i--; G.bekle = { u: h.u, t: performance.now(), d, ayni }; gzDugme(p);   // ayni: yalnız çapa değişir (belge aynı kalır)
    try { w.location.replace(h.u); } catch (e) { G.bekle = null; G.i++; gzDugme(p); return false; }
    return true;
  }
  function ac(o) {
    stil();
    const anahtar = String(o.anahtar || `p${++sira}`);
    const var0 = L.find((x) => x.anahtar === anahtar);
    if (var0) { if (var0.kb && var0.gizli) var0.kb.getir(false), var0.gizli = null; oneGetir(var0); var0.el.focus({ preventScroll: true }); return var0; }
    while (L.length >= ENCOK) kapat(L.find((x) => !x.sabit) || L[0]); // sabit (İşaretlerim gibi) pencere en son kapanır
    konumKoru();
    const el = document.createElement('section');
    el.className = 'abp'; el.dataset.abp = anahtar; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', o.baslik || 'Pencere');
    el.innerHTML = `<div class="abp-bas" title="Sürükle: taşı · çift tık: yerine · C + sürükle: her yerinden taşı · C + sağ sürükle: boyut"><span class="abp-ad"></span><button type="button" class="abp-dug abp-geri" aria-label="Geri (Alt+←)" title="Geri (Alt+←)" disabled>${IK('<path d="M14.5 6 8.5 12l6 6"/>')}</button><button type="button" class="abp-dug abp-men" aria-label="Pencere seçenekleri" title="Seçenekler">${IK('<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>')}</button><button type="button" class="abp-dug abp-olc" aria-label="Ölçek: neler büyüsün" title="Ölçek: pencere büyüyünce neler büyüsün" aria-expanded="false">${IK('<path d="M4 18 9 6l5 12M6 14h6M15 18l3-7 3 7M16 16h4"/>')}</button><button type="button" class="abp-dug abp-buy" aria-label="Büyüt" title="Büyüt" aria-pressed="false">${IK('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')}</button><button type="button" class="abp-dug abp-x" aria-label="Kapat (Esc)" title="Kapat (Esc)">${IK('<path d="M6 6l12 12M18 6 6 18"/>')}</button></div><div class="abp-ic"></div><div class="abp-t" data-k="l"></div><div class="abp-t" data-k="r"></div><div class="abp-t" data-k="b"></div><div class="abp-t" data-k="bl"></div><div class="abp-t" data-k="br"></div>`;
    el.querySelector('.abp-ad').textContent = o.baslik || '';
    const p = { anahtar, baslik: o.baslik || '', el, g: {}, tutucu: null, kb: null, gizli: null, url: o.url || null, sabit: !!o.sabit, gz: { S: [], i: -1, bekle: null } };
    if (!AO()) el.querySelector('.abp-men').hidden = true;
    document.body.appendChild(el); L.push(p);
    p.w0 = tel() ? W() - 16 : (o.w || Math.round(Math.min(920, W() * 0.6)));
    const g = ilkYer({ ...o, anahtar }); yerlestir(p, g.x, g.y, g.w, g.h, false); oneGetir(p);
    const ic = el.querySelector('.abp-ic');
    if (o.url) { ic.classList.add('abp-cerceve'); const f = document.createElement('iframe'); if (o.cerceveAd) f.name = o.cerceveAd; f.src = ozAdres(o.url); f.title = o.baslik || 'Pencere'; ic.appendChild(f); }
    else if (o.ciz) { try { p.tutucu = o.ciz(ic, p) || null; } catch (e) { ic.textContent = 'Bu bölüm pencerede çizilemedi.'; } }
    el.addEventListener('pointerdown', () => oneGetir(p), true);
    el.addEventListener('focusin', () => odakOne(p));
    el.querySelector('.abp-x').addEventListener('click', () => kapat(p));
    el.querySelector('.abp-buy').addEventListener('click', () => kadAc(p));
    el.querySelector('.abp-olc').addEventListener('click', (e) => olcPanel(p, e.currentTarget));
    { const f = el.querySelector('.abp-ic iframe'); if (f) f.addEventListener('load', () => { p.S = null; olcUygula(p); try { f.contentDocument.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat) setTimeout(() => { if (!e.defaultPrevented && L.includes(p) && !escUst('pencere')) kapat(p); }, 0); }); } catch (x) { /* başka köken */ } }); }
    el.querySelector('.abp-men').addEventListener('click', (e) => menuAc(p, e.currentTarget, e.detail === 0));
    el.querySelector('.abp-geri').addEventListener('click', () => geri(p));
    el.addEventListener('load', (e) => { if (e.target && e.target.tagName === 'IFRAME' && e.target === gzCerceve(p)) gzYuk(p, e.target); }, true); // F3: pencere içi gezinti
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat && !e.defaultPrevented && !(AO() && AO().menuAcik()) && !escUst('pencere')) { e.preventDefault(); e.stopPropagation(); kapat(p); } else if (geriTusu(e) && p.gz.i > 0) { e.preventDefault(); e.stopPropagation(); geri(p); } });
    surukleKur(p);
    if (gzCerceve(p)) gzYokla(p, null);   // F3: ilk belge load'dan önce izlenir
    sonAcilan = p; sonAcilis = performance.now(); oneGetir(p);
    el.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('abpencere', { detail: { tur: 'ac', anahtar } }));
    return p;
  }
  // ETK8: C + sürükle (ortak/yuzen.js). Taşı / boyut pencerenin kendi yerleştiricisinden geçer (sınırlar, «Aa» ölçeği); bırakınca yer saklanır.
  const pBul = (el) => L.find((x) => x.el === el) || null;
  let yzTamam = false;
  function yuzenTanit() {
    const Y = window.AbYuzen; if (yzTamam || !Y || typeof Y.ekle !== 'function') return;
    yzTamam = true;
    Y.ekle({
      ad: 'abp', sec: '.abp', enAz: { w: 202, h: 142 },   // kutu ölçüsü (200×140 + 1 px kenarlık × 2)
      kilitli: (el) => { const p = pBul(el); return !p || !!p.gizli; },
      one: (el) => { const p = pBul(el); if (p) oneGetir(p); },
      tasi: (el, x, y) => { const p = pBul(el); if (!p) return; buyukBirak(p); yerlestir(p, x, y, p.g.w, p.g.h, false); },
      boyut: (el, w, h, x, y) => { const p = pBul(el); if (!p) return; buyukBirak(p); yerlestir(p, x, y, w - (el.offsetWidth - el.clientWidth), h - (el.offsetHeight - el.clientHeight), false); },   // AbYuzen kutu ölçüsü verir; pencere ölçüsü kenarlıksızdır
      bitti: (el) => { const p = pBul(el); if (!p) return; yaz(`abp:${p.anahtar}`, p.g); document.dispatchEvent(new CustomEvent('abpencere', { detail: { tur: 'boy', anahtar: p.anahtar } })); },
      kapat: (el) => { const p = pBul(el); if (p) kapat(p); },
      gizle: (el, yan) => { const p = pBul(el); return p ? gizle(p, yan) : false; },
      sifirla: (el) => { const p = pBul(el); if (p) sifirla(p); },
      buyut: (el) => { const p = pBul(el); if (p) buyut(p); },
    });
  }
  yuzenTanit(); document.addEventListener('abyuzen-hazir', yuzenTanit);
  addEventListener('resize', () => L.forEach((p) => { if (p.buyuk) { const m = tel() ? 4 : 8; yerlestir(p, m, m, W() - 2 * m, H() - 2 * m, false); } else yerlestir(p, p.g.x, p.g.y, p.g.w, p.g.h, false); }));
  window.AbPencere = {
    ac,
    liste: () => L.map((p) => ({ anahtar: p.anahtar, baslik: p.baslik, gizli: !!p.gizli })),
    odakla: (a) => { const p = L.find((x) => x.anahtar === a); if (!p) return false; if (p.kb && p.gizli) { p.kb.getir(false); p.gizli = null; } oneGetir(p); p.el.focus({ preventScroll: true }); return true; },
    kapat: (a) => { const p = L.find((x) => x.anahtar === a); if (p) kapat(p); return !!p; },
    hepsiniKapat: () => [...L].forEach(kapat),
    buyut: (a) => { const p = L.find((x) => x.anahtar === a); if (p) buyut(p); return !!(p && p.buyuk); },
    gizle: (a, yan) => { const p = L.find((x) => x.anahtar === a); return p ? gizle(p, yan) : false; },
    sifirla: (a) => { const p = L.find((x) => x.anahtar === a); if (p) sifirla(p); return !!p; },
    bul: (el) => { const k = el && el.closest ? el.closest('.abp') : null, p = k && pBul(k); return p ? { anahtar: p.anahtar, baslik: p.baslik, el: p.el, gizli: !!p.gizli, buyuk: !!p.buyuk, g: { ...p.g }, geri: p.gz.i > 0 } : null; },
    // F3: pencere içi geri (mini ‹ düğmesi, Alt+←, menu.js «Geri» satırı) · geriVar(anahtar) → bool · gezinti(anahtar) → { i, S: [adres] } (sınama)
    geri: (a) => { const p = L.find((x) => x.anahtar === a); return p ? geri(p) : false; },
    geriVar: (a) => { const p = L.find((x) => x.anahtar === a); return !!(p && p.gz.i > 0); },
    gezinti: (a) => { const p = L.find((x) => x.anahtar === a); return p ? { i: p.gz.i, S: p.gz.S.map((s) => s.u) } : null; },
    ENCOK, olcek: (a) => { const p = L.find((x) => x.anahtar === a); return p ? { s: p.s, S: p.S } : null; },
  };
})();
