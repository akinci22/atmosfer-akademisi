/* ortak/tamekran.js — ETK6-6 / ETK7 (30 Kas 2026) + SADE (2 Ara) + ZORUNLU (3 Ara 2026: «ne şekilde olursa olsun — aşağı inme,
   dokunma, bekleme fark etmez — tam ekran değilse hem mobil hem web için tam ekran»).
   · Telefonda, tablette VE bilgisayarda: sayfa tam ekran DEĞİLSE her kullanıcı hareketinde (dokunuş, tık, tuş — ok / PageDown / Boşluk ile
     aşağı inmek dahil) yeniden tam ekrana girer: requestFullscreen({navigationUI:'hide'}). Esc / F11 / geri hareketiyle çıkılsa da
     bir sonraki harekette yeniden girer (eski sürümdeki «bu sekmede bir daha zorlama» kuralı kaldırıldı).
   · Tarayıcı sınırı: tam ekran YALNIZ kullanıcı hareketiyle açılabilir. Fare tekerleği, parmakla sürükleme (swipe) ve
     bekleme tarayıcıda «hareket» sayılmaz; bunlarda ilk tık / dokunuş / tuşta girilir. Dönüş için navigator.userActivation da izlenir:
     yüzen pencere ya da gömülü sayfa (iframe) içindeki tık üst belgeye de «hareket» olarak yansır → üst belge tam ekrana girer.
   · iPhone Safari'de belge tam ekranı yok → html.ab-tam-yok (Ana Ekrana Ekle ile açılan uygulama kipi tam ekran çalışır).
   · Telefonda yazı alanına dokunuşta denenmez (klavye açılırken ekran zıplamasın); kısayol tuşlarında (Ctrl/Alt/⌘, Esc, F tuşları) denenmez.
   · Sayfanın kendi tam ekran kipi (Ders Kitaplığı okuma kipi, Akademi sahnesi) açıksa dokunulmaz.
   Kapatma: Ayarlar → Etkileşim (localStorage ab:tamekran = '0') ya da sitenin bağlam menüsü «Tam ekran» ile çıkış (yalnız bu sekme).
   Dış kanca: __abTamEkran.cevir() → gir / çık · __abTamEkran.dene() → değilse gir · __abTamEkran.durum(). */
(function () {
  'use strict';
  if (window.__abTamEkran) return;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  if (!UST) {
    // Gömülü sayfa: hareketi üst belgeye ilet (aynı köken; tarayıcı hareketi üst çerçeveye de sayar).
    let ust = null; try { ust = window.top.__abTamEkran || null; } catch (e) { ust = null; }
    const ilet = () => { try { const u = ust || window.top.__abTamEkran; if (u && u.dene) u.dene(); } catch (e) { /* başka köken */ } };
    addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') ilet(); }, { capture: true, passive: true });
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) ilet(); }, { capture: true, passive: true });
    addEventListener('keydown', (e) => { if (!(e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|Escape)$/.test(e.key))) ilet(); }, true);
    window.__abTamEkran = { durum: () => ({ gomulu: true }), cevir: () => false, dene: ilet };
    return;
  }
  const d = document, H = d.documentElement;
  const ist = H.requestFullscreen ? (o) => H.requestFullscreen(o) : H.webkitRequestFullscreen ? () => H.webkitRequestFullscreen() : null;
  if (!ist || d.fullscreenEnabled === false) { H.classList.add('ab-tam-yok'); window.__abTamEkran = { durum: () => ({ destek: false }), cevir: () => false, dene: () => false }; return; }
  const acik = () => { try { return localStorage.getItem('ab:tamekran') !== '0'; } catch (e) { return true; } };
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } return null; };
  const tamMi = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const DOKUN = () => matchMedia('(pointer: coarse)').matches;
  let bekliyor = false, kapatti = ss('ab:tamekran-kapat') === '1', sonRet = 0;
  function dene(t) {
    if (kapatti || bekliyor || !acik() || tamMi() || d.visibilityState !== 'visible') return false;
    if (t && t.closest && (t.closest('video') || (DOKUN() && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')))) return false;
    bekliyor = true;
    const bitti = () => { bekliyor = false; };
    const ret = () => { bekliyor = false; sonRet = Date.now(); };
    try { const p = ist({ navigationUI: 'hide' }); if (p && p.then) p.then(bitti, ret); else bitti(); } catch (x) { ret(); }
    return true;
  }
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') dene(e.target); }, { capture: true, passive: true });
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) dene(e.target); }, { capture: true, passive: true });
  addEventListener('touchend', (e) => { dene(e.target); }, { capture: true, passive: true });
  addEventListener('click', (e) => { dene(e.target); }, { capture: true, passive: true });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || /^(F\d+|Escape|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
    dene(d.activeElement);
  }, true);
  // Gömülü çerçevedeki (yüzen pencere, gömülü Ders Kitaplığı) tıkların etkinliği üst belgeye yansır: tam ekran değilken hafifçe izle.
  const UA = navigator.userActivation;
  if (UA) setInterval(() => { if (UA.isActive && !tamMi() && Date.now() - sonRet > 5200) dene(null); }, 300);
  // Çıkışta (Esc / F11 / geri) eski hareketin 5 sn'lik etkinliğiyle hemen geri girme yok: bir sonraki GERÇEK harekette girilir.
  const degisti = () => { const t = tamMi(); H.classList.toggle('ab-tam', t); if (!t) sonRet = Date.now(); };
  d.addEventListener('fullscreenchange', degisti); d.addEventListener('webkitfullscreenchange', degisti);
  function cevir() {
    if (tamMi()) {
      kapatti = true; ss('ab:tamekran-kapat', '1');
      try { d.dispatchEvent(new CustomEvent('ab:tamekran-cikti')); } catch (x) { /* yok */ }
      try { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); } catch (x) { /* yok */ }
      return false;
    }
    kapatti = false; ss('ab:tamekran-kapat', '0');
    bekliyor = true;
    try { const p = ist({ navigationUI: 'hide' }); if (p && p.then) p.then(() => { bekliyor = false; }, () => { bekliyor = false; }); else bekliyor = false; } catch (x) { bekliyor = false; }
    return true;
  }
  window.__abTamEkran = { durum: () => ({ destek: true, tam: tamMi(), kapatti, acik: acik() }), cevir, dene: () => dene(null) };
})();
