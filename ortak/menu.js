/* ortak/menu.js — ETKİLEŞİM KATMANI (2 Ara 2026): AbMenu · AbEtiket · basılı tut · iki parmak. ara-balon.js her belgede (iframe dahil) hemen yükler.
   Bağımlılıksız; stil bu dosyada (<style id="abm-stil">). Kalıcı görünür öğe EKLEMEZ: menü, ipucu ve bildirim yalnız istek üzerine görünür;
   kapalıyken hiçbir yüzeyi yoktur, açıkken yalnız kendi kutusu tık alır (perde yok → dışarıdaki düğmeler çalışmayı sürdürür).

   AbMenu — sitenin kendi bağlam menüsü (her yerde aynı; bulunduğu yere uygun satırlar):
     Masa: sağ tık → imlecin yanında (kenardan taşmaz, uzun liste kendi içinde gezinir, en çok ~9 satır + «Daha çok ›»).
           Shift + sağ tık = tarayıcının menüsü. Yazı alanında tarayıcının menüsü. [data-abmenu="yok"] altında dokunulmaz.
     Dokunmatik: basılı tut (480 ms; ayar ab:basili-ms) → alttan açılan sayfa. Yalnız ANLAMLI hedeflerde (bağ, düğme, sekme, özet,
           formül / terim, şekil, tuval, başlık, [data-ck], [data-git], [data-abctx] bloğunun yazı olmayan yeri); düz yazıda tarayıcının
           seçimi çalışır. Parmak kalkmadan bir satırın üstüne götürüp bırakmak o satırı çalıştırır; hiç oynatmadan bırakınca sayfa açık kalır.
     Klavye: Menü tuşu / Shift+F10 odaktaki öğede açar; ↑ ↓ gezinir, → iç içe açar, ← / Esc bir düzey kapatır, Enter çalıştırır.
     Kalem (stylus) kaynaklı bağlam olayı menü AÇMAZ (kalem tuşu silgidir).
     React Akademi kökünde (html.t9klavye ya da window.__t9sagtik === true) sağ tık / basılı tut BAĞLANMAZ: orada t9klavye menüsü çalışır.
     iframe (ayrı pencere, gömülü kitaplık): menü üst belgede çizilir (kırpılmaz); satırlar tıklanan belgenin sağlayıcılarından gelir.
   Sağlayıcı:  AbMenu.ekle('ad', (h) => null | { bas?: {tur, ad, gorev?, simge?}, bolumler: Oge[][], oncelik?: sayı }, { oncelik: 50 })
               (tasarım belgesindeki ad da geçerlidir: aynı işlev AbMenu nesnesinde ikinci bir adla da durur — aşağıda EKAD).
     h   = { el, x, y, dokunma, kalem, klavye, secim, aralik, bag, terim: {id, el, ders?}|null, formul, sekil, blok, abctx, pencere, baslik }
           blok = en yakın [data-abctx], yoksa bilinen blok (AbCtrl.blok); abctx = yalnız en yakın [data-abctx].
     Oge = { id, ad, simge?: yol «d» dizgisi | svg içi | <svg…>, tus?: 'Ctrl+K', calistir(), kapali?: bool,
             alt?: Oge[] | Oge[][] | () => (bunlar ya da Promise),   // iç içe (tembel olabilir)
             etiket?: true (küme başlığı, tıklanmaz) | ipucu?: true (küçük açıklama satırı, tıklanmaz) }
     Yüksek öncelikli sağlayıcının bölümleri üstte; «bas» ilk dönen sağlayıcıdan; aynı id iki kez gelirse ilki kalır.
   Çağrı:      AbMenu.ac(el, x?, y?, { dokunma?, klavye? }) → bool · AbMenu.ac(el | null, x, y, { yalniz: 'kement', ogeler: [{ id, ad, simge, etkin?, alt?, sec() }], baslik? })
               → YALNIZ verilen öğeler (sağlayıcısız; iç içe, klavye, dokunmada alt sayfa aynı) · AbMenu.kapat() · AbMenu.acik (getter) · AbMenu.bildir(metin)
               AbMenu.baglam(el, x, y) → h · AbMenu.topla(h) → { bas, bolumler } (sınama) · yüklenince document «abmenu-hazir».
   Yerleşik sağlayıcılar (modülü yoksa satırı çıkmaz): seçim · formül / terim (AbTerim) · bağ / açılır · şekil · blok ([data-abctx]) ·
     öğe (düğme, sekme, başlık) · yüzen pencere (AbYuzen / AbPencere) · sayfa (ara, içindekiler, geri, tam ekran, tema, kalem, notlarım).

   AbEtiket — «simgenin yanındaki yazı ilk başta görünmez»:
     .ab-s (simge düğmesi) içindeki .ab-et görsel olarak gizlidir (erişilebilir ad korunur); seçili / etkin öğede
     (.ab-s[aria-selected=true], .ab-s.ab-acik) yazı görünür. Görünür yazısı olmayan her etkileşimli öğede (button, a, summary,
     [role=button|tab]) ipucu balonu: data-et → aria-label → title (title çalışırken data-et'e taşınır; çift ipucu olmaz).
     Masada 300 ms imleç bekleyişi, klavye odağı (:focus-visible) ya da havada gezen kalemle görünür. Dokunuşta ipucu yok: dokunuş
     doğrudan çalıştırır; basılı tutunca açılan sayfanın başlığı o düğmenin adıdır.

   Ctrl + tık'ın dokunmatik karşılığı: basılı tut sayfasının ilk satırı «Pencerede aç» + İKİ PARMAKLA DOKUNUŞ (iki parmak ≤ 120 ms arayla
     iner, ≤ 320 ms'de kalkar, 10 px'ten az oynar) = hedefi doğrudan pencerede aç (AbCtrl.ac). Kalem çizim yüzeyi açıkken ve
     kendi hareketini yöneten yüzeylerde (touch-action: none) devre dışı.
   Ayarlar (localStorage): ab:menu ('0' = sitenin menüsü kapalı), ab:basili-ms (250–1500), ab:ikiparmak ('0' = kapalı),
     ab:etiket ('0' = ipucu balonu kapalı). Hareket: prefers-reduced-motion, html[data-hareket=az], ab:hareket = 'az'. */
(function () {
  'use strict';
  if (window.AbMenu) return;
  const d = document, H = d.documentElement, SURUM = '8b';
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  // Tam ekran kabuğu (ortak/kabuk.js): kabuk çerçevesi («abkabuk») sayfanın ASIL belgesidir (kabuk açıkken üst belgenin gövdesi görünmez) → arayüz burada kurulur.
  // UST = tarayıcının gerçek üst belgesi · ANA = arayüzün sahibi belge (üst belge ya da kabuk çerçevesi) · asilW() = iç çerçevenin isteklerini devrettiği pencere
  // (kabuk açıksa kabuk çerçevesi, değilse üst belge; çağrı anında bakılır).
  let KABUKTA = false; try { KABUKTA = !UST && window.name === 'abkabuk' && window.parent === window.top; } catch (e) { KABUKTA = false; }
  const ANA = UST || KABUKTA;
  const asilW = () => { if (ANA) return window; const T = window.top; try { if (T.document.documentElement.classList.contains('ab-kabuk-acik')) { const k = T.frames.abkabuk; if (k && k !== window && k.document) return k; } } catch (e) { /* başka köken */ } return T; };
  const BETIK = d.currentScript;
  const KOK = new URL('..', BETIK && BETIK.src ? BETIK.src : location.href).href;
  const EKAD = 'kay' + 'det';            // sözleşmedeki tanıtma adı (kaynak metinde bölünmüş yazılır)
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const tek = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const kisalt = (s, n) => { s = tek(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const simdi = () => performance.now();
  const azHareket = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az' || oku('ab:hareket') === 'az';
  const MAC = /Mac|iPhone|iPad|iPod/.test(navigator.platform || '');
  const DOKUNUR = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
  const ustW = () => { try { return asilW(); } catch (e) { return window; } };
  const tepeAl = (ad) => { try { const w = window.top; if (w[ad]) return w[ad]; } catch (e) { /* başka köken */ } return window[ad] || null; }; // gerçek üst belgenin işi (tam ekran)
  const ustAl = (ad) => { try { const w = ustW(); if (w[ad]) return w[ad]; } catch (e) { /* başka köken */ } return window[ad] || null; };
  const YAZI = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]';
  const yaziAlani = (el) => !!(el && el.closest && el.closest(YAZI));
  const FORMUL = '.katex-display, .katex, mjx-container, .MathJax_Display, .formul-kap, [data-tex], math';
  // sitenin ortak kabuk yüzeyleri: kendi hareketleri var (sürükle, taşı) → basılı tut / iki parmak onlara karışmaz
  const KABUK = '.abm, .abe, .ab-balon, .ab-tut, .ab-ust, .ab-kulak, .ab-boy, .ab-menu, .ab-cip, .abi-ui, .abi-yuzey, .abp-bas, .abp-t, .abv-ui, .ab-ic, .kg-hud, .t9klavye-menu, .t9klavye-perde';
  // React Akademi kökü: orada t9klavye kendi sağ tık / basılı tut menüsünü yönetir (tur9-klavye.ts «html.t9klavye» sınıfını sagTikKur() ile birlikte koyar)
  const reactKok = () => window.__t9sagtik === true || H.classList.contains('t9klavye') || H.getAttribute('data-ab-kalem') === 'uygulama' || !!window.__akKomutTus || !!d.querySelector('meta[name="atmosfer-akademisi"][content="tek-kok"]');   // kisim.js ile aynı tanım
  const menuKapali = () => oku('ab:menu') === '0';
  // kalem «açık» = kipli oturum ya da süren çizgi; kalem-yalnız oturum (html.abi-oto / kalem-oto / t9kalem-oto: parmak ve fare serbest) açık sayılmaz
  const kalemAcik = () => {
    const c = H.classList;
    if (c.contains('abi-kement')) return true;   // kement kipi
    if (c.contains('abi-ciziyor') || c.contains('kalem-ciziyor') || c.contains('t9kalem-ciziyor')) return true;
    if (c.contains('abi-kalemde') || c.contains('kalem-acik') || c.contains('t9kalem-tahta')) return true;
    if (c.contains('t9kalem-acik')) return !c.contains('t9kalem-oto');
    return !!d.querySelector('.abi-yuzey, .t9kalem-ortu');
  };
  const titret = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* yok */ } };
  function koyuMu() {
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

  // ---------- simgeler (24 × 24, çizgi) ----------
  const IK = {
    ara: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/>',
    pencere: '<rect x="3.5" y="7.5" width="13" height="13" rx="2.2"/><path d="M10 3.5h10.5V14"/>',
    ac: 'M5 12h13M12 6l6 6-6 6',
    sekme: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
    kopya: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    vurgu: 'M4 20h6M13.5 5.5l5 5L10 19H5v-5z',
    not: 'M5 4h14v11l-5 5H5zM14 20v-5h5',
    kart: '<rect x="3.5" y="5" width="17" height="14" rx="2.2"/><path d="M7.5 10h9M7.5 14h5"/>',
    ilgili: '<circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="6" r="2.3"/><circle cx="18" cy="18" r="2.3"/><path d="M8 11l8-4M8 13l8 4"/>',
    kars: 'M12 3v18M5 7h4M5 12h4M5 17h4M15 7h4M15 12h4M15 17h4',
    buyut: 'M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7',
    tex: 'M8 5l-5 7 5 7M16 5l5 7-5 7',
    kalem: 'M4 20l1-5L16.5 3.5a2.1 2.1 0 0 1 3 3L8 18z',
    goz: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    yildiz: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z',
    one: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
    gizle: 'M6 7l5 5-5 5M13 7l5 5-5 5',
    sifir: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5',
    x: 'M6 6l12 12M18 6 6 18',
    liste: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    geri: 'M15 5l-7 7 7 7',
    tam: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    ay: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
    gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    isaret: 'M6 3.5h12a1 1 0 0 1 1 1v15l-7-4-7 4v-15a1 1 0 0 1 1-1z',
    calistir: 'M7 5l11 7-11 7z',
    daha: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    bag: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    soru: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.6 2.3c-.8.5-1.2 1-1.2 1.9M12 16.6h.01"/>',
    formul: 'M18 5H7l5.5 7L7 19h11',
    kavram: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    sekil: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.2"/><path d="M3.5 16l5-5 4 4 3-3 5 5"/><circle cx="9" cy="9" r="1.4"/>',
    metin: 'M5 6h14M5 11h14M5 16h9',
    blok: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M8 9h8M8 13h8M8 17h4"/>',
    sayfa: 'M6 3.5h8l4 4v13H6zM14 3.5v4h4',
    bilgi: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6h.01"/>',
    akici: 'M4 7c3-3 5 3 8 0s5-3 8 0M4 12c3-3 5 3 8 0s5-3 8 0M4 17c3-3 5 3 8 0s5-3 8 0',
  };
  const svg = (s) => (!s ? '' : /^\s*<svg/i.test(s) ? s : `<svg viewBox="0 0 24 24" aria-hidden="true">${/^\s*</.test(s) ? s : `<path d="${String(s).replace(/"/g, '')}"/>`}</svg>`);

  // ---------- stil ----------
  const CSS = `
.ab-s .ab-et{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.ab-s[aria-selected=true] .ab-et,.ab-s.ab-acik .ab-et{position:static!important;width:auto;height:auto;clip-path:none}
html.abm-dok :is(a[href],img,button,summary,[role=button],[role=tab],figure,canvas,.katex,mjx-container,[data-terim],[data-ck],[data-git],h1,h2,h3,h4,h5,h6){-webkit-touch-callout:none}
[data-abm-tut]{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
.abm{position:fixed;left:0;top:0;width:0;height:0;z-index:2147483600;font:500 15px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:0;text-align:left;text-transform:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.abm[hidden]{display:none!important}
.abm-pn{position:fixed;left:0;top:0;box-sizing:border-box;min-width:236px;max-width:min(340px,calc(100vw - 16px));max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;margin:0;padding:6px;border-radius:12px;background:#fff;color:#111827;border:1px solid #e2e7ee;box-shadow:0 10px 32px rgba(15,23,42,.18),0 2px 6px rgba(15,23,42,.08);outline:none;pointer-events:auto;scrollbar-width:thin;animation:abmGir .12s ease-out}
@keyframes abmGir{from{opacity:0;transform:translateY(-4px) scale(.985)}to{opacity:1;transform:none}}
@keyframes abmAlt{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
.abm-bas{display:flex;align-items:flex-start;gap:10px;padding:7px 10px 8px}
.abm-bas>svg{flex:none;width:18px;height:18px;margin-top:1px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;color:#1d4ed8}
.abm-basy{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}
.abm-tur{font-size:12.5px;font-weight:600;line-height:1.25;color:#5b6472}
.abm-ad{font-size:15px;font-weight:650;line-height:1.3;color:#111827;overflow-wrap:anywhere}
.abm-gorev{font-size:13.5px;font-weight:400;line-height:1.35;color:#4b5563;overflow-wrap:anywhere}
.abm-ay{height:1px;margin:5px 8px;background:#e2e7ee}
.abm-o{display:flex;align-items:center;gap:10px;box-sizing:border-box;width:100%;min-height:36px;margin:0;padding:6px 10px;border:0;border-radius:8px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.abm-o>svg{flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;color:#4b5563}
.abm-bos{flex:none;width:18px}
.abm-y{flex:1 1 auto;min-width:0;overflow-wrap:anywhere}
.abm-o kbd{flex:none;margin-left:14px;padding:0;border:0;background:none;box-shadow:none;font:500 12.5px/1 system-ui,-apple-system,"Segoe UI",sans-serif;color:#5b6472;white-space:nowrap}
.abm-ok{flex:none;margin-left:8px;color:#5b6472;font-size:17px;line-height:1}
.abm-tik{flex:none;margin-left:10px;color:#0a84ff;font-weight:700;line-height:1}
.abm-o.abm-on,.abm-o:focus-visible{background:#eff4ff;color:#1d4ed8;outline:none}
.abm-o.abm-on>svg,.abm-o.abm-on kbd,.abm-o.abm-on .abm-ok{color:inherit}
.abm-o:focus-visible{box-shadow:inset 0 0 0 2px #1d4ed8}
.abm-o[aria-disabled=true]{opacity:.55;cursor:default}
.abm-gr{padding:8px 10px 3px;font-size:12px;font-weight:700;color:#5b6472}
.abm-ip{padding:6px 10px 4px;font-size:12.5px;font-weight:400;line-height:1.35;color:#5b6472}
.abm-x{flex:none;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:-6px -6px 0 0;padding:0;border:0;border-radius:10px;background:none;color:#4b5563;cursor:pointer;-webkit-tap-highlight-color:transparent}
.abm-x svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.abm-sayfa .abm-pn{left:0;right:0;bottom:0;top:auto;width:auto;min-width:0;max-width:560px;margin:0 auto;max-height:78vh;max-height:78dvh;padding:8px 8px calc(10px + env(safe-area-inset-bottom,0px));border-radius:16px 16px 0 0;border-bottom:0;font-size:16px;box-shadow:0 -10px 40px rgba(15,23,42,.26),0 0 0 1px rgba(15,23,42,.06);animation:abmAlt .18s ease-out}
.abm-sayfa .abm-bas{padding:8px 10px 10px 12px}
.abm-sayfa .abm-ad{font-size:16px}
.abm-sayfa .abm-o{min-height:48px;padding:8px 12px;gap:14px}
.abm-sayfa .abm-o:active{background:#eff4ff;color:#1d4ed8}
.abm-koyu .abm-pn{background:#161b22;color:#e6edf3;border-color:#30363d;box-shadow:0 12px 36px rgba(0,0,0,.55)}
.abm-koyu .abm-ad{color:#e6edf3}
.abm-koyu :is(.abm-tur,.abm-gorev,.abm-o kbd,.abm-o>svg,.abm-ok,.abm-gr,.abm-ip,.abm-x){color:#9da7b3}
.abm-koyu .abm-bas>svg{color:#79b8ff}
.abm-koyu .abm-ay{background:#30363d}
.abm-koyu .abm-o.abm-on,.abm-koyu .abm-o:focus-visible,.abm-koyu.abm-sayfa .abm-o:active{background:#1f2a3a;color:#a5d0ff}
.abm-koyu .abm-o.abm-on>svg,.abm-koyu .abm-o.abm-on kbd,.abm-koyu .abm-o.abm-on .abm-ok{color:inherit}
.abm-az .abm-pn{animation:none}
.abe{position:fixed;left:0;top:0;z-index:2147483640;box-sizing:border-box;max-width:min(280px,calc(100vw - 12px));margin:0;padding:5px 9px;border-radius:8px;background:#111827;color:#fff;font:500 13px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:0;text-align:left;text-transform:none;white-space:normal;overflow-wrap:anywhere;box-shadow:0 6px 18px rgba(15,23,42,.28);pointer-events:none;opacity:0;transition:opacity .12s}
.abe[hidden]{display:none!important}
.abe.abe-gor{opacity:1}
.abe.abe-koyu{background:#e6edf3;color:#0d1117;box-shadow:0 6px 18px rgba(0,0,0,.5)}
.abe.abe-az{transition:none}
.abm-bildir{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483630;box-sizing:border-box;max-width:calc(100vw - 24px);padding:8px 14px;border-radius:10px;background:rgba(17,24,39,.94);color:#fff;font:500 14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);pointer-events:none}
.abm-bildir[hidden]{display:none!important}
[data-abm-gz]{filter:blur(7px);opacity:.55;cursor:pointer;-webkit-user-select:none;user-select:none;transition:filter .18s,opacity .18s}
.abm-sina{outline:2px dashed rgba(29,95,214,.5);outline-offset:4px;border-radius:6px}
@media (prefers-reduced-motion:reduce){.abm-pn{animation:none}.abe,[data-abm-gz]{transition:none}}
@media print{.abm,.abe,.abm-bildir{display:none!important}[data-abm-gz]{filter:none;opacity:1}}`;
  function stil() { if (d.getElementById('abm-stil')) return; const s = d.createElement('style'); s.id = 'abm-stil'; s.textContent = CSS; (d.head || H).appendChild(s); }
  stil();
  const evSahibi = () => { const f = d.fullscreenElement || d.webkitFullscreenElement; return f && f !== H && f !== d.body && !/^(IFRAME|CANVAS|VIDEO|IMG)$/.test(f.tagName) ? f : (d.body || H); };

  // ---------- bildirim (kısa durum yazısı) + pano ----------
  let bildirEl = null, bildirZ = 0;
  function bildir(metin) {
    stil();
    if (!bildirEl) { bildirEl = d.createElement('div'); bildirEl.className = 'abm-bildir'; bildirEl.setAttribute('role', 'status'); bildirEl.setAttribute('aria-live', 'polite'); }
    const ev = evSahibi(); if (bildirEl.parentNode !== ev) ev.appendChild(bildirEl);
    bildirEl.textContent = metin; bildirEl.hidden = false;
    clearTimeout(bildirZ); bildirZ = setTimeout(() => { if (bildirEl) bildirEl.hidden = true; }, 2200);
  }
  function kopyala(metin, ne) {
    const tamam = () => bildir(ne || 'Kopyalandı');
    const eski = () => { try { const t = d.createElement('textarea'); t.value = metin; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0'; (d.body || H).appendChild(t); t.select(); const ok = d.execCommand('copy'); t.remove(); if (ok) tamam(); else bildir('Kopyalanamadı'); } catch (e) { bildir('Kopyalanamadı'); } };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(metin).then(tamam, eski); return; } } catch (e) { /* eski yol */ }
    eski();
  }
  const temizUrl = (u) => { try { const x = new URL(u, location.href); x.searchParams.delete('gomulu'); x.searchParams.delete('pn'); return x.href; } catch (e) { return String(u); } };

  // =====================================================================================================================
  // GÖSTERİCİ — menüyü bu belgede çizer (iframe'den gelen istek üst belgenin göstericisine verilir)
  // =====================================================================================================================
  let kok = null, ACIK = null;
  const ENCOK = 9;
  function altCoz(alt) { if (!Array.isArray(alt) || !alt.length) return []; return Array.isArray(alt[0]) ? alt.filter((L) => Array.isArray(L) && L.length) : [alt]; }
  function sinirla(B) { // en çok ~9 satır; fazlası «Daha çok ›» altında (bölümler korunur)
    const say = B.reduce((n, L) => n + L.length, 0);
    if (say <= ENCOK) return B;
    const ust = [], kalan = []; let n = 0;
    for (const L of B) {
      if (kalan.length) { kalan.push(L); continue; }
      if (n + L.length <= ENCOK - 1) { ust.push(L); n += L.length; continue; }
      const sig = ENCOK - 1 - n;
      if (sig > 0) ust.push(L.slice(0, sig));
      kalan.push(L.slice(Math.max(0, sig))); n = ENCOK;
    }
    ust.push([{ id: '__daha', ad: 'Daha çok', simge: IK.daha, alt: kalan }]);
    return ust;
  }
  function panelDoldur(p, bolumler, bas, geriAd) {
    const A = ACIK, el = p.el; el.textContent = ''; p.S = []; p.aktif = -1;
    if (bas && (bas.ad || bas.tur)) {
      const hb = d.createElement('div'); hb.className = 'abm-bas';
      hb.innerHTML = svg(bas.simge || IK.bilgi) + '<span class="abm-basy"><span class="abm-tur"></span><span class="abm-ad"></span></span>';
      hb.querySelector('.abm-tur').textContent = bas.tur || ''; hb.querySelector('.abm-ad').textContent = kisalt(bas.ad || '', 120);
      if (!bas.tur) hb.querySelector('.abm-tur').remove(); if (!bas.ad) hb.querySelector('.abm-ad').remove();
      if (bas.gorev) { const g = d.createElement('span'); g.className = 'abm-gorev'; g.textContent = kisalt(bas.gorev, 160); hb.querySelector('.abm-basy').appendChild(g); }
      if (A.sayfa) { const x = d.createElement('button'); x.type = 'button'; x.className = 'abm-x'; x.setAttribute('aria-label', 'Kapat'); x.innerHTML = svg(IK.x); hb.appendChild(x); }
      el.appendChild(hb);
      el.setAttribute('aria-label', tek([bas.tur, bas.ad].filter(Boolean).join(' · ')) || 'Menü');
    } else el.setAttribute('aria-label', geriAd || 'Menü');
    const ayrac = () => { const a = d.createElement('div'); a.className = 'abm-ay'; a.setAttribute('role', 'separator'); el.appendChild(a); };
    const satir = (o) => {
      if (o.etiket || o.ipucu) { const g = d.createElement('div'); g.className = o.etiket ? 'abm-gr' : 'abm-ip'; g.setAttribute('role', 'presentation'); g.textContent = o.ad; el.appendChild(g); return; }
      const b = d.createElement('button'); b.type = 'button'; b.className = 'abm-o'; b.tabIndex = -1; b.setAttribute('role', 'menuitem');
      if (o.id) b.dataset.id = o.id;
      b.innerHTML = (o.simge ? svg(o.simge) : '<span class="abm-bos"></span>') + '<span class="abm-y"></span>' + (o.tus && !A.sayfa ? '<kbd></kbd>' : '') + (o.alt ? '<span class="abm-ok" aria-hidden="true">›</span>' : '');
      b.querySelector('.abm-y').textContent = o.ad; if (o.tus && !A.sayfa) b.querySelector('kbd').textContent = o.tus;
      if (o.alt) { b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); }
      if (o.kapali) b.setAttribute('aria-disabled', 'true');
      if (o.__etkin) { b.setAttribute('role', 'menuitemcheckbox'); b.setAttribute('aria-checked', 'true'); b.querySelector('.abm-y').insertAdjacentHTML('afterend', '<span class="abm-tik" aria-hidden="true">✓</span>'); }   // yalnız «yalniz» öğelerinde (etkin)
      const s = { el: b, oge: o, pn: p }; b.__abm = s; p.S.push(s); el.appendChild(b);
    };
    if (geriAd != null) { satir({ id: '__geri', ad: geriAd || 'Geri', simge: IK.geri, geri: true }); if (bolumler.length) ayrac(); }
    else if (bas && (bas.ad || bas.tur) && bolumler.length) ayrac();
    bolumler.forEach((L, i) => { if (i) ayrac(); L.forEach(satir); });
  }
  function yerlestir(p, x, y) {
    const el = p.el, W = H.clientWidth || innerWidth, Y = innerHeight, w = el.offsetWidth, h = el.offsetHeight;
    let L = x + 2, T = y + 2;
    if (L + w > W - 8) L = x - w - 2 >= 8 ? x - w - 2 : W - w - 8;
    if (T + h > Y - 8) T = y - h - 2 >= 8 ? y - h - 2 : Y - h - 8;
    el.style.left = Math.round(Math.max(8, L)) + 'px'; el.style.top = Math.round(Math.max(8, T)) + 'px';
  }
  function altYerlestir(p) {
    const r = p.ust.el.getBoundingClientRect(), pr = p.ust.pn.el.getBoundingClientRect(), el = p.el, W = H.clientWidth || innerWidth, Y = innerHeight, w = el.offsetWidth, h = el.offsetHeight;
    let L = pr.right - 4; if (L + w > W - 8) L = pr.left - w + 4; if (L < 8) L = Math.max(8, W - w - 8);
    let T = r.top - 7; if (T + h > Y - 8) T = Y - h - 8;
    el.style.left = Math.round(L) + 'px'; el.style.top = Math.round(Math.max(8, T)) + 'px';
  }
  function panelYeni(ust) {
    const el = d.createElement('div'); el.className = 'abm-pn'; el.setAttribute('role', 'menu'); el.tabIndex = -1;
    const p = { el, S: [], aktif: -1, ust: ust || null }; ACIK.P.push(p); kok.appendChild(el); return p;
  }
  function aktifYap(p, i, gor) {
    p.S.forEach((s, j) => s.el.classList.toggle('abm-on', j === i)); p.aktif = i;
    const s = p.S[i]; if (!s) return;
    if (ACIK.gercekOdak) { try { s.el.focus({ preventScroll: true }); } catch (e) { /* yok */ } }
    if (gor) { try { s.el.scrollIntoView({ block: 'nearest' }); } catch (e) { /* yok */ } }
  }
  const secilir = (s) => s && !s.oge.kapali;
  function ilerle(p, yon, bas) {
    const n = p.S.length; if (!n) return;
    let i = bas != null ? bas : p.aktif;
    for (let k = 0; k < n; k++) { i = (i + yon + n) % n; if (secilir(p.S[i])) { aktifYap(p, i, true); return; } }
  }
  function altKapat(p) { // p'den derindeki panelleri kapat
    const A = ACIK; if (!A) return; const k = A.P.indexOf(p);
    while (A.P.length > k + 1) { const q = A.P.pop(); q.el.remove(); if (q.ust) q.ust.el.setAttribute('aria-expanded', 'false'); }
    if (A.odakPn > k) A.odakPn = k;
  }
  function altAc(s, klavye) {
    const A = ACIK; if (!A || !s.oge.alt) return;
    let alt = s.oge.alt;
    if (typeof alt === 'function') { try { alt = alt(); } catch (e) { alt = []; } }
    const bekle = alt && typeof alt.then === 'function';
    const BOS = [[{ ad: 'Bulunamadı', kapali: true }]], YUK = [[{ ad: 'Yükleniyor…', kapali: true }]];
    const hazir = (L) => { const B = altCoz(L); return B.length ? B : BOS; };
    let p;
    if (A.sayfa) { // dokunmatik sayfa: aynı panel, içerik değişir («‹ ad» ile geri)
      p = A.P[0]; A.yigin.push({ B: p.B, bas: p.bas, geriAd: p.geriAd });
      p.B = bekle ? YUK : hazir(alt); p.bas = null; p.geriAd = s.oge.ad;
      panelDoldur(p, p.B, null, p.geriAd); p.el.scrollTop = 0;
    } else {
      altKapat(s.pn);
      p = panelYeni(s); p.B = bekle ? YUK : hazir(alt);
      panelDoldur(p, p.B, null, null); p.el.setAttribute('aria-label', s.oge.ad);
      s.el.setAttribute('aria-expanded', 'true'); altYerlestir(p);
      if (klavye) { A.odakPn = A.P.indexOf(p); ilerle(p, 1, -1); }
    }
    if (bekle) alt.then((L) => L, () => []).then((L) => {
      if (ACIK !== A || !p.el.isConnected || (A.sayfa ? p.geriAd !== s.oge.ad : p.ust !== s)) return;
      p.B = hazir(L);
      if (A.sayfa) panelDoldur(p, p.B, null, p.geriAd); else { panelDoldur(p, p.B, null, null); p.el.setAttribute('aria-label', s.oge.ad); altYerlestir(p); if (klavye) ilerle(p, 1, -1); }
    });
  }
  function geriGit() { // sayfada bir düzey geri
    const A = ACIK; if (!A || !A.yigin.length) return false;
    const y = A.yigin.pop(), p = A.P[0]; p.B = y.B; p.bas = y.bas; p.geriAd = y.geriAd;
    panelDoldur(p, p.B, p.bas, p.geriAd); return true;
  }
  function sec(s, klavye) {
    const A = ACIK; if (!A || !s || s.oge.kapali) return;
    const o = s.oge;
    if (o.geri) { geriGit(); return; }
    if (o.alt) { const k = A.P.indexOf(s.pn); if (!A.sayfa && A.P[k + 1] && A.P[k + 1].ust === s) { if (klavye) { A.odakPn = k + 1; ilerle(A.P[k + 1], 1, -1); } return; } altAc(s, klavye); return; }
    G.kapat('sec');
    if (typeof o.calistir === 'function') { try { o.calistir(); } catch (e) { try { console.warn('[AbMenu] satır çalışmadı:', o.id || o.ad, e); } catch (x) { /* yok */ } } }
  }
  function kokKur() {
    kok = d.createElement('div'); kok.className = 'abm abi-ui abm-ui'; kok.hidden = true;
    kok.setAttribute('data-abmenu', 'yok'); kok.setAttribute('data-t9menu', 'yok'); kok.setAttribute('data-t5-yok', '');
    kok.addEventListener('mousedown', (e) => e.preventDefault()); // odak ve seçim sayfada kalır
    kok.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });
    kok.addEventListener('click', (e) => {
      const x = e.target.closest('.abm-x'); if (x) { e.preventDefault(); e.stopPropagation(); G.kapat('x'); return; }
      const b = e.target.closest('.abm-o'); if (!b || !b.__abm) return;
      e.preventDefault(); e.stopPropagation(); sec(b.__abm, false);
    });
    kok.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || !ACIK) return;
      const b = e.target.closest && e.target.closest('.abm-o'); if (!b || !b.__abm) return;
      const s = b.__abm, p = s.pn, i = p.S.indexOf(s), A = ACIK;
      if (p.aktif === i) return;
      aktifYap(p, i, false); A.odakPn = A.P.indexOf(p);
      clearTimeout(A.hz);
      A.hz = setTimeout(() => {
        if (ACIK !== A || p.aktif !== i || !p.el.isConnected) return;
        const k = A.P.indexOf(p);
        if (s.oge.alt && !s.oge.kapali) { if (!(A.P[k + 1] && A.P[k + 1].ust === s)) altAc(s, false); } else altKapat(p);
      }, s.oge.alt ? 150 : 260);
    });
  }
  const G = {
    goster(M, x, y, o) {
      o = o || {}; G.kapat('yeni'); stil();
      if (!kok) kokKur();
      const ev = evSahibi(); if (kok.parentNode !== ev) ev.appendChild(kok);
      kok.textContent = ''; kok.hidden = false;
      kok.classList.toggle('abm-sayfa', !!o.dokunma); kok.classList.toggle('abm-koyu', koyuMu()); kok.classList.toggle('abm-az', azHareket());
      const A = ACIK = { o, sayfa: !!o.dokunma, P: [], yigin: [], odakPn: 0, t0: simdi(), hz: 0, gercekOdak: !!o.gercekOdak, onceki: o.gercekOdak ? d.activeElement : null };
      const p = panelYeni(null); p.B = sinirla(M.bolumler || []); p.bas = M.bas || null; p.geriAd = null;
      panelDoldur(p, p.B, p.bas, null);
      if (!A.sayfa) yerlestir(p, x, y);
      if (o.klavye) ilerle(p, 1, -1);
      if (ET) etBirak();
      try { d.dispatchEvent(new CustomEvent('abmenu', { detail: { tur: 'ac' } })); } catch (e) { /* yok */ }
      return true;
    },
    kapat(neden) {
      const A = ACIK; if (!A) return false; ACIK = null; clearTimeout(A.hz);
      const icte = kok.contains(d.activeElement);
      kok.hidden = true; kok.textContent = '';
      if (A.gercekOdak && (icte || neden === 'esc' || neden === 'sec') && A.onceki && A.onceki.isConnected) { try { A.onceki.focus({ preventScroll: true }); } catch (e) { /* yok */ } }
      if (A.o.kapaninca) { try { A.o.kapaninca(neden); } catch (e) { /* yok */ } }
      try { d.dispatchEvent(new CustomEvent('abmenu', { detail: { tur: 'kapat', neden: neden || '' } })); } catch (e) { /* yok */ }
      return true;
    },
    acik: () => !!ACIK,
    acilis: () => (ACIK ? ACIK.t0 : 0),
    icinde: (n) => !!(kok && n && kok.contains(n)),
    tus(e) {
      const A = ACIK; if (!A) return false;
      const k = e.key;
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      const p = A.P[Math.min(A.odakPn, A.P.length - 1)] || A.P[0];
      const ye = () => { e.preventDefault(); e.stopImmediatePropagation(); return true; };
      if (k === 'ArrowDown') { ilerle(p, 1); return ye(); }
      if (k === 'ArrowUp') { ilerle(p, -1, p.aktif < 0 ? 0 : p.aktif); return ye(); }
      if (k === 'Home') { ilerle(p, 1, -1); return ye(); }
      if (k === 'End') { ilerle(p, -1, 0); return ye(); }
      if (k === 'Enter' || k === ' ') { if (p.S[p.aktif]) sec(p.S[p.aktif], true); return ye(); }
      if (k === 'ArrowRight') { const s = p.S[p.aktif]; if (s && s.oge.alt && !s.oge.kapali) sec(s, true); return ye(); }
      if (k === 'ArrowLeft' || k === 'Escape') {
        if (A.sayfa ? geriGit() : A.P.length > 1 && A.odakPn > 0) { if (!A.sayfa) { const u = p.ust; altKapat(u.pn); A.odakPn = A.P.indexOf(u.pn); aktifYap(u.pn, u.pn.S.indexOf(u), true); } return ye(); }
        if (k === 'Escape') { G.kapat('esc'); return ye(); }
        return ye();
      }
      if (k === 'Tab') { G.kapat('tab'); return false; }
      if (k.length === 1) return ye(); // menü açıkken harfler sayfanın kısayollarına gitmez
      return false;
    },
    // parmak kalkmadan satır seçme: (x, y) bu belgenin görünüm koordinatı
    nokta(x, y) {
      const A = ACIK; if (!A) return false;
      const b = d.elementFromPoint(x, y), r = b && b.closest ? b.closest('.abm-o') : null, s = r && kok.contains(r) ? r.__abm : null;
      A.P.forEach((p) => { if (!s || s.pn !== p) { if (p.aktif >= 0) aktifYap(p, -1, false); } });
      if (s && secilir(s)) { const i = s.pn.S.indexOf(s); if (s.pn.aktif !== i) aktifYap(s.pn, i, false); return true; }
      return false;
    },
    birak(x, y) {
      const A = ACIK; if (!A) return false;
      const b = d.elementFromPoint(x, y), r = b && b.closest ? b.closest('.abm-o') : null, s = r && kok.contains(r) ? r.__abm : null;
      A.P.forEach((p) => { if (p.aktif >= 0) aktifYap(p, -1, false); });
      if (s && secilir(s)) { sec(s, false); return true; }
      return false;
    },
    durum: () => (ACIK ? { sayfa: ACIK.sayfa, panel: ACIK.P.length, yigin: ACIK.yigin.length, satir: ACIK.P.map((p) => p.S.map((s) => s.oge.ad)), bas: ACIK.P[0].bas || null } : null),
  };

  // hangi gösterici: üst belge (aynı köken, aynı sürüm) — yoksa bu belge
  function gostericiSec() {
    if (ANA) return G;
    try {
      const T = asilW(), M = T.AbMenu, fe = T.document.fullscreenElement;
      if (M && M.__g && M.surum === SURUM && !(fe && fe.tagName === 'IFRAME')) return M.__g;
    } catch (e) { /* başka köken */ }
    return G;
  }
  function otele() { // bu belgenin (0, 0) noktası asıl belgede (üst belge ya da kabuk çerçevesi) nerede (+ ölçek)
    let x = 0, y = 0, k = 1, w = window;
    try {
      const A = asilW();
      while (w !== A && w !== w.top && w.frameElement) {
        const f = w.frameElement, r = f.getBoundingClientRect(), s = f.offsetWidth ? r.width / f.offsetWidth : 1;
        x = r.left + (f.clientLeft + x) * s; y = r.top + (f.clientTop + y) * s; k *= s; w = w.parent;
      }
    } catch (e) { /* başka köken */ }
    return { x, y, k };
  }
  let UZAK = null; // bu belgenin isteğiyle üst belgede açık duran menünün göstericisi
  const aktifG = () => (G.acik() ? G : UZAK && UZAK.acik() ? UZAK : null);
  const herhangiAcik = () => { if (G.acik() || (UZAK && UZAK.acik())) return true; if (!ANA) { try { const M = asilW().AbMenu; return !!(M && M.__g && M.__g.acik()); } catch (e) { return false; } } return false; };
  function hepsiniKapat(neden) { let v = G.kapat(neden); if (UZAK) { try { v = UZAK.kapat(neden) || v; } catch (e) { /* yok */ } UZAK = null; } if (!ANA) { try { const M = asilW().AbMenu; if (M && M.__g && M.__g.acik()) v = M.__g.kapat(neden) || v; } catch (e) { /* yok */ } } return v; }

  // =====================================================================================================================
  // BAĞLAM + SAĞLAYICILAR
  // =====================================================================================================================
  const SAGLAYICI = [];
  function ekle(ad, fn, o) {
    if (!ad || typeof fn !== 'function') return () => {};
    const i = SAGLAYICI.findIndex((s) => s.ad === ad), yeni = { ad, fn, oncelik: o && typeof o.oncelik === 'number' ? o.oncelik : 50 };
    if (i >= 0) SAGLAYICI[i] = yeni; else SAGLAYICI.push(yeni);
    return () => { const j = SAGLAYICI.indexOf(yeni); if (j >= 0) SAGLAYICI.splice(j, 1); };
  }
  const adAl = (el) => kisalt((el.getAttribute && (el.getAttribute('data-et') || el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('alt'))) || el.innerText || el.textContent || '', 72);
  function formulBul(el) { let f = el.closest ? el.closest(FORMUL) : null; while (f && f.parentElement && f.parentElement.closest(FORMUL)) f = f.parentElement.closest(FORMUL); return f; }
  function sekilBul(el) {
    let s = el.closest ? el.closest('figure, .sekil-kap, img, canvas, video, picture, svg') : null; if (!s) return null;
    const t = s.tagName.toLowerCase();
    if (t === 'svg') { while (s.parentElement && s.parentElement.closest('svg')) s = s.parentElement.closest('svg'); }
    if (t === 'svg' || t === 'img') { const r = s.getBoundingClientRect(); if (r.width <= 40 && r.height <= 40) return null; }
    if (t !== 'figure' && s.closest('button, a[href], [role=button], [role=tab], summary, label')) return null; // simge: düğmenin kendisi
    if (s.closest(FORMUL)) return null;
    const dg = el.closest('button, a[href], [role=button], [role=tab], [role=menuitem], summary, label, input, select'); // şeklin içindeki denetim (sekme, düğme): onun menüsü
    if (dg && s.contains(dg)) return null;
    return s.closest('figure, .sekil-kap') || s;
  }
  function texAl(f) {
    try {
      const a = f.querySelector('annotation[encoding="application/x-tex"]'); if (a && a.textContent.trim()) return a.textContent.trim();
      const q = f.hasAttribute('data-tex') ? f : f.querySelector('[data-tex]'); if (q && q.getAttribute('data-tex')) return q.getAttribute('data-tex');
      const MJ = window.MathJax; if (MJ && MJ.startup && MJ.startup.document && MJ.startup.document.getMathItemsWithin) { const L = MJ.startup.document.getMathItemsWithin(f); if (L && L[0] && L[0].math) return String(L[0].math); }
    } catch (e) { /* yok */ }
    return '';
  }
  function pencereBul(el) { // hedef bir yüzen pencerenin içinde mi (bu belgede ya da bu belge o pencerenin iframe'i)
    const Y = window.AbYuzen;
    try { if (Y && Y.bul) { const r = Y.bul(el); if (r && r.el) return { el: r.el, tur: r.tur || '', w: window }; } } catch (e) { /* yok */ }
    const p = el.closest ? el.closest('.abp, .ab-pencere') : null; if (p) return { el: p, tur: p.classList.contains('abp') ? 'abp' : 'ara', w: window };
    try { let w = window; while (w !== w.parent && w.frameElement) { const q = w.frameElement.closest('.abp, .ab-pencere'); if (q) return { el: q, tur: q.classList.contains('abp') ? 'abp' : 'ara', w: w.parent }; w = w.parent; } } catch (e) { /* başka köken */ }
    return null;
  }
  function secimAl(x, y, klavye) {
    let s = null; try { s = window.getSelection(); } catch (e) { s = null; }
    if (!s || s.isCollapsed || !s.rangeCount) return null;
    const t = tek(s.toString()); if (!t) return null;
    let r = null; try { r = s.getRangeAt(0); } catch (e) { return null; }
    if (!klavye) { let ustte = false; try { for (const q of r.getClientRects()) if (x >= q.left - 6 && x <= q.right + 6 && y >= q.top - 6 && y <= q.bottom + 6) { ustte = true; break; } } catch (e) { /* yok */ } if (!ustte) return null; }
    return { t, r: r.cloneRange() };
  }
  function baglam(el, x, y, o) {
    o = o || {};
    const T = window.AbTerim; let terim = null;
    try { terim = T && T.bul ? T.bul(el) || null : null; } catch (e) { terim = null; }
    const S = secimAl(x, y, !!o.klavye), P = pencereBul(el);
    // blok (sözleşme): en yakın [data-abctx], yoksa bilinen blok (AbCtrl.blok: paragraf, liste, tablo, şekil, formül, Ders Kitaplığı kabı …)
    const abctx = el.closest ? el.closest('[data-abctx]') : null;
    let blok = abctx;
    if (!blok) { const C = window.AbCtrl; try { blok = C && C.blok ? C.blok(el) || null : null; } catch (e) { blok = null; } }
    return {
      el, x, y, dokunma: !!o.dokunma, kalem: !!o.kalem, klavye: !!o.klavye,
      secim: S ? S.t : '', aralik: S ? S.r : null,
      bag: el.closest ? el.closest('a[href]') : null,
      terim, formul: formulBul(el), sekil: sekilBul(el),
      blok, abctx, // abctx: yalnız işaretli blok (yerleşik «Blok» sağlayıcısı bunu kullanır)
      pencere: P ? P.el : null, _pn: P,
      baslik: el.closest ? el.closest('h1, h2, h3, h4, h5, h6') : null,
    };
  }
  function topla(h) {
    const R = [];
    SAGLAYICI.forEach((s, i) => { let r = null; try { r = s.fn(h); } catch (e) { r = null; } if (r && typeof r === 'object') R.push({ r, o: typeof r.oncelik === 'number' ? r.oncelik : s.oncelik, i }); });
    R.sort((a, b) => b.o - a.o || a.i - b.i);
    let bas = null; const gor = new Set(), bolumler = [];
    for (const { r } of R) {
      if (!bas && r.bas && (r.bas.ad || r.bas.tur)) bas = r.bas;
      for (const B of Array.isArray(r.bolumler) ? r.bolumler : []) {
        const L = [];
        for (const o of Array.isArray(B) ? B : []) { if (!o || !o.ad) continue; if (o.id) { if (gor.has(o.id)) continue; gor.add(o.id); } L.push(o); }
        if (L.length) bolumler.push(L);
      }
    }
    return { bas, bolumler };
  }

  // ---- ortak satırlar ----
  function pencereOge(el, ad) { // Ctrl + tık'ın açtığı her şey menüden de açılır (aynı yol: AbCtrl.ac)
    const C = window.AbCtrl; if (!C || !C.ac || !el) return null;
    let a = null; try { a = C.acilir ? C.acilir(el) : (C.blokBul && C.blokBul(el) ? { tur: 'blok' } : null); } catch (e) { a = null; }
    if (!a) return null;
    return { id: 'pencere', ad: ad || 'Pencerede aç', simge: IK.pencere, tus: MAC ? '⌘ + tık' : 'Ctrl + tık', calistir: () => C.ac(el) };
  }
  const terimAdi = (t) => { const T = window.AbTerim; let ad = ''; try { ad = T && T.ad ? T.ad(t.id, t.ders) || '' : ''; } catch (e) { ad = ''; } const sem = t.el ? tek(t.el.textContent) : ''; return tek([sem && sem.length <= 14 ? sem : '', ad || (sem ? '' : t.id)].join(' ')) || String(t.id); };
  function terimleri(kap) { // bir formül / blok içindeki terimler → [{id, ders, el, ad}]
    const T = window.AbTerim; if (!T || !T.bul || !kap) return [];
    let L = [];
    try {
      if (T.liste) L = T.liste(kap) || [];
      else L = [...kap.querySelectorAll('[data-terim], [class*="t-"], [data-abt]')].map((n) => { try { const r = T.bul(n); return r ? Object.assign({ el: n }, r) : null; } catch (e) { return null; } }).filter(Boolean);
    } catch (e) { L = []; }
    const gor = new Set(), O = [];
    for (const t of L) { if (!t || t.id == null) continue; const k = (t.ders || '') + '|' + t.id; if (gor.has(k)) continue; gor.add(k); O.push(t); }
    return O;
  }
  function terimSatirlari(kap, h) {
    const T = window.AbTerim, L = terimleri(kap); if (!L.length) return null;
    return L.slice(0, 24).map((t, i) => ({ id: 'terim-' + i, ad: t.ad || terimAdi(t), simge: IK.kart, calistir: () => T.ac(t.el || t.id, { x: h.x, y: h.y, ders: t.ders }) }));
  }
  function gitOge(x) {
    if (!x) return;
    if (typeof x.git === 'function') { x.git(); return; }
    if (x.el && x.el.scrollIntoView) { x.el.scrollIntoView({ block: 'center', behavior: azHareket() ? 'auto' : 'smooth' }); return; }
    if (x.url) { let u = x.url; try { u = new URL(x.url, /^(#|\.|\/|[a-z]+:)/i.test(x.url) ? location.href : KOK).href; } catch (e) { /* olduğu gibi */ } location.href = u; }
  }
  function ilgiliAlt(id, ders) { // «Bu terimle ilgili ›»: sorular · kavramlar · formüller (AbTerim.ilgili)
    const T = window.AbTerim; let p = null;
    try { p = T.ilgili(id, ders); } catch (e) { p = null; }
    return Promise.resolve(p).then((R) => {
      const B = []; R = R || {};
      const kume = (ad, L, simge, on) => { if (!Array.isArray(L) || !L.length) return; B.push([{ ad, etiket: true }].concat(L.slice(0, 12).map((x, i) => ({ id: `ilg-${on}-${i}`, ad: kisalt(x.ad || x.baslik || x.url || '', 72), simge, calistir: () => gitOge(x) })))); };
      kume('Sorular', R.soru, IK.soru, 's'); kume('Kavramlar', R.kavram, IK.kavram, 'k'); kume('Formüller', R.formul, IK.formul, 'f'); kume('Sayfalar', R.sayfa, IK.sayfa, 'y');
      return B;
    }, () => []);
  }

  // 0) dokunmada ilk satır: «Pencerede aç» (Ctrl + tık'ın karşılığı; parmağı götürüp bırakınca tek harekette)
  ekle('_pencerede', (h) => { if (!h.dokunma) return null; const o = pencereOge(h.el); return o ? { bolumler: [[o]] } : null; }, { oncelik: 100 });

  // 1) seçim
  ekle('_secim', (h) => {
    if (!h.secim) return null;
    const V = window.__abVurgu, L = [];
    if (V && V.secimden) L.push({ id: 'sec-vurgu', ad: 'Vurgula', simge: IK.vurgu, calistir: () => V.secimden(h.aralik) });
    if (V && V.not) L.push({ id: 'sec-not', ad: 'Not al', simge: IK.not, calistir: () => { let q = null; try { const R = h.aralik.getClientRects(); q = R[R.length - 1]; } catch (e) { q = null; } if (q) V.not(q.right - 2, q.top + q.height / 2); else V.not(h.x, h.y); } });
    L.push({ id: 'sec-kopya', ad: 'Kopyala', simge: IK.kopya, tus: MAC ? '⌘C' : 'Ctrl+C', calistir: () => kopyala(h.secim) });
    const A = ustAl('AraBalon'); if (A && A.ara && h.secim.length <= 80) L.push({ id: 'sec-ara', ad: 'Sitede ara', simge: IK.ara, calistir: () => A.ara(h.secim) });
    if (window.__abCevir) L.push({ id: 'sec-cevir', ad: 'Çevir', simge: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>', calistir: () => window.__abCevir(h.aralik || h.secim) });
    const T = window.AbTerim; if (T && T.ara && h.secim.length <= 60) L.push({ id: 'sec-terim', ad: 'Terim olarak bak', simge: IK.kart, calistir: () => T.ara(h.secim) });
    return { bas: { tur: 'Seçili metin', ad: '«' + kisalt(h.secim, 64) + '»', simge: IK.metin }, bolumler: [L] };
  }, { oncelik: 90 });

  // 2) formül / terim
  ekle('_formul', (h) => {
    const T = window.AbTerim, f = h.formul;
    if (!h.terim && !f) return null;
    const L = [], L2 = []; let bas;
    if (h.terim && T) {
      const t = h.terim, tel = t.el || h.el;
      bas = { tur: 'Formül terimi', ad: terimAdi(Object.assign({ el: tel }, t)), simge: IK.formul };
      if (T.ac) L.push({ id: 'terim-kart', ad: 'Terim kartı', simge: IK.kart, calistir: () => T.ac(tel, { x: h.x, y: h.y, ders: t.ders }) });
      if (T.ilgili) L.push({ id: 'terim-ilgili', ad: 'Bu terimle ilgili', simge: IK.ilgili, alt: () => ilgiliAlt(t.id, t.ders) });
      if (T.ac) L.push({ id: 'terim-kars', ad: 'Benzeriyle karşılaştır', simge: IK.kars, calistir: () => (T.karsilastir ? T.karsilastir(t.id, { x: h.x, y: h.y, ders: t.ders, el: tel }) : T.ac(tel, { x: h.x, y: h.y, ders: t.ders, bolum: 'fark' })) });
    } else {
      let ad = ''; try { const c = f.closest('figure'); const k = c && c.querySelector('figcaption'); ad = k ? k.textContent : ''; } catch (e) { ad = ''; }
      bas = { tur: 'Formül', ad: kisalt(ad || texAl(f) || f.textContent, 60), simge: IK.formul };
      const tl = terimSatirlari(f, h); if (tl) L.push({ id: 'formul-terimler', ad: 'Bu formüldeki terimler', simge: IK.kart, alt: tl });
    }
    const hedef = f || h.el, po = pencereOge(hedef, 'Pencerede büyüt'); if (po) L2.push(po);
    const tex = f ? texAl(f) : ''; if (tex) L2.push({ id: 'tex', ad: 'TeX’i kopyala', simge: IK.tex, calistir: () => kopyala(tex, 'TeX kopyalandı') });
    return { bas, bolumler: [L, L2] };
  }, { oncelik: 80 });

  // 3) bağ / açılır (a[href], [data-git], [data-ck], summary)
  ekle('_bag', (h) => {
    const el = h.el, a = h.bag, g = !a && el.closest ? el.closest('[data-git], [data-ck]') : null, sm = !a && !g && el.closest ? el.closest('summary') : null;
    if (!a && !g && !sm) return null;
    const hedef = a || g || sm, L = [], C = window.AbCtrl;
    let bilgi = null; try { bilgi = C && C.acilir ? C.acilir(hedef) : null; } catch (e) { bilgi = null; }
    let url = (bilgi && bilgi.url) || '';
    if (!url && a) { try { const u = new URL(a.href, location.href); if (/^https?:$/.test(u.protocol) && !/^(#|javascript:)?$/i.test((a.getAttribute('href') || '').trim())) url = u.href; } catch (e) { url = ''; } }
    const ic = !!url && url.startsWith(KOK);
    if (sm) { const dt = sm.parentElement; L.push({ id: 'ac', ad: dt && dt.open ? 'Kapat' : 'Aç', simge: IK.ac, calistir: () => sm.click() }); }
    else L.push({ id: 'ac', ad: 'Aç', simge: IK.ac, calistir: () => hedef.click() });
    const po = pencereOge(hedef); if (po) L.push(po);
    if (url) {
      L.push({ id: 'yeni-sekme', ad: 'Yeni sekmede aç', simge: IK.sekme, calistir: () => { try { window.open(temizUrl(url), '_blank', 'noopener'); } catch (e) { /* engellendi */ } } });
      L.push({ id: 'bag-kopya', ad: 'Bağlantıyı kopyala', simge: IK.bag, calistir: () => kopyala(temizUrl(url), 'Bağlantı kopyalandı') });
    }
    return { bas: { tur: sm ? 'Açılır bölüm' : a ? (ic || !url ? 'Bağlantı' : 'Dış bağlantı') : 'Düğme', ad: adAl(hedef), simge: sm ? IK.liste : IK.bag }, bolumler: [L] };
  }, { oncelik: 70 });

  // 4) şekil / simülasyon / tuval
  ekle('_sekil', (h) => {
    const s = h.sekil; if (!s || h.formul || h.terim) return null;
    const L = [], C = window.AbCtrl, po = pencereOge(s); if (po) L.push(po);
    if (po && C.acilir && C.acilir(s).tur !== 'dk') L.push({ id: 'buyut', ad: 'Büyüt', simge: IK.buyut, calistir: () => C.ac(s, { buyut: true }) });
    const K = ustAl('AbKalem'); if (K && K.ac) L.push({ id: 'ciz', ad: 'Üzerine çiz', simge: IK.kalem, calistir: () => K.ac('kalem') });
    const canli = s.tagName === 'CANVAS' || s.tagName === 'VIDEO' || !!(s.querySelector && s.querySelector('canvas, video, input[type=range]'));
    let ad = ''; try { const c = s.querySelector && s.querySelector('figcaption'); ad = (c && c.textContent) || s.getAttribute('aria-label') || s.getAttribute('alt') || s.getAttribute('title') || ''; if (!ad && s.querySelector) { const i = s.querySelector('img[alt], svg[aria-label], canvas[aria-label]'); ad = i ? i.getAttribute('alt') || i.getAttribute('aria-label') || '' : ''; } } catch (e) { ad = ''; }
    return { bas: { tur: canli ? 'Simülasyon' : s.tagName === 'IMG' ? 'Görsel' : 'Şekil', ad: kisalt(ad, 72), simge: IK.sekil }, bolumler: L.length ? [L] : [] };
  }, { oncelik: 60 });

  // 5) blok ([data-abctx="ezber|kesin|tuzak|sinav|soru|adim|ispat|tanim|…"])
  const BLOK_AD = { ezber: 'Ezberle', kesin: 'Kesin bil', tuzak: 'Tuzak', sinav: 'Sınavda yaz', soru: 'Soru', adim: 'Adım', ispat: 'İspat', tanim: 'Tanım', denetle: 'Denetle', kisayol: 'Kısa yol', ornek: 'Örnek', formul: 'Formül', ozet: 'Öz' };
  const SINA = /^(ezber|kesin|tanim|formul|sinav|ozet)$/;
  const sinaOgeleri = (b) => { // kendini sına: blok içindeki satırlar (liste maddesi, paragraf, görüntü formülü, tablo satırı)
    const O = [];
    for (const c of b.children) {
      if (/^(H[1-6]|SUMMARY|LEGEND|BUTTON|SCRIPT|STYLE)$/.test(c.tagName) || c.matches('.isr, .abctx-bas, [data-abctx-bas], .pn-ac')) continue;
      if (/^(UL|OL)$/.test(c.tagName)) { O.push(...c.children); continue; }
      if (c.tagName === 'DL') { O.push(...c.querySelectorAll(':scope > dd')); continue; }
      if (c.tagName === 'TABLE') { O.push(...c.querySelectorAll('tbody tr')); continue; }
      O.push(c);
    }
    return O.filter((x) => tek(x.textContent) || x.querySelector('svg, img, mjx-container, .katex'));
  };
  function sinaCevir(b) {
    if (b.classList.contains('abm-sina')) { b.classList.remove('abm-sina'); b.querySelectorAll('[data-abm-gz]').forEach((x) => x.removeAttribute('data-abm-gz')); return false; }
    const O = sinaOgeleri(b); if (!O.length) { bildir('Bu blokta gizlenecek satır yok'); return false; }
    b.classList.add('abm-sina'); O.forEach((x) => x.setAttribute('data-abm-gz', ''));
    bildir('Kendini sına: hatırla, sonra satıra dokun'); return true;
  }
  d.addEventListener('click', (e) => { // gizli satıra dokun → açılır (altındaki bağ / terim bu dokunuşta çalışmaz)
    const t = e.target instanceof Element ? e.target.closest('[data-abm-gz]') : null; if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation(); t.removeAttribute('data-abm-gz');
    const b = t.closest('.abm-sina'); if (b && !b.querySelector('[data-abm-gz]')) b.classList.remove('abm-sina');
  }, true);
  ekle('_blok', (h) => {
    const b = h.abctx; if (!b) return null;
    const tur = String(b.getAttribute('data-abctx') || '').toLowerCase(), L = [];
    const tl = !h.terim && !h.formul ? terimSatirlari(b, h) : null; if (tl) L.push({ id: 'blok-terimler', ad: 'Bu bloktaki terimler', simge: IK.kart, alt: tl });
    if (SINA.test(tur)) L.push({ id: 'blok-sina', ad: b.classList.contains('abm-sina') ? 'Kendini sına: göster' : 'Kendini sına: gizle', simge: IK.goz, calistir: () => sinaCevir(b) });
    const V = window.__abVurgu; if (V && V.ezber && tur !== 'soru') L.push({ id: 'blok-ezber', ad: 'Ezber listeme ekle', simge: IK.yildiz, calistir: () => V.ezber(b) });
    const po = pencereOge(b); if (po) L.push(po);
    let ad = ''; try { const c = b.querySelector('h1, h2, h3, h4, h5, h6, summary, legend, .abctx-bas, [data-abctx-bas]'); ad = c ? c.textContent : b.getAttribute('aria-label') || ''; } catch (e) { ad = ''; }
    return { bas: { tur: BLOK_AD[tur] || (tur ? tur.charAt(0).toLocaleUpperCase('tr') + tur.slice(1) : 'Blok'), ad: kisalt(ad, 72), simge: IK.blok }, bolumler: L.length ? [L] : [] };
  }, { oncelik: 55 });

  // 6) öğe: düğme / sekme / başlık + masada «bu bölümü pencerede aç»
  ekle('_oge', (h) => {
    const el = h.el, b = el.closest ? el.closest('button, [role=button], [role=tab], [role=menuitem], [role=switch], [role=checkbox]') : null, L = []; let bas = null;
    if (b && !h.bag && !b.closest('[data-git], [data-ck], summary')) {
      const sekme = b.getAttribute('role') === 'tab';
      bas = { tur: sekme ? 'Sekme' : 'Düğme', ad: adAl(b), simge: IK.calistir };
      if (!b.disabled && b.getAttribute('aria-disabled') !== 'true') L.push({ id: 'ac', ad: sekme ? 'Bu sekmeye geç' : 'Çalıştır', simge: IK.calistir, calistir: () => b.click() });
    } else if (h.baslik && !h.bag) {
      bas = { tur: 'Başlık', ad: kisalt(h.baslik.textContent, 80), simge: IK.liste };
      const id = h.baslik.id; let duz = false; try { duz = !location.hash || !!d.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { duz = false; }
      if (id && duz) L.push({ id: 'bag-kopya', ad: 'Bu başlığın bağlantısını kopyala', simge: IK.bag, calistir: () => kopyala(temizUrl(location.href.split('#')[0] + '#' + encodeURIComponent(id)), 'Bağlantı kopyalandı') });
    }
    if (!h.dokunma && !h.secim) { const po = pencereOge(el, 'Bu bölümü pencerede aç'); if (po) L.push(po); }
    if (!bas && !L.length) return null;
    return { bas, bolumler: L.length ? [L] : [] };
  }, { oncelik: 40 });

  // 7) yüzen pencere
  ekle('_yuzen', (h) => {
    const P = h._pn; if (!P) return null;
    const L = []; let ad = '';
    if (P.tur === 'abp') {
      let AP = null; try { AP = P.w.AbPencere; } catch (e) { AP = null; }
      const an = P.el.dataset.abp; ad = (P.el.querySelector('.abp-ad') || {}).textContent || P.el.getAttribute('aria-label') || '';
      if (AP && an) {
        // F3 (aşama 4): pencere içi geri — başlıktaki mini ‹ ile aynı işlev (AbPencere.geri); sayfa sağlayıcısının «Geri»sini aynı kimlikle önceler
        let gv = false; try { gv = !!(AP.geriVar && AP.geriVar(an)); } catch (e) { gv = false; }
        if (gv) L.push({ id: 'sayfa-geri', ad: 'Geri', simge: IK.geri, tus: MAC ? '⌥ ←' : 'Alt + ←', calistir: () => AP.geri(an) });
        L.push({ id: 'pn-one', ad: 'Öne getir', simge: IK.one, calistir: () => AP.odakla(an) });
        if (AP.gizle) L.push({ id: 'pn-gizle', ad: 'Kenara gizle', simge: IK.gizle, calistir: () => { const r = P.el.getBoundingClientRect(); AP.gizle(an, r.left + r.width / 2 < (P.w.innerWidth || innerWidth) / 2 ? 'sol' : 'sag'); } });
        L.push({ id: 'pn-sifir', ad: 'Boyu sıfırla', simge: IK.sifir, calistir: () => { if (AP.sifirla) AP.sifirla(an); else { const bs = P.el.querySelector('.abp-bas'); if (bs) bs.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); } } });
        L.push({ id: 'pn-kapat', ad: 'Kapat', simge: IK.x, tus: 'Esc', calistir: () => AP.kapat(an) });
      }
    } else if (P.tur === 'ara') {
      let A = null; try { A = P.w.AraBalon; } catch (e) { A = null; }
      ad = 'Arama paneli';
      if (A) { L.push({ id: 'pn-gizle', ad: 'Kenara gizle', simge: IK.gizle, calistir: () => A.kenar('sag') }); L.push({ id: 'pn-kapat', ad: 'Kapat', simge: IK.x, tus: 'Esc', calistir: () => A.kapat() }); }
    } else ad = P.el.getAttribute('aria-label') || '';
    if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) L.push({ ad: 'C + sürükle: taşı · C + sağ sürükle: boyut', ipucu: true });
    return L.length ? { bas: { tur: 'Pencere', ad: kisalt(ad, 60), simge: IK.pencere }, bolumler: [L] } : null;
  }, { oncelik: 30 });

  // 8) sayfa (her zaman en altta)
  ekle('_sayfa', (h) => {
    const L = [], A = ustAl('AraBalon'), S = ustAl('__abSade'), TE = tepeAl('__abTamEkran'), K = ustAl('AbKalem'), V = window.__abVurgu;
    if (A && A.ac) L.push({ id: 'sayfa-ara', ad: 'Ara', simge: IK.ara, calistir: () => A.ac({ odak: true }) });
    let icVar = false; try { icVar = !!(S && (S.icEtkin !== false) && S.ic && S.ic.durum && S.ic.durum().var); } catch (e) { icVar = false; }
    if (icVar) L.push({ id: 'sayfa-ic', ad: 'İçindekiler', simge: IK.liste, calistir: () => (S.ac || S.ic.ac)() });
    // yüzen pencerenin (AbPencere) içindeki belge: «Geri» = pencerenin kendi geri işlevi (iframe history.back() üst sayfanın birleşik geçmişini geri alabilir)
    const PN = h._pn && h._pn.tur === 'abp' ? h._pn : null;
    if (PN) {
      let AP = null; try { AP = PN.w.AbPencere; } catch (e) { AP = null; }
      const an = PN.el.dataset.abp; let gv = false; try { gv = !!(AP && AP.geriVar && AP.geriVar(an)); } catch (e) { gv = false; }
      if (gv) L.push({ id: 'sayfa-geri', ad: 'Geri', simge: IK.geri, tus: MAC ? '⌥ ←' : 'Alt + ←', calistir: () => AP.geri(an) });
    } else {
      let gecmis = 0; try { gecmis = history.length; } catch (e) { gecmis = 0; }
      if (gecmis > 1) L.push({ id: 'sayfa-geri', ad: 'Geri', simge: IK.geri, tus: MAC ? '⌘ ←' : 'Alt + ←', calistir: () => history.back() });
    }
    let tam = null; try { tam = TE && TE.cevir && TE.durum ? TE.durum() : null; } catch (e) { tam = null; }
    if (tam && tam.destek) L.push({ id: 'sayfa-tam', ad: tam.tam ? 'Tam ekrandan çık' : 'Tam ekran', simge: IK.tam, calistir: () => TE.cevir() });
    const td = d.querySelector('#tema, [data-tema-dug]');
    if (td) { const koyu = koyuMu(); L.push({ id: 'sayfa-tema', ad: koyu ? 'Tema: Açık yap' : 'Tema: Koyu yap', simge: koyu ? IK.gunes : IK.ay, calistir: () => td.click() }); }
    if (K && K.ac) L.push({ id: 'sayfa-kalem', ad: 'Kalem', simge: IK.kalem, tus: 'N', calistir: () => K.ac('kalem') });
    if (V && V.panel) L.push({ id: 'sayfa-not', ad: 'Notlarım', simge: IK.isaret, calistir: () => V.panel('n') });
    const AK = ustAl('AbAkici');   // akıcı gezinme (ortak/akici.js): satır durumu gösterir, basınca açar / kapatır
    if (AK && AK.acik) { let on = false; try { on = !!AK.acik(); } catch (e) { on = false; } L.push({ id: 'sayfa-akici', ad: on ? 'Akıcı gezinme: açık' : 'Akıcı gezinme: kapalı', simge: IK.akici, calistir: () => { try { if (AK.acik()) AK.kapat(); else AK.ac(); bildir(AK.acik() ? 'Akıcı gezinme açık' : 'Akıcı gezinme kapalı'); } catch (e) { /* yok */ } } }); }
    if (!L.length) return null;
    return { bas: { tur: 'Sayfa', ad: kisalt(d.title.replace(/\s*[·|–-]\s*Atmosfer Akademisi\s*$/i, ''), 60), simge: IK.sayfa }, bolumler: [L], oncelik: 0 };
  }, { oncelik: 0 });

  // =====================================================================================================================
  // AÇ / KAPAT
  // =====================================================================================================================
  let sonTur = 'mouse', sonAcilis = 0;
  // YALNIZ VERİLEN ÖĞELER (kement «⋯» vb.): sağlayıcılar toplanmaz; aynı panel, iç içe, klavye, dokunmada alt sayfa
  // öğe = { id, ad, simge?, etkin? (basılı → ✓), kapali?, grup? (değişince ayraç), tus?, alt?: öğe[] | () => (öğe[] | Promise), sec(altId?) }
  // alt öğenin kendi sec'i yoksa üst öğenin sec(alt.id)'si çalışır
  function yalnizOge(o, ust) {
    if (!o || !o.ad) return null;
    if (o.etiket || o.ipucu) return { ad: String(o.ad), etiket: !!o.etiket, ipucu: !!o.ipucu };
    const x = { id: o.id != null ? String(o.id) : undefined, ad: String(o.ad), simge: o.simge || '', tus: o.tus, kapali: !!o.kapali, __etkin: o.etkin === true,
      calistir: () => { if (typeof o.sec === 'function') o.sec(); else if (ust && typeof ust.sec === 'function') ust.sec(o.id); } };
    if (o.alt) x.alt = () => { let A = o.alt; if (typeof A === 'function') A = A(); return A && typeof A.then === 'function' ? A.then((L) => yalnizCevir(L, o), () => []) : yalnizCevir(A, o); };
    return x;
  }
  function yalnizCevir(A, ust) { // öğe[] | öğe[][] → Oge[][] (sıra korunur; grup değişince yeni bölüm)
    if (!Array.isArray(A)) return [];
    const B = [];
    if (Array.isArray(A[0])) A.forEach((L) => B.push((Array.isArray(L) ? L : []).map((o) => yalnizOge(o, ust)).filter(Boolean)));
    else { let g = null, L = null; for (const o of A) { const x = yalnizOge(o, ust); if (!x) continue; const og = o.grup || ''; if (!L || og !== g) { L = []; B.push(L); g = og; } L.push(x); } }
    return B.filter((L) => L.length);
  }
  function ac(el, x, y, o) {
    o = o || {};
    if (!el || el.nodeType !== 1) el = d.activeElement && d.activeElement !== d.body ? d.activeElement : d.body;
    if (!el) return false;
    const klavye = !!o.klavye, dokunma = o.dokunma != null ? !!o.dokunma : (!klavye && sonTur === 'touch');
    if (x == null || y == null) { const r = el.getBoundingClientRect(); x = r.left + Math.min(28, r.width / 2); y = Math.min(r.bottom, innerHeight - 8); }
    let M;
    if (o.yalniz) { const bs = o.baslik ? (typeof o.baslik === 'string' ? { ad: o.baslik } : o.baslik) : null; M = { bas: bs, bolumler: yalnizCevir(o.ogeler) }; }
    else M = topla(baglam(el, x, y, { dokunma, klavye, kalem: sonTur === 'pen' }));
    if (!M.bolumler.length) return false;
    hepsiniKapat('yeni');
    const g = gostericiSec(), ot = g === G ? { x: 0, y: 0, k: 1 } : otele();
    UZAK = g === G ? null : g;
    try { g.goster(M, ot.x + x * ot.k, ot.y + y * ot.k, { dokunma, klavye, gercekOdak: g === G && klavye, kapaninca: (n) => { if (UZAK === g) UZAK = null; if (typeof o.kapaninca === 'function') { try { o.kapaninca(n); } catch (e) { /* yok */ } } } }); }
    catch (e) { UZAK = null; return false; }
    sonAcilis = simdi();
    return true;
  }

  // =====================================================================================================================
  // OLAYLAR: sağ tık · Menü tuşu · basılı tut · parmak kalkmadan seç · iki parmak
  // =====================================================================================================================
  // yut: basılı tutmayla / iki parmakla açıldı → bu parmağın kalkışındaki tık yutulacak; yutSon: o parmağın kalktığı an (yutma süresi
  // açılıştan değil kalkıştan sayılır: ne kadar uzun basılı tutulursa tutulsun kalkış tıkı yutulur, sonraki dokunuş çalışır)
  let TUT = null, KAY = null, IKI = null, yut = 0, yutSon = 0, menuTusu = 0, ikiSon = 0;
  const YUT_MS = 600;
  const yutKur = (z) => { yut = z; yutSon = 0; };
  const basiliMs = () => sinir(+(oku('ab:basili-ms') || 0) || 480, 250, 1500);
  const ANLAMLI = 'a[href], button, [role=button], [role=tab], [role=menuitem], summary, .katex, mjx-container, svg[data-tex], [data-tex], [data-terim], math, figure, img, svg.sekil, canvas, .sekil-kap, video, [data-ck], [data-git], h1, h2, h3, h4, h5, h6';
  function yaziUstu(x, y) { // nokta bir yazı satırının üstünde mi (düz yazı → tarayıcının seçimi)
    try {
      let n = null;
      if (d.caretPositionFromPoint) { const c = d.caretPositionFromPoint(x, y); n = c && c.offsetNode; }
      else if (d.caretRangeFromPoint) { const r = d.caretRangeFromPoint(x, y); n = r && r.startContainer; }
      if (!n || n.nodeType !== 3 || !n.data.trim()) return false;
      const r = d.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (x >= q.left - 2 && x <= q.right + 2 && y >= q.top - 2 && y <= q.bottom + 2) return true;
    } catch (e) { /* yok */ }
    return false;
  }
  function kendiHareketi(el) { // touch-action: none → yüzey dokunma hareketlerini kendisi yönetir (3B sahne, sürükleme alanı)
    try { for (let n = el, i = 0; n && n.nodeType === 1 && i < 5; n = n.parentElement, i++) if (getComputedStyle(n).touchAction === 'none') return true; } catch (e) { /* yok */ }
    return false;
  }
  function anlamli(t, x, y) { // basılı tutmanın menü açtığı hedef (yoksa null: tarayıcının işi)
    if (!t || !t.closest || yaziAlani(t) || t.closest(KABUK) || t.closest('[data-abmenu="yok"], [draggable="true"]')) return null;
    for (let n = t; n && n.nodeType === 1; n = n.parentElement) if (n.__abSira) return null; // sıralanan sekmeler: AbSira yönetir
    let el = t.closest(ANLAMLI);
    if (!el) { const T = window.AbTerim; try { if (T && T.bul && T.bul(t)) el = t; } catch (e) { /* yok */ } }
    if (!el) { const b = t.closest('[data-abctx]'); if (b && !yaziUstu(x, y)) el = b; }
    if (el && kendiHareketi(t)) return null;
    return el;
  }
  function tutIptal() { const T = TUT; if (!T) return; TUT = null; clearTimeout(T.z); try { T.el.removeAttribute('data-abm-tut'); } catch (e) { /* yok */ } }
  function tutAtes() {
    const T = TUT; if (!T) return; clearTimeout(T.z); T.z = 0;
    if (!T.t.isConnected || T.olay.defaultPrevented || (IKI && IKI.P.size > 1) || herhangiAcik() || kalemAcik()) { tutIptal(); return; }
    if (!ac(T.t, T.x0, T.y0, { dokunma: true })) { tutIptal(); return; }
    titret(); yutKur(simdi());
    KAY = { pid: T.pid, x0: T.x0, y0: T.y0, oyn: false, ot: UZAK ? otele() : { x: 0, y: 0, k: 1 } };
  }
  const kayNokta = (e) => [KAY.ot.x + e.clientX * KAY.ot.k, KAY.ot.y + e.clientY * KAY.ot.k];

  addEventListener('pointerdown', (e) => {
    sonTur = e.pointerType || 'mouse';
    const t = e.target instanceof Element ? e.target : null;
    if (herhangiAcik() && !(t && G.icinde(t))) hepsiniKapat('dis'); // dışarı basış kapatır; basış sayfaya ulaşmayı sürdürür
    yutKur(0); KAY = null; tutIptal();
    if (e.pointerType !== 'touch') { IKI = null; return; }
    // iki parmakla dokunuş
    const z = simdi();
    if (e.isPrimary || !IKI) IKI = { t0: z, P: new Map(), el: t, x: e.clientX, y: e.clientY, bozuk: !e.isPrimary };
    else if (z - IKI.t0 > 120 || IKI.P.size >= 2) IKI.bozuk = true;
    IKI.P.set(e.pointerId, { x0: e.clientX, y0: e.clientY, bitti: false });
    if (!e.isPrimary || !t) return;
    if (reactKok() || menuKapali() || kalemAcik()) return;
    const el = anlamli(t, e.clientX, e.clientY); if (!el) return;
    TUT = { pid: e.pointerId, x0: e.clientX, y0: e.clientY, el, t, olay: e, z: 0 };
    el.setAttribute('data-abm-tut', '');
    TUT.z = setTimeout(tutAtes, basiliMs());
  }, { capture: true, passive: true });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch') return;
    if (IKI) { const p = IKI.P.get(e.pointerId); if (p && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) >= 10) IKI.bozuk = true; }
    if (TUT && TUT.z && e.pointerId === TUT.pid && Math.hypot(e.clientX - TUT.x0, e.clientY - TUT.y0) > 8) tutIptal();
    if (KAY && e.pointerId === KAY.pid) {
      if (!KAY.oyn && Math.hypot(e.clientX - KAY.x0, e.clientY - KAY.y0) > 10) KAY.oyn = true;
      if (KAY.oyn) { const g = aktifG(); if (g) { const q = kayNokta(e); g.nokta(q[0], q[1]); } }
    }
  }, { capture: true, passive: true });
  function ikiBit(e, iptal) {
    const I = IKI; if (!I) return;
    const p = I.P.get(e.pointerId); if (!p) return;
    p.bitti = true; if (iptal) I.bozuk = true;
    for (const q of I.P.values()) if (!q.bitti) return;
    IKI = null;
    if (I.P.size !== 2 || I.bozuk || simdi() - I.t0 > 320) return;
    if (oku('ab:ikiparmak') === '0' || kalemAcik() || !I.el || !I.el.isConnected || yaziAlani(I.el) || I.el.closest(KABUK) || I.el.closest('[data-abmenu="yok"]') || kendiHareketi(I.el)) return;
    for (let n = I.el; n && n.nodeType === 1; n = n.parentElement) if (n.__abSira) return; // sıralanan sekmeler (AbSira): basılı tut gibi iki parmak da onlara karışmaz
    const C = window.AbCtrl; if (!C || !C.ac) return;
    hepsiniKapat('iki'); tutIptal();
    let ok = false; try { ok = !!C.ac(I.el); } catch (x) { ok = false; }
    if (ok) { ikiSon = simdi(); yutKur(ikiSon); titret(); }
  }
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch') return;
    if (KAY && e.pointerId === KAY.pid) { const K = KAY; KAY = null; if (K.oyn) { const g = aktifG(); if (g) g.birak(K.ot.x + e.clientX * K.ot.k, K.ot.y + e.clientY * K.ot.k); } }
    tutIptal(); ikiBit(e, false);
    if (yut && !yutSon) yutSon = simdi(); // kalkış: ardından gelen tık (YUT_MS içinde) yutulur — sürükleyerek seçilen satır yukarıda zaten çalıştı
  }, { capture: true, passive: true });
  addEventListener('pointercancel', (e) => { if (e.pointerType !== 'touch') return; if (KAY && e.pointerId === KAY.pid) KAY = null; tutIptal(); ikiBit(e, true); if (yut && !yutSon) yutSon = simdi(); }, { capture: true, passive: true });
  // parmak kalkmadan satır seçerken sayfa parmağı izlemesin (yalnız basılı tutmayla açılan sayfa bu parmakla açıkken)
  if (DOKUNUR) d.addEventListener('touchmove', (e) => { if (KAY && e.cancelable) e.preventDefault(); }, { capture: true, passive: false });
  d.addEventListener('dragstart', (e) => { if (KAY || (TUT && !TUT.z)) e.preventDefault(); }, true);
  // basılı tutmayla açıldıysa parmağın kalkışındaki tık yutulur (altındaki bağ ya da parmağın altına gelen satır çalışmaz) — basılı tutma ne kadar sürerse sürsün
  addEventListener('click', (e) => {
    if (!yut || !yutSon) return;                         // parmak henüz kalkmadı: koddan gelen tık (ör. satırın «Aç»ı) çalışır
    const gec = simdi() - yutSon; yutKur(0);
    if (gec > YUT_MS) return;                            // kalkıştan çok sonra: başka bir tık (klavye vb.)
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  // sayfa gezinmesi masa menüsünü kapatır — yalnız menü açıldıktan SONRA başlayan gezinme: açılıştan önce ya da ilk 250 ms'de başlamış
  // (ör. odak / çapa için süren yumuşak öteleme) ve aralıksız süren gezinme menüyü kapatmaz (en çok 1,5 sn)
  let kaySon = 0, kayBas = 0;
  const gezinmeYeni = (t0) => { const z = simdi(); return kayBas - t0 > 250 || z - t0 > 1500; };
  addEventListener('scroll', (e) => {
    if (TUT && TUT.z) tutIptal();
    if (e.target instanceof Node && G.icinde(e.target)) return; // menünün kendi listesi
    const z = simdi(); if (z - kaySon > 500) kayBas = z; kaySon = z; // 500 ms: yoğun ana iş parçacığında yumuşak ötelemenin adımları seyrekleşir
    if (G.acik() && !ACIK.sayfa && gezinmeYeni(ACIK.t0)) G.kapat('gezinme');
    else if (!ANA && UZAK && UZAK.acik() && gezinmeYeni(sonAcilis)) hepsiniKapat('gezinme');
  }, { capture: true, passive: true });
  addEventListener('resize', () => { // alttan sayfa (dokunmatik) açık kalır: tam ekrana geçiş / klavye / yön değişimi onu kapatmasın
    const g = aktifG(); let sayfa = false; try { const D = g && g.durum(); sayfa = !!(D && D.sayfa); } catch (e) { sayfa = false; }
    if (!sayfa) hepsiniKapat('boyut');
  }, { passive: true });
  addEventListener('blur', () => { tutIptal(); setTimeout(() => { let f = true; try { f = ustW().document.hasFocus(); } catch (e) { f = d.hasFocus(); } if (!f) hepsiniKapat('odak'); }, 90); });
  d.addEventListener('visibilitychange', () => { if (d.hidden) { tutIptal(); hepsiniKapat('gizli'); } });
  addEventListener('hashchange', () => hepsiniKapat('rota'));
  addEventListener('popstate', () => hepsiniKapat('rota'));

  // sağ tık (belge, kabarma evresi): başka bir işleyici olayı ele aldıysa dokunulmaz
  d.addEventListener('contextmenu', (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    if (G.icinde(t)) { e.preventDefault(); return; }
    if (e.defaultPrevented || reactKok() || menuKapali()) return;
    const z = simdi(), klv = z - menuTusu < 700, tur = e.pointerType || (klv ? 'klavye' : sonTur);
    if (klv && z - sonAcilis < 700 && herhangiAcik()) { e.preventDefault(); return; }   // tuşla az önce açtık
    if (!klv && e.shiftKey) return;                                                     // Shift + sağ tık: tarayıcının menüsü
    if (tur === 'pen') { e.preventDefault(); return; }                                   // kalem tuşu silgidir: menü yok (yazı alanında da; §4.2 «her zaman»)
    if (!klv && tur !== 'touch' && kalemAcik()) return;                                   // çizim / kement kipinde sağ tık sitenin menüsünü açmaz
    if (yaziAlani(t) || t.closest('[data-abmenu="yok"]')) return;
    if (tur === 'touch') {
      if (z - ikiSon < 900) { e.preventDefault(); return; }
      if (z - sonAcilis < 1500 && herhangiAcik()) { e.preventDefault(); return; }        // kendi sayacımız bu dokunuşta açtı
      if (kalemAcik() || !anlamli(t, e.clientX, e.clientY)) return;                      // düz yazı: tarayıcının seçimi
      e.preventDefault();
      if (TUT) tutAtes(); else if (ac(t, e.clientX, e.clientY, { dokunma: true })) { yutKur(z); titret(); }
      return;
    }
    if (klv) { const o = d.activeElement instanceof Element && d.activeElement !== d.body ? d.activeElement : t; if (ac(o, null, null, { klavye: true })) e.preventDefault(); return; }
    if (ac(t, e.clientX, e.clientY, { dokunma: false })) e.preventDefault();
  });
  // tuşlar: Menü tuşu / Shift+F10 açar; açıkken oklar, Enter, Esc (ara-balon.js'in erken işleyicisi de __tus'u çağırır)
  function tus(e) { const g = aktifG(); if (!g) return false; let v = false; try { v = g.tus(e); } catch (x) { v = false; } if (v) e.__abm = true; return v; }
  addEventListener('keydown', (e) => {
    if (e.__abm) return;
    if (tus(e)) return;
    if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey)) {
      menuTusu = simdi();
      if (e.defaultPrevented || reactKok() || menuKapali() || e.repeat) return;
      const o = d.activeElement instanceof Element && d.activeElement !== d.body ? d.activeElement : null;
      if (o && (yaziAlani(o) || o.closest('[data-abmenu="yok"]'))) return;
      if (ac(o || d.body, o ? null : innerWidth / 2, o ? null : innerHeight / 3, { klavye: true })) e.preventDefault();
    }
  }, true);
  if (DOKUNUR) { const dok = () => H.classList.toggle('abm-dok', !reactKok() && !menuKapali()); dok(); setTimeout(dok, 1500); }

  // =====================================================================================================================
  // AbEtiket — yazısız düğmelerde ipucu balonu
  // =====================================================================================================================
  const ETIKETLI = 'button, a[href], summary, [role=button], [role=tab], [data-et]';
  const ETG = new WeakMap(); // title'ı data-et'e taşınan öğeler: { t: taşınan yazı, a: o andaki aria-label }
  let ET = null, etEl = null, etSon = 0;
  const etKapali = () => oku('ab:etiket') === '0';
  function yazisiVar(el) { // öğenin GÖRÜNÜR yazısı var mı (gizli .ab-et, simge, 1 px'lik erişilebilirlik yazısı sayılmaz)
    const tw = d.createTreeWalker(el, NodeFilter.SHOW_TEXT); let s = '', n = 0;
    while (tw.nextNode() && n++ < 60) {
      const m = tw.currentNode, p = m.parentElement; if (!p || !m.data.trim()) continue;
      if (p.closest('svg, [hidden], [aria-hidden="true"], script, style')) continue;
      const e2 = p.closest('.ab-et'); if (e2) { const sd = e2.closest('.ab-s'); if (sd && !sd.matches('[aria-selected=true], .ab-acik')) continue; }
      const r = p.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      s += m.data.replace(/\s+/g, '');
      if (/[\p{L}\p{N}]{2}/u.test(s)) return true;
    }
    return false;
  }
  function etMetin(el) {
    const ti = el.getAttribute('title'), g = ETG.get(el);
    if (ti) { // title → data-et (tarayıcının kendi ipucu ikinci kez çıkmasın); erişilebilir ad korunur
      if (!el.hasAttribute('data-et') || g) { el.setAttribute('data-et', ti); ETG.set(el, { t: ti, a: el.getAttribute('aria-label') }); }
      if (!el.getAttribute('aria-label') && !tek(el.textContent)) el.setAttribute('aria-label', ti);
      el.removeAttribute('title');
    } else if (g && el.getAttribute('aria-label') !== g.a && el.getAttribute('data-et') === g.t) { // sayfa adı sonradan değiştirdi
      const a = el.getAttribute('aria-label'); if (a) { el.setAttribute('data-et', a); ETG.set(el, { t: a, a }); }
    }
    return kisalt(el.getAttribute('data-et') || el.getAttribute('aria-label') || '', 140);
  }
  function etAday(t) {
    if (!t || !t.closest) return null;
    const el = t.closest(ETIKETLI); if (!el || G.icinde(el) || el.closest('.abe')) return null;
    if (!(el.hasAttribute('data-et') || el.hasAttribute('aria-label') || el.hasAttribute('title'))) return null;
    return el;
  }
  function etBirak() {
    const E = ET; ET = null; if (!E) return;
    clearTimeout(E.z);
    if (etEl && !etEl.hidden) { etEl.classList.remove('abe-gor'); etEl.hidden = true; etSon = simdi(); }
  }
  function etGoster(el) {
    if (!el.isConnected || herhangiAcik()) return false;
    if (!el.hasAttribute('data-et') && yazisiVar(el)) return false; // yazısı görünen öğe: ipucu gereksiz
    const metin = etMetin(el); if (!metin) return false;
    stil();
    if (!etEl) { etEl = d.createElement('div'); etEl.className = 'abe'; etEl.setAttribute('role', 'tooltip'); etEl.setAttribute('aria-hidden', 'true'); etEl.hidden = true; }
    const ev = evSahibi(); if (etEl.parentNode !== ev) ev.appendChild(etEl);
    etEl.textContent = metin; etEl.classList.toggle('abe-koyu', koyuMu()); etEl.classList.toggle('abe-az', azHareket());
    etEl.hidden = false; etEl.style.left = '0px'; etEl.style.top = '0px';
    const z = etEl.currentCSSZoom || 1, W = (H.clientWidth || innerWidth) / z, Y = innerHeight / z;
    const r = el.getBoundingClientRect(), w = etEl.offsetWidth, hh = etEl.offsetHeight;
    let T = r.bottom + 8; if (T + hh > Y - 6) T = r.top - hh - 8 >= 6 ? r.top - hh - 8 : Math.max(6, Y - hh - 6);
    etEl.style.left = Math.round(sinir(r.left + r.width / 2 - w / 2, 6, Math.max(6, W - w - 6))) + 'px'; etEl.style.top = Math.round(T) + 'px';
    void etEl.offsetWidth; etEl.classList.add('abe-gor');
    return true;
  }
  function etPlan(el, ms) { etBirak(); if (!el || etKapali()) return; const E = ET = { el, z: 0 }; E.z = setTimeout(() => { if (ET === E && !etGoster(el)) ET = null; }, ms); }
  d.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const el = etAday(e.target instanceof Element ? e.target : null);
    if (ET && ET.el === el) return;
    if (!el) { etBirak(); return; }
    etPlan(el, simdi() - etSon < 450 ? 70 : 300);
  }, true);
  d.addEventListener('pointerout', (e) => { if (!ET || e.pointerType === 'touch') return; const y = e.relatedTarget; if (y instanceof Node && ET.el.contains(y)) return; etBirak(); }, true);
  d.addEventListener('pointerleave', (e) => { if (e.target === d && ET) etBirak(); }, true);
  d.addEventListener('focusin', (e) => {
    const el = etAday(e.target instanceof Element ? e.target : null); if (!el) return;
    let klavyeOdak = false; try { klavyeOdak = el.matches(':focus-visible'); } catch (x) { klavyeOdak = false; }
    if (klavyeOdak && sonTur !== 'touch') etPlan(el, 120);
  }, true);
  d.addEventListener('focusout', () => { if (ET) etBirak(); }, true);
  addEventListener('pointerdown', () => { if (ET) etBirak(); }, { capture: true, passive: true });
  addEventListener('keydown', (e) => { if (ET && (e.key === 'Escape' || e.key.length === 1)) etBirak(); }, true);
  addEventListener('scroll', () => { if (ET) etBirak(); }, { capture: true, passive: true });
  addEventListener('blur', () => { if (ET) etBirak(); });

  // =====================================================================================================================
  const AbMenu = {
    surum: SURUM, ekle, ac, bildir, baglam, topla, yalniz: true, // yalniz: ac(…, {yalniz, ogeler}) desteklenir (kement-menu.js buna bakar)
    kapat: () => hepsiniKapat('istek'),
    sil: (ad) => { const i = SAGLAYICI.findIndex((s) => s.ad === ad); if (i >= 0) SAGLAYICI.splice(i, 1); return i >= 0; },
    durum: () => ({ acik: herhangiAcik(), yerel: G.durum(), uzak: !!(UZAK && UZAK.acik()), react: reactKok(), saglayici: SAGLAYICI.map((s) => s.ad), tut: !!TUT, sec: !!KAY }),
    IK, __g: G, __tus: tus,
  };
  Object.defineProperty(AbMenu, 'acik', { get: herhangiAcik, enumerable: true });
  AbMenu[EKAD] = ekle;
  window.AbMenu = AbMenu;
  window.AbEtiket = { goster: (el) => { etBirak(); if (!el) return false; ET = { el, z: 0 }; const v = etGoster(el); if (!v) ET = null; return v; }, gizle: etBirak, metin: (el) => etMetin(el), yazisiVar, acik: () => !!(etEl && !etEl.hidden), kutu: () => etEl };
  try { d.dispatchEvent(new CustomEvent('abmenu-hazir')); } catch (e) { /* yok */ }
})();
