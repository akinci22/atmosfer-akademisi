/* ortak/cark-kenar.js — ÇARK baloncuk kenarı (TASARIM §6; İ-3…İ-8, İ-14). Yalnız üst belgede.
 * Düzenler (profil `ana.duzen`): ara-cark ★ · tek (tek baloncuk alt köşede) · cark-gecis · araclar · yok.
 * Baloncukta sürükleme YALNIZ çarktır (İ-20); gizleme kenardaki ince kulaktan ya da `kenar-gizle` eyleminden. Kulaktan sürükleme kolonu TAŞIR (serbest konum `kenar.konum`).
 * Ara dönem (ara-balon K1-ab(6) `konumDis` gelene dek): Ara balonu kendi yerinde kalır, kolon onun üstüne dizilir.
 * Eski kalem / ✂ düğmeleri html[data-ab-cark-kip="site"] iken gizlenir (Kalem çarkta). Uygulamada (kip «uygulama») ✂ kalır; kolon onun da üstüne dizilir
 * (uygulamadaki eski düğmelerin kaderi tek kalem kararıyla uygulama tarafında verilir). */
(function () {
  'use strict';
  const w = window, d = document;
  if (w.__abCarkKenar) return;
  w.__abCarkKenar = 1;
  const C = w.AbCark;
  if (!C) { w.__abCarkKenar = 0; return; }
  let UST = true; try { UST = w === w.top; } catch (e) { UST = false; }
  if (!UST && C._ana) UST = true; // kabuk çerçevesi asıl belge (üstte çark yok)
  if (!UST) return;
  const H = d.documentElement;
  const safe = (f, y) => { try { return f(); } catch (e) { return y; } };
  // kip: Akademi uygulamasının kökünde 'uygulama' (cark-eylem.js önce yazar)
  const UYG = safe(() => H.getAttribute('data-ab-kalem') === 'uygulama' || !!d.querySelector('meta[name="atmosfer-akademisi"][content="tek-kok"]'), false);
  if (!H.getAttribute('data-ab-cark-kip')) H.setAttribute('data-ab-cark-kip', UYG ? 'uygulama' : 'site');

  const STIL = `
html[data-ab-cark-kip="site"] .abi-dug:not(.abb-kdug),html[data-ab-cark-kip="site"] .abb-kdug{display:none!important}
html[data-ab-cark-duzen="tek"] .ab-balon,html[data-ab-cark-duzen="yok"] .ab-balon{opacity:0!important;pointer-events:none!important}
.abc-kolon{position:fixed;left:0;top:0;z-index:2147482000;display:flex;flex-direction:column;align-items:center;gap:10px;touch-action:none;-webkit-user-select:none;user-select:none;transition:opacity .18s ease}
.abc-kolon[hidden]{display:none}
.abc-baloncuk{position:relative;width:var(--abc-bb,52px);height:var(--abc-bb,52px);border-radius:50%;border:0;padding:0;margin:0;cursor:pointer;display:flex;align-items:center;justify-content:center;
  background:var(--acc,#1d4ed8);color:#fff;box-shadow:0 6px 18px rgba(15,23,42,.28);touch-action:none;-webkit-tap-highlight-color:transparent;font:600 13px/1 "IBM Plex Sans",system-ui,sans-serif}
.abc-baloncuk:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.abc-baloncuk .abc-bs{width:56%;height:56%;display:flex;align-items:center;justify-content:center}
.abc-baloncuk .abc-bs svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abc-baloncuk .abc-bs b{font-size:20px}
.abc-baloncuk .abc-bs .abc-renk{display:block;width:80%;height:80%;border-radius:50%}
.abc-baloncuk.abc-soluk{opacity:.55}
.abc-baloncuk.abc-acik-dur::after{content:"";position:absolute;right:3px;top:3px;width:11px;height:11px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 2px #fff}
.abc-baloncuk.abc-etkin{background:#0f172a}
.abc-kolon.abc-soluk-kolon .abc-baloncuk{opacity:.42}
.abc-kulak{position:fixed;left:0;top:0;width:24px;height:56px;z-index:2147482001;touch-action:none;cursor:grab;display:flex;align-items:center;justify-content:center;background:transparent;border:0;padding:0}
.abc-kolon.abc-tasiniyor{transition:none;opacity:.88}.abc-kulak.abc-tasiniyor{cursor:grabbing}
.abc-kulak::before{content:"";width:6px;height:40px;border-radius:4px;background:rgba(15,23,42,.38);box-shadow:0 0 0 1px rgba(255,255,255,.7)}
.abc-kulak[hidden]{display:none}
.abc-hap{position:fixed;top:0;width:14px;height:64px;z-index:2147482001;border:0;padding:0;cursor:pointer;background:var(--acc,#1d4ed8);box-shadow:0 2px 10px rgba(15,23,42,.3)}
.abc-hap[data-yan="sag"]{right:0;border-radius:10px 0 0 10px}
.abc-hap[data-yan="sol"]{left:0;border-radius:0 10px 10px 0}
.abc-hap[hidden]{display:none}
html.ab-kume-sol .abc-kolon,html.ab-kume-sol .abc-kulak,html.ab-kume-sol .abc-hap{opacity:0!important;pointer-events:none!important}
html[data-ab-cark-ara-yok] .ab-balon,html[data-ab-cark-eski-yok][data-ab-cark-kip="uygulama"] .abb-kdug,html[data-ab-cark-eski-yok][data-ab-cark-kip="uygulama"] .abi-dug{display:none!important}
html[data-ab-cark-gizli] .ab-balon,html[data-ab-cark-gizli][data-ab-cark-kip="uygulama"] .abb-kdug,html[data-ab-cark-gizli][data-ab-cark-kip="uygulama"] .abi-dug{opacity:0!important;pointer-events:none!important;transition:opacity .18s ease}
.abc-kulak::before{width:8px;height:44px;background:var(--acc,#1d4ed8);opacity:.62;box-shadow:0 0 0 2px rgba(255,255,255,.85),0 2px 8px rgba(15,23,42,.25)}
.abc-kulak:hover::before,.abc-kulak:focus-visible::before{opacity:.95}
.ab-kulak.abc-ortak-hap::before{width:10px;background:var(--acc,#1d5fd6);box-shadow:0 0 0 2px rgba(255,255,255,.85),0 4px 14px rgba(15,23,42,.3)}
.ab-kulak.abc-ortak-hap::after{content:"";position:absolute;top:50%;width:6px;height:6px;margin-top:-4px;border:solid #fff;border-width:0 0 2px 2px;transform:rotate(45deg);pointer-events:none}
.ab-kulak.abc-ortak-hap[data-yon=sag]::after{right:7px}
.ab-kulak.abc-ortak-hap[data-yon=sol]::after{left:7px;transform:rotate(-135deg)}
@media (prefers-reduced-motion: reduce){.abc-kolon{transition:none}}
`;
  let stil = null;
  function stilKur() { if (stil || !d.head) return; stil = d.createElement('style'); stil.id = 'abc-kenar-stil'; stil.textContent = STIL; d.head.appendChild(stil); }
  // data-t9menu="yok": uygulamanın parmakla basılı tut bağlam menüsü (sagtik.ts BASILI_YOK) baloncukta / kulakta açılmaz (sitede etkisiz)
  const oge = (tag, cls) => { const e = d.createElement(tag); e.className = cls; e.setAttribute('data-ab-cark', ''); e.setAttribute('data-t9menu', 'yok'); return e; };
  // baloncuğa dokunuşun ardından tarayıcının ürettiği tık üretilmez: baloncuk işini pointer olaylarıyla bitirdi; tık ise o arada açılan
  // perdeye düşüyordu (uygulamada kenar şeridi onu «boş kenar» sanıp sayfayı ilerletir). Kulakta bu yol değil, aşağıdaki hap tıkı yutucusu.
  const tikYutDokun = (el) => el.addEventListener('touchend', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });

  // ── düzen okuma ────────────────────────────────────────────────────────────────
  const ana = () => (C.duzen.al().profiller[C.duzen.profil()] || {}).ana || { kok: 'd_kok', duzen: 'ara-cark' };
  function kenarAyar() { return C.ayar.al('kenar'); }
  const yanBul = () => (C.yan ? C.yan() : 'sag');
  // baloncuk listesi: profilin `baloncuk` haritası (A3 düzenleyici) yoksa düzenden türetilir
  function baloncuklar() {
    const D = C.duzen.al(); const P = D.profiller[C.duzen.profil()] || {}; const A = P.ana || {};
    const kok = A.kok || 'd_kok'; const duzen = A.duzen || 'ara-cark';
    if (duzen === 'yok') return { duzen, liste: [] };
    const B = P.baloncuk && typeof P.baloncuk === 'object' ? Object.values(P.baloncuk).filter((b) => b && !b.sil && b.dugum !== 'ara').sort((a, b) => (a.sira || 0) - (b.sira || 0)) : null;
    if (B && B.length) return { duzen, liste: B.map((b) => (b.eylem ? { eylem: b.eylem } : { dugum: b.dugum })) };
    if (duzen === 'yok') return { duzen, liste: [] };
    if (duzen === 'cark-gecis') return { duzen, liste: [{ dugum: kok }, { eylem: 'gecis-vurgu-ciz' }] };
    if (duzen === 'cark-vurgu') return { duzen, liste: [{ dugum: kok }, { eylem: 'vurgula-sec' }] }; // İ-12: çark + tek dokunuşta seçerek vurgula
    if (duzen === 'vurgu') return { duzen, liste: [{ eylem: 'vurgula-sec' }] }; // İ-12: «hep seçerek vurgulayan» tek baloncuk
    if (duzen === 'araclar') {
      const n = D.dugum[kok]; const y = (n && n.yuva) || {};
      const L = ['up', 'left', 'right', 'down', 'upLeft', 'upRight', 'downLeft', 'downRight'].map((k) => y[k]).filter((id) => id && id !== '-' && D.dugum[id] && !D.dugum[id].sil).map((id) => ({ dugum: id }));
      return { duzen, liste: L.length ? L : [{ dugum: kok }] };
    }
    return { duzen, liste: [{ dugum: kok }] }; // ara-cark, tek
  }

  // ── kolon ─────────────────────────────────────────────────────────────────────
  let KOLON = null, KULAK = null, HAP = null, GIZLI = false, ORTAK = null, sokuculer = [], TASI = null; // TASI: kulaktan sürüklenirken geçici sol üst (px)
  function kur() {
    if (!d.body) return;
    stilKur();
    if (!KOLON) {
      KOLON = oge('div', 'abc-kolon abi-ui'); KOLON.setAttribute('role', 'toolbar'); KOLON.setAttribute('aria-label', 'Çark düğmeleri'); KOLON.id = 'abc-kolon';
      KULAK = oge('button', 'abc-kulak abi-ui'); KULAK.type = 'button'; KULAK.setAttribute('aria-label', 'Çark düğmelerini kenara gizle'); KULAK.title = 'Kenara gizle · dokun ya da dışa sürükle';
      d.body.append(KOLON, KULAK);
      kulakBagla();
    }
    yenidenKur();
  }
  let IMZA = '';
  const serbestMi = () => { const kn = kenarAyar().konum; return !!(kn && typeof kn.lx === 'number'); };
  const imza = () => safe(() => JSON.stringify([baloncuklar(), +kenarAyar().boy || 52, yanBul(), serbestMi()]), '');
  // İ-8 «yandaki düğmelerin TÜMÜ kişiselleştirilebilir»: çark dışındaki yan düğmeler (Ara balonu, uygulamadaki eski ✂) Ayarlar'dan kapatılabilir;
  // kapalıyken işlevleri çarkta (Ara, Kırp → çiz) ya da baloncuk olarak eklenir. Kabuk asıl belgeyse üst belgeye de yazılır.
  function yanDugmeIsaret() {
    const k = kenarAyar();
    const koy = (h) => { if (!h) return; h.toggleAttribute('data-ab-cark-ara-yok', !!k.araYok); h.toggleAttribute('data-ab-cark-eski-yok', !!k.eskiYok); };
    koy(H); if (C._kabukAna) safe(() => koy(w.top.document.documentElement));
  }
  function yenidenKur() {
    IMZA = imza(); yanDugmeIsaret();
    sokuculer.forEach((f) => safe(f)); sokuculer = [];
    KOLON.textContent = '';
    const { duzen, liste } = baloncuklar();
    H.setAttribute('data-ab-cark-duzen', duzen);
    const boy = +kenarAyar().boy || 52;
    KOLON.style.setProperty('--abc-bb', boy + 'px');
    for (const b of liste) {
      const y = C.yuzAl(b); if (!y) continue;
      const el = oge('button', 'abc-baloncuk abi-ui'); el.type = 'button';
      el.setAttribute('aria-label', b.dugum && (y.dv === 'alt' || y.dv === 'arac') ? 'Çark: ' + y.ad : y.ad); el.title = y.ad;
      el.innerHTML = '<span class="abc-bs" data-ab-cark="">' + y.html + '</span>';
      el.dataset.dugum = b.dugum || ''; el.dataset.eylem = b.eylem || y.eylem || ''; tikYutDokun(el);
      if (b.dugum && (y.dv === 'alt' || y.dv === 'arac')) sokuculer.push(C.baloncukBagla(el, { kok: b.dugum }));
      else eylemBaloncuk(el, y.eylem);
      KOLON.appendChild(el);
    }
    yuzTazele();
    const tekD = duzen === 'tek';
    KOLON.hidden = !liste.length; KULAK.hidden = !liste.length || (tekD && !serbestMi()); // İ-14: tek düzende kulak yalnız «Serbest» yerde (orada yalnız taşır, gizlemez)
    KULAK.setAttribute('aria-label', tekD ? 'Çark düğmesini taşı (ok tuşları)' : 'Çark düğmelerini taşı (ok tuşları) ya da kenara gizle');
    KULAK.title = tekD ? 'Sürükle: istediğin yere taşı' : 'Sürükle: istediğin yere taşı · dokun ya da dışa çek: kenara gizle';
    const once = GIZLI, yeni = !!kenarAyar().gizli && liste.length > 0 && duzen !== 'tek';
    if (once) goster(true); // yeniden kurulumda önce temiz yer, sonra gerekirse yeniden gizle
    yerle();
    if (yeni) gizle(true); else if (HAP) HAP.hidden = true;
  }
  function eylemBaloncuk(el, eid) {
    // eylem / geçiş baloncuğu: dokun = çalıştır; sürükleme yok sayılır (yalnız çark baloncuğunda sürükle = çark)
    let p0 = null;
    el.addEventListener('pointerdown', (e) => { if (e.button && e.pointerType === 'mouse') return; p0 = { x: e.clientX, y: e.clientY, t: performance.now() }; e.preventDefault(); });
    el.addEventListener('pointerup', (e) => {
      if (!p0) return; const q = p0; p0 = null;
      if (Math.hypot(e.clientX - q.x, e.clientY - q.y) > 12 || performance.now() - q.t > 700) return;
      const k = el.getBoundingClientRect();
      C.calistir(eid, Object.assign(C.baglam({ x: k.left + k.width / 2, y: k.top + k.height / 2 }), { giris: e.pointerType === 'pen' ? 'kalem' : e.pointerType === 'mouse' ? 'fare' : 'parmak' }));
      setTimeout(yuzTazele, 30);
    });
    el.addEventListener('pointercancel', () => { p0 = null; });
    el.addEventListener('click', (e) => { if (e.detail === 0) C.calistir(eid); e.preventDefault(); }); // klavye (Enter / Boşluk)
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  function yuzTazele() {
    if (!KOLON) return;
    for (const el of KOLON.querySelectorAll('.abc-baloncuk')) {
      const y = C.yuzAl(el.dataset.dugum ? { dugum: el.dataset.dugum } : { eylem: el.dataset.eylem }); if (!y) continue;
      el.classList.toggle('abc-soluk', !y.uygun);
      el.classList.toggle('abc-acik-dur', y.acik === true);
      if (el.dataset.eylem && !el.dataset.dugum) { el.querySelector('.abc-bs').innerHTML = y.html; el.title = y.ad; el.setAttribute('aria-label', y.ad); }
    }
  }

  // ── yerleşim ──────────────────────────────────────────────────────────────────
  const sagPay = () => { let v = 0; try { v = parseFloat(getComputedStyle(H).getPropertyValue('--ab-sag')) || 0; } catch (e) { v = 0; } return Math.max(0, Math.min(v, (innerWidth || 800) * 0.6)); };
  const altPay = () => { let v = 16; try { v = parseFloat(getComputedStyle(H).getPropertyValue('--ab-alt')) || 16; } catch (e) { v = 16; } return v; };
  function araKutuIn(D) {
    const a = D && D.querySelector('.ab-balon');
    if (!a || !a.getClientRects().length) return null;
    const cs = D.defaultView.getComputedStyle(a); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.display === 'none') return null;
    const r = a.getBoundingClientRect(); if (r.width < 10) return null;
    return r;
  }
  // kabuk çerçevesi asıl belgeyse Ara balonu üst belgede de olabilir (kabuk tam ekran, (0,0) → koordinat aynı)
  function araKutu() { return araKutuIn(d) || (C._kabukAna ? safe(() => araKutuIn(w.top.document), null) : null); }
  // Ara balonunun hemen üstündeki görünür eski düğmeler (uygulamada ✂): kolon bunların da üstüne dizilir, üst üste binmez
  function araUst(ara) {
    let u = ara.top;
    for (const el of d.querySelectorAll('.abb-kdug, .abi-dug')) {
      if (el.closest('[data-ab-cark]')) continue;
      const r = el.getBoundingClientRect(); if (r.width < 10) continue;
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      if (r.right > ara.left - 8 && r.left < ara.right + 8 && r.bottom <= u + 4 && r.top < u && u - r.bottom < 40) u = r.top;
    }
    return u;
  }
  function yerle() {
    if (!KOLON || KOLON.hidden) { if (KULAK) KULAK.hidden = true; return; }
    if (GIZLI) { if (HAP && !HAP.hidden) hapYerle(); return; } // gizliyken konum donar (birlikte çekilen Ara balonu kolonu yeniden dizmesin)
    const duzen = H.getAttribute('data-ab-cark-duzen');
    const yan = yanBul(); const k = kenarAyar(); const boy = +k.boy || 52;
    const n = KOLON.children.length; const yuk = n * boy + (n - 1) * 10;
    const Wd = d.documentElement.clientWidth || innerWidth, Hd = innerHeight;
    const sag = yan === 'sag' ? sagPay() : 0;
    let x, yUst;
    const ara = duzen === 'tek' ? null : araKutu();
    if (duzen === 'tek') { // tek el: alt köşe (solakta ayna)
      x = yan === 'sag' ? Wd - sag - 16 - boy : 16;
      yUst = Hd - altPay() - safe(() => parseFloat(getComputedStyle(H).getPropertyValue('--abc-guvenli')) || 0, 0) - yuk;
    } else if (ara) { // ara dönem: Ara balonunun üstüne 10 px aralıkla
      x = ara.left + ara.width / 2 - boy / 2;
      yUst = araUst(ara) - 10 - yuk;
      if (yUst < 8) yUst = ara.bottom + 10;
    } else {
      x = yan === 'sag' ? Wd - sag - 12 - boy : 12;
      if (k.yer === 'kose') yUst = Hd - altPay() - yuk; // köşe: alt köşeden yukarı doğru
      else { const yo = typeof k.yo === 'number' ? k.yo : 0.74; yUst = Math.round(yo * Hd - yuk / 2); }
    }
    // SERBEST KONUM (14 Ara, Akın: «istenilen yerde konumlanabilmeli, taşınabilmeli»): kulaktan sürüklenince profil başına `kenar.konum`
    // ({ lx, ty }: sol üstün kullanılabilir alana oranı, 0–1; ekran boyu değişince orantılı kalır). Varsa öbür yerleşimlerin yerine geçer.
    const kn = k.konum;
    if (TASI) { x = TASI.x; yUst = TASI.y; }
    else if (kn && typeof kn.lx === 'number' && typeof kn.ty === 'number') { x = kn.lx * Math.max(0, Wd - boy); yUst = kn.ty * Math.max(0, Hd - yuk); }
    yUst = Math.max(8, Math.min(Hd - yuk - 8, yUst));
    x = Math.max(4, Math.min(Wd - boy - 4, x));
    KOLON.style.left = Math.round(x) + 'px'; KOLON.style.top = Math.round(yUst) + 'px';
    KOLON.dataset.yan = (x + boy / 2) > Wd / 2 ? 'sag' : 'sol';
    if (!KULAK.hidden) {
      // kulak kolonla kenar (ya da yan panel) arasındaki boşluğa sığar: isabet 10–24 px, baloncuğun üstüne binmez
      const sagK = KOLON.dataset.yan === 'sag';
      const bos = sagK ? Wd - sagPay() - (x + boy + 1) : x - 1;
      const kg = Math.max(10, Math.min(24, Math.floor(bos)));
      KULAK.style.width = kg + 'px';
      KULAK.style.left = Math.round(sagK ? x + boy + 1 : x - 1 - kg) + 'px';
      KULAK.style.top = Math.round(yUst + yuk / 2 - 28) + 'px';
    }
    if (HAP && !HAP.hidden) hapYerle();
  }
  // şu anki kolon yeri → `kenar.konum` oranları
  function konumNe(x, y) {
    const k = kenarAyar(), boy = +k.boy || 52, n = Math.max(1, KOLON ? KOLON.children.length : 1), yuk = n * boy + (n - 1) * 10;
    const Wd = d.documentElement.clientWidth || innerWidth, Hd = innerHeight;
    if (x == null && KOLON) { x = parseFloat(KOLON.style.left) || 0; y = parseFloat(KOLON.style.top) || 0; }
    const o = (v, m) => Math.round(Math.max(0, Math.min(1, v / Math.max(1, m))) * 10000) / 10000;
    return { lx: o(x, Wd - boy), ty: o(y, Hd - yuk) };
  }
  let yerleZ = 0;
  const yerleSonra = () => { if (yerleZ) return; yerleZ = requestAnimationFrame(() => { yerleZ = 0; yerle(); }); };

  // ── gizleme (İ-5): kulak → kenarda ince hap kalır; hapa dokun → geri ─────────────
  // parmakla kulağa dokununca gizlenir; dokunuşun tıkı az sonra aynı yerde beliren hapa düşüp kolonu hemen geri getiriyordu → o tek tık yutulur
  let hapTik = 0;
  addEventListener('click', (e) => {
    if (!hapTik) return; const t = e.target;
    if (performance.now() - hapTik > 600) { hapTik = 0; return; }
    if (!(t && t.closest && t.closest('.abc-hap, .abc-ortak-hap'))) return;
    hapTik = 0; e.preventDefault(); e.stopPropagation();
  }, true);
  function kulakBagla() {
    // Kulak iki iş görür: SÜRÜKLE = kolonu istediğin yere taşı (yön serbest) · DOKUN ya da kenara doğru YATAY çek = kenara gizle.
    // Karar 12 px'lik ilk harekette bir kez verilir: dışa (yakın kenara) yatay çekiş gizlemedir, öbür her yön taşımadır. Tek düzende gizleme yok.
    let s = null;
    const tekMi = () => H.getAttribute('data-ab-cark-duzen') === 'tek';
    KULAK.addEventListener('pointerdown', (e) => { if (e.button && e.pointerType === 'mouse') return; e.preventDefault(); e.stopPropagation(); s = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, L: parseFloat(KOLON.style.left) || 0, T: parseFloat(KOLON.style.top) || 0, karar: null }; safe(() => KULAK.setPointerCapture(e.pointerId)); });
    KULAK.addEventListener('pointermove', (e) => {
      if (!s || e.pointerId !== s.id) return; e.preventDefault();
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.karar) {
        if (Math.hypot(dx, dy) < 12) return;
        const dis = KOLON.dataset.yan === 'sag' ? dx : -dx;
        s.karar = !tekMi() && dis > 0 && Math.abs(dy) < dis * 0.8 ? 'gizle' : 'tasi';
        if (s.karar === 'tasi') { KOLON.classList.add('abc-tasiniyor'); KULAK.classList.add('abc-tasiniyor'); }
      }
      if (s.karar !== 'tasi') return;
      TASI = { x: s.L + dx, y: s.T + dy }; yerleSonra();
    });
    const bit = (e) => {
      if (!s || e.pointerId !== s.id) return; const q = s; s = null;
      if (q.karar === 'tasi') {
        KOLON.classList.remove('abc-tasiniyor'); KULAK.classList.remove('abc-tasiniyor');
        if (yerleZ) { cancelAnimationFrame(yerleZ); yerleZ = 0; }
        if (e.type !== 'pointercancel' && TASI) { yerle(); const kk = konumNe(); TASI = null; C.ayar.yaz('kenar.konum', kk); } else TASI = null;
        yerle(); return;
      }
      if (e.type === 'pointercancel') return;
      if (e.pointerType === 'touch') hapTik = performance.now();
      if (tekMi()) return;
      const dx = e.clientX - q.x, sag = KOLON.dataset.yan === 'sag', dis = sag ? dx : -dx, kisa = Math.hypot(dx, e.clientY - q.y) <= 12 && performance.now() - q.t <= 450;
      // dışa ≥ 40 px; kulak kenara yakınsa parmak ekrandan taşamaz → eşik kenara kalan yola iner (en az 8 px)
      const yol = sag ? (d.documentElement.clientWidth || innerWidth) - q.x : q.x;
      if (dis >= Math.max(8, Math.min(40, yol - 4)) || kisa) gizle(false);
    };
    KULAK.addEventListener('pointerup', bit); KULAK.addEventListener('pointercancel', bit);
    KULAK.addEventListener('click', (e) => { if (e.detail === 0 && !tekMi()) gizle(false); e.preventDefault(); });
    // klavye: ok tuşları kolonu taşır (Shift ile büyük adım); konum hemen yazılır
    KULAK.addEventListener('keydown', (e) => {
      const Y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!Y) return;
      e.preventDefault(); const a = e.shiftKey ? 48 : 12;
      TASI = { x: (parseFloat(KOLON.style.left) || 0) + Y[0] * a, y: (parseFloat(KOLON.style.top) || 0) + Y[1] * a }; yerle();
      const kk = konumNe(); TASI = null; C.ayar.yaz('kenar.konum', kk); yerle();
    });
  }
  function hapYerle() {
    const r = KOLON.getBoundingClientRect(); const yuk = r.height || 120;
    HAP.dataset.yan = KOLON.dataset.yan || 'sag';
    HAP.style.top = Math.round(Math.max(8, Math.min(innerHeight - 72, (parseFloat(KOLON.style.top) || 0) + yuk / 2 - 32))) + 'px';
  }
  // İ-5 «yan düğmeler birlikte gizlensin»: kolon gizlenince Ara balonu (ve uygulamadaki eski ✂) da çekilir, hapla birlikte döner.
  // Kabuk çerçevesi asıl belgeyse Ara balonu üst belgede → işaret oraya da konur (üstün çark kenarı aynı kuralı taşır).
  function birlikteIsaret(yan) {
    const on = !!yan && kenarAyar().birlikte !== false;
    const koy = (h) => { if (!h) return; if (on) h.setAttribute('data-ab-cark-gizli', yan); else h.removeAttribute('data-ab-cark-gizli'); };
    koy(H); if (C._kabukAna) safe(() => koy(w.top.document.documentElement));
  }
  // kolonu ekran dışına itecek öteleme (yan panel açıkken --ab-sag payı da aşılır)
  const txHesap = (y) => { const L = parseFloat(KOLON.style.left) || 0, bw = +kenarAyar().boy || 52; return y === 'sag' ? (d.documentElement.clientWidth || innerWidth) - L + 8 : -(L + bw + 8); };
  function gizle(sessiz) {
    if (!KOLON || KOLON.hidden) return false;
    GIZLI = true;
    const yan = KOLON.dataset.yan || 'sag';
    const O = w.__abOrtak;
    if (O && typeof O.kenar === 'function') { // sitenin ortak kenar hapı (ara-balon.js kenarYap): aynı görünüm, yeniden yazılmaz
      if (!ORTAK) ORTAK = O.kenar({ el: () => KOLON, kimlik: 'abc-kolon', ad: 'Çark düğmelerini geri getir', title: 'Çark düğmeleri · dokun ya da içeri sürükle', tx: txHesap, yer: () => { const r = KOLON.getBoundingClientRect(); return { top: r.top, h: r.height }; }, getir: () => goster() });
      ORTAK.gizle(yan);
      const hp = ORTAK.hap && ORTAK.hap(); if (hp) { hp.setAttribute('data-ab-cark', ''); hp.classList.add('abc-ortak-hap'); }
    } else {
      KOLON.style.transform = 'translateX(' + txHesap(yan) + 'px)'; KOLON.inert = true;
      if (!HAP) { HAP = oge('button', 'abc-hap abi-ui'); HAP.type = 'button'; HAP.setAttribute('aria-label', 'Çark düğmelerini geri getir'); HAP.title = 'Çark düğmeleri · dokun'; HAP.addEventListener('click', () => goster()); d.body.appendChild(HAP); }
      HAP.hidden = false; hapYerle();
    }
    KULAK.hidden = true;
    birlikteIsaret(yan);
    if (!sessiz && !kenarAyar().gizli) C.ayar.yaz('kenar.gizli', true);
    return true;
  }
  function goster(sessiz) {
    if (!GIZLI) return false;
    GIZLI = false;
    birlikteIsaret(null); setTimeout(yerleSonra, 260); // Ara balonu belirdikten sonra kolon onun üstüne yeniden dizilir
    if (ORTAK && ORTAK.yon && ORTAK.yon()) ORTAK.getir(!!sessiz);
    KOLON.style.transform = ''; KOLON.inert = false;
    if (HAP) HAP.hidden = true;
    KULAK.hidden = KOLON.hidden || (H.getAttribute('data-ab-cark-duzen') === 'tek' && !serbestMi());
    if (!sessiz && kenarAyar().gizli) C.ayar.yaz('kenar.gizli', false);
    yerle();
    return true;
  }
  C.kenar = { konumNe: () => konumNe(), konumSifirla: () => C.ayar.yaz('kenar.konum', null), gizle: () => gizle(false), goster: () => goster(false), cevir: () => (GIZLI ? goster(false) : gizle(false)), gizliMi: () => GIZLI, yenile: () => KOLON && yenidenKur(), kolon: () => KOLON, yerle, liste: () => baloncuklar() };

  // ── olaylar ───────────────────────────────────────────────────────────────────
  d.addEventListener('abcark', (e) => {
    const t = e.detail && e.detail.tur;
    if (t === 'duzen' && KOLON) {
      // yalnız baloncuk listesi / boy / yan değişince yeniden kur; gizli bayrağı (başka sekme / cihaz) yerinde eşitlenir
      if (imza() !== IMZA) yenidenKur();
      else { const g = !!kenarAyar().gizli && !KOLON.hidden && H.getAttribute('data-ab-cark-duzen') !== 'tek'; if (g !== GIZLI) (g ? gizle(true) : goster(true)); else yerleSonra(); }
      if (GIZLI) birlikteIsaret(KOLON.dataset.yan || 'sag'); // «birlikte» ayarı gizliyken değişirse
      yanDugmeIsaret(); yerleSonra();
    }
    if (t === 'calistir' || t === 'kapat') setTimeout(yuzTazele, 30);
  });
  d.addEventListener('abcizkip', yuzTazele);
  d.addEventListener('abvurgukip', yuzTazele);
  addEventListener('resize', yerleSonra);
  const izle = () => {
    const mo = new MutationObserver(yerleSonra);
    mo.observe(H, { attributes: true, attributeFilter: ['class', 'style'] });
    const a = d.querySelector('.ab-balon'); if (a) mo.observe(a, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    else { const mb = new MutationObserver(() => { const b = d.querySelector('.ab-balon'); if (b) { mo.observe(b, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] }); mb.disconnect(); yerleSonra(); } }); mb.observe(d.body, { childList: true }); setTimeout(() => mb.disconnect(), 15000); }
  };
  const basla = () => {
    kur(); izle(); setTimeout(yerle, 400); setTimeout(yerle, 1500);
    // eski ✂ düğmesi (kalem.js) boşta sonradan gelir: gövdeye eklenen öğelerde bir süre yeniden yerleş
    if (d.body) { const mg = new MutationObserver(yerleSonra); mg.observe(d.body, { childList: true }); setTimeout(() => mg.disconnect(), 20000); }
  };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', basla, { once: true }); else basla();
})();
