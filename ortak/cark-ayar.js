/* ortak/cark-ayar.js — «Çark ve baloncuklar» düzenleyicisi (TASARIM §9; İ-3, İ-8, İ-11, İ-12, İ-13, İ-14, İ-24, İ-26).
 * Tembel yüklenir: AbCark.duzenleyiciKur(kap, o) → AbCarkAyar.kur(kap, o) → sökücü.
 * kap yoksa sitenin yüzen penceresi (pencere.js, anahtar 'ab-cark-ayar'), o da yoksa kendi kutusu.
 * Bütün değişiklikler AbCark.duzen / AbCark.ayar üstünden yazılır (esitle sözleşmesi: yaprak t, kap t'siz). */
(function () {
  'use strict';
  const w = window, d = document;
  if (w.AbCarkAyar) return;
  const C = w.AbCark;
  if (!C) return;
  const BETIK = (d.currentScript && d.currentScript.src) || '';
  const SORGU = BETIK.indexOf('?') > 0 ? BETIK.slice(BETIK.indexOf('?')) : '';
  const safe = (f, y) => { try { return f(); } catch (e) { return y; } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const kucuk = (s) => String(s || '').toLocaleLowerCase('tr');

  const IZGARA = ['upLeft', 'up', 'upRight', 'left', '*', 'right', 'downLeft', 'down', 'downRight'];
  const OK = { up: '↑', down: '↓', left: '←', right: '→', upLeft: '↖', upRight: '↗', downLeft: '↙', downRight: '↘' };
  const YON = { up: 'üst', down: 'alt', left: 'sol', right: 'sağ', upLeft: 'sol üst', upRight: 'sağ üst', downLeft: 'sol alt', downRight: 'sağ alt' };
  const KUME = { 2: ['left', 'right'], 3: ['up', 'downLeft', 'downRight'], 4: ['up', 'right', 'down', 'left'], 6: ['up', 'upRight', 'downRight', 'down', 'downLeft', 'upLeft'], 8: ['up', 'upRight', 'right', 'downRight', 'down', 'downLeft', 'left', 'upLeft'] };
  const GRUP = { kalem: 'Kalem', isaret: 'İşaret', gezinme: 'Gezinme', gorunum: 'Görünüm', pencere: 'Pencere', ders: 'Ders', diger: 'Diğer' };
  const PROF = { telefon: 'Telefon', tablet: 'Tablet', masa: 'Masaüstü' };
  const DUZENLER = [
    ['ara-cark', 'Ara + Çark', 'Kenarda arama ve çark baloncuğu'],
    ['tek', 'Tek baloncuk', 'Alt köşede tek çark baloncuğu, tek elle'],
    ['cark-gecis', 'Çark + geçiş', 'Çarkın altında Vurgula ↔ Çiz geçişi'],
    ['cark-vurgu', 'Çark + vurgula', 'Çarkın altında tek dokunuşla seçerek vurgula'],
    ['vurgu', 'Yalnız vurgula', 'Tek baloncuk: dokununca seçerek vurgula açılır (çark basılı tut / W ile)'],
    ['araclar', 'Araç baloncukları', 'Kökteki her eylem ayrı baloncuk'],
    ['yok', 'Baloncuk yok', 'Yalnız fare ve klavye (dokunmatikte önerilmez)'],
  ];
  const HAZIR_ACIK = {
    varsayilan: 'Kalem · Seçerek vurgula · Seçim · boş yuva',
    vurgulayan: 'Seçerek vurgula · Notlarım · Seçim · Ara; altında doğrudan vurgula baloncuğu',
    'yalniz-vurgu': 'Tek baloncuk: dokununca seçerek vurgula; çark basılı tutarak',
    'ciz-vurgu': 'Kalem · Fosforlu · Kırp → çiz · Diğer; altında geçiş baloncuğu',
    'cok-ciz': 'Kalem · Seçerek vurgula · Silgi · Diğer etkileşimler',
    'tek-el': 'Başparmak çeyreğinde dört yuva, köşede tek baloncuk',
    okuyucu: 'Ara · Notlarım · Tam ekran · Pencerede aç',
    klavye: 'Sekiz yuva, baloncuk yok; W + oklar',
    bos: 'Bütün yuvalar boş, sıfırdan kur',
  };
  // eylem defterinde adıyla bulunmayan, önekle çözülen araçlar (kataloğa elle eklenir)
  const EK_EYLEM = ['x:arac:fosfor', 'x:arac:silgi', 'x:arac:sekil', 'x:arac:not', 'x-deger:cizgi.px', 'x-deger:cizgi.fosforPx', 'x-renk:0', 'x-renk:1', 'x-renk:2'];
  // basit ayar şeması (§9.3): [anahtar, ad, seçenekler | 'bool', profil süzgeci]
  const SEMA = [
    ['#', 'Basılı tutunca'],
    ['tetik.solTut.yazi', 'Yazının üstünde', [['vurgu', 'Vurgula'], ['cark', 'Çark'], ['yok', 'Hiçbiri']], 'masa'],
    ['tetik.solTut.isaret', 'İşaretin üstünde', [['sec', 'Seç'], ['vurgu', 'Vurgula'], ['cark', 'Çark'], ['yok', 'Hiçbiri']], 'masa'],
    ['tetik.solTut.bos', 'Boş yerde', [['cark', 'Çark'], ['sec', 'Seç'], ['yok', 'Hiçbiri']], 'masa'],
    ['tetik.tutMs', 'Ne kadar tutunca', [[250, 'Kısa'], [400, 'Orta'], [600, 'Uzun']], 'masa'],
    ['tetik.mobilAcilis', 'Baloncuk nasıl açılsın', [['ikisi', 'Dokun ya da sürükle'], ['dokun', 'Yalnız dokun'], ['surukle', 'Yalnız sürükle']], 'dokun'],
    ['#', 'Klavye', 'masa'],
    ['tetik.klavye.tetik', 'Çarkı açan tuş (basılı tut)', [['KeyW', 'W'], ['KeyQ', 'Q'], ['KeyR', 'R'], ['KeyF', 'F']], 'masa'],
    ['tetik.klavye.giris', 'İçine giren / çalıştıran tuş', [['KeyE', 'E'], ['Space', 'Boşluk'], ['KeyF', 'F']], 'masa'],
    ['tetik.klavye.yon', 'Yön tuşları', [['oklar', 'Oklar'], ['sayisal', 'Sayısal takım'], ['wasd', 'WASD']], 'masa'],
    ['tetik.klavye.birakinca', 'Açan tuş bırakılınca', [['kapat', 'Kapat'], ['calistir', 'Seçiliyi çalıştır']], 'masa'],
    ['tetik.klavye.kisa', 'Açan tuşa kısa basılınca', [['eski', 'Eski işi'], ['son', 'Son eylem'], ['yok', 'Hiçbiri']], 'masa'],
    ['tetik.klavye.gecikme', 'Açan tuş ne kadar tutunca', [[120, '120 ms'], [180, '180 ms'], [250, '250 ms']], 'masa'],
    ['#', 'Seçme'],
    ['hassas.esik', 'Seçim için hareket', [[10, 'Az'], [14, 'Orta'], [20, 'Çok']]],
    ['hassas.balonEsik', 'Baloncuktan sürükleme', [[14, 'Kısa'], [25, 'Orta']], 'dokun'],
    ['hassas.dokunSec', 'Parçaya dokununca seç', 'bool'],
    ['hassas.bekleSec', 'Parçada bekleyince seç', 'bool'],
    ['hassas.bekleGeri', 'Merkezde bekleyince geri', [['kapali', 'Kapalı'], [1500, '1,5 sn'], [2000, '2 sn'], [3000, '3 sn']]],
    ['fare.icIce', 'Fareyle alt kümeye geçiş', [['surdur', 'Basılı tutup çek (bırakmadan)'], ['birak-bas', 'Bırak, yeniden bas']], 'masa'],
    ['arac.davranis', 'Araç seçilince', [['gir', 'Özellikleri aç'], ['sec', 'Yalnız seç, kapat']]],
    ['#', 'Görünüm'],
    ['gorsel.bulanik', 'Arka plan', [['yok', 'Açık'], ['hafif', 'Hafif bulanık'], ['guclu', 'Güçlü bulanık'], ['karartma', 'Karartma']]],
    ['gorsel.boy', 'Çark boyu', [['kucuk', 'Küçük'], ['orta', 'Orta'], ['buyuk', 'Büyük']]],
    ['gorsel.buyume', 'Seçilen parça', [['1.25/0.8', 'Hafif büyür'], ['1.5/0.5', 'Belirgin'], ['1.8/0.5', 'Çok belirgin']]],
    ['gorsel.etiket', 'Parça adları', [['hep', 'Hep görünür'], ['secilince', 'Yalnız seçilince']]],
    ['gorsel.aciklama', 'Üstte «ne olacak» cümlesi', 'bool'],
    ['gorsel.yolIzi', 'Yol izi', [['dikey', 'Dikey'], ['yatay', 'Yatay'], ['kapali', 'Kapalı']]],
    ['gorsel.titresim', 'Seçimde titreşim', 'bool', 'dokun'],
    ['gorsel.yuvaYon', 'Az yuvada yön', [['serbest', 'Olduğu gibi'], ['asal', 'Dört ana yöne topla']]],
    ['gorsel.arti', 'Boş kök yuvasında «Ekle»', 'bool'],
  ];

  const STIL = `
.abca{font:17px/1.5 "IBM Plex Sans",system-ui,sans-serif;color:#0f172a;background:#fff;padding:12px 16px 28px;box-sizing:border-box;height:100%;overflow:auto;-webkit-user-select:none;user-select:none}
.abca *{box-sizing:border-box}
.abca button{font:inherit;font-size:15px;cursor:pointer;border:1px solid #cbd5e1;background:#fff;color:inherit;border-radius:10px;min-height:40px;padding:6px 12px;touch-action:manipulation}
.abca button:hover{border-color:#64748b}
.abca button:focus-visible,.abca input:focus-visible,.abca select:focus-visible,.abca textarea:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.abca button[aria-pressed="true"]{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
.abca button.abca-tehlike{border-color:#dc2626;color:#b91c1c}
.abca-bas{display:flex;align-items:center;gap:8px;margin-bottom:4px}.abca-bas b{font-size:18px;flex:1}
.abca-sekler,.abca-prof,.abca-seg,.abca-dugmeler{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.abca-sekler{border-bottom:1px solid #e2e8f0;padding-bottom:8px}
.abca .abca-rehber{margin-left:auto;border-color:#bcd0f7;color:#1d4ed8;font-weight:600}
.abca-prof label{display:flex;align-items:center;gap:6px;font-size:15px}
.abca-rozet{font-size:11px;background:#dcfce7;color:#166534;border-radius:6px;padding:1px 5px;margin-left:4px}
.abca h3{font-size:15px;margin:18px 0 6px;color:#334155}
.abca-not{font-size:14px;color:#475569;margin:4px 0}
.abca-ileti{min-height:1.4em;font-size:15px;color:#0f766e;margin:2px 0}
.abca-yol{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:14px}
.abca-yol button{min-height:32px;padding:2px 10px;font-size:14px}
.abca-izgara{display:grid;grid-template-columns:repeat(3,minmax(70px,96px));gap:8px;justify-content:center;margin:10px 0}
.abca-y{aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:13px!important;line-height:1.15;text-align:center;padding:6px!important;position:relative;overflow:hidden}
.abca svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.abca .abc-renk{display:block;width:24px;height:24px;border-radius:50%;flex:none}
.abca-y b,.abca-ey b{font-size:18px}
.abca-y .abca-ok{position:absolute;left:5px;top:3px;font-size:11px;color:#94a3b8}
.abca-y.abca-bos{border-style:dashed;color:#94a3b8;background:#fff}
.abca-y.abca-soluk{opacity:.55}
.abca-y.abca-alt::after{content:"";position:absolute;right:5px;bottom:5px;width:7px;height:7px;border-right:2px solid #64748b;border-bottom:2px solid #64748b;transform:rotate(-45deg)}
.abca-y.abca-hedef,.abca-y.abca-ustunde{outline:3px dashed #1d4ed8;outline-offset:1px}
.abca-orta{background:#f1f5f9!important;font-weight:600}
.abca-yer{visibility:hidden}
.abca-panel{border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin:10px 0;background:#f8fafc}
.abca-panel h4{margin:0 0 8px;font-size:16px;display:flex;align-items:center;gap:8px}
.abca-onay{border:1px solid #f59e0b;background:#fffbeb;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:15px}
.abca-ara{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.abca-ara input[type=search]{flex:1 1 160px}
.abca input[type=search],.abca input[type=text],.abca select{font:inherit;font-size:15px;min-height:40px;border:1px solid #cbd5e1;border-radius:10px;padding:4px 10px;background:#fff;color:inherit}
.abca-liste{display:flex;flex-direction:column;gap:4px;max-height:340px;overflow:auto;padding:2px}
.abca-ey{display:flex;align-items:center;gap:10px;text-align:left;width:100%;touch-action:pan-y}
.abca-ey small{margin-left:auto;color:#64748b;font-size:12px}
.abca-ey.abca-soluk{color:#64748b}
.abca-ey[aria-pressed="true"]{outline:3px solid #1d4ed8;background:#eff6ff;color:#0f172a}
.abca-simgeler{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:4px;margin:6px 0}
.abca-simgeler button{padding:4px;display:flex;align-items:center;justify-content:center}
.abca-satir{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f1f5f9}
.abca-satir>span:first-child{flex:1 1 170px;font-size:15px}
.abca-satir .abca-seg{margin:0}
.abca-b{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #f1f5f9}
.abca-b>span{flex:1}
.abca-kart{border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin:8px 0}
.abca-kart b{display:block}.abca-kart p{margin:2px 0 8px;font-size:14px;color:#475569}
.abca textarea{width:100%;min-height:90px;font:13px/1.4 ui-monospace,Consolas,monospace;border:1px solid #cbd5e1;border-radius:10px;padding:8px;-webkit-user-select:text;user-select:text}
.abca-hayalet{position:fixed;z-index:2147483646;pointer-events:none;background:#1d4ed8;color:#fff;border-radius:10px;padding:6px 10px;font:600 14px/1.2 "IBM Plex Sans",system-ui,sans-serif;box-shadow:0 8px 20px rgba(15,23,42,.3);transform:translate(-50%,-130%)}
.abca-kutu{position:fixed;inset:auto 12px 12px auto;z-index:2147483000;width:min(560px,calc(100vw - 24px));height:min(760px,calc(100vh - 24px));background:#fff;border-radius:14px;box-shadow:0 18px 50px rgba(15,23,42,.35);overflow:hidden;display:flex;flex-direction:column}
.abca-kutu>.abca{flex:1}
`;
  function stilKur() { if (d.getElementById('abca-stil')) return; const s = d.createElement('style'); s.id = 'abca-stil'; s.textContent = STIL; (d.head || d.documentElement).appendChild(s); }

  // ── yardımcılar ───────────────────────────────────────────────────────────────
  const D = () => C.duzen.al();
  const tekMi = () => { const k = D().profilKip; return !!(k && k.k === 'tek'); };
  const anaOf = (p) => ((D().profiller[p] || {}).ana) || { kok: 'd_kok', duzen: 'ara-cark' };
  const suAnki = () => safe(() => C.duzen.profil(), 'masa');
  function eylemListesi() {
    const b = safe(() => C.baglam(), null);
    const L = safe(() => C.eylemler(), []).map((T) => ({ id: T.id, ad: T.ad || T.id, simge: T.simge, grup: T.grup || 'diger', tur: T.tur, uygun: T.uygunMu !== false, kisayol: typeof T.kisayol === 'string' ? T.kisayol : '' }));
    const var1 = new Set(L.map((x) => x.id));
    for (const id of EK_EYLEM) {
      if (var1.has(id)) continue;
      const T = safe(() => C.eylem(id), null); if (!T) continue;
      const u = typeof T.uygun === 'function' ? !!safe(() => T.uygun(b), false) : true;
      L.push({ id, ad: T.ad || id, simge: T.simge, grup: T.grup || 'kalem', tur: T.tur, uygun: u });
    }
    return L.sort((a, c) => (a.grup === c.grup ? a.ad.localeCompare(c.ad, 'tr') : (GRUP[a.grup] || 'zz').localeCompare(GRUP[c.grup] || 'zz', 'tr')));
  }
  const yuzHtml = (o) => { const y = safe(() => C.yuzAl(o), null); return y ? { ad: y.ad, html: y.html, dv: y.dv, uygun: y.uygun } : { ad: '?', html: '<b>?</b>', dv: 'eylem', uygun: false }; };
  const simgeHtml = (s) => safe(() => C.simgeHtml(s), '') || '<b>' + esc(String(s || '?').slice(0, 1)) + '</b>';
  const zamanAd = (z) => { const f = Math.max(0, Date.now() - z) / 60000; return f < 1 ? 'az önce' : f < 60 ? Math.round(f) + ' dk önce' : f < 1440 ? Math.round(f / 60) + ' sa önce' : Math.round(f / 1440) + ' gün önce'; };

  // ── kur ───────────────────────────────────────────────────────────────────────
  function kur(kap, o) {
    o = o || {};
    if (!kap) { pencereAc(); return () => {}; }
    stilKur();
    const S = { sek: o.sekme || 'cark', p: tekMi() ? 'masa' : suAnki(), yol: null, dirs: null, yuva: null, elde: null, tasi: null, ara: '', grup: '', yalniz: false, onay: null, ileti: '', adAc: false, simgeAc: false, ekle: false };
    const K = d.createElement('div'); K.className = 'abca'; K.setAttribute('data-ab-cark', ''); K.setAttribute('role', 'region'); K.setAttribute('aria-label', 'Çark ve baloncuklar');
    kap.appendChild(K);
    const kok = () => anaOf(S.p).kok || 'd_kok';
    const yol = () => { if (!S.yol || S.yol[0] !== kok() || S.yol.some((id) => !C.duzen.dugum(id))) { S.yol = [kok()]; S.dirs = [null]; } return S.yol; };
    const yolKes = (n) => { yol(); S.yol = S.yol.slice(0, n); S.dirs = S.dirs.slice(0, n); };
    const suan = () => yol()[yol().length - 1];
    const ileti = (m) => { S.ileti = m; };

    // ── düğüm yazma ──
    function duzenlenebilir(pid) { const ch = C.duzen.cocuklar(pid); if (ch.some((c) => c.sanal)) C.duzen.somutla(pid); }
    // sanal (araç özelliği) seviyelerde gezmek bir şey yazmaz; düzenlemeden önce en yakın gerçek atadan somutlanır, yol yeni kimliklere eşlenir
    function hazirla() {
      const Y = yol();
      const i = Y.findIndex((id) => id.indexOf('v:') === 0);
      if (i > 0) {
        C.duzen.somutla(Y[i - 1]);
        for (let j = i; j < Y.length; j++) { const c = cocuk(Y[j - 1], S.dirs[j]); if (!c) { yolKes(j); break; } Y[j] = c.id; }
      }
      const pid = suan(); duzenlenebilir(pid); return pid;
    }
    function cocuk(pid, dir) { return C.duzen.cocuklar(pid).find((c) => c.dir === dir) || null; }
    function yuvaYaz(pid, dir, cid) {
      const n = C.duzen.dugum(pid); if (!n) return false;
      const yuva = Object.assign({}, n.yuva || {});
      if (cid) yuva[dir] = cid; else if (pid === kok()) yuva[dir] = '-'; else delete yuva[dir];
      const m = Object.assign({}, n, { yuva }); delete m.sanal; delete m.arti;
      if (m.tur !== 'alt' && m.tur !== 'arac') m.tur = 'alt'; // eylem düğümüne yuva yazılmaz (alt kümeye çevir ayrı yol)
      return C.duzen.dugumYaz(m);
    }
    function koy(eid, dir) {
      const pid = hazirla();
      const id = C.duzen.yeniId();
      const m = { id, tur: C.duzen.aracMi(eid) ? 'arac' : 'eylem', eylem: eid };
      if (eid.indexOf('bag:') === 0 && S.eldeAd) m.ad = S.eldeAd;
      C.duzen.dugumYaz(m); S.eldeAd = '';
      yuvaYaz(pid, dir, id);
      S.elde = null; S.yuva = null; // seçim bırakılır: ardışık «eylem → yuva» dokunuşları bir öncekinin yerine geçmesin
      ileti('«' + yuzHtml({ eylem: eid }).ad + '» ' + YON[dir] + ' yuvaya kondu');
    }
    function altKume(dir) {
      const pid = hazirla();
      const c = cocuk(pid, dir); const id = C.duzen.yeniId();
      const yuva = c ? { up: c.id } : {};
      C.duzen.dugumYaz({ id, tur: 'alt', ad: 'Küme', simge: 'i:diger', yuva });
      yuvaYaz(pid, dir, id); ileti(c ? 'Yuva alt kümeye çevrildi; eski eylem kümenin üst yuvasında' : 'Boş alt küme kuruldu');
    }
    function tasi(hedefPid, hedefDir) {
      const T = S.tasi; if (!T) return;
      if (hedefPid === T.pid && hedefDir === T.dir) { S.tasi = null; return; }
      if (yol().includes(T.id)) { ileti('Bir küme kendi içine taşınamaz'); return; }
      hedefPid = hazirla(); duzenlenebilir(T.pid);
      const kaynak = cocuk(T.pid, T.dir); if (!kaynak) { S.tasi = null; return; }
      const hedef = cocuk(hedefPid, hedefDir);
      if (hedefPid === T.pid) {
        const n = C.duzen.dugum(hedefPid); const yuva = Object.assign({}, n.yuva || {});
        yuva[hedefDir] = kaynak.id; if (hedef) yuva[T.dir] = hedef.id; else if (hedefPid === kok()) yuva[T.dir] = '-'; else delete yuva[T.dir];
        C.duzen.dugumYaz(Object.assign({}, n, { yuva }));
      } else {
        yuvaYaz(hedefPid, hedefDir, kaynak.id);
        yuvaYaz(T.pid, T.dir, hedef ? hedef.id : null);
      }
      S.tasi = null; S.yuva = null; ileti(hedef ? 'Yer değiştirildi' : 'Taşındı');
    }
    function baloncukEkle(ek) {
      C.duzen.yaz((V) => {
        const P = V.profiller[S.p] = V.profiller[S.p] || {}; const t = Date.now();
        if (!P.baloncuk || !Object.values(P.baloncuk).some((b) => b && !b.sil)) { P.baloncuk = Object.assign({}, P.baloncuk || {}); turetilmis().forEach((b, i) => { P.baloncuk['b_' + Math.random().toString(36).slice(2, 9)] = Object.assign({ sira: i, t, sil: 0 }, b); }); }
        const L = Object.values(P.baloncuk).filter((b) => b && !b.sil);
        if (ek && !L.some((b) => (ek.dugum && b.dugum === ek.dugum) || (ek.eylem && b.eylem === ek.eylem))) P.baloncuk['b_' + Math.random().toString(36).slice(2, 9)] = Object.assign({ sira: L.length, t, sil: 0 }, ek);
        return V;
      });
    }
    function baloncukListe() {
      const P = D().profiller[S.p] || {};
      return Object.keys(P.baloncuk || {}).map((k) => Object.assign({ k }, P.baloncuk[k])).filter((b) => !b.sil && b.dugum !== 'ara').sort((a, c) => (a.sira || 0) - (c.sira || 0));
    }
    function turetilmis() { // cark-kenar.js baloncuklar() ile aynı türetme, düzenlenen profil için
      const V = D(); const A = anaOf(S.p); const dz = A.duzen || 'ara-cark'; const k = A.kok || 'd_kok';
      if (dz === 'yok') return [];
      if (dz === 'cark-gecis') return [{ dugum: k }, { eylem: 'gecis-vurgu-ciz' }];
      if (dz === 'cark-vurgu') return [{ dugum: k }, { eylem: 'vurgula-sec' }];
      if (dz === 'vurgu') return [{ eylem: 'vurgula-sec' }];
      if (dz === 'araclar') { const y = (V.dugum[k] || {}).yuva || {}; const L = KUME[8].map((x) => y[x]).filter((id) => id && id !== '-' && V.dugum[id] && !V.dugum[id].sil).map((id) => ({ dugum: id })); return L.length ? L : [{ dugum: k }]; }
      return [{ dugum: k }];
    }
    function baloncukSira(kAd, yon) {
      const L = baloncukListe(); const i = L.findIndex((b) => b.k === kAd); const j = i + yon; if (i < 0 || j < 0 || j >= L.length) return;
      C.duzen.yaz((V) => { const P = V.profiller[S.p]; const t = Date.now(); const a = L[i], b = L[j]; P.baloncuk[a.k] = Object.assign({}, P.baloncuk[a.k], { sira: b.sira != null ? b.sira : j, t }); P.baloncuk[b.k] = Object.assign({}, P.baloncuk[b.k], { sira: a.sira != null ? a.sira : i, t }); if ((a.sira || 0) === (b.sira || 0)) { P.baloncuk[a.k].sira = j; P.baloncuk[b.k].sira = i; } return V; });
    }
    function baloncukCikar(kAd) { C.duzen.yaz((V) => { const P = V.profiller[S.p]; P.baloncuk[kAd] = Object.assign({}, P.baloncuk[kAd], { sil: 1, t: Date.now() }); return V; }); }
    function anaYaz(alan) { C.duzen.yaz((V) => { const P = V.profiller[S.p] = V.profiller[S.p] || {}; P.ana = Object.assign({}, P.ana || { kok: 'd_kok', duzen: 'ara-cark' }, alan, { t: Date.now() }); return V; }); }

    // ── ayar okuma / yazma (iç içe anahtar: tetik.solTut.yazi) ──
    function ayarAl(k) {
      const p = k.split('.');
      if (p.length === 3) { const o2 = C.ayar.al(p[0] + '.' + p[1], S.p) || {}; return o2[p[2]]; }
      const v = C.ayar.al(k, S.p);
      if (k === 'hassas.bekleGeri') return v && v.acik === false ? 'kapali' : (v && v.ms) || 2000;
      return v;
    }
    function ayarYaz(k, v) {
      const p = k.split('.');
      if (p.length === 3) { const o2 = Object.assign({}, C.ayar.al(p[0] + '.' + p[1], S.p) || {}); o2[p[2]] = v; return C.ayar.yaz(p[0] + '.' + p[1], o2, S.p); }
      if (k === 'hassas.bekleGeri') return C.ayar.yaz(k, v === 'kapali' ? { acik: false, ms: 2000 } : { acik: true, ms: +v }, S.p);
      return C.ayar.yaz(k, v, S.p);
    }
    const satirUygun = (f) => !f || (f === 'masa' ? S.p === 'masa' : S.p !== 'masa');

    // ── çizim ──
    function ust() {
      const prof = tekMi() ? '<span class="abca-not">Bütün cihazlar aynı düzeni kullanıyor.</span>' : Object.keys(PROF).map((p) => `<button type="button" data-is="profil" data-v="${p}" aria-pressed="${S.p === p}">${PROF[p]}${p === suAnki() ? '<span class="abca-rozet">bu cihaz</span>' : ''}</button>`).join('');
      const sek = [['cark', 'Çark'], ['balon', 'Baloncuklar'], ['hazir', 'Hazır düzenler'], ['ayar', 'Davranış'], ['yedek', 'Yedek']];
      return (o.gomulu ? '' : '<div class="abca-bas"><b>Çark ve baloncuklar</b><button type="button" data-is="kapat" aria-label="Kapat">×</button></div>')
        + `<div class="abca-prof" role="group" aria-label="Düzenlenen cihaz">${prof}<label><input type="checkbox" data-is="hepsi" ${tekMi() ? 'checked' : ''}> Bütün cihazlarda aynı</label></div>`
        + `<div class="abca-sekler" role="tablist">${sek.map(([k, a]) => `<button type="button" role="tab" data-is="sekme" data-v="${k}" aria-selected="${S.sek === k}" aria-pressed="${S.sek === k}">${a}</button>`).join('')}<button type="button" class="abca-rehber" data-is="rehber">Nasıl kullanılır?</button></div>`
        + `<div class="abca-ileti" aria-live="polite">${esc(S.ileti)}</div>`;
    }
    function yuvaSay(id, ch) {
      const V = D(); const yk = V.yuvaKip && V.yuvaKip[id];
      if (yk && KUME[yk.n]) return yk.n;
      return ch.some((c) => !KUME[4].includes(c.dir)) ? 8 : 4;
    }
    function carkHtml() {
      const id = suan(); const ch = C.duzen.cocuklar(id); const map = {}; ch.forEach((c) => { map[c.dir] = c; });
      const sanal = ch.some((c) => c.sanal); const n = yuvaSay(id, ch); const kume = KUME[n];
      const Y = yol();
      const iz = Y.map((nid, i) => `<button type="button" data-is="yol" data-i="${i}" ${i === Y.length - 1 ? 'aria-current="true" aria-pressed="true"' : ''}>${esc(i === 0 ? 'Kök' : yuzHtml({ dugum: nid }).ad)}</button>`).join('<span aria-hidden="true">›</span>');
      const orta = yuzHtml({ dugum: id });
      const hucre = (dir) => {
        if (dir === '*') return `<button type="button" class="abca-y abca-orta" data-is="${Y.length > 1 ? 'yukari' : 'orta'}" aria-label="${Y.length > 1 ? 'Bir üst kümeye dön' : 'Kök'}">${orta.html}<span>${Y.length > 1 ? '↩ Üst' : esc(orta.ad)}</span></button>`;
        const c = map[dir];
        const sec = S.yuva === dir ? ' aria-pressed="true"' : '';
        const hedef = (S.elde || S.tasi) ? ' abca-hedef' : '';
        if (c) {
          const y = yuzHtml({ dugum: c.id }); const alt = y.dv === 'alt' || y.dv === 'arac';
          return `<button type="button" class="abca-y${y.uygun ? '' : ' abca-soluk'}${alt ? ' abca-alt' : ''}${hedef}" data-is="yuva" data-yuva="${dir}"${sec} aria-label="${YON[dir]} yuva: ${esc(y.ad)}${alt ? ', alt çarkı var' : ''}"><span class="abca-ok" aria-hidden="true">${OK[dir]}</span>${y.html}<span>${esc(y.ad)}</span></button>`;
        }
        if (!kume.includes(dir)) return '<span class="abca-y abca-yer" aria-hidden="true"></span>';
        return `<button type="button" class="abca-y abca-bos${hedef}" data-is="yuva" data-yuva="${dir}"${sec} aria-label="${YON[dir]} yuva: boş"><span class="abca-ok" aria-hidden="true">${OK[dir]}</span><b>＋</b><span>Boş</span></button>`;
      };
      let h = `<div class="abca-yol" aria-label="Yol">${iz}</div>`;
      h += `<div class="abca-izgara" role="group" aria-label="Yuvalar">${IZGARA.map(hucre).join('')}</div>`;
      h += `<div class="abca-satir"><span>Bu seviyede yuva sayısı</span><span class="abca-seg">${[2, 3, 4, 6, 8].map((k) => `<button type="button" data-is="yuvasay" data-v="${k}" aria-pressed="${n === k}">${k}</button>`).join('')}</span></div>`;
      if (sanal) h += `<div class="abca-panel"><p class="abca-not">Bu aracın özellikleri (renk, kalınlık, araç) kendiliğinden geliyor. Değiştirmek için önce kendine ait yap.</p><div class="abca-dugmeler"><button type="button" data-is="somutla">Özellikleri düzenle</button></div></div>`;
      if (S.elde) h += `<div class="abca-onay">«${esc(yuzHtml({ eylem: S.elde }).ad)}» elinde: koymak için bir yuvaya dokun. <button type="button" data-is="eldeIptal">Vazgeç</button></div>`;
      if (S.tasi) h += `<div class="abca-onay">Taşınıyor: «${esc(yuzHtml({ dugum: S.tasi.id }).ad)}». Hedef yuvaya dokun (başka seviyeye de gidebilirsin). <button type="button" data-is="tasiIptal">Vazgeç</button></div>`;
      if (S.yuva && !S.elde && !S.tasi) h += yuvaPanel(id, map[S.yuva], S.yuva);
      h += katalogHtml();
      h += `<div class="abca-dugmeler"><button type="button" data-is="dene">Bu çarkı burada dene</button></div>`;
      return h;
    }
    function yuvaPanel(pid, c, dir) {
      if (!c) return `<div class="abca-panel"><h4>${OK[dir]} ${YON[dir]} yuva · boş</h4><p class="abca-not">Aşağıdaki listeden bir eylem seç ya da yuvaya sürükle.</p><div class="abca-dugmeler"><button type="button" data-is="altKume">Alt küme yap</button></div></div>`;
      const y = yuzHtml({ dugum: c.id }); const n = C.duzen.dugum(c.id) || {};
      const tur = y.dv === 'alt' ? 'Alt küme' : y.dv === 'arac' ? 'Araç (özellik alt çarkı var)' : y.dv === 'deger' ? 'Değer (sürükleyerek ayarlanır)' : 'Eylem';
      let h = `<div class="abca-panel"><h4>${y.html}<span>${esc(y.ad)}</span></h4><p class="abca-not">${OK[dir]} ${YON[dir]} yuva · ${tur}${y.uygun ? '' : ' · bu sayfada soluk'}. Listeden bir eylem seçersen bu yuvanın yerine geçer.</p><div class="abca-dugmeler">`;
      if (y.dv === 'alt' || y.dv === 'arac') h += '<button type="button" data-is="gir">İçine gir</button>';
      h += '<button type="button" data-is="adAc">Adını değiştir</button><button type="button" data-is="simgeAc">Simge</button>';
      if (n.tur !== 'alt') h += '<button type="button" data-is="altKume">Alt kümeye çevir</button>';
      h += '<button type="button" data-is="tasi">Taşı</button><button type="button" data-is="baloncukYap">Baloncuk yap</button><button type="button" class="abca-tehlike" data-is="bosalt">Boşalt</button></div>';
      if (S.adAc) h += `<div class="abca-ara"><input type="text" data-ad maxlength="24" value="${esc(n.ad || '')}" placeholder="${esc(y.ad)}" aria-label="Yeni ad"><button type="button" data-is="adTamam">Tamam</button></div><p class="abca-not">Boş bırakırsan eylemin kendi adı görünür. 14 harfi aşan ad iki satıra sığmayabilir.</p>`;
      if (S.simgeAc) h += `<div class="abca-simgeler" role="group" aria-label="Simgeler">${safe(() => C.simgeler(), []).map((s) => `<button type="button" data-is="simge" data-v="i:${s}" aria-label="${s}">${simgeHtml('i:' + s)}</button>`).join('')}<button type="button" data-is="simge" data-v="" aria-label="Varsayılan simge">↺</button></div>`;
      return h + '</div>';
    }
    function katalogHtml() {
      return `<h3>Eylemler</h3><div class="abca-ara"><input type="search" data-ara placeholder="Ara: kalem, not, tam ekran…" value="${esc(S.ara)}" aria-label="Eylem ara">`
        + `<select data-grup aria-label="Grup"><option value="">Bütün gruplar</option>${Object.keys(GRUP).map((g) => `<option value="${g}" ${S.grup === g ? 'selected' : ''}>${GRUP[g]}</option>`).join('')}</select>`
        + `<label class="abca-not"><input type="checkbox" data-yalniz ${S.yalniz ? 'checked' : ''}> yalnız bu sayfada çalışanlar</label></div>`
        + `<div class="abca-liste" data-katalog role="list">${katalogListe()}</div>`
        + `<h3>Kendi bağlantın</h3><div class="abca-ara"><input type="text" data-bag-ad placeholder="Ad (ör. MGM radar)" aria-label="Bağlantının adı" maxlength="40"><input type="url" data-bag-url placeholder="Adres: https://… ya da sitedeki bir sayfa" aria-label="Bağlantı adresi"><button type="button" data-is="bagAl">Eline al</button></div>`
        + '<p class="abca-not">Eline aldıktan sonra bir yuvaya dokun: bağlantı çarkta bir parça olur. Sitedeki sayfa tam ekranda kabukta, dış adres yeni sekmede açılır.</p>';
    }
    function katalogListe() {
      const q = kucuk(S.ara).trim();
      const L = eylemListesi().filter((e) => (!S.grup || e.grup === S.grup) && (!S.yalniz || e.uygun) && (!q || kucuk(e.ad).includes(q) || kucuk(e.id).includes(q) || (e.kisayol && kucuk(e.kisayol).replace(/\s|\+/g, '').includes(q.replace(/\s|\+/g, '')))));
      if (!L.length) return '<p class="abca-not">Eşleşen eylem yok.</p>';
      return L.map((e) => `<button type="button" role="listitem" class="abca-ey${e.uygun ? '' : ' abca-soluk'}" data-is="ey" data-ey="${esc(e.id)}" aria-pressed="${S.elde === e.id}">${simgeHtml(e.simge || e.ad)}<span>${esc(e.ad)}${e.kisayol ? ' · ' + esc(e.kisayol) : ''}${e.uygun ? '' : ' · bu sayfada yok'}</span><small>${esc(GRUP[e.grup] || e.grup)}</small></button>`).join('');
    }
    function balonHtml() {
      const A = anaOf(S.p); const dz = A.duzen || 'ara-cark';
      const kenar = C.ayar.al('kenar', S.p) || {};
      const seg = (k, v, liste) => `<span class="abca-seg">${liste.map(([x, a]) => `<button type="button" data-is="kenar" data-k="${k}" data-v="${x}" aria-pressed="${String(v) === String(x)}">${a}</button>`).join('')}</span>`;
      let h = '<h3>Düzen</h3>' + DUZENLER.map(([k, a, acik]) => `<div class="abca-satir"><span><b>${a}</b><br><span class="abca-not">${acik}</span></span><button type="button" data-is="duzen" data-v="${k}" aria-pressed="${dz === k}">${dz === k ? 'Seçili' : 'Seç'}</button></div>`).join('');
      if (dz === 'yok' && S.p !== 'masa') h += '<div class="abca-onay">Dokunmatik cihazda baloncuk yoksa çarka ulaşılamaz. Tek baloncuk daha uygun olabilir.</div>';
      h += '<h3>Kenar</h3>';
      h += `<div class="abca-satir"><span>Hangi yanda</span>${seg('yan', kenar.yan || 'oto', [['oto', 'El tarafına göre'], ['sag', 'Sağ'], ['sol', 'Sol']])}</div>`;
      const serbest = !!(kenar.konum && typeof kenar.konum.lx === 'number');
      h += `<div class="abca-satir"><span>Yer<br><span class="abca-not">Serbest: düğmelerin yanındaki ince çizgiyi (kulak) sürükleyip istediğin yere bırak</span></span>${seg('yer', serbest ? 'serbest' : (kenar.yer || 'dikey'), [['dikey', 'Kenarın ortası'], ['kose', 'Alt köşe'], ['serbest', 'Serbest']])}</div>`;
      h += `<div class="abca-satir"><span>Baloncuk boyu</span>${seg('boy', kenar.boy || 52, [[44, 'Küçük'], [52, 'Orta'], [60, 'Büyük']])}</div>`;
      h += `<div class="abca-satir"><span>Kenara gizli</span>${seg('gizli', !!kenar.gizli, [[false, 'Görünür'], [true, 'Gizli (ince hap kalır)']])}</div>`;
      h += '<h3>Öbür yan düğmeler</h3>';
      h += `<div class="abca-satir"><span>Ara balonu<br><span class="abca-not">Kapalıyken arama çarkta (Ara) ya da Ctrl K</span></span>${seg('araYok', !!kenar.araYok, [[false, 'Görünür'], [true, 'Kapalı']])}</div>`;
      h += `<div class="abca-satir"><span>Uygulamadaki eski ✂<br><span class="abca-not">Kapalıyken Kırp → çiz çarkta ya da baloncuk olarak</span></span>${seg('eskiYok', !!kenar.eskiYok, [[false, 'Görünür'], [true, 'Kapalı']])}</div>`;
      h += `<div class="abca-satir"><span>Gizlerken<br><span class="abca-not">Ara ve öbür yan düğmeler</span></span>${seg('birlikte', kenar.birlikte !== false, [[true, 'Hepsi birlikte'], [false, 'Yalnız çark']])}</div>`;
      const L = baloncukListe();
      h += '<h3>Baloncuklar (yukarıdan aşağı)</h3>';
      if (!L.length) {
        h += turetilmis().map((b) => { const y = yuzHtml(b); return `<div class="abca-b">${y.html}<span>${esc(y.ad)}</span></div>`; }).join('') || '<p class="abca-not">Bu düzende baloncuk yok.</p>';
        h += '<p class="abca-not">Liste düzenden geliyor.</p><div class="abca-dugmeler"><button type="button" data-is="listeKur">Listeyi düzenle</button><button type="button" data-is="balonEkleAc">＋ Baloncuk</button></div>';
      } else {
        h += L.map((b, i) => { const y = yuzHtml(b.eylem ? { eylem: b.eylem } : { dugum: b.dugum }); return `<div class="abca-b">${y.html}<span>${esc(y.ad)}</span><button type="button" data-is="bsira" data-k="${b.k}" data-v="-1" aria-label="Yukarı" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" data-is="bsira" data-k="${b.k}" data-v="1" aria-label="Aşağı" ${i === L.length - 1 ? 'disabled' : ''}>↓</button><button type="button" class="abca-tehlike" data-is="bcikar" data-k="${b.k}">Çıkar</button></div>`; }).join('');
        h += '<div class="abca-dugmeler"><button type="button" data-is="balonEkleAc">＋ Baloncuk</button><button type="button" data-is="listeSifir">Düzenin listesine dön</button></div>';
      }
      if (S.ekle) h += `<div class="abca-panel"><h4>Baloncuk ekle</h4><div class="abca-dugmeler"><button type="button" data-is="balonEkle" data-dugum="${esc(kok())}">Çark (kök)</button></div><div class="abca-ara"><select data-balon-ey aria-label="Eylem">${eylemListesi().map((e) => `<option value="${esc(e.id)}">${esc(e.ad)} · ${esc(GRUP[e.grup] || e.grup)}</option>`).join('')}</select><button type="button" data-is="balonEkleEy">Ekle</button></div><p class="abca-not">Çarktaki bir alt kümeyi baloncuk yapmak için Çark sekmesinde yuvayı seçip «Baloncuk yap».</p></div>`;
      h += '<div class="abca-b"><b>⌕</b><span>Ara balonu · kendi yerinde durur (sıralama yakında)</span></div>';
      return h;
    }
    function hazirHtml() {
      const L = safe(() => C.duzen.hazirlar(), []); const sec = anaOf(S.p).hazir;
      return '<p class="abca-not">Bir hazır düzen seçince şu anki düzenin yedeği alınır; «Yedek» sekmesinden geri getirebilirsin.</p>'
        + L.map((x) => `<div class="abca-kart"><b>${esc(x.ad)}${sec === x.id ? ' · şu an bu' : ''}</b><p>${esc(HAZIR_ACIK[x.id] || '')} · baloncuk: ${esc((DUZENLER.find((z) => z[0] === x.duzen) || [0, x.duzen])[1])}</p>`
          + (S.onay && S.onay.is === 'hazir' && S.onay.v === x.id ? `<div class="abca-onay">Şu anki düzenin yedeği alınıp «${esc(x.ad)}» uygulansın mı? <button type="button" data-is="hazirEvet" data-v="${x.id}">Evet, uygula</button> <button type="button" data-is="onayYok">Vazgeç</button></div>` : `<button type="button" data-is="hazirSor" data-v="${x.id}">Uygula</button>`)
          + '</div>').join('');
    }
    function ayarHtml() {
      let h = '';
      for (const r of SEMA) {
        if (r[0] === '#') { if (satirUygun(r[2])) h += `<h3>${r[1]}</h3>`; continue; }
        const [k, ad, sec, f] = r; if (!satirUygun(f)) continue;
        const v = ayarAl(k);
        if (sec === 'bool') { h += `<div class="abca-satir"><span>${ad}</span><span class="abca-seg"><button type="button" data-is="ayar" data-k="${k}" data-v="true" aria-pressed="${v !== false}">Açık</button><button type="button" data-is="ayar" data-k="${k}" data-v="false" aria-pressed="${v === false}">Kapalı</button></span></div>`; continue; }
        h += `<div class="abca-satir"><span>${ad}</span><span class="abca-seg">${sec.map(([x, a]) => `<button type="button" data-is="ayar" data-k="${k}" data-v="${x}" aria-pressed="${String(v) === String(x)}">${a}</button>`).join('')}</span></div>`;
      }
      return h + '<p class="abca-not">Ayarlar yalnız seçili cihaz için geçerli.</p>';
    }
    function yedekHtml() {
      const Y = safe(() => C.duzen.yedekler(), []).slice().reverse();
      const digerleri = Object.keys(PROF).filter((p) => p !== S.p);
      let h = '';
      if (!tekMi()) h += `<h3>Başka cihazdan kopyala</h3><div class="abca-ara"><select data-kopya aria-label="Kaynak cihaz">${digerleri.map((p) => `<option value="${p}">${PROF[p]}</option>`).join('')}</select>${S.onay && S.onay.is === 'kopya' ? `<span class="abca-onay">${PROF[S.p]} düzeninin yedeği alınıp üstüne yazılsın mı? <button type="button" data-is="kopyaEvet">Evet</button> <button type="button" data-is="onayYok">Vazgeç</button></span>` : `<button type="button" data-is="kopyaSor">${PROF[S.p]} için kopyala</button>`}</div>`;
      h += '<h3>Yedekler</h3>' + (Y.length ? Y.map((y) => `<div class="abca-b"><span>${zamanAd(y.z)}</span>${S.onay && S.onay.is === 'geri' && S.onay.v === String(y.z) ? `<button type="button" data-is="geriEvet" data-v="${y.z}">Evet, geri getir</button><button type="button" data-is="onayYok">Vazgeç</button>` : `<button type="button" data-is="geriSor" data-v="${y.z}">Geri getir</button>`}</div>`).join('') : '<p class="abca-not">Henüz yedek yok. Hazır düzen, içe alma ve sıfırlama önce yedek alır.</p>');
      h += `<h3>Dışa aktar</h3><textarea readonly data-disa aria-label="Düzen metni">${esc(safe(() => C.duzen.disaAktar(), ''))}</textarea><div class="abca-dugmeler"><button type="button" data-is="kopyala">Metni kopyala</button></div>`;
      h += '<h3>İçe al</h3><textarea data-ice aria-label="İçe alınacak düzen metni" placeholder="Başka cihazdan kopyaladığın metni buraya yapıştır"></textarea><div class="abca-dugmeler"><button type="button" data-is="iceAl">İçe al</button></div>';
      h += '<h3>Sıfırla</h3>' + (S.onay && S.onay.is === 'sifirla' ? `<div class="abca-onay">${PROF[S.p]} için varsayılana dönülsün mü? Yedek alınır. <button type="button" data-is="sifirlaEvet">Evet</button> <button type="button" data-is="onayYok">Vazgeç</button></div>` : '<button type="button" class="abca-tehlike" data-is="sifirlaSor">Varsayılana dön</button>');
      return h;
    }
    let cizZ = 0;
    function ciz() {
      cizZ = 0;
      const sc = K.scrollTop; const odak = d.activeElement && K.contains(d.activeElement) ? odakAnahtar(d.activeElement) : null;
      const govde = S.sek === 'balon' ? balonHtml() : S.sek === 'hazir' ? hazirHtml() : S.sek === 'ayar' ? ayarHtml() : S.sek === 'yedek' ? yedekHtml() : carkHtml();
      K.innerHTML = ust() + `<div class="abca-govde" role="tabpanel">${govde}</div>`;
      K.scrollTop = sc;
      if (odak) { const e = K.querySelector(odak); if (e) safe(() => e.focus({ preventScroll: true })); }
    }
    const cizSonra = () => { if (!cizZ) cizZ = requestAnimationFrame(ciz); };
    function odakAnahtar(e) {
      const ds = e.dataset || {};
      if ('ara' in ds) return '[data-ara]';
      if (ds.ey) return `[data-ey="${CSS.escape(ds.ey)}"]`;
      if (ds.is && ds.yuva) return `[data-is="${ds.is}"][data-yuva="${ds.yuva}"]`;
      if (ds.is && ds.v != null) return `[data-is="${ds.is}"][data-v="${CSS.escape(ds.v)}"]${ds.k ? `[data-k="${CSS.escape(ds.k)}"]` : ''}`;
      if (ds.is) return `[data-is="${ds.is}"]`;
      return null;
    }

    // ── eylemler ──
    function is(ad, el) {
      const v = el.dataset.v;
      switch (ad) {
        case 'kapat': sok(); if (o.kapat) o.kapat(); return;
        case 'rehber': { // mini rehberler (cark-rehber.js; cark.js boşta yükler, yoksa burada yüklenir)
          if (C.rehber && C.rehber.ac) { C.rehber.ac(); return; }
          const s = d.createElement('script'); s.src = safe(() => new URL('cark-rehber.js' + SORGU, BETIK).href, 'cark-rehber.js'); s.async = true;
          s.onload = () => { if (C.rehber && C.rehber.ac) C.rehber.ac(); }; (d.head || d.documentElement).appendChild(s); return;
        }
        case 'profil': S.p = v; S.yol = null; S.yuva = null; S.onay = null; ileti(PROF[v] + ' düzenleniyor'); break;
        case 'sekme': S.sek = v; S.onay = null; S.ekle = false; ileti(''); break;
        case 'yol': yolKes(+el.dataset.i + 1); S.yuva = null; break;
        case 'yukari': yolKes(yol().length - 1); S.yuva = null; break;
        case 'orta': S.yuva = null; break;
        case 'yuva': {
          const dir = el.dataset.yuva;
          if (S.elde) { koy(S.elde, dir); break; }
          if (S.tasi) { tasi(suan(), dir); break; }
          S.yuva = S.yuva === dir ? null : dir; S.adAc = false; S.simgeAc = false; break;
        }
        case 'yuvasay': C.duzen.yaz((V) => { V.yuvaKip = Object.assign({}, V.yuvaKip || {}); V.yuvaKip[suan()] = { n: +v, t: Date.now() }; return V; }); break;
        case 'somutla': hazirla(); ileti('Özellik alt çarkı artık senin; yuvaları değiştirebilirsin'); break;
        case 'gir': { const c = cocuk(suan(), S.yuva); if (c) { yol().push(c.id); S.dirs.push(S.yuva); S.yuva = null; } break; }
        case 'altKume': altKume(S.yuva); break;
        case 'adAc': S.adAc = !S.adAc; S.simgeAc = false; break;
        case 'adTamam': { const c = cocuk(hazirla(), S.yuva); const n = c && C.duzen.dugum(c.id); if (n) { const ad2 = (K.querySelector('[data-ad]') || {}).value || ''; const m = Object.assign({}, n); delete m.sanal; if (ad2.trim()) m.ad = ad2.trim().slice(0, 24); else delete m.ad; C.duzen.dugumYaz(m); ileti('Ad değişti'); } S.adAc = false; break; }
        case 'simgeAc': S.simgeAc = !S.simgeAc; S.adAc = false; break;
        case 'simge': { const c = cocuk(hazirla(), S.yuva); const n = c && C.duzen.dugum(c.id); if (n) { const m = Object.assign({}, n); delete m.sanal; if (v) m.simge = v; else delete m.simge; C.duzen.dugumYaz(m); } S.simgeAc = false; break; }
        case 'tasi': { const pid = hazirla(); const c = cocuk(pid, S.yuva); if (c) S.tasi = { pid, dir: S.yuva, id: c.id }; break; }
        case 'tasiIptal': S.tasi = null; break;
        case 'bosalt': yuvaYaz(hazirla(), S.yuva, null); ileti(YON[S.yuva] + ' yuva boşaltıldı'); break;
        case 'baloncukYap': { const c = cocuk(suan(), S.yuva); if (c) { const c2 = cocuk(hazirla(), S.yuva); const n = C.duzen.dugum(c2.id) || {}; baloncukEkle(n.tur === 'alt' || n.tur === 'arac' ? { dugum: c2.id } : { eylem: n.eylem }); ileti('Baloncuk eklendi (Baloncuklar sekmesinde sırala)'); } break; }
        case 'ey': {
          const eid = el.dataset.ey;
          if (S.yuva && !S.tasi) { koy(eid, S.yuva); break; }
          S.elde = S.elde === eid ? null : eid; break;
        }
        case 'eldeIptal': S.elde = null; break;
        case 'bagAl': { // İ-6 kendi bağlantın → 'bag:<adres>' eylemi elde
          const ad = ((K.querySelector('[data-bag-ad]') || {}).value || '').trim().slice(0, 40), ham = ((K.querySelector('[data-bag-url]') || {}).value || '').trim();
          let u = null; try { u = ham ? new URL(/^[a-z]+:/i.test(ham) || ham.charAt(0) === '/' || ham.charAt(0) === '#' ? ham : 'https://' + ham, location.href) : null; } catch (x) { u = null; }
          if (!u || !/^https?:$/.test(u.protocol)) { ileti('Adres http(s) olmalı (ör. https://mgm.gov.tr ya da /harita-okulu/)'); break; }
          S.elde = 'bag:' + u.href; S.eldeAd = ad; if (S.yuva && !S.tasi) koy(S.elde, S.yuva); break;
        }
        case 'dene': { const r = (K.querySelector('.abca-orta') || K).getBoundingClientRect(); C.ac({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, suan(), { giris: 'fare', neden: 'dene' }); return; }
        case 'duzen': anaYaz({ duzen: v }); ileti('Baloncuk düzeni: ' + (DUZENLER.find((z) => z[0] === v) || [0, v])[1]); break;
        case 'kenar': { const k = el.dataset.k; let x = v;
          if (k === 'yer') { // serbest: şu anki yer sabitlenir (sonra kulaktan taşınır); öbürleri serbest konumu siler
            if (v === 'serbest') C.ayar.yaz('kenar.konum', C.kenar && C.kenar.konumNe && S.p === suAnki() ? C.kenar.konumNe() : { lx: 1, ty: 0.7 }, S.p);
            else { C.ayar.yaz('kenar.konum', null, S.p); C.ayar.yaz('kenar.yer', v, S.p); }
            break;
          }
          if (k === 'boy') x = +v; if (k === 'gizli' || k === 'birlikte' || k === 'araYok' || k === 'eskiYok') x = v === 'true'; if (k === 'gizli' && C.kenar && S.p === suAnki()) { if (x) C.kenar.gizle(); else C.kenar.goster(); } else C.ayar.yaz('kenar.' + k, x, S.p); break; }
        case 'listeKur': baloncukEkle(null); break;
        case 'listeSifir': C.duzen.yaz((V) => { const P = V.profiller[S.p]; const t = Date.now(); for (const k of Object.keys(P.baloncuk || {})) P.baloncuk[k] = Object.assign({}, P.baloncuk[k], { sil: 1, t }); return V; }); break;
        case 'balonEkleAc': S.ekle = !S.ekle; break;
        case 'balonEkle': baloncukEkle({ dugum: el.dataset.dugum }); S.ekle = false; break;
        case 'balonEkleEy': { const s2 = K.querySelector('[data-balon-ey]'); if (s2 && s2.value) baloncukEkle({ eylem: s2.value }); S.ekle = false; break; }
        case 'bsira': baloncukSira(el.dataset.k, +v); break;
        case 'bcikar': baloncukCikar(el.dataset.k); break;
        case 'hazirSor': S.onay = { is: 'hazir', v }; break;
        case 'hazirEvet': C.duzen.hazir(v, { profil: S.p }); S.onay = null; S.yol = null; ileti('Uygulandı; eski düzen yedekte'); break;
        case 'onayYok': S.onay = null; break;
        case 'ayar': { let x = v; if (x === 'true') x = true; else if (x === 'false') x = false; else if (/^\d+$/.test(x)) x = +x; ayarYaz(el.dataset.k, x); break; }
        case 'kopyaSor': S.onay = { is: 'kopya' }; break;
        case 'kopyaEvet': { const k = (K.querySelector('[data-kopya]') || {}).value; if (k && C.duzen.profilKopyala(k, S.p)) ileti(PROF[k] + ' düzeni ' + PROF[S.p] + ' için kopyalandı'); S.onay = null; S.yol = null; break; }
        case 'geriSor': S.onay = { is: 'geri', v: String(v) }; break;
        case 'geriEvet': ileti(C.duzen.geriGetir(+v) ? 'Yedek geri geldi' : 'Yedek açılamadı'); S.onay = null; S.yol = null; break;
        case 'kopyala': { const t = K.querySelector('[data-disa]'); if (t) { t.select(); safe(() => navigator.clipboard.writeText(t.value).then(() => { ileti('Metin panoya kopyalandı'); cizSonra(); }, () => {})); } return; }
        case 'iceAl': { const t = (K.querySelector('[data-ice]') || {}).value || ''; ileti(C.duzen.iceAl(t) ? 'Düzen içe alındı; eskisi yedekte' : 'Bu metin bir çark düzeni değil'); S.yol = null; break; }
        case 'sifirlaSor': S.onay = { is: 'sifirla' }; break;
        case 'sifirlaEvet': C.duzen.sifirla({ profil: S.p }); S.onay = null; S.yol = null; ileti('Varsayılana dönüldü; eski düzen yedekte'); break;
        case 'hepsi': return;
        default: return;
      }
      ciz();
    }
    let surukYut = -1e9;
    K.addEventListener('click', (e) => {
      const b = e.target.closest('[data-is]'); if (!b || !K.contains(b) || b.disabled) return;
      if (b.dataset.is === 'hepsi') return;
      if (e.detail !== 0 && performance.now() - surukYut < 400 && b.classList.contains('abca-ey')) return; // sürükle-bırakın ardından gelen tık
      e.preventDefault(); is(b.dataset.is, b);
    });
    K.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-is="hepsi"]')) { const p = C.duzen.hepsiAyni(t.checked); S.p = t.checked ? 'masa' : p; S.yol = null; ileti(t.checked ? 'Bütün cihazlar aynı düzeni kullanacak' : 'Her cihazın kendi düzeni var'); ciz(); return; }
      if (t.matches('[data-grup]')) { S.grup = t.value; listeTazele(); }
      if (t.matches('[data-yalniz]')) { S.yalniz = t.checked; listeTazele(); }
    });
    const listeTazele = () => { const l = K.querySelector('[data-katalog]'); if (l) l.innerHTML = katalogListe(); };
    K.addEventListener('input', (e) => { if (e.target.matches('[data-ara]')) { S.ara = e.target.value; listeTazele(); } });
    K.addEventListener('keydown', (e) => {
      const t = e.target;
      if (t.matches('[data-ad]') && e.key === 'Enter') { e.preventDefault(); is('adTamam', t); return; }
      const y = t.closest && t.closest('[data-yuva], .abca-orta');
      if (y && /^Arrow/.test(e.key)) { // ızgarada oklarla gezin (okGez kalıbı)
        const i = IZGARA.indexOf(y.dataset.yuva || '*'); const r = Math.floor(i / 3), c = i % 3;
        const [r2, c2] = e.key === 'ArrowUp' ? [r - 1, c] : e.key === 'ArrowDown' ? [r + 1, c] : e.key === 'ArrowLeft' ? [r, c - 1] : [r, c + 1];
        if (r2 < 0 || r2 > 2 || c2 < 0 || c2 > 2) return;
        const hedef = IZGARA[r2 * 3 + c2]; const el = hedef === '*' ? K.querySelector('.abca-orta') : K.querySelector(`[data-yuva="${hedef}"]`);
        if (el) { e.preventDefault(); el.focus(); }
        return;
      }
      if (e.key === 'Escape' && (S.elde || S.tasi || S.onay)) { e.preventDefault(); e.stopPropagation(); S.elde = null; S.tasi = null; S.onay = null; ciz(); }
    });

    // ── katalogdan yuvaya sürükle-bırak (fare / kalem: 8 px; parmak: 300 ms basılı tut, sonra sürükle) ──
    let DR = null;
    K.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.abca-ey'); if (!b || (e.pointerType === 'mouse' && e.button !== 0)) return;
      DR = { id: b.dataset.ey, x0: e.clientX, y0: e.clientY, pid: e.pointerId, tur: e.pointerType, aktif: false, el: b, gh: null, z: 0, ust: null };
      if (e.pointerType === 'touch') DR.z = setTimeout(() => { if (DR && !DR.aktif) basla(e.clientX, e.clientY); }, 300);
    });
    function basla(x, y) {
      DR.aktif = true; clearTimeout(DR.z);
      safe(() => DR.el.setPointerCapture(DR.pid));
      const g = d.createElement('div'); g.className = 'abca-hayalet'; g.setAttribute('data-ab-cark', ''); g.textContent = yuzHtml({ eylem: DR.id }).ad; d.body.appendChild(g); DR.gh = g;
      K.querySelectorAll('[data-yuva]').forEach((s) => s.classList.add('abca-hedef'));
      konum(x, y);
    }
    function konum(x, y) {
      if (!DR || !DR.gh) return;
      DR.gh.style.left = x + 'px'; DR.gh.style.top = y + 'px';
      const el = d.elementFromPoint(x, y); const s = el && el.closest && el.closest('[data-yuva]');
      if (DR.ust && DR.ust !== s) DR.ust.classList.remove('abca-ustunde');
      DR.ust = s && K.contains(s) ? s : null; if (DR.ust) DR.ust.classList.add('abca-ustunde');
    }
    const hareket = (e) => {
      if (!DR || e.pointerId !== DR.pid) return;
      if (!DR.aktif) {
        const m = Math.hypot(e.clientX - DR.x0, e.clientY - DR.y0);
        if (DR.tur === 'touch') { if (m > 10) { clearTimeout(DR.z); DR = null; } return; } // liste gezdirme
        if (m > 8) basla(e.clientX, e.clientY); else return;
      }
      e.preventDefault(); konum(e.clientX, e.clientY);
    };
    const bitir = (e) => {
      if (!DR || e.pointerId !== DR.pid) return;
      const R = DR; DR = null; clearTimeout(R.z);
      if (!R.aktif) return;
      if (R.gh) R.gh.remove();
      surukYut = performance.now();
      const hedef = e.type === 'pointerup' && R.ust ? R.ust.dataset.yuva : null;
      if (hedef) { koy(R.id, hedef); ciz(); } else { K.querySelectorAll('.abca-hedef, .abca-ustunde').forEach((s) => s.classList.remove('abca-hedef', 'abca-ustunde')); }
    };
    addEventListener('pointermove', hareket, true);
    addEventListener('pointerup', bitir, true);
    addEventListener('pointercancel', bitir, true);
    const dokunHareket = (e) => { if (DR && DR.aktif) e.preventDefault(); };
    K.addEventListener('touchmove', dokunHareket, { passive: false });

    // dış değişiklik (başka sekme, motor) → yeniden çiz; yazı alanındayken yalnız liste
    const olay = (e) => { const t = e.detail && e.detail.tur; if (t !== 'duzen') return; const a = d.activeElement; if (a && K.contains(a) && a.matches('input[type=text], input[type=search], textarea')) return; cizSonra(); };
    d.addEventListener('abcark', olay);
    function sok() {
      d.removeEventListener('abcark', olay);
      removeEventListener('pointermove', hareket, true); removeEventListener('pointerup', bitir, true); removeEventListener('pointercancel', bitir, true);
      if (DR && DR.gh) DR.gh.remove(); DR = null;
      K.remove();
    }
    ciz();
    return sok;
  }

  // ── pencere: sitenin yüzen penceresi (pencere.js) ya da kendi kutusu ──
  let KUTU = null;
  function kutuAc() {
    if (KUTU) { const i = KUTU.querySelector('.abca button'); if (i) i.focus(); return; }
    stilKur();
    KUTU = d.createElement('div'); KUTU.className = 'abca-kutu abi-ui'; KUTU.setAttribute('data-ab-cark', ''); KUTU.setAttribute('role', 'dialog'); KUTU.setAttribute('aria-label', 'Çark ve baloncuklar');
    d.body.appendChild(KUTU);
    let sok = null;
    const kapat = () => { if (sok) sok(); if (KUTU) KUTU.remove(); KUTU = null; };
    sok = kur(KUTU, { kapat });
    const b = KUTU.querySelector('.abca button'); if (b) b.focus();
  }
  function pencereAc() {
    const ac = (P) => {
      if (!P || typeof P.ac !== 'function') return kutuAc();
      if (P.odakla && P.odakla('ab-cark-ayar')) return;
      P.ac({ anahtar: 'ab-cark-ayar', baslik: 'Çark ve baloncuklar', w: 560, h: 740, ciz: (kap) => { const s = kur(kap, { gomulu: true }); return { dur: s }; } });
      // İ-11: telefonda (dar ekran) düzenleyici ekrana yayılarak açılır — yuvalar ve eylem listesi ilk ekranda görünsün
      if (Math.min(innerWidth, innerHeight) < 600 && typeof P.buyut === 'function') safe(() => { if (!P.buyut('ab-cark-ayar')) P.buyut('ab-cark-ayar'); });
    };
    if (w.AbPencere) return ac(w.AbPencere);
    if (!BETIK) return kutuAc();
    const s = d.createElement('script'); s.src = safe(() => new URL('pencere.js' + SORGU, BETIK).href, 'pencere.js'); s.async = true;
    s.onload = () => ac(w.AbPencere); s.onerror = () => kutuAc();
    (d.head || d.documentElement).appendChild(s);
  }

  w.AbCarkAyar = { surum: 'c1', kur, ac: pencereAc };
})();
