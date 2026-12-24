/* ortak/tamekran.js — sürüm t2 · iki değişmez kural her sayfada: (A) kendiliğinden tam ekran, (B) alan kullanılır.
   Her belgede ERKEN yüklenir (sayfanın kendi etiketi; yoksa ortak katman güvence olarak yükler). Saf JS, bağımlılıksız.

   (A) TAM EKRAN
   · Sayfa tam ekran DEĞİLSE her kullanıcı hareketinde (fare basışı, dokunuş bırakışı, tık, tuş; yakalama aşamasında, pencere düzeyinde)
     yeniden tam ekrana girer: requestFullscreen({navigationUI:'hide'}). Esc / F11 / geri ile çıkılsa da sonraki harekette yeniden girer.
   · Tarayıcı sınırı: tam ekran yalnız kullanıcı hareketiyle açılır; tekerlek, parmakla sürükleme ve bekleme «hareket» sayılmaz.
     Gömülü belge (kabuk çerçevesi, yüzen pencere, gömülü kitaplık) hareketi üst belgeye iletir; betiği yüklemeyen aynı kökenli
     çerçeveler için üst belge navigator.userActivation'ı da izler.
   · Reddedilirse sessiz. iPhone Safari'de belge tam ekranı yok → html.ab-tam-yok (ana ekrana eklenen uygulama kipi tam ekran açılır).
   · Telefonda yazı alanına dokunuşta denenmez (klavye açılırken ekran zıplamasın); kısayol tuşlarında denenmez.
   · Sayfanın kendi öğe tam ekranı (okuma kipi, sahne, video) açıksa dokunulmaz.
   · Kapatma YALNIZ görünür Ayarlar arayüzünden (localStorage ab:tamekran = '0'); varsayılan her zaman açık. Bağlam menüsündeki
     «Tam ekran» çıkışı yalnız o anlıktır: birkaç saniye sonra ilk harekette yeniden girilir.
   · Site içi geçişte tam ekran düşmesin diye ortak/kabuk.js'i yükler (üst belgede ve kabuk çerçevesinde).
   · Sitenin kendi tam ekranında Esc sayfaya gider; çıkış Esc'e BASILI TUTUNCA olur (navigator.keyboard.lock; destek yoksa sessiz).

   (B) ALAN
   · Ayarlar → Yazı ve satırlar → Okuma sütunu (depo ak-ayar-v1, alan «sutun»: serbest | orta | dar; cihaz profili dokun / masa)
     → html[data-ab-en] = 'tam' | 'orta' | 'dar' (varsayılan 'tam'); depo değişince güncellenir, belgede 'ab:en' olayı yayılır.
   · 'tam' iken ve ekran geniş iken (≥ 1100 px) ortada dar kolon bırakan sarmalayıcıların sınırı kalkar; alan çok sütun / ızgara ile
     kullanılır: benzer kardeş kutular ızgaraya dizilir, uzun düz metin blokları sütunlara bölünür, soru sayfalarında soru solda
     çözüm sağda durur. Yazı büyüklüğü ve satır boşluğu değişmez. Kilitli sayfalarda da çalışır (stil buradan eklenir).
   · İzle motoru sayfalarına ve uygulama kabuğuna (ana sayfa) stil YAZILMAZ; onlar data-ab-en'i kendileri okur.
   · Soru sayfalarının kendi okuma kipinde (html.tam) dokunulmaz. Bir öğeyi dışarıda tutmak için: data-ab-en-yok.

   Dış kanca: window.__abTamEkran = { surum, durum(), dene(), cevir(), en(), alan() }. */
(function () {
  'use strict';
  if (window.__abTamEkran) return;
  const SURUM = 't2';
  const d = document, H = d.documentElement;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  const BU = (function () {
    try { const s = d.currentScript && d.currentScript.src; if (s) return s; const e = d.querySelector('script[src*="ortak/tamekran.js"]'); return (e && e.src) || ''; } catch (e) { return ''; }
  })();
  const dokunmatik = () => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };

  // ═════════════════════════════ (B) ALAN: html[data-ab-en]
  const EN_ES = { serbest: 'tam', tam: 'tam', orta: 'orta', dar: 'dar' };
  function enOku() {
    try {
      const a = JSON.parse(localStorage.getItem('ak-ayar-v1') || 'null');
      if (a && typeof a === 'object') {
        const p = a.profil && a.profil[dokunmatik() ? 'dokun' : 'masa'];
        const v = (p && p.sutun) || a.sutun;
        if (EN_ES[v]) return EN_ES[v];
      }
    } catch (e) { /* depo yok */ }
    return 'tam';
  }
  let alanIste = () => {};
  function enKur() {
    const v = enOku();
    if (H.getAttribute('data-ab-en') === v) return v;
    H.setAttribute('data-ab-en', v);
    try { d.dispatchEvent(new CustomEvent('ab:en', { detail: { en: v } })); } catch (e) { /* yok */ }
    alanIste();
    return v;
  }
  enKur();
  addEventListener('storage', (e) => { if (!e.key || e.key === 'ak-ayar-v1') enKur(); });
  addEventListener('pageshow', enKur);
  d.addEventListener('visibilitychange', () => { if (d.visibilityState === 'visible') enKur(); });
  try { if (window.MutationObserver) new MutationObserver(enKur).observe(H, { attributes: true, attributeFilter: ['data-t9sutun'] }); } catch (e) { /* yok */ }

  // ───────────────────────────── alan kullanımı (stil + işaretleme geçişi)
  const YOL = location.pathname;
  const ALAN_YOK = /\/[a-z0-9-]*izle\/|\/hec-hms\/|\/tikla-anlat\/|\/harita-okulu\/|\/bulut-fizigi-rehberi\/|\/hava-analizi-proje-rehberi\/|\/ortak\/pdf\//i.test(YOL);
  const YALNIZ_GEN = /\/ders-kitapligi\/|\/calis\/|\/kesif\/|\/dinle\/|\/kartlar\/|\/takildiklarim\/|\/hidrometeoroloji-quiz\/|\/cbs\//i.test(YOL);
  const uygulamaMi = () => !!(d.querySelector('meta[name="atmosfer-akademisi"]') || (d.getElementById('root') && d.querySelector('base[href]')));
  const GEN_MIN = 1100;
  const STIL = `
@media (min-width:${GEN_MIN}px){
html[data-ab-en=tam]{--ab-en-kenar:clamp(18px,2.8vw,60px);--ab-en-bosluk:clamp(16px,1.7vw,30px)}
html[data-ab-en=tam]:not(.tam) [data-ab-gen]{max-width:none!important;width:auto!important;margin-left:0!important;margin-right:0!important;justify-self:stretch!important;box-sizing:border-box}
html[data-ab-en=tam]:not(.tam) [data-ab-gen="1"]{margin-left:var(--ab-en-kenar)!important;margin-right:var(--ab-en-kenar)!important}
html[data-ab-en=tam]:not(.tam) [data-ab-gen-iz]{grid-template-columns:minmax(0,1fr)!important}
html[data-ab-en=tam]:not(.tam) [data-ab-izg]{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,27rem),1fr))!important;column-gap:var(--ab-en-bosluk)!important;align-items:start}
html[data-ab-en=tam]:not(.tam) [data-ab-izg="k"]{grid-template-columns:repeat(auto-fill,minmax(min(100%,21rem),1fr))!important}
html[data-ab-en=tam]:not(.tam) [data-ab-izg="g"]{grid-template-columns:repeat(auto-fill,minmax(min(100%,38rem),1fr))!important}
html[data-ab-en=tam]:not(.tam) [data-ab-izg]>*{min-width:0;max-width:none}
html[data-ab-en=tam]:not(.tam) [data-ab-izg]>[data-ab-tam]{grid-column:1/-1}
html[data-ab-en=tam]:not(.tam) [data-ab-gen] img:not([data-ab-en-yok]){max-height:84vh;object-fit:contain}
html[data-ab-en=tam]:not(.tam) main>section.sl:has(>img){display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);grid-template-rows:auto repeat(8,auto) minmax(0,1fr);column-gap:clamp(24px,2.6vw,48px);align-items:start}
html[data-ab-en=tam]:not(.tam) main>section.sl:has(>img)>*{grid-column:2;min-width:0}
html[data-ab-en=tam]:not(.tam) main>section.sl:has(>img)>header{grid-column:1/-1}
html[data-ab-en=tam]:not(.tam) main>section.sl:has(>img)>img{grid-column:1;grid-row:2/11;max-height:none}
html[data-ab-en=tam]:not(.tam) ul[data-ab-izg],html[data-ab-en=tam]:not(.tam) ol[data-ab-izg]{column-gap:calc(var(--ab-en-bosluk) + 1.4em)!important}
html[data-ab-en=tam]:not(.tam) [data-ab-sut]{column-width:31rem;column-gap:clamp(30px,3.2vw,60px);max-width:none!important}
html[data-ab-en=tam]:not(.tam) [data-ab-sut]>*{break-inside:avoid}
html[data-ab-en=tam]:not(.tam) .duzen{max-width:none!important;grid-template-columns:minmax(0,1fr)!important;margin-left:var(--ab-en-kenar)!important;margin-right:var(--ab-en-kenar)!important;padding-left:0!important;padding-right:0!important}
html[data-ab-en=tam]:not(.tam) .duzen>main>article.soru{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);grid-template-rows:auto repeat(14,auto) minmax(0,1fr);column-gap:clamp(28px,3.4vw,64px);align-items:start}
html[data-ab-en=tam]:not(.tam) .duzen>main>article.soru>*{grid-column:1;min-width:0}
html[data-ab-en=tam]:not(.tam) .duzen>main>article.soru>header,html[data-ab-en=tam]:not(.tam) .duzen>main>article.soru>footer{grid-column:1/-1}
html[data-ab-en=tam]:not(.tam) .duzen>main>article.soru>.cozum{grid-column:2;grid-row:2/17;margin-top:0}
html[data-ab-en=tam]:not(.tam) .duzen>.ust>div:has(>p[class$="-bag"]){display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,24rem),1fr));gap:0 var(--ab-en-bosluk);align-items:start}
html[data-ab-en=tam]:not(.tam) .duzen>.ust>div:has(>p[class$="-bag"]) a{max-width:none!important}
}`;
  function stilEkle() {
    if (d.getElementById('ab-en-stil')) return;
    const s = d.createElement('style'); s.id = 'ab-en-stil'; s.textContent = STIL; (d.head || H).appendChild(s);
  }
  // stil erken eklenir (sayfa ilk çizimde geniş açılsın); işaretleme geçişi belge hazır olunca
  try { if (!ALAN_YOK && H.getAttribute('data-ab-en') === 'tam' && !uygulamaMi()) stilEkle(); } catch (e) { /* yok */ }
  const SARMAL = /^(DIV|MAIN|SECTION|ARTICLE|HEADER|FOOTER|ASIDE|FORM)$/;
  const IZG_KAP = /^(DIV|MAIN|SECTION|ARTICLE|ASIDE|UL|OL)$/;
  const BLOK_COCUK = 'p,div,ul,ol,dl,table,pre,figure,details,section,article,canvas,iframe,video,h1,h2,h3,h4,form,blockquote';
  const GENIS_ICERIK = 'table,pre,canvas,iframe,video,figure';
  const bizim = (e) => (typeof e.className === 'string' && /(^|\s)ab-/.test(e.className)) || /^ab-/.test(e.id || '') || e.hasAttribute('data-ab-en-yok') || e.getAttribute('data-abkisim') === 'yok';
  const akista = (cs) => cs.display !== 'none' && cs.position !== 'fixed' && cs.position !== 'absolute' && cs.visibility !== 'hidden';
  let SON = { gen: 0, izg: 0, sut: 0 };

  // 1. geçiş: ortada dar kalan sarmalayıcılar (px sınırı bağlayıcı ya da iki yanı boş) → data-ab-gen
  function genGec() {
    const yaz = []; let say = 0;
    const kuyruk = [[d.body, 0]];
    while (kuyruk.length && say < 1400) {
      const [e, n] = kuyruk.shift();
      const es = getComputedStyle(e), er = e.getBoundingClientRect();
      const icSol = er.left + (parseFloat(es.borderLeftWidth) || 0) + (parseFloat(es.paddingLeft) || 0);
      const icSag = er.right - (parseFloat(es.borderRightWidth) || 0) - (parseFloat(es.paddingRight) || 0);
      const icW = icSag - icSol;
      if (icW < 900) continue;
      // tek sabit sütunlu, ortalanmış ızgara: sütunu serbest bırak
      if (!e.hasAttribute('data-ab-gen-iz') && es.display === 'grid' && e !== d.body) {
        const gt = es.gridTemplateColumns.trim().split(/\s+/);
        if (gt.length === 1 && /px$/.test(gt[0]) && parseFloat(gt[0]) < icW - 64) yaz.push([e, 'data-ab-gen-iz', '']);
      }
      for (const c of e.children) {
        say++;
        if (!SARMAL.test(c.tagName) || bizim(c)) continue;
        const r = c.getBoundingClientRect();
        if (r.width < 420 || r.height < 36) continue;
        const cs = getComputedStyle(c);
        if (!akista(cs) || cs.float !== 'none' || cs.display.indexOf('inline') === 0) continue;
        if (!c.hasAttribute('data-ab-gen')) {
          const bosSol = r.left - icSol, bosSag = icSag - r.right;
          const mw = cs.maxWidth, mwPx = /px$/.test(mw) ? parseFloat(mw) : 0;
          const ic = cs.boxSizing === 'border-box' ? r.width : r.width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - (parseFloat(cs.borderLeftWidth) || 0) - (parseFloat(cs.borderRightWidth) || 0);
          const bagli = mwPx > 0 && Math.abs(mwPx - ic) < 3;
          const ortali = bosSol > 28 && Math.abs(bosSol - bosSag) < 26;
          if (bosSol + bosSag > 64 && (bagli || ortali) && bosSol > -2 && bosSag > -2) yaz.push([c, 'data-ab-gen', icSol < 14 ? '1' : '2']);
        }
        if (n < 6 && r.width >= 560 && r.height >= 160) kuyruk.push([c, n + 1]);
      }
    }
    yaz.forEach(([e, a, v]) => e.setAttribute(a, v));
    SON.gen += yaz.length;
    return yaz.length;
  }

  // 2. geçiş: alt alta dizili benzer kardeşler → ızgara (data-ab-izg)
  function izgGec() {
    const VH = innerHeight, yaz = [], tamSatir = []; let say = 0;
    const kuyruk = [[d.body, 0]];
    while (kuyruk.length && say < 2200) {
      const [e, n] = kuyruk.shift();
      for (const c of e.children) {
        say++;
        if (!IZG_KAP.test(c.tagName) || bizim(c) || c.hasAttribute('data-ab-izg') || c.hasAttribute('data-ab-sut')) continue;
        const r = c.getBoundingClientRect();
        if (r.width < 900 || r.height < 90) continue;
        const cs = getComputedStyle(c);
        if (!akista(cs)) continue;
        const ds = cs.display;
        const olur = ds === 'block' || ds === 'grid' || ds === 'list-item' || ds === 'flow-root' || (ds === 'flex' && /column/.test(cs.flexDirection));
        let isaret = '';
        let disi = null;
        if (olur && c.children.length >= 3 && c.children.length <= 400 && !c.matches('.duzen>main, .duzen')) {
          const K = [...c.children].filter((k) => !/^(SCRIPT|STYLE|TEMPLATE|BR)$/.test(k.tagName));
          const kume = (k) => k.tagName + '.' + ((typeof k.className === 'string' && k.className.trim().split(/\s+/)[0]) || '');
          const tur = {}; let enCok = '', enN = 0;
          K.forEach((k) => { const a = kume(k); tur[a] = (tur[a] || 0) + 1; if (tur[a] > enN) { enN = tur[a]; enCok = a; } });
          const etiket = enCok.split('.')[0];
          // baskın küme: neredeyse hepsi (≥ %80, en az 3) ya da yarıdan çoğu (en az 4; ötekiler tam satır kaplar)
          const hepsi = enN >= Math.max(3, Math.ceil(K.length * 0.8)), cogu = enN >= 4 && enN >= K.length * 0.5;
          if (K.length >= 3 && (hepsi || cogu) && !/^(H[1-6]|HR|TABLE|P|SPAN|A|BUTTON|LABEL|INPUT|SVG|IMG|FIGURE)$/i.test(etiket)) {
            const U = K.filter((k) => kume(k) === enCok);
            let topH = 0, enH = 0, dizili = true, uzun = 0, genis = false, m = 0; const sol0 = U[0].getBoundingClientRect().left;
            for (const k of U.slice(0, 60)) {
              const kr = k.getBoundingClientRect();
              if (kr.height < 1) continue;
              if (Math.abs(kr.left - sol0) > 4 || kr.width < r.width * 0.86) { dizili = false; break; }
              m++; topH += kr.height; enH = Math.max(enH, kr.height); uzun += (k.textContent || '').length;
              if (!genis && k.querySelector(GENIS_ICERIK)) genis = true;
            }
            if (dizili && m >= 3 && topH / m <= VH * 0.5 && enH <= VH * 0.95) { isaret = genis ? 'g' : (uzun / m < 110 ? 'k' : 'o'); if (U.length !== K.length) disi = K.filter((k) => kume(k) !== enCok); }
          }
        }
        if (isaret) { yaz.push([c, isaret]); if (disi) disi.forEach((k) => tamSatir.push(k)); }
        else if (n < 7 && r.height >= 120) kuyruk.push([c, n + 1]);
      }
    }
    yaz.forEach(([e, v]) => e.setAttribute('data-ab-izg', v));
    tamSatir.forEach((e) => e.setAttribute('data-ab-tam', ''));
    SON.izg += yaz.length;
    return yaz.length;
  }

  // 3. geçiş: çok geniş ve uzun düz metin blokları → sütun (data-ab-sut)
  function sutGec() {
    const yaz = [];
    let L; try { L = d.body.querySelectorAll('p,li,dd,blockquote,div:not(:has(*:not(a,b,i,em,strong,span,sub,sup,code,br,mark,small,abbr,u,s,wbr)))'); } catch (x) { L = d.body.querySelectorAll('p,li,dd,blockquote'); }
    const N = Math.min(L.length, 3500);
    for (let i = 0; i < N; i++) {
      const e = L[i];
      const ew = e.offsetWidth;
      if (e.hasAttribute('data-ab-sut') || ew < 1000 || e.offsetHeight < 50) continue;
      if (e.closest('[data-ab-izg],[data-ab-sut],table,[data-ab-en-yok]')) continue;
      const x = e.closest('[class^="ab-"],[class*=" ab-"]'); if (x && x !== H && x !== d.body) continue;
      if (e.querySelector(BLOK_COCUK)) continue;
      const cs = getComputedStyle(e);
      if (!akista(cs) || cs.columnCount !== 'auto' || (cs.columnWidth && cs.columnWidth !== 'auto')) continue;
      if (e.tagName === 'DIV' && (cs.display !== 'block' || (e.textContent || '').trim().length < 160)) continue;
      const sat = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 17) * 1.6;
      if (e.offsetHeight < sat * (ew >= 1300 ? 1.9 : 3.3)) continue;
      yaz.push(e);
    }
    yaz.forEach((e) => e.setAttribute('data-ab-sut', ''));
    SON.sut += yaz.length;
    return yaz.length;
  }

  let alanZ = 0, alanKosuyor = false;
  function alanGec() {
    alanKosuyor = false;
    if (ALAN_YOK || !d.body || H.getAttribute('data-ab-en') !== 'tam' || innerWidth < GEN_MIN || uygulamaMi()) return;
    stilEkle();
    const kare = window.requestAnimationFrame || ((f) => setTimeout(f, 16));
    let tur = 0;
    const gen = () => {
      let n = 0; try { n = genGec(); } catch (e) { n = 0; }
      if (n && ++tur < 4) { kare(gen); return; }
      if (YALNIZ_GEN) return;
      kare(() => { try { izgGec(); } catch (e) { /* yok */ } kare(() => { try { sutGec(); } catch (e) { /* yok */ } }); });
    };
    gen();
  }
  alanIste = function (ms) {
    if (alanKosuyor) return; alanKosuyor = true;
    clearTimeout(alanZ); alanZ = setTimeout(alanGec, ms === undefined ? 60 : ms);
  };
  (function () {
    if (ALAN_YOK) return;
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', () => alanIste(0)); else alanIste(0);
    addEventListener('load', () => alanIste(120));
    d.addEventListener('ab:icerik', () => alanIste(80));
    addEventListener('load', () => { setTimeout(() => alanIste(0), 700); setTimeout(() => alanIste(0), 2200); });
    addEventListener('hashchange', () => alanIste(260)); addEventListener('popstate', () => alanIste(260));
    let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => alanIste(0), 260); });
    // gövdeye sonradan gelen içerik (parolalı sayfa açıldı): yalnız gövdenin doğrudan çocukları izlenir
    const kur = () => { try { if (d.body && window.MutationObserver) new MutationObserver(() => alanIste(300)).observe(d.body, { childList: true }); } catch (e) { /* yok */ } };
    if (d.body) kur(); else d.addEventListener('DOMContentLoaded', kur);
  })();

  // ═════════════════════════════ (A) TAM EKRAN
  const acik = () => { try { return localStorage.getItem('ab:tamekran') !== '0'; } catch (e) { return true; } };
  // kabuk betiği: üst belgede ve kabuk çerçevesinde hemen (bağlantı iletimi ilk tıkta hazır olsun)
  function kabukYukle() {
    try {
      if (window.__abKabuk || d.getElementById('ab-kabuk-betik') || !BU) return;
      const u = new URL('kabuk.js', BU); u.search = new URL(BU).search;
      const s = d.createElement('script'); s.id = 'ab-kabuk-betik'; s.src = u.href; s.async = true; (d.head || H).appendChild(s);
    } catch (e) { /* yok */ }
  }
  const kisayolMu = (e) => e.ctrlKey || e.metaKey || e.altKey || e.isComposing || /^(F\d+|Escape|Shift|Control|Alt|Meta|CapsLock|ContextMenu|OS|Dead|Unidentified)$/.test(e.key || '');

  if (!UST) {
    // Gömülü belge: hareketi üst belgeye ilet (aynı köken; tarayıcı hareketi üst çerçeveye de sayar).
    if (window.name === 'abkabuk') kabukYukle();
    const ilet = () => {
      try {
        const T = window.top, u = T.__abTamEkran;
        if (u && u.dene) { u.dene(); return; }
        // üst belgede betik henüz yok: doğrudan iste (ayar açıksa)
        const TD = T.document, TH = TD.documentElement;
        if (!acik() || TD.fullscreenElement || TD.webkitFullscreenElement) return;
        const p = TH.requestFullscreen ? TH.requestFullscreen({ navigationUI: 'hide' }) : (TH.webkitRequestFullscreen ? TH.webkitRequestFullscreen() : null);
        if (p && p.catch) p.catch(() => {});
      } catch (e) { /* başka köken */ }
    };
    const yaziAlani = (t) => !!(t && t.closest && (t.closest('video') || (dokunmatik() && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'))));
    const har = (e) => { if (e.isTrusted === false || yaziAlani(e.target)) return; ilet(); };
    addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') har(e); }, { capture: true, passive: true });
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) har(e); }, { capture: true, passive: true });
    addEventListener('touchend', har, { capture: true, passive: true });
    addEventListener('click', har, { capture: true, passive: true });
    addEventListener('keydown', (e) => { if (e.isTrusted === false || kisayolMu(e)) return; ilet(); }, true);
    window.__abTamEkran = { surum: SURUM, durum: () => ({ gomulu: true, en: H.getAttribute('data-ab-en') }), cevir: () => false, dene: ilet, en: enKur, alan: () => Object.assign({}, SON) };
    return;
  }

  kabukYukle();
  // Ana ekrana eklenen uygulama doğrudan tam ekran açılsın (iPhone dahil): uygulama bildirimi + meta, çalışma anında eklenir.
  (function () {
    try {
      if (BU && !d.querySelector('link[rel="manifest"]')) {
        const l = d.createElement('link'); l.rel = 'manifest'; l.href = new URL('uygulama.webmanifest', BU).href; (d.head || H).appendChild(l);
      }
      [['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-status-bar-style', 'black-translucent']].forEach(([n, c]) => {
        if (d.querySelector('meta[name="' + n + '"]')) return; const m = d.createElement('meta'); m.name = n; m.content = c; (d.head || H).appendChild(m);
      });
    } catch (e) { /* yok */ }
    // varsayılan HER ZAMAN açık: eski «kapalı» değerleri bir kez sıfırlanır; sonradan Ayarlar'dan kapatan yine kapatır
    try { if (localStorage.getItem('ab:tamekran-goc') !== '3') { localStorage.removeItem('ab:tamekran'); localStorage.setItem('ab:tamekran-goc', '3'); } } catch (e) { /* yok */ }
  })();

  const ist = H.requestFullscreen ? (o) => H.requestFullscreen(o) : H.webkitRequestFullscreen ? () => H.webkitRequestFullscreen() : null;
  if (!ist || d.fullscreenEnabled === false) {
    H.classList.add('ab-tam-yok');
    window.__abTamEkran = { surum: SURUM, durum: () => ({ destek: false, acik: acik(), en: H.getAttribute('data-ab-en') }), cevir: () => false, dene: () => false, en: enKur, alan: () => Object.assign({}, SON) };
    return;
  }
  const tamMi = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  let bekliyor = false, bekZ = 0, araVer = 0, sonRet = 0, giris = 0, ret = 0;
  function iste() {
    bekliyor = true;
    clearTimeout(bekZ); bekZ = setTimeout(() => { bekliyor = false; }, 1500); // söz hiç dönmezse kilitli kalma
    const bitti = () => { bekliyor = false; clearTimeout(bekZ); giris++; };
    const olmadi = () => { bekliyor = false; clearTimeout(bekZ); sonRet = Date.now(); ret++; };
    try { const p = ist({ navigationUI: 'hide' }); if (p && p.then) p.then(bitti, olmadi); else bitti(); } catch (x) { olmadi(); }
  }
  function dene(t) {
    if (bekliyor || tamMi() || !acik() || Date.now() < araVer || d.visibilityState !== 'visible') return false;
    if (t && t.closest && (t.closest('video') || (dokunmatik() && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')))) return false;
    iste();
    return true;
  }
  const har = (e) => { if (e.isTrusted === false) return; dene(e.target); };
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') har(e); }, { capture: true, passive: true });
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) har(e); }, { capture: true, passive: true });
  addEventListener('touchend', har, { capture: true, passive: true });
  addEventListener('click', har, { capture: true, passive: true });
  addEventListener('keydown', (e) => { if (e.isTrusted === false || kisayolMu(e)) return; dene(d.activeElement); }, true);
  // Betiği yüklemeyen gömülü çerçevedeki hareket üst belgeye «etkinlik» olarak yansır: tam ekran değilken hafifçe izle.
  // Çıkıştan hemen sonra eski hareketin süren etkinliğiyle geri girilmez (5 sn): sonraki GERÇEK harekette girilir.
  const UA = navigator.userActivation;
  if (UA) setInterval(() => { if (!tamMi() && UA.isActive && Date.now() - sonRet > 5200) dene(null); }, 300);

  // Esc'e basılı tutunca çıkış: yalnız sitenin kendi (<html>) tam ekranında; öğe tam ekranında Esc eskisi gibi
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
  d.addEventListener('fullscreenerror', () => { bekliyor = false; sonRet = Date.now(); });

  function cevir() {
    if (tamMi()) {
      araVer = Date.now() + 4000; // menüden çıkış yalnız o anlık: aynı tıkın devamı geri sokmasın
      try { d.dispatchEvent(new CustomEvent('ab:tamekran-cikti')); } catch (x) { /* yok */ }
      try { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); } catch (x) { /* yok */ }
      return false;
    }
    araVer = 0;
    if (!bekliyor) iste();
    return true;
  }
  window.__abTamEkran = {
    surum: SURUM,
    durum: () => ({ destek: true, tam: tamMi(), acik: acik(), bekliyor, giris, ret, escKilit: kilitli, en: H.getAttribute('data-ab-en') }),
    cevir, dene: () => dene(null), en: enKur, alan: () => Object.assign({}, SON),
  };
})();
