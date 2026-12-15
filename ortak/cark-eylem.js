/* ortak/cark-eylem.js — ÇARK eylem dolgusu (TASARIM §2.4) + kırp-çiz kipi (§8.4, İ-28).
 * Yalnız çarktan ÖNCE var olan özellikler burada toplanır; sonra yazılan her modül kendi eylemini
 * kendisi ekler: (window.__abCarkErken = window.__abCarkErken || []).push(['eylem', id, {ad, simge, grup, tur, calistir, uygun?}])
 * Bağlanamayan eylem silinmez: `uygun` false döner, parça soluk görünür («bu sayfada yok»). */
(function () {
  'use strict';
  const w = window, d = document;
  if (w.__abCarkEylem) return;
  w.__abCarkEylem = 1;
  const C = w.AbCark;
  if (!C) { w.__abCarkEylem = 0; return; } // cark.js önce yüklenir; o da bu dosyayı ister
  const safe = (f, y) => { try { return f(); } catch (e) { return y; } };
  const E = (id, t) => C.eylem(id, t);
  const X = () => w.AbKalemX || null;
  const V = () => w.__abVurgu || null;
  const K = () => w.AbKalem || null;
  const ipucu = (m) => C.ipucu(m);
  const BETIK = (d.currentScript && d.currentScript.src) || '';
  const H = d.documentElement;
  // Akademi uygulamasının kökü (React, tek kök): html[data-ab-kalem=uygulama] ya da meta tek-kok. Ayrıntı en alttaki UYGULAMA KİPİ bölümünde.
  const UYG = safe(() => H.getAttribute('data-ab-kalem') === 'uygulama' || !!d.querySelector('meta[name="atmosfer-akademisi"][content="tek-kok"]'), false);
  if (UYG && !H.getAttribute('data-ab-cark-kip')) H.setAttribute('data-ab-cark-kip', 'uygulama');
  // uygulamanın sayfa kalemi açıkken (html.t9kalem-acik) çark Kalem'i önce onu kapatır: sayfaya çizgi düşmesin (İ-28)
  const uygKalemKapat = () => { if (!UYG || !H.classList.contains('t9kalem-acik')) return; const x = X(); if (x && x.destekli && safe(() => x.destekli('kapat'), false)) safe(() => x.eylem('kapat')); };

  function beyazYukle(f) {
    if (w.AbBeyaz) { f(w.AbBeyaz); return; }
    const k = K(); // kalem.js kendi sürüm ekiyle yükler → beyaz.js için tek adres
    if (k && typeof k.beyazYukle === 'function') { k.beyazYukle(f); return; }
    const s = d.createElement('script');
    s.src = safe(() => new URL('beyaz.js?v=c1', BETIK || location.href).href, 'beyaz.js'); s.async = true;
    s.onload = () => { if (w.AbBeyaz) f(w.AbBeyaz); };
    s.onerror = () => ipucu('Beyaz sayfa açılamadı; bağlantını denetle.');
    (d.head || d.documentElement).appendChild(s);
  }
  // Çizim kuralı tek kapısı (İ-28): kalem.js K3-k gelince AbKalem.cizimIzni(); öncesinde ★ kapalı.
  const cizimIzni = () => { const k = K(); if (k && typeof k.cizimIzni === 'function') return !!safe(() => k.cizimIzni(), false); return C.ayar.al('cizim.dogrudan') === true; };
  const secKipVar = () => { const v = V(); return !!(v && typeof v.secKip === 'function'); };

  // ── KIRP-ÇİZ KİPİ (§8.4) ───────────────────────────────────────────────────────
  const CK = { acik: false, arac: 'kalem', tek: true, bas: null, cip: null };
  function cipGoster(on) {
    if (!on) { if (CK.cip && CK.cip.isConnected) CK.cip.remove(); return; }
    if (!CK.cip) {
      CK.cip = d.createElement('div'); CK.cip.className = 'abc-cizcip abi-ui'; CK.cip.setAttribute('data-ab-cark', ''); CK.cip.setAttribute('role', 'status');
      CK.cip.innerHTML = '<span data-ab-cark="">Çiz · kırpmak için sürükle · Esc</span><button type="button" data-ab-cark="" aria-label="Çizim kipini kapat">×</button>';
      CK.cip.querySelector('button').addEventListener('click', (e) => { e.preventDefault(); cizKip(false); });
      if (!d.getElementById('abc-cizstil')) {
        const st = d.createElement('style'); st.id = 'abc-cizstil';
        st.textContent = 'html.abc-cizkip,html.abc-cizkip body{cursor:crosshair}html.abc-cizkip a,html.abc-cizkip button{cursor:pointer}' +
          '.abc-cizcip{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147482100;display:flex;align-items:center;gap:8px;padding:6px 6px 6px 14px;border-radius:20px;background:#0f172a;color:#fff;font:600 14px/1.3 "IBM Plex Sans",system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,.3)}' +
          '.abc-cizcip button{width:30px;height:30px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:18px;line-height:1;cursor:pointer}';
        (d.head || d.documentElement).appendChild(st);
      }
    }
    (d.body || d.documentElement).appendChild(CK.cip);
  }
  function cizKip(acik, o) {
    if (acik === undefined) return CK.acik;
    o = o || {};
    const yeni = !!acik;
    if (yeni) { CK.arac = o.arac || CK.arac || 'kalem'; CK.tek = o.tek !== false; }
    if (yeni) uygKalemKapat();
    if (yeni === CK.acik) return CK.acik;
    CK.acik = yeni; CK.bas = null;
    d.documentElement.classList.toggle('abc-cizkip', yeni);
    cipGoster(yeni);
    if (yeni && secKipVar() && safe(() => V().secKip(), false)) safe(() => V().secKip(false)); // karşılıklı dışlama
    if (yeni && C.secim && safe(() => C.secim.acik(), false)) safe(() => C.secim.kapat()); // çizim ↔ seçim kipi birlikte açık kalmaz
    safe(() => d.dispatchEvent(new CustomEvent('abcizkip', { detail: { acik: yeni, arac: CK.arac } })));
    return CK.acik;
  }
  C._cizKipKur(cizKip);
  const yazi = (t) => !!(t && t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  addEventListener('pointerdown', (e) => {
    if (!CK.acik || C.acik()) return;
    if (e.pointerType === 'touch') return; // parmak sayfayı gezdirmeye devam eder
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const t = e.target;
    if (!t || (t.closest && t.closest('[data-ab-cark], .abi-ui, a[href], button, input, textarea, select, label')) || yazi(t)) return;
    CK.bas = { x: e.clientX, y: e.clientY, pid: e.pointerId, tur: e.pointerType };
  }, true);
  addEventListener('pointermove', (e) => {
    const B = CK.bas; if (!B || e.pointerId !== B.pid) return;
    if (Math.abs(e.clientX - B.x) <= 8 && Math.abs(e.clientY - B.y) <= 8) return;
    CK.bas = null;
    const arac = CK.arac, kat = safe(() => (K() && K().aktifKat ? K().aktifKat() : null), null);
    if (CK.tek) cizKip(false);
    e.preventDefault();
    // K3-bz gelince kırp perdesi basış noktasından başlar ve çizim sayfası ön seçili araçla açılır.
    beyazYukle((Bz) => (Bz.kirpYeni ? Bz.kirpYeni({ kat, baslangic: { x: B.x, y: B.y }, arac }) : Bz.ac()));
  }, true);
  const bitir = (e) => { if (CK.bas && e.pointerId === CK.bas.pid) CK.bas = null; };
  addEventListener('pointerup', bitir, true);
  addEventListener('pointercancel', bitir, true);
  d.addEventListener('selectstart', (e) => { if (CK.acik && CK.bas && CK.bas.tur === 'mouse') e.preventDefault(); }, true);
  addEventListener('keydown', (e) => { if (CK.acik && e.key === 'Escape' && !C.acik()) { cizKip(false); e.preventDefault(); } }, true);
  d.addEventListener('abvurgukip', (e) => { if (e.detail && e.detail.acik && CK.acik) cizKip(false); });

  // ── KALEM VE ARAÇLAR ───────────────────────────────────────────────────────────
  const ARAC_AD = { kalem: 'Kalem', fosfor: 'Fosforlu', vurgu: 'Vurgu', silgi: 'Silgi', kement: 'Kement', sekil: 'Şekil', not: 'Not' };
  const ARAC_SIMGE = { kalem: 'i:kalem', fosfor: 'i:vurgu', vurgu: 'i:vurgu', silgi: 'i:silgi', kement: 'i:secim', sekil: 'i:sekil', not: 'i:not' };
  const SAYFADA_YOK = { silgi: 1, kement: 1 }; // çarkın kırp-çiz kipinde yok; 16 Ara: sitede kalemin silgisi / kementi (ya da Seçim) açılır
  function aracSec(ad) { const k = K(); if (k && typeof k.aracYaz === 'function') safe(() => k.aracYaz(ad)); }
  function aracCalistir(ad, b) {
    if (b && b.cizimSayfasi) { const B = w.AbBeyaz; if (B && typeof B.arac === 'function') return B.arac(ad) !== false; const x = X(); if (x && x.destekli && x.destekli('arac:' + ad)) return x.eylem('arac:' + ad) !== false; return false; }
    if (cizimIzni()) { const x = X(); if (x && x.destekli && x.destekli('arac:' + ad)) return x.eylem('arac:' + ad) !== false; const k = K(); if (k && k.ac) { k.ac(ad); return true; } return false; }
    if (SAYFADA_YOK[ad]) {
      if (ad === 'kement' && C.secim && typeof C.secim.ac === 'function') { cizKip(false); C.secim.ac(); return true; }
      const k = K(); if (k && typeof k.ac === 'function') { cizKip(false); k.ac(ad); return true; }
      ipucu('Kalem yükleniyor, birazdan yeniden dene'); return false;
    }
    aracSec(ad);
    cizKip(true, { arac: ad, tek: true });
    return true;
  }
  function renkler() {
    const x = X(); const r = x && x.al ? safe(() => x.al('cizgi.renkler'), null) : null;
    if (Array.isArray(r) && r.length) return r;
    const k = K(); const r2 = k && k.renkler ? safe(() => k.renkler(), null) : null;
    return Array.isArray(r2) && r2.length ? r2 : ['#111111', '#1d4ed8', '#dc2626'];
  }
  function kalemOzellik() { // §9.5: ↑ Kırp → çiz · → Renk · ← Kalınlık · ↓ Araç
    const R = renkler(); const ilk = ['up', 'left', 'right'];
    const renkAlt = R.slice(0, 3).map((_, i) => ({ yuva: ilk[i], eylem: 'x-renk:' + i }));
    if (R.length > 3) renkAlt.push({ yuva: 'down', ad: 'Daha', simge: 'i:diger', alt: R.slice(3, 11).map((_, j) => ({ yuva: ['up', 'down', 'left', 'right', 'upLeft', 'upRight', 'downLeft', 'downRight'][j], eylem: 'x-renk:' + (j + 3) })) });
    return [
      { yuva: 'up', eylem: 'kirp' },
      { yuva: 'right', ad: 'Renk', simge: 'i:renk', alt: renkAlt },
      { yuva: 'left', eylem: 'x-deger:cizgi.px' },
      { yuva: 'down', ad: 'Araç', simge: 'i:kalem', alt: [{ yuva: 'up', eylem: 'x:arac:fosfor' }, { yuva: 'left', eylem: 'x:arac:silgi' }, { yuva: 'right', eylem: 'x:arac:sekil' }, { yuva: 'down', eylem: 'x:arac:not' }] },
    ];
  }
  E('kalem', {
    ad: 'Kalem', simge: 'i:kalem', grup: 'kalem', tur: 'arac',
    sec: () => aracSec('kalem'), // girince yalnız seçili araç (kırp / perde YOK)
    calistir: (b) => aracCalistir('kalem', b),
    ozellik: kalemOzellik,
  });
  C.cozucu('x:arac:', (id) => {
    const ad = id.slice(7); // 'x:arac:' = 7 harf
    return {
      ad: ARAC_AD[ad] || ad, simge: ARAC_SIMGE[ad] || 'i:kalem', grup: 'kalem', tur: 'arac',
      sec: () => aracSec(ad),
      uygun: (b) => !SAYFADA_YOK[ad] || !!(b && b.cizimSayfasi) || cizimIzni() || !!(K() && K().ac) || !!(C.secim && C.secim.ac),
      yokIpucu: 'Kalem yükleniyor, birazdan yeniden dene',
      calistir: (b) => aracCalistir(ad, b),
    };
  });
  const X_AD = { geriAl: 'Geri al', yinele: 'Yinele', renkDongu: 'Sonraki renk', kalinDongu: 'Kalınlık', aracDongu: 'Sonraki araç', sonArac: 'Önceki araç', serit: 'Araç şeridi', gizle: 'Çizgileri gizle', temizle: 'Temizle', kapat: 'Kalemi kapat', kirp: 'Kırp', beyaz: 'Beyaz sayfa', notlarim: 'Notlarım' };
  const X_SIMGE = { geriAl: 'i:geriAl', yinele: 'i:yinele', renkDongu: 'i:renk', kalinDongu: 'i:kalinlik', serit: 'i:menu', temizle: 'i:silgi', kirp: 'i:kirp', beyaz: 'i:beyaz', notlarim: 'i:notlarim' };
  C.cozucu('x:', (id) => {
    const k = id.slice(2);
    if (k.indexOf('arac:') === 0) return null;
    return {
      ad: X_AD[k] || k, simge: X_SIMGE[k] || 'i:kalem', grup: 'kalem', tur: 'eylem', tehlikeli: k === 'temizle',
      uygun: () => { const x = X(); return !!(x && x.destekli && x.destekli(k)); },
      calistir: () => X().eylem(k) !== false,
    };
  });
  const DEGER = {
    'cizgi.px': { ad: 'Kalınlık', min: 1, max: 28, al: (x) => Math.round(+x.al('cizgi.px') * 2) || 6, yaz: (x, v) => { x.yaz('cizgi.px', v / 2); x.yaz('cizgi.kalinlik', 'ozel'); }, goster: (v) => (v / 2).toString().replace('.', ',') + ' px' },
    'cizgi.fosforPx': { ad: 'Fosforlu kalınlık', min: 6, max: 40, al: (x) => Math.round(+x.al('cizgi.fosforPx')) || 16, yaz: (x, v) => x.yaz('cizgi.fosforPx', v), goster: (v) => v + ' px' },
  };
  C.cozucu('x-deger:', (id) => {
    const k = id.slice(8), D = DEGER[k]; if (!D) return null;
    return {
      ad: D.ad, simge: 'i:kalinlik', grup: 'kalem', tur: 'deger',
      uygun: () => { const x = X(); return !!(x && x.al && x.yaz); },
      deger: { al: () => D.al(X()), yaz: (v) => D.yaz(X(), v), min: D.min, max: D.max, adimPx: 26, eksen: 'y', goster: D.goster },
      calistir: () => false,
    };
  });
  C.cozucu('x-renk:', (id) => {
    const i = +id.slice(7); const R = renkler(); const r = R[i];
    if (r == null) return null;
    return {
      ad: 'Renk ' + (i + 1), simge: 'r:' + r, grup: 'kalem', tur: 'eylem',
      uygun: () => { const k = K(); return !!(k && k.renkSec); },
      yokIpucu: 'Kalem yüklenince renk seçilir',
      calistir: () => { K().renkSec(i); return true; },
    };
  });
  // k:<komut> — uygulamanın komutları. Uygulama köprüsü her komutu AbCark.eylem('k:' + id, …) ile kendisi ekler (İ-26);
  // eklenmemiş (ya da kaldırılmış) komut silinmez, soluk kalır.
  C.cozucu('k:', () => ({ ad: 'Uygulama komutu', simge: 'i:menu', grup: 'diger', tur: 'eylem', uygun: () => false, yokIpucu: 'Bu komut şu an yok', calistir: () => false }));

  // ── İŞARET ─────────────────────────────────────────────────────────────────────
  E('vurgula-sec', {
    ad: 'Seçerek vurgula', simge: 'i:vurgu', grup: 'isaret', tur: 'arac',
    uygun: secKipVar, yokIpucu: 'Seçerek vurgula yakında geliyor',
    durum: () => ({ acik: secKipVar() ? !!safe(() => V().secKip(), false) : false }),
    calistir: () => { const on = !safe(() => V().secKip(), false); V().secKip(on); if (on) cizKip(false); return true; },
  });
  E('secim', {
    ad: 'Seçim', simge: 'i:secim', grup: 'isaret', tur: 'arac',
    uygun: () => !!(C.secim && C.secim.ac) || !!(K() && K().ac), yokIpucu: 'Seçim aracı yükleniyor, birazdan yeniden dene',
    calistir: () => { cizKip(false); if (C.secim && C.secim.ac) { C.secim.ac(); return true; } const k = K(); if (k && k.ac) { k.ac('kement'); return true; } return false; },
  });
  E('gecis-vurgu-ciz', {
    ad: 'Vurgula ⇄ Çiz', simge: 'i:gecis', grup: 'isaret', tur: 'gecis',
    durum: () => (cizKip() ? { acik: true, ad: 'Çiz', simge: 'i:kalem' } : { acik: false, ad: 'Vurgula', simge: 'i:vurgu' }),
    calistir: () => {
      if (cizKip()) { cizKip(false); if (secKipVar()) safe(() => V().secKip(true)); }
      else { if (secKipVar()) safe(() => V().secKip(false)); cizKip(true, { tek: false, arac: 'kalem' }); }
      return true;
    },
  });
  E('notlarim', { ad: 'Notlarım', simge: 'i:notlarim', grup: 'isaret', uygun: () => !!(V() && V().panel), calistir: () => { V().panel('n'); return true; } });
  E('isaretlerim', { ad: 'İşaretlerim', simge: 'i:isaret', grup: 'isaret', uygun: () => !!(V() && V().panel), calistir: () => { V().panel('v'); return true; } });
  E('not', { ad: 'Not ekle', simge: 'i:not', grup: 'isaret', uygun: () => !!(V() && V().not), calistir: (b) => { V().not(b.nokta.x, b.nokta.y); return true; } });
  E('kirp', { ad: 'Kırp → çiz', simge: 'i:kirp', grup: 'kalem', calistir: () => { beyazYukle((B) => (B.kirpYeni ? B.kirpYeni() : B.ac())); return true; } });
  E('beyaz-sayfa', { ad: 'Beyaz sayfa', simge: 'i:beyaz', grup: 'kalem', calistir: () => { const k = K(); if (k && k.beyaz) k.beyaz(); else beyazYukle((B) => B.ac()); return true; } });

  // ── GEZİNME / GÖRÜNÜM / PENCERE ────────────────────────────────────────────────
  E('ara', { ad: 'Ara', simge: 'i:ara', grup: 'gezinme', uygun: () => !!(w.AraBalon && w.AraBalon.ac), calistir: () => { w.AraBalon.ac({ odak: true }); return true; } });
  const tam = () => w.__abTamEkran || null;
  E('tam-ekran', {
    ad: 'Tam ekran', simge: 'i:tam', grup: 'gorunum', tur: 'gecis',
    uygun: () => { const T = tam(); const s = T && T.durum ? safe(() => T.durum(), null) : null; return !!(s && s.destek); },
    durum: () => { const T = tam(); const s = T && T.durum ? safe(() => T.durum(), null) : null; return s && s.tam ? { acik: true, ad: 'Pencereye dön' } : { acik: false }; },
    calistir: () => tam().cevir() !== false, // X.eylem('tamEkran') tam ekran kilidini atlar → kullanılmaz
  });
  E('pencerede-ac', { ad: 'Pencerede aç', simge: 'i:pencere', grup: 'pencere', uygun: (b) => !!(w.AbCtrl && w.AbCtrl.ac && b && b.hedefEl), calistir: (b) => w.AbCtrl.ac(b.hedefEl) !== false });
  E('menu', { ad: 'Menü', simge: 'i:menu', grup: 'pencere', uygun: () => !!(w.AbMenu && w.AbMenu.ac), calistir: (b) => { w.AbMenu.ac(b.hedefEl, b.nokta.x, b.nokta.y); return true; } });
  const sade = () => w.__abSade || null;
  E('icindekiler', {
    ad: 'İçindekiler', simge: 'i:terim', grup: 'gezinme', tur: 'gecis',
    uygun: () => { const S = sade(); return !!(S && S.icEtkin !== false && S.ic && S.ic.durum && safe(() => S.ic.durum().var, false)); },
    calistir: () => { const S = sade(); (S.ac || S.ic.ac)(); return true; },
  });
  E('yuzen-pencereler', { ad: 'Pencereler', simge: 'i:yuzen', grup: 'pencere', uygun: () => !!(w.AbYuzen && typeof w.AbYuzen.one === 'function'), yokIpucu: 'Açık pencere yok', calistir: () => { w.AbYuzen.one(); return true; } });
  E('terim', { ad: 'Terim kartı', simge: 'i:terim', grup: 'ders', uygun: (b) => !!(w.AbTerim && typeof w.AbTerim.ac === 'function' && b && b.hedefEl && b.hedefEl.closest && b.hedefEl.closest('[data-terim], .terim')), calistir: (b) => w.AbTerim.ac(b.hedefEl) !== false });
  const akici = () => w.AbAkici || null;
  E('akici', {
    ad: 'Akıcı gezinme', simge: 'i:akici', grup: 'gorunum', tur: 'gecis',
    uygun: () => !!(akici() && akici().acik),
    durum: () => ({ acik: !!safe(() => akici().acik(), false) }),
    calistir: () => { const A = akici(); if (safe(() => A.acik(), false)) A.kapat(); else A.ac(); return true; },
  });
  // ── GEZ (İ-25 «sitenin ana geziş tarzı çark») ─────────────────────────────────
  // Üç bağlamda aynı eylemler: uygulama kökü (React hash rotaları; köprünün git:* tanımları önce gelir), tam ekran kabuğu
  // (C._kabukAna: rota üst belgede → __abKabuk.git kabuğu kapatıp rotaya gider) ve tek başına açılan alt site (KOK#/…).
  const KOK = safe(() => new URL('../', BETIK || location.href).href, '/');
  const KAB = !!C._kabukAna;
  const ustC = () => (KAB ? safe(() => w.top.AbCark, null) : null);
  const yolHash = (yol) => '#/' + String(yol || '').split('/').filter(Boolean).map(encodeURIComponent).join('/');
  const rotaAyni = (a, b) => String(a || '').replace(/^#?\/?/, '').replace(/\/$/, '') === String(b || '').replace(/^#?\/?/, '').replace(/\/$/, '');
  function uygGit(yol) { // yol: '' (ana sayfa) | 'kapi/ogren/dersler' | 'ders/<slug>'
    if (UYG) { if (rotaAyni(location.hash, yolHash(yol))) safe(() => scrollTo({ top: 0, behavior: 'instant' })); else location.hash = yolHash(yol); return true; }
    if (KAB) {
      const K = safe(() => w.top.__abKabuk, null);
      const ilk = (K && safe(() => K.durum().ilk, '')) || safe(() => w.top.location.href, KOK);
      const hedef = String(ilk).split('#')[0] + yolHash(yol);
      if (K && safe(() => K.git(hedef), false) !== false) return true;
      safe(() => { w.top.location.href = hedef; }); return true;
    }
    location.href = KOK + yolHash(yol); return true;
  }
  const uygTanim = (id) => { if (!UYG) return null; const T = C.eylem(id); return T && T.kaynak === 'uygulama' && typeof T.calistir === 'function' ? T : null; };
  const uygUygun = (T) => !!T && safe(() => typeof T.uygun !== 'function' || !!T.uygun(), false);
  const gitCalistir = (id, yol) => { const T = uygTanim(id); return T ? T.calistir() !== false : uygGit(yol); };
  // son açılan dersler (yalnız bu tarayıcıda; uygulama kökünde #/ders/<slug> rotasından izlenir, ilk açılışta akademi.t8yol'dan tohum)
  const SON_A = 'ab:cark-son-ders', SLUG = /^[a-z0-9-]{1,40}$/i;
  const slugAd = (s) => String(s || '').replace(/-/g, ' ').toUpperCase();
  function sonDersler() {
    let L = safe(() => JSON.parse(localStorage.getItem(SON_A) || '[]'), []);
    L = (Array.isArray(L) ? L : []).filter((x) => x && typeof x.s === 'string' && SLUG.test(x.s));
    if (!L.length) {
      const y = safe(() => JSON.parse(localStorage.getItem('akademi.t8yol') || 'null'), null);
      if (y && typeof y.sonDers === 'string' && SLUG.test(y.sonDers)) L.push({ s: y.sonDers });
      if (y && y.son && typeof y.son === 'object') Object.keys(y.son).forEach((s) => { if (SLUG.test(s) && !L.some((x) => x.s === s)) L.push({ s }); });
    }
    return L.slice(0, 8);
  }
  function sonDersYaz(s) {
    if (!SLUG.test(s || '')) return;
    const T = uygTanim('git:ders:' + s); const L = sonDersler(); const eski = L.find((x) => x.s === s) || {};
    const ilk = { s, ad: (T && T.ad) || eski.ad, k: (T && T.kisa) || eski.k };
    if (L[0] && L[0].s === s && L[0].ad === ilk.ad && L[0].k === ilk.k) return;
    safe(() => localStorage.setItem(SON_A, JSON.stringify([ilk, ...L.filter((x) => x.s !== s)].slice(0, 8))));
  }
  if (UYG) {
    const iz = () => { const m = /^#\/ders\/([^/?#]+)/.exec(location.hash || ''); if (m) sonDersYaz(safe(() => decodeURIComponent(m[1]), '')); };
    addEventListener('hashchange', iz); setTimeout(iz, 0); setTimeout(iz, 1500); // köprü tanımları (ad, kod) geç gelebilir
  }
  // git:* uygulama dışında (kabuk / alt site): rota adları kabukta üst belgenin tanımından, alt sitede son dersler listesinden
  const gitTanim = (id) => {
    if (id === 'git:geri') return { ad: 'Geri', simge: 'i:geri', grup: 'gezinme', kaynak: 'uygulama', uygun: () => safe(() => history.length > 1, false), calistir: () => { history.back(); return true; } };
    let yol = null; const ds = id.indexOf('git:ders:') === 0 ? id.slice(9) : null;
    if (id === 'git:ana') yol = ''; else if (id === 'git:dersler') yol = 'kapi/ogren/dersler'; else if (ds && SLUG.test(ds)) yol = 'ders/' + ds;
    if (yol == null) return null; // önceki / sonraki kısım yalnız uygulamanın konu oynatıcısında (akis-* eylemleri sayfanın düğmelerine bakar)
    const u = ustC(); const uT = u ? safe(() => u.eylem(id), null) : null;
    const sd = ds ? sonDersler().find((x) => x.s === ds) : null;
    return {
      ad: (uT && uT.ad) || (sd && sd.ad) || ({ 'git:ana': 'Ana sayfa', 'git:dersler': 'Dersler' })[id] || slugAd(ds),
      kisa: (uT && uT.kisa) || (sd && sd.k) || (ds ? slugAd(ds) : undefined),
      simge: (uT && uT.simge) || ({ 'git:ana': 'i:ev', 'git:dersler': 'i:menu' })[id] || 'i:akis',
      grup: 'gezinme', kaynak: 'uygulama', calistir: () => uygGit(yol),
    };
  };
  if (!UYG && typeof C.cozucu === 'function') C.cozucu('git:', gitTanim);
  if (KAB) { // düzenleyici kataloğu kabukta da uygulamanın gezinme eylemlerini (ders ders) göstersin
    const u = ustC();
    for (const T of (u && typeof u.eylemler === 'function' ? safe(() => u.eylemler((e) => /^git:(ana|dersler|ders:)/.test(e.id)), []) : []) || []) { const t = gitTanim(T.id); if (t) E(T.id, t); }
  }
  // İ-6 kullanıcının kendi bağlantısı: düğüm eylemi 'bag:<adres>' (adı düğümde). Yalnız http(s); site içi adres tam ekranda kabukta,
  // uygulama rotası (#/…) uygulamada açılır, dış adres yeni sekmede.
  const bagCoz = (id) => {
    let u = null; try { u = new URL(id.slice(4), KOK); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    const ic = u.origin === location.origin;
    const ad = ic ? (decodeURIComponent(u.pathname.replace(/\/$/, '').split('/').pop() || '') || 'Ana sayfa') + (u.hash.length > 2 ? ' ' + decodeURIComponent(u.hash.slice(1)) : '') : u.hostname.replace(/^www\./, '');
    return {
      ad, simge: ic ? 'i:ileri' : 'i:pencere', grup: 'gezinme', kaynak: 'kullanici',
      calistir: () => {
        if (!ic) { safe(() => w.open(u.href, '_blank', 'noopener')); return true; }
        const kokYol = new URL(KOK).pathname;
        if ((u.pathname === kokYol || u.pathname === kokYol + 'index.html') && u.hash.indexOf('#/') === 0) return uygGit(u.hash.slice(2));
        const K = safe(() => w.top.__abKabuk, null);
        if (K && safe(() => K.durum().tam, false)) { K.git(u.href); return true; }
        safe(() => { (KAB ? w.top : w).location.href = u.href; }); return true;
      },
    };
  };
  if (typeof C.cozucu === 'function') C.cozucu('bag:', bagCoz);
  E('ana-sayfa', {
    ad: 'Ana sayfa', simge: 'i:ev', grup: 'gezinme',
    calistir: () => { if (UYG || KAB) return gitCalistir('git:ana', ''); const a = d.querySelector('a.ab-ev, .ab-ev a[href], a[data-ev]'); if (a) a.click(); else location.href = KOK; return true; },
  });
  const YUVA_D = ['up', 'left', 'right'];
  const dersKisa = (x) => { const T = C.eylem('git:ders:' + x.s); return (T && T.kisa) || x.k || slugAd(x.s); };
  E('dersler', { // araç düğümü: girince son açılan üç ders + «Tüm dersler»; girip ortada bırakmak = tüm dersler
    ad: 'Dersler', simge: 'i:ders', grup: 'gezinme', tur: 'arac',
    ozellik: () => {
      const o = sonDersler().slice(0, 3).map((x, i) => ({ yuva: YUVA_D[i], eylem: 'git:ders:' + x.s, ad: dersKisa(x) }));
      o.push({ yuva: 'down', eylem: 'git:dersler', ad: 'Tüm dersler', simge: 'i:menu' });
      return o;
    },
    calistir: () => gitCalistir('git:dersler', 'kapi/ogren/dersler'),
  });
  // önceki / sonraki kısım: uygulamanın konu oynatıcısı (git:*-kisim) → yoksa sayfadaki «Sonraki ›», «‹ Önceki», «Sonraki parça» … düğmesi
  const AKIS_EK = '(?:\\s+(?:parça|adım|soru|kısım|sayfa|bölüm|hafta|konu|slayt))?\\s*(?:\\([^)]{0,24}\\))?';
  const AKIS_RE = { s: new RegExp('^(?:sonraki|ileri|İleri)' + AKIS_EK + '\\s*[›→▶>»]?$', 'i'), o: new RegExp('^[‹←◀<«]?\\s*(?:önceki|Önceki)' + AKIS_EK + '$', 'i') };
  function akisDug(yon) {
    const sabit = d.querySelector(yon < 0 ? '[data-akis="onceki"], .akis-onceki, a[rel="prev"]' : '[data-akis="sonraki"], .akis-sonraki, a[rel="next"]');
    if (sabit && sabit.getClientRects().length) return sabit;
    const re = yon < 0 ? AKIS_RE.o : AKIS_RE.s; let yedek = null;
    for (const el of d.querySelectorAll('button, a[href], [role="button"]')) {
      if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[data-ab-cark], [aria-hidden="true"], [inert]')) continue;
      const a = (el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(), t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!((a && a.length <= 36 && re.test(a)) || (t && t.length <= 36 && re.test(t)))) continue;
      const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
      if (r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) return el;
      if (!yedek) yedek = el;
    }
    return yedek;
  }
  const akisTanim = (yon, ad, simge) => ({
    ad, simge, grup: 'gezinme', yokIpucu: 'Bu sayfada ' + ad.toLocaleLowerCase('tr') + ' yok',
    uygun: () => uygUygun(uygTanim(yon < 0 ? 'git:onceki-kisim' : 'git:sonraki-kisim')) || !!akisDug(yon),
    calistir: () => {
      const T = uygTanim(yon < 0 ? 'git:onceki-kisim' : 'git:sonraki-kisim');
      if (uygUygun(T)) return T.calistir() !== false;
      const b = akisDug(yon); if (!b) return false;
      b.click(); return true;
    },
  });
  E('akis-onceki', akisTanim(-1, 'Önceki kısım', 'i:geri'));
  E('akis-sonraki', akisTanim(1, 'Sonraki kısım', 'i:ileri'));
  const sinavDug = () => d.querySelector('[data-sinav="sonraki"], .sa-sonraki, button[data-k="sonraki"]');
  E('sinav', { ad: 'Sıradaki soru', simge: 'i:sinav', grup: 'ders', uygun: () => !!sinavDug(), calistir: () => { sinavDug().click(); return true; } });
  E('tekerlek-not', { ad: 'Hızlı not', simge: 'i:not', grup: 'isaret', uygun: () => !!(V() && V().notEkle), calistir: (b) => { V().notEkle(b.nokta.x, b.nokta.y); return true; } });
  E('kenar-gizle', { ad: 'Kenarı gizle', simge: 'i:kenar', grup: 'gorunum', tur: 'gecis', uygun: () => !!(C.kenar && C.kenar.cevir), yokIpucu: 'Baloncuk kenarı yakında', calistir: () => { C.kenar.cevir(); return true; } });
  const temaDug = () => d.querySelector('#tema, [data-tema-dug]');
  E('tema', { ad: 'Tema', simge: 'i:tema', grup: 'gorunum', tur: 'gecis', uygun: () => !!temaDug(), calistir: () => { temaDug().click(); return true; } });
  E('klavye-gez', {
    ad: 'Klavyeyle gez', simge: 'i:klavye', grup: 'gezinme', tur: 'gecis', kisayol: 'Çift boşluk',
    uygun: () => !!(w.AraBalon && w.AraBalon.kip),
    durum: () => ({ acik: !!safe(() => w.AraBalon.durum().kg, false) }),
    calistir: () => { w.AraBalon.kip(!safe(() => w.AraBalon.durum().kg, false)); return true; },
  });
  E('geri-sayfa', { ad: 'Geri', simge: 'i:geri', grup: 'gezinme', uygun: () => safe(() => history.length > 1, false), calistir: () => { history.back(); return true; } });
  E('ileri-sayfa', { ad: 'İleri', simge: 'i:ileri', grup: 'gezinme', calistir: () => { history.forward(); return true; } });
  E('ayarlar-cark', {
    ad: 'Çarkı düzenle', simge: 'i:cark', grup: 'diger',
    calistir: () => { C.duzenleyiciKur(null, { pencere: true }); return true; },
  });

  // ── UYGULAMA KİPİ (Akademi React kökü) ─────────────────────────────────────────
  // Statik taraftan uyarlama; uygulama köprüsü (React tur10-cark / kopru.ts) gelince onun kancaları önce gelir.
  if (!UYG) return;
  // gezinme: ana sayfa yukarıdaki GEZ bölümünde (git:ana); geri = uygulamanın geri zinciri (__yhBack: palet → panel adımı → geçmiş)
  E('geri-sayfa', {
    ad: 'Geri', simge: 'i:geri', grup: 'gezinme',
    uygun: () => typeof w.__yhBack === 'function' || safe(() => history.length > 1, false),
    calistir: () => { if (typeof w.__yhBack === 'function') { if (!safe(() => w.__yhBack(), true)) ipucu('Ana sayfadasın'); return true; } history.back(); return true; },
  });
  // klavye: uygulamanın kendi tuşları. (1) Önce davranan uygulama işleyicisi tuşu aldıysa (3B gezgin serbest / yerde kipinde W A S D)
  // ya da gezgin etkinse çark yalnız Shift+W ile açılır (TASARIM §4.5). (2) Açan tuşa kısa basış uygulamaya geri verilir
  // (kalem açıkken W = tahta): olay yeniden gönderilir, çark işaretli olayı geçirir.
  let SON_BAS = null;
  addEventListener('pointerdown', (e) => { SON_BAS = e.target; }, { capture: true, passive: true });
  const gezginAktif = () => {
    for (const c of d.querySelectorAll('canvas.t93b-serbest')) {
      if (d.pointerLockElement === c || d.activeElement === c) return true;
      const k = c.parentElement; if (k && SON_BAS && SON_BAS.isConnected && k.contains(SON_BAS)) return true;
    }
    return false;
  };
  C.tusSahibi((e) => e.__abcGecir === 1 || e.defaultPrevented || gezginAktif());
  C.kisaTus((e) => {
    const hedef = d.activeElement && d.activeElement !== d.body ? d.activeElement : (d.body || H);
    const o = { key: e.key, code: e.code, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, bubbles: true, cancelable: true, composed: true };
    for (const tur of ['keydown', 'keyup']) { const ev = new KeyboardEvent(tur, o); ev.__abcGecir = 1; safe(() => hedef.dispatchEvent(ev)); }
  });
  // Esc zinciri (ortak sözleşme window.__abEsc): çark ya da kırp-çiz kipi açıkken Esc önce onundur
  const ESC = (w.__abEsc = w.__abEsc || { S: ['balon', 'terim', 'kart', 'vurgu', 'pencere', 'yan'], A: {} });
  if (Array.isArray(ESC.S) && ESC.S.indexOf('cark') < 0) ESC.S.unshift('cark');
  if (ESC.A) ESC.A.cark = () => C.acik() || cizKip();
  // dokunma: açık çarka basılı tutmak uygulamanın bağlam menüsünü (sagtik.ts BASILI_YOK) açmasın, kalem ucu dokunuşu çizgi sayılmasın (oto.ts)
  const isaretle = () => d.querySelectorAll('.abc-perde, .abc-orb, .abc-rozet, .abc-iz, .abc-cizcip').forEach((el) => { el.setAttribute('data-t9menu', 'yok'); el.setAttribute('data-kalem', 'yok'); });
  d.addEventListener('abcark', (e) => { if (e.detail && e.detail.tur === 'ac') isaretle(); });
  d.addEventListener('abcizkip', isaretle);
  // açık çarkta biten dokunuşun tıkı üretilmez: uygulamanın kenar şeridi (hareket.ts bolge) perdeye düşen tıkı «boş kenar» sanıp sayfayı ilerletiyordu
  let tikYok = false;
  d.addEventListener('touchstart', (e) => { const t = e.target; tikYok = !!(t && t.closest && C.acik() && t.closest('[data-ab-cark]')); }, { capture: true, passive: true });
  d.addEventListener('touchend', (e) => { if (e.touches && e.touches.length) return; if (tikYok && e.cancelable) e.preventDefault(); tikYok = false; }, { capture: true, passive: false });
})();
