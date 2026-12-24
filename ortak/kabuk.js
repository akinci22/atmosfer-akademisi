/* ortak/kabuk.js — AŞAMA 5 · İZ AKIS5 K7: her sayfada minicik ⌂ + tam ekranda site içi geçiş kabuğu.
   Yükleyen: ortak/tamekran.js (yalnız üst belge); kabuk iframe'ine de bu betik üst belge tarafından eklenir.
   (a) ⌂ ev: belgede görünür bir ev bağlantısı (site köküne giden a[href]; React HUD'da [data-ab-ev]) varsa ona data-ab-ev konur, çift düğme olmaz;
       yoksa boş bir köşeye minicik ⌂ (aria-label «Ana sayfa»). Sitenin ana sayfasında eklenmez.
   (b) Kabuk: üst belge kendi tam ekranındayken (document.fullscreenElement === <html>; Ders Kitaplığı okuma kipi ve Akademi sahnesinin
       öğe tam ekranına dokunulmaz) aynı köken + site kökü altındaki BAŞKA belgeye giden bağlantı tıkı (target yok, download yok, değiştirici
       tuş yok, yalnız # değişimi değil, sayfa kendisi işlemediyse) yakalanır → tam ekran iframe kabuğunda (name=abkabuk) açılır;
       history.pushState ile adres, belge başlığı eşlenir; geri (popstate) önceki kabuk sayfasına döner ya da kabuğu kapatır.
       Kabuktaki sayfa bağlantıları postMessage ({ab:'kabuk-git', url}) ile üste iletir (köken + kaynak denetimi). Tam ekrandan çıkılırsa
       kabuktaki sayfa gerçek belge olarak açılır (location.replace). Tam ekran değilken normal gezinme.
   Yüzen pencere / gömülü kitaplık iframe'lerinde hiçbir şey yapmaz. Saf JS, bağımlılıksız; stil kendi <style id="ab-kabuk-stil"> öğesinde.
   Sürüm k2 (iz T): tam ekran KENDİLİĞİNDEN açılacaksa (Ayarlar'da açık + tarayıcı destekliyor) kabuk HER ZAMAN kullanılır; yalnız «şu an
       tam ekran mı» diye bakılmaz. Neden: bir sayfada ilk hareket çoğu zaman bağlantı tıkıdır; tam ekran isteği o anda henüz sonuçlanmamıştır,
       eski sürüm gezinmeyi tarayıcıya bırakıyor, istek gezinmeyle ölüyor, varılan sayfa yine tam ekransız açılıyordu (ana sayfadan izle /
       anlatı / proje sayfalarına geçişte görülen düşme). Ayrıca: tam ekrandan çıkınca kabuktaki sayfa YENİDEN YÜKLENMEZ (sonraki harekette
       yeniden girilir); betikle yapılan site içi gezinme (location.href, form) Navigation API ile yakalanıp kabukta açılır; gölge kökteki
       bağlantılar da görülür.
   Dış kanca: window.__abKabuk = { surum, git(url), kapat(), durum(), zorla(bool) } — zorla(true) tam ekranı taklit eder (başsız sınama). */
(function () {
  'use strict';
  if (window.__abKabuk) return;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  const AD = 'abkabuk';
  const GOMULU = !UST && window.name === AD;
  if (!UST && !GOMULU) return;
  const d = document, H = d.documentElement;
  const BU = (d.currentScript && d.currentScript.src) || '';
  let KOK;
  try { KOK = new URL('../', BU || location.href); } catch (e) { return; }
  const KOKY = KOK.pathname; // '/atmosfer-akademisi/' (yayın) ya da '/' (yerel)
  const SORGU = (() => { try { return new URL(BU).search; } catch (e) { return ''; } })();
  const hashsiz = (u) => String(u).split('#')[0];

  function stil() {
    if (d.getElementById('ab-kabuk-stil')) return;
    const s = d.createElement('style'); s.id = 'ab-kabuk-stil';
    s.textContent = `
.ab-ev{position:fixed;z-index:2147480500;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;
  background:rgba(255,255,255,.86);color:#1d4ed8;border:1px solid rgba(15,23,42,.14);box-shadow:0 2px 8px rgba(15,23,42,.12);
  text-decoration:none;opacity:.78;transition:opacity .15s linear;-webkit-tap-highlight-color:transparent}
.ab-ev:hover,.ab-ev:focus-visible{opacity:1}
.ab-ev:focus-visible{outline:2px solid #1d4ed8;outline-offset:2px}
.ab-ev svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ab-ev-s{display:inline-block;width:1.05em;height:1.05em;margin:0 .34em 0 0;vertical-align:-.16em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
html[data-theme=dark] .ab-ev,html.dark .ab-ev{background:rgba(20,26,34,.9);color:#a5d0ff;border-color:rgba(255,255,255,.16)}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) .ab-ev{background:rgba(20,26,34,.9);color:#a5d0ff;border-color:rgba(255,255,255,.16)}}
iframe.ab-kabuk{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;border:0;margin:0;padding:0;z-index:2147483000;background:#fff;display:block}
html.ab-kabuk-acik,html.ab-kabuk-acik body{overflow:hidden!important}
html.ab-kabuk-acik body>:not(iframe.ab-kabuk){visibility:hidden!important}`;
    (d.head || H).appendChild(s);
  }

  // ───────────────────────────── (a) ⌂ ev düğmesi
  const gorunur = (el) => { if (!el || !el.isConnected) return false; if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  function evMi(a) {
    try {
      const u = new URL(a.href); // taban (<base>) dikkate alınır
      const p = u.pathname.replace(/index\.html$/, '');
      return u.origin === location.origin && (p === KOKY || p === `${KOKY}akademi/`) && (!u.hash || u.hash === '#' || u.hash === '#/');
    } catch (e) { return false; }
  }
  const anaSayfaMi = () => { const p = location.pathname.replace(/index\.html$/, ''); return (p === KOKY || p === `${KOKY}akademi/`) && (!location.hash || location.hash === '#' || location.hash === '#/'); };
  const ETKIN = 'a[href], button, [role=button], input, select, textarea, summary';
  function bosKose() {
    const W = d.documentElement.clientWidth || innerWidth, Hh = innerHeight, b = 34, m = 8;
    const aday = [[m, m], [m, Hh - b - m - 4], [W - b - m, m]];
    for (const [x, y] of aday) {
      let dolu = false;
      for (const [px, py] of [[x + 3, y + 3], [x + b - 3, y + 3], [x + 3, y + b - 3], [x + b - 3, y + b - 3], [x + b / 2, y + b / 2]]) {
        const e = d.elementFromPoint(px, py);
        if (e && e.closest && e.closest(ETKIN) && !e.closest('.ab-ev')) { dolu = true; break; }
      }
      if (!dolu) return { x, y };
    }
    return null;
  }
  let EV = null;
  // ⌂ konduktan sonra altına etkileşimli öğe gelmiş mi (aynı beş nokta; düğmenin kendisi ölçümde görünmez sayılır)
  function evOrtulu() {
    if (!EV) return false;
    const r = EV.getBoundingClientRect(), pe = EV.style.pointerEvents; let dolu = false;
    EV.style.pointerEvents = 'none';
    for (const [px, py] of [[r.left + 3, r.top + 3], [r.right - 3, r.top + 3], [r.left + 3, r.bottom - 3], [r.right - 3, r.bottom - 3], [r.left + r.width / 2, r.top + r.height / 2]]) {
      const e = d.elementFromPoint(px, py);
      if (e && e.closest && e.closest(ETKIN)) { dolu = true; break; }
    }
    EV.style.pointerEvents = pe;
    return dolu;
  }
  const EV_SVG = '<path d="M4 11.2 12 4.5l8 6.7"/><path d="M6.5 9.6V19.5h11V9.6"/><path d="M10.2 19.5v-5h3.6v5"/>';
  // sitenin kendi yazılı ev bağına (ör. «← Atmosfer Akademisi») küçük ⌂ simgesi: her sayfada ev bağı simgeyle de tanınır (yeni düğme değil)
  function simgeEkle(a) {
    if (a.querySelector('svg, img') || /⌂|🏠/.test(a.textContent || '')) return;
    stil();
    const sv = d.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('class', 'ab-ev-s'); sv.innerHTML = EV_SVG;
    // baştaki «←» okundan sonra yerleşir; yoksa en başa
    const w = d.createTreeWalker(a, NodeFilter.SHOW_TEXT); let t = w.nextNode();
    while (t && !t.nodeValue.trim()) t = w.nextNode();
    const m = t && /^(\s*[←‹<]\s*)/.exec(t.nodeValue);
    if (m) { const geri = t.splitText(m[1].length); geri.parentNode.insertBefore(sv, geri); } else a.insertBefore(sv, a.firstChild);
  }
  function evKur() {
    if (!d.body) return;
    const isaretli = [...d.querySelectorAll('[data-ab-ev]')].filter((e) => e !== EV);
    if (isaretli.length) { if (EV) { EV.remove(); EV = null; } return; }
    const L = [...d.querySelectorAll('a[href]')].filter((a) => a !== EV && evMi(a));
    const gor = L.find(gorunur);
    if (gor) { gor.setAttribute('data-ab-ev', ''); simgeEkle(gor); if (EV) { EV.remove(); EV = null; } return; }
    if (anaSayfaMi()) return;
    if (EV) { if (!evOrtulu()) return; EV.remove(); EV = null; } // altına sonradan bağ / düğme geldi (parolalı sayfa açıldı, üst çubuk geç çizildi) → başka boş köşe
    const k = bosKose(); if (!k) return;
    stil();
    const a = d.createElement('a');
    a.className = 'ab-ev'; a.href = KOK.href; a.setAttribute('data-ab-ev', ''); a.setAttribute('aria-label', 'Ana sayfa'); a.title = 'Ana sayfa';
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${EV_SVG}</svg>`;
    a.style.left = `${k.x}px`; a.style.top = `calc(${k.y}px + env(safe-area-inset-top, 0px))`;
    d.body.appendChild(a); EV = a;
  }
  // React gibi geç çizilen sayfalar için birkaç kez bak (düğme eklendikten sonra gerçek ev bağı gelirse kendi ⌂ kalkar)
  [400, 1600, 4000].forEach((t) => setTimeout(evKur, t));
  addEventListener('hashchange', () => setTimeout(evKur, 300));
  // gövdeye sonradan içerik gelirse (parola girilince açılan sayfa) bir kez daha bak; yalnız gövdenin doğrudan çocukları izlenir
  (function () { let z = 0; const bak = () => { clearTimeout(z); z = setTimeout(evKur, 350); }; const kur = () => { if (d.body && window.MutationObserver) new MutationObserver(bak).observe(d.body, { childList: true }); };
    if (d.body) kur(); else addEventListener('DOMContentLoaded', kur); })();

  // ───────────────────────────── (b) bağlantı süzgeci
  function hedef(e, buKonum) {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return null;
    let a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a && e.composedPath) { for (const x of e.composedPath()) { if (x && x.tagName === 'A' && x.hasAttribute && x.hasAttribute('href')) { a = x; break; } } } // gölge kök
    if (!a || a.hasAttribute('download')) return null;
    const tg = (a.getAttribute('target') || '').trim().toLowerCase();
    if (tg && tg !== '_self' && tg !== '_top') return null;
    let u; try { u = new URL(a.href); } catch (x) { return null; } // taban (<base>) dikkate alınır
    if (!/^https?:$/.test(u.protocol) || u.origin !== location.origin || !u.pathname.startsWith(KOKY)) return null;
    if (hashsiz(u.href) === hashsiz(buKonum)) return null; // yalnız # değişimi
    const son = u.pathname.split('/').pop() || '';
    if (/\.[a-z0-9]{2,5}$/i.test(son) && !/\.html?$/i.test(son)) return null; // pdf, png, zip …: tarayıcının kendisi
    return u.href;
  }

  // ───────────────────────────── kabuk iframe'i içindeki sayfa: bağlantıyı üste ilet
  if (GOMULU) {
    addEventListener('click', (e) => {
      const url = hedef(e, location.href); if (!url) return;
      e.preventDefault();
      try { window.parent.postMessage({ ab: 'kabuk-git', url }, location.origin); } catch (x) { location.href = url; }
    }, false);
    window.__abKabuk = { surum: 'k2', gomulu: true, durum: () => ({ gomulu: true }), git: (u) => { try { window.parent.postMessage({ ab: 'kabuk-git', url: String(u) }, location.origin); } catch (x) { /* yok */ } }, kapat: () => false, zorla: () => false };
    return;
  }

  // ───────────────────────────── üst belge: kabuk
  let ZORLA = false;
  const tamMi = () => ZORLA || d.fullscreenElement === H || d.webkitFullscreenElement === H;
  // kendiliğinden tam ekran açık mı (ayar + destek): açıksa tam ekran isteği sürerken / reddedilmişken de kabuk kullanılır
  const tamBekle = () => {
    try {
      const t = window.__abTamEkran, s = t && t.durum ? t.durum() : null;
      if (s && s.destek !== undefined) return !!(s.destek && s.acik);
      return localStorage.getItem('ab:tamekran') !== '0' && d.fullscreenEnabled !== false && !!(H.requestFullscreen || H.webkitRequestFullscreen);
    } catch (e) { return false; }
  };
  const kabukMu = () => {
    const f = d.fullscreenElement || d.webkitFullscreenElement;
    if (f && f !== H && !ZORLA) return false; // sayfanın kendi öğe tam ekranı (okuma kipi, sahne, video): kabuk görünmezdi
    return tamMi() || tamBekle();
  };
  let SERBEST = 0; // kendi yaptığımız gerçek gezinme (yakalanmaz)
  const ILK = location.href, ILK_BASLIK = d.title;
  let F = null;
  let SONK = false; // son geçmiş girdisi kabuğa mı ait
  function cocukKonum() { try { return F && F.contentWindow ? F.contentWindow.location.href : ''; } catch (e) { return ''; } }
  function esle() {
    if (!F) return;
    let cd = null; try { cd = F.contentDocument; } catch (e) { cd = null; }
    if (!cd) return;
    if (cd.title) d.title = cd.title;
    const u = cocukKonum();
    if (u && u !== 'about:blank' && u !== location.href) { try { history.replaceState({ abKabuk: u }, '', u); } catch (e) { /* yok */ } }
  }
  function yuklendi() {
    let cw = null, cd = null;
    try { cw = F.contentWindow; cd = F.contentDocument; } catch (e) { return; }
    if (!cd || !cw) return;
    esle();
    if (!cw.__abKabuk && !cd.getElementById('ab-kabuk-betik')) {
      const s = cd.createElement('script'); s.id = 'ab-kabuk-betik'; s.src = `${KOK.href}ortak/kabuk.js${SORGU}`; s.async = true;
      (cd.head || cd.documentElement).appendChild(s);
    }
    try {
      cw.addEventListener('hashchange', esle);
      cw.addEventListener('popstate', esle);
      const bas = cd.querySelector('title');
      if (bas && window.MutationObserver) new MutationObserver(() => { if (cd.title) d.title = cd.title; }).observe(bas, { childList: true, characterData: true, subtree: true });
    } catch (e) { /* yok */ }
    try { F.focus(); cw.focus(); } catch (e) { /* yok */ }
  }
  function kabukAc(url) {
    stil();
    F = d.createElement('iframe');
    F.name = AD; F.className = 'ab-kabuk'; F.title = 'Atmosfer Akademisi';
    F.setAttribute('allow', 'fullscreen; clipboard-write; autoplay');
    F.allowFullscreen = true;
    F.addEventListener('load', yuklendi);
    F.src = url;
    d.body.appendChild(F);
    H.classList.add('ab-kabuk-acik');
  }
  function kapat() {
    if (!F) return false;
    F.remove(); F = null;
    H.classList.remove('ab-kabuk-acik');
    d.title = ILK_BASLIK;
    return true;
  }
  function git(url, ekle = true) {
    let u; try { u = new URL(url, location.href); } catch (e) { return false; }
    if (u.origin !== location.origin || !u.pathname.startsWith(KOKY)) return false;
    // asıl belgeye dönüş: kabuğu kapat, adresi asıl belgeye çek, yalnız # gezinmesi
    if (hashsiz(u.href) === hashsiz(ILK)) {
      // yeniden yükleme yok (tam ekran korunur): adres asıl belgeye, yönlendiricilere popstate + hashchange haber verilir
      const once = location.href;
      kapat(); SONK = false;
      try { if (ekle) history.pushState(null, '', u.href); else history.replaceState(null, '', u.href); } catch (e) { /* yok */ }
      try { dispatchEvent(new PopStateEvent('popstate', { state: null })); } catch (e) { /* yok */ }
      if ((once.split('#')[1] || '') !== (u.hash || '').slice(1)) { try { dispatchEvent(new HashChangeEvent('hashchange', { oldURL: once, newURL: u.href })); } catch (e) { /* yok */ } }
      return true;
    }
    if (!F) kabukAc(u.href);
    else { try { F.contentWindow.location.replace(u.href); } catch (e) { F.src = u.href; } }
    SONK = true;
    try { if (ekle) history.pushState({ abKabuk: u.href }, '', u.href); else history.replaceState({ abKabuk: u.href }, '', u.href); } catch (e) { /* yok */ }
    return true;
  }
  addEventListener('click', (e) => {
    if (F || !kabukMu()) return;
    const url = hedef(e, location.href); if (!url) return;
    e.preventDefault();
    git(url);
  }, false);
  // betikle yapılan site içi gezinme (location.href = …, location.assign, form GET, _top hedefli bağ): kabukta aç, tam ekran düşmesin
  try {
    if (window.navigation && window.navigation.addEventListener) window.navigation.addEventListener('navigate', (e) => {
      if (SERBEST > Date.now() || !e.cancelable || e.hashChange || e.downloadRequest || e.formData) return;
      if (e.navigationType !== 'push' && e.navigationType !== 'replace') return;
      const hd = e.destination; if (!hd || hd.sameDocument) return;
      let u; try { u = new URL(hd.url); } catch (x) { return; }
      if (!/^https?:$/.test(u.protocol) || u.origin !== location.origin || !u.pathname.startsWith(KOKY)) return;
      const son = u.pathname.split('/').pop() || '';
      if (/\.[a-z0-9]{2,5}$/i.test(son) && !/\.html?$/i.test(son)) return;
      if (!F && hashsiz(u.href) === hashsiz(location.href)) return;
      if (!kabukMu()) return;
      e.preventDefault();
      git(u.href, e.navigationType !== 'replace');
    });
  } catch (x) { /* destek yok: tık süzgeci yeter */ }
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || !F || e.source !== F.contentWindow) return;
    const m = e.data;
    if (!m || m.ab !== 'kabuk-git' || typeof m.url !== 'string') return;
    // podcast çalarken / oynatıcı açıkken tam ekran düşmüş olsa da kabukta aç (gerçek belgeye geçiş sesi öldürürdü; medyaSurer aşağıda, çağrı anında tanımlı)
    if (kabukMu() || medyaSurer()) git(m.url);
    else { try { const u = new URL(m.url, location.href); if (u.origin === location.origin) { SERBEST = Date.now() + 3000; location.assign(u.href); } } catch (x) { /* yok */ } }
  });
  addEventListener('popstate', (e) => {
    if (!e.isTrusted) return; // yönlendiricilere kendi yaydığımız haber
    const s = e.state;
    if (s && typeof s.abKabuk === 'string') {
      SONK = true;
      if (!F) kabukAc(s.abKabuk);
      else if (cocukKonum() !== s.abKabuk) { try { F.contentWindow.location.replace(s.abKabuk); } catch (x) { F.src = s.abKabuk; } }
    } else {
      const kapandi = kapat();
      // kabuk girdisinden asıl belgeye dönüş: yol farklı olduğundan tarayıcı hashchange vermez → # yönlendiricisine haber
      if (SONK || kapandi) { SONK = false; try { dispatchEvent(new HashChangeEvent('hashchange', { oldURL: '', newURL: location.href })); } catch (x) { /* yok */ } }
    }
  });
  // tam ekrandan çıkış: kendiliğinden tam ekran açıkken kabuk KALIR (sayfa yeniden yüklenmez; sonraki harekette yeniden girilir).
  // Ayar kapalıysa kabuktaki sayfa gerçek belge olur (tam olmayan gezinme normal).
  // Podcast (ortak/medya-yerinde.js) sesi BU belgede yaşar: ses çalarken, oynatıcı açıkken ya da sekme gizliyken (Chrome'dan çıkış, alt-tab)
  // yeniden yükleme YAPILMAZ, ses ölmez; gerçek belgeye geçiş sonraki gezinmeye kalır (kabuktaki sayfa olduğu gibi kullanılabilir).
  const medyaSurer = () => {
    try { const C = window.__abMedyaCekirdek; return !!(C && C.simdi && (C.acik || (typeof C.caliyor === 'function' && C.caliyor()))); } catch (e) { return false; }
  };
  const cikis = () => {
    if (!F || d.fullscreenElement || d.webkitFullscreenElement || ZORLA) return;
    if (tamBekle() || medyaSurer() || d.visibilityState === 'hidden') return;
    const u = cocukKonum() || location.href; SERBEST = Date.now() + 3000; location.replace(u);
  };
  d.addEventListener('fullscreenchange', cikis);
  d.addEventListener('webkitfullscreenchange', cikis);

  window.__abKabuk = {
    surum: 'k2',
    git: (u) => git(u),
    kapat,
    durum: () => ({ tam: tamMi(), bekle: tamBekle(), zorla: ZORLA, acik: !!F, url: cocukKonum(), ilk: ILK, kok: KOK.href, ev: d.querySelectorAll('[data-ab-ev]').length }),
    zorla: (v) => { ZORLA = !!v; if (!ZORLA) cikis(); return ZORLA; },
  };
})();
