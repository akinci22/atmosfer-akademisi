/* ortak/tamekran.js — ETK6-6 / ETK7 (30 Kas 2026): telefonda / tablette (dokunmatik, kaba işaretçi) sayfadaki İLK dokunuşta otomatik tam ekran
   (requestFullscreen({navigationUI:'hide'}); tarayıcı kullanıcı hareketi ister → dokunmanın pointerup'ı). Kullanıcı tam ekrandan çıkarsa bu sayfa açık
   kaldıkça bir daha zorlanmaz (sonraki sayfa yüklemesinde yeniden). Yazı alanına dokunuşta denenmez (klavye açılırken ekran zıplamasın).
   iPhone Safari'de belge tam ekranı yok → sessizce geçer. Sayfanın kendi tam ekran kipi (Ders Kitaplığı okuma kipi, Akademi) varsa ona dokunulmaz:
   tam ekran zaten açıksa bir şey yapılmaz. Ayar: localStorage ab:tamekran ('0' = kapalı; Ayarlar → Etkileşim, kalem şeridi «⋯» → Etkileşim ayarları). */
(function () {
  'use strict';
  if (window.__abTamEkran) return;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  if (!UST) return;
  const d = document, H = d.documentElement;
  const ist = H.requestFullscreen ? (o) => H.requestFullscreen(o) : H.webkitRequestFullscreen ? () => H.webkitRequestFullscreen() : null;
  if (!ist) return;
  const acik = () => { try { return localStorage.getItem('ab:tamekran') !== '0'; } catch (e) { return true; } };
  const tamMi = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const dokunmatik = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  let girdi = false, birakti = false;
  function dene(e) {
    if (birakti || girdi || e.pointerType === 'mouse' || !dokunmatik() || !acik() || tamMi()) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], video')) return;
    girdi = true;
    try { const p = ist({ navigationUI: 'hide' }); if (p && p.catch) p.catch(() => { girdi = false; birakti = true; }); } catch (x) { girdi = false; birakti = true; }
  }
  addEventListener('pointerup', dene, { capture: true, passive: true });
  const degisti = () => { if (!tamMi() && girdi) birakti = true; };
  d.addEventListener('fullscreenchange', degisti); d.addEventListener('webkitfullscreenchange', degisti);
  window.__abTamEkran = { durum: () => ({ girdi, birakti, tam: tamMi(), acik: acik() }) };
})();
