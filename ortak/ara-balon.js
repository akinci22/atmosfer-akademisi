/* Atmosfer Akademisi — site geneli yüzen arama balonu (ETK4 BALON 27 Kas 2026 · ETK5 28 Kas 2026).
   Her sayfaya tek satır: <script src="<köke göre>/ortak/ara-balon.js" defer></script> (tools/ortak_enjekte.mjs ekler).
   Bağımlılıksız; stil bu dosyada (tek istek). Ders Kitaplığı'nın arama / çekmece motorunu (arama, kavram, terim kartı, sözlük,
   mercekler, pusula) gömülü kipte iframe'de açar: ders-kitapligi/?gomulu=1#<kitap>/k/<görünüm>. Ders Kitaplığı'nın kendi
   sayfasında iframe yok: yerel çekmece açılır.
   Tetikler (yazı alanı dışında): boşluğa BASILI TUT (~450 ms) → panel aç / kapa, Esc kapatır; kısa basış sayfayı ilerletir
   (Shift+Boşluk geri — Shift yalnız boşluktan en az 90 ms önce basılmış ve bırakılmamışsa sayılır: TeamViewer'ın Shift fırtınası
   algıyı bozmaz); ÇİFT boşluk → klavyeyle gezinme kipi (ortak/klavye-gez.js, tembel yüklenir). Sayfa boşluğu kendisi işliyorsa
   (preventDefault) dokunulmaz. Balona dokun; teknik sözcük seçimi (fare) / telefonda basılı tutup seçme → bilinen terim / kavram
   ise kartı, değilse seçimin yanında «Ara» düğmesi (seçim silinmez, odak çalınmaz).
   Tutma çubuğu (panelin üstündeki hap): dokun → seçenek menüsü (Yüzen · Sağda / Solda böl ya da Alt panel · Sağa / Sola gizle ·
   Balona küçült · Kapat); sürükle → taşı, sağa / sola fırlat ya da kenara bırak → kenara gizlenir (yalnız ince dikey hap kalır;
   dokun / içeri sürükle → geri gelir). Yüzen pencerede kenar / köşe tutamakları üstüne gelince belirir.
   Gezinme çubukları (masa, ince işaretçi; her belgede, gömülü kitaplık dahil): ince, yuvarlak, yarı saydam, ok düğmesi yok,
   yalnız gezinirken ya da çubuğun üstüne gelince görünür.
   Depo (localStorage, try/catch): ab:durum {kenar, yo, gizli, kip, yan, p, ah, bw}, ab:kitap, ab:basili ('0' = basılı tut kapalı),
   ab:cift ('0' = çift boşluk kapalı), ab:secim ('0' = seçimle arama kapalı), ab:gizli ('1' = balon gizli); sessionStorage ab:kg
   ('1' = klavyeyle gez açık). Hareket: prefers-reduced-motion ve html[data-hareket=az]. */
(function () {
  'use strict';
  if (window.__araBalon) return;
  window.__araBalon = true;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  // Tam ekran kabuğu (ortak/kabuk.js): kabuk çerçevesi («abkabuk») sayfanın ASIL belgesidir (kabuk açıkken üst belgenin gövdesi görünmez) → arayüz burada kurulur.
  // UST = tarayıcının gerçek üst belgesi · ANA = arayüzün sahibi belge (üst belge ya da kabuk çerçevesi) · asilW() = iç çerçevenin isteklerini devrettiği pencere
  // (kabuk açıksa kabuk çerçevesi, değilse üst belge; çağrı anında bakılır).
  let KABUKTA = false; try { KABUKTA = !UST && window.name === 'abkabuk' && window.parent === window.top; } catch (e) { KABUKTA = false; }
  const ANA = UST || KABUKTA;
  const asilW = () => { if (ANA) return window; const T = window.top; try { if (T.document.documentElement.classList.contains('ab-kabuk-acik')) { const k = T.frames.abkabuk; if (k && k !== window && k.document) return k; } } catch (e) { /* başka köken */ } return T; };
  const BETIK = document.currentScript;
  const KOK = new URL('..', BETIK && BETIK.src ? BETIK.src : location.href).href;
  const SURUM = '9c'; // 9c: kisim.js (sol tık = o kısma özgü etkileşim) + tam ekran güvencesi · IST-013: tablette kalem ucu basılı tut → vurgu (kalem.js _birak), Ctrl+K / Ctrl×2 arama. IST-012: tablette seçim şeridi, ✂ kırp → yeni sayfa düğmesi, beyaz sayfa v2 (IST-011: sol tık basılı tut → vurgu)
  // ORT3 (3 Ara): değişen vurgu.js / ctrltik.js / pencere.js ve ara-sayfa.json ayrı damgayla (önbellekte eskisi kalmasın).
  // ORT4 (aşama 4): pencere.js (mini Geri), yuzen.js (iframe C iletimi), menu.js (pencere Geri), ctrltik.js + ara-sayfa.json + ara-dizin.json
  // (ders süzgeci, İngilizce), vurgu.js (tek görünür kod MTO 351E) değişti → '8d'. ESZ5 ARA5: SURUM (akici.js … öbür modüller) '8d'; ctrltik.js ve
  // yeni ara-kart.js (arama motoru + cevap kartı) '8e'.
  const SURUM3 = '9d'; // IST-013 kalem ucu basılı tut · IST-012 vurgu.js seçim şeridi + sessiz fotoğraflı not (IST-011 sol basılı tut)
  const SURUM_D = { 'ctrltik.js': '9c', 'yuzen.js': SURUM3, 'menu.js': '9f', 'ara-kart.js': '8g', 'kalem.js': '9q', 'kalem-cekirdek.js': 'x8', 'kalem-ayar.js': 'x5', 'esitle.js': 'e3', 'akici.js': '9d', 'vurgu.js': '9x', 'cark.js': 'c13', 'sade.js': '9f', 'terim.js': '9e', 'klavye-gez.js': '9c', 'kisim.js': 'k7', 'isaret.js': 'i6', 'kement.js': 'km5', 'kement-menu.js': 'km2', 'kement-eylem.js': 'km2', 'sayfam.js': 's1', 'ceviri.js': 'c1' }; // HIZ 11 Ara: '9c' = başarım düzeltmeleri // ARA5: ctrltik + ara-kart değişti → 8e
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* özel pencere */ } };
  const okuJ = (k) => { try { const x = JSON.parse(oku(k) || 'null'); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } };
  const okuS = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const yazS = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* yok */ } };
  const azHareket = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.dataset.hareket === 'az';
  const dar = () => innerWidth < 700;
  const genis = () => document.documentElement.clientWidth || innerWidth;
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  // kalem «açık» = kipli oturum ya da süren çizgi; kalem-yalnız oturum (html.abi-oto / kalem-oto / t9kalem-oto: parmak ve fare serbest) açık sayılmaz
  const kalemAcik = () => {
    const c = document.documentElement.classList;
    if (c.contains('abi-ciziyor') || c.contains('kalem-ciziyor') || c.contains('t9kalem-ciziyor')) return true;
    if (c.contains('abi-kalemde') || c.contains('kalem-acik') || c.contains('t9kalem-tahta')) return true;
    if (c.contains('t9kalem-acik')) return !c.contains('t9kalem-oto');
    if (c.contains('abi-kement')) return true; // kement kipi (ortak/kement.js): seçimi kement yapar, Seçince Ara balonu susar
    return !!document.querySelector('.abi-yuzey, .t9kalem-ortu');
  };
  const yaziAlani = (el) => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  const etkilesimli = (el) => !!(el && el.closest && el.closest('button, a[href], summary, select, [role=button], [role=tab], [role=slider], [role=switch], [role=checkbox], [role=menuitem], [role=menuitemradio], [tabindex]:not([tabindex="-1"]), input, textarea, video, audio'));
  const MODTUS = /^(Shift|Control|Alt|AltGraph|Meta|OS|CapsLock|Fn|NumLock)$/;
  const kgAcik = () => okuS('ab:kg') === '1';

  // ---------- gezinme çubukları: ince, yuvarlak, yalnız gezinirken / üstüne gelince (masa, ince işaretçi) ----------
  // Chrome'da standart scrollbar-width ayarlı öğede ::-webkit-scrollbar yok sayılır → sitelerdeki «thin» öğeler «auto»ya çekilir
  // (özgüllük +1 sınıf; «none» olanlar dokunulmaz). Firefox'ta standart özellikler.
  const SB_INCE = ['.og-cats', '.og-items', '.ak-ency .ep-eq', '.ak-ic ul', '.t9klavye-kart-govde', '.sahne-panel', '.gx-st-side', '.gx-side .gx-toc', '.gx .sbz', '.gx .sbs', '.gx .sba', '.gx .gx-sb-vis', '.gx .gx-sb-pan', '.sim-kap', '.serit', '.sec-oge', '.sec-kat', '.ck-sekme', '#toc', '.ck-ic', '#ck-ic'].map((s) => s + ':not(._ab)').join(',');
  const SB_CSS = `@media (hover:hover) and (pointer:fine){
@supports selector(::-webkit-scrollbar){
${SB_INCE}{scrollbar-width:auto}
::-webkit-scrollbar{width:11px;height:11px;background:transparent}
::-webkit-scrollbar-button{display:none;width:0;height:0}
::-webkit-scrollbar-track,::-webkit-scrollbar-track-piece{background:transparent;border:0;box-shadow:none}
::-webkit-scrollbar-corner,::-webkit-resizer{background:transparent}
::-webkit-scrollbar-thumb{background-color:transparent;border:3px solid transparent;background-clip:padding-box;border-radius:99px;min-height:40px;min-width:40px}
[data-ab-sb]::-webkit-scrollbar-thumb{background-color:var(--ab-sb,rgba(116,124,136,.5))}
::-webkit-scrollbar-thumb:hover{background-color:var(--ab-sb-ust,rgba(96,104,116,.74));border-width:2px}
::-webkit-scrollbar-thumb:active{background-color:var(--ab-sb-ust,rgba(86,94,106,.82));border-width:2px}
}
@supports not selector(::-webkit-scrollbar){
*{scrollbar-width:thin}
:root{scrollbar-color:transparent transparent}
[data-ab-sb]{scrollbar-color:var(--ab-sb,rgba(116,124,136,.55)) transparent}
}
:root[data-theme=dark],:root.dark,:root[data-tema=koyu]{--ab-sb:rgba(176,186,200,.42);--ab-sb-ust:rgba(196,206,220,.66)}
}
::selection{background:rgba(120,120,128,.27)}
:root[data-theme=dark] ::selection,:root.dark ::selection,:root[data-tema=koyu] ::selection{background:rgba(235,235,245,.26)}`;
  function sbKur() {
    if (document.getElementById('ab-sb')) return;
    const st = document.createElement('style'); st.id = 'ab-sb'; st.textContent = SB_CSS; (document.head || document.documentElement).appendChild(st);
    if (!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches)) return;
    let webkit = false; try { webkit = CSS.supports('selector(::-webkit-scrollbar)'); } catch (e) { webkit = false; }
    const zam = new Map(), gorulen = new WeakSet(), sonG = new WeakMap();
    const goster = (el, ms) => {
      if (!el || el.nodeType !== 1) return;
      // HIZ (14 Ara, PC): akıcı tekerlek her karede «scroll» doğurur; çubuk zaten görünürken zamanlayıcı en çok 200 ms'de bir yenilenir
      const z = performance.now(); if (zam.has(el) && z - (sonG.get(el) || 0) < 200) return; sonG.set(el, z);
      if (webkit && !gorulen.has(el)) { gorulen.add(el); try { if (getComputedStyle(el).scrollbarWidth === 'thin') el.style.scrollbarWidth = 'auto'; } catch (e) { /* eski tarayıcı */ } }
      if (!el.hasAttribute('data-ab-sb')) el.setAttribute('data-ab-sb', '');
      clearTimeout(zam.get(el)); zam.set(el, setTimeout(() => { zam.delete(el); el.removeAttribute('data-ab-sb'); }, ms));
    };
    addEventListener('scroll', (e) => goster(e.target === document ? document.documentElement : e.target, 950), { capture: true, passive: true });
    let raf = 0, sonE = null, sbRw = 0, sbRwZ = 0, sbH = null, sbHZ = 0, sbG = []; // işaretçi bir gezerin çubuk şeridine gelince
    addEventListener('resize', () => { sbRw = 0; sbH = null; }, { passive: true });
    addEventListener('mousemove', (e) => {
      sonE = e; if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0; const ev = sonE; if (!ev) return;
        // HIZ (11 Ara): kök genişliği ve hedefin gezen ataları önbellekte (aynı öğe üstünde gezerken her karede düzen okunmaz)
        const R = document.documentElement, z = performance.now();
        if (!sbRw || z - sbRwZ > 1500) { sbRw = R.clientWidth; sbRwZ = z; }
        if (ev.clientX >= sbRw - 1) { if (R.scrollHeight > innerHeight + 2) goster(R, 800); return; }
        if (ev.target !== sbH || z - sbHZ > 1500) {
          sbH = ev.target; sbHZ = z; sbG = [];
          let n = ev.target;
          for (let i = 0; n && n.nodeType === 1 && n !== document.body && i < 7; i++, n = n.parentElement) {
            if (n.clientWidth && n.offsetWidth - n.clientWidth > 6 && n.scrollHeight > n.clientHeight + 2) sbG.push(n);
          }
        }
        for (const n of sbG) {
          const r = n.getBoundingClientRect();
          if (ev.clientX >= r.left + n.clientLeft + n.clientWidth - 1 && ev.clientX <= r.right) { goster(n, 800); return; }
        }
      });
    }, { passive: true });
  }
  sbKur();

  // ---------- klavyeyle gezinme kipi (tembel modül) ----------
  let kgSoz = null;
  function kgYukle(sonra) {
    if (window.__klavyeGez) { if (sonra) sonra(window.__klavyeGez); return; }
    if (!kgSoz) kgSoz = new Promise((coz) => { const s = document.createElement('script'); s.src = `${KOK}ortak/klavye-gez.js?v=${SURUM_D['klavye-gez.js'] || SURUM}`; s.async = true; s.onload = () => coz(window.__klavyeGez || null); s.onerror = () => { kgSoz = null; coz(null); }; (document.head || document.documentElement).appendChild(s); });
    kgSoz.then((K) => { if (K && sonra) sonra(K); });
  }
  window.__abKgYukle = kgYukle;
  // ---------- IST-010 (8 Ara): sitedeki PDF'ler sitenin PDF görüntüleyicisinde açılır (ortak/pdf/) → vurgu, not, kalem, Ctrl+Boşluk, sağ tık PDF'te de ----------
  (function () {
    const GOR = KOK + 'ortak/pdf/';
    const cevir = () => {
      for (const a of document.querySelectorAll('a[href*=".pdf"]:not([data-ab-pdf-ham])')) {
        let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { continue; }
        if (u.origin !== location.origin || !/\.pdf$/i.test(u.pathname) || !u.href.startsWith(KOK)) continue;
        const s = /(?:^|[#&])page=(\d+)/.exec(u.hash);
        a.href = GOR + (s ? '?s=' + s[1] : '') + '#/' + u.pathname.slice(new URL(KOK).pathname.length);
        a.dataset.abPdfHam = u.href;
      }
    };
    let z = 0; const plan = () => { if (!z) z = setTimeout(() => { z = 0; cevir(); }, 400); };
    const kur = () => { cevir(); try { new MutationObserver(plan).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* yok */ } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur, { once: true }); else kur();
  })();
  // ---------- ETK7-B vurgu + not: ortak/vurgu.js boşta yüklenir (her belgede, gömülü kitaplık dahil) ----------
  (function () { const yukle = () => { if (window.__abVurgu || document.getElementById('abv-betik')) return; const s = document.createElement('script'); s.id = 'abv-betik'; s.src = `${KOK}ortak/vurgu.js?v=${SURUM_D['vurgu.js'] || SURUM3}`; s.async = true; (document.head || document.documentElement).appendChild(s); }; const bos = window.requestIdleCallback || ((f) => setTimeout(f, 900)); const basla = () => bos(yukle, { timeout: 2500 }); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla, { once: true }); else basla(); })();

  // ETK7 (A): kalem her yerde (ortak/kalem.js) · Ctrl+tık ayrı pencere + Ctrl+Boşluk (ortak/ctrltik.js) · telefonda tam ekran (ortak/tamekran.js) — tembel, boşta
  const etk7Yukle = (ad) => { const s = document.createElement('script'); s.src = `${KOK}ortak/${ad}?v=${SURUM_D[ad] || SURUM}`; s.async = true; (document.head || document.documentElement).appendChild(s); return s; };
  // ÇEVİRİ (1 Oca): seçilen yazının Türkçesi ↔ İngilizcesi (ortak/ceviri.js) — her belge; betik ilk istekte yüklenir. x: metin ya da Range
  let cevSoz = null;
  window.__abCevir = (x, r) => { // seçim hemen kalkabilir → kutu şimdi ölçülür
    if (!r && x && x.getBoundingClientRect) { try { r = x.getBoundingClientRect(); } catch (e) { r = null; } }
    if (!cevSoz) cevSoz = new Promise((coz, red) => { const s = etk7Yukle('ceviri.js'); s.onload = () => (window.AbCeviri ? coz(window.AbCeviri) : red()); s.onerror = () => { s.remove(); red(); }; });
    return cevSoz.then((C) => C.goster(x, r), () => { cevSoz = null; return null; });
  };
  // ETKİLEŞİM (8a): sitenin bağlam menüsü + ipucu (menu.js) · yüzen pencere taşı / boyut + sürükleyerek sırala (yuzen.js) · formül terimleri (terim.js; formül yoksa boşta bekler) — her belge, hemen
  // FERAH (11 Ara): site geneli yazı standardı (ortak/ferah.css) — sayfa kendi <link> satırını taşımıyorsa buradan eklenir
  if (!document.querySelector('link[href*="ortak/ferah.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `${KOK}ortak/ferah.css?v=1`; (document.head || document.documentElement).appendChild(l); }
  etk7Yukle('menu.js'); etk7Yukle('yuzen.js'); etk7Yukle('terim.js');
  // KISIM: sol tık / tek dokunuş = o kısma özgü hap (ortak/kisim.js → AbKisim) — her belge, hemen (ilk etkileşimden önce hazır)
  // İŞARET: sitenin tek işaret sözlüğü (emoji + renk) ve deposu (ortak/isaret.js → AbIsaret) — her belge, hemen
  if (!window.AbIsaret) etk7Yukle('isaret.js');
  if (!window.AbKisim) etk7Yukle('kisim.js');
  // ÇARK (IST-014): sitenin gezinme + araç girişi (ortak/cark.js; yanındaki cark-*.js dosyalarını kendi sürüm ekiyle kendisi yükler).
  // Akademi uygulamasının kökünde de yüklenir; çark orada kendi «uygulama» kipine geçer (cark-eylem.js). Kökte «?cark=0» → çarksız eski yol (sınamalar için).
  const uygKok = () => { try { return document.documentElement.getAttribute('data-ab-kalem') === 'uygulama' || !!window.__akKomutTus || !!document.querySelector('meta[name="atmosfer-akademisi"][content="tek-kok"]'); } catch (e) { return false; } };
  if (!(uygKok() && /[?&]cark=0\b/.test(location.search))) etk7Yukle('cark.js');
  let kalemIstendi = false; // kalem.js tek kez yüklenir: boşta yükleyici de kalemin ilk dokunuşu da bunu çağırır
  // IST-006: gömülü Ders Kitaplığı (arama balonu / yüzen panel iframe'i) da okuma yüzeyidir → kalem orada da çizer
  // KALEM X (11 Ara): kalem çekirdeği (ortak/kalem-cekirdek.js → window.AbKalemX: ayar + görev + hareket) her belgede, iframe'ler dahil.
  // Kalem kullanılan ya da kalem ayarı yapılmış cihazda hemen; değilse ilk kalem olayında ya da kalem.js ile birlikte. Tek betik: #abx-betik (kalem.js aynı kimliğe bakar).
  const cekirdekYukle = () => { if (window.AbKalemX || document.getElementById('abx-betik')) return; const s = document.createElement('script'); s.id = 'abx-betik'; s.src = `${KOK}ortak/kalem-cekirdek.js?v=${SURUM_D['kalem-cekirdek.js']}`; s.async = true; (document.head || document.documentElement).appendChild(s); };
  if (oku('ab:kalem-x') != null || oku('ab:kalem-gordu') === '1') cekirdekYukle();
  else { const ilkKalem = (e) => { if (e.pointerType !== 'pen') return; removeEventListener('pointerdown', ilkKalem, true); removeEventListener('pointermove', ilkKalem, true); cekirdekYukle(); }; addEventListener('pointerdown', ilkKalem, { capture: true, passive: true }); addEventListener('pointermove', ilkKalem, { capture: true, passive: true }); }
  const kalemYukle = () => { if (kalemIstendi || window.AbKalem) return; // IST-010: iframe'lerde de (tam ekran kabuk, pencere, PDF)
    kalemIstendi = true; cekirdekYukle(); etk7Yukle('kalem.js'); };
  { const ylt = /^abpn:/.test(window.name || ''), bos = window.requestIdleCallback || ((f) => setTimeout(f, 1200)); if (ylt) etk7Yukle('ctrltik.js'); if (!window.__abTamEkran) etk7Yukle('tamekran.js'); /* güvence: sayfa kendisi yüklemediyse buradan (her belgede; iframe'de dosya yalnız üst belgeye iletir) */ etk7Yukle('son-bak.js'); etk7Yukle('sayfam.js'); /* «Sayfam'a ekle»: kısım menüsüne AbKisim.ekle ile bağlanır */ etk7Yukle('not-menu.js'); bos(() => { if (!ylt) etk7Yukle('ctrltik.js'); kalemYukle(); }, { timeout: 4000 }); } // ARA5 A6: tam ekran düğmesi beklemeden // etk7a-yukle
  // KEMENT (24 Ara): evrensel seçim aracı (ortak/kement.js → AbKement) + seçim hapı (kement-menu.js) + eylemler (kement-eylem.js).
  // Yalnız arayüzün sahibi belgede (üst belge ya da tam ekran kabuk çerçevesi); pencere içi / gömülü çerçevelerde yüklenmez.
  // Boşta (en geç 4 sn) yüklenir; S tuşuna ya da bir «seç» girişine daha önce basılırsa hemen. Üç dosyanın sırası önemsiz:
  // uydular AbKement.hazir / window.AbKementKuyruk ile bağlanır. window.__abKementAc(kip?): yükle + aç (kalem şeridi, çark).
  let kementIstendi = false, kementBitti = false; // kementBitti: çekirdek dosyası geldi ya da gelemedi; sonrasında AbKement yoksa beklenecek bir şey kalmamıştır
  const kementYukle = () => { if (kementIstendi || !ANA) return; kementIstendi = true; if (!window.AbKement) { const s = etk7Yukle('kement.js'); s.onload = s.onerror = () => { kementBitti = true; }; } else kementBitti = true; if (!window.AbKementMenu) etk7Yukle('kement-menu.js'); if (!window.AbKementEylem) etk7Yukle('kement-eylem.js'); };
  if (ANA) {
    window.__abKementAc = (kip) => { if (kementBitti && !window.AbKement) return false; /* çekirdek yok: çağıran kendi eski yoluna düşer */ kementYukle(); (window.AbKementKuyruk = window.AbKementKuyruk || []).push((K) => { try { K.ac(kip); } catch (e) { /* açılamadı */ } }); return true; };
    (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(kementYukle, { timeout: 4000 });
    const kementTus = (e) => { // çekirdek gelene dek S tuşu burada: çekirdeğin kendi koşullarıyla aynı (kement.js tus)
      if (window.AbKement) { removeEventListener('keydown', kementTus, true); return; }
      if (e.defaultPrevented || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.key !== 's' && e.key !== 'S')) return;
      const t = e.target; if (t && t.nodeType === 1 && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || (t !== document.body && t.closest && t.closest('.abi-ui, .abm, .abks, .abv-ui, .ab-menu')))) return;
      if (uygKok() || window.__t9sagtik === true || document.documentElement.classList.contains('t9klavye') || oku('ab:kement') === '0') return;
      e.preventDefault(); e.stopPropagation(); removeEventListener('keydown', kementTus, true); window.__abKementAc();
    };
    addEventListener('keydown', kementTus, true);
  }
  // ---------- kalemin ilk dokunuşu: kalem.js henüz yoksa olaylar kuyruğa girer, kalem.js hemen yüklenir ve kuyruğu oynatır ----------
  // window.__abKalemErken = [{x, y, t, pid, basinc, tus, tip: 'bas' | 'tasi' | 'bit' | 'iptal'}] (kalem.js erkenOynat ile aynı alanlar);
  // kalem.js devralınca kuyruk { devralindi: true } olur ve buradaki işleyiciler susar.
  // KALEM X: iframe belgelerinde de çalışır (eskiden «!UST» dönüşünden sonraydı). Kalemin görevi «parmak gibi» ise kuyruk dolmaz;
  // «yalnız çizim / vurgu + çizim» ise «kalemle doğrudan yaz» kapalıyken de dolar (çekirdek o görevlerde açık sayar).
  {
    const kalemX = () => { try { const X = window.AbKalemX; return X ? X.hepsi() : null; } catch (e) { return null; } };
    const kalemOto = (A) => {
      if (A) return A.rol !== 'fare' && !!A.oto;
      // çekirdek henüz yüklenmedi: görev ayarı varsa kuyruk dolar, kararı kalem.js oynatırken verir
      try { const a = JSON.parse(oku('ab:kalem-ayar') || 'null'); return !(a && a.oto === false) || oku('ab:kalem-x') != null; } catch (e) { return true; }
    };
    let izPid = null;
    const kuyruk = () => {
      let q = null; try { q = window.__abKalemErken; } catch (e) { q = null; }
      if (q && q.devralindi) return null;
      if (!Array.isArray(q)) { q = []; window.__abKalemErken = q; }
      return q;
    };
    const koy = (e, tip) => {
      const q = kuyruk(); if (!q) { izPid = null; return; }
      if (tip === 'tasi' && q.length >= 800) return; // sınır: uzun bekleyişte bellek şişmesin (bitiş her zaman girer)
      q.push({ x: e.clientX, y: e.clientY, t: e.timeStamp, pid: e.pointerId, basinc: e.pressure, tus: e.buttons, tip });
    };
    addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'pen' || window.AbKalem) return;
      const A = kalemX(); if (!kalemOto(A)) return;
      if (yaziAlani(e.target) && !(A && (A.rol === 'ciz' || A.rol === 'cizvurgu') && !A['rol.yazi'])) return; // yazı alanı: yalnız «kalem tıklamaz» görevinde çizilir
      if (!kuyruk()) return;
      izPid = e.pointerId; koy(e, 'bas'); kalemYukle();
    }, { capture: true, passive: true });
    addEventListener('pointermove', (e) => {
      if (izPid == null || e.pointerId !== izPid) return;
      if (window.AbKalem && !Array.isArray(window.__abKalemErken)) { izPid = null; return; }
      let L = null; try { L = e.getCoalescedEvents ? e.getCoalescedEvents() : null; } catch (x) { L = null; }
      if (L && L.length) L.forEach((c) => koy(c, 'tasi')); else koy(e, 'tasi');
    }, { capture: true, passive: true });
    const bit = (tip) => (e) => { if (izPid == null || e.pointerId !== izPid) return; izPid = null; koy(e, tip); };
    addEventListener('pointerup', bit('bit'), { capture: true, passive: true });
    addEventListener('pointercancel', bit('iptal'), { capture: true, passive: true });
  }
  // SADE (2 Ara): çift tık koruması + ortak içindekiler (ortak/sade.js) — hemen (çift tık ilk etkileşimden önce kurulmalı)
  etk7Yukle('sade.js');
  // 2 Ara: seçenek kümesi küçült/aç (kume.js) her belgede; soru-güdümlü anlatım (soru-anlat.js) verisi olan her belgede (Akademi dahil)
  etk7Yukle('kume.js');
  // 3 Ara: hafif momentumlu akıcı gezinme (masada tekerlek; dokunma / kalem yerel) — yalnız asıl belgede (üst belge ya da kabuk çerçevesi; pencere içi iframe'ler yerel kalır)
  if (ANA) etk7Yukle('akici.js');
  if (UST) etk7Yukle('esitle.js'); // IST-004: Ayarlar'da eşitleme açıksa bu sayfadaki girdiler de şifreli olarak buluta gider
  { const sa = () => { if (!window.AbSoruAnlat && (document.getElementById('sa-veri') || document.querySelector('.sa-kok[data-sa-src]'))) etk7Yukle('soru-anlat.js'); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sa, { once: true }); else sa(); }

  // ---------- boşluk: basılı tut (panel) · kısa (ilerlet) · çift (klavyeyle gez) ----------
  let sonTik = null;
  addEventListener('pointerdown', (e) => { sonTik = e.target; }, { capture: true, passive: true });
  function gezerBul(bas) {
    const R = document.scrollingElement || document.documentElement, ae = document.activeElement;
    let n = ae && ae !== document.body && ae !== document.documentElement ? ae : sonTik && sonTik.isConnected ? sonTik : bas;
    const yukari = (x) => { for (let i = 0; x && x.nodeType === 1 && x !== document.body && x !== document.documentElement && i < 40; i++, x = x.parentElement) { if (x.scrollHeight > x.clientHeight + 2) { const o = getComputedStyle(x).overflowY; if (o === 'auto' || o === 'scroll' || o === 'overlay') return x; } } return null; };
    let el = yukari(n);
    if (!el && R.scrollHeight <= R.clientHeight + 2) el = yukari(document.elementFromPoint(innerWidth / 2, innerHeight / 2)); // kök gezinmiyor (gömülü kitaplık): ortadaki gezer
    return el || R;
  }
  function ilerlet(yon, bas) {
    const el = gezerBul(bas), R = document.scrollingElement || document.documentElement, kok = el === R || el === document.body;
    const h = kok ? (window.visualViewport ? visualViewport.height : innerHeight) : el.clientHeight;
    const y0 = kok ? window.scrollY : el.scrollTop;
    (kok ? window : el).scrollBy({ top: yon * Math.max(40, Math.round(h * 0.875)), behavior: azHareket() ? 'auto' : 'smooth' });
    return { el: kok ? null : el, y0 };
  }
  function geriAl(s) { if (!s || s.y0 == null) return; const b = azHareket() ? 'auto' : 'smooth'; if (s.el) s.el.scrollTo({ top: s.y0, behavior: b }); else window.scrollTo({ top: s.y0, behavior: b }); }
  let tut = null, son = null, shiftT = 0, kgBek = 0, P = null;
  const ozelGirdi = (el) => !!el && ((el.classList && el.classList.contains('ab-girdi')) || el.id === 'ck-ara'); // panelin / kitaplığın arama kutusu
  const DUGME = 'button, summary, [role=button], [role=tab], [role=switch], [role=checkbox], [role=menuitem], [role=menuitemradio]';
  function uzunEylem() {
    if (!ANA) { try { P.AraBalon.uzun({ devral: true }); } catch (e) { /* üst yok */ } return; }
    dolumBitir();
    if (DK_YEREL) {
      const KD = window.__dkKenar; // çekmece kenara gizliyse basılı tut geri getirir (paneldeki gibi)
      if (KD && KD.gizli()) KD.getir(true);
      else if (document.body.classList.contains('ck-acik')) { const h = location.hash; if (h.includes('/k/')) location.hash = h.split('/k/')[0]; }
      else dkYerel({ odak: true });
      return;
    }
    if (acik && !kenarda) kapat(); else ac({ odak: true });
  }
  function kipCevir(on) {
    if (!ANA) { try { P.AraBalon.kip(); } catch (e) { /* üst yok */ } return; }
    const ac2 = on == null ? !kgAcik() : !!on;
    yazS('ab:kg', ac2 ? '1' : null);
    kgYukle((K) => { if (ac2) K.ac(); else K.kapat(); });
    if (ifr) { try { const w = ifr.contentWindow; if (w && w.__abKgYukle) w.__abKgYukle((K) => { if (ac2) K.ac(true); else K.kapat(true); }); } catch (e) { /* başka köken */ } }
  }
  // bellekteki klavyeyle gezme durumunu oturumdaki değere («ab:kg») eşler (kip başka belgede değiştiyse); açılırken kısa duyuru, kapanırken sessiz
  function kgEsle() {
    const on = kgAcik(), K0 = window.__klavyeGez;
    if (on) kgYukle((K) => { if (!K.acik()) K.ac('kisa'); });
    else if (K0 && K0.acik()) K0.kapat(true);
    if (ifr) { try { const w = ifr.contentWindow; if (on) { if (w && w.__abKgYukle) w.__abKgYukle((K) => K.ac(true)); } else if (w && w.__klavyeGez) w.__klavyeGez.kapat(true); } catch (e) { /* başka köken */ } }
  }
  function tutBitir() { if (tut) clearTimeout(tut.zm); tut = null; dolumBitir(); }
  function dolumBasla() { if (ANA && balon && !balon.hidden) balon.classList.add('ab-dolum'); }
  function dolumBitir() { if (ANA && balon) balon.classList.remove('ab-dolum'); }
  // yakalama evresi: tutulan boşluğun tekrarlarını yut, Shift'i izle, kipe ve menüye tuşları önce ver
  addEventListener('keydown', (e) => {
    { const M = window.AbMenu; if (M && M.__tus && M.__tus(e)) return; } // sitenin bağlam menüsü açıksa tuşlar önce ona (oklar, Enter, Esc, boşluk)
    { const C = window.AbCark; if (C && C.__tus && C.__tus(e)) return; } // çark: W basılı + oklar / E / Esc (çark açıkken ya da W tutulurken)
    if (e.key === 'Shift') { if (!shiftT) shiftT = performance.now(); return; }
    if (e.key === ' ') {
      if (tut) {
        if (!e.repeat && performance.now() - tut.t0 > 120) tutBitir(); // önceki bırakış başka belgeye gitmiş: yeni basış
        else { e.preventDefault(); e.stopImmediatePropagation(); return; }
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (ozelGirdi(e.target)) { // panelin kendi arama kutusu: boşluk yazılır; basılı tutulursa yazılan geri alınıp panel kapanır
        if (e.repeat) { e.preventDefault(); return; }
        if (oku('ab:basili') === '0') return;
        const g = e.target, onu = { v: g.value, s: g.selectionStart, e: g.selectionEnd };
        tut = { t0: performance.now(), girdi: true };
        tut.zm = setTimeout(() => { if (!tut) return; tut.uzun = true; try { g.value = onu.v; g.setSelectionRange(onu.s, onu.e); g.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) { /* yok */ } uzunEylem(); }, 450);
        return;
      }
      if (!e.repeat) { const ilk = e.preventDefault; e.__abBaska = false; e.__abIlk = ilk; e.preventDefault = function () { this.__abBaska = true; return ilk.call(this); }; }
      return;
    }
    if (tut && !MODTUS.test(e.key)) { clearTimeout(tut.zm); tut.uzun = true; dolumBitir(); }
    if (ANA && menuAcikMi() && menuTus(e)) return;
    if (e.key === 'Escape' && escTus(e)) return;
    const K = window.__klavyeGez;
    if (K && K.acik() && K.tus(e)) return;
  }, true);
  // kabarma evresi (pencerede en son): sayfa boşluğu kendisi işlemediyse karar
  addEventListener('keydown', (e) => {
    if (e.key !== ' ' || e.repeat || tut || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.__abBaska || e.defaultPrevented) return; // sayfa boşluğu kendisi işledi
    const t = e.target;
    if (yaziAlani(t) || kalemAcik()) return;
    const kip = kgAcik(), K = window.__klavyeGez;
    // odaktaki düğme: kısa basış onu çalıştırır (tarayıcı gibi), uzun basış paneli açar; bağ / sayfa: ilerletilir; ortam öğesi: dokunulmaz
    const dugme = t && t.closest ? t.closest(DUGME) : null;
    if (!kip && !dugme && etkilesimli(t) && !(t.closest && t.closest('a[href], [tabindex]'))) return;
    if (t && t.closest && t.closest('video, audio')) return;
    const basili = oku('ab:basili') !== '0', cift = oku('ab:cift') !== '0';
    if (!basili && !cift && !kip) return;
    const simdi = performance.now(), ilk = e.__abIlk || e.preventDefault;
    if (cift && son && simdi - son.t < 330) { // çift basış → klavyeyle gez
      ilk.call(e); tut = { t0: simdi, cift: true }; clearTimeout(kgBek); geriAl(son.g); son = null; kipCevir(); return;
    }
    ilk.call(e);
    tut = { t0: simdi, yon: shiftT && simdi - shiftT > 90 ? -1 : 1, hedef: t };
    const bu = tut;
    setTimeout(() => { if (tut === bu && e.__abBaska) tutBitir(); }, 0); // sonradan gelen bir işleyici boşluğu üstlendi
    if (basili) { tut.zm = setTimeout(() => { if (tut !== bu) return; bu.uzun = true; uzunEylem(); }, 450); if (ANA && !acik) setTimeout(() => { if (tut === bu && !bu.uzun) dolumBasla(); }, 150); }
    if (kip && K && K.varMi()) bu.kipte = true; else if (dugme) bu.dugme = dugme;
  }, false);
  addEventListener('keyup', (e) => {
    if (e.key === 'Shift') { shiftT = 0; return; }
    if (e.key !== ' ' || !tut) return;
    const t = tut; tutBitir();
    if (t.girdi) { if (t.uzun) e.preventDefault(); return; }
    e.preventDefault();
    if (t.uzun || t.cift) return;
    const K = window.__klavyeGez;
    if (t.kipte && K && K.varMi()) { son = { t: performance.now(), g: null }; kgBek = setTimeout(() => { son = null; if (!K.bosluk()) ilerlet(t.yon, t.hedef); }, 300); return; }
    if (t.dugme) { const d = t.dugme; son = { t: performance.now(), g: null }; kgBek = setTimeout(() => { son = null; if (d.isConnected) d.click(); }, 300); return; } // düğmeyi tarayıcı gibi çalıştır (çift basış payı kadar sonra)
    son = { t: performance.now(), g: ilerlet(t.yon, t.hedef) };
  }, true);
  addEventListener('blur', () => { tutBitir(); shiftT = 0; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { tutBitir(); shiftT = 0; } });
  function escTus(e) {
    if (e.defaultPrevented) return false;
    const K = window.__klavyeGez, kip = !!(K && K.acik());
    if (kip && K.birakabilir(e)) { e.preventDefault(); e.stopImmediatePropagation(); K.birak(); return true; }
    if (!ANA) return false; // gömülü kitaplık Esc'i kendisi üst pencereye iletir
    if (acik && pencere && !(yaziAlani(e.target) && !pencere.contains(e.target))) { e.preventDefault(); kapat(); return true; }
    if (DK_YEREL && document.body.classList.contains('ck-acik')) return false; // Ders Kitaplığı çekmecesini kendisi kapatır
    if (kip && !yaziAlani(e.target)) { e.preventDefault(); kipCevir(false); return true; }
    return false;
  }

  // ---------- iframe içi (gömülü kitaplık): yalnız gezinme çubuğu + tetiklerin üst pencereye iletilmesi + kip ----------
  // (tam ekran kabuğunun çerçevesi iframe sayılmaz: ANA; onun içindeki çerçeveler seçimi asıl belgeye, yani kabuk çerçevesine iletir)
  if (!ANA) {
    try { P = window.parent && window.parent.AraBalon ? window.parent : null; } catch (e) { P = null; }
    if (P && kgAcik()) kgYukle((K) => K.ac(true));
    // KURAL 29: pencere (Ctrl + tık / yüzen) ve çekmece içindeki seçim de aranır → seçim üst belgeye iletilir (aynı köken; balonu üst belge gösterir,
    // koordinat üst belgeninkine çevrilir). Seçim kalkınca / iç belge ötelenince / belge kapanınca boş ileti balonu temizler.
    const ustPost = (o) => { try { asilW().postMessage(Object.assign({ ab: 'secim' }, o), location.origin); } catch (e) { /* başka köken */ } };
    const ustKoord = (r) => {
      let x = 0, y = 0;
      try { const A = asilW(); for (let w = window; w !== A && w !== w.top; w = w.parent) { const f = w.frameElement; if (!f) return null; const q = f.getBoundingClientRect(); x += q.left + f.clientLeft; y += q.top + f.clientTop; } } catch (e) { return null; }
      return { left: r.left + x, top: r.top + y, right: r.right + x, bottom: r.bottom + y };
    };
    let disVar = false, disZ = 0, disC = 0, disDokun = false;
    const disTemizle = () => { if (disVar) { disVar = false; ustPost({ t: '' }); } };
    const disBak = () => {
      if (oku('ab:secim') === '0') return;
      const s = window.getSelection();
      if (!s || s.isCollapsed || !s.rangeCount) { disTemizle(); return; }
      const n = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement);
      if (!n || yaziAlani(n)) return;
      const t = s.toString().replace(/\s+/g, ' ').trim(); if (!t) return;
      let r = null; try { r = ustKoord(s.getRangeAt(0).getBoundingClientRect()); } catch (e) { r = null; }
      disVar = true; ustPost({ t: t.slice(0, 1501), r });
    };
    document.addEventListener('mouseup', (e) => { if (e.button === 0 && !disDokun) setTimeout(disBak, 20); }, { passive: true });
    document.addEventListener('touchstart', () => { disDokun = true; }, { passive: true, capture: true });
    document.addEventListener('touchend', () => { disDokun = false; clearTimeout(disZ); disZ = setTimeout(disBak, 420); }, { passive: true, capture: true });
    document.addEventListener('selectionchange', () => { if (disDokun || !disVar) return; clearTimeout(disC); disC = setTimeout(() => { const s = window.getSelection(); if (!s || s.isCollapsed) disTemizle(); }, 200); });
    addEventListener('scroll', disTemizle, { passive: true, capture: true });
    addEventListener('pagehide', disTemizle);
    // ---------- E8 (3 Ara): pencere içi (iframe) sayfada bağa Ctrl / ⌘ + tık ya da orta tık → YENİ TARAYICI SEKMESİ ----------
    // Yüzen pencerede, arama panelinde ya da gömülü kitaplıkta açılmış sayfada bir bağ (ve kitaplık arama sonucunun eylemi, [data-soru], [data-git],
    // [data-ck]) Ctrl (⌘) + tıkla ya da tekerlekle tıklanınca o sayfa yeni sekmede açılır: window.open(adres, '_blank', 'noopener'); gömülü kip
    // parametreleri (gomulu, pn; gömülü adresteyse F10 ders süzgeci «ders» de) atılır, tam sayfa açılır. Düz tık iframe içinde gezmeyi sürdürür. Bağ olmayan bloklarda Ctrl + tık eskisi gibi
    // (ctrltik.js: ayrı pencere). Bu olay işleyicileri ctrltik.js, vurgu.js ve gömülü kitaplığın kendi işleyicilerinden ÖNCE kurulur (yakalama evresi).
    {
      const temiz = (h) => { try { const u = new URL(h, location.href); if (!/^https?:$/.test(u.protocol)) return null; const g = u.searchParams.has('gomulu'); u.searchParams.delete('gomulu'); u.searchParams.delete('pn'); if (g) u.searchParams.delete('ders'); return u.href; } catch (e) { return null; } };
      const yaziMi = (t) => !!t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
      const dkMi = () => !!window.__dkGomulu || document.documentElement.classList.contains('dk-gomulu');
      const hashAl = () => { let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { /* bozuk */ } return h; };
      const onEk = () => hashAl().split('/k/')[0].replace(/\/+$/, '');
      const kitapAl = () => { try { const k = window.__dkGomulu && window.__dkGomulu.kitap(); if (k) return k; } catch (e) { /* yok */ } return onEk().split('/')[0]; };
      const yerel = (hash) => temiz(location.pathname + location.search + hash);
      const dkEylem = (b) => { // kitaplık arama sonucunun önizlemesindeki eylem düğmesi
        const kb = b.dataset.kb || '';
        if (b.dataset.ar === 'ck' && b.dataset.ck2) return yerel(`#${kb || onEk() || kitapAl()}/k/${b.dataset.ck2}`);
        if (b.dataset.ar === 'ak' && b.dataset.h) return yerel(`#${kb || kitapAl()}/${b.dataset.h}`);
        return null;
      };
      // t → { url } | { satir } (kitaplık arama satırı: adresi önizlemesindeki ilk eylemden) | null
      function sekmeHedef(t) {
        if (!t || !t.closest || yaziMi(t)) return null;
        const a = t.closest('a[href]');
        if (a) { const h = (a.getAttribute('href') || '').trim(); if (!h || h === '#' || /^javascript:/i.test(h) || a.hasAttribute('download')) return null; const u = temiz(a.href); return u ? { url: u } : null; }
        if (dkMi()) {
          const e = t.closest('.ar-eylem[data-ar="ak"], .ar-eylem[data-ar="ck"]'); if (e) { const u = dkEylem(e); return u ? { url: u } : null; }
          const r = t.closest('.ar-sat'); if (r) return { satir: r };
          const s = t.closest('[data-soru], [data-ana]'); if (s && (s.dataset.soru || s.dataset.ana)) return { url: yerel(`#${kitapAl()}/${s.dataset.soru || s.dataset.ana}`) };
          const c = t.closest('[data-ck]'); if (c && c.dataset.ck) return { url: yerel(`#${onEk() || kitapAl()}/k/${c.dataset.ck}`) };
        }
        const g = t.closest('[data-git]');
        if (g && g.dataset.git) { const v = g.dataset.git.trim(); const u = temiz(v.startsWith('#') ? location.pathname + location.search + v : v); return u ? { url: u } : null; }
        return null;
      }
      function satirUrl(r) { // önizleme çizilmediyse bir kez aç-kapa (kitaplık çizer), sonra «Akışta göster» / «Çekmecede aç»
        const on = r.nextElementSibling, acikti = r.getAttribute('aria-expanded') === 'true';
        if (!on || !on.childElementCount) { r.click(); if (!acikti && r.getAttribute('aria-expanded') === 'true') r.click(); }
        const k = r.nextElementSibling; if (!k) return null;
        const b = k.querySelector('.ar-dug .ar-eylem[data-ar="ak"]') || k.querySelector('.ar-dug .ar-eylem[data-ar="ck"]') || k.querySelector('.ar-eylem[data-ar="ak"], .ar-eylem[data-ar="ck"]');
        return b ? dkEylem(b) : null;
      }
      const sekmeAc = (H) => { const u = H.url || (H.satir && satirUrl(H.satir)); if (!u) return false; try { window.open(u, '_blank', 'noopener'); } catch (e) { /* engellendi */ } return true; };
      addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || !e.isTrusted) return;
        const H = sekmeHedef(e.target); if (!H) return;
        e.preventDefault(); e.stopImmediatePropagation(); sekmeAc(H);
      }, true);
      // orta tuş: otomatik gezinme başlamasın, not kutusu açılmasın (vurgu.js), tarayıcı gömülü kipli adresi açmasın → temiz adres yeni sekmede
      addEventListener('mousedown', (e) => { if (e.button === 1 && sekmeHedef(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
      addEventListener('auxclick', (e) => {
        if (e.button !== 1) return;
        const H = sekmeHedef(e.target); if (!H) return;
        e.preventDefault(); e.stopImmediatePropagation(); sekmeAc(H);
      }, true);
    }
    return;
  }

  // (kalemin ilk dokunuşu kuyruğu yukarıda, «!UST» dalından önce: iframe belgelerinde de çalışır)

  const DK_YEREL = !!document.getElementById('cekmece') && !!document.getElementById('ck-ara'); // Ders Kitaplığı'nın kendi sayfası (yerel çekmece)
  const D_ON = () => ({ kenar: 'sag', yo: 0.74, gizli: false, kip: 'yuzen', yan: 'sag', p: null, ah: 0.6, bw: 0 });
  const D = Object.assign(D_ON(), okuJ('ab:durum'));
  const sakla = () => yaz('ab:durum', JSON.stringify(D));

  // ---------- kitap ipucu (hangi kitabın araması açılsın) ----------
  const YOL = { 'harita-okulu': 'mto302e', 'sinoptik-brifing': 'mto302e', 'hava-analizi-proje-rehberi': 'mto302e', 'hec-hms': 'mto316', 'hidrometeoroloji-quiz': 'mto316', 'cfd-temelleri': 'mto303e', 'bulut-fizigi-rehberi': 'mto342e' };
  const DERS = { 'mto-351': 'mto316', 'mto-316': 'mto316', 'mto-302': 'mto302e', 'mto-229': 'mto342e', 'mto-303': 'mto303e', 'mto-323': 'mto323' };
  function kitapIpucu() {
    const m = document.querySelector('meta[name="ara-kitap"]'); if (m && m.content) return m.content;
    const r = /(mto(?:302e|303e|316|323|342e))/i.exec(location.pathname + ' ' + location.hash); if (r) return r[1].toLowerCase();
    const s = /#\/ders\/(mto-\d+)/.exec(location.hash); if (s && DERS[s[1]]) return DERS[s[1]];
    const y = Object.keys(YOL).find((d) => location.pathname.includes('/' + d + '/')); if (y) return YOL[y]; // alt sitenin dersi
    return oku('ab:kitap') || 'mto316';
  }

  // ---------- stil ----------
  const YAY = 'cubic-bezier(.22,1.16,.36,1)', AKIS = 'cubic-bezier(.2,.8,.2,1)';
  const CSS = `
.ab-balon{position:fixed;left:0;top:0;z-index:2147482000;width:var(--ab-b,54px);height:var(--ab-b,54px);border-radius:50%;border:0;margin:0;padding:0;display:grid;place-items:center;background:#1d5fd6;color:#fff;box-shadow:0 6px 20px #0f2a5c55,0 1px 3px #0003;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;will-change:transform;opacity:.96}
.ab-balon:hover{opacity:1}.ab-balon:focus-visible{outline:3px solid #f59e0b;outline-offset:3px}
.ab-balon svg{width:46%;height:46%;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;pointer-events:none}
.ab-balon::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:3px solid rgba(29,95,214,.5);opacity:0;transform:scale(.84);pointer-events:none}
.ab-balon.ab-dolum::after{animation:abDolum .3s cubic-bezier(.3,.7,.3,1) forwards}
@keyframes abDolum{to{opacity:1;transform:scale(1.04)}}
.ab-balon.ab-tasiniyor{opacity:1;box-shadow:0 12px 32px #0f2a5c66}
.ab-balon.ab-gizle{opacity:0;pointer-events:none}
.ab-pencere{position:fixed;z-index:2147482001;left:0;top:0;display:flex;flex-direction:column;background:#fff;color:#111827;border:1px solid rgba(15,23,42,.11);border-radius:14px;box-shadow:0 28px 70px -18px rgba(15,23,42,.38),0 8px 22px -10px rgba(15,23,42,.2);overflow:hidden;transform-origin:50% 50%;transition:transform .26s ${AKIS},opacity .2s ease;will-change:transform,opacity;font:16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;contain:layout paint}
.ab-pencere[hidden]{display:none!important}
.ab-pencere.ab-kapali{transform:scale(.06);opacity:0;pointer-events:none}
.ab-tut{flex:none;position:relative;display:block;width:100%;height:20px;margin:0;padding:0;border:0;border-radius:0;background:#f6f8fb;cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
.ab-tut::before{content:"";position:absolute;left:50%;top:8px;width:38px;height:5px;margin-left:-19px;border-radius:99px;background:rgba(60,66,78,.26);transition:background .18s,width .2s ${YAY},margin .2s ${YAY}}
.ab-tut:hover::before,.ab-tut:focus-visible::before,.ab-tut[aria-expanded=true]::before,.ab-tutuldu .ab-tut::before{background:rgba(60,66,78,.52);width:50px;margin-left:-25px}
.ab-tut:focus-visible{outline:none;box-shadow:inset 0 0 0 2px #1d5fd6}
.ab-tutuldu .ab-tut{cursor:grabbing}
html.ab-dar .ab-tut{height:26px}html.ab-dar .ab-tut::before{top:11px;width:44px;margin-left:-22px}
@media (pointer:coarse){.ab-tut{height:28px}.ab-tut::before{top:12px;width:46px;margin-left:-23px}}
.ab-ust{display:flex;align-items:center;gap:6px;padding:2px 8px 8px 10px;border-bottom:1px solid #e6eaf0;background:#f6f8fb;touch-action:none;cursor:move}
.ab-girdi{flex:1;min-width:0;height:44px;border:1px solid #d3dbe6;border-radius:12px;padding:0 12px;font:inherit;font-size:17px;color:inherit;background:#fff;cursor:text;touch-action:manipulation;transition:border-color .16s,box-shadow .16s}
.ab-girdi:focus{outline:none;border-color:#1d5fd6;box-shadow:0 0 0 3px rgba(29,95,214,.18)}
.ab-d{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:transparent;color:#374151;display:grid;place-items:center;cursor:pointer;padding:0;text-decoration:none;transition:background .14s}
.ab-d:hover{background:#e8eef7}.ab-d:focus-visible{outline:2px solid #1d5fd6}
.ab-d svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ab-govde{position:relative;flex:1;min-height:0;background:#fff}
.ab-if{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}
.ab-kalkan{position:absolute;inset:0;display:none;cursor:move}
.ab-pencere.ab-tutuldu .ab-kalkan{display:block}
.ab-yuk{position:absolute;inset:auto 0 0 0;top:40%;text-align:center;color:#6b7280;margin:0;font-size:15px}
.ab-boy{position:absolute;z-index:4;touch-action:none}
.ab-boy[data-y=r]{top:18px;bottom:18px;right:0;width:5px;cursor:ew-resize}
.ab-boy[data-y=l]{top:18px;bottom:18px;left:0;width:5px;cursor:ew-resize}
.ab-boy[data-y=b]{left:18px;right:18px;bottom:0;height:5px;cursor:ns-resize}
.ab-boy[data-y=br]{right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize}
.ab-boy[data-y=bl]{left:0;bottom:0;width:18px;height:18px;cursor:nesw-resize}
.ab-boy[data-y=br]::after,.ab-boy[data-y=bl]::after{content:"";position:absolute;bottom:4px;width:9px;height:9px;border-bottom:2px solid rgba(90,100,115,.5);opacity:0;transition:opacity .2s}
.ab-boy[data-y=br]::after{right:4px;border-right:2px solid rgba(90,100,115,.5);border-bottom-right-radius:8px}
.ab-boy[data-y=bl]::after{left:4px;border-left:2px solid rgba(90,100,115,.5);border-bottom-left-radius:8px}
.ab-pencere:hover .ab-boy::after,.ab-pencere.ab-boyda .ab-boy::after{opacity:1}
html.ab-dar .ab-boy,html.ab-bol .ab-boy{display:none}
html.ab-bol:not(.ab-dar):not(.ab-sol) .ab-boy[data-y=l],html.ab-bol.ab-sol:not(.ab-dar) .ab-boy[data-y=r]{display:block;top:0;bottom:0}
html.ab-bol .ab-pencere{border-radius:0;box-shadow:-10px 0 40px #0f172a2a}
html.ab-bol.ab-sol .ab-pencere{box-shadow:10px 0 40px #0f172a2a}
html.ab-bol.ab-dar .ab-pencere{border-radius:18px 18px 0 0;box-shadow:0 -10px 40px #0f172a33}
@media (min-width:1100px){html.ab-bol.ab-acik:not(.ab-dar):not(.ab-kenarda):not(.ab-sol) body{margin-right:var(--ab-gen,420px)!important}html.ab-bol.ab-sol.ab-acik:not(.ab-dar):not(.ab-kenarda) body{margin-left:var(--ab-gen,420px)!important}}
.ab-menu{position:fixed;z-index:2147482010;left:0;top:0;min-width:214px;padding:5px;border-radius:12px;background:rgba(250,251,253,.84);-webkit-backdrop-filter:saturate(180%) blur(22px);backdrop-filter:saturate(180%) blur(22px);box-shadow:0 16px 44px -10px rgba(15,23,42,.36),0 0 0 .5px rgba(15,23,42,.18);color:#111827;font:14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transform-origin:50% 0;transition:transform .2s ${YAY},opacity .14s ease}
.ab-menu[hidden]{display:none!important}
.ab-menu.ab-kapali{opacity:0;transform:scale(.94) translateY(-4px);pointer-events:none}
.ab-mo{display:flex;align-items:center;gap:10px;width:100%;min-height:32px;margin:0;padding:0 10px;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:default;-webkit-tap-highlight-color:transparent}
.ab-mo svg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;opacity:.78}
.ab-mo .ab-mt{flex:1}
.ab-mo .ab-ms{font-size:12px;opacity:.5}
.ab-mo[aria-checked=true]::after{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.72}
.ab-mo:hover,.ab-mo:focus{outline:none;background:#1d5fd6;color:#fff}.ab-mo:hover svg,.ab-mo:focus svg{opacity:1}
.ab-ma{height:1px;margin:5px 8px;background:rgba(15,23,42,.1)}
@media (pointer:coarse){.ab-mo{min-height:44px;font-size:16px}.ab-menu{min-width:236px}}
.ab-kulak{position:fixed;z-index:2147482003;left:0;top:0;width:44px;height:120px;margin:0;padding:0;border:0;background:transparent;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;opacity:0;transition:opacity .2s ease}
.ab-kulak[hidden]{display:none}
.ab-kulak.ab-gor{opacity:1}
.ab-kulak::before{content:"";position:absolute;top:50%;width:6px;height:76px;margin-top:-38px;border-radius:99px;background:rgba(40,46,58,.5);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 4px 16px rgba(15,23,42,.22),0 0 0 .5px rgba(255,255,255,.6);transition:width .2s ${YAY},height .2s ${YAY},margin .2s ${YAY},background .18s}
.ab-kulak[data-yon=sag]::before{right:5px}.ab-kulak[data-yon=sol]::before{left:5px}
.ab-kulak:hover::before,.ab-kulak:focus-visible::before,.ab-kulak.ab-cekiliyor::before{width:8px;height:92px;margin-top:-46px;background:rgba(29,95,214,.9)}
.ab-kulak:focus-visible{outline:none}
.ab-ipucu{position:fixed;z-index:2147481999;top:0;bottom:0;width:14px;pointer-events:none;opacity:0;transition:opacity .16s}
.ab-ipucu[data-yon=sag]{right:0;background:linear-gradient(to left,rgba(29,95,214,.32),transparent)}
.ab-ipucu[data-yon=sol]{left:0;background:linear-gradient(to right,rgba(29,95,214,.32),transparent)}
.ab-ipucu.ab-gor{opacity:1}
.ab-cip{position:fixed;z-index:2147483400;left:0;top:0;display:flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border:1px solid #cfd8e3;border-radius:999px;background:#fff;color:#1d5fd6;font:600 15px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 6px 20px #0f172a2a;cursor:pointer;transition:opacity .16s;max-width:min(80vw,360px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ab-cip[hidden]{display:none}
.ab-cip button{display:inline-flex;align-items:center;gap:6px;min-width:0;min-height:38px;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer}.ab-cip button[hidden]{display:none}.ab-cip button span{overflow:hidden;text-overflow:ellipsis}.ab-cip button:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:8px}
.ab-cip .ab-cip-c{flex:none;padding:0 4px 0 10px;border-left:1px solid #cfd8e3}.ab-cip .ab-cip-a[hidden]+.ab-cip-c{border-left:0;padding:0 2px}
.ab-cip svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}
:root[data-theme=dark] .ab-pencere,:root[data-theme=dark] .ab-govde,:root[data-theme=dark] .ab-if{background:#0e131b;color:#e8edf4;border-color:#283244}
:root[data-theme=dark] .ab-ust,:root[data-theme=dark] .ab-tut{background:#161d28;border-color:#283244}
:root[data-theme=dark] .ab-tut::before{background:rgba(220,228,240,.3)}
:root[data-theme=dark] .ab-girdi{background:#0e131b;border-color:#3a475c;color:#e8edf4}
:root[data-theme=dark] .ab-d{color:#c9d3e1}:root[data-theme=dark] .ab-d:hover{background:#223047}
:root[data-theme=dark] .ab-cip{background:#161d28;border-color:#3a475c;color:#6ea2ff}
:root[data-theme=dark] .ab-menu{background:rgba(30,36,48,.84);color:#e8edf4;box-shadow:0 16px 44px -10px rgba(0,0,0,.6),0 0 0 .5px rgba(255,255,255,.14)}
:root[data-theme=dark] .ab-ma{background:rgba(255,255,255,.12)}
:root[data-theme=dark] .ab-kulak::before{background:rgba(220,228,240,.55)}
.ck-yz-kose{background:none!important}
.ck-yz-kose::after{content:"";position:absolute;right:7px;bottom:7px;width:11px;height:11px;border-right:2px solid rgba(90,100,115,.5);border-bottom:2px solid rgba(90,100,115,.5);border-bottom-right-radius:9px;opacity:0;transition:opacity .2s;pointer-events:none}
#cekmece:hover .ck-yz-kose::after,body.ck-surukle .ck-yz-kose::after{opacity:1}
html.ab-kume-sol .ab-balon,html.ab-kume-sol .abi-dug,html.ab-kume-sol .ab-kulak{opacity:0!important;pointer-events:none!important}
.abi-dug,.abb-kdug,.abc-kolon{transition-property:opacity,translate;transition-duration:.2s}
html.ab-kume-cekik .ab-balon{translate:var(--ab-cek,0px) 0}
html.ab-kume-cekik .abi-dug,html.ab-kume-cekik .abb-kdug,html.ab-kume-cekik .abc-kolon,html.ab-kume-cekik .abc-kulak{translate:var(--ab-cek,0px) 0;opacity:0!important;pointer-events:none!important}
.ab-az .ab-pencere,.ab-az .ab-balon,.ab-az .ab-cip,.ab-az .ab-menu,.ab-az .ab-kulak{transition:none!important}
.ab-az .ab-balon.ab-dolum::after{animation:none;opacity:1;transform:none}
@media print{.ab-balon,.ab-pencere,.ab-cip,.ab-menu,.ab-kulak,.ab-ipucu{display:none!important}}`;
  const IK = {
    ara: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/></svg>',
    geri: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    pn: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="7.5" width="13" height="13" rx="2.2"/><path d="M10 3.5h10.5V14"/></svg>',
    bol: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M14 4v16"/></svg>',
    bolSol: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M10 4v16"/></svg>',
    alt: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 12.5h18"/></svg>',
    yuz: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><rect x="11" y="10" width="8" height="7" rx="1.2"/></svg>',
    gizSag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7l5 5-5 5M13 7l5 5-5 5"/></svg>',
    gizSol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 7l-5 5 5 5M11 7l-5 5 5 5"/></svg>',
    balon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="11.2" cy="11.2" r="3.2"/><path d="m13.6 13.6 2.4 2.4"/></svg>',
    ac: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  };

  let balon = null, pencere = null, girdi = null, ifr = null, cip = null, acBag = null, kipDug = null, yukNot = null, tutEl = null;
  let menu = null, kulak = null, ipucu = null, kenarda = null;
  let acik = false, ifHazir = false, bekleyen = null, sonDurum = null;
  const gom = () => { try { return ifr && ifr.contentWindow && ifr.contentWindow.__dkGomulu; } catch (e) { return null; } };
  // satır içi geçiş: verilen süre sonra sınıf geçişlerine döner
  function gecis(el, deger, ms) { el.style.transition = deger; clearTimeout(el._gz); el._gz = setTimeout(() => { el.style.transition = ''; }, ms || 420); }

  function kur() {
    if (balon) return;
    const st = document.createElement('style'); st.id = 'ab-stil'; st.textContent = CSS; document.head.appendChild(st);
    balon = document.createElement('button');
    balon.type = 'button'; balon.className = 'ab-balon'; balon.innerHTML = IK.ara;
    balon.setAttribute('aria-label', 'Sitede ara (masada boşluğa basılı tut)'); balon.title = 'Ara · masada boşluğa basılı tut';
    if (oku('ab:gizli') === '1') balon.hidden = true;
    document.body.appendChild(balon);
    balonOlay(); balonYerle(false); kumeIzle(); cekilKur();
    if (DK_YEREL) { // Ders Kitaplığı: çekmece açıkken balon gizlenir (çekmece zaten arama paneli; içeriği örtmesin)
      const g = () => balon.classList.toggle('ab-gizle', document.body.classList.contains('ck-acik'));
      new MutationObserver(g).observe(document.body, { attributes: true, attributeFilter: ['class'] }); g();
    }
    addEventListener('resize', () => { balonYerle(false); if (acik) { pencereYerle(); if (kenarda) kenarYerle(); } menuKapat(false); }, { passive: true });
    if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (acik) pencereYerle(); }, { passive: true });
    // «ab:durum» başka bir belgede yazılınca (tam ekran kabuğunda gizli üst belge ↔ kabuk çerçevesi, ya da öbür sekme) bellekteki D tazelenir, yerleşim yenilenir:
    // tazelenmezse bu belgenin eski D'si bir sonraki yazışta öbür belgedeki değişikliği ezerdi (D bütün hâliyle yazılır).
    addEventListener('storage', (e) => {
      if (e.key !== null && e.key !== 'ab:durum') return;
      try { if (e.storageArea && e.storageArea !== localStorage) return; } catch (x) { return; }
      const y = Object.assign(D_ON(), okuJ('ab:durum'));
      if (JSON.stringify(y) === JSON.stringify(D)) return;
      for (const k of Object.keys(D)) delete D[k];
      Object.assign(D, y);
      balonYerle(false);
      if (pencere) { kipYaz(); if (acik) { pencereYerle(); if (kenarda) kenarYerle(); } }
    });
    // Tam ekran kabuğu kapanınca (asıl belgeye dönüş: üst belge yeniden görünür) klavyeyle gezme kipi oturumdaki değere eşlenir;
    // kip kabuk çerçevesinde açılmış / kapatılmış olabilir («ab:kg» iki belgenin ortağı, bellekteki durum belgeye özel).
    if (UST && window.MutationObserver) {
      const h = document.documentElement; let kbA = h.classList.contains('ab-kabuk-acik');
      new MutationObserver(() => { const a = h.classList.contains('ab-kabuk-acik'); if (kbA && !a) kgEsle(); kbA = a; }).observe(h, { attributes: true, attributeFilter: ['class'] });
    }
    if (!DK_YEREL) { const bos = window.requestIdleCallback || ((f) => setTimeout(f, 1500)); bos(() => pencereKur(), { timeout: 5000 }); } // pencere iskeleti boşta: ilk açılış takılmasın
    if (kgAcik()) kgYukle((K) => K.ac('kisa'));
  }

  // ---------- balon: sürükle → kenara yapış; dokun → aç ----------
  const bBoy = () => (dar() ? 56 : 52);
  // ---------- yüzen düğme kümesi (mavi ara balonu + kalem düğmesi) hiçbir düğmeyi örtmez ----------
  // Sağ kenarda --ab-sag (html üstünde; sayfa verir: yana yerleşik çekmece genişliği) kadar içeri durur; kümenin altında etkileşimli
  // bir öğe kalıyorsa dikeyde en yakın boş aralığa kayar (11 px adım, 3 sütun; kendi yüzeyleri ve sade.js çizgileri yok sayılır).
  const KUME_YOK = '.ab-balon, .abi-dug, .ab-ic, .abm, .abe, .abc-kolon, .abc-baloncuk, .abc-kulak';
  const KUME_ETK = 'a[href], button, input, select, textarea, summary, label, [role=button], [role=tab], [role=slider], [role=switch], [role=checkbox], [role=menuitem], [tabindex]:not([tabindex="-1"]), [onclick], .ab-kulak';
  const sagPay = () => { let v = 0; try { v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ab-sag')) || 0; } catch (e) { v = 0; } return Math.max(0, Math.min(v, genis() - 80)); };
  function kumeKutu(y, B) { // kümenin dikey aralığı: balon + (varsa) 10 px üstündeki 40 px kalem düğmesi (üstte yer yoksa altında)
    const dg = document.querySelector('.abi-dug');
    let ust = y, alt = y + B;
    // çark kolonu (.abc-kolon; çark kipinde kalem düğmesi ve ✂ gizlidir): balonun 10 px üstüne dizilir, boyu baloncuk sayısına bağlı
    const kol = document.querySelector('.abc-kolon');
    if (kol && !kol.hidden && kol.getClientRects().length) { const h = kol.getBoundingClientRect().height; ust = Math.min(ust, y - 10 - h); }
    if (dg && !dg.hidden && dg.getClientRects().length) {
      const dy = y - 50 < 60 ? y + B + 10 : y - 50; ust = Math.min(ust, dy); alt = Math.max(alt, dy + 40);
      // uygulamada (html[data-ab-kalem=uygulama]) kalem düğmesi yoktur, ✂ onun yerinde durur: üstünde ikinci bir düğme payı ayrılmaz
      const kd = document.documentElement.getAttribute('data-ab-kalem') === 'uygulama' ? null : document.querySelector('.abb-kdug');
      if (kd && !kd.hidden && dy - 48 >= 6) ust = Math.min(ust, dy - 48); // IST-012: ✂ kırp düğmesi kalemin üstünde
    }
    return { ust, alt };
  }
  function etkAlt(x, y) { // (x, y) noktasında kümenin altında kalan en üstteki yabancı öğe etkileşimli mi
    let L = []; try { const e1 = document.elementFromPoint(x, y); L = e1 ? [e1] : []; } catch (e) { return false; } /* v5.5e */
    const W = genis(), H = innerHeight;
    for (const el of L) {
      if (el.closest(KUME_YOK)) continue;
      const k = el.closest(KUME_ETK); if (!k) return false;
      const r = k.getBoundingClientRect(); return r.width * r.height < W * H * 0.25; // sayfa boyu kaplar (gezinme kabı) düğme sayılmaz
    }
    return false;
  }
  function bosY(x, y0, B, alt) { // v5.5e: tarama sırasında kümenin kendi yüzeyleri isabet sınamasına girmez
    const G = [...document.querySelectorAll(KUME_YOK)], P = G.map((e) => e.style.pointerEvents);
    G.forEach((e) => { e.style.pointerEvents = 'none'; });
    try { return bosY0(x, y0, B, alt); } finally { G.forEach((e, i) => { e.style.pointerEvents = P[i]; }); }
  }
  function bosY0(x, y0, B, alt) { // alt verilirse küme bu çizginin altına inmez; o kısıtla yer yoksa null
    const H = innerHeight, W = genis(), ADIM = 11, dolu = new Map();
    const sut = [x + 8, x + B / 2, x + B - 8].map((v) => sinir(Math.round(v), 1, W - 2));
    const satir = (i) => {
      if (!dolu.has(i)) { const yy = i * ADIM + ADIM / 2; let v = false; if (yy > 0 && yy < H) { for (const xx of sut) if (etkAlt(xx, yy)) { v = true; break; } } dolu.set(i, v); }
      return dolu.get(i);
    };
    const serbest = (y) => { const k = kumeKutu(y, B); if (alt != null && k.alt > alt) return false; for (let i = Math.floor((k.ust - 3) / ADIM); i <= Math.floor((k.alt + 3) / ADIM); i++) if (satir(i)) return false; return true; };
    if (serbest(y0)) return y0;
    const lo = 64, hi = H - B - 12;
    const t0 = performance.now(); /* v5.5d: süre bütçesi */
    for (let k = 1; k * ADIM <= H; k++) { if (performance.now() - t0 > 120) break; for (const y of [y0 + k * ADIM, y0 - k * ADIM]) if (y >= lo && y <= hi && serbest(y)) return y; }
    return alt != null ? null : y0; // boş aralık yok: kullanıcının yeri
  }
  // TAM5 (dk4_f4): Ders Kitaplığı'nda alttan açılan çekmece (telefon) açıkken balon gizlidir ama kalem düğmesi kümede kalır.
  // Küme çekmecenin ÜSTÜNDEKİ boşluğa oturur: çekmece içinde gezinirken sağ kenardaki ⇄ / satır düğmeleri kalem düğmesinin altına girmez.
  // Yan çekmece (masa), tam boy çekmece ya da üstte yer yoksa eski arama aynen işler.
  function ckAlt(B) {
    if (!DK_YEREL || acik || !document.body.classList.contains('ck-acik')) return null;
    const c = document.querySelector('#cekmece, .cekmece'); if (!c || !c.getClientRects().length) return null;
    const r = c.getBoundingClientRect();
    if (r.width < genis() * 0.9 || r.top < 64 + B + 8) return null;
    return Math.round(r.top) - 8;
  }
  function balonYerle(anim) {
    if (!balon) return;
    const B = bBoy(), W = genis(), H = innerHeight, sag = D.kenar === 'sol' ? 0 : sagPay();
    balon.style.setProperty('--ab-b', B + 'px');
    let y = Math.round(Math.max(64, Math.min(H - B - 12, D.yo * H)));
    const pay = D.gizli && !sag ? -Math.round(B * 0.42) : 12;
    const x = D.kenar === 'sol' ? pay : W - sag - B - pay;
    if (!balon.hidden && !acik && !balon.classList.contains('ab-tasiniyor')) { const a = ckAlt(B), y1 = a != null ? bosY(x, y, B, a) : null; y = y1 != null ? y1 : bosY(x, y, B); }
    const o = balon._yer, degisti = !o || o.x !== x || o.y !== y;
    balon._yer = { x, y };
    const yumusak = !azHareket() && (anim === true || (anim === 'kume' && degisti && o));
    balon.style.transition = yumusak ? `transform .24s ${AKIS},opacity .2s,translate .22s ${AKIS}` : `opacity .2s,translate .22s ${AKIS}`;
    balon.style.transform = `translate3d(${x}px,${y}px,0)`;
    balon.dataset.kenar = D.kenar; balon.classList.toggle('ab-yari', !!D.gizli && !sag);
  }
  // yeniden hesap: gezinme bitince (scrollend / 200 ms sessizlik), boyut, rota, html style / class (--ab-sag), body class / çocuklar — 200 ms + 650 ms ikinci geçiş
  // TAM5 düzeltme turu: metin kutusuna yazılırken (son giriş < 450 ms) küme yeri hesaplanmaz (elementsFromPoint taraması telefonda 4× ≈ 90 ms
  // tuşu bekletiyordu) → yazım durulunca bir kez
  let kumeZ1 = 0, kumeZ2 = 0, sonGiris = 0;
  addEventListener('input', (e) => { if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) sonGiris = performance.now(); }, { capture: true, passive: true });
  const yaziyor = () => performance.now() - sonGiris < 450;
  // HIZ (11 Ara): çok büyük sayfada (on binlerce öğe) her isabet sınaması pahalı → gezinme sonrası tek geçiş, biraz daha geç
  let devSay = 0, devZ = 0;
  const devSayfa = () => { const z = performance.now(); if (!devZ || z - devZ > 8000) { devZ = z; devSay = document.getElementsByTagName('*').length; } return devSay > 14000; };
  function kumePlan(sifirla) {
    if (!balon) return;
    if (devSayfa()) { clearTimeout(kumeZ1); kumeZ1 = 0; clearTimeout(kumeZ2); kumeZ2 = setTimeout(function zd() { if (yaziyor()) { kumeZ2 = setTimeout(zd, 300); return; } (window.requestIdleCallback || setTimeout)(() => balonYerle('kume'), { timeout: 600 }); }, 520); return; }
    if (sifirla) { clearTimeout(kumeZ1); kumeZ1 = 0; }
    if (!kumeZ1) kumeZ1 = setTimeout(function z1() { if (yaziyor()) { kumeZ1 = setTimeout(z1, 300); return; } kumeZ1 = 0; balonYerle('kume'); }, 200);
    clearTimeout(kumeZ2); kumeZ2 = setTimeout(function z2() { if (yaziyor()) { kumeZ2 = setTimeout(z2, 300); return; } balonYerle('kume'); }, 650);
  }
  function kumeIzle() {
    addEventListener('scroll', () => kumePlan(true), { capture: true, passive: true });
    addEventListener('scrollend', () => kumePlan(false), { capture: true, passive: true });
    addEventListener('hashchange', () => kumePlan(false));
    const g = () => kumePlan(false);
    new MutationObserver(g).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
    new MutationObserver(g).observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true });
    // kalem düğmesi balonu izler (balonun o anki kutusundan): geçiş bitince bir dokunuş → düğme son konuma oturur
    balon.addEventListener('transitionend', (e) => { if (e.target === balon && e.propertyName === 'transform') balon.classList.toggle('ab-otur'); });
    kumePlan(false);
    // açık menü / içindekiler paneli: açılış olayları (AbMenu «abmenu», sade.js «abic») + her tık / tuştan sonra kısa bakış
    document.addEventListener('abmenu', solPlan); document.addEventListener('abic', solPlan);
    addEventListener('pointerup', solPlan, { capture: true, passive: true });
    addEventListener('keyup', solPlan, { capture: true, passive: true });
  }
  // ---------- N1-10 (19 Ara): telefonda aşağı gezinirken küme kenara çekilir ----------
  // Dar ekranda (≤ 600 px; Ayarlar «Gezinirken yüzen düğmeler» = html[data-ab-cekil] oto / hep / yok) aşağı inerken balon, kalem düğmesi,
  // ✂ ve çark kolonu metnin üstünden kenara kayar; balonun 18 px'lik ucu kalır. Yukarı çıkınca, sayfa başında, uca dokununca ya da arama
  // açılınca geri gelir. Yalnız CSS «translate» (konum transform'una eklenir) — çark / kalem dosyaları değişmez.
  let cekik = false, cekGeldi = 0;
  // Sayfa kendi sabit yerleşimini kuruyorsa (izle motoru: html[data-ab-kume=kenar]) küme her genişlikte kenarda bekler: yalnız 18 px'lik uç görünür,
    // uca dokununca gelir; adım değişince, içerik gezdirilince ya da birkaç saniye boşta kalınca yeniden çekilir (yüzen öğe içeriğin üstünde durmaz).
    const kenarSayfa = () => document.documentElement.getAttribute('data-ab-kume') === 'kenar';
    const cekilAcik = () => { const v = document.documentElement.getAttribute('data-ab-cekil') || 'oto'; return v === 'hep' || (v !== 'yok' && (kenarSayfa() || genis() <= 600)); };
    let kenarZ = 0;
    const kenarPlan = (ms) => { clearTimeout(kenarZ); if (!kenarSayfa()) return; kenarZ = setTimeout(() => { if (!kenarSayfa() || cekik) return; if (balon && balon.matches(':hover')) return kenarPlan(2500); cekilKoy(true); if (!cekik) kenarPlan(4000); }, ms == null ? 5000 : ms); };
  function cekilKoy(on) {
    if (on && (acik || !balon || balon.hidden || D.gizli || kenarda || balon.classList.contains('ab-tasiniyor') || menuAcikMi() || !cekilAcik())) on = false;
    if (on === cekik) return;
    cekik = on;
    const H = document.documentElement;
    if (on) { const B = bBoy(), sol = D.kenar === 'sol', d = B - 6 + (sol ? 0 : sagPay()); H.style.setProperty('--ab-cek', (sol ? -d : d) + 'px'); }
    H.classList.toggle('ab-kume-cekik', on);
    if (balon) balon.setAttribute('aria-label', on ? 'Yüzen düğmeleri geri getir' : 'Sitede ara (masada boşluğa basılı tut)');
    if (!on) kenarPlan();
  }
  function cekilKur() {
    const SON = new WeakMap(); let birik = 0, yon = 0;
    addEventListener('scroll', (e) => {
      if (!cekilAcik()) { if (cekik) cekilKoy(false); return; }
      const R = document.scrollingElement || document.documentElement;
      const t = e.target === document ? R : e.target;
      if (!t || t.nodeType !== 1 || (t !== R && t.closest('.ab-pencere, .ab-menu, .abv-p, .abc-kolon, [data-kalem-arayuz]'))) return;
      const y = t.scrollTop, o = SON.get(t); SON.set(t, y);
      if (o == null || y === o) return;
      if (kenarSayfa()) { if (!cekik && Math.abs(y - o) > 6) cekilKoy(true); return; }
      if (t !== R && t !== document.body && t.clientHeight < innerHeight * 0.5) return; // küçük kutular (tablo, kod) sayılmaz
      if (y < 48) { birik = 0; cekilKoy(false); return; }
      const dy = y - o, s = dy > 0 ? 1 : -1;
      if (s !== yon) { yon = s; birik = 0; }
      birik += dy;
      if (birik > 36) cekilKoy(true); else if (birik < -36) cekilKoy(false);
    }, { capture: true, passive: true });
    addEventListener('resize', () => { if (cekik && !cekilAcik()) cekilKoy(false); }, { passive: true });
    if (kenarSayfa()) kenarPlan(700);
    document.addEventListener('ci:adim', () => { if (kenarSayfa() && !cekik) kenarPlan(350); });
    // uca dokunmak yalnız geri getirir (sürükleme / arama başlamaz)
    balon.addEventListener('pointerdown', (e) => { if (!cekik) return; cekGeldi = Date.now(); cekilKoy(false); e.stopImmediatePropagation(); e.preventDefault(); }, true);
    balon.addEventListener('click', (e) => { if (Date.now() - cekGeldi > 700) return; e.stopImmediatePropagation(); e.preventDefault(); }, true);
    balon.addEventListener('keydown', (e) => { if (cekik && (e.key === 'Enter' || e.key === ' ')) { cekGeldi = Date.now(); cekilKoy(false); } }, true);
  }
  // ---------- açık bir menü ([role=menu] / [role=listbox]) ya da içindekiler paneli kümenin üstüne düşerse küme solar ----------
  // (kümenin altında kalan menü satırı tıklanamaz olmasın; menü kapanınca küme geri gelir). Kendi menüsü (.ab-menu) ve penceresi kümenin üstündedir: sayılmaz.
  const ORTU = '[role=menu], [role=listbox], .ab-ic.acik > .ab-ic-pn';
  function acikKutu(el) {
    if (el.hidden || el.closest('.ab-menu, .ab-pencere, [hidden], [aria-hidden="true"]')) return null;
    const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null;
    let s = null; try { s = getComputedStyle(el); } catch (e) { return null; }
    if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) < 0.05) return null;
    return r;
  }
  let solZ = 0, solZ2 = 0;
  function kumeSolBak() {
    const H = document.documentElement;
    const K = [balon, document.querySelector('.abi-dug'), document.querySelector('.abb-kdug'), kulak, ...document.querySelectorAll('.abc-baloncuk, .abc-kulak')].filter((el) => el && !el.hidden && el.getClientRects().length).map((el) => el.getBoundingClientRect());
    let ortu = false;
    if (K.length) for (const m of document.querySelectorAll(ORTU)) {
      const r = acikKutu(m); if (!r) continue;
      if (K.some((k) => k.left < r.right + 6 && k.right > r.left - 6 && k.top < r.bottom + 6 && k.bottom > r.top - 6)) { ortu = true; break; }
    }
    if (H.classList.contains('ab-kume-sol') !== ortu) H.classList.toggle('ab-kume-sol', ortu);
    const pn = panelBak(K);
    clearTimeout(solZ2); if (ortu || pn) solZ2 = setTimeout(kumeSolBak, ortu ? 350 : 700); // açık kaldıkça bakılır; kapanınca küme geri gelir
  }
  // 19 Ara: okuma paneli (çıkarım izle altyazısı / paneli) kümenin altına düşerse telefonda küme kenara çekilir — adım adım ilerlerken sayfa
  // gezinmediği için «aşağı inerken çekil» devreye girmiyordu. Uca dokunup geri getirilmişse 8 sn yeniden çekilmez; panel kapanınca küme döner.
  const OKUMA = '.ci-panel, #ci-altyazi';
  let cekPanel = false;
  function panelBak(K) {
    if (!cekilAcik() || !K.length) { if (cekPanel && cekik) cekilKoy(false); cekPanel = false; return false; }
    const d = cekik ? (parseFloat(document.documentElement.style.getPropertyValue('--ab-cek')) || 0) : 0; // çekikken kutular kaymış: yerinde say
    let ust = false;
    for (const m of document.querySelectorAll(OKUMA)) {
      const r = acikKutu(m); if (!r) continue;
      if (K.some((k) => k.left - d < r.right && k.right - d > r.left && k.top < r.bottom && k.bottom > r.top)) { ust = true; break; }
    }
    if (ust && !cekik && Date.now() - cekGeldi > 8000) { cekilKoy(true); cekPanel = cekik; }
    else if (!ust && cekPanel) { cekPanel = false; if (cekik) cekilKoy(false); }
    return ust || cekPanel;
  }
  function solPlan() { clearTimeout(solZ); solZ = setTimeout(kumeSolBak, 40); setTimeout(kumeSolBak, 320); }
  function balonOlay() {
    let s = null, raf = 0, sonSurukle = 0;
    balon.addEventListener('click', (e) => { e.preventDefault(); if (Date.now() - sonSurukle < 400) return; ac({ odak: true }); });
    balon.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const r = balon.getBoundingClientRect();
      s = { x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, oyn: false, id: e.pointerId, x: r.left, y: r.top };
      try { balon.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
    });
    balon.addEventListener('pointermove', (e) => {
      if (!s) return;
      if (!s.oyn && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 7) return;
      s.oyn = true; balon.classList.add('ab-tasiniyor'); s.x = e.clientX - s.dx; s.y = e.clientY - s.dy;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (s) { balon.style.transition = 'none'; balon.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; } });
    });
    const birak = (e) => {
      if (!s) return; const t = s; s = null; balon.classList.remove('ab-tasiniyor');
      if (!t.oyn) return; // dokunuş: «click»te açılır (hayalet tık alttaki bağa düşmesin, odak klavyeyi açsın)
      sonSurukle = Date.now();
      const W = genis(), B = bBoy(), cx = t.x + B / 2;
      D.kenar = cx < W / 2 ? 'sol' : 'sag';
      D.gizli = D.kenar === 'sol' ? e.clientX < 26 : e.clientX > W - 26;
      D.yo = Math.max(0.08, Math.min(0.92, t.y / innerHeight));
      sakla(); balonYerle(true);
    };
    balon.addEventListener('pointerup', birak);
    balon.addEventListener('pointercancel', birak);
    balon.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ---------- pencere ----------
  function pencereKur() {
    if (pencere) return;
    pencere = document.createElement('div');
    pencere.className = 'ab-pencere ab-kapali'; pencere.hidden = true; pencere.id = 'ab-pencere';
    pencere.setAttribute('role', 'dialog'); pencere.setAttribute('aria-label', 'Sitede ara');
    pencere.innerHTML = `<button type="button" class="ab-tut" aria-haspopup="menu" aria-expanded="false" aria-label="Panel seçenekleri · sürükle: taşı, sağa ya da sola gizle" title="Seçenekler · sürükle: sağa / sola gizle"></button><div class="ab-ust"><button type="button" class="ab-d ab-geri" aria-label="Geri" title="Geri">${IK.geri}</button><input class="ab-girdi" type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Ara: kavram, terim, formül, soru" aria-label="Ara: kavram, terim, formül, soru"><button type="button" class="ab-d ab-kip" aria-label="Bölünmüş görünüm" title="Yüzen ↔ bölünmüş">${IK.bol}</button><button type="button" class="ab-d ab-pn" aria-label="Ayrı pencerede aç" title="Ayrı pencerede aç (panel aramaya devam eder)">${IK.pn}</button><a class="ab-d ab-ac" href="${KOK}ders-kitapligi/" aria-label="Ders Kitaplığı'nda aç" title="Ders Kitaplığı'nda aç">${IK.ac}</a><button type="button" class="ab-d ab-kapat" aria-label="Kapat" title="Kapat (Esc)">${IK.x}</button></div><div class="ab-govde"><p class="ab-yuk">Yükleniyor…</p><iframe class="ab-if" title="Ders Kitaplığı: arama ve kavramlar" referrerpolicy="same-origin"></iframe><div class="ab-kalkan"></div></div>` + ['l', 'r', 'b', 'bl', 'br'].map((y) => `<div class="ab-boy" data-y="${y}" aria-hidden="true"></div>`).join('');
    document.body.appendChild(pencere);
    girdi = pencere.querySelector('.ab-girdi'); ifr = pencere.querySelector('.ab-if'); acBag = pencere.querySelector('.ab-ac'); kipDug = pencere.querySelector('.ab-kip'); yukNot = pencere.querySelector('.ab-yuk'); tutEl = pencere.querySelector('.ab-tut');
    ifr.addEventListener('load', () => { const G = gom(); if (!G) return; ifHazir = true; if (SYK) dkDers(SYK.secili()); yukNot.hidden = true; if (bekleyen) { const b = bekleyen; bekleyen = null; if (b.ck) G.git(b.kitap, b.ck); else G.ara(b.q || ''); } });
    let zm = 0;
    // E9: sayfa + araç satırları (girdinin altında; ara-sayfa.json panel ilk açılınca tembel yüklenir)
    const syKap = document.createElement('div'); pencere.insertBefore(syKap, pencere.querySelector('.ab-govde'));
    // ESZ5 ARA5: yazınca cevap kartı + 3 grup (gömülü kitaplık gizli; «Kitaplıkta bütün sonuçlar» ile görünür); kitaplık yerleri panelde açılır
    let SYK = null; const syHazir = () => SYK || (SYK = syKur(syKap, girdi, {
      kapat: () => kapat(true), dersDegisti: dkDers, ozet: true, kok: pencere, kaynak: 'balon',
      kitaplik: (q) => { clearTimeout(zm); ara(q); },
      icerde: (kitap, ck) => { const G = gom(); if (G && ifHazir) G.git(kitap, ck); else bekleyen = { kitap, ck }; },
    })); pencere._sy = syHazir;
    girdi.addEventListener('focus', syHazir, { once: true });
    girdi.addEventListener('input', () => {
      const S = syHazir(); S.yaz(girdi.value);
      // TAM5 (ARA5 bulgu 4): zamanlayıcı yazıldığı andaki değeri taşır; özette yeni harf gelince bekleyen kitaplık isteği düşer
      // (eskiden «sil → hemen harf» gizli kitaplığa tek harfli tam arama yolluyordu: telefonda 4× CPU'da 600–900 ms donma)
      const v = girdi.value.trim(); clearTimeout(zm);
      if (S.kitapta() || !v) zm = setTimeout(() => ara(v), 110); // özette kitaplık sorulmaz
    });
    girdi.addEventListener('keydown', (e) => {
      const G = gom();
      if (SYK && SYK.tus(e)) return;
      if (e.key === 'Enter') { e.preventDefault(); clearTimeout(zm); ara(girdi.value.trim()); setTimeout(() => { const g = gom(); if (g) g.ilk(); }, 160); }
      else if (e.key === 'ArrowDown' && G) { e.preventDefault(); ifr.focus(); G.odak(); }
      else if (e.key === 'Escape') { e.preventDefault(); kapat(); }
    });
    pencere.querySelector('.ab-kapat').addEventListener('click', () => kapat());
    pencere.querySelector('.ab-pn').addEventListener('click', () => pnAc()); // ETK6 AYRI PENCERE
    pencere.querySelector('.ab-geri').addEventListener('click', () => { const G = gom(); if (G) G.geri(); });
    kipDug.addEventListener('click', () => { D.kip = D.kip === 'bol' ? 'yuzen' : 'bol'; sakla(); kipYaz(); pencereYerle(); });
    acBag.addEventListener('click', () => kapat(true));
    tasiOlay(); tutOlay(); kipYaz(); yuzenTanit();
  }
  // ESZ4 F5: arama paneli de AbYuzen'e tanıtılır (C + sol sürükle = her yerinden taşı · C + sağ sürükle = boyut; iframe içeriğinin üstünden de).
  // Yalnız yüzen kipte ve açıkken; bölünmüş kipte ya da kenara gizliyken kilitli (kalkan gelmez). Sınırlar elle taşıma / boyutla aynı.
  let yzTamam = false;
  function yuzenTanit() {
    const Y = window.AbYuzen; if (yzTamam || !ANA || !pencere || !Y || typeof Y.ekle !== 'function') return;
    yzTamam = true;
    Y.ekle({
      ad: 'ara', sec: '.ab-pencere', enAz: { w: 320, h: 260 },
      kilitli: () => !acik || !!kenarda || D.kip === 'bol' || pencere.hidden,
      tasi: (el, x, y) => { const W = genis(), r = pencere.getBoundingClientRect(); pencere.style.transition = 'none'; pencere.style.left = Math.round(Math.max(8 - r.width + 120, Math.min(W - 120, x))) + 'px'; pencere.style.top = Math.round(Math.max(0, Math.min(innerHeight - 60, y))) + 'px'; },
      boyut: (el, w, h, x, y) => { pencere.style.transition = 'none'; Object.assign(pencere.style, { left: Math.round(x) + 'px', top: Math.round(y) + 'px', width: Math.round(Math.max(320, w)) + 'px', height: Math.round(Math.max(260, h)) + 'px' }); },
      bitti: () => { pencere.style.transition = ''; const r = pencere.getBoundingClientRect(); D.p = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; sakla(); pencereYerle(); },
    });
  }
  document.addEventListener('abyuzen-hazir', () => yuzenTanit());
  function kipYaz() {
    const bol = D.kip === 'bol', h = document.documentElement;
    h.classList.toggle('ab-bol', bol); h.classList.toggle('ab-sol', bol && D.yan === 'sol'); h.classList.toggle('ab-dar', dar()); h.classList.toggle('ab-az', azHareket());
    kipDug.innerHTML = bol ? IK.yuz : D.yan === 'sol' && !dar() ? IK.bolSol : IK.bol; kipDug.setAttribute('aria-label', bol ? 'Yüzen pencere' : 'Bölünmüş görünüm');
  }
  // yüzen: D.p {x,y,w,h} ekrana sığdırılır; bölünmüş: masada sağda / solda tam boy, telefonda altta
  function pencereYerle() {
    if (!pencere) return;
    const vv = window.visualViewport, W = genis(), H = vv ? Math.min(innerHeight, vv.height) : innerHeight;
    document.documentElement.classList.toggle('ab-dar', dar());
    let x, y, w, h;
    if (D.kip === 'bol') {
      if (dar()) { w = W; h = Math.round(H * sinir(D.ah || 0.6, 0.3, 0.94)); x = 0; y = H - h; }
      else { w = Math.round(sinir(D.bw || W * 0.32, 340, Math.min(720, W * 0.6))); h = innerHeight; x = D.yan === 'sol' ? 0 : W - w; y = 0; document.documentElement.style.setProperty('--ab-gen', w + 'px'); }
    } else {
      const P0 = D.p || {};
      if (dar()) { w = W - 16; h = Math.round(Math.min(H - 24, P0.h || H * 0.8)); x = 8; y = Math.round(Math.max(8, Math.min(H - h - 8, P0.y != null ? P0.y : H * 0.08))); }
      else {
        w = Math.round(Math.max(320, Math.min(W - 24, P0.w || 440))); h = Math.round(Math.max(280, Math.min(H - 24, P0.h || Math.min(720, H - 96))));
        x = P0.x != null ? P0.x : (D.kenar === 'sol' ? 16 : W - w - 16); y = P0.y != null ? P0.y : Math.max(12, Math.round((H - h) / 2));
        x = Math.round(Math.max(8, Math.min(W - w - 8, x))); y = Math.round(Math.max(8, Math.min(H - h - 8, y)));
      }
    }
    Object.assign(pencere.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  }
  // üst çubuk boşluğundan taşı (ETK4) + kenar / köşe tutamaklarıyla boyutlandır (yüzen; bölünmüşte iç kenar = genişlik)
  function tasiOlay() {
    const ust = pencere.querySelector('.ab-ust');
    let s = null;
    const bas = (e, tur) => {
      if (e.button || (tur === 'tasi' && (D.kip === 'bol' || e.target.closest('input, button, a')))) return;
      const r = pencere.getBoundingClientRect();
      s = { tur, x0: e.clientX, y0: e.clientY, r, oyn: false };
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
    };
    const git = (e) => {
      if (!s) return;
      const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
      if (!s.oyn && Math.hypot(dx, dy) < 4) return;
      if (!s.oyn) { s.oyn = true; pencere.classList.add('ab-tutuldu'); if (s.tur !== 'tasi') pencere.classList.add('ab-boyda'); pencere.style.transition = 'none'; }
      const W = genis(), H = innerHeight, r = s.r, y = s.tur;
      if (y === 'tasi') { pencere.style.left = Math.round(Math.max(8 - r.width + 120, Math.min(W - 120, r.left + dx))) + 'px'; pencere.style.top = Math.round(Math.max(0, Math.min(H - 60, r.top + dy))) + 'px'; return; }
      if (D.kip === 'bol') { const w = Math.round(sinir(D.yan === 'sol' ? e.clientX : W - e.clientX, 340, Math.min(720, W * 0.6))); pencere.style.width = w + 'px'; if (D.yan !== 'sol') pencere.style.left = (W - w) + 'px'; document.documentElement.style.setProperty('--ab-gen', w + 'px'); return; }
      if (y.includes('r')) pencere.style.width = Math.round(Math.max(320, Math.min(W - r.left - 4, r.width + dx))) + 'px';
      if (y.includes('l')) { const w = Math.round(Math.max(320, Math.min(r.right - 4, r.width - dx))); pencere.style.width = w + 'px'; pencere.style.left = Math.round(r.right - w) + 'px'; }
      if (y.includes('b')) pencere.style.height = Math.round(Math.max(260, Math.min(H - r.top - 4, r.height + dy))) + 'px';
    };
    const bit = () => {
      if (!s) return; const t = s; s = null; pencere.classList.remove('ab-tutuldu', 'ab-boyda'); pencere.style.transition = '';
      if (!t.oyn) return;
      const r = pencere.getBoundingClientRect();
      if (D.kip === 'bol') D.bw = Math.round(r.width); else D.p = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
      sakla(); pencereYerle();
    };
    const bagla = (el, tur) => { el.addEventListener('pointerdown', (e) => bas(e, tur)); el.addEventListener('pointermove', git); el.addEventListener('pointerup', bit); el.addEventListener('pointercancel', bit); };
    bagla(ust, 'tasi');
    pencere.querySelectorAll('.ab-boy').forEach((el) => bagla(el, el.dataset.y));
    ust.addEventListener('dblclick', (e) => { if (!e.target.closest('input, button, a') && D.kip !== 'bol') { D.p = null; sakla(); pencereYerle(); } });
  }

  // ---------- tutma çubuğu: dokun → menü · sürükle → taşı / sağa-sola gizle ----------
  function hiz(iz) { // son ~100 ms'deki yatay hız (px/ms)
    if (iz.length < 2) return 0; const s = iz[iz.length - 1]; let i = iz.length - 2; while (i > 0 && s[2] - iz[i][2] < 100) i--;
    const a = iz[i], dt = Math.max(8, s[2] - a[2]); return (s[0] - a[0]) / dt;
  }
  function gizlemeYonu(t, px, dx, v, dy) { // dy verilirse fırlatma yalnız yatay ağırlıklı harekette sayılır (dikey taşıma gizlemesin)
    const W = genis(), yan = dy == null || Math.abs(dx) > Math.abs(dy);
    if (t.eksen === 'x') { if (dx > 44 || (v > 0.32 && dx > 14)) return 'sag'; if (dx < -44 || (v < -0.32 && dx < -14)) return 'sol'; return null; }
    if (t.eksen === 'serbest') { if (px > W - 64 || (yan && v > 0.42 && dx > 24)) return 'sag'; if (px < 64 || (yan && v < -0.42 && dx < -24)) return 'sol'; return null; }
    return null;
  }
  function ipucuGoster(yon) {
    if (!yon) { if (ipucu) ipucu.classList.remove('ab-gor'); return; }
    if (!ipucu) { ipucu = document.createElement('div'); ipucu.className = 'ab-ipucu'; ipucu.setAttribute('aria-hidden', 'true'); document.body.appendChild(ipucu); }
    ipucu.dataset.yon = yon; ipucu.classList.add('ab-gor');
  }
  function tutOlay() {
    let s = null, sonSur = 0;
    tutEl.addEventListener('click', (e) => { if (Date.now() - sonSur < 350) return; if (menuAcikMi()) menuKapat(true); else menuAc(e.detail === 0); });
    tutEl.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      s = { x0: e.clientX, y0: e.clientY, r: pencere.getBoundingClientRect(), oyn: false, eksen: null, iz: [[e.clientX, e.clientY, e.timeStamp]] };
      try { tutEl.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
    });
    tutEl.addEventListener('pointermove', (e) => {
      if (!s) return;
      const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
      s.iz.push([e.clientX, e.clientY, e.timeStamp]); if (s.iz.length > 8) s.iz.shift();
      if (!s.oyn) {
        if (Math.hypot(dx, dy) < 6) return;
        s.oyn = true; menuKapat(false); pencere.classList.add('ab-tutuldu'); pencere.style.transition = 'none';
        const yatay = Math.abs(dx) >= Math.abs(dy) * 0.8;
        s.eksen = dar() ? (yatay ? 'x' : 'y') : D.kip === 'bol' ? (yatay ? 'x' : 'yok') : 'serbest'; // masada yan panel: yalnız yatay (gizle)
      }
      const W = genis(), H = innerHeight, r = s.r;
      if (s.eksen === 'yok') return;
      if (s.eksen === 'x') { pencere.style.transform = `translate3d(${dx}px,0,0)`; pencere.style.opacity = String(1 - Math.min(0.3, Math.abs(dx) / W)); ipucuGoster(gizlemeYonu(s, e.clientX, dx, hiz(s.iz))); }
      else if (s.eksen === 'y') {
        if (D.kip === 'bol') { const h = Math.round(sinir(r.height - dy, H * 0.3, H * 0.94)); pencere.style.top = (H - h) + 'px'; pencere.style.height = h + 'px'; }
        else pencere.style.top = Math.round(sinir(r.top + dy, 8, H - 120)) + 'px';
      } else {
        pencere.style.left = Math.round(sinir(r.left + dx, 8 - r.width * 0.7, W - r.width * 0.3)) + 'px'; pencere.style.top = Math.round(sinir(r.top + dy, 0, H - 60)) + 'px';
        ipucuGoster(gizlemeYonu(s, e.clientX, dx, hiz(s.iz)));
      }
    });
    const bit = (e) => {
      if (!s) return; const t = s; s = null; pencere.classList.remove('ab-tutuldu'); ipucuGoster(null);
      if (!t.oyn || t.eksen === 'yok') { pencere.style.transition = ''; if (t.oyn) sonSur = Date.now(); return; }
      sonSur = Date.now();
      const dx = e.clientX - t.x0, H = innerHeight, yon = e.type === 'pointercancel' ? null : gizlemeYonu(t, e.clientX, dx, hiz(t.iz));
      if (yon) {
        if (t.eksen === 'serbest') { // eski yerine dönerek gizlenir (geri gelince orada açılır)
          const r2 = pencere.getBoundingClientRect();
          pencere.style.left = Math.round(t.r.left) + 'px'; pencere.style.top = Math.round(t.r.top) + 'px';
          pencere.style.transform = `translate3d(${Math.round(r2.left - t.r.left)}px,${Math.round(r2.top - t.r.top)}px,0)`;
          void pencere.offsetWidth;
        }
        kenaraGizle(yon); return;
      }
      pencere.style.transition = '';
      if (t.eksen === 'x') { gecis(pencere, azHareket() ? 'none' : `transform .34s ${YAY},opacity .2s ease`); pencere.style.transform = ''; pencere.style.opacity = ''; return; }
      const r = pencere.getBoundingClientRect();
      if (t.eksen === 'y') { if (D.kip === 'bol') D.ah = Math.round((r.height / H) * 100) / 100; else D.p = Object.assign({}, D.p || {}, { y: Math.round(r.top), h: Math.round(r.height) }); }
      else D.p = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
      sakla(); pencereYerle();
    };
    tutEl.addEventListener('pointerup', bit); tutEl.addEventListener('pointercancel', bit);
  }

  // ---------- kenara gizle / geri getir ----------
  function kenarTx(yon) {
    const W = genis(), x = parseFloat(pencere.style.left) || 0, w = parseFloat(pencere.style.width) || pencere.offsetWidth;
    return yon === 'sag' ? Math.round(W - x + 16) : Math.round(-(x + w + 16));
  }
  // ORTAK kenar denetimi (ETK5-B): öğe kenara kayar, kenarda yalnız ince dikey hap kalır (44 px dokunma alanı); hapa dokun / içeri
  // sürükle → yaylı geri; hapı yukarı-aşağı sürükle → yeri. Arama paneli ve Ders Kitaplığı çekmecesi aynı işlevi kullanır (__abOrtak.kenar).
  // o: { el() kayan öğe, tx(yon) öteleme px, yer() {top, h} (hap öğenin dikey ortasında), getir(odak) geri gelme isteği, ad, title, kimlik, odakIcinde() }
  function kenarYap(o) {
    let yon = null, k = null, oy = false, onceAH = null;
    function hapKur() {
      if (k) return;
      kur();
      k = document.createElement('button'); k.type = 'button'; k.className = 'ab-kulak'; k.hidden = true;
      k.setAttribute('aria-label', o.ad); if (o.kimlik) k.setAttribute('aria-controls', o.kimlik); k.title = o.title || o.ad;
      document.body.appendChild(k);
      let s = null, sonSur = 0;
      k.addEventListener('click', () => { if (Date.now() - sonSur < 350) return; o.getir(true); });
      k.addEventListener('pointerdown', (e) => { if (e.button || !yon) return; s = { x0: e.clientX, y0: e.clientY, oyn: false, eksen: null, tx: o.tx(yon), ky: parseFloat(k.dataset.y) || 0, iz: [[e.clientX, e.clientY, e.timeStamp]] }; try { k.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } });
      k.addEventListener('pointermove', (e) => {
        if (!s || !yon) return;
        const el = o.el(), dx = e.clientX - s.x0, dy = e.clientY - s.y0, ice = yon === 'sag' ? -dx : dx;
        s.iz.push([e.clientX, e.clientY, e.timeStamp]); if (s.iz.length > 8) s.iz.shift();
        if (!s.oyn) { if (Math.hypot(dx, dy) < 7) return; s.oyn = true; s.eksen = Math.abs(dy) > Math.abs(dx) * 1.2 ? 'y' : 'x'; k.classList.add('ab-cekiliyor'); el.style.transition = 'none'; }
        if (s.eksen === 'y') { const y = Math.round(sinir(s.ky + dy, 8, innerHeight - 128)); k.dataset.y = String(y); k.style.transform = `translate3d(${k.dataset.x}px,${y}px,0)`; return; }
        const n = Math.max(0, ice), tx = yon === 'sag' ? s.tx - n : s.tx + n;
        el.style.transform = `translate3d(${Math.round(tx)}px,0,0)`;
      });
      const bit = (e) => {
        if (!s) return; const t = s; s = null; k.classList.remove('ab-cekiliyor');
        if (!t.oyn || !yon) return;
        sonSur = Date.now();
        if (t.eksen === 'y') { oy = true; return; }
        const dx = e.clientX - t.x0, ice = yon === 'sag' ? -dx : dx, v = hiz(t.iz) * (yon === 'sag' ? -1 : 1);
        if (e.type !== 'pointercancel' && (ice > 56 || (v > 0.3 && ice > 12))) o.getir(false);
        else { const el = o.el(); gecis(el, azHareket() ? 'none' : `transform .26s ${AKIS}`); el.style.transform = `translate3d(${o.tx(yon)}px,0,0)`; }
      };
      k.addEventListener('pointerup', bit); k.addEventListener('pointercancel', bit);
    }
    function yerle() {
      if (!yon || !k) return;
      const H = innerHeight, r = o.yer();
      const y = oy ? sinir(parseFloat(k.dataset.y) || 0, 8, H - 128) : Math.round(sinir(r.top + r.h / 2 - 60, 8, H - 128));
      const x = yon === 'sag' ? innerWidth - 44 : 0; // gerçek kenar (görünmez gezinme çubuğu şeridinin üstü)
      k.dataset.x = String(x); k.dataset.y = String(y); k.dataset.yon = yon;
      k.style.transform = `translate3d(${x}px,${y}px,0)`;
      o.el().style.transform = `translate3d(${o.tx(yon)}px,0,0)`;
    }
    function gizle(y) {
      hapKur();
      const el = o.el(), odakIcinde = el.contains(document.activeElement) || !!(o.odakIcinde && o.odakIcinde());
      if (!yon) onceAH = el.getAttribute('aria-hidden');
      yon = y;
      gecis(el, azHareket() ? 'none' : `transform .28s ${AKIS},opacity .22s ease`, 460);
      el.style.opacity = '';
      el.style.transform = `translate3d(${o.tx(y)}px,0,0)`;
      el.setAttribute('aria-hidden', 'true'); el.inert = true;
      k.hidden = false; oy = false; yerle();
      requestAnimationFrame(() => { if (yon) k.classList.add('ab-gor'); });
      if (odakIcinde) k.focus({ preventScroll: true });
    }
    function getir(hemen) { // yaylı geri geliş · hemen: animasyonsuz (kapanırken / kip değişince)
      if (!yon) return false;
      yon = null;
      const el = o.el();
      if (onceAH == null) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', onceAH);
      el.inert = false;
      if (hemen) { clearTimeout(el._gz); el.style.transition = ''; } else gecis(el, azHareket() ? 'none' : `transform .36s ${YAY},opacity .2s ease`, 480);
      el.style.transform = ''; el.style.opacity = '';
      if (k) { k.classList.remove('ab-gor'); if (hemen || azHareket()) k.hidden = true; else { const kk = k; setTimeout(() => { if (!yon) kk.hidden = true; }, 220); } }
      return true;
    }
    return { gizle, getir, yerle, yon: () => yon, hap: () => k };
  }
  let KB = null; // arama penceresinin kenar denetimi
  function kulakKur() {
    if (KB) return;
    KB = kenarYap({ el: () => pencere, tx: kenarTx, yer: () => ({ top: parseFloat(pencere.style.top) || 0, h: parseFloat(pencere.style.height) || 300 }), getir: (odak) => kenardanGetir(odak), ad: 'Arama panelini geri getir', title: 'Arama paneli · dokun ya da içeri sürükle', kimlik: 'ab-pencere', odakIcinde: () => document.activeElement === ifr });
  }
  function kenarYerle() { if (kenarda && KB) KB.yerle(); }
  function kenaraGizle(yon) {
    if (!acik || !pencere) return;
    menuKapat(false); kulakKur();
    kenarda = yon;
    document.documentElement.classList.add('ab-kenarda');
    KB.gizle(yon); kulak = KB.hap();
  }
  function kenardanGetir(odak) {
    if (!kenarda) return;
    kenarda = null;
    document.documentElement.classList.remove('ab-kenarda');
    KB.getir(false);
    if (odak) girdi.focus({ preventScroll: true });
  }

  // ---------- seçenek menüsü (macOS bağlam menüsü gibi) ----------
  const menuAcikMi = () => !!(menu && !menu.hidden && !menu.classList.contains('ab-kapali'));
  function menuOgeler() {
    const bol = D.kip === 'bol';
    return [
      { id: 'yuzen', ad: 'Yüzen pencere', ik: IK.yuz, rol: 'menuitemradio', secili: !bol },
      ...(dar() ? [{ id: 'alt', ad: 'Alt panel', ik: IK.alt, rol: 'menuitemradio', secili: bol }]
        : [{ id: 'bolSag', ad: 'Sağda böl', ik: IK.bol, rol: 'menuitemradio', secili: bol && D.yan !== 'sol' }, { id: 'bolSol', ad: 'Solda böl', ik: IK.bolSol, rol: 'menuitemradio', secili: bol && D.yan === 'sol' }]),
      '-',
      { id: 'gizSag', ad: 'Sağa gizle', ik: IK.gizSag },
      { id: 'gizSol', ad: 'Sola gizle', ik: IK.gizSol },
      '-',
      { id: 'balon', ad: 'Balona küçült', ik: IK.balon },
      { id: 'kapat', ad: 'Kapat', ik: IK.x, kisa: 'Esc' },
      ...esOge(),
    ];
  }
  // eşitleme durumu menünün sonunda (esitle.js ec2 varsa ve bu cihazda açıksa): dokun → şimdi eşitle
  const IK_ES = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';
  function esOge() {
    const E = window.AbEsitle; if (!E || typeof E.acik !== 'function') return [];
    let a = false, d = null; try { a = !!E.acik(); d = typeof E.durum === 'function' ? E.durum() : null; } catch (e) { return []; }
    if (!a) return [];
    const s = d && d.z ? Math.max(0, Math.round((Date.now() - d.z) / 1000)) : -1;
    const once = s < 0 ? '' : s < 45 ? 'az önce' : s < 3600 ? Math.round(s / 60) + ' dk önce' : s < 86400 ? Math.round(s / 3600) + ' sa önce' : Math.round(s / 86400) + ' gün önce';
    const ad = !d ? 'Henüz eşitlenmedi · şimdi eşitle' : d.ok ? `Eşitlendi · ${once} · şimdi eşitle` : 'Eşitlenemedi · yeniden dene';
    return ['-', { id: 'esitle', ad, ik: IK_ES }];
  }
  // ORTAK menü (ETK5-B): capa = açan öğe (altında, sığmazsa üstünde; o.nokta = [x, y] verilirse o noktada) · ogeler = [{id, ad, ik, rol,
  // secili, kisa} | '-'] · sec(id) seçim · o.odak() = kapanınca odak çapaya dönebilir mi. Ders Kitaplığı çekmecesi de kullanır (__abOrtak.menu).
  let menuCapa = null, menuSecF = null, menuOdakF = null;
  function menuGoster(capa, ogeler, sec, klavye, o = {}) {
    kur();
    if (!menu) {
      menu = document.createElement('div'); menu.className = 'ab-menu ab-kapali'; menu.hidden = true; menu.id = 'ab-menu';
      menu.setAttribute('role', 'menu');
      menu.addEventListener('click', (e) => { const b = e.target.closest('.ab-mo'); if (b && menuSecF) menuSecF(b.dataset.id); });
      menu.addEventListener('pointermove', (e) => { const b = e.target.closest('.ab-mo'); if (b && e.pointerType === 'mouse' && document.activeElement !== b) b.focus({ preventScroll: true }); });
      document.body.appendChild(menu);
      document.addEventListener('pointerdown', (e) => { if (menuAcikMi() && !menu.contains(e.target) && !(menuCapa && menuCapa.contains(e.target))) menuKapat(false); }, true);
    }
    if (menuCapa && menuCapa !== capa) menuCapa.setAttribute('aria-expanded', 'false');
    menuCapa = capa; menuSecF = sec; menuOdakF = o.odak || null;
    menu.setAttribute('aria-label', o.ad || 'Panel seçenekleri');
    capa.setAttribute('aria-controls', 'ab-menu'); capa.setAttribute('aria-haspopup', 'menu');
    menu.innerHTML = '';
    for (const x of ogeler) {
      if (x === '-') { const a = document.createElement('div'); a.className = 'ab-ma'; a.setAttribute('role', 'separator'); menu.appendChild(a); continue; }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ab-mo'; b.dataset.id = x.id; b.tabIndex = -1;
      b.setAttribute('role', x.rol || 'menuitem'); if (x.rol) b.setAttribute('aria-checked', String(!!x.secili));
      b.innerHTML = `${x.ik}<span class="ab-mt"></span>${x.kisa ? `<span class="ab-ms">${x.kisa}</span>` : ''}`; b.querySelector('.ab-mt').textContent = x.ad;
      menu.appendChild(b);
    }
    menu.hidden = false; menu.classList.add('ab-kapali');
    const tr = o.nokta ? { left: o.nokta[0], top: o.nokta[1], bottom: o.nokta[1], width: 0 } : capa.getBoundingClientRect();
    const mw = menu.offsetWidth, mh = menu.offsetHeight, W = genis(), H = innerHeight;
    let x = tr.left + tr.width / 2 - mw / 2, y = tr.bottom + 4, ust = null;
    x = sinir(x, 8, W - mw - 8);
    if (y + mh > H - 8) { // altta yer yok → üstte; ikisi de yetmezse çapayı örtmeden geniş tarafta (menü kendi içinde kayar)
      if (tr.top - mh - 4 >= 8) y = tr.top - mh - 4;
      else {
        const alt = H - 8 - y, yuk = tr.top - 12;
        if (Math.max(alt, yuk) < Math.min(mh, 160)) y = Math.max(8, H - mh - 8); // çapa ekranı kaplıyor (yan tutamak): ekrana sığdır
        else if (yuk > alt) { ust = yuk; y = 8; } else ust = alt;
      }
    }
    menu.style.maxHeight = ust ? Math.round(ust) + 'px' : ''; menu.style.overflowY = ust ? 'auto' : '';
    menu.style.left = Math.round(x) + 'px'; menu.style.top = Math.round(y) + 'px';
    void menu.offsetWidth; menu.classList.remove('ab-kapali');
    capa.setAttribute('aria-expanded', 'true');
    if (klavye) { const ilk = menu.querySelector('.ab-mo'); if (ilk) ilk.focus({ preventScroll: true }); }
  }
  function menuAc(klavye) {
    if (!acik || !pencere) return;
    menuGoster(tutEl, menuOgeler(), menuSec, klavye, { odak: () => acik && !kenarda });
  }
  function menuKapat(odakGeri) {
    if (!menu || menu.hidden) return;
    const icinde = menu.contains(document.activeElement);
    menu.classList.add('ab-kapali'); if (menuCapa) menuCapa.setAttribute('aria-expanded', 'false');
    const m = menu; setTimeout(() => { if (m.classList.contains('ab-kapali')) m.hidden = true; }, azHareket() ? 0 : 160);
    if ((odakGeri || icinde) && menuCapa && (!menuOdakF || menuOdakF())) menuCapa.focus({ preventScroll: true });
  }
  function menuTus(e) {
    const L = [...menu.querySelectorAll('.ab-mo')], i = L.indexOf(document.activeElement), k = e.key;
    let j = null;
    if (k === 'ArrowDown') j = i < 0 ? 0 : (i + 1) % L.length; else if (k === 'ArrowUp') j = i < 0 ? L.length - 1 : (i - 1 + L.length) % L.length;
    else if (k === 'Home') j = 0; else if (k === 'End') j = L.length - 1;
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); e.stopImmediatePropagation(); if (i >= 0) menuSec(L[i].dataset.id); return true; }
    else if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); menuKapat(true); return true; }
    else if (k === 'Tab') { menuKapat(false); return false; }
    else return false;
    e.preventDefault(); e.stopImmediatePropagation(); L[j].focus({ preventScroll: true }); return true;
  }
  function menuSec(id) {
    menuKapat(false);
    if (id === 'gizSag' || id === 'gizSol') { kenaraGizle(id === 'gizSag' ? 'sag' : 'sol'); return; }
    if (id === 'balon') { kapat(); return; }
    if (id === 'esitle') { const E = window.AbEsitle, T = (m) => { try { if (window.__abVurgu && window.__abVurgu.ipucu) window.__abVurgu.ipucu(m); } catch (e) { /* yok */ } }; if (E && typeof E.simdi === 'function') { T('Eşitleniyor…'); Promise.resolve().then(() => E.simdi()).then(() => { const d = E.durum && E.durum(); T(d && d.ok === false ? 'Eşitlenemedi' + (d.n ? ' · ' + d.n : '') : 'Eşitlendi.'); }, () => T('Eşitlenemedi.')); } return; }
    if (id === 'kapat') { kapat(); girdi.value = ''; if (pencere._sy) pencere._sy().yaz(''); const G = gom(); if (G && ifHazir) G.ara(''); else bekleyen = { q: '' }; return; }
    if (kenarda) kenardanGetir(false);
    if (id === 'yuzen') D.kip = 'yuzen'; else { D.kip = 'bol'; if (id === 'bolSag') D.yan = 'sag'; else if (id === 'bolSol') D.yan = 'sol'; }
    sakla(); kipYaz(); pencereYerle(); tutEl.focus({ preventScroll: true });
  }

  function ara(q) {
    if (DK_YEREL) return;
    const G = gom();
    if (G && ifHazir) G.ara(q); else bekleyen = { q };
  }
  // aç: {q, kitap, ck (çekmece görünümü), odak}
  function ac(o = {}) {
    if (cekik) cekilKoy(false);
    if (DK_YEREL) return dkYerel(o);
    kur(); pencereKur();
    const kitap = o.kitap || kitapIpucu(), SK = pencere._sy(); // F10: ders çipleri panel açılınca görünür
    if (typeof o.q === 'string') { girdi.value = o.q; SK.yaz(o.q); }
    if (o.ck) SK.kitap(true); // dışarıdan kavram açıldı: kitaplık görünümü
    if (!ifr.getAttribute('src')) { // açılış animasyonu ana iş parçacığı boşken akar · ders tablosu (kitabı olan dersler) adres kurulmadan önce yüklenir
      bekleyen = null; const yer = `#${kitap}/k/${o.ck || '_ara' + (o.q ? '/' + o.q : '')}`; ifr.setAttribute('src', 'about:blank');
      setTimeout(() => { syYukle().then(() => { ifr.src = `${KOK}ders-kitapligi/?gomulu=1&ders=${encodeURIComponent(dkKimlik(SK.secili()))}${yer}`; }); }, acik || azHareket() ? 0 : 290);
    }
    else { const G = gom(); if (G && ifHazir) { if (o.ck) G.git(kitap, o.ck); else if (typeof o.q === 'string') G.ara(o.q); } else bekleyen = o.ck ? { kitap, ck: o.ck } : { q: o.q || '' }; }
    if (kenarda) kenardanGetir(false);
    if (!acik) {
      acik = true; kipYaz(); pencereYerle();
      document.documentElement.classList.add('ab-acik');
      pencere.style.transform = ''; pencere.style.opacity = '';
      pencere.hidden = false;
      const b = balon.getBoundingClientRect(), p = pencere.getBoundingClientRect();
      pencere.style.transformOrigin = `${Math.round(b.left + b.width / 2 - p.left)}px ${Math.round(b.top + b.height / 2 - p.top)}px`;
      pencere.classList.add('ab-kapali');
      void pencere.offsetWidth; // başlangıç karesi
      requestAnimationFrame(() => pencere.classList.remove('ab-kapali'));
      balon.classList.add('ab-gizle');
    }
    if (o.odak) { girdi.focus({ preventScroll: true }); if (o.sec !== false) girdi.select(); }
  }
  function kapat(hemen) {
    if (!acik || !pencere) return;
    acik = false; menuKapat(false);
    const icinde = pencere.contains(document.activeElement) || document.activeElement === ifr || (kulak && document.activeElement === kulak);
    const kenardaydi = !!kenarda;
    if (kenardaydi) { kenarda = null; document.documentElement.classList.remove('ab-kenarda'); if (KB) KB.getir(true); }
    document.documentElement.classList.remove('ab-acik');
    balon.classList.remove('ab-gizle'); balonYerle(false);
    pencere.style.transform = ''; pencere.style.opacity = '';
    const b = balon.getBoundingClientRect(), p = pencere.getBoundingClientRect();
    pencere.style.transformOrigin = `${Math.round(b.left + b.width / 2 - p.left)}px ${Math.round(b.top + b.height / 2 - p.top)}px`;
    pencere.classList.add('ab-kapali');
    const gizle = () => { if (!acik) pencere.hidden = true; };
    if (hemen || kenardaydi || azHareket()) gizle(); else setTimeout(gizle, 280);
    if (icinde) balon.focus({ preventScroll: true });
  }
  // Ders Kitaplığı'nın kendi sayfası: yerel çekmece (iframe yok)
  function dkYerel(o) {
    let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { /* bozuk */ }
    const on = h.split('/k/')[0] || o.kitap || kitapIpucu(), kid = on.split('/')[0];
    const kp = o.ck || '_ara' + (o.q ? '/' + o.q : '');
    location.hash = o.ck && o.kitap && o.kitap !== kid ? `#${o.kitap}/k/${kp}` : `#${on}/k/${kp}`;
    if (o.odak) setTimeout(() => { const i = document.getElementById('ck-ara'); if (i) { i.focus(); i.select(); } }, 120);
  }
  // ETK6 AYRI PENCERE: o anki gömülü görünüm ayrı pencerede (ortak/pencere.js, tembel)
  let pnSoz = null;
  const pnYukle = () => window.AbPencere ? Promise.resolve(window.AbPencere) : (pnSoz = pnSoz || new Promise((coz) => { const s = document.createElement('script'); s.src = `${KOK}ortak/pencere.js?v=${SURUM3}`; s.async = true; s.onload = () => coz(window.AbPencere || null); s.onerror = () => { pnSoz = null; coz(null); }; (document.head || document.documentElement).appendChild(s); }));
  function pnAc() {
    const d = sonDurum; if (!d || !d.kitap) return;
    let ad = ''; try { const h = ifr.contentDocument.getElementById('ck-baslik'); ad = h ? ((h.firstChild && h.firstChild.textContent) || h.textContent) : ''; } catch (e) { /* */ }
    pnYukle().then((AP) => { if (AP) AP.ac({ anahtar: `ab:${d.kitap}/${d.kp}`, baslik: String(ad || d.kp).trim(), yer: pencere && pencere.getBoundingClientRect().left > innerWidth * 0.35 ? 'sol' : 'sag', url: `${KOK}ders-kitapligi/?gomulu=1&pn=1#${d.kitap}/k/${d.kp}` }); });
  }
  // v5.3: sıfır yeni sekme — «yeni» istekleri yüzen pencerede açılır
  const yeniPn = (url) => { pnYukle().then((AP) => { if (AP) AP.ac({ anahtar: `ab:u:${url}`, baslik: '', url }); else location.href = url; }); };
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || !e.data.ab) return;
    if (e.data.ab === 'secim') { secimDis(e); return; } // KURAL 29: pencere / çekmece iframe'indeki seçim
    if (!ifr || e.source !== ifr.contentWindow) { // ayrı penceredeki gömülü görünümden gelen bağ → bu sayfada aç
      const f = [...document.querySelectorAll('.abp iframe')].find((x) => x.contentWindow === e.source);
      if (f && e.data.ab === 'git') { if (e.data.yeni) yeniPn(e.data.url); else location.href = e.data.url; }
      return;
    }
    const d = e.data;
    if (d.ab === 'git') { if (d.yeni) yeniPn(d.url); else { kapat(true); location.href = d.url; } }
    else if (d.ab === 'durum') { sonDurum = d; if (d.kitap) yaz('ab:kitap', d.kitap); acBag.href = `${KOK}ders-kitapligi/#${d.kitap}/k/${d.kp}`; }
    else if (d.ab === 'kapat') kapat();
    else if (d.ab === 'odak') { girdi.focus(); girdi.select(); }
    else if (d.ab === 'dk-ders-secildi' && pencere._sy) pencere._sy().ders(d.ders, true); // kitaplık kendi içinde ders seçti → çip (geri yollamadan)
  });
  // F10: çip seçimi gömülü kitaplığa (DK4 sözleşmesi: adres ?ders=<kitapId|tum>, sonra postMessage {ab:'dk-ders', ders})
  function dkDers(ders) { try { if (ifr && ifr.contentWindow && ifHazir) ifr.contentWindow.postMessage({ ab: 'dk-ders', ders: dkKimlik(ders) }, location.origin); } catch (e) { /* çerçeve hazır değil */ } }

  // ---------- tetik: seçim (fare) / basılı tutup seçme (dokunma) ----------
  let TERIM = null, sonSecim = '', dokunuyor = false, stz = 0, scz = 0;
  const HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  const normal = (s) => String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => HARF[c]).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const EK = ['larinin', 'lerinin', 'larini', 'lerini', 'lardan', 'lerden', 'larin', 'lerin', 'lari', 'leri', 'nin', 'nun', 'dan', 'den', 'tan', 'ten', 'lar', 'ler', 'in', 'un', 'da', 'de', 'ta', 'te', 'yi', 'yu', 'ya', 'ye', 'si', 'su', 'i', 'u', 'a', 'e', 's'];
  function terimler() {
    if (TERIM) return TERIM;
    TERIM = fetch(`${KOK}ortak/ara-terim.json`, { cache: 'force-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => { const M = new Map(); const KI = (j && j.k) || [], gor = (c) => { const t = c.slice(0, 1), id = c.slice(2); return t === 'k' ? `${id}/tanim` : t === 't' ? `_terim/${id}` : `_sozluk/${id}`; }; for (const [a, i, c, alt] of (j && j.t) || []) { if (M.has(a)) continue; const L = [{ k: KI[i], c: gor(c) }, ...(alt || []).map(([i2, c2]) => ({ k: KI[i2], c: gor(c2) }))]; M.set(a, L); } return M; }).catch(() => new Map());
    return TERIM;
  }
  function bul(M, t) {
    const n = normal(t); let L = M.get(n);
    if (!L && n.length >= 5) for (const e of EK) if (n.endsWith(e) && n.length - e.length >= 4 && M.has(n.slice(0, -e.length))) { L = M.get(n.slice(0, -e.length)); break; }
    if (!L) return null;
    const k = kitapIpucu(); return L.find((x) => x.k === k) || L[0]; // sayfanın kitabındaki kart öne
  }
  async function secimBak() {
    if (oku('ab:secim') === '0' || kalemAcik()) return;
    const s = window.getSelection(); if (!s || s.isCollapsed || !s.rangeCount) { cipGizle(); return; }
    const n = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement);
    if (!n || yaziAlani(n) || n.closest('.ab-pencere, .ab-cip, .ab-balon, .ab-menu, .abcv')) return; // KURAL 29: yüzen pencere ve yan çekmece dahil
    let r = null; try { r = s.getRangeAt(0).getBoundingClientRect(); } catch (e) { /* yok */ }
    secimIsle(s.toString(), r, n.closest(PN_SEC), s.getRangeAt(0).cloneRange());
  }
  // seçimin bulunduğu yüzey (pencere / çekmece): o kapanınca balon temizlenir
  const PN_SEC = '.abp, .ab-pencere, [data-pencere], #cekmece, [data-yan], #ders-yan, [role=dialog]';
  async function secimIsle(ham, r, pn, aralik) {
    const t = String(ham || '').replace(/\s+/g, ' ').trim();
    if (t.length < 2 || t.length > 1500 || !/\p{L}/u.test(t)) { cipGizle(); return; }
    if (t.length > 60 || t.split(' ').length > 6) { sonSecim = t; cipGoster(t, r, pn, aralik, true); return; } // uzun seçim: aranmaz, yalnız çevrilir
    if (t === sonSecim && acik && !kenarda) { cipGoster(t, r, pn, aralik, true); return; } // kart zaten açık: yalnız çeviri simgesi
    sonSecim = t;
    const M = await terimler(), h = bul(M, t);
    if (h) { cipGizle(); ac({ kitap: h.k, ck: h.c, q: t, odak: false }); cipGoster(t, r, pn, aralik, true); return; } // kart açıldı; yanında yalnız çeviri simgesi
    cipGoster(t, r, pn, aralik);
  }
  // iç belgeden (pencere / çekmece iframe'i) gelen seçim: koordinat üst belgeninki; boş metin = seçim kalktı
  function kaynakCerceve(src) { // iletinin geldiği belgenin bu belgedeki iframe'i (iç içe çerçevede en dıştaki)
    let w = src; try { while (w && w.parent && w.parent !== window && w !== w.parent) w = w.parent; } catch (e) { return null; }
    return [...document.querySelectorAll('iframe')].find((f) => { try { return f.contentWindow === w; } catch (e) { return false; } }) || null;
  }
  function secimDis(e) {
    const v = e.data;
    if (!v.t) { if (cip && cip._dis) cipGizle(); return; }
    if (oku('ab:secim') === '0' || kalemAcik()) return;
    const q = v.r && isFinite(v.r.left) && isFinite(v.r.top) ? { left: +v.r.left, top: +v.r.top, right: +v.r.right, bottom: +v.r.bottom, width: v.r.right - v.r.left, height: v.r.bottom - v.r.top } : null;
    const f = kaynakCerceve(e.source);
    if (f && f.closest('.ab-pencere')) return; // kendi arama paneli (gömülü kitaplık): üst belgedeki secimBak dışlamasıyla aynı
    secimIsle(v.t, q, f ? f.closest(PN_SEC) || f : null).then(() => { if (cip && !cip.hidden) cip._dis = true; });
  }
  function cipGoster(t, r, pn, aralik, yalnizCevir) {
    // IST-012: dokunmatikte seçimin altında vurgu.js'in «Vurgula · Not · Ara» şeridi çıkar (Ara onun içinde) → ikinci çip yok
    try { const V = window.__abVurgu; if (V && V.secimSeridi && V.secimSeridi()) return; } catch (e) { /* yok */ }
    kur();
    if (!cip) {
      cip = document.createElement('div'); cip.className = 'ab-cip'; cip.hidden = true; cip.setAttribute('role', 'toolbar'); cip.setAttribute('aria-label', 'Seçili metin'); cip.dataset.abIc = '1'; /* kume.js dışlaması: iki düğmeli çipe ▾ takıp position:relative yapmasın */
      cip.innerHTML = `<button type="button" class="ab-cip-a">${IK.ara}<span></span></button><button type="button" class="ab-cip-c" title="Çevir: Türkçe ↔ İngilizce" aria-label="Çevir"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg></button>`;
      cip.addEventListener('mousedown', (e) => e.preventDefault()); // seçim silinmesin
      cip.addEventListener('click', (e) => {
        const q = cip.dataset.q, k = cip._k, a = cip._a; cipGizle();
        if (cip.firstChild.hidden || e.target.closest('.ab-cip-c')) window.__abCevir(a && a.startContainer.isConnected && !a.collapsed ? a : q, k); else ac({ q, odak: false });
      });
      document.body.appendChild(cip);
    }
    cip.dataset.q = t; cip._k = r || null; cip._a = aralik || null; cip.firstChild.hidden = !!yalnizCevir; cip.firstChild.lastChild.textContent = `Ara: ${t.length > 32 ? t.slice(0, 31) + '…' : t}`;
    cip.hidden = false;
    const W = genis(), cw = Math.min(cip.offsetWidth || 200, W - 16);
    const x = r ? Math.max(8, Math.min(W - cw - 8, r.left + r.width / 2 - cw / 2)) : W / 2 - cw / 2;
    const yA = r ? r.bottom + 10 : innerHeight / 2, y = r && r.bottom + 54 > innerHeight ? Math.max(8, r.top - 50) : yA;
    cip.style.transform = `translate3d(${Math.round(x)}px,${Math.round(dar() ? y + 34 : y)}px,0)`;
    clearTimeout(cip._z); cip._z = setTimeout(cipGizle, 6000);
    cip._dis = false; cip._pn = pn || null; clearInterval(cip._pz);
    if (cip._pn) cip._pz = setInterval(() => { const p = cip._pn; if (!p || !p.isConnected || !p.getClientRects().length) cipGizle(); }, 400);
  }
  function cipGizle() { if (cip) { cip.hidden = true; clearInterval(cip._pz); cip._pn = null; cip._dis = false; } }
  document.addEventListener('abpencere', (e) => { if (e.detail && e.detail.tur === 'kapat' && cip && cip._pn && !cip._pn.isConnected) cipGizle(); });
  document.addEventListener('mouseup', (e) => { if (e.button === 0 && !dokunuyor && !(cip && cip.contains(e.target))) setTimeout(secimBak, 20); }, { passive: true }); // çipin kendi tıkı çipi yeniden açmasın
  document.addEventListener('touchstart', () => { dokunuyor = true; }, { passive: true, capture: true });
  document.addEventListener('touchend', () => { dokunuyor = false; clearTimeout(stz); stz = setTimeout(secimBak, 420); }, { passive: true, capture: true });
  // IST-012: Android'de basılı tutup seçmek dokunuşu touchcancel ile bitirir (touchend gelmez) → dokunuyor takılı kalıyor, seçim çipi hiç çıkmıyordu
  document.addEventListener('touchcancel', () => { dokunuyor = false; clearTimeout(stz); stz = setTimeout(secimBak, 600); }, { passive: true, capture: true });
  document.addEventListener('selectionchange', () => { if (dokunuyor) return; clearTimeout(scz); scz = setTimeout(() => { const s = window.getSelection(); if (!s || s.isCollapsed) cipGizle(); }, 200); }); // ayrı zamanlayıcı: parmak kalktıktan sonra gelen seçim olayı bekleyen aramayı silmesin
  addEventListener('scroll', () => { if (cip && !cip.hidden) cipGizle(); }, { passive: true });

  // ---------- E9 (3 Ara): SAYFA + ARAÇ paleti — bu panel ve Ctrl+Boşluk paneli (ctrltik.js) aynı motoru kullanır ----------
  // Veri ortak/ara-sayfa.json (üretici: _ATMOSFER-AKADEMI/tools/ara_sayfa_uret.mjs) — yalnız bir arama paneli açılınca tembel yüklenir.
  // ESZ4 (ORT4): F10 ders çipleri (Tümü + ara-sayfa.json dersler[]; varsayılan bulunulan sayfanın dersi) · içerik dizini satırları
  // (ortak/ara-dizin.json) · F8 İngilizce ad (e) ve tekil / çoğul hoşgörüsü · F9 hidrometeoroloji görünür kodu MTO 351E.
  // Eşleşme aksansız ve büyük / küçük harf duyarsız (normal()): her sorgu sözcüğü satırdaki bir sözcüğün başı olmalı (3+ harfte iç parça da sayılır).
  // Satır = simge + «MTO 351E · Formül atlası» + tür. Enter / tık → gider · Ctrl (⌘) + Enter / Ctrl (⌘) + tık → yüzen pencerede (AbPencere) ·
  // orta tık → tarayıcının yeni sekmesi. Güçlü eşleşmede (bütün sözcükler adda ya da ders kodunda, satır «Konu» değil) ilk satır seçili gelir ve
  // Enter onu açar; değilse Enter eskisi gibi kitaplık aramasının ilk sonucunu açar. ↓ satırlarda gezer, son satırdan sonra kitaplık sonuçlarına iner.
  const SY_IK = {
    formul: '<path d="M17 4.5H7l5.4 7.5L7 19.5h10"/>',
    atlas: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z"/><path d="M9 4v14M15 6v14"/>',
    pusula: '<circle cx="12" cy="12" r="8.5"/><path d="m15.4 8.6-2.1 4.7-4.7 2.1 2.1-4.7z"/>',
    deneme: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.6 2.4M9.5 2.5h5"/>',
    yanlis: '<path d="M6 3h12v18l-6-4-6 4z"/><path d="m9.8 7.8 4.4 4.4M14.2 7.8l-4.4 4.4"/>',
    atolye: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
    soru: '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.4a2.4 2.4 0 1 1 3.3 2.2c-.7.3-1 .8-1 1.5v.5"/><path d="M12 16.6v.3"/>',
    hazirlik: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    cizim: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>',
    konu: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    kitap: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>',
    ara: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    sozluk: '<path d="M4 18 8.5 6 13 18M5.7 14h5.6"/><path d="M15 10.5h5M15 14h5M15 17.5h3"/>',
    terim: '<path d="M14.5 4c-2 0-2.7 1.2-3.1 3.2L9.3 17c-.4 2-1 3-3 3"/><path d="M7.5 10h7"/><path d="m15 14 4 5M19 14l-4 5"/>',
    hesap: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h3.5"/>',
    kars: '<rect x="3.5" y="5" width="7" height="14" rx="1.5"/><rect x="13.5" y="5" width="7" height="14" rx="1.5"/>',
    ag: '<circle cx="6" cy="6.5" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M8.2 6.6h7.6M7.1 8.5l3.8 7.6M16.9 9l-3.8 7.1"/>',
    kimya: '<path d="M9.5 3h5M10.5 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5.5-10V3"/><path d="M7.5 15h9"/>',
    isaret: '<path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4-6 4V4.5a1 1 0 0 1 1-1Z"/>',
    not: '<path d="M5 4h14v11l-5 5H5Z"/><path d="M14 20v-5h5"/><path d="M8.5 9h7M8.5 12.5h4"/>',
    ayar: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    dersler: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    ev: '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5"/>',
    kesfet: '<circle cx="12" cy="12" r="8.5"/><path d="m9 15 1.8-4.2L15 9l-1.8 4.2z"/>',
    harita: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z"/><path d="M9 4v14M15 6v14"/>',
    brifing: '<rect x="3.5" y="4.5" width="17" height="12" rx="1.5"/><path d="M12 16.5V20M8 20h8"/><path d="m7 12 3-3 2.5 2 4-4"/>',
    havza: '<path d="M3 17c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/><path d="M12 3.5c2.6 3.2 4 5.6 4 7.4a4 4 0 0 1-8 0c0-1.8 1.4-4.2 4-7.4z"/>',
    akis: '<path d="M3 8c3-2 6 2 9 0s6-2 9 0M3 13c3-2 6 2 9 0s6-2 9 0M3 18c3-2 6 2 9 0s6-2 9 0"/>',
    bulut: '<path d="M7 18h10a4 4 0 0 0 .6-8A5.5 5.5 0 0 0 7 9.5 4.3 4.3 0 0 0 7 18z"/>',
    arastirma: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    kalkan: '<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6z"/>',
    site: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9h17"/><path d="M6.5 6.8h.01M9 6.8h.01"/>',
    katman: '<path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/><path d="m3.5 16.5 8.5 4.5 8.5-4.5"/>',
    ekonomi: '<circle cx="9" cy="9" r="5.5"/><path d="M14.6 9.6a5.5 5.5 0 1 1-5 5"/><path d="M9 6.6v4.8M7.4 8h2.6"/>',
    grafik: '<path d="M4 4v16h16"/><path d="m7.5 15 3.5-4.5 3 2.5 5-6.5"/>',
    arti: '<path d="M12 5v14M5 12h14"/>',
  };
  const syIk = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SY_IK[k] || SY_IK.site}</svg>`;
  const syEsc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sozler = (s) => normal(s).split(' ').filter(Boolean);
  let SYV = null, SYS = null, syN = 0, SYD = [], SYI = null, SYIS = null;
  // ESZ4 F8: İngilizce + tekil / çoğul hoşgörüsü. Sorgu sözcüğü t, satır sözcüğü w ile eşleşir: w t ile başlar ya da t'nin kökü
  // (formulas → formula, atlases → atlas, notlar → not, formüller → formul) w'nin başıdır. Aksan / büyük harf normal()'de gider.
  const kokSoz = (t) => {
    if (t.length < 4) return t;
    let k = t;
    if (/ies$/.test(k)) k = k.slice(0, -3) + 'y';
    else if (/(sses|shes|ches|xes|ses)$/.test(k)) k = k.slice(0, -2);
    else if (/[^su]s$/.test(k)) k = k.slice(0, -1);
    k = k.replace(/(lari|leri|larim|lerim|lar|ler)$/, '');
    return k.length >= 3 ? k : t;
  };
  const eslesir = (t) => { const k = kokSoz(t); return k === t ? (w) => w.startsWith(t) : (w) => w.startsWith(t) || w.startsWith(k); };
  // ARA5: ara-sayfa.json tek istek — ara-kart.js ile ortak söz (window.__abVeriPay); kim önce isterse o indirir, veri salt okunur
  const syHam = () => { const P = (window.__abVeriPay = window.__abVeriPay || {}); return P['ara-sayfa.json'] || (P['ara-sayfa.json'] = fetch(`${KOK}ortak/ara-sayfa.json?v=${SURUM3}`).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((j) => { if (!j) delete P['ara-sayfa.json']; return j; })); };
  function syYukle() {
    if (SYV) return Promise.resolve(SYV);
    return SYS || (SYS = syHam().then((j) => {
      SYD = (j && Array.isArray(j.dersler) ? j.dersler : []).map((x) => ({ ...x, yol: (x.y || []).map((y) => String(y).toLowerCase()) }));
      // F9: dersin takma kodları ve adı («316», «mto 316», «hidrometeoroloji», «hydrometeorology») ders kodu gibi sayılır → «316 formül atlası» + Enter satıra gider
      const DKS = {}, BOS = new Set(['and', 'the', 'ile', 'for']);
      SYD.forEach((x) => { DKS[x.g] = sozler([x.d, x.a, x.e, x.k].join(' ')).filter((w) => (w.length >= 3 && !BOS.has(w)) || /\d/.test(w)); });
      SYV = (j && Array.isArray(j.s) ? j.s : []).map((o, i) => { const hep = sozler([o.d, o.a, o.e, o.t, o.k].join(' ')); return { o, i, ad: sozler(o.a), en: sozler(o.e), enT: normal(o.e), dk: [...new Set([...sozler(o.d), ...(DKS[o.g] || [])])], hep: [...new Set(hep)], tam: ' ' + hep.join(' ') + ' ' }; });
      return SYV;
    }).catch(() => { SYS = null; return []; }));
  }
  // F10 + F8: İÇERİK dizini (ortak/ara-dizin.json: Akademi kavram / tanım / formül / grafik, ders notu bölümü, soru, alt site sayfası;
  // 5. alan İngilizce ad, 6. alan ders kimliği). Paletin sayfa / araç satırlarının altında en iyi 6 eşleşme. Gömülü kitaplık aynı dosyayı
  // okur: aynı adres + koşullu istek (önbellek paylaşılır, değiştiyse yenisi gelir).
  const IC_IK = [[/tanım/i, 'terim'], [/formül/i, 'formul'], [/grafik/i, 'grafik'], [/hafta/i, 'konu'], [/ders notu/i, 'not'], [/soru/i, 'soru'], [/sınav/i, 'atolye'], [/simülasyon|laboratuvar/i, 'akis'], [/kavram|ispat/i, 'kesfet'], [/harita/i, 'harita'], [/hec-hms/i, 'havza'], [/brifing/i, 'brifing'], [/cfd/i, 'akis'], [/araştırma/i, 'arastirma'], [/bulut/i, 'bulut'], [/cbs/i, 'katman']];
  const KOD_BAS = /^(?:MTO|EKO)\s?\d{3}E?(?:\s?·\s?\d{3}E?)?(?:\s*[·:]\s*|\s+)/i;
  function syIcYukle() {
    if (SYI) return Promise.resolve(SYI);
    // TAM5: ara-dizin.json da ortak sözde (ara-kart.js + Ders Kitaplığı aynı nesneyi okur; salt okunur)
    const dz = () => { const P = (window.__abVeriPay = window.__abVeriPay || {}); return P['ara-dizin.json'] || (P['ara-dizin.json'] = fetch(`${KOK}ortak/ara-dizin.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((j) => { if (!j) delete P['ara-dizin.json']; return j; })); };
    return SYIS || (SYIS = Promise.all([syYukle(), dz()]).then(([, j]) => {
      const DK = {}; SYD.forEach((x) => { DK[x.g] = x.d; });
      SYI = ((j && j.o) || []).map((x, i) => {
        const [t, a, kisa, u, e, g] = x, adS = sozler(a + ' ' + (e || ''));
        const ik = (IC_IK.find(([r]) => r.test(t)) || [0, 'site'])[1], d = (g && DK[g]) || '';
        // adın başındaki ders kodu satırın kalın kodunda zaten var («MTO 302E sınav atölyesi» → «MTO 302E · Sınav atölyesi»)
        let ag = d ? a.replace(KOD_BAS, '') : a; ag = ag && ag !== a ? ag[0].toLocaleUpperCase('tr') + ag.slice(1) : a;
        return { o: { d, a: ag, e: e || '', t, u, g: g || '', i: ik, ic: 1 }, i, ad: adS, ks: sozler(kisa), tam: ' ' + adS.join(' ') + ' ', enT: normal(e || '') };
      });
      return SYI;
    }).catch(() => { SYIS = null; return []; }));
  }
  // q → [{o, p, guclu, en}] (puana göre); ders: bulunulan sayfanın dersi (o dersin satırları öne). Süzgeç çağıranda (syKur).
  function syAra(q, ders) {
    const Q = sozler(q); if (!Q.length || !SYV) return [];
    const R = [], qn = Q.join(' ');
    for (const r of SYV) {
      let p = 0, adda = 0, enda = 0, guclu = true;
      for (const t of Q) {
        const bas = eslesir(t);
        if (r.ad.some(bas)) { p += r.ad.includes(t) ? 14 : 10; adda++; }
        else if (r.en.some(bas)) { p += r.en.includes(t) ? 14 : 10; adda++; enda++; }
        else if (r.dk.some(bas)) p += 7;
        else if (r.hep.some(bas)) { p += 3; guclu = false; }
        else if (t.length >= 3 && r.tam.includes(t)) { p += 1; guclu = false; }
        else { p = -1; break; }
      }
      if (p < 0) continue;
      if (!adda) guclu = false;
      if (r.enT && (r.enT === qn || r.enT.startsWith(qn + ' '))) p += 6;   // İngilizce adın tamamı / başı
      if (r.o.t === 'Konu') { guclu = false; p -= 2; }
      // güçlü eşleşme (Enter'ı kitaplık aramasından alır) yalnız ARAÇ satırında (x: atölye kipi, kitaplık sekmesi, Akademi, komut);
      // tek sözcükte de sözcüğün tamamı ya da bir harf eksiği gerekir («atlas» → atlası evet, «kar» → karşılaştır hayır)
      const tamSoz = (w) => w === Q[0] || (Q[0].length >= 4 && w.startsWith(Q[0]) && w.length - Q[0].length <= 1) || (kokSoz(Q[0]) !== Q[0] && w === kokSoz(Q[0]));
      if (!r.o.x || (Q.length === 1 && !r.ad.some(tamSoz) && !r.en.some(tamSoz))) guclu = false;
      if (ders && r.o.g === ders) p += 4;
      R.push({ o: r.o, p: p - r.ad.length * 0.3, guclu, i: r.i, en: enda > 0 && enda === adda, adda });
    }
    return R.sort((a, b) => b.p - a.p || a.i - b.i);
  }
  // içerik dizini: her sözcük adda (TR + EN) ya da kısa açıklamada; ardışık sözcük ve İngilizce adın tamamı öne
  function syIcAra(q) {
    const Q = sozler(q); if (!Q.length || !SYI || Q.join('').length < 3) return [];
    const qn = Q.join(' '), R = [];
    for (const r of SYI) {
      let p = 0;
      for (const t of Q) {
        const bas = eslesir(t);
        if (r.ad.some(bas)) p += r.ad.includes(t) ? 4 : 3;
        else if (t.length >= 3 && r.ks.some(bas)) p += 0.8;
        else { p = -1; break; }
      }
      if (p < 0) continue;
      if (Q.length > 1 && r.tam.includes(' ' + qn)) p += 3;
      if (r.enT && (r.enT === qn || r.enT.startsWith(qn + ' '))) p += 5;
      R.push({ o: r.o, p: p - r.ad.length * 0.08, guclu: false, i: r.i, ic: true });
    }
    return R.sort((a, b) => b.p - a.p || a.i - b.i);
  }
  const syUrl = (o) => new URL(o.u || '', KOK).href;
  const syAd = (o) => (o.d ? o.d + ' · ' : '') + o.a;
  // bulunulan sayfanın dersi (F10 varsayılan çip): sayfa işareti · React ders adı (#/ders/mto-351) · yol / çapadaki kimlik · alt site.
  // Ders tablosu (ara-sayfa.json dersler[].y) yüklüyse ondan; yoksa yerleşik eşlemeyle (eşzamanlı: ilk açılışta gömülü kitaplık adresine girer).
  const DERS_TAKMA = { mto351: 'mto316', mto351e: 'mto316', mto229: 'mto342e', mto229e: 'mto342e' };
  const DERS_SLUG = { ...DERS, 'mto-342': 'mto342e', 'mto-344': 'mto302e', 'mto-388': 'mto388', 'eko-201': 'eko201e' };
  const YOL_D = { ...YOL, cbs: 'mto388' };
  function sayfaDersi() {
    const m = document.querySelector('meta[name="ara-kitap"]'); if (m && m.content) return m.content.toLowerCase();
    let h = location.hash; try { h = decodeURIComponent(h); } catch (e) { /* bozuk */ }
    const s = (location.pathname + ' ' + h).toLowerCase(), P = s.split(/[\s/#?&=.]+/).filter(Boolean);
    const gec = (g) => (!SYD.length || SYD.some((d) => d.g === g) ? g : '');
    if (SYD.length) for (const p of P) { const x = SYD.find((d) => d.yol.includes(p)); if (x) return x.g; }
    const a = /#\/ders\/([a-z]+-\d+)/.exec(s); if (a && DERS_SLUG[a[1]]) return DERS_SLUG[a[1]];
    const r = /\b((?:mto|eko)\d{3}e?)\b/.exec(s); if (r) return gec(DERS_TAKMA[r[1]] || r[1]);
    const y = Object.keys(YOL_D).find((d) => location.pathname.includes('/' + d + '/')); return y ? YOL_D[y] : '';
  }
  const syDers = () => sayfaDersi() || kitapIpucu();
  // gömülü kitaplığa giden ders kimliği: Ders Kitaplığı'nda kitabı olmayan ders (dersler[].kitap yok: MTO 388, EKO 201E …) → 'tum'.
  // Kitaplık tanımadığı kimliği yok sayar ve önceki dersinde kalırdı; böylece palet o dersi süzer, kitaplık bütün dersleri gösterir.
  // Ders tablosu yüklenmeden çağrılırsa kimlik olduğu gibi döner (adres kuran yerler önce syYukle'yi bekler).
  function dkKimlik(g) {
    g = String(g || 'tum'); if (g === 'tum' || !SYD.length) return g;
    const x = SYD.find((d) => d.g === g); return x && x.kitap ? g : 'tum';
  }
  // ARA5: arama motoru + cevap kartı (ortak/ara-kart.js; kendi kendine yeter, dizini kendisi tembel yükler)
  let akSoz = null;
  const akYukle = () => (window.__abAraKart ? window.__abAraKart.hazir().then(() => window.__abAraKart) : (akSoz = akSoz || new Promise((coz) => {
    let s = document.getElementById('abak-betik');
    if (!s) { s = document.createElement('script'); s.id = 'abak-betik'; s.src = `${KOK}ortak/ara-kart.js?v=${SURUM_D['ara-kart.js'] || SURUM}`; s.async = true; (document.head || document.documentElement).appendChild(s); }
    let n = 0; const bak = () => { if (window.__abAraKart) window.__abAraKart.hazir().then(() => coz(window.__abAraKart), () => coz(null)); else if (++n < 120) setTimeout(bak, 60); else { akSoz = null; coz(null); } }; bak();
  })));
  let vgSoz = null;
  const vurguAl = () => window.__abVurgu ? Promise.resolve(window.__abVurgu) : (vgSoz = vgSoz || new Promise((coz) => {
    let s = document.getElementById('abv-betik');
    if (!s) { s = document.createElement('script'); s.id = 'abv-betik'; s.src = `${KOK}ortak/vurgu.js?v=${SURUM_D['vurgu.js'] || SURUM3}`; s.async = true; (document.head || document.documentElement).appendChild(s); }
    let n = 0; const bak = () => { if (window.__abVurgu) coz(window.__abVurgu); else if (++n < 60) setTimeout(bak, 100); else { vgSoz = null; coz(null); } }; bak();
  }));
  function syKomut(c) {
    if (c === 'isaretlerim' || c === 'notlar') vurguAl().then((V) => { if (V && V.panel) V.panel(c === 'notlar' ? 'n' : 'v'); });
  }
  // yüzen pencerede (Ctrl + tık ile aynı pencere türü: ctrltik.js _pencere → AbPencere; kitaplık çekmece görünümü gömülü kipte)
  function syPencere(o) {
    if (o.c) { syKomut(o.c); return; }
    const u = new URL(syUrl(o));
    if (u.href.startsWith(KOK + 'ders-kitapligi/') && /\/k\//.test(u.hash)) { u.searchParams.set('gomulu', '1'); u.searchParams.set('pn', '1'); }
    const w = Math.min(980, innerWidth * 0.62), h = innerHeight * 0.8, C = window.AbCtrl;
    if (C && C._pencere) { C._pencere({ anahtar: 'ab7b:' + u.href, baslik: syAd(o), url: u.href, w, h }); return; }
    pnYukle().then((AP) => { if (AP) AP.ac({ anahtar: `ab7b:${u.href}#s${++syN}`, baslik: syAd(o), url: u.href, w, h }); });
  }
  function syGit(o) {
    const u = new URL(syUrl(o));
    if (u.origin + u.pathname + u.search !== location.origin + location.pathname + location.search) { location.href = u.href; return; }
    if (u.hash && location.hash !== u.hash) location.hash = u.hash;
    else if (u.hash) { const el = document.getElementById(decodeURIComponent(u.hash.slice(1))); if (el) el.scrollIntoView(); }
  }
  let syStilVar = false;
  function syStil() {
    if (syStilVar || document.getElementById('ab-sy-stil')) return; syStilVar = true;
    const s = document.createElement('style'); s.id = 'ab-sy-stil';
    s.textContent = `.ab-sy{flex:none;display:flex;flex-direction:column;gap:1px;max-height:min(232px,36vh);overflow-y:auto;overscroll-behavior:contain;margin:0;padding:4px 6px 6px;border-bottom:1px solid rgba(15,23,42,.1)}
.ab-sy[hidden],.ab-sy-ders[hidden],.ab-sy-not[hidden]{display:none!important}
.ab-sy-s{flex:none;display:flex;align-items:center;gap:10px;width:100%;min-height:40px;margin:0;padding:4px 10px 4px 6px;border:0;border-radius:10px;background:none;color:inherit;font:15px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ab-sy-s:hover{background:rgba(29,95,214,.07)}
.ab-sy-s.ab-sy-ak{background:rgba(29,95,214,.14)}
.ab-sy-s:focus-visible{outline:2px solid #1d5fd6;outline-offset:-2px}
.ab-sy-s.ab-sy-icb{position:relative;margin-top:5px}
.ab-sy-s.ab-sy-icb::before{content:"";position:absolute;left:8px;right:8px;top:-3px;height:1px;background:rgba(15,23,42,.12)}
.ab-sy-i{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:rgba(29,95,214,.1);color:#1d5fd6}
.ab-sy-i svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ab-sy-a{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ab-sy-a b{font-weight:650}
.ab-sy-en{font-weight:400;color:#6b7280}
.ab-sy-t{flex:none;max-width:36%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;color:#6b7280}
.ab-sy-ders{flex:none;display:flex;flex-wrap:wrap;gap:5px 6px;margin:0;padding:6px 10px 7px;border-bottom:1px solid rgba(15,23,42,.08)}
.ab-sy-c{flex:none;display:inline-flex;align-items:center;gap:5px;min-height:28px;max-width:100%;margin:0;padding:3px 9px 3px 7px;border:1px solid rgba(15,23,42,.17);border-radius:999px;background:transparent;color:inherit;font:600 12.5px/1.15 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ab-sy-c svg{flex:none;width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;color:#1d5fd6}
.ab-sy-c:hover{border-color:rgba(29,95,214,.55);background:rgba(29,95,214,.06)}
.ab-sy-c[aria-checked=true]{background:#1d5fd6;border-color:#1d5fd6;color:#fff}
.ab-sy-c[aria-checked=true] svg{color:#fff}
.ab-sy-c:focus-visible{outline:2px solid #1d5fd6;outline-offset:2px}
.ab-sy-cs{font-weight:500;font-size:11.5px;opacity:.75;font-variant-numeric:tabular-nums}
.ab-sy-c.ab-sy-c0:not([aria-checked=true]){opacity:.5}
.ab-sy-not{flex:none;margin:0;padding:6px 12px 0;font:600 12.5px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#9a5b00}
@media (pointer:coarse){.ab-sy-s{min-height:44px}.ab-sy-c{min-height:32px;padding:4px 11px 4px 8px}}
@media (max-width:460px){.ab-sy-t{display:none}.ab-sy-ders{flex-wrap:nowrap;gap:6px;padding:6px 8px 7px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent)}.ab-sy-ders::-webkit-scrollbar{display:none}.ab-sy-ders.ab-sy-son{-webkit-mask-image:none;mask-image:none}}
@media (max-width:640px){.ab-sy{max-height:min(156px,24vh)}}
.ab-pencere .ab-sy-ders{flex-wrap:nowrap;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent)}
.ab-pencere .ab-sy-ders::-webkit-scrollbar{display:none}
.ab-pencere .ab-sy-ders.ab-sy-son{-webkit-mask-image:none;mask-image:none}
.ab-pencere .ab-sy{max-height:min(150px,20vh)}
:root[data-theme=dark] .ab-sy,:root.dark .ab-sy,:root[data-tema=koyu] .ab-sy,:root[data-theme=dark] .ab-sy-ders,:root.dark .ab-sy-ders,:root[data-tema=koyu] .ab-sy-ders{border-color:rgba(255,255,255,.1)}
:root[data-theme=dark] .ab-sy-i,:root.dark .ab-sy-i,:root[data-tema=koyu] .ab-sy-i{background:rgba(110,162,255,.16);color:#8fb6ff}
:root[data-theme=dark] .ab-sy-t,:root.dark .ab-sy-t,:root[data-tema=koyu] .ab-sy-t,:root[data-theme=dark] .ab-sy-en,:root.dark .ab-sy-en,:root[data-tema=koyu] .ab-sy-en{color:#9aa6b8}
:root[data-theme=dark] .ab-sy-s.ab-sy-ak,:root.dark .ab-sy-s.ab-sy-ak,:root[data-tema=koyu] .ab-sy-s.ab-sy-ak{background:rgba(110,162,255,.2)}
:root[data-theme=dark] .ab-sy-s.ab-sy-icb::before,:root.dark .ab-sy-s.ab-sy-icb::before,:root[data-tema=koyu] .ab-sy-s.ab-sy-icb::before{background:rgba(255,255,255,.12)}
:root[data-theme=dark] .ab-sy-c,:root.dark .ab-sy-c,:root[data-tema=koyu] .ab-sy-c{border-color:rgba(255,255,255,.2)}
:root[data-theme=dark] .ab-sy-c svg,:root.dark .ab-sy-c svg,:root[data-tema=koyu] .ab-sy-c svg{color:#8fb6ff}
:root[data-theme=dark] .ab-sy-c[aria-checked=true],:root.dark .ab-sy-c[aria-checked=true],:root[data-tema=koyu] .ab-sy-c[aria-checked=true]{background:#2f6fe4;border-color:#2f6fe4;color:#fff}
:root[data-theme=dark] .ab-sy-c[aria-checked=true] svg,:root.dark .ab-sy-c[aria-checked=true] svg,:root[data-tema=koyu] .ab-sy-c[aria-checked=true] svg{color:#fff}
:root[data-theme=dark] .ab-sy-not,:root.dark .ab-sy-not,:root[data-tema=koyu] .ab-sy-not{color:#f3b75a}
.ab-sy-kap{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:2px 4px;margin:0;padding:3px 8px 4px;font:500 12.5px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#6b7280}
.ab-sy-kap[hidden]{display:none!important}
.ab-sy-kr{display:inline-flex;flex-wrap:wrap;gap:2px 4px}
.ab-sy-k{display:inline-flex;align-items:center;gap:4px;min-height:26px;margin:0;padding:2px 8px 2px 6px;border:0;border-radius:999px;background:none;color:inherit;font:inherit;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ab-sy-k svg{flex:none;width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;opacity:.8}
.ab-sy-k:hover{background:rgba(29,95,214,.07);color:#334155}
.ab-sy-k[aria-checked=true]{background:rgba(29,95,214,.1);color:#1d4fb8;font-weight:650}
.ab-sy-k.ab-sy-suz{margin-left:auto}
.ab-sy-k.ab-sy-suz[aria-expanded=true]{color:#1d4fb8}
.ab-sy-k:focus-visible{outline:2px solid #1d5fd6;outline-offset:1px}
.ab-sy-ozet .ab-sy{flex:1 1 auto;min-height:0;max-height:none!important;border-bottom:0}
.ab-sy-ozet>iframe,.ab-sy-ozet>.ab-govde{display:none!important}
.ab-sy-lb{display:flex;flex-direction:column;gap:1px}
.ab-sy-g{display:flex;flex-direction:column;gap:1px;margin:4px 0 2px}
.ab-sy-gb{display:flex;align-items:center;gap:6px;margin:4px 8px 2px;font:700 12px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#64748b}
.ab-sy-gb{width:calc(100% - 16px);border:0;background:transparent;cursor:pointer;padding:6px 4px;border-radius:8px;text-align:left}.ab-sy-gb:hover,.ab-sy-gb:focus-visible{background:rgba(29,95,214,.08)}.ab-sy-gok{margin-left:auto;transition:transform .12s linear}.ab-sy-gb[aria-expanded=true] .ab-sy-gok{transform:rotate(90deg)}.ab-sy-kp>.ab-sy-s,.ab-sy-kp>.ab-sy-daha{display:none}
.ab-sy-gb svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;color:#1d5fd6}
.ab-sy-gs{font-weight:500;letter-spacing:0;opacity:.8;font-variant-numeric:tabular-nums}
.ab-sy-ozet .ab-sy-s{font-size:16px;min-height:42px}
.ab-sy-a b[lang]{font-weight:650}
.ab-sy-daha,.ab-sy-kit{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;min-height:32px;margin:2px 0 2px 8px;padding:3px 10px 3px 8px;border:1px solid rgba(15,23,42,.14);border-radius:999px;background:none;color:#1d4fb8;font:600 13.5px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer}
.ab-sy-daha svg,.ab-sy-kit svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ab-sy-daha:hover,.ab-sy-kit:hover{background:rgba(29,95,214,.07)}
.ab-sy-daha:focus-visible,.ab-sy-kit:focus-visible{outline:2px solid #1d5fd6;outline-offset:2px}
.ab-sy-alt{padding:4px 0 8px;border-top:1px solid rgba(15,23,42,.08);margin-top:4px}
.ab-sy-alt[hidden],.ab-sy-kart[hidden]{display:none!important}
.ab-sy-yok{margin:10px 12px;font:15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#64748b}
@media (pointer:coarse){.ab-sy-k{min-height:32px;padding:3px 10px 3px 8px}.ab-sy-daha,.ab-sy-kit{min-height:38px}}
:root[data-theme=dark] .ab-sy-kap,:root.dark .ab-sy-kap,:root[data-tema=koyu] .ab-sy-kap,:root[data-theme=dark] .ab-sy-gb,:root.dark .ab-sy-gb,:root[data-tema=koyu] .ab-sy-gb,:root[data-theme=dark] .ab-sy-yok,:root.dark .ab-sy-yok,:root[data-tema=koyu] .ab-sy-yok{color:#9aa6b8}
:root[data-theme=dark] .ab-sy-k[aria-checked=true],:root.dark .ab-sy-k[aria-checked=true],:root[data-tema=koyu] .ab-sy-k[aria-checked=true],:root[data-theme=dark] .ab-sy-k.ab-sy-suz[aria-expanded=true],:root.dark .ab-sy-k.ab-sy-suz[aria-expanded=true],:root[data-tema=koyu] .ab-sy-k.ab-sy-suz[aria-expanded=true]{background:rgba(110,162,255,.16);color:#a9c6ff}
:root[data-theme=dark] .ab-sy-k:hover,:root.dark .ab-sy-k:hover,:root[data-tema=koyu] .ab-sy-k:hover{color:#dbe4f0}
:root[data-theme=dark] .ab-sy-gb svg,:root.dark .ab-sy-gb svg,:root[data-tema=koyu] .ab-sy-gb svg{color:#8fb6ff}
:root[data-theme=dark] .ab-sy-daha,:root.dark .ab-sy-daha,:root[data-tema=koyu] .ab-sy-daha,:root[data-theme=dark] .ab-sy-kit,:root.dark .ab-sy-kit,:root[data-tema=koyu] .ab-sy-kit{border-color:rgba(255,255,255,.18);color:#a9c6ff}
:root[data-theme=dark] .ab-sy-alt,:root.dark .ab-sy-alt,:root[data-tema=koyu] .ab-sy-alt{border-color:rgba(255,255,255,.1)}`;
    (document.head || document.documentElement).appendChild(s);
  }
  // her dersin toplam satırı (boş sorguda çip sayısı): sayfa / araç + içerik dizini
  let SYT = null;
  const syToplam = () => {
    if (SYT && SYI) return SYT;
    const T = { tum: 0 }; for (const r of (SYV || []).concat(SYI || [])) { T.tum++; if (r.o.g) T[r.o.g] = (T[r.o.g] || 0) + 1; }
    if (SYI) SYT = T; return T;
  };
  // liste: boş kap (paneldeki girdinin altına konur; ders çipleri ve «bu ders için sonuç yok» notu hemen önüne eklenir) · girdi: panelin arama kutusu ·
  // o: { kapat() (gezinmeden önce paneli kapatır), ders() (Tümü'de öne alınacak ders), sec (ilk çip; yoksa bulunulan sayfanın dersi, o da yoksa
  //      Tümü), dersDegisti(g) (kullanıcı çip seçti → gömülü kitaplığa ilet) }
  // → { yaz(q), tus(e) → bool (olay işlendi), ders(g, sessiz) (çipi dışarıdan seç; sessiz: geri bildirim yok), secili(), liste() / cipler() (sınama) }
  // F10 süzgeç: seçili dersin satırları + derssiz genel sayfa / araç satırları (Ayarlar, İşaretlerim, Dersler…); içerik satırı yalnız kendi dersinde
  // (derssiz içerik yalnız Tümü'de). Seçili ders için hiç sonuç yoksa öbür derslerinkiler gösterilir, üstte «<kod>: bu ders için sonuç yok · öbür dersler».
  // ESZ5 ARA5 (o.ozet: Ctrl+Boşluk paleti ve mavi panel): yazınca gömülü kitaplık gizlenir; yerine CEVAP KARTI (ortak/ara-kart.js) + en çok
  // 3 grup (Kavramlar ve terimler · Sorular · Sayfalar ve araçlar; her biri ilk 5 + «+n daha»). Kapsam tek ince satır, HEP arama kutusunun
  // hemen altında: «Tümü» (varsayılan) · «Yalnız bu ders» · «Süz» (ders çipleri onun içinde). Seçim oturum boyunca hatırlanır (sessionStorage).
  // «Kitaplıkta bütün sonuçlar» → o.kitaplik(q) (gömülü kitaplık görünür). Ders Kitaplığı yerleri o.icerde(kitap, ck) ile panelin içinde açılır.
  function syKur(liste, girdi, o = {}) {
    const OZ = !!o.ozet;
    syStil(); syYukle(); if (!OZ) syIcYukle();
    liste.classList.add('ab-sy'); liste.hidden = true;
    const bar = document.createElement('div'); bar.className = 'ab-sy-ders'; bar.hidden = true;
    bar.setAttribute('role', 'radiogroup'); bar.setAttribute('aria-label', 'Ders süzgeci');
    const not = document.createElement('div'); not.className = 'ab-sy-not'; not.hidden = true; not.setAttribute('role', 'status');
    const kap = OZ ? document.createElement('div') : null, kok = OZ ? (o.kok || liste.parentNode) : null;
    let lb = liste, kartEl = null, altEl = null;
    if (OZ) {
      kap.className = 'ab-sy-kap';
      kartEl = document.createElement('div'); kartEl.className = 'ab-sy-kart'; kartEl.hidden = true;
      lb = document.createElement('div'); lb.className = 'ab-sy-lb';
      altEl = document.createElement('div'); altEl.className = 'ab-sy-alt'; altEl.hidden = true;
      liste.append(kartEl, lb, altEl);
    }
    lb.setAttribute('role', 'listbox'); lb.setAttribute('aria-label', OZ ? 'Sonuçlar' : 'Sayfalar, araçlar ve içerik');
    if (liste.parentNode) { if (kap) liste.parentNode.insertBefore(kap, liste); liste.parentNode.insertBefore(bar, liste); liste.parentNode.insertBefore(not, liste); }
    const kapsamOku = () => { try { return sessionStorage.getItem('ab:ara-kapsam') || 'tum'; } catch (e) { return 'tum'; } };
    let L = [], ak = -1, sonQ = null, sec = OZ ? kapsamOku() : String(o.sec || sayfaDersi() || 'tum'), say = null, yedek = false;
    let suzAcik = false, kitapta = false, GR = [], acikG = new Set(), kartVar = false, sonOlc = null;
    const gecerli = (g) => g === 'tum' || !SYD.length || SYD.some((x) => x.g === g);
    let klvGez = false;
    const isaretle = () => {
      liste.querySelectorAll('.ab-sy-s').forEach((e, i) => {
        const s = i === ak; e.classList.toggle('ab-sy-ak', s); e.setAttribute('aria-selected', String(s));
        if (s) { const gk = e.closest('.ab-sy-kp'); if (gk && klvGez) { gk.classList.remove('ab-sy-kp'); GAC.add(gk.dataset.gid); const gb = gk.querySelector('.ab-sy-gb'); if (gb) gb.setAttribute('aria-expanded', 'true'); } }
        if (s && OZ) { const R = liste.getBoundingClientRect(), r = e.getBoundingClientRect(); if (r.top < R.top) liste.scrollTop -= R.top - r.top + 4; else if (r.bottom > R.bottom) liste.scrollTop += r.bottom - R.bottom + 4; }
        else if (s) { const y = e.offsetTop - liste.offsetTop; if (y < liste.scrollTop) liste.scrollTop = y; else if (y + e.offsetHeight > liste.scrollTop + liste.clientHeight) liste.scrollTop = y + e.offsetHeight - liste.clientHeight; }
      });
    };
    // ---- ARA5 kapsam satırı (yalnız o.ozet) ----
    const kapCiz = () => {
      if (!kap) return;
      const pd = sayfaDersi(), g2 = sec !== 'tum' ? sec : pd, x2 = g2 && SYD.find((d) => d.g === g2);
      const dersAd = sec !== 'tum' && sec !== pd && x2 ? `Yalnız ${x2.d}` : 'Yalnız bu ders';
      kap.innerHTML = `<span class="ab-sy-kr" role="radiogroup" aria-label="Arama kapsamı"><button type="button" role="radio" class="ab-sy-k" data-k="tum" aria-checked="${sec === 'tum'}" tabindex="${sec === 'tum' ? 0 : -1}" title="Bütün derslerde ara">${syIk('dersler')}<span>Tümü</span></button>`
        + (x2 ? `<button type="button" role="radio" class="ab-sy-k" data-k="${syEsc(g2)}" aria-checked="${sec !== 'tum'}" tabindex="${sec !== 'tum' ? 0 : -1}" title="${syEsc(`${x2.d} · ${x2.a}`)}">${syIk(x2.i)}<span>${syEsc(dersAd)}</span></button>` : '')
        + `</span><button type="button" class="ab-sy-k ab-sy-suz" aria-expanded="${suzAcik}" aria-label="Süz: ders seç" title="Süz: ders seç">${syIk('ayar')}<span>Süz</span></button>`;
      kap.hidden = false;
    };
    const ozetSinif = () => { if (kok) kok.classList.toggle('ab-sy-ozet', !!sonQ && !kitapta); };
    const kitapGoster = (on) => { kitapta = !!on; ozetSinif(); liste.hidden = kitapta || !(L.length || kartVar); };
    // Ders Kitaplığı adresi → panelin içinde (gömülü kitaplık) açılır; başka yer → false (çağıran sayfayı değiştirir)
    const icerdeAc = (url) => {
      if (!o.icerde) return false;
      const m = /ders-kitapligi\/(?:index\.html)?(?:\?[^#]*)?#([^/]+)\/k\/(.+)$/.exec(String(url || '')); if (!m) return false;
      kitapGoster(true); try { o.icerde(m[1], decodeURIComponent(m[2])); } catch (e) { return false; } return true;
    };
    if (kap) {
      kap.addEventListener('mousedown', (e) => { if (e.button === 0 && girdi) e.preventDefault(); });
      kap.addEventListener('click', (e) => {
        const b = e.target.closest('.ab-sy-k'); if (!b) return; e.preventDefault(); e.stopPropagation();
        if (b.classList.contains('ab-sy-suz')) { suzAcik = !suzAcik; kapCiz(); cipCiz(); return; }
        secYap(b.dataset.k);
      });
      kap.addEventListener('keydown', (e) => {
        const b = e.target.closest('.ab-sy-k[role=radio]'); if (!b || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
        const B = [...kap.querySelectorAll('.ab-sy-k[role=radio]')], j = (B.indexOf(b) + (/Right|Down/.test(e.key) ? 1 : B.length - 1)) % B.length;
        e.preventDefault(); e.stopPropagation(); secYap(B[j].dataset.k); const n = kap.querySelector(`.ab-sy-k[data-k="${B[j].dataset.k}"]`); if (n) n.focus();
      });
    }
    // telefonda (≤ 460 px) çipler tek satır, yatay sürüklenir (kitaplık sonuçlarına yer kalsın): seçili çip görünür, sonda solma kalkar
    const sonMu = () => bar.classList.toggle('ab-sy-son', bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 2);
    const cipGoster = () => {
      if (bar.scrollWidth <= bar.clientWidth + 1) { sonMu(); return; }
      const s = bar.querySelector('.ab-sy-c[aria-checked="true"]');
      if (s) { const b = bar.getBoundingClientRect(), r = s.getBoundingClientRect(); if (r.left < b.left + 4 || r.right > b.right - 28) bar.scrollLeft += r.left - b.left - 8; }
      sonMu();
    };
    bar.addEventListener('scroll', sonMu, { passive: true });
    const cipCiz = () => {
      if (!SYD.length) { bar.hidden = true; return; }
      const T = say || syToplam(), C = [{ g: 'tum', d: 'Tümü', a: 'Bütün dersler', i: 'dersler' }].concat(SYD);
      bar.innerHTML = C.map((x) => {
        const n = T[x.g] || 0, s = x.g === sec, ad = x.g === 'tum' ? 'Tümü · bütün dersler' : `${x.d} · ${x.a}`;
        return `<button type="button" role="radio" class="ab-sy-c${n ? '' : ' ab-sy-c0'}" data-g="${syEsc(x.g)}" aria-checked="${s}" tabindex="${s ? 0 : -1}" title="${syEsc(ad)}" aria-label="${syEsc(`${ad} · ${n}`)}">${syIk(x.i)}<span>${syEsc(x.d)}</span><span class="ab-sy-cs">${n}</span></button>`;
      }).join('');
      bar.hidden = OZ && !suzAcik; if (!bar.hidden) cipGoster();
    };
    // ARA5: satır ↔ grup çizimi. Kavram satırında İngilizce terim önde (kalın), Türkçesi soluk ikinci; ders kodu sağda.
    const GAC = new Set();
    const OZ_GRUP = { kavram: ['Kavramlar ve terimler', 'terim'], soru: ['Sorular', 'soru'], sayfa: ['Sayfalar ve araçlar', 'site'] };
    const satirAd = (r) => { const x = r.o; return r.ak ? (x.e && x.a && normal(x.e) !== normal(x.a) ? `${x.e} · ${x.a}` : x.e || x.a) + (x.d ? ` · ${x.d}` : '') : syAd(x); };
    const satirHTML = (r, i) => {
      const x = r.o;
      let ic;
      if (r.ak) {
        const ust = x.e || x.a, alt = x.e && x.a && normal(x.e) !== normal(x.a) ? x.a : '';
        ic = `<span class="ab-sy-i">${syIk(x.i)}</span><span class="ab-sy-a"><b lang="${x.e ? 'en' : 'tr'}">${syEsc(ust)}</b>${alt ? ` <span class="ab-sy-en">${syEsc(alt)}</span>` : ''}</span><span class="ab-sy-t">${syEsc(x.t)}</span>`;
      } else {
        const en = r.en && x.e ? ` <span class="ab-sy-en">· ${syEsc(x.e)}</span>` : '';
        ic = `<span class="ab-sy-i">${syIk(x.i)}</span><span class="ab-sy-a">${x.d ? `<b>${syEsc(x.d)}</b> · ` : ''}${syEsc(x.a)}${en}</span><span class="ab-sy-t">${syEsc(x.t)}</span>`;
      }
      const lab = satirAd(r);
      const da = r.anahtar ? ` data-a="${syEsc(r.anahtar)}"` : '';
      return x.c ? `<button type="button" class="ab-sy-s" role="option" data-i="${i}"${da} data-c="${syEsc(x.c)}" aria-label="${syEsc(lab)}">${ic}</button>`
        : `<a class="ab-sy-s" role="option" data-i="${i}"${da} href="${syEsc(syUrl(x))}" aria-label="${syEsc(lab)}">${ic}</a>`;
    };
    const cizOz = () => {
      let i = 0;
      lb.innerHTML = GR.map((g) => {
        const [ad, ik] = OZ_GRUP[g.id], S = g.gor.map((r) => satirHTML(r, i++)).join('');
        const daha = g.hep.length - g.gor.length;
        const kp = !GAC.has(g.id) && !(GR.length === 1 && !kartVar); /* v5.3: kategori akordiyonu varsayılan kapalı; 31 Ara: tek sonuç grubu varsa (kart da yoksa) açık gelir */
        return `<div class="ab-sy-g${kp ? ' ab-sy-kp' : ''}" role="group" aria-label="${syEsc(ad)}" data-gid="${g.id}"><button type="button" class="ab-sy-gb" aria-expanded="${!kp}" data-gb="${g.id}">${syIk(ik)}<span>${syEsc(ad)}</span><span class="ab-sy-gs">${g.hep.length}</span><span class="ab-sy-gok" aria-hidden="true">▸</span></button>${S}${daha > 0 ? `<button type="button" class="ab-sy-daha" data-g="${g.id}" aria-label="${syEsc(`${ad}: ${daha} sonuç daha`)}">${syIk('arti')}<span>+${daha} daha</span></button>` : ''}</div>`;
      }).join('');
      // TAM5 (ARA5 bulgu 5): motor (ara-dizin.json) daha yüklenmediyse boş panel / «Eşleşme yok» yerine «Aranıyor…»
      const bekle = sonQ && !AKH() ? '<p class="ab-sy-yok ab-sy-bekle" role="status" aria-live="polite">Aranıyor…</p>' : '';
      if (bekle) lb.insertAdjacentHTML('beforeend', bekle);
      else if (!GR.length && !kartVar && sonQ) lb.innerHTML = '<p class="ab-sy-yok">Eşleşme yok · yazımı değiştir ya da kitaplıkta ara</p>';
      altEl.innerHTML = sonQ && o.kitaplik ? `<button type="button" class="ab-sy-kit">${syIk('kitap')}<span>Kitaplıkta bütün sonuçlar</span></button>` : '';
      altEl.hidden = !altEl.innerHTML;
      liste.hidden = kitapta || !sonQ; liste.scrollTop = 0; isaretle(); ozetSinif();
      const sd = yedek && SYD.find((x) => x.g === sec);
      not.hidden = !sd; if (sd) not.textContent = `${sd.d}: bu ders için sonuç yok · öbür dersler`;
    };
    const ciz = () => {
      if (OZ) { cizOz(); return; }
      let icVar = false;
      liste.innerHTML = L.map((r, i) => {
        const x = r.o, en = r.en && x.e ? ` <span class="ab-sy-en">· ${syEsc(x.e)}</span>` : '';
        const ic = `<span class="ab-sy-i">${syIk(x.i)}</span><span class="ab-sy-a">${x.d ? `<b>${syEsc(x.d)}</b> · ` : ''}${syEsc(x.a)}${en}</span><span class="ab-sy-t">${syEsc(x.t)}</span>`;
        const k = 'ab-sy-s' + (r.ic && !icVar && i ? ' ab-sy-icb' : ''); if (r.ic) icVar = true;
        return x.c ? `<button type="button" class="${k}" role="option" data-i="${i}" data-c="${syEsc(x.c)}" aria-label="${syEsc(syAd(x))}">${ic}</button>`
          : `<a class="${k}" role="option" data-i="${i}" href="${syEsc(syUrl(x))}" aria-label="${syEsc(syAd(x))}">${ic}</a>`;
      }).join('');
      liste.hidden = !L.length; liste.scrollTop = 0; isaretle();
      const sd = yedek && SYD.find((x) => x.g === sec);
      not.hidden = !sd; if (sd) not.textContent = `${sd.d}: bu ders için sonuç yok · öbür dersler`;
    };
    // ARA5 hesap: motor (ara-kart.js grupla) kavram + soru + sayfa grupları; sayfa / araç grubu eski araç satırlarıyla (syAra: komut, güçlü
    // eşleşme, ders takma adları) birleşir, aynı adres bir kez. Gruplar en iyi satırlarının puanına göre sıralanır (eşitte sabit sıra).
    const AKH = () => { const A = window.__abAraKart; return A && A.durum && A.durum().hazir ? A : null; };
    const IK_TUR = { kavram: 'terim', terim: 'terim', formul: 'formul', soru: 'soru', sayfa: 'site', arac: 'atolye' };
    const akSatir = (s) => {
      const m = /^s:(\d+)$/.exec(s.anahtar), r0 = m && SYV && SYV[+m[1]];
      if (r0) return { o: r0.o, guclu: false, en: !!r0.o.e, puan: s.puan, kesin: s.kesin, anahtar: s.anahtar };
      const kd = s.kod || '', tur = s.tur, ik = tur === 'soru' ? 'soru' : (s.etiket && (IC_IK.find(([x]) => x.test(s.etiket)) || [])[1]) || IK_TUR[tur] || 'site';
      const t = tur === 'soru' || tur === 'sayfa' ? [kd, s.etiket && !/^(MTO|EKO)/.test(s.etiket) ? s.etiket.replace(/^Akademi · /, '') : ''].filter(Boolean).join(' · ') : s.ders.map((g) => (SYD.find((x) => x.g === g) || {}).d || '').filter(Boolean).slice(0, 2).join(' · ');
      return { o: { d: tur === 'soru' || tur === 'sayfa' ? kd : '', a: s.tr || s.en, e: s.en, t, u: s.url, g: s.ders[0] || '', i: ik, c: s.komut || undefined }, ak: true, puan: s.puan, kesin: s.kesin, anahtar: s.anahtar };
    };
    const hesaplaOz = () => {
      say = null; yedek = false; GR = []; L = [];
      const A0 = AKH(), dg = (o.ders ? o.ders() : syDers()) || '';
      if (!sonQ) { kartVar = false; if (kartEl) { kartEl.hidden = true; kartEl.innerHTML = ''; } return; }
      const bir = (suz) => {
        const G = A0 ? A0.grupla(sonQ, { ders: dg, kapsam: suz || 'tum' }) : { kart: null, gruplar: [] };
        const A = syAra(sonQ, suz || dg).filter((r) => !suz || r.o.g === suz || !r.o.g);
        const gr = (id) => (G.gruplar.find((g) => g.id === id) || { satirlar: [] }).satirlar;
        const gor = new Set(G.kart && G.kart.url ? [G.kart.url] : []);
        const K = gr('kavram').map(akSatir), S = gr('soru').map(akSatir);
        K.concat(S).forEach((r) => gor.add(syUrl(r.o)));
        const AKp = new Map(gr('sayfa').map((s) => [new URL(s.url || '', KOK).href, s.puan]));
        const P = [], ekle = (r) => { const u = syUrl(r.o); if (gor.has(u)) return; gor.add(u); if (AKp.has(u)) r.puan = Math.max(r.puan, AKp.get(u)); P.push(r); };
        A.filter((r) => r.adda).slice(0, 10).forEach((r) => ekle({ o: r.o, guclu: r.guclu, en: r.en, puan: r.guclu ? 995 : 560 + Math.min(r.p, 40), anahtar: 's:' + r.i }));
        gr('sayfa').forEach((s) => ekle(akSatir(s)));
        A.filter((r) => !r.adda).slice(0, 4).forEach((r) => ekle({ o: r.o, guclu: false, en: r.en, puan: 250 + Math.min(r.p, 40), anahtar: 's:' + r.i }));
        return { G, K, S, P };
      };
      const suz = sec !== 'tum' ? sec : '';
      let X = bir(suz);
      if (suz && !X.G.kart && !X.K.length && !X.S.length && !X.P.length) { const Y = bir(''); if (Y.G.kart || Y.K.length || Y.S.length || Y.P.length) { X = Y; yedek = true; } }
      const T = { tum: 0 }; for (const r of X.K.concat(X.S, X.P)) { T.tum++; if (r.o.g) T[r.o.g] = (T[r.o.g] || 0) + 1; }
      say = T;
      kartVar = !!(A0 && kartEl && X.G.kart && A0.kart(kartEl, sonQ, { ders: dg, kapsam: yedek ? 'tum' : suz || 'tum', kaynak: o.kaynak || 'palet' }));
      if (kartEl) { kartEl.hidden = !kartVar; if (!kartVar) kartEl.innerHTML = ''; }
      const sira = { kavram: 0, soru: 1, sayfa: 2 };
      GR = [['kavram', X.K], ['soru', X.S], ['sayfa', X.P]].filter(([, R]) => R.length).map(([id, R]) => {
        const hep = R.slice(0, 20); hep.forEach((r) => { r.grup = id; });
        return { id, hep, gor: hep.slice(0, acikG.has(id) ? 20 : 5), en: Math.max(...hep.map((r) => r.puan || 0)) };
      }).sort((a, b) => b.en - a.en || sira[a.id] - sira[b.id]);
      L = GR.flatMap((g) => g.gor);
    };
    // sayfa / araç satırları: adda (TR ya da EN) eşleşenler önce, sonra içerik dizini (en çok 6), en sonda zayıf sayfa eşleşmeleri
    const hesapla = () => {
      if (OZ) { hesaplaOz(); return; }
      say = null; yedek = false;
      if (!sonQ) { L = []; return; }
      const A = syAra(sonQ, sec !== 'tum' ? sec : (o.ders ? o.ders() : syDers())), I = syIcAra(sonQ), H = A.concat(I);
      const T = { tum: H.length }; for (const r of H) if (r.o.g) T[r.o.g] = (T[r.o.g] || 0) + 1;
      say = T;
      yedek = sec !== 'tum' && !T[sec] && H.some((r) => r.o.g && r.o.g !== sec);
      const gor = yedek || sec === 'tum' ? () => true : (r) => r.o.g === sec || (!r.ic && !r.o.g);
      const Ag = A.filter(gor), Ig = I.filter(gor);
      const G1 = Ag.filter((r) => r.adda).slice(0, 10), G3 = Ag.filter((r) => !r.adda).slice(0, 4);
      const var1 = new Set(); for (const r of G1.concat(G3)) { var1.add(syUrl(r.o)); var1.add(syAd(r.o)); }
      L = G1.concat(Ig.filter((r) => !var1.has(syUrl(r.o)) && !var1.has(syAd(r.o))).slice(0, 6), G3); // aynı yere giden içerik satırı tekrar etmez
    };
    const yenile = () => { hesapla(); ak = OZ ? (!kartVar && L.length && (L[0].guclu || L[0].kesin) ? 0 : -1) : L.length && L[0].guclu ? 0 : -1; ciz(); cipCiz(); };
    // TAM5 (ARA5 bulgu 4): özet kipinde tek karakter (Yunan harfi dışında) ~220 ms beklenir; düzeltme turu: iki harf de
    // (80 ms, 90 ms arayla yazanda ikinci tuşun önüne düşüyordu; «ev» gibi iki harf 4×'te ≈ 220 ms) — sonraki tuş gelirse hiç hesaplanmaz
    // (telefonda ilk tuş boyaması hafif kalır). Tuş (Enter / oklar) ya da durum okuyan çağrı bekleyeni hemen işler.
    // Boş sorgu (kutu temizlendi) beklemez: kitaplık hemen geri gelir (ort4_pencere F5 iframe'e tık).
    let yzT = 0, yzQ = '';
    const bekleyen = () => { if (!yzT) return; clearTimeout(yzT); yzT = 0; yaz0(yzQ); };
    const yaz = (q) => {
      q = String(q == null ? '' : q).trim();
      if (yzT) { clearTimeout(yzT); yzT = 0; }
      if (q === sonQ) return;
      if (OZ && q && q.length <= 2 && !/[\u0370-\u03ff]/.test(q)) { yzQ = q; yzT = setTimeout(() => { yzT = 0; yaz0(q); }, 220); return; }
      yaz0(q);
    };
    const yaz0 = (q) => {
      if (q === sonQ) return; sonQ = q;
      if (OZ) { kitapta = false; acikG = new Set(); }
      if (!q) { yenile(); return; }
      if (OZ) { // motor hazırsa aynı tuşta çizilir (gecikme ölçüsü sonOlc ms); değilse yüklenince
        const t0 = performance.now(); yenile(); sonOlc = Math.round((performance.now() - t0) * 10) / 10;
        if (!AKH()) akYukle().then(() => { if (sonQ === q) yenile(); });
        if (!SYV) syYukle().then(() => { if (sonQ === q) yenile(); });
        return;
      }
      syYukle().then(() => { if (sonQ === q) yenile(); });
      if (!SYI) syIcYukle().then(() => { if (sonQ === q) yenile(); });
    };
    const secYap = (g, sessiz) => {
      g = String(g || 'tum'); if (!gecerli(g)) return false;
      if (g === sec) return true;
      sec = g; yenile();
      if (OZ) { try { sessionStorage.setItem('ab:ara-kapsam', g); } catch (e) { /* özel pencere */ } kapCiz(); }
      if (!sessiz && o.dersDegisti) { try { o.dersDegisti(g); } catch (e) { /* çağıranın işi */ } }
      return true;
    };
    syYukle().then(() => {
      if (!gecerli(sec)) { const s = sayfaDersi(); secYap(s && gecerli(s) ? s : 'tum'); } // eşzamanlı tahmin ders tablosunda yoksa düzelt (kitaplığa da gider)
      cipCiz(); kapCiz();
    });
    if (OZ) akYukle().then(() => { if (sonQ) yenile(); }); // dizin panel açılınca (ilk tuştan önce) yüklenir
    else syIcYukle().then(() => { if (!sonQ) cipCiz(); });
    const calistir = (i, pn) => {
      const r = L[i]; if (!r) return false;
      if (pn) { syPencere(r.o); return true; }
      if (OZ && !r.o.c && icerdeAc(syUrl(r.o))) return true;
      if (o.kapat) o.kapat();
      if (r.o.c) syKomut(r.o.c); else syGit(r.o);
      return true;
    };
    bar.addEventListener('mousedown', (e) => { if (e.button === 0 && girdi) e.preventDefault(); }); // odak arama kutusunda kalsın
    bar.addEventListener('click', (e) => { const c = e.target.closest('.ab-sy-c'); if (!c) return; e.preventDefault(); e.stopPropagation(); secYap(c.dataset.g); });
    bar.addEventListener('keydown', (e) => {
      const c = e.target.closest('.ab-sy-c'); if (!c) return;
      const B = [...bar.querySelectorAll('.ab-sy-c')], i = B.indexOf(c);
      const j = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i + 1) % B.length : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i - 1 + B.length) % B.length : e.key === 'Home' ? 0 : e.key === 'End' ? B.length - 1 : -1;
      if (j < 0) return; e.preventDefault(); e.stopPropagation();
      const g = B[j].dataset.g; secYap(g); const n = bar.querySelector(`.ab-sy-c[data-g="${g}"]`); if (n) n.focus();
    });
    liste.addEventListener('mousedown', (e) => { if (e.button === 0) e.preventDefault(); }); // odak arama kutusunda kalsın (oklar, Enter çalışmayı sürdürür)
    window.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') klvGez = true; }, true);
    liste.addEventListener('click', (e) => {
      const gb = e.target.closest('.ab-sy-gb'); if (gb) { const g = gb.parentElement, k = g.classList.toggle('ab-sy-kp'); gb.setAttribute('aria-expanded', String(!k)); if (k) GAC.delete(gb.dataset.gb); else GAC.add(gb.dataset.gb); return; }
      const d = e.target.closest('.ab-sy-daha, .ab-sy-kit');
      if (d && e.button === 0) {
        e.preventDefault(); e.stopPropagation();
        if (d.classList.contains('ab-sy-kit')) { kitapGoster(true); if (o.kitaplik) o.kitaplik(sonQ || ''); return; }
        acikG.add(d.dataset.g); const a0 = ak; hesapla(); ak = a0; ciz(); return;
      }
      const s = e.target.closest('.ab-sy-s'); if (!s || e.button !== 0 || e.altKey) return;
      if (e.shiftKey && !s.dataset.c) return; // Shift + tık: tarayıcının işi (yeni pencere)
      e.preventDefault(); e.stopPropagation();
      calistir(+s.dataset.i, e.ctrlKey || e.metaKey);
    });
    liste.addEventListener('auxclick', (e) => { const s = e.button === 1 && e.target.closest('.ab-sy-s[data-c]'); if (s) { e.preventDefault(); calistir(+s.dataset.i, true); } }); // komut satırında orta tık
    liste.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const s = e.target.closest('.ab-sy-s'); if (s && +s.dataset.i !== ak) { ak = +s.dataset.i; isaretle(); } });
    // kart içinden bir yer: Ders Kitaplığı adresi panelin içinde açılır; başka yer → panel kapanır, sayfa gider (Ctrl: yüzen pencere, motorun işi)
    if (kartEl) kartEl.addEventListener('abkart-git', (e) => {
      const y = e.detail && e.detail.yer; if (!y || e.detail.pencere) return;
      if (icerdeAc(y.url)) { e.preventDefault(); return; }
      if (o.kapat) o.kapat();
    });
    const tusOz = (e) => {
      bekleyen();
      if (e.isComposing || kitapta || !sonQ) return false;
      if (e.key === 'ArrowDown') { if (!L.length) return false; e.preventDefault(); if (ak < L.length - 1) { ak++; isaretle(); } return true; }
      if (e.key === 'ArrowUp') { if (ak >= 0) { e.preventDefault(); ak--; isaretle(); return true; } return false; }
      if (e.key !== 'Enter') return false;
      e.preventDefault(); e.stopPropagation();
      const pn = e.ctrlKey || e.metaKey;
      if (ak >= 0) return calistir(ak, pn);
      const K = kartVar && kartEl.querySelector('.abk-kart'), ana = K && K.__abk && K.__abk.ana;
      if (ana) { if (pn) syPencere({ u: ana.url, a: (K.__abk.x.it.en || K.__abk.x.it.tr) }); else if (!icerdeAc(ana.url)) { if (o.kapat) o.kapat(); syGit({ u: ana.url }); } return true; }
      if (L.length) return calistir(0, pn);
      if (o.kitaplik) { kitapGoster(true); o.kitaplik(sonQ); return true; }
      return false;
    };
    const tus = (e) => {
      if (OZ) return tusOz(e);
      if (liste.hidden || !L.length || e.isComposing) return false;
      if (e.key === 'ArrowDown') { if (ak < L.length - 1) { e.preventDefault(); ak++; isaretle(); return true; } ak = -1; isaretle(); return false; } // son satırdan sonra: kitaplık sonuçları
      if (e.key === 'ArrowUp') { if (ak >= 0) { e.preventDefault(); ak--; isaretle(); return true; } return false; }
      if (e.key === 'Enter' && ak >= 0) { e.preventDefault(); e.stopPropagation(); calistir(ak, e.ctrlKey || e.metaKey); return true; }
      return false;
    };
    if (girdi && girdi.value) yaz(girdi.value);
    return {
      yaz, tus, ders: secYap, secili: () => sec, yedek: () => yedek,
      // ARA5: kitap(on) gömülü kitaplık görünümü · kitapta() · kart() kart basıldı mı · gruplar() · olc() son tuşun çizim süresi (ms)
      kitap: kitapGoster, kitapta: () => kitapta, kart: () => (bekleyen(), kartVar), olc: () => sonOlc,
      gruplar: () => (bekleyen(), GR).map((g) => ({ id: g.id, n: g.hep.length, gor: g.gor.length })),
      liste: () => (bekleyen(), L).map((r, i) => ({ ad: satirAd(r), url: r.o.u != null ? syUrl(r.o) : null, komut: r.o.c || null, guclu: r.guclu, secili: i === ak, ders: r.o.g || '', icerik: !!r.ic, en: r.o.e || '' })),
      cipler: () => [...bar.querySelectorAll('.ab-sy-c')].map((c) => ({ g: c.dataset.g, ad: c.children[1].textContent, sayi: +c.lastChild.textContent, secili: c.getAttribute('aria-checked') === 'true' })),
    };
  }
  const syDis = (r) => ({ ad: syAd(r.o), url: r.o.u != null ? syUrl(r.o) : null, komut: r.o.c || null, guclu: r.guclu, ders: r.o.g || '', en: r.o.e || '' });
  // dış kanca (ctrltik.js Ctrl+Boşluk paneli, sınama): ara(q, ders) eski biçim korunur; dersler() çip tablosu; sayfaDersi() varsayılan çip
  window.__abSayfa = {
    yukle: syYukle, icYukle: syIcYukle, kur: syKur, pencere: syPencere, sayfaDersi: () => sayfaDersi() || '', dkKimlik,
    dersler: () => SYD.map((x) => ({ g: x.g, d: x.d, a: x.a, e: x.e, i: x.i, kitap: !!x.kitap })),
    ara: (q, ders) => syAra(q, ders).map(syDis), icerik: (q) => syIcAra(q).map(syDis),
  };

  // ---------- dış kanca (Akademi menüsü, ana sayfa arama kutusu, gömülü kitaplık, sınama) ----------
  window.AraBalon = {
    ac: (o) => ac(o || { odak: true }), kapat: () => kapat(), ara: (q) => ac({ q, odak: true }), acik: () => acik,
    durum: () => ({ D: { ...D }, son: sonDurum, ifHazir, kenarda, menu: menuAcikMi(), kg: kgAcik() }),
    uzun: (o) => { if (o && o.devral) { tutBitir(); tut = { t0: performance.now(), uzun: true }; } uzunEylem(); },
    cekil: (on) => (on == null ? cekik : cekilKoy(!!on)), kip: (on) => kipCevir(on), kenar: (yon) => (yon ? kenaraGizle(yon) : kenardanGetir(true)), menu: () => menuAc(true),
  };
  // ortak işlevler (ETK5-B): Ders Kitaplığı çekmecesinin tutma çubuğu (ders-kitapligi/src/app.js) aynı menüyü ve kenar hapını kullanır
  window.__abOrtak = { menu: menuGoster, menuKapat: (odak) => menuKapat(!!odak), menuAcik: menuAcikMi, kenar: kenarYap, hiz, gizlemeYonu, ipucu: ipucuGoster, IK, azHareket };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur, { once: true }); else kur();
})();
