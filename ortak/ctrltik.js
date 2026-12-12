/* ortak/ctrltik.js — ETK7 Ctrl+TIK (30 Kas 2026) + ETK6-4 Ctrl+Boşluk. ara-balon.js boşta tembel yükler (iframe'lerde de).
   Ctrl (Mac'te ⌘) basılıyken tıklanan bölüm SAYFA İÇİNDE ayrı, taşınır / büyütülür pencerede açılır (ortak/pencere.js — AbPencere), Chrome sekmesi değil:
   · formül (KaTeX / MathJax / [data-tex]) ve durağan şekil → kopyası büyük çizilir;
   · simülasyon / tuval / sürgülü blok / soru / ispat adımı / PDF ve defter görünümü … → aynı sayfa pencerede iframe'de açılır ve yalnız o blok
     gösterilir (sayfanın kendi betikleri çalışır: canlı, sürgüleriyle); o anki sürgü / seçim / onay durumu pencereye aktarılır;
   · Ders Kitaplığı'nın kendi «ayrı pencerede aç» simgesi olan bloklarda (diyagram, animasyon, formül) o yol kullanılır;
   · site içi bağ → o sayfa pencerede (Ders Kitaplığı çekmece görünümü gömülü kipte). Gerçek dış bağ (başka site), indirme: tarayıcının kendi Ctrl+tık'ı.
   iframe içinden (gömülü kitaplık, pencereler) gelen Ctrl+tık üst pencerede açılır. Pencere içindeki gömülü görünümde Esc → o pencere kapanır.
   Ctrl+Boşluk (yazı alanı dışı) → yeni, bağımsız arama paneli (ayrı pencere, en çok 3; dördüncüde en eskisi öne gelir).
   Ayarlar (localStorage): ab:ctrltik, ab:ctrlbosluk ('0' = kapalı). Yalıtım kipi: iframe adı «abpn:<seçici>» (pencere.js cerceveAd).
   Dış kancalar (menu.js «Pencerede aç», iki parmakla dokunuş — dokunmatik de aynı yol): AbCtrl.ac(el, { buyut? }) → bool: site içi bağ → o sayfa,
   [data-git] (rota) → o rota, [data-ck] (çekmece görünümü) → #<önek>/k/<ck>, yoksa blok (Ctrl + tık ile aynı); AbCtrl.acilir(el) → { tur, ad, url } | null.
   Üçü de Ctrl+tık'ın ön elemesini uygular (eleme): dış bağ / indirme / araştırma içi bağ, yüzen yüzeylerin çubukları, yazı alanı → null / false.
   AbCtrl.blok(el) → Element | null: el'in bloğu (menu.js h.blok yedeği; Ders Kitaplığı'nda .pn-kap / .pn-sar). */
(function () {
  'use strict';
  if (window.AbCtrl) return;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  // Tam ekran kabuğu (ortak/kabuk.js): kabuk çerçevesi («abkabuk») sayfanın ASIL belgesidir (kabuk açıkken üst belgenin gövdesi görünmez) → arayüz burada kurulur.
  // UST = tarayıcının gerçek üst belgesi · ANA = arayüzün sahibi belge (üst belge ya da kabuk çerçevesi) · asilW() = iç çerçevenin isteklerini devrettiği pencere
  // (kabuk açıksa kabuk çerçevesi, değilse üst belge; çağrı anında bakılır).
  let KABUKTA = false; try { KABUKTA = !UST && window.name === 'abkabuk' && window.parent === window.top; } catch (e) { KABUKTA = false; }
  const ANA = UST || KABUKTA;
  const asilW = () => { if (ANA) return window; const T = window.top; try { if (T.document.documentElement.classList.contains('ab-kabuk-acik')) { const k = T.frames.abkabuk; if (k && k !== window && k.document) return k; } } catch (e) { /* başka köken */ } return T; };
  const BETIK = document.currentScript;
  const SRC = BETIK && BETIK.src ? BETIK.src : location.href;
  const KOK = new URL('..', SRC).href;
  const d = document, H = d.documentElement;
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const acikMi = (ad) => oku('ab:' + ad) !== '0';
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const yaziAlani = (el) => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  const ABUI = '.abi-ui, .abi-yuzey, .ab-balon, .ab-pencere, .ab-menu, .ab-cip, .ab-kulak, .abp-bas, .abp-t, .abp-dug';
  const FORMUL = '.katex-display, mjx-container, .MathJax_Display, .formul-kap, [data-tex], .katex, math';
  const KONTROL = 'input:not([type=hidden]), select, textarea, button, [role=slider]';
  const BOSLUK = true; // ETK6-4 Ctrl+Boşluk açık
  const ust = () => { try { return asilW(); } catch (e) { return window; } };
  const ustCtrl = () => { try { return ust().AbCtrl || null; } catch (e) { return null; } };
  const SV = (() => { try { return new URL(SRC).searchParams.get('v') || '8a'; } catch (e) { return '8a'; } })(); // pencere.js bu dosyanın sürümüyle

  // ---------- seçici (kalem.js ile aynı kural: en yakın tekil kimlik / sınıf, yoksa sıra yolu) ----------
  const kimlikIyi = (id) => !!id && id.length < 64 && !/^(:|radix-|react-|headlessui-|mui-)/.test(id) && !/[0-9a-f]{10,}/i.test(id);
  const tekMi = (D, s) => { try { return D.querySelectorAll(s).length === 1; } catch (e) { return false; } };
  function secici(el) {
    const D = el.ownerDocument, parca = [];
    for (let x = el; x && x !== D.body && x !== D.documentElement; x = x.parentElement) {
      if (x.id && kimlikIyi(x.id) && tekMi(D, '#' + CSS.escape(x.id))) { parca.unshift('#' + CSS.escape(x.id)); return parca.join(' > '); }
      const s = x.classList && x.classList[0];
      if (s && /^[a-z][\w-]*$/i.test(s) && !/^(abpn-|abk-|pn-)/.test(s) && tekMi(D, '.' + CSS.escape(s))) { parca.unshift('.' + CSS.escape(s)); return parca.join(' > '); }
      const p = x.parentElement; if (!p) break;
      parca.unshift(`:nth-child(${Array.prototype.indexOf.call(p.children, x) + 1})`);
    }
    parca.unshift('body'); return parca.join(' > ');
  }

  // ---------- yalıtım kipi: bu belge bir pencerenin içi, yalnız bir blok gösterilir ----------
  const YALIT = /^abpn:/.test(window.name || '') ? window.name.slice(5) : '';
  if (YALIT) yalitKur(YALIT);
  function yalitKur(sec) {
    const st = d.createElement('style');
    st.textContent = `html.abpn-kip,html.abpn-kip body{height:auto!important;min-height:0!important;overflow:auto!important}
html.abpn-kip body{margin:0!important;padding:10px!important}
html.abpn-kip .abpn-gizli{display:none!important}
html.abpn-kip .abpn-zincir:not(.abpn-hedef){display:block!important;position:static!important;inset:auto!important;transform:none!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;max-width:none!important;width:auto!important;height:auto!important;max-height:none!important;min-height:0!important;overflow:visible!important;columns:auto!important}
html.abpn-kip .abpn-hedef{margin:0 auto!important;max-width:100%!important;max-height:none!important}
html.abpn-kip .abpn-hedef.abpn-yer{position:relative!important;inset:auto!important;transform:none!important}`;
    (d.head || H).appendChild(st);
    let hedef = null, sure = 0;
    const bul = () => { if (hedef && hedef.isConnected) return hedef; try { return d.querySelector(sec); } catch (e) { return null; } };
    const uygula = () => {
      const el = bul(); if (!el || !d.body) return false;
      if (el !== hedef) { hedef = el; H.classList.add('abpn-kip'); const p = getComputedStyle(el).position; if (p === 'fixed' || p === 'absolute' || p === 'sticky') el.classList.add('abpn-yer'); }
      el.classList.add('abpn-hedef', 'abpn-zincir');
      for (let x = el; x && x !== d.body && x !== H; x = x.parentElement) {
        x.classList.add('abpn-zincir');
        const p = x.parentElement; if (!p) break;
        for (const s of p.children) if (s !== x && !s.classList.contains('abpn-gizli') && !/^(SCRIPT|STYLE|LINK|META|TEMPLATE)$/.test(s.tagName)) s.classList.add('abpn-gizli');
      }
      if (!window.__abpnHazir) { window.__abpnHazir = el; try { window.scrollTo(0, 0); } catch (e) { /* yok */ } }
      else window.__abpnHazir = el;
      return true;
    };
    let z = 0;
    const mo = new MutationObserver(() => { clearTimeout(z); z = setTimeout(uygula, 120); });
    const basla = () => {
      uygula();
      mo.observe(d.body || H, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      const t = setInterval(() => { sure += 400; uygula(); if (sure > 14000) { clearInterval(t); if (!hedef) H.classList.remove('abpn-kip'); } }, 400);
    };
    if (d.body) basla(); else d.addEventListener('DOMContentLoaded', basla, { once: true });
  }

  // ---------- pencere (üst belgede) ----------
  let pnSoz = null;
  const pnYukle = () => (window.AbPencere ? Promise.resolve(window.AbPencere) : (pnSoz = pnSoz || new Promise((coz) => { const s = d.createElement('script'); s.src = `${KOK}ortak/pencere.js?v=${SV}`; s.async = true; s.onload = () => coz(window.AbPencere || null); s.onerror = () => { pnSoz = null; coz(null); }; (d.head || H).appendChild(s); })));
  function durumAktar(kay, hed) {
    if (!kay || !hed || !kay.isConnected) return 0;
    const W = hed.ownerDocument.defaultView, A = [...kay.querySelectorAll('input, select, textarea')], B = [...hed.querySelectorAll('input, select, textarea')];
    let n = 0;
    A.forEach((a, i) => {
      const b = B[i]; if (!b || b.tagName !== a.tagName || b.type !== a.type) return;
      if (a.type === 'checkbox' || a.type === 'radio') { if (b.checked !== a.checked) { b.click(); n++; } return; }
      if (a.type === 'file' || b.value === a.value) return;
      const P = a.tagName === 'SELECT' ? W.HTMLSelectElement.prototype : a.tagName === 'TEXTAREA' ? W.HTMLTextAreaElement.prototype : W.HTMLInputElement.prototype;
      try { Object.getOwnPropertyDescriptor(P, 'value').set.call(b, a.value); } catch (e) { b.value = a.value; }
      b.dispatchEvent(new W.Event('input', { bubbles: true })); b.dispatchEvent(new W.Event('change', { bubbles: true })); n++;
    });
    const sa = [...kay.querySelectorAll('[aria-pressed]')], sb = [...hed.querySelectorAll('[aria-pressed]')];
    if (sa.length === sb.length) sa.forEach((x, i) => { if (x.getAttribute('aria-pressed') === 'true' && sb[i].getAttribute('aria-pressed') !== 'true') { sb[i].click(); n++; } });
    return n;
  }
  let YENI = 0; // 30 Kas: her Ctrl + tık YENİ pencere — aynı bölüme ikinci tık da ayrı pencere açar
  async function pencere(o) {
    const AP = await pnYukle(); if (!AP) return null;
    const p = AP.ac({ anahtar: `${o.anahtar}#${++YENI}`, baslik: o.baslik, url: o.url, cerceveAd: o.cerceveAd, w: o.w, h: o.h, yer: o.yer, ciz: o.ciz });
    if (o.buyut && p && AP.buyut && !p.buyuk) { try { AP.buyut(p.anahtar); } catch (e) { /* yok */ } }
    const f = p && p.el && p.el.querySelector('iframe');
    if (f && (o.kaynak || o.odak)) {
      let n = 0;
      const bak = () => {
        n++; let W = null; try { W = f.contentWindow; } catch (e) { return; }
        if (o.kaynak) { const hz = W && W.__abpnHazir; if (hz && hz.isConnected) { setTimeout(() => { p.aktarilan = durumAktar(o.kaynak, hz); }, 300); return; } }
        else if (o.odak) { const g = W && W.__dkGomulu; if (g && g.odak && W.document.getElementById('ck-ara')) { try { f.focus(); g.odak(); const i = W.document.getElementById('ck-ara'); if (i && W.document.activeElement !== i) i.focus(); } catch (e) { /* yok */ } return; } }
        if (n < 90) setTimeout(bak, 200);
      };
      setTimeout(bak, 350);
    }
    return p;
  }
  // pencere iframe'inden gelen Esc → o pencereyi kapat (gömülü kitaplık {ab:'kapat'} yollar)
  if (ANA) window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || e.data.ab !== 'kapat') return;
    const f = [...d.querySelectorAll('.abp iframe')].find((x) => x.contentWindow === e.source); if (!f) return;
    const pn = f.closest('.abp'); if (pn && pn.dataset.abp && window.AbPencere) window.AbPencere.kapat(pn.dataset.abp);
  });

  // ---------- blok bulma ----------
  const buyukMu = (el) => { const r = el.getBoundingClientRect(); return r.height > innerHeight * 1.6 || r.width * r.height > innerWidth * innerHeight * 1.5; };
  const disSvg = (s) => { while (s && s.parentElement && s.parentElement.closest('svg')) s = s.parentElement.closest('svg'); return s; };
  function blokBul(t) {
    if (ANA && d.getElementById('cekmece')) { const pk = t.closest('.pn-kap, .pn-sar'); const b = pk && pk.querySelector(':scope > .pn-ac'); if (b) return { tur: 'dk', b }; }
    let f = t.closest(FORMUL);
    if (f) { while (f.parentElement && f.parentElement.closest(FORMUL)) f = f.parentElement.closest(FORMUL); return { tur: 'formul', el: f }; }
    let s = t.closest('canvas, svg, img, video, picture');
    if (s && s.tagName.toLowerCase() === 'svg') s = disSvg(s);
    if (s && s.closest('button, a[href], [role=button], summary')) s = null; // simge: düğmenin kendisi
    if (s) {
      let b = s;
      for (let x = s.parentElement, i = 0; x && x !== d.body && i < 6; x = x.parentElement, i++) {
        if (buyukMu(x)) break;
        if (x.querySelector(KONTROL)) { b = x; break; }
        if (x.matches('figure, .sekil-kap, [class*="sahne"], [class*="widget"], [class*="sim-"], [class*="-sim"]')) b = x;
      }
      const canli = s.tagName === 'CANVAS' || s.tagName === 'VIDEO' || !!b.querySelector('canvas, video, ' + KONTROL);
      return { tur: canli ? 'canli' : 'sekil', el: canli ? b : (s.closest('figure') || s) };
    }
    let b = t.closest('figure, table, pre, blockquote, details, li, dl, form, section, article, [class*="soru"], [class*="adim"], [class*="ispat"], [class*="kart"], [class*="card"], p, h1, h2, h3, h4, h5');
    if (b && (b === d.body || buyukMu(b))) b = null;
    if (!b) return null;
    return { tur: b.querySelector('canvas, video, ' + KONTROL) ? 'canli' : 'klon', el: b };
  }
  const TUR_AD = { formul: 'Formül', sekil: 'Şekil', canli: 'Canlı', klon: 'Bölüm' };
  function baslikBul(el, tur) {
    let t = (el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('title'))) || '';
    if (!t && el.querySelector) { const c = el.querySelector('figcaption, caption, legend, h1, h2, h3, h4, h5'); if (c) t = c.textContent; }
    if (!t) { const w = d.createTreeWalker(d.body, NodeFilter.SHOW_ELEMENT, { acceptNode: (n) => (/^H[1-4]$/.test(n.tagName) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) }); w.currentNode = el; const h = w.previousNode(); if (h) t = h.textContent; }
    t = String(t || '').replace(/\s+/g, ' ').trim(); if (t.length > 56) t = t.slice(0, 55) + '…';
    return t ? `${TUR_AD[tur] || 'Bölüm'} · ${t}` : (TUR_AD[tur] || 'Bölüm');
  }
  function klonCiz(el, tur) {
    return (kap) => {
      const c = el.cloneNode(true);
      [c, ...c.querySelectorAll('[id]')].forEach((n) => n.removeAttribute && n.removeAttribute('id'));
      c.querySelectorAll('.pn-ac, .abi-ui, script').forEach((n) => n.parentNode && n.parentNode.removeChild(n));
      const A = el.tagName === 'CANVAS' ? [el] : [...el.querySelectorAll('canvas')], B = c.tagName === 'CANVAS' ? [c] : [...c.querySelectorAll('canvas')];
      A.forEach((a, i) => { const b = B[i]; if (!b) return; try { b.width = a.width; b.height = a.height; b.getContext('2d').drawImage(a, 0, 0); } catch (x) { /* kirli tuval */ } });
      kap.classList.add('abk-klon', 'abk-' + tur); kap.appendChild(c);
      return null;
    };
  }
  let stilVar = false;
  function stil() {
    if (stilVar) return; stilVar = true;
    const s = d.createElement('style'); s.id = 'abk-stil';
    s.textContent = `.abk-klon{display:block}
.abk-klon>*{max-width:100%;margin-left:auto!important;margin-right:auto!important}
.abk-klon img,.abk-klon canvas,.abk-klon video,.abk-klon picture{max-width:100%;height:auto}
.abk-sekil{display:grid;place-items:center}.abk-sekil>svg,.abk-sekil>img,.abk-sekil>figure{width:100%;height:auto}
.abk-formul{display:grid;place-items:center;font-size:1.55em;overflow:auto}.abk-formul>*{max-width:none}
.abp-ic.abk-arapn{display:flex;flex-direction:column;padding:0;overflow:hidden}
.abk-arapn .abk-girdi{flex:none;margin:8px 10px 6px;padding:8px 12px;border:1px solid #cfd8e3;border-radius:10px;background:#fff;color:#111827;font:15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;outline:none}
.abk-arapn .abk-girdi:focus{border-color:#1d5fd6;box-shadow:0 0 0 3px rgba(29,95,214,.18)}
.abk-arapn iframe{flex:1;min-height:0;width:100%;border:0;display:block}
:root[data-theme=dark] .abk-arapn .abk-girdi,:root.dark .abk-arapn .abk-girdi,:root[data-tema=koyu] .abk-arapn .abk-girdi{background:#0e131b;border-color:#3a475c;color:#e8edf4}`;
    (d.head || H).appendChild(s);
  }
  function ac(B, olay, o) {
    const T = ustCtrl(); if (!T) return false;
    const by = !!(o && o.buyut);
    if (B.tur === 'dk') { B.b.click(); return true; }
    const el = B.el, r = el.getBoundingClientRect(), W = ust(), iw = W.innerWidth, ih = W.innerHeight;
    if (ANA && (B.tur === 'formul' || B.tur === 'sekil' || B.tur === 'klon')) {
      stil();
      const k = B.tur === 'formul' ? 1.6 : 1.2;
      T._pencere({ anahtar: `ab7k:${location.pathname}${location.hash}|${secici(el)}`, baslik: baslikBul(el, B.tur), w: sinir(r.width * k + 40, 320, iw - 16), h: sinir(r.height * k + 80, 200, ih * 0.86), ciz: klonCiz(el, B.tur), buyut: by });
      return true;
    }
    // canlı (ya da iframe içinden): aynı sayfa pencerede, yalnız bu blok
    const u = new URL(location.href);
    if (d.getElementById('cekmece') && d.getElementById('ck-ara') && el.closest('#cekmece') && !u.searchParams.has('gomulu')) { u.searchParams.set('gomulu', '1'); u.searchParams.set('pn', '1'); }
    const sec = secici(el);
    T._pencere({ anahtar: `ab7c:${u.pathname}${u.search}${u.hash}|${sec}`, baslik: baslikBul(el, B.tur === 'canli' ? 'canli' : B.tur), url: u.href, cerceveAd: 'abpn:' + sec, w: sinir(r.width + 44, 340, iw - 16), h: sinir(r.height + 84, 260, ih * 0.88), kaynak: el, buyut: by });
    return true;
  }
  // site içi adres → pencereye uygun adres (Ders Kitaplığı çekmece görünümü gömülü kipte)
  function pnUrl(href) {
    const u = new URL(href, location.href);
    try { if (u.href.startsWith(KOK + 'ders-kitapligi/') && /\/k\//.test(decodeURIComponent(u.hash))) { u.searchParams.set('gomulu', '1'); u.searchParams.set('pn', '1'); } } catch (e) { /* bozuk */ }
    return u.href;
  }
  const adOf = (a) => { let ad = ((a.getAttribute && (a.getAttribute('data-et') || a.getAttribute('aria-label'))) || a.textContent || a.title || '').replace(/\s+/g, ' ').trim(); if (ad.length > 56) ad = ad.slice(0, 55) + '…'; return ad; };
  function urlAc(url, ad, o) {
    const T = ustCtrl(); if (!T) return false;
    const W = ust();
    T._pencere({ anahtar: 'ab7b:' + url, baslik: ad || 'Sayfa', url, w: Math.min(980, W.innerWidth * 0.62), h: W.innerHeight * 0.8, buyut: !!(o && o.buyut) });
    return true;
  }
  function bagAc(a, o) { return urlAc(pnUrl(a.href), adOf(a), o); }
  // bağ / rota / çekmece görünümü: pencerede açılacak adres (yoksa null → blok)
  const siteIci = (u) => /^https?:$/.test(u.protocol) && u.href.startsWith(KOK);
  function hedefUrl(el) {
    const a = el.closest('a[href]');
    if (a) {
      const h = (a.getAttribute('href') || '').trim();
      if (!/^(#|javascript:)?$/i.test(h)) {
        let u = null; try { u = new URL(a.href, location.href); } catch (x) { return null; }
        if (!siteIci(u) || a.hasAttribute('download') || /\.(zip|rar|7z|docx?|pptx?|xlsx?|csv|ipynb|apk)$/i.test(u.pathname)) return null;
        return { tur: 'bag', ad: adOf(a), url: pnUrl(u.href), el: a };
      }
    }
    const g = el.closest('[data-git]');
    if (g && g.getAttribute('data-git')) {
      const v = g.getAttribute('data-git').trim();
      let u = null; try { u = new URL(v.startsWith('#') ? location.pathname + location.search + v : v, location.href); } catch (x) { u = null; }
      if (u && siteIci(u)) return { tur: 'git', ad: adOf(g), url: pnUrl(u.href), el: g };
    }
    const c = el.closest('[data-ck]');
    if (c && c.getAttribute('data-ck')) {
      let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (x) { h = location.hash.slice(1); }
      const on = h.split('/k/')[0].replace(/\/+$/, '');
      if (on) {
        let u = null; try { u = new URL(location.pathname + location.search + '#' + on + '/k/' + c.getAttribute('data-ck'), location.href); } catch (x) { u = null; }
        if (u && siteIci(u)) return { tur: 'ck', ad: adOf(c), url: pnUrl(u.href), el: c };
      }
    }
    return null;
  }
  // ---------- ön eleme: Ctrl+tık, menü satırı «Pencerede aç» ve iki parmak AYNI kuralı uygular ----------
  // Araştırma sayfalarının kendi Ctrl+tık yan paneli (arastirma/ortak/ders-yan.js, yakalama evresi): onun ele aldığı / onun öğesi / araştırma içi bağ → dokunma
  const ARASTIRMA = location.href.startsWith(KOK + 'arastirma/');
  const YAN = '[data-yan], #ders-yan';
  // null → açılabilir (site içi bağ ya da blok yolu); 'birak' → bu öğe pencerede açılmaz (dış bağ / indirme / araştırma içi bağ:
  // tarayıcının ya da o sayfanın işi; yüzen yüzeylerin kendi çubukları; yazı alanı) — blok yoluna da düşmez
  // E7/E9 (3 Ara): arama panellerindeki sayfa / araç satırı (.ab-sy-s) bağ gibi açılır (menünün «Pencerede aç»ı dahil; Ctrl + tık'ı satırın kendisi yönetir);
  // İşaretlerim paneli (.abv-p) kendi Ctrl + tık / orta tık / menü satırını yönetir → blok olarak açılmaz
  function eleme(t) {
    if (t.closest('.abv-p')) return 'birak';
    if ((!t.closest('.ab-sy-s') && t.closest(ABUI)) || t.closest(YAN) || yaziAlani(t)) return 'birak'; // yüzen pencerenin içi de: Ctrl + tık yine yeni pencere (çerçevesi ABUI'de)
    const a = t.closest('a[href]'); if (!a) return null;
    const h = (a.getAttribute('href') || '').trim();
    if (/^(#|javascript:)?$/i.test(h)) return null; // boş bağ: düğme gibi davranır → blok
    let u = null; try { u = new URL(a.href, location.href); } catch (x) { return 'birak'; }
    if (!/^https?:$/.test(u.protocol) || !u.href.startsWith(KOK) || a.hasAttribute('download') || /\.(zip|rar|7z|docx?|pptx?|xlsx?|csv|ipynb|apk)$/i.test(u.pathname)) return 'birak'; // dış bağ / indirme: tarayıcının işi
    if (ARASTIRMA && u.href.startsWith(KOK + 'arastirma/')) return 'birak'; // araştırma içi bağ: o sayfaların yan paneli açar
    return null;
  }
  function acilir(el) {
    if (!el || el.nodeType !== 1 || !el.closest || eleme(el)) return null;
    const hu = hedefUrl(el); if (hu) return { tur: hu.tur, ad: hu.ad, url: hu.url };
    const B = blokBul(el); if (!B) return null;
    return { tur: B.tur, ad: B.tur === 'dk' ? '' : baslikBul(B.el, B.tur), url: null };
  }
  function disAc(el, o) { // menu.js / iki parmak / site: dokunmatikten de aynı yol (pencere telefonda tam genişlik: pencere.js)
    if (!el || el.nodeType !== 1 || !el.closest || eleme(el)) return false;
    const hu = hedefUrl(el); if (hu) return urlAc(hu.url, hu.ad, o);
    const B = blokBul(el); return B ? ac(B, null, o) : false;
  }
  // menu.js sözleşmesi h.blok: elenen öğede null; Ders Kitaplığı bloğunda kabı (.pn-kap / .pn-sar), yoksa blokBul'un bloğu
  function blokEl(el) {
    if (!el || el.nodeType !== 1 || !el.closest || el.closest(ABUI) || el.closest(YAN)) return null;
    const B = blokBul(el); if (!B) return null;
    return B.tur === 'dk' ? (B.b.closest('.pn-kap, .pn-sar') || null) : B.el;
  }

  // ---------- Ctrl+tık ----------
  addEventListener('click', (e) => {
    if (e.defaultPrevented || !(e.ctrlKey || e.metaKey) || e.button !== 0 || e.shiftKey || e.altKey || !acikMi('ctrltik')) return;
    const t = e.target; if (!t || !t.closest || H.classList.contains('abi-kalemde')) return;
    if (t.closest('.ab-sy, .abv-p') || eleme(t)) return; // sayfa / araç satırları ve İşaretlerim: kendi Ctrl + tık'ları (yüzen pencere)
    const a = t.closest('a[href]');
    if (a && !/^(#|javascript:)?$/i.test((a.getAttribute('href') || '').trim())) {
      if (!ANA) return; // E8 (3 Ara): pencere içi sayfada bağa Ctrl + tık = yeni tarayıcı sekmesi (ara-balon.js, yakalama evresinde önce çalışır)
      e.preventDefault(); e.stopImmediatePropagation(); bagAc(a); return;
    }
    const B = blokBul(t); if (!B) return;
    e.preventDefault(); e.stopImmediatePropagation();
    ac(B, e);
  }, true);
  // Ctrl+tık'ın tarayıcıdaki yan etkisi (seçim) olmasın
  addEventListener('mousedown', (e) => { if ((e.ctrlKey || e.metaKey) && e.button === 0 && !e.shiftKey && acikMi('ctrltik') && e.target && e.target.closest && !e.target.closest('a[href], ' + YAN + ', ' + ABUI) && !yaziAlani(e.target) && !(ANA && e.target.closest('.abp'))) { const s = window.getSelection && window.getSelection(); if (s && !s.isCollapsed) s.removeAllRanges(); } }, true);

  // ---------- Ctrl+Boşluk: yeni ayrı arama paneli ----------
  const YOL = { 'harita-okulu': 'mto302e', 'sinoptik-brifing': 'mto302e', 'hava-analizi-proje-rehberi': 'mto302e', 'hec-hms': 'mto316', 'hidrometeoroloji-quiz': 'mto316', 'cfd-temelleri': 'mto303e', 'bulut-fizigi-rehberi': 'mto342e' };
  function kitapBul() {
    const m = d.querySelector('meta[name="ara-kitap"]'); if (m && m.content) return m.content;
    const s = (location.pathname + ' ' + decodeURIComponent(location.hash)).toLowerCase();
    const k = s.match(/\b(mto\d{3}e?)\b/); if (k) return k[1];
    const ic = location.href.startsWith(KOK) ? location.href.slice(KOK.length).split(/[/?#]/)[0] : '';
    return YOL[ic] || oku('ab:kitap') || 'mto316';
  }
  // TAM5 (ARA5 bulgu 6): Ctrl+Boşluk'tan kutu açılana dek (pencere.js tembel yüklenir) basılan harfler kaybolmaz: biriktirilir,
  // kutu açılınca eşzamanlı odak + biriken metin kutuya verilir. Odak bir çerçevedeyse (aynı köken) onun tuşları da tutulur.
  function tuscuKur() {
    let t = '', bitti = false; const W0 = [window];
    try { const fe = d.activeElement; if (fe && fe.tagName === 'IFRAME' && fe.contentWindow && fe.contentWindow.document) W0.push(fe.contentWindow); } catch (x) { /* başka köken */ }
    const yut = (e) => {
      if (bitti || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || yaziAlani(e.target)) return;
      if (e.key && e.key.length === 1) t += e.key; else if (e.key === 'Backspace' && t) t = t.slice(0, -1); else return;
      e.preventDefault(); e.stopImmediatePropagation();
    };
    W0.forEach((w) => { try { w.addEventListener('keydown', yut, true); } catch (x) { /* kapanmış */ } });
    const birak = () => { if (bitti) return t; bitti = true; W0.forEach((w) => { try { w.removeEventListener('keydown', yut, true); } catch (x) { /* kapanmış */ } }); return t; };
    setTimeout(birak, 8000);
    return birak;
  }
  async function araAc() {
    const birak = tuscuKur();
    let AP = null; try { AP = await pnYukle(); } catch (x) { AP = null; }
    if (!AP) { birak(); return; }
    const L = AP.liste().filter((p) => p.anahtar.startsWith('ab7a:'));
    if (L.length >= 3) { birak(); AP.odakla(L[0].anahtar); return; }
    let girdi = null;
    let n = 1; while (L.find((p) => p.anahtar === 'ab7a:' + n)) n++;
    // ESZ4 F10: ders çipleri (ara-balon.js syKur) · varsayılan bulunulan sayfanın dersi; seçim gömülü kitaplığa gider
    // (DK4 sözleşmesi: adres ?ders=<kitapId|tum> + postMessage {ab:'dk-ders', ders}; kitaplık kendi seçimini {ab:'dk-ders-secildi', ders} ile bildirir)
    let SA = null; try { SA = ust().__abSayfa || window.__abSayfa || null; } catch (x) { SA = window.__abSayfa || null; }
    const ders0 = (SA && SA.sayfaDersi && SA.sayfaDersi()) || 'tum';
    // kitaplığa giden kimlik: kitabı olmayan ders (MTO 388, EKO 201E …) → 'tum' (ara-balon.js dkKimlik; ders tablosu yüklenince kesinleşir)
    const dk = (g) => (SA && SA.dkKimlik ? SA.dkKimlik(g) : g);
    const W = ust(), anahtar = 'ab7a:' + n, yer = `#${kitapBul()}/k/_ara`;
    stil();
    // gömülü kitaplığın kendi arama kutusu gizli (arama paneli gibi üst belge sorar): pencerenin kendi kutusu → __dkGomulu.ara(q)
    AP.ac({
      anahtar, baslik: `Arama ${n}`, w: Math.min(480, W.innerWidth - 16), h: Math.min(640, W.innerHeight * 0.8), yer: n % 2 ? 'sol' : 'sag',
      ciz: (kap) => {
        kap.classList.add('abk-arapn');
        kap.innerHTML = '<input class="abk-girdi" type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Ara: kavram, formül, soru, sayfa, araç" aria-label="Ara: kavram, terim, formül, soru, sayfa, araç"><div class="abk-sy"></div><iframe title="Ders Kitaplığı: arama" referrerpolicy="same-origin"></iframe>';
        const i = kap.querySelector('input'), f = kap.querySelector('iframe'); girdi = i;
        // E9 (3 Ara): sayfa + araç satırları (formül atlası, pusulalar, yanlışlarım, deneme, hazırlık, kitap sekmeleri, İşaretlerim, ayarlar, alt siteler)
        // motor ara-balon.js window.__abSayfa; veri ara-sayfa.json bu panel açılınca tembel yüklenir
        const dkDers = (ders) => { try { if (f.contentWindow) f.contentWindow.postMessage({ ab: 'dk-ders', ders: dk(ders) }, location.origin); } catch (x) { /* çerçeve hazır değil */ } };
        // ESZ5 ARA5: yazınca kitaplık gizlenir, yerine cevap kartı + 3 grup (ozet); kapsam varsayılan «Tümü» (kitaptan bağımsız; seçim oturumda
        // hatırlanır). «Kitaplıkta bütün sonuçlar» → kitaplik(q); kart / satırdaki Ders Kitaplığı yeri bu pencerenin içinde açılır (icerde).
        const SYK = SA && SA.kur ? SA.kur(kap.querySelector('.abk-sy'), i, {
          kapat: () => AP.kapat(anahtar), dersDegisti: dkDers, ozet: true, kok: kap, kaynak: 'palet',
          kitaplik: (q) => { clearTimeout(z); ara(q); },
          icerde: (kitap, ck) => { const g = G(); if (g && g.git) g.git(kitap, ck); else { f.src = `${KOK}ders-kitapligi/?gomulu=1&ders=${encodeURIComponent(dUrl || 'tum')}#${kitap}/k/${ck}`; } },
        }) : null;
        const mesaj = (e) => { if (e.source === f.contentWindow && e.origin === location.origin && e.data && e.data.ab === 'dk-ders-secildi' && SYK) SYK.ders(e.data.ders, true); };
        W.addEventListener('message', mesaj);
        let dUrl = '';   // adresle giden kitaplık kimliği
        const kur = () => { if (!f.isConnected) return; dUrl = dk(SYK ? SYK.secili() : ders0); f.src = `${KOK}ders-kitapligi/?gomulu=1&ders=${encodeURIComponent(dUrl)}${yer}`; };
        if (SA && SA.yukle) SA.yukle().then(kur, kur); else kur();
        const G = () => { try { return f.contentWindow.__dkGomulu || null; } catch (e) { return null; } };
        let z = 0, bekleyen = null;
        const ara = (q) => { const g = G(); if (g) g.ara(q); else bekleyen = q; };
        f.addEventListener('load', () => { if (!dUrl) return; if (SYK && dk(SYK.secili()) !== dUrl) dkDers(SYK.secili()); if (bekleyen != null) { const q = bekleyen; bekleyen = null; setTimeout(() => ara(q), 150); } });
        i.addEventListener('input', () => {
          if (SYK) SYK.yaz(i.value);
          // TAM5 (ARA5 bulgu 4): zamanlayıcı yazıldığı andaki değeri taşır; özette yeni harf bekleyen kitaplık isteğini düşürür
          const v = i.value.trim(); clearTimeout(z);
          if (!SYK || !SYK.kitap || SYK.kitapta() || !v) z = setTimeout(() => ara(v), 110); // özette kitaplık sorulmaz
        });
        i.addEventListener('keydown', (e) => {
          if (SYK && SYK.tus(e)) return;
          if (e.key === 'Enter') { e.preventDefault(); clearTimeout(z); ara(i.value.trim()); setTimeout(() => { const g = G(); if (g) g.ilk(); }, 160); }
          else if (e.key === 'ArrowDown') { const g = G(); if (g && g.odak()) { e.preventDefault(); } }
          else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (i.value) { i.value = ''; if (SYK) SYK.yaz(''); ara(''); } else AP.kapat(anahtar); }
        });
        i.focus({ preventScroll: true }); // kutu DOM'da (pencere.js ciz'i ekledikten sonra çağırır)
        return { dur: () => W.removeEventListener('message', mesaj) };
      },
    });
    // pencere.js ac() çizimden sonra pencerenin kendisine odak verir: kutuya hemen geri (zamanlayıcısız), biriken harfler kutuya
    const t = birak();
    if (girdi && girdi.isConnected) {
      girdi.focus({ preventScroll: true });
      if (t) { girdi.value = t; try { girdi.setSelectionRange(t.length, t.length); } catch (x) { /* search türü */ } girdi.dispatchEvent(new Event('input', { bubbles: true })); }
    }
  }
  // 9 Ara IST-013: Android (tablet + klavye) Ctrl+Boşluk'u kendisi yutar (klavye dili değişir), sayfaya hiç gelmez →
  // yedekler: Ctrl+K (Akademi uygulamasında Ctrl+K zaten kendi arama paletini açar, ona dokunulmaz) ve Ctrl'e iki kez hızlı basış.
  const akademiUyg = /\/akademi(\/|$)/.test(location.pathname);
  const araTetik = (e) => {
    if (!BOSLUK || !acikMi('ctrlbosluk') || yaziAlani(d.activeElement)) return false;
    const T = ustCtrl(); if (!T) return false;
    if (e) { e.preventDefault(); e.stopImmediatePropagation(); }
    T.araAc(); return true;
  };
  addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.repeat || e.isComposing) return;
    const bos = e.key === ' ' || e.code === 'Space', kk = !akademiUyg && (e.code === 'KeyK' || e.key === 'k' || e.key === 'K');
    if (bos || kk) araTetik(e);
  }, true);
  // Ctrl × 2: iki kısa basış (her biri < 350 ms), aralarında < 450 ms, başka tuş / tık yok
  const CC = { n: 0, t: 0, b: 0, temiz: false };
  addEventListener('keydown', (e) => {
    if (e.key === 'Control') { if (e.repeat) { CC.n = 0; CC.temiz = false; return; } CC.temiz = !e.shiftKey && !e.altKey && !e.metaKey; CC.b = performance.now(); return; }
    CC.n = 0; CC.temiz = false;
  }, true);
  addEventListener('keyup', (e) => {
    if (e.key !== 'Control') return;
    const n = performance.now(), temiz = CC.temiz && n - CC.b < 350; CC.temiz = false;
    if (!temiz) { CC.n = 0; return; }
    if (CC.n && n - CC.t < 450) { CC.n = 0; araTetik(null); } else { CC.n = 1; CC.t = n; }
  }, true);
  addEventListener('pointerdown', () => { CC.n = 0; CC.temiz = false; }, { capture: true, passive: true });
  addEventListener('blur', () => { CC.n = 0; CC.temiz = false; });

  window.AbCtrl = { _pencere: pencere, araAc, blokBul, blok: blokEl, ac: disAc, acilir, durumAktar, secici, surum: SV, yalit: () => (YALIT ? { sec: YALIT, hazir: !!window.__abpnHazir } : null) };
})();
