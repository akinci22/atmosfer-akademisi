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
   AKIS5 K7 (4 Ara 2026, istek: «tam ekrandan çıkmak için Esc'e basmak değil BASILI TUTMAK gereksin; Atmosfer Akademisi altındaki yollara
   giderken tam ekrandan hiç çıkılmasın»): sitenin kendi tam ekranına (<html>) girince navigator.keyboard.lock(['Escape']) — Chromium'da
   Esc sayfaya gider, tam ekrandan çıkış Esc'e BASILI TUTUNCA olur; destek yoksa sessiz geçilir; çıkınca unlock. Öğe tam ekranına
   (Ders Kitaplığı okuma kipi, Akademi sahnesi) kilit konmaz. Ayrıca ortak/kabuk.js'i yükler: her sayfada ⌂ + tam ekranda site içi
   bağlantılar iframe kabuğunda açılır, tam ekran korunur (ortak_enjekte listesi değişmez).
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
  // AKIS5 K7: ⌂ + tam ekran kabuğu (ortak/kabuk.js) — tam ekran desteği olmayan tarayıcıda da (⌂ için) yüklenir
  (function () {
    if (window.__abKabuk || d.getElementById('ab-kabuk-betik')) return;
    let src = '';
    try { const bu = d.currentScript && d.currentScript.src; if (bu) { const u = new URL('kabuk.js', bu); u.search = new URL(bu).search; src = u.href; } } catch (e) { src = ''; }
    if (!src) return;
    const s = d.createElement('script'); s.id = 'ab-kabuk-betik'; s.src = src; s.async = true; (d.head || H).appendChild(s);
  })();
  // KE (20 Ara 2026, Akın: «sitenin her yerinde, eksiksiz, her zaman otomatik tam ekran»):
  // · ana ekrana eklenen uygulama doğrudan tam ekran açılsın (iPhone dahil) → uygulama bildirimi + Apple meta, çalışma anında eklenir
  // · eski «kapattım» ayarları (ab:tamekran = '0', çoğu yanlışlıkla) bir kez sıfırlanır; sonradan Ayarlar'dan kapatan yine kapatır
  // · site menüsüyle çıkış yalnız o sayfa açıkken geçerli (sekme boyu sessionStorage kaldırıldı): sonraki sayfada yeniden zorlanır
  (function () {
    try {
      let bu = d.currentScript && d.currentScript.src;
      if (!bu) { const s = d.querySelector('script[src*="ortak/tamekran.js"]'); bu = s && s.src; }
      if (bu && !d.querySelector('link[rel="manifest"]')) {
        const l = d.createElement('link'); l.rel = 'manifest'; l.href = new URL('uygulama.webmanifest', bu).href; (d.head || H).appendChild(l);
      }
      [['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-status-bar-style', 'black-translucent']].forEach(([n, c]) => {
        if (d.querySelector('meta[name="' + n + '"]')) return; const m = d.createElement('meta'); m.name = n; m.content = c; (d.head || H).appendChild(m);
      });
    } catch (e) { /* yok */ }
    try { if (localStorage.getItem('ab:tamekran-goc') !== '2') { localStorage.removeItem('ab:tamekran'); localStorage.setItem('ab:tamekran-goc', '2'); } } catch (e) { /* yok */ }
  })();
  const ist = H.requestFullscreen ? (o) => H.requestFullscreen(o) : H.webkitRequestFullscreen ? () => H.webkitRequestFullscreen() : null;
  if (!ist || d.fullscreenEnabled === false) { H.classList.add('ab-tam-yok'); window.__abTamEkran = { durum: () => ({ destek: false }), cevir: () => false, dene: () => false }; return; }
  const acik = () => { try { return localStorage.getItem('ab:tamekran') !== '0'; } catch (e) { return true; } };
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } return null; };
  const tamMi = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const DOKUN = () => matchMedia('(pointer: coarse)').matches;
  let bekliyor = false, kapatti = false, sonRet = 0; ss('ab:tamekran-kapat', '0');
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
  // AKIS5 K7: Esc'e basılı tutunca çıkış — yalnız sitenin kendi (<html>) tam ekranında; öğe tam ekranında Esc eskisi gibi
  const KB = navigator.keyboard;
  let kilitli = false;
  const kilit = () => {
    if (!KB || !KB.lock) return;
    const ister = d.fullscreenElement === H || d.webkitFullscreenElement === H;
    try {
      if (ister && !kilitli) { kilitli = true; const p = KB.lock(['Escape']); if (p && p.catch) p.catch(() => { kilitli = false; }); }
      else if (!ister && kilitli) { kilitli = false; if (KB.unlock) KB.unlock(); }
    } catch (x) { kilitli = false; }
  };
  const degisti = () => { const t = tamMi(); H.classList.toggle('ab-tam', t); kilit(); if (!t) sonRet = Date.now(); };
  d.addEventListener('fullscreenchange', degisti); d.addEventListener('webkitfullscreenchange', degisti);
  function cevir() {
    if (tamMi()) {
      kapatti = true;
      try { d.dispatchEvent(new CustomEvent('ab:tamekran-cikti')); } catch (x) { /* yok */ }
      try { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); } catch (x) { /* yok */ }
      return false;
    }
    kapatti = false; ss('ab:tamekran-kapat', '0');
    bekliyor = true;
    try { const p = ist({ navigationUI: 'hide' }); if (p && p.then) p.then(() => { bekliyor = false; }, () => { bekliyor = false; }); else bekliyor = false; } catch (x) { bekliyor = false; }
    return true;
  }
  window.__abTamEkran = { durum: () => ({ destek: true, tam: tamMi(), kapatti, acik: acik(), escKilit: kilitli }), cevir, dene: () => dene(null) };
})();
