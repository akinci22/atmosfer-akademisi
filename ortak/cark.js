/* ortak/cark.js — ÇARK (IST-014): kullanıcının kendi kurduğu, iç içe, yönlü menü.
 * Yön / jest çekirdeği: ortak/cark-geometri.js (window.AbCarkGeo, NapList taşıması, değiştirilmeden).
 * Eylem dolgusu: ortak/cark-eylem.js (bu dosya kendisi yükler).
 * Tasarım: forLM/_CARK/TASARIM.md — §2 genel yüz, §3 veri şeması, §4 durum makinesi, §5 görsel.
 * Sözleşme: çarkın her öğesi [data-ab-cark] taşır; <html> yalnız data-ab-cark-kip taşır.
 * Veri: localStorage 'ab:cark' (eşitlenir). Kök ve kap nesnelerinde zaman alanı YOK; yalnız yaprak
 *   bölümler (düğüm, profil bölümü) `t` taşır → esitle.js birleşimi düğüm düğüm en yeniyi seçer. */
(function () {
  'use strict';
  const w = window, d = document;
  if (w.AbCark) return;
  const SURUM = 'c11';
  const BETIK = (d.currentScript && d.currentScript.src) || '';
  const SORGU = BETIK.indexOf('?') > 0 ? BETIK.slice(BETIK.indexOf('?')) : '?v=' + SURUM;
  const yanAdres = (ad) => { try { return new URL(ad + SORGU, BETIK || location.href).href; } catch (e) { return ad; } };
  const betik = (ad, ok, hata) => { const s = d.createElement('script'); s.src = yanAdres(ad); s.async = true; if (ok) s.onload = ok; if (hata) s.onerror = hata; (d.head || d.documentElement).appendChild(s); return s; };
  const simdi = () => performance.now();
  let UST = true; try { UST = w === w.top; } catch (e) { UST = false; }
  // KABUK = ASIL BELGE (tam ekran kabuğu, çerçeve adı 'abkabuk'; Akın ilk dokunuştan sonra siteyi hep burada görür): çerçeve çarkı TAM kurar
  // (baloncuk, basılı tut, W, seçim, rehber), üst belgenin çarkı kabuk açıkken geri çekilir (kolonu gizli). Sınama kaçışı:
  // localStorage 'ab:cark-kabuk-elci'='1' → eski ELÇİ yolu (üst çark kabuk içeriği adına; iç içe iframe elçisi bununla sınanır).
  let KABUK_ANA = false;
  if (!UST) { try { if (w.name === 'abkabuk' && w.parent === w.top && localStorage.getItem('ab:cark-kabuk-elci') !== '1') { UST = true; KABUK_ANA = true; } } catch (e) { /* başka köken */ } }
  if (KABUK_ANA) { // üst belge: kabuk kendi çarkını taşıyor → üstün kolonu kabuğun üstüne çıkmaz
    const isaret = (on) => { try { w.top.document.documentElement.classList.toggle('abc-kabuk-kendi', on); } catch (e) { /* yok */ } };
    isaret(true); addEventListener('pagehide', () => isaret(false)); addEventListener('pageshow', () => isaret(true));
  }
  const safe = (f, yedek) => { try { return f(); } catch (e) { return yedek; } };
  const kopya = (o) => JSON.parse(JSON.stringify(o));
  const DIRS = ['up', 'down', 'left', 'right', 'upLeft', 'upRight', 'downLeft', 'downRight'];
  const YON_AD = { up: 'yukarı', down: 'aşağı', left: 'sol', right: 'sağ', upLeft: 'sol üst', upRight: 'sağ üst', downLeft: 'sol alt', downRight: 'sağ alt' };
  const PROFILLER = ['telefon', 'tablet', 'masa'];
  const ANAHTAR = 'ab:cark';

  // ── GEOMETRİ ───────────────────────────────────────────────────────────────────
  let GEO = w.AbCarkGeo || null;
  const geoBekleyen = [];
  function geoYukle(f) {
    if (GEO) { f(); return; }
    geoBekleyen.push(f);
    if (geoBekleyen.length > 1) return;
    betik('cark-geometri.js', () => { GEO = w.AbCarkGeo || null; if (GEO) geoBekleyen.splice(0).forEach((g) => safe(g)); });
  }
  if (!GEO) geoYukle(() => {});

  // ── DEPO ───────────────────────────────────────────────────────────────────────
  const lsOku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsYaz = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const jsonOku = (k) => { try { const v = lsOku(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };

  // Profil kapsamlı basit ayarların varsayılanları (TASARIM §9.3). Bölüm = 'tetik' | 'hassas' | …
  const VARS = {
    tetik: {
      solTut: { yazi: 'vurgu', isaret: 'sec', bos: 'cark', etkin: 'yok', ui: 'yok' },
      tutMs: 400, masaEk: 'yok', mobilAcilis: 'ikisi', parmakBosta: false,
      klavye: { tetik: 'KeyW', alternatif: 'Shift+KeyW', giris: 'KeyE', yon: 'oklar', birakinca: 'kapat', kisa: 'eski', gecikme: 180 },
    },
    hassas: { esik: 14, balonEsik: 25, ileri: false, dokunSec: true, bekleSec: false, gorselMerkezIptal: true, bekleGeri: { acik: true, ms: 2000 } },
    gorsel: { bulanik: 'hafif', boy: 'orta', buyume: '1.25/0.8', etiket: 'hep', yolIzi: 'dikey', titresim: true, yuvaYon: 'serbest', arti: true },
    fare: { icIce: 'surdur' }, // Akın 12 Ara: basılı tutup çekerek iç içe gez (bırak-yeniden-bas Ayarlar'da)
    kenar: { yan: 'oto', yo: 0.74, gizli: false, boy: 52, soluk: false, yer: 'dikey', birlikte: true, araYok: false, eskiYok: false }, // birlikte: gizlerken Ara / ✂ da çekilir (İ-5); araYok / eskiYok: o yan düğme hiç gösterilmez (İ-8)
    arac: { davranis: 'gir' },
    cizim: { dogrudan: false }, // İ-28/32: sayfaya doğrudan çizim (eski) varsayılan KAPALI; kalem.js K3 gelince AbKalem.cizimIzni() asıl kaynak olur
  };

  function varsayilanDugumler(t) {
    return {
      d_kok: { id: 'd_kok', tur: 'alt', ad: 'Çark', simge: 'i:cark', yuva: { up: 'd_kalem', left: 'd_vsec', right: 'd_secim', down: 'd_gez' }, t, sil: 0 },
      d_kalem: { id: 'd_kalem', tur: 'arac', eylem: 'kalem', t, sil: 0 },
      d_vsec: { id: 'd_vsec', tur: 'arac', eylem: 'vurgula-sec', t, sil: 0 },
      d_secim: { id: 'd_secim', tur: 'arac', eylem: 'secim', t, sil: 0 },
      // İ-25 «sitenin ana geziş tarzı çark»: Gez kümesi (ana sayfa, dersler (son açılanlar), önceki / sonraki kısım) — her bağlamda çalışır
      d_gez: { id: 'd_gez', tur: 'alt', ad: 'Gez', simge: 'i:gez', yuva: { up: 'd_g_ana', left: 'd_g_onceki', right: 'd_g_sonraki', down: 'd_g_ders' }, t, sil: 0 },
      d_g_ana: { id: 'd_g_ana', tur: 'eylem', eylem: 'ana-sayfa', t, sil: 0 },
      d_g_onceki: { id: 'd_g_onceki', tur: 'eylem', eylem: 'akis-onceki', t, sil: 0 },
      d_g_sonraki: { id: 'd_g_sonraki', tur: 'eylem', eylem: 'akis-sonraki', t, sil: 0 },
      d_g_ders: { id: 'd_g_ders', tur: 'arac', eylem: 'dersler', t, sil: 0 },
    };
  }
  function bosDuzen() {
    const D = { v: 1, profilKip: { k: 'ayri', t: 0 }, profiller: {}, dugum: varsayilanDugumler(0), yuvaKip: {} };
    PROFILLER.forEach((p) => { D.profiller[p] = { ana: { kok: 'd_kok', duzen: 'ara-cark', t: 0 } }; });
    return D;
  }
  const nesne = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  function normal(D) {
    const B = bosDuzen();
    if (!nesne(D) || D.v !== 1) return B;
    const o = { v: 1, profilKip: nesne(D.profilKip) ? D.profilKip : B.profilKip, profiller: {}, dugum: {}, yuvaKip: nesne(D.yuvaKip) ? D.yuvaKip : {} };
    PROFILLER.forEach((p) => {
      const P = nesne(D.profiller) && nesne(D.profiller[p]) ? D.profiller[p] : {};
      o.profiller[p] = Object.assign({}, P);
      if (!nesne(o.profiller[p].ana) || !o.profiller[p].ana.kok) o.profiller[p].ana = B.profiller[p].ana;
    });
    // varsayılan düğümler her zaman var (t:0 → kullanıcının her değişikliği kazanır)
    const S = nesne(D.dugum) ? D.dugum : {};
    Object.assign(o.dugum, B.dugum, S);
    // hiç elle değişmemiş (t:0) varsayılan düğüm yeni sürümün varsayılanını alır (c7: kökün boş ↓ yuvası → Gez)
    for (const id of Object.keys(B.dugum)) { const s = S[id]; if (nesne(s) && !(s.t > 0) && !s.sil) o.dugum[id] = B.dugum[id]; }
    return o;
  }

  // Eski anahtarlardan ilk göç (§3.3) — yalnız `ab:cark` hiç yokken; t:1 → bulutta daha yeni düzen varsa o kazanır.
  function goc() {
    const D = bosDuzen(); let degisti = false;
    const sec = (p, b, alan) => { const P = D.profiller[p]; P[b] = Object.assign({}, kopya(VARS[b]), P[b] || {}, alan, { t: 1 }); degisti = true; };
    if (lsOku('ab:vurgusol') === '0') sec('masa', 'tetik', { solTut: Object.assign({}, VARS.tetik.solTut, { yazi: 'yok' }) });
    const kx = jsonOku('ab:kalem-x'); const el = kx && nesne(kx.el) ? kx.el : null;
    if (el && el.taraf === 'sol') PROFILLER.forEach((p) => sec(p, 'kenar', { yan: 'sol' }));
    if (el && el.tekEl) { D.profiller.telefon.ana = { kok: 'd_kok', duzen: 'tek', t: 1 }; degisti = true; }
    const ak = jsonOku('ak-ayar-v1');
    if (ak && ak.fab && ak.fab !== 'kapali') ['telefon', 'tablet'].forEach((p) => { D.profiller[p].ana = { kok: 'd_kok', duzen: 'tek', t: 1 }; degisti = true; });
    const ad = jsonOku('ab:durum');
    if (ad && (ad.kenar || ad.yo != null)) PROFILLER.forEach((p) => sec(p, 'kenar', Object.assign({}, ad.kenar ? { yan: ad.kenar === 'sol' ? 'sol' : 'sag' } : {}, typeof ad.yo === 'number' ? { yo: ad.yo } : {}, ad.gizli ? { gizli: true } : {})));
    return degisti ? D : null;
  }

  let DUZEN = (() => {
    const v = jsonOku(ANAHTAR);
    if (v) return normal(v);
    const g = goc();
    if (g) { lsYaz(ANAHTAR, JSON.stringify(g)); return normal(g); }
    return bosDuzen();
  })();
  function duzenYaz(sessiz) {
    lsYaz(ANAHTAR, JSON.stringify(DUZEN));
    if (!sessiz) olay('duzen', { profil: profil() });
  }
  addEventListener('storage', (e) => { if (e.key === ANAHTAR) { DUZEN = normal(safe(() => JSON.parse(e.newValue), null)); olay('duzen', { profil: profil(), dis: true }); } });

  // ── PROFİL + AYAR ──────────────────────────────────────────────────────────────
  let profilZorla = safe(() => sessionStorage.getItem('ab:cark-profil'), null);
  if (!PROFILLER.includes(profilZorla)) profilZorla = null;
  function profilOto() {
    if (safe(() => matchMedia('(pointer:fine)').matches, true)) return 'masa';
    const k = Math.min(screen.width || innerWidth, screen.height || innerHeight);
    return k < 600 ? 'telefon' : 'tablet';
  }
  function profil() {
    if (DUZEN.profilKip && DUZEN.profilKip.k === 'tek') return 'masa';
    return profilZorla || profilOto();
  }
  function ayarAl(k, p) {
    const i = k.indexOf('.'); const b = i < 0 ? k : k.slice(0, i), a = i < 0 ? null : k.slice(i + 1);
    const P = DUZEN.profiller[p || profil()] || {};
    const s = P[b];
    if (a == null) return Object.assign({}, VARS[b] ? kopya(VARS[b]) : {}, s || {});
    if (s && a in s) return s[a];
    return VARS[b] ? kopya(VARS[b])[a] : undefined;
  }
  function ayarYaz(k, v, p) {
    const i = k.indexOf('.'); if (i < 0) return false;
    const b = k.slice(0, i), a = k.slice(i + 1); p = p || profil();
    const P = DUZEN.profiller[p] || (DUZEN.profiller[p] = {});
    const s = Object.assign({}, VARS[b] ? kopya(VARS[b]) : {}, P[b] || {});
    s[a] = v; s.t = Date.now(); P[b] = s; duzenYaz(); return true;
  }
  const anaAl = (p) => { const P = DUZEN.profiller[p || profil()]; return (P && P.ana) || { kok: 'd_kok', duzen: 'ara-cark' }; };
  const kokId = () => anaAl().kok || 'd_kok';
  // kenar tarafı: ★oto = kalem çekirdeğinin el tarafı (`ab:kalem-x` el.taraf), yoksa sağ
  function yanAl() {
    const y = ayarAl('kenar.yan'); if (y === 'sol' || y === 'sag') return y;
    const X = w.AbKalemX; let t = X && typeof X.al === 'function' ? safe(() => X.al('el.taraf'), null) : null;
    if (t == null) { const kx = jsonOku('ab:kalem-x'); t = kx && kx.el ? kx.el.taraf : null; }
    return t === 'sol' ? 'sol' : 'sag';
  }
  const AYNA = { up: 'up', down: 'down', left: 'right', right: 'left', upLeft: 'upRight', upRight: 'upLeft', downLeft: 'downRight', downRight: 'downLeft' };

  // ── OLAY + İPUCU ───────────────────────────────────────────────────────────────
  function olay(tur, ek) { safe(() => d.dispatchEvent(new CustomEvent('abcark', { detail: Object.assign({ tur }, ek || {}) }))); }
  let ipEl = null, ipZ = 0;
  function ipucu(m, ms) {
    if (!m) return;
    if (!d.body) return;
    stilKur();
    if (!ipEl) { ipEl = ogeYap('div', 'abc-ipucu abi-ui'); ipEl.setAttribute('role', 'status'); }
    ipEl.textContent = m; d.body.appendChild(ipEl);
    ipEl.classList.remove('abc-gor'); void ipEl.offsetWidth; ipEl.classList.add('abc-gor');
    clearTimeout(ipZ); ipZ = setTimeout(() => { if (ipEl) ipEl.classList.remove('abc-gor'); }, ms || 2200);
  }

  // ── EYLEM DEFTERİ (İ-26/27) ────────────────────────────────────────────────────
  const EY = new Map();
  const COZ = []; // [önek, fn(id) → tanım]
  function eylemTanim(id) {
    if (!id) return null;
    if (ELCI && !ELCI.coz) return elciTanim(id); // ELÇİ (A7): çark bir iframe adına açık → eylem o belgede çözülür
    if (EY.has(id)) return EY.get(id);
    for (const [o, f] of COZ) if (id.indexOf(o) === 0) { const t = safe(() => f(id), null); if (t) return Object.assign({ id, kaynak: 'ortak', grup: 'diger', tur: 'eylem' }, t); }
    return null;
  }
  let tazeZ = 0;
  function tazeleSonra() { if (!G.acik || tazeZ) return; tazeZ = requestAnimationFrame(() => { tazeZ = 0; if (G.acik) seviyeTazele(); }); }
  function eylem(id, tanim) {
    if (arguments.length < 2) return eylemTanim(id);
    if (!id || !tanim) return () => {};
    const T = Object.assign({ id, kaynak: 'ortak', grup: 'diger', tur: 'eylem' }, tanim);
    EY.set(id, T); tazeleSonra();
    return () => { if (EY.get(id) === T) { EY.delete(id); tazeleSonra(); } };
  }
  function eylemler(suzgec) {
    const b = baglam();
    const L = [...EY.values()].map((T) => Object.assign({}, T, { uygunMu: uygunMu(T, b) }));
    return typeof suzgec === 'function' ? L.filter(suzgec) : L;
  }
  const uygunMu = (T, b) => { if (!T) return false; if (typeof T.uygun !== 'function') return true; try { return !!T.uygun(b || baglam()); } catch (e) { return false; } };
  function calistir(id, b) {
    if (!ELCI && !G.acik) { const KB = kabukBaglam(); if (KB) { ELCI = KB; try { return calistir(id, b); } finally { if (ELCI === KB) ELCI = null; } } } // ELÇİ: kabuk açıkken baloncuk eylemi içerikte
    const T = eylemTanim(id); b = b || baglam();
    let sonuc = false;
    if (!T || typeof T.calistir !== 'function') ipucu('Bu sayfada yok');
    else if (!uygunMu(T, b)) ipucu(T.yokIpucu || 'Bu sayfada yok');
    else {
      try { sonuc = T.calistir(b) !== false; } catch (e) { safe(() => console.warn('[çark]', id, e)); ipucu('Olmadı: ' + (T.ad || id)); }
    }
    if (sonuc) safe(() => sessionStorage.setItem('ab:cark-son', JSON.stringify({ id, z: Date.now() })));
    olay('calistir', { id, sonuc });
    return sonuc;
  }

  // ── BAĞLAM (§2.3) ──────────────────────────────────────────────────────────────
  let IMLEC = null; // son fare konumu (klavye çarkı imleçte açılır)
  function baglam(n) {
    const p = n || IMLEC || { x: (innerWidth || 800) / 2, y: (innerHeight || 600) / 2 };
    let hedefEl = null;
    try { hedefEl = (d.elementsFromPoint(p.x, p.y) || []).find((e) => !(e.closest && e.closest('.abi-ui, [data-ab-cark]'))) || null; } catch (e) { hedefEl = null; }
    const B = w.AbBeyaz;
    let cizimSayfasi = false;
    if (B && typeof B.acik === 'function' && safe(() => B.acik(), false)) {
      const pen = d.querySelector('.abp[data-abp="ab-beyaz"]');
      if (pen) { const r = pen.getBoundingClientRect(); cizimSayfasi = (p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom) || pen.contains(d.activeElement); }
    }
    return {
      giris: G.giris || null, cihaz: profil(), nokta: { x: p.x, y: p.y },
      sayfa: { tur: d.documentElement.getAttribute('data-ab-cark-kip') === 'uygulama' ? 'react' : 'statik', yol: location.pathname, rota: location.hash, ders: w.KOD_GOR || null, baslik: d.title },
      cizimSayfasi, secimMetni: safe(() => String(getSelection() || ''), ''), hedefEl,
      isaretler: AbCark.secim && AbCark.secim.liste ? safe(() => AbCark.secim.liste(), []) : [],
      ust: G.acik && ust() ? ust().n.id : null,
    };
  }

  // ── HEDEF SINIFLAYICI (§4.6, T7) ───────────────────────────────────────────────
  // vurgu.js solUygun + SEKIL'in kopyası (K1-v gelince ortaktan çağrılır). hedef_es.cjs ikisini eşler.
  const SOL_ENGEL = 'a[href], area[href], button, input, textarea, select, option, label, summary, video, audio, iframe, embed, object, canvas, [draggable="true"], [contenteditable], [role=button], [role=tab], [role=slider], [role=link], [role=menuitem], [role=option], [role=switch], [role=checkbox], [role=radio], [role=scrollbar], [role=separator], [role=gridcell]';
  const SOL_IMLEC = /^(auto|default|text|vertical-text|help)$/;
  function yerelSolUygun(t) {
    if (t.closest(SOL_ENGEL)) return false;
    const g = t.closest('svg'); if (g && !g.closest('mjx-container, .MathJax, .katex, .math')) return false;
    let c = ''; try { c = getComputedStyle(t).cursor || ''; } catch (e) { c = ''; }
    return !c || SOL_IMLEC.test(c);
  }
  const SEKIL = 'canvas, svg, img, video, picture';
  const ETKIN_EK = '.wgt, .elab, .fig3d, .t9h-fab, .t9h-sayfa, canvas, [role=slider], .kb-palet-perde, .kb-palet, [aria-modal=true]';
  // Sitenin kendi pencereleri / menüleri de arayüz (vurgu.js UI listesiyle aynı küme; __abVurgu.UI gelirse o da eklenir).
  const UI_YEREL = '.abi-ui, .ab-balon, .abc-baloncuk, [data-ab-cark], [data-kalem-arayuz], .abv-ui, .abv-p, .abi-sayfa, .abi-kat, .ab-pencere, .ab-menu, .ab-cip, .ab-kulak, .ab-ipucu, .abp-bas, .abp-t, .t9kalem-uc, .t9klavye-menu, .t9klavye-perde, .abm, .abe';
  const uiMi = (t) => {
    if (t.closest(UI_YEREL)) return true;
    const V = w.__abVurgu, u = V && typeof V.UI === 'string' ? V.UI : '';
    return !!(u && safe(() => t.closest(u), null));
  };
  const ORTUK = '.abi-yuzey, .t9kalem-yas, .abi-kapi';
  const YAZI_SEC = 'input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=color]):not([type=file]):not([type=image]), textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], [role=textbox], [role=searchbox], [role=combobox]';
  const yaziAlani = (t) => {
    if (!t || !t.closest) return false;
    if (t.closest(YAZI_SEC)) return true;
    let a = t.shadowRoot && t.shadowRoot.activeElement; // gölge kök içindeki odak (olay hedefi kökün sahibine yeniden yönlenir)
    for (let i = 0; a && i < 8; i++) { if (a.closest && a.closest(YAZI_SEC)) return true; a = a.shadowRoot && a.shadowRoot.activeElement; }
    return false;
  };
  function ilkGercekHedef(x, y) {
    const L = safe(() => d.elementsFromPoint(x, y), []) || [];
    return L.find((e) => !(e.matches && e.matches(ORTUK))) || null;
  }
  function solUygunAl() { const V = w.__abVurgu; return V && typeof V.solUygun === 'function' ? V.solUygun : yerelSolUygun; }
  function secimIcinde(x, y) {
    const s = safe(() => getSelection(), null); if (!s || s.isCollapsed || !s.rangeCount) return false;
    for (let i = 0; i < s.rangeCount; i++) for (const r of s.getRangeAt(i).getClientRects()) if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true;
    return false;
  }
  function isaretAltinda(x, y) {
    const S = AbCark.secim;
    if (S && typeof S.isabet === 'function' && (safe(() => S.isabet(x, y), []) || []).length) return true; // A4: tür başına isabet
    const L = safe(() => d.elementsFromPoint(x, y), []) || [];
    if (L.some((e) => e.matches && e.matches('.abv-kutu, .abv-pin'))) return true;
    const V = w.__abVurgu, K = w.AbKalem;
    if (V && typeof V.isabet === 'function' && (safe(() => V.isabet(x, y), []) || []).length) return true;
    if (K && typeof K.isabet === 'function' && (safe(() => K.isabet(x, y), []) || []).length) return true;
    return false;
  }
  function metinUstu(x, y) {
    let n = null, o = 0;
    try {
      if (d.caretPositionFromPoint) { const p = d.caretPositionFromPoint(x, y); if (p) { n = p.offsetNode; o = p.offset; } }
      else if (d.caretRangeFromPoint) { const r = d.caretRangeFromPoint(x, y); if (r) { n = r.startContainer; o = r.startOffset; } }
    } catch (e) { n = null; }
    if (!n || n.nodeType !== 3 || !n.data.trim()) return false;
    const L = n.data.length, r = d.createRange();
    for (const [a, b] of [[Math.max(0, o - 1), o], [o, Math.min(L, o + 1)]]) {
      if (a >= b) continue;
      r.setStart(n, a); r.setEnd(n, b);
      for (const k of r.getClientRects()) if (x >= k.left - 3 && x <= k.right + 3 && y >= k.top - 3 && y <= k.bottom + 3) return true;
    }
    return false;
  }
  function hedef(x, y, t) {
    t = t && t.nodeType === 1 ? t : ilkGercekHedef(x, y);
    if (!t || t === d.documentElement || t === d.body) return 'bos';
    if (uiMi(t)) return 'ui';
    if (yaziAlani(t) || !solUygunAl()(t) || t.closest(ETKIN_EK)) return 'etkin';
    if (secimIcinde(x, y)) return 'etkin';
    if (isaretAltinda(x, y)) return 'isaret';
    if (t.closest('mjx-container, .MathJax, .katex, .math')) return 'yazi';
    if (metinUstu(x, y)) return 'yazi';
    if (t.closest('img, picture, video, svg, canvas') && t.closest(SEKIL)) return 'yazi'; // IST-011 şekil vurgusu
    return 'bos';
  }

  // ── DÜĞÜM ÇÖZÜMÜ ───────────────────────────────────────────────────────────────
  const SANAL = new Map();
  const KOK_URET = new Map(); // kimlik → (baglam) => {ad, simge, alt:[{yuva, eylem | ad, simge, alt}]}
  function dugumHam(id) {
    if (!id) return null;
    if (SANAL.has(id)) return SANAL.get(id);
    const n = DUZEN.dugum[id];
    return n && !n.sil ? n : null;
  }
  function sanalDugum(vid, o) {
    const n = { id: vid, tur: o.tur || (o.alt ? 'alt' : 'eylem'), eylem: o.eylem, ad: o.ad, simge: o.simge, sanal: true, arti: !!o.arti };
    if (Array.isArray(o.alt)) {
      n.yuva = {};
      for (const s of o.alt) { if (!s || DIRS.indexOf(s.yuva) < 0) continue; const cid = vid + '/' + s.yuva; SANAL.set(cid, sanalDugum(cid, s)); n.yuva[s.yuva] = cid; }
    }
    SANAL.set(vid, n);
    return n;
  }
  function cocuklar(n, T) {
    const out = [], y = n.yuva || {};
    const dolu = DIRS.some((k) => y[k] && y[k] !== '-');
    if (dolu) { for (const dir of DIRS) { const id = y[dir]; if (id && id !== '-' && dugumHam(id)) out.push({ dir, id }); } }
    else if (n.tur === 'arac' && T && typeof T.ozellik === 'function') {
      for (const o of safe(() => T.ozellik(baglam()), []) || []) {
        if (!o || DIRS.indexOf(o.yuva) < 0) continue;
        const vid = 'v:' + n.id + '/' + o.yuva; sanalDugum(vid, o); out.push({ dir: o.yuva, id: vid });
      }
    }
    if (!n.sanal && n.id === kokId() && ayarAl('gorsel.arti') !== false) {
      for (const dir of DIRS) if (y[dir] === '-' && !out.some((c) => c.dir === dir)) { const vid = 'v:arti/' + dir; sanalDugum(vid, { tur: 'eylem', eylem: 'ayarlar-cark', ad: 'Ekle', simge: 'i:arti', arti: true }); out.push({ dir, id: vid }); }
    }
    return out;
  }
  function davranis(n, T) {
    if (n.tur === 'alt') return 'alt';
    const tt = T ? T.tur : n.tur;
    if (tt === 'deger') return 'deger';
    if (n.tur === 'arac' || tt === 'arac') {
      if (ayarAl('arac.davranis') === 'sec') return 'eylem';
      return cocuklar(n, T).length ? 'arac' : 'eylem';
    }
    return 'eylem';
  }
  function yuz(n, T, b) {
    let ad = n.ad || (T && T.ad) || (n.eylem ? n.eylem.replace(/^[a-z-]+:/, '') : '?');
    let simge = n.simge || (T && T.simge) || '';
    let acik = null;
    if (T && typeof T.durum === 'function') { const s = safe(() => T.durum(b), null); if (s) { if (s.ad && !n.ad) ad = s.ad; if (s.simge && !n.simge) simge = s.simge; acik = s.acik == null ? null : !!s.acik; } }
    return { ad, simge, acik };
  }

  // ── GEZGİN DURUMU ──────────────────────────────────────────────────────────────
  const G = { acik: false, yigin: [], giris: null, pid: null, buBasisActi: false, acilis: null, son: null, clickYut: 0, sonKare: null, zaman: 0 };
  let IZ = null, EKRAN = { w: 1024, h: 768 }, O = { d: 84, r: 118, sim: 28, et: 15 };
  const ust = () => G.yigin[G.yigin.length - 1] || null;
  function ekranOlc() { EKRAN = { w: d.documentElement.clientWidth || innerWidth || 1024, h: innerHeight || d.documentElement.clientHeight || 768 }; }
  function olcuHesapla() {
    const p = profil();
    const t = p === 'telefon' ? { d: 76, r: 104, sim: 28, et: 15 } : p === 'tablet' ? { d: 88, r: 124, sim: 30, et: 16 } : { d: 84, r: 118, sim: 28, et: 15 };
    const k = { kucuk: 0.85, orta: 1, buyuk: 1.15 }[ayarAl('gorsel.boy')] || 1;
    let dd = t.d * k, r = t.r * k;
    const tavan = 0.8 * Math.min(EKRAN.w, EKRAN.h);
    if (r * 2 + dd > tavan) { const s = tavan / (r * 2 + dd); dd *= s; r *= s; }
    r = Math.max(GEO ? GEO.SABIT.MIN_RADIUS : 70, r);
    O = { d: Math.round(dd), r: Math.round(r), sim: Math.round(t.sim * Math.min(1, dd / t.d) * (k > 1 ? k : 1)), et: t.et };
  }
  // yöne duyarlı kıstırma: yalnız parçası olan yanlarda yer ayrılır (tek el çeyreği, kenardaki baloncuk) → çark parmağın / imlecin yerine yakın açılır (İ-14)
  const merkezKistir = (p, sv) => {
    const m = GEO.merkezKistir(p, EKRAN, O.r, O.d);
    const yon = sv && sv.cocuk && sv.cocuk.size ? [...sv.cocuk.keys()] : null;
    if (!yon) return m;
    const pay = GEO.SABIT.EDGE_MARGIN, yd = O.d / 2, MR = 28;
    let xlo = MR + pay, xhi = EKRAN.w - MR - pay, ylo = MR + pay, yhi = EKRAN.h - MR - pay;
    for (const dir of yon) {
      const v = GEO.DIR_VECTORS[dir]; if (!v) continue;
      const ox = v.dx * O.r, oy = v.dy * O.r;
      xlo = Math.max(xlo, pay + yd - ox); xhi = Math.min(xhi, EKRAN.w - pay - yd - ox);
      ylo = Math.max(ylo, pay + yd - oy); yhi = Math.min(yhi, EKRAN.h - pay - yd - oy);
    }
    const k = (v, lo, hi, yedek) => (lo > hi ? yedek : Math.min(hi, Math.max(lo, v)));
    return { x: k(p.x, xlo, xhi, m.x), y: k(p.y, ylo, yhi, m.y) };
  };
  // baloncuktan açılış: baloncuk tarafındaki parça baloncuğun üstüne düşmesin (ikinci dokunuş istemeden o parçayı seçmesin)
  function kacinMerkez(m, k, sv) {
    if (!k || anaAl().duzen === 'tek') return m;
    const bx = k.left + k.width / 2, pay = O.r + O.d / 2 + 6;
    const x = bx > EKRAN.w / 2 ? Math.min(m.x, k.left - pay) : Math.max(m.x, k.right + pay);
    const m2 = merkezKistir({ x, y: m.y }, sv);
    return Math.abs(m2.x - x) < 1 ? m2 : m;
  }
  function izleyiciKur() {
    const tekEl = anaAl().duzen === 'tek';
    const bg = ayarAl('hassas.bekleGeri') || {};
    const fareSurdur = G.giris === 'fare' && ayarAl('fare.icIce') === 'surdur';
    IZ = new GEO.Izleyici({
      ekran: EKRAN, yaricap: O.r, boyut: O.d, esik: +ayarAl('hassas.esik') || 14,
      ileriAcik: !!ayarAl('hassas.ileri') || fareSurdur, bekleSec: !!ayarAl('hassas.bekleSec'),
      bekleGeri: bg.acik !== false, bekleGeriMs: +bg.ms || 2000, bekleGeriKapsam: 'merkez', dokunSec: ayarAl('hassas.dokunSec') !== false,
      gorselMerkezIptal: tekEl ? false : ayarAl('hassas.gorselMerkezIptal') !== false, gorselMerkezR: GEO.SABIT.CENTER_SNAP_R,
      dortYuva: !tekEl && ayarAl('gorsel.yuvaYon') === 'asal',
    });
  }
  function seviyeKur(n) {
    const T = n.eylem ? eylemTanim(n.eylem) : null;
    const dv = davranis(n, T);
    const sv = { n, T, dv, cocuk: new Map(), geo: null };
    if (dv === 'deger' && T && T.deger) {
      const D = T.deger; const v = +safe(() => D.al(), D.min);
      sv.geo = { anahtar: n.id, deger: { baslangic: isFinite(v) ? v : D.min, min: D.min, max: D.max, eksen: D.eksen === 'x' ? 'right' : 'up', adimPx: D.adimPx || 26 } };
    } else {
      const b = baglam(G.acilis); const ops = [];
      const ayna = anaAl().duzen === 'tek' && yanAl() === 'sol'; // tek el solak: başparmak çeyreği aynalanır (§6.3)
      for (const c0 of cocuklar(n, T)) {
        const c = ayna ? { id: c0.id, dir: AYNA[c0.dir] || c0.dir } : c0;
        const cn = dugumHam(c.id); if (!cn) continue;
        const cT = cn.eylem ? eylemTanim(cn.eylem) : null; const cdv = davranis(cn, cT);
        const uygun = cn.tur === 'alt' || uygunMu(cT, b);
        sv.cocuk.set(c.dir, { n: cn, T: cT, dv: cdv, uygun, yuz: yuz(cn, cT, b) });
        ops.push({ key: c.dir, dir: c.dir, advance: cdv === 'alt' || cdv === 'arac' || cdv === 'deger', danger: !!(cT && cT.tehlikeli) });
      }
      sv.geo = { anahtar: n.id, secenekler: ops };
    }
    return sv;
  }
  function seviyeTazele() { // eylem tanımları sonradan geldi: aynı merkezde yeniden kur
    const sv = ust(); if (!sv) return;
    const yeni = seviyeKur(sv.n); G.yigin[G.yigin.length - 1] = yeni;
    if (!IZ.basili) IZ.seviyeDegistir(yeni.geo, null, IZ.merkez);
    else IZ._seviyeKur(yeni.geo);
    ciz(true);
  }

  // ── AÇ / KAPAT ─────────────────────────────────────────────────────────────────
  function ac(nokta, kok, o) {
    o = o || {};
    if (!GEO) { geoYukle(() => ac(nokta, kok, o)); return false; }
    if (!d.body) return false;
    if (UST && !KABUK_ANA && !o.elci && d.documentElement.classList.contains('ab-kabuk-acik') && d.documentElement.classList.contains('abc-kabuk-kendi')) return false; // kabuk kendi çarkını taşıyor: üstte görünmez çark açılmaz
    domKur();
    if (G.acik) kapat('yeniden');
    ELCI = o.elci || kabukBaglam(); // ELÇİ (A7): iframe adına açılış (ya da kabuk içeriği) → eylemler o belgede
    if (kok && KOK_URET.has(kok) && !dugumHam(kok)) { // kodla üretilen bağlam kökü (ör. baglam:secim); kullanıcı aynı kimlikle düğüm kurduysa o geçer
      const o2 = safe(() => KOK_URET.get(kok)(baglam(nokta)), null);
      if (o2) sanalDugum(kok, Object.assign({ tur: 'alt' }, o2));
    }
    const kn = dugumHam(kok || kokId()) || dugumHam('d_kok');
    if (!kn) return false;
    safe(() => { const M = w.AbMenu; if (M && M.acik && M.kapat) M.kapat(); });
    const t0 = simdi(); safe(() => performance.mark('abc-ac'));
    ekranOlc();
    G.giris = o.giris || 'fare';
    olcuHesapla(); izleyiciKur();
    const p = nokta || IMLEC || { x: EKRAN.w / 2, y: EKRAN.h / 2 };
    G.acik = true; G.yigin = []; G.buBasisActi = false; G.pid = null; G.acilis = { x: p.x, y: p.y }; G.son = { x: p.x, y: p.y };
    const sv = seviyeKur(kn); G.yigin.push(sv);
    IZ.ac(sv.geo, kacinMerkez(merkezKistir(p, sv), o.kacin, sv));
    gorselUygula();
    PERDE.classList.add('abc-acik'); PERDE.setAttribute('aria-hidden', 'false');
    ciz(true);
    requestAnimationFrame(() => { G.sonKare = simdi() - t0; safe(() => performance.mark('abc-kare')); });
    duyur();
    olay('ac', { giris: G.giris, neden: o.neden || '' });
    return true;
  }
  function kapat(neden) {
    if (!G.acik) return false;
    G.acik = false; G.pid = null; zamanDur(); if (IZ) IZ.kapat(); G.yigin = []; SANAL.clear();
    if (PERDE) {
      PERDE.classList.remove('abc-acik'); PERDE.setAttribute('aria-hidden', 'true');
      for (const dir of DIRS) PARCA[dir].classList.remove('abc-var', 'abc-secili');
      IZDIV.hidden = true;
    }
    elciKapandi(); // ELÇİ: bağlam, seçilen eylem çalışana dek (iki kare) korunur
    olay('kapat', { giris: G.giris, neden: neden || '' });
    return true;
  }
  function kapatSonra(neden, fn) { kapat(neden); requestAnimationFrame(() => safe(fn)); }
  function gir(n, p) {
    const sv = seviyeKur(n); G.yigin.push(sv);
    IZ.seviyeDegistir(sv.geo, p, merkezKistir(p, sv));
    ciz(true);
    olay('seviye', { yol: G.yigin.map((s) => s.n.id) });
  }
  function cik(p, hedefUzunluk) {
    const n = Math.max(1, hedefUzunluk == null ? G.yigin.length - 1 : hedefUzunluk);
    while (G.yigin.length > n) G.yigin.pop();
    const sv = seviyeKur(ust().n); G.yigin[G.yigin.length - 1] = sv; // taze durum (geçiş yüzleri)
    p = p || IZ.merkez;
    IZ.seviyeDegistir(sv.geo, p, merkezKistir(p, sv));
    ciz(true);
    olay('seviye', { yol: G.yigin.map((s) => s.n.id) });
  }
  function geri(p) { if (G.yigin.length > 1) cik(p); else kapat('geri'); }
  function secAraci(c) { if (c.T && typeof c.T.sec === 'function') safe(() => c.T.sec(baglam(G.acilis))); }
  function aracBitir(sv) { const id = sv.n.eylem, b = baglam(G.acilis); kapatSonra('arac', () => calistir(id, b)); }
  function titre() { if (ayarAl('gorsel.titresim') !== false && G.giris !== 'fare' && G.giris !== 'klavye') safe(() => navigator.vibrate && navigator.vibrate(8)); }

  // Sonuç işleme (§4.2) — bütün sürücüler ortak.
  function sonucIsle(r, n) {
    if (!r || !G.acik) return;
    const sv = ust(); n = n || IZ.merkez;
    switch (r.tur) {
      case 'sec': case 'ileri': {
        const c = sv && sv.cocuk.get(r.anahtar);
        if (!c) return;
        titre();
        if (c.dv === 'alt' || c.dv === 'arac' || c.dv === 'deger') { if (c.dv === 'arac') secAraci(c); gir(c.n, n); return; }
        if (r.tur === 'sec') { const id = c.n.eylem, b = baglam(G.acilis); kapatSonra('sec', () => calistir(id, b)); }
        return;
      }
      case 'deger': {
        const T = sv && sv.T; if (T && T.deger) safe(() => T.deger.yaz(r.deger));
        olay('calistir', { id: T ? T.id : null, sonuc: true, deger: r.deger });
        kapat('deger'); return;
      }
      case 'geri': geri(n); return;
      case 'bos': {
        const M = IZ.merkez || n, uz = Math.hypot(n.x - M.x, n.y - M.y);
        if (r.dokunus) {
          if (uz <= 46) { if (sv.dv === 'arac') aracBitir(sv); else geri(n); }
          else if (uz > O.r + O.d / 2 + 14) kapat('dis');
          return;
        }
        if (sv.dv === 'arac') { aracBitir(sv); return; }
        if (G.buBasisActi) kapat('bos');
        return;
      }
      case 'yok': if (r.dokunus) kapat('dis'); return;
      default:
    }
  }

  // ── ÇİZİCİ ─────────────────────────────────────────────────────────────────────
  const SVG_YOL = {
    kalem: 'M4 20l4-1 11-11-3-3L5 16z M14 6l3 3', vurgu: 'M4 20h7 M9 17l-3-3 9-9 3 3z M6 14l-2 4', secim: 'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
    ara: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M16 16l4 4', kirp: 'M6 2v14h14 M2 6h14v14', not: 'M5 4h14v10l-6 6H5z M13 20v-6h6',
    notlarim: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z M5 18a2 2 0 0 1 2-2h12', tam: 'M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5',
    pencere: 'M3 5h18v14H3z M3 9h18', menu: 'M4 6h16 M4 12h16 M4 18h16', geri: 'M15 5l-7 7 7 7', ileri: 'M9 5l7 7-7 7',
    ev: 'M3 11l9-7 9 7 M5 10v10h14V10', gez: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M15.5 8.5l-2 5-5 2 2-5z', ders: 'M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2z M5 20V5 M9 7h6', cark: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
    renk: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', kalinlik: 'M4 7h16 M4 12h16 M4 17h16', silgi: 'M8 20h12 M5 15l9-9 5 5-7 7H8z',
    sekil: 'M4 4h7v7H4z M14 17.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0 M4 20l3.5-6 3.5 6z', arti: 'M12 5v14 M5 12h14', gecis: 'M4 8h14l-3-3 M20 16H6l3 3',
    tema: 'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z', terim: 'M4 6h16 M4 12h10 M4 18h7', diger: 'M6 12h.01 M12 12h.01 M18 12h.01',
    akis: 'M7 5l12 7-12 7z', sinav: 'M9 11l2 2 4-4 M4 4h16v16H4z', klavye: 'M3 7h18v10H3z M7 11h.01 M11 11h.01 M15 11h.01 M7 14h10',
    isaret: 'M6 3h12v18l-6-4-6 4z', beyaz: 'M6 3h9l4 4v14H6z M15 3v4h4', geriAl: 'M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3',
    yinele: 'M15 14l5-5-5-5 M20 9H10a6 6 0 0 0 0 12h3', yuzen: 'M8 8h12v12H8z M4 16V4h12', kenar: 'M15 3v18 M3 3h18v18H3z', akici: 'M4 7h10 M4 12h16 M4 17h12',
  };
  function simgeHtml(s) {
    if (!s) return '';
    if (s.indexOf('r:') === 0) return '<i class="abc-renk" data-ab-cark="" style="background:' + esc(s.slice(2).replace(/[^#\w(),.% -]/g, '')) + '"></i>';
    if (s.indexOf('i:') === 0) { const y = SVG_YOL[s.slice(2)]; if (y) return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + y + '"/></svg>'; return ''; }
    return '<b>' + esc(s.slice(0, 2)) + '</b>';
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function ogeYap(tag, cls) { const e = d.createElement(tag); e.className = cls; e.setAttribute('data-ab-cark', ''); return e; }

  let STIL = null;
  function stilKur() {
    if (STIL || !d.head) return;
    STIL = d.createElement('style'); STIL.id = 'abc-stil';
    STIL.textContent = `
.abc-perde{position:fixed;inset:0;z-index:2147483620;visibility:hidden;pointer-events:none;opacity:0;transition:opacity 80ms linear;touch-action:none;-webkit-user-select:none;user-select:none;
  font-family:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--abc-acc:var(--acc,#2563eb);--abc-zemin:rgba(255,255,255,.96);--abc-yazi:#0f172a;--abc-ort:rgba(3,14,26,.18);--abc-bl:6px}
.abc-perde.abc-acik{visibility:visible;pointer-events:auto;opacity:1;background:var(--abc-ort);-webkit-backdrop-filter:blur(var(--abc-bl));backdrop-filter:blur(var(--abc-bl))}
.abc-perde.abc-bl-yok.abc-acik{-webkit-backdrop-filter:none;backdrop-filter:none}
.abc-parca{position:absolute;left:0;top:0;width:var(--abc-d);height:var(--abc-d);pointer-events:none}
.abc-ic{position:absolute;inset:0;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-sizing:border-box;padding:4px 5px;
  background:var(--abc-zemin);border:2px solid var(--abc-acc);color:var(--abc-yazi);box-shadow:0 4px 14px rgba(15,23,42,.22);text-align:center;
  opacity:0;transform:scale(.85);transition:transform 120ms cubic-bezier(.2,.8,.2,1),opacity 120ms linear,background-color 110ms,color 110ms;transition-delay:calc(var(--i,0) * 15ms)}
.abc-parca.abc-var .abc-ic{opacity:1;transform:scale(var(--s,1))}
.abc-parca.abc-secili .abc-ic{background:var(--abc-acc);color:#fff;box-shadow:0 0 18px var(--abc-acc);transition-delay:0ms}
.abc-parca.abc-soluk .abc-ic{border-style:dashed;color:#64748b}
.abc-parca.abc-soluk.abc-var .abc-ic{opacity:.62}
.abc-parca.abc-tehlike .abc-ic{border-color:#ef4444}
.abc-parca.abc-acik-dur .abc-ic::after{content:"";position:absolute;right:9px;top:9px;width:9px;height:9px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 2px #fff}
.abc-simge{display:flex;align-items:center;justify-content:center;width:var(--abc-sim);height:var(--abc-sim);flex:none}
.abc-simge svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abc-renk{display:block;width:78%;height:78%;border-radius:50%;box-shadow:0 0 0 2px #fff,0 0 0 3px rgba(15,23,42,.25)}
.abc-simge b{font-size:calc(var(--abc-sim) * .8);line-height:1;font-weight:700}
.abc-ad{font-size:var(--abc-et);font-weight:600;line-height:1.1;max-width:calc(var(--abc-d) - 10px);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.abc-perde.abc-et-sec .abc-parca:not(.abc-secili) .abc-ad{display:none}
.abc-ok{position:absolute;width:14px;height:14px;line-height:14px;font-size:12px;font-style:normal;text-align:center;color:var(--abc-acc);opacity:0;transition:opacity 120ms;
  left:calc(50% - 7px + var(--ox) * (var(--abc-d) / 2 + 9px));top:calc(50% - 7px + var(--oy) * (var(--abc-d) / 2 + 9px))}
.abc-parca.abc-var .abc-ok{opacity:.9}
.abc-orb{position:absolute;left:0;top:0;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(255,255,255,.9);border:2px solid rgba(37,99,235,.35);
  display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;color:#1e3a8a;box-shadow:0 2px 10px rgba(15,23,42,.18);pointer-events:none;transition:transform 90ms ease-out}
.abc-orb.abc-kilit{background:#1e3a8a;color:#fff}
.abc-orb.abc-deger{width:84px;height:84px;margin:-42px 0 0 -42px;font-size:26px}
.abc-rozet{position:absolute;left:0;top:0;transform:translate(-50%,0);padding:5px 12px;border-radius:14px;background:#0f172a;color:#fff;font-size:14px;font-weight:600;white-space:nowrap;pointer-events:none;max-width:70vw;overflow:hidden;text-overflow:ellipsis}
.abc-rozet:empty{display:none}
.abc-parca.abc-ileri::after{content:'›';position:absolute;right:1px;top:1px;width:19px;height:19px;line-height:17px;border-radius:50%;background:var(--abc-acc,#2563eb);color:#fff;font-size:15px;font-weight:700;text-align:center;box-shadow:0 1px 3px rgba(15,23,42,.3);opacity:0;transition:opacity 120ms}
.abc-parca.abc-ileri.abc-var::after{opacity:1}
.abc-lej{position:absolute;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:92vw;padding:6px 12px;border-radius:12px;background:rgba(15,23,42,.86);color:#fff;font-size:13px;line-height:1.4;text-align:center;pointer-events:none}
.abc-lej:empty{display:none}
.abc-iz{position:absolute;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px;pointer-events:auto}
.abc-iz[hidden]{display:none}
.abc-cip{display:flex;align-items:center;gap:6px;height:44px;padding:0 12px 0 8px;border-radius:22px;background:rgba(255,255,255,.94);color:#0f172a;border:1px solid rgba(15,23,42,.15);font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 2px 8px rgba(15,23,42,.15)}
.abc-cip .abc-simge{--abc-sim:22px}
.abc-cip span{max-width:96px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.abc-cip.abc-son{background:var(--abc-acc);color:#fff;border-color:transparent}
.abc-canli{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.abc-tut{position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3px solid var(--acc,#2563eb);opacity:0;pointer-events:none;z-index:2147483621;transform:scale(.4)}
.abc-tut.abc-dol{animation:abc-dol var(--abc-tsure,200ms) linear forwards}
@keyframes abc-dol{from{opacity:.25;transform:scale(.4)}to{opacity:.9;transform:scale(1)}}
.abc-ipucu{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,8px);z-index:2147483627;padding:8px 14px;border-radius:12px;background:#0f172a;color:#fff;
  font:600 14px/1.3 "IBM Plex Sans",system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity 140ms,transform 140ms;max-width:86vw}
.abc-ipucu.abc-gor{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion: reduce){.abc-ic,.abc-orb,.abc-ok{transition:opacity 60ms linear!important;transition-delay:0ms!important}.abc-ic{transform:none!important}.abc-tut.abc-dol{animation:none;opacity:.8;transform:none}}
`;
    d.head.appendChild(STIL);
  }

  let PERDE = null, ORB = null, ROZET = null, IZDIV = null, CANLI = null, TUTEL = null, LEJ = null;
  const PARCA = {};
  function domKur() {
    if (PERDE || !d.body) return;
    stilKur();
    PERDE = ogeYap('div', 'abc-perde abi-ui');
    PERDE.setAttribute('role', 'menu'); PERDE.setAttribute('aria-hidden', 'true'); PERDE.setAttribute('aria-label', 'Çark');
    DIRS.forEach((dir, i) => {
      const p = ogeYap('div', 'abc-parca'); p.dataset.yon = dir; p.setAttribute('role', 'menuitem');
      const v = GEO ? GEO.DIR_VECTORS[dir] : { dx: 0, dy: 0 };
      p.style.setProperty('--ox', v.dx); p.style.setProperty('--oy', v.dy); p.style.setProperty('--i', String(i));
      p.innerHTML = '<div class="abc-ic" data-ab-cark=""><span class="abc-simge" data-ab-cark=""></span><span class="abc-ad" data-ab-cark=""></span></div><i class="abc-ok" data-ab-cark="">' + (GEO ? GEO.DIR_ARROWS[dir] : '') + '</i>';
      PERDE.appendChild(p); PARCA[dir] = p;
    });
    ORB = ogeYap('div', 'abc-orb'); ROZET = ogeYap('div', 'abc-rozet'); IZDIV = ogeYap('div', 'abc-iz'); IZDIV.hidden = true;
    CANLI = ogeYap('div', 'abc-canli'); CANLI.setAttribute('aria-live', 'polite');
    LEJ = ogeYap('div', 'abc-lej');
    PERDE.append(ORB, ROZET, IZDIV, LEJ, CANLI);
    d.body.appendChild(PERDE);
  }
  function gorselUygula() {
    const P = PERDE.style;
    P.setProperty('--abc-d', O.d + 'px'); P.setProperty('--abc-sim', O.sim + 'px'); P.setProperty('--abc-et', O.et + 'px');
    const bl = zayifCihaz() ? 'karartma' : ayarAl('gorsel.bulanik');
    const tablo = { yok: ['rgba(3,14,26,.08)', '0px'], hafif: ['rgba(3,14,26,.18)', '6px'], guclu: ['rgba(3,14,26,.24)', '12px'], karartma: ['rgba(3,14,26,.45)', '0px'] };
    const [ort, px] = tablo[bl] || tablo.hafif;
    P.setProperty('--abc-ort', ort); P.setProperty('--abc-bl', px);
    PERDE.classList.toggle('abc-bl-yok', px === '0px');
    PERDE.classList.toggle('abc-et-sec', ayarAl('gorsel.etiket') === 'secilince');
  }
  let ZAYIF = null;
  function zayifCihaz() {
    if (ZAYIF != null) return ZAYIF;
    const X = w.AbKalemX; const xc = X && typeof X.cihaz === 'function' ? safe(() => X.cihaz(), null) : null;
    ZAYIF = !!((xc && xc.zayif) || (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || safe(() => matchMedia('(prefers-reduced-transparency: reduce)').matches, false));
    return ZAYIF;
  }
  function buyume() { const [a, b] = String(ayarAl('gorsel.buyume') || '1.25/0.8').split('/').map(Number); return { secili: a || 1.25, diger: b || 0.8 }; }

  // tam=true: seviye değişti (içerik + konum + giriş canlandırması). false: yalnız seçim / orb.
  function ciz(tam) {
    const sv = ust(); if (!sv || !PERDE) return;
    const M = IZ.merkez; const deger = sv.dv === 'deger';
    const sec = deger ? null : IZ.anahtar;
    const olc = deger ? {} : GEO.vurguOlcekleri(sv.geo.secenekler, sec, buyume());
    const b = tam ? baglam(G.acilis) : null;
    for (const dir of DIRS) {
      const p = PARCA[dir], c = sv.cocuk.get(dir);
      if (!c || deger) { if (tam) { p.classList.remove('abc-var', 'abc-secili', 'abc-ileri'); p.setAttribute('aria-hidden', 'true'); } continue; }
      if (tam) {
        const y = c.yuz = yuz(c.n, c.T, b);
        p.querySelector('.abc-simge').innerHTML = simgeHtml(y.simge) || simgeHtml((y.ad || '?').slice(0, 1));
        p.querySelector('.abc-ad').textContent = y.ad;
        p.setAttribute('aria-hidden', 'false'); p.setAttribute('aria-label', y.ad + ', ' + YON_AD[dir]);
        p.classList.toggle('abc-soluk', !c.uygun); p.classList.toggle('abc-tehlike', !!(c.T && c.T.tehlikeli));
        p.classList.toggle('abc-acik-dur', y.acik === true);
        p.classList.toggle('abc-ileri', c.dv === 'alt' || c.dv === 'arac' || c.dv === 'deger'); // › = seçince içine girilir (alt menü / araç ayarı / değer)
        const pos = GEO.optionPosition(dir, M, EKRAN, O.r, O.d);
        p.style.transform = 'translate(' + pos.left + 'px,' + pos.top + 'px)';
        p.classList.remove('abc-var');
      }
      p.style.setProperty('--s', String(olc[dir] || 1));
      p.classList.toggle('abc-secili', dir === sec);
    }
    if (tam) { // giriş canlandırması bir kare sonra (önceki seviyenin solması ile aynı karede birleşmesin)
      const sira = G.yigin.length;
      requestAnimationFrame(() => { if (!G.acik || G.yigin.length !== sira) return; for (const dir of DIRS) if (sv.cocuk.has(dir) && !deger) PARCA[dir].classList.add('abc-var'); });
    }
    orbCiz(sv, sec);
    if (tam) { izCiz(); lejCiz(sv); }
  }
  function orbCiz(sv, sec, orbOff) {
    const M = IZ.merkez; const deger = sv.dv === 'deger'; const D = IZ.deger;
    const off = orbOff || { x: 0, y: 0 };
    ORB.style.transform = 'translate(' + (M.x + off.x * 0.35) + 'px,' + (M.y + off.y * 0.35) + 'px)';
    ORB.classList.toggle('abc-deger', deger);
    const kilit = !!(IZ.durum().centerLock);
    ORB.classList.toggle('abc-kilit', kilit);
    let rozet = '';
    if (deger && D) {
      const T = sv.T || {}; const birim = (T.deger && T.deger.birim) || '';
      const g = T.deger && typeof T.deger.goster === 'function' ? safe(() => T.deger.goster(D.canli), D.canli) : D.canli + (birim ? ' ' + birim : '');
      ORB.textContent = String(g).replace(/\s*px$/, '');
      rozet = (yuz(sv.n, sv.T, null).ad || 'Değer') + ': ' + g + '  ·  ↑ artır  ↓ azalt';
    } else {
      ORB.textContent = kilit || G.yigin.length > 1 ? '↩' : '';
      const c = sec ? sv.cocuk.get(sec) : null;
      const cad = c ? ((c.yuz && c.yuz.ad) || '') : '';
      if (kilit) rozet = G.yigin.length > 1 ? 'Bırak: geri' : 'Bırak: kapat';
      else if (c && c.dv === 'alt') rozet = cad + ' › içine gir';
      else if (c && c.dv === 'arac') rozet = cad + ' › seç, ayarları aç';
      else if (c && c.dv === 'deger') rozet = cad + ' › ayarla';
      else if (c) rozet = 'Bırak: ' + cad;
      else if (sv.dv === 'arac' && IZ.basili) rozet = 'Bırak: ' + yuz(sv.n, sv.T, null).ad;
      else if (IZ.basili && G.buBasisActi) rozet = 'Bırak: vazgeç';
    }
    ROZET.textContent = rozet;
    ROZET.style.transform = 'translate(calc(' + M.x + 'px - 50%),' + (M.y + (deger ? 56 : 48)) + 'px)';
  }
  // Açıklama satırı (c11): çarkın dili her seviyede aynı cümleyle üstte durur; «ne yapınca ne olur» ezber gerektirmez.
  function lejCiz(sv) {
    if (!LEJ) return;
    if (ayarAl('gorsel.aciklama') === false) { LEJ.textContent = ''; return; }
    let m;
    if (sv.dv === 'deger') m = 'Yukarı: artır  ·  aşağı: azalt  ·  bırak: uygula  ·  dışına dokun: vazgeç';
    else if (sv.dv === 'arac') m = 'Ortaya dokun: ' + yuz(sv.n, sv.T, null).ad + ' ile başla  ·  çevresi: ayarları  ·  dışına dokun: kapat';
    else if (G.yigin.length > 1) m = 'Çek ya da dokun: seç  ·  › işaretli: içine girilir  ·  ortadaki ↩: geri  ·  dışına dokun: kapat';
    else m = 'Çek ya da dokun: seç  ·  › işaretli: içine girilir  ·  dışına dokun: kapat';
    LEJ.textContent = m;
  }
  function izCiz() {
    const kip = ayarAl('gorsel.yolIzi');
    if (G.yigin.length < 2 || kip === 'kapali') { IZDIV.hidden = true; IZDIV.innerHTML = ''; return; }
    const M = IZ.merkez;
    IZDIV.innerHTML = G.yigin.map((s, i) => {
      const y = yuz(s.n, s.T, null); const ad = i === 0 ? 'Çark' : y.ad;
      return '<button type="button" class="abc-cip' + (i === G.yigin.length - 1 ? ' abc-son' : '') + '" data-ab-cark="" data-i="' + (i + 1) + '"><span class="abc-simge" data-ab-cark="">' + (simgeHtml(i === 0 ? 'i:cark' : y.simge) || '') + '</span><span data-ab-cark="">' + esc(ad) + '</span></button>';
    }).join('');
    IZDIV.hidden = false;
    if (kip === 'yatay') {
      IZDIV.style.cssText = 'top:auto;bottom:calc(18px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);flex-direction:row';
    } else {
      const sagda = M.x > EKRAN.w / 2;
      IZDIV.style.cssText = sagda ? 'left:14px;right:auto' : 'right:14px;left:auto';
    }
  }
  function duyur() {
    const sv = ust(); if (!sv || !CANLI) return;
    const L = []; for (const [dir, c] of sv.cocuk) L.push(YON_AD[dir] + ' ' + ((c.yuz && c.yuz.ad) || ''));
    CANLI.textContent = 'Çark açık: ' + L.join(', ');
  }

  // ── İŞARETÇİ SÜRÜCÜLERİ (fare basılı tut + perde + baloncuk) ───────────────────
  let zamanZ = 0;
  function zamanBaslat() {
    zamanDur();
    zamanZ = setInterval(() => {
      if (!G.acik || !IZ || !IZ.basili) { zamanDur(); return; }
      const zo = IZ.zaman(simdi());
      if (zo) olayIsle(zo, G.son);
    }, 50);
  }
  function zamanDur() { if (zamanZ) { clearInterval(zamanZ); zamanZ = 0; } }
  function olayIsle(o, p) {
    if (!o) return;
    if (o.tur === 'merkezKilidi') { ciz(false); return; }
    if (o.tur === 'sec' || o.tur === 'ileri') sonucIsle(o, p);
  }
  const yutP = (e) => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); };

  function perdeBas(e) {
    const x = e.clientX, y = e.clientY;
    if (G.pid != null && G.pid !== e.pointerId) { yutP(e); return; } // ikinci parmak yok sayılır
    const cip = e.target && e.target.closest ? e.target.closest('.abc-cip') : null;
    if (cip) { yutP(e); cik({ x: IZ.merkez.x, y: IZ.merkez.y }, +cip.dataset.i); return; }
    if (e.pointerType === 'mouse' && e.button !== 0) { yutP(e); return; }
    if (e.pointerType === 'pen' && (e.buttons & 2)) { yutP(e); return; } // S Pen yan tuşu: hiçbir şey
    G.pid = e.pointerId; G.buBasisActi = false; G.son = { x, y };
    IZ.bas(x, y, simdi()); zamanBaslat();
    safe(() => PERDE.setPointerCapture(e.pointerId));
    ciz(false);
    yutP(e);
  }
  function perdeHareket(e) {
    if (G.pid !== e.pointerId || !IZ.basili) return;
    if (e.pointerType === 'pen' && e.buttons === 0) return; // havada kalem
    const L = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    const list = L.length ? L : [e];
    let degisti = false, orbOff = null;
    for (const c of list) {
      const r = IZ.hareket(c.clientX, c.clientY, simdi());
      G.son = { x: c.clientX, y: c.clientY };
      if (r.olay) { olayIsle(r.olay, G.son); if (!G.acik || !IZ.basili) return; }
      if (r.degisti || r.yenidenOrtalandi) degisti = true;
      if (r.orb) orbOff = r.orb;
    }
    const sv = ust(); if (!sv) return;
    if (degisti) { ciz(false); if (IZ.anahtar) titre(); }
    else orbCiz(sv, IZ.anahtar, orbOff);
    if (degisti && orbOff) orbCiz(sv, IZ.anahtar, orbOff);
    yutP(e);
  }
  function perdeBirak(e) {
    if (G.pid !== e.pointerId) return;
    const x = e.clientX, y = e.clientY;
    G.pid = null; zamanDur();
    const r = IZ.birak(x, y, simdi());
    G.clickYut = simdi();
    yutP(e);
    sonucIsle(r, { x, y });
    G.buBasisActi = false;
    if (G.acik) ciz(false);
    safe(() => PERDE.releasePointerCapture(e.pointerId));
  }

  // fare: boşta basılı tut (§4.4)
  let TUT = null;
  function tutIptal() {
    if (!TUT) return;
    clearTimeout(TUT.z); clearTimeout(TUT.hz);
    if (TUTEL) TUTEL.classList.remove('abc-dol');
    if (TUTEL && TUTEL.isConnected) TUTEL.remove();
    TUT = null;
  }
  function baslatTut(e, karar, ms, giris) {
    tutIptal();
    if (!GEO) { geoYukle(() => {}); return false; }
    const tutMs = ms || +ayarAl('tetik.tutMs') || 400;
    const aj = new GEO.AcmaJesti({ esik: null, tutMs, iptalEsik: 8 });
    const x = e.clientX, y = e.clientY;
    aj.bas(x, y, simdi());
    TUT = { aj, pid: e.pointerId, karar, x, y, son: { x, y }, giris: giris || 'fare' };
    TUT.hz = setTimeout(() => { if (!TUT) return; stilKur(); if (!TUTEL) TUTEL = ogeYap('div', 'abc-tut abi-ui'); TUTEL.style.left = TUT.son.x + 'px'; TUTEL.style.top = TUT.son.y + 'px'; TUTEL.style.setProperty('--abc-tsure', Math.max(60, tutMs - 200) + 'ms'); d.body.appendChild(TUTEL); void TUTEL.offsetWidth; TUTEL.classList.add('abc-dol'); }, 200);
    TUT.z = setTimeout(tutTik, tutMs);
    return true;
  }
  function tutTik() {
    if (!TUT) return;
    const r = TUT.aj.zaman(simdi());
    if (!r || r.tur !== 'ac') { if (TUT.aj.durgun) TUT.z = setTimeout(tutTik, 20); else tutIptal(); return; }
    const T = TUT; tutIptal();
    safe(() => { const s = getSelection(); if (s && !s.isCollapsed) s.removeAllRanges(); });
    if (!UST) { elciTut(T); return; } // ELÇİ (A7): iframe → üst belgenin çarkı
    secimYutKur();
    if (T.karar === 'sec' && AbCark.secim && AbCark.secim.sec) {
      safe(() => AbCark.secim.secNokta(T.son.x, T.son.y, false));
      if (!ac(T.son, 'baglam:secim', { giris: T.giris, neden: 'tut' })) return;
    } else if (!ac(T.son, null, { giris: T.giris, neden: 'tut' })) return;
    G.pid = T.pid; G.buBasisActi = true; G.son = { x: T.son.x, y: T.son.y };
    IZ.bas(T.son.x, T.son.y, simdi()); IZ._s.tapStart = null; zamanBaslat(); // basılı tutup açılan çarkta kıpırdamadan bırakış dokunuş sayılmaz (kenarda kayan merkez parçayı seçmesin)
    safe(() => PERDE.setPointerCapture(T.pid));
    ciz(false);
  }
  function secimYutKur() {
    const yut = (e) => { e.preventDefault(); };
    d.addEventListener('selectstart', yut, true); d.addEventListener('dragstart', yut, true);
    const kaldir = () => { d.removeEventListener('selectstart', yut, true); d.removeEventListener('dragstart', yut, true); d.removeEventListener('abcark', kapaninca); };
    const kapaninca = (e) => { if (e.detail && e.detail.tur === 'kapat') kaldir(); };
    d.addEventListener('abcark', kapaninca);
    setTimeout(kaldir, 15000);
  }

  // solHedef (§4.4) — TEK karar noktası. vurgu.js K1-v bunu çağırır; cark.js kendi dinleyicisinden de.
  const ISLENDI = new WeakMap();
  function solHedef(e, t, o) {
    o = o || {};
    if (ISLENDI.has(e)) return ISLENDI.get(e);
    const bitir = (k) => { ISLENDI.set(e, k); return k; };
    if (!UST) { const U = ustCark(); if (!U) return bitir(null); if (safe(() => U.acik(), false)) return bitir('cark'); } // iframe: üstte çark yoksa (ya da başka köken) bugünkü gibi; varsa ELÇİ (A7)
    t = t || e.target;
    if (t && t.closest && t.closest('[data-ab-cark]')) return bitir('yok');
    if (o.pen || o.sol === false) return bitir(null);
    if (AbCark.cizKip()) return bitir('yok');
    if (AbCark.secim && AbCark.secim.acik && safe(() => AbCark.secim.acik(), false)) return bitir('yok'); // seçim kipi basışı kendisi işler
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return bitir(null);
    if (G.acik) return bitir('cark');
    if (safe(() => w.AbKalem && w.AbKalem.kipte && w.AbKalem.kipte(), false) || d.querySelector('.abb-kirpo')) return bitir(null);
    const h = hedef(e.clientX, e.clientY, t);
    const tablo = Object.assign({}, VARS.tetik.solTut, ayarAl('tetik.solTut') || {});
    let karar = tablo[h] || 'yok';
    if (karar === 'sec' && !(AbCark.secim && AbCark.secim.sec)) karar = h === 'isaret' ? null : karar; // A4 öncesi: vurgu kendi kuralıyla sürer
    if (karar === 'vurgu' || karar == null || (karar === 'yok' && (h === 'etkin' || h === 'ui'))) return bitir(null);
    if (karar === 'yok') return bitir(null);
    if (!baslatTut(e, karar)) return bitir(null);
    return bitir(karar);
  }

  function pBas(e) {
    if (!UST && elciBas(e)) return; // ELÇİ: üst çark açıkken iframe'e düşen basış üste
    if (G.acik) { perdeBas(e); return; }
    if (e.pointerType === 'mouse') IMLEC = { x: e.clientX, y: e.clientY };
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (ISLENDI.has(e)) return;
    solHedef(e, e.target, { sol: true, pen: false });
  }
  function pHareket(e) {
    if (ELCI_Y && elciIlet(e)) return; // ELÇİ: iframe'deki sürükleme üst çarkı sürer
    if (e.pointerType === 'mouse') IMLEC = { x: e.clientX, y: e.clientY };
    if (TUT && e.pointerId === TUT.pid && !G.acik) {
      TUT.son = { x: e.clientX, y: e.clientY };
      const r = TUT.aj.hareket(e.clientX, e.clientY, simdi());
      if (!TUT.aj.durgun && !(r && r.tur === 'ac')) tutIptal(); // 8 px oynadı: metin seçimi normal sürer
      return;
    }
    if (G.acik) perdeHareket(e);
  }
  function pBirak(e) {
    if (ELCI_Y && elciIlet(e)) return;
    if (TUT && e.pointerId === TUT.pid && !G.acik) { tutIptal(); return; }
    if (G.acik) perdeBirak(e);
  }
  function pIptal(e) {
    if (ELCI_Y && elciIlet(e)) return;
    if (TUT && e.pointerId === TUT.pid) tutIptal();
    if (G.acik && G.pid === e.pointerId) { IZ.iptal(); kapat('iptal'); }
  }
  function tikYut(e) { if (G.clickYut && simdi() - G.clickYut < 450) { e.preventDefault(); e.stopPropagation(); G.clickYut = 0; } }
  addEventListener('pointerdown', () => { G.clickYut = 0; }, true); // yeni basış: önceki bırakıştan kalan tık yutma süresi biter
  addEventListener('pointerdown', pBas, true);
  addEventListener('pointermove', pHareket, { capture: true, passive: false });
  addEventListener('pointerup', pBirak, true);
  addEventListener('pointercancel', pIptal, true);
  addEventListener('click', tikYut, true);
  // rota değişince (hash / geri / bağ) açık çark eski sayfanın bağlamıyla kalmasın
  const rotaKapat = () => { if (G.acik) kapat('rota'); };
  addEventListener('hashchange', rotaKapat); addEventListener('popstate', rotaKapat);
  addEventListener('wheel', (e) => { if (G.acik && UST && e.cancelable) e.preventDefault(); }, { capture: true, passive: false }); // açık çarkın altında sayfa gezinmez
  // sağ tık çark açıkken: bir üst seviye (kökte kapat); AbMenu açılmaz (kural 18 kapalıyken aynen)
  addEventListener('contextmenu', (e) => { if (!G.acik) return; e.preventDefault(); e.stopImmediatePropagation(); if (!IZ.basili) geri(G.son); }, true);
  // fare tuşu bırakılmadan sayfa dışına çıkınca (lostpointercapture) — sıkışma yok
  addEventListener('lostpointercapture', (e) => { if (G.acik && G.pid === e.pointerId && e.target === PERDE) { /* yakalama bitti; birak zaten geldi ya da iptal */ } }, true);
  addEventListener('scroll', () => { if (TUT) tutIptal(); }, { capture: true, passive: true });

  // baloncuk (§4.3): parmak / kalem ucu / fare — dokun = aç (bekler), sürükle = aç + aynı basış sürer
  function baloncukBagla(el, o) {
    o = o || {};
    if (!el || el.__abcBagli) return () => {};
    el.__abcBagli = true;
    el.classList.add('abc-baloncuk'); el.setAttribute('data-ab-cark', '');
    el.style.touchAction = 'none';
    let B = null;
    const bas = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.pointerType === 'pen' && (e.buttons & 2)) return;
      e.preventDefault(); e.stopPropagation();
      if (G.acik) { kapat('baloncuk'); return; }
      if (!GEO) { geoYukle(() => {}); return; }
      safe(() => el.setPointerCapture(e.pointerId));
      B = { aj: new GEO.AcmaJesti({ esik: +ayarAl('hassas.balonEsik') || 25 }), pid: e.pointerId, giris: e.pointerType === 'pen' ? 'kalem' : e.pointerType === 'mouse' ? 'fare' : 'parmak', son: { x: e.clientX, y: e.clientY } };
      B.aj.bas(e.clientX, e.clientY, simdi());
      // İ-9: baloncuğu basılı tutmak da çarkı açar (kıpırdamadan bırakınca açık kalır; yöne çekip bırakınca seçer)
      if (ayarAl('tetik.mobilAcilis') !== 'surukle') { const kb = B; B.z = setTimeout(() => { if (B === kb) balonTut(kb); }, Math.max(250, +ayarAl('tetik.balonTutMs') || 380)); }
    };
    const balonTut = (kb) => {
      if (G.acik) return;
      B = null;
      const k = el.getBoundingClientRect(), c = { x: k.left + k.width / 2, y: k.top + k.height / 2 };
      if (!ac(c, typeof o.kok === 'function' ? o.kok() : o.kok, { giris: kb.giris, neden: 'tut', kacin: k })) return;
      const p = kb.son || c;
      G.pid = kb.pid; G.buBasisActi = false; G.son = { x: p.x, y: p.y };
      IZ.bas(p.x, p.y, simdi()); IZ._s.tapStart = null; zamanBaslat();
      safe(() => PERDE.setPointerCapture(kb.pid));
      titre(); ciz(false);
    };
    const hareket = (e) => {
      if (!B || e.pointerId !== B.pid || G.acik) return;
      B.son = { x: e.clientX, y: e.clientY };
      const r = B.aj.hareket(e.clientX, e.clientY, simdi());
      if (r && r.tur === 'ac' && ayarAl('tetik.mobilAcilis') !== 'dokun') {
        const kb = B; B = null; clearTimeout(kb.z);
        const p = { x: e.clientX, y: e.clientY };
        if (!ac(p, typeof o.kok === 'function' ? o.kok() : o.kok, { giris: kb.giris, neden: 'surukle' })) return;
        G.pid = kb.pid; G.buBasisActi = true; G.son = p;
        IZ.bas(p.x, p.y, simdi()); zamanBaslat();
        safe(() => PERDE.setPointerCapture(kb.pid));
        ciz(false);
      }
    };
    const birak = (e) => {
      if (!B || e.pointerId !== B.pid) return;
      const r = B.aj.birak(e.clientX, e.clientY, simdi()); const kb = B; B = null; clearTimeout(kb.z);
      e.preventDefault(); e.stopPropagation();
      if (r.tur === 'dokun' && ayarAl('tetik.mobilAcilis') !== 'surukle') {
        const k = el.getBoundingClientRect();
        ac({ x: k.left + k.width / 2, y: k.top + k.height / 2 }, typeof o.kok === 'function' ? o.kok() : o.kok, { giris: kb.giris, neden: 'dokun', bekle: true, kacin: k });
      }
    };
    const iptal = (e) => { if (B && e.pointerId === B.pid) { clearTimeout(B.z); B.aj.iptal(); B = null; } };
    el.addEventListener('pointerdown', bas);
    el.addEventListener('pointermove', hareket);
    el.addEventListener('pointerup', birak);
    el.addEventListener('pointercancel', iptal);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    return () => { el.removeEventListener('pointerdown', bas); el.removeEventListener('pointermove', hareket); el.removeEventListener('pointerup', birak); el.removeEventListener('pointercancel', iptal); el.__abcBagli = false; };
  }

  // ── KLAVYE (§4.5) ──────────────────────────────────────────────────────────────
  const K = { basili: false, kod: null, bekliyor: false, acti: false, z: 0, ok: new Set() };
  const TUS_SAHIP = [];
  let KISA = null; // React: W'nin eski sahibi (kalem.tahta) — AbCark.kisaTus(fn)
  const tusSahibiVar = (e) => TUS_SAHIP.some((f) => safe(() => f(e), false));
  function tusAyar() {
    const V = VARS.tetik.klavye, A = Object.assign({}, V, ayarAl('tetik.klavye') || {});
    if (A.alternatif === V.alternatif && A.tetik !== V.tetik) A.alternatif = 'Shift+' + A.tetik; // açma tuşu değişince Shift'lisi de onu izler
    if (A.giris === A.tetik) A.giris = V.giris;
    return A;
  }
  function tusEsit(e, spec, kipsiz) {
    if (!spec) return false;
    const p = String(spec).split('+'); const kod = p.pop();
    if (!kipsiz) { const m = { Shift: e.shiftKey, Ctrl: e.ctrlKey, Alt: e.altKey, Meta: e.metaKey }; for (const k in m) if (m[k] !== p.includes(k)) return false; }
    return e.code ? e.code === kod : !!(e.key && 'Key' + e.key.toUpperCase() === kod);
  }
  const OK_AD = { ArrowUp: ['ArrowUp'], ArrowDown: ['ArrowDown'], ArrowLeft: ['ArrowLeft'], ArrowRight: ['ArrowRight'] };
  const SAYISAL = { Numpad8: ['ArrowUp'], Numpad2: ['ArrowDown'], Numpad4: ['ArrowLeft'], Numpad6: ['ArrowRight'], Numpad7: ['ArrowUp', 'ArrowLeft'], Numpad9: ['ArrowUp', 'ArrowRight'], Numpad1: ['ArrowDown', 'ArrowLeft'], Numpad3: ['ArrowDown', 'ArrowRight'] };
  const WASD = { KeyW: ['ArrowUp'], KeyS: ['ArrowDown'], KeyA: ['ArrowLeft'], KeyD: ['ArrowRight'] };
  function yonTusu(e, A) {
    if (OK_AD[e.code || e.key]) return OK_AD[e.code || e.key];
    if (A.yon === 'sayisal' && SAYISAL[e.code]) return SAYISAL[e.code];
    if (A.yon === 'wasd' && WASD[e.code] && e.code !== K.kod) return WASD[e.code];
    return null;
  }
  const YUTULAN = new Set(); // keydown'ı yutulan tuşların keyup'ı da sayfaya geçmez (Space/Enter bırakışı odaktaki düğmeye tık sızdırmasın)
  const yutK = (e) => { if (e.type === 'keydown') YUTULAN.add(e.code || e.key); if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); return true; };
  const ACIK_YUT = new Set([' ', 'Spacebar', 'PageUp', 'PageDown', 'Home', 'End', 'Tab']); // çark açıkken sayfayı gezdiren / odağı taşıyan tuşlar
  function gorunurAc() {
    clearTimeout(K.z); K.bekliyor = false;
    if (G.acik) return;
    K.acti = true;
    const ek = K.elci ? elciKur(K.elci) : null, im = (ek && ek.imlec) || IMLEC; // ELÇİ: tuş iframe'de basıldı
    ac(im && profil() === 'masa' ? im : null, null, { giris: 'klavye', neden: 'tus', elci: ek });
  }
  function klavyeOnay() {
    const sv = ust(); if (!sv) return;
    if (sv.dv === 'deger' && IZ.deger) { sonucIsle({ tur: 'deger', deger: IZ.deger.canli }, IZ.merkez); return; }
    const r = IZ.onayla();
    if (r.tur === 'sec') { sonucIsle(r, IZ.merkez); return; }
    if (sv.dv === 'arac') aracBitir(sv); // seçim yokken E: girilen araç etkin kalır
  }
  function degerAdim(okl) {
    const D = IZ.deger; if (!D) return;
    const a = okl.includes('ArrowUp') || okl.includes('ArrowRight') ? 1 : -1;
    D.canli = Math.max(D.min, Math.min(D.max, D.canli + a));
    orbCiz(ust(), null);
  }
  function tusAsil(e) {
    if (!GEO) { if (e.type === 'keydown') geoYukle(() => {}); return false; }
    const A = tusAyar();
    if (e.type === 'keydown') {
      if (!G.acik && !K.basili) {
        if (!UST || e.repeat || e.isComposing || yaziAlani(e.target)) return false;
        const sahip = tusSahibiVar(e);
        const uyar = (tusEsit(e, A.tetik) && !sahip) || tusEsit(e, A.alternatif);
        if (!uyar) return false;
        K.basili = true; K.kod = e.code; K.bekliyor = true; K.acti = false; K.ok.clear();
        K.elci = TUS_KAYNAK; // ELÇİ: tuşu ileten iframe (yoksa null)
        clearTimeout(K.z); K.z = setTimeout(gorunurAc, +A.gecikme || 180);
        return yutK(e);
      }
      if (K.basili && K.bekliyor && !G.acik) {
        if (yonTusu(e, A) || tusEsit(e, A.giris, true)) gorunurAc();
        else return yutK(e);
      }
      if (!G.acik) return false;
      if (K.basili && e.code === K.kod) return yutK(e); // tetik yinelemesi
      const okl = yonTusu(e, A);
      if (okl) {
        if (!e.repeat) {
          if (ust() && ust().dv === 'deger') degerAdim(okl);
          else { okl.forEach((k) => K.ok.add(k)); IZ.yonSec(GEO.tuslardanYon(K.ok)); ciz(false); }
        }
        return yutK(e);
      }
      if (tusEsit(e, A.giris, true) || e.key === 'Enter') { if (!e.repeat) klavyeOnay(); return yutK(e); }
      if (e.key === 'Escape' || e.key === 'Backspace') { geri(IZ.merkez); return yutK(e); }
      if (G.giris === 'klavye' && K.basili) return yutK(e); // tetik basılıyken bütün tuşlar çarkın
      if (ACIK_YUT.has(e.key)) return yutK(e); // çark açıkken modal: sayfa gezinmez, odak kaymaz
      return false;
    }
    if (e.type === 'keyup') {
      const okl = yonTusu(e, A);
      if (okl) { okl.forEach((k) => K.ok.delete(k)); if (G.acik) return yutK(e); }
      if (K.basili && e.code === K.kod) {
        const kisa = !K.acti && !G.acik;
        clearTimeout(K.z); K.basili = false; K.kod = null; K.bekliyor = false; K.acti = false; K.ok.clear();
        if (G.acik && G.giris === 'klavye') {
          if (A.birakinca === 'calistir' && IZ.anahtar) klavyeOnay(); else kapat('tetik');
        }
        if (kisa) kisaBasis(A, e);
        return yutK(e);
      }
      if (YUTULAN.delete(e.code || e.key)) return yutK(e);
    }
    return false;
  }
  function kisaBasis(A, e) {
    if (A.kisa === 'eski' && typeof KISA === 'function') { safe(() => KISA(e)); return; }
    if (A.kisa === 'son') { const s = safe(() => JSON.parse(sessionStorage.getItem('ab:cark-son')), null); if (s && s.id) calistir(s.id); }
  }
  const TUS_ISLENDI = new WeakMap();
  function tusIsle(e) {
    if (e.__abcGecir === 1) return false; // kisaTus'un geri yolladığı yapay tuş hiçbir zaman çarkın değil (Shift+W özyinelemesi)
    if (TUS_ISLENDI.has(e)) return TUS_ISLENDI.get(e);
    const r = UST ? tusAsil(e) : elciTus(e); TUS_ISLENDI.set(e, r); return r; // iframe: tuşlar üst çarka (ELÇİ)
  }
  addEventListener('keydown', tusIsle, true);
  addEventListener('keyup', tusIsle, true);
  const odakKaybi = () => { YUTULAN.clear(); tutIptal(); clearTimeout(K.z); K.basili = false; K.kod = null; K.bekliyor = false; K.acti = false; K.ok.clear(); if (G.acik) kapat('odak'); };
  addEventListener('blur', odakKaybi);
  addEventListener('pagehide', odakKaybi);
  d.addEventListener('visibilitychange', () => { if (d.visibilityState === 'hidden') odakKaybi(); });
  addEventListener('resize', () => { if (G.acik) kapat('boyut'); });

  // ══ ELÇİ (A7; TASARIM §1.1, §4.5, A7) ═══════════════════════════════════════════
  // Aynı kökenli iframe'de (kabuk `iframe.ab-kabuk`, yüzen pencere, gömülü kitaplık) çark iframe'de çizilmez:
  // iframe'deki basılı tut / açan tuş üst belgedeki TEK çarkı açar; hareket, bırakış ve tuşlar üste iletilir.
  // Üst çark bir iframe adına (ya da kabuk açıkken) açıksa eylemler O belgede çözülür ve çalışır (kalem, vurgu, not…);
  // içerikte olmayan ya da uygun olmayan eylem üst belgeden (kenar-gizle, tam ekran, uygulama komutları). Seçim aracı yalnız üstte.
  // Üstte AbCark yoksa ya da köken başkaysa: bugünkü gibi (iframe'de hiçbir şey olmaz).
  let ELCI = null;       // üst: { C: iframe AbCark | null, of: {x, y, s}, w: iframe penceresi, coz, bm, son }
  let ELCI_Y = null;     // iframe: { pid, tur, of, bitti } — üste iletilen basış
  let ELCI_YUT = null;   // iframe: seçim / sürükleme yutucusunu kaldıran işlev
  let TUS_KAYNAK = null; // üst: şu an işlenen tuşu ileten iframe bağlamı
  let IMLEC_Z = 0;       // son fare hareketinin zamanı (Date.now: belgeler arası karşılaştırılır)
  const ELCI_ICTE = { secim: 'Kalem yükleniyor, birazdan yeniden dene' }; // içerikte yoksa da üste düşmez (seçim aracı yalnız üst belgede)

  function ustCark() {
    if (UST) return null;
    try { // kabuk açık ve kendi çarkını taşıyorsa iç çerçeveler (yüzen pencere vb.) kabuğun çarkına devreder
      const T = w.top; if (T.document.documentElement.classList.contains('ab-kabuk-acik')) { const KW = T.frames.abkabuk, KC = KW && KW !== w && KW.AbCark; if (KC && KC !== AbCark && KC._ana && KC._elci && typeof KC._elci.ac === 'function') return KC; }
    } catch (e) { /* başka köken */ }
    try { const U = w.top.AbCark; return U && U !== AbCark && U._elci && typeof U._elci.ac === 'function' ? U : null; } catch (e) { return null; }
  }
  // pencerenin görünüm başlangıcı + ölçeği, üst belge koordinatında (iç içe iframe, kenarlık, dolgu, transform ölçeği)
  function ofsetHesapla(win) {
    let x = 0, y = 0, s = 1;
    try {
      for (let v = win; v !== v.top; v = v.parent) {
        const f = v.frameElement; if (!f) return null;
        const r = f.getBoundingClientRect(), cs = f.ownerDocument.defaultView.getComputedStyle(f);
        const k = f.offsetWidth ? r.width / f.offsetWidth : 1;
        const ox = r.left + (f.clientLeft + (parseFloat(cs.paddingLeft) || 0)) * k;
        const oy = r.top + (f.clientTop + (parseFloat(cs.paddingTop) || 0)) * k;
        x = ox + k * x; y = oy + k * y; s *= k;
      }
    } catch (e) { return null; }
    return { x, y, s: s || 1 };
  }
  const kabukAcik = () => UST && d.documentElement.classList.contains('ab-kabuk-acik');
  function kabukBaglam() { // üst: kabuk açıkken çark (baloncuk, W, API) kabuktaki sayfa adına
    if (!kabukAcik()) return null;
    const F = d.querySelector('iframe.ab-kabuk'); if (!F) return null;
    try { const cw = F.contentWindow, C = cw && cw.AbCark; if (!C || C === AbCark || typeof C.eylem !== 'function') return null; return { C, of: ofsetHesapla(cw), w: cw }; } catch (e) { return null; }
  }

  // ── üst taraf: eylemi iframe belgesinde çöz ──
  function elciBaglam(E) {
    if (E.bm) return E.bm;
    const p = (G.acik ? G.acilis : E.son) || IMLEC || { x: EKRAN.w / 2, y: EKRAN.h / 2 }, of = E.of || { x: 0, y: 0, s: 1 };
    const yp = { x: (p.x - of.x) / of.s, y: (p.y - of.y) / of.s };
    const b = (E.C && safe(() => E.C.baglam(yp), null)) || { nokta: yp, hedefEl: null, isaretler: [] };
    b.giris = G.giris || null; b.elci = true;
    E.bm = b; Promise.resolve().then(() => { E.bm = null; }); // bir görev boyunca tek hesap
    return b;
  }
  function elciSar(T, E) { // iframe tanımı: işlevleri iframe bağlamıyla çağır
    const b = () => elciBaglam(E), S = Object.assign({}, T, { elci: true });
    if (typeof T.uygun === 'function') S.uygun = () => T.uygun(b());
    ['calistir', 'durum', 'ozellik', 'sec'].forEach((k) => { if (typeof T[k] === 'function') S[k] = () => T[k](b()); });
    return S;
  }
  function elciTanim(id) {
    const E = ELCI; E.coz = true;
    try {
      const iT = E.C ? safe(() => E.C.eylem(id), null) : null;
      const uT = eylemTanim(id);
      if (ELCI_ICTE[id] && (iT || uT)) { // 16 Ara: içerikte seçim = o belgenin kalem kementi (üstteki seçim aracı içeriğe uzanmaz)
        const KW = (() => { try { return E.w && E.w.AbKalem; } catch (e) { return null; } })();
        return Object.assign({}, iT || uT, { elci: true, uygun: () => !!(KW && KW.ac), yokIpucu: ELCI_ICTE[id], calistir: () => { if (!KW || !KW.ac) return false; KW.ac('kement'); return true; } });
      }
      if (id === 'ayarlar-cark' && uT && !kabukAcik()) return uT; // düzenleyici üst belgede (kabukta içerikte)
      const ic = iT ? elciSar(iT, E) : null;
      if (ic && (!uT || uygunMu(ic, 1))) return ic;
      if (uT && (!ic || uygunMu(uT, baglam(G.acik ? G.acilis : null)))) return uT;
      return ic || uT;
    } finally { E.coz = false; }
  }
  function elciKapandi() {
    const E = ELCI; if (!E) return;
    E.son = G.acilis;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (ELCI === E && !G.acik) ELCI = null; }));
  }
  function elciKur(k) { // tuşla açılış: iframe bağlamı + iframe'deki son imleç
    if (!k) return null;
    const of = typeof k.of === 'function' ? safe(k.of, null) : k.of || null;
    const E = { C: k.C || null, of, w: k.kaynak || null };
    if (of && k.imlec && k.imlec.z > IMLEC_Z) E.imlec = { x: of.x + of.s * k.imlec.x, y: of.y + of.s * k.imlec.y };
    return E;
  }
  const ELCI_API = {
    ac(o) { // iframe basılı tutu: üstte aç, basış sürer (perdeyle aynı)
      if (!o || !o.nokta) return false;
      const E = { C: o.C || null, of: o.of || null, w: o.kaynak || null }, p = o.nokta;
      if (!ac(p, null, { giris: o.giris || 'fare', neden: o.neden || 'elci', elci: E })) return false;
      if (o.pid != null) {
        G.pid = o.pid; G.buBasisActi = true; G.son = { x: p.x, y: p.y };
        IZ.bas(p.x, p.y, simdi()); zamanBaslat();
        safe(() => PERDE.setPointerCapture(o.pid)); // olur ya da olmaz: olmazsa olaylar iframe'den iletilir
      }
      ciz(false);
      return true;
    },
    bas: (f) => { if (G.acik) perdeBas(f); },
    hareket: (f) => { if (G.acik) perdeHareket(f); },
    birak: (f) => { if (G.acik) perdeBirak(f); },
    iptal: (f) => pIptal(f),
    geri: () => { if (G.acik && !(IZ && IZ.basili)) geri(G.son); },
    surer: (pid) => !!(G.acik && G.pid === pid),
    tus(e, k) { TUS_KAYNAK = k || null; try { return tusIsle(e); } finally { TUS_KAYNAK = null; } },
    odak() { setTimeout(() => { if (K.basili && K.elci && !safe(() => d.hasFocus(), true)) odakKaybi(); }, 0); }, // pencere odağı tümden gitti (takılı W)
    gitti(win) { if (ELCI && ELCI.w === win) { if (G.acik) kapat('odak'); ELCI = null; } if (K.basili && K.elci && K.elci.kaynak === win) odakKaybi(); },
    durum: () => ({ elci: !!ELCI, kaynak: ELCI && ELCI.w ? (safe(() => ELCI.w.frameElement.classList.contains('ab-kabuk'), false) ? 'kabuk' : 'iframe') : null, acilis: G.acilis ? { x: G.acilis.x, y: G.acilis.y } : null, pid: G.pid }),
  };

  // ── iframe tarafı: basışı ve tuşları üste ilet ──
  function sahteOlay(e, of) {
    const c = (q) => ({ clientX: of.x + of.s * q.clientX, clientY: of.y + of.s * q.clientY });
    const L = (e.getCoalescedEvents && safe(() => e.getCoalescedEvents(), null)) || [];
    const liste = (L.length ? Array.from(L) : [e]).map(c), t = c(e), bos = () => {};
    return { type: e.type, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, button: e.button, buttons: e.buttons, clientX: t.clientX, clientY: t.clientY, target: null, cancelable: false, preventDefault: bos, stopPropagation: bos, stopImmediatePropagation: bos, getCoalescedEvents: () => liste };
  }
  const yutYerel = (e) => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); };
  function elciYutKaldir() { const f = ELCI_YUT; ELCI_YUT = null; if (f) safe(f); }
  function elciBitir() { ELCI_Y = null; elciYutKaldir(); }
  function elciYutKur() { // basış boyunca iframe'de metin seçimi / sürükleme başlamaz
    elciYutKaldir();
    const yut = (e) => e.preventDefault();
    const yutM = (e) => { if (ELCI_Y) e.preventDefault(); }; // fare sürüklemesi basışta başlayan seçimi büyütmesin (pointermove'u yutmak yetmez)
    d.addEventListener('selectstart', yut, true); d.addEventListener('dragstart', yut, true); d.addEventListener('mousemove', yutM, true);
    const HS = d.documentElement.style, US = ['-webkit-user-select', 'user-select'], usEski = US.map((k) => [k, HS.getPropertyValue(k), HS.getPropertyPriority(k)]);
    US.forEach((k) => HS.setProperty(k, 'none', 'important')); // Chrome basışta başlayan seçimi sürüklemede büyütür
    const secBos = safe(() => getSelection().isCollapsed, true);
    let ud = null; const kap = (e) => { if (e.detail && e.detail.tur === 'kapat') { if (ELCI_Y) ELCI_Y.bitti = true; G.clickYut = simdi(); } };
    try { ud = w.top.document; ud.addEventListener('abcark', kap); } catch (e) { ud = null; }
    const z = setTimeout(elciBitir, 15000);
    ELCI_YUT = () => {
      d.removeEventListener('mousemove', yutM, true);
      US.forEach((k) => HS.removeProperty(k)); usEski.forEach(([k, v, o]) => { if (v) HS.setProperty(k, v, o); });
      if (secBos) safe(() => { const s = getSelection(); if (s && !s.isCollapsed) s.removeAllRanges(); }); // çark hareketinin bıraktığı seçim
      d.removeEventListener('selectstart', yut, true); d.removeEventListener('dragstart', yut, true); if (ud) safe(() => ud.removeEventListener('abcark', kap)); clearTimeout(z); };
  }
  function elciTut(T) { // basılı tut doldu (iframe): üst çark bu noktada açılır
    const U = ustCark(); if (!U) return;
    const of = ofsetHesapla(w); if (!of) return;
    const p = { x: of.x + of.s * T.son.x, y: of.y + of.s * T.son.y };
    ELCI_Y = { pid: T.pid, tur: T.giris === 'parmak' ? 'touch' : 'mouse', of };
    elciYutKur();
    if (!safe(() => U._elci.ac({ nokta: p, pid: T.pid, giris: T.giris || 'fare', neden: 'tut', C: AbCark, of, kaynak: w }), false)) elciBitir();
  }
  function elciBas(e) { // üst çark zaten açıkken iframe'e düşen basış (perde örtmüyorsa; bırak-yeniden-bas)
    if (ELCI_Y && e.pointerId !== ELCI_Y.pid && ELCI_Y.tur === 'touch' && e.pointerType === 'touch' && !ELCI_Y.bitti) { yutYerel(e); return true; } // ikinci parmak
    if (ELCI_Y) elciBitir(); // üstün kendisi yakaladığı eski basıştan kalan
    const U = ustCark(); if (!U || !safe(() => U.acik(), false)) return false;
    const of = ofsetHesapla(w); if (!of) return false;
    ELCI_Y = { pid: e.pointerId, tur: e.pointerType, of };
    elciYutKur();
    safe(() => U._elci.bas(sahteOlay(e, of)));
    yutYerel(e); return true;
  }
  function elciIlet(e) { // true → olay üste iletildi ve yutuldu
    const Y = ELCI_Y; if (!Y || e.pointerId !== Y.pid) return false;
    const U = ustCark(), surer = !!(U && !Y.bitti && safe(() => U._elci.surer(e.pointerId), false));
    if (e.type === 'pointermove') {
      if (!surer) return false; // üst kendisi yakaladı ya da çark kapandı: iframe'in olayı
      safe(() => U._elci.hareket(sahteOlay(e, Y.of))); yutYerel(e); return true;
    }
    elciBitir();
    if (surer) safe(() => (e.type === 'pointerup' ? U._elci.birak : U._elci.iptal)(sahteOlay(e, Y.of)));
    if (e.type === 'pointerup') G.clickYut = simdi(); // bırakıştan doğan tık iframe sayfasına gitmez
    yutYerel(e); return true;
  }
  function elciTus(e) {
    const U = ustCark(); if (!U) return false;
    return !!safe(() => U._elci.tus(e, { C: AbCark, of: () => ofsetHesapla(w), kaynak: w, imlec: IMLEC ? { x: IMLEC.x, y: IMLEC.y, z: IMLEC_Z } : null }), false);
  }
  if (!UST && w.name === 'abkabuk') { // kabuk sayfası: Kalem çarkta (üstteki kolon) → eski kalem / ✂ düğmeleri kolonun altında kalmasın (cark-kenar ile aynı kural)
    let n = 0;
    const gizle = () => {
      if (d.getElementById('abc-elci-ic-stil')) return;
      if (!ustCark() || !d.head) { if (++n < 20) setTimeout(gizle, 800); return; }
      const s = d.createElement('style'); s.id = 'abc-elci-ic-stil'; s.textContent = '.abi-dug:not(.abb-kdug),.abb-kdug{display:none!important}'; d.head.appendChild(s);
    };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', gizle, { once: true }); else gizle();
  }
  if (!UST) {
    addEventListener('blur', () => { const U = ustCark(); if (U) safe(() => U._elci.odak()); });
    addEventListener('pagehide', () => { elciBitir(); const U = ustCark(); if (U) safe(() => U._elci.gitti(w)); });
  }
  const imlecZaman = (e) => { if (e.pointerType === 'mouse') IMLEC_Z = Date.now(); };
  addEventListener('pointermove', imlecZaman, { capture: true, passive: true });
  addEventListener('pointerdown', imlecZaman, { capture: true, passive: true });
  addEventListener('contextmenu', (e) => {
    if ((TUT && TUT.giris === 'parmak') || (ELCI_Y && ELCI_Y.tur === 'touch')) { e.preventDefault(); return; } // parmak basılı tutu: uzun basış menüsü çıkmaz
    if (UST) return;
    const U = ustCark(); if (!U || !safe(() => U.acik(), false)) return;
    e.preventDefault(); e.stopImmediatePropagation(); safe(() => U._elci.geri()); // üst çark açıkken sağ tık: bir üst seviye
  }, true);

  // ── parmakla boşta basılı tut (`tetik.parmakBosta`, ★ kapalı; İ-12: parmakla gezinme bozulmaz) — üstte ve iframe'de aynı ──
  const parmakAcik = () => !!ayarAl('tetik.parmakBosta');
  function parmakBas(e) {
    if (e.pointerType !== 'touch' || !e.isPrimary || TUT || G.acik || ELCI_Y || !parmakAcik()) return;
    if (!UST) { const U = ustCark(); if (!U || safe(() => U.acik(), true)) return; }
    const t = e.target; if (!t || !t.closest || t.closest('[data-ab-cark]')) return;
    if (AbCark.cizKip() || (AbCark.secim && safe(() => AbCark.secim.acik(), false))) return;
    if (safe(() => w.AbKalem && w.AbKalem.kipte && w.AbKalem.kipte(), false)) return;
    if (hedef(e.clientX, e.clientY, t) !== 'bos') return;
    baslatTut(e, 'cark', Math.max(600, +ayarAl('tetik.tutMs') || 400), 'parmak');
  }
  addEventListener('pointerdown', parmakBas, true);
  let parmakDinliyor = false;
  function parmakDinle() { // sayfa gezinmesini engelleyebilen dinleyici yalnız ayar açıkken kurulur (başarım)
    if (parmakDinliyor || !parmakAcik()) return;
    parmakDinliyor = true;
    addEventListener('touchmove', (e) => { if (e.cancelable && ((ELCI_Y && ELCI_Y.tur === 'touch') || (G.acik && G.pid != null && G.giris === 'parmak'))) e.preventDefault(); }, { capture: true, passive: false });
  }
  parmakDinle();
  d.addEventListener('abcark', (e) => { if (e.detail && e.detail.tur === 'duzen') parmakDinle(); });

  // ── üst taraf: kabuk görünürlüğü + çerçeveye tuş iletimi (kendi cark.js'i olmayan aynı kökenli iframe'ler) ──
  if (UST) {
    // kabuk (ortak/kabuk.js) açıkken `body>:not(iframe.ab-kabuk)` gizlenir → çarkın kendi öğeleri görünür kalır, kolon kabuğun üstünde
    const K1 = 'html.ab-kabuk-acik:not(.abc-kabuk-kendi) body>'; // kabuk kendi çarkını taşıyorsa (KABUK_ANA) üstün öğeleri gizli kalır
    const KABUK_CSS = ['.abc-perde.abc-acik', '.abc-ipucu.abc-ipucu', '.abc-tut.abc-tut', '.abc-kolon.abc-kolon', '.abc-kulak.abc-kulak', '.abc-hap.abc-hap', '.abca-kutu.abca-kutu', '.abca-hayalet.abca-hayalet'].map((s) => K1 + s).join(',') + '{visibility:visible!important}'
      + K1 + '.abc-kolon.abc-kolon{z-index:2147483100!important}' + K1 + '.abc-kulak.abc-kulak,' + K1 + '.abc-hap.abc-hap{z-index:2147483101!important}' + K1 + '.abca-kutu.abca-kutu{z-index:2147483200!important}';
    const kabukStil = () => { if (d.getElementById('abc-elci-stil') || !d.head) return; const s = d.createElement('style'); s.id = 'abc-elci-stil'; s.textContent = KABUK_CSS; d.head.appendChild(s); };
    if (d.head) kabukStil(); else d.addEventListener('DOMContentLoaded', kabukStil, { once: true });
    const icBagla = (f) => {
      let cw = null; try { cw = f && f.contentWindow; if (!cw || cw.__abcElciTus || !cw.document) return; } catch (e) { return; } // başka köken
      cw.__abcElciTus = 1;
      const h = (e) => { const C = safe(() => cw.AbCark, null); if (C && C._elci) return; ELCI_API.tus(e, { C: C && typeof C.eylem === 'function' ? C : null, of: () => ofsetHesapla(cw), kaynak: cw }); };
      cw.addEventListener('keydown', h, true); cw.addEventListener('keyup', h, true);
    };
    d.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IFRAME') icBagla(t); }, true);
    d.addEventListener('focusin', () => { const a = d.activeElement; if (a && a.tagName === 'IFRAME') icBagla(a); });
  }
  // ══ ELÇİ sonu ═══════════════════════════════════════════════════════════════════

  // ── DÜZEN API ──────────────────────────────────────────────────────────────────
  const yeniId = () => 'd_' + Math.random().toString(36).slice(2, 10).padEnd(8, '0');
  const ARACLAR = /^(kalem|vurgula-sec|secim|x:arac:.+)$/;
  // Hazır düzenler (§9.4; AKTARIM §8.1). '@id' = eylem düğümü; {ad, simge, alt:{…}} = alt düğüm.
  const HAZIR = {
    varsayilan: { ad: 'Varsayılan', duzen: 'ara-cark' },
    vurgulayan: { ad: 'Vurgulayan', duzen: 'cark-vurgu', kok: { up: '@vurgula-sec', left: '@notlarim', right: '@secim', down: '@ara' } },
    'yalniz-vurgu': { ad: 'Yalnız vurgulayan', duzen: 'vurgu', kok: { up: '@vurgula-sec', left: '@notlarim', right: '@secim', down: '@ara' } },
    'ciz-vurgu': { ad: 'Çizen + vurgulayan', duzen: 'cark-gecis', kok: { up: '@kalem', left: '@x:arac:fosfor', right: '@kirp', down: { ad: 'Diğer', simge: 'i:diger', alt: { up: '@x:arac:silgi', left: '@secim', right: '@notlarim', down: '@ara' } } } }, // İ-16: alt kümeler de 4 parça
    'cok-ciz': { ad: 'Çok çizen', duzen: 'ara-cark', kok: { up: '@kalem', right: '@vurgula-sec', down: '@x:arac:silgi', left: { ad: 'Diğer', simge: 'i:diger', alt: { up: '@x:arac:fosfor', left: '@secim', right: '@kirp', down: '@notlarim' } } } }, // İ-16: 4 parça (şekil Kalem › Araç'ta)
    'tek-el': { ad: 'Tek el', duzen: 'tek', kok: { up: '@kalem', upLeft: '@vurgula-sec', left: '@secim', downLeft: { ad: 'Diğer', simge: 'i:diger', alt: { up: '@ara', upLeft: '@notlarim', left: '@tam-ekran', downLeft: '@geri-sayfa' } } } },
    okuyucu: { ad: 'Okuyucu', duzen: 'ara-cark', kok: { up: '@ara', left: '@notlarim', right: '@tam-ekran', down: '@pencerede-ac' } },
    klavye: { ad: 'Klavye', duzen: 'yok', kok: { up: '@kalem', upRight: '@vurgula-sec', right: '@secim', downRight: '@ara', down: '@notlarim', downLeft: '@kirp', left: '@tam-ekran', upLeft: '@geri-sayfa' } },
    bos: { ad: 'Boş', duzen: 'ara-cark', kok: { up: '-', left: '-', right: '-', down: '-' } },
  };
  function agacYaz(D, spec, t, kokMu) {
    if (typeof spec === 'string') {
      if (spec === '-') return '-';
      const eid = spec.slice(1); const id = yeniId();
      D.dugum[id] = { id, tur: ARACLAR.test(eid) ? 'arac' : 'eylem', eylem: eid, t, sil: 0 };
      return id;
    }
    const id = yeniId(); const yuva = {};
    const alt = kokMu ? spec : spec.alt;
    for (const dir of DIRS) if (alt && alt[dir]) yuva[dir] = agacYaz(D, alt[dir], t, false);
    D.dugum[id] = { id, tur: 'alt', ad: kokMu ? 'Çark' : spec.ad, simge: kokMu ? 'i:cark' : spec.simge || 'i:diger', yuva, t, sil: 0 };
    return id;
  }
  // dışarıdan gelen tam düzeni (yedek / içe al) bugünün damgasıyla yaz: eşitlemede eski t'ler yeni bulut kopyasına yenilmesin;
  // şu an olup gelende olmayan düğümler sil:1 (dirilmez, IST-004). Kaplara t yazılmaz (esitle sözleşmesi).
  function bolumDamga(B, t) { const o = Object.assign({}, B); if (o.baloncuk && nesne(o.baloncuk)) { const q = {}; for (const k of Object.keys(o.baloncuk)) q[k] = Object.assign({}, o.baloncuk[k], { t }); return Object.assign(o, { baloncuk: q }); } return nesne(o) ? Object.assign(o, { t }) : o; }
  function profilDamga(P, t, eski) {
    const Q = {};
    for (const b of Object.keys(P || {})) Q[b] = b === 'baloncuk' ? bolumDamga({ baloncuk: P[b] }, t).baloncuk : (nesne(P[b]) ? Object.assign({}, P[b], { t }) : P[b]);
    if (eski && nesne(eski.baloncuk)) { Q.baloncuk = Q.baloncuk || {}; for (const k of Object.keys(eski.baloncuk)) if (!Q.baloncuk[k]) Q.baloncuk[k] = Object.assign({}, eski.baloncuk[k], { sil: 1, t }); }
    return Q;
  }
  function damgala(V) {
    const t = Date.now(); const N = normal(kopya(V));
    for (const id of Object.keys(N.dugum)) N.dugum[id] = Object.assign({}, N.dugum[id], { t });
    for (const id of Object.keys(DUZEN.dugum)) if (!N.dugum[id]) N.dugum[id] = Object.assign({}, DUZEN.dugum[id], { sil: 1, t });
    for (const p of PROFILLER) N.profiller[p] = profilDamga(N.profiller[p], t, DUZEN.profiller[p]);
    N.profilKip = Object.assign({}, N.profilKip, { t });
    return N;
  }
  function yedekAl() {
    const Y = jsonOku('ab:cark-yedek') || {}; const t = Date.now();
    Y[t] = kopya(DUZEN);
    const canli = Object.keys(Y).filter((k) => Y[k] && !Y[k].sil).sort();
    while (canli.length > 5) { const k = canli.shift(); Y[k] = { sil: 1, t }; }
    lsYaz('ab:cark-yedek', JSON.stringify(Y));
  }
  const duzen = {
    al: () => kopya(DUZEN),
    yaz(fn) { const tas = kopya(DUZEN); const r = typeof fn === 'function' ? fn(tas) : fn; DUZEN = normal(r && typeof r === 'object' ? r : tas); duzenYaz(); return kopya(DUZEN); },
    profil,
    profilSec(ad) { profilZorla = PROFILLER.includes(ad) ? ad : null; safe(() => (profilZorla ? sessionStorage.setItem('ab:cark-profil', profilZorla) : sessionStorage.removeItem('ab:cark-profil'))); olay('duzen', { profil: profil() }); return profil(); },
    hazirlar: () => Object.keys(HAZIR).map((k) => ({ id: k, ad: HAZIR[k].ad, duzen: HAZIR[k].duzen })),
    hazir(ad, o) {
      const H = HAZIR[ad]; if (!H) return false;
      yedekAl(); const t = Date.now(); const P = o && o.tum ? PROFILLER : [o && PROFILLER.includes(o.profil) ? o.profil : profil()];
      let kok = 'd_kok';
      if (ad === 'varsayilan') Object.assign(DUZEN.dugum, varsayilanDugumler(t));
      else kok = agacYaz(DUZEN, H.kok, t, true);
      P.forEach((p) => { DUZEN.profiller[p] = DUZEN.profiller[p] || {}; DUZEN.profiller[p].ana = { kok, duzen: H.duzen, hazir: ad, t }; });
      duzenYaz(); return true;
    },
    sifirla(o) {
      yedekAl(); const t = Date.now(); const P = o && o.tum ? PROFILLER : [o && PROFILLER.includes(o.profil) ? o.profil : profil()];
      Object.assign(DUZEN.dugum, varsayilanDugumler(t));
      P.forEach((p) => { const Q = {}; Q.ana = { kok: 'd_kok', duzen: 'ara-cark', t }; for (const b of Object.keys(VARS)) Q[b] = Object.assign(kopya(VARS[b]), { t }); DUZEN.profiller[p] = Q; });
      duzenYaz(); return true;
    },
    disaAktar: () => JSON.stringify(DUZEN),
    iceAl(json) {
      const v = typeof json === 'string' ? safe(() => JSON.parse(json), null) : json;
      if (!nesne(v) || v.v !== 1 || !nesne(v.dugum)) return false;
      yedekAl(); DUZEN = damgala(v); duzenYaz(); return true;
    },
    yedekler: () => { const Y = jsonOku('ab:cark-yedek') || {}; return Object.keys(Y).filter((k) => Y[k] && !Y[k].sil).sort().map((k) => ({ z: +k, duzen: Y[k] })); },
    dugumYaz(n) { if (!n || !n.id) return false; DUZEN.dugum[n.id] = Object.assign({ sil: 0 }, n, { t: Date.now() }); duzenYaz(); return true; },
    dugumSil(id) { const n = DUZEN.dugum[id]; if (!n) return false; DUZEN.dugum[id] = Object.assign({}, n, { sil: 1, t: Date.now() }); duzenYaz(); return true; },
    // ── düzenleyici yardımcıları (cark-ayar.js) ──
    dugum: (id) => { const n = dugumHam(id); return n ? kopya(n) : null; },
    cocuklar(id) {
      const n = dugumHam(id); if (!n) return [];
      const T = n.eylem ? eylemTanim(n.eylem) : null;
      return cocuklar(n, T).filter((c) => c.id.indexOf('v:arti/') !== 0).map((c) => ({ dir: c.dir, id: c.id, sanal: SANAL.has(c.id) }));
    },
    // araç düğümünün sanal özellik alt çarkını (T.ozellik) gerçek düğümlere çevir → kullanıcı düzenleyebilir (İ-8)
    somutla(id) {
      const n = DUZEN.dugum[id]; if (!n || n.sil) return false;
      const T = n.eylem ? eylemTanim(n.eylem) : null;
      const ch = cocuklar(n, T).filter((c) => c.id.indexOf('v:arti/') !== 0);
      if (!ch.some((c) => SANAL.has(c.id))) return true;
      const t = Date.now();
      const yap = (sid) => {
        const v = SANAL.get(sid); const yid = yeniId(); const m = { id: yid, tur: v.tur, t, sil: 0 };
        if (v.eylem) m.eylem = v.eylem;
        if (v.tur === 'alt' || !eylemTanim(v.eylem)) { if (v.ad) m.ad = v.ad; if (v.simge) m.simge = v.simge; } // eylem yüzü tanımdan canlı gelir (renk değişince güncel kalır)
        if (v.yuva) { m.yuva = {}; for (const k of Object.keys(v.yuva)) m.yuva[k] = yap(v.yuva[k]); }
        DUZEN.dugum[yid] = m; return yid;
      };
      const yuva = Object.assign({}, n.yuva || {});
      for (const c of ch) yuva[c.dir] = SANAL.has(c.id) ? yap(c.id) : c.id;
      DUZEN.dugum[id] = Object.assign({}, n, { yuva, t }); duzenYaz(); return true;
    },
    geriGetir(z) { const Y = jsonOku('ab:cark-yedek') || {}; const V = Y[z]; if (!nesne(V) || V.sil || V.v !== 1) return false; yedekAl(); DUZEN = damgala(V); duzenYaz(); return true; },
    profilKopyala(k, h) {
      if (!PROFILLER.includes(k) || !PROFILLER.includes(h) || k === h) return false;
      yedekAl(); DUZEN.profiller[h] = profilDamga(kopya(DUZEN.profiller[k] || {}), Date.now(), DUZEN.profiller[h]); duzenYaz(); return true;
    },
    hepsiAyni(acik) { DUZEN.profilKip = { k: acik ? 'tek' : 'ayri', t: Date.now() }; duzenYaz(); return profil(); },
    aracMi: (eid) => { const T = eylemTanim(eid); return !!(T && T.tur === 'arac') || ARACLAR.test(eid || ''); },
    yeniId,
  };

  // ── GENEL YÜZ ──────────────────────────────────────────────────────────────────
  let cizKipFn = () => false;
  const AbCark = {
    surum: SURUM,
    eylem, eylemler, calistir,
    cozucu(onEk, fn) { if (onEk && typeof fn === 'function') COZ.push([onEk, fn]); tazeleSonra(); },
    kokUret(id, fn) { if (id && typeof fn === 'function') KOK_URET.set(id, fn); else if (id) KOK_URET.delete(id); },
    ac: (nokta, kok, o) => ac(nokta, kok, o),
    kapat: (neden) => kapat(neden || 'istek'),
    acik: () => G.acik,
    seviye: () => (G.acik ? { dugumId: ust().n.id, yol: G.yigin.map((s) => s.n.id), dv: ust().dv } : null),
    duzen,
    ayar: { al: ayarAl, yaz: ayarYaz, sema: () => kopya(VARS) },
    baglam, hedef, ipucu,
    cizKip: function () { return cizKipFn.apply(null, arguments); },
    _cizKipKur(fn) { if (typeof fn === 'function') cizKipFn = fn; },
    solHedef, __tus: (e) => tusIsle(e), klavye: (e) => tusIsle(e),
    _elci: ELCI_API, // ELÇİ (A7): iframe'deki cark.js bunu çağırır (aynı köken)
    _ana: UST, _kabukAna: KABUK_ANA, // asıl belge mi (üst belge ya da üstünde çark olmayan kabuk çerçevesi) → cark-kenar / rehber / seçim buna bakar
    tusSahibi(fn) { if (typeof fn !== 'function') return () => {}; TUS_SAHIP.push(fn); return () => { const i = TUS_SAHIP.indexOf(fn); if (i >= 0) TUS_SAHIP.splice(i, 1); }; },
    kisaTus(fn) { KISA = typeof fn === 'function' ? fn : null; },
    baloncukBagla,
    duzenleyiciKur(kap, o) {
      if (w.AbCarkAyar && w.AbCarkAyar.kur) return w.AbCarkAyar.kur(kap, o);
      betik('cark-ayar.js', () => { if (w.AbCarkAyar && w.AbCarkAyar.kur) w.AbCarkAyar.kur(kap, o); }, () => ipucu('Düzenleyici yakında geliyor'));
      return () => {};
    },
    secim: null, // A4: cark-secim.js doldurur
    kenar: null, // A2: cark-kenar.js doldurur
    // baloncuk / düzenleyici için bir düğümün ya da eylemin o anki yüzü
    yuzAl(o) {
      const b = baglam();
      if (o && o.dugum) {
        const n = dugumHam(o.dugum); if (!n) return null;
        const T = n.eylem ? eylemTanim(n.eylem) : null; const y = yuz(n, T, b);
        return { id: n.id, ad: y.ad, simge: y.simge, html: simgeHtml(y.simge) || simgeHtml((y.ad || '?').slice(0, 1)), acik: y.acik, dv: davranis(n, T), uygun: n.tur === 'alt' || uygunMu(T, b), eylem: n.eylem || null };
      }
      if (o && o.eylem) {
        const T = eylemTanim(o.eylem); if (!T) return null; const y = yuz({ eylem: o.eylem }, T, b);
        return { id: null, ad: y.ad, simge: y.simge, html: simgeHtml(y.simge) || simgeHtml((y.ad || '?').slice(0, 1)), acik: y.acik, dv: T.tur === 'gecis' ? 'eylem' : T.tur, uygun: uygunMu(T, b), eylem: o.eylem };
      }
      return null;
    },
    kokId, yan: yanAl, simgeHtml, simgeler: () => Object.keys(SVG_YOL),
    _yerelSolUygun: yerelSolUygun,
    _durum: () => ({ acik: G.acik, giris: G.giris, yol: G.yigin.map((s) => s.n.id), iz: IZ ? IZ.durum() : null, sonKare: G.sonKare, olcu: Object.assign({}, O), ekran: Object.assign({}, EKRAN), tut: !!TUT, klavye: { basili: K.basili, bekliyor: K.bekliyor }, geo: !!GEO }),
    _parcalar: () => DIRS.filter((dir) => G.acik && ust() && ust().cocuk.has(dir)).map((dir) => { const c = ust() && ust().cocuk.get(dir); const k = PARCA[dir].getBoundingClientRect(); return { dir, ad: c && c.yuz ? c.yuz.ad : '', x: k.left + k.width / 2, y: k.top + k.height / 2, uygun: c ? c.uygun : false, secili: PARCA[dir].classList.contains('abc-secili') }; }),
  };
  w.AbCark = AbCark;

  // erken kuyruk (AbCark gelmeden eklenen eylemler): push(['eylem', id, tanım])
  const erken = (w.__abCarkErken = w.__abCarkErken || []);
  const erkenIsle = (k) => { if (Array.isArray(k) && k[0] === 'eylem') eylem(k[1], k[2]); };
  erken.splice(0).forEach(erkenIsle);
  erken.push = function () { for (let i = 0; i < arguments.length; i++) erkenIsle(arguments[i]); return 0; };

  // DOM'u boşta hazırla (ilk kare < 100 ms: açılışta yerleşim kurulmaz) + eylem dolgusu
  const hazirla = () => geoYukle(() => { domKur(); });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hazirla, { once: true }); else hazirla();
  const ustModuller = () => {
    if (!UST) return;
    if (!w.__abCarkKenar) betik('cark-kenar.js');
    // seçim aracı boşta yüklenir: işaret isabeti (sol basılı tut → 'isaret') ilk basıştan önce hazır olsun
    const sec = () => { if (!w.__abCarkSecim) betik('cark-secim.js'); };
    if (w.requestIdleCallback) w.requestIdleCallback(sec, { timeout: 2500 }); else setTimeout(sec, 900);
    const reh = () => { if (!w.__abCarkRehber) betik('cark-rehber.js'); }; // mini rehberler («Nasıl kullanılır?»)
    if (w.requestIdleCallback) w.requestIdleCallback(reh, { timeout: 4000 }); else setTimeout(reh, 1500);
  };
  if (!w.__abCarkEylem) betik('cark-eylem.js', ustModuller);
  else ustModuller();
  olay('hazir', { surum: SURUM });
})();
