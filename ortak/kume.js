/* ortak/kume.js — SEÇENEK KÜMESİ KÜÇÜLT / AÇ (2 Ara 2026). ara-balon.js yükler (her belge, Akademi dahil).
   Düğme / seçenek kümeleri (araç satırı, sim düğmeleri, çipler, ayar grupları, [role=toolbar], [data-kume]) başında küçük «−» düğmesi:
   basınca küme tek satırlık «⋯ N seçenek» hapına iner, basınca geri açılır. Durum sayfa başına hatırlanır: localStorage ab:kume:<yol> = [anahtar…].
   Soru blokları (.sa), pencere başlıkları, üst çubuk, menüler, gezinme, sürükleyerek sıralanan şeritler ([data-absira]) ve kalem arayüzleri (.abi-ui, .kalem-panel, .t9kalem-*) kümelenmez. Kapat: localStorage ab:kume = '0'. Sınama: window.__abKume. */
(function () {
  'use strict';
  if (window.__abKume) return;
  const d = document, H = d.documentElement;
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* kapalı */ } };
  if (oku('ab:kume') === '0') { window.__abKume = { kapali: true }; return; }
  const SEC = '[data-kume], [role=toolbar], .dug, .cips, .kb-kat, fieldset, [class*="kontrol"], [class*="controls"], [class*="ctrl"], [class*="secenek"], [class*="ayar-grup"], .wgt-row, .ak-not-grup';
  const DIS = 'header, nav, [role=menu], [role=menubar], [role=tablist], [role=dialog]:not(.abp), .abp-bas, .abp-olc-p, .sa, .kb-ust, .ab-ic, [data-ab-ic], .abv-p, .abk-serit, .ak-not-serit, .ab-kume-d, form[role=search], .ust, [data-absira], .abi-ui, .kalem-panel, .t9kalem-serit, .t9kalem-hap';
  const KONTROL = 'button, input:not([type=hidden]), select, [role=button], [role=tab], [role=slider], a.cip';
  const anahtarAd = () => 'ab:kume:' + location.pathname + (location.hash.startsWith('#/') ? location.hash.split('?')[0] : '');
  let KAPALI = new Set();
  const durumOku = () => { try { KAPALI = new Set(JSON.parse(oku(anahtarAd()) || '[]')); } catch (e) { KAPALI = new Set(); } };
  const durumYaz = () => yaz(anahtarAd(), KAPALI.size ? JSON.stringify([...KAPALI]) : null);
  function stil() {
    if (d.getElementById('ab-kume-stil')) return;
    const s = d.createElement('style'); s.id = 'ab-kume-stil';
    s.textContent = `.ab-kume{position:relative}
.ab-kume-d{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:26px;height:26px;padding:0 6px;margin:0 4px 0 0;border:1px solid transparent;border-radius:8px;background:transparent;color:inherit;font:600 13px/1 system-ui,sans-serif;opacity:.45;cursor:pointer;vertical-align:middle}
.ab-kume-d:hover,.ab-kume-d:focus-visible{opacity:1;border-color:currentColor}
@media (hover:none){.ab-kume-d{opacity:.7;min-width:34px;height:34px}}
.ab-kume-kapali>:not(.ab-kume-d){display:none!important}
.ab-kume-kapali>.ab-kume-d{opacity:.85;border-color:color-mix(in srgb,currentColor 30%,transparent);border-radius:999px;padding:0 10px}`;
    (d.head || H).appendChild(s);
  }
  function aday(el) {
    if (!el.isConnected || el.closest(DIS)) return false;
    let n = 0; for (const c of el.querySelectorAll(KONTROL)) { if (!c.closest('.ab-kume-d')) n++; if (n >= 2) break; }
    if (n < 2) return false;
    const R = el.getBoundingClientRect(); if (R.width < 40 || R.height < 10) return false;
    return !el.parentElement || !el.parentElement.closest('.ab-kume');   // iç içe kümede yalnız dıştaki
  }
  function anahtar(el, i) { return (el.id || el.getAttribute('data-kume') || (el.className && String(el.className).split(/\s+/)[0]) || el.tagName.toLowerCase()) + '#' + i; }
  function uygula(el, k) {
    const kapali = KAPALI.has(k), b = el.querySelector(':scope > .ab-kume-d');
    if (!b) return;
    el.classList.toggle('ab-kume-kapali', kapali);
    const n = [...el.children].filter((c) => c !== b).length;
    b.setAttribute('aria-expanded', String(!kapali));
    b.textContent = kapali ? `⋯ ${n} seçenek` : '−';
    b.title = kapali ? 'Seçenekleri aç' : 'Seçenekleri küçült';
    b.setAttribute('aria-label', b.title);
  }
  let sayac = 0;
  function tara() {
    stil(); durumOku();
    const say = new Map(); let n = 0;
    for (const el of d.querySelectorAll(SEC)) {
      if (!el.classList.contains('ab-kume') && !aday(el)) continue;
      const tip = anahtar(el, 0).split('#')[0], i = say.get(tip) || 0; say.set(tip, i + 1);
      const k = anahtar(el, i);
      // IST-012: sayfa kümenin içini yeniden çizdiyse (sınav atölyesi şıkları / satırları) düğme gitmiş olur → yeniden kurulur
      if (!el.classList.contains('ab-kume') || !el.querySelector(':scope > .ab-kume-d')) {
        el.classList.add('ab-kume'); el.dataset.kumeK = el.dataset.kumeK || k;
        const b = d.createElement('button'); b.type = 'button'; b.className = 'ab-kume-d';
        b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const kk = el.dataset.kumeK; if (KAPALI.has(kk)) KAPALI.delete(kk); else KAPALI.add(kk); durumYaz(); uygula(el, kk); });
        el.prepend(b);
      }
      uygula(el, el.dataset.kumeK); n++;
    }
    sayac = n;
  }
  let z = 0; const plan = () => { clearTimeout(z); z = setTimeout(tara, 400); };
  const basla = () => { tara(); new MutationObserver((M) => { if (M.some((m) => [...m.addedNodes].some((x) => x.nodeType === 1 && !(x.classList && x.classList.contains('ab-kume-d'))))) plan(); }).observe(d.body, { childList: true, subtree: true }); };
  addEventListener('hashchange', plan);
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', basla, { once: true }); else basla();
  window.__abKume = { tara, sayi: () => sayac, kapali: () => [...KAPALI] };
})();
