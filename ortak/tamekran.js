/* ortak/tamekran.js — ETK6-6 / ETK7 (30 Kas 2026) + SADE (2 Ara 2026): telefonda, tablette VE bilgisayarda sayfadaki İLK kullanıcı hareketinde
   (dokunuş / tık / tuş) otomatik tam ekran (requestFullscreen({navigationUI:'hide'}); tarayıcı kullanıcı hareketi ister → pointerup / keydown).
   · Kullanıcı tam ekrandan kendisi çıkarsa (Esc, F11, geri hareketi) bu sekmede bir daha zorlanmaz (sessionStorage ab:tamekran-cikti).
     Sayfa değişiminde tarayıcının kendiliğinden çıkması bu sayılmaz → sonraki sayfada ilk harekette yeniden girer.
   · Yazı alanına dokunuşta / yazarken denenmez (klavye açılırken ekran zıplamasın); kısayol tuşlarında (Ctrl/Alt/⌘, Esc, F tuşları) denenmez.
   · iPhone Safari'de belge tam ekranı yok → sessizce geçer (html.ab-tam-yok; adres çubuğu sayfa hareketiyle küçülür, 100dvh düzenleri bozulmaz).
   · Sayfanın kendi tam ekran kipi (Ders Kitaplığı okuma kipi, Akademi sahnesi) açıksa dokunulmaz.
   Ayar: localStorage ab:tamekran ('0' = kapalı; Ayarlar → Etkileşim, kalem şeridi «⋯» → Etkileşim ayarları).
   Dış kanca (sitenin bağlam menüsü «Tam ekran»): __abTamEkran.cevir() → tam ekrana gir / çık; çıkış elle çıkış sayılır (bu sekmede zorlanmaz). */
(function () {
  'use strict';
  if (window.__abTamEkran) return;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  if (!UST) return;
  const d = document, H = d.documentElement;
  const ist = H.requestFullscreen ? (o) => H.requestFullscreen(o) : H.webkitRequestFullscreen ? () => H.webkitRequestFullscreen() : null;
  if (!ist || d.fullscreenEnabled === false) { H.classList.add('ab-tam-yok'); window.__abTamEkran = { durum: () => ({ destek: false }), cevir: () => false }; return; }
  const acik = () => { try { return localStorage.getItem('ab:tamekran') !== '0'; } catch (e) { return true; } };
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } return null; };
  const tamMi = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  let girdi = false, birakti = ss('ab:tamekran-cikti') === '1', ayriliyor = false;
  function dene(t) {
    if (birakti || girdi || !acik() || tamMi()) return;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], video, .abp, .ab-pencere')) return;
    girdi = true;
    const bas = () => { girdi = false; birakti = true; }; // izin verilmedi → bu sayfada bir daha deneme (sessiz)
    try { const p = ist({ navigationUI: 'hide' }); if (p && p.catch) p.catch(bas); } catch (x) { bas(); }
  }
  addEventListener('pointerup', (e) => { if (e.button === 0 || e.pointerType !== 'mouse') dene(e.target); }, { capture: true, passive: true });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || /^(F\d+|Escape|Tab|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
    dene(d.activeElement);
  }, true);
  addEventListener('pagehide', () => { ayriliyor = true; });
  addEventListener('beforeunload', () => { ayriliyor = true; });
  const degisti = () => {
    if (tamMi()) { H.classList.add('ab-tam'); return; }
    H.classList.remove('ab-tam');
    if (girdi && !ayriliyor && d.visibilityState === 'visible') { birakti = true; ss('ab:tamekran-cikti', '1'); }
  };
  d.addEventListener('fullscreenchange', degisti); d.addEventListener('webkitfullscreenchange', degisti);
  function cevir() {
    if (tamMi()) {
      birakti = true; ss('ab:tamekran-cikti', '1');
      try { d.dispatchEvent(new CustomEvent('ab:tamekran-cikti')); } catch (x) { /* yok */ }
      try { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); } catch (x) { /* yok */ }
      return false;
    }
    girdi = true;
    try { const p = ist({ navigationUI: 'hide' }); if (p && p.catch) p.catch(() => { girdi = false; }); } catch (x) { girdi = false; }
    return true;
  }
  window.__abTamEkran = { durum: () => ({ destek: true, girdi, birakti, tam: tamMi(), acik: acik() }), cevir };
})();
