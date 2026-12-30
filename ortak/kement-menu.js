/* kement-menu.js — kement seçiminin menüsü (Atmosfer Akademisi ortak katmanı).
   Sözleşme: KEMENT-SOZLESME.md §5. Çekirdeğe (kement.js · window.AbKement) yalnız dış arayüzden bağlanır:
     olay `abkement` (document) · AbKement.eylemler / calistir / daralt / genislet / kip / kapat / geriAl / turBilgi / secim / hazir
     (+ çekirdek yüklenmeden önce window.AbKementKuyruk). Çekirdek yoksa sessizce bekler, hata vermez.
   Görünenler (hepsi `abi-ui`, `data-abkisim="yok"`, `data-abmenu="yok"`; kısım hapı ve sağ tık menüsü bunları görmez):
     · seçim hapı — ilk satırda en çok 5 simge + «⋯»; alt dallı eylem aynı hapın içinde iç içe açılır («‹» geri)
     · karışık seçimde hapın üstünde tür çipleri («3 Paragraf») + «↑» (genişlet)
     · üstte çip «Kement · Esc» → kip listesi (Serbest · Kutu · Düzen) + adları göster + çık
     · 'bos' → 1,5 sn «Bir şey seçilmedi» · 'eylem' + geriVar → 6 sn «Geri al»
   Simgeler yazısız; adı basılı tutunca / üstünde durunca / klavye odağında küçük balonda görünür. İlk açılışlarda ve
   «Adları göster» açıkken ad simgenin altında yazar.
   window.AbKementMenu = { surum, acik, goster(b?), kapat(), adlar(acik?), durum() } (sınama ve hata ayıklama için). */
(function () {
  'use strict';
  const W = window, d = document, H = d.documentElement;
  const SURUM = 1;
  if (W.AbKementMenu && W.AbKementMenu.surum >= SURUM) return;

  // ---------------------------------------------------------------------------------------------------------------
  const Z = 2147482420;                       // kısım hapının (…2400) ve kalem şeridinin (…2013) üstü, AbMenu panelinin (…3600) altı
  const ILK_EN = 5;                           // bir satırda en çok simge
  const SN_BOS = 1500, SN_GERI = 6000, SN_HATA = 1800;
  const UZAK = 24;                            // hap bırakış noktasına en az bu kadar uzak
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* depo kapalı */ } };
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const simdi = () => performance.now();
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const K = () => W.AbKement || null;
  const fn = (ad) => { const k = K(); return k && typeof k[ad] === 'function' ? k[ad].bind(k) : null; };
  const guvenli = (f, yedek) => { try { return f(); } catch (e) { return yedek; } };
  const azHareket = () => !!(W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az' || oku('ab:hareket') === 'az';
  function koyuMu() { // kisim.js ile aynı ölçüt
    const t = H.dataset.theme || H.dataset.tema || '';
    if (/^(dark|koyu)$/i.test(t) || H.classList.contains('dark')) return true;
    if (/^(light|acik)$/i.test(t)) return false;
    try {
      for (const el of [d.body, H]) {
        if (!el) continue;
        const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor || ''); if (!m) continue;
        const p = m[1].split(/[\s,/]+/).map(Number); if (p.length > 3 && p[3] < 0.5) continue;
        return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2] < 110;
      }
    } catch (e) { /* yok */ }
    return false;
  }
  let sonTur = W.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches ? 'touch' : 'mouse';
  const dokunur = () => sonTur === 'touch' || sonTur === 'pen' || (sonTur !== 'mouse' && !!(W.matchMedia && matchMedia('(pointer: coarse)').matches));
  const girisAd = (t) => (t === 'touch' ? 'parmak' : t === 'pen' ? 'kalem' : t === 'klavye' ? 'klavye' : 'fare');

  // ---- simgeler (kisim.js çizgi dili: 24 × 24, 1.7 çizgi) --------------------------------------------------------
  const GOZ = 'M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12z';
  const NOK = (x) => `<circle cx="${x}" cy="12" r="1.35" fill="currentColor" stroke="none"/>`;
  const IK = {
    kement: '<ellipse cx="12.4" cy="9.4" rx="7.6" ry="4.9" stroke-dasharray="2.7 2.1"/><path d="M7.6 13.2c-1.3 1.1-1.6 2.7-.8 3.8.9 1.2 2.7 1.1 3.3-.1.4-.8 0-1.7-.9-1.9"/><path d="M8.3 17.6 7 20.4"/>',
    serbest: '<ellipse cx="12.4" cy="9.4" rx="7.6" ry="4.9" stroke-dasharray="2.7 2.1"/><path d="M7.6 13.2c-1.3 1.1-1.6 2.7-.8 3.8.9 1.2 2.7 1.1 3.3-.1.4-.8 0-1.7-.9-1.9"/><path d="M8.3 17.6 7 20.4"/>',
    kutu: '<rect x="4" y="5.4" width="16" height="13.2" rx="2.4" stroke-dasharray="3 2.4"/>',
    duzen: '<rect x="4" y="4.4" width="16" height="15.2" rx="2.6"/><path d="M4 9.4h16M10 9.4v10.2"/>',
    cik: '<path d="M6.6 6.6l10.8 10.8M17.4 6.6 6.6 17.4"/>',
    uc: NOK(5.6) + NOK(12) + NOK(18.4),
    geri: '<path d="M14.6 6l-6 6 6 6"/>',
    okSag: '<path d="M9.4 6l6 6-6 6"/>',
    tik: '<path d="M5.4 12.6l4.2 4.2 9-9.6"/>',
    geriAl: '<path d="M8.6 6.4 4.4 10.6l4.2 4.2M4.8 10.6h9.4a5 5 0 0 1 0 10h-2.6"/>',
    genislet: '<path d="M12 19.4V6.2M6.6 11.4 12 6l5.4 5.4"/><path d="M5 3.8h14"/>',
    ust: '<path d="M12 19.4V6.2M6.6 11.4 12 6l5.4 5.4"/><path d="M5 3.8h14"/>',
    isaret: '<path d="M7.4 4.4h9.2a1.3 1.3 0 0 1 1.3 1.3v13.9L12 15.6l-5.9 4V5.7a1.3 1.3 0 0 1 1.3-1.3z"/>',
    buyut: '<path d="M14 4.4h5.6V10M19.6 4.4 13 11M10 19.6H4.4V14M4.4 19.6 11 13"/>',
    yenisayfa: '<path d="M13.6 3.8H6.4a1.6 1.6 0 0 0-1.6 1.6v13.2a1.6 1.6 0 0 0 1.6 1.6h4"/><path d="M13.6 3.8l4.6 4.6v2.2M13.6 3.8v4.6h4.6"/><path d="M13.4 20.2v-2.4l5.2-5.2 2.4 2.4-5.2 5.2z"/>',
    not: '<path d="M5 4.6h14v9.4l-5.4 5.4H5z"/><path d="M13.6 19.4V14H19"/><path d="M8.4 9h7.2M8.4 12h4"/>',
    gizle: `<path d="${GOZ}"/><circle cx="12" cy="12" r="2.7"/><path d="M4.5 4.5l15 15"/>`,
    goster: `<path d="${GOZ}"/><circle cx="12" cy="12" r="2.7"/>`,
    vurgula: '<path d="M14.8 4.4l4.8 4.8-8.2 8.2-5.6.8.8-5.6z"/><path d="M4 20.2h8"/>',
    ara: '<circle cx="10.6" cy="10.6" r="6"/><path d="M15.2 15.2l4.6 4.6"/>',
    kopyala: '<rect x="8.6" y="8.6" width="11" height="11" rx="2.2"/><path d="M5.4 15.4V6.6a2 2 0 0 1 2-2h8"/>',
    pencere: '<rect x="3.4" y="8" width="12.6" height="11.4" rx="2.2"/><path d="M8 8V6.4a2 2 0 0 1 2-2h8.6a2 2 0 0 1 2 2v7.4a2 2 0 0 1-2 2H16"/>',
    tamekran: '<path d="M4.4 9V4.4H9M15 4.4h4.6V9M19.6 15v4.6H15M9 19.6H4.4V15"/>',
    sil: '<path d="M4.6 6.8h14.8M9.6 6.6V4.8h4.8v1.8M6.6 6.8l.9 12.4a1.4 1.4 0 0 0 1.4 1.3h6.2a1.4 1.4 0 0 0 1.4-1.3l.9-12.4"/><path d="M10.2 10.6v6M13.8 10.6v6"/>',
    renk: '<path d="M12 3.8a8.2 8.2 0 1 0 0 16.4c1.3 0 1.8-.9 1.4-1.9-.5-1.2.2-2.3 1.5-2.3h1.8a3.5 3.5 0 0 0 3.5-3.5c0-4.8-3.7-8.7-8.2-8.7z"/><circle cx="7.9" cy="11.4" r="1.1"/><circle cx="10.6" cy="7.6" r="1.1"/><circle cx="15" cy="7.9" r="1.1"/>',
    tasi: '<path d="M12 3.8v16.4M3.8 12h16.4M9.4 6.4 12 3.8l2.6 2.6M9.4 17.6l2.6 2.6 2.6-2.6M6.4 9.4 3.8 12l2.6 2.6M17.6 9.4l2.6 2.6-2.6 2.6"/>',
    ac: '<rect x="4" y="4" width="16" height="16" rx="3.4"/><path d="M8.4 10.6 12 14.2l3.6-3.6"/>',
    terim: '<path d="M17.4 5H6.6l6 7-6 7h10.8"/>',
    cal: '<path d="M8 5.4v13.2L18.6 12z"/>',
    yildiz: '<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/>',
    yazi: '<path d="M2.8 18.2 6.5 9l3.7 9.2M4.2 15h4.6M12.4 18.2 16.9 6l4.5 12.2M14 14.4h5.8"/>',
    katla: '<path d="M6 9.4l6 6 6-6"/>',
    odak: '<circle cx="12" cy="12" r="2.9"/><path d="M4.4 9V6.4a2 2 0 0 1 2-2H9M15 4.4h2.6a2 2 0 0 1 2 2V9M19.6 15v2.6a2 2 0 0 1-2 2H15M9 19.6H6.4a2 2 0 0 1-2-2V15"/>',
    sag: '<rect x="3.6" y="4.4" width="16.8" height="15.2" rx="2.4"/><path d="M12.6 4.4v15.2"/>',
    katman: '<path d="M12 4.2 3.6 8.6 12 13l8.4-4.4z"/><path d="M3.6 12.6 12 17l8.4-4.4"/>',
    adlar: '<path d="M4.4 6.4h15.2M4.4 12h9.6M4.4 17.6h12"/>',
    nokta: '<circle cx="12" cy="12" r="3.2"/>',
  };
  const svg = (ic) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>`;
  // simge biçimleri: tam <svg>, svg iç öğeleri, path verisi («M…»), IK anahtarı, kısa yazı / emoji
  function simgeHtml(s, id) {
    s = s == null ? '' : String(s).trim();
    if (/^<svg/i.test(s)) return s;
    if (s.indexOf('<') >= 0) return svg(s);
    if (/^[Mm]\s*-?[\d.]/.test(s)) return svg(`<path d="${esc(s)}"/>`);
    if (s && IK[s]) return svg(IK[s]);
    if (s && s.length <= 4) return `<span class="abkm-gl" aria-hidden="true">${esc(s)}</span>`;
    const k = String(id || '').split(':')[0];
    return svg(IK[id] || IK[k] || IK.nokta);
  }

  // ---- stil --------------------------------------------------------------------------------------------------------
  function stil() {
    if (d.getElementById('abkm-menu-stil')) return;
    const s = d.createElement('style'); s.id = 'abkm-menu-stil';
    s.textContent = `
.abkm-hap,.abkm .abkm-turler button,.abkm-liste,.abkm-ust,.abkm-not{background:rgba(255,255,255,.84);color:#1d1d1f;-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);box-shadow:0 10px 30px rgba(15,23,42,.16),0 1px 4px rgba(15,23,42,.1),0 0 0 .5px rgba(15,23,42,.12)}
.abkm,.abkm-liste,.abkm-ust,.abkm-not,.abkm-ipu{font:500 16px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;box-sizing:border-box}
.abkm-koyu .abkm-hap,.abkm.abkm-koyu .abkm-turler button,.abkm-koyu.abkm-liste,.abkm-koyu.abkm-ust,.abkm-koyu.abkm-not{background:rgba(44,44,46,.86);color:#f5f5f7;box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 .5px rgba(255,255,255,.16)}
.abkm{position:fixed;left:0;top:0;z-index:${Z};display:flex;flex-direction:column;align-items:center;gap:6px;max-width:calc(100vw - 16px);margin:0;padding:0;opacity:0;transform:scale(.94);transform-origin:var(--abkm-o,50% 100%);transition:opacity .13s ease,transform .18s cubic-bezier(.2,.9,.3,1.25);touch-action:manipulation}
.abkm.abkm-acik{opacity:1;transform:none}
.abkm[hidden],.abkm-liste[hidden],.abkm-ust[hidden],.abkm-not[hidden],.abkm-ipu[hidden],.abkm-turler[hidden]{display:none!important}
.abkm button,.abkm-liste button,.abkm-ust button,.abkm-not button{all:unset;box-sizing:border-box;position:relative;cursor:pointer;color:inherit;-webkit-tap-highlight-color:transparent}
.abkm-hap{display:flex;align-items:center;gap:1px;height:48px;max-width:100%;padding:0 4px;border-radius:24px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.abkm-hap::-webkit-scrollbar,.abkm-turler::-webkit-scrollbar{display:none}
.abkm-hap button{flex:none;display:inline-grid;place-items:center;align-content:center;width:40px;height:40px;border-radius:20px;transition:background .12s,color .12s,transform .12s}
.abkm-hap button:hover{background:rgba(120,120,128,.16)}
.abkm-hap button:active{transform:scale(.9);background:rgba(120,120,128,.26)}
.abkm button:focus-visible,.abkm-liste button:focus-visible,.abkm-ust button:focus-visible,.abkm-not button:focus-visible{outline:2px solid #0a84ff;outline-offset:-2px}
.abkm-hap button[aria-pressed=true]{background:#0a84ff;color:#fff}
.abkm-hap button[aria-expanded=true]{background:rgba(120,120,128,.24)}
.abkm-hap button[data-e=geri]{width:30px;opacity:.6}.abkm-hap button[data-e=geri]:hover{opacity:1}
.abkm-hap button[data-alt]::after{content:"";position:absolute;right:5px;bottom:5px;width:0;height:0;border-left:4px solid transparent;border-bottom:4px solid currentColor;opacity:.42}
.abkm-hap i{flex:none;width:1px;height:20px;margin:0 3px;background:currentColor;opacity:.16}
.abkm svg,.abkm-ust svg,.abkm-not svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.abkm-gl{font-size:19px;line-height:1;pointer-events:none}
.abkm-ad{display:none;max-width:52px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;font-weight:600;line-height:13px;opacity:.76;pointer-events:none}
.abkm.abkm-dok .abkm-hap{height:54px;border-radius:27px;padding:0 5px}
.abkm.abkm-dok .abkm-hap button{width:44px;height:44px;border-radius:22px}
.abkm.abkm-dok .abkm-hap button[data-e=geri]{width:34px}
.abkm.abkm-adli .abkm-hap{height:62px;border-radius:22px}
.abkm.abkm-adli .abkm-hap button{width:56px;height:54px;border-radius:15px;grid-template-rows:22px 13px;row-gap:4px}
.abkm.abkm-adli .abkm-hap button[data-e=geri]{width:32px}
.abkm.abkm-adli .abkm-ad{display:block}
.abkm-hap.abkm-alt{display:grid;height:auto!important;padding:5px;grid-template-columns:auto repeat(var(--abkm-k,5),auto);grid-auto-rows:auto;gap:2px;border-radius:22px;align-items:center}
.abkm-hap.abkm-alt button[data-e=geri]{grid-row:1 / span 9;align-self:stretch;height:auto;min-height:40px}
.abkm-turler{display:flex;gap:6px;max-width:100%;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:5px 2px}
.abkm-turler button{flex:none;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px 0 10px;border-radius:16px;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;transition:transform .12s}
.abkm-turler button:active{transform:scale(.95)}
.abkm-turler button b{font-weight:700;opacity:.62}
.abkm-turler button[data-e=genislet]{width:32px;padding:0;justify-content:center}
.abkm-turler svg{width:17px;height:17px}
.abkm.abkm-dok .abkm-turler button{height:34px}.abkm.abkm-dok .abkm-turler button::before{content:"";position:absolute;left:0;right:0;top:-5px;bottom:-5px}
.abkm.abkm-dok .abkm-turler button[data-e=genislet]{width:44px}
.abkm-liste{position:fixed;left:0;top:0;z-index:${Z + 1};display:flex;flex-direction:column;min-width:210px;max-width:min(300px,calc(100vw - 16px));max-height:min(60vh,420px);overflow:auto;overscroll-behavior:contain;padding:5px;border-radius:14px;animation:abkmListe .14s ease-out}
@keyframes abkmListe{0%{opacity:0;transform:translateY(-4px)}100%{opacity:1;transform:none}}
.abkm-liste button{flex:none;display:flex;align-items:center;gap:10px;min-height:40px;padding:0 10px;border-radius:9px;font-size:16px;line-height:1.25}
.abkm-liste.abkm-dok button{min-height:44px}
.abkm-liste button>span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.abkm-liste svg{flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;opacity:.78;pointer-events:none}
.abkm-liste .abkm-gl{width:18px;text-align:center;font-size:17px}
.abkm-liste button>svg.abkm-uc{width:14px;height:14px;opacity:.42}
.abkm-liste button:hover,.abkm-liste button:focus-visible{background:rgba(120,120,128,.18)}
.abkm-liste button[aria-checked=true],.abkm-liste button[aria-pressed=true]{color:#0a84ff}.abkm-koyu.abkm-liste button[aria-checked=true],.abkm-koyu.abkm-liste button[aria-pressed=true]{color:#64b5ff}
.abkm-liste button[aria-checked=false]>svg.abkm-uc{opacity:0}
.abkm-liste .abkm-bas{font-weight:600}
.abkm-cizgi{flex:none;height:.5px;margin:3px 6px;background:rgba(120,120,128,.34)}
.abkm-ust{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:${Z};display:flex;align-items:center;gap:2px;padding:3px;border-radius:22px;animation:abkmUst .16s ease-out}
@keyframes abkmUst{0%{opacity:0;transform:translate(-50%,-6px)}100%{opacity:1;transform:translateX(-50%)}}
.abkm-ust button{display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 12px 0 9px;border-radius:18px;font-size:14px;font-weight:600;white-space:nowrap}
.abkm-ust button:hover{background:rgba(120,120,128,.14)}
.abkm-ust button[aria-expanded=true]{background:rgba(120,120,128,.22)}
.abkm-ust kbd{font:600 11.5px/1 inherit;padding:3px 6px;border-radius:6px;background:rgba(120,120,128,.16);opacity:.7}
.abkm-ust .abkm-x{display:none;width:40px;padding:0;justify-content:center}
.abkm-ust.abkm-dok button{height:40px}.abkm-ust.abkm-dok kbd{display:none}.abkm-ust.abkm-dok .abkm-x{display:inline-flex}
.abkm-not{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:${Z};display:flex;align-items:center;gap:4px;max-width:calc(100vw - 32px);min-height:40px;padding:4px 4px 4px 16px;border-radius:22px;font-size:14px;font-weight:600;animation:abkmNot .16s ease-out}
.abkm-not:not(:has(button)){padding-right:16px}
@keyframes abkmNot{0%{opacity:0;transform:translate(-50%,6px)}100%{opacity:1;transform:translateX(-50%)}}
.abkm-not>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.abkm-not button{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px 0 9px;border-radius:18px;color:#0a84ff;white-space:nowrap}
.abkm-koyu.abkm-not button{color:#64b5ff}
.abkm-not button:hover{background:rgba(120,120,128,.14)}
.abkm-not.abkm-dok button{height:44px;border-radius:22px}
.abkm-not svg{width:18px;height:18px}
.abkm-ipu{position:fixed;left:0;top:0;z-index:${Z + 2};padding:5px 9px;border-radius:8px;background:rgba(28,28,30,.92);color:#fff;font-size:12.5px;font-weight:600;line-height:1.2;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .1s}
.abkm-ipu.abkm-acik{opacity:1}
@media (prefers-reduced-motion:reduce){.abkm,.abkm-hap button,.abkm-liste,.abkm-ust,.abkm-not{transition:none;animation:none}}
@media print{.abkm,.abkm-liste,.abkm-ust,.abkm-not,.abkm-ipu{display:none!important}}`;
    (d.head || H).appendChild(s);
  }

  // ---- ortak öğe kurucu --------------------------------------------------------------------------------------------
  function kur(sinif, rol) {
    const el = d.createElement('div');
    el.className = sinif + ' abi-ui';
    el.setAttribute('data-abkisim', 'yok'); el.setAttribute('data-abmenu', 'yok'); el.setAttribute('data-ciftik', '');
    el.setAttribute('translate', 'no');
    if (rol) el.setAttribute('role', rol);
    el.hidden = true;
    el.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });
    el.addEventListener('pointerdown', (e) => { sonTur = e.pointerType || 'mouse'; e.stopPropagation(); });
    (d.body || H).appendChild(el);
    return el;
  }
  const ekli = (el) => el && el.isConnected ? el : null;
  function koy(el) { if (el && !el.isConnected) (d.body || H).appendChild(el); return el; }

  // ---- durum -------------------------------------------------------------------------------------------------------
  const S = {
    b: null, surum: null, liste: [], ilk: [], tasma: [],
    seviye: null,          // null = ilk satır; {e, cocuk: []} = alt dal açık
    nokta: null,           // son bırakış noktası {x, y, t}
    kap: null, hap: null, turler: null, liste_el: null, ust: null, not: null, ipu: null,
    olcu: null,            // {w, h} hap boyu (yerleşimde yeniden okunmaz)
    menuMs: 0, sayac: { goster: 0, eylem: 0 },
    notZaman: 0, notTur: '', ustAlt: 0,
  };
  const adliMi = () => { const v = oku('ab:kement-ad'); if (v === '1') return true; if (v === '0') return false; return (+oku('ab:kement-ad-n') || 0) < 3; };

  // ---- ad balonu (basılı tut / üstünde dur / klavye odağı) ------------------------------------------------------
  let ipuZaman = 0, ipuSon = 0, uzunBasti = null;
  function ipuGoster(btn) {
    const ad = btn && (btn.getAttribute('data-ad') || btn.getAttribute('aria-label')); if (!ad) return;
    if (!ekli(S.ipu)) S.ipu = kur('abkm-ipu', 'tooltip');
    const p = S.ipu; p.textContent = ad; p.hidden = false; p.classList.remove('abkm-acik');
    const r = btn.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
    const vw = H.clientWidth || innerWidth, vh = innerHeight;
    let y = r.bottom + 8; if (y + h > vh - 6) y = r.top - h - 8;
    p.style.left = Math.round(sinir(r.left + r.width / 2 - w / 2, 6, vw - w - 6)) + 'px';
    p.style.top = Math.round(sinir(y, 6, vh - h - 6)) + 'px';
    requestAnimationFrame(() => p.classList.add('abkm-acik'));
    ipuSon = simdi();
  }
  function ipuGizle() { clearTimeout(ipuZaman); if (S.ipu) { S.ipu.classList.remove('abkm-acik'); S.ipu.hidden = true; } }
  function ipuBagla(kok) {
    kok.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const b = e.target.closest && e.target.closest('button[data-ad]'); if (!b || !kok.contains(b)) return;
      clearTimeout(ipuZaman);
      ipuZaman = setTimeout(() => ipuGoster(b), simdi() - ipuSon < 900 ? 60 : 480);
    });
    kok.addEventListener('pointerout', (e) => { if (e.pointerType === 'mouse') { clearTimeout(ipuZaman); if (!kok.contains(e.relatedTarget)) ipuGizle(); } });
    kok.addEventListener('pointerdown', (e) => {
      uzunBasti = null;
      const b = e.target.closest && e.target.closest('button[data-ad]'); if (!b || e.pointerType === 'mouse') { ipuGizle(); return; }
      const x0 = e.clientX, y0 = e.clientY;
      clearTimeout(ipuZaman);
      ipuZaman = setTimeout(() => { uzunBasti = b; ipuGoster(b); try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) { /* yok */ } }, 420);
      const iptal = (ev) => { if (ev.type === 'pointermove' && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return; clearTimeout(ipuZaman); bit(); };
      const birak = () => { clearTimeout(ipuZaman); if (uzunBasti) setTimeout(ipuGizle, 700); bit(); };
      const bit = () => { removeEventListener('pointermove', iptal, true); removeEventListener('pointerup', birak, true); removeEventListener('pointercancel', iptal, true); };
      addEventListener('pointermove', iptal, true); addEventListener('pointerup', birak, true); addEventListener('pointercancel', iptal, true);
    });
    kok.addEventListener('click', (e) => { // basılı tutup adı gören kullanıcı bırakınca eylem çalışmaz
      if (uzunBasti && (e.target === uzunBasti || uzunBasti.contains(e.target))) { e.preventDefault(); e.stopImmediatePropagation(); uzunBasti = null; }
    }, true);
    kok.addEventListener('focusin', (e) => { const b = e.target.closest && e.target.closest('button[data-ad]'); if (b && b.matches(':focus-visible')) ipuGoster(b); });
    kok.addEventListener('focusout', (e) => { if (!kok.contains(e.relatedTarget)) ipuGizle(); });
  }

  // ---- düğme yazımı ------------------------------------------------------------------------------------------------
  function dugme(o) { // o: {id, ad, simge, etkin, alt, e (data-e), ek (öznitelik)}
    const ad = o.ad || o.id || '';
    return `<button type="button"${o.e ? ` data-e="${esc(o.e)}"` : ''}${o.id != null ? ` data-id="${esc(o.id)}"` : ''} data-ad="${esc(ad)}" aria-label="${esc(ad)}"` +
      `${o.etkin === true ? ' aria-pressed="true"' : ''}${o.alt ? ' data-alt="" aria-haspopup="true" aria-expanded="false"' : ''}${o.ek || ''}>` +
      `${simgeHtml(o.simge, o.id)}<span class="abkm-ad" aria-hidden="true">${esc(ad)}</span></button>`;
  }

  // ---- eylem listesi -----------------------------------------------------------------------------------------------
  function eylemleriAl(b) {
    const f = fn('eylemler'); if (!f) return [];
    const L = guvenli(() => f(b), []);
    return Array.isArray(L) ? L.filter((e) => e && e.id != null) : [];
  }
  function bol(L) {
    let ilk = L.filter((e) => e.ilk);
    if (!ilk.length) ilk = L.slice(0, ILK_EN);
    if (ilk.length > ILK_EN) ilk = ilk.slice(0, ILK_EN);
    const tas = L.filter((e) => ilk.indexOf(e) < 0);
    return { ilk, tas };
  }
  async function altAl(e) { // alt dalın çocukları; sözleşmede yalnız `altVar` var → var olan yollar sırayla denenir
    const b = S.b, k = K();
    try {
      let r = null;
      if (Array.isArray(e.alt)) r = e.alt;
      else if (typeof e.alt === 'function') r = e.alt(b);
      else if (k && typeof k.alt === 'function') r = k.alt(e.id, b);
      else if (k && typeof k.eylemAlt === 'function') r = k.eylemAlt(e.id, b);
      else if (k && typeof k.eylemTanim === 'function') { const t = k.eylemTanim(e.id); if (t && typeof t.alt === 'function') r = t.alt(b); }
      if (r && typeof r.then === 'function') r = await r;
      return Array.isArray(r) ? r.filter((c) => c && c.id != null) : null;
    } catch (x) { return null; }
  }

  // ---- seçim hapı --------------------------------------------------------------------------------------------------
  function kapKur() {
    if (ekli(S.kap)) return;
    stil();
    const k = S.kap = kur('abkm', 'toolbar');
    k.setAttribute('aria-label', 'Seçim');
    k.innerHTML = '<div class="abkm-turler" role="group" aria-label="Seçimdeki türler" hidden></div><div class="abkm-hap"></div>';
    S.turler = k.firstChild; S.hap = k.lastChild;
    ipuBagla(k);
    k.addEventListener('click', tikla);
    k.addEventListener('keydown', tusHap);
  }
  function hapYaz() {
    const k = S.kap, hap = S.hap, b = S.b;
    k.classList.toggle('abkm-koyu', koyuMu());
    k.classList.toggle('abkm-dok', dokunur());
    k.classList.toggle('abkm-adli', adliMi());
    // tür çipleri yalnız karışık seçimde
    const tl = b && b.turler && b.turler.length > 1 && b.turSayilari ? b.turler : null;
    if (tl && !S.seviye) {
      const tb = fn('turBilgi');
      let h = '';
      for (const t of tl) {
        const n = b.turSayilari[t] || 0, bi = tb ? guvenli(() => tb(t), null) : null, ad = (bi && bi.ad) || t;
        h += `<button type="button" data-tur="${esc(t)}" data-ad="${esc('Yalnız ' + ad)}" aria-label="${esc(n + ' ' + ad + ', yalnız bunlar')}"><b>${n}</b>${esc(ad)}</button>`;
      }
      if (fn('genislet')) h += dugme({ e: 'genislet', ad: 'Genişlet', simge: 'genislet' }).replace('<span class="abkm-ad" aria-hidden="true">Genişlet</span>', '');
      S.turler.innerHTML = h; S.turler.hidden = false;
    } else { S.turler.hidden = true; S.turler.innerHTML = ''; }
    // satır
    hap.classList.remove('abkm-alt'); hap.style.removeProperty('--abkm-k');
    if (S.seviye) {
      const c = S.seviye.cocuk, n = Math.min(ILK_EN, Math.max(1, c.length));
      hap.classList.add('abkm-alt'); hap.style.setProperty('--abkm-k', String(n));
      hap.setAttribute('aria-label', S.seviye.e.ad || '');
      hap.innerHTML = dugme({ e: 'geri', ad: 'Geri', simge: 'geri' }) + c.map((x) => dugme({ id: x.id, e: 'cocuk', ad: x.ad, simge: x.simge, etkin: x.etkin })).join('');
    } else {
      hap.removeAttribute('aria-label');
      let h = S.ilk.map((e) => dugme({ id: e.id, e: 'eylem', ad: e.ad, simge: e.simge, etkin: e.etkin, alt: !!e.altVar })).join('');
      if (S.tasma.length || (fn('genislet') && !(tl))) h += (h ? '<i></i>' : '') + dugme({ e: 'uc', ad: 'Daha', simge: 'uc', ek: ' aria-haspopup="menu" aria-expanded="false"' });
      hap.innerHTML = h;
    }
  }
  function goster(b, o) {
    o = o || {};
    const t0 = simdi();
    if (!b || !b.ogeler || !b.ogeler.length) { gizleHap(); return false; }
    kapKur(); koy(S.kap);
    const ayni = S.b && b.surum != null && b.surum === S.surum && !S.kap.hidden;
    S.b = b; S.surum = b.surum;
    const L = eylemleriAl(b);
    if (!L.length && !(b.turler && b.turler.length > 1)) { gizleHap(); return false; }
    S.liste = L; const p = bol(L); S.ilk = p.ilk; S.tasma = p.tas;
    if (!ayni) { S.seviye = null; listeKapat(); }
    else if (S.seviye) { const e = L.find((x) => x.id === S.seviye.e.id); if (!e) S.seviye = null; }
    const odakVardi = S.kap.contains(d.activeElement) ? (d.activeElement.getAttribute('data-id') || d.activeElement.getAttribute('data-e')) : null;
    hapYaz();
    const ilkKez = S.kap.hidden;
    S.kap.hidden = false;
    S.olcu = null;
    yerles(true);
    if (ilkKez) {
      S.kap.classList.remove('abkm-acik');
      if (azHareket()) S.kap.classList.add('abkm-acik'); else requestAnimationFrame(() => S.kap && S.kap.classList.add('abkm-acik'));
      S.sayac.goster++;
      if (oku('ab:kement-ad') == null) { const n = +oku('ab:kement-ad-n') || 0; if (n < 3) yaz('ab:kement-ad-n', String(n + 1)); }
    }
    if (odakVardi) { const q = S.kap.querySelector(`[data-id="${CSS.escape(odakVardi)}"], [data-e="${CSS.escape(odakVardi)}"]`); if (q) q.focus({ preventScroll: true }); }
    else if (o.odak || (b.giris === 'klavye' && !o.gez)) { if (b.giris === 'klavye' || o.odak) sonTur = 'klavye'; ilkOdak(); }
    S.menuMs = Math.round((simdi() - t0) * 10) / 10;
    return true;
  }
  function ilkOdak() { const q = S.kap && S.kap.querySelector('.abkm-hap button'); if (q) q.focus({ preventScroll: true }); }
  function gizleHap() {
    listeKapat(); ipuGizle();
    if (S.kap) { if (S.kap.contains(d.activeElement)) try { d.activeElement.blur(); } catch (e) { /* yok */ } S.kap.hidden = true; S.kap.classList.remove('abkm-acik'); }
    S.b = null; S.surum = null; S.seviye = null; S.liste = []; S.ilk = []; S.tasma = [];
  }

  // ---- yerleşim: seçim kutusunun üstü, yer yoksa altı; bırakış noktasından ≥ 24 px; ekrandan taşmaz -------------
  function alan() {
    const vv = W.visualViewport;
    const ox = vv ? vv.offsetLeft : 0, oy = vv ? vv.offsetTop : 0;
    const vw = vv ? vv.width : (H.clientWidth || innerWidth), vh = vv ? vv.height : innerHeight;
    let ust = oy + 8;
    if (ekli(S.ust) && !S.ust.hidden && S.ustAlt) ust = Math.max(ust, S.ustAlt + 6);
    return { l: ox + 8, r: ox + vw - 8, t: ust, b: oy + vh - 8 };
  }
  function kutuSimdi(b) {
    const k = b.kutu || { x: 0, y: 0, w: 0, h: 0 };
    const dy = k.sy != null ? (scrollY - k.sy) : 0, dx = k.sx != null ? (scrollX - k.sx) : 0;
    const l = k.x - dx, t = k.y - dy;
    return { l, t, r: l + (k.w || 0), b: t + (k.h || 0), w: k.w || 0, h: k.h || 0 };
  }
  function yerSec(r, w, h, A, P) {
    const icte = (x, y) => y >= A.t && y + h <= A.b;
    const yakin = (x, y) => P && P.x > x - UZAK && P.x < x + w + UZAK && P.y > y - UZAK && P.y < y + h + UZAK;
    const ortaX = P && P.x >= r.l && P.x <= r.r ? P.x : (sinir(r.l, A.l, A.r) + sinir(r.r, A.l, A.r)) / 2;
    const xAl = (cx) => sinir(cx - w / 2, A.l, Math.max(A.l, A.r - w));
    const G = 10;
    const ad = [
      ['ust', r.t - h - G, '50% 100%'],
      ['alt', r.b + G, '50% 0'],
      ['ic-ust', Math.max(r.t, A.t) + G, '50% 0'],
      ['ic-alt', Math.min(r.b, A.b) - h - G, '50% 100%'],
    ];
    if (P) ad.push(['n-ust', P.y - h - UZAK - 4, '50% 100%'], ['n-alt', P.y + UZAK + 4, '50% 0']);
    const buyuk = r.h > h * 2.4;
    for (const a of ad) {
      if (/^ic/.test(a[0]) && !buyuk) continue;
      const y = a[1]; if (!icte(0, y)) continue;
      let x = xAl(ortaX);
      if (yakin(x, y)) { // bırakış noktasının yanına kay
        const x1 = sinir(P.x + UZAK, A.l, Math.max(A.l, A.r - w)), x2 = sinir(P.x - UZAK - w, A.l, Math.max(A.l, A.r - w));
        if (!yakin(x1, y)) x = x1; else if (!yakin(x2, y)) x = x2; else continue;
      }
      return { x, y, o: a[2], ad: a[0] };
    }
    // hiçbiri olmadı (kutu ekranın dışında ya da ekranı kaplıyor): kenara tutun
    let y = r.b < A.t ? A.t : r.t > A.b ? A.b - h : (P ? (P.y - h - UZAK - 4 >= A.t ? P.y - h - UZAK - 4 : P.y + UZAK + 4) : A.t);
    y = sinir(y, A.t, Math.max(A.t, A.b - h));
    let x = xAl(ortaX);
    if (yakin(x, y)) { const x1 = sinir(P.x + UZAK, A.l, Math.max(A.l, A.r - w)), x2 = sinir(P.x - UZAK - w, A.l, Math.max(A.l, A.r - w)); x = !yakin(x1, y) ? x1 : x2; }
    return { x, y, o: '50% 0', ad: 'kenar' };
  }
  function yerles(olc) {
    const k = S.kap, b = S.b; if (!k || k.hidden || !b) return;
    if (olc || !S.olcu) S.olcu = { w: k.offsetWidth, h: k.offsetHeight };
    const A = alan(), r = kutuSimdi(b);
    const P = S.nokta && simdi() - S.nokta.t < 4000 ? { x: S.nokta.x - (scrollX - S.nokta.sx), y: S.nokta.y - (scrollY - S.nokta.sy) } : null;
    const y = yerSec(r, S.olcu.w, S.olcu.h, A, P);
    k.style.left = Math.round(y.x) + 'px'; k.style.top = Math.round(y.y) + 'px';
    k.style.setProperty('--abkm-o', y.o); k.dataset.yer = y.ad;
    if (S.liste_el && !S.liste_el.hidden && S.liste_el._capa) listeYerles(S.liste_el, S.liste_el._capa);
  }
  let yerKare = 0;
  const yerlesSonra = (olc) => { if (yerKare) return; yerKare = requestAnimationFrame(() => { yerKare = 0; yerles(olc); }); };

  // ---- eylem çalıştırma --------------------------------------------------------------------------------------------
  function kaynak(btn, ev) {
    const r = btn ? btn.getBoundingClientRect() : null;
    const giris = ev && ev.detail === 0 ? 'klavye' : girisAd(sonTur);
    return { giris, x: r ? r.left + r.width / 2 : 0, y: r ? r.top + r.height / 2 : 0, capa: btn || null, kaynak: 'menu' };
  }
  async function calistir(id, altId, btn, ev) {
    const f = fn('calistir'); if (!f) return;
    listeKapat(); ipuGizle();
    S.sayac.eylem++;
    const sv = S.surum;
    try {
      const r = altId != null ? f(id, kaynak(btn, ev), altId) : f(id, kaynak(btn, ev));
      if (r && typeof r.then === 'function') await r;
    } catch (e) {
      bildir('Olmadı, yeniden dene', null, SN_HATA);
      return;
    }
    // seçim duruyorsa (kapat:false eylemi) menüyü tazele; çekirdek yeni 'secim' yolladıysa zaten tazelenmiştir
    if (S.kap && !S.kap.hidden && S.surum === sv) {
      const s = fn('secim'), b = s ? guvenli(() => s(), null) : null;
      if (b && b.ogeler && b.ogeler.length) { S.seviye = null; goster(b, { odak: !!(btn && btn === d.activeElement) }); }
      else if (b === null && s) gizleHap();
    }
  }
  async function altAc(e, btn, ev) {
    const c = await altAl(e);
    if (!c) { calistir(e.id, null, btn, ev); return; }       // çocuklar alınamadı: çekirdek kendisi karar versin
    if (!c.length) return;
    S.seviye = { e, cocuk: c };
    hapYaz(); S.olcu = null; yerles(true);
    const q = S.hap.querySelector('button[data-e=cocuk]'); if (q && (ev && ev.detail === 0 || S.kap.contains(d.activeElement))) q.focus({ preventScroll: true });
  }
  function geriSeviye() {
    if (!S.seviye) return false;
    const id = S.seviye.e.id; S.seviye = null;
    hapYaz(); S.olcu = null; yerles(true);
    const q = S.hap.querySelector(`button[data-id="${CSS.escape(String(id))}"]`); if (q) q.focus({ preventScroll: true });
    return true;
  }
  function tikla(ev) {
    const btn = ev.target.closest && ev.target.closest('button'); if (!btn || !S.kap.contains(btn)) return;
    ev.preventDefault(); ev.stopPropagation();
    const e = btn.getAttribute('data-e'), id = btn.getAttribute('data-id');
    if (btn.closest('.abkm-turler')) {
      if (e === 'genislet') { const g = fn('genislet'); if (g) guvenli(() => g()); return; }
      const t = btn.getAttribute('data-tur'), dr = fn('daralt'); if (t && dr) guvenli(() => dr(t));
      return;
    }
    if (e === 'geri') { geriSeviye(); return; }
    if (e === 'uc') { tasmaAc(btn, ev); return; }
    if (e === 'cocuk') { calistir(S.seviye.e.id, idGeri(id, S.seviye.cocuk), btn, ev); return; }
    if (e === 'eylem') {
      const a = S.liste.find((x) => String(x.id) === id); if (!a) return;
      if (a.altVar) altAc(a, btn, ev); else calistir(a.id, null, btn, ev);
    }
  }
  const idGeri = (s, L) => { const x = (L || []).find((c) => String(c.id) === s); return x ? x.id : s; };

  // ---- «⋯» taşma listesi -------------------------------------------------------------------------------------------
  function abMenuYalniz() {
    const M = W.AbMenu; if (!M || typeof M.ac !== 'function') return null;
    const var_ = M.yalniz === true || (M.ozellik && M.ozellik.yalniz) || /yalniz/.test(guvenli(() => Function.prototype.toString.call(M.ac), ''));
    return var_ ? M : null;
  }
  function simgeSvg(s, id) { // AbMenu yalnız svg alır: yazı / emoji simgeyi svg <text> içine koy
    const h = simgeHtml(s, id);
    if (/^<svg/i.test(h)) return h;
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="17.5" text-anchor="middle" font-size="16" stroke="none" fill="currentColor">${esc(String(s).trim())}</text></svg>`;
  }
  async function tasmaOgeleri() {
    const L = [];
    for (const e of S.tasma) {
      const o = { id: e.id, ad: e.ad, simge: e.simge, simgeHtml: simgeHtml(e.simge, e.id), etkin: e.etkin, grup: e.grup };
      if (e.altVar) {
        const c = await altAl(e);
        if (c && c.length) o.alt = c.map((x) => ({ id: x.id, ad: x.ad, simge: x.simge, simgeHtml: simgeHtml(x.simge, x.id), etkin: x.etkin, yap: (btn, ev) => calistir(e.id, x.id, btn, ev) }));
      }
      o.yap = (btn, ev) => calistir(e.id, null, btn, ev);
      L.push(o);
    }
    const tek = !(S.b && S.b.turler && S.b.turler.length > 1);
    if (tek && fn('genislet') && !S.liste.some((x) => x.id === 'ust')) L.push({ id: '_genislet', ad: 'Genişlet', simge: 'genislet', simgeHtml: simgeHtml('genislet'), grup: '_kement', yap: () => { const g = fn('genislet'); if (g) guvenli(() => g()); } });
    return L;
  }
  function secimAdi() { // «Paragraf» · «3 Formül» · «4 öğe»
    const b = S.b; if (!b) return { ad: 'Seçim' };
    const n = b.sayi || (b.ogeler ? b.ogeler.length : 1);
    if (b.turler && b.turler.length > 1) return { ad: n + ' öğe', simge: svg(IK.kement) };
    const tb = fn('turBilgi'), bi = tb ? guvenli(() => tb(b.baskin || (b.turler && b.turler[0])), null) : null;
    const ad = (bi && bi.ad) || 'Seçim';
    return { ad: n > 1 ? n + ' ' + ad : ad, simge: bi && bi.simge ? simgeSvg(bi.simge, '') : svg(IK.kement) };
  }
  async function tasmaAc(btn, ev) {
    if (S.liste_el && !S.liste_el.hidden && S.liste_el._capa === btn) { listeKapat(true); return; }
    listeKapat(); ipuGizle();
    const L = await tasmaOgeleri(); if (!L.length) return;
    const M = abMenuYalniz();
    if (M) {
      const r = btn.getBoundingClientRect();
      const ogeler = L.map((o) => ({
        id: o.id, ad: o.ad, simge: simgeSvg(o.simge, o.id), etkin: o.etkin, grup: o.grup,
        alt: o.alt ? o.alt.map((c) => ({ id: c.id, ad: c.ad, simge: simgeSvg(c.simge, c.id), etkin: c.etkin, sec: () => c.yap(btn, null) })) : undefined,
        sec: () => o.yap(btn, null),
      }));
      const tamam = guvenli(() => M.ac(null, r.left + r.width / 2, r.bottom + 4, { yalniz: 'kement', ogeler, baslik: secimAdi(), klavye: ev && ev.detail === 0 }), false);
      if (tamam) return;
    }
    listeAc(btn, L, { baslik: null, klavye: ev && ev.detail === 0 });
  }

  // kendi küçük listemiz (kip listesi ve AbMenu yoksa taşma): iç içe dal aynı panelde «‹ ad» ile
  function listeAc(capa, L, o) {
    o = o || {};
    stil();
    const el = ekli(S.liste_el) ? S.liste_el : (S.liste_el = kur('abkm-liste', 'menu'));
    koy(el);
    el.className = 'abkm-liste abi-ui' + (koyuMu() ? ' abkm-koyu' : '') + (dokunur() ? ' abkm-dok' : '');
    el._capa = capa; el._yigin = [{ L, baslik: o.baslik }];
    if (!el._bagli) {
      el._bagli = true;
      ipuBagla(el);
      el.addEventListener('click', (ev) => {
        const b = ev.target.closest && ev.target.closest('button'); if (!b) return;
        ev.preventDefault(); ev.stopPropagation();
        const y = el._yigin, ust = y[y.length - 1];
        if (b.hasAttribute('data-geri')) { y.pop(); listeYaz(el, ev.detail === 0); return; }
        const o2 = ust.L[+b.getAttribute('data-i')]; if (!o2) return;
        if (o2.alt && o2.alt.length) { y.push({ L: o2.alt, baslik: o2.ad }); listeYaz(el, ev.detail === 0); return; }
        const kapa = o2.kalsin !== true;
        if (kapa) listeKapat(); else listeYaz(el, ev.detail === 0);
        if (typeof o2.yap === 'function') o2.yap(capa, ev);
      });
      el.addEventListener('keydown', tusListe);
    }
    capa.setAttribute('aria-expanded', 'true');
    listeYaz(el, !!o.klavye);
    return el;
  }
  function listeYaz(el, odak) {
    const y = el._yigin, ust = y[y.length - 1];
    let h = '';
    if (y.length > 1) h += `<button type="button" role="menuitem" class="abkm-bas" data-geri="">${svg(IK.geri)}<span>${esc(ust.baslik || '')}</span></button><div class="abkm-cizgi"></div>`;
    let sonGrup = null;
    ust.L.forEach((o, i) => {
      if (o.ayrac || (sonGrup != null && o.grup != null && o.grup !== sonGrup)) h += '<div class="abkm-cizgi"></div>';
      if (o.grup != null) sonGrup = o.grup;
      const sec = o.secili != null ? ` role="menuitemradio" aria-checked="${o.secili ? 'true' : 'false'}"` : o.etkin === true ? ' role="menuitem" aria-pressed="true"' : ' role="menuitem"';
      const uc = o.alt && o.alt.length ? svg(IK.okSag).replace('<svg', '<svg class="abkm-uc"') : o.secili != null ? svg(IK.tik).replace('<svg', '<svg class="abkm-uc"') : '';
      h += `<button type="button" data-i="${i}"${sec}${o.alt && o.alt.length ? ' aria-haspopup="menu"' : ''}>${o.simgeHtml || simgeHtml(o.simge, o.id)}<span>${esc(o.ad)}</span>${uc}</button>`;
    });
    el.innerHTML = h; el.hidden = false;
    listeYerles(el, el._capa);
    if (odak) { const q = el.querySelector('button'); if (q) q.focus({ preventScroll: true }); }
  }
  function listeYerles(el, capa) {
    if (!capa || !capa.isConnected) return;
    const r = capa.getBoundingClientRect(), A = alan(), w = el.offsetWidth, h = el.offsetHeight;
    let y = r.bottom + 8; if (y + h > A.b) y = r.top - h - 8; if (y < A.t) y = sinir(r.bottom + 8, A.t, Math.max(A.t, A.b - h));
    let x = r.left + r.width / 2 - w / 2;
    el.style.left = Math.round(sinir(x, A.l, Math.max(A.l, A.r - w))) + 'px';
    el.style.top = Math.round(y) + 'px';
  }
  function listeKapat(odakGeri) {
    const el = S.liste_el; if (!el || el.hidden) return false;
    const c = el._capa; el.hidden = true; el._capa = null; ipuGizle();
    if (c && c.isConnected) { c.setAttribute('aria-expanded', 'false'); if (odakGeri) c.focus({ preventScroll: true }); }
    return true;
  }

  // ---- klavye ------------------------------------------------------------------------------------------------------
  function dolas(kok, sec, ev, yon) {
    const B = [...kok.querySelectorAll(sec)].filter((b) => !b.closest('[hidden]') && b.offsetParent !== null);
    if (!B.length) return;
    let i = B.indexOf(d.activeElement);
    if (yon === 'bas') i = 0; else if (yon === 'son') i = B.length - 1; else i = i < 0 ? 0 : (i + yon + B.length) % B.length;
    B[i].focus({ preventScroll: true }); ev.preventDefault(); ev.stopPropagation();
  }
  function tusHap(ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const k = ev.key;
    if (k === 'ArrowRight' || k === 'ArrowDown') dolas(S.kap, 'button', ev, 1);
    else if (k === 'ArrowLeft' || k === 'ArrowUp') dolas(S.kap, 'button', ev, -1);
    else if (k === 'Home') dolas(S.kap, 'button', ev, 'bas');
    else if (k === 'End') dolas(S.kap, 'button', ev, 'son');
  }
  function tusListe(ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const el = S.liste_el, k = ev.key;
    if (k === 'ArrowDown') dolas(el, 'button', ev, 1);
    else if (k === 'ArrowUp') dolas(el, 'button', ev, -1);
    else if (k === 'Home') dolas(el, 'button', ev, 'bas');
    else if (k === 'End') dolas(el, 'button', ev, 'son');
    else if (k === 'ArrowRight') { const b = d.activeElement; if (b && b.getAttribute('aria-haspopup') === 'menu') { b.click(); ev.preventDefault(); ev.stopPropagation(); } }
    else if (k === 'ArrowLeft') { if (el._yigin.length > 1) { el._yigin.pop(); listeYaz(el, true); } else listeKapat(true); ev.preventDefault(); ev.stopPropagation(); }
  }
  const yaziAlani = (t) => !!(t && t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  // yakalama evresi: Esc katman katman (liste → alt dal); öbür durumlarda Esc çekirdeğe kalır (seçimi bırak / kipten çık)
  addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (S.liste_el && !S.liste_el.hidden) {
      const L = S.liste_el;
      if (L._yigin && L._yigin.length > 1) { L._yigin.pop(); listeYaz(L, L.contains(d.activeElement)); } else listeKapat(true);
      ev.preventDefault(); ev.stopImmediatePropagation(); return;
    }
    if (S.seviye && S.kap && !S.kap.hidden) { geriSeviye(); ev.preventDefault(); ev.stopImmediatePropagation(); return; }
    if (S.kap && !S.kap.hidden && S.kap.contains(d.activeElement)) {
      if (!fn('temizle') && !fn('kapat')) { gizleHap(); ev.preventDefault(); return; }
      // çekirdek, odağı hapta olan Esc'i görmez (kendi arayüzü sayar): odak sayfaya döner; klavyeyle girildiyse seçim durur (oklarla gezmeye dönülür), değilse seçim de bırakılır
      const kl = sonTur === 'klavye', t = fn('temizle');
      try { d.activeElement.blur(); } catch (e) { /* yok */ }
      if (!kl && t) guvenli(() => t('esc'), null);
      ev.preventDefault(); ev.stopImmediatePropagation();
    }
  }, true);
  // kabarma evresi: hap açıkken odak dışarıdaysa Enter menüye girer (çekirdek tuşu kullanmadıysa)
  addEventListener('keydown', (ev) => {
    if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (ev.key !== 'Enter' || !S.kap || S.kap.hidden || S.kap.contains(d.activeElement) || yaziAlani(ev.target)) return;
    if (ev.target && ev.target.closest && ev.target.closest('button, a[href], [role=button], summary')) return;
    sonTur = 'klavye'; ilkOdak(); ev.preventDefault();
  });

  // ---- üst çip «Kement · Esc» --------------------------------------------------------------------------------------
  const KIP_AD = { serbest: 'Kement', kutu: 'Kutu', duzen: 'Düzen' };
  function ustGoster() {
    stil();
    if (!ekli(S.ust)) {
      const u = S.ust = kur('abkm-ust', 'group');
      u.setAttribute('aria-label', 'Kement');
      u.innerHTML = '<button type="button" data-e="kip" aria-haspopup="menu" aria-expanded="false"></button><button type="button" class="abkm-x" data-e="cik" data-ad="Çık" aria-label="Kementten çık">' + svg(IK.cik) + '</button>';
      ipuBagla(u);
      u.addEventListener('click', (ev) => {
        const b = ev.target.closest && ev.target.closest('button'); if (!b) return;
        ev.preventDefault(); ev.stopPropagation();
        if (b.getAttribute('data-e') === 'cik') { cik(); return; }
        if (S.liste_el && !S.liste_el.hidden && S.liste_el._capa === b) { listeKapat(true); return; }
        kipListesi(b, ev.detail === 0);
      });
    }
    koy(S.ust);
    const u = S.ust;
    u.className = 'abkm-ust abi-ui' + (koyuMu() ? ' abkm-koyu' : '') + (dokunur() ? ' abkm-dok' : '');
    ustYaz();
    u.hidden = false;
    S.ustAlt = u.getBoundingClientRect().bottom;
  }
  function kipSimdi() { const f = fn('kip'); const k = f ? guvenli(() => f(), 'serbest') : 'serbest'; return KIP_AD[k] ? k : 'serbest'; }
  function ustYaz() {
    if (!S.ust) return;
    const k = kipSimdi(), b = S.ust.firstChild;
    const ad = k === 'serbest' ? 'Kement' : 'Kement · ' + KIP_AD[k];
    b.innerHTML = svg(IK[k] || IK.kement) + `<span>${esc(ad)}</span><kbd>Esc</kbd>`;
    b.setAttribute('aria-label', ad + ', kip seç');
    b.setAttribute('data-ad', 'Kip seç');
  }
  function ustGizle() { if (S.ust) { S.ust.hidden = true; S.ustAlt = 0; } if (S.liste_el && S.liste_el._capa && S.ust && S.ust.contains(S.liste_el._capa)) listeKapat(); }
  function cik() { listeKapat(); const f = fn('kapat'); if (f) guvenli(() => f()); else { ustGizle(); gizleHap(); } }
  function kipListesi(btn, klavye) {
    const simdiK = kipSimdi(), tb = fn('turBilgi');
    const L = [
      { id: 'serbest', ad: 'Serbest', simgeHtml: svg(IK.serbest), secili: simdiK === 'serbest', grup: 'kip' },
      { id: 'kutu', ad: 'Kutu', simgeHtml: svg(IK.kutu), secili: simdiK === 'kutu', grup: 'kip' },
    ];
    if (tb && guvenli(() => tb('sablon'), null)) L.push({ id: 'duzen', ad: 'Düzen', simgeHtml: svg(IK.duzen), secili: simdiK === 'duzen', grup: 'kip' });
    L.forEach((o) => { o.yap = () => { const f = fn('kip'); if (f) guvenli(() => f(o.id)); ustYaz(); }; });
    L.push({ id: '_adlar', ad: 'Adları göster', simgeHtml: svg(IK.adlar), secili: adliMi(), grup: 'ayar', kalsin: true,
      yap: () => { adlar(!adliMi()); const ust = S.liste_el && S.liste_el._yigin; if (ust) { ust[0].L.find((x) => x.id === '_adlar').secili = adliMi(); listeYaz(S.liste_el, false); } } });
    L.push({ id: '_cik', ad: 'Çık', simgeHtml: svg(IK.cik), grup: 'cik', yap: cik });
    listeAc(btn, L, { klavye });
  }
  function adlar(v) {
    if (v === undefined) return adliMi();
    yaz('ab:kement-ad', v ? '1' : '0');
    if (S.kap && !S.kap.hidden) { S.kap.classList.toggle('abkm-adli', !!v); S.olcu = null; yerles(true); }
    return !!v;
  }

  // ---- alt ipucu: 'bos' / «Geri al» --------------------------------------------------------------------------------
  function bildir(metin, dugmeler, sure, tur) {
    stil();
    const n = ekli(S.not) ? S.not : (S.not = kur('abkm-not', 'status'));
    koy(n);
    n.setAttribute('aria-live', 'polite');
    n.className = 'abkm-not abi-ui' + (koyuMu() ? ' abkm-koyu' : '') + (dokunur() ? ' abkm-dok' : '');
    n.innerHTML = `<span>${esc(metin)}</span>` + (dugmeler || []).map((x, i) => `<button type="button" data-i="${i}">${x.simge ? svg(IK[x.simge] || x.simge) : ''}${esc(x.ad)}</button>`).join('');
    n.onclick = (ev) => {
      const b = ev.target.closest && ev.target.closest('button'); if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      const x = (dugmeler || [])[+b.getAttribute('data-i')]; notGizle();
      if (x && typeof x.yap === 'function') x.yap();
    };
    n.hidden = false; S.notTur = tur || '';
    clearTimeout(S.notZaman); S.notZaman = setTimeout(notGizle, sure || SN_BOS);
  }
  function notGizle() { clearTimeout(S.notZaman); if (S.not) S.not.hidden = true; S.notTur = ''; }
  function bosIpucu() {
    const gizli = H.classList.contains('abi-gizle') && !!d.querySelector('.abi-sayfa, .abi-kat');
    bildir('Bir şey seçilmedi', gizli ? [{ ad: 'Çizimleri göster', simge: 'goster', yap: () => { const A = W.AbKalem; if (A && typeof A.cizimGoster === 'function') { try { A.cizimGoster(true); return; } catch (e) { /* eski kalem */ } } H.classList.remove('abi-gizle'); } }] : null, gizli ? 3000 : SN_BOS, 'bos');
  }
  function geriIpucu(det) {
    const a = S.liste.find((x) => String(x.id) === String(det.id)) || null;
    const ad = (det.ad || (a && a.ad) || 'Yapıldı');
    bildir(ad, [{ ad: 'Geri al', simge: 'geriAl', yap: () => { const g = fn('geriAl'); const ok = g ? guvenli(() => g(), false) : false; if (!ok) bildir('Geri alınacak bir şey yok', null, SN_HATA); } }], SN_GERI, 'geri');
  }

  // ---- çekirdek olayları ---------------------------------------------------------------------------------------------
  function olay(ev) {
    const det = (ev && ev.detail) || {};
    switch (det.tip) {
      case 'ac': ustGoster(); break;
      case 'kapat': ustGizle(); gizleHap(); if (S.notTur === 'bos') notGizle(); break;
      case 'kip': if (S.ust && !S.ust.hidden) ustYaz(); else ustGoster(); break;
      case 'secim': {
        if (det.x != null && det.y != null) S.nokta = { x: det.x, y: det.y, t: simdi(), sx: scrollX, sy: scrollY };
        if (S.notTur === 'bos') notGizle();
        if (!S.ust || S.ust.hidden) { const k = K(); if (k && k.acik) ustGoster(); }
        goster(det.b || guvenli(() => fn('secim')(), null), { gez: !!det.gez, odak: !!(det.menu && det.klavye) });   // gez: ok tuşuyla aday gezme (odak sayfada kalır) · Enter isteği: odak hapa
        break;
      }
      case 'yer': if (S.kap && !S.kap.hidden) yerlesSonra(false); break;   // sayfa gezinmeden yerleşim değişti (üst çubuk gizlendi, kutu açıldı)
      case 'bos': gizleHap(); bosIpucu(); break;
      case 'temiz': gizleHap(); break;
      case 'eylem': if (det.geriVar) geriIpucu(det); break;
      default: break;
    }
  }
  d.addEventListener('abkement', olay);

  // bırakış noktası (hapın parmak / kalem altında kalmaması için); yalnız konum okunur
  addEventListener('pointerup', (e) => {
    sonTur = e.pointerType || sonTur;
    if (e.target && e.target.closest && e.target.closest('.abkm, .abkm-liste, .abkm-ust, .abkm-not')) return;
    S.nokta = { x: e.clientX, y: e.clientY, t: simdi(), sx: scrollX, sy: scrollY };
  }, true);
  addEventListener('pointerdown', (e) => {
    sonTur = e.pointerType || sonTur;
    const L = S.liste_el; // dışarı dokunuş listeyi kapatır (olayı yutmadan)
    if (L && !L.hidden && !L.contains(e.target) && !(L._capa && L._capa.contains(e.target))) listeKapat();
  }, true);
  addEventListener('scroll', () => { if (S.kap && !S.kap.hidden) yerlesSonra(false); else if (S.liste_el && !S.liste_el.hidden) listeKapat(); }, { capture: true, passive: true });
  addEventListener('resize', () => { if (S.kap && !S.kap.hidden) yerlesSonra(true); if (S.ust && !S.ust.hidden) S.ustAlt = S.ust.getBoundingClientRect().bottom; }, { passive: true });
  if (W.visualViewport) W.visualViewport.addEventListener('resize', () => { if (S.kap && !S.kap.hidden) yerlesSonra(true); }, { passive: true });
  addEventListener('blur', ipuGizle);

  // çekirdek bu dosyadan önce açıldıysa durumu eşitle
  function esitle() {
    const k = K(); if (!k) return;
    if (k.acik) ustGoster();
    const s = fn('secim'), b = s ? guvenli(() => s(), null) : null;
    if (b && b.ogeler && b.ogeler.length) goster(b);
  }
  if (W.AbKement && typeof W.AbKement.hazir === 'function') guvenli(() => W.AbKement.hazir(esitle));
  else (W.AbKementKuyruk = W.AbKementKuyruk || []).push(esitle);

  // ---------------------------------------------------------------------------------------------------------------
  const AbKementMenu = {
    surum: SURUM,
    goster: (b) => goster(b || guvenli(() => fn('secim')(), null), { odak: false }),
    kapat: () => { gizleHap(); notGizle(); },
    adlar,
    durum: () => ({
      hap: !!(S.kap && !S.kap.hidden), ust: !!(S.ust && !S.ust.hidden), liste: !!(S.liste_el && !S.liste_el.hidden),
      not: S.not && !S.not.hidden ? S.notTur || 'var' : '', seviye: S.seviye ? S.seviye.e.id : null,
      ilk: S.ilk.map((e) => e.id), tasma: S.tasma.map((e) => e.id), yer: S.kap ? S.kap.dataset.yer || '' : '',
      menu_ms: S.menuMs, sayac: Object.assign({}, S.sayac),
    }),
  };
  Object.defineProperty(AbKementMenu, 'acik', { get: () => !!(S.kap && !S.kap.hidden), enumerable: true });
  W.AbKementMenu = AbKementMenu;
})();
