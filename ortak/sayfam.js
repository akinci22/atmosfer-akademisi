// Atmosfer Akademisi · ortak/sayfam.js — «Sayfam'a ekle» (24 Ara 2026). Yükleyici: ara-balon.js (öteki oturum ekler; kisim.js'ten SONRA ya da önce, fark etmez).
// 1) Kısım menüsü (AbKisim.ekle): her kısmın «Daha» listesinde «Sayfam» başlığı altında «Sayfam'a ekle ›» → listeler + «Yeni liste».
//    Öğe = bu sayfa (kısmın çapasıyla: id'li başlık / kutu varsa #çapa; izle motorunda #/konu/adım adresi korunur).
// 2) Dış arayüz window.AbSayfam (oynatıcı ve öbür bileşenler aynı depoyu kullansın diye):
//    { surum, listeler() → [{ id, ad, z, ogeler }], ekle(listeId, oge) → bool, yeniListe(ad, oge?) → id, ogeAl(el?) → oge }
// Depo sözleşmesi (React Sayfam ile birebir): localStorage 'ak-sayfam-v1' = { surum: 1, listeler: [{ id, ad, z, ogeler: [{ id, tur, ad, url, ders?, podcast?, parca?, t? }] }] };
// her yazışta belgeye 'aksayfam:degisti' olayı (öbür sekme 'storage' ile duyar). Adresler site köküne göredir (son-bak.js ile aynı).
(function () {
  'use strict';
  if (window.AbSayfam) return;
  var W = window, d = document, A = 'ak-sayfam-v1', OLAY = 'aksayfam:degisti';
  var BETIK = (d.currentScript && d.currentScript.src) || ((d.querySelector('script[src*="ortak/sayfam.js"]') || {}).src) || '';
  var KOK = new URL('../', BETIK || location.href).href;

  function oku() {
    try { var v = JSON.parse(localStorage.getItem(A) || 'null'); if (v && Array.isArray(v.listeler)) return v; } catch (e) { /* bozuk */ }
    return { surum: 1, listeler: [] };
  }
  function yaz(v) {
    try {
      v.surum = 1; localStorage.setItem(A, JSON.stringify(v));
      try { d.dispatchEvent(new CustomEvent(OLAY, { detail: { anahtar: A, kaynak: 'sayfa' } })); } catch (e) { /* eski tarayıcı */ }
      return true;
    } catch (e) { return false; }
  }
  function yeniId(on) { return on + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function temizAd(s) { return String(s || '').replace(/\s*[·|–-]\s*Atmosfer Akademisi\s*$/i, '').replace(/^Atmosfer Akademisi\s*[·|–-]\s*/i, '').replace(/\s+/g, ' ').trim(); }

  function turBul() {
    var y = location.pathname + location.hash;
    if (/\/kart(lar)?(\/|\.html|$)/.test(location.pathname)) return 'kart';
    if (/cikarim-izle|\/izle\//.test(y)) return 'izle';
    return 'sayfa';
  }
  function capaBul(el) {
    if (!el || !el.closest) return '';
    var e = el.closest('[id]');
    if (e && e !== d.body && e !== d.documentElement && /^[A-Za-z][\w:.-]{0,80}$/.test(e.id)) return e.id;
    return '';
  }
  function adresAl(el) {
    var u = location.href.split('#')[0].replace(/[?&]v=[^&#]*/, '');
    if (u.indexOf(KOK) === 0) u = u.slice(KOK.length);
    if (/^#\//.test(location.hash)) return u + location.hash;   // izle motoru / uygulama rotası: adres zaten konumu taşır
    var c = capaBul(el);
    return c ? u + '#' + c : u;
  }
  function adBul(el) {
    var sayfa = temizAd(d.title) || ((d.querySelector('main h1, h1') || {}).textContent || '').trim();
    if (!el || !el.closest) return sayfa.slice(0, 120);
    var b = /^H[1-6]$/.test(el.tagName) ? el : null;
    if (!b) { var k = el.closest('section, article, details, [data-abkisim]'); b = k && k.querySelector('h1, h2, h3, h4, summary'); }
    var ad = b ? (b.textContent || '').replace(/\s+/g, ' ').trim() : '';
    return (ad && ad !== sayfa ? (sayfa ? sayfa + ' · ' : '') + ad : sayfa).slice(0, 140);
  }
  function ogeAl(el) { return { tur: turBul(), ad: adBul(el) || 'Sayfa', url: adresAl(el) }; }

  function ayni(a, b) { return a.tur === b.tur && a.url === b.url && (a.podcast || '') === (b.podcast || '') && (a.parca == null ? -1 : a.parca) === (b.parca == null ? -1 : b.parca); }
  function ekle(listeId, oge) {
    if (!oge || !oge.url) return false;
    var v = oku(), l = null;
    for (var i = 0; i < v.listeler.length; i++) if (v.listeler[i] && v.listeler[i].id === listeId) l = v.listeler[i];
    if (!l) return false;
    if (!Array.isArray(l.ogeler)) l.ogeler = [];
    for (var j = 0; j < l.ogeler.length; j++) if (ayni(l.ogeler[j], oge)) return false;
    var o = {}; for (var k in oge) if (Object.prototype.hasOwnProperty.call(oge, k)) o[k] = oge[k];
    o.id = yeniId('o'); l.ogeler.push(o); l.z = Date.now();
    return yaz(v);
  }
  function yeniListe(ad, oge) {
    var v = oku(), id = yeniId('l');
    var o = null;
    if (oge && oge.url) { o = {}; for (var k in oge) if (Object.prototype.hasOwnProperty.call(oge, k)) o[k] = oge[k]; o.id = yeniId('o'); }
    v.listeler.unshift({ id: id, ad: String(ad || '').trim().slice(0, 80) || 'Yeni liste', z: Date.now(), ogeler: o ? [o] : [] });
    return yaz(v) ? id : '';
  }

  // ── kısa bildirim (aria-live; içerik örtmez: alt ortada, 1,8 sn)
  var tost = null, tz = 0;
  function bildir(m) {
    try {
      if (!tost) {
        tost = d.createElement('div'); tost.setAttribute('role', 'status'); tost.setAttribute('aria-live', 'polite');
        tost.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;' +
          'max-width:min(92vw,460px);padding:10px 16px;border-radius:14px;background:rgba(17,24,39,.92);color:#fff;font:600 17px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;' +
          'box-shadow:0 8px 24px rgba(0,0,0,.18);pointer-events:none;opacity:0;transition:opacity .18s';
        (d.body || d.documentElement).appendChild(tost);
      }
      tost.textContent = m; tost.style.opacity = '1';
      clearTimeout(tz); tz = setTimeout(function () { if (tost) tost.style.opacity = '0'; }, 1800);
    } catch (e) { /* yok */ }
  }

  // ── kısım menüsüne sağlayıcı
  var SIMGE = 'M11 12H3M16 6H3M16 18H3M18 9v6M21 12h-6';   // liste + artı (24×24 çizgi)
  var bagli = false;
  function bagla() {
    var K = W.AbKisim;
    if (bagli || !K || typeof K.ekle !== 'function') return;
    bagli = true;
    K.ekle('sayfam', function (h) {
      if (!h || h.cok) return null;
      return [{
        id: 'sayfam-ekle', ad: "Sayfam'a ekle", simge: SIMGE, kategori: 'Sayfam',
        yap: function () { /* alt dal açar */ },
        alt: function () {
          var o = ogeAl(h.el), L = oku().listeler.slice(0, 12);
          var sat = L.map(function (l) {
            return { ad: l.ad, yap: function () { bildir(ekle(l.id, o) ? '«' + l.ad + '» listesine eklendi' : 'Zaten «' + l.ad + '» listesinde'); } };
          });
          sat.push({ ad: '+ Yeni liste', yap: function () { var ad = (o.ad || 'Yeni liste').split(' · ').pop().slice(0, 40); if (yeniListe(ad, o)) bildir('«' + ad + '» listesi açıldı'); } });
          return sat;
        }
      }];
    });
  }
  bagla();
  d.addEventListener('abkisim-hazir', bagla);
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bagla, { once: true });

  W.AbSayfam = { surum: 1, listeler: function () { return oku().listeler; }, ekle: ekle, yeniListe: yeniListe, ogeAl: ogeAl };
  try { d.dispatchEvent(new CustomEvent('absayfam:hazir')); } catch (e) { /* yok */ }
})();
