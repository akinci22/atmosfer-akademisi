/* ortak/kalem.js — ETK7 KALEM HER YERDE (30 Kas 2026): bütün sitede tek kalem (Ders Kitaplığı her görünüm, alt siteler, ayrı pencereler,
   simülasyon / tuval üstü). ara-balon.js boşta tembel yükler (yalnız üst pencere). Akademi uygulamasında kendi kalemi (t9kalem) çalışır:
   araç düğmesindeki «Kalem» onu açar. Ders Kitaplığı / soru çözümü tam ekran okuma kipinin kendi kalemi açıkken bu kalem karışmaz.
   Giriş: araç düğmesi (arama balonunun üstündeki küçük kalem simgesi) · N tuşu (yazı alanı dışı) · window.AbKalem.ac().
   Şerit: Kalem (yeniden dokun: renk) · Fosforlu · Silgi · Geri al (Ctrl+Z) · [eklenen kipler] · «⋯» (bu sayfayı temizle, gizle / göster,
   ayarlar) · Kapat (Esc). Tuşlar şerit açıkken: 1–3 renk, 4 fosforlu, E silgi, N / Esc kapat. Kalem kapalıyken hiçbir etkileşimi engellemez.
   Dokunmatik: tek parmak çizer, iki parmak sayfayı gezdirir / yakınlaştırır; kalem (stylus) görülünce parmak çizmez, sayfayı gezdirir.
   BAĞLAMA: her çizgi, çizgi başladığı yerdeki öğenin en yakın kimlikli atasına (yoksa sabit / yapışkan kabuğa — çekmece, arama paneli —
   ya da ayrı pencereye) göre saklanır; o öğe gezinse / sayfa değişse de yazının üstünde kalır. Rota (#…/…) başına ayrı. Sabit kabukların
   (üst çubuk, çekmece, pencere) altında kalan sayfa çizgileri kırpılır.
   Depo (localStorage, try/catch): abk:<yol> {v:1, o:[{i, a: seçici, h: rota, r: renk, w: kalınlık, f: fosforlu, p: [x,y,…] bağlı yerel]}]} ·
   ab:arac ('0' = araç düğmesi yok) · ab:kalemtus ('0' = N tuşu kapalı) · ab:krenk (son renk). Çizim katmanı her açılışta gizli gelir (aşağıda K8).
   Öbür katmanlara kanca: window.AbKalem = { ac(kip), kapat(), acik(), kip(), kipEkle({id, ad, ik, sira, isle:{bas,tasi,bit,iptal}}),
   menuEkle({id, ad, sec}), capa:{bul, secici, rota, olc, sec}, yerles() }; 'abkalem' olayı {acik, kip, oto, hap}.

   KALEMLİ TABLET (2 Ara 2026 · ETKILESIM-TASARIM §4) — ayar: localStorage ab:kalem-ayar (JSON; üç kalem motoru ortak okur)
   { oto: true, tus: 'silgi'|'fosfor'|'sec'|'gerial'|'yok', parmak: false, basinc: true, ikinciParmak: true, ciftDokun: 'gerial'|'yok' }
   · Kalem doğrudan yazar (oto): kalem kapalıyken sayfa içeriğine kalemle (pointerType 'pen') dokunulunca sessiz bir kalem oturumu açılır,
     o dokunuş çizginin başıdır. Şerit küçük bir hap olarak belirir; 6 sn kalem dokunuşu olmazsa hap solar, oturum kapanır (çizimler durur).
     Oturum «kalem-yalnız»dır: parmak sayfayı gezdirir / dokunur, fare etkilenmez (html.abi-oto; kipli açılışta html.abi-kalemde).
     Hap genişletilirse (ya da araç düğmesine kalemle dokunulursa) tam şerit gelir, yine kalem-yalnız (solmaz).
   · Denetimler: düğme, bağ, girdi, sürgü, özet, sekme, ARIA denetimleri, sürüklenen / kendi hareketini yöneten öğeler (touch-action: none,
     grab / move imleci) → kalem dokunuşu tarayıcıya bırakılır (tık). Yumuşak hedef (imleç pointer / help, [onclick], [data-terim], [data-git]):
     kıpırdamadan dokunuş = tık, sürükleme = çizgi. İşaretler: [data-kalem="yok"] (çizilmez), [data-kalem="ciz"] (çizilir), [data-kalem="tik"].
   · Kalem tuşu (yan tuş: buttons & 2 · silgi ucu: buttons & 32 / button 5) basılıyken «tus» eylemi (varsayılan silgi); çizgi ortasında tuş
     durumu değişirse çizgi bitirilir, araç değişir; bırakınca önceki araca dönülür. Kalemden gelen contextmenu önlenir (yazı alanı dışında).
   · ikinciParmak: kalem çizerken ekranda (kalem ucundan uzakta, küçük temaslı) bir parmak basılıysa silgi. ciftDokun: kalem oturumunda iki
     parmakla çift dokunuş = geri al. parmak: kalem görülen cihazda (kipli açılışta) parmak da çizer. basinc: basınca göre kalınlık.
   · Kalem havadayken çizilebilir içeriğin üstünde saydam «kapı» (.abi-kapi.abi-hazir, touch-action: none) kurulur → dokunuş kapıya düşer,
     tarayıcı sayfayı çekmez; havada algılanmayan kalemde belge düzeyinde yakalama + dokunma olaylarında preventDefault (yalnız etkin çizgide).
   · Erken kuyruk: motor yüklenmeden gelen kalem dokunuşu window.__abKalemErken = [{x, y, t, pid, basinc, tus, tip?}] (tip: 'bas' | 'tasi' |
     'bit' | 'iptal'; yoksa ilk öğe 'bas', gerisi 'tasi'; tus = e.buttons) → yüklenince oynatılır, dokunuş sürüyorsa canlı devralınır.
   Ek kancalar: AbKalem.ayar() / ayarYaz({…}) / kalemAyarAc() / oto() ('' | 'hap' | 'sabit') / kipte() / ciziyor().

   N7 (4 Ara 2026, S15 «kalemle doğrudan çizim, parmakla sayfa hareket etsin, kasma olmasın»):
   · Kalem dokunuşu dokunma olaylarında da korunur (touchstart / touchmove preventDefault; Safari'de Touch.touchType === 'stylus'),
     kalemli olası cihazda (tablet, iPad, daha önce kalem görülmüş) yükleme anında kurulur → ilk çizgi de sayfayı çekmez.
   · Kipli yüzeyde (kalem görülen cihaz, «parmakla da çiz» kapalı) parmak tarayıcının kendi gezinmesi / yakınlaştırmasıyla sayfayı götürür
     (.abi-yuzey[data-p=gez]); tarayıcı kalemi de gezdirirse (erken pointercancel) bir daha denenmez: ab:kalem-ta = '0'.
   · Kasma yok: ıslak mürekkep tuvalde (getContext('2d', {desynchronized: true})), yalnız yeni parçalar, kare başına bir boyama (rAF);
     getCoalescedEvents + pointerrawupdate (varsa); çizerken DOM okunmaz; uzun yol saklanırken 600 noktalık parçalara bölünür (geri al tek adım).
   · Ölçüm: AbKalem._olcum() → {islem, kare} (ms; n, ort, p50, p95, en).

   KEMENT EKLERİ (K8 · K9; ortak/kement.js ile birlikte):
   · K8: çizim katmanı sayfa açılınca GİZLİ gelir (html.abi-gizle). Kullanıcı çizince ya da «göster» deyince yalnız o açılışta görünür olur;
     depo biçimi ve eşitleme aynıdır, hiçbir çizim silinmez. Katman gizliyken silgi / kement / temizle görünmeyen çizgiye dokunmaz.
   · K9: çizgide isteğe bağlı e alanı (işaret kimliği; DOM'da data-e). İşaretli çizgi katman gizliyken de görünür. Boş e = işaretsiz.
   · Şeritteki «sec»: window.AbKement varsa AbKement.ac() (kalem oturumu kapanır; kement kipinde kalem ucu kendiliğinden çizmez); yoksa eski yol.
   · AbKalem.halkaIcinde(P, {gizliDahil, kural: 'degen' | 'cogu'}) → [{i, g, katman, kutu: {x, y, w, h}, e}] · noktada(x, y, pay) → öğe | null ·
     isaretVer(i | i[], isaretId | null) → {n, geri()} · kaldir(i | i[]) → {n, geri()} · gizli() · cizimGoster(v). Koordinatlar görünüm uzayında. */
(function () {
  'use strict';
  if (window.AbKalem) return;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  // IST-010 (8 Ara): kalem HER belgede — iframe'ler dahil (tam ekran kabuk, yüzen pencere, PDF görüntüleyici, gömülü kitaplık).
  // Küçük gömülü çerçevede (üst pencerenin %70'inden küçük) kendi yüzen kalem düğmesi çıkmaz: üstteki düğme / N tuşu / kalem dokunuşu yeter.
  const GOMULU_KUCUK = (() => { if (UST) return false; try { const f = window.frameElement, r = f.getBoundingClientRect(), T = window.top; return r.width * r.height < 0.7 * T.innerWidth * T.innerHeight; } catch (e) { return true; } })();
  const d = document, H = d.documentElement, NS = 'http://www.w3.org/2000/svg';
  const BETIK_SRC = (d.currentScript && d.currentScript.src) || location.href;
  const SURUM = (/[?&]v=([\w.-]+)/.exec(BETIK_SRC) || [])[1] || '8a';
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const okuJ = (k) => { try { return JSON.parse(oku(k) || 'null'); } catch (e) { return null; } };
  const okuS = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const yazS = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* yok */ } };
  const acikMi = (ad) => oku('ab:' + ad) !== '0';
  const azHareket = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az';
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = (v) => Math.round(v * 10) / 10;
  const yeniKimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const yaziAlani = (el) => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  const KENDI = '.abi-ui, .abi-yuzey, .abi-kapi, .abi-sayfa, .abi-kat';
  const kendi = (n) => !!(n && n.closest && n.closest(KENDI));
  const akademi = () => !!window.__akKomutTus;
  const dkMi = () => !!d.getElementById('cekmece') && !!d.getElementById('ck-ara');
  const digerKalem = () => !!d.querySelector('.t9kalem-yas, .t9kalem-ortu') || H.classList.contains('kalem-acik');
  // TEK KALEM: Akademi uygulaması html[data-ab-kalem="uygulama"] yazar; orada kalemin sahibi uygulamanın kalemidir (şerit, hap, yüzen kalem düğmesi, kendiliğinden çizim yok)
  const uyg = () => { try { return H.getAttribute('data-ab-kalem') === 'uygulama'; } catch (e) { return false; } };
  // tam ekran okuma kipinin kendi kalemi görünürken (sc_qr/kalem.js) kalem girdisi onundur
  const okumaKalemi = () => { try { const k = window.__kalem; return !!(k && k.gorunurMu && k.gorunurMu()); } catch (e) { return false; } };
  const yol = () => location.pathname.replace(/index\.html?$/i, '');

  // ---------- kalem çekirdeği (ortak/kalem-cekirdek.js → window.AbKalemX): ayar, görev (rol), hareket ----------
  // X bağlanınca ayar ve görev oradan okunur; çekirdek yoksa / yüklenemezse X null kalır ve eski davranış aynen sürer (her kullanım korumalı).
  let X = null;
  const X_SURUM = 'x5'; // ara-balon.js SURUM_D['kalem-cekirdek.js'] ile aynı
  const XA = () => { if (!X) return null; try { return X.hepsi(); } catch (e) { return null; } };
  const sikiRol = (r) => r === 'ciz' || r === 'cizvurgu'; // «kalem tıklamaz» görevleri
  const rolAl = () => { const A = XA(); return A ? A.rol : 'akilli'; };
  const sikiMi = () => sikiRol(rolAl());

  // ---------- kalem ayarları (ab:kalem-ayar — üç kalem motoru aynı anahtarı okur) ----------
  const AYAR_ON = { oto: true, tus: 'silgi', parmak: false, basinc: true, ikinciParmak: true, ciftDokun: 'gerial', varsayilan: 'son', mini: true, miniOlcek: 'kucuk', renkSerit: true, kalinlik: 'orta', yer: 'alt' };
  const VARS_SEC = ['son', 'kalem', 'fosfor', 'vurgu', 'silgi'], KIP_SAKLA = ['kalem', 'fosfor', 'silgi', 'vurgu'];
  const TUS_SEC = ['silgi', 'fosfor', 'sec', 'gerial', 'yok'];
  // eski alan → çekirdek anahtarı
  const X_ES = { oto: 'oto', tus: 'tus.basili', parmak: 'parmak.ciz', basinc: 'basinc.acik', ikinciParmak: 'parmak.ikinciSilgi', ciftDokun: 'parmak.ikiCift', varsayilan: 'arac.ilk', mini: 'serit.mini', miniOlcek: 'serit.miniOlcek', renkSerit: 'serit.renk', kalinlik: 'cizgi.kalinlik', yer: 'serit.yer' };
  let ayarOn = null, ayarT = 0;
  function eskiAyar() { // ab:kalem-ayar (doğrulanmış, taze kopya)
    const a = Object.assign({}, AYAR_ON), v = okuJ('ab:kalem-ayar');
    if (v && typeof v === 'object') for (const k in AYAR_ON) if (typeof v[k] === typeof AYAR_ON[k]) a[k] = v[k];
    if (!TUS_SEC.includes(a.tus)) a.tus = 'silgi';
    if (a.ciftDokun !== 'yok') a.ciftDokun = 'gerial';
    if (!VARS_SEC.includes(a.varsayilan)) a.varsayilan = 'son';
    if (!['cok', 'kucuk', 'orta'].includes(a.miniOlcek)) a.miniOlcek = 'kucuk';
    if (!['ince', 'orta', 'kalin'].includes(a.kalinlik)) a.kalinlik = 'orta';
    if (!['alt', 'sabit', 'serbest'].includes(a.yer)) a.yer = 'alt';
    return a;
  }
  function kalemAyar(taze) { // etkin ayar, eski alan adlarıyla (+ rol, kalinPx, metin, gosterge): çekirdek bağlıysa oradan (varsayılan ⊕ kullanıcı ⊕ senaryo)
    const n = Date.now();
    if (!taze && ayarOn && n - ayarT < 1500) return ayarOn;
    const a = eskiAyar(), A = XA();
    a.rol = 'akilli';
    if (A) {
      const tb = A['tus.basili'], kay = A._kaynak || {}, ic = A['parmak.ikiCift'], yer = A['serit.yer'];
      a.rol = A.rol; a.oto = !!A.oto && A.rol !== 'fare'; // «parmak gibi» görevi: kalem kendiliğinden çizmez (oto kapalı gibi)
      a.tus = kay['tus.dokun'] === 'eski' && tb === 'yok' ? 'gerial' : tb === 'vurgu' ? 'sec' : tb; // eski «tuş = geri al» seçimi korunur
      a.parmak = !!A['parmak.ciz']; a.basinc = !!A['basinc.acik']; a.ikinciParmak = !!A['parmak.ikinciSilgi'];
      a.ciftDokun = ic === 'geriAl' ? 'gerial' : ic; a.varsayilan = A['arac.ilk'];
      a.mini = !!A['serit.mini']; a.miniOlcek = A['serit.miniOlcek']; a.renkSerit = !!A['serit.renk'];
      a.kalinlik = A['cizgi.kalinlik']; a.kalinPx = A['cizgi.px']; a.yerX = yer; a.yer = yer === 'sabit' || yer === 'serbest' ? yer : 'alt';
      a.metin = A['rol.metin']; a.gosterge = !!A['rol.gosterge'];
    }
    ayarOn = a; ayarT = n; return a;
  }
  function kalemAyarYaz(p) { // eski anahtara yazar (çekirdek de eski alanları buradan yazar)
    const a = eskiAyar();
    for (const k in AYAR_ON) if (p && Object.prototype.hasOwnProperty.call(p, k)) a[k] = p[k];
    yaz('ab:kalem-ayar', JSON.stringify(a)); ayarOn = null;
    d.dispatchEvent(new CustomEvent('abayar', { detail: { k: 'kalem-ayar', ayar: a } }));
    return a;
  }
  function ayarKoy(p) { // ayar değiştir (eski alan adlarıyla): çekirdek bağlıysa oradan — senaryo / kullanıcı / eski anahtar ayrımını o yapar
    if (!X) return kalemAyarYaz(p);
    for (const k in p) {
      const xk = X_ES[k]; if (!xk) continue;
      let v = p[k];
      try {
        if (k === 'tus' && v === 'gerial') { X.yaz('tus.basili', 'yok'); X.yaz('tus.dokun', 'yok'); kalemAyarYaz({ tus: 'gerial' }); continue; }
        if (k === 'tus' && v === 'sec') v = 'vurgu';
        if (k === 'ciftDokun' && v === 'gerial') v = 'geriAl';
        X.yaz(xk, v);
      } catch (e) { /* çekirdek hatası: ayar değişmez */ }
    }
    ayarOn = null; return kalemAyar(true);
  }

  // ---------- bağlama motoru ----------
  function rota(el) {
    let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { /* bozuk */ }
    if (dkMi()) { // Ders Kitaplığı: ana akış = kitap/soru (adım çapası a3 / o2 / yol yok sayılır), çekmece = kitap/k/görünüm (hangi sorunun üstünde açıldığından bağımsız)
      const [on, k] = h.split('/k/'), P = on.split('/'), kid = P[0];
      if (el && el.closest && el.closest('#cekmece')) return `${kid}/k/${k || ''}`;
      if (['kavram', 'atlas', 'bol', 'akis'].includes(P[1])) return on;
      const sid = P[1] || oku('dk:son:' + kid) || '';
      return kid + (sid ? '/' + sid : '');
    }
    if (!h.includes('/')) return ''; // düz çapa (#bolum) sayfa içi atlama: çizgiler kalır
    return h;
  }
  const kimlikIyi = (id) => !!id && id.length < 64 && !/^(:|radix-|react-|headlessui-|mui-)/.test(id) && !/[0-9a-f]{10,}/i.test(id);
  const tekMi = (D, s) => { try { return D.querySelectorAll(s).length === 1; } catch (e) { return false; } };
  function secici(el) {
    if (!el) return 'body';
    const D = el.ownerDocument;
    if (el === D.body || el === D.documentElement) return 'body';
    const pn = el.closest && el.closest('.abp');
    const parca = [];
    for (let x = el; x && x !== D.body && x !== D.documentElement; x = x.parentElement) {
      if (pn && x === pn) { parca.unshift(`.abp[data-abp="${CSS.escape(pn.dataset.abp || '')}"]`); return parca.join(' > '); }
      if (!pn && x.id && kimlikIyi(x.id) && tekMi(D, '#' + CSS.escape(x.id))) { parca.unshift('#' + CSS.escape(x.id)); return parca.join(' > '); }
      const s = !pn && x.classList && x.classList[0];
      if (s && /^[a-z][\w-]*$/i.test(s) && tekMi(D, '.' + CSS.escape(s))) { parca.unshift('.' + CSS.escape(s)); return parca.join(' > '); }
      const p = x.parentElement; if (!p) break;
      parca.unshift(`:nth-child(${Array.prototype.indexOf.call(p.children, x) + 1})`);
    }
    parca.unshift('body'); return parca.join(' > ');
  }
  const bulSec = (s) => { if (s === 'body') return d.body; try { return d.querySelector(s); } catch (e) { return null; } };
  const konumu = (x) => getComputedStyle(x).position;
  function capaBul(el) {
    let x = el && (el.nodeType === 1 ? el : el.parentElement);
    if (!x) return d.body;
    const pn = x.closest('.abp'); if (pn) return pn.querySelector(':scope > .abp-ic') || pn;
    for (; x && x !== d.body && x !== H; x = x.parentElement) {
      if (x.id && kimlikIyi(x.id)) return x;
      const p = konumu(x); if (p === 'fixed' || p === 'sticky') return x;
    }
    return d.body;
  }
  let KONAK = new WeakMap(), KIRP = new WeakMap();
  function konakBul(a) {
    if (KONAK.has(a)) return KONAK.get(a);
    let k = null;
    for (let x = a; x && x !== d.body && x !== H; x = x.parentElement) { const p = konumu(x); if (p === 'fixed' || p === 'sticky') { k = x; break; } }
    KONAK.set(a, k); return k;
  }
  const tasarMi = (x) => { const s = getComputedStyle(x); return /(auto|scroll|hidden|clip)/.test(s.overflowX + ' ' + s.overflowY); };
  // kırpan kutu: yalnız GERÇEKTEN gezinen kutu (içerik onun dışına kayabilir); gezinmeyen overflow:hidden sarmalayıcılar kırpmaz
  const gezenMi = (x) => { const s = getComputedStyle(x); return (/(auto|scroll)/.test(s.overflowY) && x.scrollHeight > x.clientHeight + 1) || (/(auto|scroll)/.test(s.overflowX) && x.scrollWidth > x.clientWidth + 1); };
  function kirpBul(a, k) {
    if (KIRP.has(a)) return KIRP.get(a);
    let c = null;
    for (let x = a; x && x !== k && x !== d.body && x !== H; x = x.parentElement) if (gezenMi(x)) { c = x; break; }
    KIRP.set(a, c); return c;
  }
  const gezerMi = (a) => (a.scrollHeight > a.clientHeight + 1 || a.scrollWidth > a.clientWidth + 1) && tasarMi(a);
  // bağlantı noktasının (içerik başlangıcının) ekran koordinatı; öğenin kendisi gezinen kutuysa gezinme payı düşülür
  function olc(a) {
    const k = konakBul(a);
    if (a === d.body) { const se = d.scrollingElement || H; return { k, x: -se.scrollLeft, y: -se.scrollTop, c: null }; }
    const r = a.getBoundingClientRect(), g = gezerMi(a);
    return { k, x: r.left + a.clientLeft - (g ? a.scrollLeft : 0), y: r.top + a.clientTop - (g ? a.scrollTop : 0), c: kirpBul(a, k) };
  }
  const altindaki = (x, y) => { for (const n of d.elementsFromPoint(x, y)) { if (n === H || n === d.body || kendi(n)) continue; return n; } return d.body; };

  // ---------- katmanlar: sayfa (sabit, sabit kabukların altında kırpılır) + her sabit / yapışkan kabuğun kendi katmanı ----------
  const KAT = new Map(); let kSira = 0;
  function katman(k) {
    let K = KAT.get(k || 0);
    if (K && K.svg.isConnected && K.svg.parentNode === (k || d.body)) return K;
    const svg = d.createElementNS(NS, 'svg'); svg.setAttribute('class', k ? 'abi-kat' : 'abi-sayfa'); svg.setAttribute('aria-hidden', 'true');
    const defs = d.createElementNS(NS, 'defs'); svg.appendChild(defs);
    (k || d.body).appendChild(svg);
    K = { svg, defs, kr: new Map() }; KAT.set(k || 0, K); return K;
  }
  function kirpId(K, c, ko, tur) {
    let e = K.kr.get(c);
    if (!e || !e.cp.isConnected) { const cp = d.createElementNS(NS, 'clipPath'), r = d.createElementNS(NS, 'rect'); cp.id = 'abi-k' + (++kSira); cp.appendChild(r); K.defs.appendChild(cp); e = { cp, r, tur: -1 }; K.kr.set(c, e); }
    if (e.tur !== tur) { e.tur = tur; const b = c.getBoundingClientRect(); e.r.setAttribute('x', r1(b.left + c.clientLeft - ko.x)); e.r.setAttribute('y', r1(b.top + c.clientTop - ko.y)); e.r.setAttribute('width', Math.max(0, c.clientWidth)); e.r.setAttribute('height', Math.max(0, c.clientHeight)); }
    return e.cp.id;
  }
  let ORTU = [], ortuT = 0, ortuKirli = true;
  function ortuTara() {
    const L = [], yig = [...d.body.children];
    while (yig.length) {
      const n = yig.pop();
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|LINK|META|TEMPLATE|NOSCRIPT|BR)$/i.test(n.tagName) || n instanceof SVGElement || kendi(n)) continue;
      const s = getComputedStyle(n);
      if (s.display === 'none') continue;
      if (s.position === 'fixed') { if (!n.matches('.ab-balon, .ab-ipucu, .ab-kulak, .abc-kolon, .abc-kulak, .abc-perde')) L.push({ n, y: false, ust: parseFloat(s.top) }); continue; } // yalnız sabit örtüler (çekmece, pencere, sabit üst çubuk); yapışkan kenar sütunu içeriği örtmez
      for (let i = 0; i < n.children.length; i++) yig.push(n.children[i]);
    }
    ORTU = L; ortuT = Date.now(); ortuKirli = false;
  }
  function ortuYol() {
    if (ortuKirli && Date.now() - ortuT > 1200) ortuTara();
    const W = innerWidth, Y = innerHeight; let p = `M0 0H${W}V${Y}H0Z`, n = 0;
    for (const o of ORTU) {
      if (!o.n.isConnected) { ortuKirli = true; continue; }
      const r = o.n.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || r.right <= 0 || r.bottom <= 0 || r.left >= W || r.top >= Y) continue;
      if (o.y && !(Number.isFinite(o.ust) ? r.top <= o.ust + 1.5 : r.bottom >= Y - 1.5)) continue; // yapışkan ama henüz yapışmamış: içerik gibi
      const s = getComputedStyle(o.n); if (s.visibility === 'hidden' || +s.opacity < 0.05) continue;
      if (r.width * r.height > W * Y * 0.92 && s.pointerEvents === 'none') continue;
      p += `M${r1(r.left)} ${r1(r.top)}h${r1(r.width)}v${r1(r.height)}h${r1(-r.width)}Z`; n++;
    }
    return n ? `path(evenodd, "${p}")` : 'none';
  }
  const OGE = new Map(); let planli = 0, tur = 0;
  const plan = () => { if (!planli) planli = requestAnimationFrame(yerles); };
  const hemenYerles = () => { if (planli) { cancelAnimationFrame(planli); planli = 0; } yerles(); };
  function yerles() {
    planli = 0; tur++;
    const S0 = KAT.get(0);
    if (!OGE.size) { if (S0) S0.svg.style.clipPath = 'none'; return; }
    const S = new Map(), M = new Map(), KO = new Map(); let sayfa = false;
    const kok = (K) => { let o = KO.get(K); if (!o) { const r = K.svg.getBoundingClientRect(); o = { x: r.left, y: r.top }; KO.set(K, o); } return o; };
    for (const it of OGE.values()) {
      const o = it.o;
      let a = S.get(o.a); if (a === undefined) { a = bulSec(o.a); S.set(o.a, a); }
      if (!a || (o.h || '') !== rota(a) || !a.getClientRects().length) { if (it.g.style.display !== 'none') it.g.style.display = 'none'; it.t = null; continue; }
      let m = M.get(a); if (!m) { m = olc(a); M.set(a, m); }
      const K = katman(m.k), ko = kok(K);
      if (it.g.parentNode !== K.svg) K.svg.appendChild(it.g);
      if (it.g.style.display) it.g.style.display = '';
      if (!m.k) sayfa = true;
      const cid = m.c ? kirpId(K, m.c, ko, tur) : '';
      const ca = cid ? `url(#${cid})` : '';
      if ((it.g.getAttribute('clip-path') || '') !== ca) { if (ca) it.g.setAttribute('clip-path', ca); else it.g.removeAttribute('clip-path'); }
      it.yerles(m, ko);
    }
    const P = KAT.get(0);
    if (P) { const cp = sayfa ? ortuYol() : 'none'; if (P.svg.style.clipPath !== cp) P.svg.style.clipPath = cp; }
  }
  let mo = null, moZ = 0, aralik = 0;
  function gozle() {
    if (mo || !OGE.size) return;
    mo = new MutationObserver(() => { clearTimeout(moZ); moZ = setTimeout(() => { ortuKirli = true; plan(); }, 160); });
    mo.observe(d.body, { childList: true, subtree: true });
    aralik = setInterval(() => { if (OGE.size && !d.hidden) plan(); }, 1000); // canlandırma / yerleşim kaymaları
  }
  addEventListener('scroll', () => { if (OGE.size) plan(); }, { capture: true, passive: true });
  addEventListener('resize', () => { KONAK = new WeakMap(); KIRP = new WeakMap(); ortuKirli = true; ortuT = 0; plan(); }, { passive: true });
  addEventListener('hashchange', () => { KONAK = new WeakMap(); KIRP = new WeakMap(); ortuKirli = true; plan(); });
  addEventListener('popstate', () => plan());
  d.addEventListener('abpencere', () => { ortuKirli = true; ortuT = 0; setTimeout(plan, 30); });
  addEventListener('pointermove', () => { if (OGE.size && H.classList.contains('abp-surukle')) plan(); }, { capture: true, passive: true });

  // ---------- kalem deposu ----------
  const KR = [['#111827', 'Siyah'], ['#1d4ed8', 'Mavi'], ['#dc2626', 'Kırmızı']];
  const FOSFOR = '#facc15';
  // acik: şerit açık (kipli ya da kalem-yalnız) · oto: kalem-yalnız (parmak / fare sayfanın) · hap: kalemle sessizce açılmış oturum (solar)
  function ilkKip() { const v = kalemAyar(true).varsayilan, k = v === 'son' ? oku('ab:kalem-son') : v; return KIP_SAKLA.includes(k) ? k : 'kalem'; }
  const KL = { acik: false, oto: false, hap: false, kip: ilkKip(), renk: sinir(+(oku('ab:krenk') || 0) || 0, 0, 2), geri: [], yz: null, islak: null, sr: null, s: null, stylus: false };
  let DEPO = { v: 1, o: [] }, sonHam = null, sonAnah = ''; // sonHam: bu belgenin depodan son okuduğu / depoya son yazdığı ham dize (dışarıdan değişti mi?)
  // 19 Ara (eşitleme isteği 2): üç yollu birleşim. B = bu belgenin depodan son okuduğu / depoya son yazdığı (taban), L = bellek, D = depodaki (dışarıda değişmiş).
  // Dışarıda silinen KESİN düşer (izi «silindi» olan öğe depoya geri yazılırsa çekirdek bunu geri al sayar, çizim diriltir), burada yeni eklenen kalır,
  // iki yanda değişen öğe alan alan birleşir; damgalı (t) öğede yeni olan, düz değerde bellek kazanır. Bellekteki nesneler YERİNDE güncellenir (geri al yığını onlara bağlı).
  const UCLU = window.__abUclu || (window.__abUclu = (() => {
    const S = (x) => JSON.stringify(x), nes = (x) => !!x && typeof x === 'object' && !Array.isArray(x), kim = (x) => (nes(x) && x.i != null ? 'i' + x.i : '');
    const harita = (A) => { const m = new Map(); for (const x of Array.isArray(A) ? A : []) { const k = kim(x); if (k) m.set(k, x); } return m; };
    const diz = (L, r) => { L.length = 0; for (const x of r) L.push(x); return L; };
    function koy(L, D) { // L'yi D'ye eşitler; kimlikli alt nesneler korunur
      if (nes(L) && nes(D)) { for (const k of Object.keys(L)) if (!(k in D)) delete L[k]; for (const k of Object.keys(D)) L[k] = k in L ? koy(L[k], D[k]) : D[k]; return L; }
      if (Array.isArray(L) && Array.isArray(D)) { const m = harita(L); return diz(L, D.map((x) => { const k = kim(x), y = k && m.get(k); return y ? koy(y, x) : x; })); }
      return D;
    }
    function uclu(B, L, D) {
      const sL = S(L), sD = S(D), sB = S(B);
      if (sL === sD || sD === sB) return L; // dışarıda değişen yok
      if (sL === sB) return koy(L, D); // yalnız dışarıda değişmiş
      if (nes(L) && nes(D)) {
        if (typeof L.t === 'number' && typeof D.t === 'number' && L.t !== D.t) return L.t > D.t ? L : koy(L, D);
        const b = nes(B) ? B : {};
        for (const k of new Set([...Object.keys(L), ...Object.keys(D)])) {
          if (!(k in D)) { if (S(L[k]) === S(b[k])) delete L[k]; }
          else if (!(k in L)) { if (S(D[k]) !== S(b[k])) L[k] = D[k]; }
          else L[k] = uclu(b[k], L[k], D[k]);
        }
        return L;
      }
      if (Array.isArray(L) && Array.isArray(D) && L.concat(D).some(kim)) {
        const b = Array.isArray(B) ? B : [], mB = harita(b), mL = harita(L), mD = harita(D), bS = new Set(b.filter((x) => !kim(x)).map(S)), gor = new Set(), r = [];
        for (const x of D) {
          const k = kim(x);
          if (!k) { const s = S(x); if (!gor.has(s)) { gor.add(s); r.push(x); } continue; }
          if (gor.has(k)) continue; gor.add(k);
          if (mL.has(k)) r.push(uclu(mB.get(k), mL.get(k), x));
          else if (!mB.has(k)) r.push(x); // tabanda vardı, bellekte yok → burada silindi
        }
        for (const y of L) {
          const k = kim(y);
          if (!k) { const s = S(y); if (!gor.has(s) && !bS.has(s)) { gor.add(s); r.push(y); } continue; }
          if (!mD.has(k) && !mB.has(k) && !gor.has(k)) { gor.add(k); r.push(y); } // yalnız burada yeni olan; tabanda olup dışarıda olmayan = dışarıda silindi → düşer
        }
        return diz(L, r);
      }
      return L;
    }
    return uclu;
  })());
  const anahtar = () => 'abk:' + yol();
  // ---------- K8 · K9: çizim katmanı sayfa açılınca GİZLİ gelir; işaretli çizgi (o.e → data-e) gizliyken de görünür ----------
  // Görünürlük yalnız bu açılışa özeldir (kullanıcı çizince ya da «göster» deyince); depo, eşitleme ve çizimlerin kendisi değişmez.
  const gizliMi = () => H.classList.contains('abi-gizle');
  function gizliYap(g, sessiz) { // g: true = gizle · false = göster
    if (gizliMi() === !!g) return;
    H.classList.toggle('abi-gizle', !!g);
    if (!sessiz) ipucu(g ? 'Çizimler gizlendi (yerinde duruyor).' : 'Çizimler görünüyor.');
    seritDurum();
  }
  let gizliIpT = -1e4;
  const gizliIp = () => { gizliIpT = performance.now(); ipucu('Çizimler gizli.', 'Göster', () => gizliYap(false)); }; // silgi / kement / temizle görünmeyen çizgiye dokunmaz
  const gizliSay = () => { const G = new Set(); OGE.forEach((it) => { if (it.tur === 'k' && it.t && !it.o.e && !katGizli(it.o.k)) G.add(it.o.g || it.o.i); }); return G.size; }; // bu görünümde katman gizliyken görünmeyen çizgi sayısı
  const eYaz = (g, o) => { if (o.e) g.setAttribute('data-e', o.e); else g.removeAttribute('data-e'); };
  function yolD(p) {
    if (p.length < 4) return `M${p[0]} ${p[1]}h0.01`;
    let s = `M${p[0]} ${p[1]}`;
    for (let i = 2; i < p.length - 2; i += 2) s += `Q${p[i]} ${p[i + 1]} ${r1((p[i] + p[i + 2]) / 2)} ${r1((p[i + 1] + p[i + 3]) / 2)}`;
    return s + `L${p[p.length - 2]} ${p[p.length - 1]}`;
  }
  function ogeKur(o) {
    const g = d.createElementNS(NS, 'g'), ic = d.createElementNS(NS, 'g'), p = d.createElementNS(NS, 'path');
    p.setAttribute('d', yolD(o.p)); p.setAttribute('stroke', o.r); p.setAttribute('stroke-width', o.w);
    if (o.f) { p.setAttribute('class', 'abi-f'); p.setAttribute('stroke-opacity', '0.42'); }
    ic.appendChild(p); g.appendChild(ic); g.setAttribute('class', 'abi-o');
    const it = { tur: 'k', o, g, ic, t: null, yerles(m, ko) { ic.setAttribute('transform', `translate(${r1(m.x - ko.x)} ${r1(m.y - ko.y)})`); it.t = [m.x, m.y]; } };
    if (katGizli(o.k)) g.classList.add('abi-kgiz'); // katman gizli (plan() satır içi display'i yönetir; sınıf ayrı)
    eYaz(g, o);
    OGE.set(o.i, it); return it;
  }
  // Silinen çizginin izi: DEPO.x = [{ i, t, x: 1 | 0 }]. Çizgi `o` dizisinden gerçekten çıkar (eski okuyucular değişmez); eşitleme hiçbir şeyi
  // silmeden birleştirdiği için çizgiyi `o`'ya geri ekleyebilir → yüklemede izi «silindi» olan kimlik yine düşer. Geri alınca aynı kimliğe
  // x: 0 + yeni zaman yazılır (kimlik başına en yeni iz geçerli).
  // İz yalnız eşitleme kullanılan cihazda yazılır (ab:esitle-durum = eşitleme en az bir kez çalışmış) ya da depo zaten iz taşıyorsa;
  // eşitleme kullanmayanda depo biçimi eskisiyle aynı kalır (boşalan sayfanın anahtarı silinir).
  const IZ_SINIR = 4000, izSira = (a, b) => (+a.t || 0) - (+b.t || 0);
  const esitlemeVar = () => oku('ab:esitle-durum') != null;
  function izHarita() {
    const M = new Map();
    for (const q of Array.isArray(DEPO.x) ? DEPO.x : []) { if (!q || q.i == null) continue; const e = M.get(q.i); if (!e || (+q.t || 0) >= (+e.t || 0)) M.set(q.i, q); }
    return M;
  }
  function izYaz(i, sil) {
    if (!esitlemeVar() && !(Array.isArray(DEPO.x) && DEPO.x.length)) return;
    const E = Array.isArray(DEPO.x) ? DEPO.x : []; let son = 0, L = [];
    for (const q of E) { if (!q) continue; if (q.i === i) son = Math.max(son, +q.t || 0); else L.push(q); }
    L.push({ i, t: Math.max(Date.now(), son + 1), x: sil ? 1 : 0 }); // öbür cihazın saati ileride olsa da buradaki son işlem en yeni iz olur
    if (L.length > IZ_SINIR) L = L.sort(izSira).slice(L.length - IZ_SINIR); // sınır aşılırsa en eski izler gider (dizi sırası değil, zaman)
    DEPO.x = L;
  }
  function depoAl(ham) {
    sonAnah = anahtar(); sonHam = ham !== undefined ? ham : oku(sonAnah);
    let v = null; try { v = JSON.parse(sonHam || 'null'); } catch (e) { v = null; }
    DEPO = v && Array.isArray(v.o) ? v : { v: 1, o: [] };
    // aynı kimlik iki kez gelmişse (eşitleme birleşimi) en yeni damgalı kalır; izi «silindi» olan çizgi düşer
    const M = izHarita(), tek = new Map(); let at = false; // at: düşecek öğe var (yoksa depoya hiç dokunulmaz)
    for (const o of DEPO.o) { if (!o || o.i == null) continue; const q = M.get(o.i); if (q && q.x) { at = true; continue; } const e = tek.get(o.i); if (e) at = true; if (!e || (+o.t || 0) > (+e.t || 0)) tek.set(o.i, o); }
    if (at) DEPO.o = DEPO.o.filter((o) => !o || o.i == null || tek.get(o.i) === o);
  }
  function yukle() { depoAl(); DEPO.o.forEach(ogeKur); if (DEPO.o.length) { gozle(); plan(); } }
  // Depo DIŞARIDAN değişince (başka sekme, yüzen pencere ya da tam ekran kabuğunun çerçevesindeki aynı sayfa, eşitleme birleşimi) bellek tazelenir:
  // yoksa buradaki bir sonraki yazış oradaki çizgiyi ezer, orada silinen burada durur. Aynı kimlikli çizginin NESNESİ korunur (geri al yığını ona bağlı).
  let tazeZ = 0;
  function depoTazele() {
    clearTimeout(tazeZ); tazeZ = 0;
    if (KL.s && !KL.s.bitti) { tazeZ = setTimeout(depoTazele, 350); return; } // çizgi sürerken dokunma
    if (oku(anahtar()) === sonHam) return;
    bellegeAl();
  }
  function bellegeAl(ham) { // ham verilirse (dış birleşimin sonucu) depo yerine o okunur
    const eski = new Map(); for (const o of DEPO.o) if (o && o.i != null) eski.set(o.i, o);
    depoAl(ham);
    const duran = new Set();
    DEPO.o = DEPO.o.map((o) => {
      if (!o || o.i == null) return o;
      duran.add(o.i);
      const e = eski.get(o.i), it = OGE.get(o.i);
      if (!e || !it) { if (it) { it.g.remove(); OGE.delete(o.i); } ogeKur(o); return o; }
      for (const k of Object.keys(e)) delete e[k];
      Object.assign(e, o);
      const cz = it.ic.firstChild; if (cz) { cz.setAttribute('d', yolD(e.p)); cz.setAttribute('stroke', e.r); cz.setAttribute('stroke-width', e.w); }
      eYaz(it.g, e);
      return e;
    });
    for (const [i, it] of [...OGE]) if (it.tur === 'k' && !duran.has(i)) { it.g.remove(); OGE.delete(i); }
    katUygula(); gozle(); plan();
  }
  // IST-009 KATMANLAR: DEPO.k = [{i, a (ad), g (gizli)}], DEPO.ak = yazılan katman. Eski çizgiler 'k1'. Silgi ve temizle yalnız yazılan katmanda.
  const katlar = () => (Array.isArray(DEPO.k) && DEPO.k.length ? DEPO.k : [{ i: 'k1', a: 'Katman 1' }]);
  const aktifKat = () => (katlar().some((x) => x.i === DEPO.ak) ? DEPO.ak : katlar()[0].i);
  const katGizli = (i) => !!(katlar().find((x) => x.i === (i || 'k1')) || {}).g;
  const katNo = () => katlar().findIndex((x) => x.i === aktifKat()) + 1;
  function katUygula() {
    OGE.forEach((it) => { if (it.tur === 'k') it.g.classList.toggle('abi-kgiz', katGizli(it.o.k)); });
    const kn = KL.sr && KL.sr.querySelector('.abi-kn'); if (kn) kn.textContent = String(katNo());
    d.dispatchEvent(new CustomEvent('abkat', { detail: { katlar: katlar(), aktif: aktifKat() } })); plan();
  }
  function katYaz(f) { if (!Array.isArray(DEPO.k) || !DEPO.k.length) DEPO.k = [{ i: 'k1', a: 'Katman 1' }]; f(DEPO.k); sakla(); katUygula(); }
  function katMenu(btn, klavye) {
    const A = window.__abOrtak, K = katlar(), ak = aktifKat();
    const og = K.map((x, n) => ({ id: 'y:' + x.i, ad: `${x.i === ak ? '✎ ' : ''}${x.a}${x.i === ak ? ' · buna yazılıyor' : ''}${x.g ? ' (gizli)' : ''}`, ik: '', kisa: String(n + 1) }));
    og.push('-'); K.forEach((x) => og.push({ id: 'g:' + x.i, ad: `${x.g ? '👁 Göster: ' : '🙈 Gizle: '}${x.a}`, ik: '' }));
    og.push('-', { id: 'yeni', ad: '＋ Yeni katman (ona yaz)', ik: '' }, { id: 'tum', ad: 'Tümünü göster', ik: '' }, { id: 'yalniz', ad: 'Yalnız yazılan katmanı göster', ik: '' });
    const sec = (id) => {
      if (A && A.menuKapat) A.menuKapat(false);
      if (id.startsWith('y:')) katYaz((L) => { DEPO.ak = id.slice(2); const x = L.find((q) => q.i === DEPO.ak); if (x) x.g = 0; });
      else if (id.startsWith('g:')) katYaz((L) => { const x = L.find((q) => q.i === id.slice(2)); if (x) x.g = x.g ? 0 : 1; });
      else if (id === 'yeni') katYaz((L) => { let n = L.length + 1; while (L.some((q) => q.i === 'k' + n)) n++; L.push({ i: 'k' + n, a: 'Katman ' + n }); DEPO.ak = 'k' + n; ipucu(`Katman ${n}: yeni çizgiler buraya; öbürleri yerinde.`); });
      else if (id === 'tum') katYaz((L) => L.forEach((q) => { q.g = 0; }));
      else if (id === 'yalniz') katYaz((L) => L.forEach((q) => { q.g = q.i === aktifKat() ? 0 : 1; }));
    };
    if (A && A.menu) { if (A.menuAcik()) { A.menuKapat(false); return; } A.menu(btn, og, sec, klavye, { ad: 'Katmanlar' }); menuIsaret(); return; }
    sec('yeni');
  }
  // depo bu belge son okuduğundan beri DIŞARIDA değiştiyse (kökteki eşitleme çizgi sürerken birleştirdi, başka belge yazdı) önce birleştir; yoksa bu yazış oradakini ezer
  function disBirlestir() {
    if (anahtar() !== sonAnah) return;
    const dis = oku(sonAnah); if (dis === sonHam) return;
    const J = (s) => { try { const v = JSON.parse(s || 'null'); return v && Array.isArray(v.o) ? v : { v: 1, o: [] }; } catch (e) { return { v: 1, o: [] }; } };
    clearTimeout(tazeZ); tazeZ = 0;
    bellegeAl(JSON.stringify(UCLU(J(sonHam), JSON.parse(JSON.stringify(DEPO)), J(dis))));
  }
  function sakla() {
    disBirlestir();
    let j = JSON.stringify(DEPO);
    if (j.length > 600000 && Array.isArray(DEPO.x) && DEPO.x.length > 300) { DEPO.x = DEPO.x.slice().sort(izSira).slice(-300); j = JSON.stringify(DEPO); } // yer daralınca canlı çizgiden önce eski izler gider
    while (j.length > 600000 && DEPO.o.length > 1) { const x = DEPO.o.shift(); const it = OGE.get(x.i); if (it) { it.g.remove(); OGE.delete(x.i); } j = JSON.stringify(DEPO); }
    const dolu = DEPO.o.length || (Array.isArray(DEPO.k) && DEPO.k.length > 1) || (Array.isArray(DEPO.x) && DEPO.x.length); // silinenlerin izi de saklanır (eşitlemede dirilmesin)
    const ham = dolu ? j : null;
    if (yaz(anahtar(), ham)) sonHam = ham; else if (dolu) ipucu('Tarayıcı depolaması dolu ya da kapalı: çizim yalnız bu açılışta kalır.');
  }
  function cizgiEkle(P, f, w) {
    if (P.length === 2) P.push(P[0] + 0.1, P[1] + 0.1);
    // bağlanacak öğe: çizginin ortası (kenardan başlayıp içeriğe uzanan çizgi içeriğe bağlanır); ortada bir şey yoksa ilk nokta
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let j = 0; j < P.length; j += 2) { x0 = Math.min(x0, P[j]); x1 = Math.max(x1, P[j]); y0 = Math.min(y0, P[j + 1]); y1 = Math.max(y1, P[j + 1]); }
    let el = altindaki((x0 + x1) / 2, (y0 + y1) / 2); if (!el || el === d.body) el = altindaki(P[0], P[1]);
    const a = capaBul(el), m = olc(a), sec = secici(a), h = rota(a), renk = f ? FOSFOR : KR[KL.renk][0];
    // N7: uzun yol bölütlenir (en çok BOLUT nokta / parça, uçlar örtüşür) → her SVG yolu küçük kalır, yeniden boyama / silgi hızlı; geri al hepsini birden
    const L = [];
    for (let b = 0; b < P.length - 2 || !L.length; b += 2 * (BOLUT - 1)) {
      const Q = P.slice(b, b + 2 * BOLUT); if (Q.length < 4 && L.length) break;
      const o = { i: yeniKimlik(), a: sec, h, r: renk, w: f ? 16 : (w || 2.6), p: Q.map((v, j) => r1(v - (j % 2 ? m.y : m.x))) };
      if (f) o.f = 1;
      if (aktifKat() !== 'k1') o.k = aktifKat();
      L.push(o);
    }
    if (L.length > 1) for (const o of L) o.g = L[0].i; // ortak çizgi kimliği: silgi bir parçaya değince bütün çizgi gider
    for (const o of L) { DEPO.o.push(o); ogeKur(o); }
    gizliYap(false, true); // K8: kişi çizdiğini görür — katman bu açılışta görünür olur
    sakla(); KL.geri.push(L.length === 1 ? { t: 'ek', o: L[0] } : { t: 'ekler', L }); gozle(); hemenYerles(); // ıslak iz silinirken kuru çizgi aynı karede görünür (titreme yok)
  }
  const BOLUT = 600;
  function ogeSil(o, geriye) {
    let i = DEPO.o.indexOf(o); if (i < 0) i = DEPO.o.findIndex((x) => x && x.i === o.i); if (i >= 0) DEPO.o.splice(i, 1); // nesne başkaysa (depo dışarıdan yenilendi) kimlikle bulunur
    const it = OGE.get(o.i); if (it) { it.g.remove(); OGE.delete(o.i); }
    izYaz(o.i, true);
    if (geriye) KL.geri.push({ t: 'sil', o });
  }
  const ogeGeri = (o) => { if (!o || OGE.has(o.i)) return; DEPO.o.push(o); ogeKur(o); izYaz(o.i, false); }; // silinen çizgi yerine döner (izi «duruyor» olur)
  const renkYaz = (o0, r) => { const o = DEPO.o.includes(o0) ? o0 : (DEPO.o.find((x) => x && x.i === o0.i) || o0); o.r = r; o.t = Date.now(); const it = OGE.get(o.i); if (it && it.ic.firstChild) it.ic.firstChild.setAttribute('stroke', r); }; // damga: eşitlemede eski renkli kopya yenilir
  // yinele yığını: geri alınanlar; arada yeni iş olursa (geri yığını boyu değişir) yığın düşer
  const ILERI = []; let ileriBoy = -1;
  function geriAl(sessiz) {
    if (KL.geri.length !== ileriBoy) ILERI.length = 0;
    const a = KL.geri.pop(); if (!a) { if (sessiz !== true) ipucu('Geri alınacak çizim yok.'); return; }
    if (a.t === 'ek') ogeSil(a.o, false);
    else if (a.t === 'ekler') a.L.forEach((o) => ogeSil(o, false));
    else if (a.t === 'sil') ogeGeri(a.o);
    else if (a.t === 'temiz') a.L.forEach(ogeGeri);
    else if (a.t === 'renk') { a.yeni = a.L.map((x) => [x[0], (DEPO.o.find((y) => y && y.i === x[0].i) || x[0]).r]); a.L.forEach((x) => renkYaz(x[0], x[1])); }
    ILERI.push(a); ileriBoy = KL.geri.length;
    sakla(); gozle(); plan();
  }
  function ileriAl() {
    if (KL.geri.length !== ileriBoy) ILERI.length = 0;
    const a = ILERI.pop(); if (!a) { ipucu('Yinelenecek bir şey yok.'); return; }
    if (a.t === 'ek') ogeGeri(a.o);
    else if (a.t === 'ekler') a.L.forEach(ogeGeri);
    else if (a.t === 'sil') ogeSil(a.o, false);
    else if (a.t === 'temiz') a.L.forEach((o) => ogeSil(o, false));
    else if (a.t === 'renk' && a.yeni) a.yeni.forEach((x) => renkYaz(x[0], x[1]));
    KL.geri.push(a); ileriBoy = KL.geri.length;
    sakla(); gozle(); plan();
  }
  function temizle() {
    const L = [...OGE.values()].filter((it) => it.tur === 'k' && it.t && (it.o.k || 'k1') === aktifKat()).map((it) => it.o);
    if (!L.length) { ipucu('Bu görünümde çizim yok.'); return; }
    if (gizliMi() && L.some((o) => !o.e)) { gizliIp(); return; } // K8: görünmeyen çizgi var → önce göster (kişi göremediğini silmez)
    L.forEach((o) => ogeSil(o, false)); KL.geri.push({ t: 'temiz', L }); sakla(); plan();
    ipucu(`${L.length} çizim temizlendi.`, 'Geri al', geriAl);
  }
  const uzak = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; const t = L ? sinir(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  // bölütlenmiş çizgi (o.g) tek çizgi gibi silinir; geri al hepsini tek adımda geri getirir
  function cizgiSil(o) {
    if (!o.g) { ogeSil(o, true); return; }
    const L = DEPO.o.filter((x) => x && x.g === o.g);
    if (!L.includes(o)) L.push(o);
    L.forEach((x) => ogeSil(x, false)); KL.geri.push({ t: 'temiz', L });
  }
  function silAt(x, y) {
    if (planli) hemenYerles(); // az önce çizilen (henüz yerleşmemiş) çizgi de silinebilsin
    let n = 0, sakli = false; const gz = gizliMi(); // K8: katman gizliyken silgi yalnız görünen (işaretli) çizgiyi siler
    for (const it of [...OGE.values()]) {
      if (it.tur !== 'k' || !it.t || OGE.get(it.o.i) !== it) continue; // aynı dokunuşta grupça silinen parça atlanır
      if ((it.o.k || 'k1') !== aktifKat() || katGizli(it.o.k)) continue; // silgi yalnız yazılan (görünür) katmanda
      const o = it.o, lx = x - it.t[0], ly = y - it.t[1], esik = Math.max(10, o.w / 2 + 5), p = o.p;
      for (let j = 0; j + 1 < p.length; j += 2) {
        const bx = j + 3 < p.length ? p[j + 2] : p[j], by = j + 3 < p.length ? p[j + 3] : p[j + 1];
        if (uzak(lx, ly, p[j], p[j + 1], bx, by) <= esik) { if (gz && !o.e) sakli = true; else { cizgiSil(o); n++; } break; }
      }
    }
    if (n) { sakla(); plan(); }
    else if (sakli && performance.now() - gizliIpT > 4000) gizliIp(); // silgi gizli çizginin üstünden geçti: tek satır + «Göster»
  }

  // ---------- çarkın seçim aracı (cark-secim.js) için: çizgi isabeti · dikdörtgen · işaretle (sil) / geri al · renk ----------
  // Bölütlenmiş çizgi (o.g) tek çizgidir: kimliği ilk parçanın kimliği. Varsayılan yalnız yazılan katman; { tum: true } bütün görünür katmanlar.
  function kGruplar(tum, gizliDahil) {
    const G = new Map(), gz = !gizliDahil && gizliMi(); // K8 · K9: katman gizliyken yalnız görünen (işaretli) çizgiler seçilir; gizliDahil hepsini verir
    if (planli) hemenYerles();
    for (const it of OGE.values()) {
      if (it.tur !== 'k' || !it.t) continue;
      const o = it.o;
      if (katGizli(o.k) || (!tum && (o.k || 'k1') !== aktifKat()) || (gz && !o.e)) continue;
      const a = o.g || o.i; let g = G.get(a);
      if (!g) { g = { i: a, g: o.g || '', katman: o.k || 'k1', e: '', L: [], l: Infinity, t: Infinity, r: -Infinity, b: -Infinity }; G.set(a, g); }
      g.L.push(it); if (o.e && !g.e) g.e = o.e;
      const p = o.p, h = (o.w || 2) / 2, ox = it.t[0], oy = it.t[1];
      for (let j = 0; j + 1 < p.length; j += 2) { const X = p[j] + ox, Y = p[j + 1] + oy; if (X - h < g.l) g.l = X - h; if (X + h > g.r) g.r = X + h; if (Y - h < g.t) g.t = Y - h; if (Y + h > g.b) g.b = Y + h; }
    }
    return G;
  }
  const kSonuc = (g) => ({ i: g.i, g: g.g, katman: g.katman, kutu: { left: r1(g.l), top: r1(g.t), right: r1(g.r), bottom: r1(g.b) } });
  const bolutSon = (p, j) => (j + 3 < p.length ? [p[j + 2], p[j + 3]] : [p[j], p[j + 1]]);
  function kIsabet(x, y, sec) {
    const out = [];
    for (const g of kGruplar(!!(sec && sec.tum)).values()) {
      if (x < g.l - 12 || x > g.r + 12 || y < g.t - 12 || y > g.b + 12) continue;
      let vur = false;
      for (const it of g.L) {
        const o = it.o, lx = x - it.t[0], ly = y - it.t[1], esik = Math.max(10, o.w / 2 + 5), p = o.p;
        for (let j = 0; j + 1 < p.length; j += 2) { const b = bolutSon(p, j); if (uzak(lx, ly, p[j], p[j + 1], b[0], b[1]) <= esik) { vur = true; break; } }
        if (vur) break;
      }
      if (vur) out.push(kSonuc(g));
    }
    return out;
  }
  function bolutKeser(ax, ay, bx, by, r) { // bölüt dikdörtgenin içinden geçiyor mu (uçları dışarıda kalsa da)
    let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay;
    const P = [-dx, dx, -dy, dy], Q = [ax - r.left, r.right - ax, ay - r.top, r.bottom - ay];
    for (let k = 0; k < 4; k++) {
      if (P[k] === 0) { if (Q[k] < 0) return false; continue; }
      const t = Q[k] / P[k];
      if (P[k] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
    return true;
  }
  function kKutuIcinde(r, sec) {
    const out = []; if (!r) return out;
    for (const g of kGruplar(!!(sec && sec.tum)).values()) {
      if (g.r < r.left || g.l > r.right || g.b < r.top || g.t > r.bottom) continue;
      let ic = false;
      for (const it of g.L) {
        const p = it.o.p, ox = it.t[0], oy = it.t[1];
        for (let j = 0; j + 1 < p.length; j += 2) { const b = bolutSon(p, j); if (bolutKeser(p[j] + ox, p[j + 1] + oy, b[0] + ox, b[1] + oy, r)) { ic = true; break; } }
        if (ic) break;
      }
      if (ic) out.push(kSonuc(g));
    }
    return out;
  }
  const ISARET = new Map(); // çizgi kimliği → geri al girdisi (yalnız bu açılışta); çizgi depodan çıkar, izi kalır (eşitlemede dirilmez)
  const kParcalar = (i) => DEPO.o.filter((o) => o && (o.i === i || o.g === i));
  function kIsaretle(i) {
    const L = kParcalar(i); if (!L.length) return false;
    if (KL.s && !KL.s.bitti) cizgiIptal();
    const a = { t: 'temiz', L };
    L.forEach((o) => ogeSil(o, false)); KL.geri.push(a); ISARET.set(i, a); // Ctrl+Z de geri getirir (aynı girdi)
    sakla(); plan(); return true;
  }
  function kIsaretKaldir(i) {
    const a = ISARET.get(i); if (!a) return false; ISARET.delete(i);
    const j = KL.geri.indexOf(a); if (j < 0) return false; // «geri al» ile zaten dönmüş
    KL.geri.splice(j, 1); a.L.forEach(ogeGeri);
    sakla(); gozle(); plan(); return true;
  }
  // seçim aracının beş rengi (vurgu.js RENK sırası): fosforlu çizgide vurgu tonu, kalem çizgisinde aynı rengin koyusu; '#rrggbb' doğrudan
  const SEC_RENK = [['#ffd43b', '#b45309'], ['#69db7c', '#15803d'], ['#74c0fc', '#1d4ed8'], ['#f783ac', '#be185d'], ['#ffa94d', '#c2410c']];
  function kRenkVer(i, v) {
    const L = kParcalar(i); if (!L.length) return false;
    const dogrudan = typeof v === 'string' && /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) ? v : '';
    if (typeof v === 'string' && !dogrudan && !/^\d+$/.test(v)) return false; // geçersiz renk dizesi çizgiyi görünmez yapmasın
    const sira = SEC_RENK[sinir(+v || 0, 0, SEC_RENK.length - 1)];
    const eski = L.map((o) => [o, o.r]);
    L.forEach((o) => renkYaz(o, dogrudan || sira[o.f ? 0 : 1]));
    KL.geri.push({ t: 'renk', L: eski }); sakla(); return true;
  }

  // ---------- kement (ortak/kement.js) için: halka (çokgen) ve nokta sorgusu · işaret (K9) · kaldır ----------
  // Koordinatlar çağrı anındaki görünüm (client) uzayında. Halka: [[x, y], …] · [{x, y}, …] · düz [x, y, …]; açık halka son → ilk noktayla kapanır.
  // Sonuç öğesi { i, g, katman, kutu: {x, y, w, h}, e }: i = çizginin kimliği (bölütlenmiş çizgide ortak kimlik), e = işaret kimliği ya da ''.
  const kOge = (g) => ({ i: g.i, g: g.g, katman: g.katman, kutu: { x: r1(g.l), y: r1(g.t), w: r1(g.r - g.l), h: r1(g.b - g.t) }, e: g.e || '' });
  function halkaDuz(P) {
    let Q = [];
    if (!P || typeof P.length !== 'number') return Q;
    const duz = typeof P[0] === 'number';
    for (let j = 0; j < P.length; j += duz ? 2 : 1) {
      const n = duz ? [P[j], P[j + 1]] : Array.isArray(P[j]) ? P[j] : P[j] ? [P[j].x, P[j].y] : [];
      if (typeof n[0] === 'number' && typeof n[1] === 'number' && isFinite(n[0]) && isFinite(n[1])) Q.push(n[0], n[1]);
    }
    for (let a = 2; Q.length > 720 && a <= 64; a *= 2) { // çok sık halka seyreltilir (en çok 360 köşe): bırakıştaki sorgu kısa kalsın
      const R = [Q[0], Q[1]];
      for (let j = 2; j < Q.length; j += 2) if (Math.abs(Q[j] - R[R.length - 2]) + Math.abs(Q[j + 1] - R[R.length - 1]) >= a) R.push(Q[j], Q[j + 1]);
      Q = R;
    }
    return Q;
  }
  // nokta halkanın içinde mi — sıfırdan farklı sarım: halkanın kendini kestiği / uçlarının bindiği yer de içeridir
  function sarim(x, y, Q) {
    let w = 0;
    for (let i = 0, j = Q.length - 2; i < Q.length; j = i, i += 2) {
      const xj = Q[j], yj = Q[j + 1], xi = Q[i], yi = Q[i + 1], yan = (xi - xj) * (y - yj) - (x - xj) * (yi - yj);
      if (yj <= y) { if (yi > y && yan > 0) w++; } else if (yi <= y && yan < 0) w--;
    }
    return w !== 0;
  }
  const yon = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  function kenaraDeger(ax, ay, bx, by, Q, h) { // a–b bölütü halkanın bir kenarını kesiyor ya da çizgi kalınlığının yarısı (h) kadar yakınından geçiyor mu
    const l = Math.min(ax, bx) - h, r = Math.max(ax, bx) + h, t = Math.min(ay, by) - h, b = Math.max(ay, by) + h;
    for (let i = 0, j = Q.length - 2; i < Q.length; j = i, i += 2) {
      const cx = Q[j], cy = Q[j + 1], dx = Q[i], dy = Q[i + 1];
      if ((cx < l && dx < l) || (cx > r && dx > r) || (cy < t && dy < t) || (cy > b && dy > b)) continue;
      if (yon(cx, cy, dx, dy, ax, ay) * yon(cx, cy, dx, dy, bx, by) < 0 && yon(ax, ay, bx, by, cx, cy) * yon(ax, ay, bx, by, dx, dy) < 0) return true;
      if (Math.min(uzak(ax, ay, cx, cy, dx, dy), uzak(bx, by, cx, cy, dx, dy), uzak(cx, cy, ax, ay, bx, by), uzak(dx, dy, ax, ay, bx, by)) <= h) return true;
    }
    return false;
  }
  // çizgi (bölütlenmiş çizginin bütün parçaları) halkaya göre → 'degen': halkaya değiyor ya da içinde · 'cogu': uzunluğunun en az %60'ı içinde
  function halkada(g, Q, K, cogu) {
    let ic = 0, top = 0;
    for (const it of g.L) {
      const o = it.o, p = o.p, ox = it.t[0], oy = it.t[1], h = Math.max(0.5, (o.w || 2) / 2);
      for (let j = 0; j + 1 < p.length; j += 2) {
        const ax = p[j] + ox, ay = p[j + 1] + oy;
        if (!cogu && ax >= K.l && ax <= K.r && ay >= K.t && ay <= K.b && sarim(ax, ay, Q)) return true; // içerme
        if (j + 3 >= p.length) continue;
        const bx = p[j + 2] + ox, by = p[j + 3] + oy;
        if (!cogu) {
          if (Math.max(ax, bx) < K.l - h || Math.min(ax, bx) > K.r + h || Math.max(ay, by) < K.t - h || Math.min(ay, by) > K.b + h) continue;
          if (kenaraDeger(ax, ay, bx, by, Q, h)) return true; // kesişim (uçları dışarıda kalan uzun bölüt de)
          continue;
        }
        const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / 6)); top += L;
        for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = ax + (bx - ax) * f, y = ay + (by - ay) * f; if (x >= K.l && x <= K.r && y >= K.t && y <= K.b && sarim(x, y, Q)) ic += L / n; }
      }
    }
    return cogu && top > 0 && ic / top >= 0.6;
  }
  // sec: { gizliDahil: katman gizliyken görünmeyen çizgiler de · kural: 'degen' (varsayılan) | 'cogu' · aktif: yalnız yazılan katman }
  function kHalka(P, sec) {
    const out = [], Q = halkaDuz(P); if (Q.length < 6) return out; // en az üç köşe
    const K = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
    for (let j = 0; j < Q.length; j += 2) { if (Q[j] < K.l) K.l = Q[j]; if (Q[j] > K.r) K.r = Q[j]; if (Q[j + 1] < K.t) K.t = Q[j + 1]; if (Q[j + 1] > K.b) K.b = Q[j + 1]; }
    const cogu = !!sec && sec.kural === 'cogu';
    for (const g of kGruplar(!(sec && sec.aktif), !!(sec && sec.gizliDahil)).values()) {
      if (g.r < K.l || g.l > K.r || g.b < K.t || g.t > K.b) continue;
      if (halkada(g, Q, K, cogu)) out.push(kOge(g));
    }
    return out;
  }
  function kNokta(x, y, pay, sec) { // en yakın çizgi (çizginin kenarından en çok pay px; varsayılan 6); eşitlikte sonra çizilen (üstteki)
    const py = typeof pay === 'number' && pay >= 0 ? pay : 6; let en = null, enU = Infinity;
    for (const g of kGruplar(true, !!(sec && sec.gizliDahil)).values()) {
      if (x < g.l - py || x > g.r + py || y < g.t - py || y > g.b + py) continue;
      for (const it of g.L) {
        const o = it.o, lx = x - it.t[0], ly = y - it.t[1], h = (o.w || 2) / 2, p = o.p;
        for (let j = 0; j + 1 < p.length; j += 2) { const b = bolutSon(p, j), u = Math.max(0, uzak(lx, ly, p[j], p[j + 1], b[0], b[1]) - h); if (u <= py && u <= enU) { enU = u; en = g; } }
      }
    }
    return en ? kOge(en) : null;
  }
  function kSecili(i) { // kimlik(ler) → depodaki parçalar (bölütlenmiş çizgi bütün parçalarıyla)
    const G = new Set([].concat(i).filter((x) => (typeof x === 'string' && x) || typeof x === 'number'));
    if (!G.size) return [];
    for (const o of DEPO.o) if (o && o.g != null && G.has(o.i)) G.add(o.g);
    return DEPO.o.filter((o) => o && (G.has(o.i) || (o.g != null && G.has(o.g))));
  }
  function eKoy(o, e) { // işaret alanı + damga (eşitlemede yeni olan kazanır) + DOM
    if (e) o.e = e; else if (esitlemeVar() || (Array.isArray(DEPO.x) && DEPO.x.length)) o.e = ''; else delete o.e; // eşitlemede alan silmek karşı cihaza geçmez: boş değer «işaretsiz» demektir (izYaz ile aynı koşul)
    o.t = Date.now();
    const it = OGE.get(o.i); if (it) eYaz(it.g, o);
  }
  // K9: çizgiye işaret (isaretId = işaret sözlüğü kimliği; null / '' kaldırır). İşaretli çizgi katman gizliyken de görünür, depoda durur, eşitlenir.
  // Dönüş { n, geri() }: geri() her parçayı önceki işaretine döndürür (o arada silinen parça atlanır).
  function kIsaretVer(i, isaretId) {
    if (isaretId && typeof isaretId !== 'string' && typeof isaretId !== 'number') return { n: 0, geri() { return false; } }; // tanınmayan değer: dokunma
    const e = isaretId ? String(isaretId).trim().slice(0, 64) : '', onceki = [];
    for (const o of kSecili(i)) { if ((o.e || '') === e) continue; onceki.push([o.i, o.e || '']); eKoy(o, e); }
    if (onceki.length) sakla();
    return {
      n: onceki.length,
      geri() {
        let n = 0;
        for (const [id, v] of onceki) { const o = DEPO.o.find((x) => x && x.i === id); if (o && (o.e || '') !== v) { eKoy(o, v); n++; } }
        if (n) sakla();
        return n > 0;
      },
    };
  }
  // kement «sil»: var olan silme yolu (izi kalır, tek geri al adımı; Ctrl+Z de geri getirir). geri() o adımı geri alır (zaten dönmüşse false).
  function kKaldir(i) {
    const L = kSecili(i), a = { t: 'temiz', L };
    if (L.length) { if (KL.s && !KL.s.bitti) cizgiIptal(); L.forEach((o) => ogeSil(o, false)); KL.geri.push(a); sakla(); plan(); }
    return { n: L.length, geri() { const j = KL.geri.indexOf(a); if (j < 0) return false; KL.geri.splice(j, 1); a.L.forEach(ogeGeri); sakla(); gozle(); plan(); return true; } };
  }

  // ---------- çizim yüzeyi (kipli açılışta her işaretçi) + kapı (kalem-yalnız oturumda yalnız kalem) ----------
  const DIS = new Map(); // dışarıdan eklenen kipler (vurgu, not …) + bu dosyanın iç kipleri (ic: true — şekil, yazı, kement)
  const disSay = () => { let n = 0; DIS.forEach((k) => { if (!k.ic) n++; }); return n; };
  const aktif = new Map();
  const olaylar = (e) => { const c = e.getCoalescedEvents ? e.getCoalescedEvents() : null; return c && c.length ? c : [e]; };
  const kipli = () => KL.acik && !KL.oto;
  function gezerAlt(x, y) {
    for (let n = altindaki(x, y); n && n !== d.body && n !== H; n = n.parentElement) { const s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return n; }
    return d.scrollingElement || H;
  }
  // tek öğe iki görev: kipli açılışta .abi-yuzey (her şeyi örter), öbür durumlarda .abi-kapi (pointer-events yok; kalem havadayken .abi-hazir)
  function yuzeyKur() {
    let yz = KL.yz;
    if (!yz) {
      yz = d.createElement('div'); yz.setAttribute('aria-hidden', 'true');
      yz.innerHTML = '<canvas class="abi-islak"></canvas>'; // ıslak mürekkep: tuval (desynchronized), kare başına bir boyama
      d.body.appendChild(yz); KL.yz = yz; KL.islak = yz.querySelector('canvas'); TV.x = null;
      yz.addEventListener('pointerdown', yzBas);
      yz.addEventListener('lostpointercapture', (e) => { if (KL.s && KL.s.id === e.pointerId && !KL.s.bitti) yzBit(e); });
      yz.addEventListener('contextmenu', (e) => e.preventDefault());
      yz.addEventListener('wheel', (e) => { // tekerlek alttaki gezinen kutuyu gezdirir
        if (e.ctrlKey) return; e.preventDefault();
        const g = gezerAlt(e.clientX, e.clientY), k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1;
        g.scrollBy({ left: e.deltaX * k, top: e.deltaY * k, behavior: 'auto' });
      }, { passive: false });
    }
    if (kipli()) { yz.className = 'abi-yuzey'; parmakGezAyarla(); }
    else if (!yz.classList.contains('abi-kapi')) yz.className = 'abi-kapi';
    return yz;
  }
  // N7 (S15): kalem görülen cihazda kipli yüzeyde parmak sayfayı TARAYICIYLA gezdirir / yakınlaştırır (touch-action: pan; ivmeli);
  // kalem dokunuşunu dokunma olaylarındaki preventDefault korur (dokunmaKoru). Tarayıcı kalemi de gezdirdiyse (kalem için dokunma olayı
  // üretmeyen tarayıcı: erken pointercancel) bir daha denenmez (ab:kalem-ta = '0') → eski yol: touch-action: pinch-zoom + JS ile gezdirme.
  // Sayfa iç kutuda geziniyorsa (belge değil) tarayıcı yüzeyin altındaki kutuyu gezdiremez → yine JS yolu.
  let taYok = oku('ab:kalem-ta') === '0';
  function parmakGezAyarla() {
    const yz = KL.yz; if (!yz) return;
    let gez = false;
    if (kipli() && KL.stylus && !taYok && !kalemAyar().parmak) {
      try { const g = gezerAlt(innerWidth / 2, innerHeight / 2); gez = g === (d.scrollingElement || H); } catch (e) { gez = false; }
    }
    if (gez) yz.dataset.p = 'gez'; else yz.removeAttribute('data-p');
  }

  // ---- ıslak mürekkep tuvali: yalnız yeni parçalar çizilir (artımlı, uzun çizgide sabit maliyet), kare başına tek boyama (rAF);
  //      çizerken DOM yerleşimi okunmaz / değiştirilmez. Kuru çizgi (SVG) kalem kalkınca bir kez kurulur.
  const TV = { c: null, x: null, w: 0, h: 0, dpr: 1 };
  let boyaZ = 0, silZ = 0;
  const OLC = { islem: [], kare: [], son: 0 };
  const itele = (a, v) => { a.push(v); if (a.length > 4000) a.shift(); };
  const ozetle = (a) => { if (!a.length) return { n: 0, ort: 0, p50: 0, p95: 0, en: 0 }; const s = a.slice().sort((p, q) => p - q), q = (f) => r1(s[Math.min(s.length - 1, Math.floor(f * s.length))]); return { n: a.length, ort: r1(a.reduce((p, v) => p + v, 0) / a.length), p50: q(0.5), p95: q(0.95), en: r1(s[s.length - 1]) }; };
  function tuvalHazir() {
    const c = KL.islak; if (!c) return null;
    if (!TV.x || TV.c !== c) {
      TV.c = c; TV.w = TV.h = 0; let x = null;
      // IST-006: Android / iOS'ta desynchronized tuval bazı GPU'larda SİYAH ekran → yalnız masaüstünde (ab:kalem-hizli '1' / '0' zorla)
      var hz = null; try { hz = localStorage.getItem('ab:kalem-hizli'); } catch (e) { hz = null; }
      var ua = navigator.userAgent, mobil = /Android|iPhone|iPad|iPod|Mobile|CrOS/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua));
      try { x = c.getContext('2d', { desynchronized: hz === '1' && !mobil }); /* 7 Ara: masaüstünde de siyah ekran görüldü → varsayılan KAPALI */ } catch (e) { x = null; }
      TV.x = x || c.getContext('2d');
    }
    const dp = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(innerWidth * dp)), h = Math.max(1, Math.round(innerHeight * dp));
    if (w !== TV.w || h !== TV.h || dp !== TV.dpr) { c.width = w; c.height = h; TV.w = w; TV.h = h; TV.dpr = dp; }
    return TV.x;
  }
  function islakSil() {
    if (silZ) { cancelAnimationFrame(silZ); silZ = 0; }
    const x = TV.x, c = TV.c; if (!x || !c) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
  }
  // kuru SVG çizgisi aynı karede boyanır; desynchronized tuval DOM karesinden önce görünebileceği için silme iki kare sonra (titreme yok)
  function islakSilGec() { if (silZ) cancelAnimationFrame(silZ); silZ = requestAnimationFrame(() => { silZ = requestAnimationFrame(() => { silZ = 0; islakSil(); }); }); }
  function islakBasla(s) {
    islakSil();
    const x = tuvalHazir(); if (!x) return;
    const k = s.kip, dis = DIS.get(k);
    s.renk = k === 'fosfor' ? FOSFOR : dis ? (dis.renk || '#facc15') : KR[KL.renk][0];
    s.kalin = k === 'fosfor' ? 16 : dis ? (dis.kalin || 16) : 0;
    KL.islak.style.opacity = k === 'kalem' ? '' : '0.42'; // saydamlık tuvalde: üst üste binen parçalar koyulaşmaz
    s.ci = 0; s.cx = s.p[0]; s.cy = s.p[1]; s.nokta = true; s.kare = 0;
    boyaIste();
  }
  const boyaIste = () => { if (!boyaZ) boyaZ = requestAnimationFrame(islakCiz); };
  function islakCiz(t) {
    boyaZ = 0;
    const s = KL.s; if (!s || !s.p || s.silgi || !TV.x || !s.renk) return;
    if (s.kare) itele(OLC.kare, t - s.kare);
    s.kare = t;
    const x = TV.x, P = s.p, n = P.length >> 1;
    x.setTransform(TV.dpr, 0, 0, TV.dpr, 0, 0);
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = s.renk; x.lineWidth = s.kalin || kalinlik(s);
    x.beginPath(); x.moveTo(s.cx, s.cy);
    if (s.nokta) { x.lineTo(s.cx + 0.01, s.cy); s.nokta = false; } // kalem değer değmez uçta nokta
    for (let j = s.ci + 1; j <= n - 2; j++) { // yolD ile aynı eğri: P[j] denetim, P[j]–P[j+1] ortası uç
      const mx = (P[2 * j] + P[2 * j + 2]) / 2, my = (P[2 * j + 1] + P[2 * j + 3]) / 2;
      x.quadraticCurveTo(P[2 * j], P[2 * j + 1], mx, my); s.cx = mx; s.cy = my; s.ci = j;
    }
    x.stroke();
  }
  function yuzeyBirak() { // kalem kapandı: kalem görülen cihazda kapı olarak kalır (görünmez, pointer-events yok), yoksa kalkar
    const yz = KL.yz; if (!yz) return;
    if (KL.stylus) { yz.className = 'abi-kapi'; yz.removeAttribute('data-k'); yz.removeAttribute('data-s'); yz.removeAttribute('data-p'); }
    else { yz.remove(); KL.yz = null; KL.islak = null; TV.x = TV.c = null; }
  }
  const basincEkle = (s, e) => { const p = e.pressure; if (s.tip === 'pen' && p > 0 && p !== 0.5) { s.bs += p; s.bn++; } };
  const KAL_K = { ince: 0.65, orta: 1, kalin: 1.6 };
  const kalCarpan = (ay) => (ay && ay.kalinlik === 'ozel' && ay.kalinPx > 0 ? ay.kalinPx / 2.6 : KAL_K[ay && ay.kalinlik] || 1); // «özel» kalınlık (çekirdek cizgi.px): orta = 2,6 px tabanına göre
  const kalinlik = (s) => r1((s && s.bn && s.ay && s.ay.basinc ? sinir(1.4 + 3.2 * (s.bs / s.bn), 1.4, 4.8) : 2.6) * kalCarpan(s && s.ay));

  // ---- kalem tuşu / ikinci parmak → o an geçerli araç
  const PARMAK = new Map(); // ekrandaki parmaklar: pointerId → {x, y, x0, y0, t, w}
  let ikili = null, sonIkili = 0, sonNokta = null, oncekiKip = '';
  // kalem kapalıyken hareketle (kalem tuşu) seçilen araç: sıradaki kalem dokunuşu bununla başlar; ~20 sn kullanılmazsa unutulur
  let bekKip = null;
  const bekGecerli = () => !!bekKip && performance.now() - bekKip.t < 20000 && kipVar(bekKip.k);
  const etkinKip = () => (KL.acik || KL.hap ? KL.kip : bekGecerli() ? bekKip.k : tercihKip()); // sıradaki çizginin aracı
  // tuş havada basılıyken açık çizim yüzeyi kısa süre geçirgen olur: tarayıcının tuşla yaptığı seçim sayfanın yazısına düşsün
  let tusGecZ = 0, tusGecT = 0;
  function tusGec(v) {
    if (v) { tusGecT = performance.now(); if (!tusGecZ) { H.classList.add('abi-tusgec'); tusGecZ = setInterval(() => { if (performance.now() - tusGecT > 1500) tusGec(false); }, 400); } }
    else if (tusGecZ) { clearInterval(tusGecZ); tusGecZ = 0; H.classList.remove('abi-tusgec'); }
  }
  function parmakVar(x, y) { // kalem ucundan uzakta, küçük temaslı (avuç değil) bir parmak basılı mı
    const n = performance.now();
    for (const [id, p] of PARMAK) {
      if (n - p.t > 60000) { PARMAK.delete(id); continue; }
      if (p.w > 48 || Math.hypot(p.x - x, p.y - y) < 96) continue;
      return true;
    }
    return false;
  }
  // tuşla tutulabilen araçlar (çekirdek tus.basili / tus.silgiUcu): bu motorun yapabildikleri; öbürleri (kement, lazer …) olağan araca düşer
  const tutArac = (a) => (a === 'silgi' || a === 'fosfor' ? a : a === 'vurgu' ? (DIS.has('vurgu') ? 'vurgu' : 'fosfor') : '');
  // değmeden tuş (kalem havadayken tuş basışı): çizgi değildir — hareketi çekirdek tanır
  const havaTus = (e) => { try { return !!X && !e.erken && (X.tusVar(e, true) || X.silgiUcu(e, true)) && !((e.buttons || 0) & 1) && !(e.pressure > 0); } catch (x) { return false; } };
  const xYutMu = (pid) => { try { return !!X && X.tani.yuttu(pid); } catch (x) { return false; } };
  // çizgi bitişi: hareket çekirdekte tanındıysa (tuş + dokunuş, uç çift dokunuş …) bu dokunuşun izi atılır. Dokunuş başlarken işaret zaten
  // varsa (az önceki dokunuştan kalma) yalnız kıpırdamayan nokta atılır: gerçek çizgi kaybolmaz.
  const xYut = (s, e) => !!s && s.tip === 'pen' && !e.erken && xYutMu(s.id) && (!s.yut0 || s.uz < 12);
  // Tuş kararı çekirdeğin ayar ve sinyal eşlemesiyle (tus.kod, tus.basili, tus.silgiUcu). Olayın kendi düğme bitleri esastır. Bit yoksa
  // çekirdeğin «az önce basılı görüldü» çıkarımına (X.tani.tusBasili; S Pen: uç ekrandayken tuş bilgisi gelmez) yalnız o bilgi HAVADA
  // görüldüyse uyulur: bitleri kendi taşıyan bir basıştan kalan iz sayılmaz (çizgi ortasında tuşu bırakınca önceki araca dönülür; art arda
  // gelen dokunuşlar birbirini etkilemez).
  let tusOlayT = -1; // çekirdeğin «tuş son görüldü» saati: bitleri taşıyan son temaslı basışta okunan değer
  function penArac(e, taban, AY, bas) {
    if (X && !e.erken) {
      try {
        const su = X.silgiUcu(e, bas), tv = X.tusVar(e, bas);
        if (bas && (su || tv)) tusOlayT = X.tani.tusSon();
        const tus = tv || (!su && X.tani.tusBasili(e.pointerId) && X.tani.tusSon() !== tusOlayT);
        if (AY.tus === 'gerial') { if (su || tus) return 'gerial'; } // eski «tuş = geri al»: basışta geri alır, o dokunuş çizmez
        else { const A = X.hepsi(), a = su ? A['tus.silgiUcu'] : tus ? A['tus.basili'] : '', t = a ? tutArac(a) : ''; if (t) return t; }
      } catch (x) { /* çekirdek hatası: olağan araç */ }
    } else {
      const tus = (e.buttons & 34) !== 0 || (bas && (e.button === 5 || e.button === 2));
      const es = AY.tus === 'vurgu' ? 'sec' : AY.tus; // erken kuyruk (çekirdek ayarıyla): yalnız bu motorun yapabildiği araçlar
      if (tus && es !== 'yok' && TUS_SEC.includes(es)) return es === 'sec' ? (DIS.has('vurgu') ? 'vurgu' : 'fosfor') : es;
    }
    if (AY.ikinciParmak && PARMAK.size && parmakVar(e.clientX, e.clientY)) return 'silgi';
    return taban;
  }
  // ---- parça: bir dokunuş içinde aynı araçla çizilen bölüm (tuş durumu değişince parça biter, yenisi başlar)
  function parcaBasla(s, e, arac) {
    s.arac = arac; s.silgi = false; s.kip = null; s.p = null;
    if (arac === 'gerial') { geriAl(true); return; }
    if (arac === 'silgi') { s.silgi = true; if (KL.yz) KL.yz.dataset.s = 'silgi'; silAt(e.clientX, e.clientY); return; }
    const dis = DIS.get(arac);
    s.kip = arac; s.p = [e.clientX, e.clientY]; s.x0 = e.clientX; s.y0 = e.clientY; s.bs = 0; s.bn = 0; basincEkle(s, e);
    if (dis && dis.isle && dis.isle.bas) { try { dis.isle.bas(e, s); } catch (x) { /* kip hatası çizimi durdurmasın */ } }
    if (!dis || dis.iz !== false) islakBasla(s); else s.renk = '';
  }
  function parcaBit(s, e, iptal) {
    if (KL.yz) KL.yz.removeAttribute('data-s');
    if (boyaZ) { cancelAnimationFrame(boyaZ); boyaZ = 0; }
    if (iptal || !s.kip || !s.p) islakSil(); else islakSilGec();
    s.renk = '';
    const kip = s.kip;
    if (kip && s.p) {
      const dis = DIS.get(kip);
      try {
        if (iptal) { if (dis && dis.isle && dis.isle.iptal) dis.isle.iptal(s); }
        else if (dis) { if (dis.isle && dis.isle.bit) { const yz = KL.yz, pe = yz ? yz.style.pointerEvents : ''; if (yz) yz.style.pointerEvents = 'none'; try { dis.isle.bit(e, s); } finally { if (yz) yz.style.pointerEvents = pe; } } }
        else {
          cizgiEkle(s.p.map(r1), kip === 'fosfor', kalinlik(s));
          const g = KL.geri[KL.geri.length - 1]; sonNokta = s.uz < 12 && g && g.t === 'ek' ? { o: g.o, t: performance.now() } : null; // kıpırdamayan dokunuşun noktası (uç çift dokunuşta geri alınır)
        }
      } catch (x) { /* yok */ }
    }
    s.kip = null; s.p = null; s.silgi = false;
  }

  // ---- kipli yüzeyde basış (fare / parmak / kalem); kapıda basış kalemBas'a gider
  function yzBas(e) {
    if (!kipli()) { kapiBas(e); return; }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'pen' && havaTus(e)) { e.preventDefault(); return; }
    aktif.set(e.pointerId, 1);
    const AY = kalemAyar(), tip = e.pointerType || 'mouse';
    if (tip === 'pen') penGoruldu();
    const s0 = KL.s;
    if (aktif.size > 1 || (s0 && !s0.bitti)) {
      if (tip === 'pen') { if (s0) cizgiIptal(); }                       // parmak ekrandayken kalem geldi: kalem çizer (ikinci parmak → silgi ayarı)
      else if (s0 && s0.tip === 'pen') return;                           // kalem çizerken parmak: çizgi sürer
      else { cizgiIptal(); return; }                                      // iki parmak: tarayıcı gezdirir / yakınlaştırır (touch-action: pinch-zoom)
    }
    if (tip === 'touch' && KL.stylus && !AY.parmak) {
      // IST-012: kalemli tablette parmak gezdirir; ama dokunma kiplerinde (Not) kısa parmak dokunuşu da iş görür
      const dk = DIS.get(KL.kip); KL.tap = dk && dk.iz === false && aktif.size === 1 ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null;
      if (KL.yz.dataset.p === 'gez') { aktif.delete(e.pointerId); return; } // tarayıcı gezdirir / yakınlaştırır (ivmeli)
      KL.s = { gez: true, tip, id: e.pointerId, x: e.clientX, y: e.clientY, g: gezerAlt(e.clientX, e.clientY) }; return;
    }
    try { KL.yz.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
    e.preventDefault();
    const s = KL.s = { id: e.pointerId, tip, oto: false, ay: AY, taban: KL.kip, t0: Date.now(), uz: 0, bs: 0, bn: 0, gezli: KL.yz.dataset.p === 'gez', yut0: tip === 'pen' && xYutMu(e.pointerId) };
    parcaBasla(s, e, tip === 'pen' ? penArac(e, s.taban, AY, true) : s.taban);
  }
  function yzTasi(e) {
    const s = KL.s; if (!s || e.pointerId !== s.id) return;
    if (s.erkenZ && !e.erken) { clearTimeout(s.erkenZ); s.erkenZ = 0; }
    if (s.gez) { const dx = e.clientX - s.x, dy = e.clientY - s.y; s.x = e.clientX; s.y = e.clientY; s.g.scrollBy(-dx, -dy); return; }
    if (s.tip === 'pen') { const a = penArac(e, s.taban, s.ay, false); if (a !== s.arac) { parcaBit(s, e, false); parcaBasla(s, e, a); } }
    if (s.lx !== undefined) s.uz += Math.abs(e.clientX - s.lx) + Math.abs(e.clientY - s.ly);
    s.lx = e.clientX; s.ly = e.clientY;
    if (s.silgi) { for (const c of olaylar(e)) silAt(c.clientX, c.clientY); return; }
    if (!s.p) return;
    const t0 = performance.now();
    for (const c of olaylar(e)) { const n = s.p.length; if (Math.abs(c.clientX - s.p[n - 2]) + Math.abs(c.clientY - s.p[n - 1]) < 0.8) continue; s.p.push(c.clientX, c.clientY); basincEkle(s, c); }
    const dis = DIS.get(s.kip); if (dis && dis.isle && dis.isle.tasi) { try { dis.isle.tasi(e, s); } catch (x) { /* yok */ } }
    if (s.renk) boyaIste();
    itele(OLC.islem, performance.now() - t0);
  }
  function tapBit(e) {
    const tp = KL.tap; if (!tp || tp.id !== e.pointerId) return; KL.tap = null;
    if (Math.hypot(e.clientX - tp.x, e.clientY - tp.y) > 10 || performance.now() - tp.t > 550) return;
    const dk = DIS.get(KL.kip); if (!dk || !dk.isle || !dk.isle.bit) return;
    const yz = KL.yz, pe = yz ? yz.style.pointerEvents : ''; if (yz) yz.style.pointerEvents = 'none';
    try { dk.isle.bit(e, { p: [tp.x, tp.y], tip: 'touch' }); } catch (x) { /* yok */ } finally { if (yz) yz.style.pointerEvents = pe; }
  }
  function yzBit(e) {
    if (e.type === 'pointerup') tapBit(e);
    aktif.delete(e.pointerId);
    const s = KL.s; if (!s || e.pointerId !== s.id) return;
    KL.s = null; s.bitti = true; if (s.erkenZ) { clearTimeout(s.erkenZ); s.erkenZ = 0; }
    if (s.gez) return;
    const at = xYut(s, e);
    if (s.oto) otoBit(s, e, at); else parcaBit(s, e, at);
  }
  function yzIptal(e) { aktif.delete(e.pointerId); if (KL.s && KL.s.id === e.pointerId) cizgiIptal(); }
  function cizgiIptal() {
    const s = KL.s; KL.s = null; H.classList.remove('abi-ciziyor');
    if (!s) { islakSil(); return; }
    s.bitti = true; if (s.erkenZ) { clearTimeout(s.erkenZ); s.erkenZ = 0; }
    if (s.gez) return;
    parcaBit(s, null, true);
    if (s.oto) otoSay();
  }

  // ---------- kalem doğrudan yazar (oto): hedef türü · kapı · sessiz oturum ----------
  const SERT = 'a[href], area[href], button, input, select, textarea, summary, label, option, audio, video, iframe, embed, object, [contenteditable=""], [contenteditable="true"], [role=button], [role=link], [role=tab], [role=menuitem], [role=menuitemcheckbox], [role=menuitemradio], [role=option], [role=switch], [role=checkbox], [role=radio], [role=slider], [role=scrollbar], [role=combobox], [role=textbox], [draggable=true], .ab-balon, .ab-pencere, .ab-menu, .ab-cip, .ab-kulak, .ab-ipucu, .abp-bas, .abp-t, .abp-dug, .abv-ui, .abm-ui, .abt, [data-abt], .abc-kolon, .abc-baloncuk, .abc-kulak, [data-ab-cark]';
  const YUMUSAK = '[onclick], [data-terim], [data-git]';
  // 0: denetim (kalem dokunuşu tarayıcıya kalır → tık) · 1: çizilir · 2: yumuşak (kıpırdamayan dokunuş = tık, sürükleme = çizgi)
  function hedefTur(el, e) {
    if (!el || el.nodeType !== 1 || kendi(el)) return 0;
    if (e && (e.clientX >= H.clientWidth || e.clientY >= H.clientHeight)) return 0; // belgenin sürgü çubuğu
    const z = el.closest('[data-kalem]'), zv = z ? z.getAttribute('data-kalem') : '';
    if (zv === 'yok') return 0;
    if (zv === 'ciz') return 1;
    if (el === d.body || el === H) return 1;
    if (el.closest(SERT)) return 0;
    let yum = zv === 'tik' || !!el.closest(YUMUSAK);
    for (let x = el; x && x !== d.body && x !== H; x = x.parentElement) {
      const s = getComputedStyle(x);
      if (x === el) {
        const c = s.cursor;
        if (/^(grab|grabbing|move|all-scroll|crosshair|not-allowed|no-drop|(col|row|[nsew]{1,2}|nesw|nwse)-resize)$/.test(c)) return 0;
        if (/^(pointer|help|zoom-in|zoom-out|context-menu|alias|copy|cell)$/.test(c)) yum = true;
      }
      if (s.touchAction === 'none') return 0; // kendi işaretçi hareketini yöneten öğe (harita, 3B tuval, sürgü)
      if (e && (x.offsetWidth - x.clientWidth > 8 || x.offsetHeight - x.clientHeight > 8) && /(auto|scroll)/.test(s.overflowX + s.overflowY)) { // öğenin kendi sürgü çubuğu
        const r = x.getBoundingClientRect();
        if (e.clientX > r.left + x.clientLeft + x.clientWidth || e.clientY > r.top + x.clientTop + x.clientHeight) return 0;
      }
    }
    return yum ? 2 : 1;
  }
  const menuAcik = () => {
    try {
      const A = window.__abOrtak; if (A && A.menuAcik && A.menuAcik()) return true;
      const M = window.AbMenu; if (M && (typeof M.acik === 'function' ? M.acik() : M.acik)) return true;
    } catch (x) { /* yok */ }
    return false;
  };
  // evrensel kement (ortak/kement.js → window.AbKement; kip bayrağı html.abi-kement): kement kipinde kalem ucu kendiliğinden çizmez (dokunuş /
  // halka kementindir), kalem oturumu ile kement kipi aynı anda açık kalmaz. Kement yüklü değilse hiçbir şey değişmez.
  const kementX = () => { const K = window.AbKement; return K && typeof K.ac === 'function' ? K : null; };
  const kementte = () => H.classList.contains('abi-kement');
  const otoUygun = () => !kipli() && !akademi() && !uyg() && !digerKalem() && !okumaKalemi() && !kementte();
  // çarkın kırp-çiz kipi (cark-eylem.js, html.abc-cizkip): kalem / fare sürüklemesi kırpmayı başlatır, sayfaya çizgi düşmez.
  // Kapı yine kurulur (kalem sürüklemesinde tarayıcı sayfayı çekmesin); kalem oturumu ile kip aynı anda açık kalmaz.
  // Seçim kipi (cark-secim.js, html.abc-seckip) aynı kuralla çalışır: kalem ucu çizmez, dokunuş / sürükleme seçim aracına geçer.
  const carkCiz = () => H.classList.contains('abc-cizkip') || H.classList.contains('abc-seckip');
  const carkCizHedef = (el) => { try { return !(el && el.closest && el.closest('a[href], button, input, textarea, select, label, [contenteditable=""], [contenteditable="true"]')); } catch (x) { return false; } };

  // ---------- kalemin görevi (rol; çekirdekten) ----------
  // akilli: yukarıdaki sınıflama birebir · ciz / cizvurgu («kalem tıklamaz»): kalem HER hedefte çizer, olay sayfaya gitmez;
  // yalnız kalemin kendi arayüzü (rol.arayuz) ve izinliyse yazı alanları (rol.yazi) tarayıcıya kalır · fare: kalem kendiliğinden çizmez.
  const BASKA_MOTOR = '.abp[data-abp="ab-beyaz"], .abb-svg, .abb-arac, .abb-alt, .abb-kirpo, [class^="t9kalem-"], [class*=" t9kalem-"]'; // kendi kalem motoru olan yüzeyler
  const YAZI_SEC = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]), textarea, [contenteditable=""], [contenteditable="true"]';
  const baskaMotor = (el) => { try { return !!(el && el.closest && el.closest(BASKA_MOTOR)); } catch (x) { return false; } };
  // kendi kalemi olan çerçeve (aynı kökenli, sitenin betiklerini taşıyan): kalem girdisi o belgede işlenir; yabancı çerçevenin üstünde ise bu belge çizer
  const kendiCerceve = (el) => { if (!el || el.tagName !== 'IFRAME') return false; try { const w = el.contentWindow; return !!(w && (w.AbKalem || w.__araBalon)); } catch (x) { return false; } };
  const yutOlay = (e) => { try { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } catch (x) { /* yapay olay */ } }; // sayfanın kendi dinleyicilerine gitmez (stopImmediatePropagation yok: vurgu.js'in basılı tut dinleyicisi çalışır)
  function hedefRol(el, e, A) { // 0: tarayıcıya kalır · 1: çizilir · 2: yumuşak
    A = A || XA(); const r = A ? A.rol : 'akilli';
    if (r === 'fare') return 0;
    if (!sikiRol(r)) return hedefTur(el, e);
    if (e && (e.clientX >= H.clientWidth || e.clientY >= H.clientHeight)) return 0; // belgenin sürgü çubuğu
    if (!el || el.nodeType !== 1) return 1;
    if (baskaMotor(el) || kendiCerceve(el)) return 0;
    try {
      const t = X.hedefTur(el);
      if (t === 3 || (t !== 4 && kendi(el))) return X.hedefKarar(3, A) === 'tik' ? 0 : 1;
      if (t === 4) return X.hedefKarar(4, A) === 'tik' ? 0 : 1;
    } catch (x) { return hedefTur(el, e); }
    return 1;
  }
  function metinUstu(x, y) { // uç bir yazı satırının üstünde mi (boşluk / görsel değil)
    const yz = KL.yz, pe = yz ? yz.style.pointerEvents : '';
    try {
      if (yz) yz.style.pointerEvents = 'none';
      let n = null, o = 0;
      if (d.caretPositionFromPoint) { const c = d.caretPositionFromPoint(x, y); if (c) { n = c.offsetNode; o = c.offset; } }
      else if (d.caretRangeFromPoint) { const c = d.caretRangeFromPoint(x, y); if (c) { n = c.startContainer; o = c.startOffset; } }
      if (!n || n.nodeType !== 3 || !n.data || !n.data.trim()) return false;
      const r = d.createRange(); r.setStart(n, Math.max(0, o - 1)); r.setEnd(n, Math.min(n.data.length, o + 1));
      for (const q of r.getClientRects()) if (x >= q.left - 3 && x <= q.right + 3 && y >= q.top - 2 && y <= q.bottom + 2) return true;
    } catch (e) { /* yok */ } finally { if (yz) yz.style.pointerEvents = pe; }
    return false;
  }
  // «vurgu + çizim» görevi, rol.metin: 'vurgu' = yazının üstünde vurgu, boşlukta kalem · 'ciz' = seçili araç ('akilli' henüz bağlı değil: seçili araç)
  function metinArac(taban, e, A) {
    if (!A || A.rol !== 'cizvurgu' || A['rol.metin'] !== 'vurgu' || (taban !== 'kalem' && taban !== 'vurgu')) return taban;
    if (metinUstu(e.clientX, e.clientY)) return DIS.has('vurgu') ? 'vurgu' : taban;
    return taban === 'vurgu' ? 'kalem' : taban;
  }

  // ---- kapı: kalem havadayken ucun çevresinde küçük (en çok KAPI px) saydam kutu — yalnız altı çizilebilir içerikse; dokunuş kapıya düşer →
  //      tarayıcı sayfayı çekmez. Çizgi sürerken (html.abi-ciziyor) tam ekran olur (ıslak iz), bitince yine uçta küçük kutu / iner.
  //      Kutu hiçbir denetimin kutusuyla kesişmez (§0): yakındaki her denetim için ucu içinde tutup kalan alanı en büyük bırakan kenardan
  //      kırpılır; uç denetimin üstündeyse ya da kalan kutu KAPI_EN_AZ'dan darsa kapı kurulmaz.
  const KAPI = 96, KAPI_EN_AZ = 12, ENGEL_ALAN = 80;
  const ENGEL_KENDI = '.abi-ui:not(.abi-ip)', KENDI_MI = kendi;
  let kapiZ = 0, kapiT = 0, kapiSon = null, engel = [], engelM = null;
  function vurulur(n, q, x, y) { // denetimin uç çevresindeki parçası gerçekten dokunulabilir mi (gizli / örtülü / kırpılmış değil)
    const l = Math.max(q.left, x - ENGEL_ALAN), r = Math.min(q.right, x + ENGEL_ALAN), t = Math.max(q.top, y - ENGEL_ALAN), b = Math.min(q.bottom, y + ENGEL_ALAN);
    if (r - l < 1 || b - t < 1) return false;
    const W = H.clientWidth, Yh = H.clientHeight, ix = Math.min(2, (r - l) / 4), iy = Math.min(2, (b - t) / 4);
    for (const [px, py] of [[(l + r) / 2, (t + b) / 2], [l + ix, t + iy], [r - ix, t + iy], [l + ix, b - iy], [r - ix, b - iy]]) {
      if (px < 0 || py < 0 || px >= W || py >= Yh) continue;
      const u = altindaki(px, py);
      if (u === n || n.contains(u)) return true;
    }
    return false;
  }
  function engelTopla(x, y) { // uç çevresindeki dokunulabilir denetim kutuları (satır satır kırılan bağda her satır ayrı) + kalemin kendi araç çubukları
    const L = [];
    // kendi arayüzü: görünmeyen ya da dokunuş almayan öğe engel değildir (kapalı çark perdesi bütün ekranı kaplar; engel sayılırsa kapı hiç kurulmaz)
    const dokunulur = (n) => { try { const s = getComputedStyle(n); return s.visibility !== 'hidden' && s.pointerEvents !== 'none'; } catch (e) { return true; } };
    const al = (n, kendiUi) => {
      let acik = null;
      for (const q of n.getClientRects()) {
        if (q.width < 1 || q.height < 1 || q.right <= x - ENGEL_ALAN || q.left >= x + ENGEL_ALAN || q.bottom <= y - ENGEL_ALAN || q.top >= y + ENGEL_ALAN) continue;
        if (kendiUi) { if (acik === null) acik = dokunulur(n); if (!acik) return; }
        else if (!vurulur(n, q, x, y)) continue;
        L.push({ l: q.left - 1, t: q.top - 1, r: q.right + 1, b: q.bottom + 1 });
      }
    };
    const A = XA();
    if (A && sikiRol(A.rol)) { // «kalem tıklamaz» görevi: kapı denetimlere göre kırpılmaz; yalnız kalemin dokunabildiği yerler engeldir
      try { for (const n of d.querySelectorAll('[data-kalem-arayuz], .abx, iframe, ' + BASKA_MOTOR + (A['rol.yazi'] ? ', ' + YAZI_SEC : ''))) if (!KENDI_MI(n) && (n.tagName !== 'IFRAME' || kendiCerceve(n))) al(n, false); } catch (e) { /* yok */ }
    } else { try { for (const n of d.querySelectorAll(SERT)) if (!KENDI_MI(n)) al(n, false); } catch (e) { /* yok */ } }
    try { for (const n of d.querySelectorAll(ENGEL_KENDI)) al(n, true); } catch (e) { /* yok */ }
    engel = L; engelM = { x, y };
  }
  function kapiKirp(x, y) { // uçtaki kapı kutusu (denetimlere değmeyen) ya da null
    const h = KAPI / 2;
    let k = { l: x - h, t: y - h, r: x + h, b: y + h };
    for (const o of engel) {
      if (o.r <= k.l || o.l >= k.r || o.b <= k.t || o.t >= k.b) continue;
      if (x >= o.l && x <= o.r && y >= o.t && y <= o.b) return null; // uç denetimin üstünde
      let en = null, enA = -1;
      const dene = (c) => { const A = Math.max(0, c.r - c.l) * Math.max(0, c.b - c.t); if (A > enA) { enA = A; en = c; } };
      if (o.r <= x) dene(Object.assign({}, k, { l: o.r }));
      if (o.l >= x) dene(Object.assign({}, k, { r: o.l }));
      if (o.b <= y) dene(Object.assign({}, k, { t: o.b }));
      if (o.t >= y) dene(Object.assign({}, k, { b: o.t }));
      if (!en) return null;
      k = en;
    }
    const l = Math.ceil(k.l), t = Math.ceil(k.t), w = Math.floor(k.r) - l, hh = Math.floor(k.b) - t;
    return w < KAPI_EN_AZ || hh < KAPI_EN_AZ ? null : { l, t, w, h: hh };
  }
  function kapiKonum(x, y, taze) { // kapıyı uca yerleştir; taze = denetim kutularını yeniden topla. false: kurulamaz
    const yz = KL.yz; if (!yz) return false;
    if (taze || !engelM || Math.abs(x - engelM.x) > ENGEL_ALAN - KAPI / 2 || Math.abs(y - engelM.y) > ENGEL_ALAN - KAPI / 2) engelTopla(x, y);
    const k = kapiKirp(x, y); if (!k) return false;
    yz.style.setProperty('--kx', k.l + 'px'); yz.style.setProperty('--ky', k.t + 'px');
    yz.style.setProperty('--kw', k.w + 'px'); yz.style.setProperty('--kh', k.h + 'px');
    return true;
  }
  function kapiHazir(v, x, y) {
    clearTimeout(kapiZ); kapiZ = 0;
    const yz = KL.yz; if (!yz || kipli()) return;
    if (v && (x === undefined || !kapiKonum(x, y, true))) v = false;
    yz.classList.toggle('abi-hazir', !!v);
    if (v) kapiZ = setTimeout(() => kapiHazir(false), sikiMi() ? 3000 : 1200); // «kalem tıklamaz» görevinde kapı daha uzun durur (yabancı çerçevenin üstünde kalem bu belgede kalsın)
  }
  function kapiBak() {
    const k = kapiSon; kapiSon = null; if (!k || KL.s) return;
    kapiT = performance.now();
    const ck = carkCiz(); // çarkın kırp-çiz kipi: görev / «doğrudan yaz» ayarı ne olursa olsun kapı kurulur
    if (ck ? (kipli() || digerKalem() || okumaKalemi()) : (!kalemAyar().oto || !otoUygun())) { kapiHazir(false); return; } // oto: «parmak gibi» görevinde kapalı, «kalem tıklamaz» görevlerinde açık sayılır
    yuzeyKur();
    const alt = altindaki(k.x, k.y);
    kapiHazir(ck ? carkCizHedef(alt) : hedefRol(alt, { clientX: k.x, clientY: k.y }) > 0, k.x, k.y);
  }
  let kapiBekle = 0;
  function penHavada(e) { // kalem havada gezerken (basılı değil)
    penGoruldu();
    // tuş havada basılı: kapı iner, açık yüzey geçirgen olur (tarayıcı tuşla yazı seçerse çekirdek onu vurguya çevirtir)
    if (e.buttons) { if (!KL.s && !(e.pressure > 0)) { clearTimeout(kapiBekle); kapiBekle = 0; kapiSon = null; kapiHazir(false); tusGec(true); } return; }
    tusGec(false);
    if (KL.s) return;
    if (KL.yz && KL.yz.classList.contains('abi-hazir') && !kapiKonum(e.clientX, e.clientY, false)) kapiHazir(false); // kutu ucu izler (önbellekteki denetim kutularıyla kırpılır); altı ayrıca denetlenir
    kapiSon = { x: e.clientX, y: e.clientY };
    const n = performance.now();
    if (n - kapiT >= 50) { clearTimeout(kapiBekle); kapiBekle = 0; kapiBak(); }
    else if (!kapiBekle) kapiBekle = setTimeout(() => { kapiBekle = 0; kapiBak(); }, 55);
  }
  let aktar = null; // kapıya düşen ama kaleme ait olmayan / denetime gelen dokunuş: bırakılınca alttaki öğeye tık olarak aktarılır
  function kapiBas(e) {
    if (e.pointerType === 'pen') { kalemBas(e, true); return; }
    kapiHazir(false);
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    aktar = { id: e.pointerId, el: altindaki(e.clientX, e.clientY), x: e.clientX, y: e.clientY, t: Date.now() };
  }
  function aktarBit(e) {
    const a = aktar; if (!a || e.pointerId !== a.id) return;
    aktar = null;
    if (Date.now() - a.t > 700 || Math.hypot(e.clientX - a.x, e.clientY - a.y) > 10 || !a.el || !a.el.isConnected) return;
    tikla(a.el, e);
  }
  // ---- tık: yumuşak hedefte kalem dokunuşu bizim ürettiğimiz tek tıkla sonuçlanır; çizgiden sonra tarayıcının tıkı yutulur
  let yut = null;
  function tikYut(e, ms) { yut = { t: performance.now() + (ms || 400), x: e ? e.clientX : 0, y: e ? e.clientY : 0, yer: !!e }; }
  function tikla(el, e) {
    tikYut(e, 350);
    const o = { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX || 0, screenY: e.screenY || 0, button: 0 };
    setTimeout(() => {
      if (!el.isConnected) return;
      try { const f = el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'); if (f && f.focus) f.focus({ preventScroll: true }); } catch (x) { /* yok */ }
      let ev; try { ev = new PointerEvent('click', Object.assign({ pointerId: e.pointerId || 0, pointerType: e.pointerType || 'pen', isPrimary: true }, o)); } catch (x) { ev = new MouseEvent('click', o); }
      el.dispatchEvent(ev);
    }, 0);
  }
  addEventListener('click', (e) => {
    const y = yut; if (!y || !e.isTrusted) return;
    if (performance.now() > y.t) { yut = null; return; }
    if (e.pointerType && e.pointerType !== 'pen') return;
    if (y.yer && Math.hypot(e.clientX - y.x, e.clientY - y.y) > 48) return;
    yut = null; e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  // ---- kalem dokunuşu (kapıda ya da doğrudan sayfada): sessiz oturumu açar, o dokunuş çizginin başıdır
  function kalemBas(e, kapida) {
    if (KL.s && !KL.s.bitti) return;
    const A = XA(), sk = !!A && sikiRol(A.rol); // sk: «kalem tıklamaz» görevi (yalnız çizim / vurgu + çizim)
    if (havaTus(e)) { if (sk) yutOlay(e); return; }
    if (kipli()) { // şerit açık: yüzeyin üstünde kalan öğelere (pencere, balon …) gelen kalem dokunuşu da çizer («kalem tıklamaz» görevinde)
      if (sk && !kapida && !e.erken && hedefRol(e.target, e, A)) { yutOlay(e); yzBas(e); }
      return;
    }
    if (carkCiz()) { // çarkın kırp-çiz kipi: sürüklemeyi çark kırpmaya çevirir, sayfaya çizgi düşmez; kapıya düşen kıpırdamayan dokunuş alttaki öğeye tık olarak geçer
      if (kapida && !sk) aktar = { id: e.pointerId, el: altindaki(e.clientX, e.clientY), x: e.clientX, y: e.clientY, t: Date.now() };
      return;
    }
    const AY = kalemAyar(true);
    if (!AY.oto || !otoUygun()) { // oto kapalı / «parmak gibi» görevi / başka kalem motoru açık
      if (kapida) { kapiHazir(false); if (!sk) aktar = { id: e.pointerId, el: altindaki(e.clientX, e.clientY), x: e.clientX, y: e.clientY, t: Date.now() }; }
      return;
    }
    const hedef = kapida ? altindaki(e.clientX, e.clientY) : e.target;
    const tur = hedefRol(hedef, e, A);
    if (!tur) { if (kapida) { kapiHazir(false); aktar = { id: e.pointerId, el: hedef, x: e.clientX, y: e.clientY, t: Date.now() }; } return; }
    if (menuAcik()) return; // açık menü: bu dokunuş yalnız onu kapatır
    otoAc(true);
    if (sk) yutOlay(e); else if (e.preventDefault) e.preventDefault();
    const yz = yuzeyKur();
    try { yz.setPointerCapture(e.pointerId); } catch (x) { /* yapay olay / kalkmış kalem */ }
    H.classList.add('abi-ciziyor'); if (KL.sr && !KL.sr.hidden && kalemAyar().mini) { clearTimeout(miniZ); miniZ = 0; KL.sr.classList.add('abi-mini'); }
    clearTimeout(kapiZ); kapiZ = 0;
    if (!KL.acik && !KL.hap) { KL.kip = bekGecerli() ? bekKip.k : tercihKip(); bekKip = null; } // IST-009: sessiz kalem oturumu da SON kullanılan araçla başlar (eskiden kalem/fosfora zorlanıyordu)
    const taban0 = kipVar(KL.kip) ? KL.kip : 'kalem', taban = sk ? metinArac(taban0, e, A) : taban0;
    const s = KL.s = { id: e.pointerId, tip: 'pen', oto: true, ay: AY, taban, t0: Date.now(), uz: 0, bs: 0, bn: 0, yum: tur === 2 ? hedef : null, lx: e.clientX, ly: e.clientY, siki: sk, yut0: !e.erken && xYutMu(e.pointerId) };
    parcaBasla(s, e, penArac(e, taban, AY, true));
  }
  function otoBit(s, e, at) { // at: hareket çekirdekte tanındı → bu dokunuş iz bırakmaz
    if (otoUi) otoUi();
    H.classList.remove('abi-ciziyor');
    if (KL.yz && KL.yz.classList.contains('abi-hazir')) kapiHazir(true, e.clientX, e.clientY); // kapı kalkış noktasında küçük kutu; 1,2 sn havada hareket yoksa iner
    const nokta = s.uz < 12, sure = Date.now() - s.t0, menu = menuAcik();
    if (at) { parcaBit(s, e, true); tikYut(e); }
    else if (nokta && (s.yum || menu)) { // kıpırdamayan dokunuş, yumuşak hedefte / menü açıldıysa: mürekkep yok; kısa ise tık
      const cizdi = s.arac === s.taban;
      parcaBit(s, e, true);
      if (s.yum && !menu && cizdi && sure < 650 && s.yum.isConnected) tikla(s.yum, e);
    } else {
      parcaBit(s, e, false);
      if (!nokta || s.siki) tikYut(e); // «kalem tıklamaz» görevinde kıpırdamayan nokta dokunuşunun tıkı da yutulur
    }
    otoSay();
  }
  const OTO_MS = 6000;
  let otoZ = 0, otoZ2 = 0;
  const bildir = () => d.dispatchEvent(new CustomEvent('abkalem', { detail: { acik: KL.acik, kip: KL.kip, oto: KL.oto, hap: KL.hap } }));
  function otoTemizle() { clearTimeout(otoZ); clearTimeout(otoZ2); otoZ = otoZ2 = 0; if (KL.sr) KL.sr.classList.remove('abi-sol'); }
  function otoAc(gec) {
    otoTemizle();
    if (KL.acik || KL.hap) return;
    KL.hap = true; KL.oto = true;
    // N7: hap / şerit kurulumu (DOM + yerleşim) ilk ıslak mürekkep karesinden SONRA — kalem değer değmez çizer
    const ui = () => {
      otoUi = null;
      if (!KL.hap) return;
      H.classList.add('abi-oto');
      seritKur(); hapYaz(); KL.sr.hidden = false; hapYerle(); dugYaz();
      if (oku('ab:kalem-ipucu') !== '1') { yaz('ab:kalem-ipucu', '1'); ipucu((XA() || {})['tus.hava'] === 'arac:silgi' ? 'Kalem doğrudan yazar. Kalem tuşu: havada bir kez bas → silgi, bir daha bas → önceki araç. Ayarlar: şeritteki «⋯».' : 'Kalem doğrudan yazar. Ayarlar: şeritteki «⋯».'); }
      bildir();
    };
    // gec: çizgi sürerken kurulmaz (tablette kurulum bir uzun kare = görünür takılma); kalem kalkınca (otoBit) ya da çizgi yoksa kısa süre sonra
    if (gec) { otoUi = ui; const bak = () => { if (otoUi !== ui) return; if (KL.s && !KL.s.bitti) { setTimeout(bak, 400); return; } ui(); }; setTimeout(bak, 700); } else ui();
  }
  let otoUi = null; // bekleyen hap kurulumu (kalem kalkınca beklemeden kurulur)
  function otoSay() { if (!KL.hap) return; otoTemizle(); otoZ = setTimeout(otoSol, OTO_MS); }
  function otoSol() {
    otoZ = 0; if (!KL.hap) return;
    const sr = KL.sr;
    if (KL.s || (sr && (sr.matches(':hover') || sr.querySelector(':focus-visible'))) || menuAcik()) { otoZ = setTimeout(otoSol, 1500); return; }
    if (azHareket() || !sr || kalemAyar().yer === 'sabit') { otoBitir(); return; }
    sr.classList.add('abi-sol'); otoZ2 = setTimeout(otoBitir, 560);
  }
  function otoBitir() { // hap soldu: oturum kapanır, çizimler yerinde durur
    otoZ2 = 0; if (!KL.hap) return;
    KL.hap = false; KL.oto = false; H.classList.remove('abi-oto');
    if (KL.sr) { KL.sr.classList.remove('abi-sol'); if (kalemAyar().yer === 'sabit') seritYaz(); else KL.sr.hidden = true; }
    dugYaz(); bildir();
  }
  function otoSabitle() { // hap → tam şerit; oturum kalem-yalnız sürer (solmaz). «parmak da çizsin» açıksa kipli açılış (parmak da çizer)
    if (!KL.hap) return;
    if (kalemAyar(true).parmak) { ac(KL.kip === 'fosfor' ? 'fosfor' : 'kalem'); return; }
    otoTemizle(); KL.hap = false; KL.acik = true; KL.oto = true;
    if (!kipVar(KL.kip)) KL.kip = tercihKip();
    seritYaz(); KL.sr.hidden = false; yuzeyKur().dataset.k = KL.kip; seritDurum(); dugYaz(); bildir();
  }
  function penGoruldu() {
    if (KL.stylus) return;
    KL.stylus = true; if (oku('ab:kalem-gordu') !== '1') yaz('ab:kalem-gordu', '1');
    dokunmaKoru(); parmakGezAyarla();
  }
  addEventListener('resize', () => { if (kipli()) parmakGezAyarla(); }, { passive: true });
  // dokunma olayları (kalem, dokunma hattından geliyorsa): etkin kalem çizgisi sürerken tarayıcının sayfayı çekmesi önlenir
  let korumaVar = false;
  function dokunmaKoru() {
    if (korumaVar) return;
    let dok = false; try { dok = 'ontouchstart' in window || navigator.maxTouchPoints > 0; } catch (x) { /* yok */ }
    if (!dok) return;
    korumaVar = true;
    addEventListener('touchstart', dokunKarar, { capture: true, passive: false });
    addEventListener('touchmove', dokunKarar, { capture: true, passive: false });
  }
  // N7: kalem dokunuşunda tarayıcının gezdirmesi / büyüteci / seçimi önlenir; parmak dokunuşuna dokunulmaz.
  //   · Chrome / Samsung Internet: pointerdown (pen) dokunma olayından önce gelir → süren kalem çizgisi (KL.s) yeter.
  //   · Safari (iPadOS): Touch.touchType === 'stylus' — pointerdown'dan önce de gelse kalemin çizeceği yer burada anlaşılır.
  function dokunKarar(e) {
    if (!e.cancelable) return false;
    const s = KL.s;
    if (s && !s.bitti && !s.gez && (s.oto || s.tip === 'pen')) { e.preventDefault(); return true; }
    if (e.type !== 'touchstart') return false;
    const T = e.changedTouches; if (!T) return false;
    for (let i = 0; i < T.length; i++) {
      const t = T[i]; if (!t || t.touchType !== 'stylus') continue;
      if (stylusCizer(t)) { e.preventDefault(); return true; }
    }
    return false;
  }
  function stylusCizer(t) {
    const el = t.target && t.target.nodeType === 1 ? t.target : null;
    if (KL.yz && el === KL.yz) return true; // kipli yüzey ya da kapı: kalem çizer
    const A = XA(), sk = !!A && sikiRol(A.rol);
    if (kipli()) return sk && hedefRol(el, { clientX: t.clientX, clientY: t.clientY }, A) > 0; // şerit açıkken yüzeyin üstündeki öğe: «kalem tıklamaz» görevinde yine çizilir
    if (!kalemAyar().oto || !otoUygun() || menuAcik() || (!sk && kendi(el))) return false;
    return hedefRol(el, { clientX: t.clientX, clientY: t.clientY }, A) > 0;
  }
  const kalemOlasi = () => {
    try {
      if (oku('ab:kalem-gordu') === '1') return true;
      const mt = navigator.maxTouchPoints || 0;
      if (mt > 1 && /Mac|iPad/.test(navigator.platform || '')) return true;
      return mt > 0 && Math.min(screen.width, screen.height) >= 600;
    } catch (x) { return false; }
  };

  // ---- parmak izleme: ikinci parmak (silgi) + kalem oturumunda iki parmakla çift dokunuş (geri al)
  function parmakBas(e) {
    const n = performance.now();
    PARMAK.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: n, w: Math.max(e.width || 0, e.height || 0) });
    if (PARMAK.size === 1) ikili = { t: n, n: 1, ok: true };
    else if (PARMAK.size === 2 && ikili && ikili.n === 1 && n - ikili.t < 200) ikili.n = 2;
    else if (ikili) ikili.ok = false;
  }
  function parmakTasi(e) {
    const p = PARMAK.get(e.pointerId); if (!p) return;
    p.x = e.clientX; p.y = e.clientY;
    if (ikili && Math.hypot(p.x - p.x0, p.y - p.y0) > 16) ikili.ok = false;
  }
  function parmakKalk(e, iptal) {
    if (!PARMAK.delete(e.pointerId)) return;
    const n = performance.now(), c = ikili;
    if (c && iptal) c.ok = false;
    if (PARMAK.size) return;
    ikili = null;
    if (!c || c.n !== 2) return;
    if (!c.ok || n - c.t > 420) { sonIkili = 0; return; }
    if (n - sonIkili < 600) { sonIkili = 0; ciftDokunus(); } else sonIkili = n;
  }
  function ciftDokunus() {
    if (X) return; // çekirdek bağlı: iki parmak hareketlerini o tanır (parmak.ikiCift → motor eylemi); iki tanıyıcı birlikte koşmaz
    if (!(KL.acik || KL.hap) || akademi() || kalemAyar().ciftDokun !== 'gerial') return;
    geriAl(true); if (KL.hap) otoSay();
  }

  // ---- belge düzeyi işaretçi olayları (yakalama evresi): kalem kapısı, çizgi izleme, parmak izleme
  let sonKalemT = 0;
  // çekirdek bu olayı henüz görmediyse önce o işler: X.tani.yuttu / tusBasili dinleyici sırasından bağımsız günceldir
  const xIsle = (e) => { if (X) { try { X.tani.isle(e); } catch (x) { /* yok */ } } };
  addEventListener('pointerdown', (e) => {
    xIsle(e); const gec = !!tusGecZ; tusGec(false); // gec: bu basış inerken açık yüzey geçirgendi (tuş az önce havada basılıydı)
    const t = e.pointerType;
    yut = null; // önceki dokunuşun tarayıcı tıkı (varsa) çoktan geldi: yeni dokunuşun tıkı yutulmaz
    if (t === 'touch') { parmakBas(e); return; }
    if (t !== 'pen') return;
    sonKalemT = Date.now(); penGoruldu();
    if (KL.yz && e.target === KL.yz) { // yüzey / kapı kendi işleyicisinde; «kalem tıklamaz» görevinde burada işlenir ve olay sayfaya gitmez
      if (sikiMi()) { yzBas(e); e.stopPropagation(); }
      return;
    }
    // Yüzey geçirgenken inen kalem: isabet alttaki sayfa öğesine düştü, oysa yüzey oradaydı → çizgi burada başlar (görev ne olursa olsun), sayfaya tık gitmez.
    // Yüzeyin ÜSTÜNDEKİ öğeler (şerit, menü, pencere) kendi dokunuşunu alır: sınıf kalktığı için elementFromPoint onları verir.
    if (gec && kipli() && !e.erken && !havaTus(e) && KL.yz && !(KL.s && !KL.s.bitti)) {
      let ust = null; try { ust = d.elementFromPoint(e.clientX, e.clientY); } catch (x) { ust = null; }
      if (ust === KL.yz) { yutOlay(e); yzBas(e); return; }
    }
    kalemBas(e, false);
  }, true);
  // N7: pointerrawupdate (Chrome, güvenli köken) kalem noktalarını kare beklemeden verir; geldiyse aynı dokunuşun pointermove'u atlanır
  const RAW = 'onpointerrawupdate' in window;
  // HIZ (11 Ara): ham olay dinleyicisi yalnız bir işaretçi basılıyken takılı (yoksa tarayıcı her fare kıpırtısını kare beklemeden ana iş parçacığına yollar)
  if (RAW) {
    const hamF = (e) => { const s = KL.s; if (s && e.pointerId === s.id && !s.gez) { s.raw = true; yzTasi(e); } };
    const hamO = { capture: true, passive: true }; let hamAcik = false;
    const hamAc = () => { if (!hamAcik) { hamAcik = true; addEventListener('pointerrawupdate', hamF, hamO); } };
    const hamKapat = () => setTimeout(() => { if (hamAcik && !KL.s) { hamAcik = false; removeEventListener('pointerrawupdate', hamF, hamO); } }, 0);
    addEventListener('pointerdown', hamAc, hamO); addEventListener('pointerup', hamKapat, hamO); addEventListener('pointercancel', hamKapat, hamO);
  }
  addEventListener('pointermove', (e) => {
    xIsle(e);
    const s = KL.s;
    if (s && e.pointerId === s.id) { if (!s.raw || s.gez) yzTasi(e); return; }
    const t = e.pointerType;
    if (t === 'pen') { sonKalemT = Date.now(); penHavada(e); }
    else if (t === 'touch') { if (PARMAK.size) parmakTasi(e); }
    else if (KL.yz && !kipli() && KL.yz.classList.contains('abi-hazir')) kapiHazir(false); // fare: kapı iner
  }, { capture: true, passive: true });
  addEventListener('pointerup', (e) => { xIsle(e); if (e.pointerType === 'touch') parmakKalk(e, false); aktarBit(e); yzBit(e); }, true);
  addEventListener('pointercancel', (e) => {
    xIsle(e);
    if (e.pointerType === 'touch') parmakKalk(e, true);
    if (aktar && aktar.id === e.pointerId) aktar = null;
    // tarayıcı kalem dokunuşunu gezinmeye çevirdi (kalem için dokunma olayı yok): kipli yüzeyde tarayıcı gezinmesi bir daha denenmez
    const s = KL.s;
    if (e.pointerType === 'pen' && s && s.id === e.pointerId && s.gezli && Date.now() - s.t0 < 600 && !taYok) { taYok = true; yaz('ab:kalem-ta', '0'); parmakGezAyarla(); }
    yzIptal(e);
  }, true);
  d.addEventListener('pointerout', (e) => { if (e.pointerType === 'pen' && !e.relatedTarget && !KL.s) kapiHazir(false); }, true);
  // sayfa gezinince kapının altı değişir: iner (kalem yeniden gezinince taze kutularla kurulur)
  addEventListener('scroll', () => { engelM = null; if (!KL.s && KL.yz && !kipli() && KL.yz.classList.contains('abi-hazir')) kapiHazir(false); }, { capture: true, passive: true });
  // kalemden gelen bağlam menüsü (yan tuş / uzun basış) her zaman önlenir (§4.2; yazı alanında da — kalem tuşu silgidir)
  addEventListener('contextmenu', (e) => {
    const kalem = e.pointerType ? e.pointerType === 'pen' : Date.now() - sonKalemT < 1200;
    if (!kalem) return;
    if (!KL.acik && !KL.hap && !(KL.s && !KL.s.bitti) && rolAl() === 'fare') return; // «parmak gibi» görevi: kalem fare gibidir, sağ tık / uzun basış menüsü serbest (şerit açıkken değil)
    e.preventDefault();
  }, true);

  // ---- erken kuyruk: motor yüklenmeden önce gelen kalem dokunuşu (ara-balon.js / menu.js doldurur) oynatılır
  const sahte = (o, tip) => {
    const b = typeof o.tus === 'number' ? o.tus : (o.tus ? 2 : 1);
    return { erken: true, pointerId: o.pid, pointerType: 'pen', clientX: +o.x, clientY: +o.y, pressure: +o.basinc || 0, buttons: tip === 'bit' ? 0 : (b || 1), button: tip === 'bas' ? (b & 32 ? 5 : b & 2 ? 2 : 0) : -1, timeStamp: +o.t || 0, target: null };
  };
  function erkenOynat() {
    if (uyg()) return; // uygulamada kuyruğun sahibi uygulamanın kalemidir (oto.ts erkenAl): devralınmaz
    let Q = null;
    try { Q = window.__abKalemErken; window.__abKalemErken = { length: 0, push() { return 0; }, devralindi: true }; } catch (x) { return; }
    if (!Q || !Q.length) return;
    let L; try { L = Array.from(Q); } catch (x) { return; }
    if (!kalemAyar(true).oto || !otoUygun()) return;
    const D = []; let c = null; // dokunuşlara böl: 'bas' işareti, işaretçi değişimi ya da bitmiş dokunuştan sonra yeni dokunuş
    for (const o of L) {
      if (!o || !isFinite(o.x) || !isFinite(o.y)) continue;
      const tip = o.tip || (c && c.pid === o.pid && !c.bitti ? 'tasi' : 'bas');
      if (tip === 'bas' || !c || c.pid !== o.pid || c.bitti) { if (tip === 'bit' || tip === 'iptal') continue; c = { pid: o.pid, L: [], bitti: false, iptal: false }; D.push(c); }
      if (tip === 'iptal') { c.bitti = c.iptal = true; continue; }
      c.L.push(o); if (tip === 'bit' || o.son) c.bitti = true;
    }
    D.forEach((k, i) => {
      if (k.iptal || !k.L.length || (KL.s && !KL.s.bitti)) return;
      const ilk = k.L[0], e0 = sahte(ilk, 'bas'); e0.target = altindaki(ilk.x, ilk.y);
      penGoruldu(); kalemBas(e0, false);
      const s = KL.s; if (!s || s.id !== ilk.pid) return;
      for (const o of k.L.slice(1)) yzTasi(sahte(o, 'tasi'));
      const son = sahte(k.L[k.L.length - 1], 'bit');
      if (k.bitti || i < D.length - 1) { yzBit(son); return; }
      // dokunuş sürüyor olabilir: canlı olaylar pencere işleyicisinden gelir; hiç gelmezse (kalem çoktan kalktı) çizgi kısa süre sonra bitirilir
      s.erkenZ = setTimeout(() => { s.erkenZ = 0; if (KL.s === s) yzBit(son); }, 700);
    });
  }

  // ---------- şerit + araç düğmesi ----------
  const S = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const KS = { // Akademi uygulamasıyla ORTAK simge yolları (yolhava/apps/atmosfer/src/t9kalem/simge.ts KS ile aynı)
    kalem: 'M4 20l4-1 11-11-3-3L5 16l-1 4z M14 6l3 3', fosforlu: 'M14.5 4.5l5 5-7.5 7.5h-5v-5z M7 12l5 5 M7 17l-3.5 3.5h5', silgi: 'M15.5 4.5l4 4-10 10H5.5l-2-2z M8.5 10.5l5 5 M11 18.5h9',
    geri: 'M9 14L4 9l5-5 M4 9h10.5a5.5 5.5 0 0 1 0 11H11', daha: 'M5.5 12h.01 M12 12h.01 M18.5 12h.01', gizle: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M4 4l16 16',
    goster: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', temizle: 'M5 7h14 M10 7V5h4v2 M7 7l1 13h8l1-13', kapat: 'M6.5 6.5l11 11 M17.5 6.5l-11 11',
    renk: 'M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.1-1.6-1.1-2.7 0-.9.7-1.6 1.6-1.6H17a3.5 3.5 0 0 0 3.5-3.5c0-4.2-3.8-7.5-8.5-7.5z', boy: 'M4 6.5h16 M4 12h16 M4 17.5h16',
    ayar: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M12 2.5v3 M12 18.5v3 M4.6 4.6l2.1 2.1 M17.3 17.3l2.1 2.1 M2.5 12h3 M18.5 12h3 M4.6 19.4l2.1-2.1 M17.3 6.7l2.1-2.1',
    vurgu: 'M4 20h16 M7.5 16l4.5-11 4.5 11 M9.2 12h5.6', not: 'M5 4.5h14v9.5l-5.5 5.5H5z M19 14h-5.5v5.5', beyaz: 'M6.5 3.5h8l4 4v13h-12z M14.5 3.5v4h4 M12 11v6 M9 14h6',
    kirp: 'M6.5 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M6.5 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M8.6 8.9L20 17.5 M8.6 15.1L20 6.5', notlarim: 'M6 4h12v16.5l-6-4-6 4z M9 9h6 M9 12.5h4',
    duzenle: 'M4 7h9 M17 7h3 M4 12h3 M11 12h9 M4 17h11 M19 17h1 M15 5v4 M9 10v4 M17 15v4',
    // yalnız sayfalarda olan öğeler (aynı çizgi üslubu)
    sekil: 'M4 4h8v8H4z M16.5 12.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', metin: 'M5 6h14 M12 6v13 M9 19h6',
    sec: 'M8 18.5C4.9 17.4 3 15 3 12.4 3 8.3 7 5 12 5s9 3.3 9 7.4-4 7.4-9 7.4c-1 0-2-.1-2.9-.4 M8 18.5c0 1.6-1 2.7-2.6 2.7',
    bolge: 'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5 M12 9v6 M9 12h6', gecirgen: 'M6 3.5l12.5 7-5.6 1.6-2.3 5.6z M13 12.5l4.5 5',
    yinele: 'M15 14l5-5-5-5 M20 9H9.5a5.5 5.5 0 0 0 0 11H13', tahta: 'M3 4.5h18v11.5H3z M8 20.5l4-4.5 4 4.5',
    spot: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M12 2.5v3 M12 18.5v3 M2.5 12h3 M18.5 12h3',
    lazer: 'M3.5 20.5l9-9 M15 9a1.5 1.5 0 1 0 0-.01 M15 3v2.5 M21 9h-2.5 M19.2 4.8l-1.8 1.8 M19.2 13.2l-1.8-1.8',
    uc: 'M4 20l4-1 9-9-3-3-9 9-1 4z M13 5l3 3 M15.5 17.5a3 3 0 0 1 3 3 M18 14a6 6 0 0 1 3 4.5',
    katman: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5', senaryo: 'M4 7h9 M17 7h3 M4 12h3 M11 12h9 M4 17h11 M19 17h1 M15 5v4 M9 10v4 M17 15v4',
  };
  const ksSvg = (dd) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dd}"/></svg>`;
  const IK = { kat: ksSvg(KS.katman), beyaz: ksSvg(KS.beyaz), kirp: ksSvg(KS.kirp), kalem: ksSvg(KS.kalem), fosfor: ksSvg(KS.fosforlu), silgi: ksSvg(KS.silgi), geri: ksSvg(KS.geri), daha: ksSvg(KS.daha), x: ksSvg(KS.kapat) };
  const CSS_ = `
.abi-sayfa{position:fixed;left:0;top:0;width:100vw;height:100vh;overflow:visible;pointer-events:none;z-index:2147481000}
.abi-kat{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:2147483000}
.abi-sayfa path,.abi-kat path,.abi-yuzey path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.abi-f{mix-blend-mode:multiply}
html.abi-gizle .abi-sayfa,html.abi-gizle .abi-kat{visibility:hidden}
html.abi-gizle:not(.abv-gz-c) g.abi-o[data-e],html.abi-gizle .abi-sayfa defs rect,html.abi-gizle .abi-kat defs rect{visibility:visible}
g.abi-kgiz{display:none}
.abi-yuzey{position:fixed;inset:0;z-index:2147482004;touch-action:pinch-zoom;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.abi-yuzey[data-k=silgi],.abi-yuzey[data-s=silgi]{cursor:cell}
html.abi-gecir .abi-yuzey{pointer-events:none!important}
.abi-yuzey svg,.abi-kapi svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.abi-yuzey[data-p=gez]{touch-action:pan-x pan-y pinch-zoom}
.abi-islak{position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;contain:strict}
.abi-kapi{position:fixed;inset:0;z-index:2147481990;pointer-events:none;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.abi-kapi path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.abi-kapi.abi-hazir{pointer-events:auto;cursor:crosshair;right:auto;bottom:auto;left:var(--kx,0);top:var(--ky,0);width:var(--kw,96px);height:var(--kh,96px)}
html.abi-ciziyor .abi-kapi{inset:0;width:auto;height:auto}
html.abi-tusgec .abi-yuzey{pointer-events:none}

.abi-dug{position:fixed;left:0;top:0;z-index:2147481998;width:40px;height:40px;border-radius:50%;border:1px solid rgba(15,23,42,.16);margin:0;padding:0;display:grid;place-items:center;background:rgba(255,255,255,.95);color:#1d5fd6;box-shadow:0 3px 12px rgba(15,42,92,.2);cursor:pointer;opacity:.88;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.abi-dug:hover,.abi-dug:focus-visible{opacity:1}.abi-dug:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.abi-dug[aria-pressed=true]{background:#1d5fd6;color:#fff;opacity:1}
.abi-dug svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.abi-serit{position:fixed;z-index:2147482006;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;align-items:center;gap:2px;max-width:calc(100vw - 12px);padding:4px 6px;border:1px solid rgba(15,23,42,.14);border-radius:999px;background:rgba(250,251,253,.95);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(15,23,42,.2);color:#111827;font:14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif}
.abi-serit[hidden]{display:none}
.abi-serit{overflow-x:auto;overflow-y:hidden;scrollbar-width:none}.abi-serit::-webkit-scrollbar{display:none}
html[data-ab-kalem=uygulama] .abb-kdug{translate:none!important}
.abi-serit.abi-hap{padding:3px 4px;gap:0;box-shadow:0 6px 18px rgba(15,23,42,.16)}
.abi-serit.abi-sol{opacity:0;transition:opacity .5s ease}
.abi-serit{transform-origin:50% 100%;transition:scale .16s ease,opacity .16s ease}
.abi-serit.abi-mini{scale:var(--abi-mini,.48);opacity:.55}
.abi-serit .abi-rk{width:30px}
.abi-serit .abi-tut{width:20px;cursor:grab;touch-action:none;color:#64748b;font-size:15px}
.abi-serit .abi-katd{position:relative}
.abi-serit .abi-kn{position:absolute;right:3px;bottom:2px;font:700 9px system-ui,sans-serif;line-height:1}
.abi-serit .abi-rk i{width:14px;height:14px}
.abi-serit .abi-rk[aria-pressed=true] i{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--r)}
@media (prefers-reduced-motion:reduce){.abi-serit.abi-sol{transition:none}}
.abi-serit button{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0;padding:0;border:1px solid transparent;border-radius:999px;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.abi-serit button:hover{border-color:rgba(15,23,42,.18)}
.abi-serit button:focus-visible{outline:3px solid #f59e0b;outline-offset:1px}
.abi-serit button[aria-pressed=true]{border-color:currentColor;background:rgba(17,24,39,.08)}
.abi-serit i{display:block;width:18px;height:18px;border-radius:50%;background:var(--r);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.abi-serit svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.abi-serit .abi-ay{flex:none;width:1px;height:22px;margin:0 3px;background:rgba(15,23,42,.14)}
@media (max-width:380px){.abi-serit{gap:0;padding:3px 4px}.abi-serit button{width:36px;height:38px}}
.abi-ip{position:fixed;z-index:2147482008;left:50%;bottom:calc(68px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);padding:8px 12px;border-radius:12px;background:rgba(17,24,39,.92);color:#fff;font:14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.abi-ip[hidden]{display:none}
.abi-ip{pointer-events:none}.abi-ip button{pointer-events:auto}
.abi-ip button{margin:0;padding:4px 10px;border:1px solid rgba(255,255,255,.5);border-radius:8px;background:none;color:#fff;font:inherit;cursor:pointer}
.abi-ayar{display:grid;gap:10px;font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
.abi-ayar label{display:flex;gap:10px;align-items:flex-start;cursor:pointer}
.abi-ayar input{width:18px;height:18px;margin:2px 0 0;flex:none}
.abi-ayar small{display:block;color:#5b6472;font-size:13px}
.abi-ayar label.abi-sl{justify-content:space-between;align-items:center;cursor:default}
.abi-ayar select{flex:none;max-width:48%;min-height:36px;padding:4px 8px;border:1px solid rgba(15,23,42,.25);border-radius:8px;background:#fff;color:#111827;font:inherit}
html[data-theme=dark] .abi-ayar small,html[data-tema=koyu] .abi-ayar small{color:#aab4c3}
html[data-theme=dark] .abi-ayar select,html[data-tema=koyu] .abi-ayar select{background:#1f2937;color:#f3f4f6;border-color:rgba(255,255,255,.3)}
.abi-ayar-tum{margin:0 0 4px;padding:0 0 12px;border-bottom:1px solid rgba(15,23,42,.14)}
.abi-ayar-tum button{min-height:40px;padding:6px 14px;border:1px solid rgba(15,23,42,.25);border-radius:10px;background:#1d5fd6;color:#fff;font:inherit;cursor:pointer}
.abi-ayar-tum button[hidden]{display:none}
.abi-ayar input:disabled+span{opacity:.6}
.abi-dug[data-rol]::after,.abi-serit[data-rol]::after{content:"";position:absolute;right:-1px;top:-1px;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#1d5fd6;pointer-events:none}
.abi-dug[data-rol=cizvurgu]::after,.abi-serit[data-rol=cizvurgu]::after{background:#d97706}
.abi-dug[data-rol=fare]::after,.abi-serit[data-rol=fare]::after{background:#6b7280}`;
  let stilVar = false;
  function stil() { if (stilVar) return; stilVar = true; const s = d.createElement('style'); s.id = 'abi-stil'; s.textContent = CSS_; d.head.appendChild(s); }

  let ipZ = 0, ipEl = null;
  function ipucu(metin, dugAd, dugIs) {
    stil();
    if (!ipEl) { ipEl = d.createElement('div'); ipEl.className = 'abi-ip abi-ui'; ipEl.setAttribute('role', 'status'); d.body.appendChild(ipEl); }
    ipEl.textContent = metin; ipEl.hidden = false;
    if (dugAd) { const b = d.createElement('button'); b.type = 'button'; b.textContent = dugAd; b.addEventListener('click', () => { ipEl.hidden = true; dugIs(); }); ipEl.appendChild(b); }
    clearTimeout(ipZ); ipZ = setTimeout(() => { if (ipEl) ipEl.hidden = true; }, dugAd ? 6000 : Math.max(2600, Math.min(9000, String(metin || '').length * 55))); // uzun açıklama okunacak kadar durur
  }

  let dug = null, kdug = null, dugGoz = false;
  function dugKur() {
    if (!acikMi('arac') || GOMULU_KUCUK) return;
    stil();
    if (!dug && !uyg()) { // uygulamada yüzen kalem düğmesi HİÇ kurulmaz (✂ kalem düğmesinin yerini kendisi alır)
      dug = d.createElement('button'); dug.type = 'button'; dug.className = 'abi-dug abi-ui'; dug.innerHTML = IK.kalem;
      dug.setAttribute('aria-label', 'Kalem ve işaret araçları (N)'); dug.title = 'Kalem ve işaret araçları (N)'; dug.setAttribute('aria-pressed', 'false');
      dug.addEventListener('click', (e) => { e.preventDefault(); if (KL.acik) kapat(); else if (akademi() && !disSay()) akademiKalem(); else ac(undefined, e.pointerType === 'pen'); });
      dug.addEventListener('contextmenu', (e) => e.preventDefault());
      d.body.appendChild(dug);
    }
    kdugKur(); dugYerle(); rolYaz();
    if (!dugGoz) {
      dugGoz = true;
      const b = d.querySelector('.ab-balon');
      if (b) new MutationObserver(dugYerle).observe(b, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
      addEventListener('resize', dugYerle, { passive: true });
    }
  }
  // IST-012: üçüncü yüzen düğme ✂ — dokun: sitede bölge kırp → beyaz sayfada YENİ SAYFA (+ Notlarım) · sağ tık / basılı tut: boş beyaz sayfa
  function kdugKur() {
    if (kdug) return;
    kdug = d.createElement('button'); kdug.type = 'button'; kdug.className = 'abi-dug abb-kdug abi-ui'; kdug.innerHTML = IK.kirp;
    kdug.title = 'Kırp → yeni sayfada aç (sağ tık / basılı tut: boş beyaz sayfa)'; kdug.setAttribute('aria-label', 'Ekranı kırp, yeni sayfada aç');
    kdug.addEventListener('click', (e) => { e.preventDefault(); kirpAc(); });
    kdug.addEventListener('contextmenu', (e) => { e.preventDefault(); beyazYukle((B) => (B.yeniSayfa ? B.yeniSayfa() : B.ac())); });
    d.body.appendChild(kdug);
  }
  function kirpAc() { if (KL.acik) kapat(); beyazYukle((B) => (B.kirpYeni ? B.kirpYeni() : B.ac())); }
  function dugYerle() {
    if (!dug && !kdug) return;
    const W = d.documentElement.clientWidth || innerWidth, B = 40, b = d.querySelector('.ab-balon');
    let x = W - B - 16, y = Math.round(innerHeight * 0.74) - B - 12;
    if (b && !b.hidden && b.getClientRects().length) {
      const r = b.getBoundingClientRect();
      x = sinir(r.left + (r.width - B) / 2, 6, W - B - 6);
      y = r.top - B - 10; if (y < 60) y = r.bottom + 10;
    }
    const yy = Math.round(sinir(y, 6, innerHeight - B - 6));
    if (dug) dug.style.transform = `translate3d(${Math.round(x)}px,${yy}px,0)`;
    if (kdug) { // ✂: kalem düğmesinin üstünde; uygulamada kalem düğmesi yok → onun yerine iner (eski uygulama kuralı translate 0 48px ile aynı dikdörtgen)
      let ky = yy - B - 8, kx = x; if (ky < 6) { ky = yy; kx = x - B - 8; }
      if (uyg()) { ky = yy; kx = x; }
      kdug.style.transform = `translate3d(${Math.round(kx)}px,${Math.round(ky)}px,0)`;
    }
  }
  // bayrak değişince (React açılışta, ortak betiklerden SONRA da yazabilir): şerit, hap ve kalem düğmesi kaldırılır, statik kalem temiz kapanır; çizilmiş olanlar yerinde kalır
  function bayrakDegisti() {
    try { if (X && X.bagCoz) { if (uyg()) X.bagCoz(X_BAG, 'statik'); else X.bagla(X_BAG, 'statik'); } } catch (e) { /* eski çekirdek */ }
    if (!uyg()) { dugKur(); dugYerle(); return; }
    try { cizgiIptal(); } catch (e) { /* yok */ }
    try { const A = window.__abOrtak; if (A && A.menuAcik && A.menuAcik()) A.menuKapat(false); } catch (e) { /* yok */ }
    otoTemizle(); if (KL.hap) otoBitir(); if (KL.acik) kapat();
    if (KL.sr) { KL.sr.remove(); KL.sr = null; }
    if (dug) { dug.remove(); dug = null; }
    dugYerle(); bildir();
  }
  try { new MutationObserver(bayrakDegisti).observe(H, { attributes: true, attributeFilter: ['data-ab-kalem'] }); } catch (e) { /* yok */ }
  function dugYaz() { if (dug) dug.setAttribute('aria-pressed', String(KL.acik)); }

  const ad = (k) => ({ tasi: 'Tut-sürükle: şeridi taşı · çift tık: alta geri al', kat: 'Katmanlar: ekle, gizle / göster, hangisine yazılacağını seç', beyaz: 'Beyaz sayfa: soruyu kapatmadan yüzen boş sayfa (kırp, temiz ekran, Notlarıma)', kalem: `Kalem (${KR[KL.renk][1].toLowerCase()}) · yeniden dokun: renk`, fosfor: 'Fosforlu kalem (4)', silgi: 'Silgi (E)', geri: 'Geri al (Ctrl+Z)', daha: 'Diğer', kapat: 'Kapat (Esc)' }[k] || k);
  // 7 Ara: kullanılmayınca şerit çok küçülür; kalem / fare yaklaşınca (dokunmadan, havada) büyür. Dokunmatikte ilk dokunuş büyütür.
  let miniZ = 0, miniR = null, miniRT = 0, miniYut = 0;
  const MINI_O = { cok: 0.34, kucuk: 0.48, orta: 0.66 };
  function miniKur() {
    const s = KL.sr; clearTimeout(miniZ); miniZ = 0; if (!s) return;
    const AY = kalemAyar(); if (!AY.mini || AY.yer === 'sabit') { s.classList.remove('abi-mini'); return; }
    s.style.setProperty('--abi-mini', String(MINI_O[AY.miniOlcek] || 0.48));
    miniZ = setTimeout(() => { miniZ = 0; const q = KL.sr; if (!q || q.hidden) return; if (q.matches(':hover') || q.contains(d.activeElement) || menuAcik()) { miniKur(); return; } q.classList.add('abi-mini'); }, 1800);
  }
  function miniBuyut() { const s = KL.sr; if (!s) return; s.classList.remove('abi-mini'); miniR = null; miniKur(); }
  addEventListener('pointermove', (e) => {
    const s = KL.sr; if (!s || s.hidden || e.buttons || !s.classList.contains('abi-mini')) return;
    const n = performance.now(); if (!miniR || n - miniRT > 400) { miniR = s.getBoundingClientRect(); miniRT = n; }
    const p = e.pointerType === 'pen' ? 90 : 60;
    if (e.clientX > miniR.left - p && e.clientX < miniR.right + p && e.clientY > miniR.top - p && e.clientY < miniR.bottom + p) miniBuyut();
  }, { capture: true, passive: true });
  addEventListener('pointerdown', (e) => { const s = KL.sr; if (s && !s.hidden && s.classList.contains('abi-mini') && s.contains(e.target)) { miniYut = performance.now(); miniBuyut(); } }, true);
  // IST-009: şerit taşıma (⠿ tutamağı) · yer: alt | sabit (hep görünür) | serbest (ab:kalem-serit-yer = {x, y} piksel, bu cihaz)
  function seritKonum() {
    const s = KL.sr; if (!s || s.hidden) return;
    const AY = kalemAyar(), p = okuJ('ab:kalem-serit-yer');
    if (AY.yer !== 'serbest' || !p) { if (s.dataset.serbest) { s.style.left = s.style.top = s.style.bottom = s.style.transform = ''; delete s.dataset.serbest; } return; }
    const w = s.offsetWidth || 300, h = s.offsetHeight || 48, W = H.clientWidth || innerWidth;
    s.style.left = sinir(p.x, 4, Math.max(4, W - w - 4)) + 'px'; s.style.top = sinir(p.y, 4, Math.max(4, innerHeight - h - 4)) + 'px'; s.style.bottom = 'auto'; s.style.transform = 'none'; s.dataset.serbest = '1';
  }
  addEventListener('resize', () => seritKonum(), { passive: true });
  let TS = null;
  function tasiBas(e) {
    const b = e.target.closest && e.target.closest('[data-a=tasi]'); if (!b || !KL.sr) return;
    e.preventDefault(); e.stopPropagation(); const r = KL.sr.getBoundingClientRect();
    TS = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, oy: false };
    try { b.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
  }
  function tasiYur(e) {
    if (!TS || e.pointerId !== TS.id) return; const s = KL.sr;
    if (!TS.oy && Math.hypot(e.clientX - TS.x0, e.clientY - TS.y0) < 4) return; TS.oy = true;
    s.classList.remove('abi-mini'); clearTimeout(miniZ); miniZ = 0;
    s.style.left = sinir(e.clientX - TS.dx, 4, (H.clientWidth || innerWidth) - s.offsetWidth - 4) + 'px'; s.style.top = sinir(e.clientY - TS.dy, 4, innerHeight - s.offsetHeight - 4) + 'px';
    s.style.bottom = 'auto'; s.style.transform = 'none'; s.dataset.serbest = '1';
  }
  function tasiBit(e) {
    if (!TS || e.pointerId !== TS.id) return; const oy = TS.oy; TS = null; if (!oy) return;
    const r = KL.sr.getBoundingClientRect(); yaz('ab:kalem-serit-yer', JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) }));
    if (kalemAyar(true).yer !== 'serbest') ayarKoy({ yer: 'serbest' }); miniKur();
  }
  function seritKur() {
    if (KL.sr || uyg()) return;
    stil();
    const s = d.createElement('div'); s.className = 'abi-serit abi-ui'; s.setAttribute('data-ab-ic', ''); s.setAttribute('role', 'toolbar'); s.setAttribute('aria-label', 'Kalem ve işaret araçları'); // data-ab-ic: kume.js «−» kümelemesine girmez
    d.body.appendChild(s); KL.sr = s;
    s.addEventListener('click', seritTik);
    s.addEventListener('pointerdown', tasiBas, true); s.addEventListener('pointermove', tasiYur); s.addEventListener('pointerup', tasiBit); s.addEventListener('pointercancel', tasiBit);
    s.addEventListener('dblclick', (e) => { if (e.target.closest('[data-a=tasi]')) { yaz('ab:kalem-serit-yer', null); ayarKoy({ yer: 'alt' }); seritYaz(); } });
    s.addEventListener('contextmenu', (e) => e.preventDefault());
    seritYaz(); rolYaz();
  }
  // ---- araç şeridi düzeni: Akademi uygulamasıyla ORTAK anahtar (ab:kalem-serit; çekirdek X.serit). Şerit = yeri 'serit' olanlar, «Diğer» kutusu = 'diger', 'gizli' hiçbir yerde yok.
  // Statik sayfa YALNIZ yapabildiği öğeyi çizer (ogeVar); yapamadığını (metin, bölge, geçirgen, tahta, kara, spot, şekil, kement, yinele …) sessizce atlar.
  const SD_KIM = ['kalem', 'fosforlu', 'vurgu', 'silgi', 'sekil', 'metin', 'not', 'sec', 'renk', 'boy', 'geri', 'yinele', 'bolge', 'gecirgen', 'tahta', 'kara', 'spot', 'gizle', 'temizle', 'beyaz', 'kirp', 'notlarim', 'lazer', 'katman', 'senaryo', 'uc']; // çekirdek yokken gömülü varsayılan (ilk 12 şeritte)
  const KIP_AD = { kalem: 'kalem', fosforlu: 'fosfor', silgi: 'silgi', vurgu: 'vurgu', not: 'not', sekil: 'sekil', metin: 'metin', sec: 'kement' }; // şerit kimliği → kip adı (kipSec)
  const LEG_A = { fosforlu: 'fosfor', katman: 'kat' }; // eski data-a değerleri (sınamalar ve eski kod)
  function duzen() {
    try { if (X && X.serit && typeof X.serit.al === 'function') { const z = X.serit.al(); if (z && Array.isArray(z.sira) && z.yer) return z; } } catch (e) { /* gömülü varsayılan */ }
    const yer = {}; SD_KIM.forEach((k, i) => { yer[k] = i < 12 ? 'serit' : 'diger'; });
    return { v: 1, sira: SD_KIM.slice(), yer };
  }
  function ogeVar(id) { // bu belgede bu öğeyi gerçekten yapabiliyor muyuz
    switch (id) {
      case 'kalem': case 'fosforlu': case 'silgi': return kipVar(KIP_AD[id]);
      case 'vurgu': case 'not': return DIS.has(id);
      case 'renk': case 'boy': case 'geri': case 'gizle': case 'temizle': case 'katman': return !akademi();
      case 'beyaz': case 'kirp': return true;
      case 'notlarim': return !!(window.__abVurgu && typeof window.__abVurgu.panel === 'function');
      case 'senaryo': case 'uc': return !!X;
      case 'sekil': case 'sec': case 'yinele': case 'gecirgen': return !akademi();
      case 'metin': return DIS.has('not');
      case 'bolge': case 'tahta': case 'kara': case 'spot': case 'lazer': return true;
      default: return false;
    }
  }
  const SERIT_KIMLIK = SD_KIM.slice(); // 16 Ara: uygulama şeridinin bütün öğeleri sayfalarda da (İ: «bu araç yalnız uygulamada» kalmadı)
  function ogeAd(id) {
    const dk = DIS.get(id);
    if (dk && dk.ad) return dk.ad;
    return { kalem: ad('kalem'), fosforlu: ad('fosfor'), silgi: ad('silgi'), renk: 'Kalem rengi (dokun: sıradaki)', boy: 'Çizgi kalınlığı: ' + (KAL_AD[kalemAyar().kalinlik] || 'Orta') + ' (dokun: sıradaki)', geri: ad('geri'),
      gizle: gizliMi() ? 'Çizimleri göster' + (gizliSay() ? ` (${gizliSay()})` : '') : 'Çizimleri gizle', temizle: 'Bu görünümdeki çizimleri temizle', beyaz: ad('beyaz'), kirp: 'Kırp → yeni sayfada aç', notlarim: 'Notlarım', katman: ad('kat'), senaryo: 'Kalemin görevi ve senaryo',
      sekil: 'Şekil: çiz, düz çizgi · dikdörtgen · elips olur', metin: 'Yazı: yazının gideceği yere dokun', sec: kementX() ? 'Kement: dokun ya da çevresini çiz, seç' : 'Kement: çevresini çiz, içindekiler silinsin', yinele: 'Yinele',
      bolge: 'Bölge seç → yeni sayfada aç', gecirgen: H.classList.contains('abi-gecir') ? 'Kaleme dön' : 'Sayfayı kullan (kalem beklesin)', tahta: 'Tahta: boş sayfa aç', kara: 'Kara tahta: boş sayfa aç',
      spot: 'Spot ışığı (Esc: kapat)', lazer: 'Lazer işaretçi (Esc: kapat)', uc: 'Kalem ucu hareketleri' }[id] || id;
  }
  const ogeIk = (id) => (id === 'gizle' && H.classList.contains('abi-gizle') ? ksSvg(KS.goster) : id === 'kara' ? ksSvg(KS.tahta) : id === 'renk' ? `<i style="--r:${KR[KL.renk][0]}"></i>` : ksSvg(KS[id] || KS.kalem));
  function ogeHtml(id) {
    const t = esc(ogeAd(id)), a = LEG_A[id] || id, kip = KIP_AD[id];
    if (id === 'renk' && !akademi() && kalemAyar().renkSerit) return KR.map((r, i) => `<button type="button" class="abi-rk" data-a="renk" data-oge="renk" data-r="${i}" aria-pressed="false" title="${r[1]} kalem" aria-label="${r[1]} kalem"><i style="--r:${r[0]}"></i></button>`).join('');
    if (id === 'renk') return `<button type="button" class="abi-rkd" data-a="renkdon" data-oge="renk" title="${t}" aria-label="${t}"><i style="--r:${KR[KL.renk][0]}"></i></button>`;
    if (id === 'katman') return `<button type="button" class="abi-katd" data-a="kat" data-oge="katman" title="${t}" aria-label="${t}">${IK.kat}<b class="abi-kn">${katNo()}</b></button>`;
    const ik = DIS.has(id) && !KS[id] ? (DIS.get(id).ik || '') : ogeIk(id);
    return `<button type="button" data-a="${a}" data-oge="${id}"${kip ? ` data-kip="${kip}" aria-pressed="false"` : id === 'gizle' || id === 'gecirgen' ? ` aria-pressed="${H.classList.contains(id === 'gizle' ? 'abi-gizle' : 'abi-gecir')}"` : ''} title="${t}" aria-label="${t}">${ik}</button>`;
  }
  function seritYaz() {
    const s = KL.sr; if (!s) return;
    s.classList.remove('abi-hap', 'abi-sol'); s.style.bottom = s.style.left = s.style.transform = '';
    const D = duzen(), L = [];
    L.push('<button type="button" class="abi-tut" data-a="tasi">⠿</button>');
    D.sira.forEach((id) => { if (D.yer[id] === 'serit' && SERIT_KIMLIK.indexOf(id) >= 0 && ogeVar(id)) L.push(ogeHtml(id)); });
    const dis = [...DIS.values()].filter((k) => !k.ic && SERIT_KIMLIK.indexOf(k.id) < 0).sort((p, q) => (p.sira || 50) - (q.sira || 50)); // katalogda olmayan dış kipler: eskisi gibi sonda
    if (dis.length) { L.push('<span class="abi-ay" aria-hidden="true"></span>'); dis.forEach((k) => L.push(`<button type="button" data-a="${k.id}" data-dis="1" data-kip="${k.id}" aria-pressed="false">${k.ik || ''}</button>`)); }
    L.push('<span class="abi-ay" aria-hidden="true"></span>', `<button type="button" data-a="daha" aria-haspopup="menu">${IK.daha}</button>`, `<button type="button" data-a="kapat">${IK.x}</button>`);
    s.innerHTML = L.join('');
    s.querySelectorAll('button[data-a]:not(.abi-rk):not([data-oge])').forEach((b) => { const k = b.dataset.a, dk = DIS.get(k), t = dk ? dk.ad : ad(k); b.title = t; b.setAttribute('aria-label', t); });
    seritDurum(); miniKur(); seritKonum();
  }
  // düzen değişti (bu sayfadan, uygulamadan, başka sekmeden): açık menü kapanır, şerit yeniden kurulur; etkin araç (KL.kip) korunur
  function seritYenile() {
    try { const A = window.__abOrtak; if (A && A.menuAcik && A.menuAcik()) A.menuKapat(false); } catch (e) { /* yok */ }
    if (KL.sr && !KL.sr.hidden) { if (KL.hap) hapYaz(); else seritYaz(); }
  }
  d.addEventListener('abkalemx', (e) => { const k = e.detail && e.detail.k; if (k === 'serit' || k === '*') seritYenile(); });
  // hap: kalemle sessizce açılan oturumun küçük şeridi — etkin araç (dokun: tam şerit) + geri al
  function hapYaz() {
    const s = KL.sr; if (!s) return;
    { const AY = kalemAyar(); if ((AY.mini || AY.yer !== 'alt') && !akademi()) { seritYaz(); return; } } // 7 Ara: kalemle açılınca da renk · silgi · fosfor · vurgu · not hep ekranda (küçük; kalem yaklaşınca büyür)
    s.classList.add('abi-hap'); s.classList.remove('abi-sol');
    const fos = KL.kip === 'fosfor';
    s.innerHTML = `<button type="button" data-a="genis" aria-label="Kalem araçlarını aç" title="Kalem araçlarını aç">${fos ? IK.fosfor : `<i style="--r:${KR[KL.renk][0]}"></i>`}</button><button type="button" data-a="geri" aria-label="Geri al" title="Geri al">${IK.geri}</button>`;
  }
  // hap hiçbir denetimi örtmez: alt orta → alt sol, gerekirse 54 px'lik basamaklarla yukarı; sayfa gezinince yeniden bakılır
  function hapOrtuyor(L, T, w, h) {
    for (const y of [T + 5, T + h / 2, T + h - 5]) for (let x = L + 4; x <= L + w - 4; x += 12) {
      const el = altindaki(x, y); if (el && el !== d.body && el !== H && hedefTur(el) === 0) return true;
    }
    const g = dug && dug.getBoundingClientRect();
    return !!(g && g.width && g.left < L + w && g.right > L && g.top < T + h && g.bottom > T);
  }
  function hapYerle() {
    const s = KL.sr; if (!s || !KL.hap || s.hidden) return;
    if (kalemAyar().yer !== 'alt') { seritKonum(); return; }
    const W = H.clientWidth || innerWidth, Y = innerHeight, w = s.offsetWidth, h = s.offsetHeight;
    const xs = [Math.round((W - w) / 2), 12];
    for (let i = 0; i <= 7; i++) for (const x of xs) {
      const alt = 14 + i * 54;
      if (Y - alt - h < 60) break;
      if (!hapOrtuyor(x, Y - alt - h, w, h)) { s.style.left = x + 'px'; s.style.transform = 'none'; s.style.bottom = `calc(${alt}px + env(safe-area-inset-bottom,0px))`; return; }
    }
    s.style.left = ''; s.style.transform = ''; s.style.bottom = ''; // boş yer yok: olağan yer
  }
  let hapZ = 0;
  const hapPlan = () => { if (KL.hap && !hapZ) hapZ = setTimeout(() => { hapZ = 0; hapYerle(); }, 180); };
  addEventListener('scroll', hapPlan, { capture: true, passive: true });
  addEventListener('resize', hapPlan, { passive: true });
  function seritDurum() {
    const s = KL.sr; if (!s || s.classList.contains('abi-hap')) return;
    const etkin = KL.acik || KL.hap;
    s.querySelectorAll('button[data-kip]').forEach((b) => b.setAttribute('aria-pressed', String(etkin && b.dataset.kip === KL.kip)));
    s.querySelectorAll('.abi-rk').forEach((b) => b.setAttribute('aria-pressed', String(etkin && KL.kip === 'kalem' && +b.dataset.r === KL.renk)));
    const kn = s.querySelector('.abi-kn'); if (kn) kn.textContent = String(katNo());
    const rd = s.querySelector('.abi-rkd i'); if (rd) rd.style.setProperty('--r', KR[KL.renk][0]);
    const kb = s.querySelector('[data-oge=kalem]'); if (kb && !akademi()) { kb.title = ad('kalem'); kb.setAttribute('aria-label', ad('kalem')); }
    const gb = s.querySelector('[data-oge=gizle]'); if (gb) { const g = H.classList.contains('abi-gizle'); gb.setAttribute('aria-pressed', String(g)); gb.title = ogeAd('gizle'); gb.setAttribute('aria-label', gb.title); gb.innerHTML = ogeIk('gizle'); }
    const bb = s.querySelector('[data-oge=boy]'); if (bb) { bb.title = ogeAd('boy'); bb.setAttribute('aria-label', bb.title); }
    const cb = s.querySelector('[data-oge=gecirgen]'); if (cb) { cb.setAttribute('aria-pressed', String(H.classList.contains('abi-gecir'))); cb.title = ogeAd('gecirgen'); cb.setAttribute('aria-label', cb.title); }
  }
  function gizleDegis() { gizliYap(!gizliMi()); }
  // bir şerit öğesinin işi (şeritten ya da «Diğer» kutusundan); tik: şeritten dokunuş (kalem düğmesine yeniden dokunmak rengi değiştirir)
  function ogeIs(id, btn, klavye, tik) {
    switch (id) {
      case 'kalem':
        if (akademi()) { kapat(); akademiKalem(); return; }
        if (tik && KL.kip === 'kalem') { KL.renk = (KL.renk + 1) % KR.length; yaz('ab:krenk', String(KL.renk)); }
        kipSec('kalem'); return;
      case 'fosforlu': case 'silgi': case 'vurgu': case 'not': kipSec(KIP_AD[id]); return;
      case 'renk':
        if (btn && btn.dataset.r != null && btn.dataset.r !== '') { KL.renk = sinir(+btn.dataset.r || 0, 0, KR.length - 1); } else KL.renk = (KL.renk + 1) % KR.length;
        yaz('ab:krenk', String(KL.renk)); if (KL.kip === 'kalem' && KL.acik) seritDurum(); kipSec('kalem'); seritDurum(); return;
      case 'boy': motorEylem('kalinDongu'); seritDurum(); return;
      case 'geri': geriAl(); if (KL.hap) otoSay(); return;
      case 'gizle': gizleDegis(); return;
      case 'temizle': temizle(); return;
      case 'beyaz': beyazAc(); return;
      case 'kirp': kirpAc(); return;
      case 'notlarim': try { window.__abVurgu.panel('n'); } catch (e) { /* yok */ } return;
      case 'katman': katMenu(btn, klavye); return;
      case 'senaryo': gorevMenu(btn, klavye); return;
      case 'sekil': case 'metin': kipSec(KIP_AD[id]); return;
      case 'sec': { // evrensel kement (ortak/kement.js) yüklüyse o: kalem oturumu kapanır (iki tam ekran yüzey üst üste binmez); yoksa çarkın seçim aracı (üst belgede), o da yoksa kalemin kement silgisi
        const K = kementX(); if (K) { kapat(); try { K.ac(); return; } catch (e) { /* açılamadı: eski yol */ } }
        if (!K && typeof window.__abKementAc === 'function') { let yolda = false; try { yolda = window.__abKementAc() === true; } catch (e) { /* yükleyici açamadı: eski yol */ } if (yolda) { kapat(); return; } } // kement daha yüklenmediyse yükleyici (ara-balon.js) getirir ve açar
        const C = window.AbCark; let ust = false; try { ust = window === window.top; } catch (e) { /* başka köken */ }
        if (ust && C && C.secim && typeof C.secim.ac === 'function') { kapat(); C.secim.ac(); return; }
        kipSec('kement'); return;
      }
      case 'yinele': ileriAl(); return;
      case 'bolge': kirpAc(); return;
      case 'gecirgen': gecirDegis(); return;
      case 'tahta': case 'kara': if (KL.acik || KL.hap) kapat(); beyazYukle((B) => (B.yeniSayfa ? B.yeniSayfa() : B.ac())); return;
      case 'spot': case 'lazer': sunum(id); return;
      case 'uc': try { if (X && X.panelAc) X.panelAc('uc'); } catch (e) { /* yok */ } return;
      default:
    }
  }
  function seritTik(e) {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (performance.now() - miniYut < 650) return; // küçükken ilk dokunuş yalnız büyütür
    if (a === 'genis') { otoSabitle(); return; }
    if (a === 'tasi') return;
    if (a === 'kapat') { kapat(); return; }
    if (a === 'daha') { dahaMenu(b, e.detail === 0); return; }
    if (b.dataset.oge) { ogeIs(b.dataset.oge, b, e.detail === 0, true); return; }
    if (a === 'geri') { geriAl(); if (KL.hap) otoSay(); return; }
    kipSec(a);
  }
  const EK_MENU = [];
  function dahaMenu(btn, klavye) { // «Diğer» kutusu: yeri 'diger' olan öğeler (düzen sırasıyla) + sabit girişler + «Araç şeridini düzenle»
    const A = window.__abOrtak;
    const og = [], D = duzen();
    D.sira.forEach((id) => { if (D.yer[id] === 'diger' && SERIT_KIMLIK.indexOf(id) >= 0 && ogeVar(id)) og.push({ id: 'o:' + id, ad: ogeAd(id).replace(/ \(dokun: sıradaki\)$/, ''), ik: id === 'renk' ? '' : ogeIk(id) }); });
    EK_MENU.forEach((m) => { if (m.id !== 'abv-notlar') og.push({ id: 'ek:' + m.id, ad: m.ad, ik: m.ik || '' }); }); // «Notlarım» artık düzenin öğesi
    og.push('-');
    const xa = XA(); // görev / senaryo: tek satır → küçük menü
    if (xa) og.push({ id: 'gorev', ad: 'Kalemin görevi: ' + (ROL_AD.find((r) => r[0] === xa.rol) || ROL_AD[0])[1], ik: '' });
    if (!akademi()) og.push({ id: 'kayar', ad: 'Kalem ayarları', ik: '' });
    og.push({ id: 'ayar', ad: 'Etkileşim ayarları', ik: '' }, { id: 'kapat', ad: 'Kalemi kapat', ik: (A && A.IK && A.IK.x) || '', kisa: 'Esc' }, { id: 'duzen', ad: 'Araç şeridini düzenle', ik: ksSvg(KS.duzenle) });
    const sec = (id) => {
      if (A) A.menuKapat(false);
      if (id.startsWith('o:')) ogeIs(id.slice(2), btn, klavye, false);
      else if (id === 'ayar') ayarAc();
      else if (id === 'gorev') gorevMenu(btn, klavye);
      else if (id === 'kayar') kalemAyarAc();
      else if (id === 'kapat') kapat();
      else if (id === 'duzen') { try { if (X && X.panelAc) X.panelAc('serit'); else kalemAyarAc(); } catch (e) { kalemAyarAc(); } }
      else if (id.startsWith('ek:')) { const m = EK_MENU.find((x) => 'ek:' + x.id === id); if (m) { try { m.sec(); } catch (x) { /* yok */ } } }
    };
    if (A && A.menu) { if (A.menuAcik()) { A.menuKapat(false); return; } A.menu(btn, og, sec, klavye, { ad: 'Kalem seçenekleri' }); menuIsaret(); return; }
    // ortak menü yoksa: kalem ayarları (Akademi'de etkileşim ayarları)
    sec(akademi() ? 'ayar' : 'kayar');
  }
  // ayarlar (Akademi'de Ayarlar → Etkileşim'de de; anahtarlar ab:*)
  const AYARLAR = [
    ['arac', 'Araç düğmesi', 'Arama balonunun üstündeki küçük kalem simgesi'],
    ['kalemtus', 'N tuşu: kalemi aç / kapa', 'Yazı alanı dışında; Akademi uygulamasında kendi kalemi'],
    ['ctrltik', 'Ctrl+tık: bölümü ayrı pencerede aç', 'Simülasyon, şekil, formül, soru, bağ … sayfa içinde ayrı pencere'],
    ['ctrlbosluk', 'Ctrl+Boşluk: yeni arama paneli', 'Ayrı, bağımsız arama penceresi (en çok 3). Tablette Ctrl+Boşluk klavye dilini değiştirir: Ctrl+K ya da Ctrl\'e iki kez hızlı bas'],
    ['tamekran', 'Her yerde otomatik tam ekran', 'Her dokunuşta, tıkta ve tuşta yeniden girer · menüden çıkarsan yalnız o sayfa açıkken zorlanmaz'],
  ];
  const AYAR_EK = [];
  function pencereIle(f) {
    if (window.AbPencere) { f(window.AbPencere); return; }
    const s = d.createElement('script'); s.src = new URL('pencere.js?v=' + SURUM, BETIK_SRC).href; s.async = true; s.onload = () => { if (window.AbPencere) f(window.AbPencere); }; d.head.appendChild(s);
  }
  // kalem ayarları (ab:kalem-ayar; Akademi'de Ayarlar sayfasında da aynı anahtar)
  const KALEM_AYAR = [
    ['oto', 'Kalemle doğrudan yaz', 'Kalem (stylus) sayfaya değince kip açmadan çizer; düğme ve bağlarda kalem dokunuşu tıklamadır, parmak sayfayı gezdirir'],
    ['tus', 'Kalem tuşu basılıyken', 'Yan tuş ya da silgi ucu; bırakınca önceki araca döner', [['silgi', 'Silgi'], ['fosfor', 'Fosforlu kalem'], ['sec', 'Seçerek vurgula'], ['gerial', 'Geri al'], ['yok', 'Hiçbir şey']]],
    ['ikinciParmak', 'İkinci parmak basılıyken silgi', 'Tuşsuz kalem için: çizerken öbür elin parmağını ekranda tut'],
    ['basinc', 'Basınca duyarlı kalınlık', 'Kalem bastırdıkça çizgi kalınlaşır'],
    ['parmak', 'Kalem kullanılan cihazda parmak da çizsin', 'Kapalıyken parmak çizmez, sayfayı gezdirir (şerit açıkken)'],
    ['ciftDokun', 'İki parmakla çift dokunuş', 'Kalem şeridi açıkken', [['gerial', 'Geri al'], ['yok', 'Hiçbir şey']]],
    ['varsayilan', 'Kalem açılınca hangi araç', 'Son kullanılan: kapatıp açınca kaldığın araçtan sürer (bu cihaz)', [['son', 'Son kullanılan'], ['kalem', 'Kalem'], ['fosfor', 'Fosforlu kalem'], ['vurgu', 'Vurgu (Notlarım’da görünür)'], ['silgi', 'Silgi']]],
    ['kalinlik', 'Çizgi kalınlığı', 'Kalem ve fosforlu kalem', [['ince', 'İnce'], ['orta', 'Orta'], ['kalin', 'Kalın']]],
    ['yer', 'Araç şeridinin yeri', 'Şeridin solundaki ⠿ tutamağıyla da taşıyabilirsin (çift tık: alta geri)', [['alt', 'Altta ortada'], ['sabit', 'Altta sabit: tüm araçlar hep görünür, kaybolmaz'], ['serbest', 'Serbest: taşıdığın yerde kalır']]],
    ['renkSerit', 'Renkler şeritte görünsün', 'Siyah · mavi · kırmızı tek dokunuşla'],
    ['mini', 'Kullanılmayınca araç şeridi küçülsün', 'Kalem ya da fare yaklaşınca (dokunmadan) büyür'],
    ['miniOlcek', 'Küçükken boyutu', 'Şerit küçüldüğünde ne kadar küçük', [['cok', 'Çok küçük'], ['kucuk', 'Küçük'], ['orta', 'Orta']]],
  ];
  // kalemin görevi (çekirdek «rol»): kısa ad + ne yaptığı
  const ROL_AD = [['akilli', 'Akıllı', 'İçerikte çizer; düğme ve bağlara dokunur'], ['ciz', 'Yalnız çizim', 'Kalem hiçbir şeye tıklamaz; gezinmek için parmağını kullan'], ['cizvurgu', 'Vurgu + çizim', 'Kalem tıklamaz; araç kolay değişir'], ['fare', 'Parmak gibi', 'Kendiliğinden çizmez; araç şeridini açınca çizer']];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let ayarKap = null, panelVar = null; // ayarKap: açık «Kalem ayarları» penceresinin içi · panelVar: tek ayar paneli (ortak/kalem-ayar.js) yüklenebiliyor mu (bir kez yoklanır)
  function panelYokla() {
    if (panelVar !== null || !X) return;
    panelVar = false;
    const var_ = () => { panelVar = true; const b = ayarKap && ayarKap.querySelector('[data-kx=panel]'); if (b) b.hidden = false; };
    if (X.panel && X.panel.ac) { var_(); return; }
    try { fetch(new URL('kalem-ayar.js?v=' + (X.betikSurum || X.surum), BETIK_SRC).href, { method: 'HEAD' }).then((r) => { if (r && r.ok) var_(); }, () => { /* yok: düğme görünmez */ }); } catch (e) { /* yok */ }
  }
  function kalemAyarCiz() { // açık pencereyi etkin ayarla yeniden çizer (odak korunur)
    const kap = ayarKap; if (!kap) return;
    if (!kap.isConnected) { ayarKap = null; return; }
    const a = kalemAyar(true), A = XA(), od = d.activeElement && kap.contains(d.activeElement) ? d.activeElement : null;
    const odSec = od ? (od.dataset.kx ? `[data-kx="${od.dataset.kx}"]` : od.dataset.ka ? `[data-ka="${od.dataset.ka}"]` : '') : '';
    let ust = '';
    if (A) {
      let SL = [], etkin = ''; try { SL = X.senaryolar(); etkin = X.senaryo(); } catch (e) { SL = []; }
      const ra = ROL_AD.find((r) => r[0] === A.rol) || ROL_AD[0];
      ust = `<label class="abi-sl"><span>Kalemin görevi<small>${ra[2]}</small></span><select data-kx="rol" aria-label="Kalemin görevi">${ROL_AD.map(([v, t]) => `<option value="${v}"${A.rol === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`
        + (SL.length ? `<label class="abi-sl"><span>Senaryo<small>Yaptığın işe göre hazır ayar takımı</small></span><select data-kx="senaryo" aria-label="Senaryo">${SL.map((s) => `<option value="${esc(s.id)}"${s.id === etkin ? ' selected' : ''}>${esc((s.ik ? s.ik + ' ' : '') + s.ad)}</option>`).join('')}</select></label>` : '')
        + `<p class="abi-ayar-tum"><button type="button" data-kx="panel"${panelVar ? '' : ' hidden'}>Tüm kalem ayarları</button></p>`;
    }
    const gorevde = !!A && A.rol !== 'akilli'; // «kalemle doğrudan yaz»ı görev belirliyor
    kap.innerHTML = `<div class="abi-ayar">${ust}${KALEM_AYAR.map(([k, b, alt, sec]) => (sec
      ? `<label class="abi-sl"><span>${b}<small>${alt}</small></span><select data-ka="${k}" aria-label="${b}">${sec.map(([v, t]) => `<option value="${v}"${a[k] === v ? ' selected' : ''}>${t}</option>`).join('')}${sec.some(([v]) => v === a[k]) ? '' : '<option value="" selected disabled>Özel</option>'}</select></label>`
      : `<label><input type="checkbox" data-ka="${k}"${a[k] ? ' checked' : ''}${k === 'oto' && gorevde ? ' disabled' : ''}><span>${b}<small>${k === 'oto' && gorevde ? 'Seçili görev belirliyor (üstteki «Kalemin görevi»)' : alt}</small></span></label>`)).join('')}</div>`;
    if (odSec) { const y = kap.querySelector(odSec); if (y) { try { y.focus({ preventScroll: true }); } catch (e) { /* yok */ } } }
  }
  function kalemAyarAc() {
    pencereIle((AP) => AP.ac({
      anahtar: 'ab7:kalemayar', baslik: 'Kalem ayarları (bu cihaz)', w: 470, h: 700,
      ciz: (kap) => {
        const kok = kap.closest && kap.closest('.abp'); if (kok) kok.setAttribute('data-kalem-arayuz', ''); // «kalem tıklamaz» görevinde de kalemle kullanılır (güvenli çıkış)
        ayarKap = kap; panelYokla(); kalemAyarCiz();
        kap.addEventListener('change', (e) => {
          const x = e.target.closest('[data-kx]');
          if (x) { if (X) { try { if (x.dataset.kx === 'rol') X.yaz('rol', x.value); else if (x.dataset.kx === 'senaryo') X.senaryoSec(x.value); } catch (err) { /* yok */ } } return; }
          const i = e.target.closest('[data-ka]'); if (!i) return;
          ayarKoy({ [i.dataset.ka]: i.type === 'checkbox' ? i.checked : i.value });
        });
        kap.addEventListener('click', (e) => { const b = e.target.closest('button[data-kx=panel]'); if (b && X) { try { X.panelAc(); } catch (err) { /* yok */ } } });
        return null;
      },
    }));
  }
  // ---- görev göstergesi: görev «akıllı» değilken yüzen kalem düğmesinde ve şeritte küçük işaret (rol.gosterge)
  function rolYaz() {
    const a = kalemAyar(), r = X && a.gosterge && a.rol !== 'akilli' ? a.rol : '';
    for (const el of [dug, KL.sr]) { if (!el) continue; if (r) el.dataset.rol = r; else el.removeAttribute('data-rol'); }
  }
  // ---- görev / senaryo hızlı değiştirme: şerit «⋯» → «Kalemin görevi» → küçük menü
  function gorevMenu(btn, klavye) {
    const A = window.__abOrtak, a = XA(); if (!A || !A.menu || !a) { kalemAyarAc(); return; }
    const og = ROL_AD.map(([v, t]) => ({ id: 'r:' + v, ad: (a.rol === v ? '● ' : '') + t, ik: '' }));
    let SL = [], et = ''; try { SL = X.senaryolar(); et = X.senaryo(); } catch (e) { SL = []; }
    if (SL.length) { og.push('-'); SL.forEach((s) => og.push({ id: 's:' + s.id, ad: (s.id === et ? '● ' : '') + (s.ik ? s.ik + ' ' : '') + s.ad, ik: '' })); }
    A.menu(btn, og, (id) => { A.menuKapat(false); try { if (id.startsWith('r:')) X.yaz('rol', id.slice(2)); else if (id.startsWith('s:')) X.senaryoSec(id.slice(2)); } catch (e) { /* yok */ } }, klavye, { ad: 'Kalemin görevi ve senaryo' });
    menuIsaret();
  }
  // ---- ortak menü (#ab-menu) tekil ve paylaşımlı: kalemin açtığı menü kalemin arayüzüdür; kapanınca / başkası açınca işaret kalkar
  let menuGoz = null;
  function menuIsaret() {
    const m = d.getElementById('ab-menu'); if (!m) return;
    if (menuGoz) { menuGoz.disconnect(); menuGoz = null; }
    m.setAttribute('data-kalem-arayuz', '');
    try {
      menuGoz = new MutationObserver((L) => { if (m.hidden || m.classList.contains('ab-kapali') || L.some((x) => x.type === 'childList')) { m.removeAttribute('data-kalem-arayuz'); if (menuGoz) { menuGoz.disconnect(); menuGoz = null; } } });
      menuGoz.observe(m, { attributes: true, attributeFilter: ['class', 'hidden'], childList: true });
    } catch (e) { /* yok */ }
  }
  let sonIlk = null, sonRol = null;
  function ayarDegisti() { // ayar değişti (ayar penceresi, tek ayar paneli, senaryo, Akademi ayarları, başka sekme)
    ayarOn = null; const AY = kalemAyar(true);
    engelM = null; // kapı engelleri göreve göre değişir
    if (X) {
      if (sonIlk !== null && AY.varsayilan !== sonIlk && AY.varsayilan !== 'son' && !(KL.s && !KL.s.bitti)) { const k = tercihKip(); if (k !== KL.kip) aracSec(k); } // «açılınca hangi araç» / senaryo değişti: araç hemen değişir
      sonIlk = AY.varsayilan;
      if (sonRol !== null && AY.rol !== sonRol) { // görev değişti: kapı yeni göreve göre yeniden kurulur; «kalem tıklamaz» görevine ilk geçişte bir kez ipucu
        kapiHazir(false);
        if (sikiRol(AY.rol) && oku('ab:kalem-rol-ipucu') !== '1') { yaz('ab:kalem-rol-ipucu', '1'); ipucu('Kalem yalnız çizer; gezinmek için parmağını kullan. Değiştirmek için: ⋯ → Kalem ayarları'); }
      }
      sonRol = AY.rol;
    }
    rolYaz(); kalemAyarCiz();
    if (KL.sr && !KL.sr.hidden) { if (KL.hap) hapYaz(); else seritYaz(); }
    if (AY.yer === 'sabit' && !uyg()) { seritKur(); KL.sr.hidden = false; seritYaz(); } else if (KL.sr && !KL.acik && !KL.hap) KL.sr.hidden = true;
    parmakGezAyarla();
    if (AY.oto) {
      if (kalemOlasi()) dokunmaKoru();
      if (!(AY.parmak && KL.acik && KL.oto)) return;
    } else { kapiHazir(false); if (KL.hap) { otoBitir(); return; } }
    if (KL.acik && KL.oto) { // kalem-yalnız tam şerit → kipli (oto kapandı ya da parmak da çizecek)
      cizgiIptal(); KL.oto = false; H.classList.remove('abi-oto'); H.classList.add('abi-kalemde'); yuzeyKur().dataset.k = KL.kip; bildir(); }
  }
  // çekirdek bağlıyken ayar değişimini o duyurur (abkalemx: eski anahtar, tek ayar paneli, senaryo, başka sekme); bağlı değilken eski yol
  d.addEventListener('abayar', (e) => { if (!X && e.detail && e.detail.k === 'kalem-ayar') ayarDegisti(); });
  addEventListener('storage', (e) => { if (!X && e.key === 'ab:kalem-ayar') ayarDegisti(); });
  addEventListener('storage', (e) => { if (e.key === null || e.key === anahtar()) depoTazele(); }); // aynı sayfa başka belgede çizildi / silindi
  addEventListener('ab-esitle-geldi', () => { try { depoTazele(); } catch (e) { /* yok */ } }); // eşitleme bu belgede depoyu güncelledi (storage olayı aynı belgede doğmaz)
  d.addEventListener('abkalemx', (e) => { const n = e.detail && e.detail.neden; if (X && n !== 'motor' && n !== 'bagla' && n !== 'yetenek') ayarDegisti(); });
  function ayarAc() {
    const ac2 = (AP) => {
      if (!AP) return;
      AP.ac({
        anahtar: 'ab7:ayar', baslik: 'Etkileşim ayarları', w: 440, h: 420,
        ciz: (kap) => {
          const kok = kap.closest && kap.closest('.abp'); if (kok) kok.setAttribute('data-kalem-arayuz', '');
          const L = AYARLAR.filter(([k]) => (!/^ctrl/.test(k) || window.AbCtrl) && (k !== 'tamekran' || window.__abTamEkran)).concat(AYAR_EK);
          kap.innerHTML = `<div class="abi-ayar">${L.map(([k, b, a]) => `<label><input type="checkbox" data-k="${k}"${acikMi(k) ? ' checked' : ''}><span>${b}<small>${a}</small></span></label>`).join('')}</div>`;
          kap.addEventListener('change', (e) => {
            const i = e.target.closest('input[data-k]'); if (!i) return;
            yaz('ab:' + i.dataset.k, i.checked ? null : '0');
            if (i.dataset.k === 'arac') { if (i.checked) dugKur(); else { if (dug) { dug.remove(); dug = null; } if (kdug) { kdug.remove(); kdug = null; } } }
            d.dispatchEvent(new CustomEvent('abayar', { detail: { k: i.dataset.k, acik: i.checked } }));
          });
          return null;
        },
      });
    };
    pencereIle(ac2);
  }

  function kipSec(k, kalici) {
    if (k && k !== KL.kip) oncekiKip = KL.kip;
    if (!KL.acik) { ac(k); return; }
    if (H.classList.contains('abi-gecir')) H.classList.remove('abi-gecir');
    KL.kip = k; if (kalici !== false && KIP_SAKLA.includes(k)) yaz('ab:kalem-son', k); yuzeyKur().dataset.k = k; cizgiIptal(); seritDurum();
    bildir();
  }
  // kalemle: araç düğmesine kalemle dokunuldu → şerit kalem-yalnız açılır (parmak / fare sayfanın). Hap açıkken şeritten açılış kalem-yalnızdır;
  // kalemle === false (N tuşu, AbKalem.ac — klavye / menü / komut) her zaman olağan kip (fare ve parmak da çizer).
  function ac(k, kalemle) {
    if (uyg()) return; // uygulamada kalemi uygulama açar (kopru.ts AbKalem.ac'yi zaten yönlendirir)
    if (digerKalem()) { ipucu('Bu görünümün kendi kalemi açık.'); return; }
    if (!KL.acik && okumaKalemi() && (!k || k === 'kalem')) { try { window.__kalem.ac(); return; } catch (x) { /* okuma kalemi yoksa ortak açılır */ } } // tam ekran okumada tek kalem: okumanınki
    if (akademi() && (!k || k === 'kalem') && !disSay()) { akademiKalem(); return; }
    if (KL.acik && k) { kipSec(k); return; }
    try { const C = window.AbCark; if (C && typeof C.cizKip === 'function' && C.cizKip()) C.cizKip(false); if (C && C.secim && C.secim.acik && C.secim.acik()) C.secim.kapat(); } catch (x) { /* çark yok */ } // kalem açılınca çarkın kırp-çiz ve seçim kipi kapanır
    try { const K = kementX(); if (K && typeof K.kapat === 'function' && (kementte() || K.acik === true)) K.kapat(); } catch (x) { /* kement yok */ } // evrensel kement kipi de
    const AY = kalemAyar(true), oto = !akademi() && kalemle !== false && (KL.hap || kalemle === true || (KL.acik && KL.oto)) && AY.oto && !AY.parmak;
    otoTemizle(); cizgiIptal();
    KL.hap = false; KL.acik = true; KL.oto = oto;
    H.classList.toggle('abi-kalemde', !oto); H.classList.toggle('abi-oto', oto);
    seritKur(); seritYaz(); KL.sr.hidden = false;
    KL.kip = k || tercihKip(); if (KIP_SAKLA.includes(KL.kip)) yaz('ab:kalem-son', KL.kip);
    yuzeyKur().dataset.k = KL.kip; seritDurum(); dugYaz();
    bildir();
  }
  function kipVar(k) { return akademi() ? DIS.has(k) && !DIS.get(k).ic : (k === 'kalem' || k === 'fosfor' || k === 'silgi' || DIS.has(k)); }
  function tercihKip() { const c = ilkKip(); if (kipVar(c)) return c; if (akademi()) { const k = [...DIS.values()].find((x) => !x.ic); return k && k.id; } return c === 'vurgu' ? 'fosfor' : 'kalem'; }
  function kapat() {
    if (!KL.acik && !KL.hap) return;
    cizgiIptal(); otoTemizle(); KL.acik = false; KL.oto = false; KL.hap = false; H.classList.remove('abi-kalemde', 'abi-oto', 'abi-gecir');
    yuzeyBirak();
    if (KL.sr) { if (kalemAyar().yer === 'sabit') { seritYaz(); KL.sr.hidden = false; } else KL.sr.hidden = true; }
    aktif.clear(); dugYaz();
    const A = window.__abOrtak; if (A && A.menuAcik && A.menuAcik()) A.menuKapat(false);
    bildir();
  }
  d.addEventListener('abcizkip', (e) => { if (e.detail && e.detail.acik && (KL.acik || KL.hap)) kapat(); }); // çarkın kırp-çiz kipi açılınca sayfadaki kalem oturumu kapanır
  d.addEventListener('abcseckip', (e) => { if (e.detail && e.detail.acik && (KL.acik || KL.hap)) kapat(); }); // seçim kipi de öyle
  d.addEventListener('abkement', (e) => { if (e.detail && e.detail.tip === 'ac' && (KL.acik || KL.hap)) kapat(); }); // evrensel kement (kement.js) hangi yoldan açılırsa açılsın
  // Akademi uygulamasının kalemi (t9kalem; komut tuşu N)
  function beyazYukle(f) { // IST-009: beyaz yüzen sayfa (ortak/beyaz.js, ilk basışta yüklenir)
    if (window.AbBeyaz) { f(window.AbBeyaz); return; }
    const s = d.createElement('script'); s.src = new URL('beyaz.js?v=' + SURUM, BETIK_SRC).href; s.async = true;
    s.onload = () => { if (window.AbBeyaz) f(window.AbBeyaz); }; s.onerror = () => ipucu('Beyaz sayfa yüklenemedi; bağlantını denetle.'); d.head.appendChild(s);
  }
  function beyazAc() { beyazYukle((B) => B.ac()); }
  // ---------- 16 Ara (not düzeni P4): uygulama şeridindeki her öğenin sayfa karşılığı ----------
  function ekYukle(f) { // lazer · spot (ortak/kalem-ek.js, ilk basışta yüklenir)
    if (window.AbKalemEk) { f(window.AbKalemEk); return; }
    const s = d.createElement('script'); s.src = new URL('kalem-ek.js?v=' + SURUM, BETIK_SRC).href; s.async = true;
    s.onload = () => { if (window.AbKalemEk) f(window.AbKalemEk); }; s.onerror = () => ipucu('Araç yüklenemedi; bağlantını denetle.'); d.head.appendChild(s);
  }
  function sunum(k) { if (KL.acik || KL.hap) kapat(); ekYukle((E) => E[k]()); }
  function gecirDegis() {
    const on = !H.classList.contains('abi-gecir'); H.classList.toggle('abi-gecir', on); cizgiIptal(); seritDurum();
    ipucu(on ? 'Sayfa senin: tıkla, gezin, seç. Kaleme dönmek için bir kalem aracına dokun.' : 'Kalem yeniden yazıyor.');
  }
  function sekilTani(P) { // serbest çizgi → düz çizgi / dikdörtgen / elips (tanınmazsa null: çizildiği gibi kalır)
    const n = P.length >> 1; if (n < 4) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, L = 0;
    for (let j = 0; j < P.length; j += 2) { const X_ = P[j], Y_ = P[j + 1]; if (X_ < x0) x0 = X_; if (X_ > x1) x1 = X_; if (Y_ < y0) y0 = Y_; if (Y_ > y1) y1 = Y_; if (j) L += Math.hypot(X_ - P[j - 2], Y_ - P[j - 1]); }
    const w = x1 - x0, h = y1 - y0, uc = Math.hypot(P[P.length - 2] - P[0], P[P.length - 1] - P[1]);
    if (uc > 0.3 * Math.max(w, h) + 10) return uc > 24 && uc / L > 0.88 ? [P[0], P[1], P[P.length - 2], P[P.length - 1]] : null; // açık çizgi: yeterince düzse doğru
    if (w < 18 || h < 18) return null;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, a = w / 2, b = h / 2; let eh = 0, dh = 0;
    for (let j = 0; j < P.length; j += 2) {
      const X_ = P[j], Y_ = P[j + 1];
      eh += Math.abs(Math.hypot((X_ - cx) / a, (Y_ - cy) / b) - 1);
      dh += Math.min(Math.min(X_ - x0, x1 - X_) / w, Math.min(Y_ - y0, y1 - Y_) / h);
    }
    eh /= n; dh /= n;
    if (dh < 0.05 && dh < eh * 0.6) return [x0, y0, x1, y0, x1, y1, x0, y1, x0, y0];
    if (eh < 0.16) { const E = []; for (let i = 0; i <= 48; i++) { const t = (i / 48) * Math.PI * 2; E.push(cx + a * Math.cos(t), cy + b * Math.sin(t)); } return E; }
    return null;
  }
  function kementSil(P) { // çizilen halkanın içine aldığı ya da kestiği GÖRÜNEN çizgiler (yazılan katman) silinir; geri al tek adım. Katman gizliyken görünmeyen çizgi silinmez (K8)
    if (P.length < 8) return;
    const G = new Set(kHalka(P, { aktif: true }).map((x) => x.i)); // bölüt × halka kesişimi + içerme (noktası içeride olmayan uzun çizgi de)
    if (!G.size) { if (gizliMi() && kHalka(P, { aktif: true, gizliDahil: true }).length) gizliIp(); else ipucu('Halkanın içinde çizim yok.'); return; }
    const L = DEPO.o.filter((o) => o && G.has(o.g || o.i));
    L.forEach((o) => ogeSil(o, false)); KL.geri.push({ t: 'temiz', L }); sakla(); plan();
    ipucu(`${G.size} çizim silindi.`, 'Geri al', geriAl);
  }
  DIS.set('sekil', { id: 'sekil', ic: true, ad: 'Şekil', get renk() { return KR[KL.renk][0]; }, kalin: 3, isle: { bit: (e, s) => { const P = s.p.map(r1), T = sekilTani(P); cizgiEkle(T ? T.map(r1) : P, false, kalinlik(s)); } } });
  DIS.set('metin', { id: 'metin', ic: true, ad: 'Yazı', iz: false, isle: { bit: (e, s) => { const N = DIS.get('not'); if (N && N.isle && N.isle.bit) N.isle.bit(e, s); else ipucu('Yazı aracı bu sayfada yüklenemedi.'); } } });
  DIS.set('kement', { id: 'kement', ic: true, ad: 'Kement', renk: '#2563eb', kalin: 2, isle: { bit: (e, s) => kementSil(s.p) } });
  function akademiKalem() { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', code: 'KeyN', bubbles: true, cancelable: true })); }

  // ---------- çekirdek bağlantısı: motor bağdaştırıcısı (hareket / düğme → eylem) ----------
  function aracSec(k, hareket) { // hareketten / senaryodan araç: oturum açıksa hemen, kapalıysa sıradaki kalem dokunuşu için
    if (!kipVar(k)) return false;
    const kalici = !(hareket && k === 'silgi'); // hareketle (kalem tuşu) gelen silgi kalıcı «son araç» olmaz: sıradaki oturum yanlışlıkla silgiyle başlamasın
    if (KL.acik) { kipSec(k, kalici); return true; }
    const onceki = etkinKip(); if (k !== onceki) oncekiKip = onceki;
    KL.kip = k; if (kalici && KIP_SAKLA.includes(k)) yaz('ab:kalem-son', k);
    if (KL.hap) { bekKip = null; if (KL.yz) KL.yz.dataset.k = k; if (KL.sr && !KL.sr.hidden) { hapYaz(); hapYerle(); } otoSay(); }
    else if (hareket) { // kalem kapalı: sıradaki dokunuş bu araçla başlar; kullanılmazsa kendiliğinden eski hâline döner
      const b = (bekKip = { k, t: performance.now() });
      setTimeout(() => { if (bekKip === b) { bekKip = null; if (!KL.acik && !KL.hap) { KL.kip = tercihKip(); seritDurum(); } } }, 20500);
    } else bekKip = null;
    seritDurum(); bildir();
    return true;
  }
  const KAL_SIRA = ['ince', 'orta', 'kalin'], KAL_AD = { ince: 'İnce', orta: 'Orta', kalin: 'Kalın' };
  function motorEylem(id, bag) {
    bag = bag || {};
    if (id === 'geriAl') {
      if (bag.hareket === 'tus.dokun' && kalemAyar().tus === 'gerial') return true; // eski «tuş = geri al»: basış anında yapıldı (penArac)
      if (!KL.geri.length) return false;
      geriAl(true); if (KL.hap) otoSay(); return true;
    }
    const hrk = !!bag.hareket;
    if (hrk && (id.indexOf('arac:') === 0 || id === 'sonArac' || id === 'aracDongu') && !KL.acik && !KL.hap && !(kalemAyar().oto && otoUygun())) return false; // kalem bu sayfada kendiliğinden yazmıyor: hareketle araç seçmenin karşılığı yok
    if (id.indexOf('arac:') === 0) {
      const k = id.slice(5);
      // hareketle gelen araç (kalem tuşu, parmak): araç zaten oysa önceki araca döner (silgi ↔ kalem); uygulamanın kalemiyle aynı sözleşme
      if (hrk && k === etkinKip()) { const o = oncekiKip && oncekiKip !== k && kipVar(oncekiKip) ? oncekiKip : k !== 'kalem' ? 'kalem' : ''; return !!o && aracSec(o, true); }
      return aracSec(k, hrk);
    }
    if (id === 'sonArac') return !!oncekiKip && aracSec(oncekiKip, hrk);
    if (id === 'aracDongu') { const A = XA(), L = ((A && A['hizli.liste']) || []).filter(kipVar); return !!L.length && aracSec(L[(L.indexOf(etkinKip()) + 1) % L.length], hrk); }
    if (id === 'serit') { if (KL.acik) kapat(); else if (KL.hap) otoSabitle(); else ac(undefined, true); return true; }
    if (id === 'beyaz') { beyazAc(); return true; }
    if (id === 'kirp') { beyazYukle((B) => (B.kirpYeni ? B.kirpYeni() : B.ac())); return true; }
    if (id === 'ayar') { kalemAyarAc(); return true; }
    if (id === 'kapat') { if (KL.hap) { otoTemizle(); otoBitir(); return true; } if (!KL.acik) return false; kapat(); return true; }
    if (id === '_iptal') { // süren çizgi iz bırakmadan biter (tuş + basılı tut vb.)
      const s = KL.s; if (!s || s.bitti || (bag.pid != null && s.id !== bag.pid)) return false;
      try { if (KL.yz && KL.yz.hasPointerCapture && KL.yz.hasPointerCapture(s.id)) KL.yz.releasePointerCapture(s.id); } catch (x) { /* yok */ }
      cizgiIptal(); return true;
    }
    if (id === '_noktaSil') { // uç çift dokunuş: ilk dokunuşun bıraktığı nokta geri alınır
      const g = KL.geri[KL.geri.length - 1], n = sonNokta;
      if (!n || !g || g.t !== 'ek' || g.o !== n.o || performance.now() - n.t > 1500) return false;
      sonNokta = null; geriAl(true); return true;
    }
    if (akademi()) return false; // Akademi uygulamasında kalem / katman / renk işleri onun kendi kalemindedir
    if (id === 'renkDongu') {
      KL.renk = (KL.renk + 1) % KR.length; yaz('ab:krenk', String(KL.renk));
      if (KL.kip !== 'kalem') aracSec('kalem'); else { if (KL.hap && KL.sr && !KL.sr.hidden) { hapYaz(); hapYerle(); } seritDurum(); }
      ipucu(KR[KL.renk][1] + ' kalem'); return true;
    }
    if (id === 'kalinDongu') { const k = KAL_SIRA[(KAL_SIRA.indexOf(kalemAyar(true).kalinlik) + 1) % 3]; ayarKoy({ kalinlik: k }); ipucu('Çizgi kalınlığı: ' + KAL_AD[k]); return true; }
    if (id === 'katmanYeni') { katYaz((L) => { let n = L.length + 1; while (L.some((q) => q.i === 'k' + n)) n++; L.push({ i: 'k' + n, a: 'Katman ' + n }); DEPO.ak = 'k' + n; ipucu(`Katman ${n}: yeni çizgiler buraya; öbürleri yerinde.`); }); return true; }
    if (id === 'katmanSonraki') {
      const K = katlar(); if (K.length < 2) return false;
      const y = K[(K.findIndex((x) => x.i === aktifKat()) + 1) % K.length];
      katYaz((L) => { DEPO.ak = y.i; const x = L.find((q) => q.i === y.i); if (x) x.g = 0; }); ipucu(`${y.a}: yeni çizgiler buraya.`); return true;
    }
    if (id === 'gizle') { gizliYap(!gizliMi()); return true; }
    if (id === 'temizle') { temizle(); return true; }
    return false;
  }
  const MOTOR_HER = ['sonArac', 'aracDongu', 'serit', 'beyaz', 'kirp', 'ayar', 'kapat', '_iptal', '_noktaSil'], MOTOR_CIZ = ['geriAl', 'renkDongu', 'kalinDongu', 'katmanYeni', 'katmanSonraki', 'gizle', 'temizle'];
  function motorDestek(id) { // bu motor bu belgede hangi eylemi / tuşla tutulan aracı yapabiliyor
    if (typeof id !== 'string') return false;
    if (id.indexOf('arac:') === 0) return kipVar(id.slice(5));
    if (id.indexOf('tut:') === 0) return !akademi() && !!tutArac(id.slice(4));
    return MOTOR_HER.includes(id) || (!akademi() && MOTOR_CIZ.includes(id));
  }
  // bu motorun uyguladığı ayarlar; uygulamada (kalem uygulamanınken) geri çekilir ki panel yalnız gerçekten çalışanı etkin göstersin
  const X_BAG = ['rol', 'rol.gosterge', 'oto', 'arac.ilk', 'tus.basili', 'tus.silgiUcu', 'parmak.ciz', 'parmak.ikinciSilgi', 'cizgi.kalinlik', 'cizgi.px', 'basinc.acik', 'serit.renk', 'serit.mini', 'serit.miniOlcek', 'hizli.liste'];
  function xBagla() { // çekirdek hazır: ayar ve görev oradan, hareketler onun tanıyıcısından
    if (X || !window.AbKalemX) return;
    const x = window.AbKalemX;
    try {
      if (typeof x.hepsi !== 'function' || !x.tani || typeof x.hedefKarar !== 'function') return; // tanınmayan sürüm: eski davranış
      x.arayuzEkle('.abi-ui'); // kalemin bütün arayüzü (şerit, düğmeler, ipucu) görev korumasından muaf
      // ana: uygulamada kalemin sahibi uygulamanın motorudur (o anda okunur) · arac: sıradaki çizginin aracı (çekirdek bildirim metninde kullanır)
      x.motorEkle({ ad: 'statik', get ana() { return !uyg() && !akademi(); }, etkin: () => (KL.acik || KL.hap) && !akademi(), eylem: motorEylem, destek: motorDestek, arac: () => etkinKip(), get seritOge() { return SERIT_KIMLIK.filter(ogeVar); } }); // seritOge: bu belgede şeritte çizilebilen öğeler (panel X.serit.burada ile sorar)
      if (!uyg()) x.bagla(X_BAG, 'statik');
    } catch (e) { return; }
    X = x; ayarOn = null;
    const AY = kalemAyar(true); sonIlk = AY.varsayilan; sonRol = AY.rol;
    try { ayarDegisti(); } catch (e) { /* yok */ }
  }
  function xYukle(bitti) { // çekirdeği (bir kez, kendi adresine göreli) yükler; bitti(): bağlandı ya da yüklenemedi
    let oldu = false;
    const son = () => { xBagla(); if (!oldu) { oldu = true; if (bitti) bitti(); } };
    if (window.AbKalemX) { son(); return; }
    try {
      let s = d.getElementById('abx-betik');
      if (!s) { s = d.createElement('script'); s.id = 'abx-betik'; s.src = new URL('kalem-cekirdek.js?v=' + X_SURUM, BETIK_SRC).href; s.async = true; (d.head || H).appendChild(s); }
      s.addEventListener('load', son); s.addEventListener('error', son);
    } catch (e) { /* yok */ }
    setTimeout(son, 2500); // betik çoktan hata verdiyse / gelmediyse: eski davranışla sürer (sonradan yüklenirse yine bağlanır)
  }

  // ---------- tuşlar ----------
  addEventListener('keydown', (e) => {
    if ((!KL.acik && !KL.hap) || e.isComposing || yaziAlani(d.activeElement)) return;
    const k = e.key, dur = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (KL.hap) { // sessiz oturum: sayfanın tuşları sayfanın; Ctrl+Z son çizgiyi geri alır, Esc hapı bitirir (Esc sayfaya da gider)
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && /^z$/i.test(k) && KL.geri.length) { dur(); geriAl(true); otoSay(); }
      else if (k === 'Escape' && !(KL.s && !KL.s.bitti) && !menuAcik()) { otoTemizle(); otoBitir(); }
      return;
    }
    if (k === 'Escape') { const A = window.__abOrtak; if (A && A.menuAcik && A.menuAcik()) return; dur(); kapat(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && /^z$/i.test(k)) { dur(); geriAl(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (akademi()) return;
    if (k === '1' || k === '2' || k === '3') { dur(); KL.renk = +k - 1; yaz('ab:krenk', String(KL.renk)); kipSec('kalem'); }
    else if (k === '4') { dur(); kipSec('fosfor'); }
    else if (/^e$/i.test(k)) { dur(); kipSec('silgi'); }
    else if (/^n$/i.test(k) && !e.shiftKey) { dur(); kapat(); }
  }, true);
  addEventListener('keydown', (e) => { // N: sayfa bu tuşu kendisi kullanmadıysa (kabarma evresi, en son)
    if (KL.acik || e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing) return;
    if (!/^n$/i.test(e.key) || yaziAlani(d.activeElement) || akademi() || !acikMi('kalemtus')) return;
    e.preventDefault(); ac(undefined, false); // IST-009: N de son kullanılan araçla açar
  });

  // ---------- başlangıç ----------
  H.classList.add('abi-gizle'); // K8: çizim katmanı her açılışta gizli gelir (işaretli çizgiler görünür: data-e); çizince ya da «göster» deyince bu açılışta açılır
  stil(); yukle(); dugKur();
  if (kalemAyar().yer === 'sabit' && !uyg()) { seritKur(); KL.sr.hidden = false; }
  // N7: çizgi sürerken metin seçimi olay düzeyinde önlenir (eskiden html.abi-ciziyor body{user-select:none} — kalıtılan özellik,
  // çizginin ilk karesinde bütün belgeyi yeniden biçemletiyordu: 4× yavaş işlemcide ~150 ms tek kare). Kapı yüzeyi zaten seçilmez.
  d.addEventListener('selectstart', (e) => { if (KL.s && !KL.s.bitti) e.preventDefault(); }, true);
  // NOT5 (N1): Notlarım'dan «yerine git» → çizim görünür olur + kısa halka (sessionStorage abk:git = öğe kimliği; yüzen pencerede de)
  function goster(id, deneme) {
    const it = OGE.get(id); if (!it) return false;
    if (okuS('abk:git') === id) yazS('abk:git', null);
    const a = bulSec(it.o.a);
    if (!a || (it.o.h || '') !== rota(a) || !a.getClientRects().length) { if ((deneme || 0) < 25) setTimeout(() => goster(id, (deneme || 0) + 1), 200); return false; }
    if (!it.o.e) gizliYap(false, true); // işaretli çizgi zaten görünür: katmanın gerisi gizli kalır (K8)
    hemenYerles();
    let r = it.g.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) {
      const g = gezerAlt(Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), innerHeight / 2);
      const dy = r.top - innerHeight / 3;
      if (g && g !== d.scrollingElement && g !== H && g !== d.body) g.scrollTop += dy; else scrollBy(0, dy);
      if (it.g.getBoundingClientRect().top === r.top) { try { a.scrollIntoView({ block: 'center' }); } catch (e) { a.scrollIntoView(); } }
      hemenYerles();
    }
    requestAnimationFrame(() => {
      hemenYerles(); r = it.g.getBoundingClientRect();
      const z = d.createElement('div'); z.className = 'abi-ui'; z.setAttribute('aria-hidden', 'true');
      z.style.cssText = `position:fixed;z-index:2147481890;pointer-events:none;border-radius:10px;box-shadow:0 0 0 3px rgba(255,128,0,.85),0 0 18px rgba(255,128,0,.45);left:${Math.round(r.left - 8)}px;top:${Math.round(r.top - 8)}px;width:${Math.round(r.width + 16)}px;height:${Math.round(r.height + 16)}px`;
      d.body.appendChild(z); setTimeout(() => z.remove(), 1900);
    });
    return true;
  }
  const gitBak = () => { const k = okuS('abk:git'); if (k && OGE.has(k)) setTimeout(() => goster(k), 350); };
  gitBak(); addEventListener('hashchange', gitBak);
  if (kalemOlasi() && kalemAyar().oto) dokunmaKoru();
  window.AbKalem = {
    lazer: () => sunum('lazer'), spot: () => sunum('spot'), yinele: () => ileriAl(), gecirgen: () => gecirDegis(),
    ac: (k) => ac(k, false), kapat, acik: () => KL.acik, kip: () => KL.kip, geriAl: () => geriAl(), temizle, yerles: plan,
    ayar: () => Object.assign({}, kalemAyar(true)), ayarYaz: (p) => kalemAyarYaz(p), kalemAyarAc,
    katlar: () => katlar().map((x) => ({ ...x })), aktifKat, katGizli, katMenu: (b) => katMenu(b, false), beyaz: beyazAc, beyazYukle: (f) => beyazYukle(typeof f === 'function' ? f : () => {}), // beyaz.js'i bu betiğin sürüm ekiyle yükler (tek adres; çark da bunu kullanır)
    renkler: () => KR.map((r) => r[0]), renk: () => KL.renk, renkSec: (i) => { KL.renk = sinir(+i || 0, 0, KR.length - 1); yaz('ab:krenk', String(KL.renk)); seritDurum(); },
    aracYaz: (k) => { if (KIP_SAKLA.includes(k)) { yaz('ab:kalem-son', k); if (kipVar(k)) { KL.kip = k; if (KL.yz && (KL.acik || KL.hap)) KL.yz.dataset.k = k; seritDurum(); } } },
    kalinlik: (s0) => kalinlik(s0), tercih: () => tercihKip(),
    oto: () => (KL.hap ? 'hap' : KL.acik && KL.oto ? 'sabit' : ''), kipte: () => KL.acik || KL.hap, ciziyor: () => !!(KL.s && !KL.s.bitti && !KL.s.gez),
    kipEkle(k) { if (!k || !k.id) return; DIS.set(k.id, k); seritYaz(); if (akademi() && dug) dug.title = 'Kalem ve işaret araçları'; },
    menuEkle(m) { if (m && m.id && !EK_MENU.find((x) => x.id === m.id)) { EK_MENU.push(m); if (KL.sr && !KL.sr.hidden && !KL.hap) seritYaz(); } }, // ortak katman geç yüklenince (ör. Notlarım) şerit yeniden çizilir
    ayarEkle(a) { if (Array.isArray(a) && a[0] && !AYAR_EK.find((x) => x[0] === a[0]) && !AYARLAR.find((x) => x[0] === a[0])) AYAR_EK.push(a); },
    ayarAc, ipucu, goster,
    capa: { bul: capaBul, secici, rota, olc, sec: bulSec, altindaki },
    // çarkın seçim aracı: çizgi isabeti [{ i, g, katman, kutu }] · dikdörtgen · işaretle (sil) / geri al · renk (0–4 ya da '#rrggbb');
    // secKipTanir: seçim kipinde (html.abc-seckip) kalem ucu çizmez, dokunuş / sürükleme seçim aracına geçer
    isabet: (x, y, sec) => kIsabet(x, y, sec), kutuIcinde: (r, sec) => kKutuIcinde(r, sec), isaretle: (i) => kIsaretle(i), isaretKaldir: (i) => kIsaretKaldir(i),
    renkVer: (i, v) => kRenkVer(i, v), metinUstu: (x, y) => metinUstu(x, y), secKipTanir: 1,
    // evrensel kement (ortak/kement.js): halka / nokta sorgusu (görünüm koordinatı) → { i, g, katman, kutu: {x, y, w, h}, e } · işaret (K9) · kaldır;
    // gizli(): çizim katmanı gizli mi (K8) · cizimGoster(v): göster (false: gizle), yalnız bu açılış için
    halkaIcinde: (P, sec) => kHalka(P, sec), noktada: (x, y, pay, sec) => kNokta(x, y, pay, sec),
    isaretVer: (i, isaretId) => kIsaretVer(i, isaretId), kaldir: (i) => kKaldir(i),
    gizli: () => gizliMi(), cizimGoster: (v) => { gizliYap(v === false, true); return !gizliMi(); },
    // N7 sınama / ölçüm: olay işleme süresi ve çizim karesi aralığı (ms); dokunma kararı (sahte TouchEvent ile)
    _olcum: () => ({ islem: ozetle(OLC.islem), kare: ozetle(OLC.kare), raw: RAW }), _olcSifirla: () => { OLC.islem = []; OLC.kare = []; },
    _dokun: (e) => dokunKarar(e), _parmakGez: () => !!(KL.yz && KL.yz.dataset.p === 'gez'),
    _tur: (x, y) => hedefTur(altindaki(x, y), { clientX: x, clientY: y }),
    _sifirla: () => { cizgiIptal(); DEPO.o.slice().forEach((o) => ogeSil(o, false)); KL.geri.length = 0; delete DEPO.x; ISARET.clear(); sakla(); plan(); }, // sınama: bu görünümün depo + geri yığını boşalır
    // IST-013: vurgu.js kalem ucu basılı tut → bu dokunuşun çizgisi iz bırakmadan biter, işaretçi yakalaması bırakılır
    _birak: (id) => {
      const s = KL.s; if (!s || s.id !== id || s.bitti) return false;
      try { if (KL.yz && KL.yz.hasPointerCapture && KL.yz.hasPointerCapture(id)) KL.yz.releasePointerCapture(id); } catch (x) { /* yok */ }
      cizgiIptal(); return true;
    },
    _durum: () => ({ acik: KL.acik, kip: KL.kip, n: DEPO.o.length, gorunur: [...OGE.values()].filter((it) => it.t).length, geri: KL.geri.length, dug: !!dug, gizli: gizliMi(), gizliSay: gizliSay(),
      oto: KL.oto, hap: KL.hap, stylus: KL.stylus, kapi: !!(KL.yz && KL.yz.classList.contains('abi-hazir')), ciziyor: !!KL.s, arac: KL.s ? KL.s.arac : '', parmak: PARMAK.size, kalinlik: DEPO.o.length ? DEPO.o[DEPO.o.length - 1].w : 0 }),
  };
  // çekirdek: hazırsa hemen bağlan; değilse yükle. Erken kuyruk: görev ayarı (ab:kalem-x) yoksa görev kesin «akıllı»dır → beklemeden oynar;
  // varsa karar çekirdekle verilir (yüklenene dek, en çok 2,5 sn beklenir).
  if (window.AbKalemX) { xBagla(); erkenOynat(); }
  else if (oku('ab:kalem-x') == null) { erkenOynat(); xYukle(); }
  else xYukle(erkenOynat);
})();
