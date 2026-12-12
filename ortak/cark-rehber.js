/* ortak/cark-rehber.js — ÇARK mini rehberleri (Akın 12 Ara: «görselli animasyonlu mini rehberler olmalı»).
 * cark.js boşta yükler (yalnız üst belge). Bağımlılık yalnız window.AbCark.
 * AbCark.rehber = { ac(konu?), kapat(), kur(kap, {gomulu:true}) → sökücü, konular(), surum:'r1' }
 * Her konu: 5–10 sn döngülü sahne (sahte sayfa + imleç / parmak / tuşlar + gerçek simgeli çark) + 2–4 adım yazısı.
 * Sahne kullanıcının GÜNCEL ayarlarını (AbCark.ayar.al) ve kendi kök çarkını (AbCark.duzen) gösterir.
 * «Sen dene»: gerçek olaylar (abcark / abcsecim / abcseckip, sayfa gezinmesi) ve durumla (AbCark.seviye,
 *   AbCark.kenar.gizliMi, düzenleyici açık mı) ✓ koyar.
 * İlk görüşte tek seferlik küçük tanıtım baloncuğu (localStorage 'ab:cark-rehber-gordu').
 * Bütün öğeler data-ab-cark="" taşır (çark sözleşmesi: bu öğelerde basılı tut çark / vurgu başlatmaz). */
(function () {
  'use strict';
  const w = window, d = document;
  if (w.__abCarkRehber) return;
  let UST = true; try { UST = w === w.top; } catch (e) { UST = false; }
  if (!UST && w.AbCark && w.AbCark._ana) UST = true; // kabuk çerçevesi asıl belge (üstte çark yok)
  if (!UST) return;
  const C = w.AbCark;
  if (!C) return;
  w.__abCarkRehber = 1;
  const SURUM = 'r1';
  const GORDU = 'ab:cark-rehber-gordu';
  const safe = (f, y) => { try { return f(); } catch (e) { return y; } };
  const snYaz = (ms) => String(Math.round((+ms || 2000) / 100) / 10).replace('.', ',') + ' sn';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lsOku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsYaz = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const azHareket = () => safe(() => matchMedia('(prefers-reduced-motion: reduce)').matches, false);
  const simge = (ad) => safe(() => C.simgeHtml('i:' + ad), '') || '';
  const isaretle = (kok) => { kok.setAttribute('data-ab-cark', ''); kok.querySelectorAll('*').forEach((e) => e.setAttribute('data-ab-cark', '')); return kok; };
  const oge = (tag, cls, html) => { const e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return isaretle(e); };
  const kbd = (s) => '<kbd>' + esc(s) + '</kbd>';
  const sn = (ms) => String(Math.round(ms / 100) / 10).replace('.', ',');

  // ── SAHNE ÖLÇÜLERİ (mantıksal px; sahne kabına göre ölçeklenir) ─────────────────
  const W0 = 320, H0 = 240, R = 54, PD = 44;
  const DIRS = ['up', 'right', 'left', 'down', 'upRight', 'upLeft', 'downRight', 'downLeft'];
  const Q = Math.SQRT1_2;
  const DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0], upLeft: [-Q, -Q], upRight: [Q, -Q], downLeft: [-Q, Q], downRight: [Q, Q] };
  const kistir = (x, y) => ({ x: Math.max(R + PD / 2 + 4, Math.min(W0 - R - PD / 2 - 4, x)), y: Math.max(80, Math.min(H0 - 80, y)) });
  const BOS = { x: 238, y: 150 };          // sahte sayfanın boş kenar payı
  const BAL = { x: 296, y: 96 };           // çark baloncuğu (kenar kolonu)
  const ARA = { x: 296, y: 128 };          // arama baloncuğu (kolonun altında)
  const KUL = { x: 313, y: 96 };           // kolonla kenar arasındaki ince kulak
  const ISR = { m1: { x: 40, y: 79, w: 56, h: 10 }, m2: { x: 110, y: 107, w: 66, h: 10 }, m3: { x: 24, y: 149, w: 50, h: 10 } };
  const isrOrta = (m) => ({ x: ISR[m].x + ISR[m].w / 2, y: ISR[m].y + ISR[m].h / 2 });
  const SATIR = [[66, 182], [80, 170], [94, 186], [108, 176], [136, 150], [150, 184], [164, 172], [178, 118], [192, 160], [206, 140]];
  const FORMUL = { x: 18, y: 115, yazi: '∂T/∂t = κ∇²T' };
  const RENK5 = [['#ffd43b', 'Sarı'], ['#69db7c', 'Yeşil'], ['#74c0fc', 'Mavi'], ['#f783ac', 'Pembe'], ['#ffa94d', 'Turuncu']]; // cark-secim.js VRENK
  const YUVA5 = ['up', 'left', 'right', 'upLeft', 'upRight'];

  // ── AYARLAR (kullanıcının güncel değerleri) ─────────────────────────────────────
  const TUS_AD = { Space: 'Boşluk', Enter: 'Enter', Escape: 'Esc', Backspace: '⌫' };
  const tusAd = (kod) => TUS_AD[kod] || String(kod || '').replace(/^Key/, '').replace(/^Digit/, '').replace(/^Shift\+/, 'Shift+');
  function profilAd(cihaz) {
    const p = safe(() => C.duzen.profil(), 'masa');
    if (cihaz === 'masa') return 'masa';
    return p === 'masa' ? 'telefon' : p;
  }
  function ayarlar(cihaz) {
    const D = safe(() => C.duzen.al(), null);
    const p = D && D.profilKip && D.profilKip.k === 'tek' ? 'masa' : profilAd(cihaz);
    const al = (k) => safe(() => C.ayar.al(k, p));
    const sema = safe(() => C.ayar.sema(), {}) || {};
    const T0 = sema.tetik || {};
    const KV = Object.assign({}, T0.klavye || {}, al('tetik.klavye') || {});
    const tetik = KV.tetik || 'KeyW'; let giris = KV.giris || 'KeyE'; if (giris === tetik) giris = 'KeyE';
    const bg = al('hassas.bekleGeri') || {};
    return {
      p, tetik, giris, K: tusAd(tetik), E: tusAd(giris), yon: KV.yon || 'oklar', birakinca: KV.birakinca || 'kapat',
      tutMs: +al('tetik.tutMs') || 400, icIce: al('fare.icIce') === 'birak-bas' ? 'birak-bas' : 'surdur',
      mobilAcilis: al('tetik.mobilAcilis') || 'ikisi', solTut: Object.assign({}, T0.solTut || {}, al('tetik.solTut') || {}),
      bekleGeri: bg.acik !== false, bekleGeriMs: +bg.ms || 2000, arti: al('gorsel.arti') !== false,
      kok: (D && D.profiller && D.profiller[p] && D.profiller[p].ana && D.profiller[p].ana.kok) || 'd_kok',
    };
  }
  const YON_TUS = {
    oklar: { up: '↑', left: '←', down: '↓', right: '→', ad: 'oklarla' },
    sayisal: { up: '8', left: '4', down: '2', right: '6', ad: 'sayısal takımla (8 4 6 2)' },
    wasd: { up: 'W', left: 'A', down: 'S', right: 'D', ad: 'W A S D ile' },
  };
  const SOL_AD = { vurgu: 'Vurgula', cark: 'Çark', yok: 'Hiçbiri', sec: 'Seç' };

  // ── MODEL: sahnedeki çark, kullanıcının kendi kök çarkından ─────────────────────
  const yz = (ad, ic, ek) => Object.assign({ ad, html: simge(ic) }, ek || {});
  function varsayilanKok() { // cark.js varsayilanDugumler ile aynı
    return { up: yz('Kalem', 'kalem', { dv: 'arac', eylem: 'kalem' }), left: yz('Seçerek vurgula', 'vurgu', { dv: 'eylem', eylem: 'vurgula-sec' }), right: yz('Seçim', 'secim', { dv: 'eylem', eylem: 'secim' }), down: yz('Ekle', 'arti', { arti: true }) };
  }
  function varsayilanKalem() { // cark-eylem.js kalemOzellik ile aynı
    return { up: yz('Kırp → çiz', 'kirp', { dv: 'eylem' }), right: yz('Renk', 'renk', { dv: 'alt' }), left: yz('Kalınlık', 'kalinlik', { dv: 'deger' }), down: yz('Araç', 'kalem', { dv: 'alt' }) };
  }
  function secimKok() { // cark-secim.js kokUret('baglam:secim')
    return { up: yz('Renk', 'renk', { dv: 'alt' }), right: yz('Kategori', 'notlarim', { dv: 'alt' }), left: yz('Yerine git', 'ileri', { dv: 'eylem' }), down: yz('Daha', 'diger', { dv: 'alt' }) };
  }
  function renkSeviye() {
    const o = {}; RENK5.forEach(([r, ad], i) => { o[YUVA5[i]] = { ad, html: safe(() => C.simgeHtml('r:' + r), '') || '', dv: 'eylem' }; }); return o;
  }
  const ilk = (P, f, sira) => (sira || DIRS).find((k) => P[k] && f(P[k])) || null;
  function modelKur(V) {
    const yuzu = (id) => { const y = safe(() => C.yuzAl({ dugum: id }), null); return y ? { ad: y.ad, html: y.html, dv: y.dv, eylem: y.eylem, id } : null; };
    const seviye = (id) => { const o = {}; for (const c of safe(() => C.duzen.cocuklar(id), []) || []) { const y = yuzu(c.id); if (y) o[c.dir] = y; } return o; };
    let kok = seviye(V.kok), ornek = false;
    const kn = safe(() => C.duzen.dugum(V.kok), null);
    if (V.arti && kn && kn.yuva) for (const dir of DIRS) if (kn.yuva[dir] === '-' && !kok[dir]) kok[dir] = yz('Ekle', 'arti', { arti: true });
    if (Object.keys(kok).length < 2) { kok = varsayilanKok(); ornek = true; }
    const M = { sv: { kok, secim: secimKok(), renk: renkSeviye(), vkok: varsayilanKok() }, ornek };
    // iç içe örneği: alt kümesi (ya da araç özelliği) olan ilk parça
    let icDir = ilk(kok, (y) => (y.dv === 'alt' || y.dv === 'arac') && y.id && Object.keys(seviye(y.id)).length >= 2, ['up', 'right', 'left', 'down', 'upRight', 'upLeft', 'downRight', 'downLeft']);
    let icP = icDir ? seviye(kok[icDir].id) : null;
    M.icOrnek = !icDir;
    if (!icDir) { M.sv.kokIc = varsayilanKok(); icDir = 'up'; icP = varsayilanKalem(); } else M.sv.kokIc = kok;
    M.ic = { dir: icDir, ad: M.sv.kokIc[icDir].ad, dv: M.sv.kokIc[icDir].dv };
    M.sv.ic = icP;
    M.ic.yaprak = ilk(icP, (y) => y.dv === 'eylem') || ilk(icP, () => true);
    M.sec = ilk(kok, (y) => !y.arti && y.dv === 'eylem', ['left', 'right', 'up', 'down', 'upLeft', 'upRight', 'downLeft', 'downRight']) || ilk(kok, (y) => !y.arti) || 'up';
    M.secim = ilk(kok, (y) => y.eylem === 'secim');
    M.arti = ilk(kok, (y) => y.arti);
    return M;
  }

  // ── ZAMAN ÇİZELGESİ: anahtar kareler; sayılar ara değerlenir, gerisi karede değişir ──
  const SAYI = ['px', 'py', 'pg', 'tut', 'cg', 'cx', 'cy', 'kx', 'gez', 'ed'];
  function cizelge() {
    const K = []; let t = 0;
    let S = { px: 150, py: 205, pg: 1, bas: 0, tut: 0, cg: 0, cx: 160, cy: 120, sv: null, sec: null, rz: '', yol: null, iz: 0, kilit: 0, tus: [], tikT: -1e9, sagT: -1e9, ip: '', kip: '', secili: [], cer: null, renk: {}, kx: 0, hap: 0, gez: 0, ed: 0, edSek: 'cark', edYuva: {}, edSec: null, edBtn: '', surukle: '' };
    const Z = {
      get t() { return t; },
      S: () => S,
      k(tt, ek) { t = Math.max(t, tt); S = Object.assign({}, S, ek || {}); K.push(Object.assign({}, S, { t })); return Z; },
      an(ek) { return Z.k(t, ek); },
      bekle(ms) { return Z.k(t + ms, {}); },
      git(ms, ek) { Z.k(t, {}); return Z.k(t + ms, ek); },
      kareler: () => K,
    };
    Z.an({});
    return Z;
  }
  function durumAl(K, tt) {
    if (!K.length) return null;
    let lo = 0, hi = K.length - 1;
    if (tt <= K[0].t) return K[0];
    if (tt >= K[hi].t) return K[hi];
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (K[m].t <= tt) lo = m; else hi = m - 1; }
    const a = K[lo], b = K[lo + 1];
    const f = (tt - a.t) / (b.t - a.t), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
    const o = Object.assign({}, a);
    for (const k of SAYI) if (a[k] !== b[k]) o[k] = a[k] + (b[k] - a[k]) * (k === 'tut' ? f : e);
    return o;
  }

  // ── EYLEM KALIPLARI (sahne betikleri bunlarla yazılır) ──────────────────────────
  function kalip(Z, M) {
    const ad = (sv, dir) => (M.sv[sv] && M.sv[sv][dir] && M.sv[sv][dir].ad) || '';
    const Y = {
      ad,
      imlec: (ms, x, y) => Z.git(ms, { px: x, py: y }),
      tik() { Z.an({ bas: 1, tikT: Z.t }); Z.bekle(110); Z.an({ bas: 0 }); },
      tut(ms) { const a = Math.min(200, ms / 2); Z.an({ bas: 1, tut: 0 }); Z.bekle(a); Z.an({ tut: 0.06 }); Z.git(ms - a, { tut: 1 }); Z.an({ tut: 0 }); },
      ac(x, y, sv, ek) { const c = kistir(x, y); Z.an(Object.assign({ cx: c.x, cy: c.y, sv, sec: null, rz: '', yol: null, cg: 0, kilit: 0 }, ek || {})); Z.git(150, { cg: 1 }); },
      kapa() { Z.git(150, { cg: 0 }); Z.an({ sv: null, sec: null, rz: '', yol: null, iz: 0, kilit: 0 }); },
      yone(dir, ms, sv, uz) {
        uz = uz || 36; const v = DV[dir], s = Z.S();
        Z.git(ms * 0.4, { px: s.px + v[0] * uz * 0.4, py: s.py + v[1] * uz * 0.4 });
        Z.an({ sec: dir, rz: 'Bırak: ' + ad(sv, dir) });
        Z.git(ms * 0.6, { px: s.px + v[0] * uz, py: s.py + v[1] * uz });
      },
      parca(dir) { const s = Z.S(); return { x: s.cx + DV[dir][0] * R, y: s.cy + DV[dir][1] * R }; },
      sec(sv, dir, bekle) { Z.an({ bas: 0, iz: 0, ip: '✓ ' + ad(sv, dir) }); Z.bekle(170); Y.kapa(); Z.bekle(bekle || 650); Z.an({ ip: '' }); },
      seviye(sv, x, y, yol) { const c = kistir(x, y); Z.an({ sv, cx: c.x, cy: c.y, sec: null, rz: '', yol }); },
    };
    return Y;
  }

  // ── KONULAR ──────────────────────────────────────────────────────────────────
  // kur(V, M, cihaz) → { K, adimlar:[{t, k, y}], tuslar:[{id, ad}], ed?, not, dene:[{id, ad}] }
  const DOKUN = (c) => c !== 'masa';
  const fiil = (c) => (DOKUN(c) ? { tik: 'dokun', tikla: 'dokun', imlec: 'parmağının' } : { tik: 'tıkla', tikla: 'tıkla', imlec: 'imlecin' });
  const KONULAR = [
    { id: 'ac', ad: 'Çarkı aç', simge: 'cark', kisa: (V, c) => (DOKUN(c) ? 'Kenardaki baloncuğa dokun, basılı tut ya da sürükle' : 'Basılı tut, baloncuk ya da ' + V.K), kur: konuAc },
    { id: 'cek', ad: 'Yöne çek, bırak', simge: 'ileri', kisa: () => 'Yön yeter; ortada bırak = vazgeç', kur: konuCek },
    { id: 'icice', ad: 'İç içe menüler', simge: 'menu', kisa: () => 'Alt kümeye in, geri çık', kur: konuIcice },
    { id: 'klavye', ad: 'Klavyeyle', simge: 'klavye', sabit: 'masa', kisa: (V) => V.K + ' basılı + oklar + ' + V.E, kur: konuKlavye },
    { id: 'kenar', ad: 'Kenar baloncukları', simge: 'kenar', kisa: () => 'Dokun, sürükle, kenara gizle', kur: konuKenar },
    { id: 'telefon', ad: 'Telefonda', simge: 'pencere', sabit: 'dokun', kisa: () => 'Baloncuğu sürükle; sayfa yine gezinir', kur: konuTelefon },
    { id: 'secim', ad: 'Seçim aracı', simge: 'secim', kisa: (V, c) => (DOKUN(c) ? 'Dokun, çerçeve, seçim çarkı' : 'Tık, Shift, çerçeve, seçim çarkı'), kur: konuSecim },
    { id: 'kur', ad: 'Çarkını kendin kur', simge: 'arti', kisa: () => '«Ekle», yuvaya sürükle, hazır düzenler', kur: konuKur },
  ];
  const konuBul = (id) => KONULAR.find((k) => k.id === id) || null;

  function konuAc(V, M, c) {
    const Z = cizelge(), Y = kalip(Z, M), A = [], f = fiil(c);
    const adim = (y) => { const o = { t: Z.t, k: Z.t, y }; A.push(o); return o; };
    if (!DOKUN(c)) {
      const tutAcik = V.solTut.bos === 'cark';
      const a0 = adim(tutAcik ? 'Boş bir yerde sol tuşa basılı tut (≈ ' + sn(V.tutMs) + ' sn)' : 'Boşta basılı tutma şu an kapalı (Davranış › Boş yerde: «' + esc(SOL_AD[V.solTut.bos] || V.solTut.bos) + '»)');
      Y.imlec(800, BOS.x, BOS.y); Z.bekle(200);
      if (tutAcik) {
        Y.tut(V.tutMs); a0.k = Z.t - 60;
        const a1 = adim('Çark imlecin olduğu yerde açılır');
        Y.ac(BOS.x, BOS.y, 'kok', { iz: 1, rz: 'Bırak: vazgeç' }); a1.k = Z.t + 200;
        Z.bekle(1100); Z.an({ bas: 0, iz: 0 }); Y.kapa();
      } else Z.bekle(600);
      const a2 = adim('Ya da sağ kenardaki çark baloncuğuna tıkla');
      Y.imlec(800, BAL.x - 2, BAL.y + 2); Y.tik(); Y.ac(BAL.x, BAL.y, 'kok'); a2.k = Z.t + 300;
      Z.bekle(1100); Y.imlec(500, 70, 200); Y.tik(); Y.kapa();
      const a3 = adim('Ya da klavyede ' + kbd(V.K) + ' tuşunu basılı tut');
      Y.imlec(450, 200, 150); Z.bekle(250); Z.an({ tus: ['tetik'] }); Z.bekle(180); Y.ac(200, 150, 'kok'); a3.k = Z.t + 300;
      Z.bekle(1100); Z.an({ tus: [] }); Y.kapa(); Z.bekle(400);
      return { K: Z.kareler(), adimlar: A, tuslar: [{ id: 'tetik', ad: V.K }], not: 'Açan tuş: ' + kbd(V.K) + ' · Basılı tutma: ' + sn(V.tutMs) + ' sn',
        dene: [{ id: 'tut', ad: 'Boşta basılı tutarak aç' }, { id: 'balon', ad: 'Baloncuktan aç' }, { id: 'tus', ad: kbd(V.K) + ' ile aç' }] };
    }
    Z.an({ px: 160, py: 205 });
    const dokunAcar = V.mobilAcilis !== 'surukle', surukAcar = V.mobilAcilis !== 'dokun';
    if (dokunAcar) {
      const a0 = adim('Sağ kenardaki çark baloncuğuna dokun');
      Y.imlec(800, BAL.x, BAL.y); Y.tik(); Y.ac(BAL.x, BAL.y, 'kok'); a0.k = Z.t + 250;
      const a1 = adim('Çark açık bekler: parçaya dokun ya da yönüne çek');
      Z.bekle(500); Y.imlec(600, 150, 175); a1.k = Z.t; Z.bekle(500);
      const a2 = adim('Ortaya ya da çarktan uzağa dokun: kapanır · yakına dokunmak o yöndeki parçayı seçer');
      Y.imlec(500, 60, 205); Y.tik(); Y.kapa(); a2.k = Z.t - 160; Z.bekle(300);
      const a2b = adim('Ya da baloncuğu basılı tut: çark açılır, parmağını kaldırınca açık kalır');
      Y.imlec(700, BAL.x, BAL.y); Z.an({ bas: 1 }); Z.bekle(420); Y.ac(BAL.x, BAL.y, 'kok'); a2b.k = Z.t + 120;
      Z.bekle(500); Z.an({ bas: 0 }); Z.bekle(500); Y.imlec(500, 60, 205); Y.tik(); Y.kapa(); Z.bekle(300);
    }
    if (surukAcar) {
      const a3 = adim((dokunAcar ? 'Ya da baloncuğu' : 'Baloncuğu') + ' basılı tutup sürükle: çark parmağının altında açılır' + (dokunAcar ? '' : ' (dokunarak açma şu an kapalı)'));
      Y.imlec(700, BAL.x, BAL.y); Z.an({ bas: 1 }); Y.imlec(300, BAL.x - 30, BAL.y + 18);
      Y.ac(BAL.x - 30, BAL.y + 18, 'kok', { iz: 1, rz: 'Bırak: vazgeç' }); a3.k = Z.t + 250;
      Z.bekle(1000);
      if (!dokunAcar) { const a4 = adim('Ortada bırak: kapanır, hiçbir şey seçilmez'); a4.k = Z.t + 60; Z.bekle(300); }
      Z.an({ bas: 0, iz: 0 }); Y.kapa(); Z.bekle(400);
    }
    return { K: Z.kareler(), adimlar: A, tuslar: [], not: 'Baloncuk: ' + ({ ikisi: 'dokun, basılı tut ya da sürükle', dokun: 'dokun ya da basılı tut', surukle: 'yalnız sürükle' }[V.mobilAcilis] || V.mobilAcilis),
      dene: [dokunAcar && { id: 'dokun', ad: 'Baloncuğa dokunarak aç' }, surukAcar && { id: 'surukle', ad: 'Baloncuktan sürükleyerek aç' }, { id: 'kapat', ad: 'Çarkı kapat' }].filter(Boolean) };
  }

  function konuCek(V, M, c) {
    const Z = cizelge(), Y = kalip(Z, M), A = [];
    const adim = (y) => { const o = { t: Z.t, k: Z.t, y }; A.push(o); return o; };
    const s = M.sec, ad = Y.ad('kok', s);
    const ters = { up: 'down', down: 'up', left: 'right', right: 'left', upLeft: 'downRight', downRight: 'upLeft', upRight: 'downLeft', downLeft: 'upRight' }[s];
    const diger = DIRS.find((k) => k !== s && M.sv.kok[k]) || ters;
    if (!DOKUN(c)) {
      adim('Basılı tutarak aç, sonra parçanın yönüne çek');
      Y.imlec(700, BOS.x, BOS.y); Y.tut(V.tutMs); Y.ac(BOS.x, BOS.y, 'kok', { iz: 1, rz: 'Bırak: vazgeç' }); Z.bekle(250); Y.yone(s, 600, 'kok');
      const a1 = adim('Parçaya varman gerekmez: yönüne yarım parça kadar çekmek yeter'); Z.bekle(900); a1.k = Z.t - 200;
      const a2 = adim('Bırak: «' + esc(ad) + '» seçilir · parçaya doğrudan tıklamak da olur'); Y.sec('kok', s); a2.k = a2.t + 60;
      const a3 = adim('Ortaya geri gelip bırak: vazgeç');
      Y.imlec(450, BOS.x, BOS.y); Y.tut(V.tutMs); Y.ac(BOS.x, BOS.y, 'kok', { iz: 1, rz: 'Bırak: vazgeç' }); Y.yone(diger, 450, 'kok');
      Y.imlec(450, BOS.x, BOS.y); Z.an({ sec: null, rz: 'Bırak: vazgeç' }); a3.k = Z.t + 100; Z.bekle(500); Z.an({ bas: 0, iz: 0 }); Y.kapa(); Z.bekle(500);
      return { K: Z.kareler(), adimlar: A, tuslar: [], not: 'Seçilen parça büyür; adı «Bırak: …» olarak altta yazar.', dene: [{ id: 'sec', ad: 'Bir parçayı yönüyle seç' }, { id: 'vazgec', ad: 'Ortada bırakıp vazgeç' }] };
    }
    Z.an({ px: 160, py: 205 });
    const a0 = adim('Baloncuğa dokun: çark açılır, bekler');
    Y.imlec(700, BAL.x, BAL.y); Y.tik(); Y.ac(BAL.x, BAL.y, 'kok'); a0.k = Z.t + 200; Z.bekle(400);
    adim('Ekranın herhangi bir yerinden parçanın yönüne çek');
    Y.imlec(500, 120, 190); Z.an({ bas: 1, iz: 1 }); Y.yone(s, 600, 'kok'); Z.bekle(600);
    const a2 = adim('Bırak: «' + esc(ad) + '» seçilir · parçaya doğrudan dokunmak da olur'); Y.sec('kok', s); a2.k = a2.t + 60;
    const a3 = adim('Ortaya ya da çarktan uzağa dokun: kapanır · yakına dokunmak o yöndeki parçayı seçer');
    Y.imlec(500, BAL.x, BAL.y); Y.tik(); Y.ac(BAL.x, BAL.y, 'kok'); Z.bekle(500); Y.imlec(500, 60, 200); a3.k = Z.t; Y.tik(); Y.kapa(); Z.bekle(500);
    return { K: Z.kareler(), adimlar: A, tuslar: [], not: 'Parmağın parçaya varması gerekmez: yönüne biraz çekmek yeter.', dene: [{ id: 'sec', ad: 'Bir parçayı yönüyle seç' }, { id: 'vazgec', ad: 'Ortaya ya da uzağa dokunup kapat' }] };
  }

  function konuIcice(V, M, c, ek) {
    const Z = cizelge(), Y = kalip(Z, M), A = [];
    const adim = (y) => { const o = { t: Z.t, k: Z.t, y }; A.push(o); return o; };
    const I = M.ic, kv = 'kokIc', yol = yolYap(M, I);
    const yp = I.yaprak, ypAd = Y.ad('ic', yp);
    const not = (M.icOrnek ? 'Senin çarkında alt kümesi olan parça yok; örnek: Kalem. ' : '');
    const geriYazi = V.bekleGeri ? ' · ortada ' + snYaz(V.bekleGeriMs) + ' bekleyip bırak' : '';
    const icice = (ek && ek.icIce) || V.icIce;
    if (!DOKUN(c) && icice === 'surdur') {
      adim('Basılı tut, alt kümesi olan parçaya çek («' + esc(I.ad) + '»)');
      Y.imlec(700, BOS.x, BOS.y); Y.tut(V.tutMs); Y.ac(BOS.x, BOS.y, kv, { iz: 1, rz: 'Bırak: vazgeç' }); Z.bekle(200); Y.yone(I.dir, 500, kv);
      const a1 = adim('Bırakmadan çekmeyi sürdür: alt çark imlecin yerinde açılır');
      const v = DV[I.dir]; const s = Z.S();
      Y.imlec(300, s.px + v[0] * 16, s.py + v[1] * 16); Y.seviye('ic', Z.S().px, Z.S().py, yol); Z.bekle(700); a1.k = Z.t - 200;
      const a2 = adim('Yine yönüne çek, bırak: «' + esc(ypAd) + '» seçilir' + (I.dv === 'arac' ? ' · ortada bırakırsan «' + esc(I.ad) + '» seçilir' : ''));
      Y.yone(yp, 500, 'ic'); a2.k = Z.t; Z.bekle(350); Y.sec('ic', yp, 450);
      const a3 = adim('Bir üst seviye: ' + kbd('Esc') + geriYazi);
      Y.imlec(400, BOS.x, BOS.y); Y.tut(V.tutMs); Y.ac(BOS.x, BOS.y, kv, { iz: 1, rz: 'Bırak: vazgeç' }); Y.yone(I.dir, 400, kv);
      const s2 = Z.S(); Y.imlec(250, s2.px + v[0] * 16, s2.py + v[1] * 16); Y.seviye('ic', Z.S().px, Z.S().py, yol); Z.bekle(500);
      Z.an({ tus: ['esc'] }); Z.bekle(150); const m3 = Z.S(); Y.seviye(kv, m3.cx, m3.cy, null); Z.an({ rz: 'Bırak: vazgeç' }); a3.k = Z.t + 100; Z.bekle(250); Z.an({ tus: [] });
      Y.imlec(300, Z.S().cx, Z.S().cy); Z.bekle(300); Z.an({ bas: 0, iz: 0 }); Y.kapa(); Z.bekle(400);
      return { K: Z.kareler(), adimlar: A, tuslar: [{ id: 'esc', ad: 'Esc' }], not: not + 'Fareyle alt kümeye geçiş: «Basılı tutup çek» (Davranış).',
        dene: [{ id: 'gir', ad: 'Alt çarka gir' }, { id: 'geri', ad: 'Bir üst seviyeye dön' }], varyant: 'surdur' };
    }
    if (!DOKUN(c)) { // bırak, yeniden bas
      adim('Basılı tut, «' + esc(I.ad) + '» yönüne çek');
      Y.imlec(700, BOS.x, BOS.y); Y.tut(V.tutMs); Y.ac(BOS.x, BOS.y, kv, { iz: 1, rz: 'Bırak: vazgeç' }); Z.bekle(200); Y.yone(I.dir, 500, kv);
      const a1 = adim('Bırak: alt çark imlecin yerinde açılır, bekler');
      Z.bekle(200); Z.an({ bas: 0, iz: 0 }); Y.seviye('ic', Z.S().px, Z.S().py, yol); Z.bekle(800); a1.k = Z.t - 300;
      const a2 = adim('Yeniden basıp çek, bırak · ya da parçaya tıkla');
      Z.an({ bas: 1, iz: 1 }); Y.yone(yp, 500, 'ic'); a2.k = Z.t; Z.bekle(300); Y.sec('ic', yp, 400);
      const a3 = adim('Sağ tık ya da ' + kbd('Esc') + ': bir üst seviye');
      Y.imlec(400, BOS.x, BOS.y); Y.tut(V.tutMs); Y.ac(BOS.x, BOS.y, kv, { iz: 1, rz: 'Bırak: vazgeç' }); Y.yone(I.dir, 400, kv); Z.an({ bas: 0, iz: 0 }); Y.seviye('ic', Z.S().px, Z.S().py, yol); Z.bekle(600);
      Z.an({ sagT: Z.t }); Z.bekle(150); Y.seviye(kv, Z.S().px, Z.S().py, null); a3.k = Z.t + 150; Z.bekle(700); Y.imlec(400, 70, 200); Y.tik(); Y.kapa(); Z.bekle(400);
      return { K: Z.kareler(), adimlar: A, tuslar: [{ id: 'esc', ad: 'Esc' }], not: not + 'Fareyle alt kümeye geçiş: «Bırak, yeniden bas» (Davranış).',
        dene: [{ id: 'gir', ad: 'Alt çarka gir' }, { id: 'geri', ad: 'Bir üst seviyeye dön' }], varyant: 'birak-bas' };
    }
    Z.an({ px: 160, py: 205 });
    const a0 = adim('Baloncuğa dokun, sonra «' + esc(I.ad) + '» parçasına dokun ya da yönüne çek');
    Y.imlec(600, BAL.x, BAL.y); Y.tik(); Y.ac(BAL.x, BAL.y, kv); Z.bekle(400);
    const p = Y.parca(I.dir); Y.imlec(500, p.x, p.y); Z.an({ sec: I.dir }); Y.tik(); a0.k = Z.t - 100;
    const a1 = adim('Alt çark parmağının yerinde açılır');
    Y.seviye('ic', p.x, p.y, yol); a1.k = Z.t + 300; Z.bekle(800);
    const a2 = adim('Yine dokun ya da çek: «' + esc(ypAd) + '» seçilir');
    const q = Y.parca(yp); Y.imlec(500, q.x, q.y); Z.an({ sec: yp }); a2.k = Z.t; Y.tik(); Y.sec('ic', yp, 400);
    const a3 = adim(V.bekleGeri ? 'Ortada basılı tutup ' + snYaz(V.bekleGeriMs) + ' bekle, bırak: bir üst seviye' : 'Merkezde bekleyince geri: şu an kapalı (Davranış)');
    Y.imlec(400, BAL.x, BAL.y); Y.tik(); Y.ac(BAL.x, BAL.y, kv); const p2 = Y.parca(I.dir); Y.imlec(400, p2.x, p2.y); Y.tik(); Y.seviye('ic', p2.x, p2.y, yol); Z.bekle(300);
    if (V.bekleGeri) {
      const m = Z.S(); Y.imlec(300, m.cx, m.cy); Z.an({ bas: 1 }); Z.bekle(V.bekleGeriMs || 2000); Z.an({ kilit: 1, rz: 'Bırak: geri' }); a3.k = Z.t + 100; Z.bekle(400);
      Z.an({ bas: 0, kilit: 0 }); Y.seviye(kv, m.cx, m.cy, null); Z.bekle(500);
    } else a3.k = Z.t;
    Y.imlec(400, 60, 205); Y.tik(); Y.kapa(); Z.bekle(400);
    return { K: Z.kareler(), adimlar: A, tuslar: [], not: not + 'Parçaya dokunmak da yönüne çekmek de seçer.', dene: [{ id: 'gir', ad: 'Alt çarka gir' }, { id: 'geri', ad: 'Bir üst seviyeye dön' }] };
  }

  function konuKlavye(V, M) {
    const Z = cizelge(), Y = kalip(Z, M), A = [];
    const adim = (y) => { const o = { t: Z.t, k: Z.t, y }; A.push(o); return o; };
    const T = YON_TUS[V.yon] || YON_TUS.oklar;
    const I = M.ic, yp = I.yaprak, kv = 'kokIc';
    const okId = (dir) => dir.replace(/^(up|down)(Left|Right)$/, '$1 $2').split(' ').map((x) => ({ up: 'yu', down: 'ya', left: 'ys', right: 'yr', Left: 'ys', Right: 'yr' }[x]));
    const a0 = adim(kbd(V.K) + ' tuşunu basılı tut: çark açılır');
    Z.an({ px: 200, py: 150 }); Z.bekle(500); Z.an({ tus: ['tetik'] }); Z.bekle(180); Y.ac(200, 150, kv); a0.k = Z.t + 250; Z.bekle(600);
    const a1 = adim(kbd(V.K) + ' basılıyken ' + T.ad + ' parça seç');
    Z.an({ tus: ['tetik'].concat(okId(I.dir)), sec: I.dir, rz: 'Bırak: ' + Y.ad(kv, I.dir) }); Z.bekle(260); Z.an({ tus: ['tetik'] }); a1.k = Z.t; Z.bekle(700);
    const a2 = adim(kbd(V.E) + ': içine gir ya da çalıştır');
    Z.an({ tus: ['tetik', 'giris'] }); Z.bekle(120); Y.seviye('ic', 200, 150, yolYap(M, I)); Z.bekle(260); Z.an({ tus: ['tetik'] }); Z.bekle(500);
    Z.an({ tus: ['tetik'].concat(okId(yp)), sec: yp, rz: 'Bırak: ' + Y.ad('ic', yp) }); Z.bekle(260); Z.an({ tus: ['tetik'] }); a2.k = Z.t; Z.bekle(800);
    const a3 = adim(kbd('Esc') + ' ya da ' + kbd('⌫') + ': bir üst seviye · ' + kbd(V.K) + ' bırakılınca ' + (V.birakinca === 'calistir' ? 'seçili parça çalışır' : 'kapanır'));
    Z.an({ tus: ['tetik', 'esc'] }); Z.bekle(120); Y.seviye(kv, 200, 150, null); Z.bekle(260); Z.an({ tus: ['tetik'] }); a3.k = Z.t; Z.bekle(800);
    Z.an({ tus: [] }); Y.kapa(); Z.bekle(600);
    const tuslar = [{ id: 'tetik', ad: V.K }, { id: 'yu', ad: T.up }, { id: 'ys', ad: T.left }, { id: 'ya', ad: T.down }, { id: 'yr', ad: T.right }, { id: 'giris', ad: V.E }, { id: 'esc', ad: 'Esc' }];
    return { K: Z.kareler(), adimlar: A, tuslar, not: 'Açan: ' + kbd(V.K) + ' · Giren: ' + kbd(V.E) + ' · Yön: ' + esc(T.ad.replace(/ ile$|la$/, '')) + ' (Davranış › Klavye)',
      dene: [{ id: 'kac', ad: kbd(V.K) + ' ile aç' }, { id: 'kgir', ad: 'Okla seç, ' + kbd(V.E) + ' ile gir' }, { id: 'kgeri', ad: kbd('Esc') + ' ile geri' }] };
  }

  function konuKenar(V, M, c) {
    const Z = cizelge(), Y = kalip(Z, M), A = [], f = fiil(c);
    const adim = (y) => { const o = { t: Z.t, k: Z.t, y }; A.push(o); return o; };
    const s = M.sec;
    const dokunAcar = V.mobilAcilis !== 'surukle', surukAcar = V.mobilAcilis !== 'dokun';
    Z.an({ px: 160, py: 205 });
    if (dokunAcar) {
      const a0 = adim('Çark baloncuğuna ' + f.tik + ': çark çevresinde açılır, bekler');
      Y.imlec(700, BAL.x - 1, BAL.y + 1); Y.tik(); Y.ac(BAL.x, BAL.y, 'kok'); a0.k = Z.t + 250; Z.bekle(500);
      const p = Y.parca(s); Y.imlec(450, p.x, p.y); Z.an({ sec: s }); Y.tik(); Y.sec('kok', s, 350);
    }
    if (surukAcar) {
      const a1 = adim('Baloncuğu basılı tutup sürükle: çark ' + f.imlec + ' altında açılır; yönüne çek, bırak' + (dokunAcar ? '' : ' (dokunarak açma şu an kapalı)'));
      Y.imlec(500, BAL.x - 1, BAL.y + 1); Z.an({ bas: 1 }); Y.imlec(260, BAL.x - 34, BAL.y + 20); Y.ac(BAL.x - 34, BAL.y + 20, 'kok', { iz: 1, rz: 'Bırak: vazgeç' });
      Y.yone(s, 500, 'kok'); a1.k = Z.t; Z.bekle(300); Y.sec('kok', s, 350);
    }
    const a2 = adim('İnce kulağı dışa çek ya da ona ' + f.tik + ': çark baloncuğu kenara gizlenir (arama yerinde kalır)');
    Y.imlec(600, KUL.x, KUL.y + 2); Z.an({ bas: 1 }); Y.imlec(220, KUL.x + 6, KUL.y + 2); Z.an({ bas: 0 }); Z.git(300, { kx: 1 }); Z.an({ hap: 1 }); a2.k = Z.t + 100; Z.bekle(500);
    const a3 = adim('Kenarda kalan ince hapa ' + f.tik + ': geri gelir');
    Y.imlec(400, W0 - 5, KUL.y); Y.tik(); Z.an({ hap: 0 }); Z.git(300, { kx: 0 }); a3.k = Z.t + 100; Y.imlec(500, 160, 205); Z.bekle(400);
    return { K: Z.kareler(), adimlar: A, tuslar: [], not: 'Üstte çark, altta arama baloncuğu. Baloncukta sürükleme yalnız çarkı açar.',
      dene: [{ id: 'balon', ad: 'Baloncuktan aç' }, { id: 'gizle', ad: 'Baloncukları kenara gizle' }, { id: 'getir', ad: 'Geri getir' }] };
  }

  function konuTelefon(V, M) {
    const Z = cizelge(), Y = kalip(Z, M), A = [];
    const adim = (y) => { const o = { t: Z.t, k: Z.t, y }; A.push(o); return o; };
    const s = M.sec;
    Z.an({ px: 120, py: 190 });
    const a0 = adim('Parmağınla sayfayı her zamanki gibi gezdir: çark araya girmez');
    Z.bekle(300); Z.an({ bas: 1 }); Z.git(700, { py: 120, gez: -40 }); Z.an({ bas: 0 }); a0.k = Z.t - 200; Z.bekle(250);
    Z.an({ bas: 1 }); Z.git(600, { py: 185, gez: 0 }); Z.an({ bas: 0 }); Z.bekle(300);
    const a1 = adim(V.mobilAcilis === 'dokun' ? 'Çark baloncuğuna dokun (sürükleyerek açma şu an kapalı)' : 'Çark baloncuğunu basılı tut ve sürükle');
    Y.imlec(700, BAL.x, BAL.y); Z.an({ bas: 1 });
    if (V.mobilAcilis === 'dokun') {
      Z.bekle(110); Z.an({ bas: 0, tikT: Z.t }); Y.ac(BAL.x, BAL.y, 'kok'); a1.k = Z.t + 200; Z.bekle(400);
      const a2 = adim('Parçaya dokun ya da yönüne çek: seçilir');
      const p = Y.parca(s); Y.imlec(500, p.x, p.y); Z.an({ sec: s }); a2.k = Z.t; Y.tik(); Y.sec('kok', s);
    } else {
      Y.imlec(280, BAL.x - 34, BAL.y + 20); a1.k = Z.t;
      const a2 = adim('Çark parmağının altında açılır: yönüne çek, bırak');
      Y.ac(BAL.x - 34, BAL.y + 20, 'kok', { iz: 1, rz: 'Bırak: vazgeç' }); Z.bekle(250); Y.yone(s, 550, 'kok'); a2.k = Z.t; Z.bekle(400); Y.sec('kok', s);
    }
    Y.imlec(500, 120, 190); Z.bekle(300);
    return { K: Z.kareler(), adimlar: A, tuslar: [], not: 'Çark yalnız baloncuktan açılır; sayfada parmak her zamanki gibi gezer.',
      dene: [{ id: 'gez', ad: 'Sayfayı gezdir' }, V.mobilAcilis === 'dokun' ? { id: 'dokun', ad: 'Baloncuğa dokunarak aç' } : { id: 'surukle', ad: 'Baloncuktan sürükleyerek aç' }, { id: 'sec', ad: 'Bir parçayı seç' }] };
  }

  function konuSecim(V, M, c) {
    const Z = cizelge(), Y = kalip(Z, M), A = [];
    const adim = (y) => { const o = { t: Z.t, k: Z.t, y }; A.push(o); return o; };
    const kv = M.secim ? 'kok' : 'vkok', sd = M.secim || 'right', sAd = Y.ad(kv, sd);
    const kipYazi = DOKUN(c) ? 'Seçim: işarete dokun ya da çerçeve çiz' : 'Seçim: işarete tıkla ya da çerçeve çiz · Esc seçimi boşaltır, ikinci Esc çıkar';
    const isaretSec = V.solTut.isaret === 'sec' && !DOKUN(c);
    const m2 = isrOrta('m2');
    if (!DOKUN(c)) {
      const a0 = adim((M.secim ? '' : 'Çarkında Seçim yok, «Ekle» ile koyabilirsin. ') + 'Çarkta «' + esc(sAd) + '» yönüne çek, bırak: seçim kipi açılır');
      Y.imlec(700, BOS.x, BOS.y); Y.tut(V.tutMs); Y.ac(BOS.x, BOS.y, kv, { iz: 1, rz: 'Bırak: vazgeç' }); Y.yone(sd, 450, kv); a0.k = Z.t;
      Z.an({ bas: 0, iz: 0 }); Y.kapa(); Z.an({ kip: kipYazi });
      const a1 = adim('İşarete tıkla: seçilir · ' + kbd('Shift') + ' ile tıkla: eklenir');
      const m1 = isrOrta('m1'); Y.imlec(600, m1.x, m1.y); Y.tik(); Z.an({ secili: ['m1'] }); Z.bekle(300);
      Z.an({ tus: ['shift'] }); Y.imlec(500, m2.x, m2.y); Y.tik(); Z.an({ secili: ['m1', 'm2'] }); a1.k = Z.t + 100; Z.bekle(300); Z.an({ tus: [] });
      const a2 = adim('Ya da sürükleyip çerçeve çiz');
      Y.imlec(500, 14, 70); Z.an({ bas: 1, cer: { x: 14, y: 70 }, secili: [] }); Y.imlec(700, 186, 166); a2.k = Z.t; Z.an({ bas: 0, cer: null, secili: ['m1', 'm2', 'm3'] }); Z.bekle(500);
    } else {
      Z.an({ px: 160, py: 205 });
      const a0 = adim((M.secim ? '' : 'Çarkında Seçim yok, «Ekle» ile koyabilirsin. ') + 'Baloncuğa dokun, «' + esc(sAd) + '» parçasına dokun: seçim kipi açılır');
      Y.imlec(600, BAL.x, BAL.y); Y.tik(); Y.ac(BAL.x, BAL.y, kv); Z.bekle(300); const p = Y.parca(sd); Y.imlec(400, p.x, p.y); Z.an({ sec: sd }); a0.k = Z.t; Y.tik(); Y.kapa(); Z.an({ kip: kipYazi });
      const a1 = adim('İşarete dokun: seçilir');
      const m1 = isrOrta('m1'); Y.imlec(600, m1.x, m1.y); Y.tik(); Z.an({ secili: ['m1'] }); a1.k = Z.t + 100; Z.bekle(500);
      const a2 = adim('Bir an basılı tut, sonra sürükle: çerçeve çiz');
      Y.imlec(500, 14, 70); Z.an({ bas: 1 }); Z.bekle(320); Z.an({ cer: { x: 14, y: 70 }, secili: [] }); Y.imlec(700, 186, 166); a2.k = Z.t; Z.an({ bas: 0, cer: null, secili: ['m1', 'm2', 'm3'] }); Z.bekle(500);
    }
    const halkalar = '↑ Renk · → Kategori · ← Yerine git · ↓ Daha (Kopyala, Sil)';
    let a3;
    if (isaretSec) {
      a3 = adim('Seçim kipi dışında da olur: işaretin üstünde basılı tut, seçim çarkı açılır · ' + halkalar);
      Z.an({ kip: '', secili: [] }); Z.bekle(300); Y.imlec(500, m2.x, m2.y); Y.tut(V.tutMs); Z.an({ secili: ['m2'] }); Y.ac(m2.x, m2.y, 'secim', { iz: 1, rz: 'Bırak: vazgeç' });
    } else {
      a3 = adim((DOKUN(c) ? 'Seçimin yanındaki rozete dokun' : 'Seçimin yanındaki rozete tıkla') + ': seçim çarkı · ' + halkalar + (DOKUN(c) ? '' : ' · İşaretin üstünde basılı tut şu an: «' + esc(SOL_AD[V.solTut.isaret] || V.solTut.isaret) + '»'));
      const rz = rozetYeri(['m1', 'm2', 'm3']); Y.imlec(500, rz.x + 8, rz.y + 6); Y.tik(); Y.ac(rz.x, rz.y, 'secim');
    }
    Z.bekle(300); Y.yone('up', 450, 'secim'); Z.bekle(150);
    Z.an({ bas: 0, iz: 0 }); Y.seviye('renk', Z.S().px, Z.S().py, [{ a: 'Çark', h: simge('cark') }, { a: 'Renk', h: simge('renk') }]); a3.k = Z.t + 250; Z.bekle(600);
    const q = Y.parca('right'); Y.imlec(400, q.x, q.y); Z.an({ sec: 'right' }); Y.tik();
    Z.an({ renk: DOKUN(c) || !isaretSec ? { m1: '#74c0fc', m2: '#74c0fc', m3: '#74c0fc' } : { m2: '#74c0fc' }, ip: '✓ Mavi' }); Y.kapa(); Z.bekle(700); Z.an({ ip: '', kip: '', secili: [] }); Z.bekle(300);
    return { K: Z.kareler(), adimlar: A, tuslar: DOKUN(c) ? [] : [{ id: 'shift', ad: 'Shift' }],
      not: 'Seçim kipinden çıkmak için çarktan «Seçim»i yeniden seç' + (DOKUN(c) ? '' : ' ya da ' + kbd('Esc') + ' bas (seçim varsa ilk ' + kbd('Esc') + ' yalnız seçimi boşaltır)') + '. İşaretin yoksa önce bir yazıyı vurgula.',
      dene: [{ id: 'kip', ad: 'Seçim aracını aç' }, { id: 'isaret', ad: 'Bir işaret seç' }, { id: 'scark', ad: 'Seçim çarkını aç' }] };
  }
  function yolYap(M, I) { const y = M.sv.kokIc[I.dir] || {}; return [{ a: 'Çark', h: simge('cark') }, { a: I.ad, h: y.html || '' }]; }
  function rozetYeri(L) {
    let r = -1e9, t = 1e9; for (const m of L) { r = Math.max(r, ISR[m].x + ISR[m].w); t = Math.min(t, ISR[m].y); }
    return { x: r + 12, y: Math.max(8, t - 12) };
  }

  // düzenleyici taslağı (sahne içi; gerçek düzenleyicinin sekme / ızgara / katalog yerleşimi)
  const ED = { x: 10, y: 10, w: 300, h: 196 };
  const EDH = ['upLeft', 'up', 'upRight', 'left', '*', 'right', 'downLeft', 'down', 'downRight'];
  const edHucre = (dir) => { const i = EDH.indexOf(dir); return { x: 42 + (i % 3) * 36, y: 76 + Math.floor(i / 3) * 36 }; };
  const ED_SEK = [['cark', 'Çark', 18, 44], ['balon', 'Baloncuklar', 66, 58], ['hazir', 'Hazır düzenler', 128, 66], ['ayar', 'Davranış', 198, 44]];
  const ED_KAT = [['ara', 'Ara'], ['notlarim', 'Notlarım'], ['tam', 'Tam ekran'], ['not', 'Not ekle'], ['terim', 'İçindekiler']];
  const edKat = (i) => ({ x: 222, y: 72 + i * 21 });
  const ED_HAZ = [['Vurgulayan', 'Seçerek vurgula · Notlarım · Seçim · Ara'], ['Çizen + vurgulayan', 'Kalem · Fosforlu · Kırp → çiz · Diğer'], ['Tek el', 'Başparmak çeyreğinde dört yuva']];
  const edHaz = (i) => ({ x: 20, y: 66 + i * 38 });

  function konuKur(V, M, c) {
    const Z = cizelge(), Y = kalip(Z, M), A = [];
    const adim = (y) => { const o = { t: Z.t, k: Z.t, y }; A.push(o); return o; };
    const kv = M.arti ? 'kok' : 'vkok', ad = M.arti || 'down';
    const hedef = ad;
    const a0 = adim(M.arti ? 'Çarktaki boş yuvada «Ekle» (＋) var: onu seç, düzenleyici açılır' : 'Çarkında boş yuva yok: «Çarkı düzenle» eylemi ya da aşağıdaki «Düzenleyiciyi aç»');
    if (!DOKUN(c)) { Y.imlec(700, BOS.x, BOS.y); Y.tut(V.tutMs); Y.ac(BOS.x, BOS.y, kv, { iz: 1, rz: 'Bırak: vazgeç' }); Y.yone(ad, 450, kv); a0.k = Z.t; Z.an({ bas: 0, iz: 0 }); }
    else { Z.an({ px: 160, py: 205 }); Y.imlec(600, BAL.x, BAL.y); Y.tik(); Y.ac(BAL.x, BAL.y, kv); Z.bekle(300); const p = Y.parca(ad); Y.imlec(400, p.x, p.y); Z.an({ sec: ad }); a0.k = Z.t; Y.tik(); }
    Y.kapa(); Z.git(250, { ed: 1 }); Z.bekle(300);
    const a1 = adim(DOKUN(c) ? 'Eylemi basılı tutup yuvaya sürükle ya da önce eyleme, sonra yuvaya dokun' : 'Listeden bir eylemi yuvaya sürükle');
    const k1 = edKat(1), h = edHucre(hedef);
    Y.imlec(600, k1.x, k1.y); Z.an({ bas: 1 }); if (DOKUN(c)) Z.bekle(320); Z.an({ surukle: 'Notlarım' }); Y.imlec(800, h.x, h.y); a1.k = Z.t - 100;
    Z.an({ bas: 0, surukle: '', edYuva: { [hedef]: { ad: 'Notlarım', html: simge('notlarim') } } }); Z.bekle(500);
    const a2 = adim('Yuvayı seç, «Alt kümeye çevir» (boş yuvada «Alt küme yap»): içine başka eylemler koyarsın');
    Y.tik(); Z.an({ edSec: hedef, edBtn: 'alt' }); Z.bekle(400); Y.imlec(500, 58, 196); Z.an({ edBtn: 'altBas' }); Y.tik();
    Z.an({ edYuva: { [hedef]: { ad: 'Küme', html: simge('diger') } }, edBtn: '' }); a2.k = Z.t + 100; Z.bekle(600);
    const a3 = adim('«Hazır düzenler»: tek ' + (DOKUN(c) ? 'dokunuşla' : 'tıkla') + ' başka düzen; eskisi yedeklenir');
    const sk = ED_SEK[2]; Y.imlec(500, sk[2] + sk[3] / 2 + 10, ED.y + 25); Y.tik(); Z.an({ edSek: 'hazir', edSec: null }); Z.bekle(300);
    const hz = edHaz(0); Y.imlec(500, 270, hz.y + 12); a3.k = Z.t; Z.bekle(900);
    Z.git(250, { ed: 0 }); Z.an({ edSek: 'cark', edYuva: {} }); Y.imlec(400, 160, 205); Z.bekle(300);
    return { K: Z.kareler(), adimlar: A, tuslar: [], ed: true, not: 'Telefon, tablet ve masaüstü ayrı düzen tutabilir; «Yedek» sekmesinden eskisine dönülür.',
      dene: [{ id: 'eac', ad: 'Düzenleyiciyi aç' }, { id: 'edegis', ad: 'Bir yuvayı değiştir' }, { id: 'ehazir', ad: '«Hazır düzenler»e bak' }] };
  }

  // ── STİL ─────────────────────────────────────────────────────────────────────
  const STIL = `
.abr{container-type:inline-size;--abr-acc:var(--acc,#2563eb);font:17px/1.55 "IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color:#0f172a;-webkit-user-select:none;user-select:none;box-sizing:border-box}
.abr *,.abr *::before,.abr *::after{box-sizing:border-box}
.abr [hidden],.abr-dene [hidden],.abr-tanit [hidden]{display:none!important}
.abr button{font:inherit;font-size:16px;cursor:pointer;border:1px solid #cbd5e1;background:#fff;color:inherit;border-radius:12px;min-height:44px;padding:6px 14px;touch-action:manipulation}
.abr button:hover{border-color:#64748b}
.abr button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.abr button[aria-pressed="true"]{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
.abr kbd,.abr-dene kbd,.abr-tanit kbd{display:inline-block;min-width:1.7em;padding:0 .4em;border:1px solid #cbd5e1;border-bottom-width:3px;border-radius:7px;background:#f8fafc;color:#0f172a;font:600 .9em/1.45 "IBM Plex Sans",system-ui,sans-serif;text-align:center;vertical-align:baseline}
.abr-cihaz{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0 14px}
.abr-cihaz span{font-size:15px;color:#475569;margin-right:2px}
.abr-kartlar{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:10px;margin:0 0 18px}
.abr .abr-kart{display:flex;align-items:flex-start;gap:12px;text-align:left;padding:12px 14px;border-radius:14px;min-height:64px;line-height:1.35}
.abr .abr-kart[aria-current="true"]{border-color:var(--abr-acc);box-shadow:0 0 0 2px var(--abr-acc) inset;background:#f5f8ff}
.abr-ks{flex:none;width:38px;height:38px;border-radius:50%;background:var(--abr-acc);color:#fff;display:flex;align-items:center;justify-content:center}
.abr-ks svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abr-kart b{display:block;font-size:17px;font-weight:600}
.abr-kart small{display:block;font-size:15px;color:#475569;margin-top:2px}
.abr-oyn{margin:0}
.abr-oi .abr-sahne{max-width:560px;margin-left:auto;margin-right:auto}
@container (min-width: 700px){.abr-oi{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:20px;align-items:start}.abr-oi .abr-sahne{margin:0;max-width:none}}
.abr-oyn h3{font-size:20px;line-height:1.3;margin:4px 0 10px}
.abr-geri-konu{margin-bottom:8px}
.abr-sahne{position:relative;width:100%;aspect-ratio:4/3;overflow:hidden;border-radius:14px;border:1px solid #e2e8f0;background:#fff;margin:0 0 12px;contain:layout paint}
.abr-ic{position:absolute;left:0;top:0;width:${W0}px;height:${H0}px;transform-origin:0 0;font-family:"IBM Plex Sans",system-ui,sans-serif;pointer-events:none}
.abr-alt{position:absolute;inset:0}
.abr-gez{position:absolute;left:0;right:0;top:0;height:300px}
.abr-ust{position:absolute;left:0;top:0;right:0;height:24px;background:#f8fafc;border-bottom:1px solid #e2e8f0}
.abr-ust::before{content:"";position:absolute;left:12px;top:8px;width:8px;height:8px;border-radius:2px;background:#94a3b8}
.abr-ust::after{content:"";position:absolute;left:26px;top:9px;width:70px;height:6px;border-radius:3px;background:#cbd5e1}
.abr-sa{position:absolute;height:6px;border-radius:3px;background:#e2e8f0}
.abr-bt{position:absolute;height:9px;border-radius:4px;background:#94a3b8}
.abr-fm{position:absolute;padding:0 6px;height:15px;line-height:15px;border-radius:8px;background:#eaf1fd;border:1px solid #bcd0f7;color:#1e3a8a;font-size:9px;font-weight:600;white-space:nowrap}
.abr-is{position:absolute;border-radius:2px;background:#ffe58a;opacity:.85;transition:background-color .2s}
.abr-is.abr-secili{outline:1.5px dashed var(--abr-acc);outline-offset:2px}
.abr-is[hidden]{display:none}
.abr-cer{position:absolute;border:1px dashed var(--abr-acc);background:rgba(37,99,235,.08);border-radius:2px}
.abr-srz{position:absolute;display:flex;align-items:center;gap:2px;height:14px;padding:0 5px 0 3px;border-radius:7px;background:var(--abr-acc);color:#fff;font-size:8px;font-weight:700}
.abr-srz svg{width:9px;height:9px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.abr-kip{position:absolute;left:50%;top:30px;transform:translateX(-50%);max-width:290px;padding:3px 9px;border-radius:9px;background:#0f172a;color:#fff;font-size:8px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.abr-kol{position:absolute;left:0;top:0}
.abr-b{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:var(--abr-acc);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(15,23,42,.28)}
.abr-b svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abr-kul{position:absolute;width:3px;height:20px;margin:-10px 0 0 -1.5px;border-radius:2px;background:rgba(15,23,42,.38)}
.abr-hap{position:absolute;right:0;width:6px;height:30px;margin-top:-15px;border-radius:5px 0 0 5px;background:var(--abr-acc);box-shadow:0 1px 5px rgba(15,23,42,.3)}
.abr-per{position:absolute;inset:0;background:rgba(3,14,26,.18)}
.abr-iz{position:absolute;left:0;top:0;width:${W0}px;height:${H0}px;overflow:visible}
.abr-iz polyline{fill:none;stroke:var(--abr-acc);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;opacity:.45}
.abr-p{position:absolute;width:${PD}px;height:${PD}px;margin:${-PD / 2}px 0 0 ${-PD / 2}px;border-radius:50%;background:rgba(255,255,255,.96);border:2px solid var(--abr-acc);color:#0f172a;box-shadow:0 3px 9px rgba(15,23,42,.22);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:3px;text-align:center;transition:transform 120ms cubic-bezier(.2,.8,.2,1),background-color 110ms,color 110ms}
.abr-p.abr-secili{background:var(--abr-acc);color:#fff;box-shadow:0 0 12px var(--abr-acc)}
.abr-p.abr-tehlike{border-color:#ef4444}
.abr-p .abr-ps{width:16px;height:16px;flex:none;display:flex;align-items:center;justify-content:center}
.abr-p svg,.abr-cip svg,.abr-hay svg,.abr-eh svg,.abr-ek svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abr-p .abc-renk,.abr-eh .abc-renk{display:block;width:78%;height:78%;border-radius:50%;box-shadow:0 0 0 1.5px #fff,0 0 0 2.5px rgba(15,23,42,.25)}
.abr-p .abr-pa{font-size:8px;font-weight:600;line-height:1.05;max-width:38px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.abr-orb{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:rgba(255,255,255,.9);border:1.5px solid rgba(37,99,235,.35);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#1e3a8a;box-shadow:0 2px 6px rgba(15,23,42,.18)}
.abr-orb.abr-kilit{background:#1e3a8a;color:#fff}
.abr-rz{position:absolute;transform:translateX(-50%);padding:2px 7px;border-radius:8px;background:#0f172a;color:#fff;font-size:8px;font-weight:600;white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.abr-rz:empty{display:none}
.abr-yol{position:absolute;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:4px}
.abr-cip{display:flex;align-items:center;gap:3px;height:17px;padding:0 6px 0 4px;border-radius:9px;background:rgba(255,255,255,.95);border:1px solid rgba(15,23,42,.15);font-size:7.5px;font-weight:600;white-space:nowrap}
.abr-cip i{width:10px;height:10px;display:flex}
.abr-cip.abr-son{background:var(--abr-acc);color:#fff;border-color:transparent}
.abr-tuslar{position:absolute;left:8px;bottom:8px;display:flex;flex-wrap:wrap;gap:3px;max-width:304px}
.abr-tus{min-width:17px;height:17px;padding:0 4px;border:1px solid #cbd5e1;border-bottom-width:2.5px;border-radius:4px;background:#fff;color:#0f172a;font-size:8.5px;font-weight:700;line-height:14px;text-align:center;transition:transform 80ms,background-color 80ms}
.abr-tus.abr-bas{background:var(--abr-acc);border-color:var(--abr-acc);color:#fff;transform:translateY(1px)}
.abr-ip{position:absolute;left:50%;bottom:32px;transform:translateX(-50%);padding:3px 10px;border-radius:9px;background:#166534;color:#fff;font-size:8.5px;font-weight:700;white-space:nowrap}
.abr-ip:empty{display:none}
.abr-hal{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;border:2px solid var(--abr-acc)}
.abr-dal{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:2px solid var(--abr-acc)}
.abr-sag{position:absolute;padding:1px 5px;border-radius:6px;background:#0f172a;color:#fff;font-size:7.5px;font-weight:700;white-space:nowrap}
.abr-hay{position:absolute;display:flex;align-items:center;gap:3px;height:16px;padding:0 6px;border-radius:8px;background:#fff;border:1px solid var(--abr-acc);font-size:7.5px;font-weight:600;box-shadow:0 3px 8px rgba(15,23,42,.25);white-space:nowrap}
.abr-im{position:absolute;left:0;top:0;width:0;height:0}
.abr-im svg{position:absolute;left:-1px;top:-1px;width:13px;height:19px;overflow:visible}
.abr-im .abr-fare-bas{position:absolute;left:-6px;top:-6px;width:12px;height:12px;border-radius:50%;background:rgba(37,99,235,.35)}
.abr-im .abr-parmak{position:absolute;left:-10px;top:-10px;width:20px;height:20px;border-radius:50%;background:rgba(15,23,42,.18);border:1.5px solid rgba(15,23,42,.45);transition:transform 90ms,background-color 90ms}
.abr-im.abr-basili .abr-parmak{background:rgba(15,23,42,.42);transform:scale(.86)}
.abr-ed{position:absolute;left:${ED.x}px;top:${ED.y}px;width:${ED.w}px;height:${ED.h}px;border-radius:10px;background:#fff;border:1px solid #cbd5e1;box-shadow:0 8px 22px rgba(15,23,42,.2);font-size:8px}
.abr-ed b.abr-et{position:absolute;left:10px;top:6px;font-size:9px}
.abr-ed .abr-ex{position:absolute;right:10px;top:4px;font-size:10px;color:#475569}
.abr-esk{position:absolute;top:18px;height:14px;line-height:12px;padding:0 5px;border:1px solid #cbd5e1;border-radius:5px;font-size:7px;white-space:nowrap;text-align:center}
.abr-esk.abr-on{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
.abr-eh{position:absolute;width:32px;height:32px;margin:-16px 0 0 -16px;border:1px solid #cbd5e1;border-radius:7px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font-size:5.8px;font-weight:600;line-height:1;text-align:center;overflow:hidden}
.abr-eh i{width:12px;height:12px;display:flex;flex:none}
.abr-eh span{max-width:30px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.abr-eh.abr-bos{border-style:dashed;color:#64748b}
.abr-eh.abr-yer{border:0;background:transparent}
.abr-eh.abr-orta{background:#f1f5f9}
.abr-eh.abr-hedef{border-color:var(--abr-acc);border-style:dashed}
.abr-eh.abr-esec{box-shadow:0 0 0 2px var(--abr-acc)}
.abr-ek{position:absolute;left:0;top:0;width:76px;height:17px;margin:-8.5px 0 0 -38px;display:flex;align-items:center;gap:3px;padding:0 4px;border:1px solid #e2e8f0;border-radius:5px;font-size:7px;white-space:nowrap}
.abr-ek i{width:10px;height:10px;display:flex;flex:none}
.abr-elab{position:absolute;font-size:7px;font-weight:700;color:#334155}
.abr-ebtn{position:absolute;padding:0 5px;height:14px;line-height:12px;border:1px solid #cbd5e1;border-radius:5px;font-size:7px;background:#fff;white-space:nowrap}
.abr-ebtn.abr-on{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
.abr-ehz{position:absolute;left:20px;width:280px;height:32px;border:1px solid #e2e8f0;border-radius:7px;padding:3px 7px;font-size:7px;line-height:1.3}
.abr-ehz b{display:block;font-size:8px}
.abr-ehz .abr-ebtn{right:6px;top:9px}
.abr-adimlar{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:6px}
.abr-adimlar li{display:flex;gap:10px;align-items:flex-start;padding:8px 12px;border-radius:12px;border:1px solid transparent;font-size:17px;line-height:1.45;color:#334155}
.abr-adimlar li b.abr-no{flex:none;width:26px;height:26px;border-radius:50%;background:#e2e8f0;color:#0f172a;font-size:14px;display:flex;align-items:center;justify-content:center;margin-top:1px}
.abr-adimlar li[aria-current="step"]{border-color:#bcd0f7;background:#f5f8ff;color:#0f172a}
.abr-adimlar li[aria-current="step"] b.abr-no{background:var(--abr-acc);color:#fff}
.abr-dug{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}
.abr-dug .abr-ana{background:#1d4ed8;color:#fff;border-color:#1d4ed8;font-weight:600}
.abr-nok{display:flex;gap:4px;flex-wrap:wrap}
.abr .abr-nok button{min-width:40px;min-height:40px;padding:0;border-radius:50%;font-size:15px}
.abr-not{font-size:15px;color:#475569;margin:6px 0 0}
.abr-not kbd{font-size:.85em}
.abr-alt-nav{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:14px;border-top:1px solid #e2e8f0;padding-top:12px}
.abr-kat{position:fixed;inset:0;z-index:2147483300;display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top,0px)) 12px max(12px,env(safe-area-inset-bottom,0px));background:rgba(15,23,42,.34)}
.abr-kat[hidden]{display:none}
.abr-pano{position:relative;width:min(920px,100%);max-height:100%;overflow:auto;overscroll-behavior:contain;background:#fff;border-radius:18px;box-shadow:0 20px 50px rgba(15,23,42,.3);padding:14px 18px 20px}
.abr-bas{display:flex;align-items:center;gap:10px;margin:0 0 6px}
.abr-bas h2{flex:1;font-size:20px;line-height:1.3;margin:0}
.abr .abr-x{min-width:44px;padding:0;font-size:22px;line-height:1}
.abr-dene{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:2147483200;width:min(340px,calc(100vw - 32px));background:#fff;color:#0f172a;border:1px solid #cbd5e1;border-radius:16px;box-shadow:0 10px 30px rgba(15,23,42,.25);padding:10px 12px 12px;font:16px/1.4 "IBM Plex Sans",system-ui,sans-serif}
.abr-dene .abr-db{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.abr-dene .abr-db b{flex:1;font-size:16px}
.abr-dene ul{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:4px}
.abr-dene li{display:flex;gap:8px;align-items:center;font-size:16px}
.abr-dene li i{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid #94a3b8;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;font-weight:700;color:#fff}
.abr-dene li[data-ok="1"] i{background:#16a34a;border-color:#16a34a}
.abr-dene li[data-ok="1"] span{color:#166534}
.abr-dene .abr-dip{font-size:14px;color:#475569;margin:0 0 8px}
.abr-dene .abr-tamam{font-weight:700;color:#166534;margin:0 0 8px}
.abr-dene button{font:inherit;font-size:15px;min-height:40px;padding:4px 12px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:inherit;cursor:pointer}
.abr-dene button:focus-visible,.abr-tanit button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.abr-dene .abr-dx{min-width:40px;padding:0;font-size:20px;line-height:1}
.abr-tanit{position:fixed;z-index:2147482100;width:min(250px,calc(100vw - 32px));background:#0f172a;color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 10px 26px rgba(15,23,42,.35);font:15px/1.4 "IBM Plex Sans",system-ui,sans-serif;opacity:0;transform:translateX(6px);transition:opacity .2s,transform .2s}
.abr-tanit.abr-gor{opacity:1;transform:none}
.abr-tanit p{margin:0 0 8px}
.abr-tanit .abr-td{display:flex;gap:8px}
.abr-tanit button{font:inherit;font-size:15px;font-weight:600;min-height:40px;padding:4px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;cursor:pointer}
.abr-tanit button.abr-izle{background:#fff;color:#0f172a;border-color:#fff}
.abr-tanit::after{content:"";position:absolute;top:50%;width:12px;height:12px;margin-top:-6px;background:#0f172a;transform:rotate(45deg)}
.abr-tanit[data-yan="sag"]::after{right:-5px}
.abr-tanit[data-yan="sol"]::after{left:-5px}
.abr-tanit[data-yan="yok"]::after,.abr-tanit[data-yan="ust"]::after{display:none}
@media (prefers-reduced-motion: reduce){.abr-p,.abr-tus,.abr-is,.abr-im .abr-parmak{transition:none!important}.abr-tanit{transition:none;transform:none}}
@media print{.abr-kat,.abr-dene,.abr-tanit{display:none!important}}
`;
  function stilKur() {
    if (d.getElementById('abr-stil')) return;
    const s = d.createElement('style'); s.id = 'abr-stil'; s.setAttribute('data-ab-cark', ''); s.textContent = STIL; (d.head || d.documentElement).appendChild(s);
  }

  // ── SAHNE ÇİZİCİ ───────────────────────────────────────────────────────────────
  function Sahne(kap) {
    const S = oge('div', 'abr-sahne');
    S.setAttribute('role', 'img');
    const satirlar = SATIR.map(([y, w2]) => `<i class="abr-sa" style="left:18px;top:${y}px;width:${w2}px"></i>`).join('');
    const isaretler = Object.keys(ISR).map((m) => `<i class="abr-is" data-m="${m}" style="left:${ISR[m].x}px;top:${ISR[m].y}px;width:${ISR[m].w}px;height:${ISR[m].h}px"></i>`).join('');
    S.innerHTML = `<div class="abr-ic"><div class="abr-alt"><div class="abr-gez"><i class="abr-bt" style="left:18px;top:42px;width:128px"></i>${satirlar}<span class="abr-fm" style="left:${FORMUL.x}px;top:${FORMUL.y}px">${esc(FORMUL.yazi)}</span>${isaretler}</div><div class="abr-ust"></div>`
      + `<div class="abr-cer" hidden></div><div class="abr-srz" hidden></div><div class="abr-kol"><b class="abr-b abr-bc" style="left:${BAL.x}px;top:${BAL.y}px">${simge('cark')}</b><i class="abr-kul" style="left:${KUL.x}px;top:${KUL.y}px"></i></div>`
      + `<b class="abr-b abr-ba" style="left:${ARA.x}px;top:${ARA.y}px">${simge('ara')}</b><i class="abr-hap" style="top:${KUL.y}px" hidden></i><div class="abr-kip" hidden></div><div class="abr-edk"></div></div>`
      + `<div class="abr-per"></div><svg class="abr-iz" viewBox="0 0 ${W0} ${H0}" aria-hidden="true"><polyline points=""/></svg><div class="abr-par"></div><div class="abr-orb"></div><div class="abr-rz"></div><div class="abr-yol" hidden></div>`
      + `<div class="abr-tuslar"></div><div class="abr-ip"></div><i class="abr-hal" hidden></i><i class="abr-dal" hidden></i><div class="abr-hay" hidden></div><span class="abr-sag" hidden>sağ tık</span><div class="abr-im"></div></div>`;
    isaretle(S);
    kap.appendChild(S);
    const q = (s) => S.querySelector(s);
    const E = { ic: q('.abr-ic'), alt: q('.abr-alt'), gez: q('.abr-gez'), cer: q('.abr-cer'), srz: q('.abr-srz'), kol: q('.abr-kol'), kul: q('.abr-kul'), hap: q('.abr-hap'), kip: q('.abr-kip'), edk: q('.abr-edk'),
      per: q('.abr-per'), iz: q('.abr-iz polyline'), par: q('.abr-par'), orb: q('.abr-orb'), rz: q('.abr-rz'), yol: q('.abr-yol'), tuslar: q('.abr-tuslar'), ip: q('.abr-ip'), hal: q('.abr-hal'), dal: q('.abr-dal'), hay: q('.abr-hay'), sag: q('.abr-sag'), im: q('.abr-im') };
    const ISEL = {}; S.querySelectorAll('.abr-is').forEach((e) => { ISEL[e.dataset.m] = e; });
    let olcek = 1;
    const olc = () => { const g = S.clientWidth || 320; olcek = g / W0; E.ic.style.transform = 'scale(' + olcek + ')'; };
    olc();
    const RO = w.ResizeObserver ? new ResizeObserver(olc) : null;
    if (RO) RO.observe(S); else addEventListener('resize', olc);
    let M = null, P = null, svSon = undefined, yolSon = '', tusSon = '', cihazSon = '', edVar = false, edSon = '';
    const PAR = {};
    function konu(Mo, Po, cihaz) {
      M = Mo; P = Po; svSon = undefined; yolSon = ''; tusSon = '';
      E.tuslar.innerHTML = (P.tuslar || []).map((k) => `<span class="abr-tus" data-tus="${esc(k.id)}">${esc(k.ad)}</span>`).join('');
      isaretle(E.tuslar);
      if (cihaz !== cihazSon) {
        cihazSon = cihaz;
        E.im.innerHTML = DOKUN(cihaz) ? '<i class="abr-parmak"></i>' : '<i class="abr-fare-bas" hidden></i><svg viewBox="0 0 13 19" aria-hidden="true"><path d="M1 1L1 15.5L4.8 12L7.6 18.2L10.2 17L7.4 10.9L12.4 10.9Z" fill="#fff" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round"/></svg>';
        isaretle(E.im);
      }
      edVar = !!P.ed; E.edk.innerHTML = edVar ? edHtml() : ''; isaretle(E.edk); edSon = '';
    }
    function edHtml() {
      let h = `<div class="abr-ed" style="opacity:0"><b class="abr-et">Çark ve baloncuklar</b><span class="abr-ex">×</span>`;
      h += ED_SEK.map(([k, a, x, ww]) => `<span class="abr-esk" data-sek="${k}" style="left:${x}px;width:${ww}px">${esc(a)}</span>`).join('');
      h += '<div class="abr-ecark">';
      h += EDH.map((dir) => { const c = edHucre(dir); return `<span class="abr-eh" data-yon="${dir}" style="left:${c.x - ED.x}px;top:${c.y - ED.y}px"></span>`; }).join('');
      h += `<span class="abr-elab" style="left:${edKat(0).x - ED.x - 38}px;top:${37}px">Eylemler</span>`;
      h += ED_KAT.map(([s, a], i) => { const c = edKat(i); return `<span class="abr-ek" style="left:${c.x - ED.x}px;top:${c.y - ED.y}px"><i>${simge(s)}</i>${esc(a)}</span>`; }).join('');
      h += `<span class="abr-ebtn abr-ealt" style="left:${20}px;top:${180}px" hidden>Alt kümeye çevir</span></div>`;
      h += '<div class="abr-ehazir" hidden>' + ED_HAZ.map(([a, b], i) => `<div class="abr-ehz" style="top:${edHaz(i).y - ED.y}px;left:10px"><b>${esc(a)}</b>${esc(b)}<span class="abr-ebtn">Uygula</span></div>`).join('') + '</div>';
      return h + '</div>';
    }
    function edCiz(s) {
      const ed = E.edk.firstElementChild; if (!ed) return;
      ed.style.opacity = String(s.ed); ed.style.transform = 'translateY(' + ((1 - s.ed) * 10) + 'px)'; ed.hidden = s.ed <= 0.01;
      const imza = JSON.stringify([s.edSek, s.edYuva, s.edSec, s.edBtn, !!s.surukle]);
      if (imza === edSon) return; edSon = imza;
      ed.querySelectorAll('.abr-esk').forEach((e) => e.classList.toggle('abr-on', e.dataset.sek === s.edSek));
      ed.querySelector('.abr-ecark').hidden = s.edSek !== 'cark'; ed.querySelector('.abr-ehazir').hidden = s.edSek !== 'hazir';
      const kok = (M && M.sv[M.arti ? 'kok' : 'vkok']) || {};
      ed.querySelectorAll('.abr-eh').forEach((e) => {
        const dir = e.dataset.yon; e.className = 'abr-eh';
        if (dir === '*') { e.classList.add('abr-orta'); e.innerHTML = '<i>' + simge('cark') + '</i>Çark'; }
        else {
          const y = (s.edYuva && s.edYuva[dir]) || (kok[dir] && !kok[dir].arti ? kok[dir] : null);
          const kume = ['up', 'right', 'down', 'left'].includes(dir) || (kok[dir] && !kok[dir].arti);
          if (y) e.innerHTML = '<i>' + y.html + '</i><span>' + esc(y.ad) + '</span>';
          else if (kume) { e.classList.add('abr-bos'); e.innerHTML = '<b>＋</b>Boş'; }
          else { e.classList.add('abr-yer'); e.innerHTML = ''; }
          if (s.surukle && kume) e.classList.add('abr-hedef');
          if (s.edSec === dir) e.classList.add('abr-esec');
        }
        isaretle(e);
      });
      const b = ed.querySelector('.abr-ealt'); b.hidden = !s.edBtn; b.classList.toggle('abr-on', s.edBtn === 'altBas');
    }
    function parcalarKur(sv) {
      E.par.textContent = '';
      for (const k of Object.keys(PAR)) delete PAR[k];
      const L = (sv && M && M.sv[sv]) || {};
      for (const dir of Object.keys(L)) {
        const y = L[dir];
        const p = oge('div', 'abr-p' + (y.tehlike ? ' abr-tehlike' : ''), `<span class="abr-ps">${y.html || ''}</span><span class="abr-pa">${esc(y.ad)}</span>`);
        PAR[dir] = p; E.par.appendChild(p);
      }
    }
    function ciz(s, t, iz) {
      if (!s) return;
      E.gez.style.transform = s.gez ? 'translateY(' + s.gez + 'px)' : '';
      const bl = s.cg > 0.02 ? (s.cg * 1.4).toFixed(2) : 0;
      E.alt.style.filter = bl ? 'blur(' + bl + 'px)' : '';
      E.per.style.opacity = String(s.cg);
      // işaretler + seçim
      for (const m of Object.keys(ISEL)) { const e = ISEL[m]; e.classList.toggle('abr-secili', s.secili.includes(m)); e.style.backgroundColor = s.renk[m] || ''; }
      if (s.secili.length) {
        const r = rozetYeri(s.secili); E.srz.hidden = false; E.srz.style.left = r.x + 'px'; E.srz.style.top = r.y + 'px';
        const h = simge('secim') + '<span>' + s.secili.length + '</span>'; if (E.srz.__h !== h) { E.srz.innerHTML = h; E.srz.__h = h; isaretle(E.srz); }
      } else E.srz.hidden = true;
      if (s.cer) { E.cer.hidden = false; const l = Math.min(s.cer.x, s.px), tp = Math.min(s.cer.y, s.py); Object.assign(E.cer.style, { left: l + 'px', top: tp + 'px', width: Math.abs(s.px - s.cer.x) + 'px', height: Math.abs(s.py - s.cer.y) + 'px' }); } else E.cer.hidden = true;
      E.kip.hidden = !s.kip; if (s.kip && E.kip.textContent !== s.kip) E.kip.textContent = s.kip;
      // kenar kolonu
      E.kol.style.transform = s.kx ? 'translateX(' + (s.kx * 40) + 'px)' : '';
      E.kul.hidden = s.kx > 0.02; E.hap.hidden = !s.hap;
      if (edVar) edCiz(s);
      // çark
      if (s.sv !== svSon) { svSon = s.sv; parcalarKur(s.sv); }
      const acik = !!s.sv && s.cg > 0.01;
      E.par.hidden = !acik; E.orb.hidden = !acik; E.rz.hidden = !acik;
      if (acik) {
        const g = 0.85 + 0.15 * s.cg;
        for (const dir of Object.keys(PAR)) {
          const p = PAR[dir], v = DV[dir];
          p.style.left = (s.cx + v[0] * R) + 'px'; p.style.top = (s.cy + v[1] * R) + 'px';
          const b = s.sec ? (s.sec === dir ? 1.25 : 0.8) : 1;
          p.style.transform = 'scale(' + (g * b).toFixed(3) + ')'; p.style.opacity = String(s.cg);
          p.classList.toggle('abr-secili', s.sec === dir);
        }
        E.orb.style.left = s.cx + 'px'; E.orb.style.top = s.cy + 'px'; E.orb.style.opacity = String(s.cg);
        E.orb.classList.toggle('abr-kilit', !!s.kilit);
        const ot = s.kilit || (s.yol && s.yol.length > 1) ? '↩' : ''; if (E.orb.textContent !== ot) E.orb.textContent = ot;
        if (E.rz.textContent !== s.rz) E.rz.textContent = s.rz;
        E.rz.style.left = s.cx + 'px'; E.rz.style.top = (s.cy + 24) + 'px';
      }
      const yi = acik && s.yol && s.yol.length > 1 ? s.yol.map((y) => y.a).join('|') : '';
      if (yi !== yolSon) {
        yolSon = yi; E.yol.hidden = !yi;
        if (yi) { E.yol.innerHTML = s.yol.map((y, i) => `<span class="abr-cip${i === s.yol.length - 1 ? ' abr-son' : ''}"><i>${y.h || ''}</i>${esc(y.a)}</span>`).join(''); isaretle(E.yol); }
      }
      if (yi) { const sagda = s.cx > W0 / 2; E.yol.style.left = sagda ? '8px' : 'auto'; E.yol.style.right = sagda ? 'auto' : '8px'; }
      E.iz.setAttribute('points', iz && iz.length > 1 ? iz.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') : '');
      // tuşlar
      const ts = s.tus.join(' ');
      if (ts !== tusSon) { tusSon = ts; E.tuslar.querySelectorAll('.abr-tus').forEach((k) => k.classList.toggle('abr-bas', s.tus.includes(k.dataset.tus))); }
      if (E.ip.textContent !== s.ip) E.ip.textContent = s.ip;
      // tutma halkası, dokunuş dalgası, sağ tık, sürüklenen öğe
      if (s.tut > 0.01) { E.hal.hidden = false; E.hal.style.left = s.px + 'px'; E.hal.style.top = s.py + 'px'; E.hal.style.transform = 'scale(' + (0.4 + 0.6 * s.tut).toFixed(3) + ')'; E.hal.style.opacity = String(0.25 + 0.65 * s.tut); } else E.hal.hidden = true;
      const dt = t - s.tikT;
      if (dt >= 0 && dt < 420) { const f = dt / 420; E.dal.hidden = false; E.dal.style.left = s.px + 'px'; E.dal.style.top = s.py + 'px'; E.dal.style.transform = 'scale(' + (0.5 + f * 1.2).toFixed(3) + ')'; E.dal.style.opacity = String(0.8 * (1 - f)); } else E.dal.hidden = true;
      const st = t - s.sagT; E.sag.hidden = !(st >= 0 && st < 700); if (!E.sag.hidden) { E.sag.style.left = (s.px + 10) + 'px'; E.sag.style.top = (s.py - 16) + 'px'; }
      E.hay.hidden = !s.surukle; if (s.surukle) { if (E.hay.__a !== s.surukle) { E.hay.innerHTML = `<i style="width:10px;height:10px;display:flex">${simge('notlarim')}</i>${esc(s.surukle)}`; E.hay.__a = s.surukle; isaretle(E.hay); } E.hay.style.left = (s.px + 6) + 'px'; E.hay.style.top = (s.py + 4) + 'px'; }
      // işaretçi
      E.im.style.transform = 'translate(' + s.px.toFixed(1) + 'px,' + s.py.toFixed(1) + 'px)'; E.im.style.opacity = String(s.pg);
      E.im.classList.toggle('abr-basili', !!s.bas);
      const fb = E.im.querySelector('.abr-fare-bas'); if (fb) fb.hidden = !s.bas;
      S.dataset.t = String(Math.round(t));
    }
    return { el: S, konu, ciz, sok() { if (RO) RO.disconnect(); else removeEventListener('resize', olc); S.remove(); } };
  }

  // ── OYNATICI + KONU LİSTESİ (pencere ve sayfa içi aynı bileşen) ─────────────────
  const ORNEKLER = new Set();
  function Bilesen(kap, o) {
    o = o || {};
    stilKur();
    const B = { konu: o.konu && konuBul(o.konu) ? o.konu : (o.gomulu ? 'ac' : null), cihaz: null, icIce: null, t: 0, adim: 0, oynuyor: !azHareket(), az: azHareket(), gorunur: true, P: null, V: null, M: null, son: 0, rafZ: 0 };
    const elK = oge('div', 'abr' + (o.gomulu ? ' abr-gomulu' : ''));
    kap.appendChild(elK);
    const profil = safe(() => C.duzen.profil(), 'masa');
    B.cihaz = profil === 'masa' ? 'masa' : 'dokun';
    let sahne = null, IO = null;
    const etkinCihaz = () => { const k = konuBul(B.konu); return (k && k.sabit) || B.cihaz; };
    function hazirla(adimKoru) {
      const k = konuBul(B.konu); if (!k) return;
      const c = etkinCihaz();
      B.V = ayarlar(c); B.M = modelKur(B.V);
      B.P = k.kur(B.V, B.M, c, { icIce: B.icIce });
      B.T = (B.P.K[B.P.K.length - 1] || { t: 0 }).t;
      const a = adimKoru ? Math.min(B.adim, B.P.adimlar.length - 1) : 0;
      B.adim = a; B.t = B.az ? B.P.adimlar[a].k : B.P.adimlar[a].t;
    }
    function ciz() {
      if (sahne) { sahne.sok(); sahne = null; }
      if (IO) { IO.disconnect(); IO = null; }
      const liste = o.gomulu || !B.konu;
      let h = '';
      if (!o.gomulu) h += `<div class="abr-bas"><h2 id="abr-baslik">${B.konu ? 'Nasıl kullanılır?' : 'Çark · Nasıl kullanılır?'}</h2><button type="button" class="abr-x" data-is="kapat" aria-label="Kapat">×</button></div>`;
      h += `<div class="abr-cihaz" role="group" aria-label="Görünüm"><span>Göster:</span><button type="button" data-is="cihaz" data-v="masa" aria-pressed="${B.cihaz === 'masa'}">Fare ve klavye</button><button type="button" data-is="cihaz" data-v="dokun" aria-pressed="${B.cihaz !== 'masa'}">Dokunmatik</button></div>`;
      if (liste) {
        const V = ayarlar(B.cihaz);
        h += `<div class="abr-kartlar" role="list">${KONULAR.map((k, i) => `<button type="button" role="listitem" class="abr-kart" data-is="konu" data-v="${k.id}"${o.gomulu && B.konu === k.id ? ' aria-current="true"' : ''}><span class="abr-ks">${simge(k.simge)}</span><span><b>${i + 1}. ${esc(k.ad)}</b><small>${esc(k.kisa(V, k.sabit || B.cihaz))}</small></span></button>`).join('')}</div>`;
      }
      if (B.konu) {
        const k = konuBul(B.konu), P = B.P, i = KONULAR.indexOf(k), c = etkinCihaz();
        h += '<section class="abr-oyn" aria-labelledby="abr-kb-' + k.id + '">';
        if (!o.gomulu) h += '<button type="button" class="abr-geri-konu" data-is="liste">‹ Konular</button>';
        h += `<h3 id="abr-kb-${k.id}">${i + 1}. ${esc(k.ad)}</h3>`;
        if (k.sabit && k.sabit !== B.cihaz) h += `<p class="abr-not">${k.sabit === 'masa' ? 'Bu konu klavye içindir; klavye bağlıysa her cihazda aynı.' : 'Bu konu dokunmatik ekran içindir.'}</p>`;
        if (k.id === 'icice' && c === 'masa') {
          const v = B.icIce || B.V.icIce;
          h += `<div class="abr-cihaz" role="group" aria-label="Fareyle alt kümeye geçiş"><span>Fareyle:</span><button type="button" data-is="icice" data-v="surdur" aria-pressed="${v === 'surdur'}">Bırakmadan çek</button><button type="button" data-is="icice" data-v="birak-bas" aria-pressed="${v === 'birak-bas'}">Bırak, yeniden bas</button></div>`;
        }
        h += '<div class="abr-oi"><div class="abr-sk"></div><div class="abr-yan">';
        h += `<ol class="abr-adimlar" ${B.az ? 'aria-live="polite"' : ''}>${P.adimlar.map((a, j) => `<li data-i="${j}" ${j === B.adim ? 'aria-current="step"' : ''}><b class="abr-no">${j + 1}</b><span>${a.y}</span></li>`).join('')}</ol>`;
        h += '<div class="abr-dug">';
        if (B.az) h += '<button type="button" data-is="once" aria-label="Önceki adım">‹ Önceki</button><button type="button" data-is="sonra" aria-label="Sonraki adım">Sonraki ›</button>';
        else h += `<button type="button" data-is="oynat" aria-label="${B.oynuyor ? 'Durdur' : 'Oynat'}">${B.oynuyor ? '❚❚ Durdur' : '▶ Oynat'}</button><button type="button" data-is="bastan">↺ Baştan</button>`;
        h += `<span class="abr-nok" role="group" aria-label="Adımlar">${P.adimlar.map((a, j) => `<button type="button" data-is="adim" data-v="${j}" aria-label="Adım ${j + 1}" aria-pressed="${j === B.adim}">${j + 1}</button>`).join('')}</span>`;
        h += '<button type="button" class="abr-ana" data-is="dene">Sen dene</button>';
        if (k.id === 'kur') h += '<button type="button" data-is="duzenleyici">Düzenleyiciyi aç</button>';
        h += '</div>';
        h += `<p class="abr-not">Senin ayarın: ${P.not}</p>`;
        h += '</div></div>';
        if (!o.gomulu) h += `<div class="abr-alt-nav">${i > 0 ? `<button type="button" data-is="konu" data-v="${KONULAR[i - 1].id}">‹ ${esc(KONULAR[i - 1].ad)}</button>` : '<span></span>'}${i < KONULAR.length - 1 ? `<button type="button" data-is="konu" data-v="${KONULAR[i + 1].id}">${esc(KONULAR[i + 1].ad)} ›</button>` : ''}</div>`;
        h += '</section>';
      }
      elK.innerHTML = h; isaretle(elK);
      if (B.konu) {
        sahne = Sahne(elK.querySelector('.abr-sk'));
        sahne.konu(B.M, B.P, etkinCihaz());
        sahne.el.setAttribute('aria-label', 'Canlandırma: ' + konuBul(B.konu).ad);
        if (w.IntersectionObserver) { IO = new IntersectionObserver((L) => { B.gorunur = L.some((x) => x.isIntersecting); if (B.gorunur) dongu(); }); IO.observe(sahne.el); }
        kare(true);
        dongu();
      }
    }
    function adimBul(t) { let a = 0; B.P.adimlar.forEach((x, j) => { if (x.t <= t) a = j; }); return a; }
    function kare(zorla) {
      if (!sahne || !B.P) return;
      const K = B.P.K, tt = Math.min(B.t, B.T);
      const s = durumAl(K, tt);
      const iz = [];
      if (s && s.iz && s.bas && s.cg > 0.5) for (let i = 0; i < 14; i++) { const q = durumAl(K, tt - i * 32); if (!q || !q.iz || !q.bas || q.sv !== s.sv) break; iz.push([q.px, q.py]); }
      sahne.ciz(s, tt, iz);
      const a = B.az ? B.adim : adimBul(tt);
      if (a !== B.adim || zorla) {
        B.adim = a;
        elK.querySelectorAll('.abr-adimlar li').forEach((li) => { if (+li.dataset.i === a) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
        elK.querySelectorAll('[data-is="adim"]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === a)));
      }
    }
    function dongu() {
      if (B.rafZ || !B.oynuyor || B.az || !sahne) return;
      B.son = performance.now();
      const adimla = (now) => {
        B.rafZ = 0;
        if (!sahne || !B.oynuyor || B.az) return;
        if (!B.gorunur || d.hidden) { B.son = now; return; } // görünmezken durur; görünür olunca IO yeniden başlatır
        const dt = Math.min(100, now - B.son); B.son = now;
        B.t += dt; if (B.t > B.T + 900) B.t = 0;
        kare();
        B.rafZ = requestAnimationFrame(adimla);
      };
      B.rafZ = requestAnimationFrame(adimla);
    }
    const gorunurluk = () => { if (!d.hidden) dongu(); };
    d.addEventListener('visibilitychange', gorunurluk);
    function adimaGit(j) {
      j = Math.max(0, Math.min(B.P.adimlar.length - 1, j));
      B.adim = j; B.t = B.az ? B.P.adimlar[j].k : B.P.adimlar[j].t; kare(true);
    }
    function konuSec(id) { B.konu = id; B.icIce = null; hazirla(false); ciz(); const h3 = elK.querySelector('.abr-oyn h3'); if (h3 && o.gomulu) safe(() => h3.scrollIntoView({ block: 'nearest', behavior: azHareket() ? 'auto' : 'smooth' })); else { const g = elK.querySelector('.abr-geri-konu'); if (g) safe(() => g.focus({ preventScroll: true })); } }
    elK.addEventListener('click', (e) => {
      const b = e.target.closest('[data-is]'); if (!b || !elK.contains(b)) return;
      const v = b.dataset.v;
      switch (b.dataset.is) {
        case 'kapat': if (o.kapat) o.kapat(); return;
        case 'cihaz': B.cihaz = v; B.icIce = null; if (B.konu) hazirla(true); ciz(); { const x = elK.querySelector(`[data-is="cihaz"][data-v="${v}"]`); if (x) safe(() => x.focus({ preventScroll: true })); } return;
        case 'icice': B.icIce = v; hazirla(true); ciz(); { const x = elK.querySelector(`[data-is="icice"][data-v="${v}"]`); if (x) safe(() => x.focus({ preventScroll: true })); } return;
        case 'konu': konuSec(v); return;
        case 'liste': B.konu = null; ciz(); { const x = elK.querySelector('.abr-kart'); if (x) safe(() => x.focus()); } return;
        case 'oynat': B.oynuyor = !B.oynuyor; b.textContent = B.oynuyor ? '❚❚ Durdur' : '▶ Oynat'; b.setAttribute('aria-label', B.oynuyor ? 'Durdur' : 'Oynat'); dongu(); return;
        case 'bastan': B.t = 0; B.oynuyor = true; { const x = elK.querySelector('[data-is="oynat"]'); if (x) { x.textContent = '❚❚ Durdur'; x.setAttribute('aria-label', 'Durdur'); } } kare(true); dongu(); return;
        case 'adim': adimaGit(+v); return;
        case 'once': adimaGit(B.adim - 1); return;
        case 'sonra': adimaGit(B.adim + 1); return;
        case 'dene': deneBaslat(B.konu, B.P, etkinCihaz(), o); return;
        case 'duzenleyici': safe(() => C.duzenleyiciKur(null, { pencere: true })); return;
        default:
      }
    });
    const hm = safe(() => matchMedia('(prefers-reduced-motion: reduce)'), null);
    const hmDegis = () => { B.az = azHareket(); B.oynuyor = !B.az; if (B.konu) hazirla(true); ciz(); };
    if (hm && hm.addEventListener) hm.addEventListener('change', hmDegis);
    const duzenDegis = (e) => { const t = e.detail && e.detail.tur; if (t === 'duzen' && B.konu && !C.acik()) { const tt = B.t; hazirla(true); ciz(); B.t = tt; kare(true); } else if (t === 'duzen' && !B.konu) ciz(); };
    d.addEventListener('abcark', duzenDegis);
    if (B.konu) hazirla(false);
    ciz();
    const ornek = {
      el: elK,
      konu: (id) => { if (konuBul(id)) konuSec(id); },
      durum: () => ({ konu: B.konu, t: Math.round(B.t), adim: B.adim, oynuyor: B.oynuyor && !B.az, az: B.az, cihaz: etkinCihaz(), adimSay: B.P ? B.P.adimlar.length : 0, sure: B.T || 0, gomulu: !!o.gomulu }),
      sok() { if (B.rafZ) cancelAnimationFrame(B.rafZ); B.rafZ = 0; B.oynuyor = false; if (sahne) sahne.sok(); if (IO) IO.disconnect(); d.removeEventListener('visibilitychange', gorunurluk); d.removeEventListener('abcark', duzenDegis); if (hm && hm.removeEventListener) hm.removeEventListener('change', hmDegis); elK.remove(); ORNEKLER.delete(ornek); },
    };
    ORNEKLER.add(ornek);
    return ornek;
  }

  // ── PENCERE (katman) ─────────────────────────────────────────────────────────────
  let KAT = null, KATB = null, ODAK = null;
  function ac(konu) {
    stilKur();
    tanitKapat(true);
    if (KAT) kapat(true);
    ODAK = d.activeElement;
    KAT = oge('div', 'abr-kat abi-ui');
    KAT.setAttribute('role', 'dialog'); KAT.setAttribute('aria-modal', 'true'); KAT.setAttribute('aria-label', 'Çark · Nasıl kullanılır?');
    const pano = oge('div', 'abr-pano'); KAT.appendChild(pano);
    KAT.addEventListener('click', (e) => { if (e.target === KAT) kapat(); });
    d.body.appendChild(KAT);
    KATB = Bilesen(pano, { konu: typeof konu === 'string' ? konu : null, kapat: () => kapat() });
    const x = pano.querySelector(konu && konuBul(konu) ? '.abr-geri-konu' : '.abr-kart') || pano.querySelector('button'); if (x) safe(() => x.focus({ preventScroll: true }));
    lsYaz(GORDU, '1');
    return true;
  }
  function kapat(sessiz) {
    if (!KAT) return false;
    if (KATB) KATB.sok(); KATB = null;
    KAT.remove(); KAT = null;
    if (!sessiz && ODAK && ODAK.focus && ODAK.isConnected) safe(() => ODAK.focus({ preventScroll: true }));
    ODAK = null;
    return true;
  }
  // yakalama evresinde: alttaki seçim kipi Esc'i durdursa da en üstteki pencere kapanır
  addEventListener('keydown', (e) => { if (KAT && e.key === 'Escape' && !safe(() => C.acik(), false)) { e.preventDefault(); kapat(); } }, true);

  // ── SEN DENE: gerçek olaylarla ✓ ─────────────────────────────────────────────────
  let DENE = null;
  function deneBaslat(konuId, P, cihaz, o) {
    deneKapat();
    stilKur();
    const k = konuBul(konuId); if (!k || !P) return;
    const icinde = !!KAT && !(o && o.gomulu);
    if (icinde) kapat(true);
    const el = oge('div', 'abr-dene abi-ui');
    el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Sen dene: ' + k.ad);
    const ipucu = { secim: 'İşaretin yoksa önce bir yazıyı vurgula (yazının üstünde basılı tut).', kur: 'Düzenleyici çarkta boş yuvadaki «Ekle» ile ya da rehberdeki düğmeyle açılır.', telefon: 'Sayfayı parmakla gezdir; sonra sağ kenardaki çark baloncuğunu sürükle.' }[konuId] || '';
    el.innerHTML = `<div class="abr-db"><b>Sen dene: ${esc(k.ad)}</b><button type="button" class="abr-dx" data-is="kapat" aria-label="Kapat">×</button></div>`
      + (ipucu ? `<p class="abr-dip">${esc(ipucu)}</p>` : '')
      + `<ul>${P.dene.map((x) => `<li data-id="${esc(x.id)}" data-ok="0"><i aria-hidden="true"></i><span>${x.ad}</span></li>`).join('')}</ul><p class="abr-tamam" hidden aria-live="polite">Hepsi tamam ✓</p>`
      + `<button type="button" data-is="rehber">Rehbere dön</button>`;
    isaretle(el);
    d.body.appendChild(el);
    const ctx = { yolU: 0, giris: null, neden: null, gizlendi: false, edAcildi: false };
    const tamam = new Set();
    const tik = (id) => {
      const li = el.querySelector(`li[data-id="${id}"]`); if (!li || tamam.has(id)) return;
      tamam.add(id); li.dataset.ok = '1'; li.querySelector('i').textContent = '✓';
      if (tamam.size === P.dene.length) el.querySelector('.abr-tamam').hidden = false;
    };
    const var_ = (id) => P.dene.some((x) => x.id === id);
    const cark = (e) => {
      const D = e.detail || {}; const tur = D.tur;
      if (tur === 'ac') {
        ctx.giris = D.giris; ctx.neden = D.neden; ctx.yolU = 1;
        if (D.neden === 'tut') tik('tut');
        if (D.neden === 'dokun' || D.neden === 'surukle') tik('balon');
        if (D.neden === 'dokun') tik('dokun');
        if (D.neden === 'surukle') tik('surukle');
        if (D.giris === 'klavye') { tik('tus'); tik('kac'); }
        const sv = safe(() => C.seviye(), null); if (sv && sv.yol && sv.yol[0] === 'baglam:secim') tik('scark');
      } else if (tur === 'seviye') {
        const L = (D.yol || []).length;
        if (L > ctx.yolU) { tik('gir'); if (ctx.giris === 'klavye') tik('kgir'); } // alt kümeye girmek «seç» sayılmaz
        if (L < ctx.yolU) { tik('geri'); if (ctx.giris === 'klavye') tik('kgeri'); }
        ctx.yolU = L;
      } else if (tur === 'calistir') {
        tik('sec'); if (ctx.giris === 'klavye') tik('kgir');
      } else if (tur === 'kapat') {
        if (D.neden !== 'sec') tik('kapat');
        // vazgeç = ortada bırak (bos) / uzağa dokun (dis); dokunmatikte ortaya dokunmak 'geri' döner. Esc ile kapanış sayılmaz.
        if (D.neden === 'bos' || D.neden === 'dis' || (D.neden === 'geri' && DOKUN(cihaz) && ctx.giris !== 'klavye')) tik('vazgec');
      } else if (tur === 'duzen') {
        if (d.querySelector('.abca')) tik('edegis');
      }
    };
    const secim = (e) => { if (e.detail && e.detail.n >= 1) tik('isaret'); };
    const secKip = (e) => { if (e.detail && e.detail.acik) tik('kip'); };
    const gez = () => { if (!safe(() => C.acik(), false)) tik('gez'); };
    d.addEventListener('abcark', cark); d.addEventListener('abcsecim', secim); d.addEventListener('abcseckip', secKip);
    addEventListener('scroll', gez, { passive: true, capture: true });
    const yokla = setInterval(() => {
      const K = C.kenar;
      if (K && K.gizliMi) { const g = !!safe(() => K.gizliMi(), false); if (g) { ctx.gizlendi = true; tik('gizle'); } else if (ctx.gizlendi) tik('getir'); }
      if (d.querySelector('.abca')) tik('eac');
      if (d.querySelector('.abca .abca-kart')) tik('ehazir');
    }, 350);
    void var_;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-is]'); if (!b) return;
      if (b.dataset.is === 'kapat') deneKapat();
      else if (b.dataset.is === 'rehber') { deneKapat(); if (o && o.gomulu) { const g = [...ORNEKLER].find((x) => x.durum().gomulu); if (g) { safe(() => g.el.scrollIntoView({ block: 'start' })); return; } } ac(konuId); }
    });
    DENE = { el, konu: konuId, tamam, sok() { clearInterval(yokla); d.removeEventListener('abcark', cark); d.removeEventListener('abcsecim', secim); d.removeEventListener('abcseckip', secKip); removeEventListener('scroll', gez, { capture: true }); el.remove(); } };
    const ilkB = el.querySelector('[data-is="kapat"]'); if (ilkB && icinde) safe(() => ilkB.focus({ preventScroll: true }));
  }
  function deneKapat() { if (DENE) { DENE.sok(); DENE = null; } }

  // ── İLK GÖRÜŞ TANITIMI ─────────────────────────────────────────────────────────
  let TANIT = null;
  function tanitKapat(isaretleGordu) {
    if (!TANIT) return;
    if (isaretleGordu) lsYaz(GORDU, '1');
    clearTimeout(TANIT.z1); clearTimeout(TANIT.z2); clearInterval(TANIT.z3); removeEventListener('resize', TANIT.yerle); d.removeEventListener('abcark', TANIT.izle);
    TANIT.el.remove(); TANIT = null;
  }
  function tanitKur() {
    if (lsOku(GORDU)) return;
    if (navigator.webdriver && !lsOku('ab:cark-tanit-sina')) return; // otomasyon: tanıtım kartı başka takımların sayfa öğelerini örtmesin (rehber sınaması 'ab:cark-tanit-sina' ile açar)
    let n = 0;
    const bekle = () => {
      if (lsOku(GORDU) || KAT || TANIT) return;
      if ([...ORNEKLER].some((x) => x.durum().gomulu)) return; // rehber sayfasında gerek yok
      const K = C.kenar && C.kenar.kolon ? safe(() => C.kenar.kolon(), null) : null;
      const hazir = K && !K.hidden && K.querySelector('.abc-baloncuk') && !(C.kenar.gizliMi && C.kenar.gizliMi());
      if (!hazir && ++n < 30) { setTimeout(bekle, 500); return; }
      if (d.hidden) { d.addEventListener('visibilitychange', bekle, { once: true }); return; }
      setTimeout(goster, 1500);
    };
    const goster = () => {
      if (lsOku(GORDU) || KAT || TANIT || safe(() => C.acik(), false)) return;
      if ([...ORNEKLER].some((x) => x.durum().gomulu)) return;
      stilKur();
      const el = oge('div', 'abr-tanit abi-ui', `<p><b>Yeni: Çark</b> — kısa tanıtım</p><div class="abr-td"><button type="button" class="abr-izle" data-is="izle">İzle</button><button type="button" data-is="x" aria-label="Kapat">×</button></div>`);
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Yeni: Çark');
      d.body.appendChild(el);
      // baloncuğun yanına; kolonun, kulağın ve hapın üstüne asla binmez. Kolon gizlenir ya da ekrandan çıkarsa tanıtım kalkar.
      const yerle = () => {
        const K = C.kenar && C.kenar.kolon ? safe(() => C.kenar.kolon(), null) : null;
        const b = K && !K.hidden ? K.querySelector('.abc-baloncuk') : null;
        const r = b ? b.getBoundingClientRect() : null;
        const Wd = d.documentElement.clientWidth || innerWidth;
        if (!r || !r.width || r.right > Wd + 1 || r.left < -1 || safe(() => C.kenar.gizliMi(), false)) { tanitKapat(false); return false; }
        const kr = K.getBoundingClientRect(), ew = el.offsetWidth || 240, eh = el.offsetHeight || 90;
        const sagda = r.left + r.width / 2 > Wd / 2, bosluk = 14;
        let x = sagda ? Math.min(r.left, kr.left) - ew - bosluk : Math.max(r.right, kr.right) + bosluk;
        let y = r.top + r.height / 2 - eh / 2, yan = sagda ? 'sag' : 'sol';
        if (x < 8 || x + ew > Wd - 8) { // yanda yer yok: kolonun üstüne ya da altına
          x = sagda ? Wd - ew - 8 : 8;
          y = kr.top - eh - bosluk >= 8 ? kr.top - eh - bosluk : kr.bottom + bosluk; yan = 'ust';
        }
        y = Math.max(8, Math.min(innerHeight - eh - 8, y));
        el.dataset.yan = yan; el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px';
        return true;
      };
      TANIT = { el, yerle, z1: 0, z2: 0, z3: 0, izle: null };
      if (!yerle()) return;
      addEventListener('resize', yerle);
      // çark açılınca ya da kolon gizlenince kalkar (görülmüş sayılmaz; 8 sn göründüyse zaten sayıldı)
      TANIT.izle = (e) => { const t = e.detail && e.detail.tur; if (t === 'ac') tanitKapat(false); else if (t === 'duzen' && TANIT) yerle(); };
      d.addEventListener('abcark', TANIT.izle);
      TANIT.z3 = setInterval(() => { if (TANIT) yerle(); }, 400);
      requestAnimationFrame(() => el.classList.add('abr-gor'));
      TANIT.z1 = setTimeout(() => lsYaz(GORDU, '1'), 8000); // 8 sn göründüyse görülmüş say (bir kez)
      TANIT.z2 = setTimeout(() => tanitKapat(true), 30000);
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-is]'); if (!b) return;
        if (b.dataset.is === 'izle') { tanitKapat(true); ac('ac'); }
        else tanitKapat(true);
      });
    };
    if (d.readyState === 'complete') bekle(); else addEventListener('load', bekle, { once: true });
  }

  // ── GENEL YÜZ ──────────────────────────────────────────────────────────────────
  C.rehber = {
    surum: SURUM,
    ac: (konu) => ac(konu),
    kapat: () => kapat(),
    kur(kap, o) { if (!kap) return () => {}; const b = Bilesen(kap, Object.assign({ gomulu: true }, o || {})); tanitKapat(false); return () => b.sok(); },
    konular: () => KONULAR.map((k, i) => ({ id: k.id, ad: k.ad, sira: i + 1 })),
    dene: (konu) => { const k = konuBul(konu); if (!k) return false; const c = k.sabit || (safe(() => C.duzen.profil(), 'masa') === 'masa' ? 'masa' : 'dokun'); const V = ayarlar(c); deneBaslat(konu, k.kur(V, modelKur(V), c, {}), c, {}); return true; },
    _durum: () => ({ acik: !!KAT, pencere: KATB ? KATB.durum() : null, gomulu: [...ORNEKLER].filter((x) => x.durum().gomulu).map((x) => x.durum()), dene: DENE ? { konu: DENE.konu, tamam: [...DENE.tamam] } : null, tanit: !!TANIT }),
  };
  const tanim = { ad: 'Nasıl kullanılır?', simge: 'i:akis', grup: 'diger', tur: 'eylem', calistir: () => ac() };
  if (typeof C.eylem === 'function') C.eylem('cark-rehber', tanim); else (w.__abCarkErken = w.__abCarkErken || []).push(['eylem', 'cark-rehber', tanim]);
  safe(() => d.dispatchEvent(new CustomEvent('abcarkrehber', { detail: { tur: 'hazir', surum: SURUM } })));
  tanitKur();
})();
